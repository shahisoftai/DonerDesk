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
# ---- more orchestral voices ----
def _env(n,a,d,s,r):
    e=np.zeros(n,dtype=f32); a=int(a*SR); d=int(d*SR); r=int(r*SR)
    a=min(a,n); e[:a]=np.linspace(0,1,a,dtype=f32) if a else 0
    dd=min(d,n-a); e[a:a+dd]=np.linspace(1,s,dd,dtype=f32); e[a+dd:]=s
    rr=min(r,n); e[-rr:]*=np.linspace(1,0,rr,dtype=f32); return e
def _tone(f,d,weights,vib=0.0,vdel=0.0):
    t=T(d); v=1+vib*np.clip(t-vdel,0,1)*np.sin(2*np.pi*5.3*t) if vib else 1.0
    ph=2*np.pi*np.cumsum(f*v*np.ones_like(t))/SR; y=np.zeros_like(t)
    for h,w in weights:
        if f*h>10000: break
        y+=w*np.sin(h*ph)
    return y.astype(f32)
def flute(f,d,vel=1.0): return _tone(f,d,[(1,1),(2,0.25),(3,0.08)],0.004,0.15)*_env(int(d*SR),0.06,0.1,0.85,0.12)*0.8*vel+0.02*lp(rng.standard_normal(int(d*SR)).astype(f32),5000)*_env(int(d*SR),0.03,0.1,0.5,0.1)
def oboe(f,d,vel=1.0): return _tone(f,d,[(1,0.7),(2,1),(3,0.8),(4,0.55),(5,0.35),(6,0.2)],0.005,0.2)*_env(int(d*SR),0.05,0.1,0.85,0.12)*0.55*vel
def clarinet(f,d,vel=1.0): return _tone(f,d,[(1,1),(3,0.55),(5,0.3),(7,0.15),(2,0.06)],0.003,0.2)*_env(int(d*SR),0.04,0.08,0.9,0.1)*0.7*vel
def bassoon(f,d,vel=1.0): return lp(_tone(f,d,[(1,1),(2,0.7),(3,0.55),(4,0.3),(5,0.2)],0.003,0.2),1800)*_env(int(d*SR),0.06,0.1,0.85,0.12)*0.8*vel
def trumpet(f,d,vel=1.0):
    t=T(d); y=_tone(f,d,[(h,1/h**0.7) for h in range(1,14)],0.003,0.2); m=np.clip(t/0.18,0,1); y=lp(y,1500)*(1-m)+lp(y,5500)*m
    return y*_env(len(t),0.03,0.08,0.85,0.1)*0.55*vel
def trombone(f,d,vel=1.0): return lp(_tone(f,d,[(h,1/h**0.9) for h in range(1,14)],0.002,0.2),1800)*_env(int(d*SR),0.08,0.1,0.85,0.14)*0.7*vel
def tuba(f,d,vel=1.0): return lp(_tone(f,d,[(h,1/h**1.1) for h in range(1,9)]),700)*_env(int(d*SR),0.08,0.1,0.85,0.15)*0.9*vel
def pizz(f,d=0.6,vel=1.0):
    t=T(d); y=np.zeros_like(t)
    for h in range(1,9): y+=np.sin(2*np.pi*f*h*t)*np.exp(-t*(7+h*5))/h
    return (y*0.9*vel).astype(f32)
def spicc(f,d=0.22,vel=1.0,bright=3800):
    t=T(d); y=sum(harm(f,t,12,1.0,0.0,dt,k) for k,dt in enumerate((-0.003,0.003)))/2
    return (lp(y,bright)*np.exp(-t*9)*_env(len(t),0.008,0.05,0.7,0.05)*0.9*vel).astype(f32)
def violin_solo(f,d,vel=1.0): return lp(_tone(f,d,[(h,1/h**1.0) for h in range(1,14)],0.007,0.25),4500)*_env(int(d*SR),0.12,0.15,0.9,0.2)*0.6*vel
def cello_line(f,d,vel=1.0): return lp(_tone(f,d,[(h,1/h**1.0) for h in range(1,12)],0.006,0.2),2400)*_env(int(d*SR),0.12,0.15,0.9,0.25)*0.75*vel
def celesta(f,d=1.6):
    t=T(d); y=sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*(2.5+r*1.1)) for r,a in ((1,1),(2,0.35),(4,0.4),(6,0.15))); return (y*0.4).astype(f32)
def marimba(f,d=0.7):
    t=T(d); y=(np.sin(2*np.pi*f*t)+0.5*np.sin(2*np.pi*f*4*t)*np.exp(-t*20))*np.exp(-t*7); return (y*0.7).astype(f32)
def xylo(f,d=0.4):
    t=T(d); y=(np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*f*3*t))*np.exp(-t*16); return (y*0.5).astype(f32)
def piano(f,d=1.8):
    t=T(d); y=np.zeros_like(t)
    for h in range(1,9):
        if f*h>8000: break
        y+=np.sin(2*np.pi*f*h*(1+0.0004*h*h)*t)*np.exp(-t*(1.6+h*1.1))/h**0.9
    return (y*0.8).astype(f32)
def triangle_(d=1.2): t=T(d); return (np.sin(2*np.pi*3800*t)*np.exp(-t*4)*0.25+np.sin(2*np.pi*5600*t)*np.exp(-t*5)*0.15).astype(f32)
def tambourine(d=0.3): t=T(d); return (hp(rng.standard_normal(len(t)).astype(f32),6000)*np.exp(-t*14)*0.35).astype(f32)
def tubular(f,d=3.5):
    t=T(d); y=sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*(0.9+r*0.5)) for r,a in ((1,1),(2.0,0.5),(2.76,0.45),(4.1,0.3),(5.4,0.2))); return (y*0.4).astype(f32)
def trill(fn,f,d,step=2,rate=11,vel=1.0):
    n=int(d*SR); out=np.zeros(n,f32); k=0; seg=1/rate
    while k*seg<d:
        x=fn(f*(2**(step/12) if k%2 else 1),seg*1.6,vel); i=int(k*seg*SR); j=min(n,i+len(x)); out[i:j]+=x[:j-i]; k+=1
    return out
def glissando_harp(m,at,notes,g=0.4,pan=0.2,gap=0.045):
    for i,n in enumerate(notes): m.add(harp(hz(n)),at+i*gap,g,pan)
def reverb_(L,R,rt=2.6,wet=0.28): return reverb(L,R,rt,wet)
