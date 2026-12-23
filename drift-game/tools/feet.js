// Feet that stay put (ANIMATION.md): walks one of each kind of body and measures, on the models as they're drawn, how far a
// planted boot slides on the floor during each footfall, and the biggest move of a boot from one frame to the next.
//   node tools/feet.js [KIND ...]        kinds: guardWalk guardSearch guardRun person lifeNear lifeFar cloak cutWalk cutRun
//                                        youWalk youRun youCrouch   (default: all)
//   --sheet [--out DIR]                  side and front strips of each (12 frames on a ruled floor, a mark every 0.1 cell) of a
//                                        steady footfall pair, the start and the stop (DIR, default /tmp/feet)
//   --game DIR                           another copy of the game (to compare before and after)
//   --seq KIND --out DIR                 every frame (60 a second) of one walker's start, walk and stop as PNGs
// Steady: the boot is planted while the body moves at its full speed. Start/stop: while it speeds up, slows or stands.
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");
const { labRender } = require("./lab.js");
const args = process.argv.slice(2);
const flag = k => args.includes(k) && args.splice(args.indexOf(k), 1).length > 0;
const value = (k, d) => (args.includes(k) ? args.splice(args.indexOf(k), 2)[1] : d);
const sheet = flag("--sheet"),
  seq = value("--seq", null),
  OUT = value("--out", "/tmp/feet"),
  GAME = value("--game", path.resolve(__dirname, ".."));

