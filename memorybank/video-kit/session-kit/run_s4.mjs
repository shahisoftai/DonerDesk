import { startSession, PROJECT } from "./sess.mjs";
const s=await startSession("s4"); const {p,click,hover,say,sleep,goto,step}=s;
if(!process.env.DRY) await s.login();
await s.chapter("b4c","Plan your activities (views)","List, timeline and map");
await step("b4c_views",async()=>{
  await goto(`/projects/${PROJECT}/activities/plan`);
  await say("b4c_views","List, timeline and map","Switch the range: week, month, quarter or the whole project.","Work plan");
  for(const v of ["List","Timeline","Map"]){ await click(p.getByRole("button",{name:v,exact:true}).first()); await sleep(2000); }
  await click(p.getByRole("button",{name:"Timeline",exact:true}).first()); await sleep(1200);
  for(const r of ["Week","Quarter","Whole project","Month"]){ await click(p.getByRole("button",{name:r,exact:true}).first()); await sleep(1500); }
});
await s.finish();
