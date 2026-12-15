// ===== drawing a frame: the deck's sheen, the camera, bodies, dust, decals and sprites =====
// ----- a sheen on the deck: each floor pixel mirrors the wall or ceiling a reflected ray would meet (worked out per
// column from the first wall's distance), so lamps, lit panels and screens shine back softly from the floor.
// Patches of the deck are wetter or more polished than others; reflections are stronger at a glancing angle
const REF = new Uint16Array(W * H),
  REFA = new Uint8Array(W * H),
  WETM = new Float32Array(64 * 64); // how wet or polished the deck is, tiled every 32 cells
for (let y = 0; y < 64; y++)
  for (let x = 0; x < 64; x++) WETM[y * 64 + x] = 0.35 + 1.1 * Math.max(0, vnz((x / 2) * 0.9, (y / 2) * 0.9, 77, 29) - 0.3);
let GLOSS = 0;
// each column's floor ray (x and y), its wall distance and the first row of floor below that wall, for reflectFloor
const RFX = new Float64Array(W),
  RFY = new Float64Array(W),
  RFD = new Float64Array(W),
  RF0 = new Float64Array(W);
// the sheen on the floor, once walls, floor and ceiling are all drawn: each floor pixel takes the colour of what stands
// mirrored above it (the wall of its column, or the ceiling), as much as the floor's wetness there allows. Worked row by
// row so the writes run along memory
function reflectFloor(CE) {
  for (let x = 0; x < W; x++) {
    const cam = (2 * x) / W - 1,
      dw = ZB[x];
    RFX[x] = DX + PX * cam;
    RFY[x] = DY + PY * cam;
    RFD[x] = dw;
    RF0[x] = Math.max(HZ + 2, Math.ceil(HZ + (CHt * FV) / dw));
  }
  for (let y = 0; y < H; y++) {
    const row = y * W;
    if (y < HZ + 2) {
      REFA.fill(0, row, row + W);
      continue;
    }
    const df = (CHt * FV) / (y - HZ),
      rough = 1 + df * 0.5,
      fres = Math.min(1, 0.35 + 3.2 / (y - HZ + 4)),
      bo = (y & 3) << 2;
    for (let x = 0; x < W; x++) {
      const i = row + x;
      if (y < RF0[x]) {
        REFA[i] = 0;
        continue;
      }
      const dw = RFD[x],
        j = BAY[bo | (x & 3)] * 2 - 1,
        z = ((dw - df) * CHt) / df;
      let sy;
      if (z < CE - 0.02) sy = HZ + ((CHt - z) * FV) / dw;
      else sy = HZ - ((CE - CHt) * FV) / ((df * (CE + CHt)) / CHt);
      sy = (sy + j * rough) | 0;
      if (sy < 0 || sy >= H) {
        REFA[i] = 0;
        continue;
      }
      const wx = CX + RFX[x] * df,
        wy = CY + RFY[x] * df;
      let a = GLOSS * fres * WETM[((wy * 2) & 63) * 64 + ((wx * 2) & 63)];
      if (a > 0.7) a = 0.7;
      REF[i] = FB[sy * W + x];
      REFA[i] = (a * 255) | 0;
    }
  }
}
// draw the room from your eye (or over your shoulder in third person): walls, floors, props, people, sparks, the gun
function renderWalk() {
  if (CUT.on && CUT.sc.space) return cutRenderSpace(); // a cutscene out in space (18p)
  const cam = walkCamera(),
    FK = CUR.fog || 0.1;
  FHV = CUR.fh;
  CHV = CUR.ch;
  PF = FHV ? fhAt(CX, CY) : 0;
  const CE = (CUR.ceil || 1) - PF;
  drawWalls(CE, FK); // walls first, so the floors and ceilings only fill what they left open
  drawFloors(CE, FK, DX - PX, DY - PY, DX + PX, DY + PY);
  if (GLOSS > 0) reflectFloor(CE);
  drawBodies();
  drawDust();
  outlineBodies();
  drawDecals();
  drawTrails();
  drawWorldSprites();
  fxDraw(proj3, FV); // steam, smoke, sparks, flashes, blood and chips (05c-fx), behind whatever is nearer
  walkPost();
  hazeDraw(); // the smoke and steam hanging in the air, now each pixel's depth is known (05d-haze)
  if (KC.on) killPost(cam.tk);
  if (CUT.on)
    (stageFront(), cutOverlay()); // a scene's red light, flash and closet louvres (18r), then its bars and words
  else {
    if (LEVEL.warm) washLight(LEVEL.warm, LEVEL.warmHue || STAGE.warm.hue); // a level lit by warm lamps (`warm: 0..1`): lit surfaces turn amber, shadows stay cold (18r)
    talkBars(cam.tk);
  }
  if (P.down > 0 || cam.tk > 0) return;
  emit("draw", {});
  if (!TPV) drawViewmodel(cam.a);
  drawCrosshair(cam.a, cam.zm);
}
// the third-person reticle: four ticks and a centre dot, each with a dark rim
function tpReticle(cx, cy, g) {
  const L = 4 * RS;
  for (const [ux, uy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    for (let k = 0; k < L; k++) {
      const x = cx + ux * (g + k),
        y = cy + uy * (g + k);
      px(x + uy, y + ux, 0);
      px(x - uy, y - ux, 0);
      px(x, y, 12);
    }
  for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) px(cx + x, cy + y, x || y ? 0 : 12);
}
let FFK = 0.1; // the fog rate of this frame, for floorSpan
let HZ_VIEW = 0; // the real horizon, kept while the gun is drawn level
// this frame's camera: your eye (dropping to the deck when you go down), over the shoulder in third person, or
// gliding in to a talk. Sets CX, CY, CHt, FV, HZ and the view vectors; returns { a, zm, tk } (tk: how far into a talk)
function walkCamera() {
  CX = P.ex;
  CY = P.ey;
  CHt = EYE - 0.2 * (P.cr || 0) - P.dip * 0.04 + P.vz + P.jz;
  // going down: the eye drops to the deck with a little bounce, looking up and to one side
  const fall = P.down > 0 ? 1 - P.down / 1.6 : 0,
    fk = Math.min(1, fall * 2.2);
  if (fall) {
    CHt += (0.1 - CHt) * fk * fk + Math.sin(Math.min(1, fall * 3) * Math.PI) * 0.03 * (1 - fk);
    P.pitch += (60 - P.pitch) * Math.min(1, FDT * 3);
    P.a += FDT * 0.35 * (1 - fk);
  }
  let ca = P.a,
    zm = (1 + stat("zoom", 0.6) * (P.ads || 0)) * (P.fov || 1); // aiming zooms in; sprinting, sliding and dodging widen the view
  MUZ = P.fire > 0 ? 1 : 0;
  // third person: an over-the-shoulder camera that pulls in when a wall is behind you
  if (TPV) shoulderCam();
  // talking: glide to a close-up of the person (13k); the bob and kick fade out
  const cam = { x: CX, y: CY, a: ca, h: CHt, zm },
    tk = CUT.on ? cutCam(cam) : KC.on ? killCam(cam) : GRAB.on ? struggleCam(cam) : talkCam(cam); // a cutscene (18m) or a killcam (18q) frames its own shots
  if (tk > 0) {
    CX = cam.x;
    CY = cam.y;
    ca = cam.a;
    CHt = cam.h;
    zm = cam.zm;
  }
  FV = H * zm;
  // head bob: one dip per step, deeper when you run (on a wall too, 15e); a dip when a slide or a dodge ends; shake when hit or firing
  const bobA =
    Math.min(1, (P.spd || 0) / 2) *
    (P.run || (P.wall && P.wall.kind === "wallrun") ? 4.5 : 2.6) *
    (1 - 0.5 * P.cr) *
    (1 - 0.7 * P.ads);
  HZ =
    (H >> 1) +
    ((RS *
      (P.pitch * (1 - tk) -
        Math.abs(Math.sin(P.step * Math.PI)) * bobA +
        P.kick +
        P.dip * 5 +
        (P.shake > 0 ? (Math.random() - 0.5) * P.shake * 36 : 0))) |
      0);
  if (CUT.on)
    HZ = ((H >> 1) + cam.sl * FV) | 0; // a scene's camera tips to look at what it frames
  else if (cam.sl != null) HZ = ((H >> 1) + RS * P.pitch * (1 - tk) + cam.sl * FV * tk) | 0;
  DX = Math.cos(ca);
  DY = Math.sin(ca);
  PX = (-DY * 0.66) / zm;
  PY = (DX * 0.66) / zm;
  INV = 1 / (PX * DY - DX * PY);
  return { a: ca, zm, tk };
}
// the third-person camera: over the shoulder with a gun drawn; with empty hands it sits centred, further back and
// higher, and orbits freely around you while your body turns to face the way you walk
function shoulderCam() {
  const fx = Math.cos(P.a),
    fy = Math.sin(P.a),
    rx = -fy,
    ry = fx,
    orbit = P.gun < 0.5,
    want = orbit ? 0 : 0.34;
  P.tps = (P.tps ?? want) + (want - (P.tps ?? want)) * Math.min(1, FDT * 6);
  const side = P.tps;
  let d = orbit ? 1.9 : 1.45;
  for (; d > 0.35; d -= 0.05) {
    const qx = P.x - fx * d + rx * side,
      qy = P.y - fy * d + ry * side;
    if (!solid(qx, qy) && !solid(P.x - fx * d, P.y - fy * d) && !propAt(qx, qy, 0.05)) break;
  }
  // ease out to the free distance, but snap in at once so a wall never cuts the view
  d = P.tpd && d > P.tpd ? P.tpd + (d - P.tpd) * Math.min(1, FDT * 4) : d;
  const sd = Math.min(side, d * 0.3);
  CX = P.x - fx * d + rx * sd;
  CY = P.y - fy * d + ry * sd;
  CHt = EYE + 0.1 + (orbit ? 0.15 : 0) - 0.18 * (P.cr || 0) - (P.slide > 0 ? 0.12 : 0) + P.jz * 0.6;
  P.tpd = d;
  // the body turns toward where you move; with a gun it always faces where you aim
  const mv = Math.hypot(P.vx, P.vy) > 0.3;
  if (!orbit || P.bodyA === undefined) P.bodyA = P.a;
  else if (mv) {
    const da = angDiff(P.bodyA, Math.atan2(P.vy, P.vx));
    P.bodyA += da * Math.min(1, FDT * 10);
  }
}
// your own body in third person (pose, lean into the run, recoil, the jolt of a hit), or null in first person
function playerBody() {
  if (!(PVOX && (KC.on || (TPV && (P.tpd || 1) > 0.5)))) return null; // a killcam shows you too
  const mv = (P.spd || 0) > 0.4 && P.slide <= 0,
    g = P.gun > 0.5,
    aim = g && !P.run && P.rel <= 0;
  let fa = P.bodyA ?? P.a;
  // a dodge: a wide lunge the way you throw yourself (a side-step, a step back or a stride), leaning hard into it
  const F = [Math.cos(P.a), Math.sin(P.a)],
    dg = P.dodgeT > 0 && !P.wall && P.slide <= 0 && Math.hypot(P.vx, P.vy) > 0.5,
    dSide = dg ? -P.vx * Math.sin(fa) + P.vy * Math.cos(fa) : 0,
    dFwd = dg ? P.vx * Math.cos(fa) + P.vy * Math.sin(fa) : 0,
    lunge = !dg ? null : Math.abs(dSide) > Math.abs(dFwd) ? (dSide > 0 ? "right" : "left") : dFwd < 0 ? "back" : "run";
  const mode = P.wall
      ? P.wall.kind
      : P.slide > 0
        ? "slide"
        : P.jz > 0.06
          ? "jump"
          : lunge || (P.run ? "run" : P.crun ? "crun" : null),
    // a body on your shoulder (15f) or dragged by its ankles (13b): the plain set, your arms holding it
    haul = P.carry ? "carry" : P.drag ? "drag" : null,
    bp = bodyPose(
      g && !haul ? PVOX.armed : PVOX.plain,
      lunge ? DODGE_BODY.frame : P.step,
      mv || !!lunge,
      aim && !haul,
      P.slide > 0 ? 0 : P.cr,
      mode,
      haul,
    );
  // lean into the run (well forward in a crouch run); lean back into a slide; throw your weight into a dodge
  const lk = dg
    ? DODGE_BODY.lean / Math.hypot(P.vx, P.vy)
    : mode === "slide"
      ? -0.05
      : mode === "run"
        ? 0.06
        : mode === "crun"
          ? 0.09
          : 0.04;
  let lx = P.vx * lk,
    ly = P.vy * lk,
    x = P.x,
    y = P.y;
  if (P.wall) {
    // on a wall (15e): the feet (or hands and toes) set on its face, the body out from it, never through it
    const { nx, ny } = P.wall,
      B = WALLBODY[mode],
      d = wallGap(nx, ny) - B.gap,
      way = Math.sign(-P.vx * ny + P.vy * nx) || 1; // which way along the wall you run
    x -= nx * d;
    y -= ny * d;
    lx = nx * B.tilt + -ny * way * B.fwd;
    ly = ny * B.tilt + nx * way * B.fwd;
    fa = mode === "hang" ? Math.atan2(-ny, -nx) : Math.atan2(nx * way, -ny * way);
  }
  if (P.rec > 0) {
    lx -= F[0] * 0.1 * P.rec;
    ly -= F[1] * 0.1 * P.rec;
  }
  if (P.hdT > 0.4) {
    const k = (P.hdT - 0.4) / 0.4;
    lx -= Math.cos(P.hd) * 0.25 * k;
    ly -= Math.sin(P.hd) * 0.25 * k;
  }
  return { x, y, fa, m: P.bodyM || P.poseM || bp.m, oz: bp.oz + P.jz, lean: [lx, ly] }; // a held pose: bodyM (bandaging, 15i), poseM (15g)
}
// your body in a dodge: which moment of the step cycle it holds (the widest), and how far it leans (radians)
const DODGE_BODY = { frame: 0.6, lean: 0.3 };
// your body on a wall: how far its feet stand from the wall's face (gap), how far it tips out from the wall (tilt,
// radians) and into the run (fwd)
const WALLBODY = { wallrun: { gap: 0.06, tilt: 0.36, fwd: 0.1 }, hang: { gap: 0.125, tilt: 0, fwd: 0 } };
// how far you are from the wall whose way out is (nx, ny)
function wallGap(nx, ny) {
  let d = 0;
  while (d < 0.8 && !solid(P.x - nx * (d + 0.02), P.y - ny * (d + 0.02))) d += 0.02;
  return d;
}
// everything made of voxels, depth-tested against the walls column by column: props, dressing, you, guards, people,
// with soft contact shadows under each body
function drawBodies() {
  const me = CUT.on ? null : KC.on ? killBody() : GRAB.on ? struggleBody() : playerBody(); // in a scene you are one of the cast; a takedown killcam strikes (18q)
  if (me) floorShadow(me.x, me.y, 0.2);
  const hg = cutHidesGuards();
  for (const e of ENEMIES) if (!e.dead && !hg) floorShadow(e.x, e.y, 0.2);
  for (const p of PEOPLE) if (!p.dead && !p.enemy && !cutHides(p)) floorShadow(p.x, p.y, 0.2);
  lifeShadows(); // the people of the life scenes (18v)
  MASK.fill(0);
  VMARK = true;
  MB[0] = MB[1] = 1e9;
  MB[2] = MB[3] = -1;
  for (const p of PROPS) if (!p.gone) drawVox(p.mm, p.x, p.y, p.fa, false, p.z);
  drawDebris(); // pieces of broken props (13p)
  drawDressing();
  if (me) drawVox(me.m, me.x, me.y, me.fa, false, me.oz, me.lean);
  for (const e of ENEMIES) e.rect = hg || e.hidden ? null : drawEnemy(e); // hidden: stuffed in a bin, or carried off (13m, 13n)
  for (const p of PEOPLE) if (!p.enemy) p.rect = cutHides(p) || p.hidden ? null : drawPerson(p);
  if (CUT.on) drawCast();
  lifeDraw(); // people playing out little scenes in the world (18v)
  VMARK = false;
}
// dust drifting through the lamplight
function drawDust() {
  // dust drifting through the lamplight
  for (const d of DUST) {
    const x = d.x + Math.sin(TIME * 0.3 + d.ph) * 0.35,
      y = d.y + Math.cos(TIME * 0.23 + d.ph) * 0.35,
      z = d.z + Math.sin(TIME * 0.5 + d.ph * 2) * 0.08,
      L = lmAt(x, y);
    if (L < 0.3) continue;
    const rx = x - CX,
      ry = y - CY,
      tY = INV * (-PY * rx + PX * ry);
    if (tY < 0.25 || tY > 5) continue;
    const sx = ((W / 2) * (1 + (INV * (DY * rx - DX * ry)) / tY)) | 0,
      sy = (HZ + ((CHt - z) * FV) / tY) | 0;
    if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
    const i = sy * W + sx;
    if (1 / tY <= ZBUF[i]) continue;
    FB[i] = L > 0.7 && tY < 2.5 ? 12 : 13;
  }
}
// a faint shadow edge round voxel silhouettes (only where the background is farther away): softer than a hard line
function outlineBodies() {
  for (let y = Math.max(1, MB[1] - 1), ye = Math.min(H - 2, MB[3] + 1); y <= ye; y++)
    for (let x = Math.max(1, MB[0] - 1), xe = Math.min(W - 2, MB[2] + 1); x <= xe; x++) {
      const i = y * W + x;
      if (MASK[i]) continue;
      const z = ZBUF[i];
      if (
        (MASK[i - 1] && ZBUF[i - 1] > z) ||
        (MASK[i + 1] && ZBUF[i + 1] > z) ||
        (MASK[i - W] && ZBUF[i - W] > z) ||
        (MASK[i + W] && ZBUF[i + W] > z)
      )
        FB[i] = DKX[1][FB[i]];
    }
}
// bullet holes and sparks
function drawDecals() {
  // bullet holes and sparks
  for (const d of DECALS) {
    const q = proj3(d.x, d.y, d.z);
    if (!q || q[2] > 7) continue;
    const sx = q[0] | 0,
      sy = q[1] | 0;
    if (sx < 0 || sy < 0 || sx >= W - 1 || sy >= H - 1) continue;
    const i = sy * W + sx;
    if (1 / q[2] < ZBUF[i] * 0.97) continue;
    FB[i] = 0;
    if (q[2] < 1.6) {
      FB[i + 1] = 0;
      FB[i + W] = 0;
      FB[i + W + 1] = DKX[2][FB[i + W + 1]];
    }
  }
}
// flat sprites in the world (bolts, loot, thrown things, charges), far to near
function drawWorldSprites() {
  const list = [];
  for (const b of BOLTS) list.push({ spr: BOLT, x: b.x, y: b.y, h: 0.07, z: b.z - 0.035 });
  for (const l of LOOT)
    list.push({ spr: l.stim ? STIMS : LOOTS, x: l.x, y: l.y, h: 0.05, z: 0.01 + Math.abs(Math.sin(TIME * 3)) * 0.03 });
  thrownSprites(list);
  chargeSprites(list);
  for (const it of list) {
    const sx = it.x - CX,
      sy = it.y - CY;
    it.tY = INV * (-PY * sx + PX * sy);
    it.tX = INV * (DY * sx - DX * sy);
  }
  list.sort((a, b) => b.tY - a.tY);
  for (const it of list) {
    const r = drawSprite(it);
    if (it.o) it.o.rect = r;
  }
}
