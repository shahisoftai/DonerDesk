import { startSession } from "./sess.mjs";
const only=(process.env.ONLY||"b1,b2,b4b").split(",");
const s=await startSession("s3");
if(!process.env.DRY) await s.login();
const m=await import("./ch_s3.mjs");
if(only.includes("b1")) await m.b1v2(s);
if(only.includes("b2")) await m.b2v2(s);
if(only.includes("b4b")) await m.b4b(s);
await s.finish();
