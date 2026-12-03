import { startSession, PROJECT } from "./sess.mjs"; import { runTour } from "./tour.mjs"; import fs from "node:fs";
const TOURS=JSON.parse(fs.readFileSync(new URL("./tours_t3.json",import.meta.url)));
const s=await startSession("t3"); await s.login(); const {p,click,hover,type,pick,say,sleep,goto,step}=s;
// e8 Ask DonorDesk
await s.chapter("e8","Ask DonorDesk","Questions answered only from your project's records");
await step("e8_enable",async()=>{ await goto("/settings/ai"); await say("e8_enable","Settings → AI features","Off until an administrator turns it on.","Ask");
  const cb=p.getByLabel("Allow Ask DonorDesk in this organisation"); await s.glide(cb); await s.ring(cb); await sleep(800); if(!(await cb.isChecked())) await cb.click({force:true}); await sleep(3000); await s.unring(); });
await step("e8_ask",async()=>{ await goto(`/projects/${PROJECT}/ask`); await say("e8_ask","Ask about this project","Every sentence names the records it rests on.","Ask");
  const ta=p.locator("main textarea").first(); await type(ta,"How many households used a safe water source in the October to December 2026 quarter?",35);
  await hover(p.getByRole("button",{name:"How many households received kits so far?"}),900); });
await step("e8_busy",async()=>{ await say("e8_busy","If the AI service is busy","You can try again in a moment.","Ask");
  await click(p.getByRole("button",{name:/^Ask$/}).first()); await sleep(22000); });
// f7 Data tables
await s.chapter("f7","Saved reports: Data tables","Ask for results as a sentence, run it, keep it");
await step("f7_open",async()=>{ await goto(`/projects/${PROJECT}/report-builder`); await say("f7_open","Data Center → Data tables","Indicators, periods, and what to show.","Data tables");
  await hover(p.getByText("Showing results for").first(),1500); });
await step("f7_run",async()=>{ await say("f7_run","Lay it out and run it","By indicator, by period or by group.","Data tables");
  const d=p.locator("select").filter({hasText:/percent of target/}).first(); const o=await d.locator("option").allInnerTexts(); await pick(d,o.findIndex(t=>/percent of target/.test(t)));
  await click(p.getByRole("button",{name:"Run report"})); await sleep(5000); });
await step("f7_keep",async()=>{ await say("f7_keep","Keep this report","Stores the question, not the figures.","Data tables");
  await type(p.getByLabel("Name",{exact:true}).first(),"Progress against targets by quarter",45); await click(p.getByRole("button",{name:"Save as new"})); await sleep(3500); });
// i4, i5 tours
for(const c of TOURS) await runTour(s,c);
// i6 language
await s.chapter("i6","Change the interface language","Six languages, three of them right to left");
await step("i6_lang",async()=>{ await goto("/dashboard"); await say("i6_lang","Language","English · Français · Español · العربية · اردو · پښتو","Language");
  const sel=p.locator("select").filter({hasText:"Français"}).first();
  for(const l of ["Français","العربية","English"]){ await pick(sel,l); await sleep(3500); } });
await s.finish();
