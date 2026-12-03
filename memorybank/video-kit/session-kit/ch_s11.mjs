import { PROJECT } from "./sess.mjs";
const DASH="85ec21aa-6a49-4bf6-8e1b-396964ae4112";
async function skipTour(p,sleep){ for(let k=0;k<3;k++){ await sleep(1500); const done=await p.evaluate(()=>{ const b=[...document.querySelectorAll("button")].find(x=>x.innerText.trim()==="Skip"); if(b){ b.click(); return true;} return false; }); if(done){ await sleep(1000); break; } } }
export async function f1(s){
  const {p,click,hover,say,sleep,goto,step,DRY}=s;
  await s.chapter("f1","Your first dashboard from a template","Pick a sector template, match your indicators, create it");
  await step("f1_open",async()=>{ await goto("/visuals"); await say("f1_open","Dashboards and infographics → Templates","Starters made for your sector.","Dashboards");
    await click(p.getByRole("link",{name:"Start from a template"}).first()); await p.waitForURL(/templates/,{timeout:6000}).catch(async()=>{ await goto("/visuals/templates"); }); await sleep(2500);
    const l=p.locator("a[href*='tpl-wash-access-hygiene']").first(); await hover(l,1800); });
  await step("f1_use",async()=>{ await say("f1_use","Use this template","Match your indicators to the roles; nothing is drawn from a guess.","Dashboards");
    const card=p.locator("div,li,article").filter({has:p.locator("a[href*='tpl-wash-access-hygiene']")}).last();
    await click(card.getByRole("button",{name:"Use this template"}).first()); await sleep(2500); await hover(p.getByText(/People with basic water access/).first(),1500); await hover(p.getByText(/charts can be drawn now/).first(),1800); });
  await step("f1_create",async()=>{ await say("f1_create","Create the dashboard","Figures are read from the records each time it is opened.","Dashboards");
    const cb=p.getByRole("button",{name:"Create the dashboard"}); if(DRY) await hover(cb,900); else { await click(cb); await p.waitForURL(/visuals\/[0-9a-f-]{36}/,{timeout:30000}).catch(()=>{}); await sleep(6000); } });
}
export async function f2(s){
  const {p,click,hover,pick,say,sleep,goto,step,DRY}=s;
  await s.chapter("f2","Build a dashboard in the Visual Studio","Edit, choose a look, add blocks, save");
  await step("f2_open",async()=>{ await goto(`/visuals/${DASH}`); await say("f2_open","Edit","A free canvas: any block, anywhere, any size.","Visual Studio");
    await click(p.getByRole("button",{name:"Edit",exact:true}).first()); await sleep(2500); await skipTour(p,sleep); });
  await step("f2_look",async()=>{ await say("f2_look","Choose a look","Every block follows the theme.","Visual Studio");
    const look=p.locator("select").filter({hasText:/Classic blue/}).first(); const o=await look.locator("option").allInnerTexts(); await pick(look,Math.min(3,o.length-1)); await sleep(2500); });
  await step("f2_add",async()=>{ await say("f2_add","Add blocks","Indicators, text, numbers, charts, maps, images and starter sets.","Visual Studio");
    const open=()=>p.getByText("Starter sets",{exact:false}).first().isVisible().catch(()=>false);
    if(!(await open())){ await click(p.getByRole("button",{name:"Add",exact:true}).first()); await p.getByText("Starter sets",{exact:false}).first().waitFor({state:"visible",timeout:8000}).catch(()=>{}); await sleep(800); }
    await hover(p.getByText("Starter sets",{exact:false}).first(),900);
    await click(p.getByRole("button",{name:"Progress rings"}).last()); await sleep(2500);
    const tx=p.getByRole("button",{name:"Text",exact:true}).last(); if(await tx.isVisible().catch(()=>false)){ await click(tx); await sleep(2500); } });
  await step("f2_layers",async()=>{ await say("f2_layers","Layers","Lock a block so it cannot move by accident.","Visual Studio");
    const ly=p.getByText("Layers",{exact:true}).first(); if(await ly.count()) await hover(ly,1500); else { const ed=p.getByRole("button",{name:"Edit",exact:true}).first(); if(await ed.count()){ await click(ed); await sleep(1500); const l2=p.getByText("Layers",{exact:true}).first(); if(await l2.count()) await hover(l2,1500); } } });
  await step("f2_save",async()=>{ await say("f2_save","Save","Every save is kept in the history.","Visual Studio");
    const sv=p.getByRole("button",{name:"Save",exact:true}).first(); if(DRY) await hover(sv,900); else { await click(sv); await sleep(3000); }
    const dn=p.getByRole("button",{name:"Done editing"}); if(await dn.count()) { await click(dn.first()); await sleep(1500);} });
}
export async function f6(s){
  const {p,click,hover,say,sleep,goto,step,DRY}=s;
  await s.chapter("f6","Share, publish and present","Design check, kept copies, links and present mode");
  await step("f6_check",async()=>{ await goto(`/visuals/${DASH}`); await say("f6_check","Design check","Anything hard to read or misleading is listed.","Share");
    await click(p.getByText(/Design check/).first()); await sleep(2500); });
  await step("f6_share",async()=>{ await say("f6_share","Share and publish","Review, kept copies (PDF, picture, PowerPoint, SVG). A kept copy never changes.","Share");
    await click(p.getByText("Share and publish",{exact:false}).first()); await sleep(2500);
    for(const n of ["Keep a PDF copy","Keep a PNG copy","Keep a PowerPoint copy"]) await hover(p.getByRole("button",{name:n}).first(),700);
    if(!DRY){ await click(p.getByRole("button",{name:"Keep a PDF copy"}).first()); await sleep(9000); } });
  await step("f6_link",async()=>{ await say("f6_link","Make a link","Live or one kept copy; it lasts a number of days. Money and people are never shown.","Share");
    await hover(p.getByText("Share links",{exact:true}).first(),1200);
    const mk=p.getByRole("button",{name:"Make a link"}).first(); if(DRY) await hover(mk,900); else { await click(mk); await sleep(3500); } });
  await step("f6_present",async()=>{ await say("f6_present","Present","Full screen for a meeting.","Share");
    const pr=p.getByRole("button",{name:"Present",exact:true}).first(); await click(pr); await sleep(4000); await p.keyboard.press("Escape"); await sleep(1500); });
}
