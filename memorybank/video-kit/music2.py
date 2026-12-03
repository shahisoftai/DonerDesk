import numpy as np, wave, json
from scipy.signal import sosfilt, butter, fftconvolve
SR=44100; rng=np.random.default_rng(11)
f32=np.float32
def T(d): return np.arange(int(d*SR),dtype=f32)/SR
def hz(n): return f32(440*2**((n-69)/12))
def lp(x,fc,o=2): return sosfilt(butter(o,fc/(SR/2),"low",output="sos"),x).astype(f32)
def hp(x,fc,o=2): return sosfilt(butter(o,fc/(SR/2),"high",output="sos"),x).astype(f32)
def bp(x,a,b,o=2): return sosfilt(butter(o,[a/(SR/2),b/(SR/2)],"band",output="sos"),x).astype(f32)
def adsr(n,a,r,curve=1.0):
    e=np.ones(n,dtype=f32); a=min(int(a*SR),n//2); r=min(int(r*SR),n//2)
    if a: e[:a]=np.linspace(0,1,a,dtype=f32)**curve
    if r: e[-r:]*=np.linspace(1,0,r,dtype=f32)
    return e
class Mix:
    def __init__(s,d): s.L=np.zeros(int(d*SR),f32); s.R=np.zeros(int(d*SR),f32); s.n=len(s.L)
    def add(s,x,at,g=1.0,pan=0.0,wrap=False):
        gl=g*np.cos((pan+1)*np.pi/4); gr=g*np.sin((pan+1)*np.pi/4); i=int(at*SR)
        if wrap: idx=(np.arange(len(x))+i)%s.n; np.add.at(s.L,idx,x*gl); np.add.at(s.R,idx,x*gr); return
        j=min(s.n,i+len(x)); 
        if i<s.n: s.L[i:j]+=x[:j-i]*gl; s.R[i:j]+=x[:j-i]*gr
def harm(f,t,n,rolloff,vib=0.0,det=0.0,ph=0.0):
    ff=f*(1+det); v=1+vib*np.sin(2*np.pi*5.4*t+ph) if vib else 1.0
    phase=2*np.pi*np.cumsum(ff*v*np.ones_like(t))/SR if vib else 2*np.pi*ff*t
    y=np.zeros_like(t)
    for h in range(1,n+1):
        if ff*h>9000: break
        y+=np.sin(h*phase+h*ph)/(h**rolloff)
    return y
def strings(f,d,att=0.5,rel=0.7,bright=3200,voices=4,vib=0.004):
    t=T(d); y=np.zeros_like(t)
    for k in range(voices): y+=harm(f,t,14,1.05,vib,(k-(voices-1)/2)*0.0035,k*1.7)
    return lp(y/voices,bright)*adsr(len(t),att,rel)
def brass(f,d,att=0.12,rel=0.5,open_=2600,swell=0.4):
    t=T(d); y=np.zeros_like(t)
    for k in range(3): y+=harm(f,t,18,0.8,0.0015,(k-1)*0.003,k)
    y/=3; lo=lp(y,700); hi=lp(y,open_); m=np.clip(t/max(swell,1e-3),0,1)
    return (lo*(1-m)+hi*m)*adsr(len(t),att,rel,0.7)
def horn(f,d,att=0.25,rel=0.6): return lp(brass(f,d,att,rel,1500,0.5),1500)*0.9
def choir(f,d,att=0.8,rel=1.0):
    t=T(d); y=np.zeros_like(t); vib=1+0.004*np.sin(2*np.pi*5.2*t+rng.random()*6)
    ph=2*np.pi*np.cumsum(f*vib)/SR
    for h in range(1,24):
        fh=f*h
        if fh>5000: break
        w=sum(np.exp(-((fh-F)/bw)**2) for F,bw in ((700,160),(1150,200),(2700,350)))*0.9+0.05/h
        y+=np.sin(h*ph)*w/ (h**0.3)
    return (y/6)*adsr(len(t),att,rel)
def harp(f,d=2.2):
    t=T(d); y=np.zeros_like(t)
    for h in range(1,10):
        if f*h>9000: break
        y+=np.sin(2*np.pi*f*h*t)*np.exp(-t*(2.2+h*0.9))/h
    return y*0.7
def bell(f,d=2.5):
    t=T(d); y=np.zeros_like(t)
    for r,a in ((1,1),(2.76,0.55),(5.4,0.3),(8.93,0.15)): y+=a*np.sin(2*np.pi*f*r*t)*np.exp(-t*(2.0+r*0.7))
    return y*0.35
def timp(d=1.8,f0=100,fl=58):
    t=T(d); f=fl+(f0-fl)*np.exp(-t*8); ph=2*np.pi*np.cumsum(f)/SR
    return (np.sin(ph)*np.exp(-t*2.8)+0.35*lp(rng.standard_normal(len(t)).astype(f32),500)*np.exp(-t*40)).astype(f32)
def kick(d=1.2):
    t=T(d); f=45+90*np.exp(-t*25); ph=2*np.pi*np.cumsum(f)/SR; return (np.sin(ph)*np.exp(-t*4.5)+0.3*rng.standard_normal(len(t)).astype(f32)*np.exp(-t*80)).astype(f32)
def snare(d=0.35):
    t=T(d); n=bp(rng.standard_normal(len(t)).astype(f32),1500,7500)*np.exp(-t*16); return (n*0.9+np.sin(2*np.pi*190*t)*np.exp(-t*30)*0.5).astype(f32)
def cymbal(d=4.0,g=1.0):
    t=T(d); n=hp(rng.standard_normal(len(t)).astype(f32),3500); return (n*np.exp(-t*1.4)*0.5*g).astype(f32)
def swell_cym(d):
    t=T(d); n=hp(rng.standard_normal(len(t)).astype(f32),2500); return (n*(t/d)**2.5*0.45).astype(f32)
def reverb(L,R,rt=2.6,wet=0.28):
    n=int(rt*SR); t=np.arange(n)/SR
    irs=[]
    for _ in range(2):
        ir=rng.standard_normal(n).astype(f32)*np.exp(-t*6.9/rt)
        ir=lp(ir,6000,1)*np.minimum(1,t*40)  # darker, soft onset
        irs.append(ir/np.sqrt((ir**2).sum()))
    wl=fftconvolve(L,irs[0])[:len(L)+n]; wr=fftconvolve(R,irs[1])[:len(R)+n]
    pad=np.zeros(len(wl),f32); pad[:len(L)]=L; padr=np.zeros(len(wl),f32); padr[:len(R)]=R
    return pad*(1-wet*0.5)+wl.astype(f32)*wet*2.2, padr*(1-wet*0.5)+wr.astype(f32)*wet*2.2
# harmony (MIDI). Dm Bb F A | key D minor
Dm=dict(b=38,tri=[62,65,69]); Bb=dict(b=34,tri=[58,62,65]); F=dict(b=41,tri=[60,65,69]); A=dict(b=33,tri=[61,64,69]); C=dict(b=36,tri=[60,64,67])
def tutti(m,ch,at,d,g=1.0,brass_=True,choir_=True,low=True):
    for n in ch["tri"]:
        m.add(strings(hz(n+12),d,0.15,0.9,4200,4),at,0.55*g,-0.55)        # violins I
        m.add(strings(hz(n),d,0.15,0.9,3500,3),at,0.5*g,-0.2)              # violins II / violas
        m.add(strings(hz(n-12),d,0.15,0.9,2600,3),at,0.55*g,0.3)           # cellos
        if brass_: m.add(brass(hz(n),d,0.1,0.7),at,0.42*g,0.45); m.add(horn(hz(n-12),d,0.1,0.7),at,0.4*g,-0.35)
        if choir_: m.add(choir(hz(n+12),d,0.3,0.9),at,0.42*g,0.0)
    if low:
        m.add(strings(hz(ch["b"]),d,0.2,0.9,500,3),at,0.8*g,0.0); m.add(brass(hz(ch["b"]),d,0.1,0.8,900),at,0.35*g,0.2)
# ---------- INTRO (9 s: 4 bars @120bpm + hit at 8.0) ----------
def build_intro():
    m=Mix(14.0)
    prog=[Dm,Bb,F,A]
    for k,ch in enumerate(prog):
        at=k*2.0; d=2.6; gl=0.45+0.17*k
        for n in ch["tri"]:
            m.add(strings(hz(n),d,0.6,0.5,3000+700*k,4),at,0.6*gl,-0.3); m.add(strings(hz(n-12),d,0.6,0.5,2200,3),at,0.6*gl,0.3)
            if k>=1: m.add(strings(hz(n+12),d,0.5,0.5,3800,4),at,0.55*gl,-0.6)
            if k>=2: m.add(choir(hz(n+12),d,0.5,0.5),at,0.4*gl,0.1)
        m.add(strings(hz(ch["b"]),d,0.6,0.5,450,3),at,0.9*gl,0.0)
        for s in range(8): m.add(harp(hz(ch["tri"][s%3]+12+12*(s//3%2))),at+s*0.25,0.5,0.15)   # harp arpeggio
        m.add(timp(1.8,100,55 if k%2==0 else 62),at,0.9+0.08*k,-0.1)
        if k>=2: m.add(timp(1.2,120,70),at+1.0,0.8,0.1)
    # heroic melody (horns + trumpets) over bars 2-4
    mel=[(1*2.0+0.0,77,1.4),(1*2.0+1.5,74,0.5),(2*2.0+0.0,81,1.4),(2*2.0+1.5,79,0.5),(3*2.0+0.0,76,1.0),(3*2.0+1.0,77,1.0)]
    for at,n,d in mel:
        m.add(brass(hz(n),d+0.2,0.08,0.3,2800),at,0.5,0.35); m.add(horn(hz(n-12),d+0.2,0.1,0.3),at,0.45,-0.3)
        m.add(strings(hz(n),d+0.2,0.05,0.3,4200,5),at,0.45,-0.55)
    for s in range(8): m.add(timp(0.5,130,80),6.0+s*0.25,0.45+0.08*s,0.0)       # roll
    for s in range(8): m.add(snare(),6.0+s*0.25,0.2+0.06*s,0.1)
    m.add(swell_cym(7.8),0,0.9); m.add(hp(rng.standard_normal(int(7.8*SR)).astype(f32),1500)*(T(7.8)/7.8)**2*0.12,0,1,0)
    # the hit at 8.0
    tutti(m,Dm,8.0,2.8,1.15); m.add(kick(),8.0,1.2,0); m.add(timp(2.4,95,50),8.0,1.4,0); m.add(timp(2.0,110,60),8.0,0.8,0.2)
    m.add(cymbal(4.0,1.0),8.0,0.9,0); m.add(snare(),8.0,0.5,0.1)
    for n in (86,89,93): m.add(bell(hz(n),3.0),8.0+0.05*(n%3),0.5,0.3)
    return m
# ---------- BODY LOOP (16 s) ----------
def build_body():
    m=Mix(16.0); prog=[Dm,Bb,F,C]
    mel=[[None,None],[None,None],[None,None],[None,None]]
    for k,ch in enumerate(prog):
        at=k*4.0; d=5.2
        for n in ch["tri"]:
            m.add(strings(hz(n),d,1.2,1.6,2600,4),at,0.38,-0.3,wrap=True)
            m.add(strings(hz(n-12),d,1.2,1.6,1900,3),at,0.4,0.35,wrap=True)
            m.add(strings(hz(n+12),d,1.4,1.6,3000,4,0.0045),at,0.28,-0.65,wrap=True)
        m.add(strings(hz(ch["b"]),d,1.2,1.6,380,3),at,0.65,0.0,wrap=True)
        m.add(choir(hz(ch["tri"][2]),d,1.5,1.7),at,0.22,0.1,wrap=True)
        for s in range(16): m.add(harp(hz(ch["tri"][[0,1,2,1][s%4]]+12+12*((s//4)%2))),at+s*0.25,0.34,0.2,wrap=True)
        m.add(bell(hz(ch["tri"][2]+24),2.4),at+2.0,0.35,0.45,wrap=True)
        m.add(timp(2.2,95,55),at,0.3,0.0,wrap=True)
    # slow cello/horn countermelody
    for at,n,d in ((0,74,3.5),(4,70,3.5),(8,69,3.5),(12,67,3.5)):
        m.add(strings(hz(n-12),d+0.8,0.6,0.9,2300,3,0.006),at+0.1,0.55,0.4,wrap=True); m.add(horn(hz(n-12),d,0.5,0.9),at+0.1,0.22,-0.3,wrap=True)
    return m
# ---------- OUTRO (9 s) ----------
def build_outro():
    m=Mix(14.0)
    for k,ch in enumerate([Bb,F,C,Dm]):
        at=k*1.6; tutti(m,ch,at,2.4 if k<3 else 5.0,0.7+0.1*k,brass_=True,choir_=True)
        for s in range(8): m.add(harp(hz(ch["tri"][s%3]+12+12*(s//3%2))),at+s*0.2,0.45,0.2)
        m.add(timp(1.8,100,58),at,0.9,0.0)
    for s in range(8): m.add(snare(),5.0+s*0.2,0.25+0.06*s,0.1)
    m.add(swell_cym(6.4),0,0.8); m.add(kick(),6.4,1.2,0); m.add(timp(2.8,90,50),6.4,1.5,0); m.add(cymbal(5.0,1.1),6.4,1.0,0)
    for n in (86,89,93,98): m.add(bell(hz(n),3.5),6.4+0.07*(n%4),0.5,0.3)
    return m
def finish(m,tail=3.0):
    L,R=reverb(m.L,m.R,2.8,0.3); return L,R
cfg=json.load(open("music_cfg.json")); TOTAL=cfg["total"]
iL,iR=finish(build_intro())
b=build_body(); bL=np.tile(b.L,3); bR=np.tile(b.R,3); rL,rR=reverb(bL,bR,2.8,0.3); n16=len(b.L); bodyL=rL[n16:2*n16]; bodyR=rR[n16:2*n16]
oL,oR=finish(build_outro())
N=int((TOTAL+1)*SR); outL=np.zeros(N,f32); outR=np.zeros(N,f32)
def put(x,at,g=1.0,fade_in=0.0):
    i=int(at*SR); j=min(N,i+len(x)); seg=x[:j-i]*g
    if fade_in: k=int(fade_in*SR); seg[:k]*=np.linspace(0,1,k,dtype=f32)
    return i,j,seg
for dst,(iL_,bL_,oL_) in ((outL,(iL,bodyL,oL)),(outR,(iR,bodyR,oR))):
    i,j,s=put(iL_,0,1.0); dst[i:j]+=s
    start=8.0; n=int((TOTAL-8.0-9.0)*SR); bed=np.tile(bL_,int(np.ceil(n/len(bL_))))[:n]*np.minimum(1,np.arange(n,dtype=f32)/(2*SR))*0.62
    dst[int(start*SR):int(start*SR)+n]+=bed
    i,j,s=put(oL_,TOTAL-9.0,1.0); dst[i:j]+=s
pk=max(np.abs(outL).max(),np.abs(outR).max()); outL/=pk/0.9; outR/=pk/0.9
st=np.stack([outL,outR],axis=1)
w=wave.open("music2.wav","wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype("<i2").tobytes()); w.close(); print("ok")
