import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import JSZip from "jszip";
import { buildAssessmentDocument } from "@donordesk/domain";
import { AssessmentDocumentFiles } from "../dist/exports/assessment-document-files.js";

const form = { fields: [
  { key: "s1", label: "Section 1: General", type: "SECTION" },
  { key: "photo", label: "Photo evidence", type: "FILE" },
  { key: "ms", label: "Signature of the MS", type: "SIGNATURE", signer: "Medical Superintendent" },
] };
const picture = (color) => sharp({ create: { width: 1600, height: 1200, channels: 3, background: color } }).jpeg().toBuffer();

test("a Word file and a PDF draw the photos and signatures the answers name, under their section and question", async () => {
  const doc = buildAssessmentDocument(form, "Assessment", { photo: "file0001", ms: "file0002" });
  assert.deepEqual(doc.attachments.map((a) => [a.fileId, a.kind, a.section, a.label]), [["file0001", "PHOTO", "Section 1: General", "Photo evidence"], ["file0002", "SIGNATURE", "Sign-off", "Medical Superintendent"]]);
  const images = new Map([["file0001", { bytes: await picture("#cc3300"), contentType: "image/jpeg" }], ["file0002", { bytes: await sharp({ create: { width: 600, height: 268, channels: 4, background: "#00000000" } }).png().toBuffer(), contentType: "image/png" }]]);
  const files = new AssessmentDocumentFiles();
  const docx = await files.docx(doc, { rtl: false, images });
  const zip = await JSZip.loadAsync(docx);
  const media = Object.keys(zip.files).filter((n) => /^word\/media\/.+\.(png|jpe?g)$/.test(n));
  assert.equal(media.length, 2);
  assert.match(await zip.file("word/document.xml").async("string"), /Photos and signatures/);
  const pdf = await files.pdf(doc, images);
  assert.ok(pdf.length > (await files.pdf(doc)).length + 1000, "the PDF with pictures is larger than without");
});

test("a picture that cannot be read is left out and the file still builds", async () => {
  const doc = buildAssessmentDocument(form, "Assessment", { photo: "file0001" });
  const images = new Map([["file0001", { bytes: Buffer.from("not an image"), contentType: "image/jpeg" }]]);
  const docx = await new AssessmentDocumentFiles().docx(doc, { rtl: false, images });
  const zip = await JSZip.loadAsync(docx);
  assert.equal(Object.keys(zip.files).filter((n) => /^word\/media\/.+\.(png|jpe?g)$/.test(n)).length, 0);
});
