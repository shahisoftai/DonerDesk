import test from "node:test";
import assert from "node:assert/strict";
import { UpdateMyProfileHandler, SetMyAvatarHandler, GetAvatarHandler } from "../dist/index.js";
import { TenantId, ok } from "@donordesk/domain";

const tenantId = TenantId.create("tenant-1");
const ctx = { tenant: { tenantId, userId: "u1", role: "FIELD_OFFICER" }, requestId: "r" };

function fakes() {
  const user = { name: "Amina Khan", id: { toString: () => "u1" }, rename(n) { this.name = n; } };
  const state = { details: null, avatar: null, audits: [] };
  const users = { findById: async () => ok(user), update: async (u) => ok(u) };
  const profiles = {
    get: async () => ok({ jobTitle: null, phone: null, hasAvatar: false, avatarUpdatedAt: null }),
    saveDetails: async (_t, _u, d) => { state.details = d; return ok(undefined); },
    setAvatar: async (_t, _u, p) => { state.avatar = p; return ok(undefined); },
    clearAvatar: async () => ok(undefined),
    readAvatar: async () => ok(state.avatar ? { ...state.avatar, updatedAt: new Date() } : null),
  };
  const audit = { record: async (e) => { state.audits.push(e); } };
  return { user, users, profiles, audit, state };
}

test("a person edits their own details; an empty title clears it; the audit row names fields, never values", async () => {
  const f = fakes();
  const h = new UpdateMyProfileHandler(f.users, f.profiles, f.audit);
  const r = await h.handle(ctx, { name: "  Amina   Khan-Ali ", jobTitle: " Field officer ", phone: "+92 300 1234567" });
  assert.equal(r.ok, true);
  assert.equal(f.user.name, "Amina Khan-Ali");
  assert.deepEqual(f.state.details, { jobTitle: "Field officer", phone: "+92 300 1234567" });
  assert.match(f.state.audits[0].systemNote, /name, jobTitle, phone/);
  assert.ok(!JSON.stringify(f.state.audits).includes("1234567"));
});

test("bad names and phone numbers are refused with the field named", async () => {
  const f = fakes();
  const h = new UpdateMyProfileHandler(f.users, f.profiles, f.audit);
  const short = await h.handle(ctx, { name: "A" });
  assert.equal(short.ok, false);
  const phone = await h.handle(ctx, { name: "Amina", phone: "call me" });
  assert.equal(phone.ok, false);
  assert.equal(phone.error.details?.field, "phone");
});

test("a picture is normalised to a square before it is stored, and refused when empty or too large", async () => {
  const f = fakes();
  let seen;
  const images = { normalize: async (b, o) => { seen = o; return ok({ bytes: Buffer.from("png"), contentType: "image/png", width: 256, height: 256 }); } };
  const h = new SetMyAvatarHandler(f.profiles, images, f.audit, { now: () => new Date(1000) });
  assert.equal((await h.handle(ctx, Buffer.alloc(0))).ok, false);
  assert.equal((await h.handle(ctx, Buffer.alloc(5_000_001))).ok, false);
  const r = await h.handle(ctx, Buffer.from("x"));
  assert.equal(r.ok, true);
  assert.deepEqual(seen, { maxEdge: 256, square: true });
  assert.equal(r.value.avatarVersion, 1000);
  assert.equal(f.state.avatar.contentType, "image/png");
  const got = await new GetAvatarHandler(f.profiles).handle(ctx, "u1");
  assert.equal(got.ok, true);
});

test("someone with no picture gets not found", async () => {
  const f = fakes();
  assert.equal((await new GetAvatarHandler(f.profiles).handle(ctx, "u2")).ok, false);
});
