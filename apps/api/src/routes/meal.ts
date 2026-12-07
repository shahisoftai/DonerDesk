import type { FastifyInstance, FastifyReply } from "fastify";
import {
  AddCodingSchema, AddDqaActionSchema, DismissSuggestionSchema, AddLearningSchema, AddRecommendationSchema, AddSourceSchema, CreateDqaSchema, CreateFeedbackLinkSchema, EnrolSchema, ExitPersonSchema, FollowUpCodeSchema,
  LogFeedbackSchema, MoveFeedbackSchema, MoveRecommendationSchema, PublicFeedbackSchema, RecordObservationSchema, RecordVisitSchema, RespondSchema, SaveCodebookSchema, SaveCohortSchema, CohortProtectionSchema,
  SaveEvaluationSchema, SetEvaluationStatusSchema, SetMappingsSchema, StatsRequestSchema, UpdateDqaActionSchema,
} from "@donordesk/contracts";
import { createContainer, type Container } from "@donordesk/infrastructure";

/**
 * The MEAL modules (Phase 70): feedback and complaints, evaluation and learning, qualitative coding, quality assessments, cohorts, standards and exports.
 * Thin on purpose: validate the shape, call one handler, throw its error. Who may do what is decided in the handlers and in `RULES`.
 */
export async function registerMealRoutes(app: FastifyInstance) {
  const ctx = (req: { tenant: unknown; id: string }) => ({ tenant: req.tenant as never, requestId: req.id });
  const p = (req: { params: unknown }, name: string) => (req.params as Record<string, string>)[name]!;
  const h = (req: { container: Container }) => req.container.handlers;
  const out = <T>(r: { ok: true; value: T } | { ok: false; error: Error }): T => { if (!r.ok) throw r.error; return r.value; };
  const P = "/v1/projects/:projectId";

  // Feedback and complaints (70.1)
  app.get(`${P}/feedback`, async (req) => out(await h(req).listFeedback.handle(ctx(req), p(req, "projectId"))));
  app.post(`${P}/feedback`, async (req, reply) => reply.status(201).send(out(await h(req).logFeedback.handle(ctx(req), p(req, "projectId"), LogFeedbackSchema.parse(req.body)))));
  app.get(`${P}/feedback/trends`, async (req) => out(await h(req).feedbackTrends.handle(ctx(req), p(req, "projectId"))));
  app.post(`${P}/feedback/:caseId/move`, async (req) => out(await h(req).moveFeedback.handle(ctx(req), p(req, "projectId"), p(req, "caseId"), MoveFeedbackSchema.parse(req.body))));
  app.get(`${P}/feedback-links`, async (req) => out(await h(req).listFeedbackLinks.handle(ctx(req), p(req, "projectId"))));
  app.post(`${P}/feedback-links`, async (req, reply) => reply.status(201).send(out(await h(req).createFeedbackLink.handle(ctx(req), p(req, "projectId"), CreateFeedbackLinkSchema.parse(req.body)))));
  app.delete(`${P}/feedback-links/:linkId`, async (req) => { out(await h(req).revokeFeedbackLink.handle(ctx(req), p(req, "projectId"), p(req, "linkId"))); return { ok: true }; });

  // Evaluation and learning (70.2)
  app.get(`${P}/evaluations`, async (req) => out(await h(req).listEvaluations.handle(ctx(req), p(req, "projectId"))));
  app.post(`${P}/evaluations`, async (req, reply) => reply.status(201).send(out(await h(req).saveEvaluation.handle(ctx(req), p(req, "projectId"), SaveEvaluationSchema.parse(req.body)))));
  app.put(`${P}/evaluations/:evaluationId`, async (req) => out(await h(req).saveEvaluation.handle(ctx(req), p(req, "projectId"), SaveEvaluationSchema.parse(req.body), p(req, "evaluationId"))));
  app.post(`${P}/evaluations/:evaluationId/status`, async (req) => out(await h(req).setEvaluationStatus.handle(ctx(req), p(req, "projectId"), p(req, "evaluationId"), SetEvaluationStatusSchema.parse(req.body))));
  app.post(`${P}/evaluations/:evaluationId/recommendations`, async (req, reply) => reply.status(201).send(out(await h(req).addRecommendation.handle(ctx(req), p(req, "projectId"), p(req, "evaluationId"), AddRecommendationSchema.parse(req.body)))));
  app.post(`${P}/evaluations/:evaluationId/recommendations/:recId/respond`, async (req) => out(await h(req).respondToRecommendation.handle(ctx(req), p(req, "projectId"), p(req, "evaluationId"), { ...RespondSchema.parse(req.body), recommendationId: p(req, "recId") })));
  app.post(`${P}/evaluations/:evaluationId/recommendations/:recId/move`, async (req) => out(await h(req).moveRecommendation.handle(ctx(req), p(req, "projectId"), p(req, "evaluationId"), { ...MoveRecommendationSchema.parse(req.body), recommendationId: p(req, "recId") })));
  app.get(`${P}/learning`, async (req) => out(await h(req).listLearning.handle(ctx(req), p(req, "projectId"))));
  app.post(`${P}/learning`, async (req, reply) => reply.status(201).send(out(await h(req).addLearning.handle(ctx(req), p(req, "projectId"), AddLearningSchema.parse(req.body)))));

  // Qualitative analysis (70.3)
  app.get(`${P}/qualitative/codebook`, async (req) => out(await h(req).getCodebook.handle(ctx(req), p(req, "projectId"))));
  app.put(`${P}/qualitative/codebook`, async (req) => out(await h(req).saveCodebook.handle(ctx(req), p(req, "projectId"), SaveCodebookSchema.parse(req.body))));
  app.get(`${P}/qualitative/sources`, async (req) => out(await h(req).listSources.handle(ctx(req), p(req, "projectId"))));
  app.post(`${P}/qualitative/sources`, async (req, reply) => reply.status(201).send(out(await h(req).addSource.handle(ctx(req), p(req, "projectId"), AddSourceSchema.parse(req.body)))));
  app.get(`${P}/qualitative/sources/:sourceId`, async (req) => out(await h(req).getSource.handle(ctx(req), p(req, "projectId"), p(req, "sourceId"))));
  app.post(`${P}/qualitative/sources/:sourceId/codings`, async (req, reply) => reply.status(201).send(out(await h(req).addCoding.handle(ctx(req), p(req, "projectId"), p(req, "sourceId"), { ...AddCodingSchema.parse(req.body), fromSuggestion: (req.body as { fromSuggestion?: boolean }).fromSuggestion === true }))));
  app.delete(`${P}/qualitative/sources/:sourceId/codings/:codingId`, async (req) => { out(await h(req).removeCoding.handle(ctx(req), p(req, "projectId"), p(req, "sourceId"), p(req, "codingId"))); return { ok: true }; });
  app.post(`${P}/qualitative/sources/:sourceId/dismissals`, async (req) => { out(await h(req).dismissSuggestion.handle(ctx(req), p(req, "projectId"), p(req, "sourceId"), DismissSuggestionSchema.parse(req.body))); return { ok: true }; });
  app.delete(`${P}/qualitative/sources/:sourceId/dismissals`, async (req) => { out(await h(req).restoreDismissed.handle(ctx(req), p(req, "projectId"), p(req, "sourceId"))); return { ok: true }; });
  app.post(`${P}/qualitative/sources/:sourceId/ai-suggestions`, async (req) => out(await h(req).suggestCodesWithModel.handle(ctx(req), p(req, "projectId"), p(req, "sourceId"))));
  app.get(`${P}/qualitative/themes`, async (req) => out(await h(req).getThemes.handle(ctx(req), p(req, "projectId"))));

  // Data quality assessment (70.4)
  app.get(`${P}/quality`, async (req) => out(await h(req).listDqaCycles.handle(ctx(req), p(req, "projectId"))));
  app.post(`${P}/quality`, async (req, reply) => reply.status(201).send(out(await h(req).createDqaCycle.handle(ctx(req), p(req, "projectId"), CreateDqaSchema.parse(req.body)))));
  app.get(`${P}/quality/:cycleId`, async (req) => out(await h(req).getDqaCycle.handle(ctx(req), p(req, "projectId"), p(req, "cycleId"))));
  app.post(`${P}/quality/:cycleId/advance`, async (req) => out(await h(req).advanceDqaCycle.handle(ctx(req), p(req, "projectId"), p(req, "cycleId"), {})));
  app.put(`${P}/quality/:cycleId/observations/:observationId`, async (req) => out(await h(req).recordObservation.handle(ctx(req), p(req, "projectId"), p(req, "cycleId"), { ...RecordObservationSchema.parse(req.body), observationId: p(req, "observationId") })));
  app.post(`${P}/quality/:cycleId/actions`, async (req, reply) => reply.status(201).send(out(await h(req).addDqaAction.handle(ctx(req), p(req, "projectId"), p(req, "cycleId"), AddDqaActionSchema.parse(req.body)))));
  app.put(`${P}/quality/:cycleId/actions/:actionId`, async (req) => out(await h(req).updateDqaAction.handle(ctx(req), p(req, "projectId"), p(req, "cycleId"), { ...UpdateDqaActionSchema.parse(req.body), actionId: p(req, "actionId") })));

  // Cohorts (70.5)
  app.get(`${P}/cohorts`, async (req) => out(await h(req).listCohorts.handle(ctx(req), p(req, "projectId"))));
  app.post(`${P}/cohorts`, async (req, reply) => reply.status(201).send(out(await h(req).saveCohort.handle(ctx(req), p(req, "projectId"), SaveCohortSchema.parse(req.body)))));
  app.get(`${P}/cohorts/:cohortId`, async (req) => out(await h(req).getCohort.handle(ctx(req), p(req, "projectId"), p(req, "cohortId"))));
  app.put(`${P}/cohorts/:cohortId/protection`, async (req) => out(await h(req).setCohortProtection.handle(ctx(req), p(req, "projectId"), p(req, "cohortId"), CohortProtectionSchema.parse(req.body))));
  app.post(`${P}/cohorts/:cohortId/erase`, async (req) => out(await h(req).erasePeople.handle(ctx(req), p(req, "projectId"), p(req, "cohortId"))));
  app.post(`${P}/cohorts/:cohortId/people`, async (req, reply) => reply.status(201).send(out(await h(req).enrolPerson.handle(ctx(req), p(req, "projectId"), p(req, "cohortId"), EnrolSchema.parse(req.body)))));
  app.post(`${P}/cohort-people/:personId/visits`, async (req, reply) => reply.status(201).send(out(await h(req).recordVisit.handle(ctx(req), p(req, "projectId"), p(req, "personId"), RecordVisitSchema.parse(req.body)))));
  app.post(`${P}/cohort-people/:personId/exit`, async (req) => { out(await h(req).exitPerson.handle(ctx(req), p(req, "projectId"), p(req, "personId"), ExitPersonSchema.parse(req.body))); return { ok: true }; });

  // Standards, exports and cost per result (70.6, 70.7)
  const file = (reply: FastifyReply, type: string, name: string, body: string) => { reply.header("content-type", type).header("content-disposition", `attachment; filename="${name}"`).header("x-content-type-options", "nosniff"); return body; };
  app.get(`${P}/indicator-mappings`, async (req) => out(await h(req).getMappings.handle(ctx(req), p(req, "projectId"))));
  app.put(`${P}/indicators/:indicatorId/mappings`, async (req) => { out(await h(req).setIndicatorMappings.handle(ctx(req), p(req, "projectId"), p(req, "indicatorId"), SetMappingsSchema.parse(req.body))); return { ok: true }; });
  app.get(`${P}/indicators/:indicatorId/reference-sheet`, async (req, reply) => {
    const csv = (req.query as { format?: string }).format === "csv";
    const r = out(await h(req).getReferenceSheet.handle(ctx(req), p(req, "projectId"), p(req, "indicatorId"), csv ? "csv" : "json"));
    return csv ? file(reply, "text/csv; charset=utf-8", r.filename, r.csv ?? "") : { rows: r.rows };
  });
  app.get(`${P}/iati-results`, async (req, reply) => {
    const r = out(await h(req).exportIatiResults.handle(ctx(req), p(req, "projectId"), String((req.query as { identifier?: string }).identifier ?? "")));
    return file(reply, "application/xml; charset=utf-8", "iati-results.xml", r.xml);
  });
  app.get(`${P}/indicators/:indicatorId/cost-per-result`, async (req) => out(await h(req).getCostPerResult.handle(ctx(req), p(req, "projectId"), p(req, "indicatorId"))));
  app.post("/v1/stats", async (req) => out(await h(req).calculateStats.handle(ctx(req), StatsRequestSchema.parse(req.body))));
}

