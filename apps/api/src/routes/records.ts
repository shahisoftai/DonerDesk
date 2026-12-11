import type { FastifyInstance } from "fastify";
import { ListDesignSchema, ListEntriesQuerySchema, RetireEntrySchema, SaveEntrySchema, SearchChoicesSchema, UpdateListSchema } from "@donordesk/contracts";
import type { DomainError, Result } from "@donordesk/domain";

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
}
