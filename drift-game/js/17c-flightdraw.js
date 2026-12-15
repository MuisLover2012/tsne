// ===== flying: drawing =====
// ---- drawing ----
// the camera: chasing behind and above the runner (easing after its turns), or in its cockpit
function flightCamera() {
  if (DKS.on) return dockCamera(); // the shot from outside while docking (17m)
  const B = SH.B,
    sh = SH.shake > 0 ? SH.shake : 0;
  SH.shake = Math.max(0, (SH.shake || 0) - FDT);
  if (!SF.cam)
    SF.cam = { f: B.f.slice(), u: B.u.slice(), r: B.r.slice(), p: [SH.x - B.f[0] * 11, SH.y - B.f[1] * 11, SH.z - B.f[2] * 11] };
  const C = SF.cam,
    spd = Math.hypot(SH.vx, SH.vy, SH.vz);
  // the chase view hangs back in the ship's frame: it swings round late (nose 4/s, up 3/s), drifts further back with
  // speed and trails your velocity a little, so turns and thrust read on screen
  for (let i = 0; i < 3; i++) {
    C.f[i] += (B.f[i] - C.f[i]) * Math.min(1, FDT * 4);
    C.u[i] += (B.u[i] - C.u[i]) * Math.min(1, FDT * 3);
  }
  squareUp(C);
  SH.boostK = (SH.boostK || 0) + ((SH.boost ? 1 : 0) - (SH.boostK || 0)) * Math.min(1, FDT * 3); // boost widens the view and drops you back
  const back = 14 + spd * 0.06 + SH.boostK * 3,
    goal = toWorld([SH.x - SH.vx * 0.012, SH.y - SH.vy * 0.012, SH.z - SH.vz * 0.012], C, [-back, 0, 4.2 - spd * 0.01]);
  for (let i = 0; i < 3; i++) C.p[i] += (goal[i] - C.p[i]) * Math.min(1, FDT * 9);
  let p, f, u0;
  if (SH.view === "cockpit") [p, f, u0] = [toWorld([SH.x, SH.y, SH.z], B, [1.7, 0, 0.55]), B.f, B.u];
  else {
    const look = toWorld([SH.x, SH.y, SH.z], B, [24, 0, 3]);
    [p, f, u0] = [C.p, norm3([look[0] - C.p[0], look[1] - C.p[1], look[2] - C.p[2]]), C.u];
  }
  const r = norm3(cross3(u0, f)),
    u = cross3(f, r);
  Object.assign(EC, {
    x: p[0] + (Math.random() - 0.5) * sh * 0.4,
    y: p[1] + (Math.random() - 0.5) * sh * 0.4,
    z: p[2] + (Math.random() - 0.5) * sh * 0.4,
    f,
    r,
    u,
    fv: H * 1.05 * (SH.view === "cockpit" ? 1 : 0.95) * (1 - SH.boostK * 0.14),
  });
  // your guns kick the view back a touch
  if (SH.kick > 0) {
    EC.x -= f[0] * SH.kick + u[0] * SH.kick * 0.3;
    EC.y -= f[1] * SH.kick + u[1] * SH.kick * 0.3;
    EC.z -= f[2] * SH.kick + u[2] * SH.kick * 0.3;
    SH.kick = Math.max(0, SH.kick - FDT * 0.6);
  }
}
// your runner as drawn: banked into the turn
function bankedBasis() {
  const B = SH.B,
    a = SH.bank || 0;
  return { f: B.f, u: rot3(B.u, B.f, a), r: rot3(B.r, B.f, a) };
}
// a frame in flight: sky, the station, your runner (chase view), the cutters, rounds, seekers, blasts, then the
// targeting marks over it
function renderFlight() {
  flightCamera();
  const sun = drawSky(),
    halos = sun ? [{ x: sun[0], y: sun[1], z: 0, r: 16 * RS, i: 1.6, c: [255, 236, 200] }] : [];
  drawHull();
  poseShips(FDT); // moving parts (17g)
  halos.push(...drawField(FDT)); // rocks, the wreck, traffic, buoys (17h)
  const engine = (M, p, B, s) => {
    for (const e of M.eng) {
      const q = evaProj(...toWorld(p, B, e));
      if (q && q[2] > 0.5)
        halos.push({ x: q[0], y: q[1], z: 0, r: Math.min(30, (3 * RS * EC.fv) / H / q[2]) * s, i: 1.1, c: M.glow });
    }
  };
  if (SH.view === "chase" && !(SF.dead > 0)) {
    const BB = bankedBasis();
    drawModel(SHIPS.runner, [SH.x, SH.y, SH.z], BB, { pose: { pod: SH.podA } });
    engine(SHIPS.runner, [SH.x, SH.y, SH.z], BB, SH.boost ? 1.6 : SH.thr > 0 ? 0.6 + SH.thr * 0.6 : 0.35);
  }
  for (const e of SF.foes) {
    if ((e.dead && !e.hulk) || e.wait > 0) continue;
    drawModel(e.M, [e.x, e.y, e.z], e.B, {
      tint: e.flash > 0 ? 12 : null,
      pose: { blade: e.bladeA, turret: e.turA },
      dark: e.hulk ? 0.6 : 0,
      phase: e.x,
    });
    if (!e.hulk) engine(e.M, [e.x, e.y, e.z], e.B, 1);
  }
  for (const s of SF.seekers) {
    const q = evaProj(s.x, s.y, s.z);
    if (q) {
      halos.push({ x: q[0], y: q[1], z: 0, r: 5 * RS, i: 1.2, c: s.mine ? [255, 220, 140] : [255, 70, 60] });
      px(q[0], q[1], shade(s.mine ? 19 : 18, 0, 0, 0));
    }
  }
  halos.push(...drawWrecks()); // pieces of ships, flashes (17g)
  drawMotes();
  for (const b of SF.booms) {
    const q = evaProj(b.x, b.y, b.z);
    if (q)
      halos.push({
        x: q[0],
        y: q[1],
        z: 0,
        r: Math.min(80, (40 * b.big * RS) / Math.max(1, q[2] / 10)) * b.l,
        i: 2,
        c: [255, 180, 100],
      });
  }
  halos.push(...drawSlugs());
  POST.fog = 0;
  POST.refl = false;
  POST.bloom = 1.3;
  POST.tint = null;
  POST.halos = halos;
  if (SF.dead > 0) {
    const k = 1 - SF.dead / 3;
    for (let i = 0; i < FB.length; i++) if (Math.random() < k * k) FB[i] = shade(0, 2.5, 0, 0);
    return;
  }
  if (DKS.on) return void halos.push(...drawDock()); // the collar, its lamps, the fade (17m)
  if (SH.view === "cockpit") cockpitDraw(); // the cockpit round you (17l)
  flightMarks();
  lockArcs();
}
// targeting: your nose's reticle, a box on the target with its hull, the lock ring closing, the lead pip, an arrow at
// the edge when it's behind you, and red marks on cutters locking you
function flightMarks() {
  const B = SH.B,
    nose = evaProj(SH.x + B.f[0] * 80, SH.y + B.f[1] * 80, SH.z + B.f[2] * 80),
    c = shade(12, 0.2, 0, 0),
    red = shade(18, 0, 0, 0),
    amber = shade(19, 0, 0, 0);
  if (nose) {
    const g = 4 * RS;
    for (let k = 0; k < 3 * RS; k++) {
      px(nose[0] + g + k, nose[1], c);
      px(nose[0] - g - k, nose[1], c);
      px(nose[0], nose[1] + g + k, c);
    }
    if (P.hm > 0)
      for (let k = 2; k < 5; k++) for (const s of [-1, 1]) px(nose[0] + s * k * RS, nose[1] - k * RS, P.hmk ? red : c);
  }
  P.hm = (P.hm || 0) - FDT;
  for (const e of SF.foes) {
    if (e.dead || e.wait > 0) continue;
    const q = evaProj(e.x, e.y, e.z),
      tgt = e === SH.tgt;
    if (!q) {
      if (tgt) edgeArrow(e, amber);
      continue;
    }
    const s = Math.max(5 * RS, Math.min(30 * RS, (5 * EC.fv) / q[2])),
      col = tgt ? amber : shade(15, 0.2, 0, 0);
    for (let k = 0; k < s * 0.4; k++)
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        px(q[0] + a * (s - k), q[1] + b * s, col);
        px(q[0] + a * s, q[1] + b * (s - k), col);
      }
    if (e.lockOn > 0.1)
      for (let k = -2; k <= 2; k++) px(q[0] + k * RS, q[1] - s - 3 * RS, e.lockOn >= 1 || k < -2 + e.lockOn * 5 ? red : c);
    if (!tgt) continue;
    // its hull, a bar under the box
    const w = s * 2,
      hk = e.hull / e.max;
    for (let x = 0; x < w; x++) px(q[0] - s + x, q[1] + s + 3 * RS, x < w * hk ? amber : shade(15, 1, 0, 0));
    // its stagger, a yellow bar under that, full and flashing while it's staggered (17i)
    const sk = e.stagT > 0 ? 1 : stagShare(e),
      yel = shade(20, e.stagT > 0 && Math.sin(TIME * 20) > 0 ? 0 : 0.4, 0, 0);
    for (let x = 0; x < w; x++) px(q[0] - s + x, q[1] + s + 5 * RS, x < w * sk ? yel : shade(15, 1.4, 0, 0));
    // the lock ring: wide when you start, closing on the box; solid red when locked
    if (SH.lock > 0) {
      const R = SH.lock >= 1 ? s * 1.1 : s * (3 - 2 * SH.lock),
        n = Math.ceil(R * 6);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283;
        if (SH.lock >= 1 || (i & 3) < 2) px(q[0] + Math.cos(a) * R, q[1] + Math.sin(a) * R, SH.lock >= 1 ? red : amber);
      }
    }
    // the lead pip: where to aim so your rounds meet it
    const d = Math.hypot(e.x - SH.x, e.y - SH.y, e.z - SH.z),
      t = d / SHIP.slug,
      lp = evaProj(e.x + (e.vx - SH.vx) * t, e.y + (e.vy - SH.vy) * t, e.z + (e.vz - SH.vz) * t);
    if (lp)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.283;
        px(lp[0] + Math.cos(a) * 3 * RS, lp[1] + Math.sin(a) * 3 * RS, amber);
      }
  }
}
// the lock warning: a red arc round the middle of the screen on the side each cutter locking you is, longer as its
// lock grows, bright at a full one. Turn so the arcs shrink
function lockArcs() {
  const R = H * 0.34;
  for (const e of SF.foes) {
    if (e.dead || e.wait > 0 || e.lockOn < 0.05) continue;
    const to = [e.x - EC.x, e.y - EC.y, e.z - EC.z],
      a = Math.atan2(-dot3(to, EC.u), dot3(to, EC.r)),
      span = 0.15 + e.lockOn * 0.55,
      col = shade(18, e.lockOn >= 1 ? 0 : 0.5, 0, 0),
      n = Math.ceil(span * R * 2);
    for (let i = 0; i <= n; i++) {
      const b = a - span / 2 + (span * i) / n;
      for (let w = 0; w < 2 * RS; w++) px(W / 2 + Math.cos(b) * (R + w), H / 2 + Math.sin(b) * (R + w), col);
    }
  }
}
// a target off screen: an arrow at the edge of the view pointing round to it
function edgeArrow(e, col) {
  const to = [e.x - EC.x, e.y - EC.y, e.z - EC.z],
    x = dot3(to, EC.r),
    y = -dot3(to, EC.u),
    l = Math.hypot(x, y) || 1,
    cx = W / 2 + (x / l) * H * 0.42,
    cy = H / 2 + (y / l) * H * 0.42;
  for (let k = 0; k < 5 * RS; k++)
    for (let j = -k / 2; j <= k / 2; j++)
      px(cx + (x / l) * (5 * RS - k) - (y / l) * j, cy + (y / l) * (5 * RS - k) + (x / l) * j, col);
}
// the helm's readout: hull, speed and throttle, seekers and chaff, lock warnings
function flightHud(sp, dd) {
  const live = SF.foes.filter(e => !e.dead && e.wait <= 0),
    top = live.reduce((m, e) => Math.max(m, e.lockOn), 0),
    by = live.filter(e => e.lockOn >= 1).length,
    seek = SF.seekers.some(s => !s.mine && s.tgt === SH),
    warn = top > 0.2 || seek;
  // the warning tone quickens as the strongest lock on you grows, and holds steady at a full one
  SH.beepT = (SH.beepT || 0) - FDT;
  if (warn && SH.beepT <= 0) {
    SH.beepT = seek || top >= 1 ? 0.12 : 0.7 - top * 0.5;
    sfx("blip", 0.35 + top * 0.3);
  }
  const lockTxt = seek ? " · <b>SEEKER</b>" : by ? ` · <b>LOCKED BY ${by}</b>` : top > 0.2 ? " · <b>LOCK WARNING</b>" : "";
  put(
    "hud",
    hpBar(shipHull(), SHIP.max, shipHull() < SHIP.max * 0.3, "HULL", "arm") +
      "<br>" +
      hpBar(SH.en ?? STRAIN.en, STRAIN.en, SH.enOut, "EN", "arm") + // energy and stagger (17i)
      "<br>" +
      hpBar(
        SH.stagT > 0 ? STRAIN.stag.you : SH.stag || 0,
        STRAIN.stag.you,
        SH.stagT > 0 || stagShare(SH) > 0.7,
        SH.stagT > 0 ? "STAGGERED" : "STAGGER",
      ) +
      `<br><small>BREACHES ${SHIP_ST.spots.length} · SEEKERS ${SHIP_ST.seekers} · CHAFF ${SHIP_ST.chaff}${SH.jam > 0 ? " · <b>JAMMED</b>" : ""}${lockTxt}</small>`,
    1,
  );
  put(
    "ammo",
    `<span>${sp.toFixed(0)}</span><small> m/s · ${SH.boost ? "BOOST" : SH.thr > 0 ? "THRUST" : SH.thr < 0 ? "BRAKE" : "COLD"}<br>${SH.tgt && !SH.tgt.dead ? "TARGET " + Math.hypot(SH.tgt.x - SH.x, SH.tgt.y - SH.y, SH.tgt.z - SH.z).toFixed(0) + " m" + (SH.lock >= 1 ? " · LOCKED" : "") : "DOCK " + dd.toFixed(0) + " m"}</small>`,
    1,
  );
}
// a level's helm (its data's helm: { x, y, fight }): a thing to use that takes your runner out
on("built", () => {
  const h = LEVEL.helm;
  if (!h) return;
  CUR.things.push({ x: h.x, y: h.y, n: "Runner's helm", a: () => "take the runner out", f: startFlight });
});
// a reset of the room (going down, a load, Start over) brings your runner home too: back in the dock, any fight out there over
function shipHome() {
  SF.done = {};
  if (BD.hulk || CB.from) return; // aboard a cutter you boarded, or standing in your runner's cabin: it stays out there
  Object.assign(SF, { foes: [], seekers: [], chaff: [], booms: [], on: null, came: false, cam: null, dead: 0 });
  if (EVA_BOXES.length) dockRunner(); // the station is built: the runner sits in its dock again (17d)
}
on("reset", shipHome);
// a new game: the runner is as good as new, its breaches mended and its seekers and chaff restocked
on("newgame", () => Object.assign(SHIP_ST, { spots: [], seekers: SHIP.seekers, chaff: SHIP.chaff, ladder: 0 }));
// your runner's breaches, seekers and chaff are saved (registered once the game has loaded: saving is a later file)
const offShipSave = on("built", () => {
  offShipSave();
  saveable(
    "ship",
    () => JSON.parse(JSON.stringify(SHIP_ST)),
    d => Object.assign(SHIP_ST, d),
  );
});
