import { createHash, randomBytes } from "node:crypto";
import {
  CASE_MOVES, CATEGORIES, CHANNELS, DomainError, MOVE_KEYS, applyMove, canAssignTo, canReadCase, canReplyTo, caseClocks, caseTrends, checkNewCase, formatFollowUpCode, lateSteps, movesFrom, nextMove,
  normaliseFollowUpCode, publicStatus, worstClock, type CaseActor, type CaseTrends, type ClockState, type FeedbackCase, type MoveKey, type PublicStatus, type Result, type TenantId,
} from "@donordesk/domain";
import type { CreateFeedbackLinkInput, LogFeedbackInput, MoveFeedbackInput, PublicFeedbackInput } from "@donordesk/contracts";
import type { AuthenticatedContext } from "../../context.js";
import type { IAuditLogger, IClock, IIdGenerator } from "../../ports/core.js";
import type { IMealRecordReader, IMealRecordWriter, IPeopleRoles, MealRecord } from "../../ports/meal.js";
import { MealAccess } from "../../services/meal-access.js";
import { MealDocs } from "../../services/meal-docs.js";
import type { FeedbackNotifier } from "../../services/feedback-notifier.js";
import { dayOf, docsOf as baseDocs, fail, ok, record, type MealDeps } from "./common.js";

/** Feedback and complaints (Phase 70.1). The rules are in the domain; these handlers check who may do what and keep the record. */
const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");
const actorOf = (ctx: AuthenticatedContext): CaseActor => ({ userId: ctx.tenant.userId, canHandle: MealAccess.can(ctx, "feedback.handle"), canSeeSensitive: MealAccess.can(ctx, "feedback.sensitive") });

export interface CaseDto {
  id: string; channel: string; channelLabel: string; category: string; categoryLabel: string; sensitive: boolean; summary: string; receivedOn: string; placeId: string | null;
  anonymous: boolean; state: FeedbackCase["state"]; handlerId: string | null; outcome: string | null; loopNote: string | null; referredTo: string | null; setAsideReason: string | null;
  clock: ClockState; acknowledgedLate: boolean; answeredLate: boolean; acknowledgeDueOn: string; resolveDueOn: string; moves: Array<{ key: MoveKey; label: string }>; next: MoveKey | null; canReply: boolean; updatedAt: string;
}

function toDto(rec: MealRecord, today: string): CaseDto {
  const c = { ...(rec.doc as unknown as FeedbackCase), id: rec.id, projectId: rec.projectId };
  const clocks = caseClocks(c, today);
  return {
    id: c.id, channel: c.channel, channelLabel: CHANNELS[c.channel].label, category: c.category, categoryLabel: CATEGORIES[c.category].label, sensitive: CATEGORIES[c.category].sensitive,
    summary: c.summary, receivedOn: c.receivedOn, placeId: c.placeId, anonymous: c.anonymous, state: c.state, handlerId: c.handlerId, outcome: c.outcome, loopNote: c.loopNote, referredTo: c.referredTo, setAsideReason: c.setAsideReason ?? null,
    clock: c.state === "CLOSED" || c.state === "SET_ASIDE" ? "MET" : worstClock(clocks), ...lateSteps(clocks), acknowledgeDueOn: clocks.acknowledge.dueOn, resolveDueOn: clocks.resolve.dueOn,
    moves: movesFrom(c.state).map((key) => ({ key, label: CASE_MOVES[key].label })), next: nextMove(c.state), canReply: canReplyTo(c, false), updatedAt: rec.updatedAt.toISOString(),
  };
}

type Deps = MealDeps;
const docsOf = (d: Deps) => baseDocs<FeedbackCase>(d, "FEEDBACK");
const audit = (d: Deps, ctx: AuthenticatedContext, projectId: string, eventType: string, id: string) => record(d, ctx, projectId, eventType, "feedback_case", id);

export class LogFeedbackHandler {
  constructor(private readonly d: Deps, private readonly notify?: FeedbackNotifier) {}
  /** An anonymous case returns a follow-up code once; only its hash is kept. */
  async handle(ctx: AuthenticatedContext, projectId: string, input: LogFeedbackInput): Promise<Result<{ id: string; followUpCode: string | null }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "feedback.log", "You cannot record feedback");
    if (!allowed.ok) return allowed;
    const today = dayOf(this.d.clock.now());
    const checked = checkNewCase({ ...input, placeId: input.placeId ?? null }, today);
    if (!checked.ok) return fail(DomainError.validation(checked.problem.message, { code: checked.problem.code }));
    const code = checked.value.anonymous ? formatFollowUpCode([...randomBytes(12)]) : null;
    const doc: FeedbackCase = { id: "", projectId, ...checked.value, state: "RECEIVED", loggedById: ctx.tenant.userId, handlerId: null, acknowledgedOn: null, resolvedOn: null, closedOn: null, outcome: null, loopNote: null, referredTo: null };
    const made = await docsOf(this.d).create(ctx.tenant.tenantId, projectId, doc, { state: doc.state, refKey: code ? sha256(code) : null, ownerId: ctx.tenant.userId });
    if (!made.ok) return made;
    await audit(this.d, ctx, projectId, "feedback.logged", made.value.id);
    await this.notify?.recorded(ctx.tenant.tenantId, projectId, doc, made.value.id, ctx.tenant.userId);
    return ok({ id: made.value.id, followUpCode: code });
  }
}

