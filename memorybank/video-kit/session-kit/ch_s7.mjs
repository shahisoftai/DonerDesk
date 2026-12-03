import { PROJECT } from "./sess.mjs";
const Q4="d1a18382-f4b5-45cc-9fd5-19441c0dab42";
const ACT="41968040-e633-42af-ba39-5c04d4a483a8";
async function colIndex(p,name){ const heads=await p.evaluate(()=>[...document.querySelectorAll("th")].map(h=>h.innerText.trim())); return heads.findIndex(h=>h.startsWith(name)); }
async function rowOf(p,code){ const rows=await p.evaluate(()=>[...document.querySelectorAll("tr[role=row]")].map(r=>r.innerText.replace(/\s+/g," ").slice(0,30))); return rows.findIndex(r=>r.startsWith(code))-1; }
export async function c2(s){
  const {p,click,hover,say,sleep,goto,step,DRY}=s;
  await s.chapter("c2","Enter values in the Entry Sheet","Type, paste or import the figures for a reporting period");
  await step("c2_open",async()=>{ await goto(`/projects/${PROJECT}/reports`); await say("c2_open","Reports → a period → Enter and verify the values","Inputs · Story · Draft · Review and export","Entry Sheet");
    const l=p.getByRole("link",{name:/Oct 1, 2026|1 Oct 2026|Oct 2026/}).first(); if(await l.count()) { await click(l); await sleep(2200);} 
    const btn=p.getByRole("button",{name:/Enter and verify the values/}).first(); const lk=p.getByRole("link",{name:/Enter and verify the values/}).first();
    if(await btn.count()) await click(btn); else if(await lk.count()) await click(lk); await p.waitForURL(/inputs/,{timeout:6000}).catch(async()=>{ await goto(`/projects/${PROJECT}/reports/${Q4}/inputs`); }); await sleep(2500); });
  await step("c2_sheet",async()=>{ await say("c2_sheet","The Entry Sheet","Baseline, target, last period, this period. Sheet or Form; by indicator or by place.","Entry Sheet");
    await hover(p.getByRole("grid").first(),1500); await hover(p.getByRole("button",{name:"Form",exact:true}),900); await hover(p.getByRole("button",{name:"By place",exact:true}),900); });
  await step("c2_type",async()=>{ await say("c2_type","Click a cell and type","Enter moves down, Tab moves across, Ctrl+V pastes from Excel. Saved automatically.","Entry Sheet");
    const tp=await colIndex(p,"This period"); const notes=await colIndex(p,"Notes"); const cell=(r,c)=>p.locator(`#sheet-cell-${r}-${c}`);
    const ind2=await rowOf(p,"IND2"), ind3=await rowOf(p,"IND3");
    for(const [r,v] of [[ind2,"120"],[ind3,"12"]]){ await s.glide(cell(r,tp)); await cell(r,tp).click(); await sleep(500); await p.keyboard.type(v,{delay:140}); await sleep(500); await p.keyboard.press("Enter"); await sleep(1200); }
    await s.glide(cell(ind2,notes)); await cell(ind2,notes).click(); await sleep(400); await p.keyboard.type("Household survey, December",{delay:60}); await p.keyboard.press("Enter"); await sleep(2500); });
  await step("c2_checks",async()=>{ await say("c2_checks","Checks as you type","Stoplight against the target. Not applicable needs a reason; empty is never 0.","Entry Sheet");
    await hover(p.getByRole("button",{name:/Not applicable/}),1200); await hover(p.getByText("% of target",{exact:false}).first(),1500); });
  await step("c2_excel",async()=>{ await say("c2_excel","Work in Excel instead","Download, fill in, import. A bad row is named; nothing is half imported.","Entry Sheet");
    await hover(p.getByText("Download Excel",{exact:true}).first(),1000); await hover(p.getByRole("button",{name:"Import Excel"}).last(),1000); await hover(p.getByRole("button",{name:/Import from Google Sheet/}),1000); });
}
export async function d3(s){
  const {p,click,hover,say,sleep,goto,step,DRY}=s;
  await s.chapter("d3","Review and verify values","Submit for review, verify, and reopen");
  await step("d3_submit",async()=>{ await goto(`/projects/${PROJECT}/reports/${Q4}/inputs`); await say("d3_submit","Submit for review","Reviewers are told once.","Review");
    const sb=p.getByRole("button",{name:/Submit for review/}); if(DRY) await hover(sb,900); else { await click(sb); await sleep(3000); } });
  await step("d3_verify",async()=>{ await say("d3_verify","Verify all, or verify selected","A verified value is locked.","Review");
    await hover(p.getByRole("button",{name:/Verify selected/}),1000);
    const va=p.getByRole("button",{name:/Verify all/}); if(DRY) await hover(va,900); else { await click(va); await sleep(3500); } });
  await step("d3_reopen",async()=>{ await say("d3_reopen","Reopen verified","A reason is required; values must be verified again.","Review");
    const ro=p.getByRole("button",{name:/Reopen verified/}); if(await ro.count()){ await click(ro); await sleep(1500);
      const ta=p.locator("textarea").first(); await s.type(ta,"Checking a figure with the field team.",40); await sleep(1500); await click(p.getByRole("button",{name:"Cancel",exact:true}).first()); await sleep(900); } });
}
export async function r1(s){
  const {p,click,hover,say,sleep,goto,pick,step,DRY}=s;
  await s.chapter("r1","Review and accept activities","The To review queue, linking to the plan, and accepting");
  await step("r1_queue",async()=>{ await goto(`/projects/${PROJECT}/review`); await say("r1_queue","Review → To review","Values to check, files to verify, activities to accept, reports to approve.","Review");
    await hover(p.getByText("Waiting on your decision or review").first(),1500); });
  await step("r1_open",async()=>{ await say("r1_open","Open the activity","Place, evidence, participants and what was written.","Review");
    await goto(`/projects/${PROJECT}/activities`); await click(p.getByRole("link",{name:/Hygiene session in Nakwamoru/}).first()); await p.waitForURL(/activities\//,{timeout:6000}).catch(async()=>{ await goto(`/projects/${PROJECT}/activities/${ACT}`); }); await sleep(2500); });
  await step("r1_link",async()=>{ await say("r1_link","Planned activity it delivers","Shows what has been delivered against the plan.","Review");
    const sel=p.getByLabel("Link to"); const o=await sel.locator("option").allInnerTexts(); await pick(sel,o.findIndex(t=>t.includes("Hygiene promotion")));
    const sv=p.getByRole("button",{name:"Save link"}); if(DRY) await hover(sv,800); else { await click(sv); await sleep(2500); } });
  await step("r1_accept",async()=>{ await say("r1_accept","Accept, accept with a note, request revision, or reject","Accepted activities count in reports.","Review");
    for(const n of ["Accept with a note","Request revision","Reject"]) await hover(p.getByRole("button",{name:n,exact:true}),800);
    const ac=p.getByRole("button",{name:"Accept",exact:true}); if(DRY) await hover(ac,800); else { await click(ac); await sleep(2500); const c=p.getByRole("button",{name:"Confirm",exact:true}); if(await c.count()){ await click(c.first()); await sleep(2500);} } });
}
