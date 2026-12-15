// ===== what is drawn over the place: the scope, your gun, the crosshair, trails and sprites =====
// the scope's picture: black outside a round lens, thin cross hairs with gaps, and a red dot in the middle
function drawScope() {
  const cx = W / 2,
    cy = H / 2,
    r = H * 0.46,
    r2 = r * r;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d > r2) FB[y * W + x] = 0;
      else if (d > r2 * 0.9) FB[y * W + x] = 15; // the lens rim
    }
  for (let t = 6; t < r; t++) {
    for (const [x, y] of [
      [cx + t, cy],
      [cx - t, cy],
      [cx, cy + t],
      [cx, cy - t],
    ])
      FB[(y | 0) * W + (x | 0)] = 0;
  }
  FB[(cy | 0) * W + (cx | 0)] = 19;
}
// your gun and hands in front of the view (or the scope)
function drawViewmodel(ca) {
  GW = null;
  HZ_VIEW = HZ;
  if (P.gun > 0 && !TPV && scoped()) return void drawScope();
  if (P.gun > 0 && !TPV) {
    // the gun is drawn as if you looked straight ahead, so it sits the same in your hands whether you look up or
    // down (the view tips by sliding the horizon; without this the gun swung up into your face or dropped away)
    HZ -= (P.pitch * RS) | 0;
    const ad = P.ads * P.ads * (3 - 2 * P.ads),
      lo = P.low,
      sw = Math.min(1, (P.spd || 0) / 2),
      ph = P.step * Math.PI,
      rl = P.rel > 0 ? Math.sin(Math.min(1, (relTime() - P.rel) / relTime()) * Math.PI) : 0,
      hs = 1 - P.gun;
    // hip: low on the right, angled in
    const mk2 = P.mel > 0 ? strikeCurve(P.mel / 0.32) : 0, // a gun-butt strike: thrust to the middle, tipped over
      fwH = 0.3 - 0.035 * P.rec + 0.07 * mk2,
      rtH = 0.075 + P.gx + 0.03 * lo + clamp(P.sway, -16, 16) * 0.0012 + Math.sin(ph) * 0.007 * sw - 0.08 * mk2;
    const sY =
        H / 2 + RS * (34 + P.gy + 16 * lo + 22 * rl + Math.abs(Math.cos(ph)) * 3 * sw + 90 * hs * hs - 6 * P.rec - 20 * mk2),
      zH = CHt - ((sY - HZ) * fwH) / FV - 14 / 175,
      gaH = ca - 0.2 - 0.6 * lo - 0.7 * rl + 0.6 * mk2;
    // aiming: the gun comes up to your eye, tipped to follow your view so the rear notch frames the front post on the crosshair
    const U = 1 / 175,
      tl = Math.atan((H / 2 - HZ) / FV) - 0.12 * P.rec,
      cs = Math.cos(tl),
      sn = Math.sin(tl),
      off = (b, c) => [(b * cs + c * sn) * U, (c * cs - b * sn) * U]; // model (forward,up) -> world
    const tR = 0.2 - 0.025 * P.rec,
      [rf, ru] = off(-1, (GUNM.eye ?? 27.4) * 175 * GUNM.s), // your eye on the gun's sight line
      zR = CHt - ((H / 2 - HZ) * tR) / FV - P.gy * 0.0003 + 0.0035 * P.rec + Math.sin(ph * 2) * 0.0012 * sw;
    const fwS = tR - rf,
      zS = zR - ru,
      rtS = Math.sin(ph) * 0.0015 * sw + P.gx * 0.3;
    const fw = fwH + (fwS - fwH) * ad,
      rt = rtH + (rtS - rtH) * ad,
      oz = zH + (zS - zH) * ad,
      ga = gaH + (ca - gaH) * ad,
      th = tl * ad,
      F = [Math.cos(ga), Math.sin(ga)];
    const gx = CX + DX * fw - DY * rt,
      gy = CY + DY * fw + DX * rt;
    GW = [gx, gy, oz];
    ZBUF.fill(0);
    rasterBox();
    const keepFH = FHV;
    FHV = null; // the gun is held at your eye, whatever the floor
    drawVox(ad > 0.6 ? adsModel(GUNM) : GUNM, gx, gy, ga, false, oz, Math.abs(th) > 1e-4 ? [F[0] * th, F[1] * th] : null);
    FHV = keepFH;
    fxUnder(); // smoke and sparks out in the room stay behind your gun
    if (GLOSS > 0)
      for (let y = Math.max(0, FB_BOX[1]); y <= FB_BOX[3]; y++)
        for (let x = FB_BOX[0], i = y * W + x; x <= FB_BOX[2]; x++, i++) if (ZBUF[i] > 0) REFA[i] = 0;
    const mc = Math.cos(th),
      ms = Math.sin(th),
      mf = ((GUNM.muzF ?? 31) + 8) * GUNM.s, // the flash sits a little beyond the muzzle
      mu = (GUNM.muzU ?? 20) * GUNM.s,
      mh = mf * mc + mu * ms,
      mv = mu * mc - mf * ms; // the muzzle's tip, with the same tip as the gun
    const mz = proj3(gx + F[0] * mh, gy + F[1] * mh, oz + mv);
    if (P.fire > 0 && mz) {
      const mx = mz[0],
        my = mz[1];
      if (P.tr) {
        HZ = HZ_VIEW; // where the round went, in the real view
        const q = proj3(P.tr.x, P.tr.y, P.tr.z);
        if (q) line(mx, my, q[0], q[1], GUN_TRACER);
      }
      // the flash: a hot core and spikes, beyond the muzzle, so the gun (nearer to you) hides what's behind it
      const r = (S.supp ? 2 + Math.random() * 2 : 6 + Math.random() * 4) * kick("flash") * RS,
        fpx = (x, y, c) => {
          const i = (y | 0) * W + (x | 0);
          if (x >= 0 && y >= 0 && x < W && y < H && !ZBUF[i]) FB[i] = c;
        };
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * 6.283 + Math.random() * 0.5,
          l = r * (k & 1 ? 0.6 : 1.2);
        for (let t = 0; t <= l; t += 0.7) fpx(mx + Math.cos(a) * t, my + Math.sin(a) * t * 0.8, 4);
      }
      for (let y = -r; y <= r; y++)
        for (let x = -r; x <= r; x++) {
          const d = Math.hypot(x, y);
          if (d <= r * 0.7) fpx(mx + x, my + y, d < r * 0.35 ? 12 : 4);
        }
    }
  }
  HZ = HZ_VIEW; // (put back after the gun)
  if (!TPV && P.mel > 0 && P.gun < 0.5) drawPunch(P.mel / 0.32);
  emit("viewmodel"); // systems draw what your hands do over the gun (bandaging, 15i)
  if (TPV && P.fire > 0 && P.gun > 0) {
    const hx = P.x + Math.cos(P.a) * 0.28 - Math.sin(P.a) * 0.03,
      hy = P.y + Math.sin(P.a) * 0.28 + Math.cos(P.a) * 0.03,
      q = proj3(hx, hy, P.cr > 0.5 ? 0.41 : 0.53);
    if (q) {
      for (let y = -3; y <= 3; y++)
        for (let x = -3; x <= 3; x++) {
          const d = Math.hypot(x, y);
          if (d < 3) px(q[0] + x, q[1] + y, d < 1.5 ? 12 : 4);
        }
      if (P.tr) {
        const e = proj3(P.tr.x, P.tr.y, P.tr.z);
        if (e) line(q[0], q[1], e[0], e[1], 4);
      }
    }
  }
  fxDraw(proj3, FV, true); // your casings, over the gun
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
  // armed charges close by: a blinking yellow marker toward each, at the edge of the view
  for (const c of CHARGES) {
    if (c.t < c.T || Math.hypot(c.x - P.x, c.y - P.y) > 5 || Math.sin(TIME * 18) < 0) continue;
    const a = Math.atan2(c.y - P.y, c.x - P.x) - ca,
      x0 = W / 2 + Math.sin(a) * 62,
      y0 = H / 2 - Math.cos(a) * 50;
    for (let k = -3; k <= 3; k++) {
      px(x0 + k, y0 - 3, 4);
      px(x0 + k, y0 + 3, 4);
      px(x0 - 3, y0 + k, 4);
      px(x0 + 3, y0 + k, 4);
    }
    px(x0, y0, 2);
  }
  if (P.hdT > 0) {
    const a = P.hd - ca,
      x0 = W / 2 + Math.sin(a) * 70,
      y0 = H / 2 - Math.cos(a) * 58;
    for (let y = -4; y <= 4; y++)
      for (let x = -4; x <= 4; x++) {
        if (Math.hypot(x, y) > 4) continue;
        if (BAY[((y & 3) << 2) | (x & 3)] < P.hdT) px(x0 + x, y0 + y, 2);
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
    if (dx * dx + dy * dy > (CUR.ceil > 1 ? 900 : 256)) continue;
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
// where a flat sprite stands on screen (its centre, width, top and height), or null if too close
function drawSprite(it) {
  const { spr, tY, tX } = it;
  if (tY < 0.15) return null;
  const scx = (W / 2) * (1 + tX / tY),
    unit = FV / tY,
    hh = it.h * unit * (it.sq || 1),
    ww = (it.h * unit * spr.w) / spr.h,
    floorY = HZ + (CHt - FHO(it.x, it.y)) * unit,
    top = floorY - hh - (it.z || 0) * unit;
  const x0 = Math.max(0, Math.ceil(scx - ww / 2)),
    x1 = Math.min(W, Math.ceil(scx + ww / 2)),
    s = tY * 0.24;
  for (let x = x0; x < x1; x++) {
    if (tY >= ZB[x]) continue;
    const tx = (((x - (scx - ww / 2)) / ww) * spr.w) | 0;
    if (tx < 0 || tx >= spr.w) continue;
    for (let y = Math.max(0, Math.ceil(top)); y < Math.min(H, Math.ceil(top + hh)); y++) {
      const ty = (((y - top) / hh) * spr.h) | 0;
      if (ty < 0 || ty >= spr.h) continue;
      const c = spr.d[ty * spr.w + tx];
      if (c === 255) continue;
      FB[y * W + x] = it.fl ? 12 : shade(c, s, x, y);
    }
  }
  return { scx, ww, top, hh, tY };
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
