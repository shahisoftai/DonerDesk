import { startSession } from "./sess.mjs";
const only=(process.env.ONLY||"b2,b4,b5").split(",");
const s=await startSession("s2");
if(!process.env.DRY) await s.login();
if(only.includes("b2")) await (await import("./ch_b2.mjs")).b2(s);
if(only.includes("b4")) await (await import("./ch_b4.mjs")).b4(s);
if(only.includes("b5")) await (await import("./ch_b5.mjs")).b5(s);
await s.finish();
