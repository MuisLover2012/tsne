// ===== the lane: the way out of the Holdfast toward the Concord, and the hours you burn along it =====
// A ship fight may name a lane (`lane` in its data, content/ambush.js): the Holdfast whose berth you fly out of (17q; an old,
// patched hull of worn slate plate, built from the fleet's hull builder, 18r: ribs, deck lines, plates that don't match,
// bands of mostly dark windows, cable trunks and three berths, the open one yours), lane buoys in pairs to either side, and
// the long burn: hours of flying that pass in half a minute, lived through instead of skipped. You light the drive yourself
// (burnPrompt). The lamps, the dust and the fleet stream past, the Holdfast is gone astern, the Concord grows and the readout
// counts down. She keeps to the lane on her own, so your head is free: W pushes her harder, S eases her, A and D drift her
// across the lane, and you may stand up and walk your deck (17p) while she burns. Toward the end the lamps are dead ones,
// then none; the drive lets go and what waits there is ahead of you. Nothing here knows the fight itself.
// A lane is { holdfast: { at, yaw, len, seed, open: [out, half, foot, head, deep] of the hole her berth stands in },
//             buoys: { from, step, spread, dead, mid: [y, z] of the lane's middle },
//             burn: { from: how far out you may light it (x), to: where it ends (x), dist, speed, left, passed, lit, n,
//                     near: [a, b] how many times bigger the Concord looks at its start and its end }, ask: a story's own prompts (burnPrompt) }
// A lane with no holdfast (null) begins in the open.
// Things of the lane are placed in its own measure: LANE.off is how much further you have come than her place in space says
const LANE = {
  on: false,
  st: "lane", // lane (by hand among the lamps), burn, done (hours out, the lamps dead)
  s: 0, // how far the burn has carried you, and how fast it does now (cells of space, a second)
  v: 0,
  x0: 0, // where you lit it
  off: 0,
  ahead: Infinity, // how much further ahead than its place in space the end of the lane still is
  side: [0, 0], // where in the lane she drifts: across, up (-1 to 1)
  left: 0, // hours to the Concord on the readout
  drift: [9, 5], // how far across and up she drifts in it
  brake: 260, // how hard the end of the burn slows her
  fleet: 0.45, // the ships of the fleet slide past at this share of the burn's speed
  grow: 1, // a story brings the Concord nearer still (18zf)
  near: 0.62, // how big the Concord looks from the Holdfast, as a share of how big it looks at the end
  plate: { 13: 14, 0: 15 }, // the Holdfast's plates recoloured: worn slate and dark blue only (a big bright or green plate breaks up into speckle in the distance haze; its colour is in its lamps, its windows and its small gear)
  look: {
    // the stretch of the -y flank the cast-off shot passes (cells in the model's frame; the port is at x = 0, z = 0)
    rib: { from: -80, to: 125, step: 13, out: 1.4 }, // ribs up the flank
    dark: 0, // shading offset for the whole hull (lower is brighter)
    gallery: 38, // the berths' deck runs this far either side of the port: no ribs, no plates
    decks: 6,
    bands: 3, // plate bands up the flank
    tones: [14, 15, 14, 8, 15, 14, 15], // plate tones that do not match: two slates and a dark blue
    bare: 0.14, // share of bays with the plate gone
    patch: 0.4, // share of plates with a repair patch
    yellow: 0.12, // of those, the share in worn yellow
    trunks: [
      [-23, 0.7, 14],
      [-10.5, 0.55, 15],
      [11.5, 0.6, 14],
      [22.5, 0.5, 15],
    ], // cable trunks: [z, half width, colour]
    trunkRuns: [
      [-80, -41],
      [38, 62],
      [66, 99],
      [104, 130],
    ], // where each trunk runs past the berths' deck (gaps between)
    rows: [-21.7, -13, 13, 21.7], // z of the window bands
    runs: [
      [-80, -38],
      [38, 130],
    ], // x of the window bands
    win: { step: 2.2, lit: 0.24, blink: 0.06 },
    bristle: 30, // panels, masts, tanks and dishes: this many in all,
    bristleNear: 22, // this many of them on the stretch the shot passes
    collar: 3, // how far a berth's collar stands out
    berthStep: 24, // the neighbour berths either side of the port
  },
  far: 330, // buoys are drawn this far, fading out (further on they would pile into one glare ahead)
  gone: 4200, // the Holdfast is out of sight this far astern
  streaks: { n: 110, box: 150, near: 5, wide: 46, long: 0.036 }, // dust lit by the drive on a burn: how many, over how long a stretch round you, how near and how far off the line, and how long they are (a share of the speed)
  M: null,
};
// the lane of the fight you are in (its data), or null
const laneOf = () => (SF.on && SF.on.lane) || null;
// the Holdfast's model: the fleet's habitat block in dark worn plate, then (on the -y flank the cast-off shot passes) ribs, deck
// lines, mismatched plates, cable trunks, bands of mostly dark windows, panels and masts, and three berths; boxes are
// [x0, x1, y0, y1, z0, z1, colour, tag]
function holdModel(d) {
  const M = fleetHull(d.seed, 1, d.len),
    hy = 0.16 * d.len,
    K = LANE.look,
    ctx = { B: M.boxes, hy, hz: 0.1 * d.len, R: k => hsh(d.seed, k, 3131), xs: [] };
  M.boxes = ctx.B = M.boxes.map(b => [...b.slice(0, 6), LANE.plate[b[6]] ?? b[6]]);
  for (let x = K.rib.from; x <= K.rib.to; x += K.rib.step) if (Math.abs(x) > K.gallery) ctx.xs.push(x);
  holdFrame(ctx);
  holdPlates(ctx);
  holdWindows(ctx);
  holdBristles(ctx);
  holdBerth(ctx, 0, "open");
  holdBerth(ctx, K.berthStep, "moored");
  holdBerth(ctx, -K.berthStep, "dark");
  const [out, half, foot, head, deep] = d.open;
  M.boxes = ctx.B.flatMap(b => boxCut(b, [-half, half, -hy - out, -hy + deep, foot, head]));
  return M;
}
// a box with a hole through it: the parts of box b that are outside the box h (its colour and tag kept)
function boxCut(b, h) {
  const out = [],
    c = b.slice(0, 6);
  for (let i = 0; i < 6; i += 2) if (c[i] >= h[i + 1] || c[i + 1] <= h[i]) return [b]; // they don't touch
  for (const i of [4, 0, 2]) {
    // slices off above and below it first, so the lines of the plating run on beside it
    if (c[i] < h[i]) (out.push([...c.slice(0, i + 1), h[i], ...c.slice(i + 2), ...b.slice(6)]), (c[i] = h[i]));
    if (c[i + 1] > h[i + 1]) (out.push([...c.slice(0, i), h[i + 1], ...c.slice(i + 1), ...b.slice(6)]), (c[i + 1] = h[i + 1]));
  }
  return out;
}
// a box standing out of the -y flank from o0 to o1 cells, over x0..x1 and z0..z1
function flankBox(c, x0, x1, z0, z1, o0, o1, col, tag) {
  c.B.push([x0, x1, -c.hy - o1, -c.hy - o0, z0, z1, col, tag]);
}
// the frame: ribs up the flank, deck lines along it, and two cable trunks with brackets at each rib
function holdFrame(c) {
  const K = LANE.look,
    zt = c.hz;
  for (const x of c.xs) flankBox(c, x - 0.6, x + 0.6, -zt, zt, 0, K.rib.out, 15);
  for (let k = 0; k <= K.decks; k++) {
    const z = -zt + ((2 * zt) / K.decks) * k;
    if (Math.abs(z) > 1) flankBox(c, K.rib.from, K.rib.to, z - 0.25, z + 0.25, 0, 0.7, 14);
  }
  K.trunks.forEach(([z, w, col], i) => {
    for (const [x0, x1] of K.trunkRuns) flankBox(c, x0, x1, z - w, z + w, 0, 2.2, col);
    if (i === 0) for (const x of c.xs) flankBox(c, x - 0.9, x + 0.9, z - w - 0.6, z + w + 0.6, 0, 2.6, 15);
  });
}
// the patchwork: a plate in each bay of each band, in tones that do not match and stand a little proud; some bays are bare
// frame, a few have a darker repair patch, one a yellow one
function holdPlates(c) {
  const K = LANE.look,
    zt = c.hz,
    R = c.R;
  for (let i = 0; i + 1 < c.xs.length; i++) {
    const a = c.xs[i] + 0.6,
      b = c.xs[i + 1] - 0.6;
    if (b - a > 20) continue;
    for (let j = 0; j < K.bands; j++) {
      const z0 = -zt + ((2 * zt) / K.bands) * j,
        z1 = z0 + (2 * zt) / K.bands,
        r = R(i * 9 + j + 1000);
      if (j === 1 && Math.abs(a) < K.gallery + 14) continue; // the berths' deck
      if (r < K.bare) {
        flankBox(c, a, b, z0 + 4, z0 + 4.4, 0, 0.5, 14);
        flankBox(c, a, b, z1 - 4.4, z1 - 4, 0, 0.5, 14);
        continue;
      }
      flankBox(
        c,
        a,
        b,
        z0 + 0.3,
        z1 - 0.3,
        0,
        0.35 + R(i * 9 + j + 1100) * 0.45,
        K.tones[(R(i * 9 + j + 1200) * K.tones.length) | 0],
      );
      if (R(i * 9 + j + 1300) < K.patch) {
        const w = 3 + R(i * 9 + j + 1400) * 5,
          x = a + R(i * 9 + j + 1500) * (b - a - w),
          z = z0 + 1 + R(i * 9 + j + 1600) * (z1 - z0 - 5);
        flankBox(
          c,
          x,
          x + w,
          z,
          z + 2 + R(i * 9 + j + 1700) * 2,
          0,
          1,
          R(i * 9 + j + 1800) < K.yellow ? 4 : [0, 15, 14][(R(i * 9 + j + 1900) * 3) | 0],
        );
      }
    }
  }
  flankBox(c, -K.gallery, K.gallery, -8.2, 8.2, 0, 0.5, 15); // the berths' deck, one long worn plate
}
// bands of windows along some decks: a dark band, a sill, and a few small lit windows (most are dark: power is counted)
function holdWindows(c) {
  const K = LANE.look,
    R = c.R;
  K.rows.forEach((z, r) => {
    for (const [x0, x1] of K.runs) {
      flankBox(c, x0, x1, z - 0.7, z + 0.7, 0, 0.8, 0);
      flankBox(c, x0, x1, z - 1.1, z - 0.7, 0, 1, 15);
      for (let x = x0 + 1; x < x1 - 1; x += K.win.step) {
        const k = Math.round(x * 7) + r * 400;
        if (R(k + 3000) > K.win.lit || c.xs.some(rx => Math.abs(rx - x) < 1.4)) continue;
        const blink = R(k + 3100) < K.win.blink;
        flankBox(
          c,
          x - 0.45,
          x + 0.45,
          z - 0.4,
          z + 0.4,
          0.8,
          1.2,
          [19, 19, 20, 28, 27][(R(k + 3200) * 5) | 0],
          blink ? "blink" : undefined,
        );
      }
    }
  });
}
// panels, tanks, dishes and masts, crowded on the stretch the shot passes (a few elsewhere on both flanks)
function holdBristles(c) {
  const K = LANE.look,
    R = c.R;
  for (let i = 0; i < K.bristle; i++) {
    const near = i < K.bristleNear,
      x = near ? K.rib.from + R(i) * (K.rib.to - K.rib.from) : (R(i) - 0.5) * 240,
      z = (R(i + 99) - 0.5) * 2 * (c.hz - 2),
      kind = R(i + 500),
      w = 0.8 + R(i + 200) * 2.6,
      h = 1 + R(i + 300) * 3.5,
      col = [7, 14, 15, 7, 15, 6][(R(i + 600) * 6) | 0];
    if (near && Math.abs(x) < K.gallery + 14 && Math.abs(z) < 9) continue; // the berths' deck stays clear
    if (!near) {
      const s = R(i + 400) < 0.5 ? -1 : 1;
      c.B.push([x - w, x + w, s < 0 ? -c.hy - h : c.hy, s < 0 ? -c.hy : c.hy + h, z - w * 0.6, z + w * 0.6, col]);
    } else if (kind < 0.25) {
      flankBox(c, x - 0.2, x + 0.2, z - 0.2, z + 0.2, 0, 3 + h * 2, 14); // a mast, its top lamp blinking red
      if (R(i + 700) < 0.5) flankBox(c, x - 0.35, x + 0.35, z - 0.35, z + 0.35, 3 + h * 2, 3.5 + h * 2, 18, "blink");
    } else if (kind < 0.5) {
      flankBox(c, x - w * 1.6, x + w * 1.6, z - w * 1.6, z + w * 1.6, 0.8, 1.3, col); // a dish on a stalk
      flankBox(c, x - 0.3, x + 0.3, z - 0.3, z + 0.3, 0, 0.8, 15);
    } else flankBox(c, x - w, x + w, z - w * 0.7, z + w * 0.7, 0, h, col); // a tank or panel
  }
}
// a berth at x: the open one is yours (a wide collar of plate round the hole her hall stands in, 17q, floodlit, a worn sign of
// lamps over it, stripes on its sill); the others are a dark mouth in a collar of plate with a sill, the moored one with a
// hauler nose in under lamps, the dark one with a single dim lamp
function holdBerth(c, x, kind) {
  const o = LANE.look.collar;
  if (kind === "open") {
    flankBox(c, x - 11, x + 11, -8.5, 9.5, 0, 0.9, 14);
    flankBox(c, x - 7.6, x + 7.6, 4, 6, 0.9, o + 1.2, 15); // the lintel, over a hood of lamps
    flankBox(c, x - 6.6, x + 6.6, 6, 6.5, 0.9, o + 0.4, 14);
    flankBox(c, x - 7.6, x + 7.6, -4.4, -2.2, 0.9, o + 0.6, 14); // the sill
    for (const s of [-1, 1]) {
      flankBox(c, x + s * 5.9 - 1, x + s * 5.9 + 1, -2.2, 4, 0.9, o, 15); // a post either side
      flankBox(c, x + s * 5.9 - 0.35, x + s * 5.9 + 0.35, -4.4, 6, o, o + 0.5, 13); // a rib down it
      flankBox(c, x + s * 5.9 - 0.3, x + s * 5.9 + 0.3, 2.6, 3.2, o + 0.5, o + 0.9, 20, "blink"); // the lamps that turn while the door moves
      flankBox(c, x + s * 9.2 - 0.6, x + s * 9.2 + 0.6, -6, 7, 0.9, 1.7, 15); // braces out to the flank
    }
    for (let i = 0; i < 7; i++)
      flankBox(c, x - 4.7 + i * 1.4, x - 3.9 + i * 1.4, 3.75, 4, o - 0.4, o + 0.4, c.R(i + 4000) > 0.2 ? 28 : 15); // worn tubes under the hood
    for (let i = 0; i < 9; i++) flankBox(c, x - 6.8 + i * 1.6, x - 6 + i * 1.6, -3, -2.5, o + 0.6, o + 0.75, i % 2 ? 15 : 4); // stripes on the sill
    for (let i = 0; i < 4; i++) flankBox(c, x - 1.8 + i * 1.05, x - 1.05 + i * 1.05, 6.9, 8.3, 0.9, 1.3, 20); // four bars: berth four
    return;
  }
  const side = x > 0 ? 1 : -1,
    on = kind === "moored";
  flankBox(c, x - 10, x + 10, -8, 8, 0, 0.9, 15);
  flankBox(c, x - 6.6, x + 6.6, -4.8, 4.8, 0, 0.2, 0);
  flankBox(c, x - 7.8, x + 7.8, 4.8, 6.2, 0, o, 15); // the lintel
  flankBox(c, x - 7.8, x + 7.8, -6.2, -4.8, 0, o + 0.4, 14); // the sill
  flankBox(c, x - 7.8, x - 6.6, -4.8, 4.8, 0, o, 15);
  flankBox(c, x + 6.6, x + 7.8, -4.8, 4.8, 0, o, 15);
  // a ship of the yard's kit (13w) moored nose in, lamps over her, and a pier along her side; the dark berth's has none lit
  const ship = on ? { len: 30, seed: 11, load: "box" } : { len: 42, seed: 3, load: "tank", trim: 3, tank: 13 };
  flankKit(c, x, 0, 1, 0.42, YARD_KIT.hauler(ship));
  flankKit(c, x + side * 5, -1.6, 0, 0.6, YARD_KIT.finger({ len: 26, step: 6.5 }));
  for (let i = 0; i < 4; i++)
    flankBox(c, x + side * 5 - 0.2, x + side * 5 + 0.2, -0.3, 0, 2 + i * 3.9, 2.5 + i * 3.9, on ? 20 : i ? 15 : 19);
  if (on) for (const s of [-4.6, 4.6]) flankBox(c, x + s - 0.5, x + s + 0.5, 4.3, 4.8, o, o + 0.3, 28);
}
// boxes of the yard's kit on the -y flank: their x runs out from the hull, from o0 on, their y along it, k times their size
function flankKit(c, x, z, o0, k, boxes) {
  for (const b of boxes) flankBox(c, x + b[2] * k, x + b[3] * k, z + b[4] * k, z + b[5] * k, o0 + b[0] * k, o0 + b[1] * k, b[6]);
}
// start the lane for this fight (once, when the flight starts)
function laneStart() {
  const D = laneOf();
  Object.assign(LANE, {
    on: !!D,
    st: "lane",
    s: 0,
    v: 0,
    x0: 0,
    off: 0,
    ahead: Infinity,
    side: [0, 0],
    left: D ? D.burn.left : 0,
    grow: 1,
  });
  if (D && (!LANE.M || LANE.src !== D)) Object.assign(LANE, { M: D.holdfast ? holdModel(D.holdfast) : NO_HOLD, src: D });
}
// clear of the Holdfast, by hand among the lamps: the prompt that lights the long burn (updFlight); true when it shows
function burnPrompt(key) {
  const D = laneOf(),
    own = LANE.on && D && D.ask && D.ask(); // (a story's own prompts on the way: [what, what it does], or true for none now)
  if (own) return (own === true ? setPrompt(null) : setPrompt(own[0], own[1], key), true);
  if (!LANE.on || !D || LANE.st !== "lane" || SH.x < D.burn.from || BTH.st === "free") return false;
  setPrompt(D.burn.n, burnStart, key);
  return true;
}
// light the drive: from here the hours run
function burnStart() {
  const c = laneOf().buoys.mid;
  LANE.st = "burn";
  LANE.lamps = BRG.held = true;
  LANE.x0 = SH.x;
  LANE.side = [clamp((SH.y - c[0]) / LANE.drift[0], -1.5, 1.5), clamp((SH.z - c[1]) / LANE.drift[1], -1.5, 1.5)];
  SF.limit = null;
  sfx("boom", 0.5);
  sfx("thrust", 1);
  SH.shake = 0.6;
  rumble(400, 0.6, 0.3);
  setPrompt(null);
  emit("lane", { st: "burn" });
}
// one frame of the burn; true while it lasts (the flight's own controls wait). Runs too while you walk her deck (17p)
function burnTick(dt) {
  const D = LANE.on && LANE.st === "burn" && laneOf();
  if (!D) return false;
  const N = D.burn,
    c = D.buoys.mid,
    pd = (MODE === "ship" && PAD.ship) || { mx: 0, my: 0 },
    fly = MODE === "ship",
    push = !fly ? 0 : Math.abs(pd.my) > 0.12 ? -pd.my : (keys.KeyW || keys.ShiftLeft ? 1 : 0) - (keys.KeyS ? 1 : 0),
    want = Math.min(N.speed * (1 + clamp(push, -1, 1) * 0.5), Math.sqrt(2 * LANE.brake * Math.max(0, N.dist - LANE.s)) + 30),
    slide = !fly ? 0 : clamp((keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + (Math.abs(pd.mx) > 0.2 ? pd.mx : 0), -1, 1);
  LANE.v += (want - LANE.v) * (1 - Math.exp(-dt * (want < LANE.v ? 6 : 0.9)));
  LANE.s = Math.min(N.dist, LANE.s + LANE.v * dt);
  // her real place slides on to where the burn ends; the rest of the way is the lane's own measure
  const k = LANE.s / N.dist,
    own = (N.to - LANE.x0) / N.dist;
  LANE.off = LANE.s * (1 - own);
  LANE.ahead = (N.dist - LANE.s) * (1 - own);
  LANE.left = N.left - N.passed * k;
  SH.x = LANE.x0 + LANE.s * own;
  LANE.side[0] = clamp(LANE.side[0] + slide * dt * 0.6, -1, 1) * (slide ? 1 : Math.exp(-dt * 0.12));
  LANE.side[1] *= Math.exp(-dt * 0.4);
  const y = c[0] + LANE.side[0] * LANE.drift[0] + Math.sin(TIME * 0.31) * 0.6,
    z = c[1] + LANE.side[1] * LANE.drift[1] + Math.sin(TIME * 0.43 + 1) * 0.4,
    e = 1 - Math.exp(-dt * 1.4);
  SH.vy = (y - SH.y) * 1.4;
  SH.vz = (z - SH.z) * 1.4;
  SH.y += (y - SH.y) * e;
  SH.z += (z - SH.z) * e;
  SH.vx = SHIP.cruise;
  // her nose comes round to the lane and leans into the drift
  const to = basis3(clamp(SH.vy * 0.02, -0.2, 0.2), clamp(SH.vz * 0.02, -0.12, 0.12), clamp(SH.vy * -0.03, -0.35, 0.35));
  for (const a of ["f", "u"]) for (let i = 0; i < 3; i++) SH.B[a][i] += (to[a][i] - SH.B[a][i]) * (1 - Math.exp(-dt * 1.6));
  squareUp(SH.B);
  SH.wy = SH.wp = SH.wr = SH.yr = 0;
  SH.bank = (SH.bank || 0) * Math.exp(-dt * 3);
  SH.thr = 1;
  SH.boost = LANE.v > N.speed * 0.6;
  if (LANE.lamps && LANE.s > N.dist * N.lit) ((LANE.lamps = false), emit("lane", { st: "lamps" })); // the last lit pair is behind you
  engineTrail(dt);
  if (Math.random() < dt * 6) sfx("thrust", 0.18);
  if (LANE.s >= N.dist) burnEnd();
  return LANE.st === "burn";
}
// the drive lets go: hours out, no lamps, whatever waits there ahead of you
function burnEnd() {
  LANE.st = "done";
  LANE.v = 0;
  BRG.held = false;
  SH.boost = false;
  SH.vx = 26;
  SH.shake = 0.3;
  sfx("hiss", 0.7);
  emit("lane", { st: "done" });
}
// how much further ahead than their own place the things at the end of the lane are (Infinity: not in sight yet; 0: right here, also
// where a lane begins in the open, with no Holdfast)
const laneAhead = () =>
  !LANE.on || LANE.st === "done" || (LANE.st === "lane" && !laneOf().holdfast)
    ? 0
    : LANE.st === "burn" && LANE.ahead < LANE.gone
      ? LANE.ahead
      : Infinity;
// the sky for this moment of the lane: the Concord's size, how far the ships of the fleet have slid past, and how thin they have
// become (`empty` of its burn: from which share of the way to which; past it you are alone out there, as long as a big ship is, 17s)
function laneSky() {
  if (!LANE.on) return BIG.on ? DARK_SKY : LANE_SKY;
  const D = laneOf(),
    k = D ? LANE.s / D.burn.dist : 1,
    E = D && D.burn.empty,
    N = D && D.burn.near; // [at its start, at its end]: how many times bigger the Concord looks, as something you come nearer to does
  return {
    near: N ? (N[0] / (1 - k * (1 - N[0] / N[1]))) * LANE.grow : Math.round((LANE.near + (1 - LANE.near) * k) * 50) / 50,
    slide: LANE.off * LANE.fleet,
    thin: E ? clamp((k - E[0]) / (E[1] - E[0]), 0, 1) : 0,
  };
}
const LANE_SKY = { near: 1, slide: 0, thin: 0 },
  DARK_SKY = { ...LANE_SKY, thin: 1 };
// where the Holdfast lies now (it slides astern on the long burn), and how it is turned; a lane that begins in the open has none: a speck
// far out of the way
const NO_HOLD = { at: [-1e6, 0, 0], yaw: 0, boxes: [[0, 0, 0, 0, 0, 0, 0]] },
  holdPlace = () => {
    const at = (laneOf().holdfast || NO_HOLD).at;
    return [at[0] - LANE.off, at[1], at[2]];
  },
  holdBasis = () => basis3((laneOf().holdfast || NO_HOLD).yaw, 0);
// the Holdfast, the buoys and their lamps; returns glows for the bloom
function laneDraw() {
  const D = laneOf(),
    halos = [];
  if (!LANE.on || !D) return halos;
  const H = D.holdfast,
    c = holdPlace(),
    far = Math.hypot(c[0] - EC.x, c[1] - EC.y, c[2] - EC.z);
  if (H && far < LANE.gone && inView(c, H.len * 0.6))
    drawModel(LANE.M, c, holdBasis(), { dark: LANE.look.dark + far / LANE.gone, time: TIME });
  emit("lanedraw", { halos }); // whatever else a story has out here (18zf)
  // the buoys, every `step` along the lane: lit ones, then dead ones, then none
  const N = D.burn,
    Y = D.buoys,
    x0 = LANE.st === "lane" ? Infinity : LANE.x0,
    here = EC.x + LANE.off,
    B0 = basis3(0, 0),
    dead = { hurt: pt => (pt.k === "blink" ? 1 : 0) };
  for (let i = Math.max(0, Math.ceil((here - 40 - Y.from) / Y.step)); ; i++) {
    const x = Y.from + i * Y.step;
    if (x > here + LANE.far || x > x0 + N.dist + Y.dead * Y.step) break;
    const lit = x < x0 + N.dist * N.lit || LANE.st === "lane";
    for (const s of [-1, 1]) {
      const p = [x - LANE.off, Y.mid[0] + s * Y.spread, Y.mid[1]],
        ph = i * 0.7 + (s > 0 ? 0.35 : 0),
        d = Math.hypot(p[0] - EC.x, p[1] - EC.y, p[2] - EC.z);
      if (d > LANE.far || !fieldSeen(p, 1)) continue;
      drawModel(BUOY_M, p, B0, lit ? { phase: ph } : dead);
      const q = lit && evaProj(p[0], p[1], p[2] + 0.75);
      if (q && (LANE.v > 60 || Math.sin(TIME * 4 + ph) >= 0.2) && halos.length < 24)
        halos.push({ x: q[0], y: q[1], z: 0, r: 3.5 * RS, i: 0.8 * (1 - d / LANE.far), c: [120, 255, 170] });
    }
  }
  return halos;
}
// the dust the burn runs through: long pale streaks round you, all running to the point you head for
function burnStreaks() {
  const K = LANE.streaks,
    k = clamp(LANE.v / 400, 0, 1);
  if (!LANE.on || k < 0.05) return;
  for (let i = 0; i < K.n; i++) {
    const a = hsh(i, 1, 917) * 6.283,
      r = K.near + hsh(i, 2, 917) ** 1.6 * K.wide,
      x = ((((hsh(i, 3, 917) * K.box - LANE.s) % K.box) + K.box) % K.box) - 24,
      p = [EC.x + x, SH.y + Math.cos(a) * r, SH.z + Math.sin(a) * r * 0.7],
      d = Math.hypot(x, r);
    streak3([p[0] + LANE.v * K.long, p[1], p[2]], p, i % 5 ? 13 : 12, 3.4 - k * 2.6 + d / 70);
  }
}
on("reset", () => (LANE.on = false));
