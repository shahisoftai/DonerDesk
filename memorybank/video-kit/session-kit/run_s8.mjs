import { startSession } from "./sess.mjs";
const only=(process.env.ONLY||"c5,e2,e3").split(",");
const s=await startSession("s8"); if(!process.env.DRY) await s.login();
const m=await import("./ch_s8.mjs"); for(const k of ["c5","e2","e3"]) if(only.includes(k)) await m[k](s);
await s.finish();
