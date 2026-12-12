// Pose sheets: your own body in third person through each move (wall run, wall grab, slide, dodge, crouch run, ...),
// frame by frame from a few camera angles, to check the animation and look for clipping.
//   node tools/poses.js [move ...] [--out DIR]     moves: wallrun hang slide run crun carry carryrun carrycrouch drag dragcrouch shield choke bandage dodge jump (default: all)
// Writes DIR/<move>.png (default /tmp/poses): one row per camera angle, one column per moment.
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const { clipOf } = require("./clip.js");
const args = process.argv.slice(2);
const oi = args.indexOf("--out");
const OUT = oi >= 0 ? args.splice(oi, 2)[1] : "/tmp/poses";
// each move: where you start, what is held, how long, and how many moments to show
const MOVES = {
  wallrun: { at: [15, 1.35, 0], v: [3.7, 0], jz: 0.2, jv: 1, keys: ["ShiftLeft", "KeyW"], skip: 0.1, len: 0.34, n: 6 },
  hang: { at: [18, 1.6, -Math.PI / 2], v: [0, -2], jz: 0.4, jv: 0.5, keys: ["KeyW"], skip: 0.3, len: 1.2, n: 4 },
  slide: { at: [3, 6, 0], v: [4, 0], keys: ["ShiftLeft", "KeyW"], run: 0.4, press: "KeyC", len: 0.7, n: 6 },
  run: { at: [3, 6, 0], v: [3, 0], keys: ["ShiftLeft", "KeyW"], skip: 0.3, len: 0.5, n: 8 },
  crun: { at: [3, 6, 0], v: [3, 0], keys: ["ShiftLeft", "KeyW", "KeyC"], skip: 0.4, len: 0.5, n: 8 },
  carry: { at: [20, 6, 0], v: [0, 0], keys: ["KeyW"], setup: "carry", skip: 0.3, len: 0.5, n: 4 },
  carryrun: { at: [20, 6, 0], v: [0, 0], keys: ["KeyW", "ShiftLeft", "KeyC"], setup: "carry", skip: 0.4, len: 0.4, n: 4 },
  shield: { at: [20, 6, 0], v: [0, 0], keys: ["KeyW"], setup: "shield", skip: 0.4, len: 0.5, n: 4 },
  drag: { at: [18, 6, 0], v: [0, 0], keys: ["KeyW"], setup: "drag", skip: 0.6, len: 0.5, n: 4 },
  carrycrouch: { at: [20, 6, 0], v: [0, 0], keys: ["KeyW", "KeyC"], setup: "carry", skip: 0.6, len: 0.5, n: 4 },
  dragcrouch: { at: [18, 6, 0], v: [0, 0], keys: ["KeyW", "KeyC"], setup: "drag", skip: 0.8, len: 0.5, n: 4 },
  choke: { at: [20, 6, 0], v: [0, 0], keys: [], setup: "choke", skip: 0.3, len: 1.2, n: 4 },
  bandage: { at: [20, 6, 0], v: [0, 0], keys: [], setup: "bandage", skip: 0.2, len: 0.6, n: 4 },
  dodge: { at: [20, 6, 0], v: [0, 0], keys: [], setup: "dodge", len: 0.2, n: 4 },
  jump: { at: [3, 6, 0], v: [3, 0], keys: ["KeyW"], jv: 2.6, jz: 0.05, len: 0.6, n: 6 },
};
const ANGLES = { behind: 0, side: -Math.PI / 2, "other side": Math.PI / 2 };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on("pageerror", e => console.log("page error:", e.message));
  await pg.addInitScript(() => (window.requestAnimationFrame = () => 0)); // the tool steps the game itself
  await pg.goto("file://" + path.resolve(__dirname, "../index.html"));
  await pg.waitForTimeout(600);
  await pg.addStyleTag({ content: ".ui { display: none !important; }" });
  await pg.evaluate(`window.clipOf = ${clipOf}`);
  await pg.evaluate(() => {
    window.step = (sec, held) => {
      for (let i = 0; i < Math.round(sec * 60); i++) {
        TIME += 1 / 60;
        FDT = 1 / 60;
        for (const k of held) keys[k] = true;
        updWalk(1 / 60);
        mdx = mdy = 0;
      }
    };
    // draw the moment from a camera turned by `turn` around your body (a fixed orbit, so a drawn gun or a held guard
    // doesn't turn the camera with you); it stands in for the talk camera, which the game lets take over the view
    const talk = talkCam;
    window.talkCam = window.struggleCam = cam => {
      const b = GRAB.on ? struggleBody() : playerBody(),
        a = (b ? b.fa : P.a) + Math.PI + turnNow;
      Object.assign(cam, { x: P.x + Math.cos(a) * 1.9, y: P.y + Math.sin(a) * 1.9, a: a + Math.PI, h: 0.85, zm: 1 });
      return 1;
    };
    let turnNow = 0;
    window.shot = turn => {
      turnNow = turn;
      DARK = -4; // well lit, to see the body clearly
      for (let i = 0; i < 3; i++) renderWalk();
      present();
    };
    window.talkCamOff = () => (window.talkCam = talk);
    window.begin = (M, armed) => {
      resetRoom();
      for (const e of ENEMIES) e.dead = true;
      learnAll();
      TPV = true;
      S.armed = armed;
      P.gun = armed ? 1 : 0;
      [P.x, P.y, P.a] = M.at;
      P.bodyA = P.a;
      [P.vx, P.vy] = M.v;
      P.jz = M.jz || 0;
      P.jv = M.jv || 0;
      for (const k in keys) keys[k] = false;
      const e = ENEMIES[0];
      if (M.setup === "carry") {
        Object.assign(e, { x: P.x + 0.3, y: P.y, dieT: 1 });
        runGrab(e);
      } else if (M.setup === "shield") {
        Object.assign(e, { dead: false, hp: 100, x: P.x + 0.5, y: P.y, st: "fight" });
        S.armed = true;
        P.gun = 1;
        shieldGrab(e);
      } else if (M.setup === "drag") {
        Object.assign(e, { x: P.x - 0.4, y: P.y, dieT: 1 });
        toggleDrag(e);
      } else if (M.setup === "choke") {
        Object.assign(e, { dead: false, hp: 100, x: P.x + 0.6, y: P.y, fa: 0, st: "patrol" });
        struggleStart(e, true);
      } else if (M.setup === "bandage") {
        S.hp = 30;
        patchUp();
      } else if (M.setup === "dodge") {
        P.dodgeT = MOVE.dodgeT; // thrown to your right
        P.vy = stat("dodge", MOVE.dodge);
      }
    };
  });
  const names = args.length ? args : Object.keys(MOVES);
  for (const name of names) {
    const M = MOVES[name];
    const rows = [];
    for (const [label, turn] of Object.entries(ANGLES)) {
      await pg.evaluate(([M, armed]) => begin(M, armed), [M, false]);
      if (M.run) await pg.evaluate(([t, k]) => step(t, k), [M.run, M.keys]);
      const held = M.press ? [...M.keys, M.press] : M.keys;
      if (M.skip) await pg.evaluate(([t, k]) => step(t, k), [M.skip, held]);
      const row = [];
      for (let i = 0; i < M.n; i++) {
        await pg.evaluate(t => shot(t), turn);
        if (!turn) console.log(" ", name, i, JSON.stringify(await pg.evaluate(() => clipOf())));
        row.push((await pg.screenshot({ clip: { x: 460, y: 270, width: 360, height: 430 } })).toString("base64"));
        await pg.evaluate(([t, k]) => step(t, k), [M.len / M.n, held]);
      }
      rows.push({ label, row });
    }
    // lay the frames out as one sheet in a second page
    const sp = await b.newPage({ viewport: { width: 302 * M.n + 20, height: 380 * rows.length + 10 } });
    await sp.setContent(
      `<body style="margin:5px;background:#111;color:#ccc;font:12px monospace">` +
        rows
          .map(
            r =>
              `<div>${r.label}</div><div style="display:flex;gap:2px">` +
              r.row.map(s => `<img width=300 src="data:image/png;base64,${s}">`).join("") +
              `</div>`,
          )
          .join("") +
        `</body>`,
    );
    await sp.screenshot({ path: path.join(OUT, name + ".png"), fullPage: true });
    await sp.close();
    console.log("wrote", path.join(OUT, name + ".png"));
  }
  await b.close();
})();
