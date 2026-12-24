// The Scrap Tail's tests and pictures (51, 52, 53). NODE_PATH=$(npm root -g) node drift-next/tools/tail.js
//   plans [N]                 in node: N seeds of every hull: goal reachable, locks solvable both ways, no overlap, no repeats, how different runs are
//   map OUT.svg [seeds] [hulls]   plans side by side from above, as SVG (and PNG if a browser is there)
//   build [seeds] [hulls]     in the browser: really built, walked by flood fill from the lock to everything, errors, time of each step
//   shots OUT seed,hull[,deck[,trouble]] ...   first-person pictures, one a room (--max N)
//   play seed,hull[,trouble[,force]] ...   a hand plays it: keys, doors, crawlways, the lift, a save (force: without keys)
//   why SEED HULL [deck] [door]   what stands where, for a fault of `build`; without a door a map
const fs = require("fs"), path = require("path"), vm = require("vm"); // prettier-ignore
const ROOT = path.resolve(__dirname, ".."), why = process.argv.includes("--why"), args = process.argv.slice(2).filter(a => a !== "--why"), what = args.shift() || "plans"; // prettier-ignore
const HULLS = ["hauler", "crank", "choir", "green", "lockup", "lamp"];
// the generator by itself, with whatever content there is
function tailNode() {
  const page = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), all = [...page.matchAll(/script src="([^"]+)"/g)].map(m => m[1]); // prettier-ignore
  const files = ["js/01-math.js", "js/04-world.js", "js/05-kit.js", "js/27-ledger.js", ...all.filter(f => /js\/5[0-36]-tail|content\/tail\//.test(f))];
  const pre = "const gl = null; const document = { getElementById: () => null, addEventListener() {} }; const window = globalThis; const location = { hash: '' }; function addEventListener() {}\n const addLife = () => 0, addPlaceSteps = () => 0, addThing = () => 0, SFX = {}, SFX_TUNED = {}, SFX_DARK = {}, SFX_WET = {}, SFX_TRIM = {}, WALK = {}, FOLK = {}, BROUGHT = {}, MODELS = {}, HOLDS = {};\n";
  const post = "globalThis.X = { TAIL, TAILP, tailRunMake, tailFaults, tailSolve, tailKind, tailKept, tailRnd, LEDGER, fill: typeof tailFill === 'function' ? tailFill : null };";
  const box = { console, performance, Math, setTimeout };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(pre, box);
  for (const f of files)
    if (fs.existsSync(path.join(ROOT, f)))
      try {
        vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), box, { filename: f });
      } catch (e) {
        console.log(`(${f}: ${e.message}: what comes after it in that file is missing here)`);
      }
  vm.runInContext(post, box);
  return box.X;
}
const hullsAsked = (X, s) => (s ? s.split(",") : HULLS.filter(h => X.TAIL.hulls[h]));
// how alike two decks are: the floor both cover, laid at the lock, over the floor either covers (0 to 1)
function tailAlike(a, b) {
  const cells = D => {
    const s = new Set();
    for (const q of D.rooms) for (let x = Math.floor(q.x0); x < q.x1; x++) for (let z = Math.floor(q.z0); z < q.z1; z++) s.add(x * 1000 + z);
    return s;
  };
  const p = cells(a), q = cells(b); // prettier-ignore
  let n = 0;
  for (const c of p) if (q.has(c)) n++;
  return n / (p.size + q.size - n);
}
// ---------- plans ----------
function plans(N) {
  const X = tailNode();
  let bad = 0;
  for (const h of hullsAsked(X, args[1])) {
    Object.assign(X.TAILP, { tries: 0, why: {} });
    const S = { rooms: 0, doors: 0, main: 0, locks: 0, crawl: 0, loops: 0, plain: 0, decks: 0, like: 0, likeMost: 0, kinds: 0, same: 0 }, t0 = Date.now(), wrong = {}, few = [99, 0], shape = new Set(); // prettier-ignore
    let last = null;
    for (let s = 1; s <= N; s++) {
      let run;
      try {
        run = X.tailRunMake(s * 7919 + 13, { hull: h, reach: s % 3 });
      } catch (e) {
        bad++;
        wrong[e.message.slice(0, 40).replace(/\d+/g, "N")] = (wrong[e.message.slice(0, 40).replace(/\d+/g, "N")] || 0) + 1;
        if (!plans.told) ((plans.told = 1), console.log(e.stack.slice(0, 600)));
        continue;
      }
      for (const D of run.decks) {
        for (const f of X.tailFaults(D)) (bad++, (wrong[f.split(" ")[0]] = (wrong[f.split(" ")[0]] || 0) + 1));
        for (const id of D.locks) { const d = D.doors.find(d => d.id === id); if (!d.lock.other || (!d.lock.key && d.lock.by !== "jam")) (bad++, (wrong.oneanswer = (wrong.oneanswer || 0) + 1)); } // prettier-ignore
        const walk = D.rooms.filter(q => q.role !== "duct");
        S.decks++;
        S.thin = (S.thin || 0) + walk.filter(q => !q.air).length / walk.length, S.foes = (S.foes || 0) + D.rooms.flatMap(q => q.put).filter(p => p.what === "foe").length, S.keys = (S.keys || 0) + D.rooms.flatMap(q => q.put).filter(p => p.what === "bottle").length; // prettier-ignore
        S.rooms += walk.length;
        S.plain += walk.filter(q => q.kind.startsWith("plain-") && q.role !== "way").length;
        few[0] = Math.min(few[0], walk.length), few[1] = Math.max(few[1], walk.length); // prettier-ignore
        S.doors += D.doors.length;
        S.main += D.main.length;
        S.locks += D.locks.length;
        S.crawl += D.doors.filter(d => d.kind === "crawl" && d.crawlOf).length;
        S.loops += D.doors.length - D.rooms.length + 1;
        shape.add(D.main.map(id => D.rooms.find(q => q.id === id).role[0]).join("") + D.locks.length + walk.length);
      }
      if (last) {
        const like = tailAlike(last, run.decks[0]);
        S.like += like;
        S.likeMost = Math.max(S.likeMost, like);
      }
      last = run.decks[0];
      // the same seed is the same ship
      if (s % 50 === 0 && JSON.stringify(X.tailRunMake(s * 7919 + 13, { hull: h, reach: s % 3 })) !== JSON.stringify(run)) S.same++;
    }
    const n = S.decks || 1, f = v => (v / n).toFixed(1); // prettier-ignore
    console.log(`${h}: ${S.decks} decks, rooms ${f(S.rooms)} (${few}), of them plain ${f(S.plain)}, doors ${f(S.doors)}, loops ${f(S.loops)}, way in ${f(S.main)}, locks ${f(S.locks)}, crawlways ${f(S.crawl)}; tries ${(X.TAILP.tries / n).toFixed(1)}, ${((Date.now() - t0) / N).toFixed(1)} ms a run`);
    console.log(`   neighbours share ${((S.like / N) * 100).toFixed(0)}% of their floor (most ${(S.likeMost * 100).toFixed(0)}%), ${shape.size} different orders in ${S.decks}; without air ${((S.thin / n) * 100).toFixed(0)}% of the rooms, bottles ${f(S.keys)}, foes ${f(S.foes)}; changed on a second making: ${S.same}; faults ${JSON.stringify(wrong)}`);
    if (why) console.log("  ", JSON.stringify(X.TAILP.why));
    bad += S.same;
  }
  console.log(bad ? `${bad} FAULTS` : "all sound");
  process.exitCode = bad ? 1 : 0;
}
// ---------- the map ----------
const TINT = { entry: "#6f8f6a", way: "#4a4e5c", side: "#6b5a49", rest: "#4c7480", heart: "#8a3f35", goal: "#c98a35", hall: "#77573d", set: "#6d4a78", duct: "#2d3038" };
function deckSvg(D, title, S) {
  const [x0, z0, x1, z1] = D.bounds, u = v => ((v - x0 + 1) * S).toFixed(1), w = v => ((v - z0 + 2.4) * S).toFixed(1), out = []; // prettier-ignore
  const main = new Set(D.main);
  for (const q of D.rooms) {
    out.push(`<rect x="${u(q.x0)}" y="${w(q.z0)}" width="${((q.x1 - q.x0) * S).toFixed(1)}" height="${((q.z1 - q.z0) * S).toFixed(1)}" fill="${TINT[q.role] || "#555"}" stroke="${main.has(q.id) ? "#ffcf7a" : "#1a1c24"}" stroke-width="1.4"/>`);
    if (!q.air) out.push(`<rect x="${u(q.x0)}" y="${w(q.z0)}" width="${((q.x1 - q.x0) * S).toFixed(1)}" height="${((q.z1 - q.z0) * S).toFixed(1)}" fill="#7fb4ff" fill-opacity=".22"/>`);
    if (q.role !== "duct") out.push(`<text x="${u((q.x0 + q.x1) / 2)}" y="${w((q.z0 + q.z1) / 2)}" font-size="${S * 0.85}" text-anchor="middle" fill="#fff" fill-opacity=".85">${q.kind.replace("plain-", "·")} ${q.dist}</text>`);
    const marks = { beat: "B", aside: "a", kit: "K", key: "⚿", foe: "✕", loot: "$", bottle: "o", cut: "✂", person: "P" };
    out.push(`<text x="${u((q.x0 + q.x1) / 2)}" y="${w((q.z0 + q.z1) / 2 + 1.1)}" font-size="${S * 0.95}" text-anchor="middle" fill="#ffd98a">${q.put.map(p => marks[p.what] || "?").join(" ")}</text>`);
  }
  for (const d of D.doors) {
    const c = d.lock ? (d.lock.by === "far" ? "#59d0ff" : "#ff5a3c") : d.kind === "crawl" ? "#8cff9a" : d.kind === "gate" ? "#e0e0ff" : "#e8d9b8", h = d.w / 2; // prettier-ignore
    out.push(d.ax ? `<rect x="${u(d.line - 0.35)}" y="${w(d.at - h)}" width="${0.7 * S}" height="${d.w * S}" fill="${c}"/>` : `<rect x="${u(d.at - h)}" y="${w(d.line - 0.35)}" width="${d.w * S}" height="${0.7 * S}" fill="${c}"/>`);
  }
  out.push(`<rect x="${u(-3)}" y="${w(-1.5)}" width="${3 * S}" height="${3 * S}" fill="none" stroke="#9fe0a0"/>`);
  if (D.link) out.push(`<rect x="${u(D.link.x)}" y="${w(D.link.z - 1.5)}" width="${3 * S}" height="${3 * S}" fill="none" stroke="#ffcf7a"/>`);
  out.push(`<text x="4" y="${S * 1.3}" font-size="${S * 1.2}" fill="#cfc8bb">${title}</text>`);
  return { w: (x1 - x0 + 2) * S, h: (z1 - z0 + 3.4) * S, s: out.join("") };
}
async function map(out) {
  const X = tailNode(), seeds = (args[1] || "1,2,3,4").split(",").map(Number), rows = [], S = 7; // prettier-ignore
  for (const h of hullsAsked(X, args[2])) rows.push(seeds.flatMap(s => { const r = X.tailRunMake(s, { hull: h, ...(args[3] && { reach: +args[3] }) }); if (X.fill) X.fill(r); return r.decks.map(D => deckSvg(D, `${h} ${s}.${D.n} ${r.troubles.join("+")}`, S)); })); // prettier-ignore
  let y = 0, wide = 0, body = ""; // prettier-ignore
  for (const row of rows) {
    let x = 0;
    for (const d of row) ((body += `<g transform="translate(${x},${y})">${d.s}</g>`), (x += d.w + 12));
    y += Math.max(...row.map(d => d.h)) + 12;
    wide = Math.max(wide, x);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${y}" font-family="monospace"><rect width="100%" height="100%" fill="#0d0f16"/>${body}</svg>`;
  fs.writeFileSync(out, svg);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.ceil(wide), height: Math.ceil(y) } }); // prettier-ignore
  await p.setContent(`<body style="margin:0">${svg}</body>`);
  await p.screenshot({ path: out.replace(/\.svg$/, ".png") });
  await b.close();
}
// ---------- the browser ----------
async function open() {
  const { chromium } = require("playwright"),
    b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.errs = [];
  p.on("pageerror", e => p.errs.push("ERR " + e.message + " " + (e.stack || "").split("\n")[1]));
  p.on("console", m => ["error", "warning"].includes(m.type()) && !/GL Driver/.test(m.text()) && p.errs.push(m.text().slice(0, 500)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.join(ROOT, "index.html"));
  return [b, p];
}
// in the page: make a deck, walk it on the real solids. Returns what is wrong and how long the steps took
const walkIn = ([seed, hull, deck, troubles, reach, slow]) => {
  const run = tailRunMake(seed, { hull, reach, ...(deck ? { decks: deck + 1 } : {}), ...(troubles ? { troubles } : {}) });
  if (typeof tailFill === "function") tailFill(run);
  TAIL.run = run;
  const T = [], id = tailFreePlace(); // prettier-ignore
  // the time of every step, as worldMake would do it
  TAIL.asked[id] = { run, deck: deck || 0 };
  const gen = tailMake(id), t00 = performance.now(); // prettier-ignore
  let r, worst = 0, n = 0, over = 0, where = ""; // prettier-ignore
  const near = () => { const W = TAIL.made[id]; if (!W) return ""; const k = Object.keys(W.kits); return k.length + "/" + (W.plan.rooms.find(q => W.kits[q.id] && !W.kits[q.id].r.lamps.length) || {}).kind; }; // prettier-ignore
  do { const t0 = performance.now(); r = gen.next(); const t = performance.now() - t0; n++; if (t > 2.5) (over++, T.push([+t.toFixed(1), near()])); worst = Math.max(worst, t); } while (!r.done); // prettier-ignore
  const made = performance.now() - t00;
  tailGo(run, deck || 0);
  const W = TAIL.W, bad = [], P = PLACE; // prettier-ignore
  document.getElementById("start").hidden = true;
  const boxes = P.rooms.reduce((s, q) => s + q.list.length, 0), lamps = P.rooms.reduce((s, q) => s + q.lamps.length, 0); // prettier-ignore
  // ---- flood: a body of 0.28 on a net of 12.5 cm, over real solids; movers of doors and plates do not count (they open) ----
  const [x0, z0, x1, z1] = W.plan.bounds, C = 0.125, nx = Math.ceil((x1 - x0) / C), nz = Math.ceil((z1 - z0) / C), ok = new Int8Array(nx * nz).fill(-1), q = new Int32Array(nx * nz); // prettier-ignore
  const still = (x, z, u, v, top) => { const L = SOLID.still.get(Math.floor(u / 2) * 4096 + Math.floor(v / 2)) || []; for (const s of L) if (s[4] > 0.3 && s[1] < top && len2(x - clamp(x, s[0], s[3]), z - clamp(z, s[2], s[5])) < 0.27) return true; return false; }; // prettier-ignore
  const out = (x, z) => (Math.abs(x + 3.25) < 0.2 && Math.abs(z) < 1) || (W.plan.link && Math.abs(x - W.plan.link.x - 3.25) < 0.2 && Math.abs(z - W.plan.link.z) < 1); // (doors that lead away)
  const lows = [...W.plan.rooms.filter(r => r.role === "duct").map(r => [r.x0 - 0.5, r.z0 - 0.5, r.x1 + 0.5, r.z1 + 0.5]), ...W.plan.doors.filter(d => d.kind === "crawl" || d.kind === "duct").map(d => (d.ax ? [d.line - 0.7, d.at - 0.7, d.line + 0.7, d.at + 0.7] : [d.at - 0.7, d.line - 0.7, d.at + 0.7, d.line + 0.7]))], lowAt = (x, z) => lows.some(v => x > v[0] && x < v[2] && z > v[1] && z < v[3]); // prettier-ignore
  const free = (i, j) => { const c = j * nx + i; if (ok[c] < 0) { const x = x0 + (i + 0.5) * C, z = z0 + (j + 0.5) * C; let b = out(x, z); for (const [a, e] of [[0, 0], [0.27, 0], [-0.27, 0], [0, 0.27], [0, -0.27]]) b ||= still(x, z, x + a, z + e, lowAt(x, z) ? 1.05 : 1.72); ok[c] = b ? 0 : 1; } return ok[c]; }; // prettier-ignore
  for (const k in W.doors) if (W.doors[k].stop) W.doors[k].stop(false, true);
  const cell = (x, z) => [Math.floor((x - x0) / C), Math.floor((z - z0) / C)], seen = new Uint8Array(nx * nz); // prettier-ignore
  let a = 0, e = 0; const [i0, j0] = cell(-1.5, 0); q[e++] = j0 * nx + i0; seen[q[0]] = 1; // prettier-ignore
  while (a < e) { const c = q[a++], i = c % nx, j = (c / nx) | 0; for (const [u, v] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (u >= 0 && v >= 0 && u < nx && v < nz && !seen[v * nx + u] && free(u, v)) ((seen[v * nx + u] = 1), (q[e++] = v * nx + u)); } // prettier-ignore
  const at = (x, z, r) => { const m = Math.ceil(r / C), [i, j] = cell(x, z); for (let u = -m; u <= m; u++) for (let v = -m; v <= m; v++) if (i + u >= 0 && j + v >= 0 && i + u < nx && j + v < nz && seen[(j + v) * nx + i + u]) return true; return false; }; // prettier-ignore
  for (const r of W.plan.rooms) for (const d of W.kits[r.id].doors) if (!at(d.inX, d.inZ, r.role === "duct" ? 0.7 : 0.3)) bad.push(`${r.kind} ${r.id}: door ${d.door.id} shut in by furniture`);
  for (const r of W.plan.rooms) for (const p of r.put) if (/beat|key/.test(p.what) && !p.spot) bad.push(`${p.what} ${p.id} in ${r.kind} has no spot${r.torn ? " (torn)" : ""}`);
  for (const r of W.plan.rooms) for (const p of r.put) if (p.spot && !at(p.spot[0], p.spot[1], 1.6)) bad.push(`${p.what} ${p.id} in ${r.kind} out of reach`);
  // floor under every open spot, no hole you can fall in
  let holes = 0;
  for (let k = 0; k < e; k += 23) { const i = q[k] % nx, j = (q[k] / nx) | 0; if (!standFloor(x0 + (i + 0.5) * C, z0 + (j + 0.5) * C)) holes++; } // prettier-ignore
  function standFloor(x, z) { const L = SOLID.still.get(Math.floor(x / 2) * 4096 + Math.floor(z / 2)) || []; return L.some(s => s[4] > -0.06 && s[4] < 0.31 && len2(x - clamp(x, s[0], s[3]), z - clamp(z, s[2], s[5])) < 0.3); } // prettier-ignore
  if (holes) bad.push(holes + " spots without a floor");
  // light: how much falls on the middle of each room
  const dark = W.plan.rooms.filter(r => r.role !== "duct" && lightAt((r.x0 + r.x1) / 2, 1.1, (r.z0 + r.z1) / 2) < 0.03).map(r => r.kind);
  return { ship: run.ship, rooms: W.plan.rooms.length, made: Math.round(made), steps: n, map: slow === 2 ? Array.from({ length: Math.ceil(nz / 4) }, (_, j) => Array.from({ length: Math.ceil(nx / 3) }, (_, i) => { const c = Math.min(nz - 1, j * 4 + 2) * nx + Math.min(nx - 1, i * 3 + 1); return seen[c] ? "." : ok[c] === 0 ? "#" : " "; }).join("")).join("\n") : 0, worst: +worst.toFixed(1), over, slow: slow ? T.sort((a, b) => b[0] - a[0]).slice(0, 5) : 0, boxes, lamps, dark, bad };
};
async function build() {
  const seeds = (args[0] || "1,2").split(",").map(Number), [b, p] = await open(); // prettier-ignore
  const hulls = args[1] ? args[1].split(",") : HULLS;
  let bad = 0;
  for (const h of hulls)
    for (const s of seeds) {
      const deck = +(args[2] || 0), r = await p.evaluate(walkIn, [s, h, deck, args[3] && !args[3].startsWith("-") ? args[3].split("+") : null, s % 3, args.includes("--slow")]).catch(e => ({ bad: [e.message.slice(0, 700)] })); // prettier-ignore
      bad += r.bad.length + p.errs.length;
      console.log(`${h} ${s}: ${JSON.stringify(r)}`);
      for (const e of p.errs.splice(0)) console.log("   " + e);
    }
  await b.close();
  console.log(bad ? `${bad} FAULTS` : "all stand");
  process.exitCode = bad ? 1 : 0;
}
// what stands round the doors that are shut in: node tools/tail.js why seed hull
async function shutIn() {
  const [b, p] = await open();
  const made = await p.evaluate(walkIn, [+args[0], args[1], +(args[2] || 0), null, +args[0] % 3, 2]);
  if (!args[3]) console.log(made.map, made.bad);
  console.log(await p.evaluate(want => {
    const W = TAIL.W, out = [];
    for (const r of W.plan.rooms) { for (const d of W.kits[r.id].doors) { if (want && want !== d.door.id) continue; out.push(`${r.kind} ${r.id} ${d.door.id} ${d.door.kind} in ${d.inX.toFixed(2)},${d.inZ.toFixed(2)}: ` + [...new Set([[d.inX, d.inZ], [d.x, d.z]].flatMap(v => (SOLID.still.get(Math.floor(v[0] / 2) * 4096 + Math.floor(v[1] / 2)) || []).filter(s => s[4] > 0.3 && s[1] < 1.75 && len2(v[0] - clamp(v[0], s[0], s[3]), v[1] - clamp(v[1], s[2], s[5])) < 0.6)))].map(s => "[" + s.slice(0, 6).map(v => (+v).toFixed(2)) + "]").join(" ")); } if (want) out.push(...r.put.map(p => `${r.kind} ${r.id} ${p.what} ${p.id} ${p.spot && p.spot.map(v => v.toFixed(2))} room ${[r.x0, r.z0, r.x1, r.z1]}: ` + (p.spot ? (SOLID.still.get(Math.floor(p.spot[0] / 2) * 4096 + Math.floor(p.spot[1] / 2)) || []).filter(s => s[4] > 0.3 && s[1] < 1.05).map(s => "[" + s.slice(0, 6).map(v => (+v).toFixed(2)) + "]").join(" ") : ""))); }
    return out.join("\n");
  }, args[3]));
  await b.close();
}
async function shots() {
  const max = args.includes("--max") ? +args.splice(args.indexOf("--max"), 2)[1] : 6, out = args.shift(), [b, p] = await open(); // prettier-ignore
  for (const a of args) {
    const [seed, hull, deck, tr] = a.split(",");
    console.log(a, JSON.stringify(await p.evaluate(walkIn, [+seed, hull, +(deck || 0), tr ? tr.split("+") : null, +seed % 3])));
    const spots = await p.evaluate(n => {
      const W = TAIL.W, hot = W.plan.rooms.filter(q => q.live || q.burst || q.torn || q.cold), list = hot.length ? hot : W.plan.rooms.filter(q => q.role !== "duct"), out = []; // prettier-ignore
      for (const q of list) {
        // from a corner of its floor that is free, or from a door, looking to the far side
        const d = W.kits[q.id].doors[0], x = (q.x0 + q.x1) / 2, z = (q.z0 + q.z1) / 2; // prettier-ignore
        const T = q.torn, hx = T && (T.side === "W" ? q.x0 : T.side === "E" ? q.x1 : T.at), hz = T && (T.side === "N" ? q.z0 : T.side === "S" ? q.z1 : T.at); // prettier-ignore
        out.push([d.x + (d.inX - d.x) * 0.55, d.z + (d.inZ - d.z) * 0.55, T ? Math.atan2(hz - d.z, hx - d.x) : Math.atan2(z - d.z, x - d.x), q.kind, q.id]);
      }
      return out.slice(0, n);
    }, max);
    let i = 0;
    for (const s of spots) {
      const url = await p.evaluate(v => {
        bodyPlace(v[0], v[1], v[2]);
        BODY.pitch = -0.06;
        PLAYING = UI.playing = true;
        const W = TAIL.W, q = W.plan.rooms.find(q => q.id === v[4]);
        // (until its trouble is at its worst)
        const now = () => (q.live ? W.shocks.some(L => L.q === q && L.bands.some(b => b.lit === 1) && L.bands.some(b => b.lit === 2)) : q.burst ? W.jets.some(G => G.q === q && G.jets.some(j => j.thick > 0.9)) : q.torn ? W.holes.some(h => h.q === q && h.k > 0.9) : true);
        for (let i = 0; i < 25 || (i < 500 && !now()); i++) (tick(1 / 60), bodyPlace(v[0], v[1], v[2]), (FIGHT.hp = 5));
        BODY.pitch = -0.06;
        drawNow();
        drawNow();
        return cv.toDataURL("image/png");
      }, s);
      fs.writeFileSync(`${out}-${hull}${seed}-${i}-${s[3]}.png`, Buffer.from(url.split(",")[1], "base64"));
      i++;
    }
    for (const e of p.errs.splice(0)) console.log("   " + e);
  }
  await b.close();
}
// ---------- a hand plays it: every door opened the way a player would (key, crank, bolt, plate, force), walked through on foot, keys and bottles taken, the lift down and up again, a save and a load ----------
const playIn = ([seed, hull, troubles, force]) => {
  const run = tailRunMake(seed, { hull, reach: 1, decks: 2, ...(troubles && { troubles }) }), log = [], said = {}, late = {}; // prettier-ignore
  tailFill(run);
  tailGo(run, 0);
  document.getElementById("start").hidden = true;
  PLAYING = UI.playing = true;
  let worst = 0, n = 0, slow = 0; // prettier-ignore
  const step = k => { if (TAIL.W && TAIL.W.ice) TAIL.W.ice.length = 0; for (let i = 0; i < k; i++) { const t0 = performance.now(); tick(1 / 60); const t = performance.now() - t0; n++; if (t > 6) (slow++, (late[`${PLACE.id} t${(TAIL.W ? TAIL.W.t : 0).toFixed(1)}${WORLD.next ? " making" : ""}`] = Math.max(+t.toFixed(0), late[`${PLACE.id} t${(TAIL.W ? TAIL.W.t : 0).toFixed(1)}${WORLD.next ? " making" : ""}`] || 0))); worst = Math.max(worst, t); FIGHT.hp = FIGHT.max; FIGHT.down = 0; TAIL.air.left = 300; TAIL.air.warm = 1; for (const f of FOES.list) f.off = true; } }; // prettier-ignore
  const until = (fn, secs) => { for (let i = 0; i < secs * 10; i++) { if (fn()) return true; step(6); } return !!fn(); }; // prettier-ignore
  const deck = () => {
    until(() => TAIL.W && TAIL.W.navOk && PLACE.tailW === TAIL.W, 20) || log.push("no net for the others");
    const W = TAIL.W, P = W.plan, seen = new Set([P.entry]), tried = {}; // prettier-ignore
    const useAt = at => PLACE.uses.filter(u => { const a = val(u.at); return a && len2(a[0] - at[0], a[2] - at[1]) < 0.6 && u.say && u.say(); }); // prettier-ignore
    const grab = q => { for (const p of q.put) if ((p.what === "key" || p.what === "bottle") && !tailIsDone("put:" + p.id)) { if (!p.spot) { log.push(`${p.what} ${p.id} lies nowhere`); continue; } bodyPlace(p.spot[0] + Math.cos(p.spot[2]) * 0.8, p.spot[1] + Math.sin(p.spot[2]) * 0.8, p.spot[2] + Math.PI); step(4); const u = useAt(p.spot).find(u => /take/i.test(u.say())); if (!u) log.push(`${p.what} ${p.id} in ${q.kind}: nothing to take`); else { u.go(); step(90); if (p.what === "key" && !(run.keys || {})[p.id]) log.push(`key ${p.id} not in hand`); } } }; // prettier-ignore
    grab(P.rooms.find(q => q.id === P.entry));
    for (let round = 0; round < 40; round++) {
      let news = false;
      for (const d of P.doors) {
        const from = seen.has(d.a) && !seen.has(d.b) ? d.a : seen.has(d.b) && !seen.has(d.a) ? d.b : null;
        if (!from || tried[d.id + from] === seen.size) continue;
        tried[d.id + from] = seen.size;
        const to = from === d.a ? d.b : d.a, D = W.doors[d.id], k = W.kits[from].doors.find(v => v.door === d || v.door.id === d.id), far = W.kits[to].doors.find(v => v.door.id === d.id); // prettier-ignore
        const yaw = Math.atan2(far.inZ - k.inZ, far.inX - k.inX), by = D.lock && D.lock.by, side = P.rooms.find(q => q.id === from); // prettier-ignore
        if (D.lock && by === "far" && D.near === from) continue; // (from here it is bolted)
        if (D.lock && !force && by !== "far" && by !== "jam" && !tailHasKey(D)) continue;
        if (D.lock && force && by === "gate") continue;
        bodyPlace(k.inX - Math.cos(yaw) * 0.1, k.inZ - Math.sin(yaw) * 0.1, yaw);
        step(10);
        const u = PLACE.uses.find(u => u.tail === D || u.door === D);
        if (D.lock || (D.m && !(D.m.open > 0.9 || D.m.aside))) {
          if (!u) { log.push(`door ${d.id} (${d.kind}) has no use`); continue; } // prettier-ignore
          if (D.lock) {
            const w = force && by !== "far" && by !== "jam" ? u.say2() : u.say();
            said[w] = (said[w] || 0) + 1;
            force && by !== "far" && by !== "jam" ? u.go2() : u.go();
            until(() => !D.lock, 9) || log.push(`door ${d.id} ${by} does not give (${w})`);
          }
          if (D.m && !(D.m.want || D.m.open > 0.9 || D.m.aside)) { const w = u.say(); said[w] = (said[w] || 0) + 1; u.go(); }
          until(() => D.m.open > 0.95 || D.m.aside, 6) || log.push(`door ${d.id} ${d.kind} does not open (${D.m.open}, ${u.say()})`);
        }
        KEYS.KeyC = d.kind === "crawl" || d.kind === "duct" || side.role === "duct";
        bodyPlace(k.inX - Math.cos(yaw) * 0.1, k.inZ - Math.sin(yaw) * 0.1, yaw);
        step(20);
        KEYS.KeyW = true;
        // (a long way round for low ones)
        const over = () => (d.ax ? (BODY.x - d.line) * Math.cos(yaw) : (BODY.z - d.line) * Math.sin(yaw)) > 0.45;
        // (a hand steers: to the middle of the way, then on)
        BODY.vx = BODY.vz = 0;
        for (let i = 0; i < 260 && !over(); i++) { const back = (d.ax ? (d.line - BODY.x) * Math.cos(yaw) : (d.line - BODY.z) * Math.sin(yaw)) > 0.5, to = back ? [d.ax ? d.line - Math.cos(yaw) * 0.35 : d.at, d.ax ? d.at : d.line - Math.sin(yaw) * 0.35] : [far.inX, far.inZ]; if (i % 60 === 59) (bodyPlace(k.inX, k.inZ, yaw), (BODY.vx = BODY.vz = 0)); BODY.yaw = Math.atan2(to[1] - BODY.z, to[0] - BODY.x); step(4); } // prettier-ignore
        KEYS.KeyW = false;
        // (something of the hull's own hangs in the way: a shutter, growth. A hand sees to it)
        for (let t = 0; t < 8 && !over(); t++) {
          const w = PLACE.uses.find(u => { const a = val(u.at); return a && u !== PLACE.uses.find(v => v.tail === D) && len2(a[0] - BODY.x, a[2] - BODY.z) < 2 && u.say && /shutter|tear|cut|pull|push|lift|roll|burn/i.test(u.say() || "") && !/^look/i.test(u.say()); });
          if (!w) break;
          said[w.say()] = (said[w.say()] || 0) + 1;
          w.go();
          step(40);
          if (/pull|tear/i.test(w.say() || "")) continue;
          step(120);
          KEYS.KeyW = true;
          for (let i = 0; i < 100 && !over(); i++) { BODY.yaw = Math.atan2(far.inZ - BODY.z, far.inX - BODY.x); step(4); } // prettier-ignore
          KEYS.KeyW = false;
        }
        KEYS.KeyC = false;
        if (!over()) { log.push(`cannot walk through ${d.id} (${d.kind}${by ? ", " + by : ""}) from ${side.kind} to ${P.rooms.find(q => q.id === to).kind}: ${(d.ax ? BODY.x - k.inX : BODY.z - k.inZ).toFixed(2)} ${(d.ax ? BODY.z - d.at : BODY.x - d.at).toFixed(2)}`); continue; } // prettier-ignore
        seen.add(to);
        grab(P.rooms.find(q => q.id === to));
        news = true;
      }
      if (!news && !P.doors.some(d => seen.has(d.a) !== seen.has(d.b) && tried[d.id + (seen.has(d.a) ? d.a : d.b)] !== seen.size)) break;
    }
    for (const q of P.rooms) if (!seen.has(q.id)) log.push(`never came into ${q.kind} ${q.id}`);
    return { rooms: seen.size, open: Object.values(W.doors).filter(D => !D.lock).length };
  };
  const ride = (d, cab, n) => {
    const at = d.at || [0, 0, 0];
    bodyPlace(cab[0], cab[1], 0);
    step(20);
    const u = PLACE.uses.find(u => u.say && /deck/.test(u.say() || ""));
    if (!u) return log.push("no lift to deck " + n);
    u.go();
    until(() => TAIL.deck === n && TAIL.W.n === n, 25) || log.push(`the lift never came to deck ${n}: ${JSON.stringify([WORLD.next && WORLD.next.id, PLACE.id, LOCK.on])}`);
  };
  const one = deck(), P0 = TAIL.W.plan, taken = Object.keys(run.done).length; // prettier-ignore
  GUN.load.tack = 3;
  let two = null;
  if (P0.link) {
    ride(TAIL.W.place.doors.down1, [P0.link.x + 1.5, P0.link.z], 1);
    step(30);
    if (GUN.load.tack !== 3) log.push("the gun was filled by the lift: " + GUN.load.tack);
    two = deck();
    ride(TAIL.W.place.doors.up0, [-1.5, 0], 0);
    step(30);
    const W = TAIL.W, shut = Object.values(W.doors).filter(D => !D.lock).length; // prettier-ignore
    if (TAIL.deck === 0 && shut < one.open) log.push(`doors locked again after coming back: ${one.open} open, now ${shut}`);
  } else log.push("no second deck");
  // a save in the middle, and back
  const kept = JSON.parse(JSON.stringify(tailKept())), was = TAIL.W.n; // prettier-ignore
  if (!kept.now || !kept.now.run) log.push("nothing in the save");
  else {
    TAIL.run = null, TAIL.asked.tailA = TAIL.asked.tailB = undefined; // prettier-ignore
    tailKept().now = kept.now;
    placeStart(PLACE.id === "tailA" ? "tailB" : "tailA");
    step(60);
    if (!TAIL.W || TAIL.W.n !== was || Object.values(TAIL.W.doors).filter(D => !D.lock).length < one.open) log.push("the save lost something: deck " + (TAIL.W && TAIL.W.n) + " doors " + Object.values(TAIL.W.doors).filter(D => !D.lock).length + "/" + one.open);
    if (GUN.load.tack !== 3) log.push("the save filled the gun: " + GUN.load.tack);
  }
  return { ship: run.ship, troubles: run.troubles, one, two, said, frames: n, slow, late, worst: +worst.toFixed(1), log };
};
async function play() {
  const [b, p] = await open();
  let bad = 0;
  for (const a of args.length ? args : ["1,hauler", "2,crank", "3,choir"]) {
    const [seed, hull, tr, force] = a.split(","), r = await p.evaluate(playIn, [+seed, hull, tr ? tr.split("+").filter(t => t !== "none") : null, force === "force"]).catch(e => ({ log: [e.message.slice(0, 900)] })); // prettier-ignore
    bad += r.log.length + p.errs.length;
    console.log(a, JSON.stringify(r));
    for (const e of p.errs.splice(0)) console.log("   " + e);
  }
  await b.close();
  console.log(bad ? bad + " FAULTS" : "it plays");
  process.exitCode = bad ? 1 : 0;
}
(async () => {
  if (what === "plans") plans(+args[0] || 1000);
  else if (what === "map") await map(args[0] || "/tmp/tail.svg");
  else if (what === "build") await build();
  else if (what === "why") await shutIn();
  else if (what === "shots") await shots();
  else if (what === "play") await play();
})();
