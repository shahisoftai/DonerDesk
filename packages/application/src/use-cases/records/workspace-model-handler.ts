import {
  DomainError, WORKSPACE_OPERATION, askAccess, buildWorkspacePrompt, groundWorkspace, parseWorkspaceReply, redactForLlm, type GroundedWorkspace, type Result,
} from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IAuditLogger, IClock } from "../../ports/core.js";
import type { ILlmUsageRepository } from "../../ports/billing.js";
import type { IOrganizationRepository } from "../../ports/identity.js";
import type { ILLMProvider } from "../../ports/infrastructure.js";
import type { EntitlementService } from "../../services/entitlement-service.js";
import { ASK_UNAVAILABLE_REASON } from "../ask/ask-project.js";
import { can, fail, ok } from "./records-shared.js";

export type WorkspaceOutcome =
  | { available: false; reason: string }
  | ({ available: true; /** The description was longer than the model reads at once. */ truncated: boolean } & GroundedWorkspace);

const HOURLY_LIMIT = 20;
const DAILY_LIMIT = 100;

/**
 * "Describe what you track" (the model-based builder). Same rules as Ask: off until an administrator opts in, the plan decides first, a real model is
 * needed, personal details are removed before the words leave, a cap per hour and day, and the answer is checked here (`groundWorkspace`): every list and
 * question must carry words found in the description. Nothing is made; a person reads the proposal and presses a button. Audited by counts, never by the text.
 */
export class ProposeWorkspaceWithModelHandler {
  constructor(
    private readonly orgs: IOrganizationRepository, private readonly usage: ILlmUsageRepository, private readonly llmFor: (tenantId: string) => Promise<ILLMProvider | null>,
    private readonly entitlements: Pick<EntitlementService, "resolve">, private readonly audit: IAuditLogger, private readonly clock: IClock,
  ) {}

  async handle(ctx: AuthenticatedContext, description: string): Promise<Result<WorkspaceOutcome, DomainError>> {
    if (!can(ctx, "list.design")) return fail(DomainError.forbidden("Only someone who designs lists can ask for a proposal"));
    const text = description.trim();
    if (text.length < 30) return fail(DomainError.validation("Write a few sentences about what you keep track of."));
    const tenant = String(ctx.tenant.tenantId);
    const org = await this.orgs.findByTenant(ctx.tenant.tenantId);
    if (!org.ok) return org;
    const plan = await this.entitlements.resolve({ tenantId: tenant });
    if (!plan.ok) return ok({ available: false, reason: "The plan could not be checked just now. Try again in a moment." });
    const access = askAccess({ planCode: plan.value.planCode, limits: plan.value.limits, askEnabled: org.value?.askEnabled === true, aiEnabled: org.value?.aiEnabled === true, external: ctx.tenant.external === true });
    if (access !== "AVAILABLE") return ok({ available: false, reason: ASK_UNAVAILABLE_REASON[access].replace(/Ask DonorDesk|Ask about your projects/, "The AI proposal") });

    const now = this.clock.now();
    const [hour, day] = [await this.usage.countRuns(tenant, WORKSPACE_OPERATION, new Date(now.getTime() - 3_600_000)), await this.usage.countRuns(tenant, WORKSPACE_OPERATION, new Date(now.getTime() - 86_400_000))];
    if (!hour.ok) return hour;
    if (!day.ok) return day;
    if (hour.value >= HOURLY_LIMIT || day.value >= DAILY_LIMIT) return fail(new DomainError("RATE_LIMITED", "Too many AI requests just now. Try again in a little while."));
    const provider = await this.llmFor(tenant);
    if (!provider) return ok({ available: false, reason: "The AI service is not available for this organisation right now." });

    let grounded: GroundedWorkspace, truncated: boolean;
    try {
      // Redacted going out. A quote with a hidden detail in it will not be found in the real text and is dropped, which is the safe way round.
      const prompt = buildWorkspacePrompt(redactForLlm(text));
      truncated = prompt.truncated;
      const reply = await provider.complete({ systemPrompt: prompt.system, userPrompt: prompt.user, jsonMode: true, maxTokens: 4096, temperature: 0.1 });
      grounded = groundWorkspace(text, parseWorkspaceReply(reply.text));
    } catch {
      return ok({ available: false, reason: "The AI service did not answer. Try again in a moment." });
    }
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "list.workspace.proposed", entityType: "list", entityId: "workspace", newValue: JSON.stringify({ lists: grounded.lists.length, dropped: grounded.dropped, chars: text.length }) });
    return ok({ available: true, truncated, ...grounded });
  }
}
