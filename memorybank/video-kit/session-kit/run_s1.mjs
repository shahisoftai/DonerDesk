import { startSession } from "./sess.mjs";
const only=(process.env.ONLY||"a2,a3,b1").split(",");
const s=await startSession("s1");
if(!process.env.DRY) await s.login();
if(only.includes("a2")) await (await import("./ch_a2.mjs")).a2(s);
if(only.includes("a3")) await (await import("./ch_a3.mjs")).a3(s);
if(only.includes("b1")) await (await import("./ch_b1.mjs")).b1(s);
await s.finish();