// ---- in the game's page ----
// the walkers: each sets itself up and returns { tick(dt): the body drawn this frame, speed(): how fast it is going, full }
function walkers() {
  const DT = 1 / 60;
  const X0 = 14,
    Y0 = 20.5; // a long clear lane of the training deck
  const clear = () => {
    resetRoom(0);
    for (const e of ENEMIES) e.dead = true;
    PROPS.length = 0;
  };
  const speedOf = () => {
    let px = null,
      py = null;
    return b => {
      const v = px === null ? 0 : Math.hypot(b.x - px, b.y - py) / DT;
      px = b.x;
      py = b.y;
      return v;
    };
  };
  // someone steered along the deck: they stand a moment, walk `far` cells and stand again
  const steered = (e, sp, far, body) => {
    const x0 = X0,
      y0 = Y0;
    Object.assign(e, { x: x0, y: y0, fa: 0, vx: 0, vy: 0, ph: 0, dead: false, path: null, pat: null });
    Object.assign(P, { x: x0, y: y0 - 4 });
    let t = 0,
      there = false;
    return {
      full: sp,
      tick: () => {
        t += DT;
        if (t < 0.5 || there) brake(e, DT);
        else there = steer(e, x0 + far, y0, sp, DT);
        CX = e.x;
        CY = e.y - 2;
        return body(e);
      },
      at: () => [e.x, e.y],
    };
  };
  const guard = sp => () => {
    clear();
    const e = ENEMIES[0];
    Object.assign(e, { aggro: false, st: "idle", duties: null, task: "walk", react: null });
    return steered(e, sp, sp > 2 ? 7 : sp > 1 ? 4 : 3, enemyBody);
  };
  const person = () => {
    clear();
    const p = PEOPLE[0] || addPerson({ id: "feet", name: "Feet", look: { suit: 7 } }, { x: X0, y: Y0, fa: 0 });
    Object.assign(p, { act: "walk", state: "calm", hidden: false, react: null });
    return steered(p, PPL.walk, 3, q =>
      typeof personBody === "function"
        ? personBody(q)
        : { m: bodyPose(q.vox, q.ph, q.mv, false, 0, null).m, x: q.x, y: q.y, fa: q.fa, oz: 0, lean: [q.vx * 0.04, q.vy * 0.04] },
    );
  };
  // a scene's walker: mode: "near" (acted, a level's life), "far" (life too far off to act), "cut" (a cutscene)
  const scene =
    (mode, speed, look, how = "walk") =>
    () => {
      clear();
      const far = speed > 2 ? 7 : speed > 1 ? 4 : 3;
      addScene(
        `scene feet-walk "feet"\ncast a = ${look} at ${X0} ${Y0} face E name "A"\nhide guards\nhide people\n` +
          `0.6 a ${how} to ${X0 + far} ${Y0} speed ${speed}\n${(1.8 + far / speed).toFixed(1)} end\n`,
      );
      const sc = compileScene("feet-walk");
      if (mode !== "cut") {
        sc.life = true;
        sc.rate = 12;
      }
      Object.assign(P, { x: X0 + far / 2, y: mode === "far" ? 2 : Y0 - 2 });
      let t = 0;
      return {
        full: speed,
        tick: () => {
          t += DT;
          sc.act = null;
          CX = X0 + far / 2;
          CY = Y0 - 2;
          const s = actorAt(sc, "a", t),
            b = castBody(sc, "a", s, t);
          return b;
        },
      };
    };
  // you, seen from outside, with the keys held by the tool
  const you = keys => () => {
    clear();
    Object.assign(P, { x: X0, y: Y0, a: 0, vx: 0, vy: 0, step: 0 });
    TPV = true;
    return {
      full: null,
      keys,
      tick: () => {
        updWalk(DT);
        mdx = mdy = 0;
        P.a = 0;
        CX = P.x;
        CY = P.y - 2;
        return playerBody();
      },
    };
  };
  const runner = "runner";
  const cloak = AMBUSH_MAN.slice(5);
  return {
    guardWalk: guard(AI.walk),
    guardSearch: guard(AI.search),
    guardRun: guard(AI.run),
    person,
    lifeNear: scene("near", 0.78, `look ${cloak.replace(/,'cowl':15/, "")}`),
    lifeFar: scene("far", 0.78, `look ${cloak.replace(/,'cowl':15/, "")}`),
    cloak: scene("near", 1, `look ${cloak}`),
    cutWalk: scene("cut", 1.3, `look ${cloak.replace(/,'cowl':15/, "")}`),
    cutRun: scene("cut", 2.4, `look ${cloak.replace(/,'cowl':15/, "")}`, "run"),
    youWalk: you(["KeyW"]),
    youRun: you(["KeyW", "ShiftLeft"]),
    youCrouch: you(["KeyW", "KeyC"]),
  };
}
// the boots of a drawn body: for each, its ankle in the world and the point that would be under it if it stood flat
function boots(b) {
  const L = b.m.limbs;
  return L.legs.map((leg, k) => {
    const [y, z] = [leg[2][1], leg[2][2]],
      t = L.toes ? L.toes[k] : 0,
      c = Math.cos(t),
      s = Math.sin(t),
      // a pitched boot stands on its heel or the ball of its foot: back to where a flat one would be (03-voxels gaitFoot)
      fy = !L.toes ? y : t >= 0 ? y + 1.6 - 1.6 * c + 1.2 * s : y - 3 + 3 * c + 1.2 * s,
      fz = !L.toes ? z : t >= 0 ? z - 1.6 * s - 1.2 * c + 1.2 : z + 3 * s - 1.2 * c + 1.2,
      at = planPoint(b, [leg[2][0] - 11.5, fy - 11, fz]),
      ank = planPoint(b, [leg[2][0] - 11.5, y - 11, z]);
    return { x: at[0], y: at[1], ankle: ank, down: fz < 2.75 }; // on the floor: within a quarter voxel (1 cm) of where a flat sole stands
  });
}
// ---- outside ----
const KINDS = [
  "guardWalk",
  "guardSearch",
  "guardRun",
  "person",
  "lifeNear",
  "lifeFar",
  "cloak",
  "cutWalk",
  "cutRun",
  "youWalk",
  "youRun",
  "youCrouch",
];
// open the game with the tool's functions in it
async function open(browser, game) {
  const pg = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errs = [];
  pg.on("pageerror", e => errs.push(e.message));
  // the game's own loop is stopped: only the tool steps it (else it runs on between two calls, a jump no player would see)
  await pg.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await pg.goto("file://" + game + "/index.html");
  await pg.waitForTimeout(700);
  await pg.addScriptTag({ content: [walkers, boots, labRender].map(String).join("\n") });
  return { pg, errs };
}
// run one walker: its frames' boots, how fast it went and how far a planted boot moved
async function walk(pg, name, keep) {
  const keys = name.startsWith("you")
    ? name === "youRun"
      ? ["ShiftLeft", "KeyW"]
      : name === "youCrouch"
        ? ["KeyC", "KeyW"]
        : ["KeyW"]
    : [];
  await pg.evaluate(n => {
    TIME = Math.ceil(TIME) + 10;
    window.__W = walkers()[n]();
    window.__F = [];
  }, name);
  const step = sec =>
    pg.evaluate(
      ([sec, keep]) => {
        for (let i = 0; i < sec * 60; i++) {
          TIME += 1 / 60;
          FDT = 1 / 60;
          const b = __W.tick(1 / 60);
          __F.push({
            boots: boots(b),
            x: b.x,
            y: b.y,
            fa: b.fa,
            g: [P.x, P.y],
            keep: keep ? { m: b.m, x: b.x, y: b.y, fa: b.fa, oz: b.oz, lean: b.lean } : null,
          });
        }
      },
      [sec, keep],
    );
  if (keys.length) {
    await step(0.4);
    for (const k of keys) await pg.keyboard.down(k);
    await step(name === "youRun" ? 2.2 : 2.6);
    for (const k of keys) await pg.keyboard.up(k);
    await step(1);
  } else await step(name === "guardRun" || name === "cutRun" ? 4.6 : name.startsWith("cut") || name === "guardSearch" ? 5 : 6);
  return pg.evaluate(() => {
    const F = __F,
      CM = 330,
      v = F.map((f, i) => {
        const j = Math.max(0, i - 12),
          k = Math.min(F.length - 1, i + 12);
        return (Math.hypot(F[k].x - F[j].x, F[k].y - F[j].y) / Math.max(1, k - j)) * 60;
      }),
      sorted = [...v].sort((a, b) => a - b),
      top = sorted[Math.floor(sorted.length * 0.8)],
      // steady: at full speed, and for a third of a second either side
      steady = v.map((_, i) => i >= 15 && v.slice(i - 15, i + 15).every(x => x > top * 0.75)),
      moving = v.map(x => x > 0.03);
    const out = { speed: +top.toFixed(2), steady: 0, ends: 0, jump: 0, falls: 0, dist: 0 };
    for (const k of [0, 1]) {
      let run = null;
      const close = () => {
        if (!run) return;
        let worst = 0;
        for (const p of run.pts) for (const q of run.pts) worst = Math.max(worst, Math.hypot(p.x - q.x, p.y - q.y));
        if (worst * CM > 6)
          (window.__bad = window.__bad || []).push([run.k, run.from, run.pts.length, +(worst * CM).toFixed(1)].join(" "));
        const key = run.pts.every(p => p.steady) ? "steady" : "ends";
        out[key] = Math.max(out[key], +(worst * CM).toFixed(1));
        if (key === "steady" && run.pts.length > 3) out.falls++;
        run = null;
      };
      F.forEach((f, i) => {
        const b = f.boots[k];
        if (b.down) {
          run = run || { pts: [], k, from: i };
          run.pts.push({ x: b.x, y: b.y, steady: steady[i] });
        } else close();
        if (i) {
          const a = F[i - 1].boots[k].ankle;
          out.jump = Math.max(out.jump, +(Math.hypot(b.ankle[0] - a[0], b.ankle[1] - a[1], b.ankle[2] - a[2]) * CM).toFixed(1));
        }
      });
      close();
    }
    window.__steady = steady;
    window.__moving = moving;
    if (!out.falls) out.steady = NaN; // (nothing measured is not a pass)
    return out;
  });
}
// strips of a recorded walk, side on and from the front, on a ruled floor: rows of [label, frame numbers]
function strips(label) {
  const F = __F,
    first = __moving.indexOf(true),
    stop = __moving.lastIndexOf(true),
    mid = __steady.indexOf(true),
    every = (from, n, gap) => Array.from({ length: n }, (_, i) => Math.max(0, Math.min(F.length - 1, from + i * gap))),
    cyc = Math.max(1, Math.round(60 / 22)),
    rows = [
      ["steady", every(mid + 6, 12, cyc)],
      ["start", every(first - 4, 12, 3)],
      ["stop", every(stop - 24, 12, 4)],
    ],
    w = 150,
    h = 200,
    px = 220,
    cv = document.createElement("canvas");
  cv.width = w * 12;
  cv.height = h * rows.length * 2;
  const ctx = cv.getContext("2d");
  const jobs = [];
  rows.forEach(([what, list], r) => {
    const fa = F[list[0]].fa;
    for (const front of [0, 1])
      list.forEach((i, c) => {
        const f = F[i],
          yaw = front ? fa + Math.PI : fa + Math.PI / 2,
          // (the camera goes with the body; the floor's marks stay where they are in the world, so a planted boot keeps its mark)
          at = [f.x, f.y, 0.27],
          url = labRender([{ b: f.keep }], { yaw, pitch: 0.08, at, px, w, h }),
          img = new Image();
        jobs.push(
          new Promise(done => {
            img.onload = () => {
              const y = (r * 2 + front) * h,
                x = c * w;
              ctx.drawImage(img, x, y);
              const floor = y + h / 2 + 0.27 * px * Math.cos(0.08);
              ctx.strokeStyle = "#8a8f9c";
              ctx.fillStyle = "#c9ced9";
              ctx.fillRect(x, floor, w, 1);
              if (!front) {
                // a mark every 0.1 cell of world floor along the walk
                const along = f.x * Math.cos(fa) + f.y * Math.sin(fa),
                  dir = Math.sign(-Math.sin(yaw) * Math.cos(fa) + Math.cos(yaw) * Math.sin(fa));
                for (let k = Math.floor(along * 10) - 4; k <= along * 10 + 4; k++)
                  ctx.fillRect(x + w / 2 + dir * (k / 10 - along) * px, floor, 1, k % 5 ? 6 : 12);
              }
              ctx.fillStyle = "#e0c060";
              ctx.fillText(c ? (i / 60).toFixed(2) : `${label} ${what} ${front ? "front" : "side"}`, x + 3, y + 11);
              done();
            };
            img.src = url;
          }),
        );
      });
  });
  return Promise.all(jobs).then(() => cv.toDataURL("image/png"));
}
// the limits, cm a footfall, for anyone but you: at a steady pace, and starting or stopping
const LIMIT = 0.13;
// a compact run for smoke: every kind of walker against the limits (yours: under a fifth of the ground a footfall covers)
async function feetCheck(browser) {
  const { pg, errs } = await open(browser, path.resolve(__dirname, ".."));
  const out = {},
    bad = [];
  for (const n of ["guardWalk", "guardSearch", "guardRun", "person", "lifeNear", "cloak", "cutWalk", "youWalk", "youRun"]) {
    const r = await walk(pg, n, false),
      stride = await pg.evaluate(v => strideAt(gaitKind(v, v, 0, false, 0, "walk"), v) * 330, r.speed);
    out[n] = [r.steady, r.ends];
    const ok = n.startsWith("you") ? r.steady < 0.2 * stride : Math.max(r.steady, r.ends) <= LIMIT * stride;
    if (!ok) bad.push(n);
  }
  await pg.close();
  return { ok: !bad.length && !errs.length, bad, errs, out };
}
module.exports = { feetCheck };
if (require.main === module) main();
async function main() {
  const browser = await chromium.launch();
  const names = args.length ? args : seq ? [seq] : KINDS;
  const { pg, errs } = await open(browser, path.resolve(GAME));
  if (sheet || seq) fs.mkdirSync(OUT, { recursive: true });
  const png = (file, url) => fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
  console.log("walker        cells/s   planted slide, cm: steady  start/stop   biggest boot move a frame, cm");
  for (const n of names) {
    const r = await walk(pg, n, sheet || !!seq);
    console.log(
      `${n.padEnd(13)} ${String(r.speed).padStart(5)}   ${String(r.steady).padStart(24)}  ${String(r.ends).padStart(10)}   ${String(r.jump).padStart(8)}`,
    );
    if (sheet) png(`${OUT}/${n}.png`, await pg.evaluate(`(${strips})(${JSON.stringify(n)})`));
    if (seq) {
      const count = await pg.evaluate(() => __F.length);
      for (let i = 0; i < count; i += 1) {
        const url = await pg.evaluate(i => {
          const f = __F[i];
          return labRender([{ b: f.keep }], {
            yaw: f.fa + Math.PI / 2,
            pitch: 0.1,
            at: [f.x, f.y, 0.27],
            px: 500,
            w: 320,
            h: 360,
          });
        }, i);
        png(`${OUT}/${n}-${String(i).padStart(3, "0")}.png`, url);
      }
    }
  }
  if (errs.length) console.log("page errors:\n  " + errs.join("\n  "));
  await browser.close();
}
