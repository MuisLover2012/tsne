// Is one name declared twice at the top of our files? They share one space: a second function silently replaces the first (that broke walking,
// doors and the grip on every pistol), and a second const stops its whole file. Also counts keys written twice in one table.
// node drift-next/tools/names.js     (no browser). Exit 1 if anything.
const fs = require("fs"),
  path = require("path"),
  root = path.join(__dirname, "..");
const ACORN = ["acorn", "/opt/node-tools/node_modules/acorn"].find(p => { try { return require.resolve(p); } catch { return ""; } }); // prettier-ignore
if (!ACORN) (console.log("acorn is not installed (npm i -g acorn)"), process.exit(2));
const acorn = require(ACORN);

const files = [...fs.readFileSync(path.join(root, "index.html"), "utf8").matchAll(/<script src="([^"]+)"/g)].map(m => m[1]),
  seen = new Map(),
  bad = [];
const note = (name, kind, file, line) => (seen.get(name) || seen.set(name, []).get(name)).push({ kind, file, line });
// every name a pattern binds ({ a, b: [c] } = ...)
function* bound(p) {
  if (!p) return;
  if (p.type === "Identifier") yield p;
  else if (p.type === "ObjectPattern") for (const q of p.properties) yield* bound(q.value || q.argument);
  else if (p.type === "ArrayPattern") for (const q of p.elements) yield* bound(q);
  else if (p.type === "AssignmentPattern") yield* bound(p.left);
  else if (p.type === "RestElement") yield* bound(p.argument);
}
// a key written twice in one object: the first is lost
function keys(n, file) {
  if (!n || typeof n !== "object") return;
  if (Array.isArray(n)) return n.forEach(m => keys(m, file));
  if (n.type === "ObjectExpression") {
    const got = new Set();
    for (const p of n.properties) {
      if (p.type !== "Property" || p.computed || p.kind !== "init") continue;
      const k = String(p.key.name ?? p.key.value);
      if (got.has(k)) bad.push(`key "${k}" twice in one table: ${file}:${p.loc.start.line}`);
      got.add(k);
    }
  }
  for (const k in n) if (k !== "loc" && n[k] && typeof n[k] === "object") keys(n[k], file);
}
for (const f of files) {
  let t;
  try {
    t = acorn.parse(fs.readFileSync(path.join(root, f), "utf8"), { ecmaVersion: "latest", locations: true });
  } catch (e) {
    bad.push(`does not parse: ${f}: ${e.message}`);
    continue;
  }
  for (const n of t.body) {
    if (n.type === "FunctionDeclaration" || n.type === "ClassDeclaration") note(n.id.name, n.type[0] === "F" ? "function" : "class", f, n.loc.start.line);
    if (n.type === "VariableDeclaration") for (const d of n.declarations) for (const i of bound(d.id)) note(i.name, n.kind, f, i.loc.start.line);
  }
  keys(t, f);
}
for (const [name, at] of seen) if (at.length > 1) bad.push(`${name}: ${at.map(a => `${a.kind} ${a.file}:${a.line}`).join(", ")}`);
console.log(bad.length ? bad.join("\n") : `ok    ${seen.size} names in ${files.length} files, each declared once`);
process.exit(bad.length ? 1 : 0);
