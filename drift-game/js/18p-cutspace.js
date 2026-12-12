// ===== cutscenes in space: ships flying past the station, drawn like the spacewalk (17-eva) =====
// A scene with "place space" is drawn with the spacewalk's sky (stars and the sun) and the station's hull,
// seen from the scene's camera. Ships are cast like people (cast runner = ship runner at X Y Z) and move with
// "fly to X Y Z" (6 cells a second unless speed or over say otherwise; ease in/out/inout to speed up or slow down).
// They face where they fly and tip their nose up or down with the climb. Their engines glow, leave a fading trail and
// rumble as they pass the camera, higher coming in and lower going away.

// ship models: boxes in the ship's own frame (x forward, y to its left, z up, in cells), [x0, x1, y0, y1, z0, z1, colour,
// tag]; colours from 16 up glow. eng: where the engines' exhaust leaves, glow: its colour as rgb, for the bloom.
// anim: moving parts by tag (17a drawModel): a pivot p and axis ax, turned by an angle the flight code passes (key) or
// spinning on their own (spin, radians a second). A part tagged "blink" is a light that flashes
// a box and its mirror across the ship's middle (y to -y); a tag ending in L becomes R on the mirror
const mirror = bs =>
  bs.flatMap(b => [b, [b[0], b[1], -b[3], -b[2], b[4], b[5], b[6], b[7] && b[7].endsWith("L") ? b[7].slice(0, -1) + "R" : b[7]]]);
