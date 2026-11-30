import test from "node:test";
import assert from "node:assert/strict";
import { TenantId } from "@donordesk/domain";
import { GetFacilityRegistryHandler, SaveFacilityFieldsHandler, SetFacilityDetailsHandler, ImportFacilitySheetHandler } from "../dist/index.js";

const tenantId = TenantId.create("tenant-a");
const ctxFor = (userId, role) => ({ tenant: { tenantId, userId, role }, requestId: "r" });
const ADMIN = ctxFor("a", "ADMIN"); const PM = ctxFor("pm", "PROJECT_MANAGER"); const VIEWER = ctxFor("v", "VIEWER");
const ok = (value) => ({ ok: true, value });

function world() {
  const store = new Map([
    ["d1", { id: "d1", tenantId, name: "Gulu District", kind: "AREA", adminLevel: 2, aliases: [], archived: false, createdById: "x" }],
    ["f1", { id: "f1", tenantId, name: "Gulu Clinic", kind: "POINT", adminLevel: 4, parentId: "d1", code: "F-1", facility: true, facilityType: "PHC", aliases: [], archived: false, createdById: "x" }],
    ["s1", { id: "s1", tenantId, name: "Not a facility", kind: "POINT", adminLevel: 4, parentId: "d1", aliases: [], archived: false, createdById: "x" }],
  ]);
  let fields = []; const audit = [];
  const places = { list: async () => ok([...store.values()]), findById: async (id) => ok(store.get(id) ?? null), createMany: async () => ok(undefined), update: async (p) => { store.set(p.id, p); return ok(undefined); } };
  const fieldRepo = { find: async () => ok(fields), save: async (_t, f) => { fields = f; return ok(undefined); } };
  const typeRepo = { find: async () => ok([{ key: "PHC", label: "Primary health care" }]), save: async () => ok(undefined) };
  const log = { record: async (e) => void audit.push(e) };
  const details = new SetFacilityDetailsHandler(places, fieldRepo, log);
  return { store, audit, get: new GetFacilityRegistryHandler(places, fieldRepo, typeRepo), save: new SaveFacilityFieldsHandler(fieldRepo, typeRepo, log), details, imp: new ImportFacilitySheetHandler(places, fieldRepo, details) };
}
const defs = { fields: [{ label: "Beds", kind: "NUMBER" }, { label: "Status", kind: "CHOICE", options: ["Open", "Closed"] }] };

test("only an administrator defines fields; the key comes from the name; bad lists are refused and audited when saved", async () => {
  const w = world();
  assert.equal((await w.save.handle(PM, defs)).error.code, "FORBIDDEN");
  assert.match((await w.save.handle(ADMIN, { fields: [{ label: "Pick", kind: "CHOICE", options: ["one"] }] })).error.message, /two choices/);
  const r = await w.save.handle(ADMIN, defs);
  assert.deepEqual(r.value.map((f) => f.key), ["beds", "status"]);
  assert.equal(w.audit.at(-1).eventType, "organization.facility_fields_saved");
});

test("a project editor saves a facility's details; a viewer cannot; a non-facility is refused; empty removes", async () => {
  const w = world(); await w.save.handle(ADMIN, defs);
  assert.equal((await w.details.handle(VIEWER, "f1", { beds: "5" })).error.code, "FORBIDDEN");
  assert.match((await w.details.handle(PM, "s1", { beds: "5" })).error.message, /facility/);
  assert.match((await w.details.handle(PM, "f1", { beds: "1,250" })).error.message, /unclear/);
  const r = await w.details.handle(PM, "f1", { beds: "12", status: "open" });
  assert.deepEqual(r.value.values, { beds: 12, status: "Open" });
  assert.deepEqual(w.store.get("f1").attributes, { beds: 12, status: "Open" });
  await w.details.handle(PM, "f1", { beds: "" });
  assert.deepEqual(w.store.get("f1").attributes, { status: "Open" });
});

test("the registry lists live facilities with completeness and a spreadsheet", async () => {
  const w = world(); await w.save.handle(ADMIN, defs); await w.details.handle(PM, "f1", { beds: 7 });
  const r = (await w.get.handle(VIEWER)).value;
  assert.equal(r.rows.length, 1); assert.equal(r.rows[0].filled, 1); assert.equal(r.rows[0].applicable, 2);
  assert.equal(r.canEdit, false); assert.ok(r.csv.startsWith("Code,Name,Where,Type,Beds,Status"));
});

test("a sheet check saves nothing; applying saves all; one bad row blocks all of it", async () => {
  const w = world(); await w.save.handle(ADMIN, defs);
  const bad = (await w.imp.handle(PM, { text: "Code,Beds\nF-1,9\nF-9,3\n", apply: true })).value;
  assert.equal(bad.applied, false); assert.equal(bad.problems[0].row, 3); assert.equal(w.store.get("f1").attributes, undefined);
  const check = (await w.imp.handle(PM, { text: "Code,Beds\nF-1,9\n", apply: false })).value;
  assert.equal(check.applied, false); assert.equal(check.facilities, 1); assert.equal(w.store.get("f1").attributes, undefined);
  const done = (await w.imp.handle(PM, { text: "Code,Beds\nF-1,9\n", apply: true })).value;
  assert.equal(done.applied, true); assert.deepEqual(w.store.get("f1").attributes, { beds: 9 });
  assert.equal((await w.imp.handle(VIEWER, { text: "Code,Beds\nF-1,9\n", apply: true })).error.code, "FORBIDDEN");
});
