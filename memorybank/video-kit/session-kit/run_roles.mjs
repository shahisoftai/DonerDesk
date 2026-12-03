import { startSession, BASE, PASS } from "./sess.mjs"; import { runTour } from "./tour.mjs"; import fs from "node:fs";
const ROLES=JSON.parse(fs.readFileSync(new URL("./roles.json",import.meta.url)));
const only=process.env.ONLY?process.env.ONLY.split(","):null;
const s=await startSession("rl"); const {p,ctx,sleep}=s;
for(const c of ROLES){ if(only&&!only.includes(c.id)) continue;
  await s.endChapter(); await ctx.clearCookies(); await p.goto(BASE+"/login",{waitUntil:"load"}); await sleep(1500);
  await p.getByText("Decline",{exact:true}).first().click({timeout:3000}).catch(()=>{}); await p.fill("#email",c.email); await p.fill("#password",PASS); await p.click("button[type=submit]");
  await p.waitForURL(u=>!u.pathname.startsWith("/login"),{timeout:30000}).catch(()=>{}); await sleep(2500);
  await runTour(s,c); }
await s.finish();
