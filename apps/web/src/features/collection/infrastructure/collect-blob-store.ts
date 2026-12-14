/**
 * Files taken with no signal for a collection link (Phase 74.14b). The bytes wait in the phone's IndexedDB under `<token>/<placeholder>`
 * until the answers are sent; a phone that refuses IndexedDB (a private window) simply cannot hold a photo and the form says so.
 */
export interface BlobStore {
  put(key: string, blob: Blob): Promise<boolean>;
  get(key: string): Promise<Blob | null>;
  remove(keys: ReadonlyArray<string>): Promise<void>;
  /** Bytes held under one prefix. */
  bytesUnder(prefix: string): Promise<number>;
}

const DB = "donordesk-collect-files";
const STORE = "files";

function open(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === "undefined") return resolve(null);
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => { req.result.createObjectStore(STORE); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch { resolve(null); }
  });
}

async function run<T>(mode: IDBTransactionMode, fallback: T, work: (s: IDBObjectStore, done: (v: T) => void) => void): Promise<T> {
  const db = await open();
  if (!db) return fallback;
  return new Promise<T>((resolve) => {
    try {
      const tx = db.transaction(STORE, mode);
      let value = fallback;
      work(tx.objectStore(STORE), (v) => { value = v; });
      tx.oncomplete = () => { db.close(); resolve(value); };
      tx.onerror = tx.onabort = () => { db.close(); resolve(fallback); };
    } catch { db.close(); resolve(fallback); }
  });
}

export const indexedDbBlobStore: BlobStore = {
  put: (key, blob) => run("readwrite", false, (s, done) => { s.put(blob, key); done(true); }),
  get: (key) => run<Blob | null>("readonly", null, (s, done) => { const r = s.get(key); r.onsuccess = () => done((r.result as Blob | undefined) ?? null); }),
  remove: (keys) => run("readwrite", undefined, (s) => { for (const k of keys) s.delete(k); }),
  bytesUnder: (prefix) => run("readonly", 0, (s, done) => {
    const r = s.openCursor(IDBKeyRange.bound(prefix, `${prefix}￿`));
    let total = 0;
    r.onsuccess = () => { const c = r.result; if (c) { total += (c.value as Blob).size; c.continue(); } else done(total); };
  }),
};
