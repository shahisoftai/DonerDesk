import type { FastifyInstance } from "fastify";
import {
  AccessRulesSchema, AutomationSchema, CombineSchema, EntryLinkSchema, ImportEntriesSchema, ListDesignSchema, ListEntriesQuerySchema, LocksSchema, MergeEntriesSchema, MigrationSchema,
  ProposeFromWordsSchema, ProposeSheetSchema, ProposeXlsFormSchema, PublicEntrySchema, RestoreVersionSchema, RetireEntrySchema, ReviewMoveSchema, SaveEntrySchema, ScanDuplicatesSchema, SearchChoicesSchema,
  SyncEntriesSchema, UpdateListSchema, WorkOutSchema,
} from "@donordesk/contracts";
import type { DomainError, Result } from "@donordesk/domain";
import { createContainer, type Container } from "@donordesk/infrastructure";
import type { FastifyReply } from "fastify";

/**
 * Lists and their entries (Phase 72). Thin: validate, call one handler, throw its error. Every entry write goes through the one
 * write path (`RecordWritePath`), whichever route it arrives by.
 */
export async function registerRecordRoutes(app: FastifyInstance) {
  const ctx = (req: { tenant: unknown; id: string }) => ({ tenant: req.tenant as never, requestId: req.id });
  const p = (req: { params: unknown }, k: string) => (req.params as Record<string, string>)[k]!;
  const value = <T>(r: Result<T, DomainError>): T => { if (!r.ok) throw r.error; return r.value; };
  const h = (req: { container: { handlers: unknown } }) => req.container.handlers as import("@donordesk/infrastructure").Container["handlers"];

  app.get("/v1/lists", async (req) => value(await h(req).listLists.handle(ctx(req))));
  app.post("/v1/lists", async (req, reply) => reply.status(201).send(value(await h(req).createList.handle(ctx(req), ListDesignSchema.parse(req.body) as never))));
  app.get("/v1/lists/:listId", async (req) => value(await h(req).getList.handle(ctx(req), p(req, "listId"))));
  app.put("/v1/lists/:listId", async (req) => value(await h(req).updateList.handle(ctx(req), p(req, "listId"), UpdateListSchema.parse(req.body) as never)));
  app.get("/v1/lists/:listId/entries", async (req) => value(await h(req).listEntries.handle(ctx(req), p(req, "listId"), ListEntriesQuerySchema.parse(req.query))));
  app.post("/v1/lists/:listId/entries", async (req, reply) => reply.status(201).send(value(await h(req).saveEntry.handle(ctx(req), p(req, "listId"), SaveEntrySchema.parse(req.body)))));
  app.post("/v1/lists/:listId/choices", async (req) => {
    const body = SearchChoicesSchema.parse(req.body);
    return value(await h(req).searchChoices.handle(ctx(req), { listId: p(req, "listId"), field: body.field, ...(body.search ? { search: body.search } : {}), ...(body.answers ? { answers: body.answers } : {}) }));
  });
  app.get("/v1/list-entries/:entryId", async (req) => value(await h(req).getEntry.handle(ctx(req), p(req, "entryId"))));
  app.get("/v1/list-entries/:entryId/history", async (req) => value(await h(req).entryHistory.handle(ctx(req), p(req, "entryId"))));
  app.post("/v1/list-entries/:entryId/retire", async (req) => value(await h(req).retireEntry.handle(ctx(req), p(req, "entryId"), RetireEntrySchema.parse(req.body).retire)));

  // ----- Phase 72.2 - 72.10 -----
  app.get("/v1/list-templates", async (req) => h(req).starterTemplates.handle());
  app.post("/v1/list-templates/:key/apply", async (req, reply) => reply.status(201).send(value(await h(req).applyTemplate.handle(ctx(req), p(req, "key")))));
  app.post("/v1/lists/propose/sheet", async (req) => { const b = ProposeSheetSchema.parse(req.body); return value(h(req).proposeFromSheet.handle(ctx(req), b.name, b.text)); });
  app.post("/v1/lists/propose/xlsform", async (req) => { const b = ProposeXlsFormSchema.parse(req.body); return value(h(req).proposeFromXlsForm.handle(ctx(req), b.name, b.survey, b.choices)); });
  app.post("/v1/lists/:listId/impact", async (req) => value(await h(req).previewListChange.handle(ctx(req), p(req, "listId"), (ListDesignSchema.pick({ definition: true }).parse(req.body).definition) as never)));
  app.post("/v1/lists/propose/words", async (req) => value(await h(req).proposeWorkspaceWithModel.handle(ctx(req), ProposeFromWordsSchema.parse(req.body).text)));
  app.post("/v1/lists/sync", async (req) => value(await h(req).syncEntries.handle(ctx(req), SyncEntriesSchema.parse(req.body).items)));
  app.post("/v1/lists/combine", async (req) => value(await h(req).combineLists.handle(ctx(req), CombineSchema.parse(req.body).parts)));
  app.get("/v1/lists/facility-convergence", async (req) => value(await h(req).planFacilityConvergence.handle(ctx(req))));
  app.get("/v1/lists/form-convergence/:formId", async (req) => value(await h(req).planFormConvergence.handle(ctx(req), p(req, "formId"))));
  app.post("/v1/lists/form-convergence/:formId", async (req) => value(await h(req).applyFormConvergence.handle(ctx(req), p(req, "formId"))));
  app.post("/v1/lists/facility-convergence", async (req) => value(await h(req).applyFacilityConvergence.handle(ctx(req))));
  app.post("/v1/lists/:listId/import/preview", async (req) => value(await h(req).previewImport.handle(ctx(req), p(req, "listId"), ImportEntriesSchema.parse(req.body).rows)));
  app.post("/v1/lists/:listId/import/apply", async (req) => { const b = ImportEntriesSchema.parse(req.body); return value(await h(req).applyImport.handle(ctx(req), p(req, "listId"), b.rows, b.onDuplicate)); });
  app.post("/v1/lists/:listId/duplicates", async (req) => value(await h(req).scanDuplicates.handle(ctx(req), p(req, "listId"), ScanDuplicatesSchema.parse(req.body).fields)));
  app.post("/v1/lists/:listId/merge", async (req) => { const b = MergeEntriesSchema.parse(req.body); return value(await h(req).mergeEntries.handle(ctx(req), p(req, "listId"), b.keepId, b.otherId)); });
  app.get("/v1/lists/:listId/access", async (req) => value(await h(req).listAccessRules.handle(ctx(req), p(req, "listId"))));
  app.put("/v1/lists/:listId/access", async (req) => value(await h(req).saveAccessRules.handle(ctx(req), p(req, "listId"), AccessRulesSchema.parse(req.body).rules as never)));
  app.get("/v1/lists/:listId/locks", async (req) => value(await h(req).listLocks.handle(ctx(req), p(req, "listId"))));
  app.put("/v1/lists/:listId/locks", async (req) => value(await h(req).saveLocks.handle(ctx(req), p(req, "listId"), LocksSchema.parse(req.body).locks as never)));
  app.get("/v1/lists/:listId/automations", async (req) => value(await h(req).listAutomations.handle(ctx(req), p(req, "listId"))));
  app.put("/v1/lists/:listId/automations", async (req) => value(await h(req).saveAutomation.handle(ctx(req), p(req, "listId"), AutomationSchema.parse(req.body) as never)));
  app.delete("/v1/lists/:listId/automations/:id", async (req) => { value(await h(req).deleteAutomation.handle(ctx(req), p(req, "listId"), p(req, "id"))); return { ok: true }; });
  app.get("/v1/lists/:listId/automations/:id/runs", async (req) => value(await h(req).automationRuns.handle(ctx(req), p(req, "listId"), p(req, "id"))));
  app.post("/v1/lists/:listId/work-out", async (req) => value(await h(req).workOut.handle(ctx(req), p(req, "listId"), WorkOutSchema.parse(req.body) as never)));
  app.post("/v1/lists/:listId/migrations/plan", async (req) => value(await h(req).planMigration.handle(ctx(req), p(req, "listId"), MigrationSchema.parse(req.body))));
  app.post("/v1/lists/:listId/migrations/apply", async (req) => value(await h(req).applyMigration.handle(ctx(req), p(req, "listId"), MigrationSchema.parse(req.body))));
  app.get("/v1/lists/:listId/links", async (req) => value(await h(req).listEntryLinks.handle(ctx(req), p(req, "listId"))));
  app.post("/v1/lists/:listId/links", async (req, reply) => reply.status(201).send(value(await h(req).createEntryLink.handle(ctx(req), p(req, "listId"), EntryLinkSchema.parse(req.body)))));
  app.delete("/v1/list-links/:id", async (req) => { value(await h(req).revokeEntryLink.handle(ctx(req), p(req, "id"))); return { ok: true }; });
  app.post("/v1/list-entries/:entryId/review", async (req) => { const b = ReviewMoveSchema.parse(req.body); return value(await h(req).moveReview.handle(ctx(req), p(req, "entryId"), b.move, b.reason)); });
  app.post("/v1/list-entries/:entryId/restore", async (req) => value(await h(req).restoreVersion.handle(ctx(req), p(req, "entryId"), RestoreVersionSchema.parse(req.body).version)));
  app.get("/v1/list-entries/:entryId/history.csv", async (req, reply) => {
    const csv = value(await h(req).exportEntryHistory.handle(ctx(req), p(req, "entryId")));
    return reply.header("content-type", "text/csv; charset=utf-8").header("content-disposition", 'attachment; filename="history.csv"').send(`\uFEFF${csv}`);
  });
}

