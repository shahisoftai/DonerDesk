import { startSession } from "./sess.mjs";
const only=(process.env.ONLY||"c2,d3,r1").split(",");
const s=await startSession("s7"); if(!process.env.DRY) await s.login();
const m=await import("./ch_s7.mjs"); for(const k of ["c2","d3","r1"]) if(only.includes(k)) await m[k](s);
await s.finish();
