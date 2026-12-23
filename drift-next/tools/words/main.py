# python main.py TOOLS_voices_lines.json  -> voices/clips.js, plus a check of the words
import sys; sys.path.insert(0,'/tmp/tts/scr')
from render import *; import base64
from faster_whisper import WhisperModel
W=WhisperModel('/tmp/tts/wh',device='cpu',compute_type='int8')
D={};tot=0
norm=lambda s:re.sub(r"[^a-z0-9' ]","",s.lower().replace('’',"'").replace('-',' ')).split()
for who,text in json.load(open('/tmp/tts/out/lines.json')):
    t0=time.time();v,L,ph=line(who,text);g=10**((-20-L)/20);v=v*g
    pk=np.abs(v).max()
    if pk>.7: v=np.where(np.abs(v)>.5,np.sign(v)*(.5+.25*np.tanh((np.abs(v)-.5)/.25)),v)
    dt=time.time()-t0
    f='/tmp/tts/out/%s_%d'%(who,len(D));sf.write(f+'.wav',v,48000)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-ar','24000','-ac','1','-c:a','libmp3lame','-b:a','48k','-map_metadata','-1',f+'.mp3'],check=True)
    b=open(f+'.mp3','rb').read();tot+=len(b);D[who+'|'+text]=[round(len(v)/48000,2),base64.b64encode(b).decode()]
    a=ss.resample_poly(v,1,3).astype(np.float32);seg=list(W.transcribe(a,language='en',beam_size=5)[0]);h=' '.join(s.text for s in seg)
    x=ss.resample_poly(v,1,2);f0,_=pw.harvest(x,24000,f0_floor=50);f0=f0[f0>0];fr,P=ss.welch(x,24000,nperseg=1024)
    print(('OK ' if norm(h)==norm(text) else '?? ')+f"{who} {len(v)/48000:.2f}s f0 {np.median(f0):.0f} [{np.percentile(f0,10):.0f}-{np.percentile(f0,90):.0f}] pk {pk:.2f} harsh {100*P[(fr>2000)&(fr<5000)].sum()/P.sum():.1f} render {dt:.1f}s conf {np.mean([s.avg_logprob for s in seg]):.2f} | {text} | {h} | {ph}")
os.makedirs('/home/user/tsne/drift-next/voices',exist_ok=True)
open('/home/user/tsne/drift-next/voices/clips.js','w').write("// spoken lines for js/07c-words.js: \"who|text\": [seconds, MP3 as base64]. Made with Kokoro-82M (Apache-2.0), synthetic stock voices\nconst WORD_CLIPS = {\n"+''.join(f"  {json.dumps(k,ensure_ascii=False)}: [{v[0]}, \"{v[1]}\"],\n" for k,v in D.items())+"};\n")
print('mp3 bytes',tot,'secs',sum(v[0] for v in D.values()))
