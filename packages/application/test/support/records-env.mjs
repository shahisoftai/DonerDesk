import * as app from "../../dist/index.js";
import { inMemoryRecords } from "./in-memory-records.mjs";

let n = 0;
/** The whole records module over in-memory stores, wired the way the container wires the real one. */
export function recordsEnv() {
  const s = inMemoryRecords();
  const sent = [];
  const audits = [];
  const now = { value: new Date("2026-12-12T10:00:00Z") };
  const clock = { now: () => now.value };
  const ids = { generate: () => `id_${String(++n).padStart(8, "0")}` };
  const runner = new app.AutomationRunner(s.automations, s.listReader, s.entryReader, { send: async (x) => { sent.push(x); } }, clock);
  const d = { lists: s.listReader, listWriter: s.listWriter, entries: s.entryReader, writer: s.writer, history: s.historyReader, audit: { record: async (a) => { audits.push(a); } }, clock, ids, rules: s.rules, locks: s.locks, hooks: [runner] };
  const path = new app.RecordWritePath(d);
  runner.bind(path);
  const sd = { ...d, automations: s.automations, links: s.entryLinks, rules: s.rules, locks: s.locks };
  const create = new app.CreateListHandler(d);
  const h = {
    create, save: new app.SaveEntryHandler(d, path), get: new app.GetEntryHandler(d), list: new app.ListEntriesHandler(d), choices: new app.SearchChoicesHandler(d), retire: new app.RetireEntryHandler(d, path),
    history: new app.GetEntryHistoryHandler(d), previewImport: new app.PreviewImportHandler(d), applyImport: new app.ApplyImportHandler(d, path), scan: new app.ScanDuplicatesHandler(d), merge: new app.MergeEntriesHandler(d, path),
    saveAccess: new app.SaveAccessRulesHandler(sd), saveLocks: new app.SaveLocksHandler(sd), review: new app.MoveReviewHandler(d, path), restore: new app.RestoreVersionHandler(d, path), exportHistory: new app.ExportHistoryHandler(d),
    saveAutomation: new app.SaveAutomationHandler(sd), automationRuns: new app.AutomationRunsHandler(sd), runDate: new app.RunDateAutomationsHandler(runner),
    workOut: new app.WorkOutHandler(d), combine: new app.CombineHandler(d), applyTemplate: new app.ApplyTemplateHandler(create), proposeSheet: new app.ProposeFromSheetHandler(),
    planMigration: new app.PlanMigrationHandler(d), applyMigration: new app.ApplyMigrationHandler(d, path), preview: new app.PreviewListChangeHandler(d), update: new app.UpdateListHandler(d),
    createLink: new app.CreateEntryLinkHandler(sd), revokeLink: new app.RevokeEntryLinkHandler(sd), resolveLink: new app.ResolveEntryLinkHandler(s.entryLinks, clock),
    publicForm: new app.PublicEntryFormHandler(d), publicSubmit: new app.PublicSubmitEntryHandler(d, path), sync: new app.SyncEntriesHandler(d, path),
  };
  const ctx = (role = "ADMIN", userId = "u-" + role.toLowerCase()) => ({ tenant: { tenantId: "t1", userId, role }, requestId: "r" });
  return { s, d, sd, path, h, ctx, sent, audits, now, runner };
}

/** Facilities and Visits (a visit chooses a facility), the pair most tests start from. */
export async function twoLists(env, extra = {}) {
  const admin = env.ctx("ADMIN");
  const fac = (await env.h.create.handle(admin, { name: "Facilities", noun: "facility", definition: { fields: [
    { key: "name", label: "Name", type: "TEXT", required: true }, { key: "district", label: "District", type: "TEXT" }, ...(extra.facilityFields ?? []),
  ] }, noRepeats: [{ id: "r1", fields: ["name"] }], displayFields: ["name"], ...(extra.facility ?? {}) })).value;
  const vis = (await env.h.create.handle(admin, { name: "Visits", noun: "visit", definition: { fields: [
    { key: "facility", label: "Facility", type: "REFERENCE", list: fac.id }, { key: "on", label: "Visited on", type: "DATE" }, { key: "status", label: "Status", type: "TEXT" }, ...(extra.visitFields ?? []),
  ] }, ...(extra.visit ?? {}) })).value;
  return { fac, vis };
}
