// Is the place solid? Measures every box of a place and lists what is wrong, with the room and the spot.
//   float   boxes (or touching groups) that touch no floor, wall or ceiling, even through each other (1 cm)
//   foot    a thing on the floor with air under part of its foot
//   flicker faces of two boxes in one plane that overlap where you can see them
//   hole    you can see out of the place, or walk over no floor
//   walk    a spot of the place (PLACE.spots, spawn, things to use) you cannot walk to with your real width
//   stuck   ground you can get down to and not back from
//   door    a doorway narrower or lower than your body
//   lamp    a lamp with no glowing fixture     glow  a glowing box with no lamp near (say { lampless: true } for a screen or a small light)
// Movers with fx: true (steam, sparks) and `eye` are left out. Places with "test" in their name only by --place.
// node drift-next/tools/check.js [--place ID] [--json] [--all (every line)] [--selftest]     NODE_PATH=$(npm root -g). Exit 1 if anything.
const { chromium } = require("playwright");
const path = require("path");

// in the page: everything wrong with the open place, as [{ kind, room, at, what }]
function measure() {
  const TOL = 0.01,
    out = [],
    r2 = v => Math.round(v * 100) / 100;
  const rooms = PLACE.rooms;
  const roomName = p => {
    const r = rooms.find(r => p[0] >= r.bounds[0] && p[2] >= r.bounds[1] && p[0] <= r.bounds[2] && p[2] <= r.bounds[3]);
    if (r) return r.name;
    let best = "?",
      d = 1e9;
    for (const r of rooms) {
      const e = Math.hypot(p[0] - clamp(p[0], r.bounds[0], r.bounds[2]), p[2] - clamp(p[2], r.bounds[1], r.bounds[3]));
      if (e < d) ((d = e), (best = r.name));
    }
    return best;
  };
  const say = (kind, at, what, room) => out.push({ kind, room: room || roomName(at), at: at.map(r2), what });

  // doors you can open stand open for the walking; every box of the place, in world places
  const doors = PLACE.movers.filter(m => m.want !== undefined);
  const setDoors = open => {
    for (const d of doors) {
      d.want = d.open = open && !d.leads && (!d.locked || d.fixed) ? 1 : 0;
      if (d.tick) d.tick(0);
    }
  };
  // the boxes of a mover where it stands now (a turned box is taken as the upright box round it)
  const moverBoxes = m =>
    m.list.map(b => {
      let a = [1e9, 1e9, 1e9],
        z = [-1e9, -1e9, -1e9],
        turned = false;
      for (let k = 0; k < 8; k++) {
        const q = [0, 1, 2].map(i => ((k >> i) & 1 ? b.b[i] : b.a[i]));
        let w;
        if (m.mat) {
          const t = m.mat;
          w = [0, 1, 2].map(i => t[i] * q[0] + t[4 + i] * q[1] + t[8 + i] * q[2] + t[12 + i]);
        } else w = q.map((v, i) => v + m.at[i]);
        a = a.map((v, i) => Math.min(v, w[i]));
        z = z.map((v, i) => Math.max(v, w[i]));
      }
      if (m.mat) for (const [i, j] of [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]]) if (Math.abs(m.mat[i * 4 + j]) > 0.002) turned = true; // prettier-ignore
      return { a, b: z, lo: a, hi: z, box: b, m, turned };
    });
  const collect = () => {
    const all = [];
    // (a turned box: a, b as if it were not turned; lo, hi the upright box round it as it stands; quat its turn)
    for (const r of rooms) for (const b of r.list) all.push({ a: b.a, b: b.b, lo: boxTurn(b).lo, hi: b.hi, quat: b.quat, turned: !!b.quat, box: b, room: r });
    for (const m of PLACE.movers)
      if (!m.hidden && !m.eye && !m.fx) all.push(/* fx: steam, drops, sparks: in the air on purpose */ ...moverBoxes(m));
    return all;
  };
  setDoors(false);
  const all = collect(),
    N = all.length;
  const mid = s => [0, 1, 2].map(i => (s.a[i] + s.b[i]) / 2);
  const desc = s => {
    const d = [0, 1, 2].map(i => r2(s.b[i] - s.a[i]));
    return `${s.m ? "moving " + s.m.name + " " : ""}box ${d.join("x")} at y ${r2(s.a[1])}`;
  };

  // --- float: union of touching boxes; the shell is the group holding each room's biggest box
  const up = all.map((_, i) => i),
    find = i => {
      while (up[i] !== i) i = up[i] = up[up[i]];
      return i;
    };
  const byX = all.map((_, i) => i).sort((i, j) => all[i].lo[0] - all[j].lo[0]);
  for (let p = 0; p < N; p++) {
    const s = all[byX[p]];
    for (let q = p + 1; q < N; q++) {
      const t = all[byX[q]];
      if (t.lo[0] > s.hi[0] + TOL) break;
      if (t.lo[1] > s.hi[1] + TOL || s.lo[1] > t.hi[1] + TOL || t.lo[2] > s.hi[2] + TOL || s.lo[2] > t.hi[2] + TOL) continue;
      up[find(byX[p])] = find(byX[q]);
    }
  }
  const held = new Set();
  const volume = s => (s.b[0] - s.a[0]) * (s.b[1] - s.a[1]) * (s.b[2] - s.a[2]);
  for (const r of rooms) {
    let best = -1;
    all.forEach((s, i) => s.room === r && (best < 0 || volume(s) > volume(all[best])) && (best = i));
    if (best >= 0) held.add(find(best));
  }
  const groups = new Map();
  all.forEach((s, i) => {
    const g = find(i);
    if (!held.has(g)) groups.has(g) ? groups.get(g).push(s) : groups.set(g, [s]);
  });
  for (const g of groups.values()) {
    const low = g.reduce((a, b) => (b.a[1] < a.a[1] ? b : a));
    say("float", mid(low), `${g.length} box${g.length > 1 ? "es" : ""} touching nothing, lowest: ${desc(low)}`);
  }

  // --- a coarse 3D bin of all boxes, for "what is at this point"
  const C = 0.5,
    bins = new Map(),
    key = (i, j, k) => ((i + 512) * 1024 + (j + 512)) * 1024 + (k + 512);
  all.forEach((s, n) => {
    for (let i = Math.floor(s.lo[0] / C); i <= Math.floor(s.hi[0] / C); i++)
      for (let j = Math.floor(s.lo[1] / C); j <= Math.floor(s.hi[1] / C); j++)
        for (let k = Math.floor(s.lo[2] / C); k <= Math.floor(s.hi[2] / C); k++) {
          const q = key(i, j, k);
          bins.has(q) ? bins.get(q).push(n) : bins.set(q, [n]);
        }
  });
  const binAt = p => bins.get(key(Math.floor(p[0] / C), Math.floor(p[1] / C), Math.floor(p[2] / C))) || [];
  const inside = (p, skip) =>
    binAt(p).some(n => {
      const s = all[n];
      return n !== skip && p[0] > s.a[0] && p[0] < s.b[0] && p[1] > s.a[1] && p[1] < s.b[1] && p[2] > s.a[2] && p[2] < s.b[2];
    });

  // --- foot: a box standing on something floor-high, with the floor lower under part of it
  const supportUnder = (x, z, y, skip) => {
    let best = -1e9;
    for (let j = Math.floor((y + 0.006) / C); j >= Math.floor((y - 1.2) / C); j--)
      for (const n of bins.get(key(Math.floor(x / C), j, Math.floor(z / C))) || []) {
        const s = all[n];
        if (n === skip || x < s.a[0] || x > s.b[0] || z < s.a[2] || z > s.b[2]) continue;
        if (s.a[1] > y + 0.006) continue;
        best = Math.max(best, Math.min(s.b[1], y));
      }
    return best;
  };
  all.forEach((s, n) => {
    const w = s.b[0] - s.a[0],
      d = s.b[2] - s.a[2],
      h = s.b[1] - s.a[1];
    if ((s.m && s.m.person) || s.turned || Math.max(w, d) > 8 /* a skirting along a wall */ || [w, h, d].filter(v => v >= 1).length >= 2 || Math.min(w, d) < 0.03) return;
    const nx = Math.min(12, Math.max(2, Math.ceil(w / 0.08))),
      nz = Math.min(12, Math.max(2, Math.ceil(d / 0.08)));
    let on = 0,
      air = 0,
      worst = 0,
      at = null;
    for (let i = 0; i < nx; i++)
      for (let k = 0; k < nz; k++) {
        const x = s.a[0] + 0.004 + ((w - 0.008) * i) / (nx - 1),
          z = s.a[2] + 0.004 + ((d - 0.008) * k) / (nz - 1),
          y = s.a[1],
          t = supportUnder(x, z, y, n);
        if (t >= y - 0.02) on++;
        else if (t > -1e8 && y - t <= 1.2) {
          air++;
          if (y - t > worst) ((worst = y - t), (at = [x, y, z]));
        }
      }
    // on the floor: what holds it is one of the deck heights (not a table or a shelf)
    if (on && air && floorHigh(s)) say("foot", at, `${Math.round((air * 100) / (on + air))}% of the foot over air, ${r2(worst * 100)} cm up: ${desc(s)}`); // prettier-ignore
  });
  // is the bottom of this box at the height of a floor (a wide flat thing under the room)?
  function floorHigh(s) {
    return all.some(
      t => t !== s && t.b[0] - t.a[0] >= 0.8 && t.b[2] - t.a[2] >= 0.8 && t.b[1] - t.a[1] < 0.6 && Math.abs(t.b[1] - s.a[1]) <= 0.02 && t.b[0] > s.a[0] && t.a[0] < s.b[0] && t.b[2] > s.a[2] && t.a[2] < s.b[2], // prettier-ignore
    );
  }

  // --- the air you can see: flood from your eyes through the place, doors you can open standing open
  setDoors(true);
  const spots = [];
  const addSpot = (x, z, name) => spots.push({ x, z, name });
  if (PLACE.spawn) addSpot(PLACE.spawn[0], PLACE.spawn[1], "spawn");
  for (const [k, v] of Object.entries(PLACE.spots || {}))
    addSpot(v.x ?? v.at?.[0] ?? v[0], v.z ?? v.at?.[2] ?? v.at?.[1] ?? v[1], v.name || (Array.isArray(PLACE.spots) ? "spot " + k : k)); // prettier-ignore
  // the story's own places to stand, when the place gives them
  const S = PLACE.story || {};
  for (const k of Object.keys(S)) if (S[k]?.stand) addSpot(S[k].stand[0], S[k].stand[1], `stand at ${k}`);
  if (S.knock) addSpot(S.knock[0], S.knock[1], "where Hob knocks from");
  if (S.lift?.box) addSpot((S.lift.box[0] + S.lift.box[2]) / 2, (S.lift.box[1] + S.lift.box[3]) / 2, "inside the lift");
  const lo = [1e9, 1e9, 1e9],
    hi = [-1e9, -1e9, -1e9];
  for (const s of all) for (let i = 0; i < 3; i++) ((lo[i] = Math.min(lo[i], s.a[i] - 0.2)), (hi[i] = Math.max(hi[i], s.b[i] + 0.2))); // prettier-ignore
  const big = (hi[0] - lo[0]) * (hi[1] - lo[1]) * (hi[2] - lo[2]) > 20000, // (a hall of the Well's size is asked in a coarser net)
    base = (x, z) => (PLACE.ground ? PLACE.ground(x, z) : 0),
    V = big ? 0.16 : 0.06,
    dim = lo.map((v, i) => Math.ceil((hi[i] - v) / V) + 1),
    vox = new Uint8Array(dim[0] * dim[1] * dim[2]), // 0 empty, 1 solid, 2 air you can reach
    at3 = (i, j, k) => (k * dim[1] + j) * dim[0] + i;
  const openAll = collect();
  for (const s of openAll) {
    if (s.quat) continue; // (cables, cloth, awnings: nothing that closes a room is turned)
    const r = [0, 1, 2].map(i => [Math.max(0, Math.ceil((s.a[i] - 0.015 - lo[i]) / V)), Math.floor((s.b[i] + 0.015 - lo[i]) / V)]);
    // a wall or floor thinner than the net's mesh still closes it: one layer at its middle
    if ([0, 1, 2].filter(i => s.b[i] - s.a[i] > 0.3).length >= 2) for (let i = 0; i < 3; i++) if (r[i][1] < r[i][0]) r[i][0] = r[i][1] = Math.round(((s.a[i] + s.b[i]) / 2 - lo[i]) / V); // prettier-ignore
    for (let k = r[2][0]; k <= r[2][1]; k++)
      for (let j = r[1][0]; j <= r[1][1]; j++) if (r[0][1] >= r[0][0]) vox.fill(1, at3(r[0][0], j, k), at3(r[0][1], j, k) + 1);
  }
  const voxOf = p => at3(...p.map((v, i) => Math.round((v - lo[i]) / V)));
  const todo = [];
  for (const s of spots) {
    const v = voxOf([s.x, base(s.x, s.z) + 1.5, s.z]);
    if (vox[v] === 0) ((vox[v] = 2), todo.push(v));
  }
  const steps = [1, -1, dim[0], -dim[0], dim[0] * dim[1], -dim[0] * dim[1]];
  while (todo.length) {
    const v = todo.pop(),
      i = v % dim[0],
      j = Math.floor(v / dim[0]) % dim[1],
      k = Math.floor(v / dim[0] / dim[1]);
    for (let n = 0; n < 6; n++) {
      if ((n === 0 && i === dim[0] - 1) || (n === 1 && !i) || (n === 2 && j === dim[1] - 1) || (n === 3 && !j)) continue;
      if ((n === 4 && k === dim[2] - 1) || (n === 5 && !k)) continue;
      const u = v + steps[n];
      if (vox[u] === 0) ((vox[u] = 2), todo.push(u));
    }
  }
  const seen = p => vox[voxOf(p)] === 2 || steps.some(d => vox[voxOf(p) + d] === 2);

  // --- flicker: two faces looking the same way, in one plane (under 0.8 mm), sharing more than 1 cm2 that can be seen
  setDoors(false);
  const flick = [];
  for (let ax = 0; ax < 3; ax++)
    for (const side of [0, 1]) {
      const u = (ax + 1) % 3,
        v = (ax + 2) % 3,
        faces = all
          .map((s, n) => ({ s, n, p: side ? s.b[ax] : s.a[ax] }))
          .filter(f => !f.s.turned && !(f.s.m && f.s.m.person))
          .sort((a, b) => a.p - b.p);
      for (let i = 0; i < faces.length; i++)
        for (let j = i + 1; j < faces.length && faces[j].p - faces[i].p < 0.0008; j++) {
          const s = faces[i].s,
            t = faces[j].s,
            u0 = Math.max(s.a[u], t.a[u]),
            u1 = Math.min(s.b[u], t.b[u]),
            v0 = Math.max(s.a[v], t.a[v]),
            v1 = Math.min(s.b[v], t.b[v]);
          if (u1 - u0 < 0.008 || v1 - v0 < 0.008) continue;
          const nu = Math.min(8, Math.ceil((u1 - u0) / 0.05) + 1),
            nv = Math.min(8, Math.ceil((v1 - v0) / 0.05) + 1);
          let shown = null;
          for (let a = 0; a < nu && !shown; a++)
            for (let b = 0; b < nv && !shown; b++) {
              const p = [0, 0, 0];
              p[ax] = faces[i].p + (side ? 0.0025 : -0.0025);
              p[u] = u0 + ((u1 - u0) * (a + 0.5)) / nu;
              p[v] = v0 + ((v1 - v0) * (b + 0.5)) / nv;
              // (a hair off the face and 15 mm off it are both free; nobody looks up at a floor from under it)
              const q = [...p];
              q[ax] += side ? 0.0125 : -0.0125;
              if (!(ax === 1 && !side && p[1] < 0.05) && !inside(p) && !inside(q) && seen(p)) shown = p;
            }
          if (shown) flick.push({ at: shown, area: (u1 - u0) * (v1 - v0), s, t, face: "-+"[side] + "xyz"[ax] });
        }
    }
  for (const f of flick.sort((a, b) => b.area - a.area)) say("flicker", f.at, `${r2(f.area * 1e4)} cm2 on a ${f.face} face: ${desc(f.s)} and ${desc(f.t)}`); // prettier-ignore

  // --- walking: flood the floor with the body's real width and height; then see what has a way back
  setDoors(true);
  solidBuild();
  const R = BODY.r,
    TALL = BODY.tall,
    UP = WALK.stepUp,
    G = big ? 0.1 : 0.05,
    gx = Math.ceil((hi[0] - lo[0]) / G),
    gz = Math.ceil((hi[2] - lo[2]) / G),
    X = i => lo[0] + (i + 0.5) * G,
    Z = k => lo[2] + (k + 0.5) * G;
  const near = new Map();
  const around = (x, z) => {
    const k = Math.floor(x) * 4096 + Math.floor(z);
    if (!near.has(k)) near.set(k, [...solidNear(Math.floor(x) + 0.5, Math.floor(z) + 0.5, 1)]);
    return near.get(k);
  };
  const reachOf = (s, x, z) => Math.hypot(x - clamp(x, s[0], s[3]), z - clamp(z, s[2], s[5]));
  // where the body stands at (x, z) coming from height y: the floor height, null if a wall is there, -99 if no floor
  const stand = (x, z, y) => {
    const near = around(x, z);
    let f = -99;
    for (const s of near) if (s[4] <= y + UP && s[4] > f && reachOf(s, x, z) < R * 0.8) f = s[4];
    const base = f < -90 ? y : f;
    for (const s of near) if (s[4] > Math.max(base, y) + UP && s[1] < base + TALL && reachOf(s, x, z) < R - 0.004) return null;
    return f;
  };
  const nodes = new Map(); // "i k height" -> { i, k, y, to: [], from: [] }
  const node = (i, k, y) => {
    const q = (k * gx + i) * 1000 + Math.round((y + 5) * 50);
    let n = nodes.get(q);
    if (!n) (nodes.set(q, (n = { i, k, y, from: [] })), queue.push(n));
    return n;
  };
  const queue = [];
  const start = [];
  if (PLACE.spawn) {
    const [x, z] = PLACE.spawn,
      y = stand(x, z, base(x, z));
    if (y === null || y < -90) say("walk", [x, 0, z], "the spawn is inside something or over no floor");
    else start.push(node(Math.floor((x - lo[0]) / G), Math.floor((z - lo[2]) / G), y));
  }
  const falls = [];
  for (let h = 0; h < queue.length && h < 4e5; h++) {
    const n = queue[h];
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const i = n.i + a,
        k = n.k + b;
      if (i < 0 || k < 0 || i >= gx || k >= gz) continue;
      const y = stand(X(i), Z(k), n.y);
      if (y === null) continue;
      if (y < -90 || y < n.y - 1.5) {
        falls.push([X(i), n.y, Z(k)]);
        continue;
      }
      node(i, k, y).from.push(n);
    }
  }
  const lump = (pts, fn) => {
    const m = new Map();
    for (const p of pts) {
      const k = Math.round(p[0]) + " " + Math.round(p[2]);
      m.has(k) ? m.get(k).push(p) : m.set(k, [p]);
    }
    for (const g of m.values()) fn(g[g.length >> 1], g.length);
  };
  lump(falls, p => say("hole", p, "you can walk off the floor here"));
  const back = new Set(start),
    bq = [...start];
  while (bq.length) for (const m of bq.pop().from) if (!back.has(m)) (back.add(m), bq.push(m));
  const trapped = [];
  for (const n of queue) if (!back.has(n)) trapped.push([X(n.i), n.y, Z(n.k)]);
  if (start.length) lump(trapped, (p, c) => c > 3 && say("stuck", p, "you can get down here and not back"));
  const reached = (x, z, r) => {
    for (const n of queue) if (Math.abs(X(n.i) - x) <= r && Math.abs(Z(n.k) - z) <= r && Math.hypot(X(n.i) - x, Z(n.k) - z) <= r) return true; // prettier-ignore
    return false;
  };
  if (start.length) {
    for (const s of spots) if (s.name !== "spawn" && !reached(s.x, s.z, 0.12)) say("walk", [s.x, 0, s.z], `cannot walk to "${s.name}"`); // prettier-ignore
    for (const [n, u] of (PLACE.uses || []).entries()) {
      const p = typeof u.at === "function" ? u.at() : u.at;
      if (!reached(p[0], p[2], (u.near || 1.7) * 0.85))
        say("walk", p, `cannot get near thing to use #${n}${u.name ? " " + u.name : ""}`);
    }
  }

  // --- hole (seeing out): rays from eyes all over the place; a ray that meets no box leaves the place
  setDoors(false);
  const slab = (o, d, s) => {
    if (s.quat) {
      // (into the box's own frame: turned back round its middle)
      const q = [-s.quat[0], -s.quat[1], -s.quat[2], s.quat[3]],
        m = mid(s);
      o = quatPut(q, o.map((v, i) => v - m[i])).map((v, i) => v + m[i]); // prettier-ignore
      d = quatPut(q, d).map(v => v || 1e-7);
    }
    let t0 = 0,
      t1 = 1e9;
    for (let i = 0; i < 3; i++) {
      const a = (s.a[i] - 0.0005 - o[i]) / d[i],
        b = (s.b[i] + 0.0005 - o[i]) / d[i];
      t0 = Math.max(t0, Math.min(a, b));
      t1 = Math.min(t1, Math.max(a, b));
    }
    return t0 <= t1;
  };
  const hits = (o, d) => {
    const cell = o.map(v => Math.floor(v / C)),
      step = d.map(v => (v < 0 ? -1 : 1)),
      next = o.map((v, i) => ((cell[i] + (d[i] < 0 ? 0 : 1)) * C - v) / d[i]),
      wide = d.map(v => Math.abs(C / v));
    for (;;) {
      for (const n of bins.get(key(...cell)) || []) if (slab(o, d, all[n])) return true;
      const i = next[0] < next[1] ? (next[0] < next[2] ? 0 : 2) : next[1] < next[2] ? 1 : 2;
      cell[i] += step[i];
      next[i] += wide[i];
      if (cell[i] * C > hi[i] + C || (cell[i] + 1) * C < lo[i] - C) return false;
    }
  };
  const dirs = [];
  for (let i = 0; i < 700; i++) {
    const y = 1 - (2 * (i + 0.5)) / 700,
      r = Math.sqrt(1 - y * y),
      a = i * 2.399963;
    dirs.push([Math.cos(a) * r + 1e-7, y + 1e-7, Math.sin(a) * r + 1e-7]);
  }
  const eyes = [];
  // a place with floors over each other: eyes where you can walk (`queue`), of lying, crouching and standing height
  if (PLACE.ground) for (let n = 0; n < queue.length; n += Math.ceil(queue.length / 260)) eyes.push([X(queue[n].i), queue[n].y + [1.66, 1.02, 0.3][n % 3], Z(queue[n].k)]);
  else for (const r of rooms)
    for (let x = r.bounds[0] + 0.33; x < r.bounds[2]; x += 0.8)
      for (let z = r.bounds[1] + 0.37; z < r.bounds[3]; z += 0.8)
        for (const y of [1.66, 1.02, 0.3]) {
          const p = [x, y, z];
          if (!inside(p) && vox[voxOf(p)] === 2) eyes.push(p);
        }
  const leaks = new Map(),
    skip = Math.max(1, Math.ceil(eyes.length / 260));
  const inPlace = p => p[1] > (PLACE.ground ? lo[1] : -0.1) && p[1] < hi[1] && rooms.some(r => p[0] >= r.bounds[0] && p[2] >= r.bounds[1] && p[0] <= r.bounds[2] && p[2] <= r.bounds[3] && (r.bounds.length < 6 || (p[1] >= r.bounds[4] && p[1] <= r.bounds[5]))); // prettier-ignore
  for (let e = 0; e < eyes.length; e += skip)
    for (const d of dirs) {
      if (hits(eyes[e], d)) continue;
      let t = 0;
      while (t < 40 && inPlace(eyes[e].map((v, i) => v + d[i] * t))) t += 0.05;
      const p = eyes[e].map((v, i) => v + d[i] * t),
        k = p.map(v => Math.round(v / 0.8)).join();
      leaks.has(k) ? leaks.get(k).n++ : leaks.set(k, { p, from: eyes[e], n: 1 });
    }
  for (const l of [...leaks.values()].sort((a, b) => b.n - a.n)) if (l.n >= 2) say("hole", l.p, `you see out here (${l.n} rays), from ${l.from.map(r2).join(",")}`, roomName(l.from)); // prettier-ignore

  setDoors(true);
  // --- door: with it open, how wide and high is the way through
  for (const d of doors) {
    const was = d.locked;
    d.locked = false;
    d.want = d.open = 1;
    d.tick && d.tick(0);
    solidBuild();
    // across the opening is x, or z for a door that slides along z; `through` is the other one
    const u = d.axis === 2 ? 2 : 0,
      w = 2 - u,
      x = d.shut ?? d.at[u],
      line = d.at[w],
      near = [...solidNear(u ? line : x, u ? x : line, 1.5)];
    const inLine = s => s[w] < line + 0.02 && s[w + 3] > line - 0.02;
    const blocked = px => near.some(s => s[4] > UP && s[1] < TALL && inLine(s) && px > s[u] && px < s[u + 3]);
    let l = x,
      r = x;
    while (!blocked(l - 0.01) && x - l < 2) l -= 0.01;
    while (!blocked(r + 0.01) && r - x < 2) r += 0.01;
    let head = 9;
    for (const s of near) if (s[1] > 1 && inLine(s) && s[u + 3] > x - R && s[u] < x + R) head = Math.min(head, s[1]);
    const at = h => (u ? [line, h, x] : [x, h, line]),
      who = d.name ? ` (${d.name})` : "";
    if (blocked(x) || r - l < R * 2 + 0.04) say("door", at(1), `the way through${who} is ${blocked(x) ? 0 : r2(r - l)} m wide, the body ${R * 2} m`); // prettier-ignore
    if (head < TALL + 0.03) say("door", at(head), `the way through${who} is ${r2(head)} m high, the body ${TALL} m`);
    d.locked = was;
  }
  setDoors(false);
  solidBuild();

  // --- lamp and glow
  const dist = (p, s) => Math.hypot(...p.map((v, i) => v - clamp(v, s.a[i], s.b[i])));
  const glows = all.filter(s => s.box.glow);
  const lamps = rooms.flatMap(r => r.lamps);
  for (const l of lamps) {
    if (l.bare) continue; // light that is meant to have no source (a window's spill)
    if (![l.face, ...(l.faces || [])].some(f => f && f.glow) && !glows.some(s => dist(l.at, s) <= 0.3)) say("lamp", l.at, all.some(s => dist(l.at, s) <= 0.3) ? "lamp with a fixture but nothing glowing on it" : "lamp with no fixture, in mid air", l.room.name); // prettier-ignore
  }
  for (const s of glows) {
    const big = Math.max(...[0, 1, 2].map(i => s.b[i] - s.a[i]));
    if (s.box.lampless || big < 0.12 || (s.m && s.m.person)) continue;
    if (!lamps.some(l => l.face === s.box || (l.faces || []).includes(s.box) || dist(l.at, s) <= 0.6)) say("glow", mid(s), `glowing ${desc(s)} with no lamp near`);
  }
  return out;
}

