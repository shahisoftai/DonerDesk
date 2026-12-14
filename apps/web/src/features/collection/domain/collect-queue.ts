/**
 * Answers waiting on a phone for a collection link (Phase 74.14). A person with no signal fills the public form (the page is kept by the
 * service worker) and the answers wait here under their own id, so sending them later - once or twice - stores them once. Pure over a
 * storage-like object, so a private window that refuses storage simply keeps nothing and the form behaves as before.
 */
/** A photo or file taken with no signal. The answers hold `placeholder` where its id goes; the bytes wait in the phone's file store under the same name. */
export interface QueuedFile { placeholder: string; name: string; type: string }
export interface QueuedAnswer {
  id: string; answers: Record<string, unknown>; submitterName?: string | undefined; savedAt: string;
  /** Files taken with no signal (Phase 74.14b). Absent on an entry made before. */
  files?: QueuedFile[] | undefined;
  /** Placeholder -> the id the server gave the upload, saved after each one so a retry sends only what is missing. */
  uploaded?: Record<string, string> | undefined;
}
export interface KeyValueStore { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }

export const MAX_QUEUED = 200;
const keyFor = (token: string): string => `dd-collect-queue:${token}`;

export function readQueue(store: KeyValueStore | null, token: string): QueuedAnswer[] {
  if (!store) return [];
  try {
    const parsed = JSON.parse(store.getItem(keyFor(token)) ?? "[]") as unknown;
    return Array.isArray(parsed) ? parsed.filter((q): q is QueuedAnswer => typeof q === "object" && q !== null && typeof (q as QueuedAnswer).id === "string" && typeof (q as QueuedAnswer).answers === "object") : [];
  } catch { return []; }
}

/** Keeps one more set of answers; false when the phone refuses to keep it or the queue is full (the person is then told to try again online). */
export function enqueue(store: KeyValueStore | null, token: string, item: QueuedAnswer): boolean {
  if (!store) return false;
  const current = readQueue(store, token);
  if (current.some((q) => q.id === item.id)) return true;
  if (current.length >= MAX_QUEUED) return false;
  try { store.setItem(keyFor(token), JSON.stringify([...current, item])); return true; } catch { return false; }
}

/** Replaces a waiting entry (progress of its uploads); false when the phone refuses. */
export function updateQueued(store: KeyValueStore | null, token: string, item: QueuedAnswer): boolean {
  if (!store) return false;
  try { store.setItem(keyFor(token), JSON.stringify(readQueue(store, token).map((q) => (q.id === item.id ? item : q)))); return true; } catch { return false; }
}

export function dequeue(store: KeyValueStore | null, token: string, id: string): void {
  if (!store) return;
  const left = readQueue(store, token).filter((q) => q.id !== id);
  try { if (left.length === 0) store.removeItem(keyFor(token)); else store.setItem(keyFor(token), JSON.stringify(left)); } catch { /* nothing to keep */ }
}

/** Sends everything waiting, one at a time. A set the server refuses for good (the link is gone, or the answers are not valid) is left in the queue and reported, never dropped silently. */
export async function flushQueue(store: KeyValueStore | null, token: string, send: (item: QueuedAnswer) => Promise<"SENT" | "OFFLINE" | "REFUSED">): Promise<{ sent: number; refused: number; waiting: number }> {
  let sent = 0, refused = 0;
  for (const item of readQueue(store, token)) {
    const outcome = await send(item);
    if (outcome === "OFFLINE") break;
    if (outcome === "SENT") { dequeue(store, token, item.id); sent += 1; } else refused += 1;
  }
  return { sent, refused, waiting: readQueue(store, token).length };
}

/** Replaces every string equal to `from` inside a tree of answers (objects, lists, rows); the original is not changed. */
export function replaceToken(value: unknown, from: string, to: string): unknown {
  if (value === from) return to;
  if (Array.isArray(value)) return value.map((v) => replaceToken(v, from, to));
  if (typeof value === "object" && value !== null) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, replaceToken(v, from, to)]));
  return value;
}

export type UploadOutcome = { kind: "OK"; id: string } | { kind: "OFFLINE" } | { kind: "REFUSED"; status?: number; message?: string };
export interface SendDeps {
  /** The bytes of a held file, or null when the phone no longer has them. */
  blob(placeholder: string): Promise<Blob | null>;
  upload(file: File): Promise<UploadOutcome>;
  post(item: Pick<QueuedAnswer, "id" | "answers" | "submitterName">): Promise<"SENT" | "OFFLINE" | "REFUSED">;
  /** Called after each upload so a retry sends only what is missing. */
  progress(item: QueuedAnswer): void;
}

/**
 * Sends one set of answers: each held file first (progress saved after every one), then the answers with the placeholders replaced by the
 * real ids. A file the phone no longer holds cannot be sent: the set is refused and stays listed for a person to look at.
 */
export async function sendWithFiles(item: QueuedAnswer, deps: SendDeps): Promise<"SENT" | "OFFLINE" | "REFUSED"> {
  const uploaded = { ...(item.uploaded ?? {}) };
  for (const f of item.files ?? []) {
    if (uploaded[f.placeholder]) continue;
    const blob = await deps.blob(f.placeholder);
    if (!blob) return "REFUSED";
    const r = await deps.upload(new File([blob], f.name, { type: f.type }));
    if (r.kind !== "OK") return r.kind;
    uploaded[f.placeholder] = r.id;
    deps.progress({ ...item, uploaded: { ...uploaded } });
  }
  let answers = item.answers;
  for (const f of item.files ?? []) answers = replaceToken(answers, f.placeholder, uploaded[f.placeholder]!) as Record<string, unknown>;
  return deps.post({ id: item.id, answers, ...(item.submitterName ? { submitterName: item.submitterName } : {}) });
}

/** The placeholders the finished answers still name (a file removed before sending is not sent). */
export function namedPlaceholders(answers: unknown, held: ReadonlyArray<string>): string[] {
  const text = JSON.stringify(answers);
  return held.filter((h) => text.includes(`"${h}"`));
}

/** What a phone may keep for waiting files, so a full phone says so now instead of failing later. */
export const MAX_QUEUED_FILE_BYTES = 100 * 1024 * 1024;
