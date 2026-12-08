import { Document, Packer, Paragraph, HeadingLevel, ImageRun, TextRun } from "docx";
import sharp from "sharp";
import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import type { AssessmentDocument } from "@donordesk/domain";
import type { AssessmentImages, IAssessmentFiles } from "@donordesk/application";
import { renderDocxBlocks, renderPdfBlocks, type MdBlock } from "./markdown-renderer.js";

/**
 * Draws a completed assessment (Phase 62.9) from the document model. The model decides every word; this file only lays it out: one
 * heading per section, a table for each grid or repeat, a short list for single answers. Word handles any script (and right to left);
 * the PDF uses the standard fonts, so the handler sends right-to-left languages to Word or Excel.
 */
const run = (text: string, bold = false) => ({ text, ...(bold ? { bold: true } : {}) });

/** A table wider than this is written as one line per row: a page cannot hold more than a few readable columns. */
const WIDE_TABLE = 6;
/** One paragraph per row: the first cell in bold, then each filled cell as "heading: value" (an empty cell is left out, never written as 0). */
function rowsAsLines(headers: string[], rows: string[][]): MdBlock[] {
  if (rows.length === 0) return [{ type: "paragraph", inline: [run("No rows")] }];
  return rows.map((r, i) => {
    const rest = headers.slice(1).map((h, k) => ({ h, v: (r[k + 1] ?? "").trim() })).filter((x) => x.v);
    return { type: "paragraph" as const, inline: [run(`${i + 1}. ${(r[0] ?? "").trim() || "(no name)"}`, true), run(rest.length ? ` — ${rest.map((x) => `${x.h}: ${x.v}`).join("; ")}` : "")] };
  });
}

function blocks(doc: AssessmentDocument): MdBlock[] {
  const out: MdBlock[] = [{ type: "heading", level: 1, inline: [run(doc.title)] }];
  const meta = [doc.facility ? `Facility: ${doc.facility}` : "", doc.visitedOn ? `Visited on: ${doc.visitedOn}` : ""].filter(Boolean).join("   ·   ");
  if (meta) out.push({ type: "paragraph", inline: [run(meta)] });
  if (doc.score) {
    out.push({ type: "heading", level: 2, inline: [run("Score")] });
    if (doc.score.overallShown !== false) out.push({ type: "paragraph", inline: [run(`Overall: ${doc.score.overall === null ? "not enough answered" : `${doc.score.overall}%`}${doc.score.band ? ` (${doc.score.band})` : ""}${doc.score.illustrative ? " — illustrative weights and bands" : ""}`)] });
    out.push({ type: "table", header: ["Section", "Score (%)"], rows: doc.score.sections.map((s) => [s.title, s.skipped ? "Not applicable" : s.percent === null ? "Not answered" : String(s.percent)]) });
  }
  for (const section of doc.sections) {
    out.push({ type: "heading", level: 2, inline: [run(section.title)] });
    if (section.intro) out.push({ type: "paragraph", inline: [run(section.intro)] });
    if (section.rows.length > 0) out.push({ type: "table", header: ["Question", "Answer", "Checked by"], rows: section.rows.map((r) => [r.label, r.answer, r.how ?? ""]) });
    for (const t of section.tables) {
      out.push({ type: "heading", level: 3, inline: [run(t.title)] });
      if (t.headers.length > WIDE_TABLE) out.push(...rowsAsLines(t.headers, t.rows));
      else out.push({ type: "table", header: t.headers, rows: t.rows.length > 0 ? t.rows : [["No rows"]] });
    }
  }
  if (doc.signatures.length > 0) {
    out.push({ type: "heading", level: 2, inline: [run("Sign-off")] });
    out.push({ type: "table", header: ["Signer", "Signed"], rows: doc.signatures.map((s) => [s.signer, s.signed ? "Signed" : "Not signed"]) });
  }
  return out;
}

/** A picture ready to draw: a phone photo becomes a JPEG at most this wide, a signature stays a PNG; both with their size, so a page can fit them. */
const PICTURE_WIDTH = 720;
interface Picture { bytes: Buffer; width: number; height: number; type: "jpg" | "png" }
async function prepare(images: AssessmentImages | undefined, doc: AssessmentDocument): Promise<Map<string, Picture>> {
  const out = new Map<string, Picture>();
  if (!images) return out;
  for (const a of doc.attachments) {
    const raw = images.get(a.fileId);
    if (!raw || out.has(a.fileId)) continue;
    try {
      const base = sharp(raw.bytes, { failOn: "none" }).rotate().resize({ width: PICTURE_WIDTH, withoutEnlargement: true });
      const made = a.kind === "SIGNATURE" ? await base.flatten({ background: "#ffffff" }).png().toBuffer({ resolveWithObject: true }) : await base.jpeg({ quality: 72 }).toBuffer({ resolveWithObject: true });
      out.set(a.fileId, { bytes: made.data, width: made.info.width, height: made.info.height, type: a.kind === "SIGNATURE" ? "png" : "jpg" });
    } catch { /* a picture that cannot be read is left out; the tables still say "File attached" */ }
  }
  return out;
}
/** Fits a picture inside a box, never enlarging it. */
const fit = (p: Picture, maxW: number, maxH: number): { width: number; height: number } => { const k = Math.min(1, maxW / p.width, maxH / p.height); return { width: Math.round(p.width * k), height: Math.round(p.height * k) }; };

