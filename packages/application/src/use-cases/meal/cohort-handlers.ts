import { DomainError, canSeeCohort, cohortProtectionProblems, protectionState, type ProtectionState, whyCannotRecord, checkCohort, checkEnrolment, nextVisit, pairedChange, retention, roundStatuses, type Cohort, type PairedChange, type Retention, type Result, type RoundStatus, type TrackedPerson, type Visit } from "@donordesk/domain";
import type { EnrolInput, ExitPersonInput, RecordVisitInput, SaveCohortInput } from "@donordesk/contracts";
import type { AuthenticatedContext } from "../../context.js";
import { MealAccess } from "../../services/meal-access.js";
import { dayOf, docsOf, fail, ok, record, type MealDeps } from "./common.js";

/** Following people over time (Phase 70.5). A person is a code, not a name; a round missed is "not seen" only after the stated days. */
export const cohorts = (d: MealDeps) => docsOf<Cohort>(d, "COHORT");
export const people = (d: MealDeps) => docsOf<TrackedPerson>(d, "TRACKED_PERSON");
export const visits = (d: MealDeps) => docsOf<Visit>(d, "VISIT");
type R = { id: string; doc: unknown };
/** Who is asking, for the protection rule: named viewers see a protected cohort, managers always do. */
export const cohortViewerOf = (ctx: AuthenticatedContext) => ({ userId: ctx.tenant.userId, canManage: MealAccess.can(ctx, "meal.manage") });
export const asCohort = (r: R & { projectId: string }): Cohort => ({ ...(r.doc as unknown as Cohort), id: r.id, projectId: r.projectId });

export class SaveCohortHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, input: SaveCohortInput): Promise<Result<{ id: string }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", "You cannot set up cohorts");
    if (!allowed.ok) return allowed;
    const checked = checkCohort(input);
    if (!checked.ok) return fail(DomainError.validation(checked.message));
    const problems = cohortProtectionProblems(input.protection as never, dayOf(this.d.clock.now()));
    if (problems.length) return fail(DomainError.validation(problems.join(" ")));
    const made = await cohorts(this.d).create(ctx.tenant.tenantId, projectId, { id: "", projectId, name: input.name.trim(), rounds: input.rounds, notSeenAfterDays: input.notSeenAfterDays, protection: input.protection as never }, { ownerId: ctx.tenant.userId });
    if (!made.ok) return made;
    await record(this.d, ctx, projectId, "cohort.created", "cohort", made.value.id);
    return ok({ id: made.value.id });
  }
}

export interface PersonDto { id: string; code: string; enrolledOn: string; placeId: string | null; exited: boolean; rounds: Array<{ key: string; label: string; state: RoundStatus["state"]; opensOn: string; closesOn: string }>; next: string | null }
export interface CohortDto { cohort: Cohort; protection: ProtectionState; canRecord: string | null; people: PersonDto[]; retention: Retention[]; change: PairedChange | null }

export class ListCohortsHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string): Promise<Result<{ cohorts: Array<{ id: string; name: string; protection: ProtectionState; rounds: number; people: number }> }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "cohort.record", "You cannot see cohorts");
    if (!allowed.ok) return allowed;
    const [cs, ps] = await Promise.all([cohorts(this.d).list(ctx.tenant.tenantId, projectId), people(this.d).list(ctx.tenant.tenantId, projectId)]);
    if (!cs.ok) return cs;
    if (!ps.ok) return ps;
    const me = cohortViewerOf(ctx), today = dayOf(this.d.clock.now());
    return ok({ cohorts: cs.value.filter((c) => canSeeCohort(asCohort(c).protection, me)).map((c) => { const k = asCohort(c); return { id: c.id, name: k.name, protection: protectionState(k.protection, today), rounds: k.rounds.length, people: ps.value.filter((p) => (p.doc as unknown as TrackedPerson).cohortId === c.id).length }; }) });
  }
}

export class GetCohortHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, cohortId: string): Promise<Result<CohortDto, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "cohort.record", "You cannot see cohorts");
    if (!allowed.ok) return allowed;
    const rec = await cohorts(this.d).load(ctx.tenant.tenantId, projectId, cohortId);
    if (!rec.ok) return rec;
    const cohort = asCohort(rec.value), today = dayOf(this.d.clock.now());
    if (!canSeeCohort(cohort.protection, cohortViewerOf(ctx))) return fail(DomainError.notFound("Record", cohortId));
    const [ps, vs] = await Promise.all([people(this.d).list(ctx.tenant.tenantId, projectId), visits(this.d).list(ctx.tenant.tenantId, projectId)]);
    if (!ps.ok) return ps;
    if (!vs.ok) return vs;
    const members = ps.value.map((p) => ({ ...(p.doc as unknown as TrackedPerson), id: p.id })).filter((p) => p.cohortId === cohortId);
    const ids = new Set(members.map((p) => p.id));
    const vis = vs.value.map((v) => ({ ...(v.doc as unknown as Visit), id: v.id })).filter((v) => ids.has(v.personId));
    const first = cohort.rounds[0]!.key, last = cohort.rounds[cohort.rounds.length - 1]!.key;
    return ok({
      cohort, protection: protectionState(cohort.protection, today), canRecord: whyCannotRecord(cohort.protection, today),
      people: members.map((p) => { const st = roundStatuses(p, cohort, vis, today); return { id: p.id, code: p.code, enrolledOn: p.enrolledOn, placeId: p.placeId, exited: p.exitedOn !== null, rounds: st.map((s) => ({ key: s.round.key, label: s.round.label, state: s.state, opensOn: s.opensOn, closesOn: s.closesOn })), next: nextVisit(st)?.round.key ?? null }; }).sort((a, b) => a.code.localeCompare(b.code)),
      retention: cohort.rounds.map((r) => retention(cohort, members, vis, r.key, today)),
      change: members.length ? pairedChange(members, vis, first, last) : null,
    });
  }
}

