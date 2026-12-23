# renders the clips: python render.py lines.json outdir
import sys; sys.path.insert(0,'/tmp/tts/scr')
from tts import *; import pyworld as pw, soundfile as sf, scipy.signal as ss, subprocess
SR=24000
# mix of stock voices; size: resampling (under 1 = bigger, deeper head, and slower); speed before that; gravel; breath; low shelf dB; gap = longest pause kept
CAST={
 'hob':dict(mix=[('bm_lewis',.55),('bm_george',.45)],size=.86,speed=.92,gravel=.42,breath=.12,low=2),
 'maret':dict(mix=[('bf_emma',.65),('af_kore',.35)],size=.95,speed=1.0,gravel=0,breath=0,low=0),
 'hutman':dict(mix=[('am_onyx',.8),('am_fenrir',.2)],size=.93,speed=1.08,gravel=.08,breath=0,low=2),
 'venn':dict(mix=[('am_eric',.6),('am_puck',.4)],size=1.08,speed=1.02,gravel=0,breath=0,low=-3),
 'you':dict(mix=[('am_michael',1)],size=1.0,speed=.98,gravel=0,breath=0,low=0),
}
FIX=[(r'(ɑːnt)əv ',r'\1 hav '),(r'ɒvðə','ɒv ðə'),(r'(?<![^\s“"])I(?=[\s.,!?])','ˌI'),(r'\bhəv\b','hæv'),(r'\bh‍?æv ˈɛ','hæv ˈɛ')]
def bq(kind,f0,db,q=.7):
    A=10**(db/40);w=2*np.pi*f0/SR;c=np.cos(w);s=np.sin(w);al=s/(2*q);r=2*np.sqrt(A)*al
    if kind=='hi': b=[A*((A+1)+(A-1)*c+r),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-r)];a=[(A+1)-(A-1)*c+r,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-r]
    if kind=='lo': b=[A*((A+1)-(A-1)*c+r),2*A*((A-1)-(A+1)*c),A*((A+1)-(A-1)*c-r)];a=[(A+1)+(A-1)*c+r,-2*((A-1)+(A+1)*c),(A+1)+(A-1)*c-r]
    if kind=='pk': b=[1+al*A,-2*c,1-al*A];a=[1+al/A,-2*c,1-al/A]
    return np.array(b)/a[0],np.array(a)/a[0]
def env(x,ms): return np.sqrt(np.maximum(ss.sosfiltfilt(ss.butter(1,1000/ms/2/np.pi,fs=SR,output='sos'),x*x),0))+1e-9
def finish(a,c,seed=1):
    rng=np.random.default_rng(seed)
    if c['size']!=1:
        up=100;dn=round(100*c['size']);a=ss.resample_poly(a,up,dn)
    a=ss.sosfiltfilt(ss.butter(2,60,'high',fs=SR,output='sos'),a)
    # trim silence at the ends
    e=env(a,15);on=np.where(e>e.max()*.012)[0];a=a[max(0,on[0]-int(.03*SR)):on[-1]+int(.12*SR)]
    if c['gravel'] or c['breath']:
        a=np.ascontiguousarray(a);f,t=pw.harvest(a,SR,f0_floor=50,f0_ceil=350,frame_period=5)
        n=np.arange(len(a))/SR;v=(f>0).astype(float);ff=np.interp(n,t,np.where(f>0,f,np.median(f[f>0])));vv=np.clip(ss.sosfiltfilt(ss.butter(1,12,fs=SR,output='sos'),np.interp(n,t,v)),0,1)
        ph=2*np.pi*np.cumsum(ff)/SR
        slow=ss.sosfilt(ss.butter(1,5,fs=SR,output='sos'),rng.standard_normal(len(a)));slow=np.clip(.55+.45*slow/slow.std(),0,1.3)
        rough=ss.sosfilt(ss.butter(1,[18,60],'band',fs=SR,output='sos'),rng.standard_normal(len(a)));rough/=rough.std()
        # every other beat of the throat a little weaker, unevenly: hoarse
        low=c['gravel']*vv*slow
        a=a*np.clip(1-low*(.5+.5*np.cos(ph/2))-low*.28*rough,0.15,1.5)
        nz=ss.sosfilt(ss.butter(2,[500,2600],'band',fs=SR,output='sos'),rng.standard_normal(len(a)));nz/=nz.std()
        a=a+c['breath']*nz*env(a,25)*(.35+.65*vv)
    for k,f0,db,q in [('lo',180,c['low'],.7),('pk',3000,-.5,.8),('hi',4500,-2,.7)]:
        a=ss.lfilter(*bq(k,f0,db,q),a)
    # soften the s: the band above 3.2 kHz never stands far above its place under the voice
    sos=ss.butter(4,3200,'low',fs=SR,output='sos');lo=ss.sosfiltfilt(sos,a);hi=a-lo
    ref=np.percentile(env(a,40),90);eh=env(hi,6);g=np.minimum(1,(ref*.14/eh))**.75;a=lo+hi*g
    # even loudness: slow, gentle
    e=env(a,120);a=a*(np.maximum(e,ref*.12)/ref)**-.35
    n=int(.012*SR);a[:n]*=np.linspace(0,1,n);n=int(.08*SR);a[-n:]*=np.linspace(1,0,n)**2
    b48=ss.resample_poly(a,2,1);v=b48/np.abs(b48).max()*.5
    sf.write('/tmp/tts/out/_l.wav',v,48000)
    L=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/tts/out/_l.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
    return v,L
def line(who,text,seed=1):
    c=CAST[who];gb=c['mix'][0][0][0]=='b';p=phon(text,gb)
    for x,y in FIX:p=re.sub(x,y,p)
    a,_=speak(text,c['mix'],c['speed'],p);return (*finish(a,c,seed),p)
