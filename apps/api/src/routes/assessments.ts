import type { FastifyInstance } from "fastify";
import { ApplyKitSchema, AssignFacilitiesSchema, CorrectiveActionSchema, MoveAssignmentSchema, SaveDraftSchema, SetFormAccessSchema, SetFormLocksSchema, SetFormAutomationsSchema, SetMemberParameterSchema, FindFormDuplicatesSchema, MergeFormRecordsSchema, ImportFromApiSchema, SaveFormViewSchema } from "@donordesk/contracts";
import { z } from "zod";

/**
 * Assessments and long surveys (Phase 62): drafts, facility assignments, scores, comparison, files, kits and reading a tool from a file.
 * Thin: validate, call one handler, throw its error. Permissions are in the handlers and in the authorization table.
 */
export async function registerAssessmentRoutes(app: FastifyInstance) {
  const ctx = (req: { tenant: unknown; id: string }) => ({ tenant: req.tenant as never, requestId: req.id });
  const param = (req: { params: unknown }, name: string) => (req.params as Record<string, string>)[name]!;
  const place = (req: { query: unknown }) => z.object({ placeId: z.string().min(1).max(64).optional() }).parse(req.query).placeId;

  // A long form in progress: the person's own draft for a facility.
  app.get("/v1/collection-forms/:formId/draft", async (req) => {
    const r = await req.container.handlers.getCollectionDraft.handle(ctx(req), param(req, "formId"), place(req));
    if (!r.ok) throw r.error;
    return { draft: r.value };
  });
  app.put("/v1/collection-forms/:formId/draft", async (req) => {
    const r = await req.container.handlers.saveCollectionDraft.handle(ctx(req), param(req, "formId"), SaveDraftSchema.parse(req.body));
    if (!r.ok) throw r.error;
    return r.value;
  });
  app.delete("/v1/collection-forms/:formId/draft", async (req) => {
    const r = await req.container.handlers.discardCollectionDraft.handle(ctx(req), param(req, "formId"), place(req));
    if (!r.ok) throw r.error;
    return { ok: true };
  });
  app.get("/v1/me/collection-drafts", async (req) => {
    const r = await req.container.handlers.listMyCollectionDrafts.handle(ctx(req));
    if (!r.ok) throw r.error;
    return { drafts: r.value };
  });

  // Facilities given to assessors.
  app.get("/v1/me/facility-assignments", async (req) => {
    const r = await req.container.handlers.listMyAssignments.handle(ctx(req));
    if (!r.ok) throw r.error;
    return { assignments: r.value };
  });
  app.get("/v1/collection-forms/:formId/assignments", async (req) => {
    const { level } = z.object({ level: z.coerce.number().int().min(0).max(4).optional() }).parse(req.query);
    const r = await req.container.handlers.listFacilityAssignments.handle(ctx(req), param(req, "formId"), level);
    if (!r.ok) throw r.error;
    return r.value;
  });
  app.post("/v1/collection-forms/:formId/assignments", async (req) => {
    const r = await req.container.handlers.assignFacilities.handle(ctx(req), param(req, "formId"), AssignFacilitiesSchema.parse(req.body));
    if (!r.ok) throw r.error;
    return r.value;
  });
  app.post("/v1/collection-assignments/:assignmentId/move", async (req) => {
    const r = await req.container.handlers.moveAssignment.handle(ctx(req), param(req, "assignmentId"), MoveAssignmentSchema.parse(req.body));
    if (!r.ok) throw r.error;
    return { ok: true };
  });

  // What the last accepted visit already says about the facts a form carries forward.
  app.get("/v1/collection-forms/:formId/prefill", async (req) => {
    const placeId = z.object({ placeId: z.string().min(1).max(64) }).parse(req.query).placeId;
    const r = await req.container.handlers.getAssessmentPrefill.handle(ctx(req), param(req, "formId"), placeId);
    if (!r.ok) throw r.error;
    return r.value;
  });

  // Who did what to a record, and when (Phase 74.3c).
  app.get("/v1/collection-records/:recordId/history", async (req) => {
    const r = await req.container.handlers.getFormRecordHistory.handle(ctx(req), (req.params as { recordId: string }).recordId);
    if (!r.ok) throw r.error;
    return r.value;
  });
  // A record's score, its comparison with an earlier visit, the file of it, and a follow-up action from a low item.
  app.get("/v1/collection-records/:recordId/score", async (req) => {
    const r = await req.container.handlers.getRecordScore.handle(ctx(req), param(req, "recordId"));
    if (!r.ok) throw r.error;
    return r.value;
  });
  app.get("/v1/collection-records/:recordId/compare", async (req) => {
    const { against } = z.object({ against: z.string().min(1).max(64).optional() }).parse(req.query);
    const r = await req.container.handlers.compareVisits.handle(ctx(req), param(req, "recordId"), against);
    if (!r.ok) throw r.error;
    return r.value;
  });
  app.get("/v1/collection-records/:recordId/export", async (req, reply) => {
    const q = z.object({ format: z.enum(["PDF", "DOCX", "XLSX"]).default("PDF"), language: z.string().min(2).max(8).optional(), kind: z.enum(["RECORD", "STATUS"]).default("RECORD") }).parse(req.query);
    const r = await req.container.handlers.exportAssessment.handle(ctx(req), param(req, "recordId"), q.format, q.language, q.kind);
    if (!r.ok) throw r.error;
    reply.header("content-type", r.value.contentType);
    reply.header("content-disposition", `attachment; filename="${r.value.fileName.replace(/"/g, "")}"`);
    reply.header("x-content-type-options", "nosniff");
    reply.header("cache-control", "private, no-store");
    return r.value.bytes;
  });
  app.post("/v1/collection-records/:recordId/actions", async (req, reply) => {
    const r = await req.container.handlers.createCorrectiveAction.handle(ctx(req), param(req, "recordId"), CorrectiveActionSchema.parse(req.body));
    if (!r.ok) throw r.error;
    return reply.status(201).send(r.value);
  });

  // Ready-made forms, and reading a Word or Excel tool into a proposed form.
  app.get("/v1/form-kits", async (req) => ({ kits: req.container.handlers.listFormKits.handle() }));
  app.post("/v1/form-kits/apply", async (req, reply) => {
    const r = await req.container.handlers.applyFormKit.handle(ctx(req), ApplyKitSchema.parse(req.body));
    if (!r.ok) throw r.error;
    return reply.status(201).send(r.value);
  });
  app.post("/v1/collection-forms/propose", async (req) => {
    const data = await req.file({ limits: { fileSize: 10 * 1024 * 1024 + 1 } });
    if (!data) throw new Error("file required");
    const r = await req.container.handlers.proposeFormFromFile.handle(ctx(req), { name: data.filename ?? "tool", bytes: await data.toBuffer(), type: data.mimetype });
    if (!r.ok) throw r.error;
    return r.value;
  });

  // An XLSForm file (survey and choices sheets) read into a proposal; nothing is saved.
  app.post("/v1/collection-forms/propose/xlsform", async (req) => {
    const data = await req.file({ limits: { fileSize: 5 * 1024 * 1024 + 1 } });
    if (!data) throw new Error("file required");
    const r = await req.container.handlers.proposeFormFromXlsForm.handle(ctx(req), { bytes: await data.toBuffer() });
    if (!r.ok) throw r.error;
    return r.value;
  });
  // Who sees which records of a form (Phase 73.5).
  app.put("/v1/collection-forms/:formId/access", async (req) => {
    const r = await req.container.handlers.setFormAccess.handle(ctx(req), (req.params as { formId: string }).formId, SetFormAccessSchema.parse(req.body));
    if (!r.ok) throw r.error;
    return r.value;
  });
  // Closed periods and closing rules on a form (Phase 74.3a).
  app.put("/v1/collection-forms/:formId/locks", async (req) => {
    const r = await req.container.handlers.setFormLocks.handle(ctx(req), (req.params as { formId: string }).formId, SetFormLocksSchema.parse(req.body));
    if (!r.ok) throw r.error;
    return r.value;
  });
  // "When … then tell someone" rules on a form (Phase 74.3d).
  app.put("/v1/collection-forms/:formId/automations", async (req) => {
    const r = await req.container.handlers.setFormAutomations.handle(ctx(req), (req.params as { formId: string }).formId, SetFormAutomationsSchema.parse(req.body));
    if (!r.ok) throw r.error;
    return r.value;
  });
  // Bring records in from another system's web address (Phase 74.10). The address and key are used for this request only.
  app.post("/v1/collection-forms/:formId/import-from-api", async (req) => {
    const r = await req.container.handlers.importFromApi.handle(ctx(req), (req.params as { formId: string }).formId, ImportFromApiSchema.parse(req.body));
    if (!r.ok) throw r.error;
    return r.value;
  });
  // Saved views of a form's records (Phase 74.7).
  app.get("/v1/collection-forms/:formId/views", async (req) => {
    const r = await req.container.handlers.listFormViews.handle(ctx(req), (req.params as { formId: string }).formId);
    if (!r.ok) throw r.error;
    return r.value;
  });
  app.put("/v1/collection-forms/:formId/views", async (req) => {
    const r = await req.container.handlers.saveFormView.handle(ctx(req), (req.params as { formId: string }).formId, SaveFormViewSchema.parse(req.body));
    if (!r.ok) throw r.error;
    return r.value;
  });
  app.delete("/v1/collection-forms/:formId/views/:viewId", async (req) => {
    const { formId, viewId } = req.params as { formId: string; viewId: string };
    const r = await req.container.handlers.deleteFormView.handle(ctx(req), formId, viewId);
    if (!r.ok) throw r.error;
    return { ok: true };
  });
  // Finding and merging duplicate records of a form (Phase 74.3b). The scan reads only; a merge sets the others aside.
  app.post("/v1/collection-forms/:formId/duplicates", async (req) => {
    const r = await req.container.handlers.findFormDuplicates.handle(ctx(req), (req.params as { formId: string }).formId, FindFormDuplicatesSchema.parse(req.body ?? {}));
    if (!r.ok) throw r.error;
    return r.value;
  });
  app.post("/v1/collection-forms/:formId/merge", async (req) => {
    const r = await req.container.handlers.mergeFormRecords.handle(ctx(req), (req.params as { formId: string }).formId, MergeFormRecordsSchema.parse(req.body));
    if (!r.ok) throw r.error;
    return r.value;
  });
  // Per-person values that "my own value" rules compare an answer with (Phase 74.2).
  app.get("/v1/projects/:projectId/member-parameters", async (req) => {
    const r = await req.container.handlers.listMemberParameters.handle(ctx(req), (req.params as { projectId: string }).projectId);
    if (!r.ok) throw r.error;
    return r.value;
  });
  app.put("/v1/projects/:projectId/members/:userId/parameters/:key", async (req) => {
    const { projectId, userId, key } = req.params as { projectId: string; userId: string; key: string };
    const r = await req.container.handlers.setMemberParameter.handle(ctx(req), projectId, userId, key, SetMemberParameterSchema.parse(req.body).value);
    if (!r.ok) throw r.error;
    return { ok: true };
  });
  app.delete("/v1/projects/:projectId/members/:userId/parameters/:key", async (req) => {
    const { projectId, userId, key } = req.params as { projectId: string; userId: string; key: string };
    const r = await req.container.handlers.removeMemberParameter.handle(ctx(req), projectId, userId, key);
    if (!r.ok) throw r.error;
    return { ok: true };
  });
  // Records that already share the answers a "no repeats" rule forbids: listed, never changed.
  app.get("/v1/collection-forms/:formId/repeats", async (req) => {
    const r = await req.container.handlers.checkFormRepeats.handle(ctx(req), (req.params as { formId: string }).formId);
    if (!r.ok) throw r.error;
    return r.value;
  });
}
