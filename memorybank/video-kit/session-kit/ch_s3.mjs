import { PROJECT } from "./sess.mjs";
const IND="497b1a82-489b-4db0-8e15-58a371178cc6";
export async function b1v2(s){
  const {p,click,hover,type,pick,say,sleep,goto,step,DRY}=s;
  await s.chapter("b1","Build your results framework","Goal, outcomes, outputs and activities, with assumptions and history");
  await step("b1_open",async()=>{ await goto(`/projects/${PROJECT}`); await say("b1_open","Plan → Results framework","Goal → Outcome → Output → Activity","Plan");
    await click(p.getByRole("link",{name:"Plan",exact:true}).first()); await sleep(2000); await hover(p.getByText("Results hierarchy").first(),1500); });
  await step("b1_lens",async()=>{ await say("b1_lens","Two views of one set of results","Results framework (your donor's words) and Logframe (the matrix).","Plan");
    await click(p.getByRole("link",{name:"Logframe",exact:true}).first()); await sleep(2500); await click(p.getByRole("link",{name:"Results framework",exact:true}).first()); await sleep(2000); });
  await step("b1_edit",async()=>{ await say("b1_edit","Edit a result","Add the reasoning and the assumptions that must hold.","Plan");
    await click(p.getByRole("button",{name:"Edit",exact:true}).nth(1)); await sleep(900);
    await type(p.getByLabel("Why this leads to the result above it"),"Safe, nearby water lets families stop using unsafe sources.",40);
    await type(p.getByLabel("Assumptions"),"Boreholes stay in working order and communities keep paying for repairs.",40);
    if(DRY) await click(p.getByRole("button",{name:"Cancel"}).first()); else { await click(p.getByRole("button",{name:"Save",exact:true})); await sleep(2200); } });
  await step("b1_child",async()=>{ await say("b1_child","Add child","A new result under the output. You choose the code.","Plan");
    const links=p.getByRole("link",{name:"Add child"}); const n=await links.count();
    const idx=await p.evaluate(()=>{const a=[...document.querySelectorAll("a")].filter(x=>x.innerText.trim()==="Add child"||x.innerText.trim()==="Add activity"); return a.map(x=>x.getAttribute("href"));});
    const target=p.locator("a[href*='logframe/new?parentId=']").last(); await click(target); await sleep(1500);
    await pick(p.getByLabel("Level"),"Activity"); await type(p.getByLabel("Code (optional)"),"A1.1.2.1",70);
    await type(p.getByLabel("Title",{exact:true}),"Run hygiene sessions in 10 villages",50);
    if(DRY) await click(p.getByRole("button",{name:"Cancel"}).first()); else { await click(p.getByRole("button",{name:"Save item"})); await sleep(2500); } });
  await step("b1_history",async()=>{ await goto(`/projects/${PROJECT}/logframe`); await say("b1_history","Framework history","Every change is kept, with what changed and when.","Plan");
    await click(p.getByRole("link",{name:"Framework history"}).first()); await sleep(2800); });
  await step("b1_import",async()=>{ await goto(`/projects/${PROJECT}/logframe`); await say("b1_import","Import from Excel","Download the template, fill it in, import. A bad row is named and nothing is half imported.","Plan");
    await hover(p.getByRole("link",{name:"Download template"}).first(),1200); await click(p.getByRole("link",{name:"Import logframe"}).first()); await sleep(3000); });
}
export async function b2v2(s){
  const {p,click,hover,type,pick,say,sleep,goto,step,DRY}=s;
  await s.chapter("b2","Indicators and targets","Definitions, how values are read, target schedules, and the library");
  await step("b2_view",async()=>{ await goto(`/projects/${PROJECT}/logframe`); await say("b2_view","Open an indicator","Baseline, target, unit, frequency and source of verification.","Indicators");
    await click(p.getByRole("link",{name:/Boreholes working at the end/}).first()); await sleep(2200); await hover(p.getByText("Measurement",{exact:true}).first(),1800); });
  await step("b2_calc",async()=>{ await say("b2_calc","How this value is read","Calculation, direction of progress and reporting basis.","Indicators");
    await hover(p.getByText("How this value is calculated").first(),1200);
    await click(p.getByLabel("Sum of period values")); await sleep(700); await click(p.getByLabel("Higher is better")); await sleep(700);
    await click(p.getByLabel("This period’s value")); await sleep(700); await click(p.getByRole("button",{name:"Save calculation"})); await sleep(2200); });
  await step("b2_schedule",async()=>{ await say("b2_schedule","Target schedule","One line per date: the running total due by then.","Indicators");
    const ta=p.locator("textarea").last(); await type(ta,"2027-03-31: 4\n2027-06-30: 6\n2027-12-31: 10",40);
    if(DRY) await hover(p.getByRole("button",{name:"Save changes"}),800); else { await click(p.getByRole("button",{name:"Save changes"})); await sleep(2500); } });
  await step("b2_where",async()=>{ await say("b2_where","Where is this measured?","The whole project, every area at a level, or places you choose.","Indicators");
    await hover(p.getByLabel(/In every area we work in, at a level/).first(),1500); await hover(p.getByLabel(/At places I choose/).first(),1500); });
  await step("b2_add",async()=>{ await goto(`/projects/${PROJECT}/logframe/new-indicator`); await say("b2_add","Add indicator","Choose the result it measures, then code, name, baseline and target.","Indicators");
    const sel=p.getByLabel("Measures"); const o=await sel.locator("option").allInnerTexts(); await pick(sel,o.findIndex(t=>t.includes("Hygiene sessions")));
    await type(p.getByLabel("Code",{exact:true}),"IND3"); await type(p.getByLabel("Indicator name"),"Hygiene sessions held in villages",50);
    await type(p.getByLabel("Baseline"),"0"); await type(p.getByLabel("Target"),"40"); await type(p.getByLabel("Unit (optional)"),"sessions"); await type(p.getByLabel("Frequency (optional)"),"Monthly");
    if(DRY) await click(p.getByRole("button",{name:"Cancel"})); else { await click(p.getByRole("button",{name:"Save indicator"})); await sleep(3000); } });
  await step("b2_library",async()=>{ await goto(`/projects/${PROJECT}/logframe`); await say("b2_library","Choose from the library","Standard indicators by sector. Reference standards sit beside your target.","Indicators");
    await click(p.getByRole("button",{name:"Choose from the library"})); await sleep(3500); await p.keyboard.press("Escape"); await sleep(500); });
}
export async function b4b(s){
  const {p,click,hover,type,pick,say,sleep,goto,step,DRY}=s;
  await s.chapter("b4b","Plan your activities (part 2)","Add a planned activity and see the plan");
  await step("b4b_add",async()=>{ await goto(`/projects/${PROJECT}/activities/plan`); await hover(p.getByRole("link",{name:"Add planned activity"}).first(),500);
    await say("b4b_add","Add planned activity","A title and a start date are enough. Repeats, lead and logframe link are optional.","Work plan");
    await click(p.getByRole("link",{name:"Add planned activity"}).first()); await sleep(1500);
    await type(p.getByLabel("Title"),"Handover of the rehabilitated boreholes",50);
    await p.getByLabel("Starts").fill("2027-09-15"); await sleep(700);
    const lead=p.getByLabel("Lead"); const o=await lead.locator("option").allInnerTexts(); await pick(lead,o.findIndex(t=>t.includes("Grace")));
    const link=p.getByLabel("Logframe activity"); const lo=await link.locator("option").allInnerTexts(); await pick(link,lo.findIndex(t=>t.includes("A1.1.1.1")));
    if(DRY) await hover(p.locator("main button[type=submit]").last(),700); else { await click(p.locator("main button[type=submit]").last()); await sleep(3500); } });
  await step("b4b_views",async()=>{ await goto(`/projects/${PROJECT}/activities/plan`); await say("b4b_views","Timeline, list, calendar and map","Late work is flagged in plain words.","Work plan");
    for(const v of ["Timeline","List","Calendar","Map"]){ const b=p.getByRole("button",{name:v,exact:true}).first(); const l=p.getByRole("link",{name:v,exact:true}).first();
      if(await b.count()) await click(b); else if(await l.count()) await click(l); await sleep(1800); } });
}
