import json,subprocess,glob
FF=open("ffpath").read().strip(); c=json.load(open("music_cfg.json")); tl=json.load(open("timeline.json"))["timeline"]
X,S,tail,total=c["X"],c["S"],c["tail"],c["total"]
v=glob.glob("vid/*.webm")[0]
ins=["-loop","1","-t",str(S),"-framerate","25","-i","still.png","-i",v]
fl=["[0:v]scale=1280:720,setsar=1,fps=25,format=yuv420p[a]",
    f"[1:v]trim=start={X},setpts=PTS-STARTPTS,scale=1280:720,setsar=1,fps=25,format=yuv420p,tpad=stop_mode=clone:stop_duration={tail}[b]",
    "[a][b]concat=n=2:v=1:a=0[v]"]
labels=[]
for i,e in enumerate(tl):
    ins+=["-i",f"a/{e['id']}.mp3"]; ms=int((e["t"]+0.2-X+S)*1000)
    fl.append(f"[{i+2}:a]adelay={ms}|{ms},aformat=sample_rates=44100:channel_layouts=stereo[n{i}]"); labels.append(f"[n{i}]")
ins+=["-i","music2.wav"]; mi=len(tl)+2
fl.append("".join(labels)+f"amix=inputs={len(labels)}:normalize=0:dropout_transition=0,asplit=2[nar][nsc]")
fl.append(f"[{mi}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=1.0[mus]")
fl.append("[mus][nsc]sidechaincompress=threshold=0.015:ratio=12:attack=120:release=900:makeup=1:level_sc=1[duck]")
fl.append("[duck][nar]amix=inputs=2:normalize=0:weights=1 1.15,alimiter=limit=0.95[aout]")
cmd=[FF,"-y","-loglevel","error"]+ins+["-filter_complex",";".join(fl),"-map","[v]","-map","[aout]","-c:v","libx264","-pix_fmt","yuv420p","-crf","22","-preset","medium","-c:a","aac","-b:a","192k","-movflags","+faststart","-t",str(total),"final3.mp4"]
r=subprocess.run(cmd,capture_output=True,text=True); print(r.returncode,r.stderr[-800:])
