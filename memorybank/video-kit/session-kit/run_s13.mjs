import { startSession } from "./sess.mjs";
const only=(process.env.ONLY||"f3,f4").split(",");
const s=await startSession("s13"); if(!process.env.DRY) await s.login();
const m=await import("./ch_s13.mjs"); for(const k of ["f3","f4"]) if(only.includes(k)) await m[k](s);
await s.finish();