const SHIPS = {
  runner: {
    name: "Runner",
    glow: [120, 220, 255],
    eng: [
      [-3.15, -1.2, -0.08],
      [-3.15, 1.2, -0.08],
      [-2.8, 0, -0.04],
    ],
    // the engine pods swing on their pylons: down when you pull up, forward when you brake
    anim: { pod: { p: [-1.7, 0, -0.08], ax: [0, 1, 0], key: "pod" } },
    // a courier's runner: a slim grey hull stepping down to a needle nose, an orange band, a blue-lit canopy, swept
    // wings with gun pods under them, two engine pods on pylons and a third engine in the tail, a tall dorsal fin
    boxes: [
      [-2.6, 1, -0.55, 0.55, -0.38, 0.32, 13],
      [1, 2.4, -0.42, 0.42, -0.3, 0.24, 13],
      [2.4, 3.3, -0.24, 0.24, -0.2, 0.12, 14],
      [3.3, 3.55, -0.06, 0.06, -0.1, -0.02, 15],
      [0.6, 1.9, -0.3, 0.3, 0.32, 0.54, 26],
      [0.55, 0.66, -0.32, 0.32, 0.3, 0.57, 15],
      [1.22, 1.3, -0.32, 0.32, 0.3, 0.57, 15],
      [-2.3, 0.55, -0.3, 0.3, 0.32, 0.48, 14],
      [-1.8, 0.8, -0.3, 0.3, -0.5, -0.38, 15],
      [-2.75, -2.6, -0.3, 0.3, -0.25, 0.18, 27],
      [-2.5, -1.3, -0.05, 0.05, 0.48, 1.15, 14],
      [-1.55, -1.35, -0.06, 0.06, 1.1, 1.2, 19, "blink"],
      [0, 0.05, 0.12, 0.17, 0.5, 0.95, 15],
      ...mirror([
        [-2.4, 0.9, 0.55, 0.57, -0.05, 0.08, 3],
        [-1.9, 0.3, 0.55, 1.2, -0.1, 0.04, 14],
        [-2.15, -0.35, 1.2, 1.9, -0.08, 0.03, 14],
        [-2.4, -1, 1.9, 2.55, -0.06, 0.02, 13],
        [-1.4, -0.9, 1.2, 2.3, 0.03, 0.05, 3],
        [-0.6, 1, 0.95, 1.2, -0.25, -0.08, 15],
        [1, 1.8, 1.03, 1.12, -0.2, -0.13, 14],
        [-2.2, -1.6, 0.3, 0.5, 0.32, 0.42, 15],
        [-2.2, -1.2, 0.55, 0.85, -0.12, -0.02, 15],
        [-3, -0.8, 0.85, 1.55, -0.38, 0.22, 15, "pod"],
        [-0.8, -0.62, 0.92, 1.48, -0.32, 0.16, 0, "pod"],
        [-2.9, -2.6, 0.82, 1.58, -0.41, 0.25, 14, "pod"],
        [-2.1, -1.5, 0.83, 1.57, 0.22, 0.26, 3, "pod"],
        [-3.12, -3, 0.95, 1.45, -0.3, 0.14, 27, "pod"],
      ]),
      [-1.2, -1, 2.55, 2.62, -0.06, 0.04, 18, "blink"],
      [-1.2, -1, -2.62, -2.55, -0.06, 0.04, 22, "blink"],
    ],
  },
  dart: {
    name: "Dart",
    glow: [255, 220, 90],
    eng: [[-1.5, 0, 0]],
    // a swarm interceptor: a needle body no bigger than your cockpit, yellow delta wings with lit tips, one engine
    boxes: [
      [-1.2, 1.4, -0.25, 0.25, -0.2, 0.2, 14],
      [1.4, 2, -0.12, 0.12, -0.1, 0.1, 4],
      [0.3, 1, -0.12, 0.12, 0.2, 0.3, 27],
      [-1.4, -1.2, -0.18, 0.18, -0.15, 0.15, 20],
      ...mirror([
        [-1, 0.4, 0.25, 1.3, -0.05, 0.05, 4],
        [-0.9, 0.2, 1.3, 1.38, -0.06, 0.06, 20],
      ]),
    ],
  },
  lancer: {
    name: "Lancer",
    glow: [120, 230, 255],
    eng: [[-3.7, 0, 0]],
    // a sniper: a long teal spine carrying a rail gun longer than the ship, ringed with coils that glow before it fires
    boxes: [
      [-3.5, 3, -0.3, 0.3, -0.3, 0.3, 7],
      [-2.5, 0.5, -0.45, 0.45, -0.2, 0.45, 8],
      [-0.8, 0, -0.2, 0.2, 0.45, 0.6, 27],
      [3, 6, -0.12, 0.12, -0.12, 0.12, 15],
      [6, 6.3, -0.15, 0.15, -0.15, 0.15, 27],
      [1.2, 1.5, -0.4, 0.4, -0.4, 0.4, 11],
      [2.4, 2.7, -0.35, 0.35, -0.35, 0.35, 11],
      [3.8, 4, -0.25, 0.25, -0.25, 0.25, 27],
      [-3.7, -3.5, -0.25, 0.25, -0.25, 0.25, 27],
      ...mirror([
        [-3, -1.4, 0.3, 1.6, -0.04, 0.04, 7],
        [-2.6, -1.6, 1.6, 1.7, -0.06, 0.06, 27],
      ]),
    ],
  },
  hornet: {
    name: "Hornet",
    glow: [150, 255, 120],
    eng: [
      [-2.2, 0.5, 0],
      [-2.2, -0.5, 0],
    ],
    // a mine-layer: a fat green body banded in yellow, a glowing eye, two belly pods that spit mines and flak
    boxes: [
      [-2, 2, -1, 1, -0.8, 0.8, 6],
      [-0.5, 0.5, -1.02, 1.02, -0.82, 0.82, 4],
      [2, 2.3, -0.5, 0.5, -0.2, 0.2, 21],
      [-1.4, 1, -0.6, 0.6, 0.8, 1.1, 15],
      ...mirror([
        [-1.6, 1.2, 1, 1.6, -0.6, 0.2, 15],
        [-1.8, -1.6, 1.05, 1.55, -0.55, 0.15, 21],
        [1.2, 1.4, 1.1, 1.5, -0.5, 0.1, 4],
      ]),
    ],
  },
  warden: {
    name: "Warden",
    glow: [255, 90, 80],
    plume: 2.5,
    eng: [
      [-8.6, -1, 0],
      [-8.6, 1, 0],
      [-8.6, 0, 0.8],
    ],
    // its dorsal battery swings round to follow you
    anim: { turret: { p: [0, 0, 1.8], ax: [0, 0, 1], key: "turret" } },
    // a raider frigate: a long grey hull with a heavy prow, red armour bands, a tall bridge with a lit window, side
    // sponsons with gun ports, a dorsal battery, a wall of engines
    boxes: [
      [-8, 6, -2, 2, -1.5, 1.5, 14],
      [6, 9, -1.2, 1.2, -0.9, 0.9, 15],
      [9, 9.4, -0.5, 0.5, -0.4, 0.4, 18],
      [-6, 4, -2.05, 2.05, -0.6, -0.3, 2],
      [-6, 4, -2.05, 2.05, 0.6, 0.9, 2],
      [-5, -1, -1, 1, 1.5, 2.6, 13],
      [-1.2, -0.95, -0.8, 0.8, 1.9, 2.3, 18],
      [-8.4, -8, -1.5, 1.5, -1, 1, 18],
      [-1, 1, -0.8, 0.8, 1.5, 2.1, 15, "turret"],
      [1, 3.5, -0.45, -0.25, 1.7, 1.9, 15, "turret"],
      [1, 3.5, 0.25, 0.45, 1.7, 1.9, 15, "turret"],
      ...mirror([
        [-6, 2, 2, 3.4, -0.8, 0.8, 15],
        [2, 2.4, 2.3, 3.2, -0.4, 0.4, 18],
        [-1, -0.6, 3.4, 3.45, -0.3, 0.3, 18],
        [-4, -3.6, 3.4, 3.45, -0.3, 0.3, 18],
        [-7.5, -6, 2.2, 3, -0.6, 0.6, 18],
      ]),
    ],
  },
  hauler: {
    name: "Hauler",
    glow: [255, 190, 110],
    plume: 3, // how big its exhaust is next to a runner's
    eng: [[-18.3, 0, 0]],
    // a long-haul freighter: a spine stacked with containers, a bridge at the bow, one big engine block
    boxes: [
      [-15, 12, -0.8, 0.8, -0.8, 0.8, 14],
      ...Array.from({ length: 8 }, (_, i) => [
        -12 + i * 3.3,
        -9.2 + i * 3.3,
        0.9,
        2.3,
        -1.2,
        1.2,
        [15, 13, 3, 15, 7, 13, 15, 3][i],
      ]),
      ...Array.from({ length: 8 }, (_, i) => [
        -12 + i * 3.3,
        -9.2 + i * 3.3,
        -2.3,
        -0.9,
        -1.2,
        1.2,
        [13, 15, 15, 7, 13, 3, 15, 13][i],
      ]),
      [12, 16, -1.6, 1.6, -1.2, 2.2, 13],
      [15.2, 16.05, -1.3, 1.3, 1.2, 1.7, 20],
      [-18, -15, -1.7, 1.7, -1.7, 1.7, 15],
      [-18.2, -18, -1.2, 1.2, -1.2, 1.2, 19],
      [12.5, 13, -0.1, 0.1, 2.2, 4, 14],
      [12.6, 12.9, -0.12, 0.12, 4, 4.25, 18],
    ],
  },
  cutter: {
    name: "Cutter",
    glow: [255, 90, 80],
    eng: [
      [-3.3, -0.3, 0],
      [-3.3, 0.3, 0],
    ],
    // its blade wings fold up when it runs or breaks off, and lie flat when it comes at you
    anim: { bladeL: { p: [0, 0.6, 0], ax: [1, 0, 0], key: "blade" }, bladeR: { p: [0, -0.6, 0], ax: [-1, 0, 0], key: "blade" } },
    // a raider's cutter: a dark spine under red armour, a wedge nose between two mandible prongs (its guns, lit at the
    // tips), forward-swept blade wings with glowing edges, a slit of red cockpit, a heavy engine block
    boxes: [
      [-3, 2.2, -0.6, 0.6, -0.35, 0.35, 15],
      [-2.4, 1.6, -0.5, 0.5, 0.35, 0.5, 2],
      [-2, 1.2, -0.45, 0.45, -0.5, -0.35, 1],
      [2.2, 3.4, -0.4, 0.4, -0.25, 0.25, 15],
      [3.4, 4.2, -0.2, 0.2, -0.15, 0.12, 14],
      [1, 2, -0.3, 0.3, 0.35, 0.45, 18],
      [-3.2, -2, -0.7, 0.7, -0.45, 0.45, 14],
      [-0.6, 0.4, -0.05, 0.05, 0.5, 0.95, 2],
      ...mirror([
        [2, 4.4, 0.45, 0.6, -0.12, 0.05, 14],
        [4.2, 4.5, 0.47, 0.58, -0.1, 0.03, 18],
        [-2.5, 1.8, 0.6, 0.62, -0.1, 0, 18],
        [-3.3, -3.2, 0.1, 0.5, -0.3, 0.3, 18],
        [-2.6, -0.2, 0.6, 1.4, -0.08, 0.08, 2, "bladeL"],
        [-1.6, 0.8, 1.4, 2.2, -0.07, 0.07, 2, "bladeL"],
        [-0.6, 1.8, 2.2, 2.9, -0.06, 0.06, 15, "bladeL"],
        [1.5, 1.85, 2.25, 2.85, -0.07, 0.07, 18, "bladeL"],
        [-0.4, 0.4, 2.7, 2.85, -0.6, 0.06, 14, "bladeL"],
      ]),
    ],
  },
  reaver: {
    name: "Reaver",
    glow: [255, 120, 70],
    plume: 1.5,
    eng: [
      [-4.75, 0, 0],
      [-4.5, -1.5, -0.2],
      [-4.5, 1.5, -0.2],
    ],
    // a radar dish that never stops turning, and a gun turret on its back that swings to follow you
    anim: { dish: { p: [-2.6, 0, 1.2], ax: [0, 0, 1], spin: 1.6 }, turret: { p: [0.8, 0, 0.75], ax: [0, 0, 1], key: "turret" } },
    // a raid leader's gunship: a heavy armoured hull half again a cutter's size, plated in red and rust, a bridge with a
    // wide red window, side sponsons with their own engines, a dorsal turret with twin barrels, a turning dish
    boxes: [
      [-4.4, 3.2, -0.95, 0.95, -0.55, 0.55, 15],
      [-3.8, 2.6, -0.8, 0.8, 0.55, 0.75, 2],
      [3.2, 4.8, -0.65, 0.65, -0.4, 0.35, 14],
      [4.8, 5.6, -0.3, 0.3, -0.25, 0.15, 15],
      [2.2, 3.6, -0.6, 0.6, 0.55, 0.9, 15],
      [3.6, 3.66, -0.5, 0.5, 0.6, 0.82, 18],
      [-3.2, 2.4, -0.7, 0.7, -0.75, -0.55, 1],
      [-4.7, -4.4, -0.5, 0.5, -0.35, 0.35, 18],
      [-2.7, -2.5, -0.06, 0.06, 0.75, 1.2, 14],
      [-3.3, -1.9, -0.7, 0.7, 1.15, 1.25, 13, "dish"],
      [-2.7, -2.5, -0.7, 0.7, 1.25, 1.5, 14, "dish"],
      [-1.95, -1.85, -0.08, 0.08, 1.25, 1.35, 19, "dish"],
      [0.2, 1.4, -0.45, 0.45, 0.75, 1.1, 14, "turret"],
      [1.4, 3.4, 0.12, 0.22, 0.85, 0.95, 15, "turret"],
      [1.4, 3.4, -0.22, -0.12, 0.85, 0.95, 15, "turret"],
      [3.35, 3.45, -0.24, 0.24, 0.84, 0.96, 18, "turret"],
      [-1, 0, -0.06, 0.06, -1.3, -0.75, 19, "blink"],
      ...mirror([
        [-4.2, 0.6, 0.95, 1.9, -0.45, 0.3, 14],
        [-4.4, -3.4, 1.05, 1.95, -0.5, 0.35, 15],
        [-4.5, -4.4, 1.2, 1.8, -0.4, 0.2, 18],
        [0.6, 1.6, 1.05, 1.7, -0.35, 0.2, 2],
        [-3.6, 2.4, 0.95, 0.97, -0.05, 0.08, 18],
        [-1.4, 0.4, 1.9, 3.2, -0.08, 0.06, 15],
        [-1, 0.2, 3.2, 3.5, -0.4, 0.1, 2],
        [0.2, 0.3, 3.3, 3.45, -0.1, 0, 18, "blink"],
        [3.4, 5.2, 0.62, 0.72, -0.2, -0.1, 14],
      ]),
    ],
  },
};
// a point of a ship's frame (or a direction, with move false) in the world, for the ship as it is now (s)
function shipPoint(s, v, move = true) {
  const ca = Math.cos(s.fa),
    sa = Math.sin(s.fa),
    cp = Math.cos(s.pitch || 0),
    sp = Math.sin(s.pitch || 0),
    x = v[0] * cp - v[2] * sp,
    z = v[0] * sp + v[2] * cp;
  return [(move ? s.x : 0) + x * ca - v[1] * sa, (move ? s.y : 0) + x * sa + v[1] * ca, (move ? s.z : 0) + z];
}
// draw one ship: its plates lit by the sun like the hull, glowing parts bright, and a fading trail from each engine
function drawShip(sc, a, s) {
  const M = a.look;
  modelParts(M);
  for (const b of M.parts)
    for (const fc of b.faces) {
      const n = shipPoint(s, fc.n, false),
        q = fc.q.map(p => shipPoint(s, p)),
        q0 = q[0];
      if ((EC.x - q0[0]) * n[0] + (EC.y - q0[1]) * n[1] + (EC.z - q0[2]) * n[2] <= 0) continue;
      if (b.c >= 16) {
        evaPoly(q, b.c, 0);
        continue;
      }
      const lit = Math.max(0, n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2]);
      evaPoly(q, b.c, 2.35 - lit * 2.2 + fc.v);
    }
  // the exhaust (17a plumeLook, 05c-fx): a cutscene is drawn from its clock, so the plume is rebuilt each frame from
  // where the ship was: gas that left each nozzle at an earlier moment, at the ship's speed then plus the exhaust's
  // own, aged by how long ago it left. Moments sit on a fixed grid of times, each with its own fixed luck, so it stays still
  const halos = [],
    K = jetKind(M.glow),
    o = plumeLook(M, CUT_PLUME.burn, CUT_PLUME.share),
    step = 1 / o.rate,
    t0 = Math.floor(CUT.t / step);
  for (const e of M.eng) {
    const now = evaProj(...shipPoint(s, e));
    if (now) halos.push({ x: now[0], y: now[1], z: 0, r: Math.min(40, (2.2 * RS * EC.fv) / H / now[2]) * 6, i: 1.2, c: M.glow });
  }
  for (let k = 0; k * step < o.life * 1.25; k++) {
    const tk = (t0 - k) * step,
      age = CUT.t - tk;
    if (tk < 0) break;
    const st = actorAt(sc, a.id, tk),
      pr = actorAt(sc, a.id, Math.max(0, tk - 0.02)),
      v = [(st.x - pr.x) / 0.02, (st.y - pr.y) / 0.02, ((st.z || 0) - (pr.z || 0)) / 0.02],
      back = shipPoint(st, [-1, 0, 0], false);
    M.eng.forEach((e, j) => {
      const luck = i => {
          const x = Math.sin((t0 - k) * 12.9898 + j * 78.233 + i * 37.719) * 43758.5453;
          return x - Math.floor(x);
        },
        life = o.life * (0.75 + luck(0) * 0.5);
      if (age >= life) return;
      const sp = o.speed * (0.85 + luck(1) * 0.3),
        d = [0, 1, 2].map(i => (back[i] + (luck(i + 2) * 2 - 1) * o.spread) * sp + v[i]),
        p = shipPoint(st, e);
      fxAt(K, p[0] + d[0] * age, p[1] + d[1] * age, p[2] + d[2] * age, age, life, o.size, o.bright);
    });
  }
  return halos;
}
// how hard ships burn in cutscenes (0..1, as 17a PLUME), and the share of a live plume's particles they're built from
const CUT_PLUME = { burn: 0.75, share: 0.35 };
// the frame of a scene in space: the camera from the script, the sky, the station, the ships, the bloom
function cutRenderSpace() {
  const sc = CUT.sc,
    c = camAt(sc, CUT.t),
    pitch = Math.atan(c.sl),
    cy = Math.cos(c.a),
    sy = Math.sin(c.a),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  if (!EVA_BOXES.length) buildStation();
  Object.assign(EC, {
    x: c.x,
    y: c.y,
    z: c.h,
    f: [cp * cy, cp * sy, sp],
    r: [-sy, cy, 0],
    u: [-sp * cy, -sp * sy, cp],
    fv: H * 1.05 * c.zm,
  });
  const sun = drawSky();
  if (!sc.hide.station) drawHull();
  const halos = [];
  fxClear(); // the ships' plumes are built fresh for this moment
  for (const id of sc.order) {
    const a = sc.actors[id],
      s = actorAt(sc, id, CUT.t);
    if (a.ship && s.vis) halos.push(...drawShip(sc, a, s));
  }
  fxDraw(evaProj, EC.fv);
  POST.fog = 0;
  POST.refl = false;
  POST.bloom = 1.3;
  POST.tint = null;
  POST.halos = [...(sun ? [{ x: sun[0], y: sun[1], z: 0, r: 16 * RS, i: 1.6, c: [255, 236, 200] }] : []), ...halos];
  cutOverlay();
}

