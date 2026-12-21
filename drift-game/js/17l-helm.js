// ===== the helm: the runner's cockpit round you while you fly, seen through its glass =====
// In the cockpit view (V, or d-pad up; and always when you sit down at the helm on your own deck) you sit inside the
// runner's nose: a canopy of glass held by a steel frame, the roof panel overhead with its lamps, side consoles under
// your elbows and the flight console in front, its three screens alive: the scanner in the middle (contacts round
// you, the target ringed, the dock or a hulk to board marked), your hull and engine energy on the left, seekers,
// chaff and the lock on the right. The glass carries a few scratches and the console's glow. The cockpit is fixed to
// your head but lags it a touch: it swings against turns, sinks under thrust and shakes with hits.
// Everything is drawn in the camera's own frame (r right, u up, f forward; 17-eva's EC) after the space behind it,
// so the depth buffer keeps it in front.
const HELM = {
  sway: [0.035, 0.03], // how far the cockpit swings against yaw and pitch (cells per radian a second)
  sink: 0.004, // how far it sinks back under thrust (cells per cell a second squared)
  ease: 6, // how fast the sway follows
  lit: 2.35, // the frame's shade (higher is darker); screens glow
  scan: 140, // the scanner's reach in cells
};
const HV = { sr: 0, su: 0, sf: 0, f: null, u: null, v: 0 };

// ---- the frame of reference: camera space ----
// a camera-space point [r, u, f], shifted by the sway, as a world point
function helmWorld(p) {
  const r = p[0] + HV.sr,
    u = p[1] + HV.su,
    f = p[2] + HV.sf;
  return [
    EC.x + EC.r[0] * r + EC.u[0] * u + EC.f[0] * f,
    EC.y + EC.r[1] * r + EC.u[1] * u + EC.f[1] * f,
    EC.z + EC.r[2] * r + EC.u[2] * u + EC.f[2] * f,
  ];
}
// a flat camera-space polygon, filled
function helmPoly(q, c, lvl) {
  evaPoly(q.map(helmWorld), c, lvl);
}
// a box in camera space from its two corners, its faces lit by which way they point (the top lighter)
function helmBox(a, b, c, lvl) {
  const [r0, u0, f0] = a,
    [r1, u1, f1] = b,
    P = (r, u, f) => [r, u, f];
  helmPoly([P(r0, u1, f0), P(r1, u1, f0), P(r1, u1, f1), P(r0, u1, f1)], c, lvl - 0.25); // top
  helmPoly([P(r0, u0, f0), P(r1, u0, f0), P(r1, u1, f0), P(r0, u1, f0)], c, lvl + 0.2); // near face
  helmPoly([P(r0, u0, f0), P(r0, u1, f0), P(r0, u1, f1), P(r0, u0, f1)], c, lvl + 0.1); // sides
  helmPoly([P(r1, u0, f0), P(r1, u1, f0), P(r1, u1, f1), P(r1, u0, f1)], c, lvl + 0.1);
}
// a strut of the canopy frame from a to b (camera space), w thick, shaded along its length
function helmStrut(a, b, w, c, lvl) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    side = norm3(cross3(d, [0, 0, 1])),
    up = norm3(cross3(side, d)),
    o = (p, s, t) => [p[0] + side[0] * s + up[0] * t, p[1] + side[1] * s + up[1] * t, p[2] + side[2] * s + up[2] * t];
  helmPoly([o(a, -w, 0), o(b, -w, 0), o(b, w, 0), o(a, w, 0)], c, lvl);
  helmPoly([o(a, -w, -w * 0.6), o(b, -w, -w * 0.6), o(b, -w, 0), o(a, -w, 0)], c, lvl + 0.35); // its inner edge, darker
}
// a point on a screen (a quad: corner o, edges a and b in camera space) at s, t in 0..1, on the display
function helmScreenAt(Q, s, t) {
  return evaProj(
    ...helmWorld([Q.o[0] + Q.a[0] * s + Q.b[0] * t, Q.o[1] + Q.a[1] * s + Q.b[1] * t, Q.o[2] + Q.a[2] * s + Q.b[2] * t]),
  );
}
// light one dot of a screen at s, t, a little in front of the screen so the depth test keeps it
function screenDot(Q, s, t, c, n = 1) {
  const q = helmScreenAt(Q, s, t);
  if (!q) return;
  const v = shade(c, 0.2, q[0] | 0, q[1] | 0);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) px(q[0] + x, q[1] + y, v);
}
// a screen's quad in camera space, lying on the console's slanted top: across from r0 to r1, at the given depth
const helmScreen = (r0, r1, f0, f1, u0, u1) => ({ o: [r0, u0, f0], a: [r1 - r0, 0, 0], b: [0, u1 - u0, f1 - f0] });
const SCREENS = {
  left: helmScreen(-0.62, -0.3, 0.66, 0.84, -0.205, -0.15),
  scan: helmScreen(-0.15, 0.15, 0.62, 0.86, -0.215, -0.145),
  right: helmScreen(0.3, 0.62, 0.66, 0.84, -0.205, -0.15),
};

