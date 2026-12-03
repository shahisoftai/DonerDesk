import { startSession } from "./sess.mjs";
const only=(process.env.ONLY||"f1,f2,f6").split(",");
const s=await startSession("s11"); if(!process.env.DRY) await s.login();
const m=await import("./ch_s11.mjs"); for(const k of ["f1","f2","f6"]) if(only.includes(k)) await m[k](s);
await s.finish();
