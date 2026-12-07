import {
  DomainError, addRecommendation, checkEvaluation, checkLearning, followUp, learnedWithoutChange, moveRecommendation, respondToRecommendation, torReadiness,
  type EvalStatus, type Evaluation, type FollowUp, type LearningEntry, type Result, type TorReadiness,
} from "@donordesk/domain";
import type { AddLearningInput, AddRecommendationInput, MoveRecommendationInput, RespondInput, SaveEvaluationInput } from "@donordesk/contracts";
import type { AuthenticatedContext } from "../../context.js";
import type { MealRecord } from "../../ports/meal.js";
import { dayOf, docsOf, fail, ok, record, type MealDeps } from "./common.js";

/** Evaluation and learning (Phase 70.2): plan an evaluation, keep its recommendations and the organisation's answers, and keep a learning log. */
export interface EvaluationDto { evaluation: Evaluation; tor: TorReadiness; followUp: FollowUp; updatedAt: string }
const evals = (d: MealDeps) => docsOf<Evaluation>(d, "EVALUATION");
const toDto = (rec: MealRecord, today: string): EvaluationDto => { const e = { ...(rec.doc as unknown as Evaluation), id: rec.id, projectId: rec.projectId }; return { evaluation: e, tor: torReadiness(e), followUp: followUp(e, today), updatedAt: rec.updatedAt.toISOString() }; };
const DENY = "You cannot change evaluations";

export class SaveEvaluationHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, input: SaveEvaluationInput, evaluationId?: string): Promise<Result<EvaluationDto, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", DENY);
    if (!allowed.ok) return allowed;
    const checked = checkEvaluation(input);
    if (!checked.ok) return fail(DomainError.validation(checked.problem.message, { code: checked.problem.code }));
    const docs = evals(this.d), today = dayOf(this.d.clock.now());
    const questions = checked.value.questions.map((q) => ({ id: q.id ?? this.d.ids.generate(), text: q.text, criterion: q.criterion }));
    if (!evaluationId) {
      const e: Evaluation = { id: "", projectId, ...checked.value, status: "PLANNED", questions, recommendations: [] };
      const made = await docs.create(ctx.tenant.tenantId, projectId, e, { state: "PLANNED", ownerId: ctx.tenant.userId });
      if (!made.ok) return made;
      await record(this.d, ctx, projectId, "evaluation.created", "evaluation", made.value.id);
      return ok(toDto(made.value, today));
    }
    const rec = await docs.load(ctx.tenant.tenantId, projectId, evaluationId);
    if (!rec.ok) return rec;
    if (input.expectedUpdatedAt && input.expectedUpdatedAt !== rec.value.updatedAt.toISOString()) return fail(DomainError.conflict("Someone else has changed this evaluation. Reload to see their version."));
    const saved = await docs.save(rec.value, { ...docs.docOf(rec.value), ...checked.value, questions });
    if (!saved.ok) return saved;
    await record(this.d, ctx, projectId, "evaluation.updated", "evaluation", evaluationId);
    return ok(toDto(saved.value, today));
  }
}

export class ListEvaluationsHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string): Promise<Result<{ evaluations: EvaluationDto[] }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "results.view", "You cannot see evaluations");
    if (!allowed.ok) return allowed;
    const listed = await evals(this.d).list(ctx.tenant.tenantId, projectId);
    const today = dayOf(this.d.clock.now());
    return listed.ok ? ok({ evaluations: listed.value.map((r) => toDto(r, today)).sort((a, b) => (a.evaluation.startOn ?? "9").localeCompare(b.evaluation.startOn ?? "9")) }) : listed;
  }
}

