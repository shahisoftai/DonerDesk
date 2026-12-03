// Data-driven tour chapters: read-only walkthroughs. Each act is soft (skipped when the element is missing).
import fs from "node:fs";
export const TOURS=JSON.parse(fs.readFileSync(new URL("./tours.json",import.meta.url)));
export async function runTour(s,chap){
  const {p,hover,click,say,sleep,goto}=s;
  await s.chapter(chap.id,chap.title,chap.sub);
  for(const st of chap.steps){
    try{
      if(st.url) await goto(st.url);
      await say(st.id,st.title,st.sub,"Tour");
      for(const [k,v] of st.acts){
        if(k==="w"){ await sleep(v); continue; }
        let loc;
        if(k==="b"){ const b=p.getByRole("button",{name:v}).first(); const l=p.getByRole("link",{name:v}).first(); loc=(await b.count())?b:l; if(!(await loc.count())) loc=p.getByText(v,{exact:false}).first(); }
        else loc=p.getByText(v,{exact:false}).first();
        if(!(await loc.count())) continue;
        if(k==="c"){ await click(loc); await sleep(1500); } else await hover(loc,1200);
      }
      console.log("ok",st.id);
    }catch(e){ console.log("SKIP",st.id,e.message.split("\n")[0].slice(0,90)); }
  }
}
