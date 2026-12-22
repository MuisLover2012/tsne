// Pose sheets: your own body in third person through each move (wall run, wall grab, slide, dodge, crouch run, ...),
// frame by frame from a few camera angles, to check the animation and look for clipping.
//   node tools/poses.js [move ...] [--out DIR]     moves: wallrun hang slide run crun carry carryrun carrycrouch drag dragcrouch shield choke bandage dodge jump vault (default: all)
//   node tools/poses.js [move ...] --bright [--out DIR]        the same moves, evenly lit and close (tools/lab.js): your
//                                                  right side, left side, front, back and three-quarter; your body and
//                                                  whoever you hold, nothing else
//   node tools/poses.js --plain [--out DIR]        every gait and move's frames, evenly lit, side and front, one column a frame
//                                                  (DIR/plain-*.png; the guards' and people's acts, 13t, in
//                                                  plain-*-acts-*.png), and the numbers: how far a planted foot slides and
//                                                  the biggest jump of a joint from one frame to the next
// Writes DIR/<move>.png (default /tmp/poses): one row per camera angle, one column per moment.
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const { clipOf } = require("./clip.js");
const { labRender } = require("./lab.js");
const args = process.argv.slice(2);
const plain = args.includes("--plain") && args.splice(args.indexOf("--plain"), 1);
const bright = args.includes("--bright") && args.splice(args.indexOf("--bright"), 1);
const oi = args.indexOf("--out");
const OUT = oi >= 0 ? args.splice(oi, 2)[1] : "/tmp/poses";
// each move: where you start, what is held, how long, and how many moments to show
const MOVES = {
  wallrun: { at: [15, 1.35, 0], v: [3.7, 0], jz: 0.2, jv: 1, keys: ["ShiftLeft", "KeyW"], skip: 0.1, len: 0.34, n: 6 },
  hang: { at: [18, 1.6, -Math.PI / 2], v: [0, -2], jz: 0.4, jv: 0.5, keys: ["KeyW"], skip: 0.3, len: 1.2, n: 4 },
  slide: { at: [11, 6, 0], v: [4, 0], keys: ["ShiftLeft", "KeyW"], run: 0.4, press: "KeyC", len: 0.84, n: 8 },
  run: { at: [11, 6, 0], v: [3, 0], keys: ["ShiftLeft", "KeyW"], skip: 0.3, len: 0.5, n: 8 },
  crun: { at: [11, 6, 0], v: [3, 0], keys: ["ShiftLeft", "KeyW", "KeyC"], skip: 0.4, len: 0.5, n: 8 },
  carry: { at: [20, 6, 0], v: [0, 0], keys: ["KeyW"], setup: "carry", skip: 0.3, len: 0.5, n: 4 },
  carryrun: { at: [20, 6, 0], v: [0, 0], keys: ["KeyW", "ShiftLeft", "KeyC"], setup: "carry", skip: 0.4, len: 0.4, n: 4 },
  shield: { at: [20, 6, 0], v: [0, 0], keys: ["KeyW"], setup: "shield", skip: 0.4, len: 0.5, n: 4 },
  drag: { at: [18, 6, 0], v: [0, 0], keys: ["KeyW"], setup: "drag", skip: 0.6, len: 0.5, n: 4 },
  carrycrouch: { at: [20, 6, 0], v: [0, 0], keys: ["KeyW", "KeyC"], setup: "carry", skip: 0.6, len: 0.5, n: 4 },
  dragcrouch: { at: [18, 6, 0], v: [0, 0], keys: ["KeyW", "KeyC"], setup: "drag", skip: 0.8, len: 0.5, n: 4 },
  choke: { at: [20, 6, 0], v: [0, 0], keys: [], setup: "choke", skip: 0.3, len: 1.2, n: 4 },
  bandage: { at: [20, 6, 0], v: [0, 0], keys: [], setup: "bandage", skip: 0.2, len: 0.6, n: 4 },
  dodge: { at: [20, 6, 0], v: [0, 0], keys: [], setup: "dodge", len: 0.2, n: 4 },
  jump: { at: [11, 6, 0], v: [3, 0], keys: ["KeyW"], jv: 2.8, jz: 0.01, len: 0.84, n: 8 },
  vault: { at: [3, 6, 0], v: [0, 0], keys: [], setup: "vault", len: 0.48, n: 8 },
};
const ANGLES = { behind: 0, side: -Math.PI / 2, "other side": Math.PI / 2 };
// --bright: the camera's turn round your facing
const LAB_ANGLES = { "right side": -Math.PI / 2, "left side": Math.PI / 2, front: Math.PI, back: 0, "three-quarter": -0.7 };
// the game's speeds (cells a second) and footfalls a cell at them, for how far a planted foot slides: yours (13a MOVE,
// P.step 1.7 a cell), then a guard's (13c AI, stepsPerMetre)
const SPEEDS = {
  you: { walk: 2.1, back: 1.45, run: 3.7, crouch: 1.05, crun: 2.41 },
  guard: { walk: 0.95, back: 1.3, run: 2.6 },
};
// how far each planted foot slides against the deck per cycle of a gait, and the biggest jump of a joint between
// neighbouring frames (runs in the game's page)
function measure([who, speeds]) {
  const v = who === "you" ? PVOX.plain : EV,
    PV = PSY * VS,
    out = [],
    jump = (names, label) => {
      let worst = 0,
        at = "";
      names.forEach((n, i) => {
        const a = poseModel(v, n).limbs,
          b = poseModel(v, names[(i + 1) % names.length]).limbs;
        for (const part of ["legs", "arms"])
          a[part].forEach((l, k) =>
            l.forEach((p, j) => {
              const d = Math.hypot(...p.map((x, c) => x - b[part][k][j][c]));
              if (d > worst) [worst, at] = [d, `${n}>${names[(i + 1) % names.length]} ${part}${k} joint ${j}`];
            }),
          );
      });
      out.push(`${who} ${label}: biggest joint jump ${worst.toFixed(1)} plan voxels (${at})`);
    };
  for (const [kind, sp] of Object.entries(speeds)) {
    const G = GAITS[kind],
      perCell = who === "you" ? 1.7 : stepsPerMetre(sp),
      travel = 2 / perCell, // cells a cycle
      slid = [0, 1].map(k => {
        // the planted frames of this leg, in the order they happen (backwards: the cycle reversed)
        const lead = k ? 6 : 0,
          on = [];
        for (let i = 0; i < 12; i++) if (((i + lead) % 12) / 12 < G.stance - 1e-6) on.push(i);
        on.sort((a, b) => ((a + lead) % 12) - ((b + lead) % 12));
        if (kind === "back") on.reverse();
        const way = kind === "back" ? -1 : 1,
          world = (i, n) => (way * travel * n) / 12 + (poseModel(v, kind + i).limbs.legs[k][2][1] - 11) * PV;
        return Math.abs(world(on[on.length - 1], on.length - 1) - world(on[0], 0));
      });
    out.push(
      `${who} ${kind} at ${sp}/s: a planted foot slides ${(slid[0] + slid[1]).toFixed(2)} cells a cycle of ${travel.toFixed(2)} cells travelled`,
    );
    jump(gaitNames(kind), kind);
  }
  jump(gaitNames("side", 8), "side-step");
  if (who === "you")
    jump(
      HANG_CYCLE.map(n => (n === "hang" ? n : n + "+hang")),
      "hang",
    );
  return out;
}
// the plain sheets: every cycle and phase, side and front, one column a frame, time from left to right (runs in the page)
function plainRows(who) {
  const you = who === "you",
    v = you ? PVOX.plain : EV,
    armed = you ? PVOX.armed : EV,
    n3 = d => gaitNames("dodge" + d, 3),
    gaits = [
      ["walk", v, gaitNames("walk")],
      ["walk, gun up", armed, gaitNames("walkAim")],
      ["run", armed, gaitNames("run")],
      ["backwards, gun up", armed, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => poseName(i / 6, true, true, 0, "back")[0])],
      ["crouch walk", v, gaitNames("crouch")],
      ["crouch walk, gun up", armed, gaitNames("crouchAim")],
      ["crouch run", v, gaitNames("crun")],
      ["side-step", armed, gaitNames("side", 8)],
    ],
    moves = [
      ["still: idle, half, crouch, aim", v, ["idle", "half", "crouch", "aim", "halfAim", "crouchAim"]],
      ["slide: down, along, up", v, ["slideDown", "slide", "slideUp"]],
      ...(you
        ? [
            ["jump: push, tuck, reach, land, hard landing", v, ["jumpPush", "jump", "jumpReach", "land", "landDeep"]],
            ["vault: reach, plant, over, land", v, ["vaultReach", "vaultPlant", "vaultOver", "vaultLand"]],
            ["dodge right, left", armed, [...n3("R"), ...n3("L")]],
            ["dodge forward, back", armed, [...n3("F"), ...n3("B")]],
            ["hang", v, ["hang", "hang1+hang", "hang2+hang"]],
          ]
        : []),
    ];
  const sheet = rows =>
    rows.flatMap(([label, set, names]) =>
      [
        ["side", Math.PI / 2],
        ["front", Math.PI],
      ].map(([view, yaw]) => {
        const items = names.map((n, i) => {
          const off = (i - (names.length - 1) / 2) * 0.8,
            side = view === "side";
          return { b: { m: poseModel(set, n), x: side ? -off : 0, y: side ? 0 : -off, fa: 0, oz: 0, lean: [0, 0] } };
        });
        return {
          label: `${who}: ${label} (${view})`,
          url: labRender(items, { yaw, pitch: 0.1, at: [0, 0, 0.42], px: 210, w: Math.round(names.length * 0.8 * 210), h: 220 }),
        };
      }),
    );
  return { gaits: sheet(gaits), moves: sheet(moves) };
}
// the acts of guards and the market's people (13t), one row a view: the bodies of each act in the order it plays them
function actRows([who, names]) {
  const v = who === "guard" ? EV : PEOPLE.find(p => p.id === who).vox;
  v.acts = v.acts || Object.create(null);
  return names.flatMap(name => {
    const ids = ACTS[name].ids,
      models = ids.map(id => v.acts[id] || makePose(v, id));
    return [
      ["side", Math.PI / 2],
      ["front", Math.PI],
    ].map(([view, yaw]) => {
      const items = models.map((m, i) => {
        const off = (i - (ids.length - 1) / 2) * 0.8,
          side = view === "side";
        return { b: { m, x: side ? -off : 0, y: side ? 0 : -off, fa: 0, oz: 0, lean: [0, 0] } };
      });
      return {
        label: `${who}: ${name} (${view}): ${ids.join("  ")}`,
        url: labRender(items, { yaw, pitch: 0.12, at: [0, 0, 0.42], px: 200, w: Math.max(3, ids.length) * 160, h: 210 }),
      };
    });
  });
}
const ACT_SHEETS = {
  "guard-acts-1": ["guard", ["stand", "watch", "talk", "listen", "console", "inspect", "rest"]],
  "guard-acts-2": ["guard", ["radio", "radioK", "reload", "reloadK", "search", "stepL"]],
  "people-acts-1": ["pell", ["mind", "restock", "sweep", "eat", "buy", "look"]],
  "people-acts-2": ["quay", ["chat", "hear", "watchFolk", "cower", "surrender", "pstepL"]],
};
// this moment evenly lit, from a camera turned `turn` round your facing: you and whoever you hold (runs in the game's page)
function labShot(turn) {
  const me = GRAB.on ? struggleBody() : playerBody(),
    e = INF.carried || P.drag || (JG.shield && JG.shield.e) || (GRAB.on && GRAB.e),
    items = [{ b: me }];
  if (e) items.push({ b: enemyBody(e) });
  const back = e && P.drag === e && !P.carry ? 0.45 : 0, // a dragged body trails behind you: look between you
    at = [P.x - Math.cos(me.fa) * back, P.y - Math.sin(me.fa) * back, 0.45];
  return labRender(items, { yaw: me.fa + turn, pitch: 0.1, at, px: 300, w: 440, h: 320 });
}
// how many of your body's voxels are inside any cover right now (runs in the game's page)
function inCover() {
  const b = playerBody(),
    m = b.m,
    { ax, ay, az, o } = voxAxes(m, b.x, b.y, b.fa, b.oz, b.lean),
    LX = m.X + 1,
    LY = m.Y + 1;
  let n = 0;
  for (const i of m.used || usedOf(m)) {
    const x = i % LX,
      r = (i / LX) | 0,
      y = r % LY,
      z = (r / LY) | 0,
      [wx, wy, wz] = [0, 1, 2].map(k => o[k] + ax[k] * x + ay[k] * y + az[k] * z);
    if (PROPS.some(p => !p.gone && Math.abs(wx - p.x) < p.hx && Math.abs(wy - p.y) < p.hy && wz < p.h - 0.01)) n++;
  }
  return n;
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on("pageerror", e => console.log("page error:", e.message));
  await pg.addInitScript(() => (window.requestAnimationFrame = () => 0)); // the tool steps the game itself
  await pg.goto("file://" + path.resolve(__dirname, "../index.html"));
  await pg.waitForTimeout(600);
  await pg.addStyleTag({ content: ".ui { display: none !important; }" });
  await pg.evaluate(`window.clipOf = ${clipOf}; window.labRender = ${labRender}`);
  if (plain) {
    const sp = await b.newPage({ viewport: { width: 400, height: 300 } });
    for (const who of ["guard", "you"]) {
      const sheets = await pg.evaluate(plainRows, who);
      for (const [name, rows] of Object.entries(sheets)) {
        await sp.setContent(
          `<body style="margin:5px;background:#111;color:#ccc;font:13px monospace">` +
            rows.map(r => `<div>${r.label}</div><img style="display:block" src="${r.url}">`).join(""),
        );
        const file = path.join(OUT, `plain-${who}-${name}.png`);
        await sp.screenshot({ path: file, fullPage: true });
        console.log("wrote", file);
      }
      for (const line of await pg.evaluate(measure, [who, SPEEDS[who]])) console.log(" ", line);
    }
    for (const [name, what] of Object.entries(ACT_SHEETS)) {
      const rows = await pg.evaluate(actRows, what);
      await sp.setContent(
        `<body style="margin:5px;background:#111;color:#ccc;font:13px monospace">` +
          rows.map(r => `<div>${r.label}</div><img style="display:block" src="${r.url}">`).join(""),
      );
      const file = path.join(OUT, `plain-${name}.png`);
      await sp.screenshot({ path: file, fullPage: true });
      console.log("wrote", file);
    }
    return b.close();
  }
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
      SK.perk.ram = 0; // no charging through the crates in the lane
      applySkills();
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
      } else if (M.setup === "vault") {
        // the first cover in the room you can vault, stood in front of
        const spot = () => {
          for (const p of PROPS)
            if (p.h > 0.2 && p.h <= MOVE.vaultH)
              for (let q = 0; q < 4; q++) {
                P.a = (q * Math.PI) / 2;
                [P.x, P.y] = [p.x - Math.cos(P.a) * (p.hx + 0.3), p.y - Math.sin(P.a) * (p.hy + 0.3)];
                const to = spotFree(P.x, P.y, MOVE.r) && vaultSpot();
                if (to) return to;
              }
        };
        const to = spot();
        P.bodyA = P.a;
        startVault(to);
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
    for (const [label, turn] of Object.entries(bright ? LAB_ANGLES : ANGLES)) {
      await pg.evaluate(([M, armed]) => begin(M, armed), [M, false]);
      if (M.run) await pg.evaluate(([t, k]) => step(t, k), [M.run, M.keys]);
      const held = M.press ? [...M.keys, M.press] : M.keys;
      if (M.skip) await pg.evaluate(([t, k]) => step(t, k), [M.skip, held]);
      const row = [];
      for (let i = 0; i < M.n; i++) {
        if (!bright) await pg.evaluate(t => shot(t), turn);
        if (!turn) console.log(" ", name, i, JSON.stringify(await pg.evaluate(() => clipOf())));
        if (!turn && name === "vault") console.log("    voxels inside the cover:", await pg.evaluate(inCover));
        row.push(
          bright
            ? (await pg.evaluate(labShot, turn)).split(",")[1]
            : (await pg.screenshot({ clip: { x: 460, y: 270, width: 360, height: 430 } })).toString("base64"),
        );
        await pg.evaluate(([t, k]) => step(t, k), [M.len / M.n, held]);
      }
      rows.push({ label, row });
    }
    // lay the frames out as one sheet in a second page
    const sp = await b.newPage({
      viewport: { width: (bright ? 442 : 302) * M.n + 20, height: (bright ? 340 : 380) * rows.length + 10 },
    });
    await sp.setContent(
      `<body style="margin:5px;background:#111;color:#ccc;font:12px monospace">` +
        rows
          .map(
            r =>
              `<div>${r.label}</div><div style="display:flex;gap:2px">` +
              r.row.map(s => `<img width=${bright ? 440 : 300} src="data:image/png;base64,${s}">`).join("") +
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