export class AssessmentDocumentFiles implements IAssessmentFiles {
  async pdf(doc: AssessmentDocument, images?: AssessmentImages): Promise<Buffer> {
    const pdf = new PDFDocument({ margin: 40, size: "A4", info: { Title: doc.title, Author: "DonorDesk" } });
    const chunks: Buffer[] = [];
    pdf.on("data", (c) => chunks.push(c as Buffer));
    const done = new Promise<Buffer>((resolve) => pdf.on("end", () => resolve(Buffer.concat(chunks))));
    renderPdfBlocks(pdf, blocks(doc));
    const pictures = await prepare(images, doc);
    const shown = doc.attachments.filter((a) => pictures.has(a.fileId));
    if (shown.length > 0) {
      pdf.addPage();
      pdf.font("Helvetica-Bold").fontSize(16).text("Photos and signatures", { align: "left" }).moveDown(0.6);
      for (const a of shown) {
        const pic = pictures.get(a.fileId)!;
        const size = fit(pic, 420, 300);
        if (pdf.y + size.height + 40 > pdf.page.height - pdf.page.margins.bottom) pdf.addPage();
        pdf.font("Helvetica-Bold").fontSize(10).text(`${a.section}: ${a.label}`, { width: 480 }).moveDown(0.2);
        pdf.image(pic.bytes, pdf.page.margins.left, pdf.y, { width: size.width, height: size.height });
        pdf.y += size.height + 14; pdf.x = pdf.page.margins.left;
      }
    }
    pdf.end();
    return done;
  }

  async docx(doc: AssessmentDocument, options: { rtl: boolean; images?: AssessmentImages }): Promise<Buffer> {
    const pictures = await prepare(options.images, doc);
    const appendix = doc.attachments.filter((a) => pictures.has(a.fileId)).flatMap((a) => {
      const pic = pictures.get(a.fileId)!;
      const size = fit(pic, 520, 380);
      return [
        new Paragraph({ children: [new TextRun({ text: `${a.section}: ${a.label}`, bold: true })], keepNext: true, spacing: { before: 200 } }),
        new Paragraph({ children: [new ImageRun({ type: pic.type, data: pic.bytes, transformation: size, altText: { name: a.label, description: `${a.section}: ${a.label}`, title: a.label } })] }),
      ];
    });
    const children = [
      new Paragraph({ children: [new TextRun({ text: doc.title })], heading: HeadingLevel.HEADING_1, ...(options.rtl ? { bidirectional: true } : {}) }),
      ...renderDocxBlocks(blocks(doc).slice(1)),
      ...(appendix.length > 0 ? [new Paragraph({ children: [new TextRun({ text: "Photos and signatures" })], heading: HeadingLevel.HEADING_2, pageBreakBefore: true }), ...appendix] : []),
    ];
    const file = new Document({ creator: "DonorDesk", title: doc.title, sections: [{ children }] });
    return Buffer.from(await Packer.toBuffer(file));
  }

  async xlsx(doc: AssessmentDocument): Promise<Buffer> {
    const book = new ExcelJS.Workbook();
    book.creator = "DonorDesk";
    const summary = book.addWorksheet("Summary");
    summary.addRow([doc.title]).font = { bold: true, size: 14 };
    if (doc.facility) summary.addRow(["Facility", doc.facility]);
    if (doc.visitedOn) summary.addRow(["Visited on", doc.visitedOn]);
    if (doc.score) {
      summary.addRow([]);
      if (doc.score.overallShown !== false) summary.addRow(["Overall score (%)", doc.score.overall === null ? "Not enough answered" : doc.score.overall, doc.score.band ?? ""]);
      for (const s of doc.score.sections) summary.addRow([s.title, s.skipped ? "Not applicable" : s.percent === null ? "Not answered" : s.percent]);
      if (doc.score.illustrative) summary.addRow(["Weights and bands are illustrative."]);
    }
    summary.columns = [{ width: 44 }, { width: 24 }, { width: 18 }];
    const taken = new Set<string>(["Summary"]);
    const sheetName = (title: string): string => {
      let base = title.replace(/[\\/?*[\]:]/g, " ").trim().slice(0, 28) || "Sheet";
      for (let n = 2; taken.has(base.toLowerCase()); n += 1) base = `${base.slice(0, 25)} ${n}`;
      taken.add(base.toLowerCase());
      return base;
    };
    for (const section of doc.sections) {
      const sheet = book.addWorksheet(sheetName(section.title));
      sheet.addRow(["Question", "Answer", "Checked by"]).font = { bold: true };
      for (const r of section.rows) sheet.addRow([r.label, r.answer, r.how ?? ""]);
      for (const t of section.tables) {
        sheet.addRow([]);
        sheet.addRow([t.title]).font = { bold: true };
        sheet.addRow(t.headers).font = { bold: true };
        for (const row of t.rows) sheet.addRow(row);
      }
      sheet.columns = [{ width: 52 }, { width: 28 }, { width: 18 }, { width: 18 }, { width: 18 }, { width: 18 }];
    }
    return Buffer.from(await book.xlsx.writeBuffer());
  }
}
