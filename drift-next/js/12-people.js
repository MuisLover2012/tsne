// ===== people: bodies of box limbs on real bones, how they stand, walk, sit, reach and look. Metres; a body's own frame is x left, y up, z forward =====
const PEOPLE = [];
// bone lengths of a 1.75 m body; a person of another height has all of them times `k`
const BONE = { hipX: 0.095, hip: 0.918, thigh: 0.42, shin: 0.42, ankle: 0.085, ball: 0.12, waist: 0.12, chest: 0.33, shoulderX: 0.228, neck: 0.425, upper: 0.29, fore: 0.27 }; // prettier-ignore
// where on a hand the contact is, [along the fingers, out of the palm]: flat palm, knuckles of a fist, finger tips, a thing held
const HAND = 0.8; // how big hands are built; the grips below and the holds (13) are measured on hands this size
const GRIP = { palm: [0.056, 0.0152], fist: [0.056, 0.045], pinch: [0.1, 0.024], needle: [0.136, 0.024], hold: [0.06, 0.0336] };
const CURLS = [0.05, 0.35, 0.65, 1];
const SKINS = { 2: "70483a", 3: "a4694c", 4: "d6a07c", 12: "e2c4b0", 13: "ad978e" };
const rgbHex = h => [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16) / 255);
// a palette colour lighter or darker
const tone = (c, f) => (typeof c === "number" ? PAL[c] : c).map(v => Math.min(1, v * f));

// ---------- small vector work, everything written into arrays made once ----------
// (vectors are typed, and lengths are worked out by hand: a plain array and Math.hypot make new numbers on the heap every frame)
const v3 = (x = 0, y = 0, z = 0) => {
  const o = new Float64Array(3);
  o[0] = x;
  o[1] = y;
  o[2] = z;
  return o;
};
const len2 = (x, y) => Math.sqrt(x * x + y * y),
  len3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
const vset = (o, x, y, z) => ((o[0] = x), (o[1] = y), (o[2] = z), o);
const vcopy = (o, a) => vset(o, a[0], a[1], a[2]);
const vadd = (o, a, b, s = 1) => vset(o, a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s);
const vmix = (o, a, b, t) => vset(o, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vcross = (o, a, b) => vset(o, a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]);
function vunit(o) {
  const l = len3(o[0], o[1], o[2]) || 1;
  return vset(o, o[0] / l, o[1] / l, o[2] / l);
}
const vdist = (a, b) => len3(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
// a frame: where its zero is and which ways its x, y and z point
const newFrame = () => ({ p: v3(), x: v3(1, 0, 0), y: v3(0, 1, 0), z: v3(0, 0, 1) });
// a point given in frame F, in the world
function toWorld(o, F, x, y, z) {
  return vset(o, F.p[0] + F.x[0] * x + F.y[0] * y + F.z[0] * z, F.p[1] + F.x[1] * x + F.y[1] * y + F.z[1] * z, F.p[2] + F.x[2] * x + F.y[2] * y + F.z[2] * z); // prettier-ignore
}
// a direction given in frame F, in the world
function dirWorld(o, F, x, y, z) {
  return vset(o, F.x[0] * x + F.y[0] * y + F.z[0] * z, F.x[1] * x + F.y[1] * y + F.z[1] * z, F.x[2] * x + F.y[2] * y + F.z[2] * z); // prettier-ignore
}
// a world direction as frame F sees it
const dirLocal = (o, F, x, y, z) => vset(o, x * F.x[0] + y * F.x[1] + z * F.x[2], x * F.y[0] + y * F.y[1] + z * F.y[2], x * F.z[0] + y * F.z[1] + z * F.z[2]); // prettier-ignore
const toLocal = (o, F, w) => dirLocal(o, F, w[0] - F.p[0], w[1] - F.p[1], w[2] - F.p[2]);
// Posing passes its numbers in `IN` and its vectors as they are: a number handed to a function that the browser has not folded in
// is put on the heap, and a pose makes hundreds of them
const IN = new Float64Array(6);
// the point IN (x, y, z) of frame F, in the world
function atIn(o, F) {
  pointOf(o, F, IN);
}
// the direction IN of frame F, in the world
function alongIn(o, F) {
  turnOf(o, F, IN);
}
// a point v of frame F, in the world
function pointOf(o, F, v) {
  const x = v[0],
    y = v[1],
    z = v[2];
  o[0] = F.p[0] + F.x[0] * x + F.y[0] * y + F.z[0] * z;
  o[1] = F.p[1] + F.x[1] * x + F.y[1] * y + F.z[1] * z;
  o[2] = F.p[2] + F.x[2] * x + F.y[2] * y + F.z[2] * z;
}
// a direction v of frame F, in the world
function turnOf(o, F, v) {
  const x = v[0],
    y = v[1],
    z = v[2];
  o[0] = F.x[0] * x + F.y[0] * y + F.z[0] * z;
  o[1] = F.x[1] * x + F.y[1] * y + F.z[1] * z;
  o[2] = F.x[2] * x + F.y[2] * y + F.z[2] * z;
}
// a world direction v as frame F sees it
function seenBy(o, F, v) {
  const x = v[0],
    y = v[1],
    z = v[2];
  o[0] = x * F.x[0] + y * F.x[1] + z * F.x[2];
  o[1] = x * F.y[0] + y * F.y[1] + z * F.y[2];
  o[2] = x * F.z[0] + y * F.z[1] + z * F.z[2];
}
// a child frame of P at IN[0..2], turned by IN[3..5]: pitch (top forward), yaw (to the left), roll (roll first)
function childOf(F, P) {
  pointOf(F.p, P, IN);
  const pitch = IN[3],
    yaw = IN[4],
    roll = IN[5];
  const X = F.x,
    Y = F.y,
    Z = F.z,
    PX = P.x,
    PY = P.y,
    PZ = P.z,
    cr = Math.cos(roll),
    sr = Math.sin(roll),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch),
    cw = Math.cos(yaw),
    sw = Math.sin(yaw);
  const xx = cr * cw + sr * sp * sw,
    xy = sr * cp,
    xz = -cr * sw + sr * sp * cw,
    yx = -sr * cw + cr * sp * sw,
    yy = cr * cp,
    yz = sr * sw + cr * sp * cw,
    zx = cp * sw,
    zy = -sp,
    zz = cp * cw;
  // (written out, so no number is handed on: see frameBone)
  X[0] = PX[0] * xx + PY[0] * xy + PZ[0] * xz;
  X[1] = PX[1] * xx + PY[1] * xy + PZ[1] * xz;
  X[2] = PX[2] * xx + PY[2] * xy + PZ[2] * xz;
  Y[0] = PX[0] * yx + PY[0] * yy + PZ[0] * yz;
  Y[1] = PX[1] * yx + PY[1] * yy + PZ[1] * yz;
  Y[2] = PX[2] * yx + PY[2] * yy + PZ[2] * yz;
  Z[0] = PX[0] * zx + PY[0] * zy + PZ[0] * zz;
  Z[1] = PX[1] * zx + PY[1] * zy + PZ[1] * zz;
  Z[2] = PX[2] * zx + PY[2] * zy + PZ[2] * zz;
  return F;
}
const AIM = v3();
// a bone's frame: zero at `from`, its -y towards `to`, its z as near `front` as that allows
// (this and reach2 are written out number by number: posing calls them for every limb, and nothing here goes on the heap)
function frameBone(F, from, to, front) {
  const o = F.p,
    Y = F.y,
    Z = F.z,
    X = F.x;
  o[0] = from[0];
  o[1] = from[1];
  o[2] = from[2];
  let yx = from[0] - to[0],
    yy = from[1] - to[1],
    yz = from[2] - to[2];
  const l = Math.sqrt(yx * yx + yy * yy + yz * yz) || 1;
  ((yx /= l), (yy /= l), (yz /= l));
  const d = front[0] * yx + front[1] * yy + front[2] * yz;
  let zx = front[0] - yx * d,
    zy = front[1] - yy * d,
    zz = front[2] - yz * d;
  if (zx * zx + zy * zy + zz * zz < 1e-8) ((zx = yy), (zy = -yx), (zz = 0));
  const m = Math.sqrt(zx * zx + zy * zy + zz * zz) || 1;
  ((zx /= m), (zy /= m), (zz /= m));
  Y[0] = yx;
  Y[1] = yy;
  Y[2] = yz;
  Z[0] = zx;
  Z[1] = zy;
  Z[2] = zz;
  X[0] = yy * zz - yz * zy;
  X[1] = yz * zx - yx * zz;
  X[2] = yx * zy - yy * zx;
  return F;
}
// two bones a and b from S towards T, the joint bending towards `pole`: writes the joint and where the second bone ends. The bones never stretch
function reach2(S, T, bones, pole, joint, end) {
  const a = bones[0],
    b = bones[1];
  let ux = T[0] - S[0],
    uy = T[1] - S[1],
    uz = T[2] - S[2];
  const l = Math.sqrt(ux * ux + uy * uy + uz * uz),
    min = Math.abs(a - b) + 0.03,
    max = a + b - 0.0005,
    d = l < min ? min : l > max ? max : l;
  ((ux /= l || 1), (uy /= l || 1), (uz /= l || 1));
  const q = pole[0] * ux + pole[1] * uy + pole[2] * uz;
  let px = pole[0] - ux * q,
    py = pole[1] - uy * q,
    pz = pole[2] - uz * q;
  const m = Math.sqrt(px * px + py * py + pz * pz) || 1;
  ((px /= m), (py /= m), (pz /= m));
  let c = (a * a + d * d - b * b) / (2 * a * d);
  c = c < -1 ? -1 : c > 1 ? 1 : c;
  const n = Math.sqrt(1 - c * c);
  joint[0] = S[0] + ux * a * c + px * a * n;
  joint[1] = S[1] + uy * a * c + py * a * n;
  joint[2] = S[2] + uz * a * c + pz * a * n;
  end[0] = S[0] + ux * d;
  end[1] = S[1] + uy * d;
  end[2] = S[2] + uz * d;
}
// write a frame into a mover's matrix; `squash` shortens its y (eyes that shut)
function frameMat(mv, F, squash = 1) {
  const m = mv.mat;
  for (let k = 0; k < 3; k++) {
    m[k] = F.x[k];
    m[4 + k] = F.y[k] * squash;
    m[8 + k] = F.z[k];
    m[12 + k] = F.p[k];
  }
  m[15] = 1;
}

