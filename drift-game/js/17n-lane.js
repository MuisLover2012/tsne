// ===== the lane: the way out of the Holdfast toward the Concord, and the hours that pass on it =====
// A ship fight may name a lane (`lane` in its data, content/ambush.js): the Holdfast's berth you cast off from (an old,
// patched hull of worn slate plate, built from the fleet's hull builder, 18r: ribs, deck lines, plates that don't match,
// bands of mostly dark windows, cable trunks and three berths, the lit one yours), lane buoys in pairs sliding
// past, and a stretch of hours that pass: the picture dips to black with one small line, comes back hours later with the
// Holdfast gone and the buoys dark (dead ones drift past unlit, then none). The ambush's words and times are in
// AMBUSH_DATA.flight; this file draws and keeps the state. Nothing here knows the fight itself.
// A lane is { holdfast: { at, len, seed, port: [x, y, z] and yaw },
//             buoys: { from, step, n, spread, dead, mid: [y, z] of the lane's middle },
//             hours: { at, dark, line, left, passed } }
const LANE = {
  on: false,
  t: 0, // seconds since you had the stick
  lit: true, // the buoys' lamps (out after the hours pass)
  fort: true, // the Holdfast is in sight (not after the hours pass)
  buoys: [], // [x, y, z, phase] of each buoy now
  hours: { st: 0, did: false, k: 0 }, // the black hold: st its clock (0 not started), did it has switched the world, k how black
  left: 0, // hours to the Concord on the readout
  plate: { 13: 14, 0: 15 }, // the Holdfast's plates recoloured: worn slate and dark blue only (a big bright or green plate breaks up into speckle in the distance haze; its colour is in its lamps, its windows and its small gear)
  look: {
    // the stretch of the -y flank the cast-off shot passes (cells in the model's frame; the port is at x = 0, z = 0)
    rib: { from: -80, to: 125, step: 13, out: 1.4 }, // ribs up the flank
    dark: -0.6, // shading offset for the whole hull (lower is brighter)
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
    win: { step: 2.2, lit: 0.14, blink: 0.06 },
    bristle: 30, // panels, masts, tanks and dishes: this many in all,
    bristleNear: 22, // this many of them on the stretch the shot passes
    collar: 3, // how far a berth's collar stands out
    berthStep: 24, // the neighbour berths either side of the port
  },
  far: 330, // buoys are drawn this far, fading out (further on they would pile into one glare ahead)
  M: null,
};
// the lane buoy: a small post with a lamp (the field's buoy, 17h)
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
  holdBerth(ctx, 0, "lit");
  holdBerth(ctx, K.berthStep, "moored");
  holdBerth(ctx, -K.berthStep, "dark");
  return M;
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
// a berth at x: a dark mouth in a collar of plate, a sill; the lit one has worn lamp segments and hazard blocks, the
// moored one a small hull nose out, the dark one a single dim lamp
function holdBerth(c, x, kind) {
  const K = LANE.look,
    lit = kind === "lit",
    o = K.collar;
  flankBox(c, x - 10, x + 10, -8, 8, 0, 0.9, lit ? 14 : 15);
  flankBox(c, x - 6.6, x + 6.6, -4.8, 4.8, 0, 0.2, 0);
  flankBox(c, x - 7.8, x + 7.8, 4.8, 6.2, 0, o, 15); // the lintel
  flankBox(c, x - 7.8, x + 7.8, -6.2, -4.8, 0, o + 0.4, 14); // the sill
  flankBox(c, x - 7.8, x - 6.6, -4.8, 4.8, 0, o, 15);
  flankBox(c, x + 6.6, x + 7.8, -4.8, 4.8, 0, o, 15);
  if (kind === "lit") {
    for (let i = 0; i < 6; i++) {
      const lx = x - 5.6 + i * 2.2;
      if (c.R(i + 4000) > 0.2) flankBox(c, lx, lx + 1.3, 4.4, 4.8, 0, o, c.R(i + 4100) < 0.7 ? 20 : 21); // worn lamp segments
      if (i < 5) flankBox(c, lx, lx + 1.1, -6.2, -5.4, o + 0.4, o + 0.6, i % 2 ? 0 : 4); // hazard blocks on the sill
    }
    flankBox(c, x - 7.8, x - 6.6, 4.5, 4.8, 0, 0.6, 20, "blink");
  } else {
    // a ship of the yard's kit (13w) moored nose in, lamps over her, and a pier along her side; the dark berth's has none lit
    const on = kind === "moored",
      side = x > 0 ? 1 : -1,
      ship = on ? { len: 30, seed: 11, load: "box" } : { len: 42, seed: 3, load: "tank", trim: 3, tank: 13 };
    flankKit(c, x, 0, 1, 0.42, YARD_KIT.hauler(ship));
    flankKit(c, x + side * 5, -1.6, 0, 0.6, YARD_KIT.finger({ len: 26, step: 6.5 }));
    for (let i = 0; i < 4; i++)
      flankBox(c, x + side * 5 - 0.2, x + side * 5 + 0.2, -0.3, 0, 2 + i * 3.9, 2.5 + i * 3.9, on ? 20 : i ? 15 : 19);
    if (on) for (const s of [-4.6, 4.6]) flankBox(c, x + s - 0.5, x + s + 0.5, 4.3, 4.8, o, o + 0.3, 28);
  }
}
// boxes of the yard's kit on the -y flank: their x runs out from the hull, from o0 on, their y along it, k times their size
function flankKit(c, x, z, o0, k, boxes) {
  for (const b of boxes) flankBox(c, x + b[2] * k, x + b[3] * k, z + b[4] * k, z + b[5] * k, o0 + b[0] * k, o0 + b[1] * k, b[6]);
}
// start the lane for this fight (once, when the flight starts): the buoys out from the berth
function laneStart() {
  const D = laneOf();
  Object.assign(LANE, { on: !!D, t: 0, lit: true, fort: true, buoys: [], left: D ? D.hours.left : 0 });
  Object.assign(LANE.hours, { st: 0, did: false, k: 0 });
  if (!D) return;
  if (!LANE.M || LANE.src !== D) Object.assign(LANE, { M: holdModel(D.holdfast), src: D });
  laneBuoys(D.buoys.from, D.buoys.n);
}
// n pairs of buoys from x on, a step apart, either side of the lane's middle
function laneBuoys(x0, n) {
  const D = laneOf(),
    c = D.buoys.mid;
  LANE.buoys = [];
  for (let i = 0; i < n; i++)
    for (const s of [-1, 1])
      LANE.buoys.push([x0 + i * D.buoys.step, c[0] + s * D.buoys.spread, c[1], i * 0.7 + (s > 0 ? 0.35 : 0)]);
}
// one frame of the lane's clock: the hours' black hold (fade down, the line, the world changes, fade up)
function laneTick(dt) {
  const D = laneOf();
  if (!LANE.on || !D || DKS.on) return;
  LANE.t += dt;
  const H = D.hours,
    h = LANE.hours;
  if (!h.did) LANE.left = H.left - 0.1 * Math.min(1, LANE.t / H.at); // the readout creeps down while the lane is lit
  if (!h.st && LANE.t >= H.at) h.st = 0.001;
  if (!h.st) return;
  h.st += dt;
  const a = H.fade[0],
    b = H.fade[0] + H.dark,
    e = b + H.fade[1];
  h.k = h.st < a ? h.st / a : h.st < b ? 1 : Math.max(0, 1 - (h.st - b) / H.fade[1]);
  if (!h.did && h.st >= a + H.dark * 0.4) {
    // hours later: the Holdfast is gone, the lamps are out, a few dead buoys ahead and then none
    h.did = true;
    LANE.lit = false;
    LANE.fort = false;
    laneBuoys(Math.ceil((SH.x + 40) / D.buoys.step) * D.buoys.step, D.buoys.dead);
    LANE.left = H.left - H.passed; // hours later
  }
  laneHoldDraw(h.k, h.st < b ? H.line : "");
  if (h.st >= e) h.st = Infinity; // done
}
// the black over the picture and its small line (the cutscene layer's fade and title, 18m)
function laneHoldDraw(k, line) {
  const f = $("cutFade").style,
    t = $("cutTitle");
  f.display = k > 0.001 ? "block" : "none";
  f.opacity = k.toFixed(3);
  f.background = "#000";
  document.body.classList.toggle("cut", k > 0.001);
  t.style.display = line && k > 0.95 ? "flex" : "none";
  if (line && t.dataset.line !== line) {
    t.dataset.line = line;
    put("cutTitle", `<div><h1 style="font-size:22px;font-weight:300">${line}</h1></div>`, 1);
  }
}
// the Holdfast, the buoys and their lamps; returns glows for the bloom
function laneDraw() {
  const D = laneOf(),
    halos = [];
  if (!LANE.on || !D) return halos;
  if (LANE.fort) {
    const H = D.holdfast,
      B = basis3(0, 0),
      c = [H.at[0], H.at[1], H.at[2]];
    if (inView(c, H.len * 0.6)) drawModel(LANE.M, c, B, { dark: LANE.look.dark, time: TIME });
  }
  const dark = LANE.lit ? null : { hurt: pt => (pt.k === "blink" ? 1 : 0) };
  for (const b of LANE.buoys) {
    const p = [b[0], b[1], b[2]];
    const d = Math.hypot(p[0] - EC.x, p[1] - EC.y, p[2] - EC.z);
    if (d > LANE.far || !fieldSeen(p, 1)) continue;
    drawModel(BUOY_M, p, basis3(0, 0), { phase: b[3], ...dark });
    const q = LANE.lit && evaProj(b[0], b[1], b[2] + 0.75);
    if (q && Math.sin(TIME * 4 + b[3]) >= 0.2 && halos.length < 24)
      halos.push({ x: q[0], y: q[1], z: 0, r: 3.5 * RS, i: 0.8 * (1 - d / LANE.far), c: [120, 255, 170] });
  }
  return halos;
}
on("reset", () => {
  if (LANE.on) laneHoldDraw(0, ""); // the black and its line go (only if the lane put them up)
  LANE.on = false;
});
