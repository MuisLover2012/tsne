// ===== fleet-ships: the kinds of ships in the fleet. No two people built alike, and nobody has had new plate for a very long time: each kind has its own
// shape, its own stuff (white enamel, rust, bone, black steel, ochre tanks, wood and cloth, green copper, blue paint) and its own lights. Metres; bow +x.
// FLEET_KINDS[id](S, r): build one with S, the small set of tools of fleetTools. fleetMesh(id): that ship, made once, for near by (36e, 73).
// fleetFar(B, r, p, l, id): a small plain one of the same kind and colours, for the hundreds far off =====
const FLEET_IRON = [0.29, 0.27, 0.28], FLEET_DARK = [0.09, 0.09, 0.12], FLEET_AMBER = [1, 0.66, 0.3], FLEET_COLD = [0.66, 0.84, 1]; // prettier-ignore
const FLEET_MADE = {};
// tools to build a ship with, in mesh B at p, turned by q: box(middle, half sizes, colour, o), and what is made of it
function fleetTools(B, r, p = [0, 0, 0], q = [0, 0, 0, 1]) {
  const U = CONCORD_UNIT, S = {}; // prettier-ignore
  const shade = (c, a = 0.78, b = 0.42) => { const k = a + b * r(); return c.map(v => v * k); }; // prettier-ignore
  S.shade = shade;
  // (o.q: turned about its own middle)
  S.box = (c, h, col, o = {}) => {
    const { q: own, ...rest } = o, at = quatPut(q, c); // prettier-ignore
    return concordBox(B, at.map((v, i) => (v + p[i]) / U), h.map(v => v / U), own ? concordTurn(q, own) : q, col, rest); // prettier-ignore
  };
  S.lamp = (c, h, col = FLEET_AMBER, glow = 0.4) => S.box(c, h, col, { glow, rim: 0 });
  // a skin round the x axis from x0 to x1: n sides, thick R(x); col(side, x) gives a colour or null (a hole). w: how much of its share a plate covers
  S.tube = (x0, x1, R, n, step, col, o = {}) => {
    const { y = 0, z = 0, w = 0.97, turn = 0, flat = 1, thick = 2, ...rest } = o, rad = typeof R === "function" ? R : () => R; // prettier-ignore
    for (let x = x0; x < x1 - 0.1; x += step) {
      const e = Math.min(x1, x + step), m = (x + e) / 2, R0 = rad(m); // prettier-ignore
      for (let k = 0; k < n; k++) {
        const c = col(k, m);
        if (!c) continue;
        const a = ((k + 0.5) / n) * 6.2832 + turn, up = thick * r(), Y = Math.cos(a) * (R0 + up) * flat, Z = Math.sin(a) * (R0 + up); // prettier-ignore
        S.box([m, y + Y, z + Z], [(e - x) / 2 - 0.4, thick, R0 * Math.tan(3.1416 / n) * w], c, { q: quatTurn([Math.atan2(Z, Y), 0, 0]), ...rest });
      }
    }
  };
  // a ball of plates round c
  S.ball = (c, R, rows, col, o = {}) => {
    for (let k = 0; k < rows; k++) {
      const la = ((k + 0.5) / rows - 0.5) * 3.1416, n = Math.max(4, Math.round(rows * 1.9 * Math.cos(la))); // prettier-ignore
      for (let m = 0; m < n; m++) {
        const lo = ((m + 0.5 * (k % 2)) / n) * 6.2832, own = concordTurn(quatTurn([0, -lo, 0]), quatTurn([0, 0, la])), v = quatPut(own, [R, 0, 0]); // prettier-ignore
        S.box(c.map((e, i) => e + v[i]), [1.5 + r(), (1.62 * R) / rows, (3.2 * R * Math.cos(la)) / n], col(k, m), { q: own, ...o });
      }
    }
  };
  // a lit row along x: windows on the face at c, out along y or z (axis 1, 2), l long either way
  S.row = (c, l, axis, size = 1.6, col = null) =>
    concordRow(r, l, (v, half, lampc, glow) => S.lamp([c[0] + v, c[1], c[2]], axis === 1 ? [half, 0.5, size] : [half, size, 0.5], col || lampc, glow));
  // a house on her back at x, y, z
  S.house = (x, y, z, high, wide, tint) => concordTower((up, u, v, [h, hu, hv], c, o) => S.box([x + v, y + up, z + u], [hv, h, hu], c, o), r, 0, 0, high, wide, tint);
  // her drives: a cone of plates open to the stern at x
  S.drive = (x, y, z, R, c) => {
    for (let i = 0; i < 3; i++) S.tube(x - R * 0.5 * (i + 1), x - R * 0.5 * i, R * (0.62 + i * 0.17), 9, R, () => shade(c), { y, z, thick: 1.4, rim: 0.8 });
    S.box([x + 1, y, z], [2, R * 0.5, R * 0.5], FLEET_DARK);
  };
  // a mast with its arms and a small lamp
  S.mast = (x, y, z, h, red = true) => {
    S.box([x, y + h / 2, z], [0.8, h / 2, 0.8], FLEET_IRON, { rim: 1 });
    S.box([x, y + h * 0.72, z], [0.6, 0.6, h * 0.16], FLEET_IRON);
    if (red) S.lamp([x, y + h, z], [1.2, 1.2, 1.2], CONCORD_LAMP[2], 0.6);
  };
  return S;
}
const FLEET_KINDS = {
  // a garden: white enamel gone yellow, four great barrels of glass with green light behind them, water in long tanks under her
  garden(S, r) {
    const white = [0.68, 0.68, 0.61], old = [0.56, 0.5, 0.36], moss = [0.25, 0.34, 0.2]; // prettier-ignore
    S.box([0, 0, 0], [270, 11, 11], FLEET_IRON);
    for (let k = 0; k < 4; k++) {
      const x = -172 + k * 104, R = 52 + 9 * (k % 2), dead = k === 2; // prettier-ignore
      S.tube(x, x + 80, R - 7, 14, 20, () => (r() < 0.12 ? null : S.shade(moss, 0.6, 0.8)), { thick: 1.5, w: 0.8, wear: 1 });
      if (!dead) for (let j = 0; j < 14; j++) for (let u = 0; u < 4; u++) if (r() < 0.62) { const a = ((j + 0.5) / 14) * 6.2832, d = R - 3; S.box([x + 10 + u * 20, Math.cos(a) * d, Math.sin(a) * d], [7 + 2 * r(), 0.6, 7.5], [0.42 + 0.2 * r(), 0.68, 0.3], { q: quatTurn([a, 0, 0]), glow: 0.01 + 0.09 * r() ** 2, rim: 0 }); } // prettier-ignore
      for (let u = 0; u <= 4; u++) S.tube(x + u * 20 - 1.4, x + u * 20 + 1.4, R + (u % 4 ? 0 : 4), 14, 3, () => S.shade(white), { thick: u % 4 ? 1.5 : 4, w: 1.06, wear: 0.5, rim: 0.8 });
      for (let j = 0; j < 14; j++) { const a = (j / 14) * 6.2832; S.box([x + 40, Math.cos(a) * (R + 1), Math.sin(a) * (R + 1)], [40, 1.4, 1.2], S.shade(white), { q: quatTurn([a, 0, 0]), wear: 0.6 }); } // prettier-ignore
      for (const e of [-8, 88]) S.tube(x + e - 7, x + e + 7, 24, 10, 14, () => S.shade(r() < 0.3 ? old : white), { thick: 3, wear: 0.6 });
    }
    for (const z of [-1, 1]) (S.tube(-190, 190, 12, 8, 42, () => S.shade([0.4, 0.5, 0.56]), { y: -74, z: z * 22, wear: 0.7 }), [-150, -40, 60, 160].forEach(x => S.box([x, -46, z * 14], [2, 24, 2], FLEET_IRON)));
    S.tube(226, 300, x => 34 - (x - 226) * 0.3, 10, 18, () => S.shade(r() < 0.2 ? old : white), { wear: 0.6 });
    S.tube(-262, -190, 36, 10, 24, () => S.shade(r() < 0.35 ? old : white), { wear: 0.7 });
    S.row([252, 6, 30], 20, 2);
    S.row([-226, 0, 40], 28, 2);
    S.row([-226, 0, -40], 28, 2);
    S.house(-226, 34, 0, 34, 12, white);
    S.drive(-264, 0, 0, 26, old);
  },
  // a hauler: nothing but a rusted deck as long as a street, and on it boxes in every colour there ever was
  hauler(S, r) {
    const rust = [0.42, 0.21, 0.12], C = [[0.55, 0.38, 0.14], [0.17, 0.35, 0.38], [0.5, 0.16, 0.11], [0.55, 0.51, 0.44], [0.22, 0.27, 0.4], [0.3, 0.36, 0.2], [0.36, 0.2, 0.13]]; // prettier-ignore
    for (let x = -290; x < 300; x += 40) for (const z of [-32, 0, 32]) S.box([x + 20, -6 + 1.5 * r(), z], [19.2, 5, 15.4], S.shade(rust), { wear: 1 });
    for (const z of [-50, 50]) for (let x = -290; x < 310; x += 60) (S.box([x + 28, -4, z], [27, 7, 2.5], S.shade([0.33, 0.19, 0.13])), S.lamp([x, 5, z], [1.5, 1.5, 1.5], FLEET_AMBER, 0.6));
    for (const y of [-26, -40]) for (const z of [-20, 20]) S.box([0, y, z], [270, 2, 2], FLEET_IRON, { rim: 1 });
    for (let x = -270; x < 280; x += 36) (S.box([x, -26, 0], [1.6, 16, 22], FLEET_IRON), S.box([x + 18, -33, 20], [19, 1, 1], FLEET_IRON, { q: quatTurn([0, 0, x % 72 ? 0.38 : -0.38]) }));
    for (let i = 0; i < 13; i++) for (let k = 0; k < 6; k++) {
      const high = r() < 0.14 ? 0 : r.int(1, i > 3 && i < 9 ? 5 : 3); // prettier-ignore
      for (let j = 0; j < high; j++) S.box([-176 + i * 36 + r() * 2, 7 + j * 13.4, -41 + k * 16.4], [16.6, 6.4, 7.5], S.shade(r.pick(C), 0.7, 0.55), { wear: 1, q: r() < 0.06 ? quatTurn([0, 0.12, 0.05]) : null });
    }
    S.box([-246, 32, 0], [34, 34, 42], S.shade([0.46, 0.42, 0.36]), { wear: 1 });
    S.box([-240, 76, 0], [22, 10, 50], S.shade([0.5, 0.46, 0.4]));
    for (const y of [10, 26, 42]) for (const z of [-43, 43]) S.row([-246, y, z], 32, 2);
    S.row([-216, 77, 50.6], 0, 2);
    S.box([-217.4, 78, 0], [0.6, 3.4, 46], FLEET_AMBER, { glow: 0.3, rim: 0 });
    S.mast(-250, 86, 12, 44);
    S.mast(286, 0, 0, 40);
    for (const z of [-30, 30]) S.drive(-292, -8, z, 24, rust);
  },
  // a wheel: baked clay and bone, mended with cloth and wine-red paint; it once turned, for the weight of it
  wheel(S, r) {
    const bone = [0.63, 0.55, 0.43], clay = [0.52, 0.31, 0.2], R = 168, N = 44; // prettier-ignore
    for (let k = 0; k < N; k++) {
      const a = ((k + 0.5) / N) * 6.2832, own = quatTurn([a, 0, 0]), at = (d, x, s = 0) => [x, Math.cos(a) * d - Math.sin(a) * s, Math.sin(a) * d + Math.cos(a) * s], w = (3.1416 * R) / N; // prettier-ignore
      const c = () => S.shade(r() < 0.2 ? clay : r() < 0.08 ? [0.36, 0.1, 0.1] : bone, 0.75, 0.45), part = Math.floor(k / 5.5); // prettier-ignore
      S.box(at(R, 0), [15, 11, w * 0.98], FLEET_DARK);
      if (part !== 5 || r() < 0.4) for (const x of [-12, 12]) S.box(at(R + 13 + 2 * r(), x), [11.4, 2.5, w * 0.95], c(), { q: own, wear: 0.55 });
      for (const x of [-1, 1]) (S.box(at(R, x * 25), [2.4, 11.5, w * 0.95], c(), { q: own, wear: 0.55 }), part !== 5 && concordRow(r, w, (v, half, lc, glow) => S.box(at(R + 1, x * 27.8, v), [0.6, 2.4, half], lc, { q: own, glow, rim: 0 })));
      S.box(at(R - 12, 0), [24, 2, w * 1.04], S.shade(clay), { q: own });
      if (r() < 0.22) S.box(at(R - 24, 6 * r()), [14, 11, 0.8], S.shade(r.pick([[0.5, 0.33, 0.12], [0.4, 0.13, 0.12], [0.24, 0.32, 0.34]])), { q: own, kind: "cloth" });
      if (k % 11 === 0) (S.box(at(R * 0.52, 0), [5, R * 0.42, 5], S.shade(bone), { q: own }), S.box(at(R * 0.5, 9), [2, R * 0.42, 2], S.shade(clay), { q: own }));
      if (k % 4 === 1) S.box(at(R + 26, 10 * (r() - 0.5)), [7 + 5 * r(), 10 + 8 * r(), 7], c(), { q: own, wear: 0.7 });
    }
    S.tube(-150, 140, x => (Math.abs(x) < 34 ? 31 : 19), 10, 29, () => S.shade(r() < 0.3 ? clay : bone), { wear: 0.6 });
    for (const z of [-20, 20]) (S.row([70, 4, z], 50, 2), S.row([-90, 2, z], 46, 2));
    S.ball([150, 0, 0], 26, 7, () => S.shade(bone), { wear: 0.5 });
    S.mast(176, 0, 0, 40);
    S.drive(-150, 0, 0, 22, clay);
  },
  // a spire: black steel, it stands up in the dark like a tower with nothing under it; fins of green copper, thin cold slits for windows
  spire(S, r) {
    const black = [0.15, 0.155, 0.19], green = [0.2, 0.42, 0.35]; // prettier-ignore
    for (let y = -330, w = 8, k = 0; y < 330; k++) {
      const h = 34 + 30 * r();
      w = y < -40 ? 6 + (y + 330) * 0.13 : Math.max(8, 52 - (y + 40) * 0.115);
      for (const s of [-1, 1]) {
        S.box([s * w * 0.5, y + h / 2, 0], [w * 0.5 - 0.6, h / 2 - 1, w * (0.72 + 0.12 * r())], S.shade(black), { wear: 0.35, rim: 0.9 });
        S.box([0, y + h / 2, s * w * 0.86], [w * 0.4, h / 2 - 3, 3 + 4 * r()], S.shade(black, 0.9, 0.7), { wear: 0.35, rim: 0.9 });
        for (const v of [-0.62, -0.38, 0.38, 0.62]) if (r() < 0.55) S.lamp([v * w, y + h * (0.4 + 0.2 * r()), s * w * 0.86], [0.8, h * (0.14 + 0.2 * r()), 0.8], r() < 0.75 ? FLEET_COLD : FLEET_AMBER, 0.2 + 0.4 * r());
        for (const v of [-0.4, 0, 0.4]) if (r() < 0.5) S.lamp([s * (w + 0.5), y + h * 0.5, v * w], [0.7, h * (0.14 + 0.2 * r()), 0.8], FLEET_COLD, 0.2 + 0.3 * r());
      }
      S.box([0, y, 0], [w * 1.08, 2, w * 1.02], [0.3, 0.25, 0.2], { rim: 1 });
      y += h;
    }
    // (three round terraces with roofs of green copper, and what hangs under them)
    for (const [y, R, n] of [[-52, 104, 22], [64, 78, 18], [150, 56, 14]]) for (let k = 0; k < n; k++) {
      const a = ((k + 0.5) / n) * 6.2832, own = quatTurn([0, -a, 0]), at = (d, up) => [Math.cos(a) * d, y + up, Math.sin(a) * d], w = (3.1416 * R) / n; // prettier-ignore
      if (r() < 0.07) continue;
      S.box(at(R * 0.68, 0), [R * 0.32, 2, w], S.shade(black, 0.9, 0.6), { q: own, wear: 0.4 });
      S.box(at(R * 0.74, 10 + 2 * r()), [R * 0.24, 1.6, w * 0.98], S.shade(r() < 0.15 ? [0.5, 0.27, 0.15] : green), { q: concordTurn(own, quatTurn([0, 0, -0.3])), wear: 0.8, rim: 0.9 });
      concordRow(r, w, (v, half, lc, glow) => S.box(at(R + 0.6, 4).map((c, i) => c + [-Math.sin(a), 0, Math.cos(a)][i] * v), [0.6, 1.8, half], r() < 0.6 ? FLEET_COLD : lc, { q: own, glow, rim: 0 }));
      if (r() < 0.45) S.box(at(R * (0.6 + 0.4 * r()), -14 - 16 * r()), [1.2, 14 + 14 * r(), 1.2], FLEET_IRON);
    }
    S.box([0, 396, 0], [2, 66, 2], FLEET_IRON, { rim: 1 });
    S.lamp([0, 462, 0], [2, 2, 2], CONCORD_LAMP[2], 0.8);
    S.box([0, -366, 0], [2, 40, 2], FLEET_IRON);
  },
  // a tanker: a cage of iron with yellow balls in it, black with soot where they were ever opened
  tanker(S, r) {
    const ochre = [0.6, 0.43, 0.14], soot = [0.16, 0.14, 0.14], pale = [0.6, 0.55, 0.46]; // prettier-ignore
    for (const y of [-46, 46]) for (const z of [-46, 46]) S.box([0, y, z], [212, 2.4, 2.4], FLEET_IRON, { rim: 1 });
    for (let x = -205; x <= 205; x += 82) (S.box([x, 0, 47], [2, 47, 2], FLEET_IRON), S.box([x, 0, -47], [2, 47, 2], FLEET_IRON), S.box([x, 47, 0], [2, 2, 47], FLEET_IRON), S.box([x, -47, 0], [2, 2, 47], FLEET_IRON));
    for (let k = 0; k < 5; k++) {
      const x = -164 + k * 82, gone = k === 3, c = k === 1 ? pale : ochre, dirt = r() * 9; // prettier-ignore
      if (gone) { for (let i = 0; i < 9; i++) S.box([x + 24 * (r() - 0.5), 60 * (r() - 0.5), 60 * (r() - 0.5)], [9, 0.8, 6], S.shade(soot), { q: quatTurn([r() * 6, r() * 6, r() * 6]) }); continue; } // prettier-ignore
      S.ball([x, 0, 0], 38, 9, (i, m) => S.shade(Math.abs(m - dirt) < 1.4 && i > 3 ? soot : i === 4 ? [0.5, 0.17, 0.1] : c, 0.82, 0.3), { wear: 0.7 });
      S.box([x, 45, 0], [7, 8, 7], FLEET_IRON);
      S.box([x + 41, 0, 0], [6, 5, 5], FLEET_IRON);
    }
    S.box([0, 56, 12], [205, 2.6, 2.6], [0.45, 0.2, 0.12], { rim: 1 });
    S.box([238, 4, 0], [26, 30, 34], S.shade(pale), { wear: 0.9 });
    S.box([240, 42, 0], [16, 9, 24], S.shade(ochre));
    for (const z of [-35, 35]) for (const y of [-10, 6, 20]) S.row([238, y, z], 24, 2);
    S.box([-236, 0, 0], [24, 40, 40], S.shade(soot, 1, 0.6), { wear: 1 });
    S.row([-236, 12, 41], 20, 2);
    S.mast(240, 50, 0, 36);
    for (const [y, z] of [[20, 0], [-16, 20], [-16, -20]]) S.drive(-260, y, z, 17, [0.32, 0.24, 0.2]); // prettier-ignore
  },
  // a raft: forty small ships that could not go on alone, tied side by side, with planks and washing between them
  raft(S, r) {
    const C = [[0.5, 0.31, 0.16], [0.2, 0.34, 0.36], [0.52, 0.47, 0.38], [0.44, 0.17, 0.12], [0.27, 0.3, 0.38], [0.36, 0.38, 0.22], [0.3, 0.22, 0.17], [0.58, 0.44, 0.18]]; // prettier-ignore
    for (let i = 0; i < 40; i++) {
      const x = -165 + (i % 8) * 46 + 16 * r(), z = -96 + Math.floor(i / 8) * 47 + 12 * r(), y = 26 * (r() - 0.5) + 10 * Math.sin(x * 0.02), l = 17 + 15 * r(), w = 6 + 6 * r(), h = 4 + 6 * r(), own = quatTurn([0.16 * (r() - 0.5), (r() - 0.5) * 0.7 + (r() < 0.2 ? 1.57 : 0), 0.14 * (r() - 0.5)]), c = r.pick(C); // prettier-ignore
      if (r() < 0.08) continue;
      const put = (a, hs, col, o) => { const v = quatPut(own, a); return S.box([x + v[0], y + v[1], z + v[2]], hs, col, { q: own, ...o }); }; // prettier-ignore
      put([0, 0, 0], [l, h, w], S.shade(c), { wear: 1 });
      put([-l * 0.3, h * 1.5, 0], [l * 0.35, h * 0.6, w * 0.7], S.shade(r.pick(C)), { wear: 1 });
      put([l * 1.08, -h * 0.1, 0], [l * 0.16, h * 0.6, w * 0.6], S.shade(c, 0.6), { wear: 1 });
      put([-l * 1.08, 0, 0], [2.4, h * 0.6, w * 0.5], FLEET_IRON);
      for (const s of [-1, 1]) if (r() < 0.75) concordRow(r, l * 0.8, (v, half, lc, glow) => put([v, h * 0.2, s * (w + 0.4)], [half * 0.6, 1.2, 0.5], lc, { glow, rim: 0 }));
      if (r() < 0.45) put([0, h + 12 + 5 * r(), 0], [l * (0.6 + 0.5 * r()), 0.6, w * 1.9], S.shade(r.pick([[0.55, 0.36, 0.12], [0.45, 0.14, 0.12], [0.5, 0.46, 0.38], [0.2, 0.32, 0.36]])), { kind: "cloth", q: own }); // (a cloth on poles)
      if (r() < 0.3) S.mast(x, y + h, z, 26 + 30 * r(), r() < 0.4);
    }
    // the planks and the ropes, and a line of small lamps from mast to mast
    for (let i = 0; i < 34; i++) S.box([-170 + 340 * r(), 8 * (r() - 0.5), -90 + 180 * r()], r() < 0.5 ? [22, 0.7, 1.8] : [1.8, 0.7, 24], S.shade([0.38, 0.27, 0.17]), { kind: "rubber" });
    for (let k = 0; k < 5; k++) for (let u = 0; u < 15; u++) S.lamp([-150 + u * 21, 38 + 9 * Math.cos((u % 5) * 1.257), -80 + k * 41], [0.9, 0.9, 0.9], u % 4 ? FLEET_AMBER : [1, 0.4, 0.25], 0.5);
  },
  // a whale: one round body beaten out of copper, green all over, bright where it was rubbed; its flank is open and you see ribs and somebody's light
  whale(S, r) {
    const green = [0.22, 0.44, 0.36], copper = [0.58, 0.3, 0.15], brown = [0.28, 0.19, 0.14]; // prettier-ignore
    const R = x => 74 * Math.sqrt(Math.max(0.02, 1 - ((x - 60) / (x > 60 ? 190 : 330)) ** 2)); // prettier-ignore
    const hole = (k, x) => (k === 3 || k === 4 || k === 5) && x > -70 && x < 90;
    S.tube(-255, 245, x => R(x) * 0.86, 14, 25, (k, x) => (hole(k, x) ? null : FLEET_DARK), { thick: 2, w: 1.05 });
    S.tube(-262, 248, R, 14, 25, (k, x) => (hole(k, x) || r() < 0.03 ? null : S.shade(r() < 0.1 ? copper : r() < 0.12 ? brown : green, 0.72, 0.5)), { thick: 1.8, wear: 0.6, flat: 0.86 });
    for (let x = -70; x < 100; x += 20) for (const k of [3, 4, 5]) { const a = ((k + 0.5) / 14) * 6.2832; S.box([x, Math.cos(a) * R(x) * 0.86, Math.sin(a) * R(x)], [1.6, 2, 16], S.shade(copper), { q: quatTurn([a, 0, 0]), rim: 1 }); } // prettier-ignore
    S.box([10, -4, 20], [78, 34, 3], [0.3, 0.17, 0.1], { glow: 0.03 });
    for (const y of [-22, 0, 20]) (S.box([10, y - 6, 34], [78, 1.2, 14], S.shade(brown)), S.row([10, y, 26], 74, 2, 2.2));
    for (let k = 0; k < 5; k++) S.box([-250 - k * 13, 14 + k * 17, 0], [15, 13, 3 + k * 0.4], S.shade(k % 2 ? green : copper), { wear: 0.7, rim: 0.9 });
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) S.box([20 - k * 22, -30 - k * 5, s * (76 + k * 17)], [30 - k * 4, 2.2, 10], S.shade(green), { wear: 0.7, rim: 0.9 });
    for (const y of [16, 30]) for (const s of [-1, 1]) S.row([168, y, s * R(168) * 0.97], 24, 2, 1.8);
    S.box([238, 12, 0], [6, 7, 16], FLEET_AMBER, { glow: 0.3, rim: 0 });
    S.house(70, 62, 0, 32, 11, brown);
    S.house(-40, 58, 6, 22, 9, copper);
  },
  // a ship of an old guard: straight, blue paint under the soot, a white band and a number nobody reads, a red nose
  guard(S, r) {
    const blue = [0.14, 0.25, 0.36], white = [0.6, 0.6, 0.57], red = [0.5, 0.14, 0.09]; // prettier-ignore
    for (let x = -250; x < 250; x += 42) {
      const m = x + 21, k = m > 90 ? 0.62 : 1, h = 34 * k, w = 40 * k, c = blue; // prettier-ignore
      if (m > 110) break;
      S.box([m, 0, 0], [21, h * 0.9, w * 0.9], FLEET_DARK);
      for (const s of [-1, 1]) {
        S.box([m, h * 0.5, s * w * 0.95], [20.3, h * 0.44, 3 + r()], S.shade(c), { wear: 0.6, q: quatTurn([s * -0.22, 0, 0]) });
        S.box([m, -h * 0.42, s * w * 0.95], [20.3, h * 0.42, 3 + r()], S.shade(m > -110 && m < -20 ? white : c), { wear: 0.6, q: quatTurn([s * 0.22, 0, 0]) });
        S.box([m, h * 0.94, s * w * 0.42], [20.3, 3 + r(), w * 0.4], S.shade(m > -30 && m < 20 ? white : c), { wear: 0.6 });
        S.box([m, 1, s * (w + 1)], [21, 2.2, 3], S.shade(FLEET_IRON), { rim: 1 });
        if (m < 190) S.row([m, h * 0.46, s * (w * 0.95 + 5)], 19, 2, 1.7, r() < 0.8 ? FLEET_COLD : null);
      }
      S.box([m, -h * 0.94, 0], [20.3, 3, w * 0.8], S.shade(blue, 0.6));
    }
    // the bow is a fork: two long arms, red at their ends, and between them the cradle where the small ones used to lie
    for (const s of [-1, 1]) {
      for (let k = 0; k < 5; k++) for (const y of [-9, 9]) S.box([112 + k * 38, y + r(), s * (38 - k * 2)], [18.4, 8.4, 13 - k], S.shade(k > 3 ? red : k === 1 ? white : blue), { wear: 0.6 });
      S.row([190, 4, s * 51], 56, 2, 1.7, FLEET_COLD);
      S.row([170, 3, s * 21], 40, 2, 1.7, FLEET_AMBER);
      // armour that stands off her sides on struts
      for (let k = 0; k < 4; k++) if (k !== 2 || s < 0) (S.box([-200 + k * 74, 4, s * 66], [34, 38, 3.4], S.shade(k === 1 ? white : blue, 0.7), { wear: 0.8, q: quatTurn([s * 0.12, 0, 0]) }), S.box([-200 + k * 74, 4, s * 52], [3, 3, 12], FLEET_IRON));
      for (const [x, y, l, h] of [[-130, 46, 60, 12], [-150, 66, 34, 9]]) (S.box([x, y, s * 25], [l, h, 13], S.shade(blue, 0.9), { wear: 0.6 }), S.row([x, y + 2, s * 38.6], l - 4, 2, 1.8, FLEET_COLD));
    }
    for (let k = 0; k < 4; k++) S.box([124 + k * 34, -14, 0], [2, 2, 30], FLEET_IRON, { rim: 1 });
    S.box([-120, 88, 0], [16, 5, 44], S.shade(white), { wear: 0.8 });
    S.box([-103.6, 88, 0], [0.6, 2.4, 40], FLEET_COLD, { glow: 0.35, rim: 0 });
    S.mast(-140, 92, 20, 50);
    S.mast(-128, 92, -24, 34, false);
    for (const [y, z] of [[14, -20], [14, 20], [-16, 0]]) S.drive(-252, y, z, 19, [0.24, 0.24, 0.28]); // prettier-ignore
  },
};
// one of a kind, seen from near by
function fleetMesh(id) {
  if (FLEET_MADE[id]) return FLEET_MADE[id];
  const B = new Boxes(), r = tailRnd(700 + Object.keys(FLEET_KINDS).indexOf(id) * 37); // prettier-ignore
  FLEET_KINDS[id](fleetTools(B, r), r);
  return (FLEET_MADE[id] = Object.assign(B, { pixel: 0.9, cell: 0 }));
}
// ---------- far off: the same kinds in a few boxes; S as above, l half her length, lit 0 to 1 ----------
const FLEET_FAR = {
  garden: (S, r, l) => { S.box([0, 0, 0], [l, l * 0.04, l * 0.04], FLEET_IRON); for (let k = 0; k < 4; k++) (S.box([l * (k * 0.42 - 0.62), 0, 0], [l * 0.16, l * 0.17, l * 0.17], S.shade([0.62, 0.63, 0.56])), S.box([l * (k * 0.42 - 0.62), 0, 0], [l * 0.12, l * 0.175, l * 0.12], [0.48, 0.68, 0.3], { glow: 0.06, rim: 0 })); }, // prettier-ignore
  hauler: (S, r, l) => { S.box([0, 0, 0], [l, l * 0.025, l * 0.16], S.shade([0.42, 0.21, 0.12])); for (let k = 0; k < 9; k++) S.box([l * (k * 0.17 - 0.5), l * 0.09, l * 0.06 * (r() - 0.5)], [l * 0.075, l * (0.03 + 0.07 * r()), l * 0.13], S.shade(r.pick([[0.55, 0.38, 0.14], [0.17, 0.35, 0.38], [0.5, 0.16, 0.11], [0.55, 0.51, 0.44]]))); S.box([-l * 0.84, l * 0.16, 0], [l * 0.1, l * 0.15, l * 0.13], S.shade([0.46, 0.42, 0.36])); }, // prettier-ignore
  wheel: (S, r, l) => { for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.2832; S.box([0, Math.cos(a) * l * 0.8, Math.sin(a) * l * 0.8], [l * 0.11, l * 0.07, l * 0.19], S.shade([0.62, 0.53, 0.41]), { q: quatTurn([a, 0, 0]) }); if (k % 2) S.box([l * 0.115, Math.cos(a) * l * 0.8, Math.sin(a) * l * 0.8], [l * 0.005, l * 0.02, l * 0.1], FLEET_AMBER, { q: quatTurn([a, 0, 0]), glow: 0.3, rim: 0 }); } S.box([0, 0, 0], [l * 0.7, l * 0.1, l * 0.1], S.shade([0.52, 0.31, 0.2])); for (const a of [0, 1.57]) S.box([0, 0, 0], [l * 0.02, l * 0.8, l * 0.02], S.shade([0.6, 0.5, 0.4]), { q: quatTurn([a, 0, 0]) }); }, // prettier-ignore
  spire: (S, r, l) => { for (let k = 0; k < 5; k++) S.box([0, l * (k * 0.36 - 0.6), 0], [l * [0.09, 0.17, 0.14, 0.1, 0.05][k], l * 0.18, l * [0.09, 0.17, 0.14, 0.1, 0.05][k]], S.shade([0.17, 0.175, 0.21]), { wear: 0.3, rim: 1 }); for (const [y, w] of [[-0.12, 0.3], [0.16, 0.22]]) for (const a of [0, 0.785]) S.box([0, l * y, 0], [l * w, l * 0.02, l * w], S.shade([0.2, 0.42, 0.35]), { q: quatTurn([0, a, 0]) }); }, // prettier-ignore
  tanker: (S, r, l) => { S.box([0, 0, 0], [l, l * 0.03, l * 0.03], FLEET_IRON); for (let k = 0; k < 5; k++) for (const t of [0, 0.785]) S.box([l * (k * 0.36 - 0.7), 0, 0], [l * 0.12, l * 0.14, l * 0.14], S.shade(k === 1 ? [0.6, 0.55, 0.46] : [0.6, 0.43, 0.14]), { q: quatTurn([t, 0, t]) }); }, // prettier-ignore
  raft: (S, r, l) => { for (let k = 0; k < 13; k++) S.box([l * (r() * 1.7 - 0.85), l * 0.1 * (r() - 0.5), l * (r() - 0.5)], [l * (0.09 + 0.1 * r()), l * 0.045, l * 0.05], S.shade(r.pick([[0.5, 0.31, 0.16], [0.2, 0.34, 0.36], [0.52, 0.47, 0.38], [0.44, 0.17, 0.12]])), { q: quatTurn([0, r() * 2, 0]) }); }, // prettier-ignore
  whale: (S, r, l) => { for (let k = 0; k < 6; k++) { const w = l * [0.09, 0.2, 0.27, 0.3, 0.26, 0.14][k]; for (const t of [0, 0.785]) S.box([l * (k * 0.33 - 0.83), 0, 0], [l * 0.17, w, w], S.shade(r() < 0.15 ? [0.58, 0.3, 0.15] : [0.22, 0.44, 0.36]), { q: quatTurn([t, 0, 0]) }); } S.box([-l * 0.98, l * 0.16, 0], [l * 0.09, l * 0.2, l * 0.02], S.shade([0.22, 0.44, 0.36])); }, // prettier-ignore
  guard: (S, r, l) => { for (let k = 0; k < 5; k++) S.box([l * (k * 0.4 - 0.8), 0, 0], [l * 0.19, l * (k > 3 ? 0.07 : 0.13), l * (k > 3 ? 0.08 : 0.16)], S.shade(k > 3 ? [0.5, 0.14, 0.09] : k === 1 ? [0.6, 0.6, 0.57] : [0.14, 0.25, 0.36])); S.box([-l * 0.45, l * 0.22, 0], [l * 0.26, l * 0.1, l * 0.09], S.shade([0.14, 0.25, 0.36])); }, // prettier-ignore
};
function fleetFar(B, r, p, l, id, lit) {
  // (they all go the same way, more or less; the old, dead ones have begun to turn)
  const loose = lit ? 0.5 : 2.6, S = fleetTools(B, r, p, quatTurn([(r() - 0.5) * loose, (r() - 0.5) * loose * 1.6, (r() - 0.5) * loose * 0.5])); // prettier-ignore
  FLEET_FAR[id](S, r, l);
  if (lit) for (const s of [-1, 1]) for (let k = 0; k < 5; k++) if (r() < lit) S.lamp([l * (k * 0.3 - 0.6), l * 0.05 * (r() - 0.5), s * l * 0.172], [l * (0.03 + 0.06 * r()), l * 0.014, l * 0.004], id === "spire" || id === "guard" ? FLEET_COLD : FLEET_AMBER, 0.15 + 0.4 * r());
}