// ---------- modelling: a part is voxels given by a rule, then packed into as few boxes as will do ----------
// f(x, y, z) gives a voxel's colour (one of `C`) or nothing; every box of one colour is as large as it can be
function voxels(m, size, x0, y0, z0, x1, y1, z1, f, C) {
  const nx = Math.max(1, Math.round((x1 - x0) / size)),
    ny = Math.max(1, Math.round((y1 - y0) / size)),
    nz = Math.max(1, Math.round((z1 - z0) / size)),
    g = new Array(nx * ny * nz).fill(null),
    at = (i, j, k) => (j * nz + k) * nx + i;
  for (let j = 0; j < ny; j++)
    for (let k = 0; k < nz; k++)
      for (let i = 0; i < nx; i++)
        g[at(i, j, k)] = f(x0 + (i + 0.5) * size, y0 + (j + 0.5) * size, z0 + (k + 0.5) * size) || null;
  for (let j = 0; j < ny; j++)
    for (let k = 0; k < nz; k++)
      for (let i = 0; i < nx; i++) {
        const c = g[at(i, j, k)];
        if (!c) continue;
        let w = 1,
          d = 1,
          h = 1;
        while (i + w < nx && g[at(i + w, j, k)] === c) w++;
        const row = (jj, kk) => {
          for (let q = 0; q < w; q++) if (g[at(i + q, jj, kk)] !== c) return false;
          return true;
        };
        while (k + d < nz && row(j, k + d)) d++;
        for (; j + h < ny; h++) {
          let ok = true;
          for (let q = 0; q < d && ok; q++) ok = row(j + h, k + q);
          if (!ok) break;
        }
        for (let b = 0; b < h; b++) for (let q = 0; q < d; q++) for (let p = 0; p < w; p++) g[at(i + p, j + b, k + q)] = null;
        const s = C[c];
        m.box(x0 + i * size, y0 + j * size, z0 + k * size, x0 + (i + w) * size, y0 + (j + h) * size, z0 + (k + d) * size, s[0], { kind: s[1], wear: 0.25, solid: false }); // prettier-ignore
      }
  return m;
}
const oval = (x, z, rx, rz, p = 2.6) => Math.abs(x / rx) ** p + Math.abs(z / rz) ** p <= 1;
// the colours of a look, by name
function lookColours(o) {
  const skin = rgbHex(SKINS[o.skin] || SKINS[4]),
    suit = o.suit ?? 14,
    dark = o.dark ?? 15,
    hair = o.hair ?? 0;
  return {
    skin: [skin, "skin"],
    dim: [tone(skin, 0.74), "skin"],
    lip: [[skin[0] * 0.78, skin[1] * 0.55, skin[2] * 0.55], "rubber"],
    line: [[0.14, 0.09, 0.12], "rubber"],
    suit: [tone(suit, 1), "cloth"],
    suitD: [tone(suit, 0.7), "cloth"],
    suitL: [tone(suit, 1.14), "cloth"],
    suitH: [tone(suit, 0.52), "cloth"], // hems and cuffs, black with handling
    suitG: [tone(suit, 0.84), "cloth"], // grime
    patch: [tone(o.patch ?? 14, 0.92), "cloth"],
    patchD: [tone(o.patch ?? 14, 0.6), "cloth"],
    skin2: [[skin[0] * 0.86, skin[1] * 0.73, skin[2] * 0.73], "skin"],
    stub: [skin.map((v, i) => v * 0.48 + [0.34, 0.33, 0.36][i] * 0.52), "skin"],
    // brows: the hair's colour let down with skin, so they are not black bars; grey hair gives grey brows
    brow: [skin.map((v, i) => v * 0.3 + tone(hair, hair === 13 ? 0.62 : 0.8)[i] * 0.7), "cloth"],
    mouth: [[skin[0] * 0.5, skin[1] * 0.34, skin[2] * 0.33], "skin"],
    shirt: [tone(o.shirt ?? [0.5, 0.46, 0.4], 0.85), "cloth"],
    acc: [tone(o.acc ?? 4, 1), "rubber"],
    trou: [tone(dark, dark === 0 ? 1.3 : 0.95), "cloth"],
    trouD: [tone(dark, 0.65), "cloth"],
    trouG: [tone(dark, dark === 0 ? 1.05 : 0.8), "cloth"],
    belt: [tone(o.belt ?? 14, 0.62), "rubber"],
    buckle: [tone(4, 0.9), "steel"],
    boot: [[0.14, 0.11, 0.13], "rubber"],
    bootL: [[0.24, 0.18, 0.17], "rubber"],
    sole: [[0.05, 0.05, 0.07], "rubber"],
    hair: [tone(hair, hair === 0 ? 1.15 : 0.95), "cloth"],
    hairD: [tone(hair, hair === 0 ? 0.8 : 0.7), "cloth"],
    hood: [tone(o.hood ?? 14, 0.85), "cloth"],
    eye: [[0.01, 0.01, 0.015], "rubber"],
  };
}
// a fixed scatter of small blotches: a number 0..1 for the few centimetres round (x, y, z)
function blotch(x, y, z) {
  const h =
    Math.imul(Math.floor(x * 31 + 40), 73856093) ^
    Math.imul(Math.floor(y * 27 + 40), 19349663) ^
    Math.imul(Math.floor(z * 31 + 40), 83492791);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
// worn cloth: here and there a darker stain
const cloth = (x, y, z, more = 0) => (blotch(x, y, z) < 0.13 + more ? "suitG" : "suit");
// a sewn patch `w` by `h` with its dark stitched edge, at (dx, dy) from its middle; null outside it
const patchAt = (dx, dy, w, h) => (Math.abs(dx) > w || Math.abs(dy) > h ? null : Math.abs(dx) > w - 0.014 || Math.abs(dy) > h - 0.014 ? "patchD" : "patch"); // prettier-ignore
// ---- the trunk ----
function buildChest(m, o, C, k, w) {
  const belly = (o.belly || 0) * 0.012;
  voxels(
    m,
    0.024 * k,
    -0.24 * k,
    -0.048 * k,
    -0.144 * k,
    0.24 * k,
    0.456 * k,
    0.168 * k,
    (X, Y, Z) => {
      const x = X / k,
        y = Y / k,
        z = Z / k;
      // the neck, then the collar round it
      if (y > 0.35 && oval(x, z - 0.005, 0.052, 0.052, 2.2)) return "skin";
      if (y > 0.34 && y < (o.coat ? 0.415 : 0.388) && oval(x, z, 0.098, 0.092) && !(z > 0.015 && Math.abs(x) < 0.05)) return o.coat ? "suitD" : "suitL"; // prettier-ignore
      if (y > 0.384) return null;
      const half = (y < 0.06 ? 0.147 : y < 0.16 ? 0.147 + (y - 0.06) * 0.28 : y < 0.29 ? 0.175 + (y - 0.16) * 0.12 : 0.19 - (y - 0.29) * 0.6) * w, // prettier-ignore
        front = (y < 0.3 ? 0.11 : 0.11 - (y - 0.3) * 0.55) + (y < 0.14 ? belly : 0),
        back = y < 0.32 ? 0.105 : 0.105 - (y - 0.32) * 0.5;
      if (!oval(x, z, half, z > 0 ? front : back, 3)) return null;
      const face = z > front - 0.03;
      if (face && o.coat) {
        if (Math.abs(x) < 0.03) return y > 0.3 ? "skin" : "shirt";
        if (Math.abs(x) < 0.06 + Math.max(0, y - 0.24) * 0.3) return y > 0.2 ? "suitL" : "suitD"; // the lapels
      } else if (face) {
        if (Math.abs(x) < 0.014) return "suitD"; // the closure
        if (y > 0.34 && Math.abs(x) < 0.04) return "skin";
      }
      if (face && o.strap !== undefined && Math.abs(x - (y - 0.19) * 0.75) < 0.028) return "belt";
      if (face && x > 0.06 && x < 0.13 && y > 0.17 && y < 0.245) return y > 0.22 ? "suitD" : "suitL"; // a pocket and its flap
      if (face && x < -0.07 && x > -0.11 && y > 0.21 && y < 0.245) return "acc"; // a tag
      if (face && o.patch !== undefined) {
        const q = patchAt(x + 0.075 * (o.side || 1), y - 0.1, 0.045, 0.04);
        if (q) return q;
      }
      if (y > 0.29 && y < 0.315) return "suitD"; // the yoke seam
      if (y < 0.025) return "suitH";
      return cloth(x, y, z, y < 0.09 ? 0.2 : 0);
    },
    C,
  );
}
function buildPelvis(m, o, C, k, w) {
  voxels(
    m,
    0.024 * k,
    -0.192 * k,
    -0.096 * k,
    -0.144 * k,
    0.192 * k,
    0.168 * k,
    0.144 * k,
    (X, Y, Z) => {
      const x = X / k,
        y = Y / k,
        z = Z / k;
      if (!oval(x, z, (y > 0.1 ? 0.143 : 0.158) * w, y > 0.1 ? 0.102 : 0.108, 3)) return null;
      if (y < -0.04 && Math.abs(x) < 0.02) return "trouD";
      if (y < 0.045) return z < -0.06 && Math.abs(x) > 0.04 && Math.abs(x) < 0.11 && y > -0.02 ? "trouD" : "trou";
      if (y < 0.1) {
        if (z > 0.07 && Math.abs(x) < 0.035) return "buckle";
        return Math.abs(Math.abs(x) - 0.11) < 0.02 ? "boot" : "belt"; // pouches' straps
      }
      return cloth(x, y, z);
    },
    C,
  );
}
// ---- the head: skull, jaw, ears, nose, a heavy brow with flat black eyes under it, mouth, hair ----
function buildHead(m, o, C, k) {
  const s = 0.0165 * k,
    st = o.style || "short",
    chin = o.chin || "square",
    jaw = { round: 0.064, square: 0.082, pointed: 0.052, strong: 0.078 }[chin];
  // half width and front and back of the bare skull at height y
  const skull = (x, y, z, n) => {
    if (y < -0.012 - n || y > 0.248 + n) return false;
    const t = clamp(y / 0.248, 0, 1),
      wide = t < 0.32 ? lerp(jaw, 0.095, t / 0.32) : t > 0.82 ? lerp(0.098, 0.066, (t - 0.82) / 0.18) : 0.097,
      front =
        (t > 0.86 ? lerp(0.098, 0.06, (t - 0.86) / 0.14) : t < 0.1 ? 0.088 : 0.098) + (chin === "strong" && t < 0.14 ? 0.01 : 0),
      back = t < 0.3 ? lerp(0.045, 0.096, t / 0.3) : t > 0.82 ? lerp(0.1, 0.07, (t - 0.82) / 0.18) : 0.102;
    return oval(x, z, wide + n, (z > 0 ? front : back) + n, z > 0 ? 4 : 2.6);
  };
  voxels(
    m,
    s,
    -9 * s,
    -2 * s,
    -9 * s,
    9 * s,
    19 * s,
    9 * s,
    (X, Y, Z) => {
      const x = X / k,
        y = Y / k,
        z = Z / k,
        ax = Math.abs(x);
      if (o.hood !== undefined && skull(x, y, z, 0.03) && !(z > 0.045 && ax < 0.084 && y < 0.2) && y > 0.01) {
        if (!skull(x, y, z, 0)) return "hood";
      }
      if (skull(x, y, z, 0)) {
        const face = z > 0.078;
        if (face) {
          if (y > 0.102 && y < 0.142 && ax > 0.014 && ax < 0.072 && z > 0.084) return null; // the eyes' hollows
          if (o.mark === "scar" && x > 0.035 && x < 0.052 && y > 0.04 && y < 0.11) return "lip";
        }
        if (o.bst === "stubble" && y < 0.082 && z > 0.01) return blotch(x * 3, y * 3, z * 3) < 0.7 ? "stub" : "skin";
        if (o.beard !== undefined && o.beard !== null && y < 0.083 && z > 0.01) return "hair";
        // the years: a line from the nose down past the mouth
        if (o.old && face && ax > 0.042 && ax < 0.056 && y > 0.03 && y < 0.082) return "dim";
        // the hairline: high on the brow, down over the sides and the back
        const line = z > 0.05 ? 0.19 : z > 0.0 ? 0.16 : z > -0.05 ? 0.12 : 0.07;
        if (st !== "bald" && y > line && st !== "monk" && st !== "mohawk" && st !== "crest")
          return ((x * 71 + z * 53) | 0) % 3 ? "hair" : "hairD";
        if (st === "monk" && y > line && y < 0.2 && z < 0.03) return "hair";
        return y < 0.02 ? "dim" : blotch(x, y, z) < 0.22 ? "skin2" : "skin";
      }
      // what stands out from the skull
      if (ax > 0.09 && ax < 0.118 && y > 0.085 && y < 0.148 && z > -0.03 && z < 0.012)
        return ax > 0.103 && y > 0.1 && y < 0.132 ? "dim" : "skin"; // ears
      if (ax < 0.017 && z > 0.09 && z < ((o.nose ?? 1) > 1 ? 0.13 : 0.118) && y > 0.073 && y < 0.128)
        return y < 0.09 || z < 0.11 ? "skin" : null; // the nose
      // the brows: one over each eye, skin showing between them
      if (
        o.brow !== "none" &&
        y > 0.142 &&
        y < (o.brow === "thin" ? 0.158 : 0.17) &&
        ax > 0.018 &&
        ax < 0.069 &&
        z > 0.07 &&
        z < 0.112
      )
        return "brow";
      if (o.beard !== undefined && o.beard !== null && o.bst === "full" && y < 0.06 && skull(x, y, z, 0.016) && z > 0.02)
        return "hair";
      if (o.hood !== undefined || st === "bald") return null;
      const grown = skull(x, y, z, st === "buzz" ? 0.007 : 0.017),
        cover = z > 0.05 ? 0.185 : z > 0 ? 0.152 : z > -0.05 ? 0.11 : 0.055;
      if (st === "mohawk") return ax < 0.025 && skull(x, y, z, 0.05) && y > (z < -0.05 ? 0.14 : 0.19) ? "hair" : null;
      if (st === "crest") return ax < 0.045 && skull(x, y, z, 0.028) && y > (z < -0.05 ? 0.13 : 0.19) ? "hair" : null;
      if (st === "monk") return y > 0.07 && y < 0.19 && z < 0.01 && skull(x, y, z, 0.016) && y > cover ? "hair" : null;
      if (st === "afro") return y > 0.12 && (z < 0.06 || y > 0.2) && oval(Math.hypot(x, (y - 0.17) * 1.1), z + 0.02, 0.145, 0.14, 2.2) && y < 0.31 ? (((x * 90 + y * 60 + z * 70) | 0) % 2 ? "hair" : "hairD") : null; // prettier-ignore
      if (st === "bun" && Math.hypot(x, y - 0.185, z + 0.135) < 0.052) return "hairD";
      if (st === "ponytail") {
        if (Math.hypot(x, y - 0.17, z + 0.12) < 0.036) return "hair";
        if (ax < 0.032 && y > -0.02 && y < 0.17 && z < -0.105 && z > -0.15) return "hairD";
      }
      if (
        st === "long" &&
        y < 0.17 &&
        y > -0.03 &&
        z < 0.02 &&
        skull(x, Math.max(y, 0.12), z, 0.024) &&
        (ax > 0.085 || z < -0.085)
      )
        return "hair";
      if (st === "fringe" && z > 0.07 && y > 0.17 + x * 0.2 && y < 0.22 && skull(x, y, z, 0.022)) return "hair";
      return grown && y > cover ? (((x * 71 + z * 53 + y * 31) | 0) % 4 ? "hair" : "hairD") : null;
    },
    C,
  );
}
// the mouth: a thin line of its own, so it can open while they speak
function buildMouth(m, o, C, k) {
  const half = (o.mw ? 0.03 : 0.023) * k;
  m.box(-half, -0.0038 * k, -0.006 * k, half, 0.0038 * k, 0.0025 * k, C.mouth[0], { kind: "skin", solid: false });
}
// the eyes: two flat black blocks of their own, so they can glance and shut
function buildEyes(m, C, k) {
  for (const s of [-1, 1])
    m.box((s * 0.05 - 0.019) * k, -0.014 * k, -0.012 * k, (s * 0.05 + 0.019) * k, 0.014 * k, 0.006 * k, C.eye[0], {
      kind: "rubber",
      solid: false,
    });
}
// ---- arms ----
function buildUpper(m, o, C, k, w, side) {
  const L = BONE.upper;
  voxels(
    m,
    0.019 * k,
    -0.076 * k,
    -(L + 0.048) * k,
    -0.076 * k,
    0.076 * k,
    0.066 * k,
    0.076 * k,
    (X, Y, Z) => {
      const x = X / k,
        y = Y / k,
        z = Z / k,
        t = clamp(-y / L, 0, 1),
        fold = t > 0.8 && t < 0.87,
        // thick at the shoulder, lean above the joint, the elbow standing out again
        r =
          ((t < 0.74 ? lerp(0.056, 0.038, t / 0.74) : lerp(0.038, 0.045, (t - 0.74) / 0.26)) + (fold ? 0.006 : 0)) *
          (0.6 + w * 0.4);
      if (y > 0) return Math.hypot(x, y * 1.15, z) < r ? "suit" : null;
      if (y < -L) return Math.hypot(x, y + L, z) < 0.045 ? "suit" : null;
      if (!oval(x, z, r, r, 2.6)) return null;
      if (fold) return "suitD";
      if (o.coat && y < -0.05 && y > -0.075) return "suitD";
      if (o.patch !== undefined && side === (o.side || 1) && t > 0.86) return t > 0.95 ? "patchD" : "patch"; // an elbow patch
      return cloth(x, y, z);
    },
    C,
  );
}
function buildFore(m, o, C, k, w) {
  const L = BONE.fore;
  voxels(
    m,
    0.018 * k,
    -0.063 * k,
    -L * k,
    -0.063 * k,
    0.063 * k,
    0.045 * k,
    0.063 * k,
    (X, Y, Z) => {
      const x = X / k,
        y = Y / k,
        z = Z / k,
        t = clamp(-y / L, 0, 1);
      if (y > 0) return Math.hypot(x, y, z) < 0.045 ? "suit" : null;
      const skin = t > 0.9,
      cuff = t > 0.77 && !skin,
      fold = (t > 0.06 && t < 0.12) || (t > 0.19 && t < 0.24),
      // a little muscle under the elbow, then down to a narrow wrist
      r = skin ? 0.024 * (0.6 + w * 0.4) : ((t < 0.3 ? lerp(0.043, 0.045, t / 0.3) : lerp(0.045, 0.027, (t - 0.3) / 0.6)) + (cuff ? 0.007 : fold ? 0.006 : 0)) * (0.6 + w * 0.4); // prettier-ignore
      if (!oval(x, z, r, r, 2.6)) return null;
      return skin ? "skin" : cuff ? "suitH" : fold ? "suitD" : cloth(x, y, z);
    },
    C,
  );
}
// a hand with its fingers curled by `c` (0 open, 1 a fist); `side` 1 left, -1 right; the palm faces +z, fingers run down -y
function buildHand(m, o, C, k, c, side) {
  const skin = o.glove !== undefined ? "boot" : "skin",
    seg = [];
  for (let f = 0; f < 4; f++) {
    const x = (f - 1.5) * 0.022 * side,
      len = [1, 1.08, 1.02, 0.84][side > 0 ? 3 - f : f],
      a = c * 1.45,
      b = a + c * 1.6,
      p1 = [x, -0.085 - Math.cos(a) * 0.043 * len, Math.sin(a) * 0.043 * len],
      p2 = [x, p1[1] - Math.cos(b) * 0.04 * len, p1[2] + Math.sin(b) * 0.04 * len];
    seg.push([[x, -0.082, 0], p1, 0.0118, skin], [p1, p2, 0.0108, f % 2 ? "dim" : skin]);
  }
  // the thumb, on the side of the palm, folding across it
  const t0 = [0.036 * side, -0.025, 0.004],
    t1 = [(0.064 - c * 0.02) * side, -0.064, 0.012 + c * 0.028],
    t2 = [(0.072 - c * 0.066) * side, -0.098 + c * 0.004, 0.016 + c * 0.038];
  seg.push([t0, t1, 0.015, skin], [t1, t2, 0.012, skin]);
  const near = (p, s) => {
    const [a, b] = s,
      d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      t = clamp(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]), 0, 1); // prettier-ignore
    return Math.hypot(p[0] - a[0] - d[0] * t, p[1] - a[1] - d[1] * t, p[2] - a[2] - d[2] * t) < s[2];
  };
  const P = [0, 0, 0];
  voxels(
    m,
    0.0115 * k,
    -0.092 * k,
    -0.184 * k,
    -0.023 * k,
    0.092 * k,
    0.012 * k,
    0.092 * k,
    (X, Y, Z) => {
      P[0] = X / k;
      P[1] = Y / k;
      P[2] = Z / k;
      const [x, y, z] = P;
      if (y > -0.09 && Math.abs(x) < 0.045 - Math.max(0, y + 0.025) * 0.5 && Math.abs(z) < 0.019) return skin;
      for (const s of seg) if (near(P, s)) return s[3];
      return null;
    },
    C,
  );
}
// ---- legs ----
function buildThigh(m, o, C, k, w, side) {
  const L = BONE.thigh;
  voxels(
    m,
    0.024 * k,
    -0.108 * k,
    -(L + 0.048) * k,
    -0.108 * k,
    0.108 * k,
    0.048 * k,
    0.108 * k,
    (X, Y, Z) => {
      const x = X / k,
        y = Y / k,
        z = Z / k,
        t = clamp(-y / L, 0, 1),
        r = lerp(0.079, 0.056, t) * (0.55 + w * 0.45);
      // the coat's tails hang down over the outside and back of each thigh, and move with it
      if (o.coat && y < 0.03 && y > -0.24 && (x * side > -0.01 || z < -0.02) && oval(x, z, r + 0.022, r + 0.022, 3) && !oval(x, z, r - 0.004, r - 0.004)) return y < -0.205 ? "suitH" : cloth(x, y, z, 0.1); // prettier-ignore
      if (y > 0) return Math.hypot(x, y * 1.6, z) < r ? "trou" : null;
      if (y < -L) return Math.hypot(x, y + L, z) < 0.054 ? "trou" : null;
      if (!oval(x, z, r, r, 2.8)) return null;
      if (x * side > r - 0.026 && y < -0.16 && y > -0.29 && !o.coat) return y > -0.19 ? "trouD" : "trou"; // a side pocket
      if (o.patch !== undefined && side === -(o.side || 1) && z > 0.02) {
        const q = patchAt(x, y + 0.34, 0.036, 0.042); // over the knee
        if (q) return q;
      }
      return blotch(x, y, z) < 0.12 ? "trouG" : "trou";
    },
    C,
  );
}
function buildShin(m, o, C, k, w) {
  const L = BONE.shin;
  voxels(
    m,
    0.022 * k,
    -0.077 * k,
    -(L + 0.01) * k,
    -0.077 * k,
    0.077 * k,
    0.044 * k,
    0.077 * k,
    (X, Y, Z) => {
      const x = X / k,
        y = Y / k,
        z = Z / k,
        t = clamp(-y / L, 0, 1),
        boot = t > 0.5,
        r = (boot ? (t < 0.56 ? 0.066 : lerp(0.06, 0.052, (t - 0.56) / 0.44)) : lerp(0.056, 0.05, t * 2)) * (0.65 + w * 0.35);
      if (y > 0) return Math.hypot(x, y * 1.2, z) < 0.054 ? "trou" : null;
      if (!oval(x, z, r, r, 2.8)) return null;
      if (boot) return t < 0.56 ? "bootL" : (t > 0.7 && t < 0.74) || (t > 0.84 && t < 0.875) ? "belt" : "boot";
      return (t < 0.1 && z > 0.02) || t > 0.43 ? "trouD" : blotch(x, y, z) < 0.12 + t * 0.4 ? "trouG" : "trou";
    },
    C,
  );
}
function buildFoot(m, C, k) {
  voxels(
    m,
    0.0213 * k,
    -0.064 * k,
    -0.085 * k,
    -0.064 * k,
    0.064 * k,
    0.0214 * k,
    0.192 * k,
    (X, Y, Z) => {
      const x = X / k,
        y = Y / k,
        z = Z / k,
        half = z > 0.13 ? 0.056 - (z - 0.13) * 0.3 : 0.056,
        top = z < 0.04 ? 0.022 : z < 0.11 ? -0.004 : -0.02;
      if (Math.abs(x) > half || y > top) return null;
      if (y < -0.063) return "sole";
      return z > 0.13 ? "bootL" : "boot";
    },
    C,
  );
}

