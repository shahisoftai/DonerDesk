import { startSession } from "./sess.mjs";
const s=await startSession("s12"); await s.login();
const m=await import("./ch_s11.mjs"); await m.f2(s); await m.f6(s); await s.finish();
