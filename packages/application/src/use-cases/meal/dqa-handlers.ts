import {
  DEFAULT_SETTINGS, DomainError, advance, sampleForDqa, scoreSites, sinceLast, suggestActions, CHECK_KEYS,
  type CheckKey, type DqaAction, type DqaCycle, type DqaObservation, type Result, type SiteScore,
} from "@donordesk/domain";
import type { AddDqaActionInput, CreateDqaInput, RecordObservationInput, UpdateDqaActionInput } from "@donordesk/contracts";
import type { AuthenticatedContext } from "../../context.js";
import type { MealRecord } from "../../ports/meal.js";
import { docsOf, fail, ok, record, type MealDeps } from "./common.js";

/** Data quality assessment (Phase 70.4): choose a repeatable sample, check each figure against its source, score the sites, act, and check again next time. */
const cycles = (d: MealDeps) => docsOf<DqaCycle>(d, "DQA_CYCLE");
const DENY = "You cannot change quality assessments";
export interface CycleDto { cycle: DqaCycle; scores: SiteScore[]; suggestedActions: Array<Pick<DqaAction, "text" | "siteKey" | "check">>; sinceLast: ReturnType<typeof sinceLast> | null; updatedAt: string }

const asCycle = (rec: MealRecord): DqaCycle => ({ ...(rec.doc as unknown as DqaCycle), id: rec.id, projectId: rec.projectId });
async function dto(d: MealDeps, ctx: AuthenticatedContext, rec: MealRecord): Promise<CycleDto> {
  const cycle = asCycle(rec), scores = scoreSites(cycle.observations, cycle.settings);
  let since: CycleDto["sinceLast"] = null;
  if (cycle.previousCycleId) {
    const prev = await cycles(d).load(ctx.tenant.tenantId, rec.projectId, cycle.previousCycleId);
    if (prev.ok) { const p = asCycle(prev.value); since = sinceLast(scores, scoreSites(p.observations, p.settings)); }
  }
  return { cycle, scores, suggestedActions: suggestActions(scores), sinceLast: since, updatedAt: rec.updatedAt.toISOString() };
}

export class CreateDqaCycleHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, input: CreateDqaInput): Promise<Result<CycleDto, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", DENY);
    if (!allowed.ok) return allowed;
    if (!input.title.trim()) return fail(DomainError.validation("Give the assessment a name."));
    const seed = input.seed ?? Math.floor(this.d.clock.now().getTime() / 1000) % 2_000_000_000;
    const picked = sampleForDqa(input.candidates.map((c) => ({ ...c, key: `${c.siteKey}|${c.indicatorId}|${c.periodId}` })), input.sampleSize, seed);
    const observations: DqaObservation[] = picked.map((c) => ({ id: this.d.ids.generate(), siteKey: c.siteKey, indicatorId: c.indicatorId, periodId: c.periodId, reported: c.reported, recounted: null, hasSourceDocument: null, reportedOn: null, dueOn: null, impossibleValue: null }));
    const doc: DqaCycle = { id: "", projectId, title: input.title.trim(), status: "PLANNED", seed, settings: { tolerance: input.tolerance ?? DEFAULT_SETTINGS.tolerance }, observations, actions: [], previousCycleId: input.previousCycleId ?? null };
    const made = await cycles(this.d).create(ctx.tenant.tenantId, projectId, doc, { state: "PLANNED", ownerId: ctx.tenant.userId });
    if (!made.ok) return made;
    await record(this.d, ctx, projectId, "dqa.created", "dqa_cycle", made.value.id);
    return ok(await dto(this.d, ctx, made.value));
  }
}

export class ListDqaCyclesHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string): Promise<Result<{ cycles: Array<{ id: string; title: string; status: string; sites: number; assessed: number; updatedAt: string }> }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "results.view", "You cannot see quality assessments");
    if (!allowed.ok) return allowed;
    const listed = await cycles(this.d).list(ctx.tenant.tenantId, projectId);
    if (!listed.ok) return listed;
    return ok({ cycles: listed.value.map((r) => { const c = asCycle(r); return { id: r.id, title: c.title, status: c.status, sites: new Set(c.observations.map((o) => o.siteKey)).size, assessed: scoreSites(c.observations, c.settings).reduce((a, s) => a + s.assessed, 0), updatedAt: r.updatedAt.toISOString() }; }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) });
  }
}

