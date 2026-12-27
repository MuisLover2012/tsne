// Looking down at yourself, on one sheet: node drift-next/tools/body.js [OUT=/tmp/body] [--set down|gun|walk|people|all] [--only name,name] [--big] [--size 800x450]
// Writes down-sheet.png, down-gun.png, down-walk.png, down-people.png; `side`: with --only side,... the body seen from beside (its head is a shadow only).
const { chromium } = require("playwright"),
  path = require("path"),
  fs = require("fs");
const args = process.argv.slice(2),
  take = k => (args.includes(k) ? args.splice(args.indexOf(k), 2)[1] : null),
  big = args.includes("--big") && !!args.splice(args.indexOf("--big"), 1),
  only = take("--only"),
  set = take("--set") || "all",
  page = take("--page") || path.resolve(__dirname, "../index.html"), // (another copy of the game)
  OUT = args[0] || "/tmp/body";
function kit() {
  const T = PLAYTEST;
  saveNow = () => {};
  window.B = {
    // stand in the lane looking down so many degrees, as somebody with such a look, in such clothes
    at(deg, look = {}, wear = "day", place = "berth-row") {
      PLAYING = true;
      HUD.menu = null;
      T.hold();
      SET.third = 0;
      VIEW.k = 0;
      const key = JSON.stringify(look) + place;
      if (B.key !== key) {
        factSet("you.look", { ...WHO_PLAIN, ...look });
        placeStart(place);
        B.key = key;
      }
      QUEST.on = true;
      QUEST.busy = false;
      HANDS.wear = wear;
      if (typeof GEAR === "object" && wear !== "night") GEAR.body = null;
      for (const s of [-1, 1]) Object.assign(HANDS.arms[s], { goal: null, from: null, k: 0 });
      BODY.pose = BODY.gaze = null;
      ACT = HANDS.hold = null;
      INPUT.to = null;
      for (const p of PEOPLE) p.hidden = true;
      if (place === "berth-row") bodyPlace(18.3, 1.5, 0);
      if (place === "arena") {
        for (const f of FOES.list) f.p.hidden = true;
        FOES.list = [];
        PEOPLE.length = 0;
        FOES.noWaves = true;
        bodyPlace(4, 8.2, 0);
      }
      T.step(0.4);
      HANDS.wear = wear;
      BODY.pitch = (-deg * Math.PI) / 180;
      T.step(0.1);
      HANDS.wear = wear;
    },
    go(keys, secs, deg) {
      T.hold(keys);
      T.step(secs);
      if (deg !== undefined) BODY.pitch = (-deg * Math.PI) / 180;
      T.step(0.02);
    },
    // from beside, to see that it is one body
    side(yaw = 1.57, far = 1.45, h = 1) {
      const cam = bodyCam(1);
      handsPlace(cam);
      selfPlace(cam);
      const e = cam.eye, a = BODY.yaw + yaw;
      for (const m of SELF.all) m.g0 ??= m.ghost, m.ghost = m.ghost === 1 ? 0 : m.ghost, m.told = null;
      const c = { eye: [e[0] + Math.cos(a) * far, BODY.y + h, e[2] + Math.sin(a) * far], yaw: a + Math.PI, pitch: 0, roll: 0, fov: 1.3, fade: 1 };
      drawFrame(c, time);
      B.done = true;
    },
  };
}
const FAT = "{ fat: 0.95, h: 1.7, broad: 1.1 }", THIN = "{ fat: -1, h: 1.78, build: 0, skin: 2, jacket: 'rust' }", TALL = "{ h: 1.96, build: 2, broad: 1.14, neck: 1, jacket: 'teal', skin: 9 }", SHORT = "{ h: 1.52, curved: 1, neck: 3, jacket: 'plum', skin: 3 }"; // prettier-ignore
const LOOKS = {
  d30: "B.at(30)", d50: "B.at(50)", d70: "B.at(70)", d83: "B.at(83)",
  walk: "B.at(60); B.go('KeyW', 1.1, 60)", run: "B.at(55); B.go('KeyW ShiftLeft', 1.3, 55)",
  crouch: "B.at(60); B.go('KeyC', 1, 60)", night: "B.at(66, {}, 'night')",
  fat: `B.at(66, ${FAT})`, thin: `B.at(66, ${THIN})`, tall: `B.at(66, ${TALL})`, short: `B.at(66, ${SHORT})`,
  coat: "B.at(66, {}, 'coat')", guard: "B.at(66, {}, 'guard')", docker: "B.at(66, {neck: 2}, 'docker')",
  back: "B.at(60); B.go('KeyS', 1.1, 60)", strafe: "B.at(66); B.go('KeyD', 1.2, 66)", turn: "B.at(66); BODY.yaw += 0.8; PLAYTEST.step(.02)", slide: "B.at(45, {}, 'day', 'arena'); GUN.have = Object.keys(GUNS); B.go('KeyW ShiftLeft', 1); PLAYTEST.hold('KeyW ShiftLeft KeyC'); PLAYTEST.step(.25); BODY.pitch = -.8; PLAYTEST.step(.02)",
  w0: "B.at(68); B.go('KeyW', 1.0, 68)", w1: "PLAYTEST.step(.1)", w2: "PLAYTEST.step(.1)", w3: "PLAYTEST.step(.1)", w4: "PLAYTEST.step(.1)", w5: "PLAYTEST.step(.1)",
  gun20: "B.at(20, {}, 'day', 'arena'); PLAYTEST.step(1)", gun50: "BODY.pitch = -.87; PLAYTEST.step(.1)", gun80: "BODY.pitch = -1.4; PLAYTEST.step(.1)",
  gunrun: "B.at(50, {}, 'day', 'arena'); PLAYTEST.step(1); B.go('KeyW ShiftLeft', 1, 50)", maul: "B.at(55, {}, 'day', 'arena'); GUN.have = Object.keys(GUNS); gunTake('maul'); PLAYTEST.step(1.4)", gunfat: `B.at(66, ${FAT}, 'day', 'arena'); PLAYTEST.step(1)`,
  door: "B.at(0); (() => { const u = PLACE.uses.find(q => q.door && q.door === PLACE.story.doorCell), t = val(u.touch), at = val(u.at), n = t && t.n ? val(t.n) : [0,0,1]; bodyPlace(at[0] + n[0]*.8, at[2] + n[2]*.8, 0); PLAYTEST.look(at[0], at[1]-.1, at[2]); PLAYTEST.step(.05); USE = u; usePress(); PLAYTEST.step(.55); BODY.pitch = -.6; PLAYTEST.step(.02) })()",
  carry: "B.at(0); gearGive('hook', 1); gearShow('hook'); PLAYTEST.step(1); BODY.pitch = -1; PLAYTEST.step(.05)",
  sit: "B.key = ''; B.at(0, {}, 'day', 'bar'); cardsSit(8); PLAYTEST.step(8); BODY.pitch = -1.1; PLAYTEST.step(.05)",
  helm: "B.key = ''; B.at(0, {}, 'day', 'ship'); helmSit(true); PLAYTEST.step(1); HELM.aim[1] = -.5; PLAYTEST.step(.2); HELM.fp = 1",
  suit: "B.key = ''; B.at(0, {}, 'day', 'adrift'); ADR.wear = true; PLAYTEST.step(.5); BODY.pitch = -1.1; PLAYTEST.step(.1)",
  side: "B.at(0); B.side()", side60: "B.at(60); B.side()", front: "B.at(0); B.side(0)", sidefat: `B.at(60, ${FAT}); B.side()`, sidecrouch: "B.at(40); B.go('KeyC', 1, 40); B.side(1.57, 1.45, .7)", siderun: "B.at(0); B.go('KeyW ShiftLeft', 1.2); B.side()", sidewalk: "B.at(0); B.go('KeyW', 1.2); B.side()", back3: "B.at(0); B.side(2.6)",
}; // prettier-ignore
const SETS = { down: "d30 d50 d70 d83 walk run crouch night fat thin tall short", gun: "gun20 gun50 gun80 gunrun maul gunfat", walk: "w0 w1 w2 w3 w4 w5", more: "coat guard docker back strafe turn slide door carry sit helm suit", side: "side side60 front back3 sidefat sidecrouch siderun sidewalk" }; // prettier-ignore
// the character builder at the mirror, as you see it, words and all
async function mirrors(b) {
  const go = n => {
    // (time goes on, only the last picture is drawn)
    const d = drawFrame;
    for (let i = 0; i < n; i++) {
      time += 0.04;
      drawFrame = i < n - 1 ? () => {} : d;
      try {
        drawNow();
      } finally {
        drawFrame = d;
      }
    }
    drawNow();
  };
  for (const [name, o] of [["", { viewport: { width: 1600, height: 900 } }], ["-phone", { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }], ["-tall", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
    const p = await b.newPage(o),
      shot = n => p.screenshot({ path: `${OUT}/mirror${n}${name}.png`, timeout: 110000 });
    p.on("pageerror", e => console.log("ERR", e.message));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto("file://" + page);
    await p.evaluate(`window.go = ${go}; whoBegin(true); go(40)`);
    await shot("");
    await p.evaluate("whoTab(1); go(50)");
    await shot("-face");
    if (name) continue;
    await p.evaluate("whoTab(2); WHO.me.hair = 11; WHO.me.hairC = 4; whoChanged(WHO_TABS[2][2][0]); go(22)");
    await shot("-hair");
    await p.evaluate("go(60); whoTab(1); whoTurn(0, 1); go(20)");
    await shot("-chin");
    await p.evaluate("go(60); whoTab(3); whoTurn(4, 1); go(26)");
    await shot("-collar");
    await p.evaluate("go(60); whoTab(1); WHO.held = {}; WHO.turn = 0.9; go(30)");
    await shot("-turned");
    await p.evaluate("WHO.held = null; WHO.turn = 0; WHO.me.fat = .8; WHO.me.curved = 1; WHO.me.h = 1.6; whoTab(0); whoChanged(); go(60)");
    await shot("-other");
    await p.evaluate("whoShut(); PLAYING = true; for (const q of PEOPLE) q.hidden = true; HUD.menu = null; BODY.pose = null; HANDS.wear = 'day'; QUEST.busy = false; bodyPlace(13.2, 5.75, Math.PI); PLAYTEST.step(.5); BODY.pitch = -.25; go(3)");
    await shot("-later");
    await p.evaluate("bodyPlace(13.05, 9.6, 0); PLAYTEST.step(.5); go(3)");
    await shot("-wash");
    await p.close();
  }
  console.log("mirror done");
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  p.on("pageerror", e => console.log("ERR", e.message));
  p.on("console", m => m.type() === "error" && console.log(m.text().slice(0, 400)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + page);
  await p.evaluate(kit);
  fs.mkdirSync(OUT, { recursive: true });
  const sets = only ? { some: only.replace(/,/g, " ") } : set === "all" ? SETS : Object.fromEntries(set.split(",").map(s => [s, SETS[s]]));
  delete sets.mirror;
  if (!only && (set === "all" || set.includes("mirror"))) await mirrors(b);
  for (const k in sets) {
    if (!sets[k]) continue;
    const pics = [];
    for (const n of sets[k].split(" ")) {
      try {
        const url = await p.evaluate(code => {
          B.done = false;
          (0, eval)(code);
          document.getElementById("start").hidden = true;
          if (!B.done) PLAYTEST.draw ? PLAYTEST.draw() : drawNow();
          for (const m of SELF.all) if (m.g0) (m.ghost = m.g0), (m.told = null);
          return cv.toDataURL("image/png");
        }, LOOKS[n]);
        pics.push([n, url]);
        if (big) fs.writeFileSync(`${OUT}/${n}.png`, Buffer.from(url.split(",")[1], "base64"));
      } catch (e) {
        console.log(n, "FAILED", e.message.slice(0, 160));
      }
    }
    const cols = pics.length > 9 ? 4 : pics.length > 4 ? 3 : Math.min(2, pics.length),
      rows = Math.ceil(pics.length / cols),
      q = await b.newPage({ viewport: { width: 1600, height: 900 } });
    await q.setContent(`<body style="margin:0;background:#000;display:grid;grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr);gap:4px;height:100vh">${pics.map(([n, u]) => `<div style="position:relative;overflow:hidden"><img src="${u}" style="width:100%;height:100%;object-fit:cover;image-rendering:pixelated"><b style="position:absolute;left:6px;top:4px;color:#fff;font:14px sans-serif">${n}</b></div>`).join("")}`); // prettier-ignore
    await q.waitForTimeout(300);
    await q.screenshot({ path: `${OUT}/${k === "some" ? "some" : "down-" + (k === "down" ? "sheet" : k)}.png` });
    await q.close();
    console.log(k, "done");
  }
  await b.close();
})();
