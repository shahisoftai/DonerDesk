import { startSession } from "./sess.mjs";
const s=await startSession("s6"); if(!process.env.DRY) await s.login();
const m=await import("./ch_s5.mjs"); await m.d2(s); await s.finish();
