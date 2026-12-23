// Contact sheets of your hands in first person: node drift-game/tools/hands.js [name ...]   (--list prints the names)
// One row per action, ten frames through it, the room lit up. Writes all.png (every row asked for) and NAME.png (that
// action, five across at full size) to $HANDS_OUT or /tmp/drift-hands. "variants": the reload of all forty guns, at two
// moments. reload-KIND:N: the reload of that type's variant N (0 to 4). cycle-sniper, cycle-scatter: the
// bolt worked or the pump racked after a shot.
const { chromium } = require("playwright"),
  fs = require("fs"),
  path = require("path");
const URL = "file://" + path.resolve(__dirname, "../index.html"),
  OUT = process.env.HANDS_OUT || "/tmp/drift-hands",
  GUN_KINDS = ["pistol", "smg", "rifle", "sniper", "scatter", "heavy", "cannon", "smart"];

// in the page: set a scene up, step the game, and copy frames off the screen
function pageKit() {
  const tick = () => {
    TIME += 1 / 60;
    FDT = 1 / 60;
    updWalk(1 / 60);
    mdx = mdy = 0;
  };
  const draw = () => {
    DARK = -1.6;
    renderWalk();
    present();
  };
  const begin = (kind = "rifle", pick = 0, armed = true) => {
    resetRoom();
    for (const e of ENEMIES) ((e.dead = true), (e.hidden = true));
    for (const k in keys) keys[k] = false;
    WMAIN.t = kind;
    WPICK[kind] = pick;
    wearWeapon();
    learnAll();
    Object.assign(P, { x: 12, y: 5, a: 0, vx: 0, vy: 0, rel: 0, mel: 0, pitch: 0, gun: armed ? 1 : 0 });
    Object.assign(S, { armed, mag: 1, res: 200, hp: S.maxHp, stims: 3, decoys: 3 });
    for (let i = 0; i < 40; i++) tick();
    draw();
  };
  // cover to vault: somewhere in the room that has some in front
  const faceCover = () => {
    for (let y = 1.5; y < MH - 1; y += 0.25)
      for (let x = 1.5; x < MW - 1; x += 0.25)
        for (let a = 0; a < 6.2; a += Math.PI / 2) {
          Object.assign(P, { x, y, a });
          const to = !solid(x, y) && vaultSpot();
          if (to && vaultCover(x, y, ...to).h > 0.3) return startVault(to);
        }
  };
  // a place to hand things over: at arm's length, where someone would hold out a palm
  const handSpot = () => [P.x + 0.38 * Math.cos(P.a), P.y + 0.38 * Math.sin(P.a), 0.46, P.a + Math.PI];
  // each: how many seconds, what starts it, and (before each frame) what holds it there
  const ACTIONS = {
    draw: { sec: 0.34, start: () => toggleGun(), gun: ["rifle", 0, false] },
    holster: { sec: 0.34, start: () => toggleGun() },
    stim: { sec: 0.9, start: () => ((S.hp = 30), useStim()) },
    "stim-unarmed": { sec: 0.9, start: () => ((S.hp = 30), useStim()), gun: ["rifle", 0, false] },
    throw: { sec: 0.45, start: () => throwDecoy() },
    "throw-smoke": { sec: 0.45, start: () => ((S.smokes = 3), throwSmoke()), gun: ["pistol", 0, true] },
    punch: { sec: 0.32, start: () => melee(), gun: ["rifle", 0, false] },
    butt: { sec: 0.32, start: () => melee() },
    "butt-pistol": { sec: 0.32, start: () => melee(), gun: ["pistol", 0, true] },
    vault: { sec: 0.42, start: faceCover },
    "vault-unarmed": { sec: 0.42, start: faceCover, gun: ["rifle", 0, false] },
    hang: {
      sec: 0.5,
      start: () => {},
      hold: i => (P.wall = { kind: "hang", nx: -1, ny: 0, t: i / 60 }),
      still: true,
    },
    bandage: { sec: 1.3, start: () => ((S.hp = 30), patchUp()) },
    sprint: {
      sec: 0.6,
      start: () => (keys.KeyW = keys.ShiftLeft = true),
      hold: () => Object.assign(P, { x: 12, y: 5 }),
      gun: ["rifle", 0, false],
    },
    // handing over (13x): a stack of cells given or taken at a place in front of you, one in each hand, and your sidearm shown
    give: { sec: () => HANDS.give.dur, start: () => handGive(["cells"], handSpot, () => {}), gun: ["pistol", 0, false] },
    take: { sec: () => HANDS.take.dur, start: () => handTake(["cells"], handSpot, () => {}), gun: ["pistol", 0, false] },
    "give-two": {
      sec: () => HANDS.give.dur,
      start: () => handGive(["cells", "cells3"], handSpot, () => {}),
      gun: ["pistol", 0, false],
    },
    show: { sec: 2.9, start: () => handShow(() => {}), gun: ["pistol", 3, false] },
    // a reload cut short by a dodge that finishes it, and one swapped away from: the hand eases back
    "reload-cut": { sec: 0.6, start: () => startReload(), hold: i => i === 30 && (P.rel = 0.001) },
  };
  for (const kind of ["pistol", "smg", "rifle", "sniper", "scatter", "heavy", "cannon", "smart"])
    ACTIONS["reload-" + kind] = { start: () => startReload(), gun: [kind, 0, true] };
  // the bolt worked, or the pump racked, after a shot
  for (const kind of ["sniper", "scatter"])
    ACTIONS["cycle-" + kind] = { sec: () => P.cd, start: () => ((S.mag = 4), shootWalk()), gun: [kind, 0, true] };
  window.HANDS_ACTIONS = Object.keys(ACTIONS);
  const sheet = (cols, w, h, frames) => {
    const c = document.createElement("canvas"),
      g = c.getContext("2d");
    c.width = cols * (w + 2);
    c.height = Math.ceil(frames.length / cols) * (h + 2);
    g.fillStyle = "#000";
    g.fillRect(0, 0, c.width, c.height);
    frames.forEach((f, i) => g.drawImage(f, (i % cols) * (w + 2), ((i / cols) | 0) * (h + 2), w, h));
    return c;
  };
  const grab = () => {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 360;
    c.getContext("2d").drawImage(cv, 0, 0, 640, 360);
    return c;
  };
  const rows = [];
  window.film = name => {
    const [base, pick] = name.split(":"), // reload-smg:1: that type's second variant
      a = pick ? { ...ACTIONS[base], gun: [base.slice(base.indexOf("-") + 1), +pick, true] } : ACTIONS[base];
    begin(...(a.gun || []));
    a.start();
    const n = Math.ceil((typeof a.sec === "function" ? a.sec() : a.sec || relTime()) * 60) + 1,
      frames = [];
    let next = 0;
    for (let i = 1; i <= n; i++) {
      a.hold && a.hold(i);
      if (a.still) ((TIME += 1 / 60), (FDT = 1 / 60), gunTick(1 / 60));
      else tick();
      a.hold && a.hold(i);
      draw();
      while (next < 10 && i >= Math.max(1, Math.round(((next + 0.5) / 10) * n))) (frames.push(grab()), next++);
    }
    P.wall = null;
    rows.push([name, frames]);
    return sheet(5, 640, 360, frames).toDataURL();
  };
  // the forty guns at two moments of their reload: the old cell coming out, and the fresh one going in
  window.filmVariants = k => {
    const frames = [];
    for (const kind of ["pistol", "smg", "rifle", "sniper", "scatter", "heavy", "cannon", "smart"])
      for (let pick = 0; pick < 5; pick++) {
        begin(kind, pick);
        startReload();
        for (let i = 0; i < relTime() * 60 * k; i++) (tick(), draw());
        frames.push(grab());
      }
    return sheet(5, 384, 216, frames).toDataURL();
  };
  window.filmAll = () => {
    const c = sheet(
        10,
        320,
        180,
        rows.flatMap(r => r[1]),
      ),
      g = c.getContext("2d");
    g.font = "14px monospace";
    rows.forEach(([name], i) => {
      g.fillStyle = "#000";
      g.fillRect(0, i * 182, 130, 18);
      g.fillStyle = "#fff";
      g.fillText(name, 4, i * 182 + 14);
    });
    return c.toDataURL();
  };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(),
    pg = await b.newPage({ viewport: { width: 640, height: 360 } });
  pg.on("pageerror", e => console.log("ERR", e.message, (e.stack || "").split("\n")[1]));
  await pg.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await pg.goto(URL);
  await pg.waitForTimeout(600);
  await pg.evaluate(`(${pageKit})()`);
  const all = await pg.evaluate(() => HANDS_ACTIONS),
    args = process.argv.slice(2),
    names = args.filter(a => !a.startsWith("--"));
  if (args.includes("--list")) console.log([...all, "variants"].join(" "));
  else {
    const save = (name, url) => {
      fs.writeFileSync(path.join(OUT, name + ".png"), Buffer.from(url.split(",")[1], "base64"));
      console.log(path.join(OUT, name + ".png"));
    };
    for (const name of names.length ? names : all) if (name !== "variants") save(name, await pg.evaluate(n => film(n), name));
    if (names.includes("variants")) {
      save("variants-out", await pg.evaluate(() => filmVariants(0.3)));
      save("variants-in", await pg.evaluate(() => filmVariants(0.72)));
    }
    if (names.length !== 1 || names[0] !== "variants") save("all", await pg.evaluate(() => filmAll()));
  }
  await b.close();
})();
