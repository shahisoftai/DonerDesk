import json,subprocess,os,re,sys
name=sys.argv[1]; n=json.load(open(f"narr_{name}.json")); os.makedirs(f"a_{name}",exist_ok=True)
FF=open("../nar/ffpath").read().strip(); d={}
for k,t in n.items():
    f=f"a_{name}/{k}.mp3"
    if not os.path.exists(f): subprocess.run([os.path.expanduser("~/.local/bin/edge-tts"),"--voice","en-US-AvaNeural","--rate=-4%","--text",t,"--write-media",f],check=True,capture_output=True)
    o=subprocess.run([FF,"-i",f],capture_output=True,text=True).stderr; m=re.search(r"Duration: (\d+):(\d+):([\d.]+)",o); d[k]=int(m[1])*3600+int(m[2])*60+float(m[3])
json.dump(d,open(f"dur_{name}.json","w"),indent=0); print(len(d),round(sum(d.values())))
