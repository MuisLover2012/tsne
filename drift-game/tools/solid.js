// Does everything stand on something? Goes through every level and measures, on the models as they're drawn:
//   FLOATS   a prop (or the group of props it touches) that rests on nothing: no floor, wall, roof or other thing within 4 cm
//   GAP      a prop on the floor with air under part of its foot (a rail on steps): how much of the foot, how high
//   SCENE    in a life scene: a set down thing with nothing under it, a hand laid on "a point" that is only air, a seat of air
//   JUMPS    (with SCENE) someone in a life scene who is suddenly somewhere else, or not where they began when their round starts again
//   node tools/solid.js [LEVEL ...]      (default: all)   --json FILE   --scenes only the scenes   --props only the props
// Exit code 1 when anything is off. Kits of the yard levels (`things`) count as something to stand on, by their drawn boxes.
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");
const args = process.argv.slice(2),
  flag = k => args.includes(k) && args.splice(args.indexOf(k), 1).length > 0,
  value = k => (args.includes(k) ? args.splice(args.indexOf(k), 2)[1] : null),
  json = value("--json"),
  only = flag("--scenes") ? "scenes" : flag("--props") ? "props" : "";

// in the game's page: measure the level that is up
function measure(only) {
  const U = 32, // cells of the count per map cell: one voxel of a prop
    NEAR = 1, // touching: next to each other
    CM = 220,
    out = [],
    key = (x, y, z) => ((x + 64) * 4096 + (y + 64)) * 1024 + (z + 300),
    fl = (x, y) => treadAt(x, y),
    wallAt = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || MAP[y | 0][x | 0] !== ".";
  // the voxels of a drawn body, in the count's cells, each with its world place
  const cellsOf = b => {
    const F = rigFrame(b),
      G = F.G,
      base = CUR.fh ? fhAt(b.x, b.y) : 0,
      m = new Map();
    for (let z = 0; z < G.Z; z++)
      for (let y = 0; y < G.Y; y++)
        for (let x = 0; x < G.X; x++) {
          if (G.g[(z * G.Y + y) * G.X + x] === 255) continue;
          const w = frameWorld(F, [x - F.px + 0.5, y - F.py + 0.5, z + 0.5]);
          w[2] += base - F.s / 2; // its underside
          const k = key(Math.floor(w[0] * U), Math.floor(w[1] * U), Math.round(w[2] * U));
          if (!m.has(k)) m.set(k, w);
        }
    return m;
  };
  const items = PROPS.filter(p => p.mm && !p.gone).map(p => ({
    n: p.m,
    x: p.x,
    y: p.y,
    b: { m: p.mm, x: p.x, y: p.y, fa: p.fa || 0, oz: p.z || 0, lean: null },
  }));
  const grid = new Map();
  items.forEach((it, i) => {
    it.c = cellsOf(it.b);
    for (const k of it.c.keys()) grid.has(k) ? grid.get(k).push(i) : grid.set(k, [i]);
  });
  const around = [];
  for (let a = -NEAR; a <= NEAR; a++)
    for (let b = -NEAR; b <= NEAR; b++) for (let c = -NEAR; c <= NEAR; c++) around.push((a * 4096 + b) * 1024 + c);
  // held by the room itself: the floor (its treads) under it, a wall beside it, a roof over it
  const held = w => {
    const e = 1.6 / U;
    if (w[2] <= fl(w[0], w[1]) + e) return true;
    for (const [a, b] of [
      [e, 0],
      [-e, 0],
      [0, e],
      [0, -e],
      [0, 0],
    ]) {
      // prettier-ignore
      if (wallAt(w[0] + a, w[1] + b)) return true;
      if (fl(w[0] + a, w[1] + b) > w[2] + 0.02) return true;
    }
    return w[2] + 2.6 / U >= ceilAt(w[0], w[1]) + 0;
  };
  if (only !== "scenes") {
    items.forEach(it => {
      it.held = false;
      it.to = new Set();
      for (const [k, w] of it.c) {
        if (!it.held && held(w)) it.held = true;
        for (const d of around) for (const j of grid.get(k + d) || []) it.to.add(j);
      }
    });
    items.forEach((it, i) => it.to.forEach(j => items[j].to.add(i)));
    const todo = items.filter(it => it.held);
    for (const it of todo) for (const j of it.to) if (!items[j].held) ((items[j].held = true), todo.push(items[j]));
    for (const it of items) {
      if (!it.held) {
        let lo = 9;
        for (const w of it.c.values()) lo = Math.min(lo, w[2] - fl(w[0], w[1]));
        out.push({ k: "FLOATS", n: it.n, x: +it.x.toFixed(2), y: +it.y.toFixed(2), cm: Math.round(lo * CM) });
        continue;
      }
      // its foot: the lowest cell of each column that is near the bottom of it; those over air
      const col = new Map();
      let z0 = 1e9;
      for (const w of it.c.values()) {
        const k = Math.floor(w[0] * U) * 4096 + Math.floor(w[1] * U);
        if (!col.has(k) || col.get(k)[2] > w[2]) col.set(k, w);
        z0 = Math.min(z0, w[2]);
      }
      const foot = [...col.values()].filter(w => w[2] < z0 + 1.5 / U),
        onFloor = foot.some(w => w[2] <= fl(w[0], w[1]) + 1 / U);
      if (!onFloor) continue;
      const air = foot.map(w => w[2] - fl(w[0], w[1])).filter(g => g > 2 / U);
      if (air.length > foot.length * 0.2)
        out.push({
          k: "GAP", n: it.n, x: +it.x.toFixed(2), y: +it.y.toFixed(2),
          cm: Math.round(Math.max(...air) * CM), share: +(air.length / foot.length).toFixed(2),
        }); // prettier-ignore
    }
  }
  if (only !== "props") {
    // is there something (a prop, a set down thing, a wall, the floor) within `r` of the world point w
    const some = (w, r, extra) => {
      if (w[2] <= fl(w[0], w[1]) + r) return true;
      const n = Math.ceil(r * U);
      const [x, y, z] = [Math.floor(w[0] * U), Math.floor(w[1] * U), Math.round(w[2] * U)];
      for (let a = -n; a <= n; a++)
        for (let b = -n; b <= n; b++) {
          if (wallAt(w[0] + a / U, w[1] + b / U)) return true;
          for (let c = -n; c <= n; c++) {
            const k = key(x + a, y + b, z + c);
            if (grid.has(k) || extra.some(e => e.has(k))) return true;
          }
        }
      return false;
    };
    const seen = {};
    const note = (L, id, what, t, w, cm) => {
      const k = L.sc.name + id + what;
      if (seen[k]) return void ((seen[k].to = +t.toFixed(1)), (seen[k].cm = Math.max(seen[k].cm, cm)));
      out.push((seen[k] = { k: "SCENE", scene: L.id, n: id, what, x: +w[0].toFixed(2), y: +w[1].toFixed(2), z: +w[2].toFixed(2), cm, from: +t.toFixed(1), to: +t.toFixed(1) })); // prettier-ignore
    };
    for (const L of LIFE.list) {
      const sc = L.sc,
        dur = Math.min(L.dur || sc.dur || 0, 400);
      // people who jump: further in a thirtieth of a second than anyone runs, or somewhere else when the scene goes round again
      const who = sc.order.filter(id => !sc.actors[id].prop && !sc.actors[id].item && !sc.actors[id].ship),
        step = Math.max(1 / 30, dur / 6000);
      for (const id of who) {
        const at = t => (({ x, y, vis, fa }) => ({ x, y, vis, fa }))(actorAt(sc, id, t));
        let p = at(0);
        for (let t = step; t <= dur; t += step) {
          const q = at(t),
            d = Math.hypot(q.x - p.x, q.y - p.y);
          if (p.vis && q.vis && d > 6 * step + 0.05) note(L, id, `jumps ${Math.round(d * CM)} cm`, t, [q.x, q.y, 0], 0);
          p = q;
        }
        const a0 = at(0),
          d = Math.hypot(a0.x - p.x, a0.y - p.y);
        if (L.loop && a0.vis && p.vis && d > 0.1)
          note(L, id, `jumps ${Math.round(d * CM)} cm as its round starts again`, dur, [p.x, p.y, 0], 0);
        if (L.loop && a0.vis !== p.vis)
          note(L, id, `${p.vis ? "vanishes" : "appears"} as its round starts again`, dur, [p.x, p.y, 0], 0);
      }
      for (let t = 0; t <= dur; t += Math.max(0.5, dur / 80)) {
        const st = sc.order.map(id => ({ id, a: sc.actors[id], s: actorAt(sc, id, t) })).filter(q => q.s.vis && !q.a.ship),
          thing = st.filter(q => (q.a.prop || q.a.item) && !q.s.by),
          vox = thing.map(
            q => ((q.c = cellsOf({ m: q.a.look, x: q.s.x, y: q.s.y, fa: q.s.fa, oz: q.s.z || 0, lean: null })), q.c),
          );
        thing.forEach((q, i) => {
          if (q.a.prop && !q.a.item && (q.s.z || 0) > 0.6) return; // (hung things)
          let lo = null;
          for (const w of q.c.values()) if (!lo || w[2] < lo[2]) lo = w;
          if (!lo) return;
          const under = [...q.c.values()].filter(w => w[2] < lo[2] + 1 / U),
            others = vox.filter((_, j) => j !== i),
            on = under.filter(w => {
              if (w[2] <= fl(w[0], w[1]) + 1.6 / U) return true;
              const [x, y, z] = [Math.floor(w[0] * U), Math.floor(w[1] * U), Math.round(w[2] * U)];
              return [0, -1, -2].some(d => grid.has(key(x, y, z + d)) || others.some(e => e.has(key(x, y, z + d))));
            }),
            moving = [0.1, 0.3].some(d => {
              const n = actorAt(sc, q.id, Math.min(dur, t + d));
              return Math.hypot(n.x - q.s.x, n.y - q.s.y, (n.z || 0) - (q.s.z || 0)) > 0.004;
            }),
            inHand = st.some(o => o.s.hands && ["L", "R"].some(h => o.s.hands[h] && o.s.hands[h].now && o.s.hands[h].now.tgt && o.s.hands[h].now.tgt.thing === q.id && !/top/.test(o.s.hands[h].now.tgt.c || ""))); // prettier-ignore
          if (on.length < under.length * 0.35 && !moving && !inHand)
            note(L, q.id, `stands ${on.length ? "mostly " : ""}on nothing`, t, lo, Math.round((lo[2] - fl(lo[0], lo[1])) * CM));
        });
        for (const q of st) {
          if (q.a.prop || q.a.item) continue;
          const b = castBody(sc, q.id, q.s, t),
            hs = b.m.limbs && b.m.limbs.hands,
            F = rigFrame(b),
            up = CUR.fh ? fhAt(b.x, b.y) : 0;
          ["L", "R"].forEach((h, i) => {
            const g = q.s.hands && q.s.hands[h] && q.s.hands[h].now;
            if (!g || !g.tgt || g.tgt.thing || g.tgt.who || !hs || !hs[i] || t < (g.t1 ?? g.t0 + (g.d || 0))) return;
            const w = frameWorld(F, hs[i].palm);
            w[2] += up;
            if (!some(w, 0.06, vox)) note(L, q.id, `${h} hand rests on air (${g.shape || g.style || "point"})`, t, w, 0);
          });
          // a pose that rests its hands on a table or a bar, or its seat on a chair: is it there
          if (q.s.down || q.s.walk || q.s.moving) continue;
          const [body, arms] = [poseParts(q.s.pose || "idle")[0], q.s.loop ? null : poseParts(q.s.pose || "idle")[1]],
            on =
              { bar: "LR", table: "LR", rest: "LR", leanTable: "LR", leanRail: "LR", lips: "L", drink: "L", slump: "L" }[arms] ||
              "";
          ["L", "R"].forEach((h, i) => {
            if (!on.includes(h) || !hs || !hs[i] || (q.s.hands && q.s.hands[h] && q.s.hands[h].now && q.s.hands[h].now.tgt))
              return;
            const w = frameWorld(F, hs[i].palm);
            w[2] += up;
            if (!some(w, 0.07, vox)) note(L, q.id, `${h} hand rests on no ${arms}`, t, w, 0);
          });
          if (/^(sit|perch)/.test(body)) {
            const z = up + (/^perch/.test(body) ? 0.26 : 0.17);
            if (![0, -0.06, 0.06].some(d => some([q.s.x + Math.cos(q.s.fa) * d, q.s.y + Math.sin(q.s.fa) * d, z], 0.07, vox)))
              note(L, q.id, "sits on nothing", t, [q.s.x, q.s.y, z], 0);
          }
        }
      }
    }
  }
  return out;
}
(async () => {
  const b = await chromium.launch(),
    pg = await b.newPage({ viewport: { width: 640, height: 360 } }),
    all = {};
  await pg.addInitScript(() => (window.requestAnimationFrame = () => 0));
  pg.on("pageerror", e => console.log("page error:", e.message));
  await pg.goto("file://" + path.resolve(__dirname, "../index.html"));
  await pg.waitForTimeout(500);
  const ids = args.length ? args : await pg.evaluate(() => Object.keys(LEVELS));
  let bad = 0;
  for (const id of ids) {
    const r = await pg.evaluate(
      `(() => { try { useLevel(${JSON.stringify(id)}); resetRoom(0); return (${measure})(${JSON.stringify(only)}); } catch (e) { return [{ k: "ERROR", n: e.message + (e.stack || "").split("\\n")[1] }]; } })()`,
    );
    all[id] = r;
    bad += r.length;
    console.log(`${id}: ${r.length ? r.length + " found" : "ok"}`);
    for (const q of r)
      console.log(
        `  ${q.k.padEnd(6)} ${q.scene ? q.scene + ": " : ""}${q.n} ${q.what || ""} at ${q.x} ${q.y}${q.z !== undefined ? " " + q.z : ""}` +
          `${q.cm ? "  " + q.cm + " cm" : ""}${q.share ? " under " + Math.round(q.share * 100) + "% of it" : ""}${q.from !== undefined ? `  ${q.from}-${q.to} s` : ""}`,
      );
  }
  if (json) fs.writeFileSync(json, JSON.stringify(all, null, 1));
  await b.close();
  process.exit(bad ? 1 : 0);
})();
