import { PROJECT } from "./sess.mjs";
const Q4="d1a18382-f4b5-45cc-9fd5-19441c0dab42";
export async function c5(s){
  const {p,click,hover,type,pick,say,sleep,goto,step,DRY}=s;
  await s.chapter("c5","Build a field form","Questions, what the answers add up to, and publishing");
  await step("c5_open",async()=>{ await goto(`/projects/${PROJECT}/forms`); await say("c5_open","Collect → Forms → New form","The answers add up into indicator values.","Forms");
    await click(p.getByRole("link",{name:"New form"}).first()); await p.waitForURL(/forms\/new/,{timeout:6000}).catch(async()=>{ await goto(`/projects/${PROJECT}/forms/new`); }); await sleep(1500); });
  await step("c5_name",async()=>{ await say("c5_name","Name the form","And say what it is for.","Forms");
    await type(p.getByLabel("Form name"),"Hygiene session register",50); await type(p.locator("textarea").first(),"One record for each hygiene session held in a village.",35); });
  await step("c5_questions",async()=>{ await say("c5_questions","Add the questions","Pick a type for each: number, text, date, choice, place, photo, table and more.","Forms");
    const qs=[["Village","Text"],["Date of the session","Date"],["Women who attended","Number"],["Men who attended","Number"],["Photo of the session","Photo or document"]];
    for(let i=0;i<qs.length;i++){ if(i>0 || false){} await click(p.getByRole("button",{name:"Add a question"}).first()); await sleep(700);
      await type(p.getByLabel(`Question ${i+1}`),qs[i][0],55); await pick(p.locator("select").filter({hasText:"Section heading"}).nth(i),qs[i][1]); await sleep(500); } });
  await step("c5_maps",async()=>{ await say("c5_maps","What the answers add up to","Indicator, how to add up, and the date that decides the period.","Forms");
    await click(p.getByRole("button",{name:"Add an indicator"})); await sleep(900);
    const ind=p.locator("select").filter({hasText:"Choose an indicator"}); const o=await ind.locator("option").allInnerTexts(); await pick(ind,o.findIndex(t=>t.includes("IND3")));
    await hover(p.locator("select").filter({hasText:"Count the records"}).first(),1200);
    const d=p.locator("select").filter({hasText:"The day it was sent"}); await pick(d,"Date of the session"); });
  await step("c5_save",async()=>{ await say("c5_save","Save the draft, then publish","Published questions are frozen.","Forms");
    await click(p.getByRole("button",{name:"Save the draft"})); await p.waitForURL(/forms\/[0-9a-f-]{36}$/,{timeout:15000}).catch(()=>{}); await sleep(2500);
    if(DRY) { await hover(p.getByRole("button",{name:"Publish"}),800); } else { await click(p.getByRole("button",{name:"Publish"})); await sleep(3500); } });
  await step("c5_after",async()=>{ await say("c5_after","Collect, share and review","Fill the form, share a link, work offline, review the records.","Forms");
    await hover(p.locator("main").first(),2000); });
}
export async function e2(s){
  const {p,click,hover,type,say,sleep,goto,step,DRY}=s;
  await s.chapter("e2","Tell the story","The five story questions that give the report its context");
  await step("e2_open",async()=>{ await goto(`/projects/${PROJECT}/reports/${Q4}`); await say("e2_open","Story: five short questions","What went well, challenges, why targets were over or under achieved, what changed, a lesson.","Report");
    await click(p.getByRole("link",{name:/Answer the story questions|Answer now/}).first()); await p.waitForURL(/tab=story/,{timeout:6000}).catch(async()=>{ await goto(`/projects/${PROJECT}/reports/${Q4}/inputs?tab=story`); }); await sleep(2500); });
  await step("e2_type",async()=>{ await say("e2_type","Type or dictate","Your answers are context for the draft; its statements are checked against your records.","Report");
    const txt=["Two more boreholes were handed over to village committees and weekly hygiene sessions reached women's groups in six villages.","Late rains and washed-out roads delayed spare parts for three weeks.","Household access ended below target because two boreholes are still waiting for pumps.","We moved committee training to the dry months and shared repair tasks across villages.","Women who attended hygiene sessions began teaching neighbours how to treat drinking water."];
    const tas=p.locator("main textarea"); for(let i=0;i<5;i++){ await type(tas.nth(i),txt[i],18); await sleep(300); } await sleep(3500); });
}
export async function e3(s){
  const {p,click,hover,say,sleep,goto,step,DRY}=s;
  await s.chapter("e3","Generate a report draft","Press Generate report and watch it being written");
  await step("e3_open",async()=>{ await goto(`/projects/${PROJECT}/reports/${Q4}`); await say("e3_open","Generate report","Written section by section, with every figure checked against the evidence.","Report");
    const g=p.getByRole("button",{name:/Generate report/}).first(); if(DRY) await hover(g,900); else { await click(g); await sleep(6000); } });
  await step("e3_wait",async()=>{ await say("e3_wait","It takes a few minutes","You can keep working. The outline shows each section as it finishes.","Report");
    await hover(p.getByText("Outline",{exact:false}).first(),1500); });
  await s.endChapter();
}
