// ===== gun makers, gun models and the sights view =====
// ===== makers: who built a gun decides its body, not just its colour =====
// station: the troopers' clean polymer (the gun as drawn). scav: welded together from scrap, with wood furniture, an
// open frame stock, cord wraps and a bare pipe barrel. corp: a sealed, smooth shell over the works, no stock, a glow
// seam. relic: old-deck steel and dark wood, blued metal, brass fittings, a long barrel (and a cylinder on handguns).
// Each runs inside gunModel on the raw voxels (v: get/put by gun coordinates) after the parts, before the wear.
const GRIP_Y = { pistol: 48, cannon: 47, smg: 50, rifle: 48, sniper: 46, scatter: 47, heavy: 46, smart: 47 }; // the grip's y
// wood grain: dark (relic) or reddish scrap wood (scav), streaks running along the gun
const woodAt = (x, y, z, dark) => {
  const gr = (y * 0.45 + Math.sin(z * 1.1 + x * 0.7) * 1.8) | 0;
  return gr % 5 === 0 ? (dark ? 1 : 2) : dark ? (gr % 4 ? 2 : 1) : gr % 6 === 2 ? 4 : 3;
};
// which part of the gun a voxel is in: stock (behind the grip), grip, fore (the handguard ahead of the magazine) or body
const gunRegion = (y, z, at, gy) =>
  y < gy - 3 && z >= 9
    ? "stock"
    : z < 13 && y >= gy - 6 && y <= gy + 12
      ? "grip"
      : y > at.mag + 12 && y < at.muz - 5 && z >= 12 && z <= at.bore + 5
        ? "fore"
        : "body";
