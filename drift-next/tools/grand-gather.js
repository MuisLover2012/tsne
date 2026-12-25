// Plays Orsa Toll's yard (place `gather`, content/grand/gather.js, js/78-gather.js) by code: node tools/grand-gather.js [--only name] [--pics DIR]
// Every choice of the first day, every return, a save in the middle. One line each, ok or WRONG. Each round in a page of its own, the clock stepped by hand.
require("./fast.js"); // (Mesa: five times faster)
const { chromium } = require("playwright"), path = require("path"), fs = require("fs");
const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? "" : process.argv[i + 1] || "yes"; }; // prettier-ignore
const only = arg("--only"), pics = arg("--pics");
let wrong = 0;
const line = (ok, name, more = "") => (ok || wrong++, console.log(`${ok ? "ok   " : "WRONG"} ${name}${more ? "  (" + more + ")" : ""}`));

// what runs in the page
function helpers() {
  window.T = {
    log: [], n: 0, worst: 0, errs: [],
    step(secs) { for (let i = Math.round(secs * 30); i-- > 0; ) { const t = performance.now(); time += 1 / 30; tick(1 / 30); const d = performance.now() - t; T.n++; T.sum = (T.sum || 0) + d; if (T.n > 60 && d > T.worst) T.worst = d; } },
    until(f, max = 60) { let t = 0; while (!f() && t < max) (T.step(0.25), (t += 0.25)); return f() ? t : -1; },
    // answer the open talk: the option whose words hold one of `picks`, else the first
    talk(picks, max = 90) {
      let t = 0;
      while (TALK.on && t < max) {
        const o = TALK.opts;
        if (TALK.ready && o) { let i = o.findIndex(x => picks.some(p => x[0].includes(p))); if (i < 0) i = 0; T.log.push("> " + o[i][0]); talkPick(i); }
        T.step(0.25); t += 0.25;
      }
      return !TALK.on;
    },
    use(words) { const u = PLACE.uses.find(u => (typeof u.say === "function" ? u.say() : u.say || "").includes(words)); if (!u) return false; u.go(); return true; },
    at(x, z, yaw = 0) { bodyPlace(x, z, yaw); BODY.pose = null; },
  };
}

