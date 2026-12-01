import { SECTIONS, VENDORS, type VendorId } from "./compare-data";
import { CellView } from "./compare-cells";

/** DonorDesk beside one other tool, every section of the matrix, drawn on the server so the words are in the page. */
export function HeadToHead({ vendor }: { vendor: Exclude<VendorId, "dd"> }) {
  const them = VENDORS.find((v) => v.id === vendor)!;
  return (
    <div className="sx-cmp-wrap" tabIndex={0} aria-label={`DonorDesk and ${them.name} compared, scrolls sideways on small screens`}>
      <table className="sx-cmp">
        <thead>
          <tr>
            <th scope="col"><span className="sx-sr">Feature</span></th>
            <th scope="col" className="sx-us">DonorDesk</th>
            <th scope="col">{them.name}</th>
          </tr>
        </thead>
        {SECTIONS.map((s) => (
          <tbody key={s.id} id={`cmp-${s.id}`}>
            <tr className="sx-sec-row"><th colSpan={3} scope="colgroup">{s.title}<small>{s.intro}</small></th></tr>
            {s.rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                <td className="sx-us"><CellView cell={r.cells.dd} /></td>
                <td><CellView cell={r.cells[vendor]} /></td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
