import {
  catalogueWith, datasetIdOf, datasetRowsToVisual, datasetSourceId, datasetToSource, guestColumns, hiddenOnLinks, rowsWithNotes, PERIOD_KEY_FIELD, PLACE_ID_FIELD,
  type DataSourceDef, type DatasetBlockData, type DatasetRowValues, type Result, type VisualRow,
} from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IDatasetRowStore, StoredDataset, StoredDatasetVersion } from "../../ports/datasets.js";
import type { MapPlace } from "@donordesk/domain";
import { COVERAGE_KEY, canSeeDataset, coverageRows, formColumns, formDatasetId, formDatasetParts, formRepeats, formRows } from "@donordesk/domain";
import type { IPlaceRepository } from "../../ports/places.js";
import type { ICollectionAssignmentRepository, ICollectionFormRepository, ICollectionRecordRepository } from "../../ports/collection.js";

/** Collection forms whose accepted records are offered as datasets (J6); optional so the module works without them. */
export interface FormRecordsReader { forms: Pick<ICollectionFormRepository, "listByProject" | "findById">; records: Pick<ICollectionRecordRepository, "listByForm">; /** Place names for the facility column. */ places?: Pick<IPlaceRepository, "list">; /** Facilities given to assessors, for the coverage source. */ assignments?: Pick<ICollectionAssignmentRepository, "listByForm"> }
import { visibleIds, viewerOf, type DatasetDeps } from "./dataset-shared.js";

/**
 * Datasets as catalogue sources (§3.2) and as the data of dataset blocks. Versions are immutable, so their rows are cached in memory by
 * version id (a small LRU): a canvas with ten visuals on one dataset reads its rows once. Everything is read under the viewer's own
 * access; a share link (`guest`) never sees a restricted dataset, its hidden columns, or its partner, donor and money columns.
 */
export interface DatasetFilter { source: string; column: string; values: string[] }

const MAX_CACHED = 12;

export class DatasetSources {
  private readonly cache = new Map<string, DatasetRowValues[]>();

  constructor(private readonly deps: DatasetDeps, private readonly rows: IDatasetRowStore, private readonly formsReader?: FormRecordsReader) {}

  /** The catalogue rows of the datasets the person can see (organisation ones and those of their projects). */
  async sourcesFor(ctx: AuthenticatedContext, projectId?: string): Promise<DataSourceDef[]> {
    const ids = await visibleIds(this.deps, ctx);
    if (!ids.ok) return [];
    const listed = await this.deps.catalog.list(ctx.tenant.tenantId, projectId ? [projectId] : [...ids.value]);
    if (!listed.ok) return [];
    const out: DataSourceDef[] = [];
    for (const d of listed.value.filter((x) => canSeeDataset(x, viewerOf(ctx)))) {
      const v = await this.current(ctx, d);
      if (v) out.push(datasetToSource(d, v.columns));
    }
    if (this.formsReader) {
      for (const pid of projectId ? [projectId] : [...ids.value]) {
        const forms = await this.formsReader.forms.listByProject(pid, ctx.tenant.tenantId);
        for (const f of forms.ok ? forms.value.filter((x) => x.status !== "DRAFT") : []) {
          const base = { scope: "PROJECT" as const, projectId: f.projectId, restricted: false };
          out.push(datasetToSource({ id: formDatasetId(f.id), name: `Form: ${f.name}`, description: "Accepted records of a collection form.", ...base }, formColumns(f.definition)));
          if (f.definition.subject) out.push(datasetToSource({ id: formDatasetId(f.id, COVERAGE_KEY), name: `Form: ${f.name} - Facility coverage`, description: "One row for each facility given to an assessor or assessed: how many of the facilities have been assessed.", ...base }, formColumns(f.definition, COVERAGE_KEY)));
          // Each repeating table (equipment, staff, medicines, findings) is its own source with a row per item.
          for (const repeat of formRepeats(f.definition)) out.push(datasetToSource({ id: formDatasetId(f.id, repeat.key), name: `Form: ${f.name} - ${repeat.label}`, description: "One row for each item of a repeating table, from accepted records.", ...base }, formColumns(f.definition, repeat.key)));
        }
      }
    }
    return out;
  }

