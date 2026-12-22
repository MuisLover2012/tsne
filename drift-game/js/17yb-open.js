// ===== a hall that is open to space: a level with a hole in its hull, and the battle or the wrecks you see through it =====
// A level with `open` has holes: in a level whose walls the engine draws they are wall cells of the tile `Z` (13wb), in a `shell` level all that the yard's boxes
// leave open. Through them you see the same space the flight shows, from where your eye is, and it slides past as you walk.
//   open: { at: [x, y, z] (the place of the level that is 0, 0, 0 out there; x to the east, y to the south, z up),
//           world: { fleet, concord } (as a ship fight's, else AMBUSH_DATA.loose.world), quiet: true (no battle) }
// What the level is part of may turn and drift: OPEN.p and OPEN.B are where it is out there and how it lies. OPEN.far(halos) draws more of what is out there
// (18zh: the ship that slides away, the wrecks); OPEN.near() draws in the level's own cells, in the mouth and before it. The battle is flown and
// painted by 17z (ships, rounds, bursts), sent from here; its numbers: AMBUSH_DATA.loose.war.
const OPEN = {
  p: [0, 0, 0],
  B: basis3(0, 0),
  far: null,
  near: null,
  lights: [], // what shines in for a moment: { from: which way (in space), k, cold, t, life }
  heat: 0, // how bad the battle is, 0 to 1
  next: { gun: 1, boom: 3 },
  star: null, // a steady light that comes in, instead of the level's own `star`: { from, k, cold }
  curtain: 1, // how much there is of the old light in the mouth
};
const openAt = () => LEVEL.open.at;
// a direction of the level out there; a place of the level out there
const openWay = v => [0, 1, 2].map(i => OPEN.B.f[i] * v[0] + OPEN.B.r[i] * v[1] + OPEN.B.u[i] * v[2]);
const openPlace = p => toWorld(OPEN.p, OPEN.B, p.map((v, i) => v - openAt()[i])); // prettier-ignore
// and a direction out there as the level has it
const openInto = v => [dot3(v, OPEN.B.f), dot3(v, OPEN.B.r), dot3(v, OPEN.B.u)];
on("built", c => {
  c.open = LEVEL.open || null;
  if (!c.open) return;
  if (LEVEL.shell) c.sky = OUTB;
  else ((c.out = OUTB), (c.view = null));
  if (!OVERLIT[0]) overlitFill();
  Object.assign(OPEN, {
    p: [0, 0, 0],
    B: basis3(0, 0),
    far: null,
    near: null,
    lights: [],
    heat: 0,
    star: null,
    curtain: c.open.quiet ? 0 : 1,
  });
  skyEmpty();
  Object.assign(SKYF, { t: 0, glow: [], guns: [], flak: [], parked: [], stack: [] });
  if (!c.open.quiet) openWar(0);
});
// the space camera where your eye is
function openCam() {
  const [x, y, z] = openPlace([CX, CY, CHt + PF]);
  Object.assign(EC, { x, y, z, f: openWay([DX, DY, 0]), r: openWay([-DY, DX, 0]), u: OPEN.B.u, fv: W / 2 / Math.hypot(PX, PY) });
  camSlide(HZ, FV);
}
// a hall at the end of a ship: while its gate is down nothing out there can be seen, and none of it is drawn
const openHid = () => !!LEVEL.hangar && !LEVEL.torn && !inHangar() && !(YARD.pose.hangar > 0);
// all that is out there, before the level is drawn over it (13-walkview)
function openDraw() {
  if (openHid()) return void (BRG.halos = HD.halos = []);
  openCam();
  const halos = drawSky();
  if (OPEN.far) OPEN.far(halos);
  if (!CUR.open.quiet) openWarDraw(halos);
  camSlide();
  OUTB.set(FB);
  BRG.halos = HD.halos = halos;
}
// what stands in the mouth, in the level's cells (deckDraw)
function openNear() {
  if (openHid()) return;
  if (OPEN.curtain > 0.02 && LEVEL.hangar) curtainDraw();
  if (OPEN.near) OPEN.near();
}
// over the finished picture: the light that falls in through the holes, and the glow of the battle
function openGlow() {
  if (openHid()) return;
  const holes = openPanes(),
    lights = OPEN.lights
      .map(l => ({ from: openInto(l.from), k: l.k * Math.min(1, (1 - l.t / l.life) * 1.6) ** 1.4, cold: l.cold, panes: holes }))
      .filter(l => l.k > 0.12 && holes.some(h => (h[0] ? l.from[1] : l.from[0]) * (h[1] - (h[0] ? CY : CX)) > 0));
  const star = OPEN.star || LEVEL.star;
  if (star) lights.push({ ...star, panes: holes });
  skyLight(lights.sort((a, b) => b.k - a.k).slice(0, 3));
  openCam();
  skyGlows();
  camSlide();
}
// the holes the light comes in by, as hullLight wants them: the hangar's mouth, and the hole in its west wall once it is torn
function openPanes() {
  if (!LEVEL.hangar) return [];
  const [ox, oy, oz] = LEVEL.hangar,
    [a, b, h] = HANGAR.mouth,
    out = [[0, ox + HANGAR.long, oy + a, oy + b, oz, oz + h]];
  if (HANGAR.now === "open" || HANGAR.now === "torn") out.push([0, ox, oy + 4.5, oy + 18, oz, oz + 8.5]);
  return out;
}
// the curtain of old light that keeps the air in: thin lines across the mouth that crawl up it and flicker, a few of them gone
function curtainDraw() {
  const [ox, oy, oz] = LEVEL.hangar,
    [a, b, h] = HANGAR.mouth,
    x = ox + HANGAR.long - 0.5,
    n = 22;
  for (let i = 0; i < n; i++) {
    const s = hsh(i, 1, 881);
    if (s < 0.2) continue;
    const z = oz + (((i + s * 0.6) / n + TIME * 0.012) % 1) * h,
      on = OPEN.curtain * (hsh(Math.floor(TIME * 9), i, 883) < 0.12 ? 0.2 : 0.55 + 0.45 * Math.sin(TIME * 2.3 + i * 1.7)),
      gap = hsh(i, 5, 885) < 0.35 ? hsh(i, 6, 886) : 1,
      w = Math.max(0.008 + 0.01 * s, (0.55 * Math.abs(x - CX)) / EC.fv); // (never thinner than a pixel)
    if (on < 0.12) continue;
    for (const [y0, y1] of [[a, a + (b - a) * gap * 0.9], [a + (b - a) * Math.min(1, gap + 0.12), b]]) // prettier-ignore
      if (y1 - y0 > 0.4) evaPoly([[x, oy + y0, z - w], [x, oy + y1, z - w], [x, oy + y1, z + w], [x, oy + y0, z + w]], 26, 3.4 - on * 2.4); // prettier-ignore
  }
}
Object.assign(FLICKER, { curtain: () => OPEN.curtain * (0.75 + 0.25 * Math.sin(TIME * 2.3) + (hsh(Math.floor(TIME * 9), 3, 883) < 0.1 ? -0.4 : 0)) }); // prettier-ignore

