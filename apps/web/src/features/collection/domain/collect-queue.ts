/**
 * Answers waiting on a phone for a collection link (Phase 74.14). A person with no signal fills the public form (the page is kept by the
 * service worker) and the answers wait here under their own id, so sending them later - once or twice - stores them once. Pure over a
 * storage-like object, so a private window that refuses storage simply keeps nothing and the form behaves as before.
 */
export interface QueuedAnswer { id: string; answers: Record<string, unknown>; submitterName?: string | undefined; savedAt: string }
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
