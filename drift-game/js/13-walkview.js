// ===== the view: the raycaster and everything drawn in the walking world =====
// The camera (walkCamera, shoulderCam), walls (drawWalls) and floors (drawFloors, the sheen reflectFloor, floor heights),
// voxel bodies and props (drawBodies), dust, sprites, trails, the crosshair, and walkPost, which sets up the finishing pass
// (01-core present). renderWalk runs it all each frame. Your own body and gun (playerBody, drawViewmodel) are in 13-walk.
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
// the colour of the light on lit surfaces: the level's (`warm`, `warmHue`), or the room's you stand in if the level gives it one
// (`tints: [{ r: [x0, y0, x1, y1], warm, hue }]`), eased as you walk from one to the other
// how far a lamp's own colour goes on what it lights, and how much of the level's wash is left away from the lamps
const LAMPK = 0.85,
  ROOMK = 0.2;
const TINT = { of: null, warm: 0, hue: [1, 1, 1] };
function levelWash() {
  const T = (LEVEL.tints || []).find(t => P.x > t.r[0] && P.x < t.r[2] && P.y > t.r[1] && P.y < t.r[3]),
    warm = (T || LEVEL).warm || 0,
    hue = T ? T.hue : LEVEL.warmHue || STAGE.warm.hue,
    k = TINT.of === LEVEL.id ? Math.min(1, FDT * 1.6) : 1;
  TINT.of = LEVEL.id;
  TINT.warm = LEVEL.tints ? TINT.warm + (warm - TINT.warm) * k : warm;
  for (let i = 0; i < 3; i++) TINT.hue[i] = LEVEL.tints ? TINT.hue[i] + (hue[i] - TINT.hue[i]) * k : hue[i];
  const lit = LAMPS.some(l => l.c);
  if (TINT.warm > 0.01 || lit) washLight(TINT.warm * ROOMK, TINT.hue, true);
  if (lit) POST.lamp = { k: LAMPK, cam: [CX, CY, DX, DY, PX, PY] }; // each lamp's own colour on what it lights (04a-light)
}
// draw the room from your eye (or over your shoulder in third person): walls, floors, props, people, sparks, the gun
function renderWalk() {
  if (CUT.on && CUT.sc.space) return cutRenderSpace(); // a cutscene out in space (18p)
  const cam = walkCamera(),
    FK = CUR.fog || 0.1;
  FHV = CUR.fhSeen || CUR.fh;
  CHV = CUR.ch;
  PF = !FHV ? 0 : CUR.leap && cam.tk <= 0 ? fhAt(P.x, P.y) : fhAt(CX, CY); // (13y: leaning out over an edge you still stand on top)
  const CE = (CUR.ceil || 1) - PF;
  if (CUR.open)
    openDraw(); // a level open to space (17yb)
  else if (CUR.out)
    outsideDraw(); // the inside of your ship: the world outside, for her glass (17p)
  else if (CUR.sky) hullSky(); // out on a hull: space all round you (17y)
  if (yardIsFirst()) yardPaint(); // a great hall whose yard covers most of it: painted before the walls, which then fill what is left (13v)
  drawWalls(CE, FK); // walls first, so the floors and ceilings only fill what they left open
  drawFloors(CE, FK, DX - PX, DY - PY, DX + PX, DY + PY);
  if (CUR.sky && !CUR.open) deckDraw(skyFightNear); // what of a battle over a deck hides most of it, first (17z)
  if (LEVEL.yard) yardDraw(); // ships, piers and cranes outside the glass, and big things in the room (13v)
  if (CUR.open)
    deckDraw(openNear); // and what stands in its mouths
  else if (CUR.sky) deckDraw(skyFightDraw); // what flies over a deck (17z)
  if (GLOSS > 0) reflectFloor(CE);
  drawBodies();
  drawDust();
  outlineBodies();
  drawDecals();
  drawTrails();
  drawWorldSprites();
  fxDraw(proj3, FV); // steam, smoke, sparks, flashes, blood and chips (05c-fx), behind whatever is nearer
  walkPost();
  if (CUR.out) emit("lit", { hands: false }); // what shines in through her glass
  if (CUR.open) openGlow();
  else if (CUR.sky) deckDraw(skyFightGlow); // its fire, its glow and the light it throws on the deck (17z)
  hazeDraw(); // the smoke and steam hanging in the air, now each pixel's depth is known (05d-haze)
  if (KC.on) killPost(cam.tk);
  if (CUT.on)
    (stageFront(), cutOverlay()); // a scene's red light, flash and closet louvres (18r), then its bars and words
  else if (LIFE.stage)
    stageFront(LIFE.stage.sc, LIFE.stage.t); // a life scene's own light and flash (18v lifeStage)
  else {
    levelWash(); // a level lit by warm lamps (`warm: 0..1`): lit surfaces turn amber, shadows stay cold (18r)
    if (TALK.k > 0.02) rimLight(0, TALK.k * TALK.rim); // whoever you talk to (13k)
    filmBars(cam.tk);
  }
  if (P.down > 0 || cam.tk > 0) return void emit("hands"); // (in a shot only hands that are part of it: 13z)
  if (BRG.on) return void (HS.hold && drawBareHands(handsAction())); // (at the helm: no gun, no crosshair, only hands that hold something)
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
// this frame's camera: your eye (dropping to the deck when you go down), over the shoulder in third person, or a shot of
// a scene's own. Sets CX, CY, CHt, FV, HZ and the view vectors; returns { a, zm, tk } (tk: how far into that shot)
function walkCamera() {
  CX = P.ex;
  CY = P.ey;
  CHt = EYE - 0.2 * (P.cr || 0) - P.dip * 0.04 + P.vz + P.jz;
  // going down: the eye drops to the deck with a little bounce, looking up and to one side
  const fall = P.down > 0 ? Math.min(1, (DOWN.time - P.down) / 1.6) : 0,
    fk = Math.min(1, fall * 2.2);
  if (fall) {
    CHt += (0.1 - CHt) * fk * fk + Math.sin(Math.min(1, fall * 3) * Math.PI) * 0.03 * (1 - fk);
    P.pitch += (60 - P.pitch) * Math.min(1, FDT * 3);
    P.a += FDT * 0.35 * (1 - fk);
  }
  let ca = P.a,
    zm = (1 + stat("zoom", 0.6) * (P.ads || 0)) * (P.fov || 1) * SET.view * talkLean(); // aiming zooms in, a talk a little (13k); sprinting, sliding and dodging widen the view
  MUZ = P.fire > 0 ? 1 : 0;
  // third person: an over-the-shoulder camera that pulls in when a wall is behind you
  if (TPV) shoulderCam();
  // a cutscene (18m), a killcam (18q) or a struggle (13l) frames its own shots; the bob and kick fade out
  const cam = { x: CX, y: CY, a: ca, h: CHt, zm },
    tk = CUT.on ? cutCam(cam) : KC.on ? killCam(cam) : takedownCam(cam);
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
    SET.motion *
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
        (P.shake > 0 ? (Math.random() - 0.5) * P.shake * 36 * SET.motion : 0))) |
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
  // how high you are: the floor under you, and over it in a jump or on the way over a rail and down (13aa); eased
  const floor = CUR.fh ? fhAt(P.x, P.y) : 0,
    up = floor + (P.vault ? P.vault.lift || 0 : P.jz * (P.jz > 0.8 ? 1 : 0.6));
  P.tpz = Math.abs(up - (P.tpz ?? up)) > 3 ? up : (P.tpz ?? up) + (up - (P.tpz ?? up)) * Math.min(1, FDT * 14);
  for (; d > 0.35; d -= 0.05) {
    const qx = P.x - fx * d + rx * side,
      qy = P.y - fy * d + ry * side;
    if (!solid(qx, qy) && !solid(P.x - fx * d, P.y - fy * d) && !propAt(qx, qy, 0.05) && cellRise(qx, qy) < P.tpz + 0.45) break;
  }
  // ease out to the free distance, but snap in at once so a wall never cuts the view
  d = P.tpd && d > P.tpd ? P.tpd + (d - P.tpd) * Math.min(1, FDT * 4) : d;
  const sd = Math.min(side, d * 0.3);
  CX = P.x - fx * d + rx * sd;
  CY = P.y - fy * d + ry * sd;
  CHt = EYE + 0.1 + (orbit ? 0.15 : 0) - 0.18 * (P.cr || 0) - (P.slide > 0 ? 0.12 : 0) + P.tpz - (CUR.fh ? fhAt(CX, CY) : 0);
  P.tpd = d;
  // the body turns toward where you move; with a gun it always faces where you aim
  const mv = Math.hypot(P.vx, P.vy) > 0.3;
  if (!orbit || P.bodyA === undefined) P.bodyA = P.a;
  else if (mv) {
    const da = angDiff(P.bodyA, Math.atan2(P.vy, P.vx));
    P.bodyA += da * Math.min(1, FDT * 10);
  }
}
// everything made of voxels, depth-tested against the walls column by column: props, dressing, you, guards, people,
// with soft contact shadows under each body
function drawBodies() {
  const me = CUT.on
    ? null
    : KC.on
      ? killBody()
      : GRAB.on && takedownSeesBody()
        ? struggleBody()
        : GRAB.on
          ? null
          : TPV && TD.on
            ? takedownBody()
            : playerBody(); // in a scene you are one of the cast; a takedown killcam strikes (18q)
  if (me) floorShadow(me.x, me.y, 0.2);
  const hg = cutHidesGuards();
  for (const e of ENEMIES) if (!e.dead && !hg) floorShadow(e.x, e.y, 0.2);
  for (const p of PEOPLE) if (!p.dead && !p.enemy && !cutHides(p)) floorShadow(p.x, p.y, 0.2);
  lifeShadows(); // the people of the life scenes (18v)
  VOXFAR = (LEVEL.yard && LEVEL.yard.far) || 0;
  MASK.fill(0);
  VMARK = true;
  MB[0] = MB[1] = 1e9;
  MB[2] = MB[3] = -1;
  for (const p of propsNear()) if (!p.gone && !yardHides(p)) drawVox(p.mm, p.x, p.y, p.fa, false, p.z);
  drawDebris(); // pieces of broken props (13p)
  drawDressing();
  if (me) drawVox(me.m, me.x, me.y, me.fa, false, me.oz, me.lean);
  for (const e of ENEMIES) e.rect = hg || e.hidden ? null : drawEnemy(e); // hidden: stuffed in a bin, or carried off (13m, 13n)
  for (const p of PEOPLE) if (!p.enemy) p.rect = cutHides(p) || p.hidden ? null : drawPerson(p);
  if (CUT.on) drawCast();
  passersDraw(); // those who only go about (13ja)
  lifeDraw(); // people playing out little scenes in the world (18v)
  VMARK = false;
  VOXFAR = 0;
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
// the small things in the world: bolts in flight, loot, thrown canisters and charges (13t)
function drawWorldSprites() {
  for (const b of BOLTS) boltStreak(b);
  for (const l of LOOT) drawThing(l, l.stim ? "stim" : "cells", l.x, l.y, 0, 0, false, blinkOn(l.x + l.y));
  drawThrown();
  drawCharges();
}
// floors and ceilings, row by row: tiled textures lit by the lightmap, with parallax depth up close; far-overhead ceilings in tall places
// the floors and ceilings in the rows the walls left open (rx0..rx1, ry0..ry1: the rays at the screen's left and right edges)
function drawFloors(CE, FK, rx0, ry0, rx1, ry1) {
  if (CUR.shell) {
    const sky = CUR.sky; // the yard's hall is painted over this (13v), or it is the open sky (17y)
    for (let i = 0; i < W * H; i++) if (!COVER[i]) FB[i] = sky ? sky[i] : 0;
    return;
  }
  // locals for the shared tables: this runs for every open pixel
  const fb = FB,
    cover = COVER,
    bay = BAY,
    lm = LM,
    lmw = LMW,
    lmh = LMH,
    lr = LR,
    mw = MW,
    mh = MH,
    gain = LGAIN,
    relief = RELIEF,
    nl = NL,
    xe = XE,
    plxao = PLXAO,
    jit = FLJ,
    pflat = PATINA.flat, // the patina (04l)
    pfine = PATINA.fine,
    pnear = PATINA.floor,
    pk = PATINA.k,
    A1 = FLOOR_TPX,
    A2 = A1 * 2,
    A3 = A1 * 4;
  for (let y = 0; y < H; y++) {
    const dy = y - HZ;
    const row = y * W;
    if (dy === 0) {
      for (let x = 0; x < W; x++) if (!cover[row + x]) fb[row + x] = 0;
      continue;
    }
    if (FHV && dy > 0) continue; // floors were drawn column by column in drawWalls
    const fl = dy > 0,
      TT = fl ? CFL : CCL,
      T0 = fl ? FLT[0][0] : CEILS[0],
      LK = fl ? 1.5 : 1.1,
      rd = ((fl ? CHt : CE - CHt) * FV) / Math.abs(dy),
      stx = (rd * (rx1 - rx0)) / W,
      sty = (rd * (ry1 - ry0)) / W;
    let fx = CX + rd * rx0,
      fy = CY + rd * ry0;
    const s0 = AMB + rd * FK + (fl ? 0 : 0.3) + DARK - MUZ * Math.max(0, 1 - rd / 3) * 1.3;
    const bo = (y & 3) << 2,
      hi = rd < 2.6,
      PK = hi ? (PLXD * 64) / (fl ? CHt : CE - CHt) : 0, // parallax: texels the floor slides per cell of distance, per unit of depth
      kq = rd / ((fl ? CHt : CE - CHt) * FV), // cells the floor moves per row, per cell out from you (along x and along y)
      pfk = Math.min(1, pnear - rd) * PATINA.kf,
      asx = Math.abs(stx),
      asy = Math.abs(sty);
    // the cell under the last pixel, the copy it took (ri: lu * 4 + lv, see FLOOR_TPX) and its tables: neighbours mostly share them
    let pcx = -1e9,
      pcy = -1e9,
      pri = -1,
      th = null,
      tcc = null,
      tss = null,
      tca = null,
      tcf = null,
      TU = 64,
      TV = 64,
      soft = 0, // the wide patina, read for every other pixel: it is soft
      lastX = -1;
    for (let x = 0; x < W; x++) {
      if (cover[row + x]) {
        fx += stx;
        fy += sty;
        continue;
      }
      const cx = Math.floor(fx),
        cy = Math.floor(fy),
        bi = bo | (x & 3);
      // the copy: by how far one pixel reaches across the texture along x (au) and along y (av), whichever of the step to
      // the next row or the next column is longer, jittered per pixel (FLOOR_TPX, FLJ)
      let ri = 0;
      if (!hi) {
        let au = (fx > CX ? fx - CX : CX - fx) * kq,
          av = (fy > CY ? fy - CY : CY - fy) * kq;
        if (au < asx) au = asx;
        if (av < asy) av = asy;
        au *= jit[bi];
        av *= jit[bi];
        ri = (au < A1 ? 0 : au < A2 ? 4 : au < A3 ? 8 : 12) + (av < A1 ? 0 : av < A2 ? 1 : av < A3 ? 2 : 3);
      }
      if (cx !== pcx || cy !== pcy || ri !== pri) {
        const tx = cx >= 0 && cy >= 0 && cx < mw && cy < mh ? TT[cy * mw + cx] : T0;
        const R = tx.rip || ripMaps(tx);
        pcx = cx;
        pcy = cy;
        pri = ri;
        th = PK ? tx.h : null;
        tcc = R.c[ri];
        tss = R.s[ri];
        tca = R.a[ri];
        tcf = R.f[ri];
        TU = 64 >> (ri >> 2);
        TV = 64 >> (ri & 3);
      }
      let t = (((fy - cy) * TV) & (TV - 1)) * TU + (((fx - cx) * TU) & (TU - 1)); // shade() inlined: this loop runs for every floor and ceiling pixel
      let dep = 0;
      if (th) {
        const d = 1 - th[t] / 255,
          ox0 = (fx - CX) * PK,
          oy0 = (fy - CY) * PK,
          ox = ox0 < -5 ? -5 : ox0 > 5 ? 5 : ox0,
          oy = oy0 < -5 ? -5 : oy0 > 5 ? 5 : oy0,
          u = (fx - cx) * 64,
          w = (fy - cy) * 64;
        t = (((w + d * oy) | 0) & 63) * 64 + (((u + d * ox) | 0) & 63);
        dep = 1 - th[t] / 255;
        t = (((w + dep * oy) | 0) & 63) * 64 + (((u + dep * ox) | 0) & 63);
        dep = 1 - th[t] / 255;
      }
      let rl = tss[t];
      if (rd < pnear) rl += pfine[(((fy * 256) & 255) << 8) | ((fx * 256) & 255)] * pfk;
      if (x & 1 && lastX === x - 1) lastX = -1;
      else ((lastX = x), (soft = pflat[(((fy * 32) & 255) << 8) | ((fx * 32) & 255)] * pk));
      rl += soft;
      const li = (fx * lr) | 0,
        lj = (fy * lr) | 0;
      let v = s0,
        c = tcf && tcf[t] > bay[bi] * 255 ? tca[t] : tcc[t];
      if (li >= 0 && lj >= 0 && li < lmw && lj < lmh) v -= lm[lj * lmw + li] * LK * gain;
      if (v < 0.85) v = 0.85 + (v - 0.85) * 0.3;
      v += rl * relief + (dep && (dep - 0.45) * plxao);
      let e = 16;
      if (c >= 16) {
        c -= 16;
        v *= 0.3;
        e = xe;
      }
      let l = (v * 8 + bay[bi]) | 0;
      if (l > 40) l = 40;
      else if (l < 0) l = 0;
      fb[row + x] = e + c * nl + l;
      fx += stx;
      fy += sty;
    }
  }
}
// ---- floor heights (levels with `floorh`): everything is measured up from the floor you stand on (PF), so eye height, the gun
// and the rest of the game keep working as on a flat floor ----
let FHV = null, // this frame: the level's floor height per cell, or null where every floor is flat
  CHV = null, // this frame: the level's ceiling height per cell (`ceils`), or null where it is one height
  PF = 0; // the height of the floor under your eye, smooth
// the height of cell (i, j) for smoothing; a drop cell counts as `own` so the edge of a walkway doesn't sag, and so does a
// cell across a ledge (more than MOVE.stepH up or down): the floor is flat right up to a terrace's wall or edge
function fhCell(i, j, own) {
  if (i < 0 || j < 0 || i >= MW || j >= MH || (CUR.nowalk && CUR.nowalk[j * MW + i])) return own;
  const h = CUR.fh[j * MW + i];
  return h - own > MOVE.stepH || own - h > MOVE.stepH ? own : h;
}
// the floor's height at a point: a ramp between the cell centres (not steps)
function fhAt(x, y) {
  const gx = x - 0.5,
    gy = y - 0.5,
    ix = Math.floor(gx),
    iy = Math.floor(gy),
    fx = gx - ix,
    fy = gy - iy,
    own = CUR.fh[Math.min(MH - 1, Math.max(0, y | 0)) * MW + Math.min(MW - 1, Math.max(0, x | 0))];
  return (
    (fhCell(ix, iy, own) * (1 - fx) + fhCell(ix + 1, iy, own) * fx) * (1 - fy) +
    (fhCell(ix, iy + 1, own) * (1 - fx) + fhCell(ix + 1, iy + 1, own) * fx) * fy
  );
}
// how far above your floor the floor under (x, y) is (0 when floors are flat): added to the height of anything standing there
const FHO = (x, y) => (FHV && CUR.fh ? fhAt(x, y) - PF : 0);
// one column's floor of one cell, from where the ray enters it (p0) to where it leaves (p1), at height hr above your floor:
// fills the screen rows between the two edges that nothing nearer has taken, lit as drawFloors lights (no parallax)
function floorSpan(x, rdx, rdy, p0, p1, hr, dk) {
  const hh = CHt - hr;
  if (hh <= 0.02 || (CUR.shell && hr + PF < 0.01)) return; // a floor above your eyes cannot be seen from here; a `shell` level's pit is the yard's
  const k = hh * FV,
    ya = Math.max(0, Math.ceil(HZ + k / p1), Math.floor(HZ) + 1),
    yb = Math.min(H, Math.ceil(HZ + k / Math.max(p0, 0.01)));
  planeSpan(x, rdx, rdy, k, ya, yb, CFL, FLT[0][0], dk, 1.5);
}
// one column's ceiling of one cell (levels with `ceils`), as floorSpan, at height hr above your floor
function ceilSpan(x, rdx, rdy, p0, p1, hr) {
  const hh = hr - CHt;
  if (hh <= 0.02) return;
  const k = hh * FV,
    ya = Math.max(0, Math.ceil(HZ - k / Math.max(p0, 0.01))),
    yb = Math.min(H, Math.ceil(HZ - k / p1), Math.ceil(HZ));
  planeSpan(x, rdx, rdy, -k, ya, yb, CCL, CEILS[0], 0.3, 1.1);
}
// the rows ya..yb of column x on a level plane k / FV above your eye (below it when k > 0: a floor): each pixel that nothing
// nearer took gets the texel of its cell's tile (TT, T0 off the map), shaded by distance (plus dk) and the lightmap (lk)
function planeSpan(x, rdx, rdy, k, ya, yb, TT, T0, dk, lk) {
  // the copy each pixel takes, as drawFloors: cells one pixel spans along x and y, to the next row (rd^2 / k of the ray)
  // or the next column (the view plane's step)
  const ak = Math.abs(k),
    gu = Math.abs(rdx) / ak,
    gv = Math.abs(rdy) / ak,
    su = (Math.abs(PX) * 2) / W,
    sv = (Math.abs(PY) * 2) / W,
    A1 = FLOOR_TPX,
    A2 = A1 * 2,
    A3 = A1 * 4;
  let R = null,
    pt = null;
  for (let y = ya; y < yb; y++) {
    if (COLM[y]) continue;
    COLM[y] = 1;
    COVER[y * W + x] = 1;
    const rd = k / (y - HZ);
    if (YFIRST && ZBUF[y * W + x] >= 1 / rd) continue;
    const fx = CX + rd * rdx,
      fy = CY + rd * rdy,
      cx = Math.floor(fx),
      cy = Math.floor(fy),
      tx = cx >= 0 && cy >= 0 && cx < MW && cy < MH ? TT[cy * MW + cx] : T0,
      bi = ((y & 3) << 2) | (x & 3),
      j = FLJ[bi] * rd,
      au = j * Math.max(rd * gu, su),
      av = j * Math.max(rd * gv, sv),
      ri = rd < 2.6 ? 0 : (au < A1 ? 0 : au < A2 ? 4 : au < A3 ? 8 : 12) + (av < A1 ? 0 : av < A2 ? 1 : av < A3 ? 2 : 3),
      TU = 64 >> (ri >> 2),
      TV = 64 >> (ri & 3),
      t = (((fy - cy) * TV) & (TV - 1)) * TU + (((fx - cx) * TU) & (TU - 1)),
      li = (fx * LR) | 0,
      lj = (fy * LR) | 0;
    if (tx !== pt) ((pt = tx), (R = tx.rip || ripMaps(tx)));
    const tf = R.f[ri];
    let rl = R.s[ri][t];
    if (rd < PATINA.floor) {
      const t2 = ((((fy - cy) * 64 + PJY[bi]) | 0) & 63) * 64 + ((((fx - cx) * 64 + PJX[bi]) | 0) & 63);
      rl = R.s[0][t2] + PATINA.fine[(((fy * 256) & 255) << 8) | ((fx * 256) & 255)] * PATINA.kf * Math.min(1, PATINA.floor - rd);
    }
    rl += PATINA.flat[(((fy * 32) & 255) << 8) | ((fx * 32) & 255)] * PATINA.k;
    let c = tf && tf[t] > BAY[bi] * 255 ? R.a[ri][t] : R.c[ri][t],
      v = AMB + rd * FFK + DARK - MUZ * Math.max(0, 1 - rd / 3) * 1.3 + dk;
    if (li >= 0 && lj >= 0 && li < LMW && lj < LMH) v -= LM[lj * LMW + li] * lk * LGAIN;
    if (v < 0.85) v = 0.85 + (v - 0.85) * 0.3;
    v += rl * RELIEF;
    let e = 16;
    if (c >= 16) {
      if (c < 32) v *= 0.3; // (32 and up are the browns, not lights)
      c -= 16;
      e = XE;
    }
    let l = (v * 8 + BAY[bi]) | 0;
    if (l > 40) l = 40;
    else if (l < 0) l = 0;
    FB[y * W + x] = e + c * NL + l;
    ZBUF[y * W + x] = 1 / rd;
  }
}
// walls, near to far: each column marches on past short walls to whatever stands taller behind them
// what a ray meets in a framed door's cell (13-walk drawWalls frameDoor), nearest first: kinds DHK, where it enters each
// (DH_P) and leaves it (DH_O), through a face across the opening or not (DH_U); DH_END: where the first solid one is; DH_T:
// where on the leaf it hit, 0..1 across it. Fixed arrays, nothing made per column
const DHK = { wall: 1, over: 2, jamb: 3, head: 4, leaf: 5 },
  DH_K = new Int8Array(8),
  DH_P = new Float64Array(8),
  DH_O = new Float64Array(8),
  DH_U = new Uint8Array(8);
let DH_END = 0,
  DH_T = 0,
  DH_N = 0;
// the ray (u0, v0) + (ru, rv) t, from perp to pn across the cell (u along the opening, v through the wall): its hits, sorted
function doorHits(d, u0, v0, ru, rv, perp, pn, over) {
  const ua = d.ua,
    ub = d.ub,
    B = DOOR.band,
    P = DOOR.stop,
    F = DOOR.trim,
    T = DOOR.leaf / 2,
    w = ub - ua,
    la = ua + d.dir * d.open * (w - DOOR.stop / 2),
    l0 = Math.max(la, ua),
    l1 = Math.min(la + w, ub);
  DH_N = 0;
  DH_END = pn;
  // one box [a0, a1] x [b0, b1]: kept if the ray meets it inside the cell
  const box = (k, a0, a1, b0, b1) => {
    let tn = -1e9,
      tf = 1e9,
      fu = 0;
    if (ru) {
      const t0 = (a0 - u0) / ru,
        t1 = (a1 - u0) / ru;
      ((tn = Math.min(t0, t1)), (tf = Math.max(t0, t1)), (fu = 1));
    } else if (u0 < a0 || u0 > a1) return;
    if (rv) {
      const t0 = (b0 - v0) / rv,
        t1 = (b1 - v0) / rv;
      if (Math.min(t0, t1) > tn) ((tn = Math.min(t0, t1)), (fu = 0));
      tf = Math.min(tf, Math.max(t0, t1));
    } else if (v0 < b0 || v0 > b1) return;
    if (tn > tf || tf <= 0) return;
    const p = perp + Math.max(0, tn);
    if (p >= pn) return;
    const solid = k === DHK.wall || k === DHK.leaf;
    if (solid && tn <= 0) return; // (standing inside it: pushed out next step)
    if (solid && p < DH_END) DH_END = p;
    if (k === DHK.leaf) DH_T = (u0 + ru * (p - perp) - la) / w;
    let i = DH_N++;
    while (i > 0 && DH_P[i - 1] > p) {
      DH_K[i] = DH_K[i - 1];
      DH_P[i] = DH_P[i - 1];
      DH_O[i] = DH_O[i - 1];
      DH_U[i] = DH_U[i - 1];
      i--;
    }
    DH_K[i] = k;
    DH_P[i] = p;
    DH_O[i] = perp + tf;
    DH_U[i] = fu;
  };
  if (ua > 0) (box(DHK.wall, -9, ua, 0.5 - B, 0.5 + B), box(DHK.jamb, ua - F, ua, 0.5 - B - P, 0.5 + B + P));
  if (ub < 1) (box(DHK.wall, ub, 9, 0.5 - B, 0.5 + B), box(DHK.jamb, ub, ub + F, 0.5 - B - P, 0.5 + B + P));
  if (over) box(DHK.over, ua, ub, 0.5 - B, 0.5 + B);
  box(DHK.head, ua - F, ub + F, 0.5 - B - P, 0.5 + B + P);
  if (l1 > l0) box(DHK.leaf, l0, l1, 0.5 - T, 0.5 + T);
  return DH_N;
}
// pixels a wall's storey must take on screen for its 32 copy, and for the 16 copy; below that the 8 copy
const LOD_PX = [30, 10];
// floors and ceilings (drawFloors, planeSpan) pick a copy along x and along y apart (04-surfaces ripMaps): the 64 while one
// pixel spans under FLOOR_TPX of a cell that way, the 32 under twice that, the 16 under four times, else the 8. Nearer
// than 2.6 cells the 64 always (it carries the parallax). FLJ: each pixel's spans are scaled by up to half a size up or
// down, a fixed pattern on the screen, so where the size changes is a soft dithered band, not a hard ring that moves with you
const FLOOR_TPX = 1 / 64,
  FLJ = BAY.map((_, i) => 2 ** (BAY[(i * 7 + 3) & 15] - 0.5));
// the texture of storey f of wall t ("#", "D" or a WTEX key) at cell (mx, my), for a ray going `dir` (1 or -1) across `side`; z: the
// height there, counted from the level's 0
function wallLook(t, mx, my, side, dir, f, z) {
  const face = side * 2 + (dir > 0 ? 1 : 0);
  let tex =
    t === "#"
      ? (f > 0 ? wallOver : wallTex)(mx, my, side, dir) // a plainer panel above the first storey
      : (t === "D" && CUR.dtex[my * MW + mx]) || WTEX[t] || WTEX["#"];
  if (tex.alts && !HUNG.has((my * MW + mx) * 4 + face))
    tex = tex.alts[(hsh(mx, my, side * 2 + (f > 0) + 79) * tex.alts.length) | 0]; // one of its looks (04m-plates)
  if (tex.tall)
    tex = tex.tall[Math.floor(z)] || tex; // a wall with a look for every storey, counted from level 0 (04l)
  else if (f > 0 && tex.up) tex = tex.up === true ? CUR.pool[0] : tex.up; // a wall with its own upper storeys (the window glass)
  if (CUR.high && z >= CUR.high.from) tex = highLook(mx, my, face, Math.floor(z + 1e-6));
  return tex;
}
// the walls, doors and floor-height edges, one screen column at a time (CE the ceiling over your eye, FK the fog)
function drawWalls(CE, FK) {
  FFK = FK;
  const LZ = CUR.litz || 3; // how far up a wall its lamps' light reaches (level key `litz`, default 3 storeys)
  const HI = CUR.high;
  const MAXG = MW + MH; // a ray crosses at most this many cells before the map's edge ends it: no column stops in mid-air
  GLOSS = FHV ? 0 : (CUR.gloss ?? 0.3); // (no mirror floor where floors have heights)
  const FLO = FHV ? CUR.fhz - PF : 0; // the lowest a wall runs down to, relative to your floor
  COVER.fill(0);
  if (CUR.view) viewFrame();
  else if (CUR.out) VIEWZ.fill(0);
  const SZ = FHV ? CUR.stairs : null, // the level's small steps (05e-stairs), where the floor is walked as a ramp
    NOW = CUR.nowalk,
    YF = CUR.yfloor, // raised cells whose top and sides the yard draws (13v)
    ROOF = CUR.ceil,
    PLAIN = !!FHV && !!CHV && !YF,
    YW = CUR.ywalls; // cells whose sides a face of the yard covers: they only take their place in the depth
  for (let x = 0; x < W; x++) {
    const cam = (2 * x) / W - 1,
      rdx = DX + PX * cam,
      rdy = DY + PY * cam;
    let mx = Math.floor(CX),
      my = Math.floor(CY);
    const ddx = Math.abs(1 / rdx),
      ddy = Math.abs(1 / rdy);
    let sx, sy, sdx, sdy;
    if (rdx < 0) {
      sx = -1;
      sdx = (CX - mx) * ddx;
    } else {
      sx = 1;
      sdx = (mx + 1 - CX) * ddx;
    }
    if (rdy < 0) {
      sy = -1;
      sdy = (CY - my) * ddy;
    } else {
      sy = 1;
      sdy = (my + 1 - CY) * ddy;
    }
    const SK = SZ ? SZ.idx[my * MW + mx] : 0; // the start cell is a step cell: the tread under the eye
    let side = 0,
      first = true,
      clip = H,
      hc = CHV ? CHV[my * MW + mx] - PF : CE, // the ceiling over the cell the ray is in (per-area `ceils`), and where it entered it
      pc = 0,
      hp = FHV ? FHV[my * MW + mx] + (SK ? treadOff(SZ, SK - 1, CX - mx, CY - my) : 0) - PF || 0 : 0, // floor mode: the height of the cell the ray is in (relative to your floor), and where it entered it
      pe = 0,
      vdk = 0; // how much darker the floor of the cell the ray is in is (a shaft)
    COLM.fill(0);
    ZB[x] = 60;
    // draw the part of a wall from height z0 to z1 that nothing nearer already covers
    const seg = (t, perp, wx, z0, z1, zt = z0) => {
      const lh = FV / perp,
        bot = HZ + (CHt - z0) * lh,
        top = HZ - (z1 - CHt) * lh;
      const y0 = Math.max(0, Math.ceil(top)),
        y1 = Math.min(z0 > FLO ? H : clip, Math.ceil(bot));
      if (z0 <= FLO && top < clip) clip = Math.max(0, top);
      if (y0 >= y1) return;
      if (YW && t !== "D" && YW[my * MW + mx]) {
        for (let y = y0, i = y0 * W + x; y < y1; y++, i += W)
          if (!COLM[y]) {
            COLM[y] = COVER[i] = 1;
            if (!YFIRST || ZBUF[i] < 1 / perp) ((ZBUF[i] = 1 / perp), (FB[i] = 0));
          }
        return;
      }
      // the texture's size by how many pixels a storey takes (fewer on a wall seen at a slant): 64 near, 32, then the
      // averaged 16 and 8 copies far off, so far walls stay calm instead of shimmering
      const hi = lh > 58,
        ef = lh * Math.sqrt(Math.abs(side === 0 ? rdx : rdy) / Math.hypot(rdx, rdy)) * (0.88 + 0.24 * BAY[x & 15]), // (columns change over one by one)
        lv = hi ? 0 : ef >= LOD_PX[0] ? 1 : ef >= LOD_PX[1] ? 2 : 3,
        TZ = 64 >> lv,
        TM = TZ - 1;
      let tx = (wx * TZ) | 0;
      const flip = (side === 0 && rdx > 0) || (side === 1 && rdy < 0);
      if (flip) tx = TM - tx;
      tx &= TM;
      // parallax: how far the texture slides per unit of depth into the wall, sideways (ku) and up the column (kv)
      const rn = Math.abs(side === 0 ? rdx : rdy) || 1e-3,
        PD = hi ? PLXD * 64 : 0,
        ku = clamp(((side === 0 ? rdy : rdx) / rn) * (flip ? -1 : 1), -1.6, 1.6) * PD,
        kv0 = PD / (FV * rn);
      const hx = CX + rdx * (perp - 0.04),
        hy = CY + rdy * (perp - 0.04),
        lm = lmWall(hx, hy, side) * 1.4 * LGAIN,
        lmh = HI ? lm * 0.55 : 0, // over that: a tall hall's walls (`high`) keep about half of it
        sb = AMB + perp * FK + (side ? 0.35 : 0) + DARK - MUZ * Math.max(0, 1 - perp / 3) * 1.3,
        iz = 1 / perp,
        zo = z0 - zt, // where the texture starts, under the wall's foot (the wall of a hall runs down to the shaft's floor)
        zw = zt + PF, // the height of the texture's start in the level: a world-aligned texture (`wa`) counts its storeys from 0
        z1e = zo ? z1 - zt : z1,
        dir = side === 0 ? sx : sy,
        // the patina (04l): where along the walls of this side the column is, and how strong its fine layer is this close
        along = side === 0 ? hy : hx + 3.7,
        pw = t === "D" ? 0 : PATINA.k,
        pf = t === "D" ? 0 : clamp((lh / H - PATINA.near) / (PATINA.full - PATINA.near), 0, 1) * PATINA.kf,
        pu = (along * 32) & 255,
        pfu = (along * 256) & 255,
        uf = flip ? 64 - wx * 64 : wx * 64;
      let fl = -1e9, // (a wall reaching down into a shaft starts below storey -1)
        tex = null,
        tc = null,
        ts = null;
      for (let y = y0; y < y1; y++) {
        if (COLM[y]) continue;
        COLM[y] = 1;
        COVER[y * W + x] = 1;
        if (YFIRST && ZBUF[y * W + x] >= iz) continue;
        const zf = (bot - y) / lh + zo;
        const f = zf | 0;
        let fr = zf - f;
        if (f !== fl) {
          fl = f;
          tex = wallLook(t, mx, my, side, dir, f, zf + zw);
          const wr = WEAR[my * MW + mx]; // its storey counts from the floor of the cell the ray came from (04g-grime wallGrime)
          if (wr) tex = wornTex(tex, wr, side * 2 + (dir > 0 ? 1 : 0), f + Math.floor(zt - hp + 0.01));
          tc = tex.mc[lv];
          ts = tex.ms[lv];
        }
        if (tex.open && CUR.out) {
          const i = y * W + x; // a hole: nothing stands in it, what is out there is behind it
          FB[i] = CUR.out[i];
          VIEWZ[i] = ZBUF[i] = 1e-4;
          continue;
        }
        if (tex.wa) fr = zf + zw - Math.floor(zf + zw);
        let ti = ((((1 - fr) * TZ) | 0) & TM) * TZ + tx,
          dep = 0,
          su = uf, // the exact spot on the texture
          sv = (1 - fr) * 64;
        if (PD && tex.h) {
          // two refining steps of parallax: look up the height, slide by the depth there, look again
          const kv = clamp(y - HZ, -FV * rn * 1.6, FV * rn * 1.6) * kv0,
            u0 = tx + 0.5,
            v0 = (1 - fr) * 64;
          const hm = tex.h;
          let d = 1 - hm[ti] / 255;
          let ti2 = (((v0 + d * kv) | 0) & 63) * 64 + (((u0 + d * ku) | 0) & 63);
          d = 1 - hm[ti2] / 255;
          ti = (((v0 + d * kv) | 0) & 63) * 64 + (((u0 + d * ku) | 0) & 63);
          dep = 1 - hm[ti] / 255;
          su += d * ku;
          sv += d * kv;
        }
        const c = tc[ti];
        ZBUF[y * W + x] = iz;
        if (c === 255) {
          FB[y * W + x] = CUR.out ? CUR.out[y * W + x] : CUR.view ? viewPixel(x, y, rdx, rdy) : 0; // clear glass shows the level's view (13q-window), or the real world outside (17p)
          if (CUR.view || CUR.out) VIEWZ[y * W + x] = tex.open ? (ZBUF[y * W + x] = 1e-4) : iz; // (a hole, `open`: nothing stands in it, what is out there is behind it)
          continue;
        }
        if (c === 254) {
          // the room behind an open door (13r-inside): traced per pixel; the door's plane stays in ZBUF for what stands before it
          const ind = insideDoor(mx, my);
          FB[y * W + x] = ind ? insidePixel(x, y, rdx, rdy, perp, flip ? wx : 1 - wx, FHV ? ind.fz - PF : z0, ind) : 0;
          continue;
        }
        const ao = zf < 0.14 ? (zf >= 0 ? (0.14 - zf) * 7 : 0) : z1e - zf < 0.08 && zo <= 0 ? (0.08 - (z1e - zf)) * 6 : 0; // (none under a texture hung from its top)
        const pz = zf + zw;
        let rl = ts[ti];
        if (pf) {
          const bi = ((y & 3) << 2) | (x & 3);
          rl =
            ts[(((sv + PJY[bi]) | 0) & 63) * 64 + (((su + PJX[bi]) | 0) & 63)] +
            PATINA.fine[(((pz * 256) & 255) << 8) | pfu] * pf;
        }
        rl += PATINA.wall[(((pz * 32) & 255) << 8) | pu] * pw;
        FB[y * W + x] = shade(c, KNEE(sb - (zf < LZ ? lm : lmh) + ao) + rl * RELIEF + (dep && (dep - 0.45) * PLXAO), x, y);
      }
    };
    // the underside of a roof, an archway or a skyway overhead, from where the ray enters the cell to where it leaves
    const under = (p0, p1, z, cmx, cmy) => {
      const k = (z - CHt) * FV,
        ya = Math.max(0, Math.ceil(HZ - k / p0)),
        yb = Math.min(H, Math.ceil(HZ - k / p1));
      if (ya >= yb) return;
      const U = CUR.underTex ? CUR.underTex(cmx, cmy) : CEILS[0],
        lmw = LMW,
        lmh = LMH,
        lmap = LM;
      for (let y = ya; y < yb; y++) {
        if (COLM[y]) continue;
        COLM[y] = 1;
        COVER[y * W + x] = 1;
        const d = k / (HZ - y);
        if (YFIRST && ZBUF[y * W + x] >= 1 / d) continue;
        const wx = CX + rdx * d,
          wy = CY + rdy * d,
          ti = ((wy * 32) & 31) * 32 + ((wx * 32) & 31);
        let c = U.c2[ti],
          li = (wx * LR) | 0,
          lj = (wy * LR) | 0;
        let v =
          0.75 + d * FK + DARK + U.s2[ti] * RELIEF - (li < 0 || lj < 0 || li >= lmw || lj >= lmh ? 0 : lmap[lj * lmw + li]) * 1.2;
        if (c >= 16) {
          c -= 16;
          v = v * 0.3;
        }
        ZBUF[y * W + x] = 1 / d;
        FB[y * W + x] = shade(c, v, x, y);
      }
    };
    // floor mode: stepping into a cell at height hn: a higher floor shows its edge (a wall from the old floor up to it)
    // (a low step takes the level's `step` look, if it has one, hung from its top: the nosing shows)
    const face = (perp, hn) => {
      if (hn - hp > 0.04) {
        const fx = side === 0 ? CY + perp * rdy : CX + perp * rdx,
          st = CUR.step && hn - hp < 0.3,
          ft = !st && CUR.faces && CUR.faces[my * MW + mx]; // a terrace's face with a look of its own (`faces`: a unit front)
        seg(st ? CUR.step : ft || "#", perp, fx - Math.floor(fx), hp, hn, st ? hn - 1 : hp);
      }
      hp = hn;
    };
    // floor mode, leaving step cell k (at cell cx, cy) at perp: the ray's stretch through it in one piece of floor per tread, with the
    // riser where the next tread is higher (05e-stairs). What is left, from the last riser to perp, the caller draws as usual
    const treads = (k, cx, cy, perp) => {
      const b = k * STAIR.stride,
        nx = SZ.nx[k],
        ny = SZ.ny[k],
        px = rdx > 0,
        py = rdy > 0,
        u0 = CX + rdx * pe - cx,
        v0 = CY + rdy * pe - cy,
        base = FHV[cy * MW + cx] - PF,
        smx = mx,
        smy = my,
        sside = side;
      let jx = 0,
        jy = 0;
      while (jx < nx && SZ.lx[b + jx] < u0) jx++;
      while (jy < ny && SZ.ly[b + jy] < v0) jy++;
      mx = cx;
      my = cy;
      for (;;) {
        const ix = px ? jx : jx - 1,
          iy = py ? jy : jy - 1,
          tx = rdx !== 0 && ix >= 0 && ix < nx ? (cx + SZ.lx[b + ix] - CX) / rdx : 1e9,
          ty = rdy !== 0 && iy >= 0 && iy < ny ? (cy + SZ.ly[b + iy] - CY) / rdy : 1e9,
          t = Math.min(tx, ty);
        if (t >= perp) break;
        if (tx <= ty) {
          side = 0;
          jx += px ? 1 : -1;
        } else {
          side = 1;
          jy += py ? 1 : -1;
        }
        floorSpan(x, rdx, rdy, pe, t, hp, vdk);
        pe = Math.max(pe, t);
        face(t, base + SZ.ox[b + jx] + SZ.oy[b + jy]);
      }
      mx = smx;
      my = smy;
      side = sside;
    };
    // per-area ceilings: stepping under a lower ceiling shows the step between them (a soffit, from the low ceiling up)
    const soffit = (perp, h) => {
      if (hc - h > 0.04) {
        const fx = side === 0 ? CY + perp * rdy : CX + perp * rdx;
        seg("#", perp, fx - Math.floor(fx), h, hc);
      }
      hc = h;
    };
    // the floor and ceiling of a door's alcove, from where the ray enters the cell (p0) to the slab or leaf that ends it (p1):
    // the column stops inside the cell, so the march never comes to draw them (after the nearer parts: they keep their rows)
    const alcove = (p0, p1, hn, h) => {
      if (FHV) floorSpan(x, rdx, rdy, p0, p1, hn, vdk);
      if (CHV && Math.abs(CE - h) > 0.01) ceilSpan(x, rdx, rdy, p0, p1, h);
    };
    // a framed door's cell (`doorStyle: "frame"`, 06-level frameDoors), entered at perp and left at pn. The wall is a slab across
    // the middle of the cell, so each side of it is a shallow alcove; in the slab: the opening, a frame (jambs and a header)
    // standing out of both faces round it, and the leaf, a slab of its own on a track in the middle, slid into a pocket in
    // the wall by how open the door is. Drawn nearest first (seg leaves what is drawn); true when the column ends here
    const frameDoor = (d, perp, pn, hn, h) => {
      const ax = d.ax,
        ru = ax ? rdx : rdy,
        rv = ax ? rdy : rdx,
        u0 = (ax ? CX - mx : CY - my) + ru * perp,
        v0 = (ax ? CY - my : CX - mx) + rv * perp,
        top = hn + DOOR.h,
        ft = CUR.ftex,
        n = doorHits(d, u0, v0, ru, rv, perp, pn, top < h);
      for (let i = 0; i < n; i++) {
        const k = DH_K[i],
          p = DH_P[i],
          onU = DH_U[i],
          u = u0 + ru * (p - perp),
          v = v0 + rv * (p - perp),
          t = onU ? v : u,
          tw = t - Math.floor(t);
        side = onU ? 1 - ax : ax;
        if (k === DHK.wall) {
          if (first) ((ZB[x] = p), (first = false));
          if (!onU) seg("#", p, tw, hn, h);
          else seg(Math.abs(v - 0.5) < DOOR.leaf / 2 + 0.008 ? "dslot" : ft, p, tw, hn, h); // the reveal, with the leaf's slot
          alcove(perp, p, hn, h);
          return true;
        }
        if (k === DHK.leaf) {
          if (first) ((ZB[x] = p), (first = false));
          if (onU)
            seg(ft, p, (v - 0.5) * 8 + 0.5, hn, top); // the leaf's edge
          else seg("D", p, DH_T, hn, top); // its face
          alcove(perp, p, hn, h);
          return true;
        }
        if (k === DHK.jamb) seg(ft, p, tw, hn, top + DOOR.stop);
        else if (k === DHK.over || k === DHK.head) {
          const z0 = top,
            z1 = k === DHK.over ? h : top + DOOR.stop;
          if (p > perp) k === DHK.over && !onU ? seg("#", p, tw, z0, z1, hn) : seg(ft, p, tw, z0, z1); // the wall over the door goes on from the wall beside it
          if (z0 > CHt) under(p, Math.min(DH_O[i], DH_END), z0, mx, my);
        }
      }
      return false;
    };
    let g0 = 0;
    if (CUR.dframe && MAP[my] && MAP[my][mx] === "D" && !(CUR.bare && CUR.bare[my * MW + mx])) {
      // you stand in a doorway: its reveals, lintel and leaf round you
      const d = DOORS[my * MW + mx];
      if (frameDoor(d, 1e-3, Math.min(sdx, sdy), hp, hc)) g0 = MAXG;
    }
    for (let g = g0; g < MAXG && clip > 0; g++) {
      if (sdx < sdy) {
        sdx += ddx;
        mx += sx;
        side = 0;
      } else {
        sdy += ddy;
        my += sy;
        side = 1;
      }
      // on through open floor under the hall's own roof, from a cell to its like: nothing to draw here
      if (PLAIN && mx >= 0 && my >= 0 && mx < MW && my < MH) {
        const i1 = my * MW + mx,
          i0 = side === 0 ? i1 - sx : i1 - sy * MW;
        if (FHV[i1] === FHV[i0] && CHV[i1] === ROOF && CHV[i0] === ROOF && !(SZ && (SZ.idx[i0] || SZ.idx[i1])) && MAP[my][mx] === "." && MAP[my - (side ? sy : 0)][mx - (side ? 0 : sx)] === "." && !(NOW && NOW[i1] !== NOW[i0])) continue; // prettier-ignore
      }
      const perp = side === 0 ? sdx - ddx : sdy - ddy;
      if (FHV) {
        const sk = SZ ? SZ.idx[(side === 0 ? my : my - sy) * MW + (side === 0 ? mx - sx : mx)] : 0;
        if (sk) treads(sk - 1, side === 0 ? mx - sx : mx, side === 0 ? my : my - sy, perp);
        // cells of one height in a row are one piece of floor, drawn where it ends
        const i0 = (side === 0 ? my : my - sy) * MW + (side === 0 ? mx - sx : mx),
          i1 = my * MW + mx,
          on = !sk && mx >= 0 && my >= 0 && mx < MW && my < MH && MAP[my][mx] === "." && FHV[i1] === FHV[i0];
        if (!on || (SZ && SZ.idx[i1]) || (NOW && NOW[i1] !== NOW[i0]) || (YF && YF[i1] !== YF[i0])) {
          if (!(YF && YF[i0])) floorSpan(x, rdx, rdy, pe, perp, hp, vdk);
          pe = perp;
        }
      }
      if (CHV) {
        if (Math.abs(CE - hc) > 0.01) ceilSpan(x, rdx, rdy, pc, perp, hc); // only a cell under a ceiling of its own height: the level's own is drawn row by row (drawFloors)
        pc = perp;
      }
      if (mx < 0 || my < 0 || mx >= MW || my >= MH) {
        if (first) ZB[x] = perp;
        seg("#", perp, (side === 0 ? CY + perp * rdy : CX + perp * rdx) % 1, FLO, hc, hp);
        break;
      }
      const t = MAP[my][mx],
        k1 = SZ && t === "." ? SZ.idx[my * MW + mx] : 0, // a step cell is entered at the height of the tread there
        hn = FHV ? FHV[my * MW + mx] - PF : 0;
      if (FHV) vdk = CUR.nowalk && CUR.nowalk[my * MW + mx] ? 0.5 : 0;
      if (t === "." || t === "D") {
        if (YF && YF[my * MW + mx]) hp = hn;
        else if (FHV) face(perp, k1 ? hn + treadOff(SZ, k1 - 1, CX + rdx * perp - mx, CY + rdy * perp - my) : hn);
        if (CHV) soffit(perp, CHV[my * MW + mx] - PF);
      }
      if (t === ".") continue;
      let wx = side === 0 ? CY + perp * rdy : CX + perp * rdx;
      wx -= Math.floor(wx);
      const h = hc;
      if (t === "D" && CUR.bare && CUR.bare[my * MW + mx]) continue;
      if (t === "D" && CUR.dframe) {
        if (frameDoor(DOORS[my * MW + mx], perp, Math.min(sdx, sdy), hn, h)) break;
        continue;
      }
      if (t === "D") {
        const d = DOORS[my * MW + mx];
        if (wx < d.open) {
          if (h > hn + 1) seg("#", perp, wx, hn + 1, h, hn); // the wall above the door: its upper storeys
          continue;
        }
        wx -= d.open;
      }
      if (first) {
        ZB[x] = perp;
        first = false;
      }
      if (CUR.shell && t !== "D") break; // (the hall round you is the yard's: 13v)
      if (t === "D" && h > hn + 1) {
        // a door is one cell high; the wall above it is plain wall
        seg(t, perp, wx, hn, hn + 1);
        seg("#", perp, wx + (DOORS[my * MW + mx].open || 0), hn + 1, h, hn);
      } else seg(t, perp, wx, FHV && t !== "D" ? FLO : hn, h, hp);
      if (h >= hc) break;
    }
    // depth for what the walls didn't cover: the floor and ceiling take the nearest wall's
    const zf0 = CUR.shell ? 0 : 1 / ZB[x];
    for (let y = 0, i = x; y < H; y++, i += W)
      if (!COLM[y]) {
        if (YFIRST && ZBUF[i] > zf0) COVER[i] = 1;
        else ZBUF[i] = zf0;
      }
    ZBV[x] = ZB[x];
  }
}
// crosshair: opens with movement and bloom, tightens when aiming; hit markers; damage direction
function drawCrosshair(ca, zm) {
  if (scoped()) return; // the scope has its own cross hairs
  if (P.gun >= 1 && P.low < 0.5 && P.rel <= 0) {
    const g = ((2 + Math.min(14, P.sp * 242 * zm)) * RS) | 0,
      cx2 = W / 2,
      cy2 = H / 2;
    // in third person there are no sights, so the cross stays, with a dark rim and a dot to read on any wall
    if (TPV) tpReticle(cx2, cy2, g);
    else if (P.ads <= 0.6)
      for (let k = 0; k < 3 * RS; k++) {
        FB[cy2 * W + cx2 + g + k] = 12;
        FB[cy2 * W + cx2 - g - k] = 12;
        FB[(cy2 + g + k) * W + cx2] = 12;
        FB[(cy2 - g - k) * W + cx2] = 12;
      }
  } else if (P.gun <= 0 && !TPV) FB[(H / 2) * W + W / 2] = 13;
  if (P.hm > 0) {
    const c = P.hmk ? 2 : P.hmh ? 4 : 12;
    // a sneak shot: a bigger marker
    for (let k = 3; k < (P.crit > 0 ? 10 : 7) * RS; k++) {
      px(W / 2 + k, H / 2 + k, c);
      px(W / 2 - k, H / 2 + k, c);
      px(W / 2 + k, H / 2 - k, c);
      px(W / 2 - k, H / 2 - k, c);
      if (P.hmk) {
        px(W / 2 + k + 1, H / 2 + k, c);
        px(W / 2 - k - 1, H / 2 + k, c);
        px(W / 2 + k + 1, H / 2 - k, c);
        px(W / 2 - k - 1, H / 2 - k, c);
      }
    }
  }
  // armed charges close by (at the edge of the view, the same share of it at any detail): a blinking yellow marker toward each, at the edge of the view
  for (const c of CHARGES) {
    if (c.t < c.T || Math.hypot(c.x - P.x, c.y - P.y) > 5 || Math.sin(TIME * 18) < 0) continue;
    const a = Math.atan2(c.y - P.y, c.x - P.x) - ca,
      x0 = W / 2 + Math.sin(a) * 62 * RS,
      y0 = H / 2 - Math.cos(a) * 50 * RS,
      q = Math.round(3 * RS);
    for (let k = -q; k <= q; k++) {
      px(x0 + k, y0 - q, 4);
      px(x0 + k, y0 + q, 4);
      px(x0 - q, y0 + k, 4);
      px(x0 + q, y0 + k, 4);
    }
    px(x0, y0, 2);
  }
  if (P.hdT > 0) {
    // where a hit came from: a red arc round the crosshair on that side, thick in its middle, thinning out as it fades
    const a = P.hd - ca,
      r = 50 * RS,
      n = Math.round(r * 0.6);
    for (let i = -n; i <= n; i++) {
      const b = a + i / r,
        thick = 6 * RS * (1 - Math.abs(i / n)) * Math.min(1, P.hdT * 1.6);
      for (let k = 0; k < thick; k++) px(W / 2 + Math.sin(b) * (r + k), H / 2 - Math.cos(b) * (r + k), k < thick * 0.3 ? 3 : 2);
    }
  }
}
// letterbox bars + soft vignette for the conversation close-up
function walkPost() {
  const CEh = (CUR.ceil || 1) - PF - CHt,
    far = CUR.ceil > 1 ? 90 : 40;
  for (let y = 0; y < H; y++) {
    const dy = y - HZ,
      rdr = dy > 0 ? (FHV ? 1e9 : (CHt * FV) / dy) : dy < 0 ? (CEh * FV) / -dy : far,
      row = y * W;
    for (let x = 0; x < W; x++) {
      const z = ZBUF[row + x];
      let d = z > 0 ? 1 / z : far;
      if (rdr < d) d = rdr;
      DEP[row + x] = d;
      if (GLOSS > 0 && REFA[row + x] && z !== 1 / ZB[x]) REFA[row + x] = 0; // something stands on this bit of floor
    }
  }
  POST.refl = GLOSS > 0;
  POST.tint = alarmTint();
  const A = CUR.air || {};
  POST.fog = A.fog != null ? A.fog : 0.32;
  POST.dens = A.dens || (CUR.ceil > 1 ? 0.035 : 0.075);
  POST.fc = A.fc || (CUR.ceil > 1 ? [44, 40, 70] : [34, 46, 64]);
  const lc = A.lc || [255, 196, 140],
    hs = [];
  for (const L of glowLamps()) {
    const dx = L.x - CX,
      dy = L.y - CY;
    if (dx * dx + dy * dy > (CUR.sky ? 6400 : CUR.ceil > 1 ? 900 : 256)) continue;
    const q = proj3(L.x, L.y, L.z != null ? L.z : CUR.ceil - 0.07);
    if (!q || q[2] < 0.25) continue;
    const R0 = Math.min(46 * RS, (((A.hr || 0.55) * FV) / q[2]) * Math.min(1.4, 0.5 + L.r / 6));
    if (q[0] < -R0 * 3 || q[0] > W + R0 * 3 || q[1] < -R0 * 3 || q[1] > H + R0 * 3) continue;
    const col = L.c || lc,
      i = (((A.hi || 0.3) * Math.min(1.3, L.i) * lampLevel(L)) / (1 + q[2] * 0.06)) * Math.min(1, 0.35 + q[2] * 0.3),
      h = { x: q[0], y: q[1], z: q[2], r: R0, i, c: col };
    // a cone of light falling from the lamp to the deck, seen in the dusty air
    if (L.cone !== false) {
      const g = proj3(L.x, L.y, 0);
      if (g && g[1] > q[1] + 4)
        h.cone = { yb: g[1], xb: g[0], wt: (0.12 * FV) / q[2], wb: (Math.min(L.r * 0.32, 0.75) * FV) / g[2] };
    }
    hs.push(h);
  }
  if (CUR.view) viewGlow(hs);
  hs.sort((a, b) => a.z - b.z);
  POST.halos = hs.slice(0, 14);
  if (CUR.out) POST.halos.push(...outsideGlows()); // the lights outside her glass (17p)
  if (CUR.sky) POST.halos.push(...hullGlows()); // the lights in the sky over a hull (17y)
  if (LEVEL.yard) POST.halos.push(...YARD.glows.sort((a, b) => a.z - b.z).slice(0, 14)); // the lamps outside (13v)
}
// lingering lines in the world: beams from energy guns, arcs jumping between guards. pts: [x, y, z] points; c: colour
const TRAILS = [];
function addTrail(pts, c, life) {
  TRAILS.push({ pts, c, life, end: TIME + life });
  if (TRAILS.length > 40) TRAILS.shift();
}
// fade them out and draw what's left (thinning to a dotted line as they go)
function drawTrails() {
  for (let i = TRAILS.length - 1; i >= 0; i--) {
    const tr = TRAILS[i];
    const left = tr.end - TIME;
    if (left <= 0) {
      TRAILS.splice(i, 1);
      continue;
    }
    for (let j = 1; j < tr.pts.length; j++) {
      const a = proj3(...tr.pts[j - 1]),
        b = proj3(...tr.pts[j]);
      if (!a || !b) continue;
      if (left > tr.life * 0.4 || (TIME * 30) & 1) line(a[0], a[1], b[0], b[1], tr.c);
    }
  }
}
// a point in the world on the screen: [x, y, depth], or null behind you
function proj3(x, y, z) {
  const rx = x - CX,
    ry = y - CY,
    tY = INV * (-PY * rx + PX * ry);
  if (tY < 0.04) return null;
  return [(W / 2) * (1 + (INV * (DY * rx - DX * ry)) / tY), HZ + ((CHt - z - FHO(x, y)) * FV) / tY, tY];
}
// a soft dark disc on the floor under something at (x, y), r across
function floorShadow(x, y, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const t = (i / 10) * 6.283,
      wx = x + Math.cos(t) * r,
      wy = y + Math.sin(t) * r;
    const rx = wx - CX,
      ry = wy - CY,
      tY = INV * (-PY * rx + PX * ry),
      tX = INV * (DY * rx - DX * ry);
    if (tY < 0.12) return;
    pts.push([(W / 2) * (1 + tX / tY), HZ + ((CHt - FHO(x, y)) * FV) / tY, 1 / tY]);
  }
  polySpans(pts);
  for (let y = SPY[0]; y <= SPY[1]; y++) {
    const xl = SPXL[y],
      xr = SPXR[y],
      zl = SPZL[y];
    if (xl > xr) continue;
    const cx = (xl + xr) / 2,
      hw = (xr - xl) / 2 || 1;
    for (let x = Math.max(0, Math.ceil(xl - 0.5)); x <= Math.min(W - 1, Math.floor(xr - 0.5)); x++) {
      const i = y * W + x;
      if (zl <= ZBUF[i]) continue;
      const e = 1 - Math.abs(x + 0.5 - cx) / hw;
      const l = (e * 1.6 + BAY[((y & 3) << 2) | (x & 3)]) | 0;
      if (l > 0) FB[i] = DKX[Math.min(2, l)][FB[i]];
    }
  }
}
