import type { PrismaClient } from "@prisma/client";
import {
  CreateListHandler, GetEntryHandler, GetEntryHistoryHandler, GetListHandler, ListEntriesHandler, ListListsHandler, RecordWritePath, RetireEntryHandler, SaveEntryHandler,
  SearchChoicesHandler, UpdateListHandler, type IAuditLogger, type IClock, type IIdGenerator,
} from "@donordesk/application";
import { PrismaEntryStore, PrismaListStore } from "../repositories/records.js";

export interface RecordsModuleDeps { prisma: PrismaClient; ids: IIdGenerator; clock: IClock; audits: IAuditLogger }

/** The records platform (Phase 72). The only place that names the Prisma stores; every handler sees narrow ports. */
export function createRecordsModule(deps: RecordsModuleDeps) {
  const lists = new PrismaListStore(deps.prisma);
  const entries = new PrismaEntryStore(deps.prisma);
  const d = { lists, listWriter: lists, entries, writer: entries, history: entries, audit: deps.audits, clock: deps.clock, ids: deps.ids };
  const writePath = new RecordWritePath(d);
  return {
    writePath,
    handlers: {
      createList: new CreateListHandler(d), updateList: new UpdateListHandler(d), listLists: new ListListsHandler(d), getList: new GetListHandler(d),
      saveEntry: new SaveEntryHandler(d, writePath), getEntry: new GetEntryHandler(d), listEntries: new ListEntriesHandler(d), searchChoices: new SearchChoicesHandler(d),
      retireEntry: new RetireEntryHandler(d, writePath), entryHistory: new GetEntryHistoryHandler(d),
    },
  };
}
export type RecordsModule = ReturnType<typeof createRecordsModule>;
