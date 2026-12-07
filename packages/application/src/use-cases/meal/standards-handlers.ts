import {
  DomainError, REGISTRY_KEYS, buildIatiResults, checkMappings, compareProportions, costPerResultByCurrency, indicatorReferenceSheet, meanEstimate, proportionEstimate, referenceSheetCsv,
  sampleSizeForMean, sampleSizeForProportion, type IatiIndicator, type IatiResult, type IndicatorMapping, type ReferenceSheetRow, type Result,
} from "@donordesk/domain";
import type { SetMappingsInput, StatsRequestInput } from "@donordesk/contracts";
import type { AuthenticatedContext } from "../../context.js";
import type { IIndicatorRepository } from "../../ports/logframe.js";
import type { GetProjectDataSheetHandler } from "../data-center/data-sheet.js";
import { MealAccess } from "../../services/meal-access.js";
import { docsOf, fail, ok, record, type MealDeps } from "./common.js";

/** Standards and exports (Phase 70.6), cost per result (70.7) and the statistics calculator (70.0). Each reads what already exists; none stores new figures. */
interface MappingDoc { byIndicator: Record<string, IndicatorMapping[]> }
const mappings = (d: MealDeps) => docsOf<MappingDoc>(d, "MAPPING");
const MAP_ID = (projectId: string) => `mappings:${projectId}`;
async function loadMappings(d: MealDeps, ctx: AuthenticatedContext, projectId: string) {
  const r = await mappings(d).load(ctx.tenant.tenantId, projectId, MAP_ID(projectId));
  return r.ok ? { rec: r.value, byIndicator: (r.value.doc as unknown as MappingDoc).byIndicator } : { rec: null, byIndicator: {} as MappingDoc["byIndicator"] };
}

export class GetMappingsHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string): Promise<Result<{ byIndicator: MappingDoc["byIndicator"] }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "results.view", "You cannot see indicator mappings");
    if (!allowed.ok) return allowed;
    return ok({ byIndicator: (await loadMappings(this.d, ctx, projectId)).byIndicator });
  }
}

export class SetIndicatorMappingsHandler {
  constructor(private readonly d: MealDeps, private readonly indicators: IIndicatorRepository) {}
  async handle(ctx: AuthenticatedContext, projectId: string, indicatorId: string, input: SetMappingsInput): Promise<Result<void, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", "You cannot change indicator mappings");
    if (!allowed.ok) return allowed;
    const ind = await this.indicators.findById(indicatorId, ctx.tenant.tenantId);
    if (!ind.ok) return ind;
    if (!ind.value || ind.value.projectId !== projectId) return fail(DomainError.notFound("Indicator", indicatorId));
    const list = input.mappings as IndicatorMapping[];
    const checked = checkMappings(list);
    if (!checked.ok) return fail(DomainError.validation(checked.message));
    const cur = await loadMappings(this.d, ctx, projectId), next = { byIndicator: { ...cur.byIndicator, [indicatorId]: list } };
    if (list.length === 0) delete next.byIndicator[indicatorId];
    const saved = cur.rec ? await mappings(this.d).save(cur.rec, next) : await mappings(this.d).create(ctx.tenant.tenantId, projectId, next, { id: MAP_ID(projectId) });
    if (!saved.ok) return saved;
    await record(this.d, ctx, projectId, "indicator.mappings_set", "indicator", indicatorId);
    return ok(undefined);
  }
}