export class ListFeedbackHandler {
  constructor(private readonly d: Deps) {}
  /** Only the cases the person may open; a sensitive case they may not read does not appear, and is not counted. */
  async handle(ctx: AuthenticatedContext, projectId: string): Promise<Result<{ cases: CaseDto[] }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "feedback.log", "You cannot see feedback");
    if (!allowed.ok) return allowed;
    const listed = await docsOf(this.d).list(ctx.tenant.tenantId, projectId);
    if (!listed.ok) return listed;
    const actor = actorOf(ctx), today = dayOf(this.d.clock.now());
    const mine = listed.value.filter((r) => canReadCase(actor, r.doc as unknown as FeedbackCase));
    return ok({ cases: mine.map((r) => toDto(r, today)).sort((a, b) => a.receivedOn.localeCompare(b.receivedOn)) });
  }
}

export class MoveFeedbackHandler {
  constructor(private readonly d: Deps, private readonly people: IPeopleRoles, private readonly notify?: FeedbackNotifier) {}
  async handle(ctx: AuthenticatedContext, projectId: string, caseId: string, input: MoveFeedbackInput): Promise<Result<CaseDto, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "feedback.handle", "You cannot work on feedback cases");
    if (!allowed.ok) return allowed;
    if (!(MOVE_KEYS as readonly string[]).includes(input.move)) return fail(DomainError.validation("That step does not exist."));
    const docs = docsOf(this.d);
    const rec = await docs.load(ctx.tenant.tenantId, projectId, caseId);
    if (!rec.ok) return rec;
    const c = { ...docs.docOf(rec.value), id: rec.value.id };
    if (!canReadCase(actorOf(ctx), c)) return fail(DomainError.notFound("Case", caseId));
    if (input.handlerId) {
      const role = await this.people.roleOf(ctx.tenant.tenantId, input.handlerId);
      if (!role.ok) return role;
      const may = (p: Parameters<typeof MealAccess.can>[1]) => MealAccess.can({ ...ctx, tenant: { ...ctx.tenant, role: role.value ?? "VIEWER" } }, p);
      if (!role.value || !canAssignTo(c, { canHandle: may("feedback.handle"), canSeeSensitive: may("feedback.sensitive") })) return fail(DomainError.validation("That person cannot be given this case. Choose someone who is allowed to handle it."));
    }
    const today = dayOf(this.d.clock.now());
    const moved = applyMove(c, input.move as MoveKey, { handlerId: input.handlerId ?? null, referredTo: input.referredTo ?? null, outcome: input.outcome ?? null, loopNote: input.loopNote ?? null, reason: input.reason ?? null }, today);
    if (!moved.ok) return fail(DomainError.validation(moved.reason));
    const saved = await docs.save(rec.value, moved.value, { state: moved.value.state });
    if (!saved.ok) return saved;
    await audit(this.d, ctx, projectId, `feedback.${input.move.toLowerCase()}`, caseId);
    if (moved.value.handlerId && moved.value.handlerId !== c.handlerId) await this.notify?.assigned(ctx.tenant.tenantId, moved.value, caseId, moved.value.handlerId, ctx.tenant.userId, caseClocks(moved.value, today).resolve.dueOn);
    return ok(toDto(saved.value, today));
  }
}

export class FeedbackTrendsHandler {
  constructor(private readonly d: Deps) {}
  async handle(ctx: AuthenticatedContext, projectId: string): Promise<Result<CaseTrends, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "feedback.handle", "You cannot see feedback trends");
    if (!allowed.ok) return allowed;
    const listed = await docsOf(this.d).list(ctx.tenant.tenantId, projectId);
    return listed.ok ? ok(caseTrends(listed.value.map((r) => ({ ...(r.doc as unknown as FeedbackCase), id: r.id })), dayOf(this.d.clock.now()))) : listed;
  }
}

interface LinkDoc { label: string; expiresAt: string; revokedAt: string | null }
const linkDocs = (d: Deps) => baseDocs<LinkDoc>(d, "FEEDBACK_LINK");

export class CreateFeedbackLinkHandler {
  constructor(private readonly d: Deps) {}
  /** A public page where anyone can send feedback with no account. The token is shown once; only its hash is kept. */
  async handle(ctx: AuthenticatedContext, projectId: string, input: CreateFeedbackLinkInput): Promise<Result<{ id: string; token: string; expiresAt: string }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", "You cannot create feedback links");
    if (!allowed.ok) return allowed;
    const token = randomBytes(24).toString("base64url");
    const expiresAt = new Date(this.d.clock.now().getTime() + input.expiresInDays * 86_400_000).toISOString();
    const made = await linkDocs(this.d).create(ctx.tenant.tenantId, projectId, { label: input.label, expiresAt, revokedAt: null }, { refKey: sha256(token), ownerId: ctx.tenant.userId });
    if (!made.ok) return made;
    await audit(this.d, ctx, projectId, "feedback.link_created", made.value.id);
    return ok({ id: made.value.id, token, expiresAt });
  }
}

