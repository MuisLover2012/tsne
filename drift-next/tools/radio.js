// Pictures and checks of the radio moment before the maker: node drift-next/tools/radio.js [wide] [phone] [checks] (NODE_PATH=$(npm root -g)); out: /tmp/radio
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
    p.on("console", m => m.type() === "error" && console.log("LOG", m.text().slice(0, 400)));
    await p.addInitScript(() => {
      window.requestAnimationFrame = () => 0;
      // the maker goes on so many seconds; only the last frame is drawn
      window.go = secs => {
        const d = drawFrame,
          n = Math.max(1, Math.round(secs / 0.05));
        for (let i = 0; i < n; i++) {
          time += 0.05;
          drawFrame = i < n - 1 ? () => {} : d;
          try {
            whoDraw();
          } finally {
            drawFrame = d;
          }
        }
      };
      window.press = code => dispatchEvent(new KeyboardEvent("keydown", { code }));
    });
    await p.goto("file://" + path.resolve(__dirname, "../index.html"));
    return p;
  };
  const shot = async (p, name) => (await p.screenshot({ path: OUT + name + ".png", timeout: 110000 }), console.log("     " + OUT + name + ".png"));
  for (const [k, name, o] of [
    ["wide", "wide", { viewport: { width: 1600, height: 900 } }],
    ["phone", "phone", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }],
  ]) {
    if (!on(k)) continue;
    const p = await open(o);
    await p.evaluate(() => (whoBegin(), go(1.2)));
    await shot(p, name + "-1-before");
    // (seconds after the press at which to look)
    let t = 0;
    await p.evaluate(() => morningPress());
    const tip = await p.evaluate(() => {
      for (let i = 0; i < 60 && !RADIO.on; i++) go(0.02);
      const h = HANDS.arms[-1],
        v = HAND_SPOT["press-1"],
        f = h.last.f,
        at = h.goal.at(),
        q = [0, 1, 2].map(i => f.p[i] + f.x[i] * v[0] + f.y[i] * v[1] + f.z[i] * v[2]);
      go(0.02);
      return { on: !!RADIO.on, d: Math.hypot(q[0] - at[0], q[1] - at[1], q[2] - at[2]), short: h.short, t: WHO.morning.since };
    });
    check(tip.on, name + ": the radio is on at contact", "after " + tip.t.toFixed(2) + " s");
    check(
      tip.d < 0.015 && tip.short < 0.01,
      name + ": finger on the key at contact",
      (tip.d * 100).toFixed(2) + " cm, arm short by " + (tip.short * 100).toFixed(1) + " cm",
    );
    await shot(p, name + "-2-contact");
    for (const [at, n] of [
      [1.25, "3-lit"],
      [2.6, "4-clearing"],
      [3.3, "5-nearly"],
      [5.2, "6-maker"],
    ]) {
      await p.evaluate(at => go(at - WHO.morning.since), at).catch(() => p.evaluate(() => go(1.8)));
      await shot(p, name + "-" + n);
    }
    check(
      await p.evaluate(() => WHO.page === "look" && !WHO.morning && RADIO.on && !spot("mirror").glass.mist && spot("mirror").glass.steam === 0.12),
      name + ": the press leads to the maker, radio on, glass as ever",
    );
    await p.close();
  }
  if (on("checks")) {
    const p = await open({ viewport: { width: 960, height: 540 } });
    const a = await p.evaluate(() => {
      whoBegin();
      go(0.5);
      for (const c of ["Tab", "ArrowDown", "ArrowRight", "KeyD"]) press(c);
      whoPad(i => [4, 5, 13, 15].includes(i), 0, 0.02);
      document.getElementById("who").click();
      go(3);
      return {
        page: WHO.page,
        radio: !!RADIO.on,
        rows: document.querySelectorAll("#who .row").length,
        lamp: spot("radio").lamp.on,
        mist: spot("mirror").glass.mist,
      };
    });
    check(a.page === "radio" && !a.radio && !a.rows && a.lamp < 0.1 && a.mist === 1, "the maker does not open before the press", JSON.stringify(a));
    const times = await p.evaluate(() => {
      press("KeyE");
      let t = 0;
      while (WHO.page === "radio" && t < 8) (go(0.05), (t += 0.05));
      const one = t;
      press("Escape");
      const out = { on: !!RADIO.on, who: WHO.on, menu: HUD.menu, mist: spot("mirror").glass.mist, lamp: spot("radio").lamp.on };
      whoBegin();
      go(0.3);
      const again = {
        page: WHO.page,
        on: !!RADIO.on,
        lamp: spot("radio").lamp.on,
        key: spot("radio").keyMover.at[0] - spot("radio").home,
        mist: spot("mirror").glass.mist,
      };
      press("Space");
      go(0.3);
      press("Enter");
      t = 0.3;
      while (WHO.page === "radio" && t < 8) (go(0.05), (t += 0.05));
      return { one, two: t, out, again, on: !!RADIO.on };
    });
    check(times.one > 3.4 && times.one < 4.1, "press to panel", times.one.toFixed(2) + " s");
    check(times.two < 1.6 && times.on, "a second press hurries to the panel", times.two.toFixed(2) + " s");
    check(!times.out.on && !times.out.who && times.out.mist === 0, "Escape turns the radio off and leaves", JSON.stringify(times.out));
    check(
      times.again.page === "radio" && !times.again.on && times.again.lamp < 0.1 && !times.again.key && times.again.mist === 1,
      "start over resets",
      JSON.stringify(times.again),
    );
    // on into the story: the radio plays on, can be put out and on, and hands can still be washed
    await p.evaluate(() => (go(3), whoShut(), PLAYTEST.step(3)));
    check(await p.evaluate(() => !WHO.on && PLAYING && !!RADIO.on), "the song plays on into the story");
    const use = async (stand, look, name) => {
      const r = await p.evaluate(
        ([stand, look]) => {
          bodyPlace(stand[0], stand[1], Math.PI);
          PLAYTEST.step(0.2);
          PLAYTEST.look(...look);
          PLAYTEST.step(0.3);
          const said = USE ? USE.say() : "";
          usePress();
          let tip = null;
          for (let i = 0; i < 40 && ACT && ACT.stage === "reach"; i++) PLAYTEST.step(0.05);
          const h = ACT && HANDS.arms[ACT.s];
          if (h) tip = h.short;
          return { said, tip };
        },
        [stand, look],
      );
      return r;
    };
    const R = await p.evaluate(() => spot("radio")),
      B = await p.evaluate(() => ({ stand: spot("basin").stand, tap: spot("basin").tap }));
    const off = await use([12.7, 10.45], R.key);
    fs.writeFileSync(OUT + "play-touch.png", Buffer.from((await p.evaluate(() => PLAYTEST.draw())).split(",")[1], "base64"));
    await p.evaluate(() => PLAYTEST.step(1.5));
    check(
      off.said === "Turn off the radio" && (await p.evaluate(() => !RADIO.on && spot("radio").lamp.on < 0.1)),
      "in play: put out",
      JSON.stringify(off),
    );
    const onAgain = await use([12.7, 10.45], R.key);
    await p.evaluate(() => PLAYTEST.step(1.5));
    check(
      onAgain.said === "Play the radio" && (await p.evaluate(() => !!RADIO.on && spot("radio").lamp.on > 0.9)),
      "in play: put on again",
      JSON.stringify(onAgain),
    );
    const wash = await use(B.stand, B.tap);
    await p.evaluate(() => PLAYTEST.step(1.3));
    fs.writeFileSync(OUT + "play-wash.png", Buffer.from((await p.evaluate(() => PLAYTEST.draw())).split(",")[1], "base64"));
    await p.evaluate(() => PLAYTEST.step(3));
    check(
      wash.said === "Wash your hands" && (await p.evaluate(() => QUEST.washed > 0 && !QUEST.busy)),
      "washing hands still works",
      JSON.stringify(wash),
    );
    await p.evaluate(() => whoOpen(null, true));
    check(
      await p.evaluate(() => (go(1), WHO.page === "look" && !WHO.morning && !!RADIO.on && !spot("mirror").glass.mist)),
      "fix your hair and clothes: as before",
    );
    await p.close();
  }
  console.log(bad ? bad + " FAILED" : "all ok");
  await b.close();
})();
