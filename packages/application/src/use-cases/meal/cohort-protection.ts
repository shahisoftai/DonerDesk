import { DomainError, cohortProtectionProblems, protectionState, type Result, type TrackedPerson, type Visit } from "@donordesk/domain";
import type { CohortProtectionInput } from "@donordesk/contracts";
import type { AuthenticatedContext } from "../../context.js";
import { asCohort, cohorts, people, visits } from "./cohort-handlers.js";
import { dayOf, fail, ok, record, type MealDeps } from "./common.js";

/** Setting or extending how a cohort's people are protected (lawful basis, purpose, the day it is deleted or reviewed, who may see it). */
export class SetCohortProtectionHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, cohortId: string, input: CohortProtectionInput): Promise<Result<{ ok: true }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", "You cannot change how people's information is protected");
    if (!allowed.ok) return allowed;
    const docs = cohorts(this.d), rec = await docs.load(ctx.tenant.tenantId, projectId, cohortId);
    if (!rec.ok) return rec;
    const problems = cohortProtectionProblems(input as never, dayOf(this.d.clock.now()));
    if (problems.length) return fail(DomainError.validation(problems.join(" ")));
    const saved = await docs.save(rec.value, { ...asCohort(rec.value), protection: input as never });
    if (!saved.ok) return saved;
    // The audit row names the basis and the day, never the purpose text or the viewers.
    await record(this.d, ctx, projectId, "cohort.protection_set", "cohort", cohortId);
    return ok({ ok: true });
  }
}

/** Erasing the records of a cohort whose retention day has passed: every person and visit is removed; the cohort's shape and totals are kept. */
export class ErasePeopleHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, cohortId: string): Promise<Result<{ people: number; visits: number }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", "You cannot erase people's records");
    if (!allowed.ok) return allowed;
    const rec = await cohorts(this.d).load(ctx.tenant.tenantId, projectId, cohortId);
    if (!rec.ok) return rec;
    if (protectionState(asCohort(rec.value).protection, dayOf(this.d.clock.now())) !== "DUE") return fail(DomainError.conflict("Records can be erased only after the day set for deleting or reviewing them has passed."));
    const [ps, vs] = await Promise.all([people(this.d).list(ctx.tenant.tenantId, projectId), visits(this.d).list(ctx.tenant.tenantId, projectId)]);
    if (!ps.ok) return ps;
    if (!vs.ok) return vs;
    const mine = ps.value.filter((p) => (p.doc as unknown as TrackedPerson).cohortId === cohortId);
    const ids = new Set(mine.map((p) => p.id));
    const theirs = vs.value.filter((v) => ids.has((v.doc as unknown as Visit).personId));
    for (const v of theirs) { const r = await visits(this.d).remove(ctx.tenant.tenantId, v.id); if (!r.ok) return r; }
    for (const p of mine) { const r = await people(this.d).remove(ctx.tenant.tenantId, p.id); if (!r.ok) return r; }
    await record(this.d, ctx, projectId, "cohort.erased", "cohort", cohortId);
    return ok({ people: mine.length, visits: theirs.length });
  }
}