/**
 * The public side of feedback: no session, outside the authenticated scope. A link token (or a follow-up code) is the only thing the visitor holds,
 * so it is looked up on the admin container; the answer is then written on the organisation's own container. Every unusable case answers the same 404.
 */
export async function registerPublicFeedbackRoutes(app: FastifyInstance, admin: Container) {
  const gone = (reply: FastifyReply) => { reply.code(404); return { title: "This page is not available" }; };
  const noStore = (reply: FastifyReply) => { reply.header("cache-control", "private, no-store"); reply.header("x-robots-tag", "noindex, nofollow"); };

  app.get("/public/feedback/:token", async (req, reply) => {
    noStore(reply);
    const link = await admin.resolveFeedbackLink.handle((req.params as { token: string }).token);
    return link.ok ? { label: link.value.label } : gone(reply);
  });
  app.post("/public/feedback/:token", async (req, reply) => {
    noStore(reply);
    const link = await admin.resolveFeedbackLink.handle((req.params as { token: string }).token);
    if (!link.ok) return gone(reply);
    const tenant = createContainer({ tenantId: link.value.tenantId.toString() });
    const r = await tenant.handlers.publicSubmitFeedback.handle(link.value, PublicFeedbackSchema.parse(req.body));
    if (!r.ok) throw r.error;
    return reply.status(201).send({ received: true, followUpCode: r.value.followUpCode });
  });
  app.post("/public/feedback-status", async (req, reply) => {
    noStore(reply);
    const r = await admin.publicFeedbackStatus.handle(FollowUpCodeSchema.parse(req.body).code);
    return r.ok ? r.value : gone(reply);
  });
}
