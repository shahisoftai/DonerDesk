import { chromium } from "/home/najeeb/Linux-Dev/Humanetarian/DonerDesk/apps/web/node_modules/@playwright/test/index.mjs";
import fs from "node:fs";
const DUR=JSON.parse(fs.readFileSync("dur.json","utf8"));
const BASE="https://donordesk.online"; const W=1280,H=720;
const stamp=Date.now()%1000000;
const EMAIL=`amina.hassan.${stamp}@example.org`, PASS="Hope-Bridge-2027!";
const browser=await chromium.launch({headless:false,args:[`--window-size=${W+16},${H+110}`]});
const ctx=await browser.newContext({viewport:{width:W,height:H},recordVideo:{dir:"vid",size:{width:W,height:H}},locale:"en-GB"});
const p=await ctx.newPage(); const T0=Date.now(); const timeline=[];
await ctx.addInitScript(()=>{
  const css=`#dd-call{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483647;max-width:900px;background:rgba(15,23,42,.94);color:#fff;font:600 20px/1.35 system-ui,sans-serif;padding:14px 22px;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.35);border-left:6px solid #14b8a6;pointer-events:none}
  #dd-call small{display:block;font-weight:400;font-size:15px;opacity:.85;margin-top:4px}
  #dd-call b{color:#5eead4;margin-right:8px}
  .dd-ring{outline:4px solid #f59e0b!important;outline-offset:3px;border-radius:8px;animation:ddp 1s infinite}
  @keyframes ddp{50%{outline-color:#fde68a}}
  #dd-cur{position:fixed;z-index:2147483647;width:22px;height:22px;border-radius:50%;background:rgba(245,158,11,.75);border:2px solid #fff;pointer-events:none;transform:translate(-50%,-50%);left:-50px;top:-50px}
  #dd-title{position:fixed;inset:0;z-index:2147483647;background:linear-gradient(135deg,#1e3a8a,#0f766e);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,sans-serif;text-align:center;padding:40px}
  #dd-title h1{font-size:52px;margin:0 0 14px}#dd-title p{font-size:24px;opacity:.9;margin:0;max-width:800px}`;
  const boot=()=>{ if(document.getElementById("dd-cur"))return; const s=document.createElement("style"); s.textContent=css; document.head.appendChild(s);
    const c=document.createElement("div"); c.id="dd-cur"; document.body.appendChild(c);
    addEventListener("mousemove",e=>{c.style.left=e.clientX+"px";c.style.top=e.clientY+"px";},true); };
  document.addEventListener("DOMContentLoaded",boot); if(document.readyState!=="loading")boot();
  window.__say=(t,sub,n)=>{ let d=document.getElementById("dd-call"); if(!t){d?.remove();return;} if(!d){d=document.createElement("div");d.id="dd-call";document.body.appendChild(d);} d.innerHTML=(n?`<b>${n}</b>`:"")+t+(sub?`<small>${sub}</small>`:""); };
  window.__card=(t,sub)=>{ document.getElementById("dd-title")?.remove(); if(!t)return; const d=document.createElement("div"); d.id="dd-title"; d.innerHTML=`<h1>${t}</h1><p>${sub||""}</p>`; document.body.appendChild(d); };
  window.__ring=(el)=>{ document.querySelectorAll(".dd-ring").forEach(x=>x.classList.remove("dd-ring")); if(el)el.classList.add("dd-ring"); };
});
const log=[]; const sleep=ms=>p.waitForTimeout(ms);
// Show the callout, then hold still while the narration plays; the step then plays in silence.
const narrate=async(id)=>{ timeline.push({id,t:(Date.now()-T0)/1000}); await sleep(Math.round(DUR[id]*1000)+700); };
const say=async(id,t,sub,n)=>{ await p.evaluate(([a,b,c])=>window.__say&&window.__say(a,b,c),[t,sub,n]).catch(()=>{}); await narrate(id); };
const card=async(id,t,sub,tail=800)=>{ await p.evaluate(([a,b])=>window.__card&&window.__card(a,b),[t,sub]).catch(()=>{}); await narrate(id); await sleep(tail); await p.evaluate(()=>window.__card()).catch(()=>{}); };
const ring=async(loc)=>{ await loc.evaluate(e=>window.__ring(e)).catch(()=>{}); };
const unring=()=>p.evaluate(()=>window.__ring&&window.__ring(null)).catch(()=>{});
const glide=async(loc)=>{ await loc.evaluate(e=>e.scrollIntoView({block:"center"})).catch(()=>{}); await sleep(250); const bx=await loc.boundingBox(); if(bx){ await p.mouse.move(bx.x+bx.width/2,bx.y+bx.height/2,{steps:18}); await sleep(250);} };
const click=async(loc,opts={})=>{ await glide(loc); await ring(loc); await sleep(500); await loc.click(opts); await unring(); await sleep(500); };
const type=async(loc,text,delay=55)=>{ await glide(loc); await ring(loc); await loc.click(); await loc.fill(""); await loc.pressSequentially(text,{delay}); await unring(); await sleep(250); };
const pick=async(loc,label)=>{ await glide(loc); await ring(loc); await sleep(400); await (typeof label==="number"?loc.selectOption({index:label}):loc.selectOption({label})); await unring(); await sleep(450); };
const step=async(name,fn)=>{ try{ await fn(); log.push("ok "+name);}catch(e){ log.push("FAIL "+name+": "+e.message.split("\n")[0]); await p.screenshot({path:`vid/fail.png`}).catch(()=>{}); console.log(log.join("\n")); await ctx.close(); await browser.close(); process.exit(1); } };
const next=async()=>{ await click(p.getByRole("button",{name:/Next/}).first()); await sleep(900); };
const tab=async(n)=>{ await click(p.getByRole("button",{name:new RegExp("^"+n+"\\.")})); await sleep(700); };
const clear=async()=>{ await p.getByText("Decline",{exact:true}).first().click({timeout:4000}).catch(()=>{}); await p.getByText("Close",{exact:true}).first().click({timeout:1500}).catch(()=>{}); };

