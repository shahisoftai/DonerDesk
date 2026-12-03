import { startSession } from "./sess.mjs";
const only=(process.env.ONLY||"d1,c1,c4,d2").split(",");
const s=await startSession("s5"); if(!process.env.DRY) await s.login();
const m=await import("./ch_s5.mjs");
for(const k of ["d1","c1","c4","d2"]) if(only.includes(k)) await m[k](s);
await s.finish();