// ---- the battle out there ----
// how bad it is from now on (0: far off, 1: the worst): more boats, more of the big ones, more of everything
function openWar(heat) {
  const W0 = AMBUSH_DATA.loose.war,
    n = Math.round(W0.calm + (W0.dogs.length - W0.calm) * heat),
    had = SKYF.ships.filter(s => s.dog).length / 2;
  OPEN.heat = heat;
  for (const d of W0.dogs.slice(had, n)) for (const [i, k] of d.of.entries()) skyDog(d, k, i);
}
// the big ones: where each is now (they crawl), once the battle is bad enough for them to have come
const openBig = b => [b.at[0] + b.v[0] * SKYF.t, b.at[1] + b.v[1] * SKYF.t, b.at[2] + (b.v[2] || 0) * SKYF.t];
// a flash out there at p (in space): a burst, and the light it throws into the hall
function openFlash(p, size, k, cold = false, life = 0.5) {
  if (size) skyBoom(p, size);
  OPEN.lights.push({ from: norm3(p.map((v, i) => v - OPEN.p[i] - (i ? 11 : 15))), k, cold, t: 0, life });
}
on("tick", d => {
  if (!CUR.open) return;
  for (const l of OPEN.lights) l.t += d.dt;
  OPEN.lights = OPEN.lights.filter(l => l.t < l.life);
  if (CUR.open.quiet) return;
  skyTick(d.dt);
  const W0 = AMBUSH_DATA.loose.war,
    N = OPEN.next,
    big = W0.big.filter(b => b.from <= OPEN.heat);
  // the big ones fire at each other across the dark
  if (big.length > 1 && (N.gun -= d.dt) < 0) {
    N.gun = skyLuck(...W0.gun) * (1.4 - OPEN.heat);
    const a = big[(skyLuck() * big.length) | 0],
      b = big.filter(q => q.side !== a.side)[0] || big[0],
      j = s => skyLuck(-s, s),
      from = openBig(a).map(v => v + j(12)),
      to = openBig(b).map(v => v + j(16));
    for (let i = 0; i < 3; i++) skyBolt(from.map(v => v + j(3)), to.map(v => v + j(4)), W0.bolt[a.side], Math.hypot(...to.map((v, q) => v - from[q])) / W0.bolt[a.side].speed, i ? 0 : 3.5); // prettier-ignore
  }
  if ((N.boom -= d.dt) < 0) {
    N.boom = skyLuck(...W0.boom) * (1.3 - OPEN.heat);
    openFlash(
      [skyLuck(170, 420), skyLuck(-90, 120), skyLuck(-20, 70)],
      skyLuck(4, 7 + OPEN.heat * 5),
      0.35 + OPEN.heat * 0.7,
      skyLuck() < 0.3,
    );
  }
});
// a ship's model at another size (made once)
const OPEN_M = {};
const bigModel = (m, k) =>
  (OPEN_M[m + k] ||= { boxes: SHIPS[m].boxes.map(b => b.map((v, i) => (i < 6 ? v * k : v))), tile: (SHIPS[m].tile || 1) * k });
