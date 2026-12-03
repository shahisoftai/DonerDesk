import { startSession } from "./sess.mjs"; import { TOURS, runTour } from "./tour.mjs";
const s=await startSession("t2"); await s.login();
for(const c of TOURS) await runTour(s,c);
await s.finish();
