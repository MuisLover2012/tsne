// ===== draw: one frame. Shadows of the lamps, the rooms you can see, glass, dust, corners and air at half size, glow, finish =====
const DRAW = {
  h: 360, // about how many lines the picture has; the screen shows them as whole square pixels
  size: 512, // a shadow map's side
  maps: 64, // the most lamps with a shadow map
  live: 8, // lamps near you that also throw the shadows of moving things
  auto: true, // lower the cost by itself when frames come late
  level: 0,
  lamps: [],
  packs: [],
  lost: false,
};
// what each level of cost buys: samples for corners, air and mirror; screen pixels added to each picture pixel; specks of dust.
// From level 2 on, shadows have hard edges
const LEVELS = [
  { steps: [10, 10, 14], up: 0, dust: 260 },
  { steps: [8, 6, 10], up: 0, dust: 200 },
  { steps: [6, 4, 0], up: 0, dust: 120 },
  { steps: [6, 4, 0], up: 1, dust: 120 },
  { steps: [5, 0, 0], up: 2, dust: 0 },
];
const LAMP_FLOATS = 32,
  ONE = matMove(0, 0, 0);
let progScene, progShadow, progAir, progBlur, progFinish, progDust, shadowFb, emptyVao;
function drawInit() {
  drawMake();
  addEventListener("resize", drawSize);
  // the card may be taken away (sleep, a driver starting again): wait, then build everything anew
  cv.addEventListener("webglcontextlost", e => (e.preventDefault(), (DRAW.lost = true)));
  cv.addEventListener("webglcontextrestored", () => {
    gl.getExtension("EXT_color_buffer_float");
    for (const k of ["main", "air", "air2", "glow", "glow2", "wide", "wide2"]) DRAW[k] = null;
    DRAW.packs.length = 0;
    DRAW.still = DRAW.moving = DRAW.near = null;
    drawMake();
    DRAW.lost = false;
    if (PLACE) drawPlace();
  });
}
// everything on the card that does not depend on the place
function drawMake() {
  [progScene, progShadow, progAir, progBlur, progFinish, progDust] = glPrograms(
    [SCENE_VS, SCENE_FS],
    [SHADOW_VS, SHADOW_FS],
    [FULL_VS, AIR_FS],
    [FULL_VS, BLUR_FS],
    [FULL_VS, FINISH_FS],
    [DUST_VS, DUST_FS],
  );
  for (const p of [progScene, progShadow, progAir, progDust]) {
    const i = gl.getUniformBlockIndex(p.p, "Lamps");
    if (i !== gl.INVALID_INDEX) gl.uniformBlockBinding(p.p, i, 0);
  }
  emptyVao = gl.createVertexArray();
  shadowFb = gl.createFramebuffer();
  DRAW.lampData = new Float32Array(MAX_LAMPS * LAMP_FLOATS);
  DRAW.lampBuf = gl.createBuffer();
  gl.bindBuffer(gl.UNIFORM_BUFFER, DRAW.lampBuf);
  gl.bufferData(gl.UNIFORM_BUFFER, DRAW.lampData.byteLength, gl.DYNAMIC_DRAW);
  gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, DRAW.lampBuf);
  DRAW.moving = shadowMaps(DRAW.live, null);
  drawSize();
}
// a stack of n shadow maps
function shadowMaps(n, old) {
  if (old && old.n >= n) return old;
  if (old) gl.deleteTexture(old.tex);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.DEPTH_COMPONENT24, DRAW.size, DRAW.size, n);
  glSampling(gl.TEXTURE_2D_ARRAY, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  return { tex, n };
}
// the pictures a frame goes through, for the window's shape; the screen gets whole square pixels
function drawSize() {
  const dpr = devicePixelRatio || 1,
    sw = innerWidth * dpr,
    sh = innerHeight * dpr,
    up = Math.max(1, Math.round(sh / DRAW.h)) + LEVELS[DRAW.level].up,
    w = Math.max(8, Math.ceil(sw / up)),
    h = Math.max(8, Math.ceil(sh / up));
  if (DRAW.main && DRAW.main.w === w && DRAW.main.h === h && DRAW.up === up) return;
  for (const k of ["main", "air", "air2", "glow", "glow2", "wide", "wide2"]) if (DRAW[k]) glFreeTarget(DRAW[k]);
  const hw = w >> 1,
    hh = h >> 1;
  Object.assign(DRAW, {
    up,
    main: glTarget(w, h, true),
    air: glTarget(hw, hh),
    air2: glTarget(hw, hh),
    glow: glTarget(hw, hh),
    glow2: glTarget(hw, hh),
    wide: glTarget(hw >> 1, hh >> 1),
    wide2: glTarget(hw >> 1, hh >> 1),
  });
  cv.width = w * up;
  cv.height = h * up;
  cv.style.width = cv.width / dpr + "px";
  cv.style.height = cv.height / dpr + "px";
}