// ---------- a person ----------
// a mover for one part of someone, on the card
function partMover(p, name, fill) {
  const m = new Mover(p.id + ":" + name, p.room, p.spot);
  fill(m);
  m.person = true;
  m.who = p;
  m.part = name;
  m.mat = new Float32Array(16);
  m.mat.set(ONE);
  PLACE.movers.push(m);
  p.movers.push(m);
  return m;
}
// one arm: where it is asked to be (goal), where it was when asked (from), where it is now (cur, in the chest's own frame)
function newArm(side) {
  return { side, kind: "rest", pos: v3(), n: v3(), f: v3(), hasF: false, grip: GRIP.palm, curl: 0.35, t: 1, dur: 0.4, from: { w: v3(), f: v3(0, -1, 0), n: v3(-side, 0, 0), curl: 0.35 }, cur: { w: v3(side * 0.26, -0.22, 0.02), f: v3(0, -1, 0), n: v3(-side, 0, 0), curl: 0.35 }, sh: v3(), el: v3(), wr: v3(), touch: v3(), want: v3(), frame: newFrame(), fore: newFrame(), upper: newFrame(), err: 0, bulge: 0 }; // prettier-ignore
}
// one foot: where it stands (x, z, the way it points), or its swing from one place to the next
function newFoot(side) {
  return { side, x: 0, z: 0, yaw: 0, tx: 0, tz: 0, tyaw: 0, swing: 0, dur: 0.4, heel: 0, fx: 0, fy: 0, fz: 0, fyaw: 0, fheel: 0, ankle: v3(), hip: v3(), knee: v3(), end: v3(), frame: newFrame(), thigh: newFrame(), shin: newFrame() }; // prettier-ignore
}
// make someone: { id, name, look: {...}, x, z, yaw }
function personMake(d) {
  const o = d.look,
    k = (o.h || 1.74) / 1.75,
    w = [0.9, 1, 1.13][o.build ?? 1],
    C = lookColours(o);
  const p = {
    id: d.id, name: d.name || d.id, look: o, k, w,
    x: d.x, z: d.z, ox: 0, oz: 0, aside: false, asideX: 0, asideZ: 0, held: 0, letting: false, letX: 0, letZ: 0, letIdle: 0, yaw: d.yaw || 0, face: d.yaw || 0, v: 0, speed: 0, path: null, leg: 0, legAt: 0, pace: 0.95, blocked: 0, waited: 0,
    at: [d.x, 0, d.z], spot: [d.x, 0, d.z], pos: v3(d.x, 0, d.z), r: 0.26, room: roomAt(d.x, 1, d.z) || PLACE.rooms[0], movers: [], hidden: false,
    seat: null, sit: 0, sitting: false, crouch: 0, crouchWant: 0, lean: 0, leanWant: 0, leanV: 0, tilt: 0, tiltWant: 0, twist: 0, twistWant: 0,
    look_: null, lookAt: v3(), headYaw: 0, headPitch: 0, headVY: 0, headVP: 0, drop: 0, dropWant: 0, shut: false, blink: 2 + Math.random() * 4, glance: 0, nod: 0,
    t: Math.random() * 20, breath: 0, sway: 0, hipY: BONE.hip * k, moving: 0, lastFoot: 1, gap: 0,
    root: newFrame(), pelvis: newFrame(), chest: newFrame(), neck: newFrame(), eyes: newFrame(), mouth: newFrame(), talk: 0, talkNode: null, talkPage: -1,
    armBones: Float64Array.of(BONE.upper * k, BONE.fore * k), legBones: Float64Array.of(BONE.thigh * k, BONE.shin * k),
    arms: [newArm(1), newArm(-1)], feet: [newFoot(1), newFoot(-1)], parts: {}, head_: v3(),
  }; // prettier-ignore
  p.head = () => toWorld(p.head_, p.neck, 0, 0.3 * k, 0);
  const P = p.parts;
  P.pelvis = partMover(p, "pelvis", m => buildPelvis(m, o, C, k, w));
  P.chest = partMover(p, "chest", m => buildChest(m, o, C, k, w));
  P.head = partMover(p, "head", m => buildHead(m, o, C, k));
  P.eyes = partMover(p, "eyes", m => buildEyes(m, C, k));
  P.mouth = partMover(p, "mouth", m => buildMouth(m, o, C, k));
  P.upper = [1, -1].map(s => partMover(p, "upperarm" + s, m => buildUpper(m, o, C, k, w, s)));
  P.fore = [1, -1].map(s => partMover(p, "forearm" + s, m => buildFore(m, o, C, k, w)));
  P.hands = [1, -1].map(s => CURLS.map((c, i) => partMover(p, "hand" + s + "." + i, m => buildHand(m, o, C, k * HAND, c, s))));
  P.thigh = [1, -1].map(s => partMover(p, "thigh" + s, m => buildThigh(m, o, C, k, w, s)));
  P.shin = [1, -1].map(s => partMover(p, "shin" + s, m => buildShin(m, o, C, k, w)));
  P.foot = [1, -1].map(s => partMover(p, "foot" + s, m => buildFoot(m, C, k)));
  personPlace(p, d.x, d.z, d.yaw || 0);
  PEOPLE.push(p);
  return p;
}
// stand someone at a spot with their feet under them (only when a place opens, never while you look)
function personPlace(p, x, z, yaw) {
  Object.assign(p, { x, z, ox: 0, oz: 0, yaw, face: yaw, v: 0, path: null });
  for (const f of p.feet) (restSpot(p, f, x, z, yaw), Object.assign(f, { x: f.tx, z: f.tz, yaw: f.tyaw, swing: 0, heel: 0 }));
}
// where a foot stands when its owner stands at (x, z) facing yaw
function restSpot(p, f, x, z, yaw) {
  const w = (p.sitting ? 0.13 : 0.108) * p.k * f.side,
    fwd = (p.sitting ? 0 : f.side > 0 ? 0.015 : -0.015) * p.k;
  f.tx = x + Math.sin(yaw) * w + Math.cos(yaw) * fwd;
  f.tz = z - Math.cos(yaw) * w + Math.sin(yaw) * fwd;
  f.tyaw = yaw - f.side * 0.09;
}