// ---- the motion: the cockpit lags your head ----
// how the cockpit hangs this frame: against the turn (from how far the nose moved), sunk back by thrust
function helmSway(dt) {
  const B = SH.B,
    k = Math.min(1, dt * HELM.ease);
  let wy = 0,
    wp = 0;
  if (HV.f && dt > 0) {
    wy = dot3(cross3(HV.f, B.f), B.u) / dt; // yaw rate
    wp = dot3(cross3(HV.f, B.f), B.r) / dt; // pitch rate
  }
  HV.f = B.f.slice();
  const v = dot3([SH.vx, SH.vy, SH.vz], B.f),
    acc = dt > 0 ? (v - HV.v) / dt : 0;
  HV.v = v;
  HV.sr += (clamp(-wy, -2, 2) * HELM.sway[0] - HV.sr) * k;
  HV.su += (clamp(wp, -2, 2) * HELM.sway[1] - HV.su) * k;
  HV.sf += (clamp(acc, -40, 40) * HELM.sink - HV.sf) * k;
}

// ---- drawing ----
// the cockpit round the view: roof, canopy frame, side consoles, the flight console and its screens, the glass
function cockpitDraw() {
  helmSway(FDT);
  const L = HELM.lit - (SH.kick > 0 ? SH.kick * 2 : 0), // the guns' flash lights the frame
    hot = SF.foes.some(e => !e.dead && e.lockOn > 0.5);
  helmGlass();
  // the roof panel overhead and its two lamps
  helmPoly(
    [
      [-1.2, 0.34, 0.75],
      [1.2, 0.34, 0.75],
      [1.2, 0.5, -0.2],
      [-1.2, 0.5, -0.2],
    ],
    15,
    L + 0.3,
  );
  helmBox([-0.34, 0.335, 0.5], [-0.22, 0.345, 0.56], 26, 0.3);
  helmBox([0.22, 0.335, 0.5], [0.34, 0.345, 0.56], hot ? 18 : 26, 0.3);
  // the canopy frame: the bow across the top, the pillars down to the console's corners, a thin spine up the middle
  helmStrut([-1.1, 0.33, 0.78], [1.1, 0.33, 0.78], 0.035, 14, L);
  for (const s of [-1, 1]) {
    helmStrut([s * 0.74, -0.17, 0.95], [s * 0.6, 0.33, 0.77], 0.03, 14, L);
    helmStrut([s * 1.25, -0.14, 0.62], [s * 1.05, 0.34, 0.6], 0.05, 15, L + 0.2); // the side frames
  }
  for (const f of [0.62, 0.45, 0.28])
    helmStrut([-1.2, 0.36 + (0.75 - f) * 0.17, f], [1.2, 0.36 + (0.75 - f) * 0.17, f], 0.022, 14, L + 0.1); // the roof's ribs
  // side consoles under your elbows, their buttons lit
  for (const s of [-1, 1]) {
    helmBox([s > 0 ? 0.68 : -1.15, -0.62, 0.05], [s > 0 ? 1.15 : -0.68, -0.27, 0.72], 15, L);
    for (let i = 0; i < 8; i++) {
      const q = evaProj(...helmWorld([s * (0.76 + (i % 4) * 0.08), -0.265, 0.3 + (i >> 2) * 0.12]));
      if (q) px(q[0], q[1], shade(((i * 5 + TIME * 2) | 0) % 7 ? 26 : 20, 0.3, 0, 0));
    }
  }
  // the flight console: its front, its slanted top, the lip, then the screens on it
  helmPoly(
    [
      [-1.4, -0.75, 0.58],
      [1.4, -0.75, 0.58],
      [1.4, -0.215, 0.58],
      [-1.4, -0.215, 0.58],
    ],
    15,
    L + 0.15,
  );
  helmPoly(
    [
      [-1.4, -0.215, 0.58],
      [1.4, -0.215, 0.58],
      [1.1, -0.165, 0.97],
      [-1.1, -0.165, 0.97],
    ],
    14,
    L - 0.1,
  );
  helmStrut([-1.4, -0.212, 0.585], [1.4, -0.212, 0.585], 0.01, 13, L - 0.3);
  helmScreens();
}
// the glass itself: scratches and smears that catch light, a faint blue sheen at its edges (only where it shows space)
function helmGlass() {
  for (let i = 0; i < 26; i++) {
    const x = (hsh(i, 1, 811) * W) | 0,
      y = (hsh(i, 2, 812) * H * 0.7) | 0,
      n = 1 + ((hsh(i, 3, 813) * 3) | 0);
    for (let k = 0; k < n; k++) {
      const j = (y + k) * W + x + k;
      if (j < FB.length && ZBUF[j] < 0.02) FB[j] = shade(13, 2.75, x + k, y + k);
    }
  }
}
// the three screens: dark glass first, then what they show
function helmScreens() {
  for (const k in SCREENS) {
    const Q = SCREENS[k];
    helmPoly(
      [
        Q.o,
        [Q.o[0] + Q.a[0], Q.o[1], Q.o[2]],
        [Q.o[0] + Q.a[0], Q.o[1] + Q.b[1], Q.o[2] + Q.b[2]],
        [Q.o[0], Q.o[1] + Q.b[1], Q.o[2] + Q.b[2]],
      ],
      24,
      2.4,
    );
  }
  scannerScreen(SCREENS.scan);
  systemsScreen(SCREENS.left);
  armsScreen(SCREENS.right);
}
// the scanner: rings round you, the nose up the screen; each contact a dot (red, the target ringed, a hulk amber),
// the dock green, a sweep line going round
function scannerScreen(Q) {
  const ring = (rad, c) => {
    for (let a = 0; a < 48; a++)
      screenDot(Q, 0.5 + Math.cos((a / 48) * 6.283) * rad, 0.5 + Math.sin((a / 48) * 6.283) * rad * 1.1, c);
  };
  ring(0.44, 23);
  ring(0.24, 23);
  const sw = (TIME * 1.6) % 6.283;
  for (let k = 0; k < 10; k++) screenDot(Q, 0.5 + Math.cos(sw) * k * 0.044, 0.5 + Math.sin(sw) * k * 0.048, 27);
  screenDot(Q, 0.5, 0.5, 28, 2);
  // where something is, on the scanner: across from your right, up from your nose (beyond its reach, on the rim)
  const mark = (x, y, z, c, n) => {
    const d = [x - SH.x, y - SH.y, z - SH.z],
      fw = dot3(d, SH.B.f),
      rt = dot3(d, SH.B.r),
      l = Math.hypot(fw, rt) || 1,
      k = Math.min(l, HELM.scan) / HELM.scan / l;
    screenDot(Q, 0.5 + rt * k * 0.44, 0.5 + fw * k * 0.48, c, n);
  };
  for (const e of SF.foes) {
    if ((e.dead && !e.hulk) || e.wait > 0) continue;
    mark(e.x, e.y, e.z, e.hulk ? 20 : 18, 2);
    if (e === SH.tgt && Math.sin(TIME * 8) > 0) mark(e.x, e.y, e.z, 28, 3);
  }
  mark(...SHIP.dock, 21, 2);
}
// the systems screen: hull and energy as bars, the breaches as a row of ticks
function systemsScreen(Q) {
  const bar = (t, f, c) => {
    for (let s = 0; s < 1; s += 0.025) screenDot(Q, 0.08 + s * 0.84, t, s < f ? c : 24);
  };
  bar(0.75, shipHull() / shipMax(), shipHull() < shipMax() * 0.3 ? 18 : 27);
  bar(0.55, (SH.en ?? STRAIN.en) / STRAIN.en, 26);
  for (let i = 0; i < Math.min(16, SHIP_ST.spots.length); i++) screenDot(Q, 0.08 + i * 0.05, 0.3, 19, 2);
  for (let s = 0; s < 1; s += 0.02) screenDot(Q, 0.08 + s * 0.84, 0.12 + Math.sin(s * 30 + TIME * 5) * 0.04 * (0.3 + SH.thr), 23); // the drive's hum
}
// the arms screen: seekers and chaff left as pips, the lock as a filling arc
function armsScreen(Q) {
  for (let i = 0; i < SHIP.seekers; i++) screenDot(Q, 0.1 + i * 0.09, 0.75, i < SHIP_ST.seekers ? 20 : 24, 2);
  for (let i = 0; i < SHIP.chaff; i++) screenDot(Q, 0.1 + i * 0.09, 0.52, i < SHIP_ST.chaff ? 27 : 24, 2);
  const lk = SH.lock || 0;
  for (let a = 0; a < 24; a++)
    screenDot(Q, 0.8 + Math.cos((a / 24) * 6.283) * 0.12, 0.3 + Math.sin((a / 24) * 6.283) * 0.16, a / 24 < lk ? 18 : 23);
}
