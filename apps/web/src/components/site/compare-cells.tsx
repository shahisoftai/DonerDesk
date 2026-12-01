import type { Cell, Level } from "./compare-data";

export const MARK: Record<Level, { symbol: string; label: string; className: string }> = {
  yes: { symbol: "✓", label: "Stated", className: "sx-lv-yes" },
  partial: { symbol: "~", label: "Partly", className: "sx-lv-partial" },
  no: { symbol: "✕", label: "Not offered", className: "sx-lv-no" },
  unknown: { symbol: "—", label: "Not found", className: "sx-lv-unknown" },
};

export function CellView({ cell }: { cell: Cell }) {
  const m = MARK[cell.level];
  return (
    <>
      <span className={`sx-lv ${m.className}`} title={m.label}><span aria-hidden="true">{m.symbol}</span><span className="sx-sr"> {m.label}: </span></span>
      <span>{cell.text}</span>
    </>
  );
}
