import { PROJECT } from "./sess.mjs";
export async function b4(s){
  const {p,click,hover,type,pick,say,sleep,goto,step,DRY}=s;
  await s.chapter("b4","Plan your activities","Start from the logframe, add activities, and see the plan");
  await step("b4_open",async()=>{
    await goto(`/projects/${PROJECT}/logframe`);
    await say("b4_open","Plan → Work plan","Planning is optional, and nothing changes if you skip it.","Work plan");
    await click(p.getByRole("link",{name:"Work plan",exact:true}).first()); await sleep(2200);
  });
  await step("b4_start",async()=>{
    await say("b4_start","Start from my logframe","Choose which activities to plan.","Work plan");
    await click(p.getByRole("link",{name:"Start from my logframe"})); await sleep(1800);
    await hover(p.getByRole("checkbox").first(),1200); await click(p.getByRole("button",{name:"Next",exact:true})); await sleep(900);
  });
  await step("b4_dates",async()=>{
    await say("b4_dates","When","Suggested dates; tick Monthly for repeating work.","Work plan");
    await type(p.getByLabel("Starts"),"2027-02-01",0).catch(()=>{}); 
    await p.getByLabel("Starts").fill("2027-02-01"); await sleep(600); await p.getByLabel("Ends").fill("2027-09-30"); await sleep(800);
    await click(p.getByRole("button",{name:"Next",exact:true})); await sleep(900);
  });
  await step("b4_lead",async()=>{
    await say("b4_lead","Who leads","Choose a lead, or skip for now.","Work plan");
    const sel=p.locator("main select").first(); const o=await sel.locator("option").allInnerTexts(); await pick(sel,o.findIndex(t=>t.includes("Hassan")));
    await click(p.getByRole("button",{name:"Review"})); await sleep(1200);
  });
  await step("b4_create",async()=>{
    await say("b4_create","Review and create","Nothing is saved until you press Create.","Work plan");
    if(DRY) await hover(p.getByRole("button",{name:/Create/}).first(),800); else { await click(p.getByRole("button",{name:/^Create/}).first()); await sleep(3500); }
  });
  await step("b4_add",async()=>{
    await goto(`/projects/${PROJECT}/activities/plan/new`);
    await say("b4_add","Add planned activity","A title and a start date are enough. Repeats, lead and logframe link are optional.","Work plan");
    await type(p.getByLabel("Title"),"Hygiene promotion sessions in 10 villages",50);
    await p.getByLabel("Starts").fill("2027-03-01"); await sleep(600); await p.getByLabel("Ends (leave empty for one day)").fill("2027-10-31"); await sleep(700);
    await pick(p.getByLabel("Repeats"),"Every month"); 
    const lead=p.getByLabel("Lead"); const o=await lead.locator("option").allInnerTexts(); await pick(lead,o.findIndex(t=>t.includes("Grace")));
    if(DRY) await hover(p.getByRole("button",{name:/Save|Add|Create/}).last(),700); else { await click(p.getByRole("button",{name:/^(Save|Add planned activity|Create)/}).last()); await sleep(3500); }
  });
  await step("b4_views",async()=>{
    await goto(`/projects/${PROJECT}/activities/plan`);
    await say("b4_views","Timeline, list, calendar and map","Late work is flagged in plain words.","Work plan");
    for(const v of ["Timeline","List","Calendar","Map"]){ const b=p.getByRole("button",{name:v,exact:true}).first(); const l=p.getByRole("link",{name:v,exact:true}).first();
      if(await b.count()) await click(b); else if(await l.count()) await click(l); await sleep(1800); }
  });
}
