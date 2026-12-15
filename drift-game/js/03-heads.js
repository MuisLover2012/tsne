// ===== voxel people: heads, head gear, and wear and tear =====
// neck, head, face, hair, head gear and cybernetic modules
function voxHead(q) {
  const { put, set, ell, cap, paint, o, cx, cy, T, sk } = q;
  // neck, collar, head
  // the head is shaped voxel by voxel (a rounded block with a shaped chin) so faces stay clean at this resolution.
  // o.hs picks its size (0 small, 1 medium, 2 large), o.chin its jaw; the face is the front plane y=15
  const HS = o.hs ?? 1,
    FW = o.fw || 0,
    x0 = [9, 8, 7][HS] - FW,
    x1 = [14, 15, 16][HS] + FW,
    y0 = [9, 8, 7][HS],
    y1 = 15,
    HH = Math.min(11, [9, 10, 11][HS] + (o.hh || 0)),
    chin = o.chin || "round";
  const zc = Math.round(T(42)),
    inHead = (x, y, z) => {
      const k = z - zc;
      if (x < x0 || x > x1 || y < y0 || y > y1 || k < 0 || k > HH) return false;
      const ex = Math.min(x - x0, x1 - x),
        ey = Math.min(y - y0, y1 - y);
      if (ex + ey < (HS === 2 ? 2 : 1)) return false; // round the vertical edges
      if (k === HH - 1 && HS === 2 && ex + ey < 3) return false;
      if (k === HH) return x > x0 && x < x1 && y > y0 && y < y1; // crown
      const w = chin === "pointed" ? [3, 2, 1] : chin === "round" ? [2, 1, 0] : chin === "square" ? [1, 0, 0] : [1, 0, 0]; // how far each of the lowest rows is pulled in
      if (k <= 2 && w[k] && (x < x0 + w[k] || x > x1 - w[k])) return false;
      if (k <= 1 && y <= y0 + (chin === "pointed" ? 2 : 1)) return false;
      if (k === 2 && y === y0) return false;
      return true;
    };
  cap([cx, cy + 0.4, T(40.5)], [cx, cy + 0.8, zc + 1], 1.7, 1.6, sk); // neck
  ell(cx, cy + 0.3, T(41.6), 3, 2.7, 1, o.acc); // collar
  if (o.collar === "high") cap([cx, cy + 0.3, T(41)], [cx, cy + 0.6, zc + 0.5], 2.3, 2.1, o.acc); // a stiff high collar, closed up to the jaw
  if (o.helmet !== undefined) {
    for (let z = zc + 1; z <= Math.min(VZ - 1, zc + 11); z++)
      for (let y = 7; y <= 16; y++)
        for (let x = 7; x <= 16; x++) {
          const k = z - zc;
          if ((x === 7 || x === 16) && (y === 7 || y === 16)) continue;
          if (k === 11 && (x === 7 || x === 16 || y === 7 || y === 16)) continue;
          put(x, y, z, o.helmet);
        }
    for (let x = 8; x <= 15; x++) for (let z = zc + 4; z <= zc + 6; z++) put(x, 16, z, o.visor);
    for (let x = 8; x <= 15; x++) put(x, 16, zc + 3, 15);
  } else {
    for (let z = zc; z <= zc + HH; z++)
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inHead(x, y, z)) put(x, y, z, sk);
    if (chin === "strong")
      for (let x = 10; x <= 13; x++) {
        put(x, 16, zc, sk);
        put(x, 16, zc + 1, sk);
      } // a jaw that juts out
    const eK = Math.round((HH + 1) * 0.47) + (o.eh || 0),
      EA = o.ears ?? 1;
    for (const x of [x0 - 1, x1 + 1]) {
      put(x, 11, zc + eK - 1, sk);
      if (EA > 0) {
        put(x, 12, zc + eK - 1, sk);
        put(x, 11, zc + eK, sk);
      }
      if (EA > 1) {
        put(x, 12, zc + eK, sk);
        put(x, 11, zc + eK + 1, sk);
        put(x, 11, zc + eK - 2, sk);
      }
    } // ears
    const h = o.hair,
      st = o.style,
      hairAt = f => {
        for (let z = zc; z <= zc + HH; z++)
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inHead(x, y, z) && f(x, y, z - zc)) put(x, y, z, h);
      };
    const cover = () =>
      hairAt((x, y, k) => k >= HH - 1 || (y <= y0 + 2 && k >= 3) || ((x === x0 || x === x1) && y <= y0 + 4 && k >= HH - 4)); // crown, back, above the ears
    const volume = () => {
      set(x0 + 1, x1 - 1, y0 + 1, y1 - 1, zc + HH + 1, zc + HH + 1, h);
      set(x0 + 1, x1 - 1, y0 - 1, y0 - 1, zc + 4, zc + HH, h);
    };
    if (st === "crest") {
      hairAt((x, y, k) => k >= HH - 2 && (x === 11 || x === 12));
      set(11, 12, y0 + 1, y1 - 1, zc + HH + 1, zc + HH + 1, h);
    } else if (st === "mohawk") {
      hairAt((x, y, k) => k >= HH - 3 && (x === 11 || x === 12));
      for (let y = y0; y <= y1 - 1; y++) {
        const t = 2 + (((y - y0) >> 1) % 2);
        set(11, 12, y, y, zc + HH + 1, zc + HH + t, h);
      }
    } else if (st === "buzz") hairAt((x, y, k) => k >= HH - 1 || (y <= y0 + 2 && k >= 4));
    else if (st === "afro") {
      cover();
      ell(
        cx,
        cy - 1,
        zc + HH - 2,
        (x1 - x0) / 2 + 3.4,
        (y1 - y0) / 2 + 3,
        5.6,
        h,
        (x, y, z) => y < y1 - 1.5 || z > zc + HH - 1.5,
      );
    } else if (st === "monk")
      hairAt((x, y, k) => k >= 4 && k <= HH - 4 && (((x <= x0 + 1 || x >= x1 - 1) && y <= y1 - 4) || y <= y0 + 1)); // bald on top, a fringe round the sides and back
    else if (st !== "bald") {
      cover();
      volume();
      if (st === "long") {
        set(x0, x1, y0 - 2, y0 - 1, T(36), zc + HH - 1, h);
        set(x0 - 1, x0 - 1, y0 + 1, y1 - 2, zc + 1, zc + HH - 1, h);
        set(x1 + 1, x1 + 1, y0 + 1, y1 - 2, zc + 1, zc + HH - 1, h);
      }
      if (st === "bun") set(10, 13, y0 - 4, y0 - 2, zc + HH - 3, zc + HH, h);
      if (st === "ponytail") {
        set(10, 13, y0 - 2, y0 - 1, zc + HH - 4, zc + HH - 1, h);
        cap([cx, y0 - 1.5, zc + HH - 3], [cx, y0 - 3.5, zc - 5], 1.4, 0.9, h);
      }
      if (st === "fringe") for (let x = x0; x <= x1 - 2; x++) for (let k = HH - 2; k <= HH - 1; k++) put(x, y1, zc + k, h);
    } // bangs swept to one side
    if (o.beard != null && o.bst === "goatee") {
      for (let x = 10; x <= 13; x++) {
        put(x, 15, zc, o.beard);
        put(x, 15, zc + 1, o.beard);
      }
      put(11, 16, zc, o.beard);
      put(12, 16, zc, o.beard);
    } else if (o.beard != null && o.bst === "stubble") hairAt((x, y, k) => k <= 1 && y >= y1 - 2 && (x + k) % 2 === 0);
    else if (o.beard != null) {
      hairAt((x, y, k) => k <= 2 && y >= y1 - 3);
      for (const x of [x0, x1])
        for (let z = zc + 2; z <= zc + eK; z++) for (let y = 11; y <= 13; y++) if (inHead(x, y, z)) put(x, y, z, o.beard);
      if (chin === "strong")
        for (let x = 10; x <= 13; x++) {
          put(x, 16, zc, o.beard);
          put(x, 16, zc + 1, o.beard);
        }
    }
    // face on the front plane: eyes, brows, a nose that sticks out, a small mouth
    const ex = o.ew ? [9, 14] : [10, 13],
      ec = o.eye ?? 0,
      glow = { cyan: [27, o.eye ?? 0], red: [18, o.eye ?? 0], both: [27, 27], green: [21, 21], amber: [20, 20] }[o.imp];
    // the face can act (q.face, 03b-rig): eyes shut or glancing aside, brows up, drawn down in the middle (angry) or
    // up in the middle (worried), the mouth open, wide, smiling or turned down
    const F = q.face || {},
      gz = F.gaze || 0,
      lid = F.eyes === "shut" ? GRIME[sk] : null;
    put(ex[0] + gz, 15, zc + eK, lid ?? (glow ? glow[1] : ec));
    put(ex[1] + gz, 15, zc + eK, lid ?? (glow ? glow[0] : ec));
    const bc = h,
      bz = { up: [1, 1], angry: [1, 0], worried: [0, 1] }[F.brow] || [0, 0]; // how far the outer and inner ends lift
    if (o.brow !== "none")
      [ex[0] - 1, ex[0], ex[1], ex[1] + 1].forEach((x, i) => {
        const z = zc + eK + 1 + bz[i === 0 || i === 3 ? 0 : 1];
        put(x, 15, z, bc);
        if (o.brow === "thick") put(x, 16, z, bc);
      });
    const NS = o.nose ?? 1;
    if (NS > 0) {
      put(11, 16, zc + eK - 1, sk);
      put(12, 16, zc + eK - 1, sk);
    }
    if (NS > 1) {
      put(11, 16, zc + eK - 2, sk);
      put(12, 16, zc + eK - 2, sk);
      put(11, 17, zc + eK - 2, sk);
      put(12, 17, zc + eK - 2, sk);
    }
    const m0 = o.mw ? 10 : 11,
      m1 = o.mw ? 13 : 12,
      mc = o.mouth ?? GRIME[sk];
    for (let x = m0; x <= m1; x++) put(x, 15, zc + 2, F.mouth === "open" || F.mouth === "wide" ? 0 : mc); // a set mouth, a shade darker than the skin
    if (F.mouth === "wide") for (let x = m0; x <= m1; x++) put(x, 15, zc + 1, 0);
    if (F.mouth === "smile" || F.mouth === "frown")
      for (const x of [m0 - 1, m1 + 1]) put(x, 15, zc + (F.mouth === "smile" ? 3 : 1), mc);
    if (o.mark === "scar") {
      put(ex[1], 15, zc + eK - 1, 2);
      put(ex[1] + 1, 15, zc + eK - 2, 2);
      put(ex[1], 15, zc + eK - 3, 2);
      put(ex[1], 15, zc + eK + 2, 2);
    } else if (o.mark === "tattoo")
      for (const [x, k] of [
        [ex[0] - 1, eK - 1],
        [ex[0] - 1, eK - 2],
        [ex[0], eK - 3],
        [ex[0] - 1, eK + 2],
      ])
        put(x, 15, zc + k, o.acc);
    else if (o.mark === "plate") {
      for (let k = eK - 3; k <= eK + 1; k++) {
        put(x1, 15, zc + k, 14);
        put(x1, 14, zc + k, 14);
      }
      put(x1, 16, zc + eK - 1, 27);
      put(x1 + 1, 13, zc + eK, 14);
    }
    headGear(o, { put, inHead, x0, x1, y0, y1, HH, zc, eK, ex });
  }
  // the rest of your modules: a lit port at the temple, a copper-and-iron ridge down the spine, plates on the neck, an amber pulse in the chest
  if (o.cy) {
    const C = o.cy;
    if (C.brain && o.helmet === undefined) {
      for (const x of [x0, x1]) {
        put(x, 11, zc + 6, 20);
        put(x, 12, zc + 6, 3);
        put(x, 11, zc + 7, 14);
        put(x, 10, zc + 5, 14);
      }
    }
    if (C.spine && !o.pack) for (let z = T(28); z <= T(41); z++) put(11 + (z & 1), 3, z, z % 3 ? (z & 1 ? 14 : 3) : 20);
    if (C.skin) {
      cap([cx, cy + 0.4, T(40.5)], [cx, cy + 0.8, zc + 1], 1.8, 1.7, 14);
      for (const z of [T(34), T(31)]) for (const x of [7, 16]) paint(x, z, 3);
    }
    if (C.heart) {
      paint(12, T(38), 20);
      paint(13, T(38), 20);
      paint(12, T(37), 19);
      paint(13, T(37), 20);
    }
  }
}
// what covers a head against the dust and the bad air (all optional, from the person's wear):
// hood (a cloth shell over the head and shoulders), mask "wrap" (a scarf over nose and mouth) or "breather" (a filter
// snout with two side cans), goggles (a strap and two lenses over the eyes; goggleGlow lights them)
function headGear(o, h) {
  const { put, inHead, x0, x1, y0, y1, HH, zc, eK, ex } = h,
    shell = (x, y, z) =>
      !inHead(x, y, z) &&
      (inHead(x + 1, y, z) || inHead(x - 1, y, z) || inHead(x, y + 1, z) || inHead(x, y - 1, z) || inHead(x, y, z - 1));
  if (o.cowl !== undefined) {
    // a deep cowl: a thick shell standing well off the head, peaked at the crown and reaching past the face, so the
    // face sits far back in it, in shadow (painted dark, one eye catching the light); it falls in folds to the shoulders
    const mx = (x0 + x1) / 2,
      my = (y0 + y1) / 2 + 1.2,
      mz = zc + HH / 2 + 0.6,
      rx = (x1 - x0) / 2 + 2.7,
      ry = (y1 - y0) / 2 + 3.6,
      rz = HH / 2 + 2.6;
    for (let z = zc - 4; z <= zc + HH + 4; z++)
      for (let y = y0 - 4; y <= y1 + 4; y++)
        for (let x = x0 - 4; x <= x1 + 4; x++) {
          const dx = (x + 0.5 - mx) / rx,
            dy = (y + 0.5 - my) / ry,
            dz = (z + 0.5 - mz) / (z > mz ? rz + (1 - Math.abs(dx)) * 1.6 : rz + 1.5),
            d = dx * dx + dy * dy + dz * dz,
            gap = (w, top) => y > y1 - 2 && Math.abs(x + 0.5 - mx) < w - Math.max(0, z - top) && z > zc - 3 && z < top + 3,
            open = gap((x1 - x0) / 2 + 0.6, zc + HH - 3),
            rim = gap((x1 - x0) / 2 + 1.8, zc + HH - 2); // the opening's edge, where the cloth catches the light
          if (d <= 1 && d > 0.6 && !open && !inHead(x, y, z))
            put(x, y, z, rim && y > y1 ? 14 : (x + y + z) % 4 === 0 && z < zc + 1 ? GRIME[o.cowl] : o.cowl);
        }
    for (let z = zc; z <= zc + HH; z++)
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if (inHead(x, y1, z)) put(x, y1, z, 0);
        put(x, y1 + 1, z, 255);
        put(x, y1 + 2, z, 255);
      }
    put(ex[1], y1, zc + eK, 12); // one eye in the dark, catching the light
    if (o.clasp !== undefined) for (const x of [11, 12]) put(x, y1 + 2, zc - 3, o.clasp); // a clasp at the throat: someone of standing
  } else if (o.hood !== undefined) {
    for (let z = zc + 2; z <= zc + HH + 1; z++)
      for (let y = y0 - 1; y <= y1; y++)
        for (let x = x0 - 1; x <= x1 + 1; x++) if (shell(x, y, z) && (y < y1 - 1 || z >= zc + HH)) put(x, y, z, o.hood);
    for (let x = x0; x <= x1; x++) put(x, y1 + 1, zc + HH, o.hood); // the brim, shading the eyes
    for (let z = zc - 2; z <= zc + 1; z++)
      for (let x = x0 - 2; x <= x1 + 2; x++)
        for (let y = y0 - 2; y <= y1 - 2; y++) if (z === zc - 2 || shell(x, y, z)) put(x, y, z, o.hood); // falls onto the shoulders
  }
  const mc = o.maskc ?? 15;
  if (o.mask === "wrap") {
    for (let z = zc - 1; z < zc + eK - 1; z++)
      for (let y = y0; y <= y1 + 1; y++)
        for (let x = x0 - 1; x <= x1 + 1; x++) if (inHead(x, y, z) ? y === y1 : shell(x, y, z)) put(x, y, z, mc);
    for (let x = x0 + 1; x < x1; x++) put(x, y1 + 1, zc + 1, mc); // folds
    for (let z = zc - 3; z <= zc; z++) put(x1 - 1, y0 - 1 - (z < zc - 1), z, mc); // the knot's loose ends at the back
  } else if (o.mask === "breather") {
    for (let z = zc; z <= zc + eK - 2; z++)
      for (let x = 10; x <= 13; x++)
        for (let y = y1 + 1; y <= y1 + 2; y++) put(x, y, z, z === zc + 1 && y === y1 + 2 && x & 1 ? 0 : mc);
    for (const x of [9, 14])
      for (let z = zc; z <= zc + 1; z++) {
        put(x, y1 + 1, z, 14);
        put(x + (x < 12 ? -1 : 1), y1, z, 14);
      } // filter cans
    for (let x = x0; x <= x1; x++) put(x, y1, zc + eK - 2, mc);
  }
  if (o.goggles !== undefined) {
    for (let z = zc + eK; z <= zc + eK + 1; z++)
      for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if (shell(x, y, z)) put(x, y, z, o.goggles);
    for (const x of [ex[0], ex[1]])
      for (const dx of [0, x < 12 ? -1 : 1]) {
        put(x + dx, y1 + 1, zc + eK, o.goggleGlow ?? 0);
        put(x + dx, y1 + 1, zc + eK + 1, 14);
      }
  }
}
// the colour each one goes when it's dirty: one small step darker, never to black
const GRIME = [0, 0, 1, 2, 3, 6, 7, 15, 0, 8, 9, 10, 13, 14, 15, 8];
// grime: scuffs and dirt over everything a person wears, heavier towards the boots, so nothing looks freshly made
function wearAndTear(g, o) {
  if (o.clean) return;
  const seed = (o.suit ?? 0) * 31 + (o.skin ?? 0) * 7 + (o.acc ?? 0);
  for (let z = 0; z < VZ; z++)
    for (let y = -GPY; y < VY + GPY; y++)
      for (let x = -GPX; x < VX + GPX; x++) {
        const i = vi(x, y, z),
          c = g[i];
        if (c >= 16 || c === o.skin) continue; // empty, glowing, or skin
        const r =
            (Math.imul(
              ((x >> 1) * 73856093) ^ ((y >> 1) * 19349663) ^ (((z + (x & 1)) >> 1) * 83492791) ^ (seed * 2654435761),
              1597334677,
            ) >>>
              8) /
            16777216,
          dirt = 0.1 + Math.max(0, (18 - z) / 18) * 0.3;
        if (r < dirt) g[i] = GRIME[c];
      }
}