// in the page: small made-up places, one fault each, to prove each check finds its fault
function testPlaces() {
  const shell =
    (extra, o = {}) =>
    () => {
      const r = new Room("test", [0, 0, 4, 4]),
        movers = [];
      const floor = o.floor || [[0, 0, 4, 4]];
      for (const [a, b, c, d] of floor) r.box(a, -0.3, b, c, 0, d, 0);
      r.box(0, 2.5, 0, 4, 2.75, 4, 0);
      r.box(-0.2, -0.3, -0.2, 0, 2.75, 4.2, 1);
      r.box(4, -0.3, -0.2, 4.2, 2.75, 4.2, 1);
      r.box(0, -0.3, -0.2, 4, 2.75, 0, 1);
      r.box(0, -0.3, 4, 4, o.south || 2.75, 4.2, 1);
      extra(r, movers);
      return { name: "test", rooms: [r], movers, spawn: [1, 1, 0], spots: o.spots, uses: [] };
    };
  const post = (r, x) => r.box(x, 0, 1.9, x + 0.1, 2.5, 2.1, 3);
  return {
    clean: shell(r => {
      r.box(2, 0, 2, 2.5, 0.5, 2.5, 3);
      r.box(1.9, 2.4, 0.9, 2.3, 2.5, 1.1, 15, { solid: false });
      r.lamp(2.1, 2.3, 1, { face: r.box(1.95, 2.38, 0.95, 2.25, 2.41, 1.05, 4, { glow: 0.3, solid: false }) });
    }),
    float: shell(r => (r.box(2, 1, 2, 2.3, 1.3, 2.3, 3), r.box(2.3, 1.1, 2, 2.6, 1.2, 2.2, 3))),
    foot: shell(r => (r.box(2, 0, 2, 3, 0.2, 3, 1), r.box(2.7, 0.2, 2.2, 3.3, 0.5, 2.5, 3))),
    flicker: shell(r => (r.box(2, 0, 2, 2.5, 0.5, 2.5, 3), r.box(2.3, 0, 2.3, 2.8, 0.5, 2.8, 4))),
    hole: shell(() => {}, { south: 1.0 }),
    holeFloor: shell(() => {}, { floor: [[0, 0, 4, 2.2], [0, 3.2, 4, 4]] }), // prettier-ignore
    walk: shell(r => r.box(0, 0, 2, 4, 1, 2.2, 3), { spots: { behind: [2, 3] } }),
    stuck: shell(r => r.box(2, -0.9, 0, 4, -0.6, 4, 3), { floor: [[0, 0, 2, 4]] }),
    door: () => {
      const make = shell((r, movers) => {
        r.box(0, 0, 1.8, 1.8, 2.5, 2.2, 1);
        r.box(2.15, 0, 1.8, 4, 2.5, 2.2, 1);
        const d = new Mover("door", r, [1.975, 0, 2]);
        d.box(-0.17, 0.006, -0.02, 0.17, 2.3, 0.02, 3);
        Object.assign(d, { shut: 1.975, want: 0, open: 0, wide: 0.36, tick: () => (d.at[0] = d.shut + d.open * d.wide) });
        movers.push(d);
      });
      return make();
    },
    lamp: shell(r => r.lamp(2, 1.5, 2)),
    glow: shell(r => r.box(3.95, 1, 2, 4, 1.4, 2.6, 4, { glow: 0.5 })),
  };
}

