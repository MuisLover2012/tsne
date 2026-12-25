// What stalls the first time it happens: node drift-next/tools/firsts.js [--runs 3] [--over 2] [--dir FOLDER] [--only shot,bag] [--why]
// In a fresh page each time: the first shot of every gun, first blood, first death, first crate, first lamp, a wave, the menus, a save. For each it says the
// slowest frame of the 40 that follow (middle and worst of the runs, ms), beside the middle frame before it, and what was made for the card in that frame:
// programs, buffers, their KB, and how many movers and groups were made ready. --why: which of our functions the slowest frame of the last run was in.
// --ways: instead, from place to place as a door or the lift does it: the next place made while you stand in this one, the change-over, and 90 frames there.
// The ms are the processor time of the page's own thread (Linux tells it), not the clock's, so what else runs on the machine does not count.
// (Nothing really goes to the card: this machine has none. What a real card needs at a first use is not in here. NODE_PATH=$(npm root -g))
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const args = process.argv.slice(2), arg = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d), RUNS = +arg("--runs", 3), only = arg("--only", ""), WHY = args.includes("--why"), DIR = path.resolve(arg("--dir", path.join(__dirname, ".."))); // prettier-ignore
// in the page: counts what is asked of the card, and steps frame by frame
function TOOLS() {
  const N = (window.CARD = { programs: 0, buffers: 0, bytes: 0, tex: 0, movers: 0, groups: 0, calls: 0, sound: 0 });
  const size = v => (typeof v === "number" ? v : v ? v.byteLength : 0);
  for (const k of ["drawArrays", "texSubImage2D", "texSubImage3D", "clear"]) gl[k] = () => {};
  gl.drawArraysInstanced = () => N.calls++;
  gl.bufferData = (a, v) => ((N.bytes += size(v)), 0);
  gl.bufferSubData = (a, b, v, s, n) => ((N.bytes += n ? n * v.BYTES_PER_ELEMENT : size(v)), 0);
  const count = (o, f, k) => { const real = o[f]; o[f] = function (...a) { N[k]++; return real.apply(this, a); }; }; // prettier-ignore
  count(WebGL2RenderingContext.prototype, "createProgram", "programs");
  count(gl, "createBuffer", "buffers");
  count(gl, "createTexture", "tex");
  count(window, "moverReady", "movers");
  count(window, "groupMake", "groups");
  window.FIRST = {
    frame(k = 1 / 60) {
      const was = { ...N }, a = performance.now(); // prettier-ignore
      if (PLAYING) FIGHT.hp = FIGHT.max;
      if (PLAYING) PLAYTEST.step(k);
      else if (typeof menuIdle === "function") menuIdle(3);
      else peopleReady(3);
      drawNow();
      const b = performance.now(), o = { a, b, ms: b - a }; // prettier-ignore
      for (const q in N) o[q] = N[q] - was[q];
      return o;
    },
    // frame number i after `f`, which is done in the first of them
    go(i) {
      const a = performance.now(); // prettier-ignore
      if (i === 0) FIRST.f();
      const o = FIRST.frame();
      return ((o.a = a), o);
    },
    wait(n) { for (let i = 0; i < n; i++) FIRST.frame(); }, // prettier-ignore
    foe: () => FOES.list.find(f => !f.dead && !f.off && f.K && !f.K.fly && !f.shield),
    gun(id) { GUN.have.includes(id) || GUN.have.push(id); GUN.state = "ready"; gunTake(id); }, // prettier-ignore
    fire() { FIRST.yaw ??= BODY.yaw; GUN.rest = 0; GUN.state = "ready"; fightMouse(0, true); FIRST.wait(1); fightMouse(0, false); }, // prettier-ignore
    spin: () => { const t = performance.now(); while (performance.now() - t < 12); return t; }, // prettier-ignore
  };
}
// what is tried, in this order. Each runs in the page
const EVENTS = [
  ["enter the hall", () => (placeStart("arena"), (window.HOLD = 0)), 30],
  ["its first moment", () => (playGo(), (FOES.noWaves = true)), 30],
  ["they see you", () => FOES.list.forEach(f => f.off || foeWake(f, false))],
  ["first shot", () => (FIRST.gun("tack"), FIRST.fire())],
  ["first hit", () => { const f = FIRST.foe(), q = f.p.chest.p; foeHurt(f, 1, [1, 0, 0], [q[0], q[1], q[2]], false); }], // prettier-ignore
  ["first death", () => { const f = FIRST.foe(), q = f.p.chest.p; foeHurt(f, 99, [1, 0, 0], [q[0], q[1], q[2]], false); }], // prettier-ignore
  ["second death", () => { const f = FIRST.foe(), q = f.p.chest.p; foeHurt(f, 99, [1, 0, 0], [q[0], q[1], q[2]], true); }], // prettier-ignore
  ["first crate", () => crateBreak(PLACE.rooms.flatMap(r => r.units || []).find(u => !u.broken), [1, 0, 0], 2)],
  ["second crate", () => crateBreak(PLACE.rooms.flatMap(r => r.units || []).find(u => !u.broken), [1, 0, 0], 2)],
  ["first lamp", () => { const l = DRAW.lamps.find(l => l.face || (l.faces && l.faces[0])); lampBreak(l, l.face || l.faces[0]); }], // prettier-ignore
  ["you are hit", () => fightHurt(1, BODY.x + 2, BODY.z)],
  ["a dodge", () => moveDodge()],
  ["slow time", () => slowStart()],
  ["a burst", () => armBurst(BODY.x + 3, 1, BODY.z, 2.5, 2)],
  ["take: ", "guns"],
  ["a wave", () => { FOES.list.forEach(foeAway); FOES.noWaves = false; FOES.pause = 4.5; }], // prettier-ignore
  ["a save", () => { QUEST.on = true; saveNow(); QUEST.on = false; }], // prettier-ignore
  ["open: bag", () => uiOpen("items")],
  ["back", () => playGo()],
  ["open: skills", () => uiOpen("skills")],
  ["open: you", () => (menuOpen("you"), 0)],
  ["open: tasks", () => (menuOpen("tasks"), 0)],
  ["pause", () => (playGo(), playStop())],
  ["on again", () => playGo()],
  ["found a thing", () => gearGive("snack")],
  ["the ship's hall", () => (placeStart("bigship"), playGo())],
];
// the processor time of thread `pid` so far, ms (once it has gone to sleep again: only then it is up to date)
function ran(pid) {
  for (let was = -1, same = 0; ; ) {
    const v = +fs.readFileSync(`/proc/${pid}/task/${pid}/schedstat`, "utf8").split(" ")[0], st = fs.readFileSync(`/proc/${pid}/task/${pid}/stat`, "utf8").split(") ")[1][0]; // prettier-ignore
    if (v === was && st === "S" && ++same > 1) return v / 1e6;
    if (v !== was) same = 0;
    was = v;
  }
}
const WAYS = [["berth-row", "well"], ["well", "bar"], ["well", "docks"], ["docks", "lane"], ["lane", "adrift"], ["docks", "raid"], ["adrift", "bigship"]]; // prettier-ignore
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--js-flags=--expose-gc"] }), all = new Map(), sys = await b.newBrowserCDPSession(); // prettier-ignore
  const renderers = async () => (await sys.send("SystemInfo.getProcessInfo")).processInfo.filter(q => q.type === "renderer").map(q => q.id); // prettier-ignore
  const ways = new Map();
  let why = [];
  for (let r = 0; r < RUNS; r++) {
    const p = await b.newPage({ viewport: { width: 96, height: 54 } }), c = await p.context().newCDPSession(p); // prettier-ignore
    p.on("pageerror", e => console.log("ERR", e.message));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto("file://" + DIR + "/index.html");
    await p.evaluate(TOOLS);
    // (as after some seconds in the menu; and the busiest one is this page)
    const T0 = new Map((await renderers()).map(q => [q, ran(q)]));
    await p.evaluate(() => { for (let i = 0; i < 700; i++) (typeof menuIdle === "function" ? menuIdle(8) : peopleReady(8)); }); // prettier-ignore
    const pid = [...T0].sort((x, y) => ran(y[0]) - y[1] - (ran(x[0]) - x[1]))[0][0];
    const guns = await p.evaluate(() => Object.keys(GUNS));
    const list = EVENTS.flatMap(e => e[1] === "guns" ? guns.flatMap(id => [["take: " + id, `() => FIRST.gun("${id}")`], ["fire: " + id, `() => FIRST.fire()`]]) : [e]); // prettier-ignore
    let told = null; // (--ways --why: who wants to hear of every frame)
    const one = async i => { const a = ran(pid), o = await p.evaluate(i => FIRST.go(i), i); o.ms = ran(pid) - a; if (told) told(o); return o; }; // prettier-ignore
    if (args.includes("--ways")) {
      for (const [from, to] of WAYS) {
        const key = from + " > " + to, row = ways.get(key) || ways.set(key, { calm: [], make: [], swap: [], there: [] }).get(key); // prettier-ignore
        if (only && !key.includes(only)) continue;
        await p.evaluate(id => (placeStart(id), playGo(), (QUEST.on = false), void (FIRST.f = () => 0)), from);
        for (let i = 0; i < 90; i++) (await one(-1), await p.evaluate(() => { TALK.on && TALK.ready && talkPick(0); })); // prettier-ignore
        const seen = [], look = WHY && r === RUNS - 1; // prettier-ignore
        let spun = 0;
        let stage = "make";
        told = look ? o => seen.push([`${key} ${stage} ${o.ms.toFixed(1)}`, o]) : null;
        if (look) (await c.send("Profiler.enable"), await c.send("Profiler.setSamplingInterval", { interval: 200 }), await c.send("Profiler.start"), (spun = await p.evaluate(() => FIRST.spin())));
        const on = []; for (let i = 0; i < 30; i++) on.push((await one(-1)).ms); // prettier-ignore
        row.calm.push(...on);
        await p.evaluate(id => void (gc(), (FIRST.f = () => worldNear(id))), to);
        for (let i = 0, n = 0; n < 3 && i < 4000; i++) { row.make.push((await one(i)).ms); if (await p.evaluate(id => worldReady(id), to)) n++; } // prettier-ignore
        await p.evaluate(id => void (gc(), (FIRST.f = () => worldJoin(id, {}))), to);
        stage = "swap and after";
        const L = []; for (let i = 0; i < 90; i++) L.push((await one(i)).ms); // prettier-ignore
        row.swap.push(L.slice(0, 4).reduce((a, b) => Math.max(a, b)));
        row.there.push(...L.slice(4));
        if (look) for (const [k, w] of explain((await c.send("Profiler.stop")).profile, seen.filter(q => q[1].ms > 5.5), spun)) console.log(k + "   " + w); // prettier-ignore
      }
      await p.close();
      continue;
    }
    if (WHY && r === RUNS - 1) (await c.send("Profiler.enable"), await c.send("Profiler.setSamplingInterval", { interval: 200 }), await c.send("Profiler.start"));
    const spun = await p.evaluate(() => FIRST.spin());
    for (const [name, f, n] of list) {
      const skip = only && !["enter the hall", "its first moment"].includes(name) && !only.split(",").some(q => name.includes(q)); // prettier-ignore
      if (skip) continue;
      const calm = [], L = []; // prettier-ignore
      await p.evaluate(`void (gc(), (FIRST.f = ${f}))`); // (memory is swept before, so that a big sweep, which comes when it likes, is in nobody's number)
      try {
        for (let i = 0; i < 15; i++) calm.push((await one(-1)).ms);
        for (let i = 0; i < (n || 40); i++) L.push(await one(i));
      } catch (e) { console.log(name, "FAULT", e.message.split("\n")[0]); continue; } // prettier-ignore
      const w = L.reduce((p, q) => (q.ms > p.ms ? q : p)), sum = k => L.reduce((p, q) => p + q[k], 0), most = k => Math.max(...L.map(q => q[k])); // prettier-ignore
      const o = { calm: calm.sort((p, q) => p - q)[7], ms: w.ms, at: L.indexOf(w), a: w.a, b: w.b, programs: sum("programs"), buffers: sum("buffers"), kb: most("bytes") / 1024, tex: sum("tex"), movers: most("movers"), groups: most("groups") }; // prettier-ignore
      (all.get(name) || all.set(name, []).get(name)).push(o);
      if (WHY && r === RUNS - 1) why.push([name, o]);
    }
    if (WHY && r === RUNS - 1) why = explain((await c.send("Profiler.stop")).profile, why, spun);
    await p.close();
  }
  if (ways.size) {
    const q = (L, k) => [...L].sort((a, b) => a - b)[Math.min(L.length - 1, Math.floor(L.length * k))].toFixed(1).padStart(6); // prettier-ignore
    console.log("from > to".padEnd(22) + "usual   while it is made: frames  middle  99 of 100  worst    change-over: middle  worst    the 86 frames after: middle  99 of 100  worst");
    for (const [k, r] of ways) if (r.make.length) console.log(`${k.padEnd(20)} ${q(r.calm, 0.5)}  ${" ".repeat(18)}${String(Math.round(r.make.length / RUNS)).padStart(6)}  ${q(r.make, 0.5)}  ${q(r.make, 0.99)}  ${q(r.make, 1)}  ${" ".repeat(12)} ${q(r.swap, 0.5)} ${q(r.swap, 1)}  ${" ".repeat(20)} ${q(r.there, 0.5)}  ${q(r.there, 0.99)}  ${q(r.there, 1)}`); // prettier-ignore
    return void (await b.close());
  }
  const mid = (L, k) => L.map(o => o[k]).sort((p, q) => p - q)[L.length >> 1];
  console.log("what".padEnd(20) + " usual  middle  worst  frame  programs buffers  KB/frame textures movers groups");
  for (const [name, L] of all) console.log(`${name.padEnd(20)} ${mid(L, "calm").toFixed(1).padStart(5)} ${mid(L, "ms").toFixed(1).padStart(7)} ${Math.max(...L.map(o => o.ms)).toFixed(1).padStart(6)} ${String(mid(L, "at")).padStart(5)} ${String(mid(L, "programs")).padStart(8)} ${String(mid(L, "buffers")).padStart(8)} ${mid(L, "kb").toFixed(0).padStart(8)} ${String(mid(L, "tex")).padStart(8)} ${String(mid(L, "movers")).padStart(6)} ${String(mid(L, "groups")).padStart(6)}${why.length ? "   " + (why.find(w => w[0] === name) || [])[1] : ""}`); // prettier-ignore
  await b.close();
})();
// the functions the time from a to b went into, those that hold others too
function explain(prof, rows, spun) {
  const by = new Map(prof.nodes.map(n => [n.id, n])), up = new Map(); // prettier-ignore
  for (const n of prof.nodes) for (const c of n.children || []) up.set(c, n.id);
  let t = prof.startTime;
  const at = prof.samples.map((id, i) => ((t += prof.timeDeltas[i]), [t / 1000, id])), spin = id => id && (/spin/.test(by.get(id).callFrame.functionName) || spin(up.get(id))), zero = at.find(q => spin(q[1]))[0] - spun; // prettier-ignore
  return rows.map(([name, o]) => {
    const whole = {}; let last = o.a; // prettier-ignore
    for (const [when, id] of at) {
      if (when - zero < o.a || when - zero > o.b) continue;
      const ms = when - zero - last, seen = new Set(); // prettier-ignore
      last += ms;
      for (let q = id, k = 0; q; q = up.get(q), k++) {
        const f = by.get(q).callFrame, n = (f.functionName || "?") + (f.url && /\/(js|content)\//.test(f.url) ? ":" + f.url.split("/").pop().split(".")[0] : ""); // prettier-ignore
        if (seen.has(n) || (!/:/.test(n) && k) || /^(step|tick|callSafe|drawNow|drawFrame|sceneTick|fightTick|foesTick|gunsTick):/.test(n)) continue;
        seen.add(n);
        whole[n] = (whole[n] || 0) + ms;
      }
    }
    return [name, Object.entries(whole).sort((x, y) => y[1] - x[1]).slice(0, 11).filter(e => e[1] > 0.4).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(", ")]; // prettier-ignore
  });
}
