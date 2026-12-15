# Split a js/ file into smaller files without changing what the game does.
# Run from drift-game/:  python3 tools/split.py js/13-walk.js 362:13-shoot:"guns firing and shots" 714:13-view:"the frame"
# Each piece is LINE:NAME:TITLE. Lines from LINE on (up to the next piece) move to js/NAME.js under a "// ===== TITLE ====="
# line; lines before the first LINE stay in the file. Cut at a top-level comment or declaration (column 0), never inside a
# function or a table; the comment lines straight above LINE move with it. The new files get script tags straight after the old file's tag in index.html and editor.html, so the
# load order is unchanged. Every piece is checked with `node --check`; nothing is written if a cut lands inside code.
# Then: add rows to docs/files.md, run `node tools/smoke.js`, and retarget any doc that named the old file for moved code.
import sys, os, re, subprocess, tempfile

src = sys.argv[1]
cuts = []
for a in sys.argv[2:]:
    line, name, title = a.split(":", 2)
    cuts.append([int(line), name, title])
cuts.sort()
L = open(src).read().split("\n")
if L[-1] == "": L.pop()
# a cut on a function takes the comment lines above it along
for c in cuts:
    while c[0] > 1 and L[c[0] - 2].startswith("//"): c[0] -= 1
bounds = [c[0] for c in cuts] + [len(L) + 1]
pieces = [(src, None, L[: bounds[0] - 1])]
for i, (line, name, title) in enumerate(cuts):
    first = L[line - 1]
    if not first or first[0] in " \t})],":
        sys.exit("line %d is not the start of a top-level statement: %r" % (line, first[:60]))
    pieces.append((os.path.join(os.path.dirname(src), name + ".js"), title, L[line - 1 : bounds[i + 1] - 1]))
for path, title, body in pieces[1:]:
    if os.path.exists(path): sys.exit(path + " already exists")
texts = []
for path, title, body in pieces:
    while body and body[-1] == "": body.pop()
    text = ("// ===== %s =====\n" % title if title else "") + "\n".join(body) + "\n"
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as t: t.write(text)
    r = subprocess.run(["node", "--check", t.name], capture_output=True, text=True)
    os.unlink(t.name)
    if r.returncode: sys.exit("%s would not parse (a cut inside code?):\n%s" % (path, r.stderr[:400]))
    texts.append((path, text))
for path, text in texts:
    open(path, "w").write(text)
    print("%5d lines  %s" % (text.count("\n"), path))
# script tags: the new files load straight after the old one
old = os.path.basename(src)
for html in ("index.html", "editor.html"):
    if not os.path.exists(html): continue
    h = open(html).read()
    m = re.search(r'^(.*)<script src="js/%s"></script>.*$' % re.escape(old), h, re.M)
    if not m: continue
    tags = "".join('\n%s<script src="js/%s.js"></script>' % (m.group(1), c[1]) for c in cuts)
    open(html, "w").write(h[: m.end()] + tags + h[m.end() :])
    print("script tags added to", html)