/**
 * The public side of lists (Phase 72.3): no session. A link token is the only thing the visitor holds, so it is looked up on the admin
 * container; the entry is then written on the organisation's own container as a limited person. Every unusable case answers the same 404.
 */
export async function registerPublicEntryRoutes(app: FastifyInstance, admin: Container) {
  const gone = (reply: FastifyReply) => { reply.code(404); return { title: "This page is not available" }; };
  const noStore = (reply: FastifyReply) => { reply.header("cache-control", "private, no-store"); reply.header("x-robots-tag", "noindex, nofollow"); };
  const visitor = (link: { tenantId: { toString(): string }; linkId: string }) => ({ tenant: { tenantId: link.tenantId, userId: `link:${link.linkId}`, role: "FIELD_OFFICER" } as never, requestId: "public" });

  app.get("/public/entries/:token", async (req, reply) => {
    noStore(reply);
    const link = await admin.resolveEntryLink.handle((req.params as { token: string }).token);
    if (!link.ok) return gone(reply);
    const tenant = createContainer({ tenantId: link.value.tenantId.toString() });
    const r = await tenant.handlers.publicEntryForm.handle(visitor(link.value), link.value.listId);
    return r.ok ? r.value : gone(reply);
  });
  app.post("/public/entries/:token", async (req, reply) => {
    noStore(reply);
    const link = await admin.resolveEntryLink.handle((req.params as { token: string }).token);
    if (!link.ok) return gone(reply);
    const tenant = createContainer({ tenantId: link.value.tenantId.toString() });
    const b = PublicEntrySchema.parse(req.body);
    const r = await tenant.handlers.publicSubmitEntry.handle(visitor(link.value), link.value.listId, b.answers, b.entryId);
    if (!r.ok) throw r.error;
    return reply.status(201).send({ received: true });
  });
}
