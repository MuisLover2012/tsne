# Code health check for drift-game: unused functions, longest functions, copy-pasted 6-line blocks.
# Run from drift-game/:  python3 tools/audit.py
import re,glob,collections
src={f:open(f).read() for f in sorted(glob.glob('js/*.js')+glob.glob('content/**/*.js',recursive=True))}
# a function the tools call (a test hook like pickBuild) counts as used
allt='\n'.join(list(src.values())+[open(f).read() for f in sorted(glob.glob('tools/**/*.js',recursive=True))])
# functions defined
defs=[]
for f,s in src.items():
    for m in re.finditer(r'^(?:async )?function (\w+)\s*\(',s,re.M): defs.append((m.group(1),f,s[:m.start()].count('\n')+1))
    for m in re.finditer(r'^(?:const|let) (\w+) = (?:\([^)]*\)|\w+) =>',s,re.M): defs.append((m.group(1),f,s[:m.start()].count('\n')+1))
names=collections.Counter(d[0] for d in defs)
dups=[n for n,c in names.items() if c>1]
dead=[]
for n,f,l in defs:
    uses=len(re.findall(r'\b'+re.escape(n)+r'\b',allt))
    if uses<=1: dead.append((n,f,l))
print("functions:",len(defs)," duplicate names:",dups)
print("never used:",len(dead))
for d in dead: print("  ",d)
# long functions
lines={f:s.split('\n') for f,s in src.items()}
lens=[]
for n,f,l in defs:
    L=lines[f]; depth=0; started=False; end=l
    for i in range(l-1,len(L)):
        depth+=L[i].count('{')-L[i].count('}')
        if '{' in L[i]: started=True
        if started and depth<=0: end=i+1; break
    lens.append((end-l+1,n,f))
lens.sort(reverse=True)
print("longest:",lens[:15])
# duplicated 6-line windows
win=collections.defaultdict(list)
for f,L in lines.items():
    S=[x.strip() for x in L]
    for i in range(len(S)-6):
        w=S[i:i+6]
        if sum(len(x) for x in w)<150: continue
        win['\n'.join(w)].append((f,i+1))
reps=[(k,v) for k,v in win.items() if len(v)>1]
print("repeated 6-line blocks:",len(reps))
seen=set()
for k,v in sorted(reps,key=lambda kv:-len(kv[1]))[:25]:
    print("  ",v[:4])
# files: every js/ file is loaded by index.html and has a row in docs/files.md; long files should be cut (tools/split.py)
import os
html=open('index.html').read(); table=open('docs/files.md').read()
names=[os.path.basename(f)[:-3] for f in sorted(glob.glob('js/*.js'))]
print("not loaded by index.html:",[n for n in names if 'src="js/%s.js"'%n not in html])
print("no row in docs/files.md:",[n for n in names if '| %s |'%n not in table])
print("over 900 lines (cut with tools/split.py):",[(f,len(L)) for f,L in lines.items() if len(L)>900 and f.startswith('js/')])