function openWarDraw(halos) {
  for (const b of AMBUSH_DATA.loose.war.big) {
    if (b.from > OPEN.heat) continue;
    const p = openBig(b),
      M = SHIPS[b.ship],
      B = basis3((b.yaw * PI) / 180, b.dip || 0);
    if (!inView(p, (b.k || 1) * (M.len ? M.len * 0.6 : 60))) continue;
    drawModel(b.k ? bigModel(b.ship, b.k) : M, p, B, {
      dark: b.dark ?? -0.3,
      hurt: b.hurt ? pt => (pt.c >= 16 ? 0.3 : 0) : null,
    });
    if (M.lights && !b.hurt) drawLights(M, p, B, Math.hypot(...p), TIME, halos);
    if (b.hurt) openBurn(b, p, B);
  }
  skyFightNear();
  skyFightDraw();
}
// a big ship on fire: flames out of its side, that come and go
function openBurn(b, p, B) {

  for (let i = 0; i < 5; i++) {
    const k = 0.5 + 0.5 * hsh(Math.floor(TIME * 11), i, 91),
      q = evaProj(...toWorld(p, B, [(hsh(i, 1, 92) - 0.5) * 70, (hsh(i, 2, 92) - 0.5) * 10, 6 + hsh(i, 3, 92) * 5]));
    if (q) SKYF.glow.push([q[0], q[1], q[2], false, 0, null, 0.55 * k, Math.max(2, (9 * k * EC.fv) / q[2] / RS)]);
  }
}
