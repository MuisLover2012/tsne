// ===== roomlight: every room lights its own things. A camera in the room takes its six sides in HDR; the card folds them into one picture and
// makes that rougher and rougher (ENVMAKE_FS, 03b). Surfaces then mirror the room they are in, and take the light that comes off its walls.
// The room you are in is there at once when you come into a place; the others, and a new one when you walked on, are made a side a frame =====
const ROOMLIGHT = {
  side: 64, // the camera's picture
  far: 5, // metres you walk (in a big room) before the picture is taken again, from where you are
  busy: null, // the room being done: { r, face (0 to 5), step, first }
  place: null, // the place (and card) the pictures belong to
  epoch: -1,
  cube: null,
  env: null,
  mats: null,
  fb: null,
  data: null, // for the card: where each picture was taken, how much it counts, and the room's box
  buf: null,
  on: true,
  steps: 8, // frames in which a new picture takes the place of the old one
  drawing: false, // (people are left out of it: they walk away)
};
let progMatmap, progEnvmake;
// the six sides: the way it looks, what is right, what is up (as the card wants its cubes)
const CUBE_SIDES = [
  [[1, 0, 0], [0, 0, -1], [0, -1, 0]],
  [[-1, 0, 0], [0, 0, 1], [0, -1, 0]],
  [[0, 1, 0], [1, 0, 0], [0, 0, 1]],
  [[0, -1, 0], [1, 0, 0], [0, 0, -1]],
  [[0, 0, 1], [1, 0, 0], [0, -1, 0]],
  [[0, 0, -1], [-1, 0, 0], [0, -1, 0]],
]; // prettier-ignore
// programs, the materials' maps and the empty pictures (drawMake in 06 calls it, also after the card was taken away)
function roomlightMake() {
  const R = ROOMLIGHT;
  [progMatmap, progEnvmake] = glPrograms([FULL_VS, MATMAP_FS], [FULL_VS, ENVMAKE_FS]);
  R.fb = gl.createFramebuffer();
  R.place = R.busy = null;
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  // materials
  R.mats = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, R.mats);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(MAT_SIZE) + 1, gl.RGBA8, MAT_SIZE, MAT_SIZE, MAT_KINDS);
  gl.useProgram(progMatmap.p);
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.fb);
  gl.viewport(0, 0, MAT_SIZE, MAT_SIZE);
  gl.bindVertexArray(emptyVao);
  for (let k = 0; k < MAT_KINDS; k++) {
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, R.mats, 0, k);
    gl.uniform1i(progMatmap.u.uKind, k);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharp) gl.texParameterf(gl.TEXTURE_2D_ARRAY, sharp.TEXTURE_MAX_ANISOTROPY_EXT, PHONE ? 2 : 8);
  // the rooms' pictures
  const soft = FLOAT_OK ? gl.RGBA16F : gl.RGBA8;
  R.env = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, R.env);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, ENV_MIPS, soft, ENV_SIZE, ENV_SIZE, ROOMS_ROOM);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  // the camera's cube
  const n = R.side,
    c = (R.cube = { w: n, h: n, fb: gl.createFramebuffer(), tex: gl.createTexture(), depth: gl.createRenderbuffer(), all: [gl.COLOR_ATTACHMENT0], one: [gl.COLOR_ATTACHMENT0] }); // prettier-ignore
  gl.bindTexture(gl.TEXTURE_CUBE_MAP, c.tex);
  gl.texStorage2D(gl.TEXTURE_CUBE_MAP, Math.log2(n) + 1, soft, n, n);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.bindRenderbuffer(gl.RENDERBUFFER, c.depth);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, n, n);
  gl.bindFramebuffer(gl.FRAMEBUFFER, c.fb);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, c.depth);
  R.data = new Float32Array(ROOMS_ROOM * 12);
  R.buf = gl.createBuffer();
  gl.bindBuffer(gl.UNIFORM_BUFFER, R.buf);
  gl.bufferData(gl.UNIFORM_BUFFER, R.data.byteLength, gl.DYNAMIC_DRAW);
}
// the box of a room, and the first spot its picture is taken from
function roomlightBox(r) {
  const d = ROOMLIGHT.data,
    o = r.id * 12,
    q = r.bounds;
  let lo = 1e9,
    hi = -1e9;
  for (const c of r.gpu.chunks) ((lo = Math.min(lo, c.lo[1])), (hi = Math.max(hi, c.hi[1])));
  if (hi < lo) ((lo = 0), (hi = 2.6));
  d[o] = (q[0] + q[2]) / 2;
  d[o + 1] = lo + Math.min(1.5, (hi - lo) / 2);
  d[o + 2] = (q[1] + q[3]) / 2;
  d[o + 3] = 0;
  d[o + 4] = q[0];
  d[o + 5] = lo;
  d[o + 6] = q[1];
  d[o + 8] = q[2];
  d[o + 9] = hi;
  d[o + 10] = q[3];
}
// one side of room r seen from (x, y, z), into the cube
function roomlightSide(r, face, x, y, z) {
  const R = ROOMLIGHT,
    C = CAM,
    main = DRAW.main,
    [f, s, u] = CUBE_SIDES[face],
    count = DRAW.count;
  C.eye[0] = x;
  C.eye[1] = y;
  C.eye[2] = z;
  for (let i = 0; i < 3; i++) ((C.fwd[i] = f[i]), (C.right[i] = s[i]), (C.up[i] = u[i]), (C.back[i] = -f[i]));
  matLens(Math.PI / 2, 1, 0.04, 90, C.lens);
  matView(C.eye, C.right, C.up, C.back, C.view);
  matMul(C.lens, C.view, C.vp);
  C.thin = 2 / R.side;
  roomsLook(r);
  DRAW.main = R.cube;
  R.drawing = true;
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.cube.fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + face, R.cube.tex, 0);
  gl.viewport(0, 0, R.side, R.side);
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.disable(gl.BLEND);
  gl.depthMask(true);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  sceneProg(progScene, 0);
  gl.uniform1f(progScene.u.uRoomLight, 0);
  drawRooms(progScene, false);
  glassOn(true);
  drawRooms(progScene, true);
  glassOn(false);
  R.drawing = false;
  DRAW.main = main;
  DRAW.count = count;
}
// fold the cube into room r's picture and all its rougher ones. much: how much of the new one comes over the old
function roomlightFold(r, much) {
  const R = ROOMLIGHT,
    p = progEnvmake;
  gl.useProgram(p.p);
  gl.disable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.fb);
  if (much < 1) (gl.enable(gl.BLEND), gl.blendColor(0, 0, 0, much), gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA));
  else gl.disable(gl.BLEND);
  glUse(p.u.uCube, 0, R.cube.tex, gl.TEXTURE_CUBE_MAP);
  gl.bindVertexArray(emptyVao);
  for (let i = 0; i < ENV_MIPS; i++) {
    const n = ENV_SIZE >> i;
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, R.env, i, r.id);
    gl.viewport(0, 0, n, n);
    gl.uniform1f(p.u.uSide, n);
    gl.uniform1f(p.u.uRough, i / (ENV_MIPS - 2) / 1.25);
    gl.uniform1i(p.u.uDull, i === ENV_MIPS - 1 ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  gl.disable(gl.BLEND);
  gl.bindTexture(gl.TEXTURE_CUBE_MAP, null);
}
// the cube is whole: its smaller copies, for wide looks
function roomlightWhole() {
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_CUBE_MAP, ROOMLIGHT.cube.tex);
  gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
}
// the room whose picture is wanted most: one in view that has none, or the one you are in if you have walked far
function roomlightNext(here, e) {
  const R = ROOMLIGHT,
    d = R.data;
  if (here && here.id < ROOMS_ROOM && !here.lit) return here;
  for (let i = 0; i < SEEN.length; i++) if (!SEEN[i].lit && SEEN[i].id < ROOMS_ROOM) return SEEN[i];
  if (!here || here.id >= ROOMS_ROOM) return null;
  const o = here.id * 12,
    x = e[0] - d[o],
    z = e[2] - d[o + 2];
  if (x * x + z * z > R.far * R.far || time - here.lit > 20 || time < here.lit) return here; // (and now and then anyhow: lamps fail, doors open)
  return null;
}
// a frame's share of the work. The camera of the frame is put back after it (the caller: drawFrame)
function roomlightTick(here, cam) {
  const R = ROOMLIGHT,
    d = R.data,
    e = R.eye || (R.eye = new Float64Array(3));
  if (!R.on || !PLACE.rooms.length) return;
  let used = false;
  if (R.place !== PLACE || R.epoch !== DRAW.near) {
    R.place = PLACE;
    R.epoch = DRAW.near;
    R.busy = null;
    d.fill(0);
    for (const r of PLACE.rooms) if (r.id < ROOMS_ROOM) ((r.lit = 0), roomlightBox(r));
    if (here && here.id < ROOMS_ROOM) (roomlightWork(here, true, CAM.eye), (used = true));
  } else {
    e[0] = CAM.eye[0];
    e[1] = CAM.eye[1];
    e[2] = CAM.eye[2];
    if (!R.busy) {
      const r = roomlightNext(here, e);
      if (r) roomlightStart(r, r === here ? e : null);
    }
    if (R.busy) used = roomlightStep();
  }
  // a picture that is there for the first time comes in softly
  for (let i = 0; i < PLACE.rooms.length && i < ROOMS_ROOM; i++) if (PLACE.rooms[i].lit && d[i * 12 + 3] < 1) d[i * 12 + 3] = Math.min(1, d[i * 12 + 3] + 0.08);
  gl.bindBuffer(gl.UNIFORM_BUFFER, R.buf);
  gl.bufferSubData(gl.UNIFORM_BUFFER, 0, d);
  if (used) (camSet(cam), roomsLook(here));
}
// begin with room r, from where you are (e) if you are in it: a little above the floor's things, never in a wall
function roomlightStart(r, e) {
  const d = ROOMLIGHT.data,
    o = r.id * 12,
    to = [d[o], d[o + 1], d[o + 2]];
  if (e) for (let i = 0; i < 3; i++) to[i] = clamp(e[i], d[o + 4 + i] + 0.1, d[o + 8 + i] - 0.1);
  ROOMLIGHT.busy = { r, to, from: [d[o], d[o + 1], d[o + 2]], face: 0, step: 0, first: !r.lit };
}
// one side, or one step of the change from the old picture to the new. True if the camera was used
function roomlightStep() {
  const R = ROOMLIGHT,
    B = R.busy,
    d = R.data,
    o = B.r.id * 12;
  if (B.face < 6) {
    roomlightSide(B.r, B.face++, B.to[0], B.to[1], B.to[2]);
    if (B.face === 6) roomlightWhole();
    return true;
  }
  B.step++;
  const left = R.steps - B.step + 1;
  roomlightFold(B.r, B.first ? 1 : 1 / left);
  const k = B.first ? 1 : B.step / R.steps;
  for (let i = 0; i < 3; i++) d[o + i] = lerp(B.from[i], B.to[i], k);
  if (k < 1) return false;
  B.r.lit = Math.max(time, 1e-3);
  R.busy = null;
  return false;
}
// all of room r at once
function roomlightWork(r, now, e) {
  roomlightStart(r, e);
  while (ROOMLIGHT.busy) roomlightStep();
  if (now) ROOMLIGHT.data[r.id * 12 + 3] = 1;
}
// what program p must know of it (n: the first of two free slots)
function roomlightUse(p, n) {
  if (p.u.uEnv) glUse(p.u.uEnv, n, ROOMLIGHT.env, gl.TEXTURE_2D_ARRAY);
  if (p.u.uMats) glUse(p.u.uMats, n + 1, ROOMLIGHT.mats, gl.TEXTURE_2D_ARRAY);
  gl.bindBufferBase(gl.UNIFORM_BUFFER, 3, ROOMLIGHT.buf);
}
