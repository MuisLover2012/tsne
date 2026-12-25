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
    out.push([n.join("") === "112222", `a second dodge pressed 2, 8, 13, 17, 20, 24 frames after the first: ${n.join(" ")} dodges`]);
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
    (arena(), tap("KeyQ"), S(17), tap("KeyQ"), (TALK.on = {}), askTick(0.01), (TALK.on = null), S(30), out.push([FIGHT.stats.dodges === 1, "so does a talk"]));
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