const ARGS = process.argv.slice(2),
  has = k => ARGS.includes(k),
  val = k => (has(k) ? ARGS[ARGS.indexOf(k) + 1] : null);
// open the game without its frame loop
async function openGame(browser) {
  const p = await browser.newPage({ viewport: { width: 320, height: 200 } });
  const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  return { p, errors };
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const { p, errors } = await openGame(b);
  await p.addScriptTag({ content: measure.toString() + testPlaces.toString() });
  // measuring needs no drawing: a half-made renderer does not stop the check
  await p.evaluate(() => (window.drawPlace = () => {}));
  let bad = 0;
  if (has("--selftest")) {
    const res = await p.evaluate(() =>
      Object.entries(testPlaces()).map(([id, make]) => {
        addPlace("t-" + id, make);
        placeOpen("t-" + id);
        return [id, measure()];
      }),
    );
    for (const [id, list] of res) {
      const kind = id === "holeFloor" ? "hole" : id,
        ok = id === "clean" ? !list.length : list.some(f => f.kind === kind);
      if (!ok) bad++;
      console.log(`${ok ? "PASS" : "FAIL"} ${id === "clean" ? "a sound room has no faults" : "finds the fault: " + id}`);
      if (!ok || has("--all")) for (const f of list) console.log("     ", f.kind, f.at.join(","), f.what);
    }
  } else {
    const t0 = Date.now();
    const ids = val("--place") ? [val("--place")] : await p.evaluate(() => Object.keys(PLACES).filter(k => !/test/.test(k))); // (a test room: ask with --place)
    const results = {};
    for (const id of ids) {
      results[id] = await p.evaluate(id => {
        placeOpen(id);
        if (PLACE.ready) PLACE.ready();
        return measure();
      }, id);
      bad += results[id].length;
    }
    if (has("--json")) console.log(JSON.stringify(ids.length === 1 ? results[ids[0]] : results, null, 1));
    else
      for (const id of ids) {
        const list = results[id],
          count = {};
        for (const f of list) count[f.kind] = (count[f.kind] || 0) + 1;
        console.log(`${id}: ${list.length ? list.length + " faults " + JSON.stringify(count) : "nothing wrong"}`);
        for (const kind of Object.keys(count)) {
          const some = list.filter(f => f.kind === kind);
          for (const f of has("--all") ? some : some.slice(0, 8))
            console.log(`  ${f.kind.padEnd(7)} ${f.room} (${f.at.join(", ")})  ${f.what}`);
          if (!has("--all") && some.length > 8) console.log(`  ${kind.padEnd(7)} ... ${some.length - 8} more (--all)`);
        }
        console.log(`(${((Date.now() - t0) / 1000).toFixed(1)} s)`);
      }
  }
  if (errors.length) (console.error("page errors:\n  " + errors.join("\n  ")), (bad += errors.length));
  await b.close();
  process.exit(bad ? 1 : 0);
})().catch(e => {
  console.error(e);
  process.exit(2);
});