// ---------- what someone can be told ----------
// walk along points [[x, z], ...] (`pace` metres a second), then face `yaw` if given
function personWalk(p, points, pace = 0.95, yaw = null) {
  p.path = points;
  p.leg = 0;
  p.pace = pace;
  p.endYaw = yaw;
  p.fromX = p.x;
  p.fromZ = p.z;
  p.legAt = 0;
}
const personBusy = p => !!p.path || Math.abs(turnTo(p.yaw, p.face)) > 0.06 || p.feet[0].swing > 0 || p.feet[1].swing > 0;
// sit down onto { x, z, h, yaw }: the one stands just in front of the seat already (seatFront)
function personSit(p, seat) {
  for (let i = 0; i < 2; i++) if (p.arms[i].kind === "rest") armLap(p, i, 1.2);
  p.seat = seat;
  p.sitting = true;
  p.face = seat.yaw;
}
function personStand(p) {
  for (let i = 0; i < 2; i++) if (p.arms[i].kind === "lap") armRest(p, i, 1);
  p.sitting = false;
}
// the spot in front of a seat where one stands to sit down
function seatFront(p, seat, o = v3()) {
  const d = (seat.h < 0.2 ? 0.5 : 0.34) * p.k;
  return vset(o, seat.x + Math.cos(seat.yaw) * d, 0, seat.z + Math.sin(seat.yaw) * d);
}
// move an arm (0 left, 1 right) to something new, over `dur` seconds, from wherever it is now
function armGo(p, i, kind, dur = 0.5, curl = 0.35) {
  const a = p.arms[i];
  vcopy(a.from.w, a.cur.w);
  vcopy(a.from.f, a.cur.f);
  vcopy(a.from.n, a.cur.n);
  a.from.curl = a.cur.curl;
  Object.assign(a, { kind, t: 0, dur: Math.max(0.05, dur), curl, hasF: false, bulge: 0, grip: GRIP.palm });
  return a;
}
const armRest = (p, i, dur = 0.6) => armGo(p, i, "rest", dur);
// put a hand on a world point, the palm facing along `n` (into the thing). `at` may be a function(out) that follows something
function armTouch(p, i, at, n, dur = 0.6, curl = 0.2, grip = "palm", f = null) {
  const a = armGo(p, i, "world", dur, curl);
  a.at = typeof at === "function" ? at : null;
  if (!a.at) vcopy(a.pos, at);
  vunit(vcopy(a.n, n));
  if (f) (vunit(vcopy(a.f, f)), (a.hasF = true));
  a.grip = GRIP[grip];
  return a;
}
// hold a hand at a place of one's own chest (metres of a 1.75 body: x left, y up from the waist, z forward)
function armHold(p, i, pos, f, n, dur = 0.6, curl = 0.5) {
  const a = armGo(p, i, "local", dur, curl);
  vset(a.pos, pos[0] * p.k, pos[1] * p.k, pos[2] * p.k);
  vunit(vcopy(a.f, f));
  vunit(vcopy(a.n, n));
  return a;
}
// rest a hand on one's own thigh (sitting)
const armLap = (p, i, dur = 0.7, curl = 0.3) => armGo(p, i, "lap", dur, curl);
// look at a world point, at "you", or nowhere in particular (null)
function personLook(p, at) {
  p.look_ = at;
}