export class EnrolPersonHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, cohortId: string, input: EnrolInput): Promise<Result<{ id: string }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "cohort.record", "You cannot enrol people");
    if (!allowed.ok) return allowed;
    const cohort = await cohorts(this.d).load(ctx.tenant.tenantId, projectId, cohortId);
    if (!cohort.ok) return cohort;
    const cb = asCohort(cohort.value);
    if (!canSeeCohort(cb.protection, cohortViewerOf(ctx))) return fail(DomainError.notFound("Record", cohortId));
    const blocked = whyCannotRecord(cb.protection, dayOf(this.d.clock.now()));
    if (blocked) return fail(DomainError.validation(blocked));
    const existing = await people(this.d).list(ctx.tenant.tenantId, projectId);
    if (!existing.ok) return existing;
    const codes = existing.value.map((p) => p.doc as unknown as TrackedPerson).filter((p) => p.cohortId === cohortId).map((p) => p.code);
    const checked = checkEnrolment(input, dayOf(this.d.clock.now()), codes);
    if (!checked.ok) return fail(DomainError.validation(checked.message));
    const made = await people(this.d).create(ctx.tenant.tenantId, projectId, { id: "", cohortId, code: input.code.trim(), enrolledOn: input.enrolledOn, placeId: input.placeId ?? null, consent: true, exitedOn: null, exitReason: null }, { ownerId: ctx.tenant.userId });
    if (!made.ok) return made;
    await record(this.d, ctx, projectId, "cohort.enrolled", "tracked_person", made.value.id);
    return ok({ id: made.value.id });
  }
}

export class RecordVisitHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, personId: string, input: RecordVisitInput): Promise<Result<{ id: string }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "cohort.record", "You cannot record visits");
    if (!allowed.ok) return allowed;
    const person = await people(this.d).load(ctx.tenant.tenantId, projectId, personId);
    if (!person.ok) return person;
    const p = person.value.doc as unknown as TrackedPerson;
    const cohort = await cohorts(this.d).load(ctx.tenant.tenantId, projectId, p.cohortId);
    if (!cohort.ok) return cohort;
    const cb = asCohort(cohort.value);
    if (!canSeeCohort(cb.protection, cohortViewerOf(ctx))) return fail(DomainError.notFound("Record", p.cohortId));
    const blocked = whyCannotRecord(cb.protection, dayOf(this.d.clock.now()));
    if (blocked) return fail(DomainError.validation(blocked));
    if (!cb.rounds.some((r) => r.key === input.roundKey)) return fail(DomainError.validation("That round is not in this cohort."));
    if (input.on < p.enrolledOn) return fail(DomainError.validation("A visit cannot be before the person was enrolled."));
    if (input.on > dayOf(this.d.clock.now())) return fail(DomainError.validation("The visit day cannot be in the future."));
    const prior = await visits(this.d).list(ctx.tenant.tenantId, projectId);
    if (!prior.ok) return prior;
    if (prior.value.some((v) => { const x = v.doc as unknown as Visit; return x.personId === personId && x.roundKey === input.roundKey; })) return fail(DomainError.conflict("This round is already recorded for this person."));
    const made = await visits(this.d).create(ctx.tenant.tenantId, projectId, { id: "", personId, roundKey: input.roundKey, on: input.on, value: input.value }, { ownerId: ctx.tenant.userId });
    if (!made.ok) return made;
    await record(this.d, ctx, projectId, "cohort.visit_recorded", "visit", made.value.id);
    return ok({ id: made.value.id });
  }
}

export class ExitPersonHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, personId: string, input: ExitPersonInput): Promise<Result<void, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "cohort.record", "You cannot change who is followed");
    if (!allowed.ok) return allowed;
    const docs = people(this.d), rec = await docs.load(ctx.tenant.tenantId, projectId, personId);
    if (!rec.ok) return rec;
    const p = docs.docOf(rec.value);
    const own = await cohorts(this.d).load(ctx.tenant.tenantId, projectId, p.cohortId);
    if (!own.ok) return own;
    if (!canSeeCohort(asCohort(own.value).protection, cohortViewerOf(ctx))) return fail(DomainError.notFound("Record", personId));
    if (p.exitedOn) return fail(DomainError.conflict("This person has already left the cohort."));
    const saved = await docs.save(rec.value, { ...p, exitedOn: input.on, exitReason: input.reason.trim() });
    if (!saved.ok) return saved;
    await record(this.d, ctx, projectId, "cohort.exited", "tracked_person", personId);
    return ok(undefined);
  }
}