/** One handler per change to a recommendation: each loads, applies one domain rule and saves against the version read. */
abstract class EvaluationChange<I> {
  constructor(protected readonly d: MealDeps) {}
  protected abstract event: string;
  protected abstract apply(e: Evaluation, input: I, ctx: AuthenticatedContext, today: string): { ok: true; value: Evaluation } | { ok: false; reason: string };
  async handle(ctx: AuthenticatedContext, projectId: string, evaluationId: string, input: I): Promise<Result<EvaluationDto, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", DENY);
    if (!allowed.ok) return allowed;
    const docs = evals(this.d), rec = await docs.load(ctx.tenant.tenantId, projectId, evaluationId);
    if (!rec.ok) return rec;
    const today = dayOf(this.d.clock.now());
    const next = this.apply({ ...docs.docOf(rec.value), id: rec.value.id }, input, ctx, today);
    if (!next.ok) return fail(DomainError.validation(next.reason));
    const saved = await docs.save(rec.value, next.value, { state: next.value.status });
    if (!saved.ok) return saved;
    await record(this.d, ctx, projectId, this.event, "evaluation", evaluationId);
    return ok(toDto(saved.value, today));
  }
}
export class AddRecommendationHandler extends EvaluationChange<AddRecommendationInput> {
  protected event = "evaluation.recommendation_added";
  protected apply(e: Evaluation, i: AddRecommendationInput) { return addRecommendation(e, this.d.ids.generate(), i); }
}
export class RespondToRecommendationHandler extends EvaluationChange<RespondInput & { recommendationId: string }> {
  protected event = "evaluation.responded";
  protected apply(e: Evaluation, i: RespondInput & { recommendationId: string }, ctx: AuthenticatedContext, today: string) { return respondToRecommendation(e, i.recommendationId, i, ctx.tenant.userId, today); }
}
export class MoveRecommendationHandler extends EvaluationChange<MoveRecommendationInput & { recommendationId: string }> {
  protected event = "evaluation.recommendation_moved";
  protected apply(e: Evaluation, i: MoveRecommendationInput & { recommendationId: string }) { return moveRecommendation(e, i.recommendationId, i.to); }
}
export class SetEvaluationStatusHandler extends EvaluationChange<{ to: EvalStatus }> {
  protected event = "evaluation.status_changed";
  protected apply(e: Evaluation, i: { to: EvalStatus }) {
    if (i.to !== "PLANNED" && !torReadiness(e).ready) return { ok: false as const, reason: "Finish the terms of reference first: " + torReadiness(e).missing[0]!.need };
    if (i.to === "CLOSED" && e.recommendations.some((r) => !r.response)) return { ok: false as const, reason: "Answer every recommendation before closing the evaluation." };
    return { ok: true as const, value: { ...e, status: i.to } };
  }
}

const learning = (d: MealDeps) => docsOf<LearningEntry>(d, "LEARNING");
export class AddLearningHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, input: AddLearningInput): Promise<Result<{ id: string }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", "You cannot add to the learning log");
    if (!allowed.ok) return allowed;
    const checked = checkLearning(input, dayOf(this.d.clock.now()));
    if (!checked.ok) return fail(DomainError.validation(checked.message));
    const made = await learning(this.d).create(ctx.tenant.tenantId, projectId, { id: "", projectId, byId: ctx.tenant.userId, ...checked.value }, { ownerId: ctx.tenant.userId });
    if (!made.ok) return made;
    await record(this.d, ctx, projectId, "learning.added", "learning", made.value.id);
    return ok({ id: made.value.id });
  }
}
export class ListLearningHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string): Promise<Result<{ entries: LearningEntry[]; learnedWithoutChange: number }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "results.view", "You cannot see the learning log");
    if (!allowed.ok) return allowed;
    const listed = await learning(this.d).list(ctx.tenant.tenantId, projectId);
    if (!listed.ok) return listed;
    const entries = listed.value.map((r) => ({ ...(r.doc as unknown as LearningEntry), id: r.id })).sort((a, b) => b.on.localeCompare(a.on));
    return ok({ entries, learnedWithoutChange: learnedWithoutChange(entries).length });
  }
}
