// ===== draw: one frame. Shadows of the lamps, the rooms you can see, glass, dust, corners and air at half size, glow, finish =====
const DRAW = {
  h: 360, // about how many lines the picture has; the screen shows them as whole square pixels
  size: 512, // a shadow map's side
  maps: 64, // the most lamps with a shadow map
  live: 8, // lamps near you that also throw the shadows of moving things
  auto: true, // lower the cost by itself when frames come late
  level: 0,
  start: 0, // the level this machine begins with
  groups: [], // things that move, many to a call
  lamps: [],
  packs: [],
  lost: false,
  first: true, // how deep everything is, before it is lit (depthFirst)
  epoch: 0, // how often the card was taken away
};
// what each level of cost buys. taps: looks at each shadow (soft edges); most: lamps that light one point; steps: samples for corners, air and
// mirror; live: maps of moving shadows made in a frame; dust: specks; up: screen pixels added to each picture pixel (the pixel look); share: of
// the lines on the screen, those that are drawn (the film look, 06c); touch: steps of the contact shadows. The first three look
// nearly alike, so going between them does not show; 2 is where a phone starts
// (a lower level is coarser, never darker: the lit air (steps[1]) and the fourth lamp are much of the light in a big room. tools/levels.js)
// (out: how much of its lines the finished picture of the film look keeps, never under 600. Finishing it costs as much as drawing it)
const LEVELS = [
  { taps: 4, most: 8, steps: [10, 10, 16], live: 3, dust: 260, up: 0, share: 1, out: 1, touch: 10 },
  { taps: 2, most: 8, steps: [8, 6, 14], live: 3, dust: 260, up: 0, share: 0.8, out: 1, touch: 8 },
  { taps: 2, most: 6, steps: [6, 4, 10], live: 2, dust: 160, up: 0, share: 0.67, out: 1, touch: 6 },
  { taps: 1, most: 4, steps: [5, 3, 0], live: 1, dust: 120, up: 0, share: 0.67, out: 0.83, touch: 4 },
  { taps: 1, most: 4, steps: [5, 3, 0], live: 1, dust: 120, up: 1, share: 0.62, out: 0.72, touch: 0 },
  { taps: 1, most: 4, steps: [4, 2, 0], live: 1, dust: 0, up: 2, share: 0.6, out: 0.6, touch: 0 },
];
// a phone: a finger, and a small screen. Its canvas has one pixel for each picture pixel (the browser makes them big), so no work goes into copies
const PHONE = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600;
const LAMP_FLOATS = 32,
  PART_FLOATS = 40,
  PART_BYTES = PART_ROOM * PART_FLOATS * 4,
  ONE = matMove(0, 0, 0);
let progScene, progShade, progShadow, progAir, progFinish, progDust, progDepth, shadowFb, emptyVao;
function drawInit() {
  DRAW.level = DRAW.start = PHONE || filmOn() ? 2 : 0; // (the film look begins in the middle, and finds its own level)
  PACE.top = PHONE ? 2 : 0;
  drawMake();
  addEventListener("resize", drawSize);
  // the card may be taken away (sleep, a driver starting again): wait, then build everything anew
  cv.addEventListener("webglcontextlost", e => (e.preventDefault(), (DRAW.lost = true)));
  cv.addEventListener("webglcontextrestored", () => {
    floatAsk();
    for (const k of ["main", "air", "air2", "join", "old0", "old1", "smear", "quick", "quick2", "glow", "pupil", "old"]) DRAW[k] = null;
    MIRROR.to = [(MIRROR.p = null), null];
    DRAW.packs.length = DRAW.groups.length = 0;
    DRAW.epoch++;
    DRAW.still = DRAW.moving = DRAW.near = null;
    drawMake();
    DRAW.lost = false;
    if (PLACE) drawPlace();
  });
}
// everything on the card that does not depend on the place
function drawMake() {
  [progScene, progShade, progShadow, progAir, progFinish, progDust, progDepth] = glPrograms(
    [SCENE_VS, SCENE_FS],
    [SHADE_VS, SHADOW_FS],
    [SHADOW_VS, SHADOW_FS],
    [FULL_VS, AIR_FS],
    [FULL_VS, FINISH_FS],
    [DUST_VS, DUST_FS],
    [DEPTH_VS, SHADOW_FS],
  );
  finishMake();
  for (const p of [progScene, progShade, progShadow, progAir, progDust, progJoin, progDepth])
    ["Lamps", "Rooms", "Parts", "Probes"].forEach((name, k) => {
      const i = gl.getUniformBlockIndex(p.p, name);
      if (i !== gl.INVALID_INDEX) gl.uniformBlockBinding(p.p, i, k);
    });
  DRAW.noParts = gl.createBuffer(); // (something must be there also while rooms are drawn)
  gl.bindBuffer(gl.UNIFORM_BUFFER, DRAW.noParts);
  gl.bufferData(gl.UNIFORM_BUFFER, PART_BYTES, gl.STATIC_DRAW);
  emptyVao = gl.createVertexArray();
  shadowFb = gl.createFramebuffer();
  roomlightMake();
  DRAW.lampData = new Float32Array(MAX_LAMPS * LAMP_FLOATS);
  DRAW.lampBuf = gl.createBuffer();
  gl.bindBuffer(gl.UNIFORM_BUFFER, DRAW.lampBuf);
  gl.bufferData(gl.UNIFORM_BUFFER, DRAW.lampData.byteLength, gl.DYNAMIC_DRAW);
  gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, DRAW.lampBuf);
  DRAW.moving = shadowMaps(DRAW.live, null);
  drawSize();
  // the programs of other files, so that none is made in the middle of play
  if (typeof spaceCards === "function") spaceCards();
  if (typeof puffsMake === "function") puffsMake();
}
// a stack of n shadow maps
function shadowMaps(n, old) {
  if (old && old.n >= n) return old;
  if (old) gl.deleteTexture(old.tex);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.DEPTH_COMPONENT16, DRAW.size, DRAW.size, n); // (16 bits: 3 mm at 3 m, and half the memory: 64 maps are 32 MB)
  glSampling(gl.TEXTURE_2D_ARRAY, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  return { tex, n };
}
// the pictures a frame goes through, for the window's shape; the screen gets whole square pixels
function drawSize() {
  const dpr = devicePixelRatio || 1,
    sw = innerWidth * dpr,
    sh = innerHeight * dpr,
    film = filmOn(),
    q = LEVELS[DRAW.level],
    all = Math.min(FILM.lines, sh),
    up = film ? sh / Math.max(all * q.out, Math.min(all, 600)) : Math.max(1, Math.round(sh / DRAW.h)) + q.up, // (screen pixels for one of the picture that comes out)
    W = Math.max(8, Math.ceil(sw / up)),
    H = Math.max(8, Math.ceil(sh / up)),
    w = film ? Math.max(8, Math.round(W * q.share)) : W,
    h = film ? Math.max(8, Math.round(H * q.share)) : H;
  if (DRAW.main && DRAW.main.w === w && DRAW.main.h === h && DRAW.up === up && DRAW.film === film) return;
  for (const k of ["main", "air", "air2"]) if (DRAW[k]) glFreeTarget(DRAW[k]);
  const hw = w >> 1,
    hh = h >> 1;
  Object.assign(DRAW, {
    up,
    film,
    main: glTarget(w, h, true, [gl.RGBA8, gl.RGBA8, gl.RG16F]), // (colours; how it looks and how rough; what it mirrors and its room; how it moves)
    air: glTarget(hw, hh, false, [gl.RGBA16F]),
    air2: glTarget(hw, hh, false, [gl.RGBA16F]),
  });
  finishSize(w, h, W, H);
  DRAW.blow = PHONE || film ? 1 : up;
  cv.width = W * DRAW.blow;
  cv.height = H * DRAW.blow;
  cv.style.width = (W * up) / dpr + "px";
  cv.style.height = (H * up) / dpr + "px";
  cv.style.imageRendering = film ? "auto" : "";
}

