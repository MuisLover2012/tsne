// ===== opening: the film before a new game: the whole fleet from very far, in past the old ships to the Holdfast, through a lit window of her runners'
// deck, down Berth Row to the door of your own berth; then whoBegin() (36). openingBegin(done) starts it, any key, click, tap or pad button ends it.
// The ships and the deck are made in 36e =====
// One clock (OPENING.t, from the game's `time`). Outside: only space is drawn (STAGE.sp, 70), in a space that lies on berth-row for the while.
// Inside: the real hall through drawFrame with a camera of our own, and the world goes on. Metres; the Holdfast near 0, the Concord at OPEN_CONCORD, 88 km off: three days, for a ship like yours.
const OPENING = { on: false, off: false, t: 0, last: 0, M: null, work: null, ready: false, saved: null, skip: -1, el: null, packs: [], lamps: [], side: 0, pad: null };
const OPEN_IN = 32.6, OPEN_END = 46.4, OPEN_HDECK = [-5800, -900, -4300]; // prettier-ignore
// the Concord's place: seen from the Holdfast's flank she hangs small over her back, far down the fleet
const OPEN_CONCORD = [OPEN_HDECK[0] + 43750, OPEN_HDECK[1] + 9200, OPEN_HDECK[2] - 75800];
// the Holdfast's own place; the window you go in by, in the middle of her runners' deck, on the flank that looks toward the Concord
const OPEN_WIN = [OPEN_HDECK[0] + 14, OPEN_HDECK[1] - 2.4, OPEN_HDECK[2] + 156.6];
const OPEN_FLANK = [OPEN_HDECK[0] - 420, OPEN_HDECK[1] + 10, OPEN_HDECK[2] + 150];
const OPEN_WARM = [1, 0.62, 0.28], OPEN_PALE = [0.72, 0.82, 1]; // prettier-ignore
const OPEN_WORDS = [
  [1.4, 6.3, "This is the fleet. Hundreds of ships, drifting in the middle of nowhere."],
  [6.8, 11.4, "They left four thousand years ago. Nobody alive will see the end of the trip."],
  [11.9, 17.2, "In the middle is the Concord. Only that ship still makes power."],
  [17.8, 22.8, "The others pay for it, or go dark."],
  [23.3, 26.4, "This is the Holdfast. The Concord is three days away."],
  [27, 31.6, "Runners live here. They carry things from ship to ship."],
  [33.9, 40.6, "Most of the rooms are empty now. The people who stay pay for heat, air and light."],
  [41.6, 45.8, "This is your room. And today the rent is due."],
];
// the Concord in the film: her rings 2600 m, turned to stand three-quarter as you come by her; her middle (rings above, bay below) to look at
const OPEN_BIG = 2600 / 1500, OPEN_TURN = -1.12, OPEN_HER = OPEN_CONCORD.map((v, i) => v - (i === 1 ? 700 : 0)); // prettier-ignore
// the ship that goes dark: where she lies (the camera comes round to her), and how much bigger than her mesh
// (on the way out to the Holdfast, 40 km from the Concord, which is still to be seen behind her)
const OPEN_DARK = [OPEN_CONCORD[0] - 23500, OPEN_CONCORD[1] - 3600, OPEN_CONCORD[2] + 32200], OPEN_DARKBIG = 2; // prettier-ignore
// the way of the camera outside: [second, how far from what it looks at, round (rad, from +z to +x), up (rad)]
const OPEN_WAY = [[0, 190000, 0.5, 0.2], [3, 150000, 0.4, 0.18], [6, 96000, 0.28, 0.14], [9, 42000, 0.14, 0.09], [11.8, 17500, 0.02, 0.05], [14.5, 14000, -0.14, 0.03], [17.2, 14400, -0.32, 0.05], [19.8, 1850, -0.45, 0.08], [21.8, 1750, -0.55, 0.1], [23, 3400, -0.62, 0.3], [24.4, 2300, -0.68, 0.11], [26, 900, -0.55, 0.075], [28.6, 260, -0.36, -0.03], [30.4, 72, -0.24, -0.15], [31.7, 9, -0.05, -0.02], [32.8, 0.75, 0, 0]]; // prettier-ignore
const OPEN_EYE = [0, 0, 0], OPEN_TO = [0, 0, 0], OPEN_CAM = { eye: [13, 1.6, 5], yaw: 0, pitch: 0, roll: 0, fov: 0.8, fade: 1 }; // prettier-ignore