export class GetReferenceSheetHandler {
  constructor(private readonly d: MealDeps, private readonly indicators: IIndicatorRepository) {}
  async handle(ctx: AuthenticatedContext, projectId: string, indicatorId: string, format: "json" | "csv"): Promise<Result<{ rows: ReferenceSheetRow[]; csv: string | null; filename: string }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "results.view", "You cannot see indicator reference sheets");
    if (!allowed.ok) return allowed;
    const found = await this.indicators.findById(indicatorId, ctx.tenant.tenantId);
    if (!found.ok) return found;
    const i = found.value;
    if (!i || i.projectId !== projectId) return fail(DomainError.notFound("Indicator", indicatorId));
    const m = (await loadMappings(this.d, ctx, projectId)).byIndicator[indicatorId] ?? [];
    const rows = indicatorReferenceSheet({
      code: i.code, name: i.name, type: i.type, unit: i.unit ?? null, frequency: i.frequency ?? null, baseline: i.baseline || null, target: i.target || null, dataSource: i.dataSource ?? null, method: i.meansOfVerification ?? null,
      ownerName: i.responsibleUserId ? "Named on the indicator page" : null, direction: i.semantics?.direction ?? null, disaggregation: i.disaggregationRequired ? ["Required: see the indicator's breakdown"] : [],
    }, m);
    return ok({ rows, csv: format === "csv" ? referenceSheetCsv(rows) : null, filename: `indicator-${i.code.replace(/[^A-Za-z0-9_-]/g, "_")}-reference-sheet.csv` });
  }
}

const num = (s: string | undefined) => { const n = s === undefined || s.trim() === "" ? NaN : Number(s.replace(/,/g, "")); return Number.isFinite(n) ? n : null; };
const IATI_TYPE: Record<string, IatiResult["type"]> = { OUTPUT: 1, OUTCOME: 2, GOAL: 3, IMPACT: 3 };

export class ExportIatiResultsHandler {
  constructor(private readonly d: MealDeps, private readonly sheet: Pick<GetProjectDataSheetHandler, "handle">, private readonly projectName: (ctx: AuthenticatedContext, projectId: string) => Promise<string | null>) {}
  /**
   * A results fragment for an IATI activity. The identifier is the one the organisation publishes under (given by the caller). Per-period targets are
   * not stated (the sheet holds cumulative targets), a rate's target is stated on each period, and a baseline is left out because its year is not recorded.
   */
  async handle(ctx: AuthenticatedContext, projectId: string, identifier: string): Promise<Result<{ xml: string; indicators: number }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "results.view", "You cannot export results");
    if (!allowed.ok) return allowed;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{2,60}$/.test(identifier)) return fail(DomainError.validation("Give the IATI identifier your organisation publishes under, for example GB-CHC-123456-PROJECT1."));
    const sheet = await this.sheet.handle(ctx, projectId);
    if (!sheet.ok) return sheet;
    const byLevel = new Map<string, IatiIndicator[]>();
    for (const ind of sheet.value.indicators) {
      const periods = sheet.value.periods.map((p) => {
        const cell = sheet.value.cells.find((c) => c.indicatorId === ind.id && c.periodId === p.id);
        return { start: p.start, end: p.end, target: ind.isRate ? num(ind.target) : null, actual: cell && !cell.notApplicable ? num(cell.periodValue) : null };
      }).filter((p) => p.actual !== null || p.target !== null);
      const list = byLevel.get(ind.level ?? "OTHER") ?? [];
      list.push({ title: `${ind.code} ${ind.name}`, measure: ind.isRate ? 2 : 1, ascending: !ind.lowerIsBetter, baselineYear: null, baselineValue: null, periods });
      byLevel.set(ind.level ?? "OTHER", list);
    }
    const results: IatiResult[] = [...byLevel.entries()].map(([level, indicators]) => ({ type: IATI_TYPE[level] ?? 9, title: level.charAt(0) + level.slice(1).toLowerCase(), indicators }));
    const title = (await this.projectName(ctx, projectId)) ?? identifier;
    await record(this.d, ctx, projectId, "export.iati_results", "project", projectId);
    return ok({ xml: buildIatiResults({ identifier, title, results }), indicators: sheet.value.indicators.length });
  }
}