  /** The data a dataset block resolves from, or undefined when it cannot be read for this viewer. */
  async blockData(ctx: AuthenticatedContext, sourceId: string, filters: readonly DatasetFilter[], options: { guest?: boolean } = {}): Promise<DatasetBlockData | undefined> {
    const id = datasetIdOf(sourceId);
    if (!id) return undefined;
    const form = formDatasetParts(id);
    if (form) return this.formData(ctx, sourceId, form.formId, form.repeatKey, filters, options);
    const found = await this.deps.catalog.findById(id, ctx.tenant.tenantId);
    if (!found.ok || !found.value) return undefined;
    const d = found.value;
    if (options.guest ? d.restricted : !canSeeDataset(d, viewerOf(ctx))) return undefined;
    if (d.projectId && !options.guest) { const ids = await visibleIds(this.deps, ctx); if (!ids.ok || !ids.value.has(d.projectId)) return undefined; }
    const v = await this.current(ctx, d);
    if (!v) return undefined;
    const all = await this.versionRows(ctx, v.id);
    if (!all) return undefined;
    const columns = options.guest ? guestColumns(v.columns, d.sharePolicy) : v.columns;
    const source = datasetToSource(d, columns);
    const allowed = new Set(source.fields.map((f) => f.id));
    const mine = filters.filter((f) => f.source === sourceId && allowed.has(f.column) && f.values.length > 0);
    let rows = datasetRowsToVisual(all);
    for (const f of mine) { const want = new Set(f.values.map((x) => x.toLowerCase())); rows = rows.filter((r) => want.has(String(r.values[f.column] ?? "").toLowerCase())); }
    if (options.guest) rows = rows.map((r) => ({ values: Object.fromEntries(Object.entries(r.values).filter(([k]) => allowed.has(k) || k === PLACE_ID_FIELD || k === PERIOD_KEY_FIELD)) as VisualRow["values"] }));
    const noted = rowsWithNotes(v.findings);
    const label = new Map(source.fields.map((f) => [f.id, f.label]));
    const places = await this.mapPlaces(ctx, all);
    return { source, rows, totalRows: all.length, notedRows: all.filter((r) => noted.has(r.rowNo)).length, filtered: mine.map((f) => `${label.get(f.column) ?? f.column}: ${f.values.slice(0, 3).join(", ")}${f.values.length > 3 ? "…" : ""}`), ...(places.length ? { places } : {}), ...(d.projectId ? { projectId: d.projectId } : {}) };
  }

  /** The places the rows matched and every area above them (for a map): names, levels, parents and codes only. */
  private async mapPlaces(ctx: AuthenticatedContext, rows: readonly DatasetRowValues[]): Promise<MapPlace[]> {
    const ids = new Set(rows.map((r) => r.placeId).filter((x): x is string => Boolean(x)));
    if (ids.size === 0) return [];
    const listed = await this.deps.places.list(ctx.tenant.tenantId);
    if (!listed.ok) return [];
    const byId = new Map(listed.value.map((p) => [p.id, p]));
    const keep = new Set<string>();
    for (const id of ids) { let p = byId.get(id); for (let i = 0; p && i < 8 && !keep.has(p.id); i += 1) { keep.add(p.id); p = p.parentId ? byId.get(p.parentId) : undefined; } }
    const path = (id: string): string => { const names: string[] = []; let p = byId.get(id); for (let i = 0; p && i < 8; i += 1) { names.unshift(p.name); p = p.parentId ? byId.get(p.parentId) : undefined; } return names.join(" › "); };
    return [...keep].map((id) => byId.get(id)!).map((p) => ({ id: p.id, name: p.name, adminLevel: p.adminLevel, path: path(p.id), kind: p.kind, ...(p.parentId ? { parentId: p.parentId } : {}), ...(p.country ? { country: p.country } : {}), ...(p.code ? { code: p.code } : {}), ...(p.latitude !== undefined ? { latitude: p.latitude } : {}), ...(p.longitude !== undefined ? { longitude: p.longitude } : {}) }));
  }

