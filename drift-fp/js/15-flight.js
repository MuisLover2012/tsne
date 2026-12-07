// ===== flight =====
let SHIP = { p: [0, 0, 0], v: [0, 0, 0], cd: 0, bank: 0, yr: 0 },
  CHASE = { p: [0, 0, 0], r: [1, 0, 0], u: [0, 1, 0], f: [0, 0, 1], off: null },
  FLYVIEW = "chase",
  RAIDERS = [],
  SBOLTS = [],
  PARTS = [];
const DOCK_PT = add(C_BAY, [0, 0, C_BAYS[2] / 2 + 40]);
// ===== the Breakers: a ship graveyard out past the Concord. Ships the fleet gave up on drift here, and crews from every
// part of the fleet come out in tugs to cut them up. A broken ring, a gutted hull, a ship snapped in two, and the junk between =====
const YS = 3,
  YARD = [-5600, -900, 5200],
  YB = basis(norm(YARD)),
  YD = v => add(add(mul(YB.r, v[0]), mul(YB.u, v[1])), mul(YB.f, v[2])),
  YW = v => add(YARD, YD(v));
const invW = (m, w) => {
  const d = sub(w, m.pos);
  return [dot(d, m.r), dot(d, m.u), dot(d, m.f)];
};
// a hull stripped down to its ribs: square frames every 40 m, plates missing, decks open to space; brk: which end snapped off (1: +z, -1: -z, 2: both)
function hullQuads(L, X, Y, strip, brk, paint) {
  const q = [],
    SG = 40,
    n = Math.max(2, Math.round(L / SG)),
    z0 = (-n * SG) / 2;
  for (let k = 0; k <= n; k++) {
    const z = z0 + k * SG,
      end = ((brk === 1 || brk === 2) && k >= n - 1) || ((brk === -1 || brk === 2) && k <= 1);
    for (const [x, y, sx, sy] of [
      [0, Y / 2, X + 6, 6],
      [0, -Y / 2, X + 6, 6],
      [X / 2, 0, 6, Y],
      [-X / 2, 0, 6, Y],
    ])
      if (!end || rnd() < 0.45) box(q, x, y, z, sx, sy, 5, 15);
    if (k === n) break;
    for (const [x, y, sx, sy, m] of [
      [0, Y / 2 + 1.5, X - 6, 3, 12],
      [0, -Y / 2 - 1.5, X - 6, 3, 12],
      [X / 2 + 1.5, 0, 3, Y - 6, 3],
      [-X / 2 - 1.5, 0, 3, Y - 6, 3],
    ]) {
      if (rnd() < (end ? strip + 0.3 : strip)) continue;
      const ln = end ? SG * (0.25 + rnd() * 0.7) : SG - 4,
        zz = (brk === -1 || brk === 2) && k <= 1 ? z + SG - 2 - ln / 2 : z + 2 + ln / 2;
      box(q, x, y, zz, sx, sy, ln, rnd() < 0.14 ? paint : rnd() < 0.12 ? 1 : (k + (x > 0)) % 2 ? 13 : 14, 0, 0, m);
    }
    if (rnd() < 0.75) box(q, 0, -Y / 6, z + SG / 2, X - 10, 2, SG - 5, 15, 0, 0, 12); // a deck, open to space
    if (rnd() < 0.18) box(q, (rnd() - 0.5) * X * 0.6, -Y / 6 + 1.6, z + SG / 2, 3, 1, 3, rnd() < 0.5 ? 2 : 3, 1, 0, 4);
    if (k % 3 === 1) box(q, (k % 2 ? 1 : -1) * (X / 2 + 4), Y / 2 + 4, z, 4, 4, 4, k % 6 === 1 ? 2 : 12, 1);
  } // claim beacons and work floods            // an emergency lamp still dying inside
  if (brk !== -1 && brk !== 2) {
    box(q, 0, 0, z0 - 28, X * 0.75, Y * 0.75, 56, 14);
    box(q, 0, 0, z0 - 62, X * 0.4, Y * 0.4, 12, 15);
  } // the bow, still whole
  if (brk !== 1 && brk !== 2) for (const s of [-1, 1]) box(q, (s * X) / 4, 0, -z0 + 22, X / 3, X / 3, 44, 15); // engine bells, cold for years
  return q;
}
// a broken arc of habitat ring, plates peeled off and the ribs showing through
function arcQuads(Rb, r, a0, a1) {
  const q = [],
    N = 46,
    n = 8,
    P = (t, f, rr) => [(Rb + rr * Math.cos(f)) * Math.cos(t), rr * Math.sin(f), (Rb + rr * Math.cos(f)) * Math.sin(t)],
    Nm = (t, f) => [Math.cos(f) * Math.cos(t), Math.sin(f), Math.cos(f) * Math.sin(t)];
  for (let i = 0; i < N; i++) {
    const t0 = a0 + ((a1 - a0) * i) / N,
      t1 = a0 + ((a1 - a0) * (i + 1)) / N,
      end = i < 2 || i > N - 3;
    for (let j = 0; j < n; j++) {
      const f0 = ((j - 0.5) / n) * Math.PI * 2,
        f1 = ((j + 0.5) / n) * Math.PI * 2,
        nm = Nm((t0 + t1) / 2, (f0 + f1) / 2);
      if (rnd() < (end ? 0.55 : 0.27)) continue;
      const c = rnd() < 0.1 ? 1 : (i + j) % 2 ? 13 : 14;
      q.push({ n: nm, v: [P(t0, f0, r), P(t0, f1, r), P(t1, f1, r), P(t1, f0, r)], col: c, em: 0 });
      q.push({ n: mul(nm, -1), v: [P(t1, f0, r - 2), P(t1, f1, r - 2), P(t0, f1, r - 2), P(t0, f0, r - 2)], col: 15, em: 0 }); // the inside of the plate
      if (rnd() < 0.05)
        q.push({
          n: nm,
          v: [
            P(t0 + (t1 - t0) * 0.3, f0 + 0.1, r + 0.6),
            P(t0 + (t1 - t0) * 0.3, f0 + 0.25, r + 0.6),
            P(t0 + (t1 - t0) * 0.5, f0 + 0.25, r + 0.6),
            P(t0 + (t1 - t0) * 0.5, f0 + 0.1, r + 0.6),
          ],
          col: rnd() < 0.5 ? 2 : 3,
          em: 1,
        });
    }
    if (i % 3 === 0)
      for (let j = 0; j < n; j++) {
        const f0 = (j / n) * Math.PI * 2,
          f1 = ((j + 1) / n) * Math.PI * 2,
          tt = t0 + (t1 - t0) * 0.15; // a rib
        q.push({
          n: Nm(t0, (f0 + f1) / 2),
          v: [P(t0, f0, r + 3), P(t0, f1, r + 3), P(tt, f1, r + 3), P(tt, f0, r + 3)],
          col: 15,
          em: 0,
        });
      }
  }
  return q;
}
function tugQuads(col) {
  const q = [];
  loft(
    q,
    HULLP,
    [
      [-8, 3.6, 3],
      [-6, 4.6, 3.6],
      [5, 4.6, 3.6],
      [8, 3, 2.6],
    ],
    alt(14, 13),
  );
  loft(
    q,
    OCT,
    [
      [0, 0.2, 0.1, 0, 3.4],
      [1, 2.6, 1, 0, 4.2],
      [5, 2.2, 0.8, 0, 4],
      [6, 0.2, 0.1, 0, 3.4],
    ],
    11,
    1,
  );
  for (const x of [-1.3, 1.3]) nozzle(q, x, 0, -8.2, 1.05);
  loft(
    q,
    OCT,
    [
      [8, 1, 1],
      [13, 0.8, 0.8],
    ],
    15,
  );
  mirror(s => {
    loft(
      q,
      OCT,
      [
        [8, 0.5, 0.5, s * 3, -2],
        [15, 0.4, 0.4, s * 3, -2],
      ],
      15,
    );
    box(q, s * 3, -2, 15.2, 0.8, 0.8, 0.4, 4, 1);
    box(q, s * 4.65, 0, 0, 0.3, 2.4, 9, col, 1, 0, s > 0 ? 1 : 2);
  });
  box(q, 0, 3.9, -5, 1, 0.6, 1, 12, 1, 0, 4);
  return q;
}
function tenderQuads() {
  const q = [];
  box(q, 0, 0, 0, 70, 22, 110, 13);
  box(q, 0, 14, -20, 40, 8, 40, 14);
  box(q, 0, 0, -58, 50, 16, 8, 15);
  for (let z = -48; z <= 48; z += 8)
    for (const s of [-1, 1]) {
      box(q, s * 35.3, 4, z, 0.5, 3, 5, rnd() < 0.7 ? 4 : 12, 1, 0, s > 0 ? 1 : 2);
    } // lit windows: someone lives here
  box(q, 0, 11.3, 30, 60, 0.5, 40, 15, 0, 0, 4);
  for (let x = -26; x <= 26; x += 13) box(q, x, 11.8, 30, 6, 0.5, 2, 5, 1, 0, 4); // the cargo deck, green guide lights
  box(q, 20, 24, 10, 4, 30, 4, 15);
  box(q, 20, 38, 30, 4, 4, 44, 15);
  box(q, 20, 34, 52, 2, 8, 2, 15);
  box(q, 20, 29.5, 52, 4, 1, 4, 12, 1, 0, 8); // a crane with a floodlight
  for (const x of [-12, -6, 0, 6, 12]) nozzle(q, x, 0, -55.4, 2.8);
  return q;
}
function bargeQuads() {
  const q = [];
  loft(
    q,
    HULLP,
    [
      [-28, 7, 3],
      [-24, 8, 3.2],
      [22, 8, 3.2],
      [28, 5, 2.4],
    ],
    alt(14, 15),
  );
  loft(
    q,
    OCT,
    [
      [18, 0.2, 0.1, 0, 3],
      [19, 3.6, 1.6, 0, 4.6],
      [25, 3, 1.2, 0, 4.2],
      [26, 0.2, 0.1, 0, 3.4],
    ],
    13,
  );
  box(q, 0, 6.4, 22, 5, 0.3, 3, 10, 1, 0, 4);
  for (const [x, z, s] of [
    [-3, -10, 11],
    [4, 4, 9],
    [-2, 12, 8],
  ])
    box(q, x, 3 + s / 2, z, s, s * 0.8, s * 1.2, rnd() < 0.5 ? 1 : 14, 0, rnd() * 0.4);
  for (const s of [-1, 1]) nozzle(q, s * 5, 0, -28.5, 1.45);
  box(q, 8.2, 0, 0, 0.4, 2, 8, 4, 1, 0, 1);
  box(q, -8.2, 0, 0, 0.4, 2, 8, 4, 1, 0, 2);
  return q;
}
function junkQuads() {
  const q = [],
    cl = [
      [-430, 420, -60, 180, 200],
      [0, -620, 0, 240, 90],
      [60, 120, 40, 500, 260],
      [-200, -260, 0, 500, 350],
      [650, 400, -100, 200, 260],
      [-750, -100, 50, 150, 300],
    ];
  for (const [cx, cy, cz, sx, sy] of cl)
    for (let i = 0; i < 90; i++) {
      const s = (1.5 + Math.pow(rnd(), 2.5) * 16) * 2;
      box(
        q,
        (cx + (rnd() - 0.5) * sx * 2) * YS,
        (cy + (rnd() - 0.5) * sy * 2) * YS,
        (cz + (rnd() - 0.5) * 260) * YS,
        s,
        s * (0.2 + rnd() * 0.8),
        s * (0.5 + rnd()),
        rnd() < 0.15 ? 1 : rnd() < 0.5 ? 14 : 15,
        0,
        rnd() * 3,
      );
    }
  return q;
}
const yb = (f, u) => {
  const b = basis(YD(f), YD(u));
  return b;
};
seed = 211;
const Y_PIECES = [
  // [name, kind, centre (yard space), forward, up, size...]
  { n: "ring", c: [-40, 650, -80], f: [0, 1, 0.15], u: [0, -0.15, 1], Rb: 290, r: 34, a0: -0.35, a1: 3.7 },
  { n: "gutted", c: [40, 150, 0], f: [1, 0.12, 0.22], u: [0, 1, 0], L: 720, X: 110, Y: 90, strip: 0.45, brk: 0, paint: 7 },
  { n: "halfA", c: [-540, -640, 90], f: [1, -0.06, 0.1], u: [0, 1, 0.1], L: 440, X: 130, Y: 110, strip: 0.28, brk: 1, paint: 8 },
  {
    n: "halfB",
    c: [450, -660, -40],
    f: [1, 0.12, -0.18],
    u: [0.35, 1, 0],
    L: 400,
    X: 130,
    Y: 110,
    strip: 0.32,
    brk: -1,
    paint: 8,
  },
  {
    n: "frag1",
    c: [-370, -200, 120],
    f: [0.6, 0.5, 0.3],
    u: [0, 1, 0],
    L: 120,
    X: 54,
    Y: 44,
    strip: 0.4,
    brk: 2,
    paint: 1,
    tumble: 0.05,
  },
  {
    n: "frag2",
    c: [390, -330, -70],
    f: [-0.5, 0.8, 0.2],
    u: [1, 0, 0],
    L: 100,
    X: 46,
    Y: 40,
    strip: 0.4,
    brk: 2,
    paint: 1,
    tumble: -0.04,
  },
];
const scaleQ = (q, k) => {
  for (const o of q) o.v = o.v.map(v => mul(v, k));
  return q;
};
for (const p of Y_PIECES) {
  const b = yb(p.f, p.u);
  p.m = p.Rb
    ? mesh(scaleQ(arcQuads(p.Rb, p.r, p.a0, p.a1), YS), YW(mul(p.c, YS)), b, 20000, (p.Rb + p.r + 20) * YS)
    : mesh(scaleQ(hullQuads(p.L, p.X, p.Y, p.strip, p.brk, p.paint), YS), YW(mul(p.c, YS)), b, 20000, (p.L / 2 + 80) * YS);
  for (const k of ["L", "X", "Y", "Rb", "r"]) if (p[k]) p[k] *= YS;
  if (p.tumble) p.b0 = { r: p.m.r, u: p.m.u, f: p.m.f };
}
const YP = Object.fromEntries(Y_PIECES.map(p => [p.n, p]));
const Y_JUNK = mesh(junkQuads(), YARD, YB, 15000, 900 * YS);
const TENDER = mesh(tenderQuads(), YW([900, 1050, -600]), yb([-1, 0, 0.4], [0, 1, 0]), 6000, 90);
// spots on a hull: [piece, side (0 +x, 1 -x, 2 +y, 3 -y), along (-1..1), across (-1..1)] -> a world point and the way out
function yardSpot(pn, side, a, c) {
  const p = YP[pn],
    m = p.m;
  if (p.Rb) {
    const t = p.a0 + (p.a1 - p.a0) * (a * 0.5 + 0.5),
      rr = p.Rb + p.r + 1;
    return { p: toW(m, [rr * Math.cos(t), 0, rr * Math.sin(t)]), n: norm(add(mul(m.r, Math.cos(t)), mul(m.f, Math.sin(t)))) };
  }
  const l = [0, 0, a * p.L * 0.42],
    ax = side >> 1,
    sg = side & 1 ? -1 : 1;
  l[ax] = sg * ((ax ? p.Y : p.X) / 2 + 3);
  l[1 - ax] = c * (ax ? p.X : p.Y) * 0.35;
  const nl = [0, 0, 0];
  nl[ax] = sg;
  return { p: toW(m, l), n: norm(add(mul(m.r, nl[0]), mul(m.u, nl[1]))) };
}
// the crews at work: tugs from all over the fleet, each with a torch going
const Y_CREWS = [
  ["gutted", 0, 0.5, 0.2, "Salvage Union", 4],
  ["gutted", 2, -0.4, 0, "Foundry Hulls", 3],
  ["halfA", 3, 0.2, -0.3, "Unregistered", 2],
  ["halfB", 0, -0.2, 0.3, "Ark Meridian", 5],
  ["ring", 0, 0.3, 0, "Lantern Reach", 11],
  ["halfA", 2, -0.6, 0.2, "Outer Drift", 10],
].map(([pn, s, a, c, who, col]) => {
  const sp = yardSpot(pn, s, a, c),
    pos = add(sp.p, mul(sp.n, 13));
  return {
    who,
    torch: sp.p,
    m: mesh(tugQuads(col), pos, basis(mul(sp.n, -1), Math.abs(sp.n[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0]), 900, 12),
  };
});
// open salvage: free for anyone who suits up and cuts; each spot gives once a day
const Y_SALV = [
  ["gutted", 1, -0.7, 0.3],
  ["gutted", 3, 0.1, -0.2],
  ["gutted", 2, 0.75, 0.1],
  ["gutted", 0, -0.2, -0.3],
  ["halfA", 0, -0.5, 0.2],
  ["halfA", 1, 0.4, -0.1],
  ["halfA", 2, 0.6, -0.3],
  ["halfB", 1, 0.3, 0.2],
  ["halfB", 2, -0.6, 0],
  ["halfB", 3, 0.5, -0.2],
  ["ring", 0, -0.7, 0],
  ["ring", 0, 0.85, 0],
  ["ring", 0, 0, 0],
  ["gutted", 1, 0.4, -0.3],
  ["halfA", 3, -0.2, 0.2],
  ["halfB", 0, 0.6, -0.2],
].map(([pn, s, a, c], i) => ({ id: i, ...yardSpot(pn, s, a, c) }));
const BARGES = [0, 1, 2].map(i => ({
  A: YW([-600 + i * 480, -360, -2000]),
  B: add(DOCK_PT, [i * 60 - 60, -40, 260 + i * 40]),
  ph: i * 2.1,
  sp: 0.018 + i * 0.004,
  m: mesh(bargeQuads(), YARD.slice(), null, 2500, 30),
}));
const YARDM = () => [...Y_PIECES.map(p => p.m), Y_JUNK, TENDER, ...Y_CREWS.map(c => c.m), ...BARGES.map(b => b.m)];
const SCRAP = ["plate", "copper", "circuit", "powercell", "gyro", "coupling", "navcore", "nameplate"],
  SCRAPW = [26, 20, 18, 10, 10, 7, 6, 3];
const yardDay = () => Math.floor((S.clock - 360) / 1440);
const salvOpen = s => (S.f.salv || {})[s.id] !== yardDay();
function nearSalv(p) {
  let best = null,
    bd = 1e9;
  for (const s of Y_SALV) {
    if (!salvOpen(s)) continue;
    const d = len(sub(s.p, p));
    if (d < bd) {
      bd = d;
      best = s;
    }
  }
  return best && { s: best, d: bd };
}
function cutSalvage(s) {
  S.f.salv = S.f.salv || {};
  S.f.salv[s.id] = yardDay();
  const got = [];
  for (let k = 0; k < 2 + (rnd() < 0.4 ? 1 : 0); k++) {
    let r = Math.random() * SCRAPW.reduce((a, b) => a + b),
      i = 0;
    while ((r -= SCRAPW[i]) > 0) i++;
    addItem(SCRAP[i]);
    got.push(CI[SCRAP[i]].n);
  }
  if (Math.random() < 0.15) {
    addItem("implwreck");
    got.push("a dead module!");
  }
  boom(s.p, 24, [4, 3, 12]);
  snd("boom");
  rumble(200, 0.5, 0.4);
  toast("<b>Salvage cut loose</b><br><small>" + got.join(", ") + "</small>", 3);
}
// the tender buys scrap at Union rates, no questions asked
function sellTender() {
  let n = 0,
    cr = 0;
  for (const id of SCRAP) {
    const k = (S.items || {})[id] || 0;
    if (!k) continue;
    n += k;
    cr += Math.round(CI[id].v * 0.9 * (has("f2") ? 1.25 : 1)) * k;
    delete S.items[id];
  }
  if (!n) return toast('Tender: "Nothing in your hold, drifter. Suit up and cut something."', 3);
  S.cr += cr;
  snd("blip");
  if (cr >= 40) addRep("union", 1);
  toast(
    "<b>Sold " +
      n +
      " pieces of scrap to the tender: +" +
      cr +
      ' cr</b><br><small>"Union rates. Mind the torches on your way out."</small>',
    3.5,
  );
}
// collisions: hull boxes and the ring's tube
function yardHit(p) {
  const out = (n, d) => ({ n: norm(n), d });
  for (const pc of Y_PIECES) {
    const m = pc.m,
      l = invW(m, p);
    if (pc.Rb) {
      const rr = Math.hypot(l[0], l[2]);
      let t = Math.atan2(l[2], l[0]);
      if (t < pc.a0) t += Math.PI * 2;
      if (t > pc.a1) continue;
      const dr = rr - pc.Rb,
        d = Math.hypot(dr, l[1]),
        R = pc.r + 4;
      if (d < R) {
        const nl = [(l[0] / rr) * dr, l[1], (l[2] / rr) * dr];
        return out(add(add(mul(m.r, nl[0]), mul(m.u, nl[1])), mul(m.f, nl[2])), R - d);
      }
      continue;
    }
    if (pc.tumble) continue;
    const h = [pc.X / 2 + 5, pc.Y / 2 + 5, pc.L / 2 + (pc.brk === 0 ? 70 : 30) * YS];
    if (Math.abs(l[0]) < h[0] && Math.abs(l[1]) < h[1] && Math.abs(l[2]) < h[2]) {
      const pen = h.map((v, i) => v - Math.abs(l[i])),
        i = pen.indexOf(Math.min(...pen)),
        ax = [m.r, m.u, m.f][i];
      return out(mul(ax, Math.sign(l[i]) || 1), pen[i]);
    }
  }
  {
    const l = invW(TENDER, p);
    const h = [40, 20, 62];
    if (Math.abs(l[0]) < h[0] && Math.abs(l[1]) < h[1] && Math.abs(l[2]) < h[2]) {
      const pen = h.map((v, i) => v - Math.abs(l[i])),
        i = pen.indexOf(Math.min(...pen));
      return out(mul([TENDER.r, TENDER.u, TENDER.f][i], Math.sign(l[i]) || 1), pen[i]);
    }
  }
  return null;
}
// every frame out there: torches spark, loose bits turn, barges haul scrap to the Concord and back
function yardTick(dt) {
  for (const p of Y_PIECES)
    if (p.tumble) {
      const b = p.b0,
        t = TIME * p.tumble,
        ax = p.b0.u;
      p.m.r = rotAx(b.r, ax, t);
      p.m.f = rotAx(b.f, ax, t);
    }
  for (const b of BARGES) {
    const w = TIME * b.sp + b.ph,
      k = 0.5 - 0.5 * Math.cos(w),
      dir = Math.sin(w) >= 0 ? 1 : -1,
      bs = basis(mul(sub(b.B, b.A), dir));
    b.m.pos = add(b.A, mul(sub(b.B, b.A), k));
    b.m.f = bs.f;
    b.m.r = bs.r;
    b.m.u = bs.u;
  }
  if (len(sub(YARD, CAM.p)) > 7000) return;
  for (const c of Y_CREWS) {
    if (Math.sin(TIME * 1.7 + c.torch[0]) < -0.4) continue;
    for (let i = 0; i < 2; i++)
      PARTS.push({
        p: c.torch.slice(),
        v: mul(norm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]), 6 + Math.random() * 22),
        l: 0.25 + Math.random() * 0.5,
        c: Math.random() < 0.5 ? 4 : Math.random() < 0.5 ? 3 : 12,
      });
  }
}
const nearYard = p => len(sub(YARD, p)) < 4800;
// walking around your own skiff: docked at the spire, or adrift wherever you left the controls
// things aboard your skiff: look at one to see what it is, E to use it
const RADIO = [
  '"...convoy six, hold your lane, the Concord has traffic at the bay..."',
  '"...Guard to all ships: a Kindled sighting on the Calyx. Check your neighbours\' hands..."',
  '"...Burn on schedule, the beam to the Calyx and the Warren hulls is raised for one day, ration your lamps..."',
  '"...anyone with spare filters, the Calyx is trading three for one..."',
  '"...Guard notice: Unvoted raiders sighted past the outer ring. Fly in pairs..."',
  '"...this is Ark Meridian, all quiet. Goodnight, fleet..."',
  '"...Union tender at the Breakers, buying plate, wire and couplings. Torches stay off the tagged hulls..."',
  '"...Foundry crew to anyone at the Breakers: the snapped hauler\'s reactor is ours, hands off..."',
];
const SHIP_USE = [
  {
    x: 2.0,
    y: 19.35,
    n: "Power core",
    a: "Recharge the shields",
    f: () => {
      if (S.shield >= 10) return toast("The shields are already at full charge.", 2);
      S.shield = 10;
      snd("blip");
      toast("You reroute the core. The skiff's shields are back to full.", 2.5);
    },
  },
  {
    x: 2.0,
    y: 22.8,
    n: "Coolant lines",
    a: "Check them",
    f: () => toast("Coolant for the engine. Warm, humming, holding. Nothing to fix.", 2.5),
  },
  {
    x: 6.3,
    y: 19.32,
    n: "Bunk",
    a: "Rest (+2 health, wake up here if you black out)",
    f: () => {
      S.f.bunk = 1;
      S.hp = Math.min(S.maxHp, S.hp + 2);
      S.mur = 0;
      S.sus = Math.max(0, (S.sus || 0) - 15);
      snd("blip");
      toast("You lie down for a while. You'll wake up here if you ever black out.", 3);
    },
  },
  {
    x: 8.6,
    y: 19.32,
    n: "Med pod",
    a: "Heal to full",
    f: () => {
      if (S.hp >= S.maxHp) return toast("You're in one piece already.", 2);
      S.hp = S.maxHp;
      snd("blip");
      toast("The pod hisses shut. A minute later you step out patched up. Health full.", 3);
    },
  },
  {
    x: 6.0,
    y: 22.8,
    n: "Armoury locker",
    a: "Restock pistol cells",
    f: () => {
      if (!S.hasSupp) {
        S.hasSupp = S.supp = 1;
        GUNM = gunModel(LOOK, S.supp);
        sfx("reload");
        return toast(
          "<b>Suppressor</b><br><small>There's one in the locker. You screw it on: quieter shots, a smaller flash, a little less punch. Take it off in your pack (I).</small>",
          4,
        );
      }
      if (S.mag >= MAGN() && S.res >= 48) return toast("Your cells are already topped up.", 2);
      S.mag = MAGN();
      S.res = Math.max(S.res, 48);
      sfx("reload");
      toast("Cells topped up: 12 / " + S.res + ".", 2);
    },
  },
  {
    x: 10.6,
    y: 19.2,
    n: "Galley",
    a: "Brew stim tea (move faster for 60 s)",
    f: () => {
      S.tea = 60;
      snd("blip");
      toast("Bitter and hot. Your legs feel lighter. Faster movement for 60 seconds.", 3);
    },
  },
  { x: 10.8, y: 22.85, n: "Ship's log", a: "Read your current job", f: () => toast("<b>Ship's log</b><br>" + objective(), 4) },
  {
    x: 14.0,
    y: 19.23,
    n: "Nav console",
    a: "Check the star chart",
    f: () => {
      const p = S.f.shipDocked ? DOCK_PT : S.flySave.p,
        km = q => Math.round(len(sub(q, p))) + " m";
      toast(
        "<b>Star chart</b><br>" +
          (S.f.shipDocked ? "Docked in the Loading Bay of the Concord." : "The Concord's Loading Bay: " + km(DOCK_PT)) +
          (S.f.job && !S.f.core ? "<br>Courier Quiet Vote: " + km(COURIER_POS) : "") +
          "<br>The Breakers (ship graveyard): " +
          km(YARD) +
          (S.f.pilAsk ? "<br>Brightest hull off the observation walk: LANTERN OF CALYX, hospital ark" : ""),
        4,
      );
      if (S.f.pilAsk) S.f.shipName = 1;
    },
  },
  {
    x: 14.0,
    y: 22.77,
    n: "Comms console",
    a: "Listen to the fleet radio",
    f: () => {
      snd("blip");
      toast(RADIO[((TIME / 4) | 0) % RADIO.length], 4);
    },
  },
];
function levelThing() {
  let best = null,
    bd = 1.5;
  for (const u of CUR.things) {
    const dx = u.x - P.x,
      dy = u.y - P.y,
      d = Math.hypot(dx, dy) || 0.01;
    if (d < bd && (dx * Math.cos(P.a) + dy * Math.sin(P.a)) / d > 0.5) {
      bd = d;
      best = u;
    }
  }
  return best;
}
function shipThing() {
  let best = null,
    bd = 1.5;
  for (const u of SHIP_USE) {
    const dx = u.x - P.x,
      dy = u.y - P.y,
      d = Math.hypot(dx, dy);
    if (d < bd && (dx * Math.cos(P.a) + dy * Math.sin(P.a)) / d > 0.5) {
      bd = d;
      best = u;
    }
  }
  return best;
}
function shipRoom(x) {
  return x < 4.5 ? "ENGINE ROOM" : x < 12 ? "CABIN" : "COCKPIT";
}
function standUp() {
  if (S.f.pro === 4) return toast("No time. The Concord has to hear this.", 2);
  if (RAIDERS.length) return toast("Not with raiders on your tail.", 2);
  leaveHelm();
}