export class GetCostPerResultHandler {
  constructor(private readonly d: MealDeps, private readonly sheet: Pick<GetProjectDataSheetHandler, "handle">) {}
  /** Approved spending to date divided by the result to date, per currency, for one countable indicator. Needs both finance and results access. */
  async handle(ctx: AuthenticatedContext, projectId: string, indicatorId: string): Promise<Result<{ ok: boolean; lines: Array<{ currency: string; perResult: number }>; reason: string | null; basis: string }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "finance.view", "You cannot see costs");
    if (!allowed.ok) return allowed;
    if (!MealAccess.can(ctx, "results.view")) return fail(DomainError.forbidden("You cannot see results"));
    const sheet = await this.sheet.handle(ctx, projectId);
    if (!sheet.ok) return sheet;
    const ind = sheet.value.indicators.find((i) => i.id === indicatorId);
    if (!ind) return fail(DomainError.notFound("Indicator", indicatorId));
    const rows = sheet.value.registerFinance ?? sheet.value.finance;
    const lastPer = new Map<string, number>();
    for (const p of sheet.value.periods) for (const r of rows.filter((x) => x.periodId === p.id)) { const v = num(r.expenditure); if (v !== null) lastPer.set(r.currency, Math.round(v * 100)); }
    const cells = sheet.value.periods.map((p) => sheet.value.cells.find((c) => c.indicatorId === indicatorId && c.periodId === p.id)).filter((c) => c && !c.notApplicable);
    const result = [...cells].reverse().map((c) => num(c!.cumulativeValue)).find((v) => v !== null) ?? null;
    // Period figures exist but no cumulative figure does: say so, instead of claiming nothing is recorded.
    const hasPeriodFigures = cells.some((c) => num(c!.periodValue) !== null);
    if (result === null && hasPeriodFigures) return ok({ ok: false, lines: [], reason: "This indicator has figures for single periods but no cumulative figure, so there is no total to divide the spending by.", basis: "Approved spending to date divided by the result to date. It is the whole project's spending, not only what was spent on this result." });
    const out = costPerResultByCurrency({ spentByCurrency: Object.fromEntries(lastPer), result, additive: !ind.isRate && (ind.type === "NUMBER" || ind.type === "CURRENCY") });
    const basis = "Approved spending to date divided by the result to date. It is the whole project's spending, not only what was spent on this result.";
    return ok(out.ok ? { ok: true, lines: out.lines.map((l) => ({ currency: l.currency, perResult: l.perResultMinor / 100 })), reason: null, basis } : { ok: false, lines: [], reason: out.reason, basis });
  }
}

/** The statistics calculator: a sample size, an interval, or a comparison of two rounds, each with its method. No project data is read. */
export class CalculateStatsHandler {
  async handle(ctx: AuthenticatedContext, input: StatsRequestInput): Promise<Result<unknown, DomainError>> {
    if (!MealAccess.can(ctx, "project.view")) return fail(DomainError.forbidden("You cannot use the calculator"));
    const wrap = <T>(r: { ok: true; value: T } | { ok: false; problem: { message: string } }) => (r.ok ? ok(r.value) : fail<T>(DomainError.validation(r.problem.message)));
    switch (input.kind) {
      case "PROPORTION": return wrap(proportionEstimate(input.successes ?? 0, input.n ?? 0, input.level));
      case "MEAN": return wrap(meanEstimate(input.values ?? [], input.level));
      case "COMPARE": return input.first && input.second ? wrap(compareProportions(input.first, input.second, input.level)) : fail(DomainError.validation("Give the counts for both rounds."));
      case "SAMPLE_PROPORTION": return wrap(sampleSizeForProportion({ margin: input.margin ?? 0.05, ...(input.expectedShare !== undefined ? { expectedShare: input.expectedShare } : {}), ...(input.level !== undefined ? { level: input.level } : {}), ...(input.population !== undefined ? { population: input.population } : {}), ...(input.designEffect !== undefined ? { designEffect: input.designEffect } : {}), ...(input.responseRate !== undefined ? { responseRate: input.responseRate } : {}) }));
      case "SAMPLE_MEAN": return wrap(sampleSizeForMean({ standardDeviation: input.standardDeviation ?? 0, margin: input.marginAbs ?? 0, ...(input.level !== undefined ? { level: input.level } : {}), ...(input.designEffect !== undefined ? { designEffect: input.designEffect } : {}), ...(input.responseRate !== undefined ? { responseRate: input.responseRate } : {}) }));
    }
  }
}
export const MAPPING_REGISTRIES = REGISTRY_KEYS;
