import type { PrismaClient } from "@prisma/client";
import {
  ApplyFacilityConvergenceHandler, ApplyFormConvergenceHandler, PlanFormConvergenceHandler, ApplyImportHandler, ApplyMigrationHandler, ApplyTemplateHandler, AutomationRunner, AutomationRunsHandler, CombineHandler, CreateEntryLinkHandler, CreateListHandler,
  DeleteAutomationHandler, ExportHistoryHandler, GetEntryHandler, GetEntryHistoryHandler, GetListHandler, ListAccessRulesHandler, ListAutomationsHandler, ListEntriesHandler, ListEntryLinksHandler,
  ListListsHandler, ListLocksHandler, ListsFeedHandler, PreviewListChangeHandler, MergeEntriesHandler, MoveReviewHandler, PlanFacilityConvergenceHandler, PlanMigrationHandler, PreviewImportHandler, ProposeFromSheetHandler,
  ProposeFromXlsFormHandler, PublicEntryFormHandler, PublicSubmitEntryHandler, RecordWritePath, ResolveEntryLinkHandler, RestoreVersionHandler, RetireEntryHandler, RevokeEntryLinkHandler,
  RunDateAutomationsHandler, SaveAccessRulesHandler, SaveAutomationHandler, SaveEntryHandler, SaveLocksHandler, ScanDuplicatesHandler, SearchChoicesHandler, StarterTemplatesHandler,
  ProposeWorkspaceWithModelHandler, SyncEntriesHandler, UpdateListHandler, WorkOutHandler, type EntitlementService, type ILLMProvider, type ILlmUsageRepository, type IOrganizationRepository, type IAuditLogger, type IClock, type IIdGenerator, type IPersonNotifier,
} from "@donordesk/application";
import { PrismaCollectionFormRepository, PrismaCollectionRecordRepository } from "../repositories/collection.js";
import { PrismaFacilityFieldRepository } from "../repositories/facility-fields.js";
import { PrismaPlaceRepository } from "../repositories/places.js";
import { PrismaEntryStore, PrismaListStore } from "../repositories/records.js";
import { PrismaAutomationStore, PrismaEntryLinkStore, PrismaListSettings } from "../repositories/records-extras.js";

export interface RecordsModuleDeps {
  prisma: PrismaClient; ids: IIdGenerator; clock: IClock; audits: IAuditLogger; personNotifier: IPersonNotifier;
  /** For "describe what you track": the organisation, the usage ledger, the plan and the model (null when none is available). */
  organizations: IOrganizationRepository; llmUsage: ILlmUsageRepository; entitlements: Pick<EntitlementService, "resolve">; workspaceLlm: (tenantId: string) => Promise<ILLMProvider | null>;
}

/** The records platform (Phase 72). The only place that names the Prisma stores; every handler sees narrow ports. */
export function createRecordsModule(deps: RecordsModuleDeps) {
  const lists = new PrismaListStore(deps.prisma);
  const entries = new PrismaEntryStore(deps.prisma);
  const settings = new PrismaListSettings(deps.prisma);
  const automations = new PrismaAutomationStore(deps.prisma);
  const links = new PrismaEntryLinkStore(deps.prisma);
  const rules = settings.accessRules();
  const locks = settings.locks();
  const runner = new AutomationRunner(automations, lists, entries, deps.personNotifier, deps.clock);
  const d = { lists, listWriter: lists, entries, writer: entries, history: entries, audit: deps.audits, clock: deps.clock, ids: deps.ids, rules, locks, hooks: [runner] };
  const writePath = new RecordWritePath(d);
  runner.bind(writePath);
  const createList = new CreateListHandler(d);
  const settingsDeps = { ...d, automations, links, rules, locks };
  const conv = { places: new PrismaPlaceRepository(deps.prisma), fields: new PrismaFacilityFieldRepository(deps.prisma), lists };
  const formConv = { forms: new PrismaCollectionFormRepository(deps.prisma), records: new PrismaCollectionRecordRepository(deps.prisma), lists };
  return {
    writePath,
    /** Public pages: the visitor holds a token and no organisation. */
    resolveEntryLink: new ResolveEntryLinkHandler(links, deps.clock),
    handlers: {
      createList, previewListChange: new PreviewListChangeHandler(d), updateList: new UpdateListHandler(d), listLists: new ListListsHandler(d), getList: new GetListHandler(d),
      saveEntry: new SaveEntryHandler(d, writePath), getEntry: new GetEntryHandler(d), listEntries: new ListEntriesHandler(d), searchChoices: new SearchChoicesHandler(d),
      retireEntry: new RetireEntryHandler(d, writePath), entryHistory: new GetEntryHistoryHandler(d),
      previewImport: new PreviewImportHandler(d), applyImport: new ApplyImportHandler(d, writePath),
      scanDuplicates: new ScanDuplicatesHandler(d), mergeEntries: new MergeEntriesHandler(d, writePath),
      listAccessRules: new ListAccessRulesHandler(settingsDeps), saveAccessRules: new SaveAccessRulesHandler(settingsDeps),
      listLocks: new ListLocksHandler(settingsDeps), saveLocks: new SaveLocksHandler(settingsDeps),
      moveReview: new MoveReviewHandler(d, writePath), restoreVersion: new RestoreVersionHandler(d, writePath), exportEntryHistory: new ExportHistoryHandler(d),
      listAutomations: new ListAutomationsHandler(settingsDeps), saveAutomation: new SaveAutomationHandler(settingsDeps), deleteAutomation: new DeleteAutomationHandler(settingsDeps),
      automationRuns: new AutomationRunsHandler(settingsDeps), runDateAutomations: new RunDateAutomationsHandler(runner),
      listsFeed: new ListsFeedHandler(d), workOut: new WorkOutHandler(d), combineLists: new CombineHandler(d),
      starterTemplates: new StarterTemplatesHandler(), applyTemplate: new ApplyTemplateHandler(createList),
      proposeFromSheet: new ProposeFromSheetHandler(), proposeWorkspaceWithModel: new ProposeWorkspaceWithModelHandler(deps.organizations, deps.llmUsage, deps.workspaceLlm, deps.entitlements, deps.audits, deps.clock), proposeFromXlsForm: new ProposeFromXlsFormHandler(),
      planMigration: new PlanMigrationHandler(d), applyMigration: new ApplyMigrationHandler(d, writePath),
      planFacilityConvergence: new PlanFacilityConvergenceHandler(conv), applyFacilityConvergence: new ApplyFacilityConvergenceHandler(conv, createList, writePath),
      planFormConvergence: new PlanFormConvergenceHandler(formConv), applyFormConvergence: new ApplyFormConvergenceHandler(formConv, createList, writePath),
      createEntryLink: new CreateEntryLinkHandler(settingsDeps), listEntryLinks: new ListEntryLinksHandler(settingsDeps), revokeEntryLink: new RevokeEntryLinkHandler(settingsDeps),
      publicEntryForm: new PublicEntryFormHandler(d), publicSubmitEntry: new PublicSubmitEntryHandler(d, writePath), syncEntries: new SyncEntriesHandler(d, writePath),
    },
  };
}
export type RecordsModule = ReturnType<typeof createRecordsModule>;
