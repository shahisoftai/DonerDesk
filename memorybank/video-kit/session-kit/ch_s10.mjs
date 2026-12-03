import { PROJECT } from "./sess.mjs";
const Q3="6c618896-2e7f-4370-83a1-455e447e682d";
export async function e4(s){
  const {p,click,hover,say,sleep,goto,step,DRY}=s;
  await s.chapter("e4","Edit and check the report","Statements, sources, editing, comments and approving sections");
  await step("e4_open",async()=>{ await goto(`/projects/${PROJECT}/reports/${Q3}`); await say("e4_open","The draft and its outline","Each section is checked against your evidence and records.","Report");
    await hover(p.getByText("OUTLINE").first(),1200); await click(p.getByRole("button",{name:/^2 Context and Operating/}).first()); await sleep(1500); });
  await step("e4_statements",async()=>{ await say("e4_statements","Statements and Sources","Backed by evidence or a record, or waiting for your decision.","Report");
    for(const t of ["Sources","Chart","Statements"]){ const b=p.getByRole("tab",{name:new RegExp("^"+t)}).first(); const bb=p.getByRole("button",{name:new RegExp("^"+t)}).first(); if(await b.count()) await click(b); else if(await bb.count()) await click(bb); await sleep(1500);} });
  await step("e4_edit",async()=>{ await say("e4_edit","Edit a section","Headings, lists, tables and links; every save re-checks.","Report");
    const dn=p.getByRole("button",{name:"Done editing"}); if(await dn.count()){ await dn.first().click(); await sleep(1500); } const ed=p.getByRole("button",{name:"Edit",exact:true}).first(); await click(ed); await sleep(2500);
    await hover(p.locator("button:has-text('H3')").first(),1200); await hover(p.getByRole("button",{name:"Done editing"}),900); await click(p.getByRole("button",{name:"Done editing"})); await sleep(1500); });
  await step("e4_ai",async()=>{ await say("e4_ai","Rewrite with AI · Regenerate","Figures are checked against your verified data.","Report");
    await hover(p.getByRole("button",{name:"Rewrite with AI"}).first(),1500); await hover(p.getByRole("button",{name:"Regenerate"}).first(),1500); });
  await step("e4_approve",async()=>{ await say("e4_approve","Approve section · Approve all clean sections","Sections with flags are reviewed first.","Report");
    await hover(p.getByRole("button",{name:"Approve section"}).first(),1200); await hover(p.getByRole("button",{name:/Approve all clean sections/}),1500);
    if(!DRY){ await click(p.getByRole("button",{name:"Approve section"}).first()); await sleep(2500); } });
  await step("e4_comments",async()=>{ await say("e4_comments","Comments","Ask a colleague; the answer stays with the report.","Report");
    const t=p.getByRole("tab",{name:/^Comments/}).first(); const b=p.getByRole("button",{name:/^Comments/}).first(); if(await t.count()) await click(t); else if(await b.count()) await click(b); await sleep(2500); });
}
export async function e5(s){
  const {p,click,hover,say,sleep,goto,step,DRY}=s;
  await s.chapter("e5","Review and export","Preflight, fixing blockers, and downloading a draft for internal review");
  await step("e5_open",async()=>{ await goto(`/projects/${PROJECT}/reports/${Q3}`); await say("e5_open","Review, approve and export","The preflight lists everything that would block a donor submission.","Export");
    await click(p.getByRole("link",{name:/Review, approve and export/}).first()); await p.waitForURL(/export/,{timeout:6000}).catch(async()=>{ await goto(`/projects/${PROJECT}/reports/${Q3}/export`); }); await sleep(2500);
    await hover(p.getByText("Preflight summary"),1500); });
  await step("e5_fix",async()=>{ await say("e5_fix","Fix this →","Each problem links to the exact place to fix it.","Export");
    await hover(p.getByRole("link",{name:/Fix this/}).first(),1800); await hover(p.getByText(/Warning: The report has not been approved/),1500); });
  await step("e5_draft",async()=>{ await say("e5_draft","Download a draft for internal review","Marked as an internal review copy.","Export");
    await click(p.getByRole("button",{name:"Export report"})); await sleep(2500);
    const dl=p.getByRole("button",{name:"Download draft anyway"}); await hover(dl,1200);
    if(!DRY){ const [d]=await Promise.all([p.waitForEvent("download",{timeout:30000}).catch(()=>null), dl.click()]); await sleep(4000); } });
}