await p.goto(BASE,{waitUntil:"load"}); await sleep(1200);
await card("intro","DonorDesk, start to finish","Create an account, set up your organisation, and start your first project.");
await step("signup",async()=>{
  await say("s1go","Go to donordesk.online and choose Sign up","Creating an account also creates your organisation's workspace. You become its Admin.","Step 1");
  await click(p.getByRole("link",{name:/Sign up|Get started|Start free/i}).first());
  await p.waitForURL(/signup/); await sleep(1500); await clear(); await sleep(500);
  await say("s1fill","Fill in Create your workspace","Your details first: name, work email and a password of at least 12 characters.","Step 1");
  await type(p.locator("#name"),"Amina Hassan"); await type(p.locator("#email"),EMAIL); await type(p.locator("#password"),PASS);
  await say("s1org","Now describe your organisation","Name, type, country and main sector. The sector chooses the starting answers and indicator library later.","Step 1");
  await type(p.locator("#orgName"),"Hope Bridge Relief"); await pick(p.locator("#orgType"),"National NGO");
  await type(p.locator("#country"),"Kenya"); await pick(p.locator("#sector"),"Water, sanitation & hygiene");
  await say("s1plan","Leave the plan on Starter (free)","You can upgrade any time. AI-assisted drafting is on by default and can be changed in Settings.","Step 1");
  await clear(); await sleep(400); await click(p.getByRole("button",{name:"Create workspace"}));
  await p.waitForURL(/onboarding/,{timeout:60000}); await sleep(1800);
});
await step("terms",async()=>{
  await say("s2land","You land on Get started","A checklist for your workspace. Only Admins can complete it. Accepting the Terms is the one required step.","Step 2");
  await click(p.locator("input[type=checkbox]").first());
  await say("s2accept","Accept the Terms of Service and Privacy Policy","Then press Accept and finish setup.","Step 2");
  await click(p.getByRole("button",{name:"Accept and finish setup"})); await sleep(2500);
  await say("s2done","Setup complete","Create your first project is now offered. Google Drive and the team invites are optional and can be done any time from Settings.","Step 2");
});
await step("profile",async()=>{
  await p.goto(BASE+"/onboarding/profile",{waitUntil:"networkidle"}); await sleep(1000);
  await say("s3profile","Optional: complete your organisation profile","Contact person, main office, website, donors you serve and default language.","Step 3");
  await type(p.locator("#org-contact-name"),"Amina Hassan"); await type(p.locator("#org-contact-email"),EMAIL); await type(p.locator("#org-office"),"Nairobi");
  await click(p.getByRole("button",{name:"Save settings"})); await sleep(1800);
});
await step("defaults",async()=>{
  await p.goto(BASE+"/onboarding/reporting-defaults",{waitUntil:"networkidle"}); await sleep(1000);
  await say("s3defaults","Optional: default reporting profile","Language, tone and formatting rules that every new project starts with. Each project can override them.","Step 3");
  await pick(p.locator("#tone"),"Concise"); await click(p.getByRole("button",{name:"Save defaults"})); await sleep(1800);
});
await step("open wizard",async()=>{
  await p.goto(BASE+"/projects",{waitUntil:"networkidle"}); await sleep(900);
  await say("s4create","Now create your first project","Only Admins can. Open Projects and press New project (or press Ctrl K and type create a project).","Step 4");
  await click(p.getByRole("link",{name:"New project"}).first());
  await p.waitForURL(/wizard/); await sleep(2500);
  await say("s4wiz","The project wizard: ten short slides","Nothing is created until you press Start the project on the last slide. Your answers are kept as a draft.","Step 4");
});
await step("slide1",async()=>{
  await say("s5","Slide 1 · Start","Donor, country and main sector. You could also upload a proposal here and let the wizard read it.","Step 5");
  await type(p.getByLabel("Donor",{exact:true}),"UNICEF"); await type(p.getByLabel("Country",{exact:true}),"Kenya");
  await pick(p.getByLabel("Main sector"),"Water, sanitation and hygiene"); await next();
});
await step("slide2",async()=>{
  await say("s6","Slide 2 · Project and team","Name, a unique code, dates and currency. A project manager and an M&E officer are required.","Step 6");
  await type(p.getByLabel("Project name"),"Clean Water for Turkana Villages"); await type(p.getByLabel("Project code"),"WASH-KE-01");
  await p.getByLabel("Start date").fill("2027-01-01"); await sleep(500); await p.getByLabel("End date").fill("2027-12-31"); await sleep(500);
  await type(p.getByLabel("Currency (for example USD)"),"USD");
  await say("s6pm","Add yourself as project manager","Pick someone already in the workspace, choose a role, then Add selected person.","Step 6");
  const who=p.locator("select").filter({hasText:"Choose a person"});
  await pick(who,1); await pick(who.locator("xpath=following::select[1]"),"Project manager");
  for(let k=0;k<4;k++){ await click(p.getByRole("button",{name:"Add selected person"})); await sleep(1500); if(!(await p.getByText("No one yet.").isVisible().catch(()=>false))) break; }
  if(await p.getByText("No one yet.").isVisible().catch(()=>false)) throw new Error("person not added");
  await say("s6me","Add a colleague as M&E officer","Someone without an account can be added by name and email and invited later.","Step 6");
  await type(p.getByRole("textbox",{name:"Name",exact:true}),"Joseph Ekiru"); await type(p.getByLabel("Email (needed to invite)"),"joseph.ekiru@example.org");
  await pick(p.locator("select").filter({hasText:"Invite later"}).locator("xpath=preceding::select[1]"),"Monitoring and evaluation officer");
  await click(p.getByRole("button",{name:"Add to team"})); await sleep(900);
  await click(p.getByLabel("There are no outside partners"),{force:true}); await sleep(900); await next();
});
await step("slide3",async()=>{
  await say("s7","Slide 3 · Results framework","From the goal down to activities. The sector library can add about 20 suggested results in one click; here we add four by hand.","Step 7");
  const box=()=>p.locator("fieldset").filter({hasText:"Add a result"}).first();
  const add=async(kind,text,parent)=>{ const s=box().locator("select"); await pick(s.nth(0),kind); await type(box().getByLabel("What will be achieved"),text,35);
    if(parent){ const o=await s.nth(1).locator("option").allInnerTexts(); await pick(s.nth(1),o.find(t=>t.includes(parent))); }
    await click(box().getByRole("button",{name:"Add a result"})); await sleep(700); };
  await add("Goal","Rural families in Turkana enjoy better health through safe water");
  await add("Outcome","Villagers use safe water every day","Rural families");
  await add("Output","Boreholes rebuilt and working in 10 villages","Villagers use");
  await add("Activity","Rehabilitate 10 broken boreholes","Boreholes rebuilt");
  await say("s7codes","Keep the codes made up for you","The wizard numbers each result (G1, OC1.1, OP1.1.1…). Check them, then keep them.","Step 7");
  await click(p.getByRole("button",{name:/Keep the \d+ code/})); await sleep(600); await next();
});
await step("slide4",async()=>{
  await say("s8","Slide 4 · Indicators","How you will know each result is reached. Every indicator needs a kind, unit, starting value, target, frequency, owner and direction.","Step 8");
  const g=p.getByRole("group",{name:"Add an indicator"});
  await type(g.getByLabel("What will be measured"),"Boreholes working at the end of each month");
  await pick(g.getByLabel("Measures"),1); await click(g.getByRole("button",{name:"Add an indicator"})); await sleep(1500);
  await type(g.getByLabel("What will be measured"),"Households using a safe water source");
  await pick(g.getByLabel("Measures"),2); await click(g.getByRole("button",{name:"Add an indicator"})); await sleep(1500);
  const card=i=>p.getByTestId("indicator-list").locator(`[id$="-indicators.${i}"]`);
  const fill=async(i,unit,base,target,freq)=>{ const L=card(i);
    await pick(L.getByLabel("Kind of number"),"Number"); await type(L.getByLabel("Unit"),unit,40);
    await type(L.getByLabel("Starting value",{exact:true}),base); await type(L.getByLabel("Target",{exact:true}),target);
    await pick(L.getByLabel("How often"),freq); await pick(L.getByLabel("Responsible"),1); await pick(L.getByLabel("Better when"),"Higher"); };
  await say("s8fill","Fill in each indicator","Unit, starting value, target, how often, who is responsible and whether higher is better.","Step 8");
  await fill(0,"boreholes","2","10","Monthly"); await fill(1,"households","0","500","Quarterly"); await next();
});
await step("slide5",async()=>{
  await say("s9","Slide 5 · Places","Tick the areas the project works in. Ticking an area includes everything inside it.","Step 9");
  await type(p.getByLabel("Search areas"),"Turkana"); await sleep(800);
  await click(p.getByRole("checkbox",{name:/Turkana/}).first()); await sleep(1200);
});
await step("skip",async()=>{ await say("s10","Work plan, Data entry and Budget can wait","Slides marked Can wait are optional now. Finish them later on the project; they do not block launch.","Step 10"); });
await step("slide8",async()=>{
  await tab(8); await say("s11","Slide 8 · Reporting","How often the project reports. The reporting calendar is built from this.","Step 11");
  await pick(p.getByLabel("Reports are made"),"Every three months"); await sleep(1500);
});
await step("slide10",async()=>{
  await tab(10); await say("s12","Slide 10 · Review and launch","Risks, a starting dashboard and sign-off. If you do not need one, tick Not used for this project.","Step 12");
  const n=p.getByLabel("Not used for this project"); const c=await n.count();
  for(let i=0;i<c;i++){ await click(n.nth(i),{force:true}); await sleep(500); }
  await say("s12check","Check what will be created","Results, indicators, places, people. Then Sign off: any later change clears it, so sign off last.","Step 12");
  await click(p.getByRole("button",{name:"Sign off"})); await sleep(1500);
  await say("s12start","Press Start the project","The wizard creates everything in order and shows each step as Done.","Step 12");
  await click(p.getByRole("button",{name:"Start the project"}));
  await p.getByText("The project has been started").waitFor({timeout:90000});
  await p.getByText("The project has been started").evaluate(e=>e.scrollIntoView({block:"center"})); await sleep(500);
  await say("d1","The project has been started","It is Active at once, and its first reporting period is created.","Done");
});
await step("open project",async()=>{
  await click(p.getByRole("link",{name:"Open the project"})); await p.waitForLoadState("networkidle"); await sleep(2000);
  await say("d2","This is your project home","Next steps shown here: finish the setup checklist, create a donor template, then record data and report.","Done");
  const url=p.url().replace(/\/(overview|setup)?$/,"");
  await p.goto(url+"/setup",{waitUntil:"networkidle"}); await sleep(1500);
  await say("d3","Settings → Setup shows what reporting needs","Each item is Done or To do, with a Set up button. Upload a donor template next.","Done");
});
await p.evaluate(()=>window.__say&&window.__say()).catch(()=>{});
await card("outro","That's it!","Account, organisation and first project, ready for reporting.");
const total=(Date.now()-T0)/1000;
fs.writeFileSync("timeline.json",JSON.stringify({timeline,total,email:EMAIL}));
console.log(log.join("\n")); await ctx.close(); await browser.close(); console.log(fs.readdirSync("vid"));