// ---- sound out here ----
// a ship's engine: a low detuned rumble and a rush of air (games' licence: space is silent), louder as it nears the
// camera, panned with it, pitched up coming in and down going away
function cutEngine(sc, C, id, master, room, base, from) {
  const t0 = Math.max(from, 0),
    end = base + sc.dur + 0.5,
    g = C.createGain(),
    pan = C.createStereoPanner(),
    lp = C.createBiquadFilter(),
    bp = C.createBiquadFilter(),
    nb = C.createBuffer(1, C.sampleRate * 2, C.sampleRate),
    nd = nb.getChannelData(0),
    src = C.createBufferSource(),
    ng = C.createGain(),
    oscs = [44, 44.7, 88.3].map(f => {
      const o = C.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      o.connect(lp);
      o.start(base + t0);
      o.stop(end);
      return [o, f];
    });
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  src.buffer = nb;
  src.loop = true;
  lp.type = "lowpass";
  lp.frequency.value = 320;
  bp.type = "bandpass";
  bp.Q.value = 0.8;
  ng.gain.value = 0.5;
  src.connect(bp);
  bp.connect(ng);
  ng.connect(g);
  lp.connect(g);
  g.connect(pan);
  pan.connect(master);
  g.connect(room.in);
  src.start(base + t0);
  src.stop(end);
  g.gain.setValueAtTime(0.0001, base + t0);
  const where = t => {
    const s = actorAt(sc, id, t),
      c = camAt(sc, t);
    return { s, d: Math.hypot(s.x - c.x, s.y - c.y, s.z - c.h), p: cutPlace(sc, t, s.x, s.y, s.z) };
  };
  for (let t = t0; t <= sc.dur; t += 0.05) {
    const w = where(t),
      w2 = where(t + 0.05),
      vr = (w2.d - w.d) / 0.05, // cells a second away from the camera
      shift = 1 - clamp(vr * 0.012, -0.25, 0.25),
      v = w.s.vis ? clamp(8 / (w.d + 4), 0, 1) ** 1.6 * 0.5 : 0,
      at = base + t;
    g.gain.linearRampToValueAtTime(Math.max(0.0001, v), at);
    pan.pan.linearRampToValueAtTime(w.p.pan, at);
    for (const [o, f] of oscs) o.frequency.linearRampToValueAtTime(f * shift, at);
    bp.frequency.linearRampToValueAtTime(700 * shift, at);
  }
}
// space itself: a deep, slow drone and the faint hiss of the suit's radio
function cutSpaceAmbience(C, master, s0, end) {
  const bed = C.createGain();
  bed.gain.setValueAtTime(0.0001, s0);
  bed.gain.exponentialRampToValueAtTime(0.5, s0 + 1.5);
  bed.connect(master);
  for (const [f, v] of [
    [33, 0.05],
    [41.2, 0.025],
    [66.3, 0.01],
  ]) {
    const o = C.createOscillator(),
      gn = C.createGain();
    o.frequency.value = f;
    gn.gain.value = v;
    o.connect(gn);
    gn.connect(bed);
    o.start(s0);
    o.stop(end);
  }
  const nb = C.createBuffer(1, C.sampleRate * 2, C.sampleRate),
    nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const src = C.createBufferSource(),
    hp = C.createBiquadFilter(),
    hg = C.createGain();
  src.buffer = nb;
  src.loop = true;
  hp.type = "highpass";
  hp.frequency.value = 3500;
  hg.gain.value = 0.008;
  src.connect(hp);
  hp.connect(hg);
  hg.connect(bed);
  src.start(s0);
  src.stop(end);
}
