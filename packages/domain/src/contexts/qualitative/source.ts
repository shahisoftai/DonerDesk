/** A piece of text that is coded: an interview, a group discussion, open answers, a document. */
export const SOURCE_KINDS = ["INTERVIEW", "FOCUS_GROUP", "OPEN_ENDED", "DOCUMENT", "OTHER"] as const;
export type SourceKind = (typeof SOURCE_KINDS)[number];
export interface QualSource { id: string; title: string; kind: SourceKind; text: string; /** The speakers agreed to the use of their words. */ consent: boolean; placeId: string | null; on: string | null }
export const MAX_SOURCE_CHARS = 200_000;

export function checkSource(i: { title: string; kind: string; text: string; consent: boolean }): { ok: true } | { ok: false; message: string } {
  if (!i.title.trim()) return { ok: false, message: "Give the source a name." };
  if (!(SOURCE_KINDS as readonly string[]).includes(i.kind)) return { ok: false, message: "Choose what kind of source this is." };
  if (!i.text.trim()) return { ok: false, message: "Paste the text to code." };
  if (i.text.length > MAX_SOURCE_CHARS) return { ok: false, message: `Keep a source to ${MAX_SOURCE_CHARS.toLocaleString("en")} characters; split it into parts.` };
  if (!i.consent) return { ok: false, message: "Only text the speakers agreed to share can be coded. Confirm consent first." };
  return { ok: true };
}