// ---------- moving ----------
const ROOM_BOXES = []; // x0, z0, x1, z1 of each, as they are gathered
let SOLIDS = new Float64Array(0); // the same, packed for asking every frame
// every solid thing someone's legs and hips could meet, gathered once when the place opens
function peopleObstacles() {
  ROOM_BOXES.length = 0;
  for (const r of PLACE.rooms)
    for (const b of r.list) if (b.solid && b.b[1] > 0.2 && b.a[1] < 1.5) ROOM_BOXES.push(b.a[0], b.a[2], b.b[0], b.b[2]);
  for (const m of PLACE.movers)
    if (!m.person && m.name.startsWith("furn")) for (const b of m.list) if (b.solid) ROOM_BOXES.push(b.a[0] + m.at[0], b.a[2] + m.at[2], b.b[0] + m.at[0], b.b[2] + m.at[2]); // prettier-ignore
  SOLIDS = Float64Array.from(ROOM_BOXES);
}
// is there room to stand at (x, z)
function clearAt(x, z, r = 0.2) {
  IN[0] = x;
  IN[1] = z;
  IN[2] = r;
  return clearHere();
}
// the same, for the spot IN (x, z, radius)
function clearHere() {
  const x = IN[0],
    z = IN[1],
    r = IN[2];
  const B = SOLIDS;
  for (let i = 0; i < B.length; i += 4) {
    const dx = x - (x < B[i] ? B[i] : x > B[i + 2] ? B[i + 2] : x),
      dz = z - (z < B[i + 1] ? B[i + 1] : z > B[i + 3] ? B[i + 3] : z);
    if (dx * dx + dz * dz < r * r) return false;
  }
  return true;
}
const WANT = { x: 0, z: 0, stop: false };
// keep out of one body at (qx, qz): while walking, go round it (or wait); while standing, give way
function avoid(p, qx, qz, gap, dx, dz, moving, yields) {
  const px = p.x + p.ox,
    pz = p.z + p.oz,
    rx = qx - px,
    rz = qz - pz,
    d = len2(rx, rz);
  if (moving) {
    const ahead = rx * dx + rz * dz,
      side = rx * -dz + rz * dx; // how far to the right of the way ahead
    if (ahead < -0.1 || ahead > 1.3 || Math.abs(side) > gap) return;
    if (!yields) return;
    // step to the other side of them
    for (const s of side > 0 ? SIDES_L : SIDES_R) {
      const off = s * (gap + 0.04) + side,
        nx = p.ox - dz * off,
        nz = p.oz + dx * off;
      if (Math.abs(off) < 0.75 && ((IN[0] = p.x + nx), (IN[1] = p.z + nz), (IN[2] = 0.2), clearHere())) {
        WANT.x = nx;
        WANT.z = nz;
        if (ahead < 0.55 && Math.abs(side) < gap - 0.1) WANT.stop = true;
        return;
      }
    }
    if (ahead < 0.95) WANT.stop = true;
  } else if (d < gap) {
    const ux = d > 0.01 ? -rx / d : 1,
      uz = d > 0.01 ? -rz / d : 0;
    for (const a of TURNS) {
      const c = Math.cos(a),
        s = Math.sin(a),
        far = gap - d + 0.03,
        nx = p.ox + (ux * c - uz * s) * far,
        nz = p.oz + (ux * s + uz * c) * far;
      if (nx * nx + nz * nz < 0.64 && ((IN[0] = p.x + nx), (IN[1] = p.z + nz), (IN[2] = 0.2), clearHere())) {
        WANT.x = nx;
        WANT.z = nz;
        return;
      }
    }
  }
}
const SIDES_L = [-1, 1],
  SIDES_R = [1, -1],
  TURNS = [0, 0.8, -0.8, 1.6, -1.6];
// where anyone on the people list stands (the list is shared: others may stand on it who only have `at` and `r`)
const bodyX = q => (q.pos || q.at)[0],
  bodyZ = q => (q.pos ? q.pos[2] : q.at[q.at.length - 1]);
