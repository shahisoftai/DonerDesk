import {
  DomainError, MODEL_OPERATION, askAccess, buildCodingPrompt, groundModelSuggestions, isDismissed, parseModelReply, redactForLlm,
  type Code, type CodeSuggestion, type Coding, type Dismissal, type GroundedModelSuggestions, type QualSource, type Result,
} from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { ILlmUsageRepository } from "../../ports/billing.js";
import type { IOrganizationRepository } from "../../ports/identity.js";
import type { ILLMProvider } from "../../ports/infrastructure.js";
import type { EntitlementService } from "../../services/entitlement-service.js";
import { ASK_UNAVAILABLE_REASON } from "../ask/ask-project.js";
import { docsOf, fail, ok, record, type MealDeps } from "./common.js";

export type ModelSuggestionOutcome =
  | { available: false; reason: string }
  | { available: true; suggestions: CodeSuggestion[]; dropped: GroundedModelSuggestions["dropped"]; /** Already coded or dismissed, so not offered again. */ leftOut: number; /** The text was longer than the model reads at once. */ truncated: boolean };

const HOURLY_LIMIT = 20;
const DAILY_LIMIT = 100;
type SourceDoc = Omit<QualSource, "id"> & { codings: Coding[]; dismissed?: Dismissal[] };

/**
 * "Suggest with AI" for a text (Phase 70). It follows Ask's rules: off until an administrator opts in, the plan decides first, personal details are
 * redacted before the text leaves, a cap per hour and day, and the answer is checked here: a suggestion survives only if its code is in the codebook
 * and its quote is found word for word in the real text. Nothing is saved: a person accepts or dismisses each, as with keyword suggestions. Audited by
 * counts, never by the text.
 */
export class SuggestCodesWithModelHandler {
  constructor(
    private readonly d: MealDeps, private readonly orgs: IOrganizationRepository, private readonly usage: ILlmUsageRepository,
    private readonly llmFor: (tenantId: string) => Promise<ILLMProvider | null>, private readonly entitlements: Pick<EntitlementService, "resolve">,
  ) {}

  async handle(ctx: AuthenticatedContext, projectId: string, sourceId: string): Promise<Result<ModelSuggestionOutcome, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", "You cannot code qualitative data");
    if (!allowed.ok) return allowed;
    const tenant = String(ctx.tenant.tenantId);
    const org = await this.orgs.findByTenant(ctx.tenant.tenantId);
    if (!org.ok) return org;
    const plan = await this.entitlements.resolve({ tenantId: tenant });
    if (!plan.ok) return ok({ available: false, reason: "The plan could not be checked just now. Try again in a moment." });
    const access = askAccess({ planCode: plan.value.planCode, limits: plan.value.limits, askEnabled: org.value?.askEnabled === true, aiEnabled: org.value?.aiEnabled === true, external: ctx.tenant.external === true });
    if (access !== "AVAILABLE") return ok({ available: false, reason: ASK_UNAVAILABLE_REASON[access].replace(/Ask DonorDesk|Ask about your projects/, "AI suggestions") });

    const docs = docsOf<SourceDoc>(this.d, "QUAL_SOURCE");
    const rec = await docs.load(ctx.tenant.tenantId, projectId, sourceId);
    if (!rec.ok) return rec;
    const book = await docsOf<{ codes: Code[] }>(this.d, "QUAL_CODEBOOK").load(ctx.tenant.tenantId, projectId, `codebook:${projectId}`);
    const codes = book.ok ? (book.value.doc as unknown as { codes: Code[] }).codes : [];
    if (codes.length === 0) return fail(DomainError.validation("Write the codes first: the AI chooses among them and never invents one."));
    const s = docs.docOf(rec.value);

    const now = this.d.clock.now();
    const [hour, day] = [await this.usage.countRuns(tenant, MODEL_OPERATION, new Date(now.getTime() - 3_600_000)), await this.usage.countRuns(tenant, MODEL_OPERATION, new Date(now.getTime() - 86_400_000))];
    if (!hour.ok) return hour;
    if (!day.ok) return day;
    if (hour.value >= HOURLY_LIMIT || day.value >= DAILY_LIMIT) return fail(new DomainError("RATE_LIMITED", "Too many AI requests just now. Try again in a little while."));
    const provider = await this.llmFor(tenant);
    if (!provider) return ok({ available: false, reason: "The AI service is not available for this organisation right now." });

    let grounded: GroundedModelSuggestions, truncated: boolean;
    try {
      // The text is redacted going out. A quote with a hidden detail in it will not be found in the real text and is dropped, which is the safe way round.
      const prompt = buildCodingPrompt(redactForLlm(s.text), codes);
      truncated = prompt.truncated;
      const reply = await provider.complete({ systemPrompt: prompt.system, userPrompt: prompt.user, jsonMode: true, maxTokens: 4096, temperature: 0.1 });
      grounded = groundModelSuggestions({ id: sourceId, text: s.text }, codes, parseModelReply(reply.text));
    } catch {
      return ok({ available: false, reason: "The AI service did not answer. Try again in a moment." });
    }
    const coded = new Set(s.codings.map((c) => `${c.codeId}:${c.excerpt.start}:${c.excerpt.end}`));
    const dismissed = s.dismissed ?? [];
    const offered = grounded.suggestions.filter((x) => !coded.has(`${x.codeId}:${x.excerpt.start}:${x.excerpt.end}`) && !isDismissed(x, dismissed));
    await record(this.d, ctx, projectId, "qualitative.ai_suggested", "qual_source", sourceId);
    return ok({ available: true, suggestions: offered, dropped: grounded.dropped, leftOut: grounded.suggestions.length - offered.length, truncated });
  }
}
