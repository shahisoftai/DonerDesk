/**
 * Reads pasted or uploaded sheet text (tab, semicolon or comma separated, with "quoted, cells") into rows keyed by the heading row.
 * Pure; the server checks every row again, so this only has to read what the person gave.
 */
function delimiterOf(first: string): string {
  if (first.includes("\t")) return "\t";
  if (first.includes(";") && !first.includes(",")) return ";";
  return ",";
}

function cells(line: string, d: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const c = line[i]!;
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i += 1; } else if (c === '"') quoted = false; else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === d) { out.push(cur); cur = ""; } else cur += c;
  }
  out.push(cur);
  return out.map((x) => x.trim());
}

export function parseSheetText(text: string): { headers: string[]; rows: Array<Record<string, string>> } {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim() !== "");
  if (lines.length === 0) return { headers: [], rows: [] };
  const d = delimiterOf(lines[0]!);
  const headers = cells(lines[0]!, d);
  const rows = lines.slice(1).map((l) => { const c = cells(l, d); return Object.fromEntries(headers.map((h, i) => [h, c[i] ?? ""]).filter(([h]) => h !== "")); });
  return { headers: headers.filter(Boolean), rows };
}
