import { PROJECT } from "./sess.mjs";
const IND="497b1a82-489b-4db0-8e15-58a371178cc6";
export async function b2(s){
  const {p,click,hover,type,pick,say,sleep,goto,step,DRY}=s;
  await s.chapter("b2","Indicators and targets","Definitions, how values are read, target schedules, and the library");
  await step("b2_view",async()=>{
    await goto(`/projects/${PROJECT}/logframe`);
    await say("b2_view","Open an indicator","Baseline, target, unit, frequency and source of verification.","Indicators");
    await click(p.getByRole("link",{name:/Boreholes working at the end/}).first()); await sleep(2200);
    await hover(p.getByText("Measurement",{exact:true}).first(),1800);
  });
  await step("b2_calc",async()=>{
    await say("b2_calc","How this value is read","Calculation, direction of progress and reporting basis.","Indicators");
    await hover(p.getByText("How this value is calculated").first(),1200);
    await click(p.getByLabel("Sum of period values")); await sleep(700);
    await click(p.getByLabel("Higher is better")); await sleep(700);
    await click(p.getByLabel("This period’s value")); await sleep(700);
    await click(p.getByRole("button",{name:"Save calculation"})); await sleep(2200);
  });
  await step("b2_schedule",async()=>{
    await say("b2_schedule","Target schedule","One line per date: the running total due by then.","Indicators");
    const ta=p.locator("textarea").filter({hasNot:p.locator("x")}).last();
    await type(ta,"2027-03-31: 4\n2027-06-30: 6\n2027-12-31: 10",40);
    if(DRY) await hover(p.getByRole("button",{name:"Save changes"}),800); else { await click(p.getByRole("button",{name:"Save changes"})); await sleep(2500); }
  });
  await step("b2_where",async()=>{
    await say("b2_where","Where is this measured?","The whole project, every area at a level, or places you choose.","Indicators");
    await hover(p.getByLabel(/In every area we work in, at a level/).first(),1500); await hover(p.getByLabel(/At places I choose/).first(),1500);
  });
  await step("b2_add",async()=>{
    await goto(`/projects/${PROJECT}/logframe/new-indicator`);
    await say("b2_add","Add indicator","Choose the result it measures, then name it and set baseline and target.","Indicators");
    const sel=p.getByLabel("Measures"); const o=await sel.locator("option").allInnerTexts(); await pick(sel,o.findIndex(t=>t.includes("Hygiene sessions")));
    await type(p.getByLabel("Indicator name"),"Hygiene sessions held in villages",50);
    await type(p.getByLabel("Baseline"),"0"); await type(p.getByLabel("Target"),"40"); await type(p.getByLabel("Unit (optional)"),"sessions");
    await type(p.getByLabel("Frequency (optional)"),"Monthly");
    if(DRY) await click(p.getByRole("button",{name:"Cancel"})); else { await click(p.getByRole("button",{name:"Save indicator"})); await sleep(2800); }
  });
  await step("b2_library",async()=>{
    await goto(`/projects/${PROJECT}/logframe`);
    await say("b2_library","Choose from the library","Standard indicators by sector. Reference standards sit beside your target.","Indicators");
    await click(p.getByRole("button",{name:"Choose from the library"})); await sleep(3500);
    await p.keyboard.press("Escape"); await sleep(500);
    const close=p.getByRole("button",{name:/Close|Cancel/}).first(); if(await close.count()&&await close.isVisible()) await close.click().catch(()=>{});
  });
}
