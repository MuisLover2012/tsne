// ===== draw: one frame. Shadows of the lamps, the boxes, corners and air at half size, glow, finish =====
const DRAW = { h: 360, maps: 24, size: 512, view: null, ms: 0 };
let progScene, progShadow, progAir, progBlur, progFinish, shadowTex, shadowFb, emptyVao;
function drawInit() {
  progScene = glProgram(SCENE_VS, SCENE_FS);
  progShadow = glProgram(SHADOW_VS, SHADOW_FS);
  progAir = glProgram(FULL_VS, AIR_FS);
  progBlur = glProgram(FULL_VS, BLUR_FS);
  progFinish = glProgram(FULL_VS, FINISH_FS);
  emptyVao = gl.createVertexArray();
  shadowTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, shadowTex);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.DEPTH_COMPONENT24, DRAW.size, DRAW.size, DRAW.maps);
  glSampling(gl.TEXTURE_2D_ARRAY, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  shadowFb = gl.createFramebuffer();
  drawSize();
  addEventListener("resize", drawSize);
}
// the pictures a frame goes through, for the window's shape; the screen gets whole square pixels
function drawSize() {
  const dpr = devicePixelRatio || 1,
    sw = innerWidth * dpr,
    sh = innerHeight * dpr,
    up = Math.max(1, Math.round(sh / DRAW.h)),
    w = Math.ceil(sw / up),
    h = Math.ceil(sh / up);
  if (DRAW.main && DRAW.main.w === w && DRAW.main.h === h && DRAW.up === up) return;
  for (const k of ["main", "air", "air2", "glow", "glow2"]) if (DRAW[k]) glFreeTarget(DRAW[k]);
  const hw = w >> 1,
    hh = h >> 1;
  Object.assign(DRAW, {
    up,
    main: glTarget(w, h, true),
    air: glTarget(hw, hh),
    air2: glTarget(hw, hh),
    glow: glTarget(hw >> 1, hh >> 1),
    glow2: glTarget(hw >> 1, hh >> 1),
  });
  cv.width = w * up;
  cv.height = h * up;
  cv.style.width = cv.width / dpr + "px";
  cv.style.height = cv.height / dpr + "px";
}
// send a list of boxes to the card; returns what is needed to draw it
function drawPack(boxes) {
  const vao = gl.createVertexArray(),
    buf = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, boxes.pack(), gl.STATIC_DRAW);
  [
    [3, gl.FLOAT, false, 0],
    [3, gl.FLOAT, false, 12],
    [4, gl.UNSIGNED_BYTE, true, 24],
    [4, gl.UNSIGNED_BYTE, true, 28],
  ].forEach(([n, type, norm, at], i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, type, norm, BOX_BYTES, at);
    gl.vertexAttribDivisor(i, 1);
  });
  return { vao, buf, n: boxes.list.length };
}
// a new place: its boxes go to the card, every lamp gets a shadow map
function drawPlace() {
  let n = 0;
  for (const r of PLACE.rooms) {
    if (r.gpu) (gl.deleteVertexArray(r.gpu.vao), gl.deleteBuffer(r.gpu.buf));
    r.gpu = drawPack(r);
    for (const l of r.lamps) Object.assign(l, { map: n++, stale: true, mat: lampMat(l) });
  }
  if (n > DRAW.maps) console.warn("more lamps than shadow maps", n);
  for (const m of PLACE.movers) m.gpu = drawPack(m);
}
function lampMat(l) {
  const d = l.dir,
    b = d.map(v => -v),
    side = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
    r = [side[1] * b[2] - side[2] * b[1], side[2] * b[0] - side[0] * b[2], side[0] * b[1] - side[1] * b[0]],
    k = Math.hypot(...r),
    rr = r.map(v => v / k),
    u = [b[1] * rr[2] - b[2] * rr[1], b[2] * rr[0] - b[0] * rr[2], b[0] * rr[1] - b[1] * rr[0]];
  return matMul(matLens((l.cone * Math.PI) / 180, 1, 0.05, l.reach), matView(l.at, rr, u, b));
}
const ONE = matMove(0, 0, 0);
// draw the boxes of `rooms` and the movers in them with program `p`
function drawBoxes(p, rooms, perRoom) {
  for (const r of rooms) {
    if (perRoom) perRoom(r);
    gl.uniformMatrix4fv(p.u.uModel, false, ONE);
    gl.bindVertexArray(r.gpu.vao);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, r.gpu.n);
    for (const m of PLACE.movers) {
      if (m.room !== r) continue;
      if (m.hidden) continue;
      gl.uniformMatrix4fv(p.u.uModel, false, m.mat || matMove(...m.at));
      gl.bindVertexArray(m.gpu.vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, m.gpu.n);
    }
  }
}
// make again the shadow maps of lamps near something that moved
function drawShadows() {
  const all = PLACE.rooms.flatMap(r => r.lamps);
  for (const m of PLACE.movers) {
    if (m.was && m.was.every((v, i) => v === m.at[i])) continue;
    m.was = [...m.at];
    for (const l of all) if (Math.hypot(...m.at.map((v, i) => v - l.at[i])) < l.reach + 1) l.stale = true;
  }
  const todo = all.filter(l => l.stale && l.map < DRAW.maps);
  if (!todo.length) return;
  gl.useProgram(progShadow.p);
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb);
  gl.viewport(0, 0, DRAW.size, DRAW.size);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(2, 3);
  for (const l of todo) {
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, shadowTex, 0, l.map);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(progShadow.u.uView, false, l.mat);
    drawBoxes(progShadow, PLACE.rooms);
    l.stale = false;
  }
  gl.disable(gl.POLYGON_OFFSET_FILL);
}
// the lamps that matter most to a room: its own and those of rooms it sees into, nearest to `at` first
function lampsFor(room, at) {
  const far = l => Math.hypot(l.at[0] - at[0], l.at[2] - at[2]) - (l.room === room ? 1.5 : 0);
  return [room, ...room.sees].flatMap(r => r.lamps).filter(l => l.on > 0.01 && l.map < DRAW.maps).sort((a, b) => far(a) - far(b)).slice(0, MAX_LIT); // prettier-ignore
}
function sendLamps(u, lamps, room) {
  gl.uniform1i(u.uLN, lamps.length);
  if (!lamps.length) return;
  gl.uniform4fv(
    u.uLPos,
    lamps.flatMap(l => [...l.at, l.reach]),
  );
  gl.uniform4fv(
    u.uLCol,
    lamps.flatMap(l => [...l.c.map(v => v * l.power * l.on), l.fill]),
  );
  gl.uniform4fv(
    u.uLInfo,
    lamps.flatMap(l => [l.map, l.room === room ? 1 : 0, 0, 0]),
  );
  const m = new Float32Array(16 * lamps.length);
  lamps.forEach((l, i) => m.set(l.mat, i * 16));
  gl.uniformMatrix4fv(u.uLMat, false, m);
}
function drawFull(p, target, w, h) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.viewport(0, 0, w, h);
  gl.bindVertexArray(emptyVao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
// 4x4 inverse
function matInv(m) {
  const a = [0, 1, 2, 3].map(r => [0, 1, 2, 3, 4, 5, 6, 7].map(c => (c < 4 ? m[c * 4 + r] : c - 4 === r ? 1 : 0)));
  for (let i = 0; i < 4; i++) {
    let p = i;
    for (let r = i + 1; r < 4; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r;
    [a[i], a[p]] = [a[p], a[i]];
    const d = a[i][i];
    for (let c = 0; c < 8; c++) a[i][c] /= d;
    for (let r = 0; r < 4; r++) if (r !== i) for (let c = 7; c >= 0; c--) a[r][c] -= a[r][i] * a[i][c];
  }
  return new Float32Array(16).map((_, i) => a[i & 3][4 + (i >> 2)]);
}
// cam: { eye, yaw, pitch, roll, fov }; yaw 0 looks east, a quarter turn south
function drawFrame(cam, time) {
  drawShadows();
  const { main, air, air2, glow, glow2 } = DRAW,
    cy = Math.cos(cam.yaw),
    sy = Math.sin(cam.yaw),
    cp = Math.cos(cam.pitch),
    sp = Math.sin(cam.pitch),
    fwd = [cy * cp, sp, sy * cp],
    cr = Math.cos(cam.roll || 0),
    sr = Math.sin(cam.roll || 0),
    r0 = [-sy, 0, cy],
    u0 = [-cy * sp, cp, -sy * sp],
    right = r0.map((v, i) => v * cr + u0[i] * sr),
    up = u0.map((v, i) => v * cr - r0[i] * sr),
    lens = matLens(cam.fov, main.w / main.h, 0.04, 90),
    vp = matMul(
      lens,
      matView(
        cam.eye,
        right,
        up,
        fwd.map(v => -v),
      ),
    );
  const here = roomAt(...cam.eye) || PLACE.rooms[0];
  gl.bindFramebuffer(gl.FRAMEBUFFER, main.fb);
  gl.viewport(0, 0, main.w, main.h);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.frontFace(gl.CCW);
  gl.disable(gl.CULL_FACE);
  gl.clearColor(0.002, 0.003, 0.008, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  let p = progScene;
  gl.useProgram(p.p);
  gl.uniformMatrix4fv(p.u.uView, false, vp);
  gl.uniform3fv(p.u.uEye, cam.eye);
  glUse(p.u.uShadow, 0, shadowTex, gl.TEXTURE_2D_ARRAY);
  drawBoxes(p, PLACE.rooms, r => {
    const b = r.bounds;
    gl.uniform3fv(p.u.uAmb, r.amb);
    sendLamps(p.u, lampsFor(r, r === here ? cam.eye : [clamp(cam.eye[0], b[0], b[2]), 0, clamp(cam.eye[2], b[1], b[3])]), r);
  });
  gl.disable(gl.DEPTH_TEST);
  p = progAir;
  gl.useProgram(p.p);
  glUse(p.u.uDepth, 1, main.depth);
  glUse(p.u.uShadow, 0, shadowTex, gl.TEXTURE_2D_ARRAY);
  gl.uniformMatrix4fv(p.u.uInv, false, matInv(vp));
  gl.uniform3fv(p.u.uEye, cam.eye);
  gl.uniform3fv(p.u.uFwd, fwd);
  gl.uniform1f(p.u.uHaze, here.haze ?? 0.016);
  gl.uniform1f(p.u.uPix, lens[5] / 2);
  gl.uniform2f(p.u.uSize, main.w, main.h);
  sendLamps(p.u, lampsFor(here, [cam.eye[0] + fwd[0] * 3, 0, cam.eye[2] + fwd[2] * 3]), here);
  drawFull(p, air.fb, air.w, air.h);
  p = progBlur;
  gl.useProgram(p.p);
  const blur = (from, to, x, y, cut) => {
    glUse(p.u.uTex, 0, from.tex);
    gl.uniform2f(p.u.uStep, x / to.w, y / to.h);
    gl.uniform1f(p.u.uCut, cut);
    drawFull(p, to.fb, to.w, to.h);
  };
  blur(air, air2, 0.7, 0, 0);
  blur(air2, air, 0, 0.7, 0);
  blur(main, glow, 1.4, 0, 1);
  blur(glow, glow2, 0, 1.4, 0);
  blur(glow2, glow, 2.6, 0, 0);
  blur(glow, glow2, 0, 2.6, 0);
  p = progFinish;
  gl.useProgram(p.p);
  glUse(p.u.uTex, 0, main.tex);
  glUse(p.u.uAir, 1, air.tex);
  glUse(p.u.uGlow, 2, glow2.tex);
  gl.uniform2f(p.u.uSize, main.w, main.h);
  gl.uniform1f(p.u.uUp, DRAW.up);
  gl.uniform1f(p.u.uFade, cam.fade ?? 1);
  drawFull(p, null, cv.width, cv.height);
}
