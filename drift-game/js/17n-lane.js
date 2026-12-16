// ===== the lane: the way out of the Holdfast toward the Concord, and the hours that pass on it =====
// A ship fight may name a lane (`lane` in its data, content/ambush.js): the Holdfast's berth you cast off from (an old,
// patched, yellow-green hull bristling with panels, built from the fleet's hull builder, 18r), lane buoys in pairs sliding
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
  plate: { 15: 6, 14: 7, 13: 5, 8: 6, 0: 15 }, // the Holdfast's plates recoloured: lime and green plate, a few yellow patches
  far: 330, // buoys are drawn this far, fading out (further on they would pile into one glare ahead)
  bristle: 70, // panels, masts and tanks stuck on its flank
  M: null,
};
// the lane buoy: a small post with a lamp (the field's buoy, 17h)
const laneOf = () => (SF.on && SF.on.lane) || null;
// the Holdfast's model: the fleet's habitat block in yellow-green, bristling with panels, a lit berth frame by the port
function holdModel(d) {
  const M = fleetHull(d.seed, 1, d.len),
    L = d.len,
    hy = 0.16 * L,
    R = k => hsh(d.seed, k, 3131);
  M.boxes = M.boxes.map(b => [...b.slice(0, 6), LANE.plate[b[6]] ?? b[6]]);
  for (let i = 0; i < LANE.bristle; i++) {
    const x = (R(i) - 0.5) * L * 0.92,
      z = (R(i + 99) - 0.5) * 0.17 * L,
      w = 0.8 + R(i + 200) * 4,
      h = 0.5 + R(i + 300) * 3.5,
      s = R(i + 400) < 0.5 ? -1 : 1, // which flank
      mast = R(i + 500) < 0.25;
    M.boxes.push([
      x - w,
      x + w,
      s * hy,
      s * (hy + h),
      z - (mast ? 0.2 : w * 0.6),
      z + (mast ? 0.2 : w * 0.6),
      [6, 7, 5, 14, 6, 4][(R(i + 600) * 6) | 0],
    ]);
  }
  const [px, py, pz] = d.port;
  // the berth: a frame of plate round the port and its lamp strips
  M.boxes.push(
    [px - 7, px + 7, -hy - 0.9, -hy, pz - 5, pz + 5, 14],
    [px - 7, px + 7, -hy - 1.1, -hy - 0.9, pz - 5, pz - 4.6, 19],
    [px - 7, px + 7, -hy - 1.1, -hy - 0.9, pz + 4.6, pz + 5, 19],
    [px - 7, px - 6.6, -hy - 1.1, -hy - 0.9, pz - 5, pz + 5, 21],
    [px + 6.6, px + 7, -hy - 1.1, -hy - 0.9, pz - 5, pz + 5, 21],
  );
  return M;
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
    if (inView(c, H.len * 0.6)) drawModel(LANE.M, c, B, { dark: -0.2, time: TIME });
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
