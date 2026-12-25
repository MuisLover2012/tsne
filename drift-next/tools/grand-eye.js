// The Long Look, played by a machine: node tools/grand-eye.js [what ...]   (took burnt fleet rack save burn fall boss sneak time | nothing: all). One line each: ok or wrong
const { chromium } = require("playwright"), path = require("path"); // prettier-ignore
const want = process.argv.slice(2), all = ["took", "burnt", "fleet", "rack", "save", "burn", "fall", "boss", "sneak", "time"], list = want.length ? want : all; // prettier-ignore
// what runs inside the page (the same small hands as grand-lung.js). One step is a sixtieth
function hands() {
  window.requestAnimationFrame = () => 0;
  window.T = {
    tick() { time += 1 / 60; tick(1 / 60); const c = bodyCam(1); useLook(c), handsPlace(c); }, // (one step, and your hands with it)
    // go on for so many seconds, or until fn is true
    run(secs, fn) { for (let i = 0; i < secs * 60; i++) { T.tick(); if (fn && fn()) return true; } return !fn; }, // prettier-ignore
    key(k, on = true) { KEYS[k] = on; },
    free() { for (const k in KEYS) KEYS[k] = false; },
    look(x, z, y) { BODY.yaw = Math.atan2(z - BODY.z, x - BODY.x); if (y !== undefined) BODY.pitch = Math.atan2(y - BODY.y - 1.6, len2(x - BODY.x, z - BODY.z)); }, // prettier-ignore
    // walk to (x, z)
    go(x, z, o = {}) { const t0 = o.secs || 20; let ok = false; for (let i = 0; i < t0 * 60; i++) { if (len2(x - BODY.x, z - BODY.z) < (o.near || 0.35)) { ok = true; break; } T.look(x, z); KEYS.KeyW = !o.when || o.when(); KEYS.ShiftLeft = !!o.run; if (o.low !== undefined) KEYS.KeyC = o.low; T.tick(); if (o.stop && o.stop()) break; } T.free(); return ok; }, // prettier-ignore
    // use the thing whose words hold `say`
    use(say, second) { const far = u => { const at = val(u.at); return at ? len2(at[0] - BODY.x, at[2] - BODY.z) : 99; }, u = [...PLACE.uses].sort((a, b) => far(a) - far(b)).find(u => { const w = second ? u.say2 && u.say2() : u.say(); return w && w.includes(say) && len3(...[0, 1, 2].map(i => val(u.at)[i] - [BODY.x, BODY.y + 1.2, BODY.z][i])) < 4.2; }); if (!u) return false; const at = val(u.at); T.look(at[0], at[2], at[1]); T.tick(); const go = second ? u.go2 : u.go, touch = !second && val(u.touch); touch ? useTouch(touch, go) : go(); T.run(0.9); return true; }, // prettier-ignore
    // get through a talk: pick the answers that hold these words, in this order, else the last one
    talk(...picks) { let n = 0; for (let i = 0; i < 4000 && TALK.on; i++) { if (TALK.ready) { const o = TALK.opts, w = picks[0], k = w ? o.findIndex(q => q[0].includes(w)) : -1; if (k >= 0) picks.shift(); talkPick(k >= 0 ? k : o.length - 1); n++; } else if (i % 4 === 0) talkNext(); T.tick(); } return n; }, // prettier-ignore
    film(secs = 30) { return T.run(secs, () => !STAGE.on); },
begin(from = "") { if (location.hash.length > 1) location.hash = ""; LEDGER.facts = from ? { "you.from": from } : {}; grandTry("eye"); T.run(40, () => PLACE.id === "eye"); if (PLACE.id !== "eye") throw new Error("the place never opened: " + PLACE.id); T.run(3); },
    at() { return [BODY.x, BODY.y, BODY.z].map(v => +v.toFixed(1)).join(" ") + (FIGHT.down ? " DOWN" : "") + (typeof EYEX.t === "number" ? " foes " + EYEX.foes.filter(f => !f.dead).map(f => [f.kind, f.state, f.awake, f.p.x.toFixed(1), f.p.z.toFixed(1)].join(",")).join(" ") : ""); },
// is the beam past (it goes over (x, z) not within so many seconds)
    dark(secs = 5, x = BODY.x, z = BODY.z) { return T.run(40, () => { const off = eyeOff(Math.atan2(z, x - 66), EYEX.yaw), eta = off / Math.max(0.05, EYEX.rate); return off > 0.2 ? eta > secs : off < -0.16; }); },
  };
}
const TESTS = {
  // a deal with Dagg, the cloth for the keeper, the whole lens, Senn comes along
  took: () => T_WHOLE("took", "", "deal"),
  // a hauler who fights his way through, pushes the screen, bends the bars, tears the keeper open and burns the lamp out
  burnt: () => T_WHOLE("burnt", "hauler", "fight"),
  // unseen past all of them; three long to the living
  fleet: () => T_WHOLE("fleet", "thief", "quiet"),
  // of the choir: the word goes on the wall of the yard
  rack: () => T_WHOLE("rack", "choir", "choir"),
  // saved with the bars melted, read again: the bars, the mirror, the deal and the dead are as they were; then to the end from there
  save: () => {
    T.begin();
    let bad = T_ROOMS("deal", "cold");
    if (bad) return bad;
    foeHurt(EYEX.foes[0], 99, [1, 0, 0], [23, 1.2, 3.5]);
    T.run(1.5);
    saveNow();
    if (!saveRead(SAVE_KEY)) return "nothing was saved";
    Object.assign(EYES, { bolts: 0, frost: 0, crew: "" });
    if (!saveLoad()) return "it does not load";
    T.run(3);
    const S = EYES, L = PLACE.L, n = EYEX.foes.length;
    if (PLACE.id !== "eye" || !S.bolts || !S.frost || EYEX.crew !== "deal" || !L.bolts[0].hidden || !L.frost[2].hidden || PLACE.doors.bolts.locked || EYEX.mirrors[0].i !== 1) return "not as it was: " + JSON.stringify(S);
    if (n !== 4) return "foes after loading: " + n;
    if (BODY.z > -7) return "you stand somewhere else: " + T.at();
    // told to begin while it is under way: nothing moves
    { const x = BODY.x, z = BODY.z; eyeGo(), T.run(3); if (len2(BODY.x - x, BODY.z - z) > 0.5 || !EYES.bolts) return "it began again under your feet: " + T.at(); } // prettier-ignore
    bad = T_ROOMS("deal", "lamp", "turn") || T_LAMP("took");
    if (bad) return bad;
    // and once more with the lens in hand
    bodyPlace(77.4, -5, Math.PI), T.run(1), saveNow(); // prettier-ignore
    if (!saveLoad()) return "it does not load with the lens";
    if (WORLD.next) return "something is being made already: " + WORLD.next.id;
    T.run(1), eyeGo(), T.run(5);
    if (PLACE.id !== "eye" || EYES.end !== "took" || BODY.x < 70) return "with the lens in hand it began again: " + T.at();
    if (!WORLD.next || WORLD.next.id !== "gather") return "her yard is not being made after loading";
    return T_HOME("took", "deal") || "ok: saved in the frozen hall, read again, four strippers left, went on from there to the end";
  },
  // it warns, it hurts, a box saves you, nobody dies of one pass
  burn: () => {
    T.begin();
    EYEX.crew = "deal";
    const pass = (x, z, low) => { bodyPlace(x, z, 0); FIGHT.hp = FIGHT.max; FIGHT.mercy = 0; EYEX.heat = 0; EYEX.yaw = 2.5; EYEX.smoke = 0; EYEX.warned = false; KEYS.KeyC = !!low; T.run(0.8); EYEX.warned = false; let warn = 0, hurt = 0, t = 0; for (let i = 0; i < 60 * 8; i++) { T.tick(); if (EYEX.inIt) t += 1 / 60; if (!warn && EYEX.warned) warn = i / 60; if (!hurt && FIGHT.hp < FIGHT.max) hurt = i / 60; } T.free(); return { warn: +warn.toFixed(1), hurt: +hurt.toFixed(1), lost: +(FIGHT.max - FIGHT.hp).toFixed(1), t: +t.toFixed(1) }; }; // prettier-ignore
    const open = pass(28.6, -5.6), box = pass(23.5, 3.4), low = pass(25.2, -1.4, true);
    if (!(open.lost > 0)) return "the open costs nothing: " + JSON.stringify(open);
    if (FIGHT.max - open.lost <= 0) return "one pass kills: " + JSON.stringify(open);
    if (!(open.warn && open.warn < open.hurt - 0.8)) return "no fair warning: " + JSON.stringify(open);
    if (box.lost || low.lost) return "cover does not cover: " + JSON.stringify([box, low]);
    return `ok: heard ${(open.hurt - open.warn).toFixed(1)} s before it hurts, ${open.t} s in it cost ${open.lost} of ${FIGHT.max}; behind a screen, or low behind a box, nothing`;
  },
  // you go down in the hall, and before the keeper: you stand up again near by, in the dark, and it goes on
  fall: () => {
    T.begin();
    EYES.z = 2, EYEX.zone = 2, EYEX.sawHall = true;
    foeWake(EYEX.foes[0]);
    bodyPlace(29, -5, 0), T.run(0.5);
    fightHurt(99, [66, 8, 0], true);
    T.run(1.6), fightAgain();
    if (FIGHT.down) return "you never get up";
    T.run(1);
    if (BODY.x > 14 || EYEX.inIt || FIGHT.hp < 1) return "up again at " + T.at() + " marks " + FIGHT.hp;
    if (EYEX.foes.some(f => f.awake)) return "they are still after you";
    EYES.z = 8, EYEX.zone = 8, EYEX.where = "den";
    bodyPlace(77.4, -5, Math.PI), T.run(0.3), keeperGo("track"), T.run(2);
    keeperHit(EYEX.mirrors[1]), T.run(2);
    fightHurt(99, [66, 8, 0], true);
    T.run(1.6), fightAgain();
    if (FIGHT.down) return "you never get up before the keeper";
    T.run(0.5);
    if (EYEX.boss !== "on" || EYEX.k.low > 1 || !(EYEX.k.f.hp > 0) || BODY.x < 70) return `the fight is broken: ${EYEX.boss} ${EYEX.k.st} low ${EYEX.k.low} hp ${EYEX.k.f.hp} ` + T.at();
    return `ok: up again at the hall's door, they sleep; and before the keeper, with ${EYEX.k.f.hp} of 36 left to it`;
  },
  // the keeper, played on foot with your own five marks: three times without a shot, three times with eight
  boss: () => {
    const out = [];
    for (const [from, shots, react] of [["", 0, 0.25], ["", 8, 0.25], ["thief", 0, 0.45], ["thief", 8, 0.45], ["", 0, 0.7], ["", 8, 0.7]]) {
      T.begin(from);
      EYES.crew = EYEX.crew = "deal", EYES.z = 8, EYEX.zone = 8, EYEX.where = "den";
      bodyPlace(77.4, -5, Math.PI), T.run(0.3), keeperGo("track");
      const b = T_BOSS(shots, react);
      if (b.err) return b.err + " " + JSON.stringify(b);
      out.push(b);
    }
    const line = out.map((b, i) => `${b.shots} shots, ${b.react} s to react: ${b.won ? "won" : "LOST"} ${b.t} s, ${b.lost} marks (light ${b.byLight}, swing ${b.bySwing}), falls ${b.falls}`).join("; ");
    if (out.slice(0, 4).some(b => !b.won)) return line;
    if (out.every(b => b.lost < 0.5)) return "nobody is ever hurt: " + line;
    // and somebody who stands behind one mirror and waits gets nowhere
    T.begin(), (EYES.crew = EYEX.crew = "deal"), (EYEX.where = "den"), bodyPlace(77.4, -5, Math.PI), T.run(0.3), keeperGo("track");
    const M = EYEX.mirrors[3], a = Math.atan2(M.at[2], M.at[0] - 66), r = len2(M.at[0] - 66, M.at[2]) + 1.3;
    bodyPlace(66 + Math.cos(a) * r, Math.sin(a) * r, a + Math.PI);
    let t = 0; while (t < 90 && !FIGHT.down) (T.tick(), (t += 1 / 60));
    if (!FIGHT.down) return "you can wait it out behind a mirror; " + line;
    return "ok: " + line + `; standing still behind a mirror: down after ${t.toFixed(0)} s`;
  },
  // past the beam on foot, at the speed one has: careful, and not
  sneak: () => {
    const say = o => `${o.no ? "stopped (" + o.no + (o.woke ? ", " + o.woke : "") + ")" : "through"} ${o.t} s, ${o.lit} s lit, ${o.lost} marks`;
    const all = [0, 3, 6.5, 11, 14].map(late => T_SNEAK(true, late)), bad = all.filter(o => o.no), a = all.find(o => !o.no) || all[0], b = T_SNEAK(false); // prettier-ignore
    if (bad.length > 1) return `careful is not enough, ${bad.length} of ${all.length}: ` + bad.map(o => JSON.stringify(o)).join("\n");
    if (!b.woke && b.lost < 2) return "nobody minds you walking through: " + JSON.stringify(b);
    return `ok: careful ${all.length - bad.length} times out of ${all.length}, ${say(a)} (halls ${a.halls} s, walk ${a.walk} s, closest to being seen ${Math.max(...all.flatMap(o => Object.values(o.seen)))}, most marks lost ${Math.max(...all.map(o => o.lost))}); just walking ${say(b)}`;
  },
  // what a frame costs in the long hall, with the beam in it and without
  time: () => {
    T.begin();
    EYEX.crew = "deal";
    const gl0 = [], own = [];
    const cost = yaw => { bodyPlace(15, 5.6, 0); FIGHT.hp = FIGHT.max; T.run(0.3); let d = [], k = 0; const was = PLACE.tick; let mine = []; PLACE.tick = dt => { const t = performance.now(); was(dt); mine.push(performance.now() - t); }; for (let i = 0; i < 60; i++) { EYEX.yaw = yaw + i * 0.003; FIGHT.hp = FIGHT.max; time += 1 / 60; T.tick(); const t = performance.now(); drawNow(); d.push(performance.now() - t); k++; } PLACE.tick = was; const mid = a => a.sort((x, y) => x - y)[Math.floor(a.length / 3)]; return [mid(d), mid(mine)]; }; // prettier-ignore
    const on = cost(3.12), off = cost(0.2);
    void gl0, void own;
    if (on[1] > 2.5) return `the place's own work is ${on[1].toFixed(2)} ms`;
    return `ok: drawing calls ${on[0].toFixed(1)} ms with the beam in the hall, ${off[0].toFixed(1)} without; the place's own work ${on[1].toFixed(2)} and ${off[1].toFixed(2)} ms; ${PLACE.rooms.reduce((n, r) => n + r.lamps.length, 0)} lamps`;
  },
};
// from the lock to where `until` says. How: deal, choir, fight, quiet. Gives "" or what went wrong
function T_ROOMS(how, until, start) {
  const R = () => EYEX, stay = () => { FIGHT.hp = FIGHT.max; };
  const go = (x, z, o) => T.go(x, z, { ...o, stop: () => (stay(), FIGHT.down) });
  if (!start) {
    if (!T.run(5, () => PLACE.doors.tail.open > 0.9)) return "the lock stays shut";
    if (!go(3, 0) || !go(8.6, -0.6) || !go(9, 1.9)) return "the throat: " + T.at();
    if (!T.use("Open") || !go(9, 5)) return "into the camp: " + T.at();
    T.run(0.5);
    if (!TALK.on) return "Dagg says nothing";
    T.talk(...(how === "deal" ? ["What are you doing", "How long", "Who's minding", "I'll put it out", "You'll be the first"] : how === "choir" ? ["Eleven of you", "I'll tell you"] : ["This is somebody", "I'm going", "They won't see"]));
    if (how === "deal" || how === "choir" ? EYES.crew !== "deal" : EYES.crew) return "the talk gave: " + EYES.crew;
    if (!go(10.4, 5.5) || !T.use("Open") || !go(12.9, 5.5)) return "into the hall: " + T.at();
    // behind the first box, let it go over, then on
    if (!go(14.6, 3.5)) return "the first box: " + T.at();
    T.key("KeyC");
    const saw = T.run(20, () => PLACE.L.beam.on > 0.9 && Math.abs(eyeOff(EYEX.yaw, 3.09)) < 0.03);
    if (!saw) return "the beam never comes";
    if (EYEX.inIt) return "lit behind the box";
    T.free();
    if (how === "fight") {
      const s = PLACE.L.screens[0], x = s.at[0];
      T.dark(6), bodyPlace(14, -4.2, 0), T.key("KeyW"), T.run(3), T.free();
      if (s.at[0] < x + 2) return "the screen does not roll: " + s.at[0];
      foeWake(EYEX.foes[1]);
      T.run(0.4);
      for (const f of EYEX.foes.slice(0, 3)) for (let i = 0; i < 12 && !f.dead; i++) (foeHurt(f, 3, [1, 0, 0], [f.p.x, 1.2, f.p.z]), T.tick());
      T.run(1.5);
      if (EYES.crew !== "fought") return "nobody noticed the fight: " + EYES.crew;
      // (the two in the frozen hall are left for the bill: here they sleep on)
      (PLACE.notice = () => 0), (foeHears = () => {});
    } else if (how === "quiet") (PLACE.notice = () => 0), (foeHears = () => {}); // (the walker of this test does not sneak: tools can't)
    T.dark(6);
    if (how === "quiet") bodyPlace(29, 6.2, 0); // (past the first two; how one sneaks is tested elsewhere)
    else if (!go(21.4, 6.2, { run: true }) || !go(29.3, 6.3, { run: true })) return "to the mirror: " + T.at();
    if (!T.use("down the side hall")) return "the mirror does not turn";
    T.run(3);
    if (EYES.m1 !== 1) return "the mirror stands at " + EYES.m1;
    T.dark(6, 29, -5);
    if (!go(28.9, 0.4, { run: true }) || !go(28.1, -7.9, { run: true })) return "to the frozen hall: " + T.at();
    if (!T.run(30, () => EYES.frost)) return "no thaw " + PLACE.L.back.on;
    if (!STEAM.all.length) return "no steam";
    if (how === "fight") { T.run(2.5); if (!go(31, -14) || !go(31, -24.6)) return "through the steam: " + T.at() + " down " + FIGHT.down + " grab " + !!GRAB.f + " foes " + EYEX.foes.filter(f => !f.dead).map(f => [f.kind, f.state, f.awake, f.p.x.toFixed(1), f.p.z.toFixed(1)].join(",")).join(" "); if (!T.use("Bend the soft bars")) return "the bars do not bend"; T.run(2.4); }
    else if (!T.run(40, () => EYES.bolts)) return "the bars do not melt";
    if (!EYES.bolts) return "the bars hold";
    T.dark(5, 31, -20);
    if (!go(31, -13.2, { run: true }) || !go(31, -24.8, { run: true })) return "down the frozen hall: " + T.at();
  }
  if (until === "cold") return "";
  if (start === "turn") bodyPlace(31, -24.8, -Math.PI / 2);
  if (!T.use("Open") || !go(31, -28.8)) return "the end door: " + T.at();
  if (!go(34, -29) || !T.use("Open") || !go(37.5, -29)) return "into the walk: " + T.at();
  // keep pace: a few steps behind the light, the whole way
  let lit = 0;
  const where = [];
  let last = 0;
  const beam = () => 66 + 29 * Math.tan(clamp(eyeOff(EYEX.yaw, -Math.PI / 2), -1.2, 1.2));
  for (let i = 0; i < 60 * 150 && BODY.x < 77.3; i++) {
    const off = eyeOff(EYEX.yaw, -Math.PI / 2), b = beam(), gap = 2.7 / Math.cos(off) ** 2 + 0.7, on = (Math.abs(off) < 0.9 && b > BODY.x + gap && (last = i)) || BODY.x > 73 || (last && i - last < 240 && off > 0.4);
    T.look(BODY.x + 3, -28.7);
    KEYS.KeyW = on;
    T.tick(), stay();
    if (EYEX.inIt) (lit += 1 / 60, where.push([BODY.x.toFixed(1), b.toFixed(1), EYEX.yaw.toFixed(2)].join("/")));
  }
  T.free();
  if (BODY.x < 77) return "stuck in the walk: " + T.at();
  if (lit > 1.2) return "the pace of the walk cannot be kept: " + lit.toFixed(1) + " s in the light at " + where.filter((_, i) => i % 20 === 0).join(" ");
  if (!T.use("Open") || !go(81, -29)) return "into the gears: " + T.at();
  if (!go(82.2, -26.6) || !go(82, -23)) return "to the lever: " + T.at();
  if (!T.use(isFrom("tinker") ? "Pull the pin" : "Throw the clutch")) return "the lever";
  T.run(3);
  if (!EYES.lever) return "the lever did nothing: " + T.at() + JSON.stringify([EYES, EYEX.busy, EYEX.over, FIGHT.hp]);
  if (!go(81.9, -18.4) || !go(81, -15.4) || !T.use("Open") || !go(81, -12.4)) return "into the den: " + T.at();
  if (how !== "fight") { if (!go(82.2, -10.6) || !go(85.2, -9.8) || !go(85.6, -7.4) || !T.use("clean cloth")) return "the cloth: " + T.at(); }
  if (how === "choir") { if (!go(85, -7) || !T.use("twelfth cup")) return "the cup: " + T.at(); }
  if (how !== "fight" && (!go(85.4, -10.6) || !go(81.6, -10.4))) return "back round the table: " + T.at();
  if (!go(80.6, -5) || !T.use("Open") || !go(77.4, -5)) return "into the lamp: " + T.at();
  return "";
}
// the keeper, then what you do with the lamp
function T_LAMP(end) {
  T.run(0.5);
  if (EYEX.boss !== "intro" && EYEX.boss !== "on") return "nobody minds the lamp: " + EYEX.boss;
  if (T.calm) {
    // the clean cloth, held out to it: no fight
    if (!T.run(40, () => { const m = keeperMid(); T.look(m[0], m[2], Math.max(1.8, m[1])); return EYEX.k.act; })) return "it never comes down to you: " + EYEX.k.st;
    T.key("KeyE");
    if (!T.run(6, () => { const m = keeperMid(); T.look(m[0], m[2], Math.max(1.8, m[1] + 0.4)); return EYES.cloth === 2; })) return "it does not take the cloth";
    T.free();
    if (!T.run(12, () => EYEX.boss === "won")) return "it does not go back to its glass: " + EYEX.k.st;
  } else {
    T.run(1), bodyPlace(75, -3.4, Math.PI);
    if (!T.run(45, () => EYEX.boss === "on")) return "no fight: " + EYEX.boss + " " + EYEX.k.st;
  }
  const R = EYEX, k = R.k;
  let t = 0, marks = 0;
  for (const i of [3, 2, 1]) {
    if (R.boss === "won") break;
    if (k.st === "hunt") (T.run(0.1), (k.last = "hunt"), keeperGo("track")); // (its own way of coming is played in `boss`)
    k.sideT = -99;
    const M = R.mirrors[i], a = Math.atan2(M.at[2], M.at[0] - 66), r = len2(M.at[0] - 66, M.at[2]);
    bodyPlace(66 + Math.cos(a) * (r + 1.35), Math.sin(a) * (r + 1.35), a + Math.PI);
    for (let n = 0; n < 3 && M.i !== (k.side === 1 ? 1 : 2); n++) { if (!T.use("Turn the mirror up")) return `mirror ${i} does not turn (${k.st})`; T.run(1.4); }
    for (let n = 0; n < 60 * 60 && k.st !== "fell"; n++) {
      if (k.st === "dark" && n % 90 === 0) SNEAK.loud = 9;
      if (k.st === "hunt") ((k.last = "hunt"), keeperGo("track"));
      M.hot = 0;
      const hp = FIGHT.hp;
      T.tick(), (t += 1 / 60);
      if (FIGHT.hp < hp) marks += hp - FIGHT.hp;
      FIGHT.hp = FIGHT.max;
    }
    if (R.boss === "won") break;
    if (k.st !== "fell") return `mirror ${i} never finds it: ${k.st} yaw ${R.yaw.toFixed(2)}`;
    if (!T.run(3, () => k.thump)) return "it does not come down";
    const m = keeperMid(), b = k.a;
    bodyPlace(66 + Math.cos(b) * 7.4, Math.sin(b) * 7.4, b + Math.PI);
    if (EYES.cloth === 1 && k.f.hp <= 18 ? !T.use("clean cloth in its hand") : !T.use("Tear at the wires")) return "nothing to do with it on the floor";
    T.run(1.2);
    if (R.boss !== "won") T.run(12, () => k.st !== "fell" && k.st !== "rise");
    void m;
  }
  if (R.boss !== "won") return "it is still up with " + k.f.hp;
  // up the stair, to the eyepiece
  bodyPlace(66, 9.2, -Math.PI / 2);
  if (!T.go(66, 5.4) || !T.go(66, 3.1, { near: 0.5 })) return "the stair: " + T.at();
  const at = () => { const c = Math.cos(R.yaw), s = Math.sin(R.yaw); return [66 - c * 3.2, -s * 3.2]; };
  const to = say => { for (let i = 0; i < 40; i++) { const [x, z] = at(); bodyPlace(clamp(x, 62.9, 69.1), clamp(z, -3.1, 3.1), R.yaw, 3); if (T.use(say)) return true; } return false; }; // prettier-ignore
  // your own eye, your own hand: the window, the mast, and a step back
  const aim = (p, done) => T.run(25, () => { const G = R.glass; if (!G || done()) return true; if (G.side === "far") return p !== EYE_W && (lookBy(0.06, 0), false); const q = clamp(G.fov * 0.95, 0.12, 0.85), x = eyeOff(p[0], G.yaw), y = p[1] - G.pitch; if (len2(x, y) > 0.012) lookBy(clamp(x / q, -0.05, 0.05), (SET.flip ? 1 : -1) * clamp(y / q, -0.03, 0.03)); return false; }); // prettier-ignore
  const lean = () => to("Look through her") && T.run(2, () => R.glass && R.glass.side);
  const back = () => { T.key("KeyS"); T.run(0.4); T.free(); return !R.glass && !BODY.pose && BODY.y > 2.9; }; // prettier-ignore
  if (!lean()) return "the eyepiece: " + T.at();
  aim(EYE_W, () => EYES.woman);
  if (EYES.saw !== 1) return "the window: " + EYES.saw;
  T.run(3), aim(EYE_M, () => EYES.saw === 2); // prettier-ignore
  if (!fact("eye.saw")) return "the mast " + JSON.stringify(R.glass);
  if (!back()) return "no way back from the glass: " + T.at();
  const near = (say, a, r) => { for (let i = 0; i < 60; i++) { bodyPlace(clamp(66 + Math.cos(R.yaw + a) * r, 62.9, 69.1), clamp(Math.sin(R.yaw + a) * r, -3.1, 3.1), R.yaw + a + Math.PI, 3); if (T.use(say)) return true; } return false; }; // prettier-ignore
  if (end === "took") { if (!near("Undo a clamp", 0.5, 3) || (T.run(2), !near("Undo the other", -0.5, 3) && !near("Undo the other", 0.5, 3))) return "the clamps"; T.run(2.5); if (!near("Take its weight", 0, 3)) return "its weight"; T.run(4); }
  else if (end === "burnt") { if (!near("Open the feed", -1.6, 3)) return "the feed"; T.run(8); }
  else {
    if (!lean()) return "the eyepiece, the second time";
    aim(end === "fleet" ? EYE_W : EYE_M, () => R.glass.fov < 0.3);
    for (let n = 0; n < 6 && !R.sig; n++) (T.key("KeyE"), T.run(0.8), T.free(), T.run(0.4));
    if (!R.sig || fact("eye.signal") !== end) return "the shutter: " + JSON.stringify([R.longs, fact("eye.signal")]);
    T.run(10);
  }
  const lens = { took: "whole", burnt: "none", fleet: "cracked", rack: "cracked" }[end];
  if (fact("eye.lens") !== lens) return `the lens is ${fact("eye.lens")}, not ${lens}`;
  if (EYEX.lit) return "she still shines";
  T.lampFight = `${t.toFixed(0)} s, ${marks.toFixed(1)} marks lost`;
  return "";
}
// one fight with the keeper by a player of flesh: walks and runs, turns mirrors, steps aside `react` seconds late
function T_BOSS(shots, react) {
  const R = EYEX, k = R.k, ang = () => Math.atan2(BODY.z, BODY.x - 66), rad = () => len2(BODY.x - 66, BODY.z), o = { shots, react, falls: 0, byLight: 0, bySwing: 0 }; // prettier-ignore
  let t = 0, was = "", hp = FIGHT.hp, lost = 0, stuck = 0, px = 0, pz = 0, left = shots, dodge = 0, side = 1; // prettier-ignore
  const to = (x, z, run = true) => { T.look(x, z); KEYS.KeyW = true; KEYS.ShiftLeft = run; };
  // round the lamp to (angle, radius)
  const round = (a, r, run) => { const d = eyeOff(a, ang()); if (Math.abs(d) > 0.3) { const q = ang() + Math.sign(d) * 0.3, m = Math.abs(rad() - 7.85) > 0.7 && Math.abs(d) < 0.6 ? r : 7.85; to(66 + Math.cos(q) * m, Math.sin(q) * m, run); } else to(66 + Math.cos(a) * r, Math.sin(a) * r, run); }; // prettier-ignore
  const press = say => { const u = PLACE.uses.find(u => { const w = u.say(); return w && w.includes(say) && len2(val(u.at)[0] - BODY.x, val(u.at)[2] - BODY.z) < u.near; }); if (u && !R.busy) u.go(); return !!u; }; // prettier-ignore
  for (; t < 240 && R.boss !== "won" && !FIGHT.down; t += 1 / 60) {
    T.free();
    const near = R.mirrors.slice(1).filter(M => !M.gone).map(M => { const a = Math.atan2(M.at[2], M.at[0] - 66); return { M, a, r: len2(M.at[0] - 66, M.at[2]) + 1.35, d: Math.abs(eyeOff(a, ang())) }; }).sort((a, b) => a.d - b.d)[0]; // prettier-ignore
    if (k.st === "fell") {
      if (was !== "fell") o.falls++;
      const m = keeperMid();
      if (len2(m[0] - BODY.x, m[2] - BODY.z) > 1.9) (Math.abs(eyeOff(k.a, ang())) > 0.4 ? round(k.a, 7.85) : to(m[0], m[2]));
      else if (k.thump) { T.look(m[0], m[2]); if (left > 0) (Math.floor(t * 3) !== Math.floor(t * 3 - 1 / 20) && (left--, foeHurt(k.f, GUNS.tack.hurt || 1, [1, 0, 0], [...m]))); else press("clean cloth in its hand") || press("Tear at the wires"); } // prettier-ignore
    } else if (k.st === "hunt") {
      const q = k.sw, off = eyeOff(R.yaw, ang()), comes = off * k.dir < 0 && Math.abs(off) < 0.45; // prettier-ignore
      if (q && q.t > q.wind - 0.35 + react && q.t < q.wind + 0.9) { if (!dodge) dodge = (side = -Math.sign(eyeOff(k.a, ang())) || 1); round(ang() + dodge * 0.6, rad()); }
      else { dodge = 0; if (comes) round(ang() - k.dir * 0.6, rad()); else if (rad() < 7.4 || rad() > 11) round(ang(), 8.4); }
    } else if (near) {
      const M = near.M, want = k.side === 1 ? 1 : 2; // prettier-ignore
      if (near.d > 0.12 || Math.abs(rad() - near.r) > 0.45) near.d < 0.35 ? to(66 + Math.cos(near.a) * near.r, Math.sin(near.a) * near.r) : round(near.a, near.r);
      else { T.look(M.at[0], M.at[2]); if (M.i !== want && M.k === 1) press("Turn the mirror up"); else if (k.st === "dark" && Math.floor(t) % 3 === 0) SNEAK.loud = 9; } // (stamps his foot) // prettier-ignore
    } else {
      // nothing left to turn: ahead of the light, until it comes itself
      round(ang() + (eyeOff(ang(), R.yaw) >= 0 ? 0.6 : -0.6), 7.85);
    }
    // round whatever stands in the way
    if (KEYS.KeyW && (stuck = len2(BODY.x - px, BODY.z - pz) < 0.012 ? stuck + 1 : Math.max(0, stuck - 1)) > 20) { BODY.yaw += 1.3 * (Math.floor(t / 1.5) % 2 ? 1 : -1); if (stuck > 60) stuck = 0; }
    px = BODY.x, pz = BODY.z, was = k.st; // prettier-ignore
    const swing = k.sw && k.sw.hit;
    T.tick();
    if (FIGHT.hp < hp) { const d = hp - FIGHT.hp; lost += d; k.sw && k.sw.hit && !swing ? (o.bySwing += d) : (o.byLight += d); } // prettier-ignore
    hp = FIGHT.hp;
  }
  T.free();
  return Object.assign(o, { won: R.boss === "won", t: Math.round(t), lost: +lost.toFixed(1), byLight: +o.byLight.toFixed(1), bySwing: +o.bySwing.toFixed(1), left: k.f.hp, at: T.at().slice(0, 30) });
}
// from the hall door to the lens as a player of flesh walks it. careful: waits low until the light has gone over, then goes; else just walks.
// Nothing is refilled, nothing is switched off: everybody hears and sees
function T_SNEAK(careful, late = 0) {
  T.begin();
  bodyPlace(9.2, 5.5, 0), T.run(12, () => EYEX.made), T.run(2 + late);
  T.talk("I'm going", "They won't see");
  if (TALK.on) T.talk();
  if (EYES.crew) return { no: "the talk gave " + EYES.crew };
  const R = EYEX, o = { t: 0, lit: 0, lost: 0, seen: {}, legs: [] }, t0 = time; // prettier-ignore
  let hp = FIGHT.hp;
  const watch = () => { // prettier-ignore
    if (FIGHT.hp < hp) o.lost += hp - FIGHT.hp;
    hp = FIGHT.hp;
    if (R.inIt) ((o.lit += 1 / 60), (o.lg || 0) < time && ((o.lg = time + 0.5), (o.where ||= []).push(T.at().slice(0, 9) + " leg " + o.legs.length + " " + R.yaw.toFixed(2) + " " + FIGHT.hp.toFixed(1))));
    for (const f of R.foes) if (!f.dead && !f.off) ((o.seen[f.post.id] = Math.max(o.seen[f.post.id] || 0, +(f.seen || 0).toFixed(2))), f.awake && !o.woke && (o.woke = `${f.post.id} at ${T.at().slice(0, 14)}, ${(time - t0).toFixed(0)} s`));
    return FIGHT.down || !!o.woke;
  };
  // seconds until it is over (x, z) again, counted as somebody does who has watched it go round twice
  const eta = (x, z) => { const to = Math.atan2(z, x - 66); let y = R.yaw, t = 0; if (Math.abs(eyeOff(to, y)) < 0.2) return 0; while (Math.abs(eyeOff(to, y)) > 0.2 && t < 30) (y += eyeRate(y) * 0.05, (t += 0.05)); return t; }; // prettier-ignore
  const wait = (secs, fn) => { for (let i = 0; i < secs * 60; i++) { T.tick(); if (watch()) return false; if (fn()) return true; } return false; }; // prettier-ignore
  const end = no => { T.free(); Object.assign(o, { no, t: Math.round(time - t0), at: T.at().slice(0, 16), lit: +o.lit.toFixed(1), lost: +o.lost.toFixed(1), crew: EYES.crew }); return o; }; // prettier-ignore
  const go = (x, z, low = false, light = true, more = 0) => {
    KEYS.KeyC = low;
    if (careful && light && !wait(40, () => eta(x, z) > len2(x - BODY.x, z - BODY.z) / (low ? 0.95 : 1.9) + 1.5 + more && eta(BODY.x, BODY.z) > 1)) return false;
    const a = time, ok = T.go(x, z, { low, stop: watch, secs: 25 }); // prettier-ignore
    KEYS.KeyC = careful;
    o.legs.push(`${x},${z} ${(time - a).toFixed(1)}`);
    return ok && !o.woke;
  };
  if (!go(10.9, 5.5, false, false) || !T.use("Open")) return end("the hall door");
  if (!go(12.9, 5.5, false, false) || !go(15.6, 4.2, careful, false)) return end("the first screen");
  if (!go(20.4, 5.8, false) || !go(24.6, 5.9, careful) || !go(27.4, 5.7, careful) || !go(29.3, 6.3, careful, true, 4)) return end("along the wall");
  if (!T.use("down the side hall")) return end("the mirror");
  if (!go(29, 3.2, careful, false) || !go(28.6, 0.4, careful, true, 5) || !go(28.4, -5.6, false, false) || !go(28.2, -9.3, careful, false)) return end("across to the frozen hall");
  if (!wait(60, () => EYES.frost && EYES.bolts)) return end("the ice");
  KEYS.KeyC = careful;
  if (!wait(60, () => !careful || eta(29, 6) > 6.5)) return end("the second light");
  if (!go(29.6, -10, careful, false) || !go(29.4, -13, careful, false) || !go(29.1, -15.2, careful, false) || (careful && !wait(60, () => eta(29, 6) > 10.5)) || !go(31, -18.5, careful, false) || !go(31, -24.8, careful, false)) return end("down the frozen hall");
  o.halls = Math.round(time - t0);
  if (!T.use("Open") || !go(31, -28.8, careful, false) || !go(34, -29, careful, false) || !T.use("Open") || !go(37.5, -29, false, false)) return end("into the walk");
  T.free();
  const beam = () => 66 + 29 * Math.tan(clamp(eyeOff(R.yaw, -Math.PI / 2), -1.2, 1.2));
  let last = 0;
  for (let i = 0; i < 60 * 150 && BODY.x < 77.3; i++) {
    const off = eyeOff(R.yaw, -Math.PI / 2), b = beam(), gap = 2.7 / Math.cos(off) ** 2 + 0.7, on = (Math.abs(off) < 0.9 && b > BODY.x + gap && (last = i)) || BODY.x > 73 || (last && i - last < 330 && off > 0.4); // prettier-ignore
    T.look(BODY.x + 3, -28.7), (KEYS.KeyW = !careful || on), T.tick(); // prettier-ignore
    if (watch()) return end("in the walk");
  }
  T.free();
  o.walk = Math.round(time - t0) - o.halls;
  if (!T.use("Open") || !go(81, -29, false, false) || !go(82.2, -26.6, false, false) || !go(82, -23, false, false) || !T.use(isFrom("tinker") ? "Pull the pin" : "Throw the clutch")) return end("the gears");
  T.run(3);
  if (!go(81.9, -18.4, false, false) || !go(81, -15.4, false, false) || !T.use("Open") || !go(81, -12.4, false, false) || !go(80.6, -5, false, false) || !T.use("Open") || !go(77.4, -5, false, false)) return end("to the lamp");
  return end("");
}
// through the dark hall, the bill, the tug
function T_HOME(end, how) {
  bodyPlace(66, 9.2, Math.PI / 2);
  const go = (x, z, o) => T.go(x, z, { ...o, stop: () => { FIGHT.hp = FIGHT.max; } });
  if (!go(63, 9) || !go(57.6, 7) || !go(55.6, -4) || !go(55, -6.2) || !T.use("Open") || !go(51.6, -6.2)) return "through the wicket: " + T.at();
  T.run(1.5);
  if (how === "fight") {
    const n = EYEX.foes.filter(f => !f.dead && !f.off).length;
    if (!n) return "nobody waits for you";
    for (const f of EYEX.foes) for (let i = 0; i < 20 && !f.dead; i++) (foeHurt(f, 3, [1, 0, 0], [f.p.x, 1.2, f.p.z]), T.tick());
    T.run(1);
  }
  if (how === "quiet" && EYEX.woke) return "somebody woke: " + EYEX.woke;
  if (!go(45.6, 0.4) || !go(38.5, 0.4) || !go(36.6, -2.4) || !go(29, -3.4) || !go(25, -3.2) || !go(21.7, -0.8) || !go(21.2, 1.4) || !go(20.4, 4.6) || !go(18.6, 5.2, { near: 0.8 })) return "back through the hall: " + T.at();
  if (!T.run(6, () => TALK.on)) return "nobody says anything";
  const log = [], shut = talkShut, pick = talkPick; talkShut = () => { log.push("shut " + new Error().stack.split("\n").slice(2, 5).join("|")); shut(); }; talkPick = i => { log.push("pick " + i + " " + (TALK.opts[i] || "")); pick(i); };
  if (how === "choir") T.talk("Sing her", "Come with me", "I'll tell her");
  else if (how === "deal") T.talk("Come with me", "I'll tell her");
  else T.talk("Stay here", "Mind the boxes");
  if (!fact("eye.senn")) return "Senn: " + JSON.stringify([fact("eye.senn"), TALK.id, TALK.on && TALK.ready, EYEX.bill, eyeKills(), log]);
  const with_ = !!EYEX.leads;
  if (!go(13.4, 5.5) || (PLACE.doors.hall.open < 0.5 && !T.use("Open")) || !go(10.4, 5.5) || !go(9, 4.8) || (PLACE.doors.camp.open < 0.5 && !T.use("Open")) || !go(9, 1) || !go(3, 0)) return "to the tug: " + T.at();
  if (with_ && len2(EYEX.leads.pos[0] - BODY.x, EYEX.leads.pos[2] - BODY.z) > 9) return "Senn is left behind: " + EYEX.leads.pos.map(v => v.toFixed(1));
  if (PLACES.gather && !worldReady("gather")) return "her yard is not ready when you reach the lock";
  if (!go(-1.6, 0)) return "the lock: " + T.at();
  if (!T.run(8, () => fact("grand.eye"))) return "the chapter does not end";
  const want = { took: "took", burnt: "burnt", fleet: "third", rack: "third" }[end];
  if (fact("eye.end") !== want) return "eye.end is " + fact("eye.end");
  return "";
}
function T_WHOLE(end, from, how) {
  T.begin(from);
  const t0 = time;
  T.calm = end === "rack"; // (one of the four holds out the clean cloth instead of fighting)
  const bad = T_ROOMS(how, "lamp") || T_LAMP(end) || T_HOME(end, how);
  if (bad) return bad;
  return `ok: end ${fact("eye.end")}, lens ${fact("eye.lens")}, signal ${fact("eye.signal") || "none"}, crew ${fact("eye.crew")}, senn ${fact("eye.senn")}, keeper ${fact("eye.keeper")}; the lamp room ${T.lampFight}; ${((time - t0) / 60).toFixed(1)} minutes without stopping to look`;
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const bye = async n => { try { await b.close(); } catch {} process.exit(n); }; // prettier-ignore
  process.on("SIGINT", () => bye(1)), process.on("SIGTERM", () => bye(1));
  let wrong = 0;
  for (const name of list) {
    const p = await b.newPage({ viewport: { width: 320, height: 180 } }), errs = []; // prettier-ignore
    p.on("pageerror", e => errs.push(e.message + " " + (e.stack || "").split("\n").slice(1, 3).join(" ")));
    p.on("console", m => { const t = m.text(); (m.type() === "error" || (m.type() === "warning" && !/GL Driver|WebGL/.test(t))) && errs.push(t.slice(0, 260)); }); // prettier-ignore
    let line, t0 = Date.now(); // prettier-ignore
    try {
      await p.addInitScript(hands);
      await p.goto("file://" + path.resolve(__dirname, "../index.html"));
      line = await Promise.race([
        p.evaluate(([src, whole, draw]) => { (0, eval)(whole); if (!draw) drawFrame = cam => { if (cam) handsPlace(cam); }; try { return eval("(" + src + ")")(); } catch (e) { return "threw: " + e.message + " " + e.stack.split("\n").slice(1, 4).join(" "); } }, [TESTS[name].toString(), [T_ROOMS, T_LAMP, T_BOSS, T_SNEAK, T_HOME, T_WHOLE].map(String).join("\n"), name === "time"]), // prettier-ignore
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
