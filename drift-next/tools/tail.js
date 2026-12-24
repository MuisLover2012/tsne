// The Scrap Tail's tests and pictures (51, 52, 53). NODE_PATH=$(npm root -g) node drift-next/tools/tail.js
//   plans [N]                 in node: N seeds of every hull: goal reachable, locks solvable both ways, no overlap, no repeats, how different runs are
//   map OUT.svg [seeds] [hulls]   plans side by side from above, as SVG (and PNG if a browser is there)
//   build [seeds] [hulls]     in the browser: really built, walked by flood fill from the lock to everything, errors, time of each step
//                             (WISH='{"size":"small","tale":null}' before it asks for more: size, shape, tale, company)
//   shots OUT seed,hull[,deck[,trouble]] ...   first-person pictures, one a room (--max N)
//   views OUT seed,hull[,company] ...   pictures of the hull's dangers, still and in motion; with a company: the cup, the door and who is behind it
//   (build and play: hauler+crank for a wreck made of two ships)
//   play seed,hull[,trouble[,force]] ...   a hand plays it: keys, doors, crawlways, the lift, a save (force: without keys)
//   arrive seed,hull ...      the passage from the tug into the deck, frame by frame: how long each frame's own work took, and whose it was (the longest five)
//   slices seed,hull[,deck[,company]] ...   the making of a ship ahead, step by step: the run's plan, the deck, the change-over and the first frames; which steps are the longest, and whose they are
//   danger [seeds] [hulls]    the danger of each hull with somebody alive beside it: that it warns first, hurts them, hurts you, can be used, and what they do about it
//   keeper seed,hull,company[,narrow] ...   somebody behind a locked door (the next ship from that seed that has one): their cup, air, the truth and a lie, the trick, being seen, waiting, the bolt from inside
//   same [N] [hulls]          every seed made twice, with others in between: N plans of every hull in node, and then every hull really built (each box, solid and thing of it), all three ways it can be made
//   why SEED HULL [deck] [door]   what stands where, for a fault of `build`; without a door a map
const fs = require("fs"), path = require("path"), vm = require("vm"); // prettier-ignore
const ROOT = path.resolve(__dirname, ".."), why = process.argv.includes("--why"), args = process.argv.slice(2).filter(a => a !== "--why"), what = args.shift() || "plans"; // prettier-ignore
const HULLS = [...new Set(fs.readdirSync(path.join(ROOT, "content/tail")).flatMap(f => [...fs.readFileSync(path.join(ROOT, "content/tail", f), "utf8").matchAll(/^\s*addHull\("(\w+)"/gm)].map(m => m[1])))]; // (as the game has them)
// the generator by itself, with whatever content there is
function tailNode() {
  const page = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), all = [...page.matchAll(/script src="([^"]+)"/g)].map(m => m[1]); // prettier-ignore
  const files = ["js/01-math.js", "js/04-world.js", "js/05-kit.js", "js/27-ledger.js", ...all.filter(f => /js\/5[0-36]-tail|content\/tail\//.test(f))];
  const pre = "const gl = null; const document = { getElementById: () => null, addEventListener() {} }; const window = globalThis; const location = { hash: '' }; function addEventListener() {}\n const addLife = () => 0, addPlaceSteps = () => 0, addThing = () => 0, SFX = {}, SFX_TUNED = {}, SFX_DARK = {}, SFX_WET = {}, SFX_TRIM = {}, WALK = {}, FOLK = {}, BROUGHT = {}, MODELS = {}, HOLDS = {}, FOE_KINDS = { gunner: { looks: [{}] }, hauler: { looks: [{}] }, drummer: { looks: [{}] }, leader: { looks: [{}] } };\n";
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
    const S = { forms: {}, rooms: 0, doors: 0, main: 0, locks: 0, crawl: 0, loops: 0, plain: 0, decks: 0, like: 0, likeMost: 0, kinds: 0, same: 0 }, t0 = Date.now(), wrong = {}, few = [99, 0], shape = new Set(); // prettier-ignore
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
        S.forms[D.shape] = (S.forms[D.shape] || 0) + 1;
        for (const f of X.tailFaults(D)) (bad++, (wrong[f.split(" ")[0]] = (wrong[f.split(" ")[0]] || 0) + 1));
        for (const id of D.locks) { const d = D.doors.find(d => d.id === id); if (!d.lock.other || (!d.lock.key && d.lock.by !== "jam")) (bad++, (wrong.oneanswer = (wrong.oneanswer || 0) + 1)); } // prettier-ignore
        const walk = D.rooms.filter(q => q.role !== "duct");
        if (["strippers", "holdouts", "rival"].includes(run.company)) ((S.lived = (S.lived || 0) + 1), D.rooms.some(q => q.put.some(p => p.what === "keeper")) && (S.kept = (S.kept || 0) + 1));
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
    console.log(`   neighbours share ${((S.like / N) * 100).toFixed(1)}% of their floor (most ${(S.likeMost * 100).toFixed(0)}%), ${shape.size} different orders in ${S.decks}; without air ${((S.thin / n) * 100).toFixed(0)}% of the rooms, bottles ${f(S.keys)}, foes ${f(S.foes)}; changed on a second making: ${S.same}; faults ${JSON.stringify(wrong)}`);
    console.log(`   somebody behind a locked door: ${S.kept || 0} of the ${S.lived || 0} decks where people live; shapes ${Object.entries(S.forms).map(v => v.join(" ")).join(", ")}`);
    // the ships without a tale, the small ones and the big ones among them
    const size = {}, of = {}; // prettier-ignore
    let was = null, like = 0; // prettier-ignore
    for (let s = 1; s <= N / 2; s++) {
      const run = X.tailRunMake(s * 6007 + 5, { hull: h, reach: s % 3, tale: null }), D = run.decks[0], v = (size[run.size] ||= [0, 99, 0, 0]); // prettier-ignore
      v[0]++, (v[3] += run.decks.length); // prettier-ignore
      for (const D of run.decks) { const n = D.rooms.filter(q => q.role !== "duct").length; (v[1] = Math.min(v[1], n)), (v[2] = Math.max(v[2], n)); for (const f of X.tailFaults(D)) (bad++, console.log("   tale-less " + s + ": " + f)); of[D.shape] = (of[D.shape] || 0) + 1; } // prettier-ignore
      if (was) like += tailAlike(was, D);
      was = D;
    }
    console.log(`   without a tale: ${Object.entries(size).map(([k, v]) => `${v[0]} ${k} (${v[3]} decks, rooms ${v[1]} to ${v[2]})`).join(", ")}; neighbours share ${((like / (N / 2)) * 100).toFixed(0)}%; ${Object.entries(of).map(v => v.join(" ")).join(", ")}`);
    if (why) console.log("  ", JSON.stringify(X.TAILP.why));
    bad += S.same;
  }
  console.log(bad ? `${bad} FAULTS` : "all sound");
  process.exitCode = bad ? 1 : 0;
}
// ---------- the same seed is the same ship ----------
// where two texts part, with a little of what stands round it
const parts = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return `...${a.slice(Math.max(0, i - 70), i + 40)}   |   ${b.slice(i, i + 40)}`; }; // prettier-ignore
// in the page: make a run and the whole deck, and write down all there is of it. how: 0 by itself, 1 ahead while another stands, 2 ahead with other decks made just before
const builtIn = ([list, how]) => {
  document.getElementById("start").hidden = true;
  const out = {}, n4 = v => (typeof v === "number" ? Math.round(v * 1e4) / 1e4 : v); // prettier-ignore
  const plainly = v => (Array.isArray(v) || ArrayBuffer.isView(v) ? "[" + Array.from(v, plainly).join() + "]" : v && typeof v === "object" ? (Object.getPrototypeOf(v) === Object.prototype ? "{" + Object.keys(v).sort().map(k => k + ":" + plainly(v[k])).join() + "}" : "") : typeof v === "function" ? "" : n4(v)); // prettier-ignore
  for (const [seed, hull] of list) {
    Object.assign(tailKept(), { seen: {}, tales: {}, lastHull: "", lastTroubles: [], lastCompany: "" });
    const run = tailFill(tailRunMake(seed, { hull }));
    const plan = JSON.stringify(run);
    TAIL.run = run;
    if (how) {
      if (how === 2) tailFill(tailRunMake(seed + 1000, { hull }));
      const id = tailNear(run, 0, true);
      for (let i = 0; i < 9000 && !worldReady(id); i++) worldTick(1 / 60);
      const was = PLACE;
      worldJoin(id);
      for (let i = 0; i < 50 && PLACE === was; i++) worldTick(1 / 60);
    } else tailGo(run, 0);
    const W = TAIL.W, S = { plan }; // prettier-ignore
    if (W.run !== run) { out[seed + hull] = { plan: "not there" }; continue; } // prettier-ignore
    for (const r of W.place.rooms) ((S["room " + r.name] = r.list.map(plainly).join("\n")), (S["lamps " + r.name] = r.lamps.map(l => [...l.at, l.power, l.reach].map(n4)).join("\n")), (S["loose " + r.name] = plainly((r.loose || W.loose.filter(v => v.r === r).flatMap(v => v.list)) || [])));
    W.movers.filter(m => !m.eye && !m.self && !m.fx && !/^hand:/.test(m.name)).forEach((m, i) => (S["mover " + i + " " + m.name] = [...m.at].map(n4).join() + "\n" + m.list.map(plainly).join("\n")));
    S.uses = W.place.uses.map(u => { let a = ""; try { a = plainly(Array.isArray(u.at) ? u.at : ""); } catch (e) {} return a; }).join("\n"); // prettier-ignore
    S.puts = JSON.stringify(W.plan.rooms.map(q => q.put));
    S.people = W.people.map(d => [d.id, n4(d.x), n4(d.z), n4(d.yaw)].join()).join("\n");
    out[seed + hull] = S;
  }
  return out;
};
async function same() {
  const X = tailNode(), N = +(args[0] || 60), hulls = hullsAsked(X, args[1]), first = {}; // prettier-ignore
  let bad = 0;
  const one = (h, s) => JSON.stringify(X.tailRunMake(s * 7919 + 13, { ...(h && { hull: h }), reach: s % 3 }));
  for (const h of [...hulls, ""]) for (let s = 1; s <= N; s++) first[h + s] = one(h, s);
  for (const h of ["", ...hulls].reverse()) for (let s = N; s; s--) { const b = one(h, s); if (b !== first[h + s] && bad++ < 6) console.log(`plan ${h} ${s}: ${parts(first[h + s], b)}`); } // prettier-ignore
  console.log(`${(hulls.length + 1) * N} plans made twice, ${bad} differ`);
  // built: by itself, then in the other order in the same page, then made ahead while another stands
  const [b, p] = await open(), list = hulls.flatMap(h => (args[2] || "3,4").split(",").map(s => [+s, h])); // prettier-ignore
  const A = await p.evaluate(builtIn, [list, 0]);
  for (const [how, l] of [[0, [...list].reverse()], [1, list], [2, [...list].reverse()]]) {
    const B = await p.evaluate(builtIn, [l, how]);
    for (const k in A) { const w = Object.keys({ ...A[k], ...B[k] }).filter(n => (A[k][n] ?? "") !== (B[k][n] ?? "")); if (w.length) (bad++, console.log(`${k} built ${["again", "ahead", "ahead, after another"][how]}: ${w.length} parts differ: ${w.slice(0, 6).join(", ")}\n    ${parts(A[k][w[0]] ?? "", B[k][w[0]] ?? "")}`)); } // prettier-ignore
  }
  for (const e of p.errs.splice(0)) console.log("   " + e);
  await b.close();
  console.log(bad ? `${bad} FAULTS` : `the same seed is the same ship (${list.length} built, four times each)`);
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
  const run = tailRunMake(seed, { hull: hull.split("+")[0], ...(hull.includes("+") && { hulls: hull.split("+"), tale: null, size: "middle", decks: 2 }), reach, ...(window.SHAPE), ...(deck ? { decks: deck + 1 } : {}), ...(troubles ? { troubles } : {}) });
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
  // everything a hand can do here, by the game's own rule: from some spot a body gets to, standing or low, it is near enough and nothing stands between your eyes and it
  const handAt = (p, near, u) => {
    const own = typeof u.at === "function"; // (a point that goes with you: asked for from each spot)
    const m = Math.ceil(near / C), [i, j] = cell(p[0], p[2]), I = Math.floor(i), J = Math.floor(j); // prettier-ignore
    for (let v = -m; v <= m; v += 1) for (let u = -m; u <= m; u += 1) {
      const a = I + u, b = J + v; // prettier-ignore
      if (a < 0 || b < 0 || a >= nx || b >= nz || !seen[b * nx + a]) continue;
      const x = x0 + (a + 0.5) * C, z = z0 + (b + 0.5) * C; // prettier-ignore
      if (own) ((BODY.x = x), (BODY.z = z), (p = val(u.at) || p));
      const h = p[1] < 0 ? Math.min(0, floorAt(x, z)) : 0; // (what lies in a basin is reached from its bottom)
      for (const y of [1.62 + h, 1.0 + h]) if (len3(x - p[0], y - p[1], z - p[2]) < near - 0.05 && useSees([x, y, z], p)) return true;
    }
    return false;
  }; // prettier-ignore
  function floorAt(x, z) { let y = -9; for (const s of SOLID.still.get(Math.floor(x / 2) * 4096 + Math.floor(z / 2)) || []) if (s[4] < 0.31 && s[4] > y && x > s[0] && x < s[3] && z > s[2] && z < s[5]) y = s[4]; return y; } // prettier-ignore
  let hands = 0;
  for (const u of PLACE.uses) {
    let p = null, w = ""; // prettier-ignore
    try { p = val(u.at); w = (u.say && u.say()) || (u.say2 && u.say2()) || ""; } catch (e) { bad.push("a use breaks: " + e.message); } // prettier-ignore
    if (!p || p[1] < -10 || u.who || p.some(v => !(Math.abs(v) < 1e4))) continue;
    hands++;
    if (handAt([...p], u.near || 1.9, u)) continue;
    const r = tailRoomOf(p[0], p[2]);
    bad.push(`no hand gets to "${w || (u.put && u.put.what) || (u.door && "a door") || "?"}"${u.put ? " " + u.put.id : ""} in ${r ? r.kind + " " + r.id : "?"} at ${p.map(v => v.toFixed(2))}`);
  }
  // floor under every open spot, no hole you can fall in
  let holes = 0;
  for (let k = 0; k < e; k += 23) { const i = q[k] % nx, j = (q[k] / nx) | 0; if (!standFloor(x0 + (i + 0.5) * C, z0 + (j + 0.5) * C)) holes++; } // prettier-ignore
  function standFloor(x, z) { const L = SOLID.still.get(Math.floor(x / 2) * 4096 + Math.floor(z / 2)) || []; return L.some(s => s[4] > -3.2 && s[4] < 0.31 && len2(x - clamp(x, s[0], s[3]), z - clamp(z, s[2], s[5])) < 0.3); } // prettier-ignore
  if (holes) bad.push(holes + " spots without a floor");
  // what runs on a lane or a rail stands clear of all there is, solid or not, at both its ends (4 cm at most)
  const lap = (a, b) => Math.min(...[0, 1, 2].map(i => Math.min(a[i + 3], b[i + 3]) - Math.max(a[i], b[i])));
  let loads = 0;
  for (const S of (W.haz && W.haz.loads) || []) for (const u of [S.a, S.b]) {
    loads++;
    const at = [...S.m.at]; at[S.ax] = u; // prettier-ignore
    let most = 0, what = ""; // prettier-ignore
    const own = m => m === S.m || m === S.pip || m.tailDoor || m.hidden || /hoist|clutch/i.test(m.name || ""), put = (b, at) => { const t = b.turn ? boxTurn(b) : { lo: b.a, hi: b.b }; return [...t.lo.map((v, i) => v + at[i]), ...t.hi.map((v, i) => v + at[i])]; }; // prettier-ignore
    const mine = S.m.list.map(b => put(b, at)).filter(b => b[4] > 0.13 && b[4] < 1.9 && b[1] < 1.9), R = W.rooms[S.q.id];
    for (const [m, L] of [[null, R.list], ...W.movers.filter(m => m.room === R && !own(m)).map(m => [m, m.list])]) for (const b of L) { const v = put(b, m ? m.at : [0, 0, 0]); if (v[4] < 0.1) continue; for (const a of mine) { const n = lap(a, v); if (n > most) ((most = n), (what = (m ? m.name : "room") + " " + v.map(q => q.toFixed(2)))); } } // prettier-ignore
    if (most > 0.04) bad.push(`a load in ${S.q.kind} ${S.q.id} stands ${(most * 100).toFixed(0)} cm in ${what}`);
  }
  // light: how much falls on the middle of each room
  const dark = W.plan.rooms.filter(r => r.role !== "duct" && lightAt((r.x0 + r.x1) / 2, 1.1, (r.z0 + r.z1) / 2) < 0.03).map(r => r.kind);
  return { loads, ship: run.ship, rooms: W.plan.rooms.length, hands, made: Math.round(made), steps: n, map: slow === 2 ? Array.from({ length: Math.ceil(nz / 4) }, (_, j) => Array.from({ length: Math.ceil(nx / 3) }, (_, i) => { const c = Math.min(nz - 1, j * 4 + 2) * nx + Math.min(nx - 1, i * 3 + 1); return seen[c] ? "." : ok[c] === 0 ? "#" : " "; }).join("")).join("\n") : 0, worst: +worst.toFixed(1), over, slow: slow ? T.sort((a, b) => b[0] - a[0]).slice(0, 5) : 0, boxes, lamps, dark, bad };
};
async function build() {
  const seeds = (args[0] || "1,2").split(",").map(Number), [b, p] = await open(); // prettier-ignore
  const hulls = args[1] ? args[1].split(",") : HULLS;
  let bad = 0;
  // (WISH='{"size":"small","tale":null}' or '{"shape":"broken"}': what else is asked of each ship)
  if (process.env.WISH) await p.evaluate(w => void (window.SHAPE = JSON.parse(w)), process.env.WISH);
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
// pictures of what is dangerous and of who is behind a door, each as you would stand before it, then once more in motion
const viewsIn = ([seed, hull, co]) => {
  tailKept().began = true;
  let run = tailRunMake(seed, { hull, ...(co && { company: co }) });
  for (let s = seed; co && s < seed + 60 && !run.decks[0].rooms.some(q => q.put.some(p => p.what === "keeper")); s++) run = tailRunMake(s, { hull, company: co });
  tailFill(run), tailGo(run, 0);
  document.getElementById("start").hidden = true;
  PLAYING = UI.playing = true;
  for (let i = 0; i < 200; i++) tick(1 / 60);
  if (hull === "crank") for (let i = 0; i < TAIL.W.power.length; i++) tailPower(i, true);
  const W = TAIL.W, H = W.haz, out = [], Q = W.keeper; // prettier-ignore
  if (co) {
    const p = W.plan.rooms.flatMap(q => q.put).find(p => p.what === "key" && p.data.sort === "cup"), D = W.doors[Q.door], s = tailKeeperSide(W, Q), n = (k, y) => (D.d.ax ? [D.x + k * s, y, D.z] : [D.x, y, D.z + k * s]); // prettier-ignore
    out.push(["cup", [p.spot[0], p.y || 0.9, p.spot[1]], 0.8], ["door", n(-0.1, 1.7), 2], ["keeper", [Q.home[0], 1.5, Q.home[1]], 1.5]);
  } else {
    H.loads.slice(0, 2).forEach((S, i) => out.push(["load" + i, S.ax ? [S.line, hull === "crank" ? 1.3 : 0.7, S.u] : [S.u, hull === "crank" ? 1.3 : 0.7, S.line], 3.4, "loads", i]));
    H.nets.slice(0, 1).forEach((N, i) => out.push(["net", [N.x, N.y + 0.3, N.z], 4, "nets", i]));
    H.chimes.slice(0, 2).forEach((c, i) => out.push(["chime" + i, [c.x, c.y, c.z], 1.8, "chimes", i]));
    H.levers.slice(0, 1).forEach((c, i) => out.push(["lever", c.at, 1.5, "levers", i]));
    H.lights.slice(0, 1).forEach((c, i) => out.push(["switch", c.at, 1.5, "lights", i]));
    if (hull === "green") TAIL_GROWN.list.filter(b => b.dry).slice(0, 2).forEach((b, i) => out.push(["dry" + i, [b.x, b.y + 0.5, b.z], 2.2, "dry", i]));
  }
  window.TAILSEE = out;
  return out.map(v => v[0]);
};
const viewIn = ([i, k]) => {
  const [name, at, far, kind, n] = TAILSEE[i], W = TAIL.W; // prettier-ignore
  let best = null;
  for (const d of [far, far * 0.8, far * 1.25, far * 0.6, far * 1.6]) for (let a = 0; a < 16 && !best; a++) { const x = at[0] + Math.cos(a * 0.3927 + 0.2) * d, z = at[2] + Math.sin(a * 0.3927 + 0.2) * d; if (navOk(x, z) && useSees([x, 1.6, z], [at[0] + Math.cos(a * 0.3927 + 0.2) * 0.75, at[1], at[2] + Math.sin(a * 0.3927 + 0.2) * 0.75])) best = [x, z, d]; } // prettier-ignore
  if (!best) return null;
  const hold = () => (bodyPlace(best[0], best[1], Math.atan2(at[2] - best[1], at[0] - best[0])), (BODY.pitch = Math.atan2(at[1] - 1.6, best[2])), (FIGHT.hp = FIGHT.max)); // prettier-ignore
  hold();
  for (let j = 0; j < 40; j++) (tick(1 / 60), hold());
  if (k) {
    if (kind === "loads") tailLoadGo(W.haz.loads[n], 0.6);
    if (kind === "nets") tailNetGo(W.haz.nets[n], 0.3);
    if (kind === "dry") tailLight(TAIL_GROWN.list.filter(b => b.dry)[n]);
    if (kind === "levers") { const u = PLACE.uses.find(u => u.at === at); u && u.go(); } // prettier-ignore
    if (kind === "lights") { const u = PLACE.uses.find(u => u.at === at); u && u.go(); } // prettier-ignore
    if (kind === "chimes") tailChimeRing && tailChimeRing(W.haz.chimes[n], 1);
    for (let j = 0; j < (kind === "dry" ? 150 : kind === "loads" ? 95 : 60); j++) (tick(1 / 60), hold());
  }
  drawNow(), drawNow();
  return cv.toDataURL("image/jpeg", 0.88);
};
async function views() {
  const out = args.shift();
  for (const a of args) {
    const [b, p] = await open(), [s, h, c] = a.split(","), names = await p.evaluate(viewsIn, [+s, h, c]); // prettier-ignore
    for (let i = 0; i < names.length; i++)
      for (const k of c ? [0] : [0, 1]) {
        const url = await p.evaluate(viewIn, [i, k]).catch(e => console.log(names[i], e.message.slice(0, 300)));
        url ? fs.writeFileSync(`${out}-${h}${s}-${names[i]}${k ? "-b" : ""}.jpg`, Buffer.from(url.split(",")[1], "base64")) : console.log("no view of", names[i]);
      }
    for (const e of p.errs.splice(0)) console.log("   " + e);
    await b.close();
  }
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
  const run = tailRunMake(seed, { hull: hull.split("+")[0], ...(hull.includes("+") && { hulls: hull.split("+"), tale: null, size: "middle" }), reach: 1, decks: 2, ...(troubles && { troubles }) }), log = [], said = {}, late = {}; // prettier-ignore
  tailFill(run);
  tailGo(run, 0);
  document.getElementById("start").hidden = true;
  sceneOpen(), gearOpen(), fightOpen(), fightHud(); // (as playGo does, before the first moment and not in it)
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
            // (somebody behind it: give them their cup)
            if (by === "person" && !force && until(() => TALK.on, 14)) for (let i = 0, gave = false; i < 60 && TALK.on; i++) { if (TALK.ready && TALK.opts) { const o = TALK.opts.find(v => (gave ? /^Never/ : /cup/).test(v[0])) || TALK.opts.at(-1); gave = true; if (o[2]) o[2](); TALK.ready = false; TALK.opts = null; talkGo(o[1]); } else talkNext(); step(4); } // prettier-ignore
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
// ---------- the arrival: from the tug's lock into the deck, a frame at a time, without a picture (the game's own work only) ----------
const arriveIn = ([seed, hull]) => {
  tailKept().began = true;
  placeStart("tug");
  document.getElementById("start").hidden = true;
  PLAYING = UI.playing = true;
  let now = null; // what this frame's work went to: { name: ms }
  for (const f of ["tailLay", "tailFoesMake", "tailNavGo", "tailNavMend", "worldSwap", "worldScrap", "tailReady", "tailTellTick", "tailRigsOn", "tailRigsTick", "tailSaveNow", "tailKeepRun", "tailArrive", "sceneTick", "fightTick", "questTick", "whoTick", "hudTick", "saveTick", "tailTroubleTick", "foesTick", "gunsTick", "steamTick", "stealthTick", "ironTick", "skillsTick", "fightHud", "gunsOpen", "stealthOpen", "foesOpen", "skillsOpen", "tailBuildTick", "tailAirTick", "tailRunBack", "tailTick", "actorTick", "handsTick", "fightReady", "fightOpen", "navBuild", "bodyStep", "personPose", "personMove", "actorStep", "sceneUses", "sceneOpen", "mouthsHear", "itemsStep", "gearTick", "lawTick", "mindTick", "gearLie", "tailLooseLay", "whoWear", "tailLayTick", "tailNavDoors"]) {
    const g = window[f];
    if (typeof g !== "function") continue;
    window[f] = function (...a) { const t0 = performance.now(), r = g.apply(this, a); if (now) now[f] = (now[f] || 0) + performance.now() - t0; return r; }; // prettier-ignore
  }
  const T = [], step = tag => { now = {}; const t0 = performance.now(); tick(1 / 60); const ms = performance.now() - t0; T.push({ tag, ms, t: TAIL.W ? TAIL.W.t : 0, by: now }); now = null; FIGHT.hp = FIGHT.max; }; // prettier-ignore
  for (let i = 0; i < 60; i++) step("tug");
  const run = tailFill(tailRunMake(seed, { hull }));
  tailSail(run);
  bodyPlace(-1.5, 0, 0);
  for (let i = 0; i < 3000 && TAILR.stage !== "there"; i++) step("sail");
  const u = PLACE.uses.find(u => /^Go aboard/.test(u.say && u.say()));
  if (!u) return { bad: "nobody lets me aboard: " + TAILR.stage };
  u.go();
  for (let i = 0; i < 6000 && !(PLACE.tailW && TAIL.W); i++) step("wait");
  for (let i = 0; i < 420; i++) step("in");
  return { ship: run.ship, T };
};
async function arrive() {
  const tries = +(process.env.TRIES || 3);
  for (const a of args.length ? args : HULLS.map(h => "1," + h)) {
    const [seed, hull] = a.split(","), all = []; // prettier-ignore
    // (the same passage a few times over, and of each frame the quickest: what else this machine was doing falls out)
    for (let i = 0; i < tries; i++) {
      const [b, p] = await open(), r = await p.evaluate(arriveIn, [+seed, hull]).catch(e => ({ bad: e.message.slice(0, 700) })); // prettier-ignore
      r.bad ? console.log(a, r.bad) : all.push(r);
      for (const e of p.errs.splice(0)) console.log("   " + e);
      await b.close();
    }
    if (!all.length) continue;
    const by = tag => { const l = all.map(r => r.T.filter(q => q.tag === tag)); return l[0].map((_, i) => l.map(v => v[i]).filter(Boolean).reduce((m, q) => (q.ms < m.ms ? q : m))); }; // prettier-ignore
    const of = tag => { const l = by(tag).map(q => q.ms).sort((x, y) => y - x); return l.length ? `${l.length} frames, worst ${l[0].toFixed(1)}, over 8: ${l.filter(v => v > 8).length}, middle ${l[l.length >> 1].toFixed(1)}` : "none"; }; // prettier-ignore
    const worst = [...by("wait"), ...by("in")].sort((x, y) => y.ms - x.ms).slice(0, 4).map(q => `${q.tag} t${q.t.toFixed(2)} ${q.ms.toFixed(1)} ms: ` + Object.entries(q.by).filter(v => v[1] > 0.4).sort((x, y) => y[1] - x[1]).slice(0, 12).map(v => v[0] + " " + v[1].toFixed(1)).join(", ")); // prettier-ignore
    console.log(`${a} ${all[0].ship}\n   sailing ${of("sail")}\n   waiting ${of("wait")}\n   there   ${of("in")}\n     ${worst.join("\n     ")}`);
  }
}
// ---------- the steps a ship is made in: how long each took, and in whose hands it was (a frame's own work is what its budget is, and one step more) ----------
const slicesIn = ([seed, hull, deck, company]) => {
  tailKept().began = true;
  placeStart("tug");
  document.getElementById("start").hidden = true;
  PLAYING = UI.playing = true;
  for (let i = 0; i < 30; i++) tick(1 / 60);
  let who = [];
  const hand = (name, it) => ({ next(v) { who.push(name); return it.next(v); }, return: v => it.return(v), throw: e => it.throw(e), [Symbol.iterator]() { return this; } }); // prettier-ignore
  for (const f of ["solidSteps", "sceneSteps", "gearSteps", "placeSteps", "soundRoomSteps", "personSteps", "tailShell", "tailAirBuild", "tailLay", "tailNavSteps", "tailFoeSteps", "tailRunSteps", "shadowSteps"]) {
    const g = window[f];
    if (typeof g === "function") window[f] = (...a) => hand(f, g(...a));
  }
  const run0 = window.tailRun;
  window.tailRun = function* (fn, ...a) { who.push(fn === tailPut ? "put " + a[1].what + " " + a[1].id : fn.name === "build" && a[0].room ? "room " + a[0].room.kind : Object.keys(TAIL.troubles).find(t => TAIL.troubles[t].build === fn) || fn.name || (W => (W.includes("tailDressDeck") ? "tailDressDeck" : W.slice(0, 40)))(String(fn))); const it = fn(...a), n = who[who.length - 1]; return it && typeof it.next === "function" ? yield* hand(n, it) : it; }; // prettier-ignore
  const T = {}, note = (what, ms) => { (T[what] ||= []).push([ms, ms > 0.8 ? [...new Set(who)].join(" > ") : ""]); who = []; }; // prettier-ignore
  const steps = (what, it) => { for (;;) { const t = performance.now(), q = it.next(); note(what, performance.now() - t); if (q.done) return q.value; } }; // prettier-ignore
  const wish = { hull, reach: 1, decks: (deck || 0) + 1, ...(company && { company }) }, run = tailFill(typeof tailRunSteps === "function" ? steps("plan", tailRunSteps(seed, wish)) : steps("plan", (function* () { return tailRunMake(seed, wish); })())); // prettier-ignore
  TAIL.run = run;
  const id = tailNear(run, Math.min(deck || 0, run.decks.length - 1)), N = WORLD.next; // prettier-ignore
  for (;;) {
    who = [];
    const t = performance.now();
    worldTurn(N.kept);
    const q = N.work.next();
    worldTurn(N.kept);
    gl.flush();
    note("make", performance.now() - t);
    if (q.done) break;
  }
  N.ready = true;
  worldJoin(id);
  for (let i = 0; i < 300; i++) { const t = performance.now(); tick(1 / 60); note(i ? "first frames" : "change-over", performance.now() - t); FIGHT.hp = FIGHT.max; } // prettier-ignore
  return T;
};
async function slices() {
  const tries = +(process.env.TRIES || 3);
  for (const a of args.length ? args : HULLS.map(h => "1," + h)) {
    const [seed, hull, deck, co] = a.split(","), all = []; // prettier-ignore
    for (let i = 0; i < tries; i++) {
      const [b, p] = await open(), r = await p.evaluate(slicesIn, [+seed, hull, +deck || 0, co]).catch(e => console.log(a, e.message.slice(0, 700))); // prettier-ignore
      if (r) all.push(r);
      for (const e of p.errs.splice(0)) console.log("   " + e);
      await b.close();
    }
    if (!all.length) continue;
    for (const w in all[0]) {
      // (the steps are the same ones each time: of each the quickest try, so that what else this machine was doing falls out)
      const L = all[0][w].map((_, i) => all.map(r => (r[w] || [])[i]).filter(Boolean).reduce((m, v) => (v[0] < m[0] ? v : m))), ms = L.reduce((n, v) => n + v[0], 0); // prettier-ignore
      console.log(`${a} ${w}: ${L.length} steps${new Set(all.map(r => (r[w] || []).length)).size > 1 ? " (NOT THE SAME NUMBER EACH TIME)" : ""}, ${ms.toFixed(0)} ms, over 1.5 ms: ${L.filter(v => v[0] > 1.5).length}` + L.sort((x, y) => y[0] - x[0]).slice(0, +(process.env.MOST || 6)).filter(v => v[0] > 0.8).map(v => `\n      ${v[0].toFixed(1)} ${v[1]}`).join("")); // prettier-ignore
    }
  }
}
// ---------- somebody behind a door (53): given their cup, told the truth, tricked, followed; and what they do when you are seen ----------
const keeperIn = ([seed, hull, co, narrow]) => {
  const ok = [], bad = [], say_ = (what, yes, more = "") => (yes ? ok : bad).push(what + (more === "" ? "" : ` (${more})`)); // prettier-ignore
  tailKept().began = true;
  let run = null;
  // (narrow: the way before their door has no room to step aside)
  const roomy = (R, d) => { const q = R.rooms.find(v => v.id === d.near), [a, b] = d.ax ? [q.z0, q.z1] : [q.x0, q.x1]; return Math.max(d.at - a, b - d.at) >= d.w / 2 + 1.25; }; // prettier-ignore
  for (let s = seed; s < seed + 400 && !run; s++) { const v = tailRunMake(s, { hull, company: co, troubles: [], ...(narrow && { tale: null }) }), R = v.decks[0], k = R.rooms.flatMap(q => q.put).find(p => p.what === "keeper"); if (k && !narrow === roomy(R, R.doors.find(d => d.id === k.data.door))) run = v; } // prettier-ignore
  if (!run) return { ok, bad: ["no such keeper in four hundred ships"] };
  const plain = JSON.stringify(run), broke = new Set(), was = console.error; // prettier-ignore
  console.error = (...a) => (broke.add(a.map(v => (v && v.stack) || v).join(" ").slice(0, 300)), was(...a));
  document.getElementById("start").hidden = true;
  PLAYING = UI.playing = true;
  const step = k => { for (let i = 0; i < k; i++) (tick(1 / 60), (FIGHT.hp = FIGHT.max), (TAIL.air.left = Math.max(TAIL.air.left, 60))); }; // prettier-ignore
  const until = (fn, secs) => { for (let i = 0; i < secs * 12; i++) { if (fn()) return true; step(5); } return !!fn(); }; // prettier-ignore
  let W, Q, D, far, inn, hide, deep; // prettier-ignore
  const fresh = foes => {
    const r = JSON.parse(plain);
    if (!foes) for (const d of r.decks) for (const q of d.rooms) q.put = q.put.filter(p => p.what !== "foe");
    TAIL.run = null, TAIL.asked.tailA = TAIL.asked.tailB = undefined; // prettier-ignore
    tailFill(r), tailGo(r, 0);
    until(() => TAIL.W && TAIL.W.run === r && TAIL.W.navOk && TAIL.W.keeper && TAIL.W.keeper.p, 20);
    (W = TAIL.W), (Q = W.keeper), (D = Q.D);
    const a = W.kits[D.near].doors.find(v => v.door.id === D.id), b = W.kits[Q.room].doors.find(v => v.door.id === D.id); // prettier-ignore
    (far = [a.inX, a.inZ]), (inn = [b.inX, b.inZ]);
    // a spot beside the door, out of the way of who comes out
    const s = tailKeeperSide(W, Q), at = (n, u) => (D.d.ax ? [D.d.line - s * n, D.d.at + u] : [D.d.at + u, D.d.line - s * n]); // prettier-ignore
    hide = null;
    for (const n of [0.55, 0.8, 1.1, 2, 3, 4, 5]) for (const u of [1.6, -1.6, 2.2, -2.2, 1.3, -1.3, 3, -3, 4, -4]) if (!hide && navOk(...at(n, u)) && tailRoomOf(...at(n, u)).id === D.near) (hide = at(n, u)), (deep = n > 1.2);
    if (Q.corner) (hide = Q.hide), (deep = false);
  };
  const face = () => Math.atan2(D.z - far[1], D.x - far[0]), knock = () => { bodyPlace(...far, face()); step(6); const u = PLACE.uses.find(v => v.tail === D); const w = u.say(); u.go(); return w; }; // prettier-ignore
  const talk = words => { if (!until(() => TALK.on, 12)) return "no talk"; for (let i = 0; i < 40 && TALK.on; i++) { if (TALK.ready && TALK.opts) { const o = TALK.opts.find(v => words.test(v[0])); if (!o) return "no such words: " + TALK.opts.map(v => v[0]).join(" / "); if (o[2]) o[2](); TALK.ready = false; TALK.opts = null; words = /^Never/; talkGo(o[1]); } else talkNext(); step(4); } return TALK.on ? "talk goes on" : ""; }; // prettier-ignore
  fresh();
  say_("knock is what the door says", knock() === "Knock");
  let r = talk(/^Never/);
  step(60);
  say_("you can talk and nothing comes of it", !r && !!D.lock, r);
  (TAIL.run.keys ||= {})[D.lock.key] = "cup";
  knock();
  r = talk(/cup/);
  say_("their cup opens it", !r && until(() => !D.lock && D.m.open > 0.9, 4), r);
  fresh();
  TAIL.air.left = 200;
  knock();
  r = talk(/air/);
  say_("air opens it, and costs a minute", !r && until(() => !D.lock, 3) && TAIL.air.left < 160, r || TAIL.air.left.toFixed(0));
  if (co === "strippers") {
    fresh();
    knock();
    r = talk(/quiet/);
    say_("the truth opens it", !r && until(() => !D.lock, 3), r);
    fresh();
    tailFoeAt(D.near, "stripper", { calm: true });
    until(() => FOES.list.some(f => !f.off), 4);
    const f = FOES.list.find(g => !g.dead);
    if (f) { f.blind = 1e9; knock(); r = until(() => TALK.on || Q.do === "in", 14) && TALK.on ? talk(/nobody out here/) : "he keeps still"; say_("a lie doesn't", !!D.lock, r); f.awake && (f.awake = false); } // prettier-ignore
  }
  // the trick
  fresh();
  knock();
  if (!Q.out) say_("room to stand outside", false);
  else if (deep || !hide) say_("room to step aside", !!Q.corner === !!narrow && false, `${Q.corner} ${hide}`);
  else {
    bodyPlace(...hide, 0);
    KEYS.KeyC = true;
    const came = until(() => Q.do === "out" || Q.do === "stand", 25), st = came && until(() => Q.do === "stand", 9 + Q.far); // prettier-ignore
    say_("knock and step aside: they come out to look", st, Q.do + " " + [Q.p.x - Q.out[0], Q.p.z - Q.out[1]].map(v => v.toFixed(1)));
    KEYS.KeyC = false;
    bodyPlace(...inn, 0);
    say_("you are in, and it stays open", until(() => !D.lock, 16 + Q.far) && until(() => Q.do === "in", 14 + Q.far), Q.do);
    // seen
    fresh();
    knock();
    bodyPlace(...hide, 0);
    until(() => Q.do === "stand", 30);
    const y = Q.p.yaw;
    say_("seen: they go back in, and shut it", [[0, 1.3], [0.6, 1.3], [-0.6, 1.3], [0, 0.9]].some(([a, l]) => (bodyPlace(Q.p.x + Math.cos(y + a) * l, Q.p.z + Math.sin(y + a) * l, 0), until(() => Q.cross > 0, 1))) && (bodyPlace(...hide, 0), until(() => Q.do === "in", 25 + 2 * Q.far)) && !!D.lock && D.m.open < 0.1, `${Q.do} ${D.m.open.toFixed(2)} light ${SNEAK.light.toFixed(2)}`);
    // they go by themselves
    fresh();
    bodyPlace(...hide, 0);
    Q.need = 1;
    say_("wait, and they go out by themselves", until(() => Q.do === "out" || Q.do === "stand", 25), [Q.do, TAIL.at && TAIL.at.id, D.near, Q.need.toFixed(1), !!Q.out, tailKeeperHears(Q), hide].join(" "));
    // from inside
    fresh();
    bodyPlace(...inn, 0);
    step(10);
    const u = PLACE.uses.find(v => v.tail === D), w = u.say(); // prettier-ignore
    u.go();
    say_("from inside there is the bolt", w === "Draw the bolt" && until(() => !D.lock, 3), w);
  }
  return { ship: run.ship + " " + run.seed, ok, bad: [...bad, ...broke] };
};
async function keeper() {
  const who = ["strippers", "holdouts", "rival"], list = args.length ? args : HULLS.flatMap((h, i) => [`${i + 1},${h},${who[i % 3]}`, `${i + 1},${h},${who[(i + 1) % 3]},narrow`]); // prettier-ignore
  let bad = 0;
  for (const a of list) {
    const [b, p] = await open(), [s, h, c, n] = a.split(","), r = await p.evaluate(keeperIn, [+s, h, c || "strippers", n === "narrow"]).catch(e => ({ ok: [], bad: [e.message.slice(0, 700)] })); // prettier-ignore
    r.bad.push(...p.errs.splice(0));
    bad += r.bad.length;
    console.log(`${a} ${r.ship || ""}: ${r.bad.length ? "BAD: " + r.bad.join("; ") + "\n      " : ""}ok: ${r.ok.join("; ")}`);
    await b.close();
  }
  console.log(bad ? bad + " FAULTS" : "they open, by every way");
  process.exitCode = bad ? 1 : 0;
}
// ---------- the danger of each hull, with one of them alive in the room (58) ----------
const dangerIn = ([seed, hull]) => {
  const ok = [], bad = [], say = (what, yes, more = "") => (yes ? ok : bad).push(what + (more === "" ? "" : ` (${more})`)); // prettier-ignore
  const heard = [], sfx0 = window.sfx; // (what was heard, and when)
  sfx = (n, ...a) => (heard.push([n, TAIL.W ? TAIL.W.t : 0]), sfx0(n, ...a));
  const run = tailRunMake(seed, { hull, troubles: [], company: "nobody", tale: null }); // prettier-ignore
  tailFill(run);
  tailGo(run, 0);
  document.getElementById("start").hidden = true;
  PLAYING = UI.playing = true;
  const W = TAIL.W, H = W.haz, ev = []; // prettier-ignore
  for (const n of ["shipHits", "chime", "pipeShut", "smother", "seal", "lights", "lightsBack", "roll"]) tailOn(n, d => ev.push([n, d]));
  const step = (secs, each) => { for (let i = 0; i < secs * 60; i++) { TAIL.air.left = 300; if (/choir|lockup/.test(hull)) heal(); tick(1 / 60); if (each && each()) return i / 60; } return -1; }; // prettier-ignore
  const stay = (x, z, yaw = 0) => { bodyPlace(x, z, yaw); BODY.vx = BODY.vz = 0; }; // prettier-ignore
  const heal = () => Object.assign(FIGHT, { hp: FIGHT.max, down: 0, mercy: 0 });
  step(3, () => W.navOk);
  const free = (q, x, z) => { let b = null, m = 9; for (const c of tailNavOf(W, q)) { const u = W.nav.x + ((c % W.nav.w) + 0.5) * NAV_S, v = W.nav.z + (((c / W.nav.w) | 0) + 0.5) * NAV_S, d = len2(u - x, v - z); if (d < m) ((m = d), (b = [u, v])); } return b; }; // prettier-ignore
  const foe = (q, x, z, calm = true) => { let f = null; tailFoeAt(q.id, "gunner", { calm, spot: [...free(q, x, z), 0], then: g => (f = g) }); step(4, () => f); if (f) ((f.home = [f.p.x, f.p.z, 0]), (f.hp = 3)); return f; }; // prettier-ignore
  const gone = f => f && !f.dead && foeAway(f), far = () => stay(-1.5, 0); // prettier-ignore
  const row = re => PLACE.uses.filter(u => { try { return re.test(val(u.say) || ""); } catch (e) { return false; } }); // prettier-ignore
  const soundAt = (name, t0) => { const h = heard.find(h => h[0] === name && h[1] >= t0); return h ? h[1] - t0 : -1; }; // prettier-ignore
  far();
  if (hull === "hauler" || hull === "crank") {
    const crank = hull === "crank";
    if (crank) for (let i = 0; i < W.power.length; i++) tailTurnsTo(i, 55);
    H.roll && (H.roll.t = 999);
    say("a load in this ship", H.loads.length > 0);
    let hitFoe = 0, hitYou = 0, soon = 9; const log = []; // prettier-ignore
    // (to one of its ends, and there it stays)
    const home = S => { if (crank) (tailTurnsTo(S.q.power, 55), (S.off = false), (S.wait = 0)); else if (S.u !== S.a && S.u !== S.b) tailLoadGo(S, 0.1); step(20, () => { if (crank) tailTurnsTo(S.q.power, 55); return !S.v && !(S.warn > 0) && (S.u === S.a || S.u === S.b); }); S.off = true; }; // prettier-ignore
    for (const S of H.loads) {
      const mid = lerp(S.a, S.b, 0.5), x = S.ax ? S.line : mid, z = S.ax ? mid : S.line, side = S.wide + 0.9; // prettier-ignore
      // (where you see it from: beside its lane and never in it, or it stops for you)
      const watch = () => { for (const e of [S.dir > 0 ? S.a : S.b, mid, S.dir > 0 ? S.b : S.a]) for (const d of [side, -side, side + 0.8, -side - 0.8]) { const p = free(S.q, S.ax ? S.line + d : e, S.ax ? e : S.line + d); if (p && Math.abs((S.ax ? p[0] : p[1]) - S.line) > S.wide + 0.5) return stay(...p); } }; // prettier-ignore
      const go = () => { if (crank) { tailTurnsTo(S.q.power, 55); S.off = false; S.wait = 0; } else tailLoadGo(S, 0.6); }; // prettier-ignore
      watch();
      far(), home(S), watch();
      const f = foe(S.q, x, z), hp = f && f.hp; // prettier-ignore
      if (f) { f.p.x = x; f.p.z = z; go(); step(9, () => ((f.p.x = f.hp < hp ? f.p.x : x), (f.p.z = f.hp < hp ? f.p.z : z), f.hp < hp)); if (f.hp < hp) hitFoe++; else log.push(`${S.q.kind} foe ${f.state} hp ${f.hp} load ${S.u.toFixed(1)} of ${S.a.toFixed(1)}..${S.b.toFixed(1)} v ${S.v.toFixed(1)} off ${S.off}`); gone(f); } else log.push("no foe in " + S.q.kind); // prettier-ignore
      far(), home(S);
      heal(), stay(x, z), go();
      const t = step(9, () => (S.v || stay(x, z), FIGHT.hp < FIGHT.max));
      if (t >= 0) (hitYou++, (soon = Math.min(soon, t)));
      heal();
      far();
      step(1);
    }
    say("a load throws one of them", hitFoe === H.loads.length, [hitFoe + "/" + H.loads.length, ...log].join(", "));
    say("and you", hitYou === H.loads.length, hitYou + "/" + H.loads.length);
    say("never before half a second", soon >= 0.5, soon.toFixed(2) + " s");
    if (crank) {
      const S = H.loads[0]; S.off = false; S.wait = 0; tailTurnsTo(S.q.power, 55); step(6, () => S.v > 0.5); tailTurnsTo(S.q.power, 0); step(0.3); const u = S.u; step(2); say("no power, no motion", !S.v && S.u === u); // prettier-ignore
      say("a clutch", row(/^(Put|Take) the load/).length > 0);
    } else {
      for (const N of H.nets) {
        const f = foe(N.q, N.x, N.z);
        if (!f) { say("somebody under the net", false); continue; } // prettier-ignore
        f.p.x = N.x, f.p.z = N.z; // prettier-ignore
        const t = (tailNetGo(N, 0.55), step(3, () => ((f.p.x = N.x), (f.p.z = N.z), f.dead || f.hp < 3))); // prettier-ignore
        say("a net falls on one of them", t >= 0.5, t.toFixed(2) + " s");
        step(1);
        say("and lies where it fell, people go round it", N.down && !navOk(N.x, N.z));
      }
      const S = H.loads[0]; home(S); const end = S.dir > 0 ? S.a : S.b, k = S.dir; // prettier-ignore
      const f = foe(S.q, S.ax ? S.line : end - k, S.ax ? end - k : S.line);
      if (f) { heal(); S.wait = 0; let at = lerp(S.a, S.b, 0.6); const T0 = W.t; const t = step(8, () => { stay(S.ax ? S.line : at, S.ax ? at : S.line); foeWake(f, false); f.see = true; f.seeT = 9; f.p.x = S.ax ? S.line + 1.1 : S.u; f.p.z = S.ax ? S.u : S.line + 1.1; return S.warn > 0 || S.v; }); say("one who hunts you kicks the chock out at you", t >= 0, t.toFixed(1)); step(3, () => FIGHT.hp < FIGHT.max); gone(f); heal(); } // prettier-ignore
      far(); H.roll.t = 0; H.roll.dir = -H.loads[0].dir; ev.length = 0; const t0 = W.t, u0 = H.loads.map(S => S.u).join(); H.loads.forEach(S => (S.v = S.warn = 0)); // prettier-ignore
      const t = step(6, () => H.loads.some(S => S.v > 0.4)); say("she rolls: heard first", soundAt("tailRollFar", t0) >= 0 && t > 1.5, t.toFixed(1) + " s before it runs"); // prettier-ignore
    }
  }
  if (hull === "choir") {
    const c = H.chimes.find(c => c.d.kind === "arch") || H.chimes[0], D = W.doors[c.d.id], q = W.plan.rooms.find(q => q.id === c.d.a), o = W.plan.rooms.find(q => q.id === c.d.b), k = W.kits[q.id].doors.find(d => d.door.id === c.d.id), e = W.kits[o.id].doors.find(d => d.door.id === c.d.id); // prettier-ignore
    if (D.m) doorSet(D.m, true), step(1.5);
    const cross = v => { stay(k.inX, k.inZ, Math.atan2(e.inZ - k.inZ, e.inX - k.inX)); step(1.8); ev.length = 0; heard.length = 0; const l = len2(e.inX - k.inX, e.inZ - k.inZ); let s = 0; step(l / v, () => { s += v / 60; BODY.x = lerp(k.inX, e.inX, s / l); BODY.z = lerp(k.inZ, e.inZ, s / l); BODY.vx = ((e.inX - k.inX) / l) * v; BODY.vz = ((e.inZ - k.inZ) / l) * v; }); return ev.filter(v => v[0] === "chime" && v[1].you).length; }; // prettier-ignore
    say("run through and they ring", cross(3) > 0), say("go slowly and they don't", cross(0.8) === 0); // prettier-ignore
    const f = foe(o, (o.x0 + o.x1) / 2, (o.z0 + o.z1) / 2);
    far(); step(2); ev.length = 0; // prettier-ignore
    if (f) { const far0 = free(q, (q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2); f.seen = 0; f.state = "idle"; f.way0 = [[...far0, 0, 1], [...free(o, (o.x0 + o.x1) / 2, (o.z0 + o.z1) / 2), 0, 1]]; f.wayN = 0; f.stay = 0; step(16, () => ev.some(v => v[0] === "chime")); say("one of them on a round rings them for you", ev.some(v => v[0] === "chime" && !v[1].you)); } // prettier-ignore
    if (f) { f.way0 = null; f.wary = false; f.seen = 0; f.awake = false; f.state = "idle"; f.ways = 0; f.home = [f.p.x, f.p.z, 0]; cross(3); step(0.5); say("they hear you ring", f.seen > 0.1 || f.wary || f.awake, f.seen.toFixed(2)); } // prettier-ignore
    gone(f);
    const u = row(/^Pull the stop/)[0];
    if (u) { const at = val(u.at), r = tailRoomOf(at[0], at[2]), g = foe(r, lerp(at[0], (r.x0 + r.x1) / 2, 0.7), lerp(at[2], (r.z0 + r.z1) / 2, 0.7)); far(); if (g) { u.go(); step(0.4); say("a shout goes no farther than the next man under a pipe", PLACE.shout < 5, PLACE.shout < 5 ? "" : JSON.stringify([PLACE.shout, TAIL_AIRS.open.length, r.id, at, FIGHT.down, ev.map(e => e[0])])); const t = step(27, () => ev.some(v => v[0] === "pipeShut")); say("one of them comes and pushes the pipe in", t >= 0, t.toFixed(1) + " s"); } gone(g); } // prettier-ignore
  }
  if (hull === "green") {
    const l = TAIL_GROWN.list.filter(b => b.W === W && !b.stop), b = l.find(b => b.dry && !tailIsDone("grown:" + b.id)), q = b && tailRoomOf(b.x, b.z); // prettier-ignore
    say("dry growth", !!b);
    const c = l.find(v => v !== b) || b, qc = tailRoomOf(c.x, c.z); // prettier-ignore
    stay(c.x, c.z), (BODY.low = 1); const f0 = { p: { x: c.x + 4, z: c.z } }; const still = PLACE.notice(f0, 4); c.shake = 1; const moved = PLACE.notice(f0, 4); c.shake = 0; say("still in it you are not seen, moving you are", still < 0.1 && moved > still * 3, `${still.toFixed(2)} -> ${moved.toFixed(2)}`); // prettier-ignore
    far();
    const g = foe(qc, c.x + 0.9, c.z); if (g) { c.shake = 0; heard.length = 0; let a = 0; step(1.5, () => { a += 1 / 60; g.p.v = 1; g.vx = 1; g.p.x = c.x + Math.cos(a * 5) * 0.2; g.p.z = c.z; g.p.v = 1; }); say("one of them in the growth rustles", c.shake > 0.1 && heard.some(h => h[0] === "tailRustle")); gone(g); } // prettier-ignore
    if (b) { const f = foe(q, b.x, b.z); if (f) { tailLight(b); const t = step(6, () => ((f.p.x = b.x), (f.p.z = b.z), f.dead || f.hp < 3)); say("fire hurts who stands in it, after it was heard", t >= 0.5, t.toFixed(1) + " s"); } const v0 = W.airs[q.id]; step(3); say("fire eats the air of its room", W.airs[q.id] < v0 - 0.02, `${v0.toFixed(2)} -> ${W.airs[q.id].toFixed(2)}`); const n = l.find(v => v.dry && !v.gone && v !== b); if (n) { const r = tailRoomOf(n.x, n.z); n.fire = 0; tailLight(n); step(1); W.airs[r.id] = 0.2; step(0.3); say("no air, no fire", !n.fire && !n.gone); } } // prettier-ignore
  }
  if (hull === "lockup") {
    const V = H.levers[0], u = row(/^Shut this room off/)[0]; // prettier-ignore
    H.round.t = 999;
    say("a lever", !!V && !!u);
    if (V && u) {
      const l = tailSealsOf(W, V.q), f = foe(V.q, (V.q.x0 + V.q.x1) / 2, (V.q.z0 + V.q.z1) / 2); // prettier-ignore
      l.forEach(D => doorSet(D.m, true));
      const out = l[0].d.a === V.q.id ? l[0].d.b : l[0].d.a, o = W.plan.rooms.find(q => q.id === out), to = free(o, (o.x0 + o.x1) / 2, (o.z0 + o.z1) / 2); // prettier-ignore
      far(); step(1); ev.length = 0; u.go(); // prettier-ignore
      const t = step(4, () => l.every(D => D.m.open < 0.05)), hold = Math.min(...l.map(D => D.held)); // prettier-ignore
      say("horn, then every door of the room shuts", t > 1.5, t.toFixed(1) + " s");
      if (f) {
        Object.assign(f, { state: "idle", seen: 0, wary: false, way0: [[...to, 0, 9]], stay: 0, pause: 0, wayN: 0, ways: 0 }); // (they want to go out)
        step(6);
        say("who is in there stays in there", tailRoomOf(f.p.x, f.p.z) === V.q);
        const t = step(30, () => tailRoomOf(f.p.x, f.p.z) !== V.q);
        say("and comes out when it lets go", t > 0, `${t.toFixed(1)} s later`);
        gone(f);
      }
      step(TAILQK.hold), u.go(), step(4); // prettier-ignore
      const D = l[0], k = W.kits[V.q.id].doors.find(d => d.door === D.d || d.door.id === D.id); stay(k.inX, k.inZ, 0); step(0.2); const w = PLACE.uses.find(v => v.tail === D); say("you can heave one open", /Heave/.test(w.say())); w.go(); step(5.5); say("and it gives", D.m.open > 0.9 && !(D.held > 0)); // prettier-ignore
    }
    far(); step(15); ev.length = 0; let round = null; for (let i = 0; i < 4 && !round; i++) { H.round.t = 0; step(0.1); round = ev.find(v => v[0] === "seal"); } // prettier-ignore
    say("the ship goes her own round", !!round || !Object.values(W.doors).some(D => D.eye && !tailPairOf(D) && tailPartOf(W, D.d.a) !== tailPartOf(W, D.d.b)), round ? round[1].doors.length + " doors" : "none between two parts");
  }
  if (hull === "lamp") {
    const L = H.lights[0], q = L.q, mid = free(q, (q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2), lit = () => { let s = 0; for (let i = 1; i < 4; i++) for (let j = 1; j < 4; j++) s += Math.min(1, lightAt(lerp(q.x0, q.x1, i / 4), 1.1, lerp(q.z0, q.z1, j / 4)) * 1.5) / 9; return s; }; // prettier-ignore
    far(); step(1); // prettier-ignore
    const was = lit(); tailSwitchSet(L, false, W); step(1.2); const now = lit(); // prettier-ignore
    say("dark when the switch is off", now < was * 0.35, `${was.toFixed(2)} -> ${now.toFixed(2)}`);
    const f = foe(q, ...mid);
    if (f) { L.dark = 0; const t = step(25, () => L.on); say("one of them goes and puts the light on again", t > 1, t.toFixed(1) + " s"); } // prettier-ignore
    const g = f && !f.dead ? f : foe(q, ...mid), sw = row(/^Lights/).find(u => len2(val(u.at)[0] - L.at[0], val(u.at)[2] - L.at[2]) < 0.1), p = free(q, ...L.front); // prettier-ignore
    if (g) {
      stay(...p, Math.atan2((q.z0 + q.z1) / 2 - p[1], (q.x0 + q.x1) / 2 - p[0])); step(0.3); foeWake(g, false); heal(); // prettier-ignore
      sw.go2(); const t = step(3, () => g.blind > 0); say("burnt up: they are blind", t >= 0.5, t.toFixed(2) + " s"); say("and so are you, if you looked", TAILV.dazzle > 0.8); // prettier-ignore
      step(1); say("they do not see you now", !g.see && !g.line); gone(g); // prettier-ignore
      TAILV.dazzle = 0; L.rest = 0; step(1); stay(...p, Math.atan2(p[1] - (q.z0 + q.z1) / 2, p[0] - (q.x0 + q.x1) / 2)); sw.go2(); step(1.2); say("not when you turned away", !(TAILV.dazzle > 0)); // prettier-ignore
    }
  }
  // (the water works: whether nobody is shut in, and who is struck or taken, is asked by tools/tail-yard.js --proof and --wade)
  if (hull === "cistern") {
    const Q = W.water, was = Q.zones.map(z => z.y), at = Q.at; // prettier-ignore
    far();
    tailSluiceGo(W);
    const t = step(6, () => Q.zones.some((z, i) => z.y > was[i] + 0.02));
    say("the water is heard before it comes", t >= 0.5 && t < 6, t.toFixed(1) + " s");
    step(20);
    say("and it stands in the next basin", Q.at === (at + 1) % 3 && Q.k >= 1 && Q.zones.some((z, i) => z.y > was[i] + 0.15), Q.zones.map((z, i) => was[i].toFixed(1) + " -> " + z.y.toFixed(1)).join(", ")); // prettier-ignore
  }
  if (!ok.length && !bad.length) bad.push("nothing is asked of this hull's danger");
  return { ship: run.ship, ok, bad };
};
async function danger() {
  const [b, p] = await open(), seeds = (args[0] || "1,2").split(",").map(Number); // prettier-ignore
  let bad = 0;
  for (const h of args[1] ? args[1].split(",") : HULLS)
    for (const s of seeds) {
      const r = await p.evaluate(dangerIn, [s, h]).catch(e => ({ ok: [], bad: [e.message.slice(0, 600)] }));
      bad += r.bad.length + p.errs.length;
      console.log(`${h} ${s}: ${r.bad.length ? "BAD: " + r.bad.join("; ") + "\n      " : ""}ok: ${r.ok.join("; ")}`);
      for (const e of p.errs.splice(0)) console.log("   " + e);
    }
  await b.close();
  console.log(bad ? bad + " FAULTS" : "all dangers bite, both ways");
  process.exitCode = bad ? 1 : 0;
}
(async () => {
  if (what === "plans") plans(+args[0] || 1000);
  else if (what === "same") await same();
  else if (what === "map") await map(args[0] || "/tmp/tail.svg");
  else if (what === "build") await build();
  else if (what === "why") await shutIn();
  else if (what === "shots") await shots();
  else if (what === "play") await play();
  else if (what === "arrive") await arrive();
  else if (what === "slices") await slices();
  else if (what === "danger") await danger();
  else if (what === "views") await views();
  else if (what === "keeper") await keeper();
})();
