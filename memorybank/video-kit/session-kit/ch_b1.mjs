import { PROJECT } from "./sess.mjs";
export async function b1(s){
  const {p,click,hover,type,pick,say,sleep,goto,step,DRY}=s;
  await s.chapter("b1","Build your results framework","Goal, outcomes, outputs and activities, with assumptions and history");
  await step("b1_open",async()=>{
    await goto(`/projects/${PROJECT}`);
    await say("b1_open","Plan → Results framework","Goal → Outcome → Output → Activity","Plan");
    await click(p.getByRole("link",{name:"Plan",exact:true}).first()); await sleep(2000);
    await hover(p.getByText("Results hierarchy").first(),1500);
  });
  await step("b1_lens",async()=>{
    await say("b1_lens","Two views of one set of results","Results framework (your donor's words) and Logframe (the matrix).","Plan");
    await click(p.getByRole("link",{name:"Logframe",exact:true}).first()); await sleep(2500);
    await click(p.getByRole("link",{name:"Results framework",exact:true}).first()); await sleep(2000);
  });
  await step("b1_edit",async()=>{
    await say("b1_edit","Edit a result","Add the reasoning and the assumptions that must hold.","Plan");
    await click(p.getByRole("button",{name:"Edit",exact:true}).nth(1)); await sleep(900);
    await type(p.getByLabel("Why this leads to the result above it"),"Safe, nearby water lets families stop using unsafe sources.",40);
    await type(p.getByLabel("Assumptions"),"Boreholes stay in working order and communities keep paying for repairs.",40);
    if(DRY) await click(p.getByRole("button",{name:"Cancel"}).first()); else { await click(p.getByRole("button",{name:"Save",exact:true})); await sleep(2200); }
  });
  await step("b1_child",async()=>{
    await say("b1_child","Add child","A new result under the outcome; the code is assigned for you.","Plan");
    await click(p.getByRole("link",{name:"Add child"}).nth(1)); await sleep(1500);
    await pick(p.getByLabel("Level"),"Output");
    await type(p.getByLabel("Title",{exact:true}),"Hygiene sessions held in 10 villages",50);
    if(DRY) await click(p.getByRole("button",{name:"Cancel"}).first()); else { await click(p.getByRole("button",{name:"Save item"})); await sleep(2500); }
  });
  await step("b1_history",async()=>{
    await goto(`/projects/${PROJECT}/logframe`);
    await say("b1_history","Framework history","Every change is kept, with what changed and when.","Plan");
    await click(p.getByRole("link",{name:"Framework history"}).first()); await sleep(2800);
  });
  await step("b1_import",async()=>{
    await goto(`/projects/${PROJECT}/logframe`);
    await say("b1_import","Import from Excel","Download the template, fill it in, import. A bad row is named and nothing is half imported.","Plan");
    await hover(p.getByRole("link",{name:"Download template"}).first(),1200);
    await click(p.getByRole("link",{name:"Import logframe"}).first()); await sleep(3000);
  });
}
