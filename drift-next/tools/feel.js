// What your hand and eyes are told: node drift-next/tools/feel.js [--only early,arc,...] [--pics DIR] (NODE_PATH=$(npm root -g)), about a minute.
// early: a press a moment too soon still counts, and never in a menu or a talk. Each part of PARTS runs in the page and gives [good, words] rows
const { chromium } = require("playwright"), path = require("path"); // prettier-ignore
const args = process.argv.slice(2), arg = k => (args.includes(k) ? args[args.indexOf(k) + 1] : ""), only = arg("--only"), pics = arg("--pics"); // prettier-ignore
// what every part may use: S(n) frames, tap(key), arena(): alone in the wrecked hold with two guns
const HELP = () => {
  window.S = (n = 1) => { for (let i = 0; i < n; i++) PLAYTEST.step(1 / 60); }; // prettier-ignore
  window.tap = c => { for (const t of ["keydown", "keyup"]) dispatchEvent(new KeyboardEvent(t, { code: c, bubbles: true })); }; // prettier-ignore
  window.arena = () => {
    placeStart("arena");
    menuShut();
    Object.assign(HUD, { menu: null });
    QUEST.on = false;
    PLAYING = UI.playing = true;
    $("hud").classList.add("live");
    SKILLED.lent = false;
    SKILLED.got = {};
    S(3);
    for (const f of FOES.list) f.off = true;
    PLAYTEST.hold();
    S(30);
    bodyPlace(5, 8, 0);
    S(20);
    GUN.have = ["tack", "maul", "needle"];
    GUN.belt = ["tack", "maul"];
    GUN.id = "tack";
    gunKit("tack");
  };
};
const PARTS = {
  early() {
    const out = [], n = [], up = []; // prettier-ignore
    for (const g of [2, 8, 13, 17, 20, 24]) (arena(), tap("KeyQ"), S(g), tap("KeyQ"), S(30), n.push(FIGHT.stats.dodges));
    out.push([n.join("") === "122222", `a second dodge pressed 2, 8, 13, 17, 20, 24 frames after the first: ${n.join(" ")} dodges`]);
    arena();
    tap("Space");
    let air = 0;
    do (S(), air++);
    while (!BODY.ground);
    for (const g of [1, 4, 8, 14]) {
      arena();
      tap("Space");
      S(air - g);
      tap("Space");
      let u = 0;
      for (let i = 0; i < 24; i++) (S(), (u = Math.max(u, BODY.vy)));
      up.push(u > 2 ? 1 : 0);
    }
    out.push([up.join("") === "1110", `a leap pressed 1, 4, 8, 14 frames before you land: ${up.join(" ")}`]);
    (arena(), tap("Digit2"), S(6), tap("Digit1"), S(90), out.push([GUN.id === "tack", "another gun chosen while you take one: you get the last you chose"]));
    (arena(), (GUN.load.maul = 1), tap("Digit2"), S(6), tap("KeyR"), S(40), out.push([GUN.id === "maul" && GUN.state === "reload", "load pressed while you take a gun: it loads"]));
    (arena(), tap("Digit2"), S(6), tap("Digit1"), playStop(), playGo(), S(90), out.push([GUN.id === "maul", "a menu forgets what you asked for"]));
    (arena(), tap("KeyQ"), S(9), tap("KeyQ"), (TALK.on = {}), askTick(0.01), (TALK.on = null), S(30), out.push([FIGHT.stats.dodges === 1, "so does a talk"]));
    (arena(), tap("KeyQ"), S(17), tap("KeyQ"), placeStart("berth-row"), S(20), out.push([!EARLY.body && !MOVE.kind, "so does another place"]));
    (arena(), (FIGHT.breath = 1), (FIGHT.calm = 9), tap("KeyQ"), S(17), tap("KeyQ"), S(30), out.push([FIGHT.stats.dodges === 1, "no breath is no, not later"]));
    return out;
  },
  // a blow from each side: one arc, on that side (0 is ahead, 90 right), turning with you; a heavy one wider
  arc() {
    const out = [], see = () => FHUD.from.map((e, i) => ({ on: +e.style.opacity || 0, at: ((e.at % 360) + 360) % 360, w: e.wide, k: HURTS[i].k })).filter(q => q.on > 0.3); // prettier-ignore
    for (const [name, at, want] of [["ahead", [12, 1, 8], 0], ["right", [5, 1, 14], 90], ["behind", [0, 1, 8], 180], ["left", [5, 1, 2], 270]]) { // prettier-ignore
      arena();
      BODY.yaw = 0;
      fightHurt(0.3, at);
      S(3);
      const q = see();
      out.push([q.length === 1 && Math.abs(q[0].at - want) < 4, `hit from ${name}: ${q.map(h => h.at + " degrees, wide " + h.w * 2)}`]);
    }
    BODY.yaw += Math.PI / 2;
    S(2);
    out.push([Math.abs(see()[0].at - 180) < 5, "turn, and it turns with you"]);
    S(120);
    out.push([!see().length, "and then it is gone"]);
    arena();
    BODY.yaw = 0;
    (fightHurt(2, [5, 1, 14]), (FIGHT.mercy = 0), fightHurt(0.3, [0, 1, 8]), S(6)); // prettier-ignore
    out.push([see().length === 2 && see()[0].w > see()[1].w, `a heavy blow from the right and a round from behind: ${see().map(q => q.w * 2)} wide`]);
    return out;
  },
  // what warns you is heard over what you do yourself (dB over half a second, each rendered eight times)
  async heard() {
    arena();
    bodyPlace(10, 8, 0);
    S(5);
    for (const f of FOES.list) ((f.awake = true), (f.off = false));
    const near = d => [BODY.x - d, 1.3, BODY.z], out = []; // prettier-ignore
    const db = async play => {
      let e = 0;
      for (let n = 0; n < 8; n++) {
        const C = new OfflineAudioContext(2, 48000, 48000);
        SOUND.warnT = -9;
        play(soundGraph(C));
        const b = await C.startRendering();
        for (const c of [0, 1]) for (const v of b.getChannelData(c).subarray(2400, 26400)) e += v * v;
      }
      return Math.round(10 * Math.log10(e / 384000));
    };
    const one = (name, at, vol = 1) => db(g => sfx(name, at, vol, { graph: g, when: 0.05 })), own = (name, vol, gap, w) => db(g => { if (w) SOUND.warnT = 0.04; for (let t = 0.05; t < 0.5; t += gap) sfx(name, null, vol, { graph: g, when: t }); }); // prettier-ignore
    const step = await one("step", null), foe = await one("rasp", near(8)), call = await one("foeCall", near(8), 0.9), tack = await own("tack", 1, 0.17), hushed = await own("tack", 1, 0.17, 1); // prettier-ignore
    out.push([foe > step + 3 && call > step + 3, `in a fight: your step ${step}, their gun at 8 m ${foe}, their call ${call}`]);
    out.push([hushed <= tack - 5, `your gun ${tack}, right after a warning ${hushed}`]);
    const wind = await one("foewind", null, 0.75), gun = await own("shipgun", 0.4, 0.12, 1), comes = await one("shipalarm", null, 0.6); // prettier-ignore
    out.push([wind > gun + 6 && comes > gun, `in the ship: a heavy shot's warning ${wind}, "somebody comes" ${comes}, your cannon then ${gun}`]);
    const none = await one("noBreath", null, 0.5), dry = await one("dry", null);
    out.push([none > -54 && dry > -44, `no breath ${none}, an empty gun ${dry}`]);
    return out;
  },
  // the first space fight says what your hands can do, in the story too; and a lost one goes on from the raiders who got you
  sky() {
    const out = [], H = HELM; // prettier-ignore
    for (const now of ["keys", "pad", "touch"]) {
      H.taught = false;
      placeStart("lane");
      QUEST.on = true;
      QUEST.step = "raid";
      Object.assign(HUD, { menu: null });
      PLAYING = true;
      S(30);
      helmSit(true);
      H.away = null;
      PLAYWITH.now = now;
      PLACE.raid = "first";
      spFightStart("first");
      S(170);
      const w = el("tell").innerText.replace(/\n+/g, " | ");
      out.push([/fire/.test(w) && !el("tell").hidden, `${now}: ${w}`]);
    }
    PLAYWITH.now = "keys";
    placeStart("flight");
    QUEST.on = false;
    PLAYING = true;
    S(5);
    H.wave = 2;
    H.plates = 0;
    H.dead = 0.001;
    PLAYTEST.hold();
    S(200);
    KEYS.Space = true;
    S();
    KEYS.Space = false;
    out.push([H.wave === 1 && !H.dead && H.plates === FLY.plates, `lost to the second lot, again: ${H.wave} beaten already, ${H.plates} plates`]);
    S(150);
    out.push([RAIDERS.filter(e => e.on).map(e => e.kind).join() === "hook,kite", `2.5 s later: ${RAIDERS.filter(e => e.on).map(e => e.kind)}`]);
    spFightAgain();
    out.push([H.wave === 0, "from the top still goes from the top"]);
    return out;
  },
  // from outside: your feet are in the picture at a sprint, and with your back to a wall you look over your head, not into it
  outside() {
    const out = [], was = [SET.third, SET.far]; // prettier-ignore
    arena();
    SET.third = 1;
    SET.far = 1.9;
    bodyPlace(3, 8, 0);
    BODY.pitch = 0;
    S(40);
    PLAYTEST.hold("KeyW ShiftLeft");
    let worst = -99;
    for (let i = 0; i < 110; i++) {
      S();
      const c = VIEW.cam, a = Math.atan2(c.eye[1] - BODY.y, len2(BODY.x - c.eye[0], BODY.z - c.eye[2])) + c.pitch - c.fov / 2; // prettier-ignore
      if (i > 40) worst = Math.max(worst, a * 57.3);
    }
    out.push([worst < -2, `at a sprint your feet are ${-worst.toFixed(0)} degrees inside the lower edge`]);
    PLAYTEST.hold();
    bodyPlace(0.35, 8, 0);
    S(90);
    out.push([VIEW.near === 1 && !VIEW.live, `back right against the wall, looking ahead: in your own eyes (the outside eye had ${VIEW.d.toFixed(2)} m behind you)`]);
    BODY.pitch = -1.2;
    S(90);
    out.push([VIEW.near === 0 && !VIEW.p.hidden, "there, looking down: you see yourself"]);
    BODY.pitch = 0;
    bodyPlace(0.8, 8, 0);
    S(90);
    const e = BODY.see.eye, c = VIEW.cam, hit = [0, 0, 0].map((_, i) => c.eye[i] + [Math.cos(c.yaw) * Math.cos(c.pitch), Math.sin(c.pitch), Math.sin(c.yaw) * Math.cos(c.pitch)][i] / VIEW.dot); // prettier-ignore
    out.push([Math.abs(Math.atan2(hit[1] - e[1], hit[0] - e[0])) < 0.05 && Math.abs(hit[2] - e[2]) < 0.15, `its middle is still where your shots go (${(hit[1] - e[1]).toFixed(2)}, ${(hit[2] - e[2]).toFixed(2)} m off)`]);
    [SET.third, SET.far] = was;
    S(40);
    return out;
  },
  // in the lift, its roof just over you: from every spot, whichever way and however far down you look, you see yourself, or it is wholly your own eyes
  lift: () => {
    const was = SET.third, n = { own: 0, out: 0, down: 0, bad: 0 }; // prettier-ignore
    playPart("berth-row");
    SET.third = 1;
    HANDS.wear = "day";
    BODY.pose = null;
    for (const x of [57, 57.8, 58.6])
      for (const z of [0.9, 1.7, 2.5])
        for (let y = 0; y < 8; y++)
          for (const p of [-1.4, -0.8, -0.3, 0, 0.5]) {
            bodyPlace(x, z, (y * Math.PI) / 4);
            BODY.pitch = p;
            PLAYTEST.step(0.9, 20);
            const own = PLACE.movers.some(m => (m.eye || m.self) && !m.hidden), out = !VIEW.p.hidden; // prettier-ignore
            n[own ? "own" : "out"]++;
            if (own === out || own === VIEW.live) n.bad++;
            if (p < -0.2 && !out) n.down++;
          }
    BODY.pitch = 0;
    SET.third = was;
    PLAYTEST.step(0.6);
    return [
      [!n.bad, `the lift: ${n.out} times you from outside, ${n.own} times your own eyes, ${n.bad} times something in between`],
      [!n.down, `looking down there you always see yourself (${n.down} times not)`],
    ];
  },
  // you sit down while you see yourself from outside: hips on the seat, feet on the deck, and on your feet again after; and a chin off its collar
  sit: () => {
    const out = [],
      was = SET.third,
      C = {};
    playPart("bar");
    Object.assign(SET, { third: 1 });
    HANDS.wear = "day";
    BODY.pose = null;
    const c = spot("man").chair;
    bodyPlace(c.out[0], c.out[1], c.yaw);
    S(60);
    questSit();
    S(240);
    const p = VIEW.p, hip = p.pelvis.p[1] - BODY.y, foot = Math.max(...p.feet.map(f => f.ankle[1])) - BODY.y; // prettier-ignore
    out.push([Math.abs(hip - 0.53) < 0.02 && foot < 0.12 && len2(p.pelvis.p[0] - c.seat[0], p.pelvis.p[2] - c.seat[1]) < 0.12 && viewSeatClear({ x: p.pelvis.p[0], z: p.pelvis.p[2], h: 0.45 + BODY.y, yaw: c.yaw }, p) < 0.01, `sat down seen from outside: hips ${hip.toFixed(2)} m up, on the seat, back clear of its rest, ankles ${foot.toFixed(2)}`]);
    BODY.pose = null;
    bodyPlace(c.out[0], c.out[1], c.yaw);
    BODY.pitch = -1.2;
    S(90);
    C.up = p.hipY - BODY.y;
    out.push([C.up > 0.85 && p.sit === 0, `up again: hips ${C.up.toFixed(2)} m`]);
    const N = p.neck, chin = N.p[1] + N.y[1] * 0.02 + N.z[1] * 0.075 - (p.chest.p[1] + 0.3 * p.k * p.chest.y[1]); // prettier-ignore
    out.push([chin > -0.01, `looking all the way down your chin is ${(chin * 100).toFixed(1)} cm over your collar`]);
    BODY.pitch = 0;
    SET.third = was;
    S(40);
    return out;
  },
  // you come back after a day: the first menu knows where you were, what you were on, and the last thing you learned
  back() {
    const out = [], p = () => { menuOpen("start"); return document.querySelector("#mhead p").innerText.replace(/\n+/g, " | "); }; // prettier-ignore
    saveWrite(SAVE_KEY, null);
    out.push([/behind with the rent/.test(p()), "a new game: " + p()]);
    placeStart("berth-row");
    questStart();
    BODY.pose = null;
    playGo();
    S(30);
    const on = HUD.line;
    saveNow();
    factSet("job.debt.met");
    S(5);
    saveNow();
    const said = p();
    out.push([/Berth Row/.test(said) && on && said.includes(on) && /Dorrel/.test(said), "later: " + said]);
    out.push([saveLoad() && p() === said, "the page loaded again: the same"]);
    playGo();
    out.push([el("todo").classList.contains("new") && !el("todo").hidden, `go on: "${HUD.line}" comes up bright`]);
    saveNow();
    out.push([/Dorrel/.test(p()), "and it is not forgotten at the next save"]);
    return out;
  },
  // into the pit of the fight room, by yourself or walked in by a hand that then lets go: you are always put back
  pit() {
    const out = [];
    for (const hand of [false, true]) {
      placeStart("arena");
      QUEST.on = false;
      PLAYING = true;
      S(2);
      for (const f of FOES.list) f.off = true;
      bodyPlace(13, 8, 0);
      BODY.y = 0;
      if (hand) INPUT.to = [0, 0];
      let low = 0;
      for (let i = 0; i < 200; i++) {
        if (i === 100 && hand) INPUT.to = null;
        S(1);
        low = Math.min(low, BODY.y);
      }
      out.push([low < -2 && BODY.y > -0.1, `${hand ? "a hand walks you in" : "you fall in"}: ${low.toFixed(1)} m down, and back at ${BODY.y.toFixed(1)}`]);
    }
    return out;
  },
};
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 640, height: 360 } }); // prettier-ignore
  let bad = 0;
  const say = (ok, words) => (ok || bad++, console.log(`${ok ? "ok   " : "FAULT"} ${words}`));
  p.on("pageerror", e => say(false, "page: " + e.message));
  p.on("console", m => m.type() === "error" && say(false, m.text().slice(0, 300)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  await p.evaluate(HELP);
  for (const k in PARTS) {
    if (only && !only.split(",").includes(k)) continue;
    for (const [ok, words] of await p.evaluate(PARTS[k])) say(ok, `${k}: ${words}`);
    if (pics) (await p.evaluate(() => drawNow()), await p.waitForTimeout(300), await p.screenshot({ path: `${pics}/${k}.png` }));
  }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
