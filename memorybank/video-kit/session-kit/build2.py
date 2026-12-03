#!/usr/bin/env python3
"""Splice one video from several recorded ranges: python3 build2.py spec.json out.mp4
spec = {"title":..,"sub":..,"kit":"symphonic","segments":[{"sess":"s2","chapter":"b4","until_clip":"b4_add","trim_end":2.0},{"sess":"s3","chapter":"b4b"}]}"""
import json,subprocess,sys,glob,os
from PIL import Image,ImageDraw,ImageFont
spec=json.load(open(sys.argv[1])); out=sys.argv[2]; kit=spec.get("kit","symphonic")
FF=open("../nar/ffpath").read().strip(); W,H=1707,960; S,TAIL=9.0,6.0
def font(sz,bold=True):
    f="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"; return ImageFont.truetype(f,sz)
def card(path,t,s):
    im=Image.new("RGB",(W,H)); px=im.load()
    for y in range(H):
        for x in range(0,W,3):
            k=(x/W*0.6+y/H*0.4); c=(int(30-15*k),int(58+60*k),int(138-28*k))
            for dx in range(3):
                if x+dx<W: px[x+dx,y]=c
    d=ImageDraw.Draw(im)
    def wrap(txt,f,maxw):
        lines=[];cur=""
        for w in txt.split():
            if d.textlength((cur+" "+w).strip(),font=f)<=maxw: cur=(cur+" "+w).strip()
            else: lines.append(cur);cur=w
        if cur: lines.append(cur)
        return lines
    ft,fs=font(72),font(34,False); y=H//2-120
    for ln in wrap(t,ft,W-240): d.text(((W-d.textlength(ln,font=ft))/2,y),ln,font=ft,fill="white"); y+=90
    y+=20
    for ln in wrap(s,fs,W-360)[:3]: d.text(((W-d.textlength(ln,font=fs))/2,y),ln,font=fs,fill=(220,240,240)); y+=48
    d.text((W/2-150,H-90),"DonorDesk",font=font(34),fill=(94,234,212)); im.save(path)
card("card_in.png",spec["title"],spec.get("sub","")); card("card_out.png","Thank you for watching","Learn more in the DonorDesk Academy and Support Centre.")
segs=[]; clips=[]; off=S
for sg in spec["segments"]:
    tl=json.load(open(f"timeline_{sg['sess']}.json")); ch=[c for c in tl["chapters"] if c["id"]==sg["chapter"]][0]; a=ch["start"]; b=ch["end"]
    if "until_clip" in sg: b=[k for k in tl["clips"] if k["id"]==sg["until_clip"]][0]["t"]-sg.get("trim_end",0)
    webm=sorted(glob.glob(f"vid_{sg['sess']}/*.webm"))[-1]
    for k in tl["clips"]:
        if a<=k["t"]<b: clips.append((f"a_{sg['sess']}/{k['id']}.mp3",k["t"]-a+off))
    segs.append((webm,a,b)); off+=b-a
total=off+TAIL
json.dump({"total":total},open("../nar/music_cfg.json","w")); abs_out=os.path.abspath(f"music_{os.path.basename(out)}.wav")
if not os.path.exists(abs_out): subprocess.run([os.path.abspath("../nar/.venv/bin/python"),"music3.py",kit,abs_out],cwd="../nar",check=True)
ins=["-loop","1","-t",str(S),"-framerate","25","-i","card_in.png"]; fl=["[0:v]scale=1706:960,setsar=1,fps=25,format=yuv420p[v0]"]; vl=["[v0]"]
for i,(w,a,b) in enumerate(segs):
    ins+=["-ss",str(a),"-t",str(b-a),"-i",w]; fl.append(f"[{i+1}:v]setpts=PTS-STARTPTS,scale=1706:960,setsar=1,fps=25,format=yuv420p[v{i+1}]"); vl.append(f"[v{i+1}]")
n=len(segs)+1; ins+=["-loop","1","-t",str(TAIL),"-framerate","25","-i","card_out.png"]; fl.append(f"[{n}:v]scale=1706:960,setsar=1,fps=25,format=yuv420p[v{n}]"); vl.append(f"[v{n}]")
fl.append("".join(vl)+f"concat=n={len(vl)}:v=1:a=0[v]"); labs=[]
for i,(f,t) in enumerate(clips):
    ins+=["-i",f]; ms=int((t+0.15)*1000); idx=n+1+i
    fl.append(f"[{idx}:a]adelay={ms}|{ms},aformat=sample_rates=44100:channel_layouts=stereo[n{i}]"); labs.append(f"[n{i}]")
ins+=["-i",abs_out]; mi=n+1+len(clips)
fl.append("".join(labs)+f"amix=inputs={len(labs)}:normalize=0:dropout_transition=0,asplit=2[nar][nsc]")
fl.append(f"[{mi}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.9[mus]")
fl.append("[mus][nsc]sidechaincompress=threshold=0.015:ratio=12:attack=120:release=900:makeup=1:level_sc=1[duck]")
fl.append("[duck][nar]amix=inputs=2:normalize=0:weights=1 1.15,alimiter=limit=0.95[aout]")
r=subprocess.run([FF,"-y","-loglevel","error"]+ins+["-filter_complex",";".join(fl),"-map","[v]","-map","[aout]","-c:v","libx264","-pix_fmt","yuv420p","-crf","22","-preset","medium","-c:a","aac","-b:a","192k","-movflags","+faststart","-t",str(total),out],capture_output=True,text=True)
print(r.returncode,r.stderr[-500:],out,round(total))
