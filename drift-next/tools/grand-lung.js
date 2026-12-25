// The Old Wind, played by a machine: node tools/grand-lung.js [what ...]   (enter breath leap fight talk took lost half plant left save time | nothing: all). One line each: ok or wrong
require("./fast.js");
const { chromium } = require("playwright"), path = require("path"); // prettier-ignore
const want = process.argv.slice(2), all = ["enter", "breath", "leap", "ways", "hail", "fight", "took", "lost", "half", "plant", "left", "save", "time"], list = want.length ? want : all; // prettier-ignore
// what runs inside the page: small hands that press, walk and wait. One step is a sixtieth
function hands() {
  window.requestAnimationFrame = () => 0;
  window.T = {
    tick() { if (window.LOG && LUNG.s && !(T.n = ((T.n || 0) + 1) % 60)) console.info("LOG " + T.at() + " | roll " + (LUNG.roll ? LUNG.roll.x.toFixed(1) + " stop " + LUNG.roll.n + " " + LUNG.roll.wait.toFixed(1) : "-") + " at " + LUNG.s.at + " hp " + FIGHT.hp + " " + LUNG.mode); if (FIGHT.down && (T.down = (T.down || 0) + 1) > 90) ((T.down = 0), fightAgain()); tick(1 / 60); const c = bodyCam(1); useLook(c), handsPlace(c); }, // (one step, and your hands with it)
    // go on for so many seconds, or until fn is true
    run(secs, fn) { for (let i = 0; i < secs * 60; i++) { T.tick(); if (fn && fn()) return true; } return !fn; }, // prettier-ignore
    key(k, on = true) { KEYS[k] = on; },
    free() { for (const k in KEYS) KEYS[k] = false; },
    look(x, z, y) { BODY.yaw = Math.atan2(z - BODY.z, x - BODY.x); if (y !== undefined) BODY.pitch = Math.atan2(y - BODY.y - 1.6, len2(x - BODY.x, z - BODY.z)); }, // prettier-ignore
    // walk to (x, z)
    go(x, z, o = {}) { const t0 = o.secs || 20; let ok = false; for (let i = 0; i < t0 * 60; i++) { if (len2(x - BODY.x, z - BODY.z) < (o.near || 0.35)) { ok = true; break; } T.look(x, z); KEYS.KeyW = !o.when || o.when(); KEYS.ShiftLeft = !!o.run; if (o.low !== undefined) KEYS.KeyC = o.low; T.tick(); if (o.stop && o.stop()) break; } T.free(); return ok; }, // prettier-ignore
    // use the thing whose words hold `say`
    // E held on the thing whose words hold `say`, until it is done or lets go
    haul(say, secs = 12) { KEYS.KeyE = true; const ok = T.use(say); if (ok) T.run(secs, () => !LUNG.busy); KEYS.KeyE = false; return ok; }, // prettier-ignore
    use(say, second) { const u = PLACE.uses.find(u => { const w = second ? u.say2 && u.say2() : u.say(); return w && w.includes(say) && len3(...[0, 1, 2].map(i => val(u.at)[i] - [BODY.x, BODY.y + 1.2, BODY.z][i])) < 4.2; }); if (!u) return false; const at = val(u.at); T.look(at[0], at[2], at[1]); T.tick(); const go = second ? u.go2 : u.go, touch = !second && val(u.touch); touch ? useTouch(touch, go) : go(); T.run(0.9); return true; }, // prettier-ignore
    // get through a talk: pick the answers that hold these words, in this order, else the last one
    talk(...picks) { let n = 0; for (let i = 0; i < 4000 && TALK.on; i++) { if (TALK.ready) { const o = TALK.opts, w = picks[0], k = w ? o.findIndex(q => q[0].includes(w)) : -1; if (k >= 0) picks.shift(); talkPick(k >= 0 ? k : o.length - 1); n++; } else if (i % 4 === 0) talkNext(); T.tick(); } return n; }, // prettier-ignore
    begin() { if (location.hash.length > 1) location.hash = ""; grandTry("lung"); factSet("ring.on", true); if (!T.run(40, () => PLACE.id === "lung")) throw new Error("the place never opened: " + PLACE.id); T.run(2.5); }, // prettier-ignore
    at() { return [BODY.x, BODY.y, BODY.z].map(v => +v.toFixed(1)).join(" "); },
    calm(t) { T.run(25, () => Math.abs(LUNG.t - t) < 0.05); },
  };
}
const TESTS = {
  // you come in, stand in the breath, get through three clap doors, and see the hall
  enter: () => {
    T.begin();
    if (!PLACE.L.car) return "no car";
    if (PLACE.L.car.door && !T.run(6, () => PLACE.L.car.door.open > 0.9)) return "the car's door stays shut";
    if (!T.go(146.2, -0.2)) return "stuck in the mouth at " + T.at();
    const past = [];
    KEYS.KeyC = true, T.calm(16.4), T.free();
    if (!T.go(142.3, 0)) return "can't reach the throat " + T.at();
    for (const [i, x] of [139.8, 136, 132, 128.6].entries()) {
      if (i) T.run(22, () => PLACE.L.flaps[i - 1].a > 0.95);
      if (!T.go(x, 0, { secs: 9, low: i === 3 || undefined })) return `the clap door ${i} doesn't let me by: ${T.at()} open ${PLACE.L.flaps[Math.max(0, i - 1)].a.toFixed(2)}`;
      past.push(+LUNG.t.toFixed(1));
    }
    T.free();
    if (!T.go(122, -0.4)) return "stair foot " + T.at();
    if (!T.go(122, -9.4, { secs: 14 })) return "the stair: " + T.at();
    if (!T.go(114.8, -9.4, { secs: 26 })) return "the gallery: " + T.at();
    if (!T.run(12, () => LUNG.first && LUNG.first.on)) return "the hall never begins to breathe";
    // held: you stay. Then let go in the out: it throws you back
    KEYS.KeyE = true;
    if (!T.run(6, () => LUNG.first.held)) return "no hold on the rail";
    const x = BODY.x; T.run(5); if (Math.abs(BODY.x - x) > 0.6) return "the rail doesn't hold you: " + T.at(); // prettier-ignore
    KEYS.KeyE = false;
    if (!T.run(26, () => !LUNG.first)) return "the first breath never ends";
    if (!LUNG.s.hall || BODY.x < x + 1) return "the out doesn't throw you: " + T.at();
    if (LUNG.s.cap !== "lies") return "no cap on the gallery";
    return `ok: past the doors at ${past.join(", ")} s of the breath, marks ${FIGHT.hp}`;
  },
  // the wind: standing you are taken, low and behind the plate you are not, holding on you stay
  breath: () => {
    T.begin();
    const out = [];
    LUNG.s.hall = true;
    const slip = (x, z, y, low, hold) => { bodyPlace(x, z, Math.PI, y); LUNG.t = 19.8; BODY.vx = BODY.vz = 0; if (hold) { T.run(0.1); if (!T.use("Hold on")) return "no bar"; T.run(0.8); } KEYS.KeyC = !!low; const a = BODY.x; T.run(6); T.free(); T.run(0.5); return +(a - BODY.x).toFixed(1); }; // prettier-ignore
    const stand = slip(118, -9.6, 6), low = slip(118, -9.6, 6, true), hold = slip(117.6, -9.9, 6, false, true), mouth = slip(146, 0, 0); // prettier-ignore
    if (!(stand > 6)) return `standing you only go ${stand} m`;
    if (!(low < stand * 0.7)) return `low you go ${low} m, standing ${stand}`;
    if (!(Math.abs(hold) < 0.9)) return `holding on you go ${hold}`;
    return `ok: one breath in the hall takes you ${stand} m standing, ${low} low, ${hold} holding on; ${mouth} in the mouth`;
  },
  // the leap that only the breath makes
  leap: () => {
    T.begin();
    LUNG.s.hall = true;
    LUNG.s.strip = "paid";
    const jump = t => { bodyPlace(93.2, -8.9, Math.PI, 0); BODY.vx = BODY.vz = 0; LUNG.t = t; for (const q of PLACE.L.loose) if (q.k === "drum") q.x = 102; T.look(80, -8.9, 1.6); let lept = false, low = 0; for (let i = 0; i < 260; i++) { KEYS.KeyW = KEYS.ShiftLeft = true; if (BODY.x < 90.95 && !lept) ((lept = true), moveLeap()); T.tick(); low = Math.min(low, BODY.y); if (lept && BODY.ground && BODY.x < 84.2) break; } T.free(); return [BODY.x, low]; }; // prettier-ignore
    const [a, la] = jump(1.6), still = jump(7.2); // prettier-ignore
    if (a > 84.2 || la < -0.5) return `with the breath: ${a.toFixed(1)} ${la.toFixed(1)}`;
    if (still[1] > -0.5) return `without it you get over as well: ${still[0].toFixed(1)}`;
    return `ok: with the breath you land at x ${a.toFixed(1)} (the hole ends at 84), without it you fall`;
  },
  // the other ways: the pipes round the hole, the shaft up, the sail across
  ways: () => {
    T.begin();
    Object.assign(LUNG.s, { hall: true, strip: "paid" });
    bodyPlace(92, -10, -Math.PI / 2, 0);
    if (!T.go(91.9, -13, { secs: 8 })) return "into the pipes: " + T.at();
    for (const q of PLACE.L.pipes) { if (!T.go(q.x, q.z + 0.9, { secs: q.x < 87 ? 30 : 8, near: 0.5 })) return "to the plate at " + q.x + ": " + T.at(); if (!T.use("Shut the plate")) return "no plate to shut at " + q.x; T.run(1.4); } // prettier-ignore
    if (!T.run(30, () => LUNG.s.lift)) return "the plate never lifts";
    T.run(1);
    for (const p of [[89, -14.6], [85.8, -14.7], [83, -14], [83, -9.8]]) if (!T.go(...p, { secs: 10 })) return "through the pipes: " + T.at() + " to " + p; // prettier-ignore
    // (nobody in the way: they are tried in `fight`)
    T.run(9, () => LUNG.made), LUNG.foes.forEach(f => f.off || foeAway(f));
    T.go(78, -9.6, { secs: 8 }), T.calm(16.2);
    if (!T.go(77.05, -0.9, { secs: 9, run: true })) return "the bridge: " + T.at();
    if (!T.use("Hold on")) return "no bar on the mast: " + T.at();
    T.calm(6.4), T.go(77.05, 1.1, { secs: 3, run: true });
    if (!T.go(78, 9.4, { secs: 9, run: true })) return "the bridge, second half: " + T.at();
    if (!T.go(77.9, 12.4, { secs: 5 })) return "the camp: " + T.at();
    T.go(78, 9.2), T.calm(6.7), T.go(76.6, 10.5, { run: true, secs: 3 }), T.go(74.7, 10.4, { run: true, secs: 3 });
    if (!T.use("Hold on")) return "no bar on the south walk: " + T.at();
    T.calm(16.2), T.go(71.8, 9.1, { secs: 3, run: true }), T.go(68.2, 9.1, { secs: 5, run: true });
    if (!T.go(68.2, 13.6, { secs: 8 })) return "the shaft: " + T.at();
    T.calm(10.8), moveLeap(), T.run(2.4);
    if (BODY.y < 5.6) return "the shaft doesn't carry: y " + BODY.y.toFixed(1);
    if (!T.go(68.6, 9.7, { secs: 8, near: 0.6 }) || BODY.y < 5.8) return "out of the shaft: " + T.at();
    T.calm(17);
    if (!T.go(60.2, 9.6, { secs: 8, run: true })) return "onto the sail car: " + T.at();
    if (!T.haul("Let the sail down")) return "no sail";
    if (!T.run(26, () => LUNG.s.crossed)) return "the sail car stands at " + PLACE.L.sail.at[0].toFixed(1) + " you " + T.at();
    if (!T.go(42, 9.7, { secs: 6 })) return "off the car: " + T.at();
    if (!T.go(37, 9.7, { secs: 14 })) return "into the valve house: " + T.at();
    return "ok: round by the pipes, over the bridge, up the shaft, across on the sail, " + T.at();
  },
  hail: () => {
    T.begin();
    LUNG.s.hall = true, (QUEST.cells = 9);
    bodyPlace(92, -10, Math.PI, 0);
    LUNG.t = 7;
    if (!T.run(12, () => LUNG.made)) return "the strippers are never made";
    if (!T.run(24, () => TALK.on)) return `nobody hails you: ${LUNG.s.strip} ${LUNG.foes.map(f => f.post.id + (f.see ? " sees" : "") + " " + f.p.x.toFixed(0)).join(", ")}`;
    T.talk("Toll's", "Six cells");
    if (LUNG.s.strip !== "paid" || QUEST.cells !== 3) return `they want no cells: ${LUNG.s.strip} ${QUEST.cells}`;
    T.run(4);
    return LUNG.foes.some(f => f.awake) ? "paid, and they fight all the same" : "ok: hailed over the hole, paid, let by";
  },
  fight: () => {
    T.begin();
    LUNG.s.hall = true;
    bodyPlace(82.5, -10.3, Math.PI, 0), (LUNG.t = 7);
    T.run(12, () => LUNG.made);
    lungFight(), LUNG.foes.forEach(f => foeWake(f, false)), (FIGHT.mercy = 60);
    const f = lungFoe("cut2"), before = LUNG.foes.length; // prettier-ignore
    T.run(3);
    FIGHT.hp = FIGHT.max;
    T.calm(2.6);
    foeWake(f, false), (FIGHT.down = 0), (FIGHT.hp = FIGHT.max), foeStagger(f, [0, 0, 1], 1);
    T.run(0.6);
    if (!f.dead || !f.blown) return "who staggers in the breath is not taken: " + f.state + " wind " + lungWind().toFixed(2);
    FIGHT.hp = FIGHT.max;
    T.run(2.5);
    const deep = f.rag.a[1];
    if (deep > -4) return "blown off, but hangs at y " + deep.toFixed(1);
    PLACE.uses.find(u => u.say() === "Cut the strap").go(), (LUNG.busy.t = 9), T.tick();
    const g = LUNG.foes.find(q => !q.dead); // prettier-ignore
    if (g) (g.p.x = 74, g.p.z = 9.4), (LUNG.t = 19.5), T.run(5);
    FIGHT.hp = 0.5, fightHurt(5, null, true), T.run(3), fightAgain(), T.run(1);
    if (FIGHT.down || FIGHT.hp <= 0) return "you never stand up again";
    return `ok: one blown off his walk to y ${deep.toFixed(1)}, ${LUNG.s.gone.length} of ${before} gone, plates ${g && g.dead ? "took another" : "missed"}, up again at ${T.at()}`;
  },
  // every end: the warm end, the valve, the last breath, the car
  took: () => window.WHOLE("took"),
  lost: () => window.WHOLE("lost"),
  half: () => window.WHOLE("half"),
  plant: () => window.WHOLE("plant"),
  left: () => window.WHOLE("left"),
  // kept in the middle: the hall crossed, the crate fetched; and again in the last breath
  save: () => {
    T.begin();
    Object.assign(LUNG.s, { hall: true, strip: "warned", sail: true, home: true, wash: true, crate: "home", dogs: 2, zone: 9 });
    LUNG.s.told.wash = true, (PLACE.L.sail.at[0] = 44.6);
    bodyPlace(28, 1, 0, 0), T.run(1), saveNow();
    placeStart("hall" in PLACES ? "hall" : Object.keys(PLACES)[0]), T.run(0.5);
    if (!saveLoad()) return "nothing to load";
    T.run(1);
    if (PLACE.id !== "lung") return "you wake in " + PLACE.id;
    const S = LUNG.s; // prettier-ignore
    if (S.strip !== "warned" || S.crate !== "home" || S.dogs !== 2 || Math.abs(PLACE.L.plant.at[0] - 33.6) > 0.1 || Math.abs(PLACE.L.sail.at[0] - 44.6) > 0.1) return "not all came back: " + JSON.stringify(S);
    LUNG.s.off = [1, 0], lungNow(), lungEnd(), T.run(2), lungBreak(), T.run(12);
    lungSnapRun(2);
    placeStart("hall" in PLACES ? "hall" : Object.keys(PLACES)[0]), T.run(0.5), saveLoad(), T.run(1);
    if (!LUNG.s.run || LUNG.mode !== "pull" || BODY.x < 90) return "the last breath is forgotten: " + LUNG.mode + " " + T.at();
    // her go, called again, leaves you where you are
    const x = BODY.x; lungGo(), T.run(1); if (PLACE.id !== "lung" || Math.abs(BODY.x - x) > 3 || !LUNG.s.run) return "the go begins it again: " + T.at(); // prettier-ignore
    // and with the car's door already shut: the chapter still ends
    (LUNG.s.home2 = true), saveNow(), delete LEDGER.facts["grand.lung"];
    placeStart("hall" in PLACES ? "hall" : Object.keys(PLACES)[0]), T.run(0.5), saveLoad(), T.run(1);
    if (BODY.x < 150) return "not in the car: " + T.at();
    if (!T.run(45, () => fact("grand.lung"))) return "saved in the car, the chapter never ends";
    return "ok: in the middle, in the last breath, and in the car";
  },
  // what my own work costs in the great hall, with everybody there
  time: () => {
    T.begin();
    Object.assign(LUNG.s, { hall: true, strip: "warned" });
    bodyPlace(97, -10, Math.PI, 0), T.run(14, () => LUNG.made);
    let a = 0, most = 0, n = 0; const f = lungTick, p = lungPush; let one = 0; // prettier-ignore
    PLACE.tick = dt => { const t = performance.now(); f(dt); one += performance.now() - t; };
    T.run(3), (one = 0);
    for (let i = 0; i < 1200; i++) { one = 0; T.tick(); a += one; most = Math.max(most, one); n++; } // prettier-ignore
    const lamps = PLACE.rooms.reduce((s, r) => s + r.lamps.length, 0), boxes = PLACE.rooms.reduce((s, r) => s + r.list.length, 0) + PLACE.movers.reduce((s, m) => s + m.list.length, 0); // prettier-ignore
    // and the warm end, all nineteen about their table: a whole step of the game, with the nine and without
    LUNG.s.home = true, bodyPlace(18, 4, -2.4, 0), T.run(2);
    const whole = () => { const t = performance.now(); for (let i = 0; i < 400; i++) T.tick(); return (performance.now() - t) / 400; }, w = whole(); // prettier-ignore
    LUNG_TABLE.forEach(id => { lungWho(id).hidden = true; });
    const wo = whole();
    return `ok: the warm end ${w.toFixed(2)} ms a step, without the nine ${wo.toFixed(2)}; ${(a / n).toFixed(2)} ms a frame of my own (most ${most.toFixed(1)}), lamps ${lamps}, boxes ${boxes}`;
  },
};
// the whole second half, for one end
function WHOLE(end) {
  T.begin();
  Object.assign(LUNG.s, { hall: true, strip: "warned" });
  bodyPlace(37, 9.7, Math.PI, LUNG_G), (LUNG.t = 7);
  T.run(1);
  if (!T.go(34, 9.8) || !T.go(26, 10.3, { secs: 10 })) return "down the valve house's stair: " + T.at();
  if (!T.go(27, 0.5, { secs: 10 })) return "to the door: " + T.at();
  T.run(6);
  if (!PLACE.doors.warm.want && !T.use("Open the door")) return "the door to the warm end";
  if (!T.go(20.5, 0, { secs: 10 })) return "into the home: " + T.at();
  if (!LUNG.s.home) return "nobody sees you come in";
  T.run(12);
  T.go(18.3, 1.8, { secs: 6 }); if (!T.haul("Eat") || !LUNG.s.fed) return "the bowl: " + T.at(); // prettier-ignore
  { const p = lungWho("sefa"); T.go(p.x - 0.9, p.z, { secs: 8, near: 0.6 }); }
  if (!T.use("Talk") || !TALK.on) return "Sefa doesn't talk: " + T.at();
  T.talk("ring");
  if (!LUNG.s.wash) return "no word about the wash";
  T.run(6);
  if (!T.go(13, 5.5, { secs: 14 }) || !T.go(12, 8.2) || !T.go(12, 10.4, { secs: 8, near: 0.5 })) return "into the wash: " + T.at();
  T.run(5);
  if (!T.use("Talk") || !TALK.on) return "nobody speaks in the steam: " + T.at();
  if (typeof ringDeaf === "function" && !ringDeaf()) return "the ring hears you in the steam";
  end === "plant" ? T.talk("my own ship", "Fetch it") : T.talk("think");
  if (end === "plant" && LUNG.s.crate !== "home") return "the crate isn't fetched";
  if (!T.go(12, 7.6, { secs: 12 }) || !T.go(20, 1.4, { secs: 12 }) || !T.go(26, 0, { secs: 9 }) || !T.go(35.0, 0, { secs: 12, near: 0.6 })) return "back to the valve: " + T.at();
  const leaf = (s, i) => { T.go(35.2, s * 0.8, { secs: 5, near: 0.3 }); T.calm(7.0); return T.haul(i ? "last leaf" : "this leaf"); }; // prettier-ignore
  if (end !== "left") {
    for (let i = 0; i < 2; i++) { T.calm(7.0); if (!T.haul("Throw off")) return "the dogs, " + i; if (LUNG.s.dogs <= i) return "the dogs hold: " + LUNG.s.dogs; } // prettier-ignore
    if (!leaf(-1, 0) || !LUNG.s.off[0]) return "the first leaf stays on its pin";
    if (end !== "half") {
      if (!leaf(1, 1) || LUNG.s.how !== "took") return "the last leaf stays on its pin: " + LUNG.s.how;
      // hung back, and off again: nothing is settled before the bolts
      T.go(35, 3.2, { secs: 5, near: 0.4 }); if (!T.haul("Lift the leaf back") || LUNG.s.how !== "half" || LUNG.mode !== "breath") return "it doesn't go back on: " + LUNG.s.how + " " + T.at(); // prettier-ignore
      T.run(1); if (!leaf(1, 1) || LUNG.s.how !== "took") return "off a second time: " + LUNG.s.how; // prettier-ignore
    }
  }
  if (end === "plant") { T.go(32.6, -2.6, { secs: 8, near: 0.3 }); if (!T.haul("Push your own")) return "the crate can't be pushed: " + T.at(); if (LUNG.s.how !== "plant") return "your plant doesn't take over: " + LUNG.s.how; } // prettier-ignore
  if (end === "took" || end === "lost") {
    T.run(16);
    if (LUNG.dark < 0.5) return "the lamps don't go: " + LUNG.dark;
    if (!LUNG.s.told.came) return "nobody comes in the dark";
    if (end === "took") { T.go(32.6, -1, { secs: 6, near: 0.4 }); if (!T.haul("Take her hand") || !LUNG.s.with) return "her hand isn't there: " + T.at(); T.run(8); } // prettier-ignore
  }
  if (!T.go(37.6, -8.8, { secs: 12 }) || !T.go(38.3, -9.7, { secs: 5 })) return "to the north door: " + T.at();
  if (!T.haul("Draw the bolts") || !LUNG.s.open) return "the bolts";
  T.run(1.5);
  if (!T.go(41.4, -9.7, { secs: 6 })) return "out on the walk: " + T.at();
  if (!T.run(20, () => LUNG.mode === "pull")) return "the last breath doesn't begin";
  if (!T.run(8, () => LUNG.roll)) { T.go(43.4, -9.7, { secs: 4 }); if (!T.run(10, () => LUNG.roll)) return "the warm one never comes off its ring"; } // prettier-ignore
  if (end === "took") { if (!T.go(58.9, -9.7, { secs: 14, run: true, near: 0.6 })) return "to the one at the bar: " + T.at(); if (!T.use("Take the hand") || LUNG.s.lenn !== "with") return "no hand to take: " + T.at(); } // prettier-ignore
  // run
  const t0 = LUNG.pt, clock = () => LUNG.pt; // prettier-ignore
  if (!T.go(81, -10.3, { secs: 24, run: true })) return "along the walk: " + T.at();
  let over = false;
  for (let k = 0; k < 4 && !over; k++) {
    if (!T.go(81.2, -10, { secs: 6 })) return "before the hole: " + T.at();
    T.run(8, () => Math.abs((LUNG.pt % 6) - 1.7) < 0.05);
    let lept = false;
    for (let i = 0; i < 200; i++) { T.look(97, -9.9, 1.6), (KEYS.KeyW = KEYS.ShiftLeft = true); if (!lept && BODY.x > 83.55) ((lept = true), moveLeap()); T.tick(); if (lept && BODY.ground && BODY.x > 90.4 && BODY.y > -0.1) { over = true; break; } } // prettier-ignore
    T.free();
  }
  if (!over) return "back over the hole: " + T.at();
  if (LUNG.s.hang) { if (!T.go(94.4, -9.5, { secs: 24 })) return "to the man under the plate: " + T.at(); if (!T.haul("Lift the plate") || !LUNG.s.freed) return "the plate on his legs"; T.run(1.5); } // prettier-ignore
  if (!T.go(95.3, -8.95, { secs: 6 }) || !T.go(96.2, -10.2, { secs: 12 }) || !T.go(104.4, -10.2, { secs: 16 })) return "up the stair: " + T.at();
  // along the gallery, by the hole in the wall: go in the lull, hold on in the pull
  for (const x of [106.6, 112.4, 117.6]) {
    if (!T.go(x, -10.25, { secs: 26, near: 0.5, run: true, when: () => LUNG.force < 0.6 })) return "along the gallery: " + T.at();
  }
  if (!T.go(121.6, -9.9, { secs: 16, run: true })) return "off the gallery: " + T.at();
  if (!T.go(122, -8.4, { secs: 9 }) || !T.go(122, -0.2, { secs: 14 }) || !T.go(126.4, 0, { secs: 9 })) return "down the stair: " + T.at();
  if (!T.go(131, 0, { secs: 14, low: true })) return "into the narrow part: " + T.at();
  if (end === "took") {
    if (!T.go(133.3, 1.4, { secs: 8 })) return "to the door that sticks: " + T.at();
    if (!T.use("Hold the clap door")) return "can't hold it";
    if (!T.run(26, () => LUNG.s.passed)) return "they don't come by: " + (LUNG.pass && LUNG.pass.n) + " held " + LUNG.held;
  }
  if (!T.go(133, 0, { secs: 9, near: 0.15 }) || !T.go(141, 0, { secs: 16 }) || !T.go(148.6, 0, { secs: 14 }) || !T.go(151.4, 0, { secs: 9 })) return "to the car: " + T.at();
  const early = worldReady("gather") ? "made before the door shut" : "still being made at the door"; // prettier-ignore
  if (["oda", "wim", "hild"].some(id => !lungWho(id) || !lungWho(id).hidden)) return "the nine are still there in the last breath";
  if (end === "took") T.run(7);
  if (!T.use("Shut the door")) return "the car's door";
  const x0 = BODY.x; if (T.run(6, () => PLACE.id !== "lung")) return "no ride at all"; T.go(151.9, 0.1, { secs: 2 }); if (BODY.x < 150.2) return "no floor under you in the car"; // prettier-ignore
  if (!T.run(60, () => fact("grand.lung"))) return "the chapter doesn't end";
  if (PLACE.id !== "gather" || BODY.x < 64.8 || Math.abs(BODY.z - 14) > 1.4) return "not in the same car at her yard: " + PLACE.id + " " + T.at();
  const f = k => fact("lung." + k); // prettier-ignore
  const should = { took: ["took", "out", 19], lost: ["took", "lost", 0], half: ["third", "thin", 0], plant: ["third", "stay", 0], left: ["left", "stay", 0] }[end]; // prettier-ignore
  if (f("end") !== should[0] || f("folk") !== should[1] || f("saved") !== should[2]) return `wrong facts: ${f("end")} ${f("folk")} ${f("saved")}`;
  return `ok: ${f("end")} ${f("third") || ""} folk ${f("folk")} saved ${f("saved")} mardu ${f("mardu") || "-"} lenn ${f("lenn") || "-"} in the car ${T.at()}, marks ${FIGHT.hp}, her yard ${early}`;
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const bye = async n => { try { await b.close(); } catch {} process.exit(n); }; // prettier-ignore
  process.on("SIGINT", () => bye(1)), process.on("SIGTERM", () => bye(1));
  let wrong = 0;
  for (const name of list) {
    const p = await b.newPage({ viewport: { width: 320, height: 180 } }), errs = []; // prettier-ignore
    p.on("pageerror", e => errs.push(e.message + " " + (e.stack || "").split("\n").slice(1, 3).join(" ")));
    p.on("console", m => { if (/^LOG/.test(m.text())) return process.env.LOG && console.log(m.text()); const t = m.text(); (m.type() === "error" || (m.type() === "warning" && !/GL Driver|WebGL/.test(t))) && errs.push(t.slice(0, 260)); }); // prettier-ignore
    let line, t0 = Date.now(); // prettier-ignore
    try {
      await p.addInitScript(hands);
      await p.addInitScript(on => (window.LOG = on), !!process.env.LOG);
      await p.goto("file://" + path.resolve(__dirname, "../index.html"));
      line = await Promise.race([
        p.evaluate(([src, whole, draw]) => { window.WHOLE = eval("(" + whole + ")"); if (!draw) drawFrame = cam => { if (cam) handsPlace(cam); }; try { return eval("(" + src + ")")(); } catch (e) { return "threw: " + e.message + " " + e.stack.split("\n").slice(1, 4).join(" "); } }, [TESTS[name].toString(), WHOLE.toString(), !!process.env.DRAW]), // prettier-ignore
        new Promise(r => setTimeout(() => r("too long"), 500000)),
      ]);
    } catch (e) { line = "fell: " + e.message.slice(0, 300); } // prettier-ignore
    const ok = /^ok/.test(line) && !errs.length;
    if (!ok) wrong++;
    console.log(`${ok ? "ok   " : "WRONG"} ${name}: ${line} (${((Date.now() - t0) / 1000).toFixed(0)} s)${errs.length ? "\n      " + [...new Set(errs)].slice(0, 5).join("\n      ") : ""}`);
    if (line === "too long") return bye(1);
    await p.close();
  }
  await bye(wrong ? 1 : 0);
})();
