// The rooms of the Scrap Tail one by one, without the generator: node drift-next/tools/tail-yard.js OUT kind[:seed[:w:d]] ... (--shots 2: how many views of each; --run "code" run before the pictures; --size 640x360)
// Makes a tiny stand-in for K (js/50-tail.js) and puts all views on one sheet. Also `--list hauler`: every room kind of a hull.
const { chromium } = require("playwright");
const path = require("path");
const args = process.argv.slice(2),
  take = (k, d) => (args.includes(k) ? args.splice(args.indexOf(k), 2)[1] : d),
  views = +take("--shots", 2),
  code = take("--run", ""),
  cols = +take("--cols", 2),
  cam = take("--cam", ""),
  list = take("--list", ""),
  size = take("--size", "640x360").split("x").map(Number),
  [out, ...kinds] = args;
// ---- runs in the page ----
function yardSetup() {
  window.yardK = function (r, room, hull, rnd, doors, movers, rooms) {
    const K = { r, room, ...room, w: room.x1 - room.x0, d: room.z1 - room.z0, hull, pal: hull.pal, rnd, doors, plan: { rooms: [room], doors: doors.map(d => d.door) }, run: { hull: hull.id, seed: 1 }, taken: [], ticks: [], enters: [], uses: [], lights: [], walls: {} };
    const S = 0.25, nx = Math.round(K.w / S), nz = Math.round(K.d / S), grid = new Uint8Array(nx * nz), way = new Uint8Array(nx * nz);
    const each = (x0, z0, x1, z1, fn) => { for (let i = Math.max(0, Math.floor((x0 - K.x0) / S + 1e-6)); i < Math.min(nx, Math.ceil((x1 - K.x0) / S - 1e-6)); i++) for (let j = Math.max(0, Math.floor((z0 - K.z0) / S + 1e-6)); j < Math.min(nz, Math.ceil((z1 - K.z0) / S - 1e-6)); j++) if (fn(j * nx + i, i, j) === false) return false; return true; };
    for (const d of doors) each(d.inX - 0.75, d.inZ - 0.75, d.inX + 0.75, d.inZ + 0.75, k => void (way[k] = 1));
    // are all doors still joined, for a body 0.35 wide each way
    const joined = () => {
      const ok = k => { const i = k % nx, j = (k / nx) | 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (i + a < 0 || j + b < 0 || i + a >= nx || j + b >= nz || grid[(j + b) * nx + i + a] === 1) return false; return true; };
      const at = d => Math.floor((d.inZ - K.z0) / S) * nx + Math.floor((d.inX - K.x0) / S);
      const seen = new Set([at(doors[0])]), q = [at(doors[0])];
      while (q.length) { const k = q.pop(); for (const n of [k - 1, k + 1, k - nx, k + nx]) if (n >= 0 && n < nx * nz && !seen.has(n) && ok(n)) seen.add(n), q.push(n); }
      return doors.every(d => seen.has(at(d)));
    };
    K.clear = (x0, z0, x1, z1) => {
      if (x0 < K.x0 - 1e-6 || z0 < K.z0 - 1e-6 || x1 > K.x1 + 1e-6 || z1 > K.z1 + 1e-6) return false;
      if (!each(x0, z0, x1, z1, k => !grid[k] && !way[k])) return false;
      each(x0, z0, x1, z1, k => void (grid[k] = 1));
      const ok = joined();
      each(x0, z0, x1, z1, k => void (grid[k] = 0));
      return ok;
    };
    K.take = (x0, z0, x1, z1) => { const t = [x0, z0, x1, z1]; K.taken.push(t), each(...t, k => void (grid[k] = 1)); return t; };
    K.free = t => { K.taken.splice(K.taken.indexOf(t), 1), grid.fill(0); for (const v of K.taken) each(...v, k => void (grid[k] = 1)); };
    K.along = (len, deep, o = {}) => {
      const tries = [];
      for (const side of ["N", "S", "W", "E"]) {
        if ((o.side && o.side !== side) || (o.not || []).includes(side)) continue;
        const ax = side === "N" || side === "S", [a, b] = ax ? [K.x0, K.x1] : [K.z0, K.z1];
        for (let u = a; u + len <= b + 1e-6; u += 0.25) tries.push([side, u]);
      }
      let pick = rnd.mix(tries);
      if (o.far) { const f = ([s, u]) => { const x = s === "W" ? K.x0 : s === "E" ? K.x1 : u, z = s === "N" ? K.z0 : s === "S" ? K.z1 : u; return Math.hypot(x - doors[0].x, z - doors[0].z); }; pick.sort((p, q) => f(q) - f(p)); }
      for (const [side, a] of pick) {
        const b = a + len, box = { N: [a, K.z0, b, K.z0 + deep], S: [a, K.z1 - deep, b, K.z1], W: [K.x0, a, K.x0 + deep, b], E: [K.x1 - deep, a, K.x1, b] }[side];
        if (!K.clear(...box)) continue;
        const took = K.take(...box);
        return { took, side, a, b, put: K.wall[side], x0: box[0], z0: box[1], x1: box[2], z1: box[3], yaw: TAIL_YAW[side] };
      }
      return null;
    };
    K.spot = (w, d, o = {}) => {
      for (let i = 0; i < 60; i++) {
        const x = K.x0 + w / 2 + Math.floor(rnd() * ((K.w - w) / 0.25 + 1)) * 0.25, z = K.z0 + d / 2 + Math.floor(rnd() * ((K.d - d) / 0.25 + 1)) * 0.25;
        if (!K.clear(x - w / 2, z - d / 2, x + w / 2, z + d / 2)) continue;
        const took = K.take(x - w / 2, z - d / 2, x + w / 2, z + d / 2);
        return { x, z, x0: x - w / 2, z0: z - d / 2, x1: x + w / 2, z1: z + d / 2, took, yaw: rnd.int(0, 3) * 1.5708 };
      }
      return null;
    };
    K.mover = m => (movers.push(m), m);
    K.use = u => (K.uses.push(u), u);
    K.tick = f => K.ticks.push(f);
    K.onEnter = f => K.enters.push(f);
    K.light = (l, o = {}) => (l && K.lights.push(l), l);
    K.puts = w => room.put.filter(p => p.what === w);
    K.placed = [];
    K.place = (p, x, z, yaw, y = 0) => { p.spot = [x, z, yaw]; K.placed.push(p); const [a, b] = p.need || [1.2, 0.8], f = Math.abs(Math.sin(yaw)) > 0.5 ? [a / 2, b / 2] : [b / 2, a / 2]; if (!window.yardClean) for (const s of [-1, 1]) for (const q of [-1, 1]) r.box(x + s * f[0] - 0.05, 0, z + q * f[1] - 0.05, x + s * f[0] + 0.05, 0.02, z + q * f[1] + 0.05, [1, 0, 1], { solid: false }); };
    K.say = (id, words) => K.uses.push({ id, words });
    K.steam = (x, z, rr) => (window.yardSteams.push({ at: [x, 0.1, z], r: rr }), null);
    return K;
  };
  window.yardPlace = function (kind, seed, w, d) {
    const T = TAIL.rooms[kind], hull = TAIL.hulls[T.hulls[0]], rnd = tailRnd(kind + seed), q = rnd.fork("size"),
      half = v => Math.round(v * 2) / 2;
    w = w || half(lerp(T.w[0], T.w[1], q())), d = d || half(lerp(T.d[0], T.d[1], q()));
    if (q() < 0.5 && !T.straight) [w, d] = [d, w];
    const h = Array.isArray(T.h) ? half(lerp(T.h[0], T.h[1], q())) : T.h || half(lerp(hull.h[0], hull.h[1], q()) * 2) / 2,
      room = { id: "r1", kind, role: [].concat(T.role)[0], x0: 0, z0: 0, x1: w, z1: d, h, dist: 1, heat: 0.4, air: true, power: 1, tags: [], put: T.role === "way" || T.role === "entry" ? [{ what: "kit", id: "kit0" }] : [{ what: "beat", id: "beatA", need: [2.2, 1.5] }, { what: "aside", id: "asideA", need: [1.5, 1] }, { what: "loot", id: "loot0" }].slice(0, T.role === "side" || T.role === "rest" ? 2 : 3) };
    window.yardSteams = [];
    const rooms = [], movers = [], doors = [], sides = q.mix(["N", "S", "W", "E"]).slice(0, T.role === "side" || T.role === "goal" ? 1 + q.int(0, 1) : 2 + q.int(0, 1)), holes = { N: [], S: [], W: [], E: [] };
    sides.forEach((side, i) => {
      const ax = side === "N" || side === "S", l = ax ? w : d, hw = i === 1 ? 1.8 : 1.28, at = half(1.25 + q() * (l - 2.5)), top = i === 1 ? hull.top || 2.25 : 2.17, line = { N: -0.25, S: d + 0.25, W: -0.25, E: w + 0.25 }[side];
      holes[side].push([at - hw / 2, at + hw / 2, top]);
      const x = ax ? at : line, z = ax ? line : at, o = TAIL_OUT[side];
      doors.push({ door: { id: "d" + i, kind: i === 1 ? "arch" : "door", ax: ax ? 0 : 2, line, at, w: i === 1 ? 1.8 : 1 }, side, at, w: hw, x, z, inX: x + o[0] * 1.15, inZ: z + o[2] * 1.15, top });
    });
    const r = new Room("yard", [-0.25, -0.25, w + 0.25, d + 0.25], hull.amb);
    r.haze = hull.haze;
    rooms.push(r);
    const K = yardK(r, room, hull, rnd.fork("furnish"), doors, movers, rooms);
    K.wall = {};
    if (T.shell !== "own") {
      hull.deck(r, 0, 0, w, d, h, { room, rnd });
      for (const [s, line, a, b] of [["N", 0, 0, w], ["S", d, 0, w], ["W", 0, 0, d], ["E", w, 0, d]]) K.wall[s] = hull.wall(r, s, line, a, b, h, holes[s], { room, rnd });
    }
    K.holes = holes;
    doors.forEach((o, i) => {
      if (i === 1) {
        hull.arch(r, o.door.ax, o.door.line, o.at - o.w / 2, o.at + o.w / 2, o.top);
        // a stub behind it
        const t = TAIL_OUT[o.side], x = o.x - t[0] * 1.75, z = o.z - t[2] * 1.75, b = [x - 1.5, z - 1.5, x + 1.5, z + 1.5], n = new Room("stub", [b[0] - 0.25, b[1] - 0.25, b[2] + 0.25, b[3] + 0.25], hull.amb), back = { N: "S", S: "N", W: "E", E: "W" }[o.side], hs = Math.min(h, hull.h[1]);
        hull.deck(n, ...b, hs, {});
        for (const [s, line, p, q2] of [["N", b[1], b[0], b[2]], ["S", b[3], b[0], b[2]], ["W", b[0], b[1], b[3]], ["E", b[2], b[1], b[3]]]) hull.wall(n, s, line, p, q2, hs, s === back ? [[o.at - o.w / 2, o.at + o.w / 2, o.top]] : [], {});
        n.sees.push(r), r.sees.push(n), rooms.push(n);
      } else {
        const f = o.door.ax ? slideDoorZ : slideDoor;
        f([r], movers, o.x, o.z, { name: o.door.id, c: hull.leaf });
      }
    });
    tailHoldFloor(K);
    if (T.build) { const it = T.build(K); if (it && it.next) runAll(it); }
    for (const p of room.put) if (p.spot) K.place(p, ...p.spot);
    window.YK = K;
    return { rooms, movers, spawn: [doors[0].inX, doors[0].inZ, 0], uses: [], steams: window.yardSteams, tick: dt => K.ticks.forEach(f => f(dt)), yard: K };
  };
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: size[0], height: size[1] } });
  p.on("pageerror", e => console.log("ERR", e.message));
  p.on("console", m => ["error", "warning"].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && console.log(m.text().slice(0, 600)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  await p.evaluate(yardSetup);
  if (process.env.YARD_PRE) await p.addScriptTag({ path: process.env.YARD_PRE });
  let todo = kinds;
  if (list) todo = (await p.evaluate(h => Object.values(TAIL.rooms).filter(r => r.hulls.includes(h)).map(r => r.id), list)).concat(kinds);
  const pics = [];
  for (const k of todo) {
    const [kind, seed = "1", w, d] = k.split(":");
    const got = await p.evaluate(
      ([kind, seed, w, d, views, code, cam]) => {
        const pics = [];
        try {
          document.getElementById("start").hidden = true;
          if (kind.startsWith("@")) placeOpen(kind.slice(1)); // (a whole place)
          else (addPlace("yard", () => yardPlace(kind, seed, w, d)), placeOpen("yard"));
          if (PLACE.ready) PLACE.ready();
          const K = PLACE.yard;
          if (typeof stealthOpen === "function") STEAM.all = (PLACE.steams || []).map(s => Object.assign(s, { thick: 1, life: Infinity, seed: s.at[0], lit: [] }));
          if (PLACE.tick) for (let i = 0; i < 6; i++) PLACE.tick(1 / 30);
          if (code) (0, eval)(code);
          const at = [];
          if (cam) for (const c of cam.split(";")) at.push(c.split(",").map(Number));
          else {
            const mx = K.w / 2, mz = K.d / 2, S = K.doors.map(o => [o.inX, o.inZ]), f = [[0.5, 0.5], [K.w - 0.5, 0.5], [0.5, K.d - 0.5], [K.w - 0.5, K.d - 0.5]].sort((a, b) => Math.hypot(b[0] - S[0][0], b[1] - S[0][1]) - Math.hypot(a[0] - S[0][0], a[1] - S[0][1]));
            for (const [x, z] of [S[0], ...f].slice(0, views)) at.push([x, z, (Math.atan2(mz - z, mx - x) * 180) / Math.PI, K.h > 4 ? 6 : -5]);
          }
          for (const v of at) {
            bodyPlace(v[0], v[1], (v[2] * Math.PI) / 180);
            BODY.pitch = ((v[3] || 0) * Math.PI) / 180;
            BODY.low = v[4] || 0;
            const c = bodyCam(1);
            useLook(c);
            drawFrame(c, 0);
            pics.push(cv.toDataURL("image/png"));
          }
          return { pics, say: `${kind}:${seed} ${K ? K.w + "x" + K.d + "x" + K.h : ""} boxes ${PLACE.rooms.reduce((a, r) => a + r.list.length, 0)} lamps ${PLACE.rooms.reduce((a, r) => a + r.lamps.length, 0)} movers ${PLACE.movers.length} uses ${PLACE.uses.length + (K ? K.uses.length : 0)} homeless ${K ? K.room.put.filter(q => !q.spot).map(q => q.id) : ""}` };
        } catch (e) {
          return { pics, say: "FAULT " + kind + ": " + e.message + "\n" + (e.stack || "").split("\n").slice(1, 5).join("\n") };
        }
      },
      [kind, seed, +w || 0, +d || 0, views, code, cam],
    );
    console.log(got.say);
    pics.push(...got.pics);
  }
  // one sheet
  if (pics.length) {
    const sheet = await p.evaluate(
      async ([pics, cols, w, h]) => {
        const c = document.createElement("canvas"), rows = Math.ceil(pics.length / cols);
        c.width = w * cols, c.height = h * rows;
        const g = c.getContext("2d");
        for (let i = 0; i < pics.length; i++) { const im = new Image(); im.src = pics[i]; await im.decode(); g.drawImage(im, (i % cols) * w, Math.floor(i / cols) * h, w, h); }
        return c.toDataURL("image/png");
      },
      [pics, Math.min(cols, pics.length), ...size],
    );
    require("fs").writeFileSync(out, Buffer.from(sheet.split(",")[1], "base64"));
  }
  await b.close();
})();
