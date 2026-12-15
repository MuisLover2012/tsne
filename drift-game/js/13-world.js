// ===== drawing the place: floors and ceilings, floor heights, doors and walls =====
// floors and ceilings, row by row: tiled textures lit by the lightmap, with parallax depth up close; far-overhead ceilings in tall places
// the floors and ceilings in the rows the walls left open (rx0..rx1, ry0..ry1: the rays at the screen's left and right edges)
function drawFloors(CE, FK, rx0, ry0, rx1, ry1) {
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
      TV = 64;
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
      const li = (fx * lr) | 0,
        lj = (fy * lr) | 0;
      let v = s0,
        c = tcf && tcf[t] > bay[bi] * 255 ? tca[t] : tcc[t];
      if (li >= 0 && lj >= 0 && li < lmw && lj < lmh) v -= lm[lj * lmw + li] * LK * gain;
      if (v < 0.85) v = 0.85 + (v - 0.85) * 0.3;
      v += tss[t] * relief + (dep && (dep - 0.45) * plxao);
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
  const h = FHV[j * MW + i];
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
    own = FHV[Math.min(MH - 1, Math.max(0, y | 0)) * MW + Math.min(MW - 1, Math.max(0, x | 0))];
  return (
    (fhCell(ix, iy, own) * (1 - fx) + fhCell(ix + 1, iy, own) * fx) * (1 - fy) +
    (fhCell(ix, iy + 1, own) * (1 - fx) + fhCell(ix + 1, iy + 1, own) * fx) * fy
  );
}
// how far above your floor the floor under (x, y) is (0 when floors are flat): added to the height of anything standing there
const FHO = (x, y) => (FHV ? fhAt(x, y) - PF : 0);
// one column's floor of one cell, from where the ray enters it (p0) to where it leaves (p1), at height hr above your floor:
// fills the screen rows between the two edges that nothing nearer has taken, lit as drawFloors lights (no parallax)
function floorSpan(x, rdx, rdy, p0, p1, hr, dk) {
  const hh = CHt - hr;
  if (hh <= 0.02) return; // a floor above your eyes cannot be seen from here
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
    const rd = k / (y - HZ),
      fx = CX + rd * rdx,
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
    let c = tf && tf[t] > BAY[bi] * 255 ? R.a[ri][t] : R.c[ri][t],
      v = AMB + rd * FFK + DARK - MUZ * Math.max(0, 1 - rd / 3) * 1.3 + dk;
    if (li >= 0 && lj >= 0 && li < LMW && lj < LMH) v -= LM[lj * LMW + li] * lk * LGAIN;
    if (v < 0.85) v = 0.85 + (v - 0.85) * 0.3;
    v += R.s[ri][t] * RELIEF;
    let e = 16;
    if (c >= 16) {
      c -= 16;
      v *= 0.3;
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
// what a ray meets in a framed door's cell (13-world drawWalls frameDoor), nearest first: kinds DHK, where it enters each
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
const LOD_PX = [32, 16];
// floors and ceilings (drawFloors, planeSpan) pick a copy along x and along y apart (04-surfaces ripMaps): the 64 while one
// pixel spans under FLOOR_TPX of a cell that way, the 32 under twice that, the 16 under four times, else the 8. Nearer
// than 2.6 cells the 64 always (it carries the parallax). FLJ: each pixel's spans are scaled by up to half a size up or
// down, a fixed pattern on the screen, so where the size changes is a soft dithered band, not a hard ring that moves with you
const FLOOR_TPX = 1 / 64,
  FLJ = BAY.map((_, i) => 2 ** (BAY[(i * 7 + 3) & 15] - 0.5));
// the walls, doors and floor-height edges, one screen column at a time (CE the ceiling over your eye, FK the fog)
function drawWalls(CE, FK) {
  FFK = FK;
  const LZ = CUR.litz || 3; // how far up a wall its lamps' light reaches (level key `litz`, default 3 storeys)
  const MAXG = MW + MH; // a ray crosses at most this many cells before the map's edge ends it: no column stops in mid-air
  GLOSS = FHV ? 0 : (CUR.gloss ?? 0.3); // (no mirror floor where floors have heights)
  const FLO = FHV ? CUR.fhz - PF : 0; // the lowest a wall runs down to, relative to your floor
  COVER.fill(0);
  if (CUR.view) viewFrame();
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
    let side = 0,
      first = true,
      clip = H,
      hc = CHV ? CHV[my * MW + mx] - PF : CE, // the ceiling over the cell the ray is in (per-area `ceils`), and where it entered it
      pc = 0,
      hp = FHV ? FHV[my * MW + mx] - PF || 0 : 0, // floor mode: the height of the cell the ray is in (relative to your floor), and where it entered it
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
      // the texture's size by how many pixels a storey takes (fewer on a wall seen at a slant): 64 near, 32, then the
      // averaged 16 and 8 copies far off, so far walls stay calm instead of shimmering
      const hi = lh > 58,
        ef = lh * Math.sqrt(Math.abs(side === 0 ? rdx : rdy) / Math.hypot(rdx, rdy)),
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
        lm = lmAt(hx, hy) * 1.4 * LGAIN,
        sb = AMB + perp * FK + (side ? 0.35 : 0) + DARK - MUZ * Math.max(0, 1 - perp / 3) * 1.3,
        iz = 1 / perp,
        zo = z0 - zt, // where the texture starts, under the wall's foot (the wall of a hall runs down to the shaft's floor)
        zw = zt + PF, // the height of the texture's start in the level: a world-aligned texture (`wa`) counts its storeys from 0
        z1e = zo ? z1 - zt : z1,
        dir = side === 0 ? sx : sy;
      let fl = -1e9, // (a wall reaching down into a shaft starts below storey -1)
        tex = null,
        tc = null,
        ts = null;
      for (let y = y0; y < y1; y++) {
        if (COLM[y]) continue;
        COLM[y] = 1;
        COVER[y * W + x] = 1;
        const zf = (bot - y) / lh + zo;
        const f = zf | 0;
        let fr = zf - f;
        if (f !== fl) {
          fl = f;
          tex =
            t === "#"
              ? wallTex(mx, my, side, f > 0 ? -dir : dir) // a different panel above the first storey
              : (t === "D" && CUR.dtex[my * MW + mx]) || WTEX[t] || WTEX["#"];
          if (f > 0 && tex.up) tex = tex.up; // a wall with its own upper storeys (the window glass)
          const wr = WEAR[my * MW + mx]; // its storey counts from the floor of the cell the ray came from (04g-grime wallGrime)
          if (wr) tex = wornTex(tex, wr, side * 2 + (dir > 0 ? 1 : 0), f + Math.floor(zt - hp + 0.01));
          tc = tex.mc[lv];
          ts = tex.ms[lv];
        }
        if (tex.wa) fr = zf + zw - Math.floor(zf + zw);
        let ti = ((((1 - fr) * TZ) | 0) & TM) * TZ + tx,
          dep = 0;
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
        }
        const c = tc[ti];
        ZBUF[y * W + x] = iz;
        if (c === 255) {
          FB[y * W + x] = CUR.view ? viewPixel(x, y, rdx, rdy) : 0; // clear glass shows the level's view (13q-window)
          if (CUR.view) VIEWZ[y * W + x] = iz;
          continue;
        }
        const ao = zf < 0.14 ? (zf >= 0 ? (0.14 - zf) * 7 : 0) : z1e - zf < 0.08 && zo <= 0 ? (0.08 - (z1e - zf)) * 6 : 0; // (none under a texture hung from its top)
        FB[y * W + x] = shade(c, KNEE(sb - (zf < LZ ? lm : 0) + ao) + ts[ti] * RELIEF + (dep && (dep - 0.45) * PLXAO), x, y);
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
        const d = k / (HZ - y),
          wx = CX + rdx * d,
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
          if (p > perp) seg(k === DHK.over && !onU ? "#" : ft, p, tw, z0, z1);
          if (z0 > CHt) under(p, Math.min(DH_O[i], DH_END), z0, mx, my);
        }
      }
      return false;
    };
    let g0 = 0;
    if (CUR.dframe && MAP[my] && MAP[my][mx] === "D") {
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
      const perp = side === 0 ? sdx - ddx : sdy - ddy;
      if (FHV) {
        floorSpan(x, rdx, rdy, pe, perp, hp, vdk);
        pe = perp;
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
        hn = FHV ? FHV[my * MW + mx] - PF : 0;
      if (FHV) vdk = CUR.nowalk && CUR.nowalk[my * MW + mx] ? 0.5 : 0;
      if (t === "." || t === "D") {
        if (FHV) face(perp, hn);
        if (CHV) soffit(perp, CHV[my * MW + mx] - PF);
      }
      if (t === ".") continue;
      let wx = side === 0 ? CY + perp * rdy : CX + perp * rdx;
      wx -= Math.floor(wx);
      const h = hc;
      if (t === "D" && CUR.dframe) {
        if (frameDoor(DOORS[my * MW + mx], perp, Math.min(sdx, sdy), hn, h)) break;
        continue;
      }
      if (t === "D") {
        const d = DOORS[my * MW + mx];
        if (wx < d.open) {
          if (h > hn + 1) seg("#", perp, wx, hn + 1, h); // the wall above the door
          continue;
        }
        wx -= d.open;
      }
      if (first) {
        ZB[x] = perp;
        first = false;
      }
      if (t === "D" && h > hn + 1) {
        // a door is one cell high; the wall above it is plain wall
        seg(t, perp, wx, hn, hn + 1);
        seg("#", perp, wx + (DOORS[my * MW + mx].open || 0), hn + 1, h);
      } else seg(t, perp, wx, FHV && t !== "D" ? FLO : hn, h, hp);
      if (h >= hc) break;
    }
    // depth for what the walls didn't cover: the floor and ceiling take the nearest wall's
    const zf0 = 1 / ZB[x];
    for (let y = 0; y < H; y++) if (!COLM[y]) ZBUF[y * W + x] = zf0;
    ZBV[x] = ZB[x];
  }
}
// weapon viewmodel: a voxel pistol in the world, lit by the room and the muzzle flash, drawn over everything
// looking through a scope: a gun with a strong zoom (the marksman's), aimed nearly all the way in
const scoped = () => stat("zoom", 0.6) > 1.5 && P.ads > 0.85 && P.gun >= 1 && !TPV;
