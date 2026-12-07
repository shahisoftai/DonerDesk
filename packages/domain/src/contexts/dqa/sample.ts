/** A repeatable sample: the same list, size and seed always give the same sites, so an assessment can be explained and re-run. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function sampleForDqa<T extends { key: string }>(items: ReadonlyArray<T>, size: number, seed: number): T[] {
  if (!Number.isInteger(size) || size < 1) return [];
  const pool = [...items].sort((a, b) => a.key.localeCompare(b.key));
  const rnd = mulberry32(seed);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j]!, pool[i]!]; }
  return pool.slice(0, Math.min(size, pool.length)).sort((a, b) => a.key.localeCompare(b.key));
}