// ---------- the sums ----------
// 0 to 1 between a and b, starting and ending softly, twice over
const openingPart = (t, a, b) => {
  const k = clamp((t - a) / (b - a), 0, 1);
  return k * k * k * (k * (k * 6 - 15) + 10);
};
// a smooth line through the keys [t, v...]: column i at t, never overshooting, its speed never jumping
function openingLine(K, i, t) {
  const n = K.length, slope = j => (K[j + 1][i] - K[j][i]) / (K[j + 1][0] - K[j][0]); // prettier-ignore
  const tan = j => {
    if (j === 0 || j === n - 1) return slope(j ? j - 1 : 0) * 0.5;
    const a = slope(j - 1), b = slope(j); // prettier-ignore
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  let j = 0;
  while (j < n - 2 && t > K[j + 1][0]) j++;
  const h = K[j + 1][0] - K[j][0], u = clamp((t - K[j][0]) / h, 0, 1), u2 = u * u, u3 = u2 * u; // prettier-ignore
  return (2 * u3 - 3 * u2 + 1) * K[j][i] + (u3 - 2 * u2 + u) * h * tan(j) + (-2 * u3 + 3 * u2) * K[j + 1][i] + (u3 - u2) * h * tan(j + 1);
}
// where the camera is at second t, and what it looks at; gives how far that is
const OPEN_LOG = OPEN_WAY.map(([t, d, a, e]) => [t, Math.log(d), a, e]);
function openingEye(t, eye = OPEN_EYE, to = OPEN_TO) {
  const d = Math.exp(openingLine(OPEN_LOG, 1, t)), az = openingLine(OPEN_LOG, 2, t), e = openingLine(OPEN_LOG, 3, t); // prettier-ignore
  const a = openingPart(t, 17.2, 19.8), s = openingPart(t, 21.4, 24.4), w = openingPart(t, 23.4, 29.6); // prettier-ignore
  for (let i = 0; i < 3; i++) to[i] = lerp(lerp(lerp(OPEN_HER[i], OPEN_DARK[i], a), OPEN_FLANK[i], s), OPEN_WIN[i], w);
  eye[0] = to[0] + Math.sin(az) * Math.cos(e) * d;
  eye[1] = to[1] + Math.sin(e) * d;
  eye[2] = to[2] + Math.cos(az) * Math.cos(e) * d;
  return d;
}

// ---------- the space of it ----------
// put it all together and lay it on berth-row, keeping what was there
function openingSpace() {
  const M = OPENING.M, L = LANE_MESHES, C = CHASE_MESHES; // prettier-ignore
  const things = [], put = (mesh, p, turn = [0, 0, 0], o = {}) => { const t = spaceThing(mesh, p, turn, { noShade: true, ...o }); things.push(t); return t; }; // prettier-ignore
  put(M.fleet, OPEN_CONCORD);
  // the Concord, the great station (ship.js), in parts so that her rings can turn; less of the dark's haze over her than over the rest
  const her = Object.fromEntries(Object.entries(L.concordParts).map(([k, m]) => [k, put(m, OPEN_CONCORD, [0, 0, 0], { still: false, mist: 0.3 })]));
  openingHer(her, 0);
  put(L.holdfast, OPEN_HDECK);
  put(M.keel, OPEN_HDECK);
  for (const q of M.passers) openingSize(put(typeof q.m === "string" ? fleetMesh(q.m) : M.near[q.m], q.p, q.turn, { mist: 0.35 }), q.k);
  const rows = [M.darkHull, ...M.darkRows].map(m => openingSize(put(m, M.dark), OPEN_DARKBIG));
  rows.shift();
  const D = [OPEN_HDECK[0], OPEN_HDECK[1], OPEN_HDECK[2] + 154];
  put(M.deck, D, [0, 0, 0], { noShade: false });
  for (const [x, y, z] of M.berths) {
    const big = 2.1; // (her own model, a size up: a courier with a hold)
    const hang = (m, a = 0, b = 0, c = 0, o = {}) => {
      const t = put(m, [D[0] + x + (a - HELM_EYE[0]) * big, D[1] + y + (b - HELM_EYE[1]) * big, D[2] + z + (c - HELM_EYE[2]) * big], [0, 0, 0], o);
      for (let j = 0; j < 11; j++) if (j % 4 !== 3) t.mat[j] *= big;
    };
    hang(C.body, 0, 0, 0, { noShade: false });
    hang(C.wheel, ...SHIP_HUB);
    for (const [i, m] of [C.podL, C.podR].entries()) hang(m, SHIP_ARM[0], SHIP_ARM[1], i ? SHIP_ARM[2] : -SHIP_ARM[2]);
  }
  // beams of power from the great station to the near ones
  const beams = [OPEN_HDECK.map((v, i) => v + [-500, 190, 40][i]), M.dark.map((v, i) => v + [0, 70, 0][i])];
  for (let i = 0; i < M.seated.length; i += 3) beams.push(M.seated[i].p);
  const her0 = v => v.map((c, i) => c + OPEN_CONCORD[i]);
  const lights = [
    { at: OPEN_CONCORD, c: [1.5, 0.8, 0.3], reach: 1500, size: 0.01 }, // the warm light at her core
    { at: her0([-7000, 5000, 6000]), c: [0.9, 0.98, 1.12], reach: 23000, size: 0.01 }, // and the pale light she stands in
    { at: her0([5000, -1500, 8000]), c: [0.25, 0.34, 0.55], reach: 20000, size: 0.01 },
    { at: [OPEN_WIN[0] + 1, OPEN_WIN[1], OPEN_WIN[2] + 2], c: [1.3, 0.7, 0.3], reach: 16, size: 0.01 },
    { at: D.map((v, i) => v + M.worker[i]), c: [1.5, 1, 0.5], reach: 14, size: 0.01 },
  ];
  // (out here nothing lights a ship but her neighbours: a pale light on the side you see, for each you pass)
  for (const q of M.passers.slice(5)) lights.push({ at: q.p.map((v, i) => v + [-700, 900, 1300][i]), c: [1.15, 1.1, 1.05], reach: 3600, size: 0.01 });
  for (const [x, y, z, c] of M.deckLamps) lights.push({ at: [D[0] + x, D[1] + y, D[2] + z + 1.5], c: c.map(v => v * (z > 8 ? 0.9 : 0.55)), reach: z > 8 ? 30 : 16, size: 0.01 });
  const S = spaceMake({ things, lights, sun: vec.unit([0.66, 0.72, 0.16]), middle: OPEN_WIN, reach: 180 });
  S.draw = () => openingGlows(S, rows, beams, her);
  return S;
}
// the second the dark ship's k-th length goes out (of ten, from the stern)
const openingOut = k => 19.3 + k * 0.26;
// make a thing k times its mesh's size
function openingSize(t, k) {
  for (let j = 0; j < 11; j++) if (j % 4 !== 3) t.mat[j] *= k;
  return t;
}
// the great station at second t: her two rings turning slowly, each about its own axle
function openingHer(her, t) {
  for (const k of ["body", "swarm"]) openingSize((spacePose(her[k].mat, ...OPEN_CONCORD, OPEN_TURN, 0, 0), her[k]), OPEN_BIG);
  for (const k of ["ringA", "ringB"]) concordSpin(her[k].mat, her.body.mat, CONCORD_RINGS[k].axle, CONCORD_RINGS[k].spin * t);
}
// every frame outside: the station turns, the far lamps, her tiny ships' lamps, the beams, the ship that goes dark
function openingGlows(S, rows, beams, her) {
  const E = SPACE.eye, t = OPENING.t, px = CAM.thin, M = OPENING.M, F = vec.unit(OPEN_TO.map((v, i) => v - OPEN_EYE[i])); // prettier-ignore
  const far = p => len3(p[0] - E[0], p[1] - E[1], p[2] - E[2]);
  const spot = (p, c, w, k) => spaceSprite(0, p[0], p[1], p[2], p[0], p[1], p[2], w, c[0] * k, c[1] * k, c[2] * k, 1);
  openingHer(her, t);
  const d0 = far(OPEN_CONCORD);
  const gone = 1 - openingPart(t, 19, 24); // (her own light is not on the rest as you leave her)
  for (const i of [1, 2]) S.lights[i].c = S.lights[i].was ? S.lights[i].was.map(v => v * gone) : (S.lights[i].was = S.lights[i].c);
  rows.forEach((m, k) => (m.hidden = t > openingOut(k) + (t > openingOut(k) - 0.18 && Math.sin(t * 90 + k) > 0.2 ? -0.1 : 0)));
  for (let i = 0; i < OPENING.lamps.length; i++) {
    const q = OPENING.lamps[i], d = far(q.p); // (only what is anywhere near the picture: there is room for so many)
    if (d < 60 || (q.p[0] - E[0]) * F[0] + (q.p[1] - E[1]) * F[1] + (q.p[2] - E[2]) * F[2] < d * 0.62) continue;
    // (never smaller than a few pixels, or it would twinkle as the camera moves; dimmer as it grows to be a lamp on a hull)
    const min = d * px * (q.near || 2.3), w = Math.max(q.size, min); // prettier-ignore
    spot(q.p, q.c, w, q.k * (min > q.size ? 1.5 : 0.8) * clamp((d - 60) / (q.near ? 2500 : 500), 0, 1));
  }
  // the lamps of the dark one, from far off (close by you see her windows themselves)
  const dd = far(M.dark);
  if (dd > 3500) for (let k = 0; k < 10; k++) if (!rows[k].hidden) spot([M.dark[0] - 560 + k * 110, M.dark[1], M.dark[2] + 140], OPEN_WARM, dd * px * 2, 0.5 * clamp((dd - 3500) / 3000, 0, 1));
  // her lit rooms from far off, where a window is less than a pixel
  if (d0 > 2500)
    for (const k of ["ringA", "ringB", "body"])
      for (const q of her[k].mesh.lamps) {
        const m = her[k].mat, p = [0, 1, 2].map(j => m[j] * q[0] + m[4 + j] * q[1] + m[8 + j] * q[2] + m[12 + j]); // prettier-ignore
        spot(p, q[3], far(p) * px * 2.2, q[4] * clamp((d0 - 2500) / 3000, 0, 1) * clamp(24000 / d0, 0.16, 1));
      }
  // the haze of her own light round her, and the lamps of the little ships that crowd before her open bay
  const d = d0, B = her.body.mat; // prettier-ignore
  spot(E.map((v, i) => OPEN_CONCORD[i] + ((v - OPEN_CONCORD[i]) / d) * 1250), [1, 0.6, 0.3], 2700, 0.1 * clamp((d - 3000) / 4000, 0, 1));
  if (d < 40000)
    for (const [i, [x, y, z, s, k]] of concordFlock(44).entries()) {
      const q = i % 3 ? 0 : 1, u = x + q * 620 + 40 * Math.sin(t * 0.31 + i), v = y + q * 620 + 24 * Math.sin(t * 0.23 + i * 2), w = z + q * 220 + 70 * Math.sin(t * 0.17 + i * 3); // (a third of them on their way across her) // prettier-ignore
      const p = [0, 1, 2].map(j => OPEN_CONCORD[j] + (B[j] * u + B[4 + j] * v + B[8 + j] * w) * CONCORD_UNIT);
      spot(p, k < 0.6 ? OPEN_WARM : OPEN_PALE, Math.max(s * 4, far(p) * px * 2.4), 1.1);
    }
  // power, thin and faint, with a slow knot of brightness going out along it
  beams.forEach((b, i) => {
    let on = 1;
    if (i === 1) on = t < 19 ? 1 : t > 19.5 ? 0 : Math.sin(t * 70) > 0 ? 0.8 : 0.15;
    if (!on) return;
    const lead = i === 0 ? 1 + 1.6 * openingPart(t, 20.5, 22.5) * (1 - openingPart(t, 26, 28)) : 1; // (the Holdfast's own: the line you follow to her)
    const a = vec.unit(b.map((v, j) => v - OPEN_CONCORD[j])).map((v, j) => OPEN_CONCORD[j] + v * 900), w = 1, k = lead * on * (i < 2 ? 1 : 0.6) * clamp(far(b) / 1500, 0.35, 1); // prettier-ignore
    // (in pieces: a line is as wide as its first end's distance says, and one piece of it all would be a fat rod near by)
    for (let n = 0, N = i ? 8 : 60; n < N; n++) {
      const p = a.map((v, j) => lerp(b[j], v, n / N)), q = a.map((v, j) => lerp(b[j], v, (n + 1) / N)); // prettier-ignore
      spaceSprite(6, p[0], p[1], p[2], q[0], q[1], q[2], w, 0.05 * k, 0.03 * k, 0.013 * k, 0);
    }
    const u = (t * 0.11 + i * 0.37) % 1, p = a.map((v, j) => lerp(v, b[j], u)), q = a.map((v, j) => lerp(v, b[j], Math.min(1, u + (i ? 0.05 : 0.008)))); // prettier-ignore
    spaceSprite(0, p[0], p[1], p[2], q[0], q[1], q[2], Math.max(5, far(p) * px * 2), 0.16 * k, 0.095 * k, 0.04 * k, 1);
  });
  // the deck's lamps, the worker's, and the light of your window
  const D = [OPEN_HDECK[0], OPEN_HDECK[1], OPEN_HDECK[2] + 154], dw = far(OPEN_WIN); // prettier-ignore
  if (dw > 12 && dw < 5000) for (const [x, y, z, c] of M.deckLamps) spot([D[0] + x, D[1] + y, D[2] + z], c, Math.max(1.4, dw * px * 1.8), 0.22);
  if (dw < 3000) spot(D.map((v, i) => v + M.worker[i]), [1, 0.72, 0.35], Math.max(0.9, dw * px * 3), 0.55 * clamp((dw - 3) / 30, 0, 1));
  if (dw > 25) spot([OPEN_WIN[0], OPEN_WIN[1], OPEN_WIN[2] + 1], [1, 0.58, 0.24], Math.max(2.6, dw * px * 3), 0.45 * clamp((dw - 25) / 200, 0, 1) * clamp(1 - (t - 29) / 2, 0, 1));
}

// ---------- inside ----------
// the glide down Berth Row: [second, x]; it comes out of the light already moving, and rests before your door
const OPEN_GLIDE = [[32.6, 40.6], [34.1, 37.3], [35.8, 34.6], [37.1, 30], [38.6, 25.6], [39.9, 22.4], [41.5, 16], [43.2, 13.6], [47, 13.52]]; // prettier-ignore
// where the camera is in the hall at second t: x, z, yaw, pitch
function openingHall(t, out) {
  const x = openingLine(OPEN_GLIDE, 1, t);
  const push = openingPart(t, 40.6, 48), z = lerp(1.68, 1.48, push) + OPENING.side; // prettier-ignore
  // ahead down the hall, with one slow look in at an open door as it comes: Ilse at her boots
  // (a phone held upright sees too little to the side for a look in: it goes on down the hall)
  const look = (innerWidth < innerHeight ? 0.25 : 1) * (openingPart(t, 35.4, 38) - openingPart(t, 38.3, 40.8));
  let yaw = Math.PI + 0.75 * look, pitch = -0.03 - 0.11 * look; // prettier-ignore
  const door = openingPart(t, 39.6, 43.4);
  yaw += turnTo(yaw, Math.atan2(3.45 - z, 13.55 - x)) * door;
  pitch = lerp(pitch, -0.1, door);
  return Object.assign(out, { x, z, yaw, pitch });
}
const OPEN_AT = { x: 0, z: 0, yaw: 0, pitch: 0 };
// step round whoever stands in the way, softly: looked for a little ahead of the camera
function openingAside(dt) {
  const q = openingHall(OPENING.t + 0.5, OPEN_AT);
  let to = 0;
  if (OPENING.t < 39.5)
    for (const p of PEOPLE) {
      if (p.hidden || !p.pos) continue;
      const dx = Math.abs(p.pos[0] - q.x), dz = q.z - OPENING.side - p.pos[2]; // prettier-ignore
      if (dx < 1.8 && Math.abs(dz) < 1 && p.pos[2] > -0.1 && p.pos[2] < 3.5) to += (dz < 0 ? -1 : 1) * (1 - Math.abs(dz)) * clamp(1.8 - dx, 0, 1);
    }
  OPENING.side = lerp(OPENING.side, clamp(to, -0.6, 0.6), 1 - Math.exp(-2.5 * dt));
}
// the world goes on round the camera (nothing of you: no body, no hands, no prompts)
function openingWorld(dt) {
  for (const m of PLACE.movers) if (m.tick) callSafe(m.name, m.tick, dt);
  if (PLACE.tick) callSafe("place", PLACE.tick, dt);
  callSafe("sceneTick", sceneTick, dt);
  for (const b of HUD.bubbles) b.t = 0;
}

// ---------- the words over it ----------
// the dark, the warm light at the window, the line low in the picture, and how to skip
function openingPanel() {
  const e = document.createElement("div");
  e.id = "opening";
  e.style.cssText = "position:fixed;inset:0;z-index:60;overflow:hidden;cursor:none;touch-action:none;user-select:none";
  const fill = "position:absolute;inset:0;opacity:0;";
  e.innerHTML =
    `<div style="${fill}background:radial-gradient(ellipse at 50% 50%,#ffd59a 0%,#d98a44 45%,#7a3d1c 100%)"></div>` +
    `<div style="${fill}background:#000;opacity:1"></div>` +
    `<div style="position:absolute;left:6%;right:6%;bottom:calc(9vh + env(safe-area-inset-bottom));text-align:center;text-wrap:balance;color:#eadfce;font:500 clamp(16px,2.3vw,30px)/1.4 system-ui,sans-serif;letter-spacing:0.02em;opacity:0;text-shadow:0 1px 2px #000,0 0 10px #000,0 0 26px #000"></div>` +
    `<div style="position:absolute;right:calc(2vw + env(safe-area-inset-right));bottom:calc(2vh + env(safe-area-inset-bottom));color:#b9ad9d;font:13px system-ui,sans-serif;opacity:0;text-shadow:0 0 6px #000">${PLAYWITH.now === "touch" ? "Tap to skip" : PLAYWITH.now === "pad" ? "A to skip" : "Space to skip"}</div>`;
  document.body.appendChild(e);
  const [warm, black, words, hint] = e.children;
  return { e, warm, black, words, hint, line: "" };
}
// set them for this moment
function openingShowWords() {
  const t = OPENING.t, P = OPENING.el; // prettier-ignore
  const w = OPEN_WORDS.find(([a, b]) => t >= a && t <= b);
  if (w && P.line !== w[2]) P.words.textContent = P.line = w[2];
  P.words.style.opacity = w ? Math.min(1, (t - w[0]) / 0.8, (w[1] - t) / 0.8).toFixed(3) : "0";
  P.warm.style.opacity = (t < OPEN_IN ? openingPart(t, 31.5, OPEN_IN) : 1 - openingPart(t, OPEN_IN, OPEN_IN + 1.5)).toFixed(3);
  let dark = Math.max(1 - openingPart(t, 0, 1.8), openingPart(t, 45.6, OPEN_END));
  if (OPENING.skip >= 0) dark = Math.max(dark, OPENING.skip / 0.3);
  if (!OPENING.ready) dark = 1;
  P.black.style.opacity = dark.toFixed(3);
  P.hint.style.opacity = (clamp((OPENING.waited - 1.5) / 0.6, 0, 1) * 0.75).toFixed(3);
}

// ---------- start, every frame, end ----------
// from the menu ("Start", "Start over"): the film, then done (left out: whoBegin). OPENING.off: straight on (tools)
function openingBegin(done = whoBegin) {
  if (OPENING.on) return;
  if (OPENING.off || DRAW.lost) return done();
  radioStop();
  callSafe("soundStart", soundStart);
  const pure = PLACE === BOOT.pure; // (nobody has walked in this place yet)
  whoClean(); // (what Start over does: the older story saved and put away, berth-row anew: 36-who)
  if (PLACE.id !== "berth-row") placeStart("berth-row");
  menuShut();
  stageClear();
  askDrop();
  PLAYING = UI.playing = false;
  if (document.pointerLockElement) document.exitPointerLock();
  Object.assign(OPENING, { on: true, done, pure, t: 0, waited: 0, last: time, ready: false, skip: -1, side: 0, el: openingPanel(), work: null, packs: [] });
  OPENING.saved = { sun: [...SPACE.sun], far: SPACE.far, near: SPACE.near, lamp: SPACE.lamp, jump: SPACE.jump, sunK: SPACE.sunK, at: [...SPACE.ship.at], turn: [SPACE.ship.yaw, SPACE.ship.pitch, SPACE.ship.roll], seat: [...SPACE.seat], out: CHASE.out, space: PLACE.space, hud: $("hud").style.display };
  $("hud").style.display = "none";
  if (PLACE !== SCENES.place) sceneOpen();
  delete SCENES.actors.hob; // (the landlord comes to knock on your door just as the film gets there: for its length he stands at the far end)
  OPENING.work = openingReady();
}
// the meshes, and their way to the card, a little each frame under the black
function* openingReady() {
  if (!OPENING.M) yield* openingSteps();
  const S = openingSpace();
  for (const m of new Set(S.things.map(t => t.mesh)))
    if (!m.gpu || !DRAW.packs.includes(m.gpu)) {
      m.gpu = yield* packSteps(m, m.cell || 60);
      OPENING.packs.push(m);
      yield;
    }
  PLACE.space = S;
  Object.assign(SPACE, { far: 420000, lamp: 0, jump: 1e9, sunK: 0.36, seat: [0, 0, 0] });
  SPACE.ship.at.fill(0);
  SPACE.ship.vel.fill(0);
  Object.assign(SPACE.ship, { yaw: 0, pitch: 0, roll: 0 });
  OPENING.ready = true;
  callSafe("score", () => score("wonder", 4));
}
// the clock: by the game's own time, so it stands still when the page does, and a second call at the same moment does nothing
function openingStep() {
  const O = OPENING, dt = clamp(time - O.last, 0, 0.1); // prettier-ignore
  O.last = time;
  if (!O.ready) {
    const till = performance.now() + 30;
    do if (O.work.next().done) break;
    while (performance.now() < till);
    O.waited += dt;
    return;
  }
  if (!dt) return;
  O.waited += dt;
  if (O.skip >= 0) {
    if ((O.skip += dt) >= 0.3) openingEnd();
    return;
  }
  O.t += dt;
  openingAside(dt);
  openingWorld(dt);
  if (O.t >= OPEN_END) openingEnd();
}
// the picture: out in the dark, or down the hall
function openingDraw() {
  const O = OPENING, C = OPEN_CAM, tall = (fov, most = 1.75) => 2 * Math.atan(Math.tan(fov / 2) * clamp(1.3 / (innerWidth / innerHeight), 1, most)); // prettier-ignore
  openingStep();
  if (!O.on) return drawNow();
  openingShowWords();
  if (!O.ready) return;
  for (const m of PLACE.movers) if ((m.self || m.eye) && m.gpu) m.hidden = true; // (one with nothing on the card is not drawn anyway)
  for (const s of [-1, 1]) for (const m of HANDS.arms[s].list) m.hidden = true;
  for (const m of WRIST.list) m.hidden = true;
  C.fade = 1;
  if (O.t < OPEN_IN) {
    const d = openingEye(O.t);
    STAGE.sp.held = true;
    STAGE.sp.eye = OPEN_EYE;
    STAGE.sp.to = OPEN_TO;
    STAGE.sp.roll = 0.02 * Math.sin(O.t * 0.13) * openingPart(32 - O.t, 0, 6);
    SPACE.near = clamp(d * 0.04, 0.05, 150);
    // (a wide screen: a long look; the fov narrows a little far off, so the fleet is big enough to read)
    Object.assign(C, { eye: [13, 1.6, 5], yaw: 0, pitch: 0, roll: 0, fov: tall(lerp(0.8, 0.66, clamp(Math.log(d / 3000) / 3.4, 0, 1)), 2.1) });
    drawFrame(C, time);
    return;
  }
  if (PLACE.space) openingLeave();
  const q = openingHall(O.t, OPEN_AT);
  Object.assign(C, { yaw: q.yaw, pitch: q.pitch, roll: 0, fov: tall(1.02 - 0.08 * openingPart(O.t, 40, 46)) });
  C.eye[0] = q.x;
  C.eye[1] = 1.56;
  C.eye[2] = q.z;
  // (your body waits under the camera, out of sight, so that the people near it are drawn at every frame)
  Object.assign(BODY, { x: q.x, z: q.z, y: 0, old: [q.x, 0, q.z] });
  useLook(C);
  drawFrame(C, time);
}
// out of space: the dark outside taken off the place again, all of its meshes off the card
function openingLeave() {
  const s = OPENING.saved;
  STAGE.sp.on = STAGE.sp.held = false;
  CHASE.out = s.out;
  if (PLACE.space && !s.space) delete PLACE.space;
  else PLACE.space = s.space;
  Object.assign(SPACE, { far: s.far, near: s.near, lamp: s.lamp, jump: s.jump, sunK: s.sunK, on: null });
  SPACE.sun.set(s.sun);
  s.seat.forEach((v, i) => (SPACE.seat[i] = v));
  s.at.forEach((v, i) => (SPACE.ship.at[i] = v));
  [SPACE.ship.yaw, SPACE.ship.pitch, SPACE.ship.roll] = s.turn;
  for (const m of OPENING.packs) (m.gpu && drawUnpack(m.gpu), (m.gpu = null));
  OPENING.packs = [];
}
// done, or skipped: everything as it was, berth-row new, and on to what comes after
function openingEnd() {
  const O = OPENING;
  if (O.work && !O.ready) O.work = null;
  if (O.saved) openingLeave();
  O.on = false;
  O.M = O.work = O.saved = null;
  O.lamps.length = 0;
  O.el.e.remove();
  O.el = null;
  $("hud").style.display = "";
  // (the press that skipped is nobody's after this: no key stays down, and a held pad button is not a new press)
  for (const k in KEYS) KEYS[k] = false;
  if (O.pad) PLAYWITH.pad.down = O.pad;
  score("none", 2);
  placeStart("berth-row");
  SCENES.place = null;
  BOOT.pure = PLACE; // (whoBegin is not to clean a second time: 36-who)
  O.done();
  if (!O.pure) BOOT.pure = null;
}
// any press: a short dip to black, then on
function openingSkip() {
  if (!OPENING.on || OPENING.skip >= 0) return;
  if (!OPENING.ready) return void (OPENING.skip = 0, openingEnd());
  OPENING.skip = 0;
}
// while the film runs every press is its own (and so are the repeats of the key that skipped it, until it is let go)
{
  let held = null;
  const eat = e => (e.stopImmediatePropagation(), e.cancelable && e.preventDefault());
  addEventListener("keydown", e => {
    if (e.code === "F3" || e.metaKey || e.ctrlKey || e.altKey) return;
    if (!OPENING.on) return void (held === e.code && e.repeat && eat(e));
    eat(e);
    if (["Space", "KeyE", "Enter", "NumpadEnter", "Escape"].includes(e.code) && !e.repeat) ((held = e.code), openingSkip());
  }, true);
  addEventListener("keyup", e => (held === e.code && (held = null), OPENING.on && eat(e)), true);
  addEventListener("pointerdown", e => OPENING.on && (eat(e), e.pointerType === "touch" && (PLAYWITH.touched = performance.now()), openingSkip()), true);
  for (const n of ["pointerup", "mousedown", "mouseup", "click", "dblclick", "touchstart", "touchend", "wheel", "contextmenu"])
    addEventListener(n, e => OPENING.on && eat(e), { capture: true, passive: false });
}
addEventListener("DOMContentLoaded", () => {
  const step = tick, draw = drawNow, pad = padRead, idle = menuIdle, go = playGo, say = voiceSay; // prettier-ignore
  tick = dt => (OPENING.on ? openingStep() : step(dt));
  drawNow = () => (OPENING.on ? openingDraw() : draw());
  voiceSay = (...a) => (OPENING.on ? 0 : say(...a));
  padRead = dt => {
    if (!OPENING.on) return pad(dt);
    const g = PLAYWITH.padSeen && navigator.getGamepads && [...navigator.getGamepads()].find(q => q && q.connected && q.mapping === "standard");
    if (!g) return;
    const down = g.buttons.map(b => b.pressed);
    if (OPENING.pad && down.some((v, i) => v && !OPENING.pad[i])) openingSkip();
    OPENING.pad = down;
  };
  // behind the menu the film is made ahead, a few milliseconds a frame; in play it is let go
  let ahead = null;
  menuIdle = ms => {
    idle(ms);
    if (OPENING.on || OPENING.M || OPENING.off || !["start", "sure"].includes(HUD.menu)) return;
    ahead ||= openingSteps();
    const till = performance.now() + 4;
    do if (ahead.next().done) return void (ahead = null);
    while (performance.now() < till);
  };
  playGo = (...a) => ((ahead = OPENING.M = null), (OPENING.lamps.length = 0), go(...a));
  const begin = openingBegin;
  openingBegin = done => ((ahead = null), begin(done));
});
