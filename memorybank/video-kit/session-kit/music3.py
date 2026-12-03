import sys, json, wave
from instr import *
# ===== orchestration kits: same notes, different instruments (swap the roles to vary a series) =====
KITS={
 "symphonic":dict(lead=trumpet,lead2=flute,inner=horn,low=tuba,low2=trombone,ost_hi=spicc,ost_lo=pizz,mallet=marimba,spark=celesta,line=cello_line,line2=oboe,line3=clarinet,bass_wind=bassoon,solo=violin_solo),
 "woodwind_folk":dict(lead=oboe,lead2=flute,inner=clarinet,low=bassoon,low2=bassoon,ost_hi=pizz,ost_lo=pizz,mallet=marimba,spark=xylo,line=cello_line,line2=flute,line3=clarinet,bass_wind=bassoon,solo=violin_solo),
 "bright_modern":dict(lead=flute,lead2=celesta,inner=clarinet,low=cello_line,low2=cello_line,ost_hi=xylo,ost_lo=marimba,mallet=xylo,spark=celesta,line=cello_line,line2=flute,line3=marimba,bass_wind=cello_line,solo=violin_solo),
}
KIT=KITS[sys.argv[1] if len(sys.argv)>1 else "symphonic"]
Dm=dict(b=38,tri=[62,65,69]); Bb=dict(b=34,tri=[58,62,65]); F=dict(b=41,tri=[60,65,69]); A=dict(b=33,tri=[61,64,69]); C=dict(b=36,tri=[60,64,67])
def note(m,fn,n,at,d,g,pan,*a): m.add(fn(hz(n),d,*a) if fn not in (spicc,pizz,marimba,xylo,celesta,harp,bell,tubular,piano) else fn(hz(n)),at,g,pan)
def warm(m,ch,at,d,g=0.1):   # a little sustained string under everything, kept very low
    for n in ch["tri"]: m.add(strings(hz(n),d,0.5,0.7,2600,3),at,g,-0.2)
def tutti(m,ch,at,d,g=1.0):
    for n in ch["tri"]:
        m.add(KIT["lead"](hz(n+12),d),at,0.5*g,0.4); m.add(KIT["inner"](hz(n),d),at,0.5*g,-0.4); m.add(KIT["low2"](hz(n-12),d),at,0.45*g,0.2)
        m.add(strings(hz(n+12),d,0.08,0.9,4200,4),at,0.32*g,-0.6); m.add(strings(hz(n-12),d,0.08,0.9,2800,3),at,0.35*g,0.35)
    m.add(KIT["low"](hz(ch["b"]),d),at,0.8*g,0.0); m.add(strings(hz(ch["b"]),d,0.1,0.9,500,3),at,0.4*g,0.0)
