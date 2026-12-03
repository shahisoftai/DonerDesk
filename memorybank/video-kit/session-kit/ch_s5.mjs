import { PROJECT } from "./sess.mjs";
const MEDIA=new URL("./media/",import.meta.url).pathname;
async function openSheet(s){ const {p,click,sleep}=s; await click(p.locator("summary").filter({hasText:"Record"}).first()); await sleep(1200); await click(p.getByText("What are you recording?",{exact:true}).first()); await sleep(1500); }
export async function d1(s){
  const {p,click,hover,type,pick,say,sleep,goto,step,DRY}=s;
  await s.chapter("d1","Upload evidence","Photos and files that prove the work, linked to an indicator");
  await step("d1_open",async()=>{ await goto(`/projects/${PROJECT}/evidence`); await say("d1_open","Collect → Files and evidence","Evidence proves the work happened.","Evidence");
    await click(p.getByRole("link",{name:"Upload evidence"}).first()); await p.waitForURL(/evidence\/new/,{timeout:6000}).catch(async()=>{ await goto(`/projects/${PROJECT}/evidence/new`); }); await sleep(1500); });
  await step("d1_details",async()=>{ await say("d1_details","Type and confidentiality","Public, Internal, Sensitive, Highly sensitive.","Evidence");
    await pick(p.getByLabel("Evidence type"),"Photo"); await pick(p.getByLabel("Confidentiality"),"Internal");
    await type(p.getByLabel("Location (optional)"),"Nakwamoru village",60); await type(p.getByLabel("Notes"),"Hygiene session with village women's group",40); });
  await step("d1_link",async()=>{ await say("d1_link","What does it prove?","Choose an indicator and a reporting period.","Evidence");
    const ind=p.getByLabel("Indicator"); const o=await ind.locator("option").allInnerTexts(); await pick(ind,o.findIndex(t=>t.includes("IND3")));
    const per=p.getByLabel("For reporting period"); const q=await per.locator("option").allInnerTexts(); await pick(per,q.findIndex(t=>/Oct 2026/.test(t))); });
  await step("d1_upload",async()=>{ await say("d1_upload","Add the file and upload","Each file is uploaded separately.","Evidence");
    await p.locator("input[type=file]").first().setInputFiles(MEDIA+"hygiene-session.jpg"); await sleep(2000);
    if(DRY) await hover(p.getByRole("button",{name:/Upload 1 file/}),800); else { await click(p.getByRole("button",{name:/Upload 1 file/})); await sleep(5500); } });
}
export async function c1(s){
  const {p,click,hover,type,pick,say,sleep,goto,step,DRY}=s;
  await s.chapter("c1","Record anything with the Record button","A number, something you did, a photo or file, an expense");
  await step("c1_open",async()=>{ await goto(`/projects/${PROJECT}`); await say("c1_open","The Record button","Or press R. Five kinds: everything at a place, a number, something we did, a photo or file, an expense.","Record");
    await openSheet(s); for(const t of ["Everything at a place","A number","Something we did","A photo or file","An expense"]) await hover(p.getByText(t,{exact:true}).first(),700); });
  await step("c1_number",async()=>{ await say("c1_number","A number","Indicator, place, day. The reporting period is worked out for you.","Record");
    await click(p.getByText("A number",{exact:true}).first()); await sleep(1200);
    await click(p.getByRole("button",{name:"Yesterday"})); await sleep(900);
    const box=p.getByLabel("Add a place"); await s.glide(box); await s.ring(box); await box.click(); await box.pressSequentially("Turkana",{delay:120}); await sleep(1500); await s.unring();
    await type(p.locator("input[id^='place-figure-']").first(),"6"); await sleep(1500); });
  await step("c1_save",async()=>{ await say("c1_save","Save","The figure is a draft until it is reviewed; a waiting file attaches by itself.","Record");
    const save=p.locator("button[type=submit]:visible").filter({hasText:"Save"}).last();
    if(DRY) await hover(save,800); else { await click(save); await sleep(3500); } });
}
export async function c4(s){
  const {p,click,hover,type,pick,say,sleep,goto,step,DRY}=s;
  await s.chapter("c4","Log something you did","Record an activity, with photos and details");
  await step("c4_open",async()=>{ await goto(`/projects/${PROJECT}`); await say("c4_open","Something we did","A session, a visit or a delivery: title, day and place.","Activity");
    await openSheet(s); await click(p.getByText("Something we did",{exact:true}).first()); await sleep(1500);
    await type(p.getByLabel("Activity title"),"Hygiene session in Nakwamoru village",55); await click(p.getByRole("button",{name:"Yesterday"})); await sleep(700);
    await type(p.getByLabel("Location",{exact:true}),"Nakwamoru",70); });
  await step("c4_words",async()=>{ await say("c4_words","Tell it in your own words","Type or speak; the form is filled in for you.","Activity");
    await hover(p.getByText("Tell it in your own words (type or speak) and fill the form for me"),1500); });
  await step("c4_detail",async()=>{ await say("c4_detail","What happened, files and detail","Photos and files as proof; who came, plan link, notes.","Activity");
    await type(p.getByLabel("What happened?"),"Thirty-two women and girls joined a handwashing demonstration and learned how to treat drinking water.",30);
    await hover(p.getByText("Add detail",{exact:true}).first(),900); await click(p.getByText("Add detail",{exact:true}).first()); await sleep(1800); });
  await step("c4_save",async()=>{ await say("c4_save","Save","A manager reviews and accepts it before it counts in a report.","Activity");
    const save=p.locator("button[type=submit]:visible").filter({hasText:"Save"}).last();
    if(DRY) await hover(save,800); else { await click(save); await sleep(3500); } });
}
export async function d2(s){
  const {p,click,hover,say,sleep,goto,step,DRY}=s;
  await s.chapter("d2","Verify evidence","Review a file, then verify, send back or reject");
  await step("d2_library",async()=>{ await goto(`/projects/${PROJECT}/evidence`); await say("d2_library","The evidence library","Type, period, links and verification status. Filters find what is waiting.","Evidence");
    await hover(p.locator("table").first(),1500); await hover(p.getByLabel("Verification"),1200); });
  await step("d2_open",async()=>{ await say("d2_open","Open a file","Details, places, what it supports, comments.","Evidence");
    await click(p.getByRole("link",{name:/borehole-lodwar/}).first()); await sleep(2500); await hover(p.getByRole("heading",{name:"Supports"}),1200); });
  await step("d2_verify",async()=>{ await say("d2_verify","Verify, ask for a correction, or reject","Verifying marks the file as proof for its value.","Evidence");
    for(const n of ["Ask for a correction","Reject"]) await hover(p.getByRole("button",{name:n,exact:true}),900);
    if(DRY) await hover(p.getByRole("button",{name:"Verify evidence"}),800); else { await click(p.getByRole("button",{name:"Verify evidence"})); await sleep(2500);
      const c=p.getByRole("button",{name:"Confirm",exact:true}); if(await c.count()) { await click(c.first()); await sleep(2500);} } });
  await step("d2_bulk",async()=>{ await goto(`/projects/${PROJECT}/evidence`); await say("d2_bulk","Verify several at once","Tick the files, then press Verify.","Evidence");
    for(const nm of [/Select water-point-users/,/Select latrine-visit/]){ const cb=p.getByRole("checkbox",{name:nm}); await s.glide(cb); await s.ring(cb); await sleep(600); await cb.click({force:true}); await s.unring(); await sleep(900); }
    const v=p.getByRole("button",{name:"Verify",exact:true}); if(DRY) await hover(v,800); else { await click(v); await sleep(3000);
      const c=p.getByRole("button",{name:"Confirm",exact:true}); if(await c.count()) { await click(c.first()); await sleep(2500);} } });
}
