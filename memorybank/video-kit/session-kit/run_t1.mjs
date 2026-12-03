import { startSession } from "./sess.mjs"; import { TOURS, runTour } from "./tour.mjs";
const only=process.env.ONLY?process.env.ONLY.split(","):null;
const s=await startSession("t1"); if(!process.env.DRY) await s.login();
for(const c of TOURS) if(!only||only.includes(c.id)) await runTour(s,c);
await s.finish();
