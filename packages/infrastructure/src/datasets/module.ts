import type { PrismaClient } from "@prisma/client";
import {
  ApiFormsHandler, AddDatasetLinkHandler, AddDatasetVersionHandler, CheckDatasetUploadHandler, DatasetProblemsSheetHandler, DatasetSources, DecideDatasetVersionHandler, DeleteDatasetHandler,
  GetDatasetHandler, ListDatasetKitsHandler, ListDatasetsHandler, MakeKitDashboardsHandler, PullDatasetConnectorHandler, RemoveDatasetLinkHandler, RestoreDatasetVersionHandler,
  SaveDatasetConnectorHandler, SaveDatasetHandler, RunScheduledDatasetPullsHandler, SetDatasetRestrictionHandler, SuggestDatasetLinksHandler, SyncDatasetLinksHandler, UpdateDatasetHandler, UploadDatasetFileHandler, VersionBuilder,
  actorFor, type BulkUpsertIndicatorUpdatesHandler, type FormRecordsReader, type IMemberParameters, type ListLookupReader, type CreateCanvasHandler, type DatasetDeps, type IConnectorFetch, type IIndicatorRepository, type IIndicatorUpdateRepository, type IReportingPeriodRepository,
} from "@donordesk/application";
import { DomainError, entryLabel, err, mayUseList, ok, readClauses } from "@donordesk/domain";
import { EnvConnectorSecrets, SafeConnectorHttp } from "../integrations/connector-adapters.js";
import { ExcelWorkbookReader } from "./workbook-reader.js";
import { PrismaDatasetCatalog, PrismaDatasetLinkRepository, PrismaDatasetRowStore, PrismaDatasetSecretStore } from "./repositories.js";

export interface DatasetsModuleDeps extends Omit<DatasetDeps, "catalog" | "listEntries"> {
  prisma: PrismaClient;
  /** Per-person values access rules compare an answer with (Phase 74.2). */
  memberParameters?: IMemberParameters;
  indicators: IIndicatorRepository;
  updates: IIndicatorUpdateRepository;
  periods: IReportingPeriodRepository;
  bulkSave: Pick<BulkUpsertIndicatorUpdatesHandler, "handle">;
  createCanvas: Pick<CreateCanvasHandler, "handle">;
  /** Collection forms whose accepted records are offered as datasets (J6). */
  forms?: FormRecordsReader | undefined;
  /** The lists a form chooses from, read as the viewer (Phase 73.6). */
  lists?: (ListLookupReader & { entries: Pick<import("@donordesk/application").IEntryReader, "query" | "findById"> }) | undefined;
}

const REASONS: Record<string, string> = { UNSAFE_ADDRESS: "the address is not a public https address", UNREACHABLE: "the server could not be reached", UNAUTHORIZED: "the key was refused", NOT_FOUND: "the address was not found", SERVER_ERROR: "the server had an error", TIMEOUT: "it took too long to answer", TOO_BIG: "the answer was too large", BAD_REPLY: "the answer could not be read" };

/** Phase 54 datasets as one module: repositories, the provider the canvas and the Studio read, and the handlers. */
export function createDatasetsModule(deps: DatasetsModuleDeps) {
  const catalog = new PrismaDatasetCatalog(deps.prisma);
  const rows = new PrismaDatasetRowStore(deps.prisma);
  const links = new PrismaDatasetLinkRepository(deps.prisma);
  const secrets = new PrismaDatasetSecretStore(deps.prisma, new EnvConnectorSecrets());
  const http = new SafeConnectorHttp();
  const fetchJson: IConnectorFetch = { getJson: async (url, headers) => { const r = await http.get(url, headers); return r.ok ? ok(r.json) : err(DomainError.validation(REASONS[r.reason] ?? r.reason)); } };
  const reader = new ExcelWorkbookReader();
  // The entries of a list, as the person running the check may see them (the list's own access rules apply).
  const listEntries = deps.lists ? {
    entriesOf: async (ctx: Parameters<NonNullable<DatasetDeps["listEntries"]>["entriesOf"]>[0], listId: string) => {
      const l = deps.lists!;
      const list = await l.lists.findById(ctx.tenant.tenantId, listId);
      if (!list.ok || !list.value || list.value.retiredAt) return undefined;
      const rules = await l.rules.forList(ctx.tenant.tenantId, listId);
      if (!rules.ok) return undefined;
      const actor = actorFor({ tenantId: ctx.tenant.tenantId, userId: ctx.tenant.userId, role: ctx.tenant.role, external: ctx.tenant.external === true });
      if (!mayUseList(rules.value, actor)) return undefined;
      const restrict = readClauses(rules.value, actor, "SEE");
      if (restrict && restrict.length === 0) return [];
      const found = await l.entries.query(ctx.tenant.tenantId, listId, { limit: 5000, offset: 0, state: "LIVE", restrict: restrict ?? undefined });
      return found.ok ? found.value.entries.map((e) => ({ id: e.id, label: entryLabel(list.value!, e) })) : undefined;
    },
  } : undefined;
  const d: DatasetDeps = { catalog, visible: deps.visible, audit: deps.audit, clock: deps.clock, ids: deps.ids, storage: deps.storage, places: deps.places, listEntries };
  const builder = new VersionBuilder(d, reader, rows);
  const sources = new DatasetSources(d, rows, deps.forms, deps.lists, deps.memberParameters);
  const linkDeps = { links, rows, indicators: deps.indicators, updates: deps.updates, periods: deps.periods, places: deps.places, save: deps.bulkSave };
  const syncLinks = new SyncDatasetLinksHandler(d, linkDeps);
  const pull = new PullDatasetConnectorHandler(d, secrets, fetchJson, builder, reader, syncLinks);
  return {
    sources,
    pull,
    catalog,
    handlers: {
      uploadDatasetFile: new UploadDatasetFileHandler(d, reader),
      checkDatasetUpload: new CheckDatasetUploadHandler(d, reader, rows),
      datasetProblemsSheet: new DatasetProblemsSheetHandler(d, reader),
      saveDataset: new SaveDatasetHandler(d, builder),
      addDatasetVersion: new AddDatasetVersionHandler(d, builder),
      decideDatasetVersion: new DecideDatasetVersionHandler(d),
      restoreDatasetVersion: new RestoreDatasetVersionHandler(d),
      updateDataset: new UpdateDatasetHandler(d),
      setDatasetRestriction: new SetDatasetRestrictionHandler(d),
      deleteDataset: new DeleteDatasetHandler(d, builder),
      listDatasets: new ListDatasetsHandler(d),
      getDataset: new GetDatasetHandler(d, links),
      listDatasetKits: new ListDatasetKitsHandler(),
      makeKitDashboards: new MakeKitDashboardsHandler(d, deps.createCanvas),
      addDatasetLink: new AddDatasetLinkHandler(d, linkDeps, syncLinks),
      removeDatasetLink: new RemoveDatasetLinkHandler(d, links),
      syncDatasetLinks: syncLinks,
      suggestDatasetLinks: new SuggestDatasetLinksHandler(d, deps.indicators),
      saveDatasetConnector: new SaveDatasetConnectorHandler(d, secrets),
      pullDatasetConnector: pull,
      runScheduledDatasetPulls: new RunScheduledDatasetPullsHandler(d, pull),
      apiForms: deps.forms ? new ApiFormsHandler(deps.forms.forms, sources) : undefined,
    },
  };
}

export type DatasetsHandlers = ReturnType<typeof createDatasetsModule>["handlers"];
