import ExcelJS from "exceljs";
import type { IWorkbookSheets } from "@donordesk/application";

const text = (v: ExcelJS.CellValue): string => {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") {
    if ("richText" in v) return v.richText.map((t) => t.text).join("");
    if ("text" in v) return String((v as { text: unknown }).text ?? "");
    if ("result" in v) return String((v as { result: unknown }).result ?? "");
    if (v instanceof Date) return v.toISOString().slice(0, 10);
  }
  return String(v);
};

/** Reads every sheet of an .xlsx into rows keyed by the first row's headings. Cells are read by column number (empty cells never shift a value). */
export class ExcelSheetsReader implements IWorkbookSheets {
  async read(bytes: Buffer): Promise<Record<string, Array<Record<string, string>>>> {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(bytes as unknown as ArrayBuffer);
    const out: Record<string, Array<Record<string, string>>> = {};
    for (const ws of wb.worksheets) {
      const head = ws.getRow(1);
      const headings: string[] = [];
      for (let c = 1; c <= ws.columnCount; c += 1) headings[c] = text(head.getCell(c).value).trim();
      const rows: Array<Record<string, string>> = [];
      for (let r = 2; r <= ws.rowCount; r += 1) {
        const row: Record<string, string> = {};
        for (let c = 1; c <= ws.columnCount; c += 1) { const h = headings[c]; const t = text(ws.getRow(r).getCell(c).value).trim(); if (h && t) row[h] = t; }
        if (Object.keys(row).length > 0) rows.push(row);
      }
      out[ws.name] = rows;
    }
    return out;
  }
}
