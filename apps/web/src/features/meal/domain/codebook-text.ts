import type { CodeRow } from "./types";

/**
 * The codebook as the team types it: one code per line, "Name: keyword, keyword"; a line indented by two spaces sits under the code above it.
 * Ids are made from the names, so a code keeps its id when it is edited and the coding already done stays attached to it.
 */
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "code";

export function parseCodebookText(text: string): CodeRow[] {
  const codes: CodeRow[] = [];
  let parent: CodeRow | null = null;
  for (const raw of text.split("\n")) {
    if (!raw.trim()) continue;
    const child = /^\s{2,}/.test(raw) && parent !== null;
    const [namePart, ...rest] = raw.trim().split(":");
    const name = namePart!.trim();
    if (!name) continue;
    const keywords = rest.join(":").split(",").map((k) => k.trim()).filter(Boolean);
    const id = slug(name) + (codes.some((c) => c.id === slug(name)) ? `-${codes.length}` : "");
    const row: CodeRow = { id, name, parentId: child ? parent!.id : null, keywords };
    codes.push(row);
    if (!child) parent = row;
  }
  return codes;
}
export function codebookText(codes: ReadonlyArray<CodeRow>): string {
  return codes.map((c) => `${c.parentId ? "  " : ""}${c.name}${c.keywords.length ? `: ${c.keywords.join(", ")}` : ""}`).join("\n");
}

/** The source text cut into pieces, each either plain or the passage of one or more codings, so it can be drawn with its highlights. */
export interface Piece { start: number; end: number; text: string; codeIds: string[] }
export function piecesOf(text: string, codings: ReadonlyArray<{ codeId: string; excerpt: { start: number; end: number } }>): Piece[] {
  const cuts = new Set<number>([0, text.length]);
  for (const c of codings) { cuts.add(Math.max(0, c.excerpt.start)); cuts.add(Math.min(text.length, c.excerpt.end)); }
  const at = [...cuts].sort((a, b) => a - b);
  return at.slice(0, -1).map((start, i) => {
    const end = at[i + 1]!;
    return { start, end, text: text.slice(start, end), codeIds: codings.filter((c) => c.excerpt.start <= start && c.excerpt.end >= end).map((c) => c.codeId) };
  }).filter((p) => p.end > p.start);
}
