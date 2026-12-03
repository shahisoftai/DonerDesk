#!/usr/bin/env python3
"""Cut a recorded session: python3 build.py <session> <chapter-id|full> [out.mp4] [kit]"""
import json,subprocess,sys,glob,os
from PIL import Image,ImageDraw,ImageFont
sess,target=sys.argv[1],sys.argv[2]; out=sys.argv[3] if len(sys.argv)>3 else f"{sess}_{target}.mp4"; kit=sys.argv[4] if len(sys.argv)>4 else "symphonic"
FF=open("../nar/ffpath").read().strip(); PH=bool(os.environ.get("PHONE")); W,H=(390,844) if PH else (1707,960); EW=W-W%2; K=0.28 if PH else 1.0; S,TAIL=9.0,6.0
tl=json.load(open(f"timeline_{sess}.json")); dur=json.load(open(f"dur_{sess}.json")); webm=sorted(glob.glob(f"vid_{sess}/*.webm"))[-1]
chs=tl["chapters"]
if target=="full": a,b=chs[0]["start"],chs[-1]["end"]; title,sub="DonorDesk tutorial",", ".join(c["title"] for c in chs)
else: c=[c for c in chs if c["id"]==target][0]; a,b=c["start"],c["end"]; title,sub=c["title"],c.get("sub","")
clips=[k for k in tl["clips"] if a<=k["t"]<=b+0.01]
def font(sz,bold=True):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf","/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"):
        if os.path.exists(f): return ImageFont.truetype(f,sz)
    return ImageFont.load_default()
def card(path,t,s):
    im=Image.new("RGB",(W,H)); px=im.load()
    for y in range(H):
        for x in range(0,W,3):
            k=(x/W*0.6+y/H*0.4); c=(int(30+(15-30)*k),int(58+(118-58)*k),int(138+(110-138)*k))
            for dx in range(3):
                if x+dx<W: px[x+dx,y]=c
    d=ImageDraw.Draw(im)
    def wrap(txt,f,maxw):
        words=txt.split(); lines=[]; cur=""
        for w in words:
            if d.textlength((cur+" "+w).strip(),font=f)<=maxw: cur=(cur+" "+w).strip()
            else: lines.append(cur); cur=w
        if cur: lines.append(cur)
        return lines
    ft,fs=font(int(72*K) if not PH else 30),font(int(34*K) if not PH else 15,False); y=H//2-120
    for ln in wrap(t,ft,W-(240 if not PH else 60)): d.text(((W-d.textlength(ln,font=ft))/2,y),ln,font=ft,fill="white"); y+=(90 if not PH else 40)
    y+=20
    for ln in wrap(s,fs,W-(360 if not PH else 60))[:3]: d.text(((W-d.textlength(ln,font=fs))/2,y),ln,font=fs,fill=(220,240,240)); y+=(48 if not PH else 22)
    d.text((W/2-(150 if not PH else 40),H-(90 if not PH else 60)),"DonorDesk",font=font(34 if not PH else 16),fill=(94,234,212)); im.save(path)
card("card_in.png",title,sub); card("card_out.png","Thank you for watching","Learn more in the DonorDesk Academy and Support Centre.")
total=S+(b-a)+TAIL
json.dump({"total":total},open("../nar/music_cfg.json","w")); abs_out=os.path.abspath(f"music_{sess}_{target}.wav")
if not os.path.exists(abs_out): subprocess.run([os.path.abspath("../nar/.venv/bin/python"),"music3.py",kit,abs_out],cwd="../nar",check=True)
ins=["-loop","1","-t",str(S),"-framerate","25","-i","card_in.png","-ss",str(a),"-t",str(b-a),"-i",webm,"-loop","1","-t",str(TAIL),"-framerate","25","-i","card_out.png"]
fl=[f"[0:v]scale={EW}:{H},setsar=1,fps=25,format=yuv420p[v0]",f"[1:v]setpts=PTS-STARTPTS,scale={EW}:{H},setsar=1,fps=25,format=yuv420p[v1]",f"[2:v]scale={EW}:{H},setsar=1,fps=25,format=yuv420p[v2]","[v0][v1][v2]concat=n=3:v=1:a=0[v]"]
labs=[]
for i,k in enumerate(clips):
    ins+=["-i",f"a_{sess}/{k['id']}.mp3"]; ms=int((k["t"]-a+S+0.15)*1000)
    fl.append(f"[{i+3}:a]adelay={ms}|{ms},aformat=sample_rates=44100:channel_layouts=stereo[n{i}]"); labs.append(f"[n{i}]")
ins+=["-i",abs_out]; mi=len(clips)+3
fl.append("".join(labs)+f"amix=inputs={len(labs)}:normalize=0:dropout_transition=0,asplit=2[nar][nsc]")
fl.append(f"[{mi}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.9[mus]")
fl.append("[mus][nsc]sidechaincompress=threshold=0.015:ratio=12:attack=120:release=900:makeup=1:level_sc=1[duck]")
fl.append("[duck][nar]amix=inputs=2:normalize=0:weights=1 1.15,alimiter=limit=0.95[aout]")
cmd=[FF,"-y","-loglevel","error"]+ins+["-filter_complex",";".join(fl),"-map","[v]","-map","[aout]","-c:v","libx264","-pix_fmt","yuv420p","-crf","22","-preset","medium","-c:a","aac","-b:a","192k","-movflags","+faststart","-t",str(total),out]
r=subprocess.run(cmd,capture_output=True,text=True); print(r.returncode,r.stderr[-600:],out,round(total))
