// Everything you can become and everything you can carry, on one page, from the game's own tables:
// node drift-next/tools/overview.js OUT.html     NODE_PATH=$(npm root -g)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
// runs in the page: the tables as plain data, with a picture of every weapon and the path of every sign
function gather() {
  const nameOf = w => WAYS[LEANS[w].move].name + ": " + LEANS[w].lean;
  const row = k => ({ id: k.id, name: k.name, say: k.say });
  return {
    ways: Object.entries(WAYS)
      .filter(([m]) => m !== "arms" && m !== "kinds")
      .map(([, w]) => ({
        name: w.name,
        ways: Object.values(w.ways).map(l => ({ lean: l.lean, list: [l.first, l.then].filter(Boolean).map(row) })),
        great: w.great && { ...row(w.great), price: w.great.price || w.great.cost || "" },
      })),
    mixes: Object.values(SKILL_AT)
      .filter(k => k.of)
      .map(k => ({ ...row(k), of: k.of.map(nameOf) })),
    kinds: Object.values(KINDS_ON).map(k => ({ name: k.name, guns: k.guns.map(g => GUNS[g].name), list: k.skills.map(row) })),
    arms: Object.keys(GUNS).map(id => {
      const g = GUNS[id];
      return {
        id, name: g.name, say: g.say, slot: g.slot || "", rare: !!g.rare, plain: !!g.plain, from: g.from || "", load: g.load, what: g.what || "", tale: g.tale || "",
        list: HANDS_ON[id] ? HANDS_ON[id].skills.map(row) : [],
      };
    }), // prettier-ignore
  };
}
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const skill = k => `<li data-s><b>${esc(k.name)}</b><span>${esc(k.say)}</span></li>`;
function page(D) {
  const kinds = [
    ["Ordinary guns", "Made and mended by people who are alive today. Powder, brass and lead.", a => !a.slot && a.plain],
    [
      "Guns with a will of their own",
      "Tools and home-made things that somebody turned into a weapon.",
      a => !a.slot && !a.plain && !a.rare,
    ],
    [
      "Relics",
      "From before people forgot how things work. Nobody can make one, and nobody can say what is in them.",
      a => a.rare,
    ],
    ["In your hand", "", a => a.slot === "hand"],
    ["To throw", "", a => a.slot === "throw"],
  ];
  const count = D.ways.reduce((n, w) => n + w.ways.reduce((m, l) => m + l.list.length, 0) + (w.great ? 1 : 0), 0),
    own = D.arms.reduce((n, a) => n + a.list.length, 0),
    all = D.kinds.reduce((n, k) => n + k.list.length, 0);
  const arm = a => `<article class="arm" data-g><h4>${esc(a.name)}</h4>${a.what ? `<p class="what">${esc(a.what)}</p>` : ""}<p>${esc(a.say)}</p>${a.tale ? `<p class="tale">${esc(a.tale)}</p>` : ""}${a.from ? `<p class="from">Where: ${esc(a.from)}</p>` : ""}${a.list.length ? `<ul>${a.list.map(skill).join("")}</ul>` : ""}</article>`; // prettier-ignore
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Drift: skills and weapons</title><meta name="claude:search" content="A list of every skill and every weapon in the game Drift. Skills are grouped by the move or the weapon that brings them, with a search box to find one. Dark page with cards. Also called the perk list, skill tree or weapon list."><style>
html{scroll-padding-top:90px}:root{color-scheme:dark;--bg:#141216;--panel:#1d1a1f;--line:#38313a;--ink:#f1ebe4;--soft:#b3a9a6;--hot:#ffab57}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:1120px;margin:0 auto;padding:32px 16px 96px}h1{font-size:34px;line-height:1.15;margin:0 0 8px}h2{font-size:24px;margin:56px 0 4px}h3{font-size:19px;margin:28px 0 8px;color:var(--hot)}h4{font-size:18px;margin:0}
p{margin:4px 0}.lead,.sub{color:var(--soft);max-width:68ch}nav{position:sticky;top:0;background:var(--bg);padding:12px 0;display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;border-bottom:1px solid var(--line);z-index:1}
nav a{color:var(--ink);text-decoration:none;padding:6px 0}nav a:hover{color:var(--hot)}input{flex:1 1 200px;min-height:44px;background:var(--panel);border:1px solid var(--line);border-radius:6px;color:var(--ink);font:inherit;padding:0 12px}
:focus-visible{outline:2px solid var(--hot);outline-offset:2px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,310px),1fr));gap:14px}
.card,.arm{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:16px}.how{color:var(--soft);margin-bottom:6px}ul{list-style:none;margin:10px 0 0;padding:0}li{padding:9px 0;border-top:1px solid var(--line)}li b{display:block}li span{color:var(--soft)}
.great{border-color:var(--hot)}.price,.from,.what{color:var(--soft);font-size:15px}.tale{font-style:italic;color:var(--soft)}[hidden]{display:none!important}
</style></head><body><main><h1>Everything you can become</h1>
<p class="lead">${count + D.mixes.length + own + all} skills. You never pick one from a list: a move or a weapon changes because of how you use it. ${count} come from your moves, ${D.mixes.length} from two habits together, ${all} from a kind of weapon, and ${own} from one single weapon. There are ${D.arms.length} weapons.</p>
<nav><a href="#moves">Moves</a><a href="#mixes">Two habits</a><a href="#kinds">Kinds of weapon</a><a href="#weapons">Weapons</a><input id="q" type="search" placeholder="Search a skill or weapon" aria-label="Search a skill or weapon"></nav>
<section id="moves"><h2>Your moves</h2><p class="sub">Each way of using a move has a first change, and a second when you go on like that. Go far in all the ways of one move, and its great skill comes.</p>
${D.ways.map(w => `<section data-w><h3>${esc(w.name)}</h3><div class="grid">${w.ways.map(l => `<div class="card" data-g><p class="how">When you ${esc(l.lean)}</p><ul>${l.list.map(skill).join("")}</ul></div>`).join("")}${w.great ? `<div class="card great" data-g><p class="how">When you do all of it, a lot</p><ul>${skill(w.great)}</ul>${w.great.price ? `<p class="price">The price: ${esc(w.great.price)}</p>` : ""}</div>` : ""}</div></section>`).join("")}</section>
<section id="mixes" data-w><h2>Two habits together</h2><p class="sub">These come when you do both things often.</p><div class="grid">${D.mixes.map(k => `<div class="card" data-g><h4>${esc(k.name)}</h4><p>${esc(k.say)}</p><p class="from">${k.of.map(esc).join("<br>")}</p></div>`).join("")}</div></section>
<section id="kinds" data-w><h2>Kinds of weapon</h2><p class="sub">Every handgun you use teaches your hands all handguns. What you learn here works with each weapon of that kind, also with one you never held before.</p><div class="grid">${D.kinds.map(k => `<div class="card" data-g><h4>${esc(k.name[0].toUpperCase() + k.name.slice(1))}</h4><p class="how">${k.guns.map(esc).join(", ")}</p><ul>${k.list.map(skill).join("")}</ul></div>`).join("")}</div></section>
<section id="weapons"><h2>Weapons</h2><p class="sub">Use one a lot and it changes in your hands: the skills under each weapon come one after another.</p>
${kinds.map(([n, s, is]) => [n, s, D.arms.filter(is)]).filter(k => k[2].length).map(([n, s, L]) => `<section data-w><h3>${n} (${L.length})</h3>${s ? `<p class="sub" style="margin-bottom:12px">${s}</p>` : ""}<div class="grid">${L.map(arm).join("")}</div></section>`).join("")}</section>
<p id="none" class="sub" hidden>Nothing here has that word in it.</p></main><script>
const q=document.getElementById("q");q.addEventListener("input",()=>{const w=q.value.trim().toLowerCase();let any=0;document.querySelectorAll("[data-g]").forEach(e=>{e.hidden=!!w&&!e.textContent.toLowerCase().includes(w);any+=!e.hidden});document.querySelectorAll("[data-w]").forEach(e=>e.hidden=!e.querySelector("[data-g]:not([hidden])"));document.getElementById("none").hidden=any>0});
</script></body></html>`; // prettier-ignore
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage(); // prettier-ignore
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html") + "#place-arena");
  const out = process.argv[2];
  fs.writeFileSync(out, page(await p.evaluate(gather)));
  await b.close();
  console.log(out, fs.statSync(out).size, "bytes");
})();