// ----- what is sent to the card -----
// send a list of boxes: cut in chunks of `cell` metres, the biggest first in each, so far chunks draw only what can be seen
const drawPack = (boxes, cell) => runAll(packSteps(boxes, cell));
function* packSteps(boxes, cell) {
  const groups = new Map();
  let k = 0;
  for (const b of boxes.list) {
    if (!(++k % 200)) yield;
    boxTurn(b);
    b.size = boxSize(b);
    const mid = i => (b.lo[i] + b.hi[i]) / 2,
      long = Math.max(b.hi[0] - b.lo[0], b.hi[2] - b.lo[2]) > cell * 1.5,
      key =
        (b.kind === "glass" ? "g" : "") +
        (!cell ? "" : long ? "long" : Math.floor(mid(0) / cell) + "," + Math.floor(mid(2) / cell));
    groups.has(key) ? groups.get(key).push(b) : groups.set(key, [b]);
  }
  const bytes = new DataView(new ArrayBuffer(Math.max(1, boxes.list.length) * BOX_BYTES)),
    pack = { buf: gl.createBuffer(), chunks: [], glass: false, at: [0, 0, 0], r: 0 };
  let n = 0;
  for (const [key, list] of groups) {
    if (n) yield;
    list.sort((p, q) => q.size - p.size);
    const ch = { vao: gl.createVertexArray(), from: n, n: list.length, glass: key[0] === "g", sizes: new Float32Array(list.map(b => b.size)), lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }; // prettier-ignore
    for (const b of list) {
      boxWrite(b, n++, bytes, DRAW.faceOf, boxes);
      for (let i = 0; i < 3; i++) ((ch.lo[i] = Math.min(ch.lo[i], b.lo[i])), (ch.hi[i] = Math.max(ch.hi[i], b.hi[i])));
    }
    if (ch.glass) pack.glass = true;
    pack.chunks.push(ch);
  }
  yield;
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, pack.buf);
  gl.bufferData(gl.ARRAY_BUFFER, bytes.buffer, gl.STATIC_DRAW);
  for (const ch of pack.chunks) {
    gl.bindVertexArray(ch.vao);
    const at = ch.from * BOX_BYTES;
    [
      [3, gl.FLOAT, false, 0],
      [3, gl.FLOAT, false, 12],
      [4, gl.UNSIGNED_BYTE, true, 24],
      [4, gl.UNSIGNED_BYTE, true, 28],
      [4, gl.SHORT, true, 32],
      [4, gl.SHORT, true, 40],
      [3, gl.SHORT, true, 48],
      [3, gl.UNSIGNED_BYTE, true, 56],
    ].forEach(([k, type, norm, o], i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, k, type, norm, BOX_BYTES, at + o);
      gl.vertexAttribDivisor(i, 1);
    });
  }
  gl.bindVertexArray(null);
  // a ball round all of it, to ask quickly if it can be seen
  if (pack.chunks.length) {
    const lo = [0, 1, 2].map(i => Math.min(...pack.chunks.map(c => c.lo[i]))),
      hi = [0, 1, 2].map(i => Math.max(...pack.chunks.map(c => c.hi[i])));
    pack.at = lo.map((v, i) => (v + hi[i]) / 2);
    pack.r = Math.hypot(...lo.map((v, i) => hi[i] - v)) / 2;
  }
  DRAW.packs.push(pack);
  return pack;
}
function drawUnpack(pack) {
  for (const c of pack.chunks) gl.deleteVertexArray(c.vao);
  gl.deleteBuffer(pack.buf);
  const i = DRAW.packs.indexOf(pack);
  if (i >= 0) DRAW.packs.splice(i, 1);
}
// a new place: its boxes go to the card, lamps get their numbers and shadow maps, and every spot of floor its list of lamps
const drawPlace = () => runAll(placeSteps());
function* placeSteps() {
  while (DRAW.packs.length) drawUnpack(DRAW.packs[0]);
  let all = PLACE.rooms.flatMap(r => r.lamps);
  if (all.length > MAX_LAMPS)
    console.warn(`${all.length} lamps in ${PLACE.id}; the card takes ${MAX_LAMPS}, the weakest stay dark`);
  all = all.sort((a, b) => b.power * b.reach - a.power * a.reach).slice(0, MAX_LAMPS);
  DRAW.lamps = all;
  DRAW.far = new Float32Array(MAX_LAMPS); // how far each lamp is from you, and how long its moving map has waited (typed lists make no garbage)
  DRAW.age = new Float32Array(MAX_LAMPS);
  DRAW.faceOf = new Map();
  let maps = 0;
  PLACE.rooms.forEach((r, i) => ((r.id = i), (r.seen = { on: 0, box: new Float32Array(4), peek: null })));
  all.forEach((l, i) => {
    // (the older setting `flicker` becomes one of the three ways to fail; it must not blink by itself any more)
    if (l.flicker && !l.fail)
      ((l.fail = ["dip", "stutter", "start"][Math.floor(hash(l.at[0] * 1.9 + l.at[2]) * 2.99)]),
        (l.failing = l.flicker),
        (l.flicker = 0));
    const shade = l.shadow ?? l.reach > 2;
    Object.assign(l, {
      id: i,
      map: shade && maps < DRAW.maps ? maps++ : -1,
      stale: true,
      slot: -1,
      liveStale: true,
      near: false,
      mat: lampMat(l),
      flick: 1,
      burn: lampBurn(l),
    });
    l.rooms = PLACE.rooms.filter(r => r === l.room || r.sees.includes(l.room));
    for (const f of [l.face, ...(l.faces || [])]) if (f) DRAW.faceOf.set(f, i);
  });
  for (const r of PLACE.rooms) r.shades = all.filter(l => l.map >= 0 && l.rooms.includes(r)); // (the lamps that can throw a shadow in it)
  for (const r of PLACE.rooms) ((r.gpu = yield* packSteps(r, r.cell || 4)), yield);
  for (const l of all) l.chunks = PLACE.rooms.flatMap(r => r.gpu.chunks).filter(c => !c.glass && ballMeets(c, l.at, l.reach));
  for (const m of PLACE.movers) (moverReady(m), yield);
  DRAW.still = shadowMaps(Math.max(1, maps), DRAW.still);
  DRAW.slots = new Array(DRAW.live).fill(null);
  DRAW.fresh = true;
  yield;
  yield* lampSteps();
}
// does the ball at p with radius r touch the box of a chunk
function ballMeets(c, p, r) {
  let d = 0;
  for (let i = 0; i < 3; i++) {
    const v = p[i] < c.lo[i] ? c.lo[i] - p[i] : p[i] > c.hi[i] ? p[i] - c.hi[i] : 0;
    d += v * v;
  }
  return d < r * r;
}
// for every cell of floor in every room, the lamps that light it, the strongest first
function* lampSteps() {
  const size = 1.5,
    out = [];
  for (const r of PLACE.rooms) {
    const [x0, z0, x1, z1] = r.bounds,
      nx = clamp(Math.ceil((x1 - x0) / size), 1, 64),
      nz = clamp(Math.ceil((z1 - z0) / size), 1, 64),
      cx = (x1 - x0) / nx,
      cz = (z1 - z0) / nz,
      lamps = DRAW.lamps.filter(l => l.rooms.includes(r) && (l.room === r || l.map >= 0));
    r.grid = new Int32Array([out.length / 4, nx, nz, 0]);
    r.cells = new Float32Array([x0, z0, 1 / cx, 1 / cz]);
    r.amb3 = new Float32Array(r.amb);
    for (let j = 0; j < nz; j++, yield)
      for (let i = 0; i < nx; i++) {
        const a = x0 + i * cx,
          b = z0 + j * cz,
          best = lamps
            .map(l => {
              const d = Math.hypot(l.at[0] - clamp(l.at[0], a, a + cx), l.at[2] - clamp(l.at[2], b, b + cz)),
                k = Math.max(0, 1 - d / l.reach);
              return [((l.power * k * k) / (1 + d * d * 0.55)) * (l.room === r ? 1.4 : 1), l.id];
            })
            .filter(v => v[0] > 0)
            .sort((p, q) => q[0] - p[0]);
        for (let k = 0; k < CELL_LAMPS; k++) out.push(k < best.length ? best[k][1] : 255);
      }
  }
  const h = Math.max(1, Math.ceil(out.length / 1024)),
    data = new Uint8Array(h * 1024).fill(255);
  data.set(out);
  if (DRAW.near) gl.deleteTexture(DRAW.near);
  DRAW.near = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, DRAW.near);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8UI, 256, h);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, h, gl.RGBA_INTEGER, gl.UNSIGNED_BYTE, data);
  glSampling(gl.TEXTURE_2D, gl.NEAREST);
}
// what a lamp sees, as a matrix for its shadow map
function lampMat(l) {
  const k0 = Math.hypot(...l.dir),
    b = l.dir.map(v => -v / k0),
    side = Math.abs(b[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
    r = [side[1] * b[2] - side[2] * b[1], side[2] * b[0] - side[0] * b[2], side[0] * b[1] - side[1] * b[0]],
    k = Math.hypot(...r),
    rr = r.map(v => v / k),
    u = [b[1] * rr[2] - b[2] * rr[1], b[2] * rr[0] - b[0] * rr[2], b[0] * rr[1] - b[1] * rr[0]];
  return matMul(matLens((Math.min(l.cone, 150) * Math.PI) / 180, 1, 0.05, l.reach), matView(l.at, rr, u, b));
}
// the colour a lamp burns with: warm ones are sodium lamps, deep orange, deepest in small rooms; cold ones stay as they are.
// `pure: true` on a lamp keeps the colour it was given
const SODIUM = { hall: [1.06, 0.82, 0.5], room: [1.1, 0.74, 0.4] };
function lampBurn(l) {
  const [r, g, b] = l.c,
    warm = l.pure ? 0 : clamp((r - b) / Math.max(r, 0.01) / 0.4, 0, 1),
    q = l.room.bounds,
    s = (q[2] - q[0]) * (q[3] - q[1]) > 0 && Math.min(q[2] - q[0], q[3] - q[1]) < 4 ? SODIUM.hall : SODIUM.room;
  return l.c.map((v, i) => v * lerp(1, s[i], warm));
}
// lamps that fail. A lamp's `fail`: "dip" (sinks slowly and comes back), "stutter" (two or three catches, now and then), "start" (tries to
// light, dies, tries again, burns a while). `failing` 0 to 1: how often. l.flick (0 to 1) is what is left of its light, on top of `on`.
// Never a strobe: only one lamp of the place catches at a time, and never more than two and a half times a second.
// SET.steady (the setting "Steady lights") stops it all. lampBuzz(lamp, what), if there is one, is told when it starts: "dip", "catch", "try", "lit"
const FLICK = { busy: 0, t: 0 };
function lampsFail(time) {
  const F = FLICK,
    t = time < F.t || time > F.t + 1 ? (F.busy = 0, time) : time, // prettier-ignore
    calm = typeof SET !== "undefined" && !!SET.steady;
  F.t = t;
  for (const l of DRAW.lamps) {
    if (!l.fail) continue;
    if (calm || l.on <= 0.004) {
      l.flick = l.fail === "start" ? 0.8 : 1;
      l.act = null;
      continue;
    }
    if (!l.act || Math.abs(t - l.from) > 60) lampRest(l, t, 0.3);
    const u = t - l.from;
    if (l.act === "rest") {
      l.flick = l.dark ? 0.03 : 0.985 + 0.015 * Math.sin(t * 7 + l.id); // (no more than a breath)
      if (u < l.long || (l.fail !== "dip" && t < F.busy)) continue;
      l.act = l.fail;
      l.from = t;
      l.turn = (l.turn || 0) + 1;
      if (l.fail === "stutter") ((l.long = hash(l.turn + l.id) < 0.5 ? 0.95 : 1.4), (F.busy = t + l.long + 0.4));
      else if (l.fail === "start") ((l.long = 0.9), (l.good = !!l.dark && l.turn % 4 === 0), (F.busy = t + 1.3));
      else l.long = 2.5 + 2 * hash(l.turn + l.id);
      if (typeof lampBuzz === "function")
        lampBuzz(l, l.fail === "dip" ? "dip" : l.fail === "stutter" ? "catch" : l.good ? "lit" : "try");
      continue;
    }
    const v = u / l.long;
    if (v >= 1) {
      if (l.fail === "start") l.dark = !l.good;
      lampRest(l, t, 1);
    } else if (l.act === "dip") l.flick = 1 - 0.62 * smooth(Math.min(1, Math.min(v, 1 - v) * 2.6));
    else if (l.act === "stutter") {
      // a catch every 0.45 s: gone in 0.05 s, back in 0.2
      const c = (u % 0.45) / 0.45;
      l.flick = c < 0.12 ? 1 - 0.75 * (c / 0.12) : c < 0.3 ? 0.25 : Math.min(1, 0.25 + ((c - 0.3) / 0.45) * 0.75);
    } else if (l.good) l.flick = 0.03 + 0.97 * smooth(v);
    else if (!l.dark)
      l.flick = 1 - 0.97 * smooth(Math.min(1, v * 1.6)); // (it dies)
    else l.flick = 0.03 + 0.45 * smooth(Math.min(1, Math.min(v * 6, (1 - v) * 1.6)));
  }
}
// let a failing lamp be for a while
function lampRest(l, t, k) {
  const h = hash(l.id * 3.7 + (l.turn || 0) * 1.3),
    often = 1.6 - (l.failing ?? 0.5) * 1.2;
  l.act = "rest";
  l.from = t;
  l.long = (l.fail === "start" ? (l.dark ? 0.8 + h * 1.6 : 7 + h * 9) : l.fail === "dip" ? 5 + h * 11 : 4 + h * 10) * often * k;
}
// how the lamps are this frame
function sendLamps() {
  const d = DRAW.lampData;
  let o = 0;
  for (const l of DRAW.lamps) {
    const on = l.on * l.flick,
      k = l.power * on;
    d[o] = l.at[0];
    d[o + 1] = l.at[1];
    d[o + 2] = l.at[2];
    d[o + 3] = l.reach;
    d[o + 4] = l.burn[0] * k;
    d[o + 5] = l.burn[1] * k;
    d[o + 6] = l.burn[2] * k;
    d[o + 7] = on > 0.004 ? Math.max(l.fill, 0.001) : 0;
    d[o + 8] = l.map;
    d[o + 9] = l.room.id;
    d[o + 10] = l.slot;
    d[o + 11] = on;
    d[o + 12] = l.dir[0];
    d[o + 13] = l.dir[1];
    d[o + 14] = l.dir[2];
    d[o + 15] = l.cone < 140 ? Math.cos((l.cone * Math.PI) / 360) : 0;
    d.set(l.mat, o + 16);
    o += LAMP_FLOATS;
  }
  gl.bindBuffer(gl.UNIFORM_BUFFER, DRAW.lampBuf);
  gl.bufferSubData(gl.UNIFORM_BUFFER, 0, d, 0, Math.max(o, LAMP_FLOATS));
}

// ----- things that move, and shadows -----
// what drawing needs to know of a mover: its boxes on the card, its matrix, a ball round it, how long it has been still
function moverReady(m) {
  if (m.gpu && DRAW.packs.includes(m.gpu)) drawUnpack(m.gpu);
  m.gpu = drawPack(m, 0);
  m.hard = null;
  m.dirty = false;
  m.now = new Float32Array(ONE);
  m.now[12] = NaN; // (nowhere yet: so one that stands at 0, 0, 0 counts as put there too)
  m.ball = new Float64Array([1e6, 0, 0, m.gpu.r]); // (its middle and radius; a typed list, so writing it makes no garbage)
  m.idle = m.person ? 0 : 999; // (what stands still belongs to the still shadow maps)
  m.baked = false;
  m.gone = false;
}
// where every mover is now; tells the lamps near those that moved
function moversLook() {
  lampsMoved();
  for (const m of PLACE.movers) {
    if (!m.gpu || m.dirty) moverReady(m);
    if (m.eye || (m.hidden && m.gone)) continue;
    const t = m.now,
      gone = !!m.hidden;
    let moved = gone !== m.gone;
    m.gone = gone;
    if (m.mat) {
      for (let i = 0; i < 16; i++) if (t[i] !== Math.fround(m.mat[i])) ((t[i] = m.mat[i]), (moved = true));
    } else for (let i = 0; i < 3; i++) if (t[12 + i] !== Math.fround(m.at[i])) ((t[12 + i] = m.at[i]), (moved = true));
    if (moved) {
      if (m.ball[0] < 1e5) lampsStir(m, m.baked);
      const c = m.gpu.at;
      for (let i = 0; i < 3; i++) m.ball[i] = t[i] * c[0] + t[4 + i] * c[1] + t[8 + i] * c[2] + t[12 + i];
      m.ball[3] =
        m.gpu.r *
        Math.sqrt(
          Math.max(
            t[0] * t[0] + t[1] * t[1] + t[2] * t[2],
            t[4] * t[4] + t[5] * t[5] + t[6] * t[6],
            t[8] * t[8] + t[9] * t[9] + t[10] * t[10],
          ),
        );
      if (m.idle < 999) m.idle = 0;
      m.baked = false;
      lampsStir(m, false);
    } else if (m.idle < 40) m.idle++;
    if (!m.person && !m.baked && m.idle >= 40) {
      m.baked = true;
      m.idle = 0;
      lampsStir(m, true);
    }
  }
}
// the lamps that can throw the shadow of mover m, kept with it: asked anew only once it, or a lamp, is half a metre from where it was
// (with 300 moving pieces and 50 lamps, asking all of them for all of them was most of our time in a frame)
const NO_LAMPS = [],
  LAMPS_GONE = { turn: 0 };
function lampsBy(m) {
  const r = m.room,
    shades = r && r.shades;
  if (!shades) return NO_LAMPS;
  const k = (m.by ||= { list: [], at: new Float64Array(4), shades: null, turn: 0 }),
    p = k.at,
    b = m.ball,
    x = b[0] - p[0],
    y = b[1] - p[1],
    z = b[2] - p[2];
  if (k.shades === shades && k.turn === LAMPS_GONE.turn && x * x + y * y + z * z < 0.25) return k.list;
  k.shades = shades;
  k.turn = LAMPS_GONE.turn;
  p.set(b);
  k.list.length = 0;
  for (const l of shades) if (lampNear(l, b, 1.01)) k.list.push(l);
  return k.list;
}
// does lamp l reach the ball b, with `more` to spare
function lampNear(l, b, more) {
  const x = l.at[0] - b[0],
    y = l.at[1] - b[1],
    z = l.at[2] - b[2],
    r = l.reach + b[3] + more;
  return x * x + y * y + z * z < r * r;
}
// lamps that move (a lift's, a gun's): the lists above are out of date once one is half a metre on
function lampsMoved() {
  for (const l of DRAW.lamps) {
    const w = (l.was ||= new Float64Array([1e6, 0, 0])),
      x = l.at[0] - w[0],
      y = l.at[1] - w[1],
      z = l.at[2] - w[2];
    if (x * x + y * y + z * z > 0.25) (w.set(l.at), LAMPS_GONE.turn++);
  }
}
// can lamp l throw the shadow of mover m
const lampHas = (l, m) => l.map >= 0 && lampNear(l, m.ball, 0) && lampsBy(m).includes(l);
// the lamps that reach mover m must make their maps again: the moving ones, and the still ones too if it was or gets part of them
function lampsStir(m, still) {
  for (const l of lampsBy(m)) {
    if ((l.liveStale && !still) || !lampNear(l, m.ball, 0)) continue;
    l.liveStale = true;
    if (still) l.stale = true;
  }
}
const PLACED = matMove(0, 0, 0),
  P3 = new Float64Array(3);
// how many of a chunk's boxes are at least `size` big
function bigOnes(c, size) {
  const s = c.sizes;
  if (s[c.n - 1] >= size) return c.n;
  let a = 0,
    b = c.n;
  while (a < b) {
    const i = (a + b) >> 1;
    if (s[i] >= size) a = i + 1;
    else b = i;
  }
  return a;
}
// draw a mover with program p, seen from `from`
function drawMover(p, m, mat, from, glass) {
  matBack(mat, from[0], from[1], from[2], P3);
  gl.uniform3f(p.u.uFrom, P3[0], P3[1], P3[2]);
  gl.uniformMatrix4fv(p.u.uModel, false, mat);
  for (const c of m.gpu.chunks) {
    if (c.glass !== glass) continue;
    gl.bindVertexArray(c.vao);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, c.n);
  }
}
// one lamp's map: of everything that stands still, or of what moves
function shadowMap(l, live) {
  const p = progShadow;
  gl.framebufferTextureLayer(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    (live ? DRAW.moving : DRAW.still).tex,
    0,
    live ? l.slot : l.map,
  );
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(p.u.uView, false, l.mat);
  if (!live) {
    gl.uniform3f(p.u.uFrom, l.at[0], l.at[1], l.at[2]);
    gl.uniformMatrix4fv(p.u.uModel, false, ONE);
    for (const c of l.chunks) {
      const n = bigOnes(c, 0.045);
      if (!n) continue;
      gl.bindVertexArray(c.vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, n);
    }
  }
  for (const m of PLACE.movers) if (!m.eye && !m.gone && m.baked !== live && lampHas(l, m) && !lampTiny(l, m)) drawMover(p, m, m.now, l.at, false);
}
// so small from lamp l that its shadow map has no point for it (eyes and mouths under a lamp high up)
function lampTiny(l, m) {
  const x = l.at[0] - m.ball[0],
    y = l.at[1] - m.ball[1],
    z = l.at[2] - m.ball[2],
    r = (m.ball[3] * DRAW.size) / 1.4;
  return r * r < x * x + y * y + z * z;
}
// get the card ready to draw shadow maps
function shadowsStart() {
  gl.useProgram(progShadow.p);
  gl.uniform1f(progShadow.u.uThin, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb);
  gl.viewport(0, 0, DRAW.size, DRAW.size);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(2, 3);
}
// make the maps that are out of date, a few each frame: still ones two at a time (all of them in a place's first frame),
// moving ones for the lamps nearest you
function drawShadows(eye) {
  moversLook();
  const { lamps, slots, far, age } = DRAW;
  let open = false;
  // which lamps have something moving near them, and how far they are
  for (const l of lamps) {
    l.near = false;
    const dx = l.at[0] - eye[0], dy = l.at[1] - eye[1], dz = l.at[2] - eye[2]; // prettier-ignore
    far[l.id] = Math.sqrt(dx * dx + dy * dy + dz * dz);
  }
  for (const m of PLACE.movers) {
    if (m.baked || m.eye || m.gone || !m.room || !m.room.shades) continue;
    for (const l of lampsBy(m)) if (!l.near && l.on > 0.004 && lampNear(l, m.ball, 0) && (l.room.seen.on || anySeen(l.rooms))) l.near = true;
  }
  for (let i = 0; i < slots.length; i++) if (slots[i] && !slots[i].near) ((slots[i].slot = -1), (slots[i] = null));
  for (const l of lamps) {
    if (!l.near || l.slot >= 0) continue;
    let to = -1,
      worst = far[l.id] + 0.8; // (a lamp must be clearly nearer to take another's place)
    for (let i = 0; i < slots.length; i++) {
      if (!slots[i]) { to = i; break; } // prettier-ignore
      if (far[slots[i].id] > worst) ((worst = far[slots[i].id]), (to = i));
    }
    if (to < 0) continue;
    if (slots[to]) slots[to].slot = -1;
    slots[to] = l;
    l.slot = to;
    age[l.id] = 1e6;
    l.liveStale = true;
  }
  let left = DRAW.fresh ? 999 : 2;
  while (left-- > 0) {
    let best = null;
    for (const l of lamps) if (l.stale && l.map >= 0 && (!best || far[l.id] < far[best.id])) best = l;
    if (!best) break;
    if (!open) shadowsStart();
    open = true;
    shadowMap(best, false);
    best.stale = false;
  }
  for (const l of slots) if (l && l.liveStale) age[l.id] += 1 + 6 / (1 + far[l.id]);
  for (let k = DRAW.fresh ? 99 : 3; k > 0; k--) {
    let best = null;
    for (const l of slots) if (l && l.liveStale && (!best || age[l.id] > age[best.id])) best = l;
    if (!best) break;
    if (!open) shadowsStart();
    open = true;
    shadowMap(best, true);
    best.liveStale = false;
    age[best.id] = 0.5;
  }
  DRAW.fresh = false;
  if (open) gl.disable(gl.POLYGON_OFFSET_FILL);
}
// is any of these rooms in view
function anySeen(rooms) {
  for (const r of rooms) if (r.seen.on) return true;
  return false;
}

// ----- what can be seen -----
const CAM = { vp: new Float32Array(16), view: new Float32Array(16), lens: new Float32Array(16), eyes: new Float32Array(16), eye: new Float32Array(3), fwd: [0, 0, 0], right: [0, 0, 0], up: [0, 0, 0], back: [0, 0, 0], thin: 0 }, // prettier-ignore
  SEEN = [],
  RECT = new Float32Array(4),
  PLANES = new Float64Array(20);
// where on the screen the box b (x0, y0, z0, x1, y1, z1) is, -1 to 1, cut to `cut`; false if nowhere. Goes into RECT
function boxOnScreen(b, cut) {
  const m = CAM.vp;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, behind = 0; // prettier-ignore
  for (let i = 0; i < 8; i++) {
    const x = b[i & 1 ? 3 : 0],
      y = b[i & 2 ? 4 : 1],
      z = b[i & 4 ? 5 : 2],
      w = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (w < 0.05) {
      behind++;
      continue;
    }
    const sx = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w,
      sy = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
    x0 = Math.min(x0, sx);
    x1 = Math.max(x1, sx);
    y0 = Math.min(y0, sy);
    y1 = Math.max(y1, sy);
  }
  if (behind === 8) return false;
  if (behind) x0 = y0 = -1, x1 = y1 = 1; // prettier-ignore
  RECT[0] = Math.max(x0, cut[0]);
  RECT[1] = Math.max(y0, cut[1]);
  RECT[2] = Math.min(x1, cut[2]);
  RECT[3] = Math.min(y1, cut[3]);
  return RECT[0] < RECT[2] && RECT[1] < RECT[3];
}
// room r can be seen through the part RECT of the screen; `peek`: only what is round that shut door. True if that is news
function roomMark(r, peek) {
  const s = r.seen,
    b = s.box;
  if (!s.on) {
    s.on = 1;
    s.peek = peek;
    b.set(RECT);
    SEEN.push(r);
    return true;
  }
  if (peek && !s.peek) return false; // (it is open to view already; the wider look shows the door too, or nearly)
  const more =
    RECT[0] < b[0] - 1e-3 || RECT[1] < b[1] - 1e-3 || RECT[2] > b[2] + 1e-3 || RECT[3] > b[3] + 1e-3 || (s.peek && !peek);
  b[0] = Math.min(b[0], RECT[0]);
  b[1] = Math.min(b[1], RECT[1]);
  b[2] = Math.max(b[2], RECT[2]);
  b[3] = Math.max(b[3], RECT[3]);
  if (peek && s.peek !== peek) s.peek = ANY_DOOR;
  if (!peek) s.peek = null;
  return more;
}
const ANY_DOOR = {}, // (seen through more than one shut door: draw what the rectangle holds)
  FULL = new Float32Array([-1, -1, 1, 1]);
// the rooms you can see from `here`, nearest first, into SEEN
function roomsLook(here) {
  for (const r of PLACE.rooms) r.seen.on = 0;
  SEEN.length = 0;
  if (!here) {
    for (const r of PLACE.rooms) (RECT.set(FULL), roomMark(r, null));
    return;
  }
  RECT.set(FULL);
  roomMark(here, null);
  if (!PLACE.portals) {
    for (let i = 0, end = 1; i < end; i++)
      for (const r of SEEN[i].sees) {
        RECT.set(FULL);
        roomMark(r, null);
        if (SEEN[i] === here) end = SEEN.length;
      }
    return;
  }
  for (let i = 0, guard = 0; i < SEEN.length && guard < 200; i++) {
    const r = SEEN[i];
    if (r.seen.peek) continue;
    for (const p of PLACE.portals) {
      const to = p.rooms[0] === r ? p.rooms[1] : p.rooms[1] === r ? p.rooms[0] : null;
      if (!to || to === here || !boxOnScreen(p.box, r.seen.box)) continue;
      guard++;
      const at = SEEN.indexOf(to);
      // (seen wider than before after its own doors were followed: follow them again)
      if (roomMark(to, p.door && p.door.open <= 0.001 ? p : null) && at >= 0 && at <= i && !to.seen.peek)
        (SEEN.splice(at, 1), SEEN.push(to), i--);
    }
  }
}
// the five planes round what is seen through `rect` of the screen
function planesFor(rect) {
  const m = CAM.vp;
  for (let i = 0; i < 4; i++) {
    PLANES[i * 5] = 0;
    const w = m[i * 4 + 3];
    PLANES[i] = m[i * 4] - rect[0] * w;
    PLANES[4 + i] = rect[2] * w - m[i * 4];
    PLANES[8 + i] = m[i * 4 + 1] - rect[1] * w;
    PLANES[12 + i] = rect[3] * w - m[i * 4 + 1];
    PLANES[16 + i] = w;
  }
}
function boxInView(lo, hi) {
  for (let i = 0; i < 20; i += 4) {
    const a = PLANES[i], b = PLANES[i + 1], c = PLANES[i + 2]; // prettier-ignore
    if (a * (a > 0 ? hi[0] : lo[0]) + b * (b > 0 ? hi[1] : lo[1]) + c * (c > 0 ? hi[2] : lo[2]) + PLANES[i + 3] < 0) return false;
  }
  return true;
}
function ballInView(p, r) {
  for (let i = 0; i < 20; i += 4) {
    const a = PLANES[i], b = PLANES[i + 1], c = PLANES[i + 2]; // prettier-ignore
    if (a * p[0] + b * p[1] + c * p[2] + PLANES[i + 3] < -r * Math.sqrt(a * a + b * b + c * c)) return false;
  }
  return true;
}
// is a chunk near the shut door you see this room round (everything is, if you see it openly)
function byDoor(peek, lo, hi, r) {
  if (!peek || peek === ANY_DOOR) return true;
  const b = peek.box;
  for (let i = 0; i < 3; i++) if (lo[i] - r > b[i + 3] + 0.6 || hi[i] + r < b[i] - 0.6) return false;
  return true;
}
// draw the rooms in SEEN: their solid boxes and movers, or their glass
function drawRooms(p, glass) {
  const { main } = DRAW,
    eye = CAM.eye;
  gl.enable(gl.SCISSOR_TEST);
  for (let q = 0; q < SEEN.length; q++) {
    const r = SEEN[glass ? SEEN.length - 1 - q : q],
      s = r.seen,
      x = Math.floor((s.box[0] * 0.5 + 0.5) * main.w),
      y = Math.floor((s.box[1] * 0.5 + 0.5) * main.h);
    planesFor(s.box);
    gl.scissor(x, y, Math.ceil((s.box[2] * 0.5 + 0.5) * main.w) - x, Math.ceil((s.box[3] * 0.5 + 0.5) * main.h) - y);
    roomLight(p, r);
    if (!glass || r.gpu.glass) {
      gl.uniform3fv(p.u.uFrom, eye);
      gl.uniformMatrix4fv(p.u.uModel, false, ONE);
      for (const c of r.gpu.chunks) {
        if (c.glass !== glass || !byDoor(s.peek, c.lo, c.hi, 0) || !boxInView(c.lo, c.hi)) continue;
        const dx = Math.max(c.lo[0] - eye[0], eye[0] - c.hi[0], 0),
          dz = Math.max(c.lo[2] - eye[2], eye[2] - c.hi[2], 0),
          n = bigOnes(c, Math.sqrt(dx * dx + dz * dz) * CAM.thin * 0.7);
        if (!n) continue;
        gl.bindVertexArray(c.vao);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, n);
        DRAW.count += n;
      }
    }
    for (const m of PLACE.movers) {
      if (m.room !== r || m.gone || m.eye || (glass && !m.gpu.glass)) continue;
      const rad = m.ball[3];
      if (!byDoor(s.peek, m.ball, m.ball, rad) || !ballInView(m.ball, rad)) continue;
      // (smaller than a pixel from here: eyes, mouths and puffs of steam across a big hall)
      const mx = m.ball[0] - eye[0],
        my = m.ball[1] - eye[1],
        mz = m.ball[2] - eye[2];
      if (rad * rad < (mx * mx + my * my + mz * mz) * CAM.thin * CAM.thin * 0.8) continue;
      drawMover(p, m, m.now, eye, glass);
      DRAW.count += m.list.length;
    }
  }
  gl.disable(gl.SCISSOR_TEST);
}
// tell program p which room's light it draws in
function roomLight(p, r) {
  gl.uniform3fv(p.u.uAmb, r.amb3);
  gl.uniform4iv(p.u.uGrid, r.grid);
  gl.uniform4fv(p.u.uCells, r.cells);
  gl.uniform1i(p.u.uRoom, r.id);
}
// the four lamps that light the air most round the point you look at; each fades in and out as it joins or leaves the four
const AIR = { near: [null, null, null, null, null], d: new Float32Array(5), i: new Int32Array(4), k: new Float32Array(4) };
function airLamps(here) {
  const { near, d } = AIR,
    x = CAM.eye[0] + CAM.fwd[0] * 3,
    z = CAM.eye[2] + CAM.fwd[2] * 3;
  near.fill(null);
  d.fill(99);
  for (const l of DRAW.lamps) {
    if (l.on <= 0.004 || !here || !l.rooms.includes(here) || (l.map < 0 && l.room !== here)) continue;
    const dx = l.at[0] - x,
      dz = l.at[2] - z;
    let v = Math.sqrt(dx * dx + dz * dz) + (l.reach < 3 ? 2 : 0),
      m = l;
    for (let i = 0; i < 5; i++)
      if (v < d[i]) {
        const dv = d[i], mv = near[i]; // prettier-ignore
        d[i] = v;
        near[i] = m;
        v = dv;
        m = mv;
      }
  }
  for (let i = 0; i < 4; i++) {
    AIR.i[i] = near[i] ? near[i].id : -1;
    AIR.k[i] = clamp((d[4] - d[i]) / 1.5, 0, 1);
  }
}

