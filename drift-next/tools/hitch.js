// Where our own script takes long in one frame, and why: node drift-next/tools/hitch.js [--who hauler] [--from N] [--to N] [--over 8] [--draw N] [--dir FOLDER] [--quiet]
// or --who places [--only well,bar]: every place by itself, walked through (quicker, and the story need not work)
// Plays the whole story as tools/journey.js does, and watches the browser from the inside: for every frame over the limit it says how much of it the browser
// spent sweeping memory, how much turning our text into code, and which function of ours the rest was in. --draw N: also draw every Nth frame, in a tiny
// window. The walk of a part is a line of its own; a hitch that is there in every run is true work. (NODE_PATH=$(npm root -g))
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"), os = require("os"); // prettier-ignore
const args = process.argv.slice(2), arg = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d), OVER = +arg("--over", 8), who = arg("--who", "hauler"), ways = () => (who === "places" ? PLACES_ALL.filter(p => !arg("--only") || arg("--only").split(",").includes(p[0])) : GO.players[who]), from = +arg("--from", 0), to = +arg("--to", 99), every = +arg("--draw", 0); // prettier-ignore
const DIR = path.resolve(arg("--dir", path.join(__dirname, ".."))), GO = require("./journey-ways.js"), TOOLS = require("./journey-hands.js"); // prettier-ignore
function WATCH(every) {
  // (nothing goes to the card: this machine has none, and the stand-in would eat the time we want to measure)
  for (const k of ["bufferData", "bufferSubData", "drawArrays", "drawArraysInstanced", "texSubImage2D", "texSubImage3D", "texImage2D", "clear"]) gl[k] = () => {}; // prettier-ignore
  const real = PLAYTEST.step, H = (window.HITCH = { list: [], n: 0, all: 0 }); // prettier-ignore
  PLAYTEST.step = (secs, fps) => {
    const a = performance.now();
    real(secs, fps);
    const b = performance.now();
    if (every && H.n % every === 0) drawNow();
    const c = performance.now();
    if (secs < 0.02) (H.n++, (H.all += b - a), c - a > 4 && H.list.push([a, c, b - a, PLACE.id, QUEST.step, WORLD.next ? WORLD.next.id : ""]));
  };
  // (somebody may be changing the words of a talk: an answer that is not there is the first one instead)
  J.talk = (...picks) => {
    J.s(14, () => TALK.on);
    for (let t = 0, n = 0; t < 200 && TALK.on; t++) {
      J.s(30, () => TALK.ready || !TALK.on);
      if (!TALK.on) break;
      const w = picks[n], i = w ? TALK.opts.findIndex(o => o[0].startsWith(w)) : TALK.opts.length - 1; // prettier-ignore
      if (i >= 0) n++;
      J.s(0.4);
      talkPick(i >= 0 ? i : t % TALK.opts.length);
      J.s(0.1);
    }
    J.s(0.3);
  };
  window.hitchSpin = () => { const t = performance.now(); while (performance.now() - t < 12); return t; }; // prettier-ignore
}
// the frames over the limit, each with what the samples inside it say
let CLOCK = 0;
function explain(prof, list, spun) {
  const by = new Map(prof.nodes.map(n => [n.id, n])), up = new Map(); // prettier-ignore
  for (const n of prof.nodes) for (const c of n.children || []) up.set(c, n.id);
  let t = prof.startTime, zero = null; // prettier-ignore
  const at = prof.samples.map((id, i) => ((t += prof.timeDeltas[i]), [t / 1000, id]));
  const spin = id => id && (/hitchSpin/.test(by.get(id).callFrame.functionName) || spin(up.get(id))), first = at.find(q => spin(q[1])); // prettier-ignore
  if (first) CLOCK = first[0] - spun;
  zero = CLOCK;
  const out = [];
  let i = 0;
  for (const [a, b, play, place, step, next] of list) {
    if (b - a < OVER) continue;
    while (i < at.length && at[i][0] - zero < a) i++;
    const self = {}, whole = {}; // prettier-ignore
    let gc = 0, code = 0, held = 0, last = a; // prettier-ignore
    for (let j = i; j < at.length && at[j][0] - zero <= b; j++) {
      const ms = at[j][0] - zero - last, n = by.get(at[j][1]), f = n.callFrame.functionName; // prettier-ignore
      last += ms;
      if (ms > 2) { held += ms; continue; } // (no sample for so long: the machine was busy with something else) // prettier-ignore
      if (f === "(garbage collector)") { gc += ms; continue; } // prettier-ignore
      if (f === "(program)" || f === "(idle)") { code += ms; continue; } // prettier-ignore
      const seen = new Set();
      for (let q = at[j][1], k = 0; q; q = up.get(q), k++) {
        const c = by.get(q).callFrame, name = c.functionName + (c.url && !/^debugger|evaluate/.test(c.url) ? ":" + c.url.split("/").pop().split(".")[0] + ":" + (c.lineNumber + 1) : ""); // prettier-ignore
        if (!c.url || !/\/(js|content)\//.test(c.url) || seen.has(name)) { if (!k) self[c.functionName] = (self[c.functionName] || 0) + ms; continue; } // prettier-ignore
        seen.add(name);
        whole[name] = (whole[name] || 0) + ms;
        if (!k) self[name] = (self[name] || 0) + ms;
      }
    }
    held += Math.max(0, b - last - 0.5);
    const top = (o, n) => Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, n).filter(e => e[1] > 0.7).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(", "); // prettier-ignore
    out.push({ ms: b - a, play, place, step, next, gc, code, held, own: b - a - gc - code - held, self: top(self, 6), whole: top(whole, 14) });
  }
  return out;
}
// --who places: every place by itself, walked through from room to room, with what goes on in it
const roam = ([id, secs, set]) => {
  if (!J.menu) ((J.menu = true), menuShut(), J.s(0.1));
  const t = performance.now();
  placeStart(id);
  ((QUEST.on = false), (HUD.menu = null), (PLAYING = true));
  if (set) (0, eval)(set);
  drawNow();
  const open = performance.now() - t, end = J.clock + secs; // prettier-ignore
  let n = 1; // prettier-ignore
  while (J.clock < end) {
    if (typeof FIGHT !== "undefined") FIGHT.hp = 5;
    PLAYING = true;
    if (TALK.on) { J.s(0.5); TALK.ready && talkPick(0); continue; } // prettier-ignore
    const r = PLACE.rooms[n++ % PLACE.rooms.length], b = r.bounds, x = b[0] + (b[2] - b[0]) * hash(n * 3.1), z = b[1] + (b[3] - b[1]) * hash(n * 7.7); // prettier-ignore
    const way = HELM.on ? null : J.path(x, z, 0.5);
    if (!way) { (BODY.yaw += 0.9), J.s(0.5); continue; } // prettier-ignore
    for (let j = 0; j < way.length && J.clock < end && !TALK.on; j += 4) {
      const [px, pz] = way[Math.min(way.length - 1, j + 3)];
      for (let k = 0; k < 60 && Math.hypot(px - BODY.x, pz - BODY.z) > 0.12 && !TALK.on; k++) ((BODY.yaw = Math.atan2(pz - BODY.z, px - BODY.x)), PLAYTEST.hold("KeyW ShiftLeft"), J.s(1 / 60));
    }
    PLAYTEST.hold();
  }
  return { open };
};
const FIRE = "FOES.noWaves = false; window.shootOn = setInterval(() => 0, 1e9)";
const PLACES_ALL = [["berth-row", 40], ["well", 40], ["bar", 25], ["docks", 40], ["lane", 15], ["ship", 15], ["flight", 40], ["adrift", 20], ["outside", 15], ["bigship", 40], ["cell", 25], ["raid", 35], ["arena", 40, FIRE]].map(([id, secs, set]) => [id, roam, [id, secs, set]]); // prettier-ignore
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: every ? { width: 96, height: 54 } : { width: 640, height: 360 } }), c = await p.context().newCDPSession(p); // prettier-ignore
  p.on("pageerror", e => console.log("ERR", e.message));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + DIR + "/index.html");
  await p.evaluate(() => localStorage.clear());
  await p.evaluate(TOOLS);
  await p.evaluate(GO.TOOLS);
  await p.evaluate(WATCH, every);
  await c.send("Profiler.enable");
  await c.send("Profiler.setSamplingInterval", { interval: 250 });
  if (from) await p.evaluate(t => { localStorage.setItem(SAVE_KEY, t); saveLoad(); menuShut(); PLAYING = true; J.loading = true; J.s(3); J.loading = false; }, fs.readFileSync(path.join(os.tmpdir(), `journey-${who}-${from}.json`), "utf8")); // prettier-ignore
  const all = [], load = os.loadavg()[0].toFixed(1); // prettier-ignore
  let n = 0, frames = 0; // prettier-ignore
  for (const [name, f, a] of ways()) {
    if (n++ < from) continue;
    if (n > to) break;
    if (n === 1 + from) await p.evaluate(() => typeof peopleReady === "function" && (peopleReady(1e9), 0)); // (as after some seconds in the menu)
    await c.send("Profiler.start");
    const spun = await p.evaluate(() => ((HITCH.list = []), (HITCH.n = 0), hitchSpin()));
    const r = await p.evaluate(f, a).catch(e => ({ err: e.message.split("\n").slice(0, 3).join(" ") }));
    const got = await p.evaluate(() => [HITCH.list, HITCH.n]), { profile } = await c.send("Profiler.stop"), rows = explain(profile, got[0], spun); // prettier-ignore
    frames += got[1];
    all.push(...rows);
    console.log(`${r && r.err ? "STOPPED " + r.err : "part"} ${n} ${name}: ${got[1]} frames, ${rows.length} over ${OVER} ms, ${rows.filter(q => q.own > OVER).length} of them by our own work${r && r.open ? `; opening it ${r.open.toFixed(0)} ms` : ""}`);
    if (!args.includes("--quiet")) for (const q of rows) console.log(`   ${q.ms.toFixed(0)} ms (sweep ${q.gc.toFixed(0)}, browser ${q.code.toFixed(0)}, machine ${q.held.toFixed(0)}, ours ${q.own.toFixed(0)}, drawing ${(q.ms - q.play).toFixed(0)}) ${q.place} ${q.step}${q.next ? " +" + q.next : ""}\n      in: ${q.whole}\n      self: ${q.self}`); // prettier-ignore
    if (r && r.err && who !== "places") break;
  }
  console.log(`${frames} frames, ${all.length} over ${OVER} ms, worst ${Math.max(0, ...all.map(q => q.ms)).toFixed(0)} ms; by our own work ${all.filter(q => q.own > OVER).length}; the machine's load ${load}`);
  await b.close();
})();
