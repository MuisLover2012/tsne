// Your own hands, every hold on one sheet: node drift-next/tools/hands.js [OUT=/tmp/hands] [--only name,name] [--big] [--reload GUN: ten moments]
// Writes sheet.png (twelve holds), and with --big each one at 1600x900. Also says how far each wrist is bent.
const { chromium } = require("playwright"),
  path = require("path"),
  fs = require("fs");
const args = process.argv.slice(2),
  take = k => (args.includes(k) ? args.splice(args.indexOf(k), 2)[1] : null),
  big = args.includes("--big") && !!args.splice(args.indexOf("--big"), 1),
  only = take("--only"),
  reload = take("--reload"),
  forms = take("--forms"),
  page = take("--page") || path.resolve(__dirname, "../index.html"), // (another copy of the game)
  OUT = args[0] || "/tmp/hands";
// in the page: small helpers, and the holds
function kit() {
  const T = PLAYTEST;
  window.DBG = "";
  saveNow = () => {}; // (nothing of this is kept)
  window.H = {
    row(x, z, yaw, pitch) {
      PLAYING = true;
      HUD.menu = null;
      T.hold();
      if (PLACE.id !== "berth-row") placeStart("berth-row");
      HANDS.wear = "day";
      QUEST.on = true;
      QUEST.busy = false;
      for (const s of [-1, 1]) Object.assign(HANDS.arms[s], { goal: null, k: 0 });
      bodyPlace(x, z, yaw);
      BODY.pitch = pitch || 0;
      for (const p of PEOPLE) p.hidden = true;
      BODY.pose = BODY.gaze = null;
      ACT = HANDS.hold = null;
      INPUT.to = null;
      T.step(0.2);
    },
    // stand before a thing to use and use it; `secs` later is the picture
    use(find, secs, far = 0.8) {
      const u = PLACE.uses.find(find),
        t = val(u.touch),
        at = val(u.at),
        n = t && t.n ? val(t.n) : [0, 0, 1];
      bodyPlace(at[0] + n[0] * far, at[2] + n[2] * far, 0);
      T.look(at[0], at[1] - 0.1, at[2]);
      T.step(0.05);
      T.look(at[0], at[1] - 0.1, at[2]);
      USE = u;
      usePress();
      T.step(secs);
    },
    gun(id, more = {}) {
      PLAYING = true;
      HUD.menu = null;
      T.hold();
      placeStart("arena");
      T.step(0.1);
      for (const f of FOES.list) f.p.hidden = true;
      FOES.list = [];
      PEOPLE.length = 0;
      FOES.noWaves = true;
      GUN.have = Object.keys(GUNS);
      bodyPlace(4, 8.2, 0);
      if (id !== "tack") gunTake(id);
      T.step(1.4);
      if (more.run) (T.hold("KeyW ShiftLeft"), T.step(0.9));
      if (more.shoot) ((GUN.back = 0.03), (GUN.flash = 0), T.step(0.016));
      if (more.reload) ((GUN.load[id] = 0), gunReload(), T.step(more.reload * GUNS[id].reload.time));
    },
  };
}
// one hand by itself, close by, held as `form` and turned: yaw, roll (radians), pitch
function bench(form, s, yaw, roll, pitch, far = 0.42) {
  const place = handsPlace;
  const cam = bodyCam(1);
  place(cam);
  const h = HANDS.arms[s],
    F = FORMS[form],
    f = h.last.f,
    E = EYE,
    o = [0, 1, 2],
    c = Math.cos, q = Math.sin,
    X = o.map(i => (E.y[i] * c(yaw) + E.x[i] * q(yaw)) * c(pitch) - E.z[i] * q(pitch)),
    side = o.map(i => E.x[i] * c(yaw) - E.y[i] * q(yaw)),
    up = vec.cross(side, X);
  frameTo(f, handFrame(o.map(i => E.p[i] - E.z[i] * far - X[i] * 0.09), X, o.map(i => up[i] * c(roll) + side[i] * q(roll))));
  handParts(h.frames, f, s, F.curl, F.thumb);
  frameTo(h.frames.fore, handFrame(o.map(i => f.p[i] - f.x[i] * ARM.fore), f.x, f.y));
  for (const t of [-1, 1]) for (const m of HANDS.arms[t].list) (m.hidden = t !== s || m.name.includes("up:") || (m.wear && m.wear !== HANDS.wear) || (m.shape && m.shape !== form)) || handEyeMat(m.frame, E, m.mat);
  for (const m of SELF.all) m.hidden = true;
  for (const m of PLACE.movers) if (m.name.startsWith("gun:")) m.hidden = true;
  drawFrame(cam, time);
}
const VIEWS = [[0, 0, 0.35], [0, Math.PI, -0.35], [0, 1.4, 0.2], [0, -1.4, 0.2]];
const HOLDS = {
  look: "H.row(14, 1.5, 0, 0)",
  down: "H.row(14, 1.5, 0, -1.0)",
  run: "H.row(14, 1.5, 0, 0); bodyPlace(16, 1.2, 0); PLAYTEST.hold('KeyW ShiftLeft'); PLAYTEST.step(1.33)",
  door: "H.row(14, 1.5, 0, 0); H.use(q => q.door && q.door === PLACE.story.doorCell, 0.55)",
lift: "H.row(14, 1.5, 0, 0); H.use(q => q.touch && val(q.touch).form === 'press', .62)",
  cuff: "H.row(14, 1.5, 0, 0); (() => { const L = PLACE.story.locker; bodyPlace(L.at[0] + L.n[0] * .8, L.at[2] + L.n[2] * .8, 0); questCuff(); PLAYTEST.step(1.05) })()",
  dress: "H.row(14, 1.5, 0, 0); HANDS.wear = 'night'; (() => { const L = PLACE.story.locker; bodyPlace(L.at[0] + L.n[0] * .8, L.at[2] + L.n[2] * .8, 0); const u = PLACE.uses.find(q => q.touch && val(q.touch).lookFor === 1.8); H.use(q => q === u, .62) })()",
  cells: "H.row(14, 1.5, 0, 0); (() => { bodyPlace(14, 1.5, 0); const at = [14.62, 1.06, 1.6]; const m = new Mover('cell', roomAt(14, 1.4, 1.5), at); PLACE.movers.push(m); for (let i = 0; i < 5; i++) { m.box(-.05 + i * .02, -.02, -.03, -.034 + i * .02, .0, .03, [.4,.38,.36]); m.box(-.05 + i * .02, -.013, -.031, -.034 + i * .02, -.006, .031, [.3,.8,.8], {glow:.5}); } PLAYTEST.look(...at); handTouch(1, { at, n: [0, 1, 0], form: 'take' }, .3); PLAYTEST.step(.4); handsGrab(1, m); handTouch(1, { at: () => vec.add(USE_CAM.eye, [.46, -.2, .1]), n: [0, 1, 0], form: 'take' }, .3); PLAYTEST.step(.5) })()",
  cup: "H.row(14, 1.5, 0, 0); (() => { bodyPlace(14, 1.5, 0); const at = [14.55, 1.2, 1.68]; const m = new Mover('cup', roomAt(14, 1.4, 1.5), at); PLACE.movers.push(m); disc((...a) => m.box(...a), 0, 0, .036, -.09, 0, [.3,.32,.36], {}); BODY.pitch = -.45; handTouch(1, { at: [at[0], at[1], at[2]], n: [0, 1, 0], form: 'take' }, .3); PLAYTEST.step(.5) })()",
  cards: "PLAYING = true; HUD.menu = null; if (PLACE.id !== 'bar') placeStart('bar'); HANDS.wear = 'day'; PLAYTEST.step(.2); cardsSit(8); PLAYTEST.step(14)",
  stick: "PLAYING = true; HUD.menu = null; placeStart('ship'); HANDS.wear = 'day'; PLAYTEST.step(.2); helmSit(true); PLAYTEST.step(1); HELM.aim[1] = -.5; PLAYTEST.step(.2)",
  tack: "H.gun('tack')",
  tackrun: "H.gun('tack', { run: true })",
  tackload: "H.gun('tack', { reload: .7 })",
  maul: "H.gun('maul')",
  maulload: "H.gun('maul', { reload: .72 })",
  gate: "H.gun('gate')",
  gateload: "H.gun('gate', { reload: .6 })",
  needle: "H.gun('needle')",
  needleload: "H.gun('needle', { reload: .62 })",
  iron: "H.row(14, 1.5, 0, 0); gearGive('hook', 1); gearShow('hook'); PLAYTEST.step(1)",
  dodge: "H.gun('tack'); PLAYTEST.hold('KeyD'); PLAYTEST.step(.02); fightKey('KeyQ'); PLAYTEST.step(.12)",
  crouch: "H.gun('tack'); PLAYTEST.hold('KeyC'); PLAYTEST.step(.6)",
};
const SHEET = "down door lift cuff cells cup cards stick tack maul gate needleload".split(" ");
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  p.on("pageerror", e => console.log("ERR", e.message));
  p.on("console", m => m.type() === "error" && console.log(m.text().slice(0, 300)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + page);
  await p.evaluate(kit);
  fs.mkdirSync(OUT, { recursive: true });
  await p.evaluate(`window.bench = ${bench}`);
  const jobs = forms ? (forms === "all" ? "rest fist loose hook press flat take offer round grip" : forms).split(/[ ,]/).flatMap(f => VIEWS.map((v, i) => [f + i, `PLACE.id === 'arena' || (H.gun('tack'), bodyPlace(4, 8.2, 0.5), PLAYTEST.step(0.1)); bench('${f}', ${f === "round" ? -1 : 1}, ${v}); H.no = 1`])) : reload ? [...Array(10)].map((_, i) => [reload + i, `H.gun('${reload}', { reload: ${(i + 0.5) / 10} })`]) : (only ? only.split(",") : SHEET).map(n => [n, HOLDS[n]]),
    pics = [];
  for (const [n, code] of jobs) {
    try {
      const [url, said, dbg] = await p.evaluate(code => {
        (0, eval)(code);
        document.getElementById("start").hidden = true;
        H.no ? (H.no = 0) : ((c, w) => (handsPlace(c), w && w(c), drawFrame(c, time)))(bodyCam(1), typeof wristPlace === "function" && wristPlace);
        const url = cv.toDataURL("image/png"),
          said = [-1, 1].map(s => {
            const h = HANDS.arms[s],
              f = h.frames.fore.x,
              x = h.last.f.x;
            return Math.round(Math.acos(Math.min(1, f[0] * x[0] + f[1] * x[1] + f[2] * x[2])) * 57.3);
          });
        return [url, said, window.DBG ? JSON.stringify((0, eval)(DBG)) : ""];
      }, code);
      const buf = Buffer.from(url.split(",")[1], "base64");
      pics.push([n, url]);
      if (big || n === only) fs.writeFileSync(`${OUT}/${n}.png`, buf);
      console.log(n.padEnd(10), "wrists bent: left", said[0], "right", said[1], dbg);
    } catch (e) {
      console.log(n, "FAILED", e.message.slice(0, 400));
    }
  }
  // the sheet: four across
  const cols = forms ? 8 : pics.length > 6 ? 4 : Math.min(3, pics.length),
    rows = Math.ceil(pics.length / cols);
  const q = await b.newPage({ viewport: { width: 1600, height: 900 } });
  await q.setContent(`<body style="margin:0;background:#000;display:grid;grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr);gap:4px;height:100vh">${pics.map(([n, u]) => `<div style="position:relative;overflow:hidden;min-height:0"><img src="${u}" style="width:100%;height:100%;object-fit:cover;${forms ? 'transform:scale(2.1);' : ''}image-rendering:pixelated"><b style="position:absolute;left:6px;top:4px;color:#fff;font:14px sans-serif">${n}</b></div>`).join("")}</body>`);
  await q.waitForTimeout(300);
  await q.screenshot({ path: `${OUT}/${forms ? "forms" : reload ? "reload-" + reload : only ? "some" : "sheet"}.png` });
  await b.close();
})();