export class GetDqaCycleHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, id: string): Promise<Result<CycleDto, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "results.view", "You cannot see quality assessments");
    if (!allowed.ok) return allowed;
    const rec = await cycles(this.d).load(ctx.tenant.tenantId, projectId, id);
    return rec.ok ? ok(await dto(this.d, ctx, rec.value)) : rec;
  }
}

/** The changes to a cycle, each one load -> one domain rule -> save against the version read. */
abstract class CycleChange<I> {
  constructor(protected readonly d: MealDeps) {}
  protected abstract event: string;
  protected abstract apply(c: DqaCycle, input: I): { ok: true; value: DqaCycle } | { ok: false; reason: string };
  async handle(ctx: AuthenticatedContext, projectId: string, id: string, input: I): Promise<Result<CycleDto, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", DENY);
    if (!allowed.ok) return allowed;
    const docs = cycles(this.d), rec = await docs.load(ctx.tenant.tenantId, projectId, id);
    if (!rec.ok) return rec;
    const next = this.apply(asCycle(rec.value), input);
    if (!next.ok) return fail(DomainError.validation(next.reason));
    const saved = await docs.save(rec.value, next.value, { state: next.value.status });
    if (!saved.ok) return saved;
    await record(this.d, ctx, projectId, this.event, "dqa_cycle", id);
    return ok(await dto(this.d, ctx, saved.value));
  }
}
export class AdvanceDqaCycleHandler extends CycleChange<Record<string, never>> {
  protected event = "dqa.advanced";
  protected apply(c: DqaCycle) { return advance(c); }
}
export class RecordObservationHandler extends CycleChange<RecordObservationInput & { observationId: string }> {
  protected event = "dqa.observation_recorded";
  protected apply(c: DqaCycle, i: RecordObservationInput & { observationId: string }) {
    if (c.status !== "FIELDWORK") return { ok: false as const, reason: c.status === "PLANNED" ? "Start the fieldwork before recording checks." : "This assessment is already scored." };
    if (!c.observations.some((o) => o.id === i.observationId)) return { ok: false as const, reason: "That figure is not in this assessment." };
    const pick = <K extends keyof RecordObservationInput>(k: K, old: DqaObservation[K & keyof DqaObservation]) => (i[k] === undefined ? old : (i[k] as typeof old));
    return { ok: true as const, value: { ...c, observations: c.observations.map((o) => o.id !== i.observationId ? o : {
      ...o, recounted: pick("recounted", o.recounted) ?? null, hasSourceDocument: pick("hasSourceDocument", o.hasSourceDocument) ?? null,
      reportedOn: pick("reportedOn", o.reportedOn) ?? null, dueOn: pick("dueOn", o.dueOn) ?? null, impossibleValue: pick("impossibleValue", o.impossibleValue) ?? null } ) } };
  }
}
export class AddDqaActionHandler extends CycleChange<AddDqaActionInput> {
  protected event = "dqa.action_added";
  protected apply(c: DqaCycle, i: AddDqaActionInput) {
    if (!(CHECK_KEYS as string[]).includes(i.check)) return { ok: false as const, reason: "Choose which check the action answers." };
    if (!i.text.trim()) return { ok: false as const, reason: "Write the action." };
    const a: DqaAction = { id: this.d.ids.generate(), text: i.text.trim(), siteKey: i.siteKey, check: i.check as CheckKey, ownerId: i.ownerId ?? null, dueOn: i.dueOn ?? null, done: false };
    return { ok: true as const, value: { ...c, actions: [...c.actions, a] } };
  }
}
export class UpdateDqaActionHandler extends CycleChange<UpdateDqaActionInput & { actionId: string }> {
  protected event = "dqa.action_updated";
  protected apply(c: DqaCycle, i: UpdateDqaActionInput & { actionId: string }) {
    if (!c.actions.some((a) => a.id === i.actionId)) return { ok: false as const, reason: "That action is not in this assessment." };
    return { ok: true as const, value: { ...c, actions: c.actions.map((a) => a.id !== i.actionId ? a : { ...a, done: i.done ?? a.done, ownerId: i.ownerId === undefined ? a.ownerId : i.ownerId, dueOn: i.dueOn === undefined ? a.dueOn : i.dueOn }) } };
  }
}
