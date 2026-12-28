// Pictures and checks of the character builder: node drift-next/tools/who.js [builder] [body] [faces] [cards] [phone] [flow] [pics] (NODE_PATH=$(npm root -g)); out: /tmp/who
const { chromium } = require("playwright"),
  path = require("path"),
  fs = require("fs");
const want = process.argv.slice(2),
  on = k => !want.length || want.includes(k),
  OUT = "/tmp/who/";
fs.mkdirSync(OUT, { recursive: true });
const root = path.resolve(__dirname, "..");
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const open = async (o = {}) => {
    const p = await b.newPage({ viewport: { width: 1600, height: 900 }, ...o });
    p.on("pageerror", e => console.log("ERR", e.message, (e.stack || "").split("\n")[1]));
    p.on("console", m => m.type() === "error" && console.log("LOG", m.text().slice(0, 400)));
    await p.addInitScript(() => {
      window.requestAnimationFrame = () => 0;
      window.go = (n = 40) => {
        for (let i = 0; i < n; i++) ((time += 0.05), WHO.on ? (i < n - 1 ? ((drawFrame.off = 1), whoQuiet()) : drawNow()) : drawNow());
      };
      // the camera and the body go on, only the last frame is drawn
      window.whoQuiet = () => {
        const d = drawFrame;
        drawFrame = () => {};
        try {
          whoDraw();
        } finally {
          drawFrame = d;
        }
      };
    });
    await p.goto("file://" + root + "/index.html");
    return p;
  };
  const shot = async (p, name) => {
    await p.evaluate(() => go());
    await p.screenshot({ path: OUT + name + ".png", timeout: 110000 });
    console.log(name);
  };
  if (on("builder") || on("cards") || on("flow")) {
    const p = await open();
    await p.evaluate(() => whoBegin(true));
    if (on("builder")) {
      await shot(p, "builder");
      await p.click('[data-tab="1"]');
      await shot(p, "builder-face");
      await p.click('[data-tab="2"]');
      await shot(p, "builder-hair");
      await p.click('[data-tab="4"]');
      await shot(p, "builder-name");
    }
    if (on("cards")) {
      await p.evaluate(() => whoGo("from"));
      await shot(p, "backgrounds");
      await p.evaluate(() => whoGo("why"));
      await shot(p, "question");
    }
    if (on("flow")) {
      console.log("escape", JSON.stringify(await p.evaluate(() => { WHO.page = "look"; dispatchEvent(new KeyboardEvent("keydown", { code: "Escape" })); const a = [WHO.on, HUD.menu, PLACE.movers.some(m => m.who && m.who.name === "you")]; whoBegin(true); return a; })));
      const r = await p.evaluate(() => {
        WHO.me = { ...WHO_PLAIN, skin: 1, jacket: "rust", h: 1.8 };
        WHO.from = "thief";
        whoGo("why");
        document.querySelectorAll("[data-answer]")[1].click();
        const q = WHO.page;
        document.querySelectorAll("[data-answer]")[2].click();
        for (let i = 0; i < 60 && WHO.on; i++) ((time += 0.05), whoQuiet()); // (you straighten up)
        const n = PLACE.movers.filter(m => m.self).length;
        PLAYTEST.step(1);
        return { q, facts: LEDGER.facts, cells: QUEST.cells, step: QUEST.step, on: WHO.on, menu: HUD.menu, playing: PLAYING, n, all: SELF.all.length, they: youThey("their"), left: PLACE.movers.filter(m => /^you\d/.test(m.name)).length };
      });
      console.log(JSON.stringify(r));
      await p.evaluate(() => (PLAYTEST.step(1), (BODY.pitch = -0.9), PLAYTEST.step(0.2), handTouch(1, { at: () => vec.add(USE_CAM.eye, [Math.cos(BODY.yaw) * 0.5, -0.2, Math.sin(BODY.yaw) * 0.5]), n: [0, 1, 0], form: "loose" }, 0.3), PLAYTEST.step(1)));
      fs.writeFileSync(OUT + "hands.png", Buffer.from((await p.evaluate(() => PLAYTEST.draw())).split(",")[1], "base64"));
    }
    await p.close();
  }
  if (on("body")) {
    // before the glass every body hangs together: your arms start in your shoulders, your head sits on your neck, and what you choose shows
    const p = await open();
    const bad = await p.evaluate(() => {
      const bad = [], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), quiet = n => { for (let i = 0; i < n; i++) ((time += 0.05), whoQuiet()); }; // prettier-ignore
      whoBegin(true);
      quiet(20);
      for (const h of [1.55, 1.75, 1.96])
        for (const broad of [0.86, 1.16])
          for (const turn of [-1.3, 0, 1.3]) {
            Object.assign(WHO.me, { h, broad });
            whoMake(true);
            for (let i = 0; i < 25; i++) ((WHO.held = true), (WHO.turn = turn), (WHO.spin = 0), quiet(1));
            const say = `${h} m, shoulders ${broad}, turned ${turn}: `,
              N = SELF.now.N,
              S = SELF.parts.skull[0].mat;
            for (const s of [-1, 1]) {
              const k = far(SELF.cf.s[s], HANDS.arms[s].frames.fore.p) / (BONE.upper * SELF.k);
              if (k > 1.22) bad.push(say + "an upper arm of " + k.toFixed(2) + " times its length");
            }
            if (Math.hypot(S[12] - N[0], S[14] - N[2]) > 0.05) bad.push(say + "the head beside the neck");
            if (Math.abs(WALK.eye - (1.66 + clamp((h - 1.75) * 0.5, -0.1, 0.1))) > 0.001) bad.push(say + "the height does not show");
          }
      return bad;
    });
    console.log(bad.length ? "FAIL the body before the glass\n" + bad.join("\n") : "the body before the glass hangs together");
    await p.close();
  }
  if (on("faces")) {
    const p = await open();
    const url = await p.evaluate(() => {
      whoBegin(true);
      const big = document.createElement("canvas"),
        g = big.getContext("2d");
      big.width = 1600;
      big.height = 900;
      let s = 7;
      Math.random = () => ((s = (s * 16807) % 2147483647), s / 2147483647);
      for (let i = 0; i < 12; i++) {
        WHO.me = whoRandom();
        whoMake(true);
        whoTab(1);
        WHO.held = {}; // (the way you turned it)
        WHO.turn = [0.25, -0.35, 0.5][i % 3];
        go(45);
        const c = cv,
          w = c.height * 0.89,
          x = c.width * 0.71 - w / 2;
        g.imageSmoothingEnabled = false;
        g.drawImage(c, x, 0, w, c.height, (i % 6) * 267, Math.floor(i / 6) * 300, 266, 299);
        if (i < 6) {
          whoTab(0);
          go(45);
          g.drawImage(c, c.width * 0.74 - w / 2, 0, w, c.height, i * 267, 600, 266, 299);
        }
      }
      return big.toDataURL("image/png");
    });
    fs.writeFileSync(OUT + "faces.png", Buffer.from(url.split(",")[1], "base64"));
    await p.close();
  }
  if (on("phone")) {
    const p = await open({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    await p.evaluate(() => whoBegin(true));
    await shot(p, "phone");
    await p.evaluate(() => whoTab(1));
    await shot(p, "phone-face");
    await p.evaluate(() => whoGo("from"));
    await shot(p, "phone-cards");
    await p.evaluate(() => whoGo("why"));
    await shot(p, "phone-question");
    await p.close();
  }
  // the pictures on the six cards: made once, kept in content/pics
  if (want.includes("pics")) {
    const p = await open({ viewport: { width: 960, height: 360 } }),
      only = want.filter(k => /^(hauler|fallen|guard|thief|choir|tinker)$/.test(k));
    fs.mkdirSync(root + "/content/pics", { recursive: true });
    for (const id of only.length ? only : ["hauler", "guard", "choir", "fallen", "thief", "tinker"]) {
      const url = await p.evaluate(id => {
        SET.pic = 240;
        settingsApply();
        let n = 0;
        const put = (x, z, yaw, look, y = 0, stance) => personMake({ id: "pic" + n++ + Math.random(), look: { ...whoLookOf({ hair: 0 }), scarf: undefined, ...look }, x, z, yaw, y, stance }),
          go = place => (PLACE.id === place || placeStart(place), SCENES.place !== PLACE && sceneOpen(), HANDS.arms && PLACE.movers.forEach(m => (m.eye || m.self) && (m.hidden = true))),
          cam = (eye, to, fov = 0.8) => ({ eye, yaw: Math.atan2(to[2] - eye[2], to[0] - eye[0]), pitch: Math.atan2(to[1] - eye[1], len2(to[0] - eye[0], to[2] - eye[2])), roll: 0, fov, fade: 1 });
        const S = {
          hauler: () => {
            go("docks");
            const a = put(-15, 12.6, -0.5, { fat: 0.2, broad: 1.12, top: "vest", suit: DYE.rust, under: DYE.slate, hat: "knit", cap: DYE.umber }),
              r = PLACE.rooms.find(r => r === a.room),
              m = new Mover("piccrate", r, [0, 0, 0]);
            m.box(-0.36, 0, -0.27, 0.36, 0.46, 0.27, [0.42, 0.3, 0.18], { wear: 1 });
            for (const x of [-0.24, 0.2]) m.box(x, -0.004, -0.275, x + 0.05, 0.465, 0.275, [0.2, 0.18, 0.18], {});
            m.at = [a.x - 0.02, 1.47, a.z];
            PLACE.movers.push(m);
            for (const i of [0, 1]) armTouch(a, i, [a.x - (i ? -1 : 1) * Math.sin(a.yaw) * 0.32 + 0.1, 1.5, a.z + (i ? -1 : 1) * Math.cos(a.yaw) * 0.32], [0, -1, 0], 0.1, 0.4);
            return [cam([-18.3, 1.5, 14.4], [-14.2, 1.75, 11.6], 0.75), [a]];
          },
          guard: () => {
            go("docks");
            const g = put(-29.1, 12.55, 0.15, FOLK.dguard.look),
              a = put(-26.3, 13.9, 0.1, { ...FOLK.dguard.look, top: "jersey", suit: DYE.ash, hat: undefined, cap: undefined, hood: undefined, style: "short" });
            return [cam([-30.6, 1.6, 13.7], [-26.3, 1.4, 13.2], 0.72), [a, g]];
          },
          choir: () => {
            go("docks");
            const L = [];
            for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) L.push(put(-20 + r * 1.25, 9.6 + i * 0.95 + (r % 2) * 0.3, 0, { h: 1.18 + ((i * 7 + r * 5) % 4) * 0.07, build: 0, top: "coat", long: true, suit: [0.42, 0.4, 0.37], hood: true, cap: [0.36, 0.34, 0.32], side: 1, scarf: undefined, roll: false }));
            return [cam([-23.4, 1.45, 11.6], [-14, 1.35, 12.4], 0.7), L];
          },
          fallen: () => {
            go("well");
            const a = put(44.6, -6.0, Math.PI - 0.2, { fem: true, style: "bun", top: "coat", long: true, suit: [0.95, 0.6, 0.72], hair: [0.75, 0.55, 0.4], skin: "w10", side: 1 }, WELL.deck);
            return [cam([46.3, WELL.deck + 1.7, -7.3], [40, WELL.deck + 1.45, -2.9], 0.78), [a]];
          },
          thief: () => {
            go("berth-row");
            const w = PEOPLE.find(p => p.id === "ketch"),
              x = 13.6,
              v = put(x, 1.4, 0, { ...w.look }),
              a = put(x - 0.62, 1.62, 0.02, { hood: true, cap: DYE.ink, suit: DYE.ink, top: "jacket", fat: -0.4, build: 0 });
            armTouch(a, 1, [x - 0.17, 0.98, 1.56], [-1, 0, 0], 0.1, 0.4);
            personLook(a, [x, 1, 1.5]);
            return [cam([x - 1.5, 1.35, 2.85], [x + 0.35, 1.22, 1.2], 0.72), [v, a]];
          },
          tinker: () => {
            go("berth-row");
            const a = put(32.42, 0.72, -Math.PI / 2 + 0.1, { hat: "bound", cap: DYE.rust, style: "bald", suit: DYE.teal, top: "overall", pushed: true, scarf: 0 }),
              s = new Mover("picspark", PLACE.rooms.find(r => r.name === "hall5"), [0, 0, 0]);
            a.look.scarf = undefined;
            armTouch(a, 0, [32.36, 1.55, 0.2], [0, 0, 1], 0.1, 0.4);
            armTouch(a, 1, [32.62, 1.48, 0.2], [0, 0, 1], 0.1, 0.4);
            personLook(a, [32.5, 1.5, 0.1]);
            for (let i = 0; i < 9; i++) s.box(32.5 + (hash(i) - 0.5) * 0.3, 1.5 + (hash(i + 9) - 0.4) * 0.3, 0.2 + hash(i + 5) * 0.2, 32.508 + (hash(i) - 0.5) * 0.3, 1.508 + (hash(i + 9) - 0.4) * 0.3, 0.215 + hash(i + 5) * 0.2, [1, 0.85, 0.5], { glow: 1, solid: false, lampless: true });
            PLACE.movers.push(s);
            for (const l of s.room.lamps) ((l.fail = null), (l.on = 1), (l.power *= 1.3));
            return [cam([31.2, 1.55, 1.6], [32.75, 1.38, 0.3], 0.8), [a]];
          },
        };
        const [c, L] = S[id]();
        if (id !== "thief" && id !== "tinker") for (const p of PEOPLE) if (!L.includes(p)) p.movers.forEach(m => (m.hidden = true));
        for (const p of L) for (let i = 0; i < 30; i++) personPose(p, 0.05);
        for (let i = 0; i < 4; i++) drawFrame(c, 20 + i * 0.05);
        return cv.toDataURL("image/jpeg", 0.9);
      }, id);
      const buf = Buffer.from(url.split(",")[1], "base64");
      fs.writeFileSync(root + "/content/pics/" + id + ".jpg", buf);
      console.log(id, buf.length);
    }
    await p.close();
  }
  await b.close();
})();
