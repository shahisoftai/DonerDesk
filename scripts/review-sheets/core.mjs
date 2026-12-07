// The reviewer sheet, as pure functions (Phase 70.8 follow-up). A sheet goes out as a table, a native or sector reader fills in a decision per row, and it
// comes back: each decision is recorded per entry, with who and when, against the exact text they saw. A text that changes afterwards reads as "stale",
// so a signature is never taken to cover words the reviewer did not read. Nothing here changes the content: it records what a person decided.
import { createHash } from "node:crypto";

export const SHEET_HEADER = ["Key", "Text", "Draft or source", "Reviewer: correct wording (leave empty if right)", "Reviewer: OK? (yes/no)", "Reviewer name", "Date (YYYY-MM-DD)"];
export const DECISIONS = ["yes", "no"];

export const hashOf = (text) => createHash("sha256").update(String(text ?? "")).digest("hex").slice(0, 12);

/** Every string in a value, with the path that reaches it. Functions and non-text are skipped; an array item is `[n]`. */
export function flattenText(value, path = "", out = []) {
  if (typeof value === "string") { if (value.trim()) out.push({ key: path, text: value }); return out; }
  if (Array.isArray(value)) { value.forEach((v, i) => flattenText(v, `${path}[${i}]`, out)); return out; }
  if (value && typeof value === "object") { for (const [k, v] of Object.entries(value)) flattenText(v, path ? `${path}.${k}` : k, out); }
  return out;
}

/** A cell that begins with a formula character is defused so a spreadsheet never runs it. */
const safe = (v) => { const s = String(v ?? ""); return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s; };
const quote = (v) => { const s = safe(v); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const toCsv = (rows) => rows.map((r) => r.map(quote).join(",")).join("\n") + "\n";

/** Reads CSV text, with quoted cells, doubled quotes and line breaks inside quotes. A leading apostrophe added by `toCsv` is removed. */
export function parseCsv(text) {
  const rows = []; let row = [], cell = "", quoted = false;
  const src = text.replace(/^﻿/, "");
  for (let i = 0; i < src.length; i += 1) {
    const c = src[i];
    if (quoted) { if (c === '"') { if (src[i + 1] === '"') { cell += '"'; i += 1; } else quoted = false; } else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && src[i + 1] === "\n") i += 1; row.push(cell); cell = ""; if (row.some((x) => x !== "")) rows.push(row); row = []; }
    else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); if (row.some((x) => x !== "")) rows.push(row); }
  return rows.map((r) => r.map((c) => (/^'[=+\-@\t\r]/.test(c) ? c.slice(1) : c)));
}

/** The rows to send out: one per entry. `entries` are `{ key, text, draft? }`; a draft is a translation or a note the reader is judging. */
export const buildSheet = (entries) => [SHEET_HEADER, ...entries.map((e) => [e.key, e.text, e.draft ?? "", "", "", "", ""])];

/**
 * Reads the returned sheet against the entries that exist now. A row with no decision is pending and skipped. Any bad row blocks the whole sheet and is named:
 * an unknown key, a decision that is not yes or no, a "no" with no correction, a missing reviewer, a bad or future date. Pure.
 */
export function readSheet(rows, entries, today) {
  const known = new Map(entries.map((e) => [e.key, e]));
  const problems = [], signOffs = [];
  const [header, ...body] = rows;
  if (!header || header[0] !== SHEET_HEADER[0] || header[4] !== SHEET_HEADER[4]) return { ok: false, problems: [{ row: 1, message: "This is not a reviewer sheet made by this tool: the header does not match." }] };
  body.forEach((r, i) => {
    const row = i + 2;
    const [key = "", , , correction = "", decision = "", reviewer = "", on = ""] = r.map((c) => c.trim());
    if (!key && !decision) return;
    const entry = known.get(key);
    if (!entry) { problems.push({ row, message: `"${key || "(blank)"}" is not an entry that exists now. Export a new sheet.` }); return; }
    if (!decision) return;
    const d = decision.toLowerCase();
    if (!DECISIONS.includes(d)) { problems.push({ row, message: `${key}: write yes or no in the OK column.` }); return; }
    if (d === "no" && !correction) { problems.push({ row, message: `${key}: a "no" needs the correct wording.` }); return; }
    if (!reviewer) { problems.push({ row, message: `${key}: say who reviewed it.` }); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(on) || on > today) { problems.push({ row, message: `${key}: give the day as YYYY-MM-DD, not in the future.` }); return; }
    signOffs.push({ key, decision: d, reviewer, on, textHash: hashOf(entry.text), ...(d === "no" ? { correction } : {}) });
  });
  return problems.length ? { ok: false, problems } : { ok: true, signOffs };
}

/** Puts new sign-offs into the record: a later decision on the same entry replaces the earlier one. */
export const mergeRecord = (record, signOffs) => ({ ...record, entries: { ...record.entries, ...Object.fromEntries(signOffs.map((s) => [s.key, s])) } });

/** Where every entry stands: signed off and still true, corrected by the reviewer, stale (its text changed after the signature), or not looked at. */
export function statusOf(record, entries) {
  const out = { total: entries.length, signed: 0, corrections: 0, stale: 0, pending: 0, corrected: [], staleKeys: [] };
  for (const e of entries) {
    const s = record.entries?.[e.key];
    if (!s) out.pending += 1;
    else if (s.textHash !== hashOf(e.text)) { out.stale += 1; out.staleKeys.push(e.key); }
    else if (s.decision === "no") { out.corrections += 1; out.corrected.push({ key: e.key, correction: s.correction }); }
    else out.signed += 1;
  }
  return out;
}
