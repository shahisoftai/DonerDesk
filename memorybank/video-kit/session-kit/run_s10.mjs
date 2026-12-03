import { startSession } from "./sess.mjs";
const only=(process.env.ONLY||"e4,e5").split(",");
const s=await startSession("s10"); if(!process.env.DRY) await s.login();
const m=await import("./ch_s10.mjs"); for(const k of ["e4","e5"]) if(only.includes(k)) await m[k](s);
await s.finish();