const MAKERS = {
  station: () => {},
  scav: ({ v, k, at, gy, box }) => {
    const st = box(y => y < gy - 3, 9);
    v.each((x, y, z, c) => {
      const r = gunRegion(y, z, at, gy);
      if ((r === "stock" || r === "fore" || r === "grip") && (c === 15 || c === 14 || c === 8)) v.put(x, y, z, woodAt(x, y, z));
      // an open frame stock: the middle cut out
      if (st && r === "stock" && y > st.y0 + 4 && y < st.y1 - 3 && z > st.z0 + 3 && z < st.z1 - 3) v.put(x, y, z, 255);
    });
    // cord wraps round the handguard and stock
    const wrap = (y0, w) => {
      const b = box(y => y >= y0 && y < y0 + w, 9);
      if (b) for (let y = y0; y < y0 + w; y++) k.B(b.x0 - 1, b.x1 + 1, y, y, b.z0 - 1, b.z1 + 1, (y + b.z0) % 2 ? 1 : 0);
    };
    wrap(at.mag + 16, 3);
    wrap(Math.min(at.muz - 12, at.mag + 26), 2);
    if (st) wrap(gy - 8, 3);
    k.R(30, at.bore, 1.5, at.muz, Math.min(134, at.muz + 12), 14); // a bare pipe barrel
    k.B(29, 31, at.muz + 8, at.muz + 9, at.bore + 1, at.bore + 5, 13); // a filed-down sight post on it
    k.B(25, 35, at.side - 4, at.side + 4, 15, 16, 13); // a welded strap across the body
  },
  // clean white panels over a dark frame, a glow seam along the body, a flush muzzle cap: the shape stays its own
  corp: ({ v, k, at, gy }) => {
    v.each((x, y, z, c) => {
      if (c === 15) v.put(x, y, z, 13);
      else if (c === 14) v.put(x, y, z, z < at.bore - 2 ? 15 : 14);
    });
    k.B(25, 25, gy + 2, at.side + 10, at.bore - 3, at.bore - 3, 27);
    k.B(35, 35, gy + 2, at.side + 10, at.bore - 3, at.bore - 3, 27); // the glow seam
    k.R(30, at.bore, 2.6, at.muz - 1, at.muz + 1, 15); // a muzzle cap
  },
  relic: ({ v, k, at, gy, box }) => {
    v.each((x, y, z, c) => {
      const r = gunRegion(y, z, at, gy);
      if ((r === "stock" || r === "fore" || r === "grip") && (c === 15 || c === 8 || c === 14))
        v.put(x, y, z, woodAt(x, y, z, 1));
      else if (c === 15)
        v.put(x, y, z, 8); // blued steel
      else if (c >= 16) v.put(x, y, z, 4); // brass where the glow was
    });
    const st = box(y => y < gy - 3, 9);
    if (st)
      for (let y = st.y0; y < gy - 3; y++) {
        const lo = Math.round(8 + ((y - st.y0) / Math.max(1, gy - 3 - st.y0)) * 5); // a full wooden stock, deep at the butt
        k.B(27, 33, y, y, lo, Math.min(st.z1, 24), woodAt(30, y, lo, 1));
      }
    if (at.muz < 120) {
      k.R(30, at.bore - 5, 7, gy + 8, gy + 20, 13); // a revolving cylinder on handguns, fluted
      for (let a = 0; a < 6; a++) k.R(30 + Math.cos(a) * 6.5, at.bore - 5 + Math.sin(a) * 6.5, 1, gy + 10, gy + 18, 0);
    }
    k.R(30, at.bore, 1.8, at.muz, Math.min(134, at.muz + 18), 8); // a long barrel
    k.B(29, 31, Math.min(132, at.muz + 15), Math.min(133, at.muz + 16), at.bore + 1, at.bore + 5, 4); // a brass front sight
    if (st) k.B(29, 31, st.y0 + 8, st.y0 + 10, st.z0 - 2, st.z0, 0); // a sling loop
  },
};
// what a maker works with: the voxels by gun coordinates (y without YOFF), the kit, the anchors, and the bounds of a
// slice of the gun (box(test, zmin): the x, y and z extent of voxels whose y passes test and that sit at zmin or above)
function makerCtx(g, k, at, kind) {
  const X = 60,
    Y = 146,
    Z = 40,
    idx = (x, y, z) => (z * Y + y + YOFF) * X + x,
    v = {
      put: (x, y, z, c) => (g[idx(x, y, z)] = c),
      each: fn => {
        for (let z = 0; z < Z; z++)
          for (let y = -YOFF; y < Y - YOFF; y++)
            for (let x = 0; x < X; x++) {
              const c = g[idx(x, y, z)];
              if (c !== 255) fn(x, y, z, c);
            }
      },
    },
    box = (test, zmin) => {
      let b = null;
      v.each((x, y, z) => {
        if (z < zmin || !test(y)) return;
        b = b || { x0: x, x1: x, y0: y, y1: y, z0: z, z1: z };
        ((b.x0 = Math.min(b.x0, x)), (b.x1 = Math.max(b.x1, x)), (b.y0 = Math.min(b.y0, y)), (b.y1 = Math.max(b.y1, y)));
        ((b.z0 = Math.min(b.z0, z)), (b.z1 = Math.max(b.z1, z)));
      });
      return b;
    };
  return { v, k, at, gy: at.gy ?? GRIP_Y[kind] ?? 48, box };
}
// the gun in your hands: its parts (narrowed a little so aiming doesn't fill the view), worn, then your arms, and a
// suppressor on pistols. Everything sits YOFF further forward so the back of the gun is just behind your eye
const YOFF = 9;
// cut: the aiming copy, with everything behind the sight that stands above the sight line taken off (adsModel)
const gunModel = (lk = { skin: 4, suit: 9, acc: 4 }, supp, kind = "pistol", glow = 0, look = {}, cut = false) => {
  const m0 = {},
    m = prop(60, 146, 40, (set0, ell, g) => {
      const set = (x0, x1, y0, y1, ...r) => set0(x0, x1, y0 + YOFF, y1 + YOFF, ...r),
        slim = (x0, x1, y0, y1, ...r) => set(Math.round(30 + (x0 - 30) * 0.75), Math.round(30 + (x1 - 30) * 0.75), y0, y1, ...r),
        k = gunKit(slim),
        gn = GUNS[kind] || GUNS.pistol;
      if (look.body) gunBody(k, look.body);
      else gn(slim, k);
      const sY = look.body ? Math.min(k.at.muz, 116) : 95; // a can over the muzzle, kept inside the model
      if (supp && k.supp) k.supp(sY);
      for (const pn of look.parts || []) if (!look.body || SMALL_PARTS.includes(pn)) GUN_PARTS[pn](k, k.at, glow || 27);
      if (glow) for (let i = 0; i < g.length; i++) if (g[i] >= 16 && g[i] !== 255) g[i] = glow; // the variant's own glow
      if (look.maker) MAKERS[look.maker](makerCtx(g, gunKit(set), k.at, kind)); // un-narrowed kit
      gunWear(
        g,
        60,
        146,
        40,
        kind.length * 17 + glow + (look.parts || []).length * 5,
        (k.tape || []).map(([a, b]) => [a + YOFF, b + YOFF]),
      );
      if (look.paint != null && (!look.maker || look.maker === "station"))
        for (let i = 0; i < g.length; i++) if (g[i] === 15) g[i] = look.paint; // the body's colour
      // keep the aiming line clear: nothing stands in front of your eye between the back of the gun and the sight
      const { eye, eyeY, sy0 } = k.at;
      if (eyeY) set(29, 31, 0, eyeY - 1, Math.floor(eye - 1), Math.floor(eye), 255);
      if (cut && eyeY) {
        set(0, 59, 0, sy0 - 1, Math.ceil(eye + 0.5), 39, 255);
        set(27, 33, 0, sy0 - 1, Math.floor(eye - 1.5), 39, 255);
      }
      if (lk) gunArms(set, lk, k.lh); // no look: the gun alone (item previews, the chest)
      // where you look along when aiming, and the muzzle (forward of the model's centre, and up), for the flash
      m0.eye = k.at.eye ?? 27.4;
      m0.muzF = muzzleEnd(g, k.at.bore ?? BORE) - 73;
      m0.muzU = (k.at.bore ?? BORE) + 0.5;
    });
  m.s = 1 / 300;
  Object.assign(m, m0);
  m.args = [lk, supp, kind, glow, look];
  return m;
};
let GUNM = gunModel();
// the gun as you hold it up to aim: the same gun with nothing behind the sight above its line, built the first time you aim
function adsModel(m) {
  if (!m.adsM) {
    m.adsM = m.args ? gunModel(...m.args, true) : m;
    m.adsM.s = m.s; // the same size in your hands
  }
  return m.adsM;
}