// ----- what is sent to the card -----
// send a list of boxes: cut in chunks of `cell` metres, the biggest first in each, so far chunks draw only what can be seen
const drawPack = (boxes, cell) => runAll(packSteps(boxes, cell));
function* packSteps(boxes, cell) {
  const groups = new Map();
  let k = 0;
  for (const b of boxes.list) {
    if (!(++k % 120)) yield;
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
      if (!(++k % 200)) yield;
      if (b.unit) ((ch.who ||= new Map()).set(n - ch.from, b), (b.near = { buf: pack.buf, at: n, part: 0 }));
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
  for (const ch of pack.chunks) boxLayout(ch.vao, ch.from * BOX_BYTES);
  gl.bindVertexArray(null);
  pack.bytes = new Uint8Array(bytes.buffer);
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
// how the card reads boxes from the buffer that is bound, from byte `at` on
const BOX_READS = [
  [3, "FLOAT", false, 0],
  [3, "FLOAT", false, 12],
  [4, "UNSIGNED_BYTE", true, 24],
  [4, "UNSIGNED_BYTE", true, 28],
  [4, "SHORT", true, 32],
  [4, "SHORT", true, 40],
  [3, "SHORT", true, 48],
  [4, "UNSIGNED_BYTE", true, 56], // (the shape of a round box, and the number of its part)
];
function boxLayout(vao, at) {
  gl.bindVertexArray(vao);
  BOX_READS.forEach(([k, type, norm, o], i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, k, gl[type], norm, BOX_BYTES, at + o);
    gl.vertexAttribDivisor(i, 1);
  });
}
// a second copy of a room's boxes for when it is far: whole stretches of it in one call, only what is over FAR_MIN big, the biggest first.
// room.tree: [{ far, kids }], the kids the small chunks that one far chunk stands for
const FAR_MIN = 0.02,
  FAR_CELL = 16;
function* treeSteps(r) {
  const P = r.gpu,
    b = r.bounds,
    small = Math.max(b[2] - b[0], b[3] - b[1]) < FAR_CELL * 1.15,
    sets = new Map(),
    pack = { buf: gl.createBuffer(), chunks: [], glass: false, at: [0, 0, 0], r: 0 };
  r.tree = [];
  for (const c of P.chunks) {
    if (c.glass) continue;
    const x = (c.lo[0] + c.hi[0]) / 2 - b[0],
      z = (c.lo[2] + c.hi[2]) / 2 - b[1],
      key = small ? 0 : Math.floor(x / FAR_CELL) * 99 + Math.floor(z / FAR_CELL);
    if (!small && Math.max(c.hi[0] - c.lo[0], c.hi[2] - c.lo[2]) > FAR_CELL) r.tree.push({ far: null, kids: [c] });
    else sets.has(key) ? sets.get(key).push(c) : sets.set(key, [c]);
  }
  let all = 0;
  for (const kids of sets.values()) {
    const t = { far: null, kids };
    r.tree.push(t);
    const n = kids.length < 2 ? 0 : kids.reduce((n, c) => n + bigOnes(c, FAR_MIN), 0);
    if (!n) continue;
    t.far = { vao: gl.createVertexArray(), from: all, n, glass: false, sizes: null, lo: [0, 1, 2].map(i => Math.min(...kids.map(c => c.lo[i]))), hi: [0, 1, 2].map(i => Math.max(...kids.map(c => c.hi[i]))) }; // prettier-ignore
    pack.chunks.push(t.far);
    all += n;
  }
  const bytes = new Uint8Array(all * BOX_BYTES);
  for (const { far, kids } of r.tree) {
    if (!far) continue;
    far.sizes = boxesMerge(kids.map(c => ({ bytes: P.bytes, from: c.from, n: bigOnes(c, FAR_MIN), sizes: c.sizes, who: c.who, buf: pack.buf })), bytes, far.from, false); // prettier-ignore
    yield;
  }
  P.bytes = null;
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, pack.buf);
  gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.STATIC_DRAW);
  for (const c of pack.chunks) boxLayout(c.vao, c.from * BOX_BYTES);
  gl.bindVertexArray(null);
  DRAW.packs.push(pack);
}
// write several lists of packed boxes into one from entry `at` on, the biggest first; returns their sizes. `parts`: list k's boxes get part number k
function boxesMerge(lists, out, at, parts) {
  const n = lists.reduce((n, l) => n + l.n, 0),
    keys = new Float64Array(n), // (size and place in one number, so the browser's quick sort of numbers does it)
    sizes = new Float32Array(n);
  let i = 0;
  lists.forEach((l, k) => {
    for (let j = 0; j < l.n; j++) keys[i++] = Math.round((200 - Math.min(l.sizes[j], 199)) * 1e4) * 2 ** 23 + k * 2 ** 16 + j;
  });
  keys.sort();
  // (a box is fifteen whole numbers of four bytes: copied so, not byte by byte)
  const words = new Uint32Array(out.buffer, out.byteOffset, out.byteLength >> 2),
    W = BOX_BYTES >> 2;
  for (const l of lists) l.words = new Uint32Array(l.bytes.buffer, l.bytes.byteOffset, l.bytes.byteLength >> 2);
  for (i = 0; i < n; i++) {
    const v = keys[i] % 2 ** 23,
      k = Math.floor(v / 2 ** 16),
      l = lists[k],
      j = v % 2 ** 16,
      from = (l.from + j) * W,
      to = (at + i) * W,
      src = l.words;
    for (let b = 0; b < W; b++) words[to + b] = src[from + b];
    if (parts) out[(at + i) * BOX_BYTES + 59] = k;
    if (l.who && l.who.has(j)) l.who.get(j).far = { buf: l.buf, at: at + i, part: parts ? k : 0 }; // (so 48 can find it again)
    sizes[i] = l.sizes[j];
  }
  return sizes;
}
// write box b of `whole` (a room or a mover) again where the card has it: it broke, or changed
const ONEBOX = new DataView(new ArrayBuffer(BOX_BYTES)),
  ONEBYTES = new Uint8Array(ONEBOX.buffer);
