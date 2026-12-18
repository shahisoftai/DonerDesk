// Wraps visible JSX text in <Tx s="English with {placeholders}" v={{...}} />. Usage: node codemod.mjs <dry|write> <dir...>
import ts from "/home/najeeb/Linux-Dev/Humanetarian/DonerDesk/node_modules/typescript/lib/typescript.js";
import fs from "node:fs"; import path from "node:path";
const [,, mode, ...dirs] = process.argv;
const SKIP_TAGS = new Set(["code","pre","style","script","textarea","title","svg","text","tspan"]);
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(e.name==="node_modules"?[]:walk(path.join(d,e.name))):e.name.endsWith(".tsx")&&!e.name.endsWith(".test.tsx")?[path.join(d,e.name)]:[])}
const ENT={"&apos;":"'","&quot;":"\"","&amp;":"&","&lt;":"<","&gt;":">","&ldquo;":"“","&rdquo;":"”","&lsquo;":"‘","&rsquo;":"’","&nbsp;":" ","&hellip;":"…","&mdash;":"—","&ndash;":"–","&middot;":"·","&rarr;":"→","&larr;":"←"};
const decode = (t) => t.replace(/&[a-z]+;|&#\d+;/g, (m) => m in ENT ? ENT[m] : (/^&#\d+;$/.test(m) ? String.fromCharCode(+m.slice(2,-1)) : m));
const hasLetters = s => /\p{L}{2,}/u.test(s.replace(/\{[a-zA-Z_][\w]*\}/g,""));
function simpleName(e){ // identifier / property chain / call-free expression -> placeholder name or null
  if (ts.isIdentifier(e)) return e.text;
  if (ts.isPropertyAccessExpression(e) && !ts.isCallExpression(e.expression)) { let x=e; while (ts.isPropertyAccessExpression(x)) x=x.expression; if (ts.isIdentifier(x) || x.kind===ts.SyntaxKind.ThisKeyword) return e.name.text; }
  if (ts.isNonNullExpression(e)) return simpleName(e.expression);
  return null; }
const stats={files:0,strings:0,skippedRuns:0}; const unique=new Map();
function process_(file){
  const src=fs.readFileSync(file,"utf8"); if(src.includes("components/i18n/Tx")) return;
  const sf=ts.createSourceFile(file,src,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  const edits=[]; let used=false;
  function visitChildren(node, tagName){
    const kids=node.children; let i=0;
    while(i<kids.length){
      const k=kids[i];
      if(!(ts.isJsxText(k)||ts.isJsxExpression(k))){ i++; continue; }
      // maximal run of JsxText | JsxExpression
      let j=i; const run=[]; while(j<kids.length&&(ts.isJsxText(kids[j])||ts.isJsxExpression(kids[j]))){run.push(kids[j]);j++}
      handleRun(run, tagName); i=j;
    }
  }
  function handleRun(run, tagName){
    if(SKIP_TAGS.has(tagName)) return;
    const texts=run.filter(ts.isJsxText); if(!texts.some(t=>hasLetters(t.text.replace(/\s+/g," ")))) return;
    let tpl=""; const params=[]; const used_=new Set(); let ok=true;
    for(const n of run){
      if(ts.isJsxText(n)){ tpl+=decode(n.text).replace(/\s+/g," "); continue; }
      const e=n.expression; if(!e){continue;} // {/* comment */}
      if(ts.isStringLiteral(e)||ts.isNoSubstitutionTemplateLiteral(e)){ tpl+=e.text; continue; }
      const nm=simpleName(e); if(!nm){ ok=false; break; }
      let name=nm.replace(/[^A-Za-z0-9_]/g,"_"); let c=2; const base=name; while(used_.has(name)) name=base+(c++); used_.add(name);
      params.push([name,e.getText(sf)]); tpl+=`{${name}}`;
    }
    if(!ok){ stats.skippedRuns++; return; }
    const lead=/^\s/.test(run[0].kind===ts.SyntaxKind.JsxText?run[0].text:"x")&&!/^\s*\n/.test(run[0].text||"x");
    const last=run[run.length-1]; const trail=ts.isJsxText(last)&&/\s$/.test(last.text)&&!/\n\s*$/.test(last.text);
    const clean=tpl.replace(/\s+/g," ").trim(); if(!hasLetters(clean)) return;
    const q=(s)=>/["\\\n{}]/.test(s.replace(/\{[a-zA-Z_]\w*\}/g,""))||/["\\]/.test(s)?`{${JSON.stringify(s)}}`:`"${s}"`;
    const rep=`${lead?'{" "}':""}<Tx s=${q(clean)}${params.length?` v={{ ${params.map(([n,x])=>n===x?n:`${n}: ${x}`).join(", ")} }}`:""} />${trail?'{" "}':""}`;
    edits.push({start:run[0].getStart(sf,false)===run[0].pos&&ts.isJsxText(run[0])?run[0].pos:run[0].pos,end:last.end,rep});
    // pos of first jsx text includes leading whitespace — correct for replacement
    used=true; stats.strings++; unique.set(clean,(unique.get(clean)||0)+1);
  }
  (function visit(n){
    if(ts.isJsxElement(n)) visitChildren(n, n.openingElement.tagName.getText(sf));
    else if(ts.isJsxFragment(n)) visitChildren(n,"");
    ts.forEachChild(n,visit);
  })(sf);
  if(!edits.length) return;
  stats.files++;
  if(mode==="write"){
    let out=src; for(const e of edits.sort((a,b)=>b.start-a.start)) out=out.slice(0,e.start)+e.rep+out.slice(e.end);
    // import
    const imp='import { Tx } from "@/components/i18n/Tx";\n';
    const m=[...out.matchAll(/^import[^;]*;\s*$/gm)]; const at=m.length?m[m.length-1].index+m[m.length-1][0].length:0;
    const dir=out.match(/^("use client"|'use client');?\n/);
    out=at?out.slice(0,at)+"\n"+imp.trimEnd()+out.slice(at):dir?out.slice(0,dir[0].length)+imp+out.slice(dir[0].length):imp+out;
    fs.writeFileSync(file,out);
  }
}
for(const f of dirs.flatMap(d=>fs.statSync(d).isDirectory()?walk(d):[d])) process_(f);
console.log(JSON.stringify(stats), "unique", unique.size);
if(process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify([...unique.keys()],null,0));