  /** A form's accepted records, read now (nothing is copied); a link reads them as a guest only when the canvas names the project. */
  private async formData(ctx: AuthenticatedContext, sourceId: string, formId: string, repeatKey: string | undefined, filters: readonly DatasetFilter[], options: { guest?: boolean }): Promise<DatasetBlockData | undefined> {
    if (!this.formsReader) return undefined;
    const f = await this.formsReader.forms.findById(formId, ctx.tenant.tenantId);
    if (!f.ok || !f.value) return undefined;
    if (!options.guest) { const ids = await visibleIds(this.deps, ctx); if (!ids.ok || !ids.value.has(f.value.projectId)) return undefined; }
    const recs = await this.formsReader.records.listByForm(formId, ctx.tenant.tenantId, "ACCEPTED");
    if (!recs.ok) return undefined;
    const columns = formColumns(f.value.definition, repeatKey);
    const source = datasetToSource({ id: formDatasetId(formId, repeatKey), name: `Form: ${f.value.name}${repeatKey === COVERAGE_KEY ? " - Facility coverage" : ""}`, description: "", scope: "PROJECT", projectId: f.value.projectId, restricted: false }, columns);
    const named = f.value.definition.subject && this.formsReader.places ? await this.formsReader.places.list(ctx.tenant.tenantId, { includeArchived: true }) : undefined;
    const tree = new Map((named?.ok ? named.value : []).map((p) => [p.id, p]));
    /** The name of a place and of the areas above it (region, district, sub-district), found by admin level. */
    const where = (id: string | undefined): { name: string | undefined; areas: Array<string | null> } => {
      const areas: Array<string | null> = [null, null, null];
      let at = id ? tree.get(id) : undefined;
      const name = at?.name;
      for (let hops = 0; at && hops < 8; hops += 1) { if (at.adminLevel >= 1 && at.adminLevel <= 3 && areas[at.adminLevel - 1] === null) areas[at.adminLevel - 1] = at.name; at = at.parentId ? tree.get(at.parentId) : undefined; }
      return { name, areas };
    };
    let rows: ReturnType<typeof datasetRowsToVisual>;
    let raw: ReturnType<typeof formRows>;
    if (repeatKey === COVERAGE_KEY) {
      const given = this.formsReader.assignments ? await this.formsReader.assignments.listByForm(formId, ctx.tenant.tenantId) : undefined;
      const done = new Map<string, number>();
      for (const r of recs.value) if (r.placeId) done.set(r.placeId, (done.get(r.placeId) ?? 0) + 1);
      const status = new Map((given?.ok ? given.value : []).map((a) => [a.placeId, a.status === "DONE" ? "Done" : a.status === "IN_PROGRESS" ? "In progress" : a.status === "NOT_VISITED" ? "Not visited" : "To do"]));
      const ids = new Set<string>([...status.keys(), ...done.keys()]);
      raw = coverageRows([...ids].map((id) => ({ placeId: id, facility: where(id).name ?? "Unknown place", areas: where(id).areas, status: status.get(id) ?? null, assessments: done.get(id) ?? 0 })), columns);
      rows = datasetRowsToVisual(raw);
    } else {
      const withNames = recs.value.map((r) => { const w = where(r.placeId); return r.placeId && w.name ? { ...r, placeName: w.name, areas: w.areas } : r; });
      raw = formRows(withNames, columns, repeatKey, f.value.definition);
      rows = datasetRowsToVisual(raw);
    }
    const mine = filters.filter((x) => x.source === sourceId && x.values.length);
    for (const x of mine) { const want = new Set(x.values.map((v) => v.toLowerCase())); rows = rows.filter((r) => want.has(String(r.values[x.column] ?? "").toLowerCase())); }
    const places = f.value.definition.subject ? await this.mapPlaces(ctx, raw) : [];
    return { source, rows, totalRows: recs.value.length, notedRows: 0, ...(places.length ? { places } : {}), filtered: mine.map((x) => `${x.column}: ${x.values.join(", ")}`) };
  }

  async catalogueFor(ctx: AuthenticatedContext, projectId?: string) { return catalogueWith(await this.sourcesFor(ctx, projectId)); }

  private async current(ctx: AuthenticatedContext, d: StoredDataset): Promise<StoredDatasetVersion | undefined> {
    if (!d.currentVersionId) return undefined;
    const v = await this.deps.catalog.findVersion(d.currentVersionId, ctx.tenant.tenantId);
    return v.ok && v.value ? v.value : undefined;
  }

  private async versionRows(ctx: AuthenticatedContext, versionId: string): Promise<DatasetRowValues[] | undefined> {
    const hit = this.cache.get(versionId);
    if (hit) { this.cache.delete(versionId); this.cache.set(versionId, hit); return hit; }
    const read: Result<DatasetRowValues[]> = await this.rows.read(ctx.tenant.tenantId, versionId);
    if (!read.ok) return undefined;
    this.cache.set(versionId, read.value);
    while (this.cache.size > MAX_CACHED) this.cache.delete(this.cache.keys().next().value!);
    return read.value;
  }
}

export { datasetSourceId, hiddenOnLinks };
