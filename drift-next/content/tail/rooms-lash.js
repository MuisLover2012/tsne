// ===== rooms-lash: where two wrecks are tied to each other. One room, half of it out of the one ship and half out of the other =====
// The plan puts it at the way in of a deck that has another hull than the deck before it (run.hulls, see 51). No hull has it among its own rooms: hulls: ["lashed"].
// It builds its own shell: from the west wall to the seam in the skin of the ship you come from, from the seam to the east wall in that of the ship you go into.
const TAIL_ROPE = [[0.42, 0.35, 0.24], [0.5, 0.27, 0.1], [0.24, 0.3, 0.34]]; // (hemp, painted chain, wire)
// the hull this deck is tied to: the one of the deck before, or in the yard any other
function tailMate(K) {
  const L = K.run && K.run.hulls, id = window.yardMate || (L && K.W && L[K.W.n - 1]) || K.rnd.fork("mate").pick(Object.keys(TAIL.hulls).filter(h => h !== K.hull.id)); // prettier-ignore
  return TAIL.hulls[id] || K.hull;
}
// the holes in the walls of room K, as 52 cuts them: { N: [[from, to, top]...] ... }
function tailHolesOf(K) {
  if (K.holes) return K.holes;
  const H = { N: [], S: [], W: [], E: [] };
  for (const o of K.doors) { const d = o.door, half = d.id === "lock" || d.id === "lift" ? 0.64 : /crawl|arch|breach/.test(d.kind) ? d.w / 2 : d.w / 2 + 0.14; H[o.side].push([o.at - half, o.at + half, d.id === "lock" || d.id === "lift" ? TAILB.top : tailTop(K.W, d)]); } // prettier-ignore
  if (K.room.torn) H[K.room.torn.side].push([K.room.torn.at - K.room.torn.w / 2, K.room.torn.at + K.room.torn.w / 2, K.room.torn.top]);
  return H;
}
// a rope, chain or wire from a to b with an eye at both ends and a screw in the middle that pulls it tight
function tailLash(r, a, b, k, sag, R = 0.022) {
  const c = TAIL_ROPE[k % 3], d = [0, 1, 2].map(i => b[i] - a[i]), l = Math.hypot(...d), at = t => [a[0] + d[0] * t, a[1] + d[1] * t - Math.sin(t * 3.1416) * sag, a[2] + d[2] * t]; // prettier-ignore
  if (k % 3 === 1) { const n = Math.round(l / 0.085); for (let i = 0; i < n; i++) { const p = at((i + 0.5) / n), s = i % 2 ? [0.052, 0.012, 0.03] : [0.052, 0.03, 0.012]; r.box(p[0] - s[0], p[1] - s[1], p[2] - s[2], p[0] + s[0], p[1] + s[1], p[2] + s[2], tailDim(c, 0.75 + 0.4 * hash(i * 3.7)), { wear: 1, solid: false, rim: 0.3, turn: [0, -Math.atan2(d[2], d[0]), Math.asin(clamp(d[1] / l, -1, 1))] }); } } // prettier-ignore
  else cable(r, a, b, sag, c, R), k % 3 === 0 && cable(r, [a[0], a[1] - 0.03, a[2] + 0.02], [b[0], b[1] - 0.03, b[2] + 0.02], sag * 1.1, tailDim(c, 0.8), R * 0.8);
  // the screw
  const m = at(0.46), o = { wear: 1, solid: false, turn: [0, -Math.atan2(d[2], d[0]), Math.asin(clamp(d[1] / l, -1, 1))], pivot: m }; // prettier-ignore
  r.box(m[0] - 0.13, m[1] - 0.045, m[2] - 0.045, m[0] + 0.13, m[1] - 0.025, m[2] + 0.045, [0.5, 0.36, 0.12], o), r.box(m[0] - 0.13, m[1] + 0.025, m[2] - 0.045, m[0] + 0.13, m[1] + 0.045, m[2] + 0.045, [0.5, 0.36, 0.12], o), r.box(m[0] - 0.16, m[1] - 0.012, m[2] - 0.012, m[0] + 0.16, m[1] + 0.012, m[2] + 0.012, RIM, o);
  for (const p of [a, b]) r.box(p[0] - 0.055, p[1] - 0.07, p[2] - 0.055, p[0] + 0.055, p[1] + 0.07, p[2] + 0.055, IRONB, { wear: 1, solid: false });
}
const IRONB = [0.23, 0.21, 0.23];
addTailRoom("lash", {
  hulls: ["lashed"], role: "entry", shell: "own", slot: { w: [6, 11], d: [4.5, 9] }, w: [7, 9], d: [5, 7], h: 2.9, holds: ["kit", "aside", "log"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, A = tailMate(K), B = K.hull, H = tailHolesOf(K), o = { room: K.room, rnd: rnd.fork("skin") }, G = 0.34, h = K.h; // prettier-ignore
    // the seam: near the middle, wherever no door of the long walls is in its way
    let m = 0, best = -1; // prettier-ignore
    for (let x = K.x0 + 2; x <= K.x1 - 2; x += 0.25) { const n = Math.min(1.2, ...[...H.N, ...H.S].map(q => Math.max(q[0] - x, x - q[1]))) - 0.08 * Math.abs(x - (K.x0 + K.x1) / 2); if (n > best) ((best = n), (m = x)); } // prettier-ignore
    if (best < 0.05) m = (K.x0 + K.x1) / 2;
    const half = [[A, K.x0, m - G], [B, m + G, K.x1]]; // prettier-ignore
    half.forEach(([X, a, b], i) => {
      X.deck ? X.deck(r, a, K.z0, b, K.z1, h, o) : deckAndRoof(r, a, K.z0, b, K.z1, h, { worn: 0.85 });
      const cut = s => H[s].map(q => [clamp(q[0], a, b), clamp(q[1], a, b), q[2]]).filter(q => q[1] - q[0] > 0.02), wall = (s, line, u, v, hs) => (X.wall ? X.wall(r, s, line, u, v, h, hs, o) : tailWallPlain(r, s, line, u, v, h, hs, X.pal)) || wallFace(r, s, line); // prettier-ignore
      wall("N", K.z0, a, b, cut("N")), wall("S", K.z1, a, b, cut("S"));
      K.wall[i ? "E" : "W"] = wall(i ? "E" : "W", i ? K.x1 : K.x0, K.z0, K.z1, H[i ? "E" : "W"]);
    });
    const pal = [A, B].map(X => X.pal), ax = m - G, bx = m + G; // prettier-ignore
    K.take(m - G - 0.15, K.z0, m + G + 0.15, K.z0 + 0.02);
    // between them: the dark, and what is a long way down in it; bars laid over it to walk on, a plank where most feet go
    r.box(ax - 0.1, -1.0, K.z0 - 0.3, bx + 0.1, -0.96, K.z1 + 0.3, [0.01, 0.011, 0.018], { kind: "rubber", solid: false, rim: 0 });
    for (const [x, c] of [[ax, pal[0]], [bx, pal[1]]]) { const s = x === ax ? -1 : 1; for (const [v, w, e, q] of [[-0.05, 0, 0.02, 1], [-0.13, -0.05, 0.05, 0.5], [-0.2, -0.13, 0.015, 0.8], [-0.34, -0.2, 0.08, 0.35], [-0.9, -0.34, 0.12, 0.2]]) r.box(Math.min(x, x + s * 0.2) + (s > 0 ? e : 0), v, K.z0 - 0.2, Math.max(x, x + s * 0.2) - (s < 0 ? e : 0), w - 0.004, K.z1 + 0.2, tailDim(c.trim || c.wall, q), { wear: 1, solid: v > -0.1 }); } // (each hull cut through: plate, lining, plate) // prettier-ignore
    for (let i = 0; i < 16; i++) { const z = lerp(K.z0, K.z1, rnd()), x = lerp(ax + 0.05, bx - 0.05, rnd()), g = 0.004 + 0.004 * rnd(); r.box(x - g, -0.955, z - g, x + g, -0.95, z + g, rnd.odds(0.3) ? [1, 0.8, 0.6] : [0.8, 0.9, 1], { glow: 0.3 + 0.4 * rnd(), solid: false }).lampless = true; } // prettier-ignore
    tailCut(K.z0 + 0.02, K.z1 - 0.02, 0.105, (a, b, i) => r.box(ax - 0.07, -0.035, a + 0.022, bx + 0.07, 0.004, b - 0.022, tailDim(IRONB, 1.1 + 0.5 * hash(i * 3.3)), { wear: 1, rim: 0.2 }));
    for (const x of [ax - 0.05, m, bx + 0.05]) r.box(x - 0.02, -0.06, K.z0, x + 0.02, -0.02, K.z1, tailDim(IRONB, 0.8), { solid: false });
    // the walls and the roof between them: foam that swelled out of the gap and went hard, plates bent over it from both sides, nails as long as a finger
    const foam = [0.66, 0.55, 0.34], P = { N: wallFace(r, "N", K.z0), S: wallFace(r, "S", K.z1) }; // prettier-ignore
    for (const s of ["N", "S"]) {
      const p = P[s]; K.wall[s] = p; // prettier-ignore
      p(ax - 0.02, -0.3, -0.2, bx + 0.02, h + 0.1, -0.06, [0.03, 0.03, 0.04], { kind: "rubber", rim: 0 });
      for (let v = 0; v < h; ) { const t = 0.12 + 0.2 * rnd(), w = G * (0.7 + 0.35 * rnd()), d = -0.02 + 0.09 * rnd(), x = m + 0.06 * (rnd() - 0.5); p(x - w, v, -0.07, x + w, Math.min(h, v + t), d, tailDim(foam, 0.7 + 0.35 * rnd()), { kind: "cloth", solid: false, rim: 0 }), p(x - w * 0.7, v + t * 0.2, d, x + w * 0.65, Math.min(h, v + t * 0.75), d + 0.035, tailDim(foam, 0.85 + 0.3 * rnd()), { kind: "cloth", solid: false, rim: 0 }); v += t * 0.92; } // prettier-ignore
      for (let i = 0; i < 6; i++) { const e = i % 2 ? 1 : -1, v = 0.12 + i * 0.42 + 0.12 * rnd(), l = 0.24 + 0.2 * rnd(), t = 0.16 + 0.12 * rnd(), x = m + e * (G + 0.08), c = tailDim(rnd.pick([pal[e > 0 ? 1 : 0].wall, pal[e > 0 ? 1 : 0].trim]), 0.8 + 0.3 * rnd()), a = Math.min(x, x - e * l), b = Math.max(x, x - e * l); if (v + t > h - 0.1) continue; p(a, v, 0.075, b, v + t, 0.09, c, { wear: 1, solid: false, turn: spin(p, (rnd() - 0.5) * 0.24) }); for (const u of [a + 0.03, b - 0.03]) p(u - 0.012, v + t / 2 - 0.012, 0.09, u + 0.012, v + t / 2 + 0.012, 0.11, RIM, SOFT); } // prettier-ignore
    }
    r.box(ax - 0.04, h + 0.02, K.z0 - 0.2, bx + 0.04, h + 0.2, K.z1 + 0.2, [0.03, 0.03, 0.04], { kind: "rubber", rim: 0 });
    for (let z = K.z0; z < K.z1; ) { const t = 0.16 + 0.26 * rnd(), w = G * (0.75 + 0.35 * rnd()), y = h - 0.02 - 0.1 * rnd(); r.box(m - w, y, z, m + w, h + 0.04, Math.min(K.z1, z + t), tailDim(foam, 0.6 + 0.35 * rnd()), { kind: "cloth", solid: false, rim: 0 }); if (rnd() < 0.3) r.box(m - 0.02, y - 0.09 - 0.12 * rnd(), z + t * 0.4, m + 0.025, y, z + t * 0.4 + 0.04, tailDim(foam, 0.8), { kind: "cloth", solid: false, rim: 0 }); z += t * 0.94; } // prettier-ignore
    // two beams of the roof, shoved through both hulls and wedged; props under them at the walls
    for (const z of [lerp(K.z0, K.z1, 0.24), lerp(K.z0, K.z1, 0.76)]) { r.box(m - 1.5, h - 0.36, z - 0.08, m + 1.5, h - 0.2, z + 0.08, [0.34, 0.25, 0.16], { wear: 1 }); for (const e of [-1, 1]) r.box(m + e * 1.3 - 0.1, h - 0.2, z - 0.09, m + e * 1.3 + 0.1, h - 0.03, z + 0.09, [0.42, 0.31, 0.19], { wear: 1, turn: [0, 0, e * 0.12] }), r.box(m + e * 0.55 - 0.03, h - 0.385, z - 0.1, m + e * 0.55 + 0.03, h - 0.17, z + 0.1, IRONB, TAILS); } // prettier-ignore
    // what holds the two together: ropes, chains, wires across the seam. High over your head from corner to corner, and crossed on both walls
    const y = h - 0.5; // prettier-ignore
    for (const [s, z, e] of [["N", K.z0, 1], ["S", K.z1, -1]]) { const L = H[s], free = (u, v) => !L.some(q => q[0] < v && q[1] > u); for (const [i, [u, v, w, x]] of [[1.35, 0.5, 1.35, 1.85], [1.35, 1.85, 1.35, 0.5], [0.95, 1.2, 1.05, 1.1]].entries()) if (free(m - u, m + w)) tailLash(r, [m - u, v, z + e * (0.12 + 0.05 * i)], [m + w, x, z + e * (0.12 + 0.05 * i)], i + (s === "N" ? 0 : 1), 0.02); else tailLash(r, [m - 0.62, 2.3 - 0.1 * i, z + e * 0.13], [m + 0.62, 2.36 - 0.1 * i, z + e * 0.13], i, 0.02); } // prettier-ignore
    for (let i = 0; i < 3; i++) { const z = lerp(K.z0 + 0.7, K.z1 - 0.7, i / 2), k = i - 1; tailLash(r, [m - 1.6, y + 0.1, z], [m + 1.6, y + 0.1, clamp(z - k * 0.9 + (k ? 0 : 0.5), K.z0 + 0.4, K.z1 - 0.4)], i, 0.09, 0.028); } // prettier-ignore
    // a line of paint along both edges, and on each side how many ropes there were when somebody last counted
    for (const [x, e] of [[ax - 0.16, -1], [bx + 0.16, 1]]) tailCut(K.z0 + 0.1, K.z1 - 0.1, 0.34, (a, b, i) => i % 2 === 0 && hash(i * 5 + e) > 0.2 && r.box(x - 0.045, 0, a, x + 0.045, 0.0032, b, [0.72, 0.5, 0.14], { solid: false, rim: 0, wear: 1 })); // prettier-ignore
    const j = rnd.fork("side").odds(0.5) ? "N" : "S", p = P[j]; // prettier-ignore
    { const u = [m + 1.75, m - 2.1].find(u => u > K.x0 + 0.3 && u + 0.5 < K.x1 - 0.2 && !H[j].some(q => q[0] < u + 0.6 && q[1] > u - 0.1)); if (u) for (let i = 0; i < 11; i++) p(u + i * 0.045 + (i > 4 ? 0.05 : 0), 1.4 + 0.012 * hash(i), 0.075, u + 0.014 + i * 0.045 + (i > 4 ? 0.05 : 0), 1.56, 0.078, i > 7 ? [0.55, 0.15, 0.1] : [0.76, 0.72, 0.62], SOFT); } // prettier-ignore
    // coils of rope on the floor, a crate of screws, a mallet: whoever did it meant to come back
    const c = K.spot(0.9, 0.9); if (c) { for (let i = 0; i < 4; i++) for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283 + i * 0.2, R = 0.32 - 0.02 * i; r.box(c.x + Math.cos(a) * R - 0.11, i * 0.05, c.z + Math.sin(a) * R - 0.028, c.x + Math.cos(a) * R + 0.11, i * 0.05 + 0.05, c.z + Math.sin(a) * R + 0.028, tailDim(TAIL_ROPE[0], 0.75 + 0.35 * hash(k + i * 11)), { solid: k % 2 === 0, wear: 1, rim: 0.2, turn: [0, -a + 1.5708, 0] }); } } // prettier-ignore
    const t = K.along(0.95, 0.6); if (t) raidCrate(r, t.x0 + 0.06, t.z0 + 0.06, t.x1 - t.x0 - 0.12, t.z1 - t.z0 - 0.12, 0.52, pal[0].paint || pal[0].trim); // prettier-ignore
    // a lamp of each ship, each in its own colour; and it is cold at the seam
    for (const [X, x, z] of [[A, (K.x0 + ax) / 2, lerp(K.z0, K.z1, 0.62)], [B, (bx + K.x1) / 2, lerp(K.z0, K.z1, 0.38)]]) K.light(tailPendant(r, x, z, h - 0.62, h, { size: 0.26, power: 9, reach: 7.5, c: X.pal.lamp || [1, 0.7, 0.4], shade: X.pal.paint || X.pal.trim, shadow: X === B })); // prettier-ignore
    K.light(r.lamp(m, -0.5, (K.z0 + K.z1) / 2, { dir: [0, 1, 0], cone: 178, power: 2.6, reach: 3.4, c: [0.5, 0.72, 1], pure: true, fill: 0.5, shadow: false }), { own: true }).bare = true;
    for (let i = 0; i < 6; i++) { const z = lerp(K.z0, K.z1, rnd()), l = 0.1 + 0.2 * rnd(), x = m + (rnd() - 0.5) * 1.2; r.box(x - l, 0.004, z - l, x + l, 0.0062 + 0.0006 * i, z + l * 0.8, tailDim(TAIL_ICE, 0.35 + 0.25 * rnd()), { kind: "cloth", solid: false, rim: 0, wear: 1, turn: [0, rnd(), 0] }); } // prettier-ignore
    // they pull at each other: you hear it
    let wait = 3 + 5 * rnd(); // prettier-ignore
    K.tick(dt => { const W = tailDeckOf(K.room); if ((wait -= dt) > 0 || !W || !tailNearRoom(W, K.room)) return; wait = 7 + 12 * Math.random(); sfx(Math.random() < 0.6 ? "tailCreak" : "tailSettle", [m, 1.6, (K.z0 + K.z1) / 2], 0.6); if (TAIL.at === K.room) tailOnceTell("lashed", "Two ships, tied to each other. You can hear which one is heavier.", 5); }); // prettier-ignore
  },
});
