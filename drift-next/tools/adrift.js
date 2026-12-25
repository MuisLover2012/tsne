// From the quiet lane to the big ship's side, played by a script with real keys: node drift-next/tools/adrift.js (NODE_PATH=$(npm root -g)), about 2 minutes.
// The seat beside you and the talk, the big ship, the blow, the torch, the crawl space (still, and not still), the dark, the suit and the lock, the wreck, the way back,
// both choices, a save in every step, no air, who comes by what you did, the time of a frame. --pics DIR: pictures at 1600x900. --quick: without the last three
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"); // prettier-ignore
const args = process.argv.slice(2), pics = args.includes("--pics") ? args[args.indexOf("--pics") + 1] : null, bad = []; // prettier-ignore
const say = (ok, words) => (ok || bad.push(words), console.log(`${ok ? "ok  " : "FAIL"} ${words}`));
// ---- what the script knows how to do (in the page) ----
const HELP = () => {
  window.T = {
    s: (n, f) => { for (let i = 0; i < n * 60; i++) { if (f && f(i)) return true; PLAYTEST.step(1 / 60); } return false; }, // prettier-ignore
    look: at => { const e = bodyCam(1).eye; BODY.yaw = Math.atan2(at[2] - e[2], at[0] - e[0]); BODY.pitch = Math.atan2(at[1] - e[1], Math.hypot(at[0] - e[0], at[2] - e[2])); useLook(bodyCam(1)); }, // prettier-ignore
    // fly your eyes to a spot, as a player would: look, push, stop
    fly: (x, y, z, near = 0.35, most = 40) => {
      let ok = false;
      T.s(most, () => {
        const e = bodyCam(1).eye, d = [x - e[0], y - e[1], z - e[2]], l = Math.hypot(...d), v = ADR.v, close = (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / l, side = Math.hypot(...v) - close; // prettier-ignore
        BODY.yaw = Math.atan2(d[2], d[0]);
        BODY.pitch = Math.asin(d[1] / l);
        if (l < near) return (ok = true);
        PLAYTEST.hold(close > Math.max(0.4, l * 0.8) || side > 0.8 ? "KeyC" : "KeyW");
      });
      PLAYTEST.hold("KeyC");
      T.s(1);
      PLAYTEST.hold();
      return ok || [BODY.x, BODY.y + 1.66, BODY.z].map(v => +v.toFixed(2));
    },
    // look at a thing and use it, if its words are there
    use: (at, words, wait = 1.4, second) => {
      T.look(at);
      if (!USE || !(second ? USE.say2() : USE.say()).includes(words)) return `no "${words}" (${USE ? USE.say() : "nothing"})`;
      pressUse(second);
      T.s(wait, () => !ACT);
      T.s(0.3);
      return true;
    },
    talk: (...picks) => { for (const w of picks) { T.s(14, () => TALK.ready || !TALK.on); const i = TALK.on ? TALK.opts.findIndex(o => o[0].includes(w)) : -1; if (i < 0) return "no choice " + w; talkPick(i); } return T.s(20, () => !TALK.on); }, // prettier-ignore
    fresh: (id = "adrift", facts = {}) => { QUEST.on = false; LEDGER.facts = { ...facts }; HUD.end = false; if (TALK.on) ((TALK.done = null), talkShut()); placeStart(id); menuShut(); PLAYING = true; PLAYTEST.hold(); T.s(0.3); }, // prettier-ignore
    end: () => [ADR.step, fact("adrift.man"), fact("adrift.parcel"), fact("adrift.how")].join(" "),
    // from the opening of the place to a moment of the raid
    blow: () => T.s(40, () => ADR.step === "hook"),
    slit: () => { T.s(40, () => FALL.panelTo === 1 && FALL.talked); fallPush(true); return T.s(30, () => FALL.s > 0 && FALL.gone); }, // prettier-ignore
    at: q => T.s(60, () => FALL.s - FALL.in >= q || ADR.step === "dark"),
  };
};
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: pics ? { width: 1600, height: 900 } : { width: 640, height: 360 } }),
    run = f => p.evaluate(f),
    shot = async name => { if (pics) { const u = await run(() => { drawNow(); drawNow(); return cv.toDataURL("image/png"); }); fs.writeFileSync(path.join(pics, name + ".png"), Buffer.from(u.split(",")[1], "base64")); } }; // prettier-ignore
  async function done() {
    console.log(bad.length ? `${bad.length} FAULTS` : "all well");
    await b.close();
    process.exit(bad.length ? 1 : 0);
  }
  p.on("pageerror", e => say(false, e.message));
  p.on("console", m => m.text().startsWith("aboard") && console.log(m.text()));
  p.on("console", m => m.type() === "error" && say(false, m.text().slice(0, 500)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html") + "#place-adrift");
  await run(HELP);
  // ---- one whole way ----
  const go = async (name, f, want = true) => { const r = await run(f); say(JSON.stringify(r) === JSON.stringify(want), `${name}: ${JSON.stringify(r)}`); }; // prettier-ignore
  // ---- the fight lost: no "try again", they leave, and the big ship comes for the wreck (--lost: only this) ----
  const lost = async wave => {
    await p.evaluate(w => void (window.WAVE = w), wave);
    await go(`shot down in wave ${wave}: they leave you`, () => {
      const wave = WAVE;
      ledgerIn({}); placeStart("lane"); QUEST.on = true; menuShut(); PLAYING = true; QUEST.step = "raid"; T.s(0.5); helmSit(true); HELM.away = null; PLACE.kit.shutters(0); SPACE.ship.at.set([40, 3, -20]); spFightStart("first"); // prettier-ignore
      T.s(60, () => HELM.wave >= wave || (RAIDERS.forEach(e => e.on && ((e.on = false), (e.thing.hidden = true))), false));
      T.s(3);
      while (!HELM.dead) helmHit(1, 0, 0, true);
      window.far = 0;
      T.s(8.6, () => { for (const e of RAIDERS) if (e.on) far = Math.max(far, e.d); if (HELM.dead > 4) KEYS.Space = !KEYS.Space; return PLACE.id !== "lane"; }); // prettier-ignore
      KEYS.Space = false;
      return [HELM.wave, HELM.dead > 8, far > 250, fact("fall.downed")];
    }, [wave, true, true, true]); // prettier-ignore
    if (wave > 1) await shot("lost-lane");
    await go("then the big ship", () => { T.s(30, () => PLACE.id === "adrift"); const a = [ADR.step, HELM.dead, HELM.plates]; T.s(24, () => ADR.t > 22); return [...a, ADR.step, FALL.big.eye, FALL.big.beam, FALL.eclipse > 0.9]; }, ["quiet", 0, 0, "quiet", 0, 0, true]); // prettier-ignore
    if (wave > 1) await shot("lost-big");
    await go("and they board you", () => { T.s(6, () => ADR.step === "hook"); T.s(20, () => FALL.talked); const a = [ADR.step, HELM.on, QUEST.step, FALL.talked]; T.slit(); T.s(60, () => ADR.step === "dark"); return [...a, ADR.step, fact("fall.taken")]; }, ["hook", false, "ad-hook", true, "dark", true]); // prettier-ignore
  };
  if (args.includes("--lost")) {
    await lost(3);
    await lost(1);
    return done();
  }
  await go("the lane: the inner door goes down, he sits by you, he talks", () => {
    LEDGER.facts = { "heist.gun": "stolen" }; QUEST.on = false; placeStart("lane"); menuShut(); PLAYING = true; T.s(0.5); helmSit(true); T.s(8); PLAYTEST.hold("KeyW"); // prettier-ignore
    T.s(30, () => HELM.away.k === "out"); PLAYTEST.hold("KeyW ShiftLeft"); T.s(0.3); PLAYTEST.hold(); // prettier-ignore
    T.s(40, () => TALK.on);
    T.s(3.5);
    return [HELM.away.k, PLACE.kit.lock.door.open, !!adMan("man").sitting];
  }, ["glide", 0, true]); // prettier-ignore
  await shot("cabin-talk");
  await go("and the raiders come only after it", () => { const w = T.talk("What is in", "No. You came"), was = HELM.raid; T.s(20, () => HELM.raid); return [w, was, HELM.raid]; }, [true, null, "first"]); // prettier-ignore
  if (pics) { await run(() => { T.s(4); T.s(60, () => { const e = RAIDERS.find(q => q.on && q.wind > 0 && q.d < 110); HELM.mercy = 1; if (!e) { const f = RAIDERS.find(q => q.on); if (f) ((HELM.aim[0] += spTurn(Math.atan2(f.z - SPACE.ship.at[2], f.x - SPACE.ship.at[0]) - HELM.aim[0]) * 0.1), (HELM.aim[1] = Math.asin((f.y - SPACE.ship.at[1]) / f.d) - 0.05)); return false; } T.near = e; return true; }); T.s(1.3); }); await shot("waves"); } // prettier-ignore
  // ---- the blow ----
  await go("nothing answers, and she comes across the light", () => { T.fresh("adrift", { "after.meets": "nobody" }); PLAYTEST.hold("KeyW"); T.s(5); const v = Math.hypot(...SPACE.ship.vel) < 50; T.s(13.6); PLAYTEST.hold(); return [v, FALL.eclipse, HELM.on, FALL.big.on]; }, [true, 1, true, true]); // prettier-ignore
  await shot("bigship");
  await go("the lance", () => (T.s(20, () => FALL.big.eye > 0.93), T.s(3, () => FALL.big.beam > 0.45), ADR.step), "quiet");
  await shot("hit0");
  await go("one blow", () => (T.blow(), T.s(0.05), [ADR.step, HELM.on, ADR.black > 0.9]), ["hook", false, true]);
  await shot("hit1");
  if (pics) for (const [i, s] of [0.1, 0.14, 0.2, 0.3, 0.5, 1.2].entries()) (await p.evaluate(s => T.s(s), s), await shot("hit" + (i + 2)));
  await go("on your feet again, and he talks while they cut", () => { T.s(40, () => FALL.panelTo === 1); T.s(1.6); return [Math.abs(bodyCam(1).eye[1] - WALK.eye) < 0.02, FALL.torch > 0.2, fact("fall.plate")]; }, [true, true, "him"]); // prettier-ignore
  await shot("torch");
  await go("into the wall", () => { fallPush(true); T.s(20, () => FALL.push > 3.2); KEYS.KeyE = false; T.s(0.2); KEYS.KeyE = true; T.s(1); KEYS.KeyE = false; T.s(20, () => FALL.push > 4.9); T.look([-1.2, 0.5, -1.7]); T.s(0.1); return [!!FALL.eye, fact("fall.gave"), !!HANDS.hold]; }, [true, "ring", true]); // prettier-ignore
  await shot("gift");
  await go("the slit", () => (T.s(30, () => FALL.s > 0 && FALL.gone), T.at(12.6), T.look([-1.42, 0.2, -1.2]), T.s(0.1), FALL.s - FALL.in < 20));
  await shot("boots");
  await go("he stands up straight", () => { T.s(3, () => STAGE.act); KEYS.KeyE = true; T.s(6, () => fact("fall.breath")); KEYS.KeyE = false; T.at(20.5); PLAYTEST.hold("KeyW"); T.s(1); PLAYTEST.hold(); T.look([-2.05, 1.3, -0.4]); T.at(26); return [fact("fall.breath"), FALL.lean]; }, ["held", 1]); // prettier-ignore
  await shot("slit");
  await go("you push; it is pinned", () => T.use([-1.32, 0.62, -2.09], "Push the panel"));
  await go("they go, the clamps let go, you drift out", () => { T.s(40, () => ADR.step === "dark"); T.s(4); return [T.end(), fact("fall.saw"), fact("fall.gun"), fact("fall.taken"), BODY.z > -1.6]; }, ["dark taken gone hide", "face", true, true, true]); // prettier-ignore
  await go("a move in the wall is heard, and he takes the blow", () => { T.fresh(); T.blow(); T.slit(); T.at(15); PLAYTEST.hold("KeyW"); T.s(0.5); PLAYTEST.hold(); T.s(60, () => ADR.step === "dark"); return [ADR.step, fact("fall.breath")]; }, ["dark", "slipped"]); // prettier-ignore
  await go("no answer: he pushes you in all the same; no trust: a key", () => { T.fresh("adrift", { "with.view": -3 }); T.blow(); T.s(60, () => FALL.s > 0); return [fact("fall.gave"), fact("fall.trust")]; }, ["key", "no"]); // prettier-ignore
  // ---- the dark ----
  await run(() => { T.fresh(); T.blow(); T.slit(); T.s(60, () => ADR.step === "dark"); T.s(4); }); // prettier-ignore
  await go("his bag, and Hob's mark", () => (T.fly(-0.9, 1.4, 0), T.fly(0.2, 1.4, 0), [T.use([0.4, 0.88, -0.8], "bag"), (T.fly(0.3, 1.4, 0), T.fly(-0.9, 1.4, 0), T.fly(-1.1, 1.5, -0.7), T.use([-0.22, 1.42, -0.81], "scratches")), fact("fall.bag"), fact("fall.hob")]), [true, true, true, true]);
  await go("the burnt cell comes out", () => (T.fly(-1.1, 1.5, 0.9), T.use(PLACE.adrift.burnt.at, "burnt cell")));
  await go("it floats where you let go of it, and the good one is there to find", () => (T.s(1), [PLACE.adrift.burnt.hidden, PLACE.adrift.fresh.hidden]), [false, false]);
  await go("a slow computer shows the red lamp too", () => {
    // (it looks at 4 lamps for a spot: the ones that are out must not count)
    const light = level => { DRAW.level = level; drawNow(); const g = document.createElement("canvas").getContext("2d"); g.drawImage(cv, 0, 0, 32, 20); return g.getImageData(0, 0, 32, 20).data.reduce((n, v, i) => (i % 4 ? n : n + v), 0); }; // prettier-ignore
    const auto = DRAW.auto, at = DRAW.level; // prettier-ignore
    DRAW.auto = false;
    const a = light(0), b = light(3); // prettier-ignore
    DRAW.auto = auto;
    DRAW.level = at;
    return b > a * 0.75 || [a, b];
  });
  await go("the good cell", () => (T.s(1), T.use(PLACE.adrift.fresh.at, "Take the cell")));
  await go("goes in", () => (T.fly(-1.1, 1.5, 1.0), T.use([-0.35, 1.46, 1.05], "Put the cell")));
  await go("and is seen in its place", () => (T.s(0.6), [HANDS.hold, PLACE.adrift.fresh.hidden, ...PLACE.adrift.fresh.at.map(v => +v.toFixed(2))]), [null, false, -0.37, 1.46, 1.05]);
  await go("the switch", () => T.use([-0.38, 1.5, 1.34], "switch"));
  await go("the filter", () => (T.fly(-2.2, 1.5, 0), T.fly(-4.4, 1.5, 0.2), T.fly(-4.4, 1.5, 0.95), T.use(PLACE.adrift.filter.at, "filter")));
  await go("the crank", () => [0, 1, 2].map(() => (T.s(1.3), T.use([-4.28, 1.24, 1.72], "crank"))), [true, true, true]);
  await go("the dead spark", () => (T.fly(-4.9, 1.4, 0.0), T.use(PLACE.adrift.dead.at, "spark", 2.2)));
  await go("the suit on its hook", () => (T.s(2), T.fly(-1.2, 1.5, -0.9), T.look([-0.45, 1.1, -1.11]), PLAYTEST.step(0.1), !PLACE.adrift.suit.hidden));
  await shot("hang");
  await go("your arms go in", () => (T.use([-0.48, 1.3, -1.11], "suit", 1.0), T.s(1.35), T.look([-0.4, 1.2, -0.7]), PLAYTEST.step(0.1), [-1, 1].every(s => HANDS.arms[s].k > 0.5)), true);
  await shot("suit");
  await go("is on", () => (T.s(6), ADR.step), "suited");
  await run(() => (T.fly(-3.3, 1.5, -0.75), T.look([-3.3, 1.15, 2.2]), T.s(0.2)));
  await shot("lock-from-hold");
  await go("into the lock, the inner door shut", () => (T.fly(-3.3, 1.5, 1.45), T.use([-2.72, 1.3, 1.3], "inner door"), T.s(2.6), [PLACE.kit.lock.door.open, ADR.step]), [0, "suited"]);
  await go("the wheel, with both hands", () => { const u = T.use([PLACE.doors.hatch.at[0] - 0.02, 1.12, 2.24], "wheel", 0.4); T.s(1.7); T.look([-3.3, 1.22, 2.25]); T.s(0.05); return [u, PLACE.doors.hatch.bolt < 0.8 && PLACE.doors.hatch.bolt > 0.1, [-1, 1].every(s => HANDS.arms[s].k > 0.9)]; }, [true, true, true]); // prettier-ignore
  await shot("airlock");
  await go("the hatch opens on the black", () => (T.s(12, () => ADR.step === "outside"), T.s(1), [ADR.step, PLACE.doors.hatch.open, PLACE.adrift.airs.length]), ["outside", 1, 10]);
  await go("out of the hatch", () => (T.fly(-3.3, 1.2, 1.6), T.fly(-3.3, 1.3, 4.5)));
  await run(() => (T.fly(-6.3, 2.2, 8.2), T.look([-2.6, 0.9, 19]), PLAYTEST.step(0.5)));
  await shot("outside");
  await go("across to the wreck", () => T.fly(-3.4, 0.7, 14.5));
  await go("into the bay", () => T.fly(-3.4, 0.6, 19.2));
  await run(() => (T.look([-7.6, 0.6, 19.9]), PLAYTEST.step(0.3)));
  await shot("wreck");
  await go("the cockpit", () => (T.fly(-0.6, 0.1, 19.7), T.fly(2.3, 0.6, 20.5), T.use(PLACE.adrift.tin.at, "tin")));
  await go("the bottle", () => (T.fly(1.5, 0.6, 21), T.use(PLACE.adrift.bottle.at, "air")));
  await go("the spark of the wreck", () => (T.fly(1.6, 0.2, 19.7), T.fly(-0.6, 0.1, 19.7), T.fly(-6.9, 0.6, 19.6), T.use(PLACE.adrift.spark.at, "spark")));
  await go("the sentry wakes and shoots", () => { let n = 0; T.s(8, () => (ADR.sentry.bolt && n++, n > 3)); return n > 3 && ADR.sentry.on; });
  await go("out past it", () => (T.fly(-3.4, 0.5, 19.4), T.fly(-3.4, 0.6, 14)));
  await go("home to the hatch", () => (T.fly(-3.3, 1.2, 5), T.fly(-3.2, 1.1, 3.3), T.use([-2.3, 1.05, 2.8], "Pull yourself in"), T.s(9), [ADR.step, PLACE.doors.hatch.open, PLACE.kit.lock.door.open]), ["back", 0, 1]);
  await go("the spark goes in", () => (T.fly(-3.3, 1.4, 0.2), T.fly(-4.9, 1.4, 0.0), T.use([-5.76, 0.95, 0.05], "Put the spark")));
  await go("the drive catches", () => T.use([-5.78, 1.55, 0.05], "switch"));
  await run(() => (T.s(2.6), T.look([-3.2, 1.2, 0.6]), PLAYTEST.step(0.5)));
  await shot("back");
  await go("weight again, on your feet", () => (T.s(4), [ADR.step, ADR.float, Math.abs(BODY.y) < 0.02, PLACE.adrift.floats.filter(f => !f.rest).length]), ["where", 0, true, 0]);
  await go("the helm, and a choice", () => (PLAYTEST.walk(-1, 0), PLAYTEST.walk(0.3, 0.85), window.sat = T.use([0.64, 1.41, 0], "helm"), T.s(4), sat === true ? (adChoose("after"), true) : sat));
  await go("up in her shadow, lamps off", () => { T.s(30, () => STAGE.act); T.s(2); KEYS.KeyE = true; const w = T.s(9, () => fact("fall.shadow")); KEYS.KeyE = false; T.s(60, () => arriveUnder()); T.s(2.5); return [w, fact("fall.shadow"), fact("fall.choice")]; }, [true, "dark", "after"]); // prettier-ignore
  await shot("shadow");
  await go("docked: through the lock into her", () => { T.s(170, () => FALL.docked); /* (the creep under her and her lamps: tools/grand-arrive.js) */ const d = !HELM.on; T.s(3); PLAYTEST.walk(-1.5, 0.1); PLAYTEST.walk(-3.3, 0.2); const k = PLAYTEST.walk(-3.3, 1.45), u = T.use([-2.72, 1.3, 1.3], "inner door"); T.s(3); const w = T.use([PLACE.doors.hatch.at[0] - 0.02, 1.12, 2.24], "wheel", 0.4), had = typeof bigGo === "function" || !!PLACES.bigship; T.s(12, () => PLACE.id !== "adrift" || !PLAYING); return [d, k, u, w, had ? PLACE.id === "bigship" : HUD.menu === "end"]; }, [true, true, true, true, true]); // prettier-ignore
  await go("aboard her: you can walk, look and open the next door", () => { T.s(2); const at = [BODY.x, BODY.z], far = Math.max(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, z]) => { PLAYTEST.walk(at[0] + x, at[1] + z); return Math.hypot(BODY.x - at[0], BODY.z - at[1]); })); console.log("aboard", JSON.stringify([at, far, BODY.pose && BODY.pose.k, HELM.on, QUEST.step, !!ACT])); return [far > 0.4, !BODY.pose, !HELM.on]; }, [true, true, true]); // prettier-ignore
  // ---- fair air ----
  await go("no air: you come round where you were", () => { T.fresh("outside"); ADR.air = 0.01; T.s(14, () => ADR.air > 0.9); T.s(4); return [ADR.step, ADR.black > 0.9, BODY.z < 3]; }, ["outside", true, true]);
  // ---- the other ending ----
  await go("home", () => { T.fresh(); for (const [f, v] of [["man", "taken"], ["parcel", "gone"], ["fuse", 3], ["pump", 2], ["dead", true], ["seated", true]]) adFact(f, v); adGo("where"); T.s(2); PLAYTEST.at(-1, 0); PLAYTEST.walk(0.3, 0.85); const u = T.use([0.65, 1.41, 0], "helm"); T.s(4); const w = u === true ? (adChoose("home"), true) : u; T.s(14, () => TALK.on); T.talk("Nobody. Scrap"); T.s(14, () => !PLAYING); return [u, w, HUD.menu, fact("fall.choice"), adSum().length > 2]; }, [true, true, "end", "home", true]); // prettier-ignore
  if (args.includes("--quick")) return done();
  // ---- who comes, by what you did (content/meets.js): the same scene, other people, other words ----
  for (const id of ["friend", "guards", "hob", "raiders", "nobody"]) say((await p.evaluate(id => { T.fresh("adrift", { "after.meets": id, "walk.named": "man" }); T.blow(); T.slit(); T.at(5); const b = HUD.bubbles.some(b => b.text === adMeets().come), n = adMan("lead").name; T.s(60, () => ADR.step === "dark"); return b ? T.end() : "said nothing: " + n; }, id)) === "dark taken gone hide", "who comes: " + id); // prettier-ignore
  await go("the choir's words for the dead runner", () => { T.fresh("outside", { "you.from": "choir" }); T.fly(-3.4, 0.7, 14.5); T.fly(-3.4, 0.6, 19.2); T.fly(-0.6, 0.1, 19.7); T.fly(2.3, 0.6, 20.5); return [T.use(PLACE.adrift.tin.at, "old words", 1.4, true), fact("adrift.tin")]; }, [true, "left"]); // prettier-ignore
  // ---- a save in each step comes back to it ----
  await go("saves", () => ADSTEPS.slice(1).map(id => { T.fresh("adrift"); QUEST.on = true; for (const [f, v, n] of [["man", "taken", 2], ["parcel", "gone", 2], ["fuse", 3, 3], ["pump", 2, 3], ["dead", true, 3]]) if (ADSTEPS.indexOf(id) >= n) adFact(f, v); questGo("ad-" + id); T.s(2); BODY.pose = null; stageGrip(null); saveNow(); LEDGER.facts = {}; QUEST.on = false; const ok = saveLoad(); PLAYING = true; T.s(2); return ok && ADR.step === id && (id === "back" ? adHas(PLACE.adrift.spark) : true); }), [true, true, true, true, true, true, true]); // prettier-ignore
  // ---- from the seat of the space fight, without a cut ----
  await go("from the fight into the quiet minute", () => {
    LEDGER.facts = {}; placeStart("lane"); QUEST.on = true; menuShut(); PLAYING = true; QUEST.step = "raid"; T.s(0.5); helmSit(true); HELM.away = null; for (const k of ["berth"]) PLACE.kit.shutters(0); SPACE.ship.at.set([40, 3, -20]); HELM.raid = "first"; HELM.t = 90; HELM.won = 90; HELM.wave = 9; HELM.plates = 3; T.s(0.2); // prettier-ignore
    const at = [...SPACE.ship.at]; let worst = 0;
    T.s(40, () => { worst = Math.max(worst, WORLD.swap); return PLACE.id === "adrift"; });
    T.s(0.1);
    return [PLACE.id, ADR.step, HELM.on, Math.hypot(...at.map((v, i) => v - SPACE.ship.at[i])) < 40, HELM.plates, QUEST.step];
  }, ["adrift", "quiet", true, true, 3, "ad-quiet"]); // prettier-ignore
  await lost(2);
  // ---- how long a frame's own work takes (this machine draws without a graphics card: only our share counts) ----
  const ms = await run(() => {
    const out = {};
    for (const [n, f] of [["cabin", () => T.fresh()], ["outside", () => (T.fresh("outside"), T.fly(-3.3, 1.3, 8))], ["wreck", () => T.fly(-3.4, 0.6, 19)]]) {
      f();
      const a = [];
      for (let i = 0; i < 90; i++) { const t = performance.now(); time += 1 / 60; tick(1 / 60); const m = performance.now(); drawNow(); a.push([m - t, performance.now() - m, DRAW.count, DRAW.calls]); } // prettier-ignore
      const mid = k => a.map(v => v[k]).sort((x, y) => x - y)[45];
      out[n] = `${mid(0).toFixed(1)} ms play, ${mid(1).toFixed(1)} ms sending the picture, ${mid(2)} boxes, ${mid(3)} calls`;
    }
    return out;
  });
  for (const k in ms) console.log("     " + k.padEnd(8) + ms[k]);
  await done();
})();