// ----- the frame -----
function drawFull(target, w, h) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.viewport(0, 0, w, h);
  gl.bindVertexArray(emptyVao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function drawBlur(from, to, x, y, cut) {
  const p = progBlur;
  glUse(p.u.uTex, 0, from.tex);
  gl.uniform2f(p.u.uStep, x / to.w, y / to.h);
  gl.uniform1f(p.u.uCut, cut);
  drawFull(to.fb, to.w, to.h);
}
// where the camera is and what it sees. cam: { eye, yaw, pitch, roll, fov }; yaw 0 looks east, a quarter turn south
function camSet(cam) {
  const C = CAM,
    cy = Math.cos(cam.yaw),
    sy = Math.sin(cam.yaw),
    cp = Math.cos(cam.pitch),
    sp = Math.sin(cam.pitch),
    cr = Math.cos(cam.roll || 0),
    sr = Math.sin(cam.roll || 0),
    u0 = -cy * sp,
    u2 = -sy * sp;
  C.eye[0] = cam.eye[0];
  C.eye[1] = cam.eye[1];
  C.eye[2] = cam.eye[2];
  C.fwd[0] = cy * cp;
  C.fwd[1] = sp;
  C.fwd[2] = sy * cp;
  C.right[0] = -sy * cr + u0 * sr;
  C.right[1] = cp * sr;
  C.right[2] = cy * cr + u2 * sr;
  C.up[0] = u0 * cr + sy * sr;
  C.up[1] = cp * cr;
  C.up[2] = u2 * cr - cy * sr;
  for (let i = 0; i < 3; i++) C.back[i] = -C.fwd[i];
  matLens(cam.fov, DRAW.main.w / DRAW.main.h, 0.04, 90, C.lens);
  matView(C.eye, C.right, C.up, C.back, C.view);
  matMul(C.lens, C.view, C.vp);
  C.thin = (2 * Math.tan(cam.fov / 2)) / DRAW.main.h;
  // where things held in front of the eye are in the world
  for (let i = 0; i < 3; i++) {
    C.eyes[i] = C.right[i];
    C.eyes[4 + i] = C.up[i];
    C.eyes[8 + i] = C.back[i];
    C.eyes[12 + i] = C.eye[i];
  }
  C.eyes[3] = C.eyes[7] = C.eyes[11] = 0;
  C.eyes[15] = 1;
}
// your hands and what they hold: in front of the room, lit where you stand
function drawEyes(p, here) {
  let any = false;
  for (const m of PLACE.movers) {
    if (!m.eye || m.hidden) continue;
    if (!any) {
      any = true;
      gl.depthRange(0, 0.045); // (the nearest slice of the depth: nothing in the room can be in front)
      roomLight(p, here || PLACE.rooms[0]);
      gl.uniform1f(p.u.uT, 0.008);
    }
    if (m.mat) matMul(CAM.eyes, m.mat, m.now);
    else matMul(CAM.eyes, (PLACED.set(m.at, 12), PLACED), m.now);
    drawMover(p, m, m.now, CAM.eye, false);
    if (!m.gpu.glass) continue;
    glassOn(true);
    drawMover(p, m, m.now, CAM.eye, true);
    glassOn(false);
  }
  if (any) gl.depthRange(0, 1);
}
// glass lets through what is behind it and hides nothing
function glassOn(on) {
  if (on) (gl.enable(gl.BLEND), gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE));
  else gl.disable(gl.BLEND);
  gl.depthMask(!on);
}
function drawFrame(cam, time) {
  if (DRAW.lost || !DRAW.main) return;
  drawPace();
  const { main, air, air2, glow, glow2, wide, wide2 } = DRAW,
    q = LEVELS[DRAW.level];
  camSet(cam);
  const here = roomAt(CAM.eye[0], CAM.eye[1], CAM.eye[2]),
    now = time % 1000;
  roomsLook(here);
  gl.disable(gl.BLEND);
  lampsFail(time);
  drawShadows(CAM.eye);
  sendLamps();
  DRAW.count = 0;
  gl.bindFramebuffer(gl.FRAMEBUFFER, main.fb);
  gl.viewport(0, 0, main.w, main.h);
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.depthMask(true);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  if (PLACE.space) spaceDraw(time); // (what is outside the windows: 30-space)
  let p = progScene;
  gl.useProgram(p.p);
  gl.uniformMatrix4fv(p.u.uView, false, CAM.vp);
  gl.uniform3fv(p.u.uEye, CAM.eye);
  gl.uniform1f(p.u.uThin, CAM.thin);
  gl.uniform1f(p.u.uT, 0.025);
  gl.uniform1i(p.u.uSoft, DRAW.level < 2 ? 1 : 0);
  glUse(p.u.uStill, 0, DRAW.still.tex, gl.TEXTURE_2D_ARRAY);
  glUse(p.u.uMoving, 1, DRAW.moving.tex, gl.TEXTURE_2D_ARRAY);
  glUse(p.u.uNear, 2, DRAW.near);
  drawRooms(p, false);
  glassOn(true);
  drawRooms(p, true);
  // dust
  airLamps(here);
  const haze = (here && here.haze) ?? 0.0055;
  if (q.dust) {
    p = progDust;
    gl.useProgram(p.p);
    gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
    gl.uniformMatrix4fv(p.u.uView, false, CAM.vp);
    gl.uniform3fv(p.u.uEye, CAM.eye);
    gl.uniform1f(p.u.uTime, now);
    gl.uniform1f(p.u.uDust, haze * 26);
    gl.uniform1iv(p.u.uAir, AIR.i);
    gl.uniform4fv(p.u.uAirK, AIR.k);
    glUse(p.u.uStill, 0, DRAW.still.tex, gl.TEXTURE_2D_ARRAY);
    glUse(p.u.uMoving, 1, DRAW.moving.tex, gl.TEXTURE_2D_ARRAY);
    gl.bindVertexArray(emptyVao);
    gl.drawArrays(gl.POINTS, 0, q.dust);
    gl.useProgram(progScene.p);
  }
  if (typeof puffsDraw === "function") puffsDraw(time % 1000); // (steam and hot shots: 23-stealth)
  glassOn(false);
  drawEyes(progScene, here);
  gl.disable(gl.DEPTH_TEST);
  // corners, air, mirror
  p = progAir;
  gl.useProgram(p.p);
  glUse(p.u.uStill, 0, DRAW.still.tex, gl.TEXTURE_2D_ARRAY);
  glUse(p.u.uMoving, 1, DRAW.moving.tex, gl.TEXTURE_2D_ARRAY);
  glUse(p.u.uDepth, 2, main.depth);
  glUse(p.u.uMain, 3, main.tex);
  gl.uniformMatrix4fv(p.u.uView, false, CAM.vp);
  gl.uniform3fv(p.u.uEye, CAM.eye);
  gl.uniform3f(p.u.uFwd, CAM.fwd[0], CAM.fwd[1], CAM.fwd[2]);
  const kx = 1 / CAM.lens[0],
    ky = 1 / CAM.lens[5];
  gl.uniform3f(p.u.uAcross, CAM.right[0] * kx, CAM.right[1] * kx, CAM.right[2] * kx);
  gl.uniform3f(p.u.uUpward, CAM.up[0] * ky, CAM.up[1] * ky, CAM.up[2] * ky);
  gl.uniform2f(p.u.uLens, CAM.lens[10], CAM.lens[14]);
  gl.uniform1f(p.u.uHaze, haze);
  gl.uniform1f(p.u.uPix, CAM.lens[5] / 2);
  gl.uniform2f(p.u.uSize, main.w, main.h);
  gl.uniform3i(p.u.uSteps, q.steps[0], q.steps[1], q.steps[2]);
  gl.uniform1iv(p.u.uAir, AIR.i);
  gl.uniform4fv(p.u.uAirK, AIR.k);
  drawFull(air.fb, air.w, air.h);
  gl.useProgram(progBlur.p);
  drawBlur(air, air2, 0.7, 0, 0);
  drawBlur(air2, air, 0, 0.7, 0);
  drawBlur(main, glow, 1, 0, 1.1);
  drawBlur(glow, glow2, 0, 1, 0);
  drawBlur(glow2, wide2, 1.5, 0, 0);
  drawBlur(wide2, wide, 0, 1.5, 0);
  drawBlur(wide, wide2, 3, 0, 0);
  drawBlur(wide2, wide, 0, 3, 0);
  p = progFinish;
  gl.useProgram(p.p);
  glUse(p.u.uTex, 0, main.tex);
  glUse(p.u.uAir, 1, air.tex);
  glUse(p.u.uGlow, 2, glow2.tex);
  glUse(p.u.uGlowWide, 3, wide.tex);
  gl.uniform2f(p.u.uSize, main.w, main.h);
  gl.uniform1f(p.u.uUp, DRAW.up);
  gl.uniform1f(p.u.uFade, cam.fade ?? 1);
  drawFull(null, cv.width, cv.height);
  // let go of the pictures we draw into, so the next frame may write them
  for (let i = 0; i < 4; i++) (gl.activeTexture(gl.TEXTURE0 + i), gl.bindTexture(gl.TEXTURE_2D, null));
}
// watch how fast frames come. Late for 80 frames: go down a level, and again. If even the lowest does not help, the picture was not to blame:
// back to the best, and leave it. On time for long: try one level up, once
const PACE = { last: 0, n: 0, gaps: new Float32Array(80), first: 0, good: 0, tried: false, done: false };
function drawPace() {
  const now = performance.now(),
    gap = now - PACE.last;
  PACE.last = now;
  if (!DRAW.auto || PACE.done || gap > 250 || gap < 1) return;
  PACE.gaps[PACE.n++] = gap;
  if (PACE.n < PACE.gaps.length) return;
  PACE.n = 0;
  PACE.gaps.sort();
  const mid = PACE.gaps[PACE.gaps.length >> 1],
    was = DRAW.level;
  if (mid > 19.5) {
    PACE.good = 0;
    if (!was) PACE.first = mid;
    if (was < LEVELS.length - 1) DRAW.level++;
    else if (mid > PACE.first * 0.93) ((DRAW.level = 0), (PACE.done = true));
  } else if (was && !PACE.tried && ++PACE.good > 15) ((PACE.tried = true), DRAW.level--);
  if (DRAW.level !== was) drawSize();
}
