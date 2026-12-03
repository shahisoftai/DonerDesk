import { PROJECT } from "./sess.mjs";
export async function a2(s){
  const {p,click,hover,say,sleep,goto,step}=s;
  await s.chapter("a2","Find your way around","The menu, search, Record, Inbox and project tabs");
  await step("a2_menu",async()=>{
    await goto("/dashboard");
    await say("a2_menu","The left menu is your map","Home · Inbox · Projects · Dashboards and infographics · Reports · Programmes and grants · Team · Settings","Menu");
    for(const n of ["Home","Inbox","Projects","Dashboards and infographics","Reports","Programmes and grants","Team","Settings"]) await hover(p.locator("aside a, nav a").filter({hasText:new RegExp("^\\s*"+n+"\\s*$")}).first(),450);
  });
  await step("a2_home",async()=>{
    await say("a2_home","Home: what needs you now","Reports due, evidence to verify, late activities, open risks. Tabs: Home, Portfolio, Where we work.","Home");
    await click(p.getByRole("link",{name:"Portfolio",exact:true}).first()); await sleep(1800);
    await click(p.getByRole("link",{name:"Where we work",exact:true}).first()); await sleep(1800);
    await click(p.getByRole("link",{name:"Home",exact:true}).first()); await sleep(900);
  });
  await step("a2_search",async()=>{
    await say("a2_search","Ctrl K searches and runs actions","Press ? for every keyboard shortcut.","Search");
    await click(p.getByRole("button",{name:/Search and commands/}).first()); await sleep(1200);
    await p.keyboard.type("Clean",{delay:120}); await sleep(1800); await p.keyboard.press("Escape"); await sleep(600);
    await p.keyboard.press("?"); await sleep(2600); await p.keyboard.press("Escape"); await sleep(600);
  });
  await step("a2_record",async()=>{
    await say("a2_record","The Record button","A number, an activity, a photo or file, an expense, or a form answer.","Record");
    await click(p.locator("summary").filter({hasText:"Record"}).first()); await sleep(1500);
    await click(p.getByText("What are you recording?",{exact:true}).first()); await sleep(3600); await p.keyboard.press("Escape"); await sleep(700);
  });
  await step("a2_inbox",async()=>{
    await goto("/inbox");
    await say("a2_inbox","Your Inbox","To do · Team · Updates. Offline work waits under Waiting to send.","Inbox");
    for(const t of ["Updates","To do"]){ const l=p.getByRole("link",{name:t,exact:true}).first(); if(await l.count()) await click(l); await sleep(1200); }
  });
  await step("a2_project",async()=>{
    await goto("/projects"); 
    await say("a2_project","Open a project","One tab for each stage: Home, Plan, Collect, Review, Report, Finance, Settings.","Project");
    await click(p.getByRole("link",{name:/Clean Water for Turkana/}).first()); await sleep(1500);
    for(const t of ["Plan","Collect","Review","Report","Finance","Settings","Home"]) { await click(p.getByRole("link",{name:t,exact:true}).first()); await sleep(900); }
  });
  await step("a2_tools",async()=>{
    await goto("/dashboard");
    await say("a2_tools","Academy, language and dark mode","English, Français, Español, العربية, اردو, پښتو","Top bar");
    await hover(p.getByRole("link",{name:"Academy"}).first(),900);
    await s.pick(p.locator("select").filter({hasText:"Français"}).first(),"Français"); await sleep(2200);
    await s.pick(p.locator("select").filter({hasText:"English"}).first(),"English"); await sleep(1500);
    await click(p.getByRole("button",{name:/dark mode/i})); await sleep(2200); await click(p.getByRole("button",{name:/light mode/i})); await sleep(900);
  });
}