export class ListFeedbackLinksHandler {
  constructor(private readonly d: Deps) {}
  async handle(ctx: AuthenticatedContext, projectId: string): Promise<Result<{ links: Array<{ id: string; label: string; expiresAt: string; live: boolean; revoked: boolean }> }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", "You cannot see feedback links");
    if (!allowed.ok) return allowed;
    const listed = await linkDocs(this.d).list(ctx.tenant.tenantId, projectId);
    if (!listed.ok) return listed;
    const now = this.d.clock.now().toISOString();
    return ok({ links: listed.value.map((r) => { const l = r.doc as unknown as LinkDoc; return { id: r.id, label: l.label, expiresAt: l.expiresAt, revoked: l.revokedAt !== null, live: l.revokedAt === null && l.expiresAt > now }; }) });
  }
}

export class RevokeFeedbackLinkHandler {
  constructor(private readonly d: Deps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, linkId: string): Promise<Result<void, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", "You cannot revoke feedback links");
    if (!allowed.ok) return allowed;
    const docs = linkDocs(this.d);
    const rec = await docs.load(ctx.tenant.tenantId, projectId, linkId);
    if (!rec.ok) return rec;
    const saved = await docs.save(rec.value, { ...docs.docOf(rec.value), revokedAt: this.d.clock.now().toISOString() });
    if (!saved.ok) return saved;
    await audit(this.d, ctx, projectId, "feedback.link_revoked", linkId);
    return ok(undefined);
  }
}

export interface PublicLink { tenantId: TenantId; projectId: string; linkId: string; label: string }

/** Public side. The link is looked up by its hash (on the admin connection); every unusable case answers the same "not found". */
export class ResolveFeedbackLinkHandler {
  constructor(private readonly reader: IMealRecordReader, private readonly clock: IClock) {}
  async handle(token: string): Promise<Result<PublicLink, DomainError>> {
    const found = await this.reader.findByRefAnyTenant("FEEDBACK_LINK", sha256(token));
    const gone = fail<PublicLink>(DomainError.notFound("Link", "unknown"));
    if (!found.ok || !found.value) return gone;
    const l = found.value.doc as unknown as LinkDoc;
    if (l.revokedAt !== null || l.expiresAt <= this.clock.now().toISOString()) return gone;
    return ok({ tenantId: found.value.tenantId, projectId: found.value.projectId, linkId: found.value.id, label: l.label });
  }
}

export class PublicSubmitFeedbackHandler {
  constructor(private readonly d: Omit<Deps, "access" | "audit">, private readonly notify?: FeedbackNotifier) {}
  /** Anyone holding the link can send feedback. A public submission is never sensitive-routed to the sender and holds no account. */
  async handle(link: PublicLink, input: PublicFeedbackInput): Promise<Result<{ followUpCode: string | null }, DomainError>> {
    const today = dayOf(this.d.clock.now());
    const checked = checkNewCase({ channel: input.channel && input.channel in CHANNELS ? input.channel : "WEB_FORM", category: input.category, summary: input.summary, receivedOn: today, anonymous: input.anonymous === true }, today);
    if (!checked.ok) return fail(DomainError.validation(checked.problem.message));
    const code = checked.value.anonymous ? formatFollowUpCode([...randomBytes(12)]) : null;
    const doc: FeedbackCase = { id: "", projectId: link.projectId, ...checked.value, state: "RECEIVED", loggedById: null, handlerId: null, acknowledgedOn: null, resolvedOn: null, closedOn: null, outcome: null, loopNote: null, referredTo: null };
    const made = await new MealDocs<FeedbackCase>("FEEDBACK", this.d.reader, this.d.writer, this.d.ids, this.d.clock).create(link.tenantId, link.projectId, doc, { state: "RECEIVED", refKey: code ? sha256(code) : null });
    if (made.ok) await this.notify?.recorded(link.tenantId, link.projectId, doc, made.value.id);
    return made.ok ? ok({ followUpCode: code }) : made;
  }
}

export class PublicFeedbackStatusHandler {
  constructor(private readonly reader: IMealRecordReader) {}
  async handle(rawCode: string): Promise<Result<PublicStatus, DomainError>> {
    const code = normaliseFollowUpCode(rawCode);
    const gone = fail<PublicStatus>(DomainError.notFound("Case", "unknown"));
    if (!code) return gone;
    const found = await this.reader.findByRefAnyTenant("FEEDBACK", sha256(code));
    return found.ok && found.value ? ok(publicStatus(found.value.doc as unknown as FeedbackCase)) : gone;
  }
}
