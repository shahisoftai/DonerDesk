import { PROJECT } from "./sess.mjs";
export async function a3(s){
  const {p,click,hover,type,pick,say,sleep,goto,step,DRY}=s;
  await s.chapter("a3","Your team and roles","Invite people, choose roles, and assign them to a project");
  await step("a3_team",async()=>{
    await goto("/team");
    await say("a3_team","Team: everyone in your organisation","Name, email, role and status.","Team");
    await hover(p.locator("table").first(),1500);
  });
  await step("a3_roles",async()=>{
    await say("a3_roles","One role per person","Admin · Project Manager · M&E Officer · Grants Officer · Compliance Officer · Field Officer · Viewer","Roles");
    const f=p.locator("#team-role-filter");
    for(const r of ["Project Manager","M&E Officer","Grants Officer","Compliance Officer","Field Officer","Viewer","All roles"]) { await pick(f,r); await sleep(1100); }
  });
  await step("a3_invite",async()=>{
    await say("a3_invite","Invite member","Email, role, and optionally the projects they join. The link is valid for 7 days.","Invite");
    await click(p.getByRole("button",{name:"Invite member"})); await sleep(900);
    await type(p.locator("input[type=email]"),"daniel.mwangi@example.org");
    await pick(p.locator("select").nth(1),"Grants Officer"); await sleep(600);
    if(DRY) await s.hover(p.getByRole("button",{name:"Send invite"}),700); else { await click(p.getByRole("button",{name:"Send invite"})); await sleep(2500); }
  });
  await step("a3_link",async()=>{
    await say("a3_link","Invited, not joined yet","Copy the link to share it, or cancel the invitation.","Invite");
    if(!DRY){
      await hover(p.getByText("Invitation created").first(),1800);
      await click(p.getByRole("button",{name:"Close invite"})); await sleep(600);
      await goto("/team");
      const row=p.locator("tr").filter({hasText:"daniel.mwangi"}); await hover(row,1200);
      await click(row.getByRole("button",{name:"Copy link"})); await sleep(1200);
      await click(row.getByRole("button",{name:"Cancel invite"})); await sleep(1200);
      await click(p.getByRole("dialog").getByRole("button",{name:"Cancel invite"})); await sleep(2000);
    }
  });
  await step("a3_deactivate",async()=>{
    await say("a3_deactivate","Deactivate, reactivate or delete","Deactivate keeps the seat and the work. Delete is final.","Manage");
    const row=p.locator("tr").filter({hasText:"mary.wanjiru"}); await click(row.getByRole("button",{name:"Deactivate"})); await sleep(1500);
    if(DRY){ await click(p.getByRole("button",{name:"Cancel"}).last()); } else { await click(p.getByRole("button",{name:"Deactivate"}).last()); await sleep(2200);
      await click(p.locator("tr").filter({hasText:"mary.wanjiru"}).getByRole("button",{name:"Reactivate"})); await sleep(2000); }
  });
  await step("a3_project",async()=>{
    await goto(`/projects/${PROJECT}/team`);
    await say("a3_project","Project team","Settings → Team. Roles here are scoped to this project.","Project");
    await hover(p.locator("table").first(),1500);
  });
  await step("a3_assign",async()=>{
    await say("a3_assign","Assign member","Choose the person and their role on this project.","Project");
    for(const [who,role] of [["Grace Achieng","Grants Officer"],["Peter Lokiru","Field Officer"]]){
      await click(p.getByRole("button",{name:"Assign member"})); await sleep(900);
      const dlg=p.locator("select").filter({hasText:"Select a team member"}).first();
      await pick(dlg,{}.x||(await dlg.locator("option").allInnerTexts()).findIndex(t=>t.includes(who)));
      await pick(p.locator("select").filter({hasText:"Project Manager"}).last(),role);
      if(DRY){ await click(p.getByRole("button",{name:"Cancel"}).last()).catch(()=>p.keyboard.press("Escape")); break; }
      await click(p.getByRole("button",{name:"Assign",exact:true})); await sleep(2200);
    }
  });
}