// is (x, z) at least `gap` from everybody but `p`
function bodiesClear(p, x, z, gap) {
  for (let i = 0; i < PEOPLE.length; i++) {
    const q = PEOPLE[i];
    if (q !== p && len2(bodyX(q) - x, bodyZ(q) - z) <= gap) return false;
  }
  return true;
}
// standing, and you walk at them: a step aside, further off your line (never into it), and back when you have gone
function giveWay(p) {
  const rx = p.x + p.ox - BODY.x,
    rz = p.z + p.oz - BODY.z,
    d = len2(rx, rz) || 1e-3;
  const pushing = yourWish(),
    // how far to one side of your line they are (the sign says which side)
    off = pushing ? rx * WISH.z - rz * WISH.x : 0;
  if (!p.aside && (pushing ? d < 0.68 && rx * WISH.x + rz * WISH.z > 0 && Math.abs(off) < 0.5 : d < 0.5)) {
    const ux = rx / d,
      uz = rz / d;
    // the side with room; of two, the one you are less in
    const first = -uz * (p.x - BODY.x) + ux * (p.z - BODY.z) >= 0 ? 1 : -1;
    for (const k of [first, -first, 0]) {
      const nx = k ? -uz * k * 0.58 + ux * 0.1 : ux * 0.45,
        nz = k ? ux * k * 0.58 + uz * 0.1 : uz * 0.45;
      const to = (p.x + nx - BODY.x) * WISH.z - (p.z + nz - BODY.z) * WISH.x;
      if (pushing && (to * off < 0 || Math.abs(to) < Math.abs(off) + 0.15)) continue;
      if (
        clearAt(p.x + nx, p.z + nz, 0.22) &&
        bodiesClear(p, p.x + nx, p.z + nz, 0.52) &&
        !throughDoor(p.x, p.z, p.x + nx, p.z + nz)
      ) {
        p.aside = true;
        p.asideX = nx;
        p.asideZ = nz;
        break;
      }
    }
  }
  if (!p.aside) return;
  if (len2(BODY.x - p.x, BODY.z - p.z) > 1.05 && d > 0.8) p.aside = false;
  else ((WANT.x = p.asideX), (WANT.z = p.asideZ));
}
// which way you are trying to walk (not the way you manage to): written into `WISH`, false when you press nothing
const WISH = { x: 0, z: 0 };
function yourWish() {
  if (typeof INPUT === "undefined" || (!INPUT.f && !INPUT.s)) return false;
  const c = Math.cos(BODY.yaw),
    s = Math.sin(BODY.yaw),
    x = c * INPUT.f - s * INPUT.s,
    z = s * INPUT.f + c * INPUT.s,
    l = len2(x, z) || 1;
  WISH.x = x / l;
  WISH.z = z / l;
  return true;
}
// does the straight way from (ax, az) to (bx, bz) go through a doorway? (a leaf is no part of the rooms' boxes, and nobody
// steps into someone's berth to let you by)
function throughDoor(ax, az, bx, bz) {
  for (const id in PLACE.doors) {
    const d = PLACE.doors[id];
    if (d.axis || (az - d.at[2]) * (bz - d.at[2]) >= 0) continue;
    const x = ax + ((bx - ax) * (d.at[2] - az)) / (bz - az);
    if (Math.abs(x - d.shut) < 0.75) return true;
  }
  return false;
}
// somewhere to stand out of your way: clear of you, off the line you are pushing along, and as far from walls as can be
// (in a passage that is towards its middle). Written into p.letX, p.letZ; false if there is nowhere better
function letSpot(p, pushing) {
  const px = p.x + p.ox,
    pz = p.z + p.oz,
    far = len2(BODY.x - px, BODY.z - pz) || 1e-3,
    wx = pushing ? WISH.x : (px - BODY.x) / far,
    wz = pushing ? WISH.z : (pz - BODY.z) / far;
  let best = 0;
  for (let r = 0.6; r < 1.55; r += 0.3)
    for (let i = 0; i < 16; i++) {
      const x = px + Math.cos((i * Math.PI) / 8) * r,
        z = pz + Math.sin((i * Math.PI) / 8) * r,
        mx = (px + x) / 2,
        mz = (pz + z) / 2;
      // (never through a wall, another person or you)
      if (!clearAt(x, z, 0.26) || !clearAt(mx, mz, 0.2) || !bodiesClear(p, x, z, 0.52) || throughDoor(px, pz, x, z)) continue;
      const you = len2(x - BODY.x, z - BODY.z);
      if (you < 0.8 || len2(mx - BODY.x, mz - BODY.z) < Math.min(far, 0.58) - 0.04) continue;
      const along = (x - BODY.x) * wx + (z - BODY.z) * wz,
        off = along > -0.2 ? Math.abs((x - BODY.x) * wz - (z - BODY.z) * wx) : you,
        room = clearAt(x, z, 0.7) ? 3 : clearAt(x, z, 0.52) ? 2 : clearAt(x, z, 0.38) ? 1 : 0,
        score = Math.min(off, 1) * 2 + room * 0.45 + Math.min(you, 1.4) * 0.3 - r * 0.35;
      if (score > best) ((best = score), (p.letX = x), (p.letZ = z));
    }
  return best > 0;
}
// are you standing on the next stretch of someone's way
function inHisWay(p) {
  if (!p.path) return false;
  const q = p.path[p.leg],
    ax = q[0] - p.x,
    az = q[1] - p.z,
    t = clamp(((BODY.x - p.x) * ax + (BODY.z - p.z) * az) / (ax * ax + az * az || 1), 0, 1);
  return len2(p.x + ax * t - BODY.x, p.z + az * t - BODY.z) < 0.6;
}
// walking and held up by you, or being pushed at, for half a second: out of your way, eyes on you, until you are by
function letBy(p, dt, stopped) {
  const far = len2(BODY.x - p.pos[0], BODY.z - p.pos[2]),
    pushing = yourWish(),
    // (slipping round someone is not being held up: only when you are all but stopped)
    pushedAt =
      pushing &&
      far < BODY.r + p.r + 0.1 &&
      len2(BODY.vx, BODY.vz) < 0.45 &&
      WISH.x * (p.pos[0] - BODY.x) + WISH.z * (p.pos[2] - BODY.z) > 0;
  p.held = stopped || pushedAt ? p.held + dt : Math.max(0, p.held - dt * 2);
  if (p.held > 0.5) {
    p.held = 0;
    if (letSpot(p, pushing)) ((p.letting = true), (p.letIdle = 0));
  }
  if (!p.letting) return;
  p.letIdle = pushing ? 0 : p.letIdle + dt;
  // you are by (well away from where he was and where he stands), or you have stopped to stand somewhere else
  const home = len2(BODY.x - p.x, BODY.z - p.z);
  if ((far > 1.1 && home > 1.3) || (p.letIdle > 2.5 && far > 0.8 && home > 0.8 && !inHisWay(p))) p.letting = false;
}
// one step of time for where someone is: path, turning, giving way, and their feet
function personMove(p, dt) {
  let dx = 0,
    dz = 0,
    left = 0,
    want = 0;
  if (p.path && !p.sitting && p.sit < 0.02) {
    const q = p.path[p.leg];
    dx = q[0] - p.x;
    dz = q[1] - p.z;
    left = len2(dx, dz);
    let rest = left;
    for (let i = p.leg + 1; i < p.path.length; i++)
      rest += len2(p.path[i][0] - p.path[i - 1][0], p.path[i][1] - p.path[i - 1][1]);
    if (left > 1e-4) ((dx /= left), (dz /= left), (p.face = Math.atan2(dz, dx)));
    want = Math.min(p.pace, Math.sqrt(2 * 0.9 * rest) + 0.08);
    if (Math.abs(turnTo(p.yaw, p.face)) > 0.9) want = 0; // turn first
  }
  // giving way
  WANT.x = WANT.z = 0;
  WANT.stop = false;
  const walking = !!p.path && want > 0.05;
  if (p.sit < 0.02 && !p.sitting && !p.hidden) {
    let stopped = false;
    if (typeof BODY !== "undefined") {
      if (walking) {
        avoid(p, BODY.x, BODY.z, 0.62, dx, dz, true, true);
        stopped = WANT.stop;
      } else giveWay(p);
      letBy(p, dt, stopped);
    }
    const mine = PEOPLE.indexOf(p);
    for (let i = 0; i < PEOPLE.length; i++) {
      const q = PEOPLE[i];
      if (q === p || q.hidden) continue;
      const theirs = !!q.path && q.v > 0.02;
      // of two who walk, the later one gives way; of two who stand, neither moves unless really close
      if (walking) avoid(p, bodyX(q), bodyZ(q), 0.55, dx, dz, true, !theirs || mine > i);
      else if (!theirs && mine > i) avoid(p, bodyX(q), bodyZ(q), 0.5, 0, 0, false, true);
    }
  }
  if (p.letting) {
    // (his own way waits: he is only getting out of yours)
    WANT.x = p.letX - p.x;
    WANT.z = p.letZ - p.z;
    WANT.stop = true;
  }
  if (WANT.stop) ((want = 0), (p.waited += dt));
  else p.waited = 0;
  p.v += clamp(want - p.v, -2.6 * dt, 1.5 * dt);
  const ex = WANT.x - p.ox,
    ez = WANT.z - p.oz,
    e = len2(ex, ez);
  if (e > 1e-4) {
    const s = Math.min(1, (0.85 * dt) / e);
    p.ox += ex * s;
    p.oz += ez * s;
  }
  if (p.path && !p.sitting && p.sit < 0.02) {
    const step = Math.min(left, p.v * dt);
    p.x += dx * step;
    p.z += dz * step;
    if (left - step < 0.015 && Math.abs(turnTo(p.yaw, p.face)) <= 0.9) {
      if (++p.leg >= p.path.length) {
        p.path = null;
        p.v = 0;
        if (p.endYaw !== null) p.face = p.endYaw;
      }
    }
  }
  const t = turnTo(p.yaw, p.face);
  p.yaw += clamp(t, -3.2 * dt, 3.2 * dt) * Math.min(1, 0.3 + Math.abs(t) * 2);
  vset(p.pos, p.x + p.ox, 0, p.z + p.oz);
  stepFeet(p, dt, dx, dz);
}
// the feet: a planted one stays exactly where it is; one at a time is lifted and put down ahead
function stepFeet(p, dt, dx, dz) {
  const [a, b] = p.feet,
    going = p.path && p.v > 0.04;
  p.moving += ((going ? 1 : 0) - p.moving) * Math.min(1, 6 * dt);
  p.gap -= dt;
  const free = a.swing === 0 && b.swing === 0;
  if (free && p.gap <= 0 && p.sit < 0.02) {
    let pick = null,
      worst = going ? 0.06 : 0.075;
    for (const f of p.feet) {
      restSpot(p, f, p.pos[0], p.pos[2], p.yaw);
      let err = len2(f.tx - f.x, f.tz - f.z) + Math.abs(turnTo(f.yaw, f.tyaw)) * 0.16;
      if (going && f.side === p.lastFoot) err -= 0.2; // walking: left, right, left
      if (err > worst) ((worst = err), (pick = f));
    }
    if (pick) {
      pick.swing = 1e-4;
      pick.dur = going ? clamp(0.5 - (p.v - 0.55) * 0.2, 0.36, 0.55) : 0.34;
      pick.fx = pick.ankle[0];
      pick.fy = pick.ankle[1];
      pick.fz = pick.ankle[2];
      pick.fyaw = pick.yaw;
      pick.fheel = pick.heel;
      p.lastFoot = pick.side;
    }
  }
  for (const f of p.feet) {
    if (f.swing === 0) continue;
    const before = f.swing;
    f.swing = Math.min(1, f.swing + dt / f.dur);
    // where it will come down: ahead of where the body will be by then (re-aimed only while it is still early)
    if (before < 0.75) {
      const rem = (1 - f.swing) * f.dur;
      let ahead = going ? p.v * (rem + f.dur * 0.62) : 0;
      if (going) {
        const q = p.path[p.path.length - 1],
          rest = len2(q[0] - p.x, q[1] - p.z);
        ahead = Math.min(ahead, p.leg === p.path.length - 1 ? rest : rest + 0.1);
      }
      restSpot(p, f, p.pos[0] + dx * ahead, p.pos[2] + dz * ahead, going ? p.yaw + turnTo(p.yaw, p.face) * 0.6 : p.yaw);
    }
    if (f.swing >= 1) {
      f.x = f.tx;
      f.z = f.tz;
      f.yaw = f.tyaw;
      f.swing = 0;
      f.heel = 0;
      p.gap = going ? 0.06 : 0.02;
      if (going && typeof sfx === "function" && len2(p.x - BODY.x, p.z - BODY.z) < 7) sfx("stepSoft", p.pos, 0.35);
    }
  }
}
// ---------- posing: from where someone is and what their arms were told, to every part's matrix ----------
const T1 = v3(),
  T2 = v3(),
  T3 = v3(),
  POLE = v3(),
  FRONT = v3(),
  SF = v3(),
  SN = v3(),
  SW = v3(),
  UP = v3(0, 1, 0),
  DOWN = v3(0, -1, 0);