def build_intro():
    m=Mix(14.0); prog=[Dm,Bb,F,A]
    for k,ch in enumerate(prog):
        at=k*2.0; gl=0.35+0.15*k
        for s in range(8):  # spiccato ostinato, violins over violas
            tn=ch["tri"][s%3]; m.add(KIT["ost_hi"](hz(tn+12)),at+s*0.25,0.34*gl,-0.55); m.add(KIT["ost_hi"](hz(tn)),at+s*0.25+0.125,0.26*gl,-0.2)
        for beat in (0,1): m.add(KIT["ost_lo"](hz(ch["b"]+12),0.7),at+beat*1.0,0.65,0.35); m.add(KIT["ost_lo"](hz(ch["b"]),0.7),at+beat*1.0,0.6,0.0)
        for s in range(8): m.add(harp(hz(ch["tri"][s%3]+12+12*(s//3%2))),at+s*0.25,0.45,0.2)
        if k>=1: m.add(KIT["low2"](hz(ch["b"]+12),1.7),at,0.28,0.2); m.add(KIT["low"](hz(ch["b"]),1.7),at,0.35,0.0)
        m.add(timp(1.8,100,55 if k%2==0 else 62),at,0.85+0.08*k,-0.1)
        if k>=2: m.add(timp(1.2,120,70),at+1.0,0.7,0.1)
        warm(m,ch,at,2.4,0.08)
    mel=[(2.0,77,1.4),(3.5,74,0.5),(4.0,81,1.4),(5.5,79,0.5),(6.0,76,1.0),(7.0,77,1.0)]
    for at,n,d in mel:
        m.add(KIT["lead"](hz(n),d+0.15),at,0.5,0.3); m.add(KIT["lead2"](hz(n+12),d+0.15),at,0.4,-0.1); m.add(KIT["solo"](hz(n),d+0.15),at,0.35,-0.5); m.add(KIT["inner"](hz(n-12),d+0.15),at,0.4,-0.35)
    for i,n in enumerate((62,65,69,72,74,77,81,84)): m.add(KIT["line3"](hz(n),0.3),6.0+i*0.22,0.4,0.15)   # woodwind run into the hit
    for s in range(8): m.add(timp(0.5,130,80),6.0+s*0.25,0.45+0.08*s,0.0); m.add(snare(),6.0+s*0.25,0.2+0.06*s,0.1)
    m.add(swell_cym(7.8),0,0.9)
    tutti(m,Dm,8.0,2.6,1.1); m.add(kick(),8.0,1.2,0); m.add(timp(2.4,95,50),8.0,1.4,0); m.add(timp(2.0,110,60),8.0,0.8,0.2)
    m.add(cymbal(4.0,1.0),8.0,0.9,0); m.add(snare(),8.0,0.5,0.1); m.add(tubular(hz(50),3.5),8.0,0.6,0)
    for i,n in enumerate((74,77,81,86,89,93)): m.add(KIT["spark"](hz(n)),8.0+i*0.06,0.5,0.3)
    glissando_harp(m,8.0,[50,57,62,65,69,74,77,81,86,89,93],0.4)
    for s in range(8): m.add(spicc(hz(Dm["tri"][s%3]+12),0.2),8.0+s*0.25,0.3,-0.5)
    return m
def build_body():
    m=Mix(16.0); prog=[Dm,Bb,F,C]
    for k,ch in enumerate(prog):
        at=k*4.0; tri=ch["tri"]
        for s in range(16):   # pizzicato ostinato: violins up-down, violas off-beat
            tn=tri[[0,1,2,1][s%4]]; m.add(KIT["ost_lo"](hz(tn+12),0.5,0.7),at+s*0.25,0.42,-0.5,) if False else m.add(pizz(hz(tn+12),0.5,0.7),at+s*0.25,0.4,-0.55,wrap=True)
            if s%2==1: m.add(pizz(hz(tn),0.5,0.7),at+s*0.25,0.3,-0.15,wrap=True)
        for beat in range(8):
            if beat%2==0: m.add(pizz(hz(ch["b"]+12),0.7,1.0),at+beat*0.5,0.55,0.35,wrap=True)
        for s in range(16): m.add(harp(hz(tri[[0,1,2,1][s%4]]+12+12*((s//4)%2))),at+s*0.25,0.26,0.2,wrap=True)
        for s in range(8): m.add(KIT["mallet"](hz(tri[s%3]+12)),at+s*0.5+0.25,0.28,0.45,wrap=True)
        for bar in range(2): m.add(KIT["spark"](hz(tri[2]+24+12*(bar%2))),at+bar*2.0+1.0,0.22,0.4,wrap=True); m.add(triangle_(),at+bar*2.0,0.18,0.5,wrap=True)
        m.add(timp(2.2,95,55),at,0.22,0.0,wrap=True)
        m.add(KIT["bass_wind"](hz(ch["b"]+12),3.4),at+0.05,0.35,0.0,wrap=True)
        warm(m,ch,at,4.6,0.09) if False else None
        for n in tri: m.add(strings(hz(n),5.0,1.3,1.6,2200,3),at,0.07,-0.2,wrap=True)
    for at,n,d in ((0,74,3.4),(4,70,3.4),(8,69,3.4),(12,67,3.4)):
        m.add(KIT["line"](hz(n-12),d),at+0.1,0.5,0.4,wrap=True); m.add(KIT["line2"](hz(n),d),at+0.1,0.3,-0.3,wrap=True)
        m.add(KIT["line3"](hz(n-5),d),at+0.1,0.22,0.1,wrap=True)
    return m
def build_outro():
    m=Mix(14.0)
    for k,ch in enumerate([Bb,F,C,Dm]):
        at=k*1.6; g=0.7+0.1*k
        for s in range(6): m.add(spicc(hz(ch["tri"][s%3]+12)),at+s*0.25,0.34*g,-0.5); m.add(spicc(hz(ch["tri"][s%3])),at+s*0.25+0.125,0.25*g,-0.2)
        for s in range(8): m.add(harp(hz(ch["tri"][s%3]+12+12*(s//3%2))),at+s*0.2,0.4,0.2)
        m.add(KIT["lead"](hz(ch["tri"][2]+12),0.9),at,0.4*g,0.4); m.add(KIT["inner"](hz(ch["tri"][0]),0.9),at,0.4*g,-0.4); m.add(KIT["low"](hz(ch["b"]),0.9),at,0.5*g,0)
        m.add(trill(KIT["lead2"],hz(ch["tri"][2]+24),1.3,2,12,0.5),at+0.2,0.28,-0.1)
        m.add(timp(1.8,100,58),at,0.85,0.0)
    for s in range(8): m.add(snare(),5.0+s*0.2,0.25+0.06*s,0.1)
    m.add(swell_cym(6.4),0,0.8)
    tutti(m,Dm,6.4,4.6,1.0)
    for n in (62,65,69): m.add(choir(hz(n+12),4.5,0.5,1.5),6.4,0.22,0.0)
    m.add(kick(),6.4,1.2,0); m.add(timp(2.8,90,50),6.4,1.5,0); m.add(cymbal(5.0,1.1),6.4,1.0,0); m.add(tubular(hz(50),4.0),6.4,0.6,0)
    for i,n in enumerate((86,89,93,98)): m.add(KIT["spark"](hz(n)),6.4+i*0.07,0.5,0.3)
    glissando_harp(m,6.4,[50,57,62,65,69,74,77,81,86,89,93],0.4)
    return m
def finish(m): return reverb(m.L,m.R,2.8,0.28)
cfg=json.load(open("music_cfg.json")); TOTAL=cfg["total"]; OUT=sys.argv[2] if len(sys.argv)>2 else "music3.wav"
iL,iR=finish(build_intro()); b=build_body(); n16=len(b.L)
rL,rR=reverb(np.tile(b.L,3),np.tile(b.R,3),2.8,0.28); bodyL=rL[n16:2*n16]; bodyR=rR[n16:2*n16]; oL,oR=finish(build_outro())
N=int((TOTAL+1)*SR); outs=[]
for I,B,O in ((iL,bodyL,oL),(iR,bodyR,oR)):
    d=np.zeros(N,f32); d[:min(N,len(I))]+=I[:N]
    n=int((TOTAL-8.0-9.0)*SR); bed=np.tile(B,int(np.ceil(n/len(B))))[:n]*np.minimum(1,np.arange(n,dtype=f32)/(2*SR))*0.9
    d[int(8*SR):int(8*SR)+n]+=bed; i=int((TOTAL-9.0)*SR); j=min(N,i+len(O)); d[i:j]+=O[:j-i]; outs.append(d)
pk=max(np.abs(outs[0]).max(),np.abs(outs[1]).max()); outs=[o/(pk/0.9) for o in outs]
st=np.stack(outs,axis=1); w=wave.open(OUT,"wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype("<i2").tobytes()); w.close(); print("ok",OUT)