// the whole first day, with these choices
function firstDay(c) {
  const out = [], ok = (b, n, m) => out.push([!!b, n, m || ""]), G = GATHER; // prettier-ignore
  const beat = (b, max) => { const t = T.until(() => G.beat === b, max); ok(t >= 0, `beat ${b}`, t < 0 ? "still at " + G.beat : t.toFixed(0) + " s"); return t >= 0; }; // prettier-ignore
  QUEST.from = undefined;
  if (c.from) factSet("me.from", c.from);
  grandTry("gather");
  ok(T.until(() => PLACE.id === "gather" && G.beat === "walk", 30) >= 0, "in the yard, she waits");
  const walkTo = (x, z) => T.at(x, z, Math.atan2(-z, 39 - x));
  T.step(1); walkTo(27.8, 28);
  const t0 = T.until(() => G.leg >= 1, 40); ok(t0 >= 0, "she walks ahead into the gallery", t0 + " s");
  T.until(() => G.leg >= 2, 30); walkTo(38, 28.4); T.until(() => G.leg >= 4, 40); walkTo(41, 26); ok(T.until(() => G.leg >= 5, 30) >= 0, "bells, doors, and the door out");
  T.step(4); walkTo(41, 21);
  T.step(0.5); ok(G.beat === "first" && G.look && !STAGE.on, "out by the covered way, and no film");
  T.at(41, 14.4, -1.57);
  if (!beat("whole", 45)) return out;
  ok(fact("gather.held") === false && !PLACE.L.bent.hidden, "nobody took the line: the rail is bent"); T.until(() => !G.look, 20);
  ok(T.until(() => !gatherWho("toll").path, 30) >= 0, "she walks under it");
  walkTo(38.8, 13); T.step(1); ok(TALK.on, "she speaks under it");
  T.talk(c.whole || ["for?", "And then"]);
  if (!beat("line", 10)) return out;
  T.until(() => !gatherWho("hadek").path, 60); walkTo(40, 12.6); T.step(8);
  if (c.line === false) T.until(() => G.beat === "eat", 40);
  else { walkTo(39.5, 7.8); T.step(2.5); ok(RING.rule && RING.rule.hold, "over the line, and the ring counts"); walkTo(39.5, 10.6); T.step(1); }
  ok(fact("gather.line") === (c.line !== false), "the line: " + fact("gather.line"));
  if (!beat("eat", 5)) return out;
  T.at(31, -26.4, -1.5); T.step(10);
  ok(["oru", "lisk", "jory"].every(id => gatherWho(id) && gatherWho(id).sitting), "they come and sit", ["oru", "lisk", "jory", "ammet", "quill", "bett", "nell"].filter(id => !gatherWho(id).sitting).join(" "));
  ok(T.use("Sit down at nine"), "seat nine"); T.until(() => G.ask, 40); ok(!!G.ask, "his ring, and four ways"); T.step(2.2);
  // (by your eyes and your hands: his face, hers, or your own legs)
  if (c.jory === "help") { KEYS.KeyS = true; T.step(0.3); KEYS.KeyS = false; }
  else if (c.jory === "spoke" || c.jory === "bread") for (let i = 0; i < 90 && G.ask; i++) { const q = gatherWho(c.jory === "spoke" ? "toll" : "jory").head(), e = bodyCam(1).eye; BODY.yaw = Math.atan2(q[2] - e[2], q[0] - e[0]); BODY.pitch = Math.atan2(q[1] - e[1], len2(q[0] - e[0], q[2] - e[2])); drawNow(); KEYS.KeyE = i > 8; T.step(1 / 30); }
  KEYS.KeyE = false; T.until(() => !G.ask, 14);
  if (c.jory === "help") { if (!beat("pump", 20)) return out; T.at(54.6, -28.4, 0); ok(T.until(() => !gatherWho("jory").path, 60) >= 0, "with Jory to the cock"); T.step(1); ok(T.use("Shut the cock"), "the cock"); }
  if (!beat("work", 30)) return out;
  if (BODY.pose) { KEYS.KeyS = true; T.step(0.4); KEYS.KeyS = false; T.step(2); }
  if (c.jory === "help") for (let i = 0; i < 2; i++) { T.at(47.8, 19, 1.5); T.step(0.5); ok(T.use("Take a plate"), "a plate"); T.at(45.6, 12.4, -1.5); T.step(0.5); ok(T.use("Set it down"), "set down"); T.step(1); }
  if (!beat("rack", 90)) return out;
  T.until(() => STAGE.fade > 0.95, 10); ok(STAGE.fade > 0.95 && !BODY.pose, "evening, on your feet");
  ok(fact("gather.jory") === (c.jory || "still"), "gather.jory " + fact("gather.jory"));
  T.at(50.9, -31.6, -2); T.step(6); ok(T.use("Lie down"), "bunk nine");
  if (!beat("night", 12)) return out;
  ok(T.until(() => STAGE.act && ["sleep", "sing"].includes(STAGE.act.gather), 40) >= 0, "awake in the dark"); ok(gatherL().r.every(l => (l.on || 0) < 0.2), "the lamps of the rack are out", gatherL().r.map(l => (+l.on).toFixed(2)).join(" "));
  if (c.night === "up") {
    KEYS.KeyW = true; T.step(0.2); KEYS.KeyW = false; T.step(3); ok(!BODY.pose, "you get up");
    if (c.caught) { const h = gatherWho("hadek"); T.at(47, -19, Math.PI / 2); let t = T.until(() => { BODY.x = h.x + Math.cos(h.yaw) * 4; BODY.z = h.z + Math.sin(h.yaw) * 4; return TALK.on; }, 60); ok(t >= 0, "Hadek finds you", t + " s"); T.talk(["sleep"]); T.step(4); }
    T.at(55.2, -31, 0); T.step(0.5); ok(T.use("Lift the blanket"), "the blanket"); T.step(0.3); ok(T.use("Take the grate"), "the grate");
    T.at(59, -30.4, 0); T.step(1); const o = gatherWho("oru"); ok(o && !o.hidden && len2(o.x - 60.9, o.z + 28.7) < 2, "Oru is in the still"); ok(T.use("Go closer"), "closer"); T.talk(["Whisper", "look at it"]);
    ok(fact("gather.duct"), "you know the still"); T.at(51, -31.6, 0); T.step(1); ok(T.use("Lie down"), "back to bed");
  } else { KEYS.KeyE = false; T.step(0.2); KEYS.KeyE = true; T.step(2); KEYS.KeyE = false; }
  if (!beat("order", 20)) return out;
  T.step(6); ok(!BODY.pose && STAGE.fade > 0.9, "morning, on your feet"); walkTo(49, 25);
  ok(T.until(() => TALK.on, 10) >= 0, "her first order");
  if (c.order === "no" || c.order === "nono") {
    T.talk(["No"]); T.step(1); ok(fact("gather.refused"), "refused"); T.at(33, -23.5, 2); T.step(12); ok(gatherL().bowls.every(b => b.hidden), "nobody eats at noon"); T.at(36, 24, 0); T.step(1); walkTo(49, 25); ok(T.until(() => TALK.on, 10) >= 0, "asked again"); T.talk([c.order === "nono" ? "No" : "I'll fetch it"]);
  } else T.talk(c.price ? ["What do I get", c.price] : ["I'll fetch it"]);
  if (!beat("car", 20)) return out;
  T.at(58, 14, 0); T.step(1.5); T.at(66.3, 13.6, -1); T.step(1); ok(T.use("Pull the lever"), "the lever"); 
  window.lungGo = undefined; const s = GRAND.find(g => g[0] === "lung"); s[1] = () => {}; const st = STORY.find(q => q.id === "lung"); st.begin = () => {};
  ok(T.until(() => fact("grand.gather"), 20) >= 0, "the chapter is over", "first: " + fact("gather.first") + ", price: " + (fact("gather.price") || "none"));
  ok(STAGE.fadeTo === 1 && len2(BODY.x - 66.3, BODY.z - 13.6) < 2, "you stand in the car, and it is light");
  return out;
}
// what changed when you come home
function comeHome(c) {
  const out = [], ok = (b, n, m) => out.push([!!b, n, m || ""]), G = GATHER; // prettier-ignore
  for (const k in c.facts || {}) factSet(k, c.facts[k]);
  QUEST.on = true; QUEST.step = "none"; STAGE.fade = STAGE.fadeTo = 0;
  let seen = 0;
  if (c.here) { placeStart("gather"); } else playGo();
  wholeNow; gatherGo(c.why, () => seen++);
  ok(T.until(() => PLACE.id === "gather" && STAGE.fade > 0.9, 40) >= 0, "home, and the lights are up");
  T.step(3); if (c.why !== "last") T.at(47, 12, Math.PI); T.step(0.5);
  const film = !!G.hang; ok(!STAGE.on, "no film"); T.until(() => !G.hang && seen, 90); T.step(1);
  ok(film === !!c.film, film ? "a piece goes in, whoever does it" : "nothing goes in"); ok(seen === 1, "then called once", "" + seen);
  ok(wholeNow() === c.whole, "her ship is at " + wholeNow());
  ok(PEOPLE.filter(p => !p.hidden).length >= 6, "people about", PEOPLE.filter(p => !p.hidden).length + "");
  if (c.who) ok(gatherWho(c.who), c.who + " lives here now");
  return out;
}
// saved in the middle, and opened again
function midSave(c) {
  const out = [], ok = (b, n, m) => out.push([!!b, n, m || ""]); // prettier-ignore
  grandTry("gather"); T.until(() => GATHER.beat === "walk", 30);
  for (const k in c.facts || {}) factSet(k, c.facts[k]);
  gatherBeat(c.beat); T.step(1); BODY.pose = null; if (TALK.on) talkShut(); SAVE.last = 0; saveNow();
  placeStart("berth-row"); T.step(0.5); GATHER.beat = "";
  ok(saveLoad(), "loaded"); playGo(); T.step(2);
  ok(PLACE.id === "gather" && GATHER.beat === c.want, `saved at ${c.beat}, back at ${GATHER.beat}`); ok(STAGE.fadeTo === 1, "not in the dark"); ok(gatherWho("toll"), "she is there");
  return out;
}
// hand over hand: my lever into the Old Wind, home, her list, the tug, the car to the Long Look, home, the last night
function story() {
  const out = [], ok = (b, n, m) => out.push([!!b, n, m || ""]), up = id => T.until(() => PLACE.id === id && STAGE.fade > 0.85, 60) >= 0; // prettier-ignore
  grandTry("gather"); T.until(() => GATHER.beat === "walk", 30); gatherBeat("car"); T.at(66.3, 13.6, -1); T.step(1); T.use("Pull the lever");
  ok(up("lung"), "the car goes to the Old Wind", PLACE.id); T.step(2);
  factSet("lung.end", "took"); factSet("lung.folk", "out"); stageFade(0, 0.2); T.step(1); grandDone("lung");
  ok(up("gather") && QUEST.step === "quota", "home from it"); T.step(2); T.at(47, 12, 3); T.step(1); T.until(() => GATHER.hang, 3); T.until(() => !GATHER.hang, 90); T.step(1); ok(wholeNow() === 1, "the valve is in her");
  T.at(-1.2, 0, 3.14); T.step(1); ok(T.use("Aboard the Marrow"), "the tug's lock"); ok(T.until(() => PLACE.id === "tug", 20) >= 0, "aboard the tug");
  placeStart("gather"); T.step(1); factSet("quota.done", true); T.at(47, 12, 3); T.step(2); T.until(() => GATHER.hang, 3); T.until(() => !GATHER.hang, 90); T.step(1); ok(wholeNow() === 2, "her windows are in");
  T.at(66.3, 14, 0); ok(up("eye"), "the car to the Long Look", PLACE.id + " " + QUEST.step);
  factSet("eye.end", "took"); factSet("eye.lens", "whole"); stageFade(0, 0.2); T.step(1); grandDone("eye");
  ok(up("gather"), "home from it"); ok(PEOPLE.filter(p => !p.hidden).length > 5, "they are about"); T.at(47, 12, 3); T.step(2); T.until(() => GATHER.hang, 3); T.until(() => wholeNow() === 3, 90); ok(wholeNow() === 3, "the lens is in her head");
  ok(up("breaknight"), "and it is the last night", PLACE.id);
  return out;
}
// on your own feet: the crawlways, the grates, the bridge, the stair
function feet() {
  const out = [], ok = (b, n, m) => out.push([!!b, n, m || ""]); // prettier-ignore
  placeStart("gather"); playGo(); T.step(1);
  const go = (x, z, yaw, secs, low, y) => { bodyPlace(x, z, yaw, y); BODY.pose = null; Object.assign(KEYS, { KeyW: true, KeyC: low }); T.step(secs); KEYS.KeyW = KEYS.KeyC = false; return [BODY.x, BODY.z, BODY.y].map(v => v.toFixed(1)).join(" "); }; // prettier-ignore
  let w = go(55, -31, 0, 5, true); ok(BODY.x < 56.3, "the grate behind the blanket is shut", w);
  T.use("Lift the blanket"); T.step(0.2); T.use("Take the grate"); w = go(55, -31, 0, 6, true); ok(BODY.x > 57.5, "and lets you through", w);
  w = go(65, -23.6, 1.5708, 5, true); ok(BODY.z < -21, "the grate to Ammet's is shut", w); T.use("Push the grate"); w = go(65, -23.6, 1.5708, 6, true); ok(BODY.z > -20, "and lets you through", w);
  w = go(65, -9.6, 1.5708, 5, true); ok(BODY.z < -8, "the one to the mast is welded", w); factSet("eye.saw", true); T.use("Take the grate"); w = go(65, -9.6, 1.5708, 6, true); ok(BODY.z > -6, "until you know what it is", w);
  w = go(23.5, 0, 0, 3, false, 5); ok(BODY.x < 24.3 && BODY.y > 4.9, "the bridge gate is shut", w); wholeStage(4); T.step(0.3); w = go(23.5, 0, 0, 7, false, 5); ok(BODY.x > 34.5 && BODY.y > 4.5, "at stage 4 you walk into her", w);
  w = go(24, 18.6, -1.5708, 6, false); ok(BODY.y > 4.5, "the stair goes up", w);
  return out;
}
// you put the valve down yourself; after the first ship of the list one window; no black when she stands ready; Senn and the nineteen
function round2(c) {
  const out = [], ok = (b, n, m) => out.push([!!b, n, m || ""]), G = GATHER; // prettier-ignore
  for (const k in c.facts) factSet(k, c.facts[k]);
  QUEST.on = true; QUEST.step = "quota"; playGo();
  if (c.ready) { worldNear("gather", true); ok(T.until(() => worldReady("gather"), 60) >= 0, "made beforehand"); }
  if (c.gear) gearGive(c.gear, 1, { quiet: true });
  let low = 1, told = -1, t = 0;
  gatherGo("lung"); gatherGo("lung");
  for (; t < 40 && !(PLACE.id === "gather" && STAGE.fade > 0.9); t += 1 / 30) { T.step(1 / 30); low = Math.min(low, STAGE.fade); if (told < 0 && STAGE.title > 0) told = t; }
  if (c.ready) ok(low > 0.99, "no black", low.toFixed(2)); else ok(told >= 0 && told < 2, "a title in the dark", told.toFixed(1) + " s, up after " + t.toFixed(1) + " s");
  T.at(43, 12, 3); T.step(1);
  ok(!G.hang === !!c.gear, c.gear ? "waits for you to set it down" : "goes in");
  if (c.gear) { ok(T.use("Set the"), "set down"); ok(!gearHas(c.gear), "out of your hands"); T.until(() => G.hang, 12); }
  ok(G.hang && !STAGE.on, "its line waits for a hand"); T.step(3); saveNow(); T.until(() => GATHER.hang, 3); T.until(() => !GATHER.hang, 90); T.step(1); ok(wholeNow() === 1 && !PLACE.L.valve.hidden, "the valve is in her");
  ok(["lungsefa", "lungdan", "lungmiri", "lungbo", "senn"].every(id => gatherWho(id) && !gatherWho(id).hidden) && !PLACE.L.nineteen.hidden, "Sefa, Dan, Miri, Bo, Senn, and nineteen beds");
  gatherHour(23); T.step(0.5); ok(!PLACE.L.nineteenLie.hidden, "asleep at night"); gatherHour(10);
  factSet("quota.begun", true); factSet("quota.runs", 1); T.step(1); ok(G.hang && G.hang.half, "one window after the first ship"); T.until(() => GATHER.hang, 3); T.until(() => !GATHER.hang, 90); T.step(1); ok(!PLACE.L.half.hidden && wholeNow() === 1, "it stays");
  SAVE.last = 0; saveNow(); placeStart("berth-row"); T.step(0.5); ok(saveLoad(), "loaded"); playGo(); T.at(47, 12, 3); T.step(4);
  ok(PLACE.id === "gather" && !GATHER.hang && wholeNow() === 1 && !PLACE.L.half.hidden && GATHER.shown, "nothing happens twice");
  return out;
}
const lungOut = { "ring.on": true, "lung.end": "took", "lung.folk": "out", "grand.lung": true };
const ROUNDS = {
  yes: [firstDay, { jory: "still" }],
  help: [firstDay, { jory: "help", night: "up", caught: true, price: "second lamp", whole: ["fly", "asked"] }],
  spoke: [firstDay, { jory: "spoke", line: false, night: "up", price: "Longer", skip: true }],
  bread: [firstDay, { jory: "bread", order: "no", skip: true, whole: ["what am I", "No"] }],
  never: [firstDay, { jory: "still", order: "nono", skip: true }],
  lung: [comeHome, { why: "lung", facts: lungOut, film: true, whole: 1, who: "lungsefa" }],
  left: [comeHome, { why: "lung", facts: { "ring.on": true, "lung.end": "left" }, film: false, whole: 0 }],
  quota: [comeHome, { why: "quota", facts: { ...lungOut, "gather.whole": 1 }, film: true, whole: 2 }],
  eye: [comeHome, { why: "eye", facts: { ...lungOut, "gather.whole": 2, "eye.end": "took", "eye.lens": "whole" }, film: true, whole: 3 }],
  burnt: [comeHome, { why: "eye", facts: { "ring.on": true, "gather.whole": 2, "eye.end": "burnt", "eye.lens": "none" }, film: false, whole: 2 }],
  last: [comeHome, { why: "last", facts: { "ring.on": true, "gather.whole": 3 }, film: false, whole: 4 }],
  feet: [feet, {}],
  story: [story, {}],
  valve: [round2, { gear: "lungvalve", facts: { ...lungOut, "eye.senn": "out" } }],
  ready: [round2, { ready: true, facts: { ...lungOut, "eye.senn": "out" } }],
  save1: [midSave, { beat: "line", want: "line" }],
  save2: [midSave, { beat: "rack", want: "rack" }],
  save3: [midSave, { beat: "order", want: "order" }],
  save4: [midSave, { beat: "eat", want: "work", facts: { "gather.jory": "bread" } }],
  save5: [midSave, { beat: "eat", want: "pump", facts: { "gather.jory": "help" } }],
};
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  try {
    for (const k in ROUNDS) {
      if (only && !only.split(",").includes(k)) continue;
      const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = new Set(); // prettier-ignore
      p.on("pageerror", e => errs.add(e.message + " " + ((e.stack || "").split("\n")[1] || "").trim()));
      p.on("console", m => ["error", "warning"].includes(m.type()) && !/GL Driver/.test(m.text()) && errs.add(m.text().slice(0, 300)));
      await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
      await p.goto("file://" + path.resolve(__dirname, "../index.html"));
      await p.evaluate(helpers);
      console.log("-- " + k);
      const [f, c] = ROUNDS[k];
      await p.evaluate(`window.gatPlay = ${f}; 0`);
      const out = await p.evaluate(c => { try { return gatPlay(c); } catch (e) { return [[false, "stopped", e.stack.split("\n").slice(0, 3).join(" ")]]; } }, c); // prettier-ignore
      const ms = await p.evaluate(() => [T.sum / T.n, T.worst].map(v => v.toFixed(1)).join(" / "));
      console.log(`     a step of the clock, middle / worst: ${ms} ms`);
      for (const [ok, n, m] of out) line(ok, n, m);
      for (const e of [...errs].slice(0, 6)) line(false, "error", e);
      await p.close();
    }
  } finally {
    await b.close();
  }
  console.log(wrong ? `${wrong} wrong` : "all ok");
  process.exit(wrong ? 1 : 0);
})();
