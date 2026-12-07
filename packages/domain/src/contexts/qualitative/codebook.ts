/** A codebook: the labels used to mark passages of text. One level of nesting; a name is used once. Keywords only drive suggestions. */
export interface Code { id: string; name: string; parentId: string | null; keywords: string[] }
export const MAX_CODES = 120;
export type CodebookCheck = { ok: true } | { ok: false; message: string };

export function checkCodebook(codes: ReadonlyArray<Code>): CodebookCheck {
  if (codes.length > MAX_CODES) return { ok: false, message: `Keep to ${MAX_CODES} codes.` };
  const names = new Set<string>(), ids = new Map(codes.map((c) => [c.id, c]));
  if (ids.size !== codes.length) return { ok: false, message: "Two codes share one id." };
  for (const c of codes) {
    const name = c.name.trim().toLowerCase();
    if (!name) return { ok: false, message: "A code needs a name." };
    if (names.has(name)) return { ok: false, message: `The name "${c.name}" is used twice.` };
    names.add(name);
    if (c.parentId !== null) {
      const parent = ids.get(c.parentId);
      if (!parent) return { ok: false, message: `"${c.name}" sits under a code that does not exist.` };
      if (parent.parentId !== null) return { ok: false, message: `"${c.name}" is nested too deep; codes go one level down.` };
    }
  }
  return { ok: true };
}
