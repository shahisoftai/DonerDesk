/** A person's picture, or their initial when they have none. `userId` null = the signed-in person. */
export function Avatar({ name, userId = null, version, size = 36, className = "" }: { name: string; userId?: string | null; version: number | null; size?: number; className?: string }) {
  const initial = (name || "?").trim().slice(0, 1).toUpperCase();
  const style = { width: size, height: size, fontSize: Math.round(size * 0.4) };
  if (version === null) {
    return <span aria-hidden="true" style={style} className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 font-black text-white shadow-md ${className}`}>{initial}</span>;
  }
  const src = userId ? `/api/users/${encodeURIComponent(userId)}/avatar?v=${version}` : `/api/me/avatar?v=${version}`;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" aria-hidden="true" width={size} height={size} style={style} className={`shrink-0 rounded-full object-cover shadow-md ${className}`} />;
}
