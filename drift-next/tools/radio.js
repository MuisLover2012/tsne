// Pictures and checks of the opening at the sink: node drift-next/tools/radio.js [wide] [phone] [checks] [play] (NODE_PATH=$(npm root -g)); out: /tmp/radio
require("./fast.js");
const { chromium } = require("playwright"),
  path = require("path"),
  fs = require("fs");
const want = process.argv.slice(2),
  on = k => !want.length || want.includes(k),
  OUT = "/tmp/radio/";
fs.mkdirSync(OUT, { recursive: true });
let bad = 0;
const check = (ok, what, more = "") => (console.log((ok ? "ok   " : "FAIL ") + what + (more ? "  " + more : "")), ok || bad++);
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const open = async o => {
    const p = await b.newPage(o);
    p.on("pageerror", e => check(false, "page error", e.message + " " + (e.stack || "").split("\n")[1]));
    await p.addInitScript(() => {
      window.requestAnimationFrame = () => 0;
      // a mouse that can be held, as far as the game can tell
      let held = null;
      Object.defineProperty(document, "pointerLockElement", { get: () => held, configurable: true });
      window.LOCKS = 0;
      HTMLCanvasElement.prototype.requestPointerLock = function () {
        held = this;
        LOCKS++;
        document.dispatchEvent(new Event("pointerlockchange"));
      };
      document.exitPointerLock = () => {
        if (!held) return;
        held = null;
        document.dispatchEvent(new Event("pointerlockchange"));
      };
      // so many seconds go by; only the last frames are drawn
      window.go = secs => {
        const d = drawFrame,
          n = Math.max(1, Math.round(secs / 0.05));
        for (let i = 0; i < n; i++) {
          time += 0.05;
          drawFrame = i < n - 3 ? () => {} : d;
          try {
            whoDraw();
          } finally {
            drawFrame = d;
          }
        }
      };
      window.press = code => dispatchEvent(new KeyboardEvent("keydown", { code }));
      // turn your head from the middle
      window.turn = (x, y) => {
        WHO.morning.ax = WHO.morning.ay = 0;
        morningLook(x, y);
        go(0.8);
      };
      window.tap = (x, y, type = "mouse") => {
        const e = document.elementFromPoint(x, y) || document.body;
        for (const t of ["pointerdown", "pointerup"])
          e.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, pointerType: type, bubbles: true }));
      };
      // your hands on the rim: how far each is from where it should lie, and how deep any finger goes into the basin's front wall
      window.rim = () => {
        const out = { off: 0, deep: 0, near: {} };
        for (const s of [-1, 1]) {
          const h = HANDS.arms[s],
            g = handGoal(h.goal, WHO_CAM, s);
          out.off = Math.max(out.off, h.short, Math.hypot(...[0, 1, 2].map(i => g.f.p[i] - h.last.f.p[i])));
          // every finger's and the thumb's bones, a finger's thickness round them
          const bones = [...[0, 1, 2, 3].flatMap(i => F4[i].map((n, j) => [n, FINGERS[i][2 + j]])), ...THUMB_LONG.map((l, j) => ["t" + j, l])];
          for (const [n, len] of bones) {
            const F = h.frames[n];
            for (let u = 0; u <= 1; u += 0.25) {
              const q = [0, 1, 2].map(k => F.p[k] + F.x[k] * len * u),
                d = Math.min(q[0] - 12.28, 12.31 - q[0], 0.86 - q[1], q[1] - 0.7);
              out.deep = Math.max(out.deep, d + 0.009);
              out.near[s] = Math.min(out.near[s] ?? 9, Math.hypot(Math.max(12.28 - q[0], 0, q[0] - 12.31), Math.max(q[1] - 0.86, 0)) - 0.009);
            }
          }
        }
        return out;
      };
    });
    await p.goto("file://" + path.resolve(__dirname, "../index.html"));
    return p;
  };
  const shot = async (p, name) => (await p.screenshot({ path: OUT + name + ".png", timeout: 110000 }), console.log("     " + OUT + name + ".png"));
  // press, and look at the moment at so many seconds after it
  const at = (p, t) => p.evaluate(t => go(t - WHO.morning.since), t);
  const contact = (p, name) =>
    p.evaluate(() => {
      morningPress();
      for (let i = 0; i < 60 && !RADIO.on; i++) go(0.02);
      const h = HANDS.arms[1],
        v = HAND_SPOT.press1,
        f = h.last.f,
        a = h.goal.at(),
        q = [0, 1, 2].map(i => f.p[i] + f.x[i] * v[0] + f.y[i] * v[1] + f.z[i] * v[2]);
      return { on: !!RADIO.on, d: Math.hypot(q[0] - a[0], q[1] - a[1], q[2] - a[2]), short: h.short, t: WHO.morning.since, left: HANDS.arms[-1].short };
    }).then(c => check(c.on && c.d < 0.015 && c.short < 0.01 && c.left < 0.01, name + ": right finger on the key, left hand stays", (c.d * 100).toFixed(2) + " cm after " + c.t.toFixed(2) + " s")); // prettier-ignore
  if (on("wide")) {
    const p = await open({ viewport: { width: 1600, height: 900 } });
    await p.evaluate(() => (whoBegin(), go(1.2)));
    await shot(p, "wide-1-rest");
    for (const [n, x, y] of [
      ["2-left", -3, 0],
      ["3-right", 3, 0],
      ["4-down", 0, 3],
      ["5-up", 0, -3],
    ]) {
      await p.evaluate(([x, y]) => turn(x, y), [x, y]);
      await shot(p, "wide-" + n);
    }
    await p.evaluate(() => turn(0, 0));
    await contact(p, "wide");
    await shot(p, "wide-6-contact");
    for (const [t, n] of [
      [3.6, "7-clear"],
      [4.45, "7b-letting-go"],
      [4.9, "8-turning"],
      [6.4, "9-maker"],
    ]) {
      await at(p, t).catch(() => p.evaluate(() => go(1.5)));
      await shot(p, "wide-" + n);
    }
    check(
      await p.evaluate(
        () => WHO.page === "look" && !WHO.morning && !BODY.lean && RADIO.on && !spot("radio").glass.mist && !document.pointerLockElement,
      ),
      "wide: ends in the maker, radio on, mouse free",
    );
    await p.close();
  }
  if (on("phone")) {
    const p = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await p.evaluate(() => (whoBegin(), go(1.2)));
    await shot(p, "phone-1-rest");
    await contact(p, "phone");
    await shot(p, "phone-2-contact");
    await at(p, 3.6);
    await shot(p, "phone-3-clear");
    await at(p, 4.9);
    await shot(p, "phone-4-turning");
    await p.close();
  }
  if (on("checks")) {
    const p = await open({ viewport: { width: 960, height: 540 } });
    // hands on the rim, standing feet, a belly outside the basin: at rest and looking every way, for the shortest and the tallest
    for (const h of [1.52, 1.75, 1.96]) {
      const r = await p.evaluate(h => {
        if (WHO.on) whoShut(false);
        factSet("you.look", { ...WHO_PLAIN, h });
        whoBegin();
        go(0.6);
        const L = [];
        for (const [x, y] of [
          [0, 0],
          [-3, 0],
          [3, 0],
          [0, 3],
          [0, -3],
        ]) {
          turn(x, y);
          L.push(rim());
        }
        return {
          gap: Math.max(...L.flatMap(q => Object.values(q.near))),
          off: Math.max(...L.map(q => q.off)),
          deep: Math.max(...L.map(q => q.deep)),
          body: Math.min(SELF.now.N[0], SELF.now.H[0]),
          feet: Math.max(...SELF.feet.map(f => f.up)),
          yaw: WHO.morning.x,
        };
      }, h);
      check(
        r.off < 0.015 && r.deep <= 0.0101 && r.gap < 0.01 && r.body > 12.45 && r.feet < 0.001,
        "at the sink, " + h + " m",
        `hands off ${(r.off * 100).toFixed(2)} cm, into the rim ${(r.deep * 100).toFixed(2)} cm, gap to the rim ${(Math.max(0, r.gap) * 100).toFixed(2)} cm, trunk from x ${r.body.toFixed(2)}`,
      );
    }
    const a = await p.evaluate(() => {
      whoShut(false);
      factSet("you.look", { ...WHO_PLAIN });
      const n = LOCKS;
      whoBegin();
      go(0.5);
      const got = LOCKS - n === 1 && !!document.pointerLockElement,
        was = [BODY.x, BODY.z];
      for (const c of ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "Tab"]) press(c);
      whoPad(i => [4, 5, 13, 15].includes(i), 0, 0.02, 0);
      go(0.5);
      const still = Math.hypot(BODY.x - was[0], BODY.z - was[1]) < 0.001;
      // the mouse turns your head; far enough round, the radio is out of the picture
      dispatchEvent(new MouseEvent("mousemove", { movementX: 0 }));
      turn(-3, 0);
      const far = WHO.morning.x,
        hidden = document.querySelector("#who .press").classList.contains("away");
      press("KeyE");
      press("Space");
      press("Enter");
      whoPad(i => i === 0, 0, 0.02, 0);
      tap(400, 300);
      go(1);
      const away = { since: WHO.morning.since, on: !!RADIO.on };
      turn(0, 0);
      return { got, still, far, hidden, away };
    });
    check(a.got, "the click that starts the game holds the mouse");
    check(a.still, "no walking");
    check(a.far < -1.5 && a.far > -1.8 && a.hidden, "head turns about 100 degrees; the prompt goes with the radio", a.far.toFixed(2));
    check(a.away.since === -1 && !a.away.on, "E, A and a click do nothing while you look away");
    const l = await p.evaluate(() => {
      press("Escape");
      go(0.3);
      const one = { who: WHO.on && WHO.page === "radio", held: !!document.pointerLockElement, menu: HUD.menu };
      press("Escape"); // (the same key press, handed on by some browsers: nothing)
      const same = WHO.on;
      MORNING.lost = -1e9;
      const n = LOCKS;
      tap(100, 100);
      const click = { held: !!document.pointerLockElement, locks: LOCKS - n, since: WHO.morning.since };
      press("Escape");
      MORNING.lost = -1e9;
      press("Escape");
      return { one, same, click, two: { who: WHO.on, menu: HUD.menu, radio: !!RADIO.on, lean: BODY.lean, lamp: spot("mirror").lamp.on } };
    });
    check(l.one.who && !l.one.held && l.one.menu === "who" && l.same, "first Escape only lets go of the mouse", JSON.stringify(l.one));
    check(l.click.held && l.click.locks === 1 && l.click.since === -1, "a click takes it again, and presses nothing");
    check(!l.two.who && l.two.menu === "start" && !l.two.radio && !l.two.lean, "the next Escape goes to the menu", JSON.stringify(l.two));
    const s = await p.evaluate(() => {
      whoBegin();
      go(0.3);
      tap(100, 100); // (held: a click while you see the radio plays it)
      const since = WHO.morning.since;
      let t = 0;
      while (WHO.page === "radio" && t < 9) (go(0.05), (t += 0.05));
      const one = t,
        free = !document.pointerLockElement;
      press("Escape");
      const out = !RADIO.on && !WHO.on;
      whoBegin();
      go(0.3);
      const again = !RADIO.on && WHO.morning.since === -1 && spot("radio").lamp.on < 0.2 && spot("radio").glass.mist === 1 && !!BODY.lean;
      press("Space");
      go(0.5);
      press("Enter");
      t = 0.5;
      while (WHO.page === "radio" && t < 9) (go(0.05), (t += 0.05));
      whoShut(false);
      whoBegin(true);
      go(0.3);
      const skip = WHO.page === "look" && !BODY.lean && !document.pointerLockElement && !spot("radio").glass.mist;
      return { since, one, free, out, again, two: t, skip };
    });
    check(s.since === 0, "a click with the mouse held plays it");
    check(s.one > 5 && s.one < 6.1 && s.free, "press to panel, mouse free", s.one.toFixed(2) + " s");
    check(s.out, "Escape in the maker turns the radio off");
    check(s.again, "start over resets");
    check(s.two < 2.8, "a second press hurries", s.two.toFixed(2) + " s");
    check(s.skip, "whoBegin(true) skips");
    await p.close();
  }
  if (on("play")) {
    const p = await open({ viewport: { width: 960, height: 540 } });
    await p.evaluate(() => (whoBegin(), go(0.3), morningPress(), go(7), whoShut(), PLAYTEST.step(3)));
    const use = (stand, look) =>
      p.evaluate(
        ([stand, look]) => {
          bodyPlace(stand[0], stand[1], Math.PI);
          PLAYTEST.step(0.2);
          PLAYTEST.look(...look);
          PLAYTEST.step(0.3);
          const said = USE ? USE.say() : "";
          usePress();
          for (let i = 0; i < 40 && ACT && ACT.stage === "reach"; i++) PLAYTEST.step(0.05);
          return said;
        },
        [stand, look],
      );
    const S = await p.evaluate(() => ({ key: spot("radio").key, stand: spot("basin").stand, tap: spot("basin").tap }));
    const off = await use([12.7, 10.45], S.key);
    await p.evaluate(() => PLAYTEST.step(1.5));
    check(off === "Turn off the radio" && (await p.evaluate(() => !RADIO.on)), "in play: put out");
    const again = await use([12.7, 10.45], S.key);
    await p.evaluate(() => PLAYTEST.step(1.5));
    check(again === "Play the radio" && (await p.evaluate(() => !!RADIO.on)), "in play: put on again");
    const wash = await use(S.stand, S.tap);
    await p.evaluate(() => PLAYTEST.step(1.3));
    fs.writeFileSync(OUT + "play-wash.png", Buffer.from((await p.evaluate(() => PLAYTEST.draw())).split(",")[1], "base64"));
    await p.evaluate(() => PLAYTEST.step(3));
    check(wash === "Wash your hands" && (await p.evaluate(() => QUEST.washed > 0 && !QUEST.busy)), "washing hands");
    await p.evaluate(() => whoOpen(null, true));
    check(await p.evaluate(() => (go(1), WHO.page === "look" && !WHO.morning && !BODY.lean && !!RADIO.on)), "fix your hair and clothes");
    await p.close();
  }
  console.log(bad ? bad + " FAILED" : "all ok");
  await b.close();
})();
