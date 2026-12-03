// Session recorder: several chapters in one take, 75% browser zoom (viewport 1707x960), narrate-then-play, timeline for cutting later.
import { chromium } from "/home/najeeb/Linux-Dev/Humanetarian/DonerDesk/apps/web/node_modules/@playwright/test/index.mjs";
import fs from "node:fs";
export const BASE="https://donordesk.online", EMAIL="amina.hassan.584313@example.org", PASS="Hope-Bridge-2027!";
export const PROJECT="1ed22f68-23c3-47d9-b84b-71f1bebc7336";
const PHONE=!!process.env.PHONE; const W=PHONE?390:1707,H=PHONE?844:960, DRY=!!process.env.DRY;
export async function startSession(name){
  const DUR=fs.existsSync(`dur_${name}.json`)?JSON.parse(fs.readFileSync(`dur_${name}.json`,"utf8")):{};
  let browser,ctx,p;
  if(DRY){ browser=await chromium.connectOverCDP("http://localhost:9341"); ctx=browser.contexts()[0]; p=ctx.pages()[0]; await p.setViewportSize({width:W,height:H}); }
  else { browser=await chromium.launch({headless:false,args:[`--window-size=${W+16},${H+110}`]}); ctx=await browser.newContext({viewport:{width:W,height:H},recordVideo:{dir:`vid_${name}`,size:{width:W,height:H}},locale:"en-GB",...(PHONE?{isMobile:true,hasTouch:true,userAgent:"Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36"}:{})}); p=await ctx.newPage(); }
  p.on("dialog",d=>d.accept().catch(()=>{})); const T0=Date.now(); const timeline={chapters:[],clips:[]}; let cur=null;
  await ctx.addInitScript(()=>{
    const css=`#dd-call{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:2147483647;max-width:1150px;background:rgba(15,23,42,.94);color:#fff;font:600 25px/1.35 system-ui,sans-serif;padding:16px 26px;border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.35);border-left:7px solid #14b8a6;pointer-events:none}
    #dd-call small{display:block;font-weight:400;font-size:19px;opacity:.85;margin-top:5px}#dd-call b{color:#5eead4;margin-right:10px}
    .dd-ring{outline:4px solid #f59e0b!important;outline-offset:3px;border-radius:8px;animation:ddp 1s infinite}@keyframes ddp{50%{outline-color:#fde68a}}
    @media (max-width:600px){#dd-call{font-size:15px;padding:10px 14px;max-width:94vw;bottom:70px}#dd-call small{font-size:12px}}
    #dd-cur{position:fixed;z-index:2147483647;width:28px;height:28px;border-radius:50%;background:rgba(245,158,11,.75);border:3px solid #fff;pointer-events:none;transform:translate(-50%,-50%);left:-50px;top:-50px}`;
    const boot=()=>{ if(document.getElementById("dd-cur"))return; const s=document.createElement("style"); s.textContent=css; document.head.appendChild(s); const c=document.createElement("div"); c.id="dd-cur"; document.body.appendChild(c); addEventListener("mousemove",e=>{c.style.left=e.clientX+"px";c.style.top=e.clientY+"px";},true); };
    document.addEventListener("DOMContentLoaded",boot); if(document.readyState!=="loading")boot();
    window.__say=(t,sub,n)=>{ let d=document.getElementById("dd-call"); if(!t){d?.remove();return;} if(!d){d=document.createElement("div");d.id="dd-call";document.body.appendChild(d);} d.innerHTML=(n?`<b>${n}</b>`:"")+t+(sub?`<small>${sub}</small>`:""); };
    window.__ring=(el)=>{ document.querySelectorAll(".dd-ring").forEach(x=>x.classList.remove("dd-ring")); if(el)el.classList.add("dd-ring"); };
  });
  const sleep=ms=>p.waitForTimeout(DRY?Math.min(ms,250):ms); const now=()=>(Date.now()-T0)/1000;
  const api={p,ctx,browser,sleep,timeline,DRY};
  api.chapter=async(id,title,sub)=>{ if(cur) cur.end=now(); cur={id,title,sub,start:now()}; timeline.chapters.push(cur); await p.evaluate(()=>window.__say&&window.__say()).catch(()=>{}); };
  api.endChapter=async()=>{ if(cur){ cur.end=now(); cur=null; } await p.evaluate(()=>window.__say&&window.__say()).catch(()=>{}); };
  api.say=async(id,t,sub,n)=>{ await p.evaluate(([a,b,c])=>window.__say&&window.__say(a,b,c),[t,sub,n]).catch(()=>{}); timeline.clips.push({id,t:now(),chapter:cur?.id}); await sleep(Math.round((DUR[id]??1)*1000)+700); };
  api.ring=loc=>loc.evaluate(e=>window.__ring(e)).catch(()=>{}); api.unring=()=>p.evaluate(()=>window.__ring&&window.__ring(null)).catch(()=>{});
  api.glide=async loc=>{ await loc.evaluate(e=>e.scrollIntoView({block:"center"})).catch(()=>{}); await sleep(250); const bx=await loc.boundingBox(); if(bx){ await p.mouse.move(bx.x+bx.width/2,bx.y+bx.height/2,{steps:DRY?2:20}); await sleep(250);} };
  api.click=async(loc,o={})=>{ await api.glide(loc); await api.ring(loc); await sleep(500); await loc.click(o); await api.unring(); await sleep(600); };
  api.hover=async(loc,ms=900)=>{ await api.glide(loc); await api.ring(loc); await sleep(ms); await api.unring(); };
  api.type=async(loc,text,delay=85)=>{ await api.glide(loc); await api.ring(loc); await loc.click(); await loc.fill(""); await loc.pressSequentially(text,{delay:DRY?5:delay}); await sleep(700);
    const v=await loc.inputValue().catch(()=>text); if(v!==text){ await loc.fill(text); await sleep(300);} await api.unring(); await sleep(250); };
  api.pick=async(loc,label)=>{ await api.glide(loc); await api.ring(loc); await sleep(450); await (typeof label==="number"?loc.selectOption({index:label}):loc.selectOption({label})); await api.unring(); await sleep(500); };
  api.goto=async(path)=>{ await p.goto(BASE+path,{waitUntil:"networkidle"}).catch(()=>p.waitForTimeout(500)); await sleep(1200); };
  api.step=async(name,fn)=>{ try{ await fn(); console.log("ok",name);}catch(e){ console.log("FAIL",name,e.message.split("\n")[0]); await p.screenshot({path:`fail_${name}.png`}).catch(()=>{}); if(cur) cur.failed=true; if(!DRY){ await api.finish(true);} process.exit(1);} };
  api.login=async()=>{ await p.goto(BASE+"/login",{waitUntil:"load"}); await sleep(1500); await p.getByText("Decline",{exact:true}).first().click({timeout:3000}).catch(()=>{}); await p.fill("#email",process.env.DD_EMAIL||EMAIL); await p.fill("#password",PASS);
    await p.click("button[type=submit]"); await p.waitForURL(u=>!u.pathname.startsWith("/login"),{timeout:30000}); await sleep(2500); };
  api.finish=async(failed)=>{ if(cur) cur.end=now(); timeline.total=now(); if(!DRY) fs.writeFileSync(`timeline_${name}.json`,JSON.stringify(timeline,null,1)); if(DRY){ await browser.close(); return; } await ctx.close(); await browser.close(); };
  return api;
}
