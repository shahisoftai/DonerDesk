import { PROJECT } from "./sess.mjs";
export async function b5(s){
  const {p,click,hover,type,pick,say,sleep,goto,step,DRY}=s;
  await s.chapter("b5","Choose where you work","Areas, sites and the map");
  await step("b5_open",async()=>{
    await goto(`/projects/${PROJECT}/logframe`);
    await say("b5_open","Plan → Places","The areas this project works in and the places its work happened.","Places");
    await click(p.getByRole("link",{name:"Places",exact:true}).first()); await sleep(2500);
  });
  await step("b5_tick",async()=>{
    await say("b5_tick","Tick the areas","In the list or on the map. Ticking an area includes everything inside it.","Places");
    const cb=p.getByRole("checkbox",{name:"Turkana",exact:true}).first(); await s.glide(cb); await s.ring(cb); await sleep(900);
    if(DRY) await sleep(300); else { await cb.click({force:true}); await sleep(3000); } await s.unring();
  });
  await step("b5_drill",async()=>{
    await say("b5_drill","Look inside an area","Districts and sub-districts can be ticked on their own.","Places");
    const row=p.locator("li").filter({has:p.getByRole("checkbox",{name:"Turkana",exact:true})}).first(); await click(row.getByRole("button").first()); await sleep(2800);
    await click(row.getByRole("button").first()); await sleep(900);
  });
  await step("b5_site",async()=>{
    await p.getByRole("tab",{name:"Sites"}).first().click().catch(()=>p.getByText("Sites",{exact:true}).first().click()); await sleep(1500);
    await say("b5_site","Add a site","A village, a clinic or a water point, inside one of your areas.","Places");
    if(DRY){ await hover(p.getByText("Sites",{exact:true}).first(),800); return; }
    await click(p.getByRole("button",{name:"Add a site"})); await sleep(900);
    await type(p.getByLabel("Name",{exact:true}),"Lodwar Town Water Point",50);
    await click(p.getByLabel("A facility people go to (clinic, school, water point)")); await sleep(700);
    await click(p.getByRole("button",{name:"Add place"})); await sleep(2500);
  });
  await step("b5_confirm",async()=>{
    await p.getByText("To confirm",{exact:true}).first().click(); await sleep(1500);
    await say("b5_confirm","To confirm","Words that match no place wait here. Nothing is guessed.","Places");
    await hover(p.locator("main").first(),1200);
  });
  await step("b5_map",async()=>{
    await say("b5_map","See the map","This project's places, and the organisation's map for every project.","Places");
    await hover(p.getByRole("link",{name:"See the map"}).first(),1500); await click(p.getByRole("link",{name:"See the map"}).first()); await sleep(5000);
  });
}
