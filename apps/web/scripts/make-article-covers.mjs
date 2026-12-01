// Renders the article cover pictures (1080 x 1350, a LinkedIn-friendly portrait) from the text below with the same renderer
// the product uses for exports (resvg, bundled Liberation Sans). Run: node scripts/make-article-covers.mjs
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(process.cwd(), "..", "..");
const require = createRequire(join(root, "packages/infrastructure/package.json"));
const { Resvg } = require("@resvg/resvg-js");
const fonts = ["LiberationSans-Regular.ttf", "LiberationSans-Bold.ttf"].map((f) => join(root, "packages/infrastructure/assets/fonts", f));

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Words wrapped to a width in characters; no line is cut short. */
function wrap(text, max) {
  const lines = [];
  let line = "";
  for (const w of text.split(" ")) {
    if ((line + " " + w).trim().length > max) { lines.push(line); line = w; } else line = (line + " " + w).trim();
  }
  if (line) lines.push(line);
  return lines;
}

const COVERS = [
  { file: "how-to-write-a-logframe", kicker: "PROGRAMME MANAGEMENT", title: "How to write a logframe", sub: "Eight steps from the problem to the assumptions, with a worked example.",
    points: ["Start with the problem, not the activities", "One or two outcomes, clear outputs", "Check the logic: if... then", "Indicators, sources and assumptions", "Keep it alive after the proposal"] },
  { file: "smart-indicators-examples", kicker: "DATA QUALITY", title: "SMART indicators: weak and strong examples", sub: "A checklist for indicators you can defend.",
    points: ["Specific, measurable, achievable, relevant, time-bound", "Define the unit, baseline, target and direction", "Counts add up. Rates do not.", "A gap is not a zero", "Would a low number change what you do?"] },
  { file: "donor-reporting-structure", kicker: "DONOR REPORTING", title: "How to structure a donor report", sub: "Ten sections and the habits that stop a report coming back.",
    points: ["Executive summary, written last", "Progress against results, in logframe order", "Explain every gap before the reader finds it", "One source for every number", "A second person checks it against the data"] },
  { file: "offline-data-collection-checklist", kicker: "FIELD DATA", title: "Offline data collection: a field checklist", sub: "What to do before, during and after a visit with no signal.",
    points: ["Test the form with the signal off", "Download forms and places while online", "Consent first, then fill in with the person", "Send once, then review before it counts", "Wipe the device when someone signs out"] },
];

for (const c of COVERS) {
  const titleLines = wrap(c.title, 22);
  const subLines = wrap(c.sub, 42);
  let y = 320;
  const title = titleLines.map((l, i) => `<text x="80" y="${y + i * 92}" font-size="80" font-weight="700" fill="#ffffff">${esc(l)}</text>`).join("");
  y += titleLines.length * 92 + 20;
  const sub = subLines.map((l, i) => `<text x="80" y="${y + i * 44}" font-size="34" fill="#dbe6fe">${esc(l)}</text>`).join("");
  y += subLines.length * 44 + 70;
  let top = y;
  const pts = c.points.map((p) => {
    const lines = wrap(p, 48);
    const out = `<circle cx="100" cy="${top - 10}" r="9" fill="#2dd4bf"/>` + lines.map((l, j) => `<text x="132" y="${top + j * 40}" font-size="34" fill="#ffffff">${esc(l)}</text>`).join("");
    top += lines.length * 40 + 46;
    return out;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350" font-family="Liberation Sans">
<rect width="1080" height="1350" fill="#0f1b3d"/>
<rect x="0" y="0" width="1080" height="14" fill="#0d9488"/>
<text x="80" y="170" font-size="30" font-weight="700" fill="#2dd4bf" letter-spacing="4">${esc(c.kicker)}</text>
<text x="80" y="230" font-size="30" fill="#93b2fb">DonorDesk articles</text>
${title}${sub}${pts}
<text x="80" y="1270" font-size="32" font-weight="700" fill="#ffffff">DonorDesk</text>
<text x="80" y="1312" font-size="26" fill="#93b2fb">donordesk.online</text>
</svg>`;
  const png = new Resvg(svg, { font: { fontFiles: fonts, loadSystemFonts: false, defaultFontFamily: "Liberation Sans" } }).render().asPng();
  writeFileSync(join(process.cwd(), "public/articles", `${c.file}.png`), png);
  console.log("wrote", c.file, png.length);
}