// the sole's ankle for a foot standing at (x, z) pointing yaw with its heel raised by `heel` about the ball of the foot
function footAnkle(o, k, x, z, yaw, heel) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    B = BONE.ball * k,
    A = BONE.ankle * k,
    back = B * Math.cos(heel) - A * Math.sin(heel),
    up = B * Math.sin(heel) + A * Math.cos(heel);
  return vset(o, x + c * (B - back), up, z + s * (B - back));
}
function poseFeet(p, hipX, hipZ) {
  for (const f of p.feet) {
    const c = Math.cos(f.yaw),
      s = Math.sin(f.yaw);
    if (f.swing === 0) {
      const behind = (hipX - f.x) * c + (hipZ - f.z) * s,
        heel = clamp((behind - 0.11) * 2.6, 0, 0.7) * p.moving;
      f.heel = heel;
      footAnkle(f.ankle, p.k, f.x, f.z, f.yaw, heel);
    } else {
      const u = f.swing,
        t = smooth(u);
      footAnkle(T1, p.k, f.tx, f.tz, f.tyaw, 0);
      vset(
        f.ankle,
        lerp(f.fx, T1[0], t),
        lerp(f.fy, T1[1], t) + Math.sin(Math.PI * u) * (0.055 + 0.03 * p.moving),
        lerp(f.fz, T1[2], t),
      );
      f.heel = f.fheel * Math.max(0, 1 - u * 2.2) ** 2 - Math.sin(Math.PI * clamp((u - 0.45) / 0.55, 0, 1)) * 0.18;
    }
  }
}
// posing is cut into small steps: the browser only works numbers out in place in a small function, else each one goes on the heap
const HIPS = v3(); // where the hips are this moment, handed from step to step
// the matrices of one person for this moment
function personPose(p, dt) {
  poseWeight(p, dt);
  poseHips(p, dt);
  poseTrunk(p, dt);
  poseHead(p, dt);
  poseLegs(p);
  for (let i = 0; i < 2; i++) poseArm(p, i, dt);
  poseWrite(p);
}
// where someone stands, how far down they sit, and which foot the weight is over
function poseWeight(p, dt) {
  const R = p.root;
  p.t += dt;
  p.breath += dt * (p.shut ? 1.1 : 1.7 + p.moving);
  const c = Math.cos(p.yaw),
    s = Math.sin(p.yaw);
  vset(R.p, p.pos[0], 0, p.pos[2]);
  vset(R.z, c, 0, s);
  vset(R.x, s, 0, -c);
  vset(R.y, 0, 1, 0);
  // sitting down and getting up takes 1.2 s: the feet stay, the hips travel back and down
  p.sit = clamp(p.sit + (p.sitting ? dt : -dt) / (p.seat && p.seat.h < 0.2 ? 1.8 : 1.25), 0, 1);
  const S = smooth(p.sit);
  p.crouch += (p.crouchWant - p.crouch) * Math.min(1, 3.2 * dt);
  // the weight goes over the foot that stands, and shifts now and then when idle
  const [fl, fr] = p.feet;
  let over = 0;
  if (fl.swing > 0) over = -Math.sin(Math.PI * fl.swing) * 0.03;
  else if (fr.swing > 0) over = Math.sin(Math.PI * fr.swing) * 0.03;
  else over = Math.sin(p.t * 0.43) * Math.sin(p.t * 0.17 + 1) * 0.028 * (1 - p.moving);
  p.sway += (over - p.sway) * Math.min(1, 7 * dt);
  let hx = p.pos[0] + s * p.sway,
    hz = p.pos[2] - c * p.sway;
  if (S > 0 && p.seat) {
    hx = lerp(hx, p.seat.x, S);
    hz = lerp(hz, p.seat.z, S);
  }
  HIPS[0] = hx;
  HIPS[2] = hz;
}
// how high the hips are
function poseHips(p, dt) {
  const k = p.k,
    hx = HIPS[0],
    hz = HIPS[2],
    s = Math.sin(p.yaw),
    c = Math.cos(p.yaw),
    S = smooth(p.sit);
  poseFeet(p, hx, hz);
  // how high the hips can be with both feet on the floor
  const L = (BONE.thigh + BONE.shin) * k - 0.002;
  let hy = BONE.hip * k - p.crouch * 0.34 * k;
  if (S < 0.5)
    for (const f of p.feet) {
      const w = BONE.hipX * k * f.side,
        far = len2(hx + s * w - f.ankle[0], hz - c * w - f.ankle[2]);
      hy = Math.min(hy, f.ankle[1] + Math.sqrt(Math.max(0, L * L - far * far)));
    }
  hy = Math.min(hy, p.hipY + 0.9 * dt); // it rises softly and sinks at once
  p.hipY = hy;
  if (p.seat) hy = lerp(hy, p.seat.h + 0.082 * k, S);
  HIPS[1] = hy;
}
// the pelvis and chest: bending, leaning, breathing
function poseTrunk(p, dt) {
  const k = p.k,
    R = p.root,
    P = p.pelvis,
    C = p.chest,
    S = smooth(p.sit),
    [fl, fr] = p.feet;
  // bending while getting down or up, and reaching
  const bend = Math.sin(Math.PI * p.sit) * 0.45 + p.crouch * 0.45 + p.moving * 0.05;
  p.leanV = (p.leanV + (p.leanWant - p.lean) * 25 * dt) * Math.max(0, 1 - 10 * dt);
  p.lean += p.leanV * dt;
  p.tilt += (p.tiltWant - p.tilt) * Math.min(1, 3 * dt);
  p.twist += (p.twistWant - p.twist) * Math.min(1, 3.5 * dt);
  const step = (fr.swing > 0 ? Math.sin(Math.PI * fr.swing) : 0) - (fl.swing > 0 ? Math.sin(Math.PI * fl.swing) : 0);
  vset(P.p, 0, 0, 0);
  IN[0] = 0;
  IN[1] = 0;
  IN[2] = 0;
  IN[3] = bend * 0.45 + p.lean * 0.3 - (p.seat && p.seat.h < 0.2 ? 0.2 * S : 0);
  IN[4] = step * 0.07 + p.twist * 0.3;
  IN[5] = -p.sway * 0.8;
  childOf(P, R);
  vcopy(P.p, HIPS);
  const br = Math.sin(p.breath);
  IN[0] = 0;
  IN[1] = BONE.waist * k + br * 0.004;
  IN[2] = 0;
  IN[3] = bend * 0.55 + p.lean * 0.7 - br * 0.012;
  IN[4] = -step * 0.14 + p.twist * 0.7;
  IN[5] = p.tilt + p.sway * 0.7;
  childOf(C, P);
}
// both legs, from the hips to where the feet are
function poseLegs(p) {
  const k = p.k,
    R = p.root,
    P = p.pelvis,
    S = smooth(p.sit);
  // legs
  for (let i = 0; i < 2; i++) {
    const f = p.feet[i];
    IN[0] = BONE.hipX * k * f.side;
    IN[1] = 0;
    IN[2] = 0;
    atIn(f.hip, P);
    IN[0] = f.side * (0.12 + S * 0.06);
    IN[1] = S * (p.seat && p.seat.h < 0.2 ? 2.5 : 0.35);
    IN[2] = 1;
    alongIn(POLE, R);
    reach2(f.hip, f.ankle, p.legBones, POLE, f.knee, f.end);
    IN[0] = f.side * 0.1;
    IN[1] = S * 0.6;
    IN[2] = 1;
    alongIn(FRONT, R);
    frameBone(f.thigh, f.hip, f.knee, FRONT);
    frameBone(f.shin, f.knee, f.end, FRONT);
    const F = f.frame,
      yaw = f.swing > 0 ? f.fyaw + turnTo(f.fyaw, f.tyaw) * smooth(f.swing) : f.yaw,
      fc = Math.cos(yaw),
      fs = Math.sin(yaw),
      ch = Math.cos(f.heel),
      sh = Math.sin(f.heel);
    vcopy(F.p, f.ankle);
    vset(F.z, fc * ch, -sh, fs * ch);
    vset(F.y, fc * sh, ch, fs * sh);
    vcross(F.x, F.y, F.z);
  }
}
// every part's matrix, and roughly where someone is
function poseWrite(p) {
  const k = p.k,
    P = p.pelvis,
    C = p.chest,
    N = p.neck;
  // write them out
  const M = p.parts,
    room = roomAt(p.pos[0], 1, p.pos[2]) || p.room;
  p.room = room;
  frameMat(M.pelvis, P);
  frameMat(M.chest, C);
  frameMat(M.head, N);
  const shut = p.shut ? 0.16 : p.blink < 0.12 ? 0.18 : 1;
  IN[0] = clamp(p.glance, -1, 1) * 0.008;
  IN[1] = 0.124 * k;
  IN[2] = 0.093 * k;
  IN[3] = 0;
  IN[4] = 0;
  IN[5] = 0;
  childOf(p.eyes, N);
  frameMat(M.eyes, p.eyes, shut);
  // the mouth opens and closes while there is something being said, and hangs shut the rest of the time
  const open = p.talk > 0 ? Math.abs(Math.sin(p.t * 17) * Math.sin(p.t * 5.3 + 1)) : 0;
  IN[0] = 0;
  IN[1] = (0.055 - open * 0.006) * k;
  IN[2] = 0.0985 * k;
  IN[3] = IN[4] = IN[5] = 0;
  childOf(p.mouth, N);
  frameMat(M.mouth, p.mouth, 1 + open * 2.4);
  for (let i = 0; i < 2; i++) {
    const a = p.arms[i],
      f = p.feet[i];
    frameMat(M.upper[i], a.upper);
    frameMat(M.fore[i], a.fore);
    const cu = a.cur.curl,
      which = cu < 0.2 ? 0 : cu < 0.5 ? 1 : cu < 0.83 ? 2 : 3;
    for (let j = 0; j < 4; j++) {
      const h = M.hands[i][j];
      h.hidden = p.hidden || j !== which;
      if (!h.hidden) frameMat(h, a.frame);
    }
    frameMat(M.thigh[i], f.thigh);
    frameMat(M.shin[i], f.shin);
    frameMat(M.foot[i], f.frame);
  }
  // `at` says roughly where someone is; it changes in steps of 5 cm, so a standing body does not remake the lamps' shadows
  const qx = Math.round(p.pos[0] * 20) / 20,
    qz = Math.round(p.pos[2] * 20) / 20;
  p.at[0] = p.pos[0];
  p.at[2] = p.pos[2];
  const qy = Math.round(p.sit * 8) / 16;
  for (const m of p.movers) {
    m.at[0] = qx;
    m.at[1] = qy;
    m.at[2] = qz;
    m.room = room;
    if (!m.part.startsWith("hand")) m.hidden = p.hidden;
  }
}
// the head turns to what is looked at, as far as a neck goes; the eyes get there first
function poseHead(p, dt) {
  const k = p.k,
    C = p.chest;
  let yaw = Math.sin(p.t * 0.31) * Math.sin(p.t * 0.13) * 0.35,
    pitch = 0.04 + Math.sin(p.t * 0.23) * 0.04,
    at = p.letting ? "you" : p.look_;
  if (at === "you") at = typeof BODY !== "undefined" ? vset(p.lookAt, BODY.x, BODY.y + 1.6, BODY.z) : null;
  if (at) {
    IN[0] = 0;
    IN[1] = (BONE.neck + 0.12) * k - BONE.waist * k;
    IN[2] = 0;
    atIn(T2, C);
    vadd(T2, at, T2, -1);
    seenBy(T3, C, T2);
    yaw = Math.atan2(T3[0], T3[2]);
    pitch = Math.atan2(-T3[1], len2(T3[0], T3[2]));
    if (Math.abs(yaw) > 2.2) ((yaw = 0), (pitch = 0));
  }
  yaw = clamp(yaw, -1.2, 1.2);
  pitch = clamp(pitch, -0.45, 0.75);
  p.drop += (p.dropWant - p.drop) * Math.min(1, 1.6 * dt);
  p.nod *= 1 - Math.min(1, 1.5 * dt);
  p.headVY = (p.headVY + (yaw - p.headYaw) * 49 * dt) * Math.max(0, 1 - 14 * dt);
  p.headYaw += p.headVY * dt;
  p.headVP = (p.headVP + (pitch - p.headPitch) * 49 * dt) * Math.max(0, 1 - 14 * dt);
  p.headPitch += p.headVP * dt;
  p.glance = (yaw - p.headYaw) * -2.5;
  p.blink -= dt;
  if (p.blink < 0) p.blink = 2.5 + hash(p.t) * 4;
  IN[0] = 0;
  IN[1] = (BONE.neck - BONE.waist) * k;
  IN[2] = p.drop * 0.02;
  IN[3] = p.headPitch * 0.9 + p.drop + Math.sin(p.nod * 14) * p.nod * 0.16;
  IN[4] = p.headYaw;
  IN[5] = p.drop * 0.25;
  childOf(p.neck, C);
}
// where one arm should be this moment, blended from where it was, then bent to get there
function poseArm(p, i, dt) {
  armGoal(p, i);
  armBlend(p, i, dt);
  armBones(p, i);
}
// the goal: wrist (SW), fingers (SF) and palm (SN), in the world
function armGoal(p, i) {
  const a = p.arms[i],
    k = p.k,
    C = p.chest,
    f = p.feet[i],
    side = a.side,
    G = a.grip;
  IN[0] = side * BONE.shoulderX * k * p.w * 0.98;
  IN[1] = (BONE.chest - BONE.waist + 0.085) * k;
  IN[2] = -0.005;
  atIn(a.sh, C);
  IN[0] = side * 0.7;
  IN[1] = -0.45;
  IN[2] = -0.55;
  alongIn(POLE, C);
  if (a.kind === "rest") {
    const other = p.feet[1 - i],
      same = f,
      fwd = (other.ankle[0] - same.ankle[0]) * p.root.z[0] + (other.ankle[2] - same.ankle[2]) * p.root.z[2],
      sw = clamp(fwd * 0.85, -0.42, 0.42) * p.moving + Math.sin(p.breath * 0.5 + i) * 0.015,
      len = (BONE.upper + BONE.fore - 0.012) * k;
    IN[0] = side * (BONE.shoulderX * p.w + 0.038) * k;
    IN[1] = (BONE.chest - BONE.waist + 0.085) * k - Math.cos(sw) * len;
    IN[2] = Math.sin(sw) * len + 0.02;
    atIn(SW, C);
    IN[0] = 0;
    IN[1] = -Math.cos(sw + 0.12);
    IN[2] = Math.sin(sw + 0.12);
    alongIn(SF, C);
    IN[0] = -side;
    IN[1] = 0;
    IN[2] = 0;
    alongIn(SN, C);
  } else if (a.kind === "local") {
    pointOf(SW, C, a.pos);
    turnOf(SF, C, a.f);
    turnOf(SN, C, a.n);
  } else {
    if (a.kind === "lap") {
      vmix(a.pos, f.hip, f.knee, p.sit > 0.5 ? 0.62 : 0.4);
      a.pos[1] += 0.066 * k;
      vset(a.n, 0, -1, 0);
      vunit(vset(SF, f.knee[0] - f.hip[0], (f.knee[1] - f.hip[1]) * 0.5, f.knee[2] - f.hip[2]));
    } else {
      if (a.at) a.at(a.pos);
      if (a.hasF) vcopy(SF, a.f);
      else {
        // fingers carry on the way the forearm comes, laid flat on the thing
        vadd(T1, a.pos, a.n, -0.06);
        reach2(a.sh, T1, p.armBones, POLE, T2, T3);
        vset(SF, T3[0] - T2[0], T3[1] - T2[1], T3[2] - T2[2]);
      }
    }
    vcopy(SN, a.n);
    vadd(SF, SF, SN, -vdot(SF, SN));
    if (vdot(SF, SF) < 1e-6) vcopy(SF, p.root.z);
    vunit(SF);
    vadd(SW, vadd(SW, a.pos, SF, -G[0] * k), SN, -G[1] * k);
  }
}
// part of the way there, from where the arm was
function armBlend(p, i, dt) {
  const a = p.arms[i],
    C = p.chest,
    side = a.side;
  // blend from where the arm was (kept in the chest's frame, so it travels with the body)
  a.t = Math.min(1, a.t + dt / a.dur);
  const t = smooth(a.t);
  if (t < 1) {
    pointOf(T1, C, a.from.w);
    const lift = Math.sin(Math.PI * t) * Math.min(0.09, vdist(T1, SW) * 0.22); // out round the body, not through it
    vmix(SW, T1, SW, t);
    vadd(SW, SW, p.root.z, lift * (a.kind === "lap" ? 0 : 0.8));
    vadd(SW, SW, p.root.x, lift * side * 0.6);
    turnOf(T2, C, a.from.f);
    vunit(vmix(SF, T2, SF, t));
    turnOf(T2, C, a.from.n);
    vunit(vmix(SN, T2, SN, t));
  }
  a.cur.curl = lerp(a.from.curl, a.curl, t);
}
// bend the arm to reach the wrist, and set the hand on the end of it
function armBones(p, i) {
  const a = p.arms[i],
    k = p.k,
    C = p.chest,
    side = a.side,
    G = a.grip;
  reach2(a.sh, SW, p.armBones, POLE, a.el, a.wr);
  // remember this pose in the chest's frame
  vadd(T2, a.wr, C.p, -1);
  seenBy(a.cur.w, C, T2);
  seenBy(a.cur.f, C, SF);
  seenBy(a.cur.n, C, SN);
  IN[0] = side * 0.15;
  IN[1] = 0;
  IN[2] = 1;
  alongIn(FRONT, C);
  frameBone(a.upper, a.sh, a.el, FRONT);
  frameBone(a.fore, a.el, a.wr, FRONT);
  // the hand: fingers along SF, palm towards SN
  const H = a.frame;
  vcopy(H.p, a.wr);
  vunit(vset(H.y, -SF[0], -SF[1], -SF[2]));
  vunit(vadd(H.z, SN, H.y, -vdot(SN, H.y)));
  vcross(H.x, H.y, H.z);
  IN[0] = 0;
  IN[1] = -G[0] * k;
  IN[2] = G[1] * k;
  atIn(a.touch, H);
  // how far the hand is from the thing it was told to touch (0 while still on its way)
  let ex = 0,
    ey = 0,
    ez = 0;
  if (a.t >= 1 && (a.kind === "world" || a.kind === "lap")) {
    ex = a.touch[0] - a.pos[0];
    ey = a.touch[1] - a.pos[1];
    ez = a.touch[2] - a.pos[2];
  }
  a.err = Math.sqrt(ex * ex + ey * ey + ez * ez);
}
// someone already seated when the place opens
function personSeated(p, seat) {
  p.seat = seat;
  p.sitting = true;
  p.sit = 1;
  p.hipY = seat.h + 0.082 * p.k;
  const f = seatFront(p, seat);
  personPlace(p, f[0], f[2], seat.yaw);
}
// take everyone out (a new place opens)
function peopleClear() {
  PEOPLE.length = 0;
  PLACE.movers = PLACE.movers.filter(m => !m.person);
}
