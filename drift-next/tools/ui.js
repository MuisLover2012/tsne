// Pictures of what is on the screen, in all three looks: node drift-next/tools/ui.js [--look 1,2,3] [--size 1600x900] [--touch] [--only talk,walk,fight,items,pause,start,set] [--out /tmp/ui]
const { chromium } = require("playwright");
const path = require("path");
const args = process.argv.slice(2),
  take = (k, d) => (args.includes(k) ? args.splice(args.indexOf(k), 2)[1] : d),
  touch = args.includes("--touch"),
  out = take("--out", "/tmp/ui"),
  looks = take("--look", "1,2,3").split(",").map(Number),
  only = take("--only", "talk,walk,fight,items").split(","),
  [w, h] = take("--size", "1600x900").split("x").map(Number);
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    ctx = await b.newContext({
      viewport: { width: w, height: h },
      hasTouch: touch,
      isMobile: touch,
      deviceScaleFactor: touch ? 2 : 1,
    }),
    p = await ctx.newPage();
  p.on("pageerror", e => console.log("ERR", e.message));
  p.on("console", m => ["error"].includes(m.type()) && console.log(m.text().slice(0, 400)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html") + "#ui=1");
  const T0 = Date.now(),
    shot = async name => {
      for (const n of looks) {
        await p.evaluate(n => {
          SET.ui = n;
          settingsApply();
          if (HUD.line && PLAYING) (l => ((HUD.line = ""), hudLine(l)))(HUD.line); // (its words are fresh)
          if (PLAYING) (hudAsk(null), (UI.ways = ""));
          for (let i = 0; i < 12; i++) {
            const c = Object.assign({}, bodyCam(1), { eye: [...bodyCam(1).eye] });
            uiCam(c, 0.1);
            useLook(c);
            if (PLAYING) hudTick(0.001);
          }
          frameDt = 0;
          const had = BODY.gaze;
          drawNow();
          BODY.gaze = had;
          uiTurning(performance.now() + 999);
        }, n);
        await p.waitForTimeout(200);
        await p.evaluate(() =>
          document
            .getAnimations()
            .filter(a => a.animationName)
            .forEach(a => (a.pause(), (a.currentTime = 1500))),
        ); // (the short movements are over)
        await p.screenshot({ path: `${out}/${name}-${n}${touch ? "-t" + w : ""}.png` });
      }
      console.log(name, ((Date.now() - T0) / 1000).toFixed(1) + " s");
    };
  if (touch) await p.evaluate(() => ((PLAYWITH.now = "touch"), ($("thumbs").hidden = false)));
  if (only.includes("start")) await shot("start");
  const go = (place, f) =>
    p.evaluate(
      ([place, f]) => {
        cv.requestPointerLock = null;
        window.saveNow = () => {};
        if (TALK.on) ((TALK.done = null), talkShut());
        if (HUD.menu) menuShut();
        if (place && (PLACE.id !== place || !UI.playing)) playPart(place);
        else playGo();
        if (PLAYWITH.now === "touch") $("thumbs").hidden = false;
        return (0, eval)("(" + f + ")()");
      },
      [place, f.toString()],
    );
  if (only.includes("talk")) {
    // the real story: Hob at your door
    await go("berth-row", () => {
      playFresh();
      factSet("you.from", "guard");
      BODY.pose = null;
      QUEST.dressed = true;
      HANDS.wear = "day";
      questGo("knock");
      const D = spot("doorCell");
      for (let t = 0; t < 40 && !(TALK.on && TALK.ready); t += 0.25) {
        if (TALK.on) talkPick(0);
        if (t > 7) D.want = 1;
        if (QUEST.step === "knock") {
          const k = spot("knock"),
            dx = D.at[0] - k[0],
            dz = D.at[2] - k[1],
            l = len2(dx, dz) || 1;
          PLAYTEST.at(k[0] + (dx / l) * 1.5, k[1] + (dz / l) * 1.5);
          PLAYTEST.look(k[0], 1.5, k[1]);
        }
        PLAYTEST.step(0.25, 30);
      }
      // stand before him: where the wall is not, on the side he looks to
      const h = hobMan(),
        q = h.head();
      let best = null;
      for (let k = 0; k < 32; k++) {
        const t = (k * Math.PI) / 16,
          x = q[0] + Math.cos(t) * 1.3,
          z = q[2] + Math.sin(t) * 1.3;
        if (
          solidNear(x, z, 0.35).some(
            s => s[0] < x + 0.3 && s[3] > x - 0.3 && s[2] < z + 0.3 && s[5] > z - 0.3 && s[4] > 0.3 && s[1] < 1.7,
          ) ||
          !useSees([x, 1.6, z], q)
        )
          continue;
        const c = h.p && h.p.chest ? h.p.chest.z : h.chest ? h.chest.z : null,
          d = c ? Math.cos(t) * c[0] + Math.sin(t) * c[2] : -len2(x - BODY.x, z - BODY.z);
        if (!best || d > best[2]) best = [x, z, d];
      }
      if (best) PLAYTEST.at(best[0], best[1]);
      PLAYTEST.look(q[0], q[1] - 0.2, q[2]);
      PLAYTEST.step(0.3, 30);
      const w = h.head();
      PLAYTEST.look(w[0], w[1] - 0.2, w[2]);
      return TALK.on ? TALK.id : "no talk";
    }).then(r => console.log(r));
    await shot("talk");
  }
  if (only.includes("walk")) {
    await go("well", () => {
      QUEST.on = true;
      questGo("well");
      PLAYTEST.step(0.6);
      const e = [...bodyCam(1).eye];
      let u = null; // a shopkeeper by the north wall
      for (const q of PLACE.uses) {
        const at = val(q.at);
        if (at && /Talk/.test(q.say() || "") && at[1] < 2 && at[1] > 1.2 && at[2] < -1.5) u ||= { at: [at[0], at[1], at[2]] };
      }
      e[0] = u ? u.at[0] + 0.5 : e[0];
      e[2] = u ? u.at[2] + 1.6 : e[2];
      if (u) u.d = len2(u.at[0] - e[0], u.at[2] - e[2]);
      if (u) {
        const k = 1.6 / (u.d || 1);
        PLAYTEST.at(u.at[0] + (e[0] - u.at[0]) * k, u.at[2] + (e[2] - u.at[2]) * k);
        PLAYTEST.look(...u.at);
      }
      QUEST.showCells = 9;
    });
    await shot("walk");
  }
  if (only.includes("fight")) {
    await go("arena", () => {
      hudLine("");
      for (let t = 0; t < 12 && !FOES.list.some(f => !f.dead && !f.p.hidden); t += 0.5) PLAYTEST.step(0.5, 30);
      let f = FOES.list
        .filter(f => !f.dead && !f.p.hidden)
        .sort((a, b) => len2(a.p.x - BODY.x, a.p.z - BODY.z) - len2(b.p.x - BODY.x, b.p.z - BODY.z))[0];
      if (f) {
        for (const [dx, dz] of [
          [-4, -1],
          [-3.5, 2],
          [0, -4],
          [4, 0],
          [0, 4],
        ]) // a few metres off, where nothing stands
          if (
            roomAt(f.p.x + dx, 1.5, f.p.z + dz) &&
            f.p.x + dx > 1.5 &&
            useRay([f.p.x + dx * 0.2, 1.5, f.p.z + dz * 0.2], [dx / len2(dx, dz), 0, dz / len2(dx, dz)], len2(dx, dz)) >
              len2(dx, dz) - 0.1 &&
            !solidNear(f.p.x + dx, f.p.z + dz, 0.5).some(
              s =>
                s[4] > 0.3 &&
                s[0] < f.p.x + dx + 0.4 &&
                s[3] > f.p.x + dx - 0.4 &&
                s[2] < f.p.z + dz + 0.4 &&
                s[5] > f.p.z + dz - 0.4,
            )
          ) {
            PLAYTEST.at(f.p.x + dx, f.p.z + dz);
            break;
          }
        PLAYTEST.look(f.p.x, 1.2, f.p.z);
        if (typeof foeWake === "function") foeWake(f, true);
      }
      PLAYTEST.step(0.25);
      if (f) PLAYTEST.look(f.p.x, 1.2, f.p.z);
      FIGHT.hp = 3;
      FIGHT.breath = 1.6;
      FIGHT.hurt = 0;
      FIGHT.mercy = 9;
    });
    await shot("fight");
  }
  for (const m of ["items", "pause", "set", "skills"])
    if (only.includes(m)) {
      await go("well", () => {
        PLAYTEST.step(0.2);
        QUEST.on = QUEST.dressed = true;
        HANDS.wear = "day";
        questGo("well");
        if (typeof gearGive === "function" && gearData().have.length < 4)
          Object.keys(THINGS)
            .filter((_, i) => i % 4 === 0)
            .slice(0, 7)
            .forEach((id, i) => gearGive(id, i === 1 ? 3 : 1, { quiet: true }));
        PLAYTEST.step(0.1);
      });
      await p.evaluate(m => (playStop("pause"), m !== "pause" && menuOpen(m)), m);
      await shot(m);
    }
  await b.close();
})();
