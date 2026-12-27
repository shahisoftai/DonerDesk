import test from "node:test";
import assert from "node:assert/strict";
import { PostmarkNotificationAdapter } from "../dist/comms/postmark-notification-adapter.js";

const make = (user) => {
  const sent = [];
  const email = { send: async (m) => (sent.push(m), { success: true }) };
  const users = { findByIdGlobal: async () => ({ ok: true, value: user }) };
  const logger = { error() {} };
  return { sent, adapter: new PostmarkNotificationAdapter(email, users, logger) };
};
const base = { tenantId: "t", type: "INVITATION", title: "Invited", message: "Hi" };

test("an invitation is emailed to the address with its link", async () => {
  const { sent, adapter } = make(null);
  await adapter.notify({ ...base, recipientId: "new.person@example.org", emailLink: "https://x/invite/accept?token=abc" });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "new.person@example.org");
  assert.match(sent[0].html, /invite\/accept\?token=abc/);
});

test("an address with no link is not emailed", async () => {
  const { sent, adapter } = make(null);
  await adapter.notify({ ...base, recipientId: "new.person@example.org" });
  assert.equal(sent.length, 0);
});

test("a user id still goes to the user's own address", async () => {
  const { sent, adapter } = make({ email: { toString: () => "u@example.org" } });
  await adapter.notify({ ...base, type: "ASSIGNMENT", recipientId: "uuid-1" });
  assert.equal(sent[0].to, "u@example.org");
});