function boxAgain(b, whole) {
  ONEBYTES.fill(0);
  boxWrite(b, 0, ONEBOX, DRAW.faceOf, whole);
  for (const s of [b.near, b.far]) {
    if (!s) continue;
    ONEBYTES[59] = s.part;
    gl.bindBuffer(gl.ARRAY_BUFFER, s.buf);
    gl.bufferSubData(gl.ARRAY_BUFFER, s.at * BOX_BYTES, ONEBYTES);
  }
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
      wide: Math.tan((Math.min(l.cone, 150) * Math.PI) / 360),
      flick: 1,
      burn: lampBurn(l),
    });
    l.rooms = PLACE.rooms.filter(r => r === l.room || r.sees.includes(l.room));
    for (const f of [l.face, ...(l.faces || [])]) if (f) DRAW.faceOf.set(f, i);
  });
  for (const r of PLACE.rooms) r.shades = all.filter(l => l.map >= 0 && l.rooms.includes(r)); // (the lamps that can throw a shadow in it)
  yield;
  for (const r of PLACE.rooms) {
    r.gpu = yield* packSteps(r, r.cell || 4);
    yield;
    yield* treeSteps(r);
    yield;
  }
  if (PLACE.rooms.length > ROOMS_ROOM) console.warn(`${PLACE.rooms.length} rooms in ${PLACE.id}; the card takes ${ROOMS_ROOM}`);
  // (a shadow map has no use for the smallest boxes, so the far copies do)
  const still = PLACE.rooms.flatMap(r => r.tree.flatMap(t => (t.far ? [t.far] : t.kids)));
  for (const l of all) ((l.chunks = still.filter(c => ballMeets(c, l.at, l.reach))), l.id % 8 || (yield));
  for (const m of PLACE.movers) (yield* moverSteps(m), yield);
  yield* groupSteps();
  // what is outside its windows
  if (PLACE.space)
    for (const mesh of new Set(PLACE.space.things.map(t => t.mesh))) mesh.gpu = yield* packSteps(mesh, mesh.cell || 60);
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
// for every cell of floor in every room, the lamps that light it, the strongest first (rank: how strong it counts as here, for a small lamp
// that must not lose its place to big ones that are out most of the time)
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
        if (i % 6 === 5) yield;
        const a = x0 + i * cx,
          b = z0 + j * cz,
          best = lamps
            .map(l => {
              const d = Math.hypot(l.at[0] - clamp(l.at[0], a, a + cx), l.at[2] - clamp(l.at[2], b, b + cz)),
                k = Math.max(0, 1 - d / l.reach);
              return [(((l.rank || l.power) * k * k) / (1 + d * d * 0.55)) * (l.room === r ? 1.4 : 1) * (l.beam || l.first ? 1e4 : 1), l.id]; // (first: always in the list, wherever it goes)
            })
            .filter(v => v[0] > 0)
            .sort((p, q) => q[0] - p[0]);
        for (let k = 0; k < CELL_LAMPS; k++) out.push(k < best.length ? best[k][1] : 255);
      }
  }
  // the light of each room, for the card
  const info = new ArrayBuffer(ROOMS_ROOM * 48),
    F = new Float32Array(info),
    I = new Int32Array(info);
  for (const r of PLACE.rooms.slice(0, ROOMS_ROOM))
    (F.set(r.amb3, r.id * 12), F.set(r.cells, r.id * 12 + 4), I.set(r.grid, r.id * 12 + 8));
  PLACE.light = gl.createBuffer();
  gl.bindBuffer(gl.UNIFORM_BUFFER, PLACE.light);
  gl.bufferData(gl.UNIFORM_BUFFER, info, gl.STATIC_DRAW);
  DRAW.packs.push({ buf: PLACE.light, chunks: [] }); // (so it goes when the place goes)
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
  for (let lI = 0, lL = DRAW.lamps; lI < lL.length; lI++) {
    const l = lL[lI];
    if (l.fail) lampFail(l, t, calm);
  }
}
// the same for one lamp, at time t
function lampFail(l, t, calm) {
  const F = FLICK;
  if (l.fail === "broken") return void (l.flick = t - l.from > 0.22 ? 0 : (t - l.from) % 0.1 < 0.05 ? 0.15 : 0.7); // (shot: 48)
  if (calm || l.on <= 0.004) {
    l.flick = l.fail === "start" ? 0.8 : 1;
    l.act = null;
    return;
  }
  if (!l.act || Math.abs(t - l.from) > 60) lampRest(l, t, 0.3);
  const u = t - l.from;
  if (l.act === "rest") {
    l.flick = l.dark ? 0.03 : 0.985 + 0.015 * Math.sin(t * 7 + l.id); // (no more than a breath)
    if (u < l.long || (l.fail !== "dip" && t < F.busy)) return;
    l.act = l.fail;
    l.from = t;
    l.turn = (l.turn || 0) + 1;
    if (l.fail === "stutter") ((l.long = hash(l.turn + l.id) < 0.5 ? 0.95 : 1.4), (F.busy = t + l.long + 0.4));
    else if (l.fail === "start") ((l.long = 0.9), (l.good = !!l.dark && l.turn % 4 === 0), (F.busy = t + 1.3));
    else l.long = 2.5 + 2 * hash(l.turn + l.id);
    if (typeof lampBuzz === "function")
      lampBuzz(l, l.fail === "dip" ? "dip" : l.fail === "stutter" ? "catch" : l.good ? "lit" : "try");
    return;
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
  for (let lI = 0, lL = DRAW.lamps; lI < lL.length; lI++) {
    const l = lL[lI];
    (lampWrite(l, d, o), (o += LAMP_FLOATS));
  }
  gl.bindBuffer(gl.UNIFORM_BUFFER, DRAW.lampBuf);
  gl.bufferSubData(gl.UNIFORM_BUFFER, 0, d, 0, Math.max(o, LAMP_FLOATS));
}
// write lamp l into the list d from place o on
function lampWrite(l, d, o) {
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
  d[o + 15] = l.beam ? -1 : l.cone < 140 ? Math.cos((l.cone * Math.PI) / 360) : 0;
  d.set(l.mat, o + 16);
}

// ----- things that move, and shadows -----
// what drawing needs to know of a mover: its boxes as bytes, its matrix, a ball round it, how long it has been still
const moverReady = m => runAll(moverSteps(m));
function* moverSteps(m) {
  if (m.dirty) ((m.solo = true), (m.look = "")); // (its boxes change in play: it gets a call of its own, so nothing else is made again with it)
  m.dirty = false;
  m.gpu = yield* packOf(m);
  m.grp = null;
  m.hard = null;
  m.casts = m.list.some(b => !b.noShadow && !b.glow && b.kind !== "glass");
  m.now = new Float32Array(ONE);
  m.now[12] = NaN; // (nowhere yet: so one that stands at 0, 0, 0 counts as put there too)
  m.shown = new Float32Array(16).fill(NaN); // where it was when it last asked for new shadows
  m.ball = new Float64Array([1e6, 0, 0, m.gpu.r]); // (its middle and radius; a typed list, so writing it makes no garbage)
  m.idle = m.person ? 0 : 999; // (what stands still belongs to the still shadow maps)
  m.baked = false;
  m.gone = false;
}
// a mover's boxes for the card; those of a body part are kept by its look, so the same guard need not be packed twice
const PACKED = { by: new Map(), bytes: 0, most: 48e6 };
function* packOf(m) {
  const key = m.look;
  m.look = ""; // (only as it was built: whoever changes it later gets its own)
  const old = key && PACKED.by.get(key);
  if (old && old.n === m.list.length) return old.pack;
  const n = m.list.length,
    pack = yield* moverPack(m);
  if (key && PACKED.bytes < PACKED.most) (PACKED.by.set(key, { n, pack }), (PACKED.bytes += pack.bytes.byteLength));
  return pack;
}
// a mover's boxes as the card reads them, solid ones first, the biggest first
function* moverPack(m) {
  const all = [...m.list],
    n = all.length,
    view = new DataView(new ArrayBuffer(Math.max(1, n) * BOX_BYTES)),
    lo = [1e9, 1e9, 1e9],
    hi = [-1e9, -1e9, -1e9];
  let k = 0;
  for (const b of all) {
    if (!(++k % 250)) yield;
    boxTurn(b);
    b.size = boxSize(b);
    for (let i = 0; i < 3; i++) ((lo[i] = Math.min(lo[i], b.lo[i])), (hi[i] = Math.max(hi[i], b.hi[i])));
  }
  const list = all.sort((p, q) => (p.kind === "glass") - (q.kind === "glass") || q.size - p.size),
    solid = list.filter(b => b.kind !== "glass").length;
  for (let i = 0; i < n; i++) {
    if (!(++k % 250)) yield;
    boxWrite(list[i], i, view, DRAW.faceOf, m);
  }
  return {
    bytes: new Uint8Array(view.buffer),
    sizes: new Float32Array(list.map(b => b.size)),
    solid,
    at: n ? lo.map((v, i) => (v + hi[i]) / 2) : [0, 0, 0],
    r: n ? Math.hypot(...lo.map((v, i) => hi[i] - v)) / 2 : 0,
    who: m.scrap ? new Map(list.map((b, i) => [i, b])) : null,
    chunks: [], // (it has nothing of its own on the card: its group has)
    buf: null,
  };
}

// ----- groups: parts that belong together (a person, a gun, the doors of a room) are one list of boxes and one call -----
// which group mover m belongs to
function groupKey(m, i) {
  if (m.solo) return "solo:" + i;
  if (m.scrap) return "scrap"; // (48)
  const who = m.name.slice(0, Math.max(0, m.name.lastIndexOf(":")));
  if (m.eye) return "eye:" + who;
  if (m.self) return "self:" + (m.wear || "");
  if (m.person) return "who:" + who;
  return (m.fx ? "fx:" : "room:") + (m.room ? m.room.id : "");
}
// the movers of place P that are ready, in lists: what goes into one group
function groupLists(P) {
  const open = new Map(),
    lists = [];
  P.movers.forEach((m, i) => {
    if (!m.list.length || !m.gpu) return;
    const key = groupKey(m, i);
    let list = open.get(key);
    if (!list || list.length === PART_ROOM) (lists.push((list = [])), open.set(key, list));
    list.push(m);
  });
  return lists;
}
// is this list the same as its first one's group has
function groupSame(list) {
  const old = list[0].grp;
  return !!old && old.epoch === DRAW.epoch && old.list.length === list.length && list.every((m, i) => old.list[i] === m && m.grp === old);
}
// put the movers of the place in groups; a group whose movers are the same as before is kept as it is
function* groupSteps() {
  const P = PLACE,
    groups = [];
  let n = 0;
  for (const list of groupLists(P)) {
    const same = groupSame(list);
    groups.push(same ? list[0].grp : groupMake(list));
    n += list.length;
    if (!same) yield;
  }
  for (const g of P.groups || []) g.place = null; // (what nobody took up again is thrown away by groupsScrap)
  for (const g of groups) g.place = P;
  P.groups = groups;
  P.grouped = n;
}
// movers that nobody sees yet (a gun in your belt, the hands of someone still away) are made ready a little in each frame, not all in the
// one they come in. m, work: the one being worked at
const AHEAD = { m: null, work: null, ms: 1 };
function moversAhead() {
  const P = PLACE,
    t0 = performance.now();
  if (AHEAD.m && !P.movers.includes(AHEAD.m)) (AHEAD.m.gpu && (AHEAD.m.dirty = true), (AHEAD.m = AHEAD.work = null)); // (it went: to be done again if it comes back)
  for (let i = AHEAD.m ? -1 : 0; i < P.movers.length; i++) {
    const m = i < 0 ? AHEAD.m : P.movers[i];
    if (i >= 0 && m.gpu && !m.dirty) continue;
    if (i >= 0) ((AHEAD.m = m), (AHEAD.work = moverSteps(m)));
    while (!AHEAD.work.next().done) if (performance.now() - t0 > AHEAD.ms) return;
    AHEAD.m = AHEAD.work = null;
    if (performance.now() - t0 > AHEAD.ms) return;
  }
  // all are ready: now their groups. One of which somebody is seen already is made at once, with the rest
  for (const list of groupLists(P)) {
    if (groupSame(list) || !list.every(m => m.hidden && !m.grp)) continue;
    const g = groupMake(list);
    P.groups.push(g);
    P.grouped += list.length;
    if (performance.now() - t0 > AHEAD.ms) return;
  }
  if (P.movers.some(m => m.list.length && m.gpu && !m.grp)) runAll(groupSteps());
}
function groupMake(list) {
  const packs = list.map(m => m.gpu),
    buf = gl.createBuffer(),
    solid = packs.map(q => ({ bytes: q.bytes, from: 0, n: q.solid, sizes: q.sizes, who: q.who, buf })),
    glass = packs.map(q => ({ bytes: q.bytes, from: q.solid, n: q.sizes.length - q.solid, sizes: q.sizes.subarray(q.solid) })),
    n = solid.reduce((n, q) => n + q.n, 0),
    ng = glass.reduce((n, q) => n + q.n, 0),
    bytes = new Uint8Array((n + ng) * BOX_BYTES),
    g = {
      list,
      place: PLACE,
      epoch: DRAW.epoch,
      buf,
      parts: gl.createBuffer(),
      data: new Float32Array(list.length * PART_FLOATS),
      solid: n ? { vao: gl.createVertexArray(), n, sizes: boxesMerge(solid, bytes, 0, true) } : null,
      glass: ng ? { vao: gl.createVertexArray(), n: ng, sizes: boxesMerge(glass, bytes, n, true) } : null,
      ball: new Float64Array([1e6, 0, 0, 0]),
      eye: !!list[0].eye,
      casts: list.some(m => m.casts),
      any: false, // is any part of it there at all
      stale: true,
    };
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, g.buf);
  gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.STATIC_DRAW);
  if (g.solid) boxLayout(g.solid.vao, 0);
  if (g.glass) boxLayout(g.glass.vao, n * BOX_BYTES);
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.UNIFORM_BUFFER, g.parts);
  gl.bufferData(gl.UNIFORM_BUFFER, PART_BYTES, gl.DYNAMIC_DRAW);
  list.forEach((m, i) => ((m.grp = g), (m.slot = i), (m.told = null)));
  DRAW.groups.push(g);
  return g;
}
// free what the card holds of groups nobody has any more, two a frame
function groupsScrap() {
  const next = typeof WORLD !== "undefined" && WORLD.next && WORLD.next.kept.place;
  let left = 2;
  for (let i = DRAW.groups.length; i-- && left; ) {
    const g = DRAW.groups[i];
    if (g.place === PLACE || (next && g.place === next)) continue;
    for (const c of [g.solid, g.glass]) if (c) gl.deleteVertexArray(c.vao);
    gl.deleteBuffer(g.buf);
    gl.deleteBuffer(g.parts);
    g.epoch = -1; // (so nobody takes it up again)
    DRAW.groups.splice(i, 1);
    left--;
  }
}
// write where part m is into its group's list, in the room r
function partWrite(m, r) {
  const g = m.grp,
    d = g.data,
    o = m.slot * PART_FLOATS,
    t = m.now,
    jump = (t[12] - d[o + 3]) ** 2 + (t[13] - d[o + 7]) ** 2 + (t[14] - d[o + 11]) ** 2 > 1.5,
    fresh = jump || d[o + 24] > 1.5 || d[o + 27] !== 1; // (it was not there, or somewhere else altogether: no way it moved)
  g.stale = true;
  if (!fresh) for (let i = 0; i < 12; i++) d[o + 28 + i] = d[o + i]; // (where it was: for the blur, and the picture over time)
  if (m.gone) {
    d.fill(0, o, o + PART_FLOATS);
    d[o + 24] = 2;
    return;
  }
  const a = t[0],
    b = t[4],
    c = t[8],
    e = t[1],
    f = t[5],
    h = t[9],
    p = t[2],
    q = t[6],
    s = t[10],
    x = t[12],
    y = t[13],
    z = t[14], // prettier-ignore
    A = f * s - h * q,
    B = h * p - e * s,
    C = e * q - f * p, // prettier-ignore
    k = 1 / (a * A + b * B + c * C || 1e-12);
  d[o] = a;
  d[o + 1] = b;
  d[o + 2] = c;
  d[o + 3] = x; // prettier-ignore
  d[o + 4] = e;
  d[o + 5] = f;
  d[o + 6] = h;
  d[o + 7] = y; // prettier-ignore
  d[o + 8] = p;
  d[o + 9] = q;
  d[o + 10] = s;
  d[o + 11] = z; // prettier-ignore
  // the way back into the part
  d[o + 12] = A * k;
  d[o + 13] = (c * q - b * s) * k;
  d[o + 14] = (b * h - c * f) * k; // prettier-ignore
  d[o + 16] = B * k;
  d[o + 17] = (a * s - c * p) * k;
  d[o + 18] = (c * e - a * h) * k; // prettier-ignore
  d[o + 20] = C * k;
  d[o + 21] = (b * p - a * q) * k;
  d[o + 22] = (a * f - b * e) * k; // prettier-ignore
  for (let i = o + 12; i < o + 24; i += 4) d[i + 3] = -(d[i] * x + d[i + 1] * y + d[i + 2] * z);
  if (fresh) for (let i = 0; i < 12; i++) d[o + 28 + i] = d[o + i];
  d[o + 27] = 1;
  d[o + 24] = m.baked ? 1 : 0;
  d[o + 25] = r ? r.id : 0;
  d[o + 26] = m === HANDS.drawn || m.held ? -1 : m.ghost || 0; // (1: only seen in mirrors, 2: only its shadow is there; -2: never in mirrors; 08d. -1: held, drawn among your hands)
}
// send the lists that changed to the card, before anything is drawn with them, and put a ball round each group
function groupsSend() {
  for (let gI = 0, gL = PLACE.groups; gI < gL.length; gI++) {
    const g = gL[gI];
    if (!g.stale) continue;
    g.stale = false;
    gl.bindBuffer(gl.UNIFORM_BUFFER, g.parts);
    gl.bufferSubData(gl.UNIFORM_BUFFER, 0, g.data);
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; // prettier-ignore
    g.any = false;
    for (let mI = 0, mL = g.list; mI < mL.length; mI++) {
      const m = mL[mI];
      if (m.gone) continue;
      g.any = true;
      if (m.eye) break;
      const b = m.ball,
        r = b[3];
      if (b[0] - r < x0) x0 = b[0] - r;
      if (b[1] - r < y0) y0 = b[1] - r;
      if (b[2] - r < z0) z0 = b[2] - r;
      if (b[0] + r > x1) x1 = b[0] + r;
      if (b[1] + r > y1) y1 = b[1] + r;
      if (b[2] + r > z1) z1 = b[2] + r;
    }
    const b = g.ball;
    b[0] = (x0 + x1) / 2;
    b[1] = (y0 + y1) / 2;
    b[2] = (z0 + z1) / 2;
    b[3] = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0) + (z1 - z0) * (z1 - z0)) / 2;
  }
}
// draw a group: `c` its solid or its glass boxes, only those at least `size` big. Returns how many
function groupDraw(g, c, size) {
  HOWFAR[0] = size;
  const n = bigOnesIn(c);
  if (!n) return 0;
  gl.bindBufferBase(gl.UNIFORM_BUFFER, 2, g.parts);
  gl.bindVertexArray(c.vao);
  gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, n);
  DRAW.calls++;
  return n;
}
// where every mover is now; tells the lamps near those that moved
function moversLook() {
  lampsMoved();
  let news = !PLACE.groups,
    late = false,
    n = 0;
  for (let mI = 0, mL = PLACE.movers; mI < mL.length; mI++) {
    const m = mL[mI];
    const away = !news && m.hidden && (m.gone || !m.gpu);
    if (m === AHEAD.m && !away) (runAll(AHEAD.work), (AHEAD.m = AHEAD.work = null)); // (it is seen now: no more time)
    if (!m.gpu || m.dirty || m === AHEAD.m) {
      if (away) late = true;
      else moverReady(m);
    }
    if (!m.list.length || !m.gpu) continue;
    if (!m.grp) away ? (late = true) : (news = true);
    else if (m.grp.place !== PLACE || m.grp.epoch !== DRAW.epoch) news = true;
    else n++;
  }
  if (news || n !== PLACE.grouped) runAll(groupSteps());
  if (late) moversAhead();
  for (let mI = 0, mL = PLACE.movers; mI < mL.length; mI++) {
    const m = mL[mI];
    if (m.eye || !m.grp || (m.hidden && m.gone && m.told)) continue;
    const t = m.now,
      gone = !!m.hidden;
    let moved = gone !== m.gone;
    m.gone = gone;
    if (m.mat) {
      for (let i = 0; i < 16; i++) if (t[i] !== Math.fround(m.mat[i])) ((t[i] = m.mat[i]), (moved = true));
    } else for (let i = 0; i < 3; i++) if (t[12 + i] !== Math.fround(m.at[i])) ((t[12 + i] = m.at[i]), (moved = true));
    if (moved) {
      const far = m.casts && moverFar(m, t);
      if (far && m.ball[0] < 1e5) lampsStir(m, m.baked);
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
      m.told = null;
      if (far) (lampsStir(m, false), m.shown.set(t));
    } else if (m.idle < 40) m.idle++;
    if (!m.person && !m.baked && m.idle >= 40) {
      m.baked = true;
      m.idle = 0;
      m.told = null;
      if (m.casts) lampsStir(m, true);
    }
    if (moved) m.trail = true;
    if (m.told !== (m.room || NO_LAMPS)) (partWrite(m, m.room), (m.told = m.room || NO_LAMPS));
    else if (m.trail) (partWrite(m, m.room), (m.trail = false)); // (it stands still again: say so)
  }
  groupsSend();
}
// is mover m, now at t, far enough from where its shadow was last drawn for the shadow to show it (8 mm: a map's point is 1 to 3 cm)
function moverFar(m, t) {
  const w = m.shown,
    r = m.gpu.r,
    g = m.gpu.at;
  if (m.baked || m.gone || w[0] !== w[0]) return true;
  let turn = 0,
    go = 0;
  for (let i = 0; i < 3; i++) {
    const a = t[i] - w[i],
      b = t[4 + i] - w[4 + i],
      c = t[8 + i] - w[8 + i];
    go = Math.max(go, Math.abs(a * g[0] + b * g[1] + c * g[2] + t[12 + i] - w[12 + i]));
    turn = Math.max(turn, Math.abs(a), Math.abs(b), Math.abs(c));
  }
  return go + turn * r > 0.008;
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
  let n = 0; // (written over the old ones: a list that is emptied throws its memory away)
  for (let lI = 0, lL = shades; lI < lL.length; lI++) {
    const l = lL[lI];
    if (lampNear(l, b, 1.01)) (n < k.list.length ? (k.list[n] = l) : k.list.push(l), n++);
  }
  while (k.list.length > n) k.list.pop();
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
  for (let lI = 0, lL = DRAW.lamps; lI < lL.length; lI++) {
    const l = lL[lI];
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
  for (let lI = 0, lL = lampsBy(m); lI < lL.length; lI++) {
    const l = lL[lI];
    if ((l.liveStale && !still) || !lampNear(l, m.ball, 0)) continue;
    l.liveStale = true;
    if (still) l.stale = true;
  }
}
const PLACED = matMove(0, 0, 0),
  P3 = new Float64Array(3);
// how many of a chunk's boxes are at least `size` big
function bigOnes(c, size) {
  HOWFAR[0] = size;
  return bigOnesIn(c);
}
// the same, with the size in HOWFAR
function bigOnesIn(c) {
  const s = c.sizes,
    size = HOWFAR[0];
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
// how near to lamp l the nearest part of group g is that belongs in its moving (or still) map; 1e9: none does
function shadowNear(l, g, live) {
  let near = 1e9;
  for (const m of g.list) {
    if (!m.casts || m.gone || m.baked === live || !lampHas(l, m) || lampTiny(l, m)) continue;
    const at = l.at,
      b = m.ball,
      x = at[0] - b[0],
      y = at[1] - b[1],
      z = at[2] - b[2],
      d = Math.sqrt(x * x + y * y + z * z) - b[3];
    if (d < near) near = d;
  }
  return near;
}
// draw a mesh that is on the card by itself (drawPack) with program p, seen from `from` (30-space uses it)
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
  const p = progShade;
  gl.framebufferTextureLayer(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    (live ? DRAW.moving : DRAW.still).tex,
    0,
    live ? l.slot : l.map,
  );
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(p.u.uView, false, l.mat);
  gl.uniform3f(p.u.uEye, l.at[0], l.at[1], l.at[2]);
  DRAW.made++;
  if (!live) {
    gl.uniform1i(p.u.uRoom, 0);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 2, DRAW.noParts);
    for (let cI = 0, cL = l.chunks; cI < cL.length; cI++) {
      const c = cL[cI];
      const n = bigOnes(c, l.beam ? 0.09 : 0.045);
      if (!n) continue;
      gl.bindVertexArray(c.vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, n);
      DRAW.shades += n;
      DRAW.calls++;
    }
  }
  gl.uniform1i(p.u.uRoom, -1);
  gl.uniform1i(p.u.uWant, live ? 0 : 1);
  for (let gI = 0, gL = PLACE.groups; gI < gL.length; gI++) {
    const g = gL[gI];
    if (g.eye || !g.casts || !g.any || !g.solid || !lampNear(l, g.ball, 0) || (l.beam && !l.beam(g.ball))) continue; // (beam: does a ball touch it)
    const near = shadowNear(l, g, live);
    // (boxes smaller than half a point of the map from there add nothing to a shadow: bodies are full inside)
    if (near < 1e9) DRAW.shades += groupDraw(g, g.solid, (Math.max(near, 0) * l.wide) / DRAW.size);
  }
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
  gl.useProgram(progShade.p);
  gl.uniform1f(progShade.u.uThin, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb);
  gl.viewport(0, 0, DRAW.size, DRAW.size);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(2, 3);
}
// how far each lamp is from the eye (these two are small so that the browser soon makes them fast: in one big function they cost memory)
function lampsFar(eye) {
  const { lamps, far } = DRAW;
  for (let lI = 0, lL = lamps; lI < lL.length; lI++) {
    const l = lL[lI];
    const at = l.at,
      dx = at[0] - eye[0],
      dy = at[1] - eye[1],
      dz = at[2] - eye[2];
    l.near = false;
    far[l.id] = l.beam ? 0 : Math.sqrt(dx * dx + dy * dy + dz * dz);
  }
}
// mark the lit lamps that mover m throws a moving shadow from
function lampsNearing(m) {
  for (let lI = 0, lL = lampsBy(m); lI < lL.length; lI++) {
    const l = lL[lI];
    if (!l.near && lampNear(l, m.ball, 0) && l.on > 0.004 && (l.room.seen.on || anySeen(l.rooms))) l.near = true;
  }
}
// make the maps that are out of date, a few each frame: still ones two at a time (all of them in a place's first frame),
// moving ones for the lamps nearest you, and only when something that throws a shadow has moved
function drawShadows(eye, here) {
  moversLook();
  eyesLook(here);
  groupsSend();
  const { lamps, slots, far, age } = DRAW;
  let open = false;
  lampsFar(eye);
  for (let mI = 0, mL = PLACE.movers; mI < mL.length; mI++) {
    const m = mL[mI];
    if (!m.baked && !m.eye && !m.gone && m.casts && m.room && m.room.shades) lampsNearing(m);
  }
  for (let i = 0; i < slots.length; i++) if (slots[i] && !slots[i].near) ((slots[i].slot = -1), (slots[i] = null));
  for (let lI = 0, lL = lamps; lI < lL.length; lI++) {
    const l = lL[lI];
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
  // a beam turns all the time, so both its maps are made every frame, before anything else
  for (const l of lamps) {
    if (!l.beam || !l.stale || l.map < 0) continue;
    if (!open) shadowsStart();
    open = true;
    shadowMap(l, false);
    l.stale = false;
    if (l.slot >= 0 && l.liveStale) (shadowMap(l, true), (l.liveStale = false), (age[l.id] = 0.5));
  }
  let left = DRAW.fresh ? 999 : 2;
  while (left-- > 0) {
    let best = null;
    for (let lI = 0, lL = lamps; lI < lL.length; lI++) {
      const l = lL[lI];
      if (l.stale && l.map >= 0 && (!best || far[l.id] < far[best.id])) best = l;
    }
    if (!best) break;
    if (!open) shadowsStart();
    open = true;
    shadowMap(best, false);
    best.stale = false;
  }
  for (let lI = 0, lL = slots; lI < lL.length; lI++) {
    const l = lL[lI];
    if (l && l.liveStale) age[l.id] += 1 + 6 / (1 + far[l.id]);
  }
  for (let k = DRAW.fresh ? 99 : LEVELS[DRAW.level].live; k > 0; k--) {
    let best = null;
    for (let lI = 0, lL = slots; lI < lL.length; lI++) {
      const l = lL[lI];
      if (l && l.liveStale && (!best || age[l.id] > age[best.id])) best = l;
    }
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
  for (let rI = 0, rL = rooms; rI < rL.length; rI++) {
    const r = rL[rI];
    if (r.seen.on) return true;
  }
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
const MANY = { seen: { on: 1, box: new Float32Array([-1, -1, 1, 1]), peek: null } }, // (in more than one room)
  ANY_DOOR = {}, // (seen through more than one shut door: draw what the rectangle holds)
  FULL = new Float32Array([-1, -1, 1, 1]);
// the rooms you can see from `here`, nearest first, into SEEN
function roomsLook(here) {
  for (let rI = 0, rL = PLACE.rooms; rI < rL.length; rI++) {
    const r = rL[rI];
    r.seen.on = 0;
  }
  while (SEEN.length) SEEN.pop(); // (length = 0 would throw its memory away, every frame)
  if (!here) {
    for (let rI = 0, rL = PLACE.rooms; rI < rL.length; rI++) {
      const r = rL[rI];
      (RECT.set(FULL), roomMark(r, null));
    }
    return;
  }
  RECT.set(FULL);
  roomMark(here, null);
  if (!PLACE.portals) {
    for (let i = 0, end = 1; i < end; i++)
      for (let rI = 0, rL = SEEN[i].sees; rI < rL.length; rI++) {
        const r = rL[rI];
        RECT.set(FULL);
        roomMark(r, null);
        if (SEEN[i] === here) end = SEEN.length;
      }
    return;
  }
  for (let i = 0, guard = 0; i < SEEN.length && guard < 200; i++) {
    const r = SEEN[i];
    if (r.seen.peek) continue;
    for (let pI = 0, pL = PLACE.portals; pI < pL.length; pI++) {
      const p = pL[pI];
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
// is a ball of a group in view: [x, y, z, r]
const ballSeen = b => {
  for (let i = 0; i < 20; i += 4) {
    const x = PLANES[i], y = PLANES[i + 1], z = PLANES[i + 2]; // prettier-ignore
    if (x * b[0] + y * b[1] + z * b[2] + PLANES[i + 3] < -b[3] * Math.sqrt(x * x + y * y + z * z)) return false;
  }
  return true;
};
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
// draw chunk c, only its boxes big enough to be seen from `d` metres
function chunkDraw(c, far, least) {
  HOWFAR[0] = far[0] * CAM.thin * least;
  const n = bigOnesIn(c);
  if (!n) return;
  gl.bindVertexArray(c.vao);
  gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, n);
  DRAW.count += n;
  DRAW.calls++;
}
// how far chunk c is from the eye, over the ground
// (it is left in HOWFAR: a number handed back or on is put on the heap, and this is asked for every piece of every room you see)
const HOWFAR = new Float64Array(1);
function chunkFar(c) {
  const e = CAM.eye,
    dx = Math.max(c.lo[0] - e[0], e[0] - c.hi[0], 0),
    dz = Math.max(c.lo[2] - e[2], e[2] - c.hi[2], 0);
  HOWFAR[0] = Math.sqrt(dx * dx + dz * dz);
  return HOWFAR;
}
// draw the rooms in SEEN, then the things that move in them: their solid boxes, or their glass
function drawRooms(p, glass) {
  const { main } = DRAW,
    eye = CAM.eye;
  gl.enable(gl.SCISSOR_TEST);
  gl.bindBufferBase(gl.UNIFORM_BUFFER, 2, DRAW.noParts);
  for (let q = 0; q < SEEN.length; q++) {
    const r = SEEN[glass ? SEEN.length - 1 - q : q],
      s = r.seen;
    if (glass && !r.gpu.glass) continue;
    const x = Math.floor((s.box[0] * 0.5 + 0.5) * main.w),
      y = Math.floor((s.box[1] * 0.5 + 0.5) * main.h);
    planesFor(s.box);
    gl.scissor(x, y, Math.ceil((s.box[2] * 0.5 + 0.5) * main.w) - x, Math.ceil((s.box[3] * 0.5 + 0.5) * main.h) - y);
    gl.uniform1i(p.u.uRoom, r.id);
    if (glass) {
      for (let cI = 0, cL = r.gpu.chunks; cI < cL.length; cI++) {
        const c = cL[cI];
        if (c.glass && byDoor(s.peek, c.lo, c.hi, 0) && boxInView(c.lo, c.hi)) chunkDraw(c, chunkFar(c), 0.7);
      }
      continue;
    }
    for (let tI = 0, tL = r.tree; tI < tL.length; tI++) {
      const t = tL[tI];
      const f = t.far;
      if (f) {
        if (!boxInView(f.lo, f.hi)) continue;
        const d = chunkFar(f);
        if (!s.peek && d[0] * CAM.thin * 0.9 >= FAR_MIN) {
          chunkDraw(f, d, 0.9);
          continue;
        }
      }
      for (let cI = 0, cL = t.kids; cI < cL.length; cI++) {
        const c = cL[cI];
        if (byDoor(s.peek, c.lo, c.hi, 0) && boxInView(c.lo, c.hi)) chunkDraw(c, chunkFar(c), 0.7);
      }
    }
  }
  gl.disable(gl.SCISSOR_TEST);
  gl.uniform1i(p.u.uRoom, -1);
  gl.uniform1i(p.u.uWant, -1);
  for (let gI = 0, gL = PLACE.groups; gI < gL.length; gI++) {
    const g = gL[gI];
    const c = glass ? g.glass : g.solid;
    if (!c || g.eye || !g.any || (ROOMLIGHT.drawing && g.list[0].person)) continue;
    // the room it is seen in (parts in more than one: the whole picture)
    let r = null;
    for (let mI = 0, mL = g.list; mI < mL.length; mI++) {
      const m = mL[mI];
      if (m.gone || !m.room || m.room === r || !m.room.seen.on) continue;
      r = r ? MANY : m.room;
      if (r === MANY) break;
    }
    if (!r) continue;
    planesFor(r.seen.box);
    const b = g.ball,
      dx = b[0] - eye[0],
      dy = b[1] - eye[1],
      dz = b[2] - eye[2],
      d = Math.max(0, Math.sqrt(dx * dx + dy * dy + dz * dz) - b[3]);
    if ((!r.seen.peek || byDoor(r.seen.peek, b, b, b[3])) && ballSeen(b)) DRAW.count += groupDraw(g, c, d * CAM.thin * 0.6);
  }
}
// put lamp l where it belongs among the five nearest to x, z
function airLamp(l, near, d, x, z) {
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
// the four lamps that light the air most round the point you look at; each fades in and out as it joins or leaves the four
const AIR = { near: [null, null, null, null, null], d: new Float32Array(5), i: new Int32Array(4), k: new Float32Array(4) };
function airLamps(here) {
  const { near, d } = AIR,
    x = CAM.eye[0] + CAM.fwd[0] * 3,
    z = CAM.eye[2] + CAM.fwd[2] * 3;
  near.fill(null);
  d.fill(99);
  for (let lI = 0, lL = DRAW.lamps; lI < lL.length; lI++) {
    const l = lL[lI];
    if (l.on > 0.004 && !l.beam && here && l.rooms.includes(here) && (l.map >= 0 || l.room === here)) airLamp(l, near, d, x, z);
  }
  for (let i = 0; i < 4; i++) {
    AIR.i[i] = near[i] ? near[i].id : -1;
    AIR.k[i] = clamp((d[4] - d[i]) / 1.5, 0, 1);
  }
}

// tell the air which strong beams there are (lamps with `beam`; `thick`: how much of it the dust shows)
const BEAMS = { i: new Int32Array(2), k: new Float32Array(2) };
function beamsAir(p) {
  let n = 0;
  BEAMS.i.fill(-1);
  if (PLACE.beams) for (const l of PLACE.beams) if (l.on > 0.01 && l.map >= 0 && n < 2) ((BEAMS.k[n] = l.thick || 0.05), (BEAMS.i[n++] = l.id));
  gl.uniform2iv(p.u.uBeam, BEAMS.i);
  gl.uniform2fv(p.u.uBeamK, BEAMS.k);
}

// ----- the frame -----
const WHOLE = [gl ? gl.COLOR_ATTACHMENT0 : 0];
function drawFull(target, w, h) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.viewport(0, 0, w, h);
  if (target) gl.invalidateFramebuffer(gl.FRAMEBUFFER, WHOLE); // (all of it is written anew: a phone need not fetch the old one)
  gl.bindVertexArray(emptyVao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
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
// where your hands and what they hold are this frame, in the room you are in
function eyesLook(here) {
  const r = here || PLACE.rooms[0];
  for (let mI = 0, mL = PLACE.movers; mI < mL.length; mI++) {
    const m = mL[mI];
    if (!m.eye || !m.grp || (m.hidden && m.gone && m.told)) continue;
    m.gone = !!m.hidden;
    m.told = r;
    if (m.mat) matMul(CAM.eyes, m.mat, m.now);
    else matMul(CAM.eyes, (PLACED.set(m.at, 12), PLACED), m.now);
    partWrite(m, r);
  }
}
// your hands and what they hold: in front of the room, lit where you stand
// (flipped: as a mirror sees them, among everything else)
function drawEyes(p, flipped, solid) {
  gl.uniform1i(p.u.uRoom, -1);
  gl.uniform1i(p.u.uWant, -1);
  gl.uniform1f(p.u.uT, 0.008);
  gl.depthRange(0, HANDS.deep || flipped ? 1 : 0.045); // (the nearest slice of the depth: nothing in the room can be in front. Hanging arms lie among the rest of you)
  for (let gI = 0, gL = PLACE.groups; gI < gL.length; gI++) {
    const g = gL[gI];
    if (!g.eye || !g.any) continue;
    if (g.solid) DRAW.count += groupDraw(g, g.solid, 0);
    if (!g.glass || solid) continue;
    glassOn(true);
    DRAW.count += groupDraw(g, g.glass, 0);
    glassOn(false);
  }
  gl.depthRange(0, 1);
}
// how deep everything is, before any of it is lit: your hands too, as nothing behind them will be seen
function depthFirst() {
  const p = progDepth,
    count = DRAW.count;
  gl.useProgram(p.p);
  gl.uniformMatrix4fv(p.u.uView, false, viewJit(CAM.vp));
  gl.uniform3fv(p.u.uEye, CAM.eye);
  gl.uniform1f(p.u.uThin, CAM.thin);
  gl.uniform1i(p.u.uGlass, 0);
  gl.colorMask(false, false, false, false);
  drawRooms(p, false);
  drawEyes(p, false, true);
  gl.colorMask(true, true, true, true);
  DRAW.count = count;
}
// glass lets through what is behind it and hides nothing
function glassOn(on) {
  if (on) (gl.enable(gl.BLEND), gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE));
  else gl.disable(gl.BLEND);
  glMarks(!on);
  gl.depthMask(!on);
}
// what the scene's program is told once for a picture. glass: 1 while it is the one in a mirror
function sceneProg(p, glass) {
  const q = LEVELS[DRAW.level];
  gl.useProgram(p.p);
  gl.uniformMatrix4fv(p.u.uView, false, ROOMLIGHT.drawing ? CAM.vp : viewJit(CAM.vp));
  finishView(p);
  gl.uniform1f(p.u.uRoomLight, ROOMLIGHT.on ? 1 : 0);
  roomlightUse(p, 3);
  gl.uniform3fv(p.u.uEye, CAM.eye);
  gl.uniform1f(p.u.uThin, CAM.thin);
  gl.uniform1f(p.u.uT, 0.025);
  gl.uniform1i(p.u.uTaps, q.taps);
  gl.uniform1i(p.u.uMost, q.most);
  gl.uniform1i(p.u.uGlass, glass);
  gl.uniform1i(p.u.uRings, RING.lights);
  if (RING.lights) (gl.uniform4fv(p.u.uRing, RING.lamps), gl.uniform3fv(p.u.uRingC, RING.glow)); // (79-collar)
  glUse(p.u.uStill, 0, DRAW.still.tex, gl.TEXTURE_2D_ARRAY);
  glUse(p.u.uMoving, 1, DRAW.moving.tex, gl.TEXTURE_2D_ARRAY);
  glUse(p.u.uNear, 2, DRAW.near);
}
function drawFrame(cam, time) {
  if (DRAW.lost || !DRAW.main) return;
  drawPace(cam);
  const { main, air } = DRAW,
    q = LEVELS[DRAW.level];
  cardStart();
  camSet(cam);
  const here = (PLACE.eyeRoom && PLACE.eyeRoom()) || roomAt(CAM.eye[0], CAM.eye[1], CAM.eye[2]), // (eyeRoom: in a hole in a wall you still belong to the room before it)
   
    now = time % 1000;
  roomsLook(here);
  gl.disable(gl.BLEND);
  DRAW.count = DRAW.calls = DRAW.made = DRAW.shades = 0; // (boxes, calls, shadow maps, boxes in them: tools/perf.js tells them)
  gl.bindBufferBase(gl.UNIFORM_BUFFER, 1, PLACE.light);
  lampsFail(time);
  drawShadows(CAM.eye, here);
  sendLamps();
  groupsScrap();
  finishStart(cam, time);
  roomlightTick(here, cam);
  if (PLACE.mirrors) mirrorDraw(cam, here);
  gl.bindFramebuffer(gl.FRAMEBUFFER, main.fb);
  glMarks(true);
  gl.viewport(0, 0, main.w, main.h);
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.depthMask(true);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  if (PLACE.space) spaceDraw(time); // (what is outside the windows: 30-space)
  const inside = !(PLACE.space && CHASE.out); // (your ship seen from outside: only space is drawn)
  if (inside && DRAW.first) depthFirst();
  let p = progScene;
  sceneProg(p, 0);
  if (inside && DRAW.first) gl.depthFunc(gl.LEQUAL);
  if (inside) drawRooms(p, false);
  gl.depthFunc(gl.LESS);
  if (inside) mirrorShow();
  glassOn(true);
  if (inside) drawRooms(p, true);
  // dust
  airLamps(here);
  const haze = inside ? ((here && here.haze) ?? 0.0055) : 0;
  if (q.dust && inside) {
    p = progDust;
    gl.useProgram(p.p);
    gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
    gl.uniformMatrix4fv(p.u.uView, false, viewJit(CAM.vp));
    gl.uniform1f(p.u.uBig, filmOn() ? Math.max(1, main.h / 420) : 1);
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
  if (inside && typeof puffsDraw === "function") puffsDraw(time % 1000); // (steam and hot shots: 23-stealth)
  glassOn(false);
  gl.depthFunc(gl.LEQUAL);
  if (inside) drawEyes(progScene);
  gl.depthFunc(gl.LESS);
  gl.disable(gl.DEPTH_TEST);
  // corners, air, mirror
  p = progAir;
  gl.useProgram(p.p);
  glUse(p.u.uStill, 0, DRAW.still.tex, gl.TEXTURE_2D_ARRAY);
  glUse(p.u.uMoving, 1, DRAW.moving.tex, gl.TEXTURE_2D_ARRAY);
  glUse(p.u.uDepth, 2, main.depth);
  glUse(p.u.uMain, 3, main.tex);
  gl.uniformMatrix4fv(p.u.uView, false, viewJit(CAM.vp));
  gl.uniform3fv(p.u.uEye, CAM.eye);
  finishRays(p.u);
  finishTick(p);
  glUse(p.u.uNorm, 4, main.more[0]);
  glUse(p.u.uSpec, 5, main.more[1]);
  roomlightUse(p, 6);
  gl.uniform2fv(p.u.uJit, FILM.jit);
  gl.uniform1i(p.u.uTouch, q.touch);
  gl.uniform2f(p.u.uLens, CAM.lens[10], CAM.lens[14]);
  gl.uniform1f(p.u.uHaze, haze);
  gl.uniform1f(p.u.uPix, CAM.lens[5] / 2);
  gl.uniform2f(p.u.uSize, main.w, main.h);
  gl.uniform3i(p.u.uSteps, q.steps[0], q.steps[1], q.steps[2]);
  gl.uniform1iv(p.u.uAir, AIR.i);
  gl.uniform4fv(p.u.uAirK, AIR.k);
  beamsAir(p);
  drawFull(air.fb, air.w, air.h);
  finishDraw(cam, here, haze);
  // let go of the pictures we draw into, so the next frame may write them
  for (let i = 0; i < 7; i++) (gl.activeTexture(gl.TEXTURE0 + i), gl.bindTexture(gl.TEXTURE_2D, null));
  cardEnd();
}
// how fast frames come decides the level. In the first seconds it looks at 20 frames at a time, later at 90: more than a quarter of them late,
// and it goes down one. Behind a menu or a dark screen, and with frames in time, it tries one up, but never where it was too slow before.
// If the lowest level still gives exactly 30, the picture was not to blame (a phone that saves power): back to the start, and leave it. Any other
// slow number stays at the lowest level. A fight has a level of its own (paceLoud): one lighter from its first moment, and back when it is quiet.
// The first three levels look nearly alike and change at once; the others wait until you turn quickly, or cannot see (4 s at most)
const PACE = { last: 0, n: 0, late: 0, sum: 0, first: 0, all: 0, top: 0, want: -1, wait: 0, most: 4000, since: 0, yaw: 0, done: false, card: 0, loud: false, loudT: -1e9, kept: {} };
// is somebody after you? Then every frame counts more than the last bit of sharpness
function paceLoud(now) {
  const P = PACE;
  if (typeof FIGHT !== "undefined" && FIGHT.on) for (let i = 0, L = FOES.list; i < L.length; i++) if (L[i].awake && !L[i].dead && !L[i].off) { P.loudT = now; break; } // prettier-ignore
  const loud = now - P.loudT < 4000;
  if (loud === P.loud) return;
  const at = P.want >= 0 ? P.want : DRAW.level, K = P.kept; // prettier-ignore
  K[P.loud] = { at, top: P.top };
  const to = K[loud] || { at: Math.min(LEVELS.length - 1, at + 1), top: 0 };
  Object.assign(P, { loud, top: to.top, want: loud ? Math.max(at, to.at) : to.at, wait: 0, most: loud ? 0 : 4000, n: 0, late: 0, sum: 0, first: 0 });
  if (P.want === DRAW.level) P.want = -1;
}
function drawPace(cam) {
  const P = PACE,
    now = performance.now(),
    gap = now - P.last,
    turn = Math.abs(cam.yaw - P.yaw),
    hid = (cam.fade ?? 1) < 0.3 || (typeof PLAYING !== "undefined" && !PLAYING);
  P.last = now;
  P.yaw = cam.yaw;
  if (DRAW.auto) paceLoud(now);
  if (!DRAW.auto || gap > 1200 || gap < 1) return; // (longer: the page was hidden)
  if (P.want >= 0) {
    if (hid || turn > 0.05 || (P.want < 3 && DRAW.level < 3) || (P.wait += gap) > P.most)
      ((DRAW.level = P.want), (P.want = -1), (P.wait = 0), drawSize());
    P.n = P.late = P.sum = 0;
    return;
  }
  if (P.done) return;
  P.all++;
  P.n++;
  P.sum += gap;
  if (gap > 21) P.late++;
  if (P.n < (P.all < 400 ? 20 : P.loud ? 30 : 90) && !(P.sum > 1000 && P.n > 5)) return; // (a very slow one is known after a second)
  const mid = P.sum / P.n,
    late = P.late / P.n > 0.25,
    at = DRAW.level;
  P.n = P.late = P.sum = 0;
  if (P.all < 25 && (P.since += mid * 20) < 2000) return; // (the very first frames are always slow)
  if (late) {
    P.first ||= mid;
    P.most = mid > 36 || P.loud ? 0 : 4000; // (ms it may wait for you to turn; below 28 frames a second it doesn't wait: that shows more than the change)
    P.top = Math.max(P.top, at + 1);
    // (frames twice too long, or worse: one level would not do, so two or three at once)
    if (at < LEVELS.length - 1) P.want = Math.min(LEVELS.length - 1, at + (mid > 70 ? 3 : mid > 36 ? 2 : 1));
    else if (Math.abs(mid - 33.4) < 1.5 && Math.abs(P.first - 33.4) < 1.5) ((P.want = DRAW.start), (P.done = true)); // (30 a second to the hair, before and after)
  } else if (at > P.top && (hid || (GPUTIME.done > P.card && GPUTIME.ms > 0 && GPUTIME.ms < 6.5))) P.want = at - 1; // (the card has time to spare: one level costs about half as much again)
  P.card = GPUTIME.done;
}
