// ===== how space fights look and feel: muzzle flashes, hits, ships breaking up, dust streaming past =====
// Used by flying (17c). Ships come apart into their own pieces (one per box of the model), each flying off spinning,
// the bigger ones burning, with a white flash, a flat ring of fire and a few more blasts after. Your guns flash at the
// barrels and kick the view. A round that strikes a ship flashes white and knocks chips of plate off. Dust hangs in
// space round you and streaks past as you fly, so you feel your speed. Moving parts of the models (17a anim) are
// posed here: your runner's engine pods swing with the stick and the throttle, a cutter's blades fold when it runs, a
// reaver's turret follows you. Numbers in SPFX.
const SPFX = {
  chunkLife: [4, 8], // seconds a piece of a wreck flies before it's gone
  chunkSpeed: 9, // how fast pieces leave the blast
  dust: 80, // motes round you
  dustBox: 46, // the size of the box of space they fill round the camera (they wrap round in it)
  kick: 0.06, // your guns' kick on the view
};
let WRECKS = [],
  FLASH3 = [];
const MOTES = [];
// a model in pieces: one small model per box, centred on its own middle (worked out once per model)
function chunkModels(M) {
  return (M.chunks =
    M.chunks ||
    M.boxes.map(b => {
      const c = [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2];
      return { c, M: { boxes: [[b[0] - c[0], b[1] - c[0], b[2] - c[1], b[3] - c[1], b[4] - c[2], b[5] - c[2], b[6]]] } };
    }));
}
// a ship (e: x, y, z, vx, vy, vz, B, M) blown apart: its pieces fly off spinning, a flash, a ring of fire
function breakUp(e, big = 1) {
  for (const ch of chunkModels(e.M)) {
    const at = toWorld([e.x, e.y, e.z], e.B, ch.c),
      out = norm3([
        at[0] - e.x + (Math.random() - 0.5),
        at[1] - e.y + (Math.random() - 0.5),
        at[2] - e.z + (Math.random() - 0.5),
      ]),
      sp = SPFX.chunkSpeed * (0.4 + Math.random()) * big,
      size = Math.abs(ch.M.boxes[0][1] - ch.M.boxes[0][0]) + Math.abs(ch.M.boxes[0][3] - ch.M.boxes[0][2]);
    WRECKS.push({
      M: ch.M,
      x: at[0],
      y: at[1],
      z: at[2],
      vx: e.vx * 0.6 + out[0] * sp,
      vy: e.vy * 0.6 + out[1] * sp,
      vz: e.vz * 0.6 + out[2] * sp,
      B: { f: e.B.f.slice(), r: e.B.r.slice(), u: e.B.u.slice() },
      ax: norm3([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]),
      w: (Math.random() - 0.5) * 8,
      l: SPFX.chunkLife[0] + Math.random() * (SPFX.chunkLife[1] - SPFX.chunkLife[0]),
      burn: size > 1.2 && Math.random() < 0.7,
    });
  }
  shockRing(e.x, e.y, e.z, [e.vx, e.vy, e.vz], 14 * big);
  fxBurst("flash", e.x, e.y, e.z, 6, 3, 0.4, { base: [e.vx, e.vy, e.vz], size: 3 * big });
  FLASH3.push({ x: e.x, y: e.y, z: e.z, l: 0.5, max: 0.5, r: 60 * big, c: [255, 230, 180] });
  for (let k = 1; k <= 3; k++)
    FLASH3.push({ x: e.x, y: e.y, z: e.z, l: 0.3, max: 0.3, r: 30 * big, c: [255, 150, 80], wait: k * 0.25 });
}
// a flat ring of fire spreading out from a blast, at a random tilt
function shockRing(x, y, z, v, speed) {
  const n = norm3([Math.random() - 0.5, Math.random() - 0.5, 1]),
    a = norm3(cross3(n, [1, 0, 0])),
    b = cross3(n, a);
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * 6.283,
      d = [
        a[0] * Math.cos(t) + b[0] * Math.sin(t),
        a[1] * Math.cos(t) + b[1] * Math.sin(t),
        a[2] * Math.cos(t) + b[2] * Math.sin(t),
      ];
    fxEmit(sparkKind(19), x, y, z, v[0] + d[0] * speed, v[1] + d[1] * speed, v[2] + d[2] * speed, 0.7, 1.4, 1);
  }
}
// the pieces fly on, spin, burn, and fade out; the flashes count down
function wreckTick(dt) {
  for (const w of WRECKS) {
    w.x += w.vx * dt;
    w.y += w.vy * dt;
    w.z += w.vz * dt;
    w.B = spunBasis(w.B, w.ax, w.w * dt);
    w.l -= dt;
    if (w.burn && Math.random() < dt * 30)
      fxEmit(sparkKind(Math.random() < 0.5 ? 19 : 15), w.x, w.y, w.z, w.vx * 0.5, w.vy * 0.5, w.vz * 0.5, 0.8, 1.2, 0.8);
  }
  WRECKS = WRECKS.filter(w => w.l > 0);
  for (const f of FLASH3) f.wait > 0 ? (f.wait -= dt) : (f.l -= dt);
  FLASH3 = FLASH3.filter(f => f.l > 0);
}
// draw the flying pieces, charred, and give back the flashes as halos for the bloom
function drawWrecks() {
  for (const w of WRECKS) drawModel(w.M, [w.x, w.y, w.z], w.B, { dark: 0.2 + Math.max(0, 0.6 - w.l * 0.15), glow: 2 });
  const halos = [];
  for (const f of FLASH3) {
    if (f.wait > 0) continue;
    const q = evaProj(f.x, f.y, f.z);
    if (q)
      halos.push({ x: q[0], y: q[1], z: 0, r: Math.min(90, (f.r * RS * 8) / Math.max(4, q[2])) * (f.l / f.max), i: 2, c: f.c });
  }
  return halos;
}
// your guns firing from a barrel at p, pointing d: a hot flash, a puff of smoke, a kick on the view
function muzzleFlash(p, d, v) {
  fxEmit("flash", p[0] + d[0] * 0.4, p[1] + d[1] * 0.4, p[2] + d[2] * 0.4, v[0], v[1], v[2], 0.06, 1.1, 1);
  fxBurst(sparkKind(19), p[0], p[1], p[2], 2, 6, 0.12, { base: v, dir: d, spread: 0.4 });
  FLASH3.push({ x: p[0], y: p[1], z: p[2], l: 0.05, max: 0.05, r: 6, c: [255, 210, 140] });
  SH.kick = SPFX.kick;
}
// a part of your runner shot off (a name in SHIPS.runner.spots): it flies off burning, an engine with it burns no more, and she
// smokes where it was. from: the way the hit came
function shipShed(name, from) {
  if (SHIP_ST.gone.includes(name)) return;
  const M = SHIPS.runner,
    sp = M.spots[name],
    at = toWorld([SH.x, SH.y, SH.z], SH.B, sp.at),
    out = norm3(at.map((v, i) => v - [SH.x, SH.y, SH.z][i] - (from ? from[i] : 0)));
  SHIP_ST.gone.push(name);
  tornEngines();
  WRECKS.push({
    M: looseModel(M, name),
    x: at[0],
    y: at[1],
    z: at[2],
    vx: SH.vx * 0.86 + out[0] * 5,
    vy: SH.vy * 0.86 + out[1] * 5,
    vz: SH.vz * 0.86 + out[2] * 5,
    B: { f: SH.B.f.slice(), r: SH.B.r.slice(), u: SH.B.u.slice() },
    ax: norm3([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]),
    w: 3.2,
    l: 9,
    burn: true,
  });
  shipBoom(...at, [SH.vx, SH.vy, SH.vz], 0.5);
  SH.shake = Math.max(SH.shake || 0, 0.7);
  emit("shipshed", { part: name });
}
// which engines went with the parts she lost, and the side she pulls to now
function tornEngines() {
  const M = SHIPS.runner;
  SH.out = SHIP_ST.gone.flatMap(n => M.spots[n].eng || []);
  SH.pull = Math.sign(SH.out.reduce((n, i) => n + M.eng[i][1], 0));
}
// your runner's torn-off parts, as drawModel leaves them out
function tornOff() {
  if (!SHIP_ST.gone.length) return null;
  const sets = SHIP_ST.gone.map(n => spotBoxes(SHIPS.runner, n));
  return pt => sets.some(s => s.has(pt.i));
}
// smoke and sparks where a part was torn off
function tornSmoke(dt) {
  for (const n of SHIP_ST.gone) {
    if (Math.random() > dt * 22) continue;
    const p = toWorld([SH.x, SH.y, SH.z], SH.B, SHIPS.runner.spots[n].at);
    fxEmit(Math.random() < 0.4 ? sparkKind(19) : "vent", ...p, SH.vx * 0.8, SH.vy * 0.8, SH.vz * 0.8, 0.8, 0.9);
  }
}
// a round striking a ship at a point: a white flash, sparks, chips of plate knocked off along the round's way
function hitFlash(at, v, big) {
  fxEmit("flash", at[0], at[1], at[2], v[0], v[1], v[2], 0.08, big ? 2 : 1, 1);
  sparkAt(...at, big ? 14 : 6, 19, big ? 9 : 6, 0.4, v);
  fxBurst(chipKind(15), ...at, big ? 6 : 2, 5, 1.4, { base: v });
  FLASH3.push({ x: at[0], y: at[1], z: at[2], l: 0.07, max: 0.07, r: big ? 20 : 9, c: [255, 240, 220] });
}
// dust motes round the camera: still in space, they wrap round in a box about you and streak past by your speed
function drawMotes() {
  if (!MOTES.length) for (let i = 0; i < SPFX.dust; i++) MOTES.push([Math.random(), Math.random(), Math.random()]);
  const L = SPFX.dustBox,
    v = [SH.vx + LANE.v, SH.vy, SH.vz], // (on a long burn the lane runs past too, 17n)
    sp = Math.hypot(...v),
    k = Math.min(14 / Math.max(1, sp), Math.min(0.09, 0.012 + sp * 0.0012) * (SH.boost ? 1.6 : 1));
  if (sp < 2) return;
  for (const m of MOTES) {
    const p = [0, 1, 2].map(i => {
      const c = [EC.x, EC.y, EC.z][i];
      return c - L / 2 + ((((m[i] * L - c) % L) + L) % L);
    });
    const d = Math.hypot(p[0] - EC.x, p[1] - EC.y, p[2] - EC.z);
    if (d < 2) continue;
    streak3(p, [p[0] - v[0] * k, p[1] - v[1] * k, p[2] - v[2] * k], 13, 1.5 + (d / L) * 2);
  }
}
// the moving parts of the ships, eased toward where they should be this frame
function poseShips(dt) {
  const ek = Math.min(1, dt * 5);
  // your pods: tipped by the stick's pitch, swung forward when you brake or back off, back a little on boost
  const pod = clamp(-(SH.wp || 0) * 0.3, -0.5, 0.5) + (SH.thr < 0 ? 1 : 0) - (SH.boost ? 0.15 : 0);
  SH.podA = (SH.podA || 0) + (pod - (SH.podA || 0)) * ek;
  for (const e of SF.foes) {
    if (e.dead) continue;
    // a cutter's blades lie flat as it comes at you and fold up when it runs or breaks off; a jink flicks them
    const blade = e.hulk ? 0.6 : e.mode === "attack" ? 0 : 0.45;
    e.bladeA = (e.bladeA || 0) + (blade + Math.hypot(...e.jx) * 0.01 - (e.bladeA || 0)) * ek;
    // a reaver's turret turns toward you
    const to = [SH.x - e.x, SH.y - e.y, SH.z - e.z],
      want = Math.atan2(dot3(to, e.B.r), dot3(to, e.B.f));
    e.turA = (e.turA || 0) + angDiff(e.turA || 0, want) * Math.min(1, dt * 2);
  }
}
