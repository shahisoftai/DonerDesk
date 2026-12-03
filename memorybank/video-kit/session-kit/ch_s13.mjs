import { PROJECT } from "./sess.mjs";
async function skipTour(p,sleep){ for(let k=0;k<3;k++){ await sleep(1500); const done=await p.evaluate(()=>{ const b=[...document.querySelectorAll("button")].find(x=>x.innerText.trim()==="Skip"); if(b){ b.click(); return true;} return false; }); if(done){ await sleep(1000); break; } } }
export async function f3(s){
  const {p,click,hover,type,pick,say,sleep,goto,step,DRY}=s;
  await s.chapter("f3","Chart Studio","Choose data, a chart type, style it, and save");
  await step("f3_open",async()=>{ await goto(`/visuals/charts/${PROJECT}`); await say("f3_open","Chart Studio","What do you want to show?","Chart Studio");
    const sel=p.getByLabel("Data shown"); await pick(sel,"Progress of several indicators"); await sleep(2000); });
  await step("f3_data",async()=>{ await say("f3_data","Indicators, measure and split","Period value, cumulative or % of target; split by sex, age, place.","Chart Studio");
    for(const n of ["IND1","IND2","IND3"]){ const cb=p.getByRole("checkbox",{name:new RegExp(n)}).first(); if(await cb.count()){ await s.glide(cb); await sleep(300); await cb.click({force:true}); await sleep(900); } }
    const m=p.getByLabel("Measure"); const o=await m.locator("option").allInnerTexts(); const i=o.findIndex(t=>/target/i.test(t)); if(i>=0) await pick(m,i); await sleep(1500);
    await hover(p.getByLabel("Split by"),1200); });
  await step("f3_type",async()=>{ await say("f3_type","Chart type","More than fifty; unsuitable ones are greyed out with the reason.","Chart Studio");
    await hover(p.getByText("Chart type",{exact:true}).first(),1200);
    for(const n of ["Horizontal bar","Lollipop","Bullet (value against target)"]){ const b=p.getByRole("button",{name:n,exact:true}).first(); if(await b.count()&&await b.isEnabled()){ await click(b); await sleep(1800);} }
    const bar=p.getByRole("button",{name:"Horizontal bar",exact:true}).first(); if(await bar.count()) await click(bar); await sleep(1500); });
  await step("f3_style",async()=>{ await say("f3_style","Style","Title, colours, legend, number format; 40 themes.","Chart Studio");
    const t=p.getByLabel("Title",{exact:true}).first(); if(await t.count()) await type(t,"Progress against targets",50); await hover(p.getByText("Colours",{exact:true}).first(),1200); });
  await step("f3_save",async()=>{ await say("f3_save","Name, share, save and download","Download a picture or the data; use it in a dashboard.","Chart Studio");
    const nm=p.getByPlaceholder("Chart name"); await type(nm,"Progress against targets",50); await hover(p.getByText("Download",{exact:true}).first(),900);
    const sv=p.getByRole("button",{name:"Save",exact:true}).first(); if(DRY) await hover(sv,900); else { await click(sv); await sleep(3000); } });
}
export async function f4(s){
  const {p,click,hover,type,pick,say,sleep,goto,step,DRY}=s;
  await s.chapter("f4","Make an infographic","From a donor one-pager starter to a finished page");
  await step("f4_new",async()=>{ await goto("/visuals/new"); await say("f4_new","New design","Say what you want to do, pick a starter, name it.","Infographic");
    await click(p.getByRole("button",{name:"Give a donor a one-page summary"})); await sleep(1500);
    await click(p.getByText("Donor one-pager",{exact:true}).first()); await sleep(1500);
    const name=p.getByLabel("Name",{exact:true}).first(); await type(name,"Turkana donor one-pager",50); });
  await step("f4_set",async()=>{ await say("f4_set","Audience, project, headline indicators, page size","A4 portrait for print.","Infographic");
    const who=p.locator("select").filter({hasText:"Everyone on one project"}).first(); await pick(who,"Everyone on one project"); await sleep(500);
    const head=p.locator("select").filter({hasText:"None"}).first(); const o=await head.locator("option").allInnerTexts(); await pick(head,o.findIndex(t=>t.includes("IND2")));
    const size=p.locator("select").filter({hasText:/A4 portrait/}).first(); await pick(size,"A4 portrait (794 × 1123)");
    const mk=p.getByRole("button",{name:"Make it"}); if(DRY) await hover(mk,900); else { await click(mk); await p.waitForURL(/visuals\/[0-9a-f-]{36}/,{timeout:30000}).catch(()=>{}); await sleep(6000); } });
  await step("f4_check",async()=>{ await say("f4_check","Design check","Describe charts; show where figures come from.","Infographic");
    const dc=p.getByText(/Design check/).first(); if(await dc.count()) { await click(dc); await sleep(2500); } });
  await step("f4_export",async()=>{ await say("f4_export","More → make a PDF, picture, PowerPoint or pack","A kept copy never changes.","Infographic");
    const more=p.getByText("More",{exact:true}).first(); if(await more.count()){ await click(more); await sleep(3000); await p.keyboard.press("Escape"); await sleep(800);} });
}
