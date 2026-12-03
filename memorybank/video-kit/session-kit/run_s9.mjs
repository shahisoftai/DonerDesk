import { startSession } from "./sess.mjs";
const s=await startSession("s9"); if(!process.env.DRY) await s.login();
const m=await import("./ch_s8.mjs"); await m.e2(s); await m.e3(s); await s.finish();
