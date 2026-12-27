// ===== foes: people (12) who fight. What they carry, how they move and choose, their shots and blows, how they are hit, and how they fall =====
// A blow or a shot is always announced (wind); nobody strikes from out of sight without a mark at the edge of the picture (FIGHT.signs)
const FOE_KINDS = {
  // keeps away behind something and shoots short bursts
  gunner: {
    hp: 4, poise: 1.6, pace: 2.1, near: 6, far: 12, tool: "rasp", gun: true, sure: 1, drops: "rasp", rest: [0.7, 1.5], shapes: ["burst", "pair", "burst", "long"],
    looks: [
      { h: 1.76, fat: 0.1, broad: 1.05, skin: 3, hair: [0.13, 0.1, 0.1], style: "short", chin: "strong", nose: "broken", stubble: 0.4, top: "vest", suit: [0.33, 0.27, 0.21], under: [0.33, 0.19, 0.15], patch: [0.2, 0.18, 0.18], dark: [0.17, 0.17, 0.2], side: 1, strap: true, knees: true, glove: "open", goggles: true, scarf: [0.44, 0.22, 0.13] },
      { h: 1.7, fat: -0.2, broad: 0.98, fem: true, skin: 12, hair: [0.17, 0.13, 0.12], style: "ponytail", chin: "pointed", nose: "straight", top: "jacket", suit: [0.24, 0.27, 0.3], under: [0.36, 0.34, 0.3], patch: [0.36, 0.21, 0.15], dark: [0.2, 0.17, 0.16], side: -1, strap: true, knees: true, glove: "open", goggles: true, scarf: [0.42, 0.21, 0.13] },
    ],
  },
  // walks at you with a long breaking bar; plated in front, open for a second after every blow
  hauler: {
    hp: 16, poise: 4.5, pace: 1.75, rush: 2.7, reach: 2.15, tool: "bar", drops: "hammer", plate: 0.35, rest: [0.35, 0.8], blows: ["sweep", "slam", "back"],
    looks: [{ h: 1.93, fat: 0.6, broad: 1.12, build: 2, skin: 4, hair: [0.13, 0.1, 0.1], style: "buzz", chin: "square", nose: "broad", wide: 1.08, beard: "short", belly: 1, top: "apron", suit: [0.3, 0.25, 0.23], patch: [0.36, 0.2, 0.13], hide: [0.24, 0.17, 0.13], dark: [0.16, 0.155, 0.18], side: 1, pushed: true, knees: true, tools: true, glove: "full", hat: "knit", cap: [0.36, 0.18, 0.12] }],
  },
  // a lane guard behind a hatch plate: nothing gets through it from in front. Take it away, go round it, go over it
  warden: {
    hp: 7, poise: 2.6, pace: 1.45, rush: 2.0, reach: 1.75, tool: "baton", shield: 7, drops: "baton", rest: [0.5, 0.9], blows: ["jab", "swat", "jab"],
    looks: [{ h: 1.84, fat: 0.25, broad: 1.12, build: 2, skin: 5, hair: [0.12, 0.1, 0.1], style: "buzz", chin: "square", nose: "broad", stubble: 0.5, top: "vest", suit: [0.17, 0.2, 0.26], under: [0.24, 0.25, 0.29], patch: [0.44, 0.3, 0.14], dark: [0.12, 0.12, 0.15], side: 1, strap: true, knees: true, glove: "full", hat: "knit", cap: [0.13, 0.15, 0.2] }],
  },
  // runs at you with two knives: they cross and flash, then the leap. Weak, and open after it
  flay: {
    hp: 3.5, poise: 1.2, pace: 3.2, rush: 4.6, reach: 1.7, tool: "blades", drops: "knife", rest: [0.35, 0.8], leap: 4.6, blows: ["pounce", "pounce", "cross"],
    looks: [{ h: 1.68, fat: -0.7, broad: 0.94, skin: 9, hair: [0.62, 0.6, 0.55], style: "short", chin: "pointed", nose: "straight", gaunt: 0.7, top: "jersey", suit: [0.45, 0.14, 0.09], under: [0.2, 0.17, 0.17], patch: [0.55, 0.36, 0.14], dark: [0.15, 0.13, 0.14], side: -1, wraps: true, pushed: true, goggles: true, scarf: [0.5, 0.2, 0.1] }],
  },
  // a hull drone that somebody taught to shoot: over your head, round and round; it hangs still and its lamp glows before it fires
  drone: { hp: 2, poise: 1, pace: 2.6, near: 4, far: 7, reach: 0, fly: true, rest: [1, 1.9], sure: 0.8, shapes: ["sting"], looks: [{}] },
  // one with a Maul: stands wide and rakes the room with it. One with a Gate: comes close, two loads of shot
  drummer: { hp: 7, poise: 3, pace: 1.6, near: 5, far: 9, tool: "maul", gun: true, drops: "maul", rest: [1.2, 2], sure: 0.62, shapes: ["drum"], looks: null },
  breacher: { hp: 5, poise: 2, pace: 2.5, near: 3, far: 5.5, tool: "gate", gun: true, drops: "gate", rest: [0.9, 1.6], sure: 1, shapes: ["shell"], looks: null },
}; // prettier-ignore
FOE_KINDS.drummer.looks = [
  {
    ...FOE_KINDS.hauler.looks[0],
    h: 1.86,
    fat: 0.35,
    belly: 0.4,
    top: "vest",
    suit: [0.26, 0.29, 0.2],
    under: [0.36, 0.2, 0.13],
    hat: null,
    style: "mohawk",
    hair: [0.42, 0.18, 0.1],
    tools: false,
    strap: true,
  },
];
FOE_KINDS.breacher.looks = [
  {
    ...FOE_KINDS.gunner.looks[0],
    h: 1.79,
    suit: [0.2, 0.28, 0.29],
    scarf: [0.5, 0.42, 0.28],
    skin: 10,
    hat: "knit",
    cap: [0.2, 0.28, 0.29],
  },
];
// how they fire. wind: how long the gun comes up; shots: t: when, a: how far each may stray (radians), hurt: marks of your health it takes, v: metres a second.
// (what a blow flings, BLOWS.cast, is a list too: there `a` is to the side of you and h "you", at your middle, or a height at which they fly level)
const roundsOf = (n, gap, hurt, a = 0.012) =>
  Array.from({ length: n }, (_, i) => ({ round: true, t: i * gap, a: a + i * 0.0015, hurt, v: 46 }));
const SHAPES = {
  pair: { wind: 0.36, sound: "rasp", shots: roundsOf(2, 0.12, 0.36) },
  burst: { wind: 0.42, sound: "rasp", shots: roundsOf(4, 0.088, 0.32) },
  long: { wind: 0.55, sound: "rasp", shots: roundsOf(9, 0.095, 0.3) },
  drum: { wind: 0.7, sound: "maul", shots: roundsOf(24, 0.066, 0.26, 0.035) },
  rake: { wind: 0.4, sound: "maul", shots: roundsOf(9, 0.07, 0.24, 0.05) },
  shell: {
    wind: 0.5,
    sound: "gate",
    shots: [0, 1].flatMap(k => Array.from({ length: 7 }, () => ({ round: true, t: k * 0.72, a: 0.06, hurt: 0.24, v: 42 }))),
  },
  sting: { wind: 0.5, sound: "sting", shots: roundsOf(3, 0.11, 0.26) },
};
// blows with the bar, in the body's own frame (metres of a 1.75 m body): [t, rear hand left, up, ahead, the bar's way round (to the left), up, twist, lean]
// hit: when it lands, sort: who it finds; open: how long the arms are down after it
const BLOWS = {
  carry: [[0, -0.2, 0.98, 0.2, 0.75, 0.75, 0, 0.04], [1, -0.2, 0.98, 0.2, 0.75, 0.75, 0, 0.04]], // prettier-ignore
  sweep: { wind: 0.85, hit: 1.0, end: 1.95, over: 1.2, keys: [[0, -0.2, 0.98, 0.2, 0.75, 0.75, 0, 0.04], [0.55, -0.3, 1.2, 0.02, -2.2, 0.28, -0.75, 0.0], [0.86, -0.32, 1.22, 0.0, -2.35, 0.25, -0.85, -0.04], [0.97, -0.12, 1.12, 0.36, -0.5, 0.02, -0.1, 0.16], [1.06, 0.12, 1.08, 0.34, 1.3, 0.0, 0.7, 0.18], [1.35, 0.18, 0.95, 0.24, 1.9, -0.35, 0.75, 0.22], [1.65, 0.1, 0.9, 0.25, 1.6, -0.3, 0.5, 0.16], [1.95, -0.2, 0.98, 0.2, 0.75, 0.75, 0, 0.04]] }, // prettier-ignore
  back: { wind: 0.8, hit: 0.94, end: 1.8, over: 1.2, keys: [[0, -0.2, 0.98, 0.2, 0.75, 0.75, 0, 0.04], [0.5, 0.16, 1.18, 0.16, 2.0, 0.2, 0.7, 0], [0.8, 0.18, 1.2, 0.12, 2.15, 0.2, 0.8, -0.03], [0.92, 0.02, 1.1, 0.38, 0.4, 0, 0.1, 0.15], [1.0, -0.16, 1.08, 0.34, -1.1, 0, -0.6, 0.16], [1.25, -0.24, 0.98, 0.24, -1.6, -0.3, -0.7, 0.18], [1.8, -0.2, 0.98, 0.2, 0.75, 0.75, 0, 0.04]] }, // prettier-ignore
  slam: { wind: 0.95, hit: 1.08, end: 2.25, ring: true, keys: [[0, -0.2, 0.98, 0.2, 0.75, 0.75, 0, 0.04], [0.5, -0.06, 1.62, 0.12, 0, 2.0, 0, -0.14], [0.95, -0.05, 1.68, 0.06, 0, 2.2, 0, -0.2], [1.08, -0.03, 0.82, 0.46, 0, -0.42, 0, 0.5], [1.5, -0.03, 0.8, 0.46, 0, -0.42, 0, 0.52], [1.85, -0.1, 0.9, 0.34, 0.3, 0.1, 0, 0.25], [2.25, -0.2, 0.98, 0.2, 0.75, 0.75, 0, 0.04]] }, // prettier-ignore
};
// with one hand, the short stick: a jab past the edge of the plate, a wide swat; and the two knives
BLOWS.carry1 = [[0, -0.26, 1.0, 0.24, 0.5, 0.95, 0, 0.05], [1, -0.26, 1.0, 0.24, 0.5, 0.95, 0, 0.05]]; // prettier-ignore
BLOWS.jab = { wind: 0.62, hit: 0.74, end: 1.6, over: 1.15, sort: "zap", keys: [[0, -0.26, 1.0, 0.24, 0.5, 0.95, 0, 0.05], [0.42, -0.34, 1.12, -0.04, 0.1, 0.35, -0.45, -0.06], [0.64, -0.34, 1.14, -0.08, 0.1, 0.25, -0.5, -0.08], [0.74, -0.14, 1.2, 0.52, 0.05, 0.02, 0.3, 0.22], [1.15, -0.14, 1.1, 0.46, 0.1, -0.2, 0.3, 0.22], [1.6, -0.26, 1.0, 0.24, 0.5, 0.95, 0, 0.05]] }; // prettier-ignore
BLOWS.swat = { wind: 0.75, hit: 0.88, end: 1.85, over: 1.2, sort: "zap", keys: [[0, -0.26, 1.0, 0.24, 0.5, 0.95, 0, 0.05], [0.5, -0.4, 1.45, 0.0, -1.2, 0.8, -0.6, -0.05], [0.76, -0.4, 1.48, -0.02, -1.4, 0.7, -0.7, -0.06], [0.88, -0.12, 1.2, 0.46, 0.0, 0, 0.1, 0.18], [1.0, 0.14, 1.05, 0.36, 1.1, -0.2, 0.55, 0.2], [1.4, 0.1, 0.98, 0.34, 1.1, -0.3, 0.5, 0.2], [1.85, -0.26, 1.0, 0.24, 0.5, 0.95, 0, 0.05]] }; // prettier-ignore
BLOWS.carry2 = [[0, -0.24, 0.96, 0.26, 0.25, 0.35, 0, 0.12], [1, -0.24, 0.96, 0.26, 0.25, 0.35, 0, 0.12]]; // prettier-ignore
BLOWS.pounce = { wind: 0.62, hit: 0.9, end: 2.0, over: 1.05, one: 1, leap: 1, keys: [[0, -0.24, 0.96, 0.26, 0.25, 0.35, 0, 0.12], [0.3, -0.1, 1.42, 0.3, 0.9, 0.9, 0, -0.05], [0.62, -0.1, 1.44, 0.28, 1.0, 0.95, 0, -0.1], [0.82, -0.32, 1.55, 0.05, -0.3, 1.3, 0, 0.1], [0.92, -0.12, 0.98, 0.5, 0.2, -0.35, 0, 0.42], [1.5, -0.14, 0.82, 0.44, 0.2, -0.5, 0, 0.5], [2.0, -0.24, 0.96, 0.26, 0.25, 0.35, 0, 0.12]] }; // prettier-ignore
BLOWS.cross = { wind: 0.55, hit: 0.68, end: 1.45, over: 1.15, one: 1, keys: [[0, -0.24, 0.96, 0.26, 0.25, 0.35, 0, 0.12], [0.4, -0.46, 1.2, 0.08, -1.0, 0.2, 0, 0], [0.56, -0.48, 1.2, 0.06, -1.1, 0.2, 0, -0.02], [0.68, -0.02, 1.12, 0.46, 0.8, 0, 0, 0.2], [1.0, 0.0, 1.0, 0.4, 0.9, -0.1, 0, 0.25], [1.45, -0.24, 0.96, 0.26, 0.25, 0.35, 0, 0.12]] }; // prettier-ignore
// from a few steps off (K.ram: how near, how far): head down and at you, straight on. Once they run they can't turn: one step aside and they are past you, arms down
BLOWS.ram = { wind: 0.8, hit: 1.3, end: 2.35, over: 1.15, sort: "zap", run: 6.4, keys: [[0, -0.26, 1.0, 0.24, 0.5, 0.95, 0, 0.05], [0.5, -0.38, 1.3, -0.02, -0.6, 0.6, -0.55, 0.12], [0.8, -0.38, 1.32, -0.04, -0.8, 0.55, -0.6, 0.26], [1.18, -0.38, 1.3, -0.02, -1.0, 0.5, -0.6, 0.3], [1.3, -0.12, 1.15, 0.48, 0.0, 0, 0.15, 0.3], [1.42, 0.12, 1.02, 0.38, 1.0, -0.2, 0.5, 0.26], [1.85, 0.08, 0.96, 0.34, 1.0, -0.3, 0.45, 0.24], [2.35, -0.26, 1.0, 0.24, 0.5, 0.95, 0, 0.05]] }; // prettier-ignore
BLOWS.plough = { wind: 0.95, hit: 1.5, end: 2.6, over: 1.2, one: 1, run: 5.8, keys: [[0, -0.2, 0.98, 0.2, 0.75, 0.75, 0, 0.04], [0.6, -0.3, 1.2, 0.02, -2.0, 0.28, -0.7, 0.1], [0.95, -0.32, 1.2, 0.0, -2.2, 0.25, -0.8, 0.22], [1.36, -0.32, 1.2, 0.0, -2.3, 0.25, -0.85, 0.24], [1.48, -0.12, 1.12, 0.36, -0.5, 0.02, -0.1, 0.24], [1.58, 0.12, 1.06, 0.34, 1.3, 0.0, 0.7, 0.24], [1.95, 0.18, 0.95, 0.24, 1.9, -0.35, 0.75, 0.24], [2.6, -0.2, 0.98, 0.2, 0.75, 0.75, 0, 0.04]] }; // prettier-ignore
Object.assign(FOE_KINDS.warden, { ram: [2.4, 4.9], rams: "ram" });
Object.assign(FOE_KINDS.hauler, { ram: [2.7, 5.2], rams: "plough" });
const FOES = { list: [], shots: [], si: 0, turn: 0, nav: null, tip: null, glow: null, t: 0, live: 0 };
const FA = v3(), FB = v3(), FC = v3(), FD = v3(); // prettier-ignore

// ---- what a place needs for it ----
function foesReady(P) {
  const room = P.rooms[0];
  FOES.shots.length = 0;
  for (let i = 0; i < 72; i++) {
    // (what you see of a shot, a soft hot ball, is drawn by puffsDraw in 23)
    FOES.shots.push({ on: false, mine: false, x: 0, y: 0, z: 0, vx: 0, vz: 0, h: 0, vy: 0, t: 0 });
  }
  const big = { reach: 60, power: 40, cone: 179, pure: true, shadow: false, bare: true, on: 0, fill: 0.5, dir: [0, -1, 0] },
    mid = [(room.bounds[0] + room.bounds[2]) / 2, 1.5, (room.bounds[1] + room.bounds[3]) / 2];
  FOES.tip = room.lamp(...mid, { ...big, c: [1, 0.5, 0.2] });
  FOES.glow = room.lamp(...mid, { ...big, c: [1, 0.5, 0.2] });
}
function foesOpen() {
  for (const f of FOES.list) f.gone = true;
  FOES.list = [];
  FOES.t = FOES.turn = 0;
  if (!FIGHT.on) return;
  Object.assign(FOES.tip, { reach: 4.5, power: 5, on: 0 });
  Object.assign(FOES.glow, { reach: 3.6, power: 3.4, on: 0 });
  FIGHT.signs = [0, 1, 2, 3].map(() => ({ a: 0, k: 0, blow: false }));
  peopleObstacles();
  navBuild();
  const seen = {};
  for (const d of PLACE.foes || []) foeMake(d, (seen[d.kind] = (seen[d.kind] || 0) + 1) - 1);
  // those who come later are made now and wait outside the world, so nothing stalls when they come
  FOES.wave = 0;
  FOES.pause = 0;
  const need = {};
  for (const W of PLACE.waves || []) {
    const n = {};
    for (const k of W.who) n[k] = (n[k] || 0) + 1;
    for (const k in n) need[k] = Math.max(need[k] || 0, n[k]);
  }
  for (const k in need)
    while ((seen[k] || 0) < need[k])
      foeAway(foeMake({ kind: k, x: PLACE.spawn[0], z: PLACE.spawn[1] }, (seen[k] = (seen[k] || 0) + 1) - 1));
}
// out of the world until a wave needs them
function foeAway(f) {
  f.off = f.dead = true;
  f.rag = f.fallen = null;
  f.p.hidden = f.tool.hidden = true;
  for (const m of f.p.movers || []) m.hidden = true; // (12 no longer poses them, so it would not hide them)
  if (f.plate) f.plate.hidden = true;
  if (f.tool2) f.tool2.hidden = true;
  f.tip.hidden = true;
  const i = PEOPLE.indexOf(f.body);
  if (i >= 0) PEOPLE.splice(i, 1);
}
// back on their feet at (x, z), whole and awake
function foeBack(f, x, z, yaw) {
  const p = f.p;
  Object.assign(f, { off: false, dead: false, hp: f.K.hp, hurt: 0, state: "think", t: 0, wait: 0.8 + Math.random(), rag: null, fallen: null, awake: true, wary: true, seen: 0, blow: null, charge: 0, vx: 0, vz: 0, ways: 0, moved: false, open: false, kickX: 0, kickZ: 0, lost: 0, lx: BODY.x, lz: BODY.z, ball: 0, found: false, holdOff: 0 }); // prettier-ignore
  Object.assign(f, {
    shield: f.K.shield || 0,
    shieldFall: null,
    gave: false,
    taken: false,
    blind: 0,
    tied: 0,
    burn: 0,
    loot: f.loot && ((f.loot.on = false), null),
  });
  if (f.K.fly) return droneBack(f, x, z, yaw);
  p.hidden = f.tool.hidden = false;
  f.ff.fill(0);
  if (f.plate) f.plate.hidden = false;
  if (f.tool2) f.tool2.hidden = false;
  p.shut = false;
  for (const i of [0, 1]) foeGrip(f, i);
  personPlace(p, x, z, yaw);
  f.tx = BODY.x;
  f.tz = BODY.z;
  if (!PEOPLE.includes(f.body)) PEOPLE.push(f.body);
  f.body.at[0] = x;
  f.body.at[2] = z;
}
// when all are down: the lights fail, and in the dark the next ones come in (PLACE.waves: [{ who: [kinds], say }])
function wavesTick(dt) {
  const W = PLACE.waves,
    F = FOES;
  if (!W || F.noWaves || FIGHT.down || F.wave >= W.length) return void (F.dark = 0);
  if (F.live) return void (F.dark = Math.max(0, (F.dark || 0) - dt * 1.4));
  F.pause += dt;
  if (F.pause > 3.2 && !F.told2) ((F.told2 = true), sfx("lightsOut", null, 1), hudTell(W[F.wave].say, 3.4));
  F.dark = clamp((F.pause - 3.2) / 0.35, 0, 1);
  if (F.pause < 4.6) return;
  const free = F.list.slice();
  for (const f of F.list) foeAway(f);
  const at = PLACE.doors.slice().sort((a, b) => len2(b[0] - BODY.x, b[1] - BODY.z) - len2(a[0] - BODY.x, a[1] - BODY.z));
  W[F.wave].who.forEach((k, i) => {
    const n = free.findIndex(f => f.kind === k);
    if (n < 0) return;
    const [f] = free.splice(n, 1),
      [x, z] = at[i % at.length];
    foeBack(f, x, z, Math.atan2(BODY.z - z, BODY.x - x));
  });
  FIGHT.hp = Math.min(FIGHT.max, FIGHT.hp + 2); // (a breather)
  F.wave++;
  F.pause = 0;
  F.told2 = false;
  sfx("lightsOn", null, 1);
}
// someone who fights: { kind, x, z, yaw }
// (made: their body, if a place has made it in steps with personSteps(foeWho(d, nth)))
function foeWho(d, nth = 0) {
  const L = FOE_KINDS[d.kind].looks;
  return { id: d.kind + FOES.list.length, name: d.name || d.kind, look: L[nth % L.length], x: d.x, z: d.z, yaw: d.yaw || 0, stance: { width: 0.15, free: [0.02, 0.09], toe: 0.16 } }; // prettier-ignore
}
function foeMake(d, nth = 0, made) {
  const K = FOE_KINDS[d.kind];
  if (K.fly) return droneMake(d, K);
  const p = made || personMake(foeWho(d, nth));
  PEOPLE.splice(PEOPLE.indexOf(p), 1); // (the scenes don't move or pose this one; only a stand-in keeps others out)
  if (PLACE.deep) p.base = fightFloor(d.x, d.z);
  const body = { id: p.id, at: [d.x, p.base || 0, d.z], r: 0.27 };
  PEOPLE.push(body);
  const f = {
    p, K, kind: d.kind, body, hp: K.hp, hurt: 0, state: "idle", t: 0, wait: 0, vx: 0, vz: 0, way: new Float32Array(128), ways: 0, wayI: 0, goal: [[0, 0]], seen: 0, awake: false, shape: null, shape0: Math.floor(Math.random() * 5), told: 0,
    W: frameKept(), tool: null, tip: null, aim: 0, aimWant: 0, charge: 0, tx: 0, tz: 0, ty: 1.2, blow: null, blowN: 0, hitDone: false, dead: false, rag: null, open: false, stepT: 0, x0: d.x, z0: d.z, see: false, seeT: Math.random() * 0.2,
  }; // prettier-ignore
  f.ff = foeFeelNew(); // (how the body moves: 67)
  f.tool = toolBuild(K.tool, p.room);
  PLACE.movers.push(f.tool);
  if (K.tool === "blades") PLACE.movers.push((f.tool2 = toolBuild(K.tool, p.room)));
  if (K.shield) (PLACE.movers.push((f.plate = plateBuild(p.room))), (f.shield = K.shield), (f.S = frameKept()));
  f.W2 = frameKept();
  {
    // what swells before it strikes: the gun's mouth, the hot edge of the bar's head
    f.tip = new Mover("fx", p.room, [0, -9, 0]);
    const lit = { glow: 1, solid: false, lampless: true, noShadow: true };
    for (const [a, b, c] of [[0.05, 0.034, 0.034], [0.034, 0.05, 0.034], [0.034, 0.034, 0.05]]) f.tip.box(-a, -b, -c, a, b, c, [1, 0.6, 0.26], lit); // prettier-ignore
    Object.assign(f.tip, { fx: true, hidden: true, mat: matMove(0, -9, 0) });
    PLACE.movers.push(f.tip);
  }
  // both hands on the tool: the first arm asked puts the tool where it is this moment, then both hold on to it
  foeGrip(f, 0);
  foeGrip(f, 1);
  Object.assign(f, {
    home: [d.x, d.z, d.yaw || 0],
    way0: d.way || null,
    wayN: 0,
    lx: d.x,
    lz: d.z,
    lost: 0,
    wary: false,
    known: null,
    look: v3(),
    stay: 1 + Math.random() * 2,
    ball: 0,
  });
  FOES.list.push(f);
  return f;
}
function foeGrip(f, i) {
  if (!i && f.K.shield && !f.shield) return void armRest(f.p, 0, 0.4); // (his plate is gone)
  const a = armGo(f.p, i, "world", 0.05, 0.95);
  a.hasF = true;
  a.grip = GRIP.hold;
  a.at = o => (i === 0 && toolPlace(f), handOnTool(f, i, a, o));
}
// ---- what they carry (x along it, y up, z right; zero is the rear hand) ----
function toolBuild(kind, room) {
  const m = new Mover("tool", room, [0, -9, 0]);
  Object.assign(m, { mat: matMove(0, -9, 0), person: true });
  const arm =
    { blades: "knife", baton: "baton", maul: "maul", gate: "gate", rasp: "rasp", tack: "tack", lob: "lob", arc: "arc" }[kind] ||
    (GUNS[kind] && !GUNS[kind].slot && kind);
  if (arm) return (armBoxes(arm, m), (m.reach = GUNS[arm].muzzle[0]), m); // (the same as yours)
  // a deck breaker: a bar as long as a leg and a trunk, a split head with a hot edge
  gunBox(m, -0.22, 1.02, -0.015, 0.015, 0.015, [0.34, 0.31, 0.32], { wear: 1 });
  gunBox(m, -0.22, 1.02, -0.0105, 0.0105, 0.0185, [0.34, 0.31, 0.32], { wear: 1 });
  gunBox(m, -0.25, -0.21, -0.024, 0.024, 0.024, [0.46, 0.22, 0.11], { wear: 1 });
  for (const x of [-0.07, 0.33]) for (let i = 0; i < 6; i++) gunBox(m, x + i * 0.024, x + 0.02 + i * 0.024, -0.019, 0.019, 0.019, i % 2 ? [0.32, 0.22, 0.15] : [0.25, 0.17, 0.12], { kind: "cloth", rim: 0 }); // prettier-ignore
  gunBox(m, 0.95, 1.2, -0.05, 0.05, 0.05, [0.3, 0.29, 0.34], { wear: 1 });
  gunBox(m, 0.98, 1.17, -0.085, 0.085, 0.034, [0.36, 0.33, 0.34], { wear: 1 });
  gunBox(m, 1.0, 1.15, -0.125, -0.085, 0.02, [0.44, 0.4, 0.4], { wear: 1 });
  gunBox(m, 1.0, 1.15, 0.085, 0.15, 0.012, [0.44, 0.4, 0.4], { wear: 1, turn: [0.12, 0, 0], pivot: [1, 0.085, 0] });
  gunBox(m, 1.19, 1.24, -0.03, 0.03, 0.03, [0.46, 0.22, 0.11], { wear: 1 });
  m.reach = 1.25;
  return m;
}
const TOOLK = new Float64Array(8);
// the plate a warden walks behind: x out to its face, y up, z right; zero is its handle
function plateBuild(room) {
  const m = new Mover("plate", room, [0, -9, 0]),
    C = [0.27, 0.29, 0.34], E = [0.42, 0.4, 0.41]; // prettier-ignore
  Object.assign(m, { mat: matMove(0, -9, 0), person: true });
  gunBox(m, 0.05, 0.075, -0.62, 0.5, 0.27, C, { wear: 1 });
  for (const s of [-1, 1])
    (gunBox(m, 0.03, 0.055, -0.58, 0.46, [s * 0.27, s * 0.33], C, { wear: 1 }),
      gunBox(m, 0.035, 0.09, -0.62, 0.5, [s * 0.262, s * 0.288], E, { wear: 1 }));
  for (const [a, b] of [[-0.64, -0.6], [0.48, 0.52]]) gunBox(m, 0.04, 0.09, a, b, 0.29, E, { wear: 1 }); // prettier-ignore
  for (const y of [-0.5, -0.36]) for (let i = 0; i < 5; i++) gunBox(m, 0.075, 0.08, y, y + 0.09, [-0.24 + i * 0.1, -0.19 + i * 0.1], i % 2 ? [0.08, 0.08, 0.1] : [0.55, 0.36, 0.12], { wear: 1, rim: 0 }); // prettier-ignore
  gunBox(m, 0.075, 0.1, -0.06, 0.12, 0.13, C, { wear: 1 }); // a boss, dented by years of shots
  gunBox(m, 0.07, 0.082, 0.24, 0.36, 0.17, [0.05, 0.06, 0.08], { rim: 0.3 }); // the slot to look through
  for (const s of [-1, 1]) for (const y of [-0.56, 0.42, 0.18]) gunBox(m, 0.075, 0.088, y, y + 0.03, [s * 0.215 - 0.015, s * 0.215 + 0.015], [0.46, 0.34, 0.2], { wear: 1 }); // prettier-ignore
  gunBox(m, 0.075, 0.084, 0.42, 0.445, 0.05, [1, 0.45, 0.15], { glow: 0.35, rim: 0 });
  gunBox(m, -0.015, 0.015, -0.09, 0.09, 0.013, GUN_WRAP, { kind: "cloth", rim: 0 });
  for (const y of [-0.1, 0.08]) gunBox(m, 0, 0.06, y, y + 0.02, 0.012, GUN_DARK);
  return m;
}
// it is torn away and falls. dir: which way
function foeUnshield(f, dir) {
  if (!f.shield) return;
  f.shield = 0;
  f.shieldFall = { vx: dir[0] * 2, vz: dir[2] * 2, vy: 1.6, a: 0, on: true };
  if (!f.dead) armRest(f.p, 0, 0.4);
  sfx("clank", f.p.pos, 1);
  sfx("toolFall", f.p.pos, 1);
}
// where the plate is: in front of the left shoulder; or on its way to the floor
function platePlace(f, dt) {
  const S = f.S, p = f.p, T = f.shieldFall, M = f.plate.mat; // prettier-ignore
  if (T) {
    if (!T.on) return;
    T.vy -= 9.8 * dt;
    for (let i = 0; i < 3; i++) S.p[i] += (i === 0 ? T.vx : i === 1 ? T.vy : T.vz) * dt;
    T.a = Math.min(1.571, T.a + dt * 4.2);
    const low = 0.62 * Math.cos(T.a) + 0.03;
    if (S.p[1] < low) ((S.p[1] = low), (T.vy *= -0.2), (T.vx *= 0.8), (T.vz *= 0.8));
    const c = Math.cos(p.plateYaw || 0), s = Math.sin(p.plateYaw || 0), a = Math.cos(T.a), b = Math.sin(T.a); // prettier-ignore
    vset(S.x, c * a, b, s * a);
    vset(S.y, -c * b, a, -s * b);
    if (T.a >= 1.57 && S.p[1] <= low + 0.002 && Math.abs(T.vy) < 0.2) T.on = false;
  } else {
    // up while he comes on, aside while he strikes and while he is open
    const B = f.blow, out = B && f.t > B.wind * 0.75 ? smooth(clamp((f.t - B.wind * 0.75) / 0.12, 0, 1)) * (1 - smooth(clamp((f.t - B.end + 0.35) / 0.3, 0, 1))) : f.state === "stagger" ? 0.8 : f.awake ? 0 : 0.55, R = p.root, k = p.k; // prettier-ignore
    f.out = (f.out || 0) + (out - (f.out || 0)) * Math.min(1, dt * 14);
    const u = f.out;
    for (let i = 0; i < 3; i++) S.p[i] = p.root.p[i] + R.x[i] * lerp(0.05, 0.34, u) * k + R.z[i] * lerp(0.42, 0.2, u) * k;
    S.p[1] = p.pelvis.p[1] + lerp(0.2, 0.06, u) * k;
    const a = u * 0.95,
      c = Math.cos(a),
      s = Math.sin(a); // (it swings open like a door) // prettier-ignore
    for (let i = 0; i < 3; i++) S.x[i] = R.z[i] * c + R.x[i] * s;
    p.plateYaw = Math.atan2(S.x[2], S.x[0]);
    vset(S.y, 0, 1, 0);
  }
  vcross(S.z, S.x, S.y);
  for (let i = 0; i < 3; i++) ((M[i] = S.x[i]), (M[4 + i] = S.y[i]), (M[8 + i] = S.z[i]), (M[12 + i] = f.plate.at[i] = S.p[i])); // prettier-ignore
  f.plate.room = p.room;
}
// where the tool is, from where the chest is and what they are doing
function toolPlace(f) {
  const p = f.p,
    C = p.chest,
    W = f.W,
    k = p.k;
  if (f.K.gun) {
    // low across the body, or up at the shoulder and pointing at you; before a wall: up in front of the chest (67)
    const u = smooth(f.aim), q = f.ff, h = q[FF.tuck], n = q[FF.lift]; // prettier-ignore
    IN[0] = lerp(lerp(-0.12, -0.1, u), -0.09, h) * k;
    IN[1] = lerp(lerp(0.03, 0.285, u) + 0.13 * n, 0.12, h) * k;
    IN[2] = lerp(lerp(0.2, 0.23, u), 0.15, h) * k;
    atIn(W.p, C);
    vset(FA, f.tx - W.p[0], f.ty - W.p[1], f.tz - W.p[2]);
    vunit(FA);
    // (never further round than his arms go)
    const ahead = vdot(FA, C.z);
    if (ahead < 0.55) vunit(vadd(FA, FA, C.z, 0.55 - ahead));
    IN[0] = 0.5;
    IN[1] = -0.42;
    IN[2] = 0.75;
    alongIn(FB, C);
    vunit(vmix(W.x, FB, FA, u));
    if (h > 0.01) {
      IN[0] = 0.25;
      IN[1] = 0.95;
      IN[2] = 0.16;
      alongIn(FB, C);
      vunit(vmix(W.x, W.x, FB, h));
    }
    foeGunEase(f, W.x);
    vadd(W.p, W.p, W.x, -q[FF.kick]);
    W.x[1] += q[FF.rise] - (q[FF.load] > 0 ? 0.25 * Math.sin(Math.PI * clamp(q[FF.load] / 0.95, 0, 1)) : 0);
    vunit(W.x);
  } else {
    // the bar's own way through its keys, turned with the hips
    const K = f.blow ? f.blow.keys : f.K.shield ? BLOWS.carry1 : f.tool2 ? BLOWS.carry2 : BLOWS.carry,
      R = p.root;
    for (let i = 1; i < 8; i++) TOOLK[i] = gunKeys(K, f.blow ? f.t : 0, i);
    if (f.state === "stagger") ((TOOLK[2] -= 0.12), (TOOLK[5] -= 0.7));
    foeToolEase(f, TOOLK); // (67)
    const c = Math.cos(TOOLK[4]),
      s = Math.sin(TOOLK[4]),
      e = Math.cos(TOOLK[5]),
      g = Math.sin(TOOLK[5]);
    for (let i = 0; i < 3; i++) {
      W.p[i] = R.p[i] + R.x[i] * TOOLK[1] * k + R.z[i] * TOOLK[3] * k;
      W.x[i] = (R.z[i] * c + R.x[i] * s) * e;
    }
    // (heights go with the hips, so knees that give take the bar along)
    W.p[1] = p.pelvis.p[1] + (TOOLK[2] - BONE.hip) * k;
    W.x[1] = g;
    vunit(W.x);
    if (f.tool2) {
      // the other knife does the same on the other side
      const V = f.W2;
      for (let i = 0; i < 3; i++) {
        V.p[i] = R.p[i] - R.x[i] * TOOLK[1] * k + R.z[i] * TOOLK[3] * k;
        V.x[i] = (R.z[i] * c - R.x[i] * s) * e;
      }
      V.p[1] = W.p[1];
      V.x[1] = g;
      vunit(V.x);
      vset(FB, 0, 1, 0);
      if (Math.abs(V.x[1]) > 0.96) vcopy(FB, p.root.z);
      vunit(vcross(V.z, V.x, FB));
      vcross(V.y, V.z, V.x);
    }
  }
  // upright: y as near to up as it can be, z to the right
  vset(FB, 0, 1, 0);
  if (Math.abs(W.x[1]) > 0.96) vcopy(FB, p.root.z);
  vunit(vcross(W.z, W.x, FB));
  vcross(W.y, W.z, W.x);
}
// hand i (0 left, 1 right) on it: writes where into o, and how into the arm
function handOnTool(f, i, a, o) {
  const W = !i && f.tool2 ? f.W2 : f.W;
  if (!i && f.K.shield) {
    // the left one on the plate's handle: it stands upright in the fist
    const S = f.S;
    vcopy(o, S.p);
    vset(a.n, -f.p.root.x[0], 0, -f.p.root.x[2]);
    vcopy(a.f, S.x);
    a.curl = 0.95;
  } else if (f.K.gun) {
    if (i) (vadd(o, W.p, W.y, -0.045), vset(a.n, -W.z[0], -W.z[1], -W.z[2]), vadd(a.f, W.x, W.y, -0.35), (a.curl = 0.95));
    else {
      (vadd(o, W.p, W.x, 0.28), vadd(o, o, W.y, -0.008), vcopy(a.n, W.y), vadd(a.f, W.z, W.x, 0.35), (a.curl = 0.7));
      const t = f.ff[FF.load] / 0.95;
      if (t > 0) {
        // down to the belt for a new cell, and up with it
        const u = smooth(clamp(Math.min((1 - t) * 3.6, t * 2.6), 0, 1));
        IN[0] = 0.13 * f.p.k;
        IN[1] = -0.2 * f.p.k;
        IN[2] = 0.17 * f.p.k;
        atIn(FD, f.p.chest);
        vmix(o, o, FD, u);
        vadd(o, o, f.p.chest.z, 0.1 * Math.sin(Math.PI * u));
      }
    }
  } else {
    // the right hand at the end, the left further up (it slides along the bar as far as its arm goes), palms to each other
    let far = i || f.tool2 ? 0 : 0.4;
    if (far) for (const most = 0.5 * f.p.k; far > 0.1; far -= 0.03) if (vdist(vadd(o, W.p, W.x, far), a.sh) < most) break;
    if (far) far = f.ff[FF.slide] = f.ff[FF.slide] ? lerp(f.ff[FF.slide], far, 0.35) : far;
    vadd(o, W.p, W.x, far);
    IN[0] = i ? 0.55 : -0.45;
    IN[1] = -0.2;
    IN[2] = 0.75;
    alongIn(a.n, f.p.chest);
    vadd(a.n, a.n, W.x, -vdot(a.n, W.x));
    if (vdot(a.n, a.n) < 1e-4) vcopy(a.n, W.y);
    vunit(a.n);
    vcross(a.f, W.x, a.n);
    foeFistTurn(f, i, a); // (67)
  }
}
function toolWrite(f) {
  const M = f.tool.mat,
    W = f.W;
  for (let i = 0; i < 3; i++) {
    M[i] = W.x[i];
    M[4 + i] = W.y[i];
    M[8 + i] = W.z[i];
    M[12 + i] = f.tool.at[i] = W.p[i];
  }
  f.tool.room = f.p.room;
  if (f.tool2) {
    const V = f.W2, Q = f.tool2.mat; // prettier-ignore
    for (let i = 0; i < 3; i++) ((Q[i] = V.x[i]), (Q[4 + i] = V.y[i]), (Q[8 + i] = V.z[i]), (Q[12 + i] = f.tool2.at[i] = V.p[i]));
    f.tool2.room = f.p.room;
  }
  if (!f.tip) return;
  const T = f.tip.mat,
    k = f.charge,
    side = f.K.gun ? 0.041 : f.K.tool === "bar" ? 0.02 : 0;
  f.tip.hidden = k < 0.03 || f.K.gun; // (a gun has its fire: 49b)
  T[0] = T[5] = T[10] = k * (1 + 0.12 * Math.sin(FOES.t * 40));
  for (let i = 0; i < 3; i++) T[12 + i] = f.tip.at[i] = W.p[i] + W.x[i] * (f.tool.reach + 0.03) + W.y[i] * side;
}
// ---- ways through the place: a grid of half metres, and the shortest way over it ----
const NAV_S = 0.4;
// the solid boxes of the rooms round a point (the grid of 04), for asking without making lists
const stillAt = (x, z) => SOLID.still.get(Math.floor(x / SOLID.cell) * 4096 + Math.floor(z / SOLID.cell));
// can someone stand at (x, z) on the deck: floor under, nothing at knee to head height within r
function standAt(x, z, r) {
  // (a place with a lower floor says so: `deep` gives how far down it is there, and how much its floor may go up and down round you)
  const d = PLACE.deep && PLACE.deep(x, z), y = d ? d[0] : 0, step = d ? d[1] : 0.14; // prettier-ignore
  let floor = false;
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++) {
      const L = stillAt(x + i * r, z + j * r);
      if (!L) continue;
      for (const s of L) {
        if (!i && !j && s[4] > y - 0.06 && s[4] < y + 0.06 && x > s[0] - 0.02 && x < s[3] + 0.02 && z > s[2] - 0.02 && z < s[5] + 0.02)
          floor = true;
        if (s[4] > y + step && s[1] < y + 1.7 && len2(x - clamp(x, s[0], s[3]), z - clamp(z, s[2], s[5])) < r) return false;
      }
    }
  return floor;
}
// the grid of the place you are in: made with the place (17), or now
function navBuild() {
  const N = PLACE.navDone, b = PLACE.nav || PLACE.rooms[0].bounds; // prettier-ignore
  PLACE.navDone = null;
  FOES.nav = N && N.x === b[0] && N.z === b[1] && N.w === Math.floor((b[2] - b[0]) / NAV_S) && N.h === Math.floor((b[3] - b[1]) / NAV_S) ? N : runAll(navSteps());
}
function* navSteps() {
  const b = PLACE.nav || PLACE.rooms[0].bounds, // (a place of many rooms says where they may walk: nav: [x0, z0, x1, z1])
    w = Math.floor((b[2] - b[0]) / NAV_S),
    h = Math.floor((b[3] - b[1]) / NAV_S),
    N = { x: b[0], z: b[1], w, h, ok: new Uint8Array(w * h), far: new Int16Array(w * h), q: new Int32Array(w * h) };
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      if (!((j * w + i) % 300)) yield;
      N.ok[j * w + i] = standAt(b[0] + (i + 0.5) * NAV_S, b[1] + (j + 0.5) * NAV_S, 0.3) ? 1 : 0;
    }
  return N;
}
// something there broke: look again where one can stand, from (x0, z0) to (x1, z1)
function navAgain(x0, z0, x1, z1) {
  const N = FOES.nav;
  if (!N) return;
  const at = (v, o, n) => clamp(Math.floor((v - o) / NAV_S), 0, n - 1);
  for (let j = at(z0, N.z, N.h); j <= at(z1, N.z, N.h); j++)
    for (let i = at(x0, N.x, N.w); i <= at(x1, N.x, N.w); i++)
      N.ok[j * N.w + i] = standAt(N.x + (i + 0.5) * NAV_S, N.z + (j + 0.5) * NAV_S, 0.3) ? 1 : 0;
}
function navCell(x, z) {
  const N = FOES.nav,
    i = clamp(Math.floor((x - N.x) / NAV_S), 0, N.w - 1),
    j = clamp(Math.floor((z - N.z) / NAV_S), 0, N.h - 1),
    c = j * N.w + i;
  if (N.ok[c]) return c;
  for (let r = 1; r < 4; r++)
    for (let a = -r; a <= r; a++)
      for (let b = -r; b <= r; b++) {
        const u = i + a,
          v = j + b;
        if (u >= 0 && v >= 0 && u < N.w && v < N.h && N.ok[v * N.w + u]) return v * N.w + u;
      }
  return -1;
}
const NAV_X = [1, -1, 0, 0, 1, 1, -1, -1],
  NAV_Z = [0, 0, 1, -1, 1, -1, 1, -1];
// the way for f to (x, z), into f.way; false if there is none
function navWay(f, x, z) {
  const N = FOES.nav,
    from = navCell(x, z),
    to = navCell(f.p.x, f.p.z);
  f.ways = f.wayI = 0;
  if (from < 0 || to < 0) return false;
  N.far.fill(-1);
  N.far[from] = 0;
  N.q[0] = from;
  let a = 0,
    b = 1;
  while (a < b && N.far[to] < 0) {
    const c = N.q[a++],
      i = c % N.w,
      j = (c / N.w) | 0;
    for (let k = 0; k < 4; k++) {
      const u = i + NAV_X[k],
        v = j + NAV_Z[k],
        n = v * N.w + u;
      if (u < 0 || v < 0 || u >= N.w || v >= N.h || !N.ok[n] || N.far[n] >= 0) continue;
      N.far[n] = N.far[c] + 1;
      N.q[b++] = n;
    }
  }
  if (N.far[to] < 0) return false;
  let c = to;
  while (c !== from && f.ways < 63) {
    const i = c % N.w,
      j = (c / N.w) | 0;
    let best = -1,
      far = N.far[c];
    for (let k = 7; k >= 0; k--) {
      const u = i + NAV_X[k],
        v = j + NAV_Z[k];
      if (u < 0 || v < 0 || u >= N.w || v >= N.h) continue;
      const n = v * N.w + u;
      if (N.far[n] < 0 || N.far[n] >= far) continue;
      if (k > 3 && (!N.ok[j * N.w + u] || !N.ok[v * N.w + i])) continue; // (no cutting corners)
      far = N.far[n];
      best = n;
    }
    if (best < 0) break;
    c = best;
    f.way[f.ways * 2] = N.x + ((c % N.w) + 0.5) * NAV_S;
    f.way[f.ways++ * 2 + 1] = N.z + (((c / N.w) | 0) + 0.5) * NAV_S;
  }
  return f.ways > 0;
}
// is the straight way free to walk
function navLine(ax, az, bx, bz) {
  const N = FOES.nav,
    d = len2(bx - ax, bz - az),
    n = Math.ceil(d / 0.2);
  for (let i = 1; i <= n; i++) {
    const x = Math.floor((lerp(ax, bx, i / n) - N.x) / NAV_S),
      z = Math.floor((lerp(az, bz, i / n) - N.z) / NAV_S);
    if (x < 0 || z < 0 || x >= N.w || z >= N.h || !N.ok[z * N.w + x]) return false;
  }
  return true;
}
// can (x, y, z) see your chest (or your head)
const LOOK_O = v3(),
  LOOK_D = v3();
function seesYou(x, y, z) {
  vset(LOOK_O, x, y, z);
  const top = BODY.y + lerp(1.55, 0.95, BODY.low);
  vset(LOOK_D, BODY.x - x, top - y, BODY.z - z);
  const d = len3(LOOK_D[0], LOOK_D[1], LOOK_D[2]) || 1;
  vunit(LOOK_D);
  return stillRay(LOOK_O, LOOK_D, d) >= d - 0.05;
}
// a ray through the room's own boxes only (no movers): how far it goes. Walks the grid of 04, makes nothing
function stillRay(o, d, max) {
  const S = SOLID,
    k = S.cell,
    mark = ++S.mark;
  let best = max;
  const step = k * 0.45;
  for (let t = 0; t <= best + step; t += step) {
    const L = stillAt(o[0] + d[0] * Math.min(t, max), o[2] + d[2] * Math.min(t, max));
    if (!L) continue;
    for (let sI = 0, sL = L; sI < sL.length; sI++) {
      const s = sL[sI];
      if (s[6] === mark) continue;
      s[6] = mark;
      let a = 0,
        b = best;
      for (let i = 0; i < 3 && a < b; i++) {
        const v = Math.abs(d[i]) < 1e-7 ? 1e-7 : d[i],
          p = (s[i] - o[i]) / v,
          q = (s[i + 3] - o[i]) / v;
        a = Math.max(a, Math.min(p, q));
        b = Math.min(b, Math.max(p, q));
      }
      if (a < b) best = a;
    }
  }
  return best;
}
// ---- the clock of all of them ----
function foesTick(dt) {
  FOES.t += dt;
  FOES.live = 0;
  FOES.turn = Math.max(0, FOES.turn - dt);
  for (let sI = 0, sL = FIGHT.signs; sI < sL.length; sI++) {
    const s = sL[sI];
    s.k = Math.max(0, s.k - dt * 5);
  }
  let tip = null;
  for (let fI = 0, fL = FOES.list; fI < fL.length; fI++) {
    const f = fL[fI];
    if (f.off) continue;
    if (f.plate && (f.shieldFall || !f.dead)) f.shieldFall && platePlace(f, dt);
    if (f.dead) {
      if (f.K.fly) {
        droneFall(f, dt);
        continue;
      }
      ragStep(f, dt);
      if (f.ball > 0) foeBallTick(f, dt);
      continue;
    }
    FOES.live++;
    const q = impactLag(f, ARMS.zones.length ? dt * armsPace(f.p.x, 1.1, f.p.z, 0.3) : dt); // (the Still, 43; a hit, 46)
    f.K.fly ? droneStep(f, q) : foeStep(f, q);
    if (f.charge > 0.03 && (!tip || f.charge > tip.charge)) tip = f;
  }
  FOES.tip.on = tip ? tip.charge * 0.9 : Math.max(0, FOES.tip.on - dt * 6);
  if (tip) vset(FOES.tip.at, tip.tip.mat[12], tip.tip.mat[13], tip.tip.mat[14]);
  foeShotsTick(dt);
  wavesTick(dt);
  FIGHT.won =
    FOES.list.length && !FOES.live && !FIGHT.down && (FOES.noWaves || !PLACE.waves || FOES.wave >= PLACE.waves.length)
      ? (FIGHT.won || 0) + dt
      : 0;
}
const foeRand = (a, b) => a + Math.random() * (b - a);
// how many are striking or shooting now
function foesBusy() {
  let n = 0;
  for (const f of FOES.list) if (!f.dead && !f.K.blink && (f.state === "attack" || (f.hip && f.state === "go"))) n++;
  return n;
}
// may f begin now? How many at once, and how soon after each other, is the squad's rhythm (49). Whoever takes long aim from far off does not take a turn away
const foesMay = f => (f.K.blink || foesBusy() < SQ.at) && (FOES.turn <= 0 || (f.fresh && FOES.turn < 0.3));
const foeTurns = (f, t) => (f.K.blink || (FOES.turn = t * SQ.gap), (f.fresh = false));
function foeWake(f, call = true) {
  if (f.awake || f.dead || f.state === "held") return; // (who you hold stays held, whoever calls)
  f.awake = true;
  f.seen = 1;
  f.wary = true;
  f.lost = 0;
  f.lx = BODY.x;
  f.lz = BODY.z;
  f.alarm = 0.9; // (the mark over their head flares)
  f.state = "think";
  f.t = 0;
  f.wait = 0.25 + Math.random() * 0.5;
  f.fresh = true; // (his first answer comes at once, from where he stands)
  if (call) {
    sfx("foeCall", f.p.pos, 0.9);
    for (const g of FOES.list) if (g !== f && len2(g.p.x - f.p.x, g.p.z - f.p.z) < (PLACE.shout || 14)) foeWake(g, false);
  }
}
// a loud thing at (x, z), heard as far as `far`
function foesHear(x, z, far) {
  for (const f of FOES.list) {
    if (f.dead || f.state === "held" || len2(f.p.x - x, f.p.z - z) > far) continue;
    if (f.awake) ((f.lx = x), (f.lz = z), squadHeard(f, x, z));
    else if (f.see || len2(f.p.x - x, f.p.z - z) < far * 0.55) foeWake(f, false);
    else foeHears(f, x, z, 0.8);
  }
}
function foeStep(f, dt) {
  const p = f.p,
    K = f.K,
    dx = BODY.x - p.x,
    dz = BODY.z - p.z,
    d = len2(dx, dz),
    to = Math.atan2(dz, dx);
  f.t += dt;
  f.hurt = Math.max(0, f.hurt - dt * 0.9);
  if ((f.seeT -= dt) <= 0) {
    f.seeT = 0.12;
    f.line = !(f.blind > 0) && d < 26 && seesYou(p.x, (p.base || 0) + 1.62 * p.k, p.z);
    f.see = f.line && d < 24 && !bodyHidden(p.x, p.z) && squadSpots(f, d, to, 0.12);
  }
  if (f.state === "held") return heldStep(f, dt);
  if (f.ball > 0) foeBallTick(f, dt);
  let vx = 0,
    vz = 0,
    walk = false,
    twist = 0,
    lean = 0,
    aim = 0,
    face = p.face;
  if (FIGHT.down) ((f.state = "idle"), (f.awake = false), (f.charge = 0), (f.blow = null));
  if (!f.awake) {
    // calm, or wondering, or looking for you (23)
    face = foeCalm(f, dt, d, to);
    walk = f.walk;
  } else {
    if (f.see) ((f.lost = 0), (f.lx = BODY.x), (f.lz = BODY.z));
    else if ((f.lost += dt) > 3.6 && f.state !== "attack" && f.state !== "stagger" && !FIGHT.down && squadGives(f)) foeLose(f);
    const toLast = f.see ? to : Math.atan2(f.lz - p.z, f.lx - p.x);
    p.look_ = f.see ? "you" : vset(f.look, f.lx, 1.3, f.lz);
    face = toLast;
    walk = f.state === "go";
    if (f.state === "stagger") {
      if (f.t > f.wait) ((f.state = "think"), (f.t = 0), (f.wait = 0.25));
    } else if (K.gun) {
      const s = gunnerStep(f, dt, d);
      aim = s;
    } else {
      haulerStep(f, dt, d);
      if (f.blow) ((face = f.lock), (twist = gunKeys(f.blow.keys, f.t, 6)), (lean = gunKeys(f.blow.keys, f.t, 7)));
    }
  }
  {
    // along the way they chose
    if (walk && f.ways) {
      while (
        f.wayI < f.ways - 1 &&
        (len2(f.way[f.wayI * 2] - p.x, f.way[f.wayI * 2 + 1] - p.z) < 0.25 ||
          navLine(p.x, p.z, f.way[f.wayI * 2 + 2], f.way[f.wayI * 2 + 3]))
      )
        f.wayI++;
      const x = f.way[f.wayI * 2] - p.x,
        z = f.way[f.wayI * 2 + 1] - p.z,
        l = len2(x, z);
      if (l < 0.2 && f.wayI >= f.ways - 1) f.ways = 0;
      else {
        let v = f.awake ? f.fast || K.pace : f.slowly || 1.05;
        if (f.wayI >= f.ways - 1 && (K.gun || !f.awake)) v = foeArrive(v, l);
        vx = (x / l) * v;
        vz = (z / l) * v;
        if (!f.awake || (!f.see && d > 4)) face = Math.atan2(z, x);
      }
    }
  }
  // out of each other's way, and out of yours
  for (let gI = 0, gL = FOES.list; gI < gL.length; gI++) {
    const g = gL[gI];
    if (g === f || g.dead || g.state === "held") continue;
    const x = p.x - g.p.x,
      z = p.z - g.p.z,
      l = len2(x, z) || 1;
    // (straight off, and a little round each other, so that a wall at his back does not hold him there)
    if (l < 1.1) ((vx += ((x - z * 0.5) / l) * (1.1 - l) * 2.4), (vz += ((z + x * 0.5) / l) * (1.1 - l) * 2.4));
  }
  foeSteer(f, dt, vx, vz); // (67)
  if (f.kickX || f.kickZ)
    ((f.kickX *= Math.exp(-7 * dt)), (f.kickZ *= Math.exp(-7 * dt)), len2(f.kickX, f.kickZ) < 0.15 && (f.kickX = f.kickZ = 0));
  // walls stop them, one way at a time, and no one is pushed over the edge
  const nx = p.x + f.vx * dt,
    nz = p.z + f.vz * dt;
  if (navOk(nx, p.z)) p.x = nx;
  else f.vx = 0;
  if (navOk(p.x, nz)) p.z = nz;
  else f.vz = 0;
  const v = len2(f.vx, f.vz);
  p.v = v;
  p.path = v > 0.12 ? f.goal : null;
  if (p.path) ((f.goal[0][0] = p.x + (f.vx / v) * 3), (f.goal[0][1] = p.z + (f.vz / v) * 3));
  p.leg = 0;
  p.face = face;
  foeOff(f, dt);
  foeTurn(f, dt, face);
  if (PLACE.deep) p.base = fightFloor(p.x, p.z);
  vset(p.pos, p.x, p.base || 0, p.z);
  if (f.K.leap) foeLeaps(f, dt); // (67)
  stepFeet(p, dt, v ? f.vx / v : 0, v ? f.vz / v : 0);
  f.aim += (aim - f.aim) * (1 - Math.exp(-9 * dt));
  foeTrunk(f, dt, face, twist, lean, f.aim);
  if (K.gun) (foeTuck(f, dt), foeLoads(f, dt));
  f.ff[FF.hitN] *= Math.exp(-14 * dt);
  personPose(p, dt);
  if (f.plate && !f.shieldFall) platePlace(f, dt);
  toolWrite(f);
  f.body.at[0] = p.x;
  f.body.at[2] = p.z;
}
function navOk(x, z) {
  const N = FOES.nav,
    i = Math.floor((x - N.x) / NAV_S),
    j = Math.floor((z - N.z) / NAV_S);
  return i >= 0 && j >= 0 && i < N.w && j < N.h && N.ok[j * N.w + i] > 0;
}
// where a shot or blow aims: you, a little behind where you are going (so a change of direction beats it)
function foeAim(f, dt, quick) {
  const k = 1 - Math.exp(-quick * dt);
  if (!f.see) return void ((f.tx += (f.lx - f.tx) * k), (f.tz += (f.lz - f.tz) * k)); // (they shoot where they last saw you)
  f.tx += (BODY.x - f.tx) * k;
  f.ty += (BODY.y + lerp(1.2, 0.75, BODY.low) - f.ty) * k;
  f.tz += (BODY.z - f.tz) * k;
}
// you can't see f: a mark at the edge of the picture on its side
function foeSign(f, k, blow) {
  const a = turnTo(BODY.yaw, Math.atan2(f.p.z - BODY.z, f.p.x - BODY.x));
  if (Math.abs(a) < 0.72) return false;
  let s = FIGHT.signs[0];
  for (const q of FIGHT.signs) if (q.f === f || q.k < s.k) s = q;
  s.f = f;
  s.a = a;
  s.k = Math.max(s.k, k);
  s.blow = blow;
  return true;
}
// a shooter's choices. Says how far the weapon is up
// what is due of S, `since` seconds after the first shot of it
function foeFires(f, S, since) {
  for (; f.told < S.shots.length && since >= S.shots[f.told].t; f.told++) {
    const s = S.shots[f.told];
    foeSign(f, 1, false); // (every round from outside your view has its mark on that side)
    if (!f.told || S.shots[f.told - 1].t !== s.t)
      (sfx(S.sound, f.p.pos, 1), (f.charge = 0.9 + Math.random() * 0.4), foeKick(f, s.v < 45 ? 2 : s.hurt > 1 ? 2.6 : 1));
    foeShotNew(f, s);
  }
}
// on his way from one place to the next he shoots too, not as well. Says if his gun is up
function hipFires(f, dt, d) {
  if (f.hip) {
    foeSign(f, 1, false);
    if ((f.hipAt += dt) > 0.35) foeFires(f, f.hip, f.hipAt - 0.35);
    if (f.told >= f.hip.shots.length) ((f.hip = null), (f.hipT = foeRand(0.9, 2)));
    return true;
  }
  f.hipT = (f.hipT ?? Math.random()) - dt;
  if (f.hipT > 0 || !f.see || d > 15 || f.K.tool === "gate" || f.K.hip === false || !foesMay(f)) return false;
  Object.assign(f, { hip: Math.random() < 0.5 ? SHAPES.burst : SHAPES.pair, hipAt: foeSign(f, 1, false) ? -0.2 : 0, told: 0 }); // (out of your sight: a longer sign)
  if (f.K.tool === "maul") f.hip = SHAPES.rake;
  if (f.K.hip) f.hip = SHAPES[f.K.hip];
  foeTurns(f, 0.4);
  sfx("gunUp", f.p.pos, 1);
  return true;
}
function gunnerStep(f, dt, d) {
  const p = f.p,
    K = f.K;
  if (f.truce > FOES.t && !GREAT.broken[PLACE.id]) return ((f.state = "think"), (f.hip = null), 0.2); // (Enough, 24)
  if (f.state === "attack") {
    const S = f.shape,
      wind = S.wind * f.slow;
    if (f.t < wind) {
      // the sign: the gun comes up and looks at you, a small light at its mouth
      f.charge = 0.14;
      foeAim(f, dt, 9);
      foeSign(f, 1, false);
    } else {
      foeAim(f, dt, 6);
      f.charge = Math.max(0, f.charge - dt * 16);
      foeFires(f, S, f.t - wind);
      if (f.told >= S.shots.length && f.t > wind + S.shots[S.shots.length - 1].t + 0.25) ((f.state = "think"), (f.t = 0), (f.charge = 0), (f.wait = foeRand(...K.rest)), (f.moved = !!f.cover && (f.stays = (f.stays || 0) + 1) < SQN.stay), foeEmpties(f)); // prettier-ignore
    }
    return 1;
  }
  f.charge = Math.max(0, f.charge - dt * 16);
  foeAim(f, dt, 7);
  const hip = f.state === "go" && hipFires(f, dt, d);
  if (!hip) f.hip = null;
  if (f.state === "go" && (!f.ways || f.t > (f.job === "flank" ? 8 : 4)))
    ((f.state = "think"), (f.t = 0), (f.wait = Math.min(f.wait, 0.3)), (f.beat = foeRand(0.15, 0.5)));
  if (f.state === "think") {
    f.wait -= dt * FEELN.wait;
    if (f.see && !f.moved && d < 6.5 && GUN.id === "torch") squadSay(f, "keepoff"); // (nobody stays near a torch)
    // (the first thing a gun does is answer; those who get no turn go for cover, and who aims long begins from there)
    const opens = f.fresh && f.see && d < Math.min(17, K.far + 4) && f.t < 1.1 && (!K.blink || d > 8);
    if (!f.moved && f.t > (f.beat || 0.12) && !opens) {
      f.beat = foeRand(0.1, 0.35); // (he stands for a moment before he goes again, each his own time)
      // somewhere else, from where you can be seen
      f.moved = true;
      f.cover = f.spot = null;
      if (squadPlace(f)) return ((f.state = "go"), (f.t = 0), (f.fast = K.pace * (d > K.far + 3 ? 1.45 : f.job === "flank" ? 1.25 : 1)), 0.35); // (49)
      let best = -9,
        bx = 0,
        bz = 0;
      const N = FOES.nav;
      for (let i = 0; i < 9; i++) {
        const a = Math.random() * 6.283,
          r = foeRand(K.near, K.far),
          x = f.lx + Math.cos(a) * r,
          z = f.lz + Math.sin(a) * r;
        if (!navOk(x, z)) continue;
        const go = len2(x - p.x, z - p.z),
          s = (seesYou(x, fightFloor(x, z) + 1.5, z) ? 5 : 0) - Math.abs(go - 3.2) * 0.8 + Math.random();
        if (s > best) ((best = s), (bx = x), (bz = z));
      }
      if (best > -9 && N && navWay(f, bx, bz)) return ((f.state = "go"), (f.t = 0), 0.35);
    }
    if (f.wait <= 0 && ((f.see && d < 17) || (!f.see && squadPins(f))) && foesMay(f)) {
      f.state = "attack";
      f.t = 0;
      f.told = 0;
      f.shape = SHAPES[K.shapes[f.shape0++ % K.shapes.length]];
      foeTurns(f, 0.55);
      f.slow = foeSign(f, 0.5, false) ? 1.45 : 1; // (out of your sight: a longer sign)
      f.charge = 0.14;
      sfx("gunUp", p.pos, 1);
    } else if (f.wait <= 0 && (!f.see || d >= 17)) ((f.moved = false), (f.stays = 0), (f.wait = 0.6)); // (not in sight, or too far: somewhere else)
  }
  return hip ? 1 : 0.45;
}
// the one with the bar
function haulerStep(f, dt, d) {
  const p = f.p,
    K = f.K;
  if (f.state === "attack") {
    const B = f.blow;
    f.open = f.t > (B.run && f.shield ? B.wind : B.hit + 0.08); // (who runs at you has his plate aside: shoot him as he comes)
    f.charge = f.t < B.hit ? 1.5 * smooth(clamp(f.t / B.wind, 0, 1)) : Math.max(0, f.charge - dt * 5);
    if (f.t < B.hit) foeSign(f, 1, true);
    // it steps into the blow; the one with the knives leaps, from where he crossed them
    if (B.leap && f.t > B.wind && f.t < B.hit) {
      if (!f.sprung) ((f.sprung = true), (f.leapV = clamp((d - 0.9) / (B.hit - B.wind), 2, 13)), sfx("swing", p.pos, 0.8));
      f.vx = Math.cos(f.lock) * f.leapV;
      f.vz = Math.sin(f.lock) * f.leapV;
    } else if (B.run) {
      // straight on, faster with every step, until he is there
      if (f.t > B.wind - 0.1 && f.t < B.hit) {
        const v = B.run * smooth(clamp((f.t - B.wind + 0.1) / 0.24, 0, 1));
        f.vx = Math.cos(f.lock) * v;
        f.vz = Math.sin(f.lock) * v;
        if (d < 1.4) f.t = Math.max(f.t, B.hit - 0.12);
      }
    } else if (f.t > B.wind - 0.1 && f.t < B.hit && d > 1.3) ((f.vx = Math.cos(f.lock) * 2.2), (f.vz = Math.sin(f.lock) * 2.2));
    if (f.t < B.wind * 0.8) f.lock += clamp(turnTo(f.lock, Math.atan2(BODY.z - p.z, BODY.x - p.x)), -2.6 * dt, 2.6 * dt);
    if (!f.swung && f.t > B.wind) ((f.swung = true), sfx("swing", p.pos, 1));
    if (!f.hitDone && f.t >= B.hit) {
      f.hitDone = f.sprung = true;
      if (d < K.reach + 0.5 && armsParry(f)) return;
      const off = Math.abs(turnTo(f.lock, Math.atan2(BODY.z - p.z, BODY.x - p.x))),
        high = BODY.y - (p.base || 0), top = high + lerp(1.7, 1.12, BODY.low); // prettier-ignore
      if (B.ring) {
        sfx("slam", p.pos, 1);
        MOVE.dipV -= clamp(1.4 - d * 0.2, 0, 1);
        const x = p.x + Math.cos(f.lock) * 1.55,
          z = p.z + Math.sin(f.lock) * 1.55;
        for (let i = 0; i < 9; i++) fxSpark(x, 0.05, z, 0, 2.2, 0, 5, 0.4);
        const n = B.n || 13; // (how many shots the slam throws along the deck, and how far apart)
        for (let i = 0; i < n; i++) foeShot(x, 0.2, z, f.lock + (i - (n - 1) / 2) * (B.gap || 0.2), 5.2, 0.2);
        if (off * d < 0.55 && off < 1 && d < K.reach) fightHurt(2, p.pos);
      } else if (!B.cast && d < K.reach && off < 1.35 && top > B.over && high < 1.3 && high > -1.3) {
        if (fightHurt(B.one || (B.sort === "zap" ? 1 : 2), p.pos))
          (moveShove(Math.cos(f.lock) * 4, 1.8, Math.sin(f.lock) * 4),
            B.sort === "zap" && (sfx("zap", null, 0.8), (FIGHT.breath = Math.max(0, FIGHT.breath - 1))));
      }
    }
    // a blow that flings hot shots off the bar's head, in the shape B.cast
    if (B.cast) {
      foeAim(f, dt, 8);
      while (f.told < B.cast.shots.length && f.t - B.hit >= B.cast.shots[f.told].t) {
        const s = B.cast.shots[f.told];
        if (!f.told || B.cast.shots[f.told - 1].t !== s.t) sfx("spit", p.pos, 1);
        f.told++;
        foeShotNew(f, s);
      }
    }
    if (f.t >= B.end) ((f.state = "think"), (f.t = 0), (f.blow = null), (f.open = false), (f.wait = foeRand(...K.rest)));
    return;
  }
  f.charge = 0;
  if (f.state === "think" && (f.wait -= dt * FEELN.wait) <= 0) ((f.state = "go"), (f.t = 9));
  if (f.state !== "go") return;
  if (d < (K.leap || 1.95) && f.see && (!K.leap || navLine(p.x, p.z, BODY.x, BODY.z))) {
    if (foesMay(f)) {
      Object.assign(f, {
        state: "attack",
        t: 0,
        blow: BLOWS[K.blows[f.blowN++ % K.blows.length]],
        hitDone: false,
        swung: false,
        sprung: false,
        lock: p.yaw,
        open: false,
      });
      foeTurns(f, 0.4);
      if (K.leap) sfx("knives", p.pos, 1);
      sfx("heave", p.pos, 1);
    }
    f.ways = 0;
    return;
  }
  // from a few steps off, with nothing between you: at you
  if (K.ram && f.see && d > K.ram[0] && d < K.ram[1] && (f.ramT = (f.ramT ?? foeRand(0.2, 1)) - dt) <= 0 && foesMay(f) && navLine(p.x, p.z, BODY.x, BODY.z)) {
    Object.assign(f, { state: "attack", t: 0, blow: BLOWS[K.rams], ramT: foeRand(2.6, 4.4), hitDone: false, swung: false, sprung: false, lock: p.yaw, open: false, ways: 0 }); // prettier-ignore
    foeTurns(f, 0.4);
    sfx("heave", p.pos, 1);
    sfx("charge", p.pos, 1);
    return;
  }
  // from further off: only who has such a blow (K.casts)
  if (K.casts && f.see && d > 3 && d < 12 && (f.castT = (f.castT ?? 1) - dt) <= 0 && foesMay(f)) {
    Object.assign(f, { state: "attack", t: 0, blow: BLOWS[K.casts[f.castN = ((f.castN ?? -1) + 1) % K.casts.length]], told: 0, castT: foeRand(2.2, 3.4), hitDone: false, swung: false, lock: p.yaw, open: false, ways: 0 }); // prettier-ignore
    f.tx = BODY.x;
    f.tz = BODY.z;
    foeTurns(f, 0.4);
    sfx("heave", p.pos, 1);
    sfx("charge", p.pos, 1);
    return;
  }
  f.fast = d > 4 ? K.rush : K.pace;
  if ((f.stepT -= dt) <= 0) ((f.stepT = 0.35), navWay(f, ...squadGoal(f)));
}
// ---- their shots ----
function foeShotNew(f, s) {
  if (s.round) return roundNew(f, s); // (49b)
  const M = f.tip.mat,
    a = Math.atan2(f.tz - M[14], f.tx - M[12]) + s.a,
    d = len2(f.tz - M[14], f.tx - M[12]);
  foeShot(
    M[12],
    M[13],
    M[14],
    a,
    s.v * 1.7,
    s.h === "you" ? null : s.h,
    s.h === "you" ? ((f.ty - M[13]) / Math.max(d, 1)) * s.v * 1.7 : 0,
  ); // (hot scrap off a blow)
}
// a shot from (x, y, z), the way a, v metres a second; h: the height it goes to and stays at, or null: straight on, rising vy a second
function foeShot(x, y, z, a, v, h, vy = 0) {
  const s = FOES.shots[(FOES.si = (FOES.si + 1) % FOES.shots.length)];
  s.on = true;
  s.x = x;
  s.y = y;
  s.z = z;
  s.vx = Math.cos(a) * v;
  s.vz = Math.sin(a) * v;
  s.h = h ?? -1;
  s.vy = vy;
  s.t = 0;
  s.mine = s.by = s.ate = s.round = s.feud = false;
  s.hurt = 1;
  s.lost = 0;
  return s;
}
function foeShotEnd(s, spark) {
  s.on = false;
  if (spark && s.round) {
    // (a round of theirs bites into what you stand behind)
    vset(FA, s.vx, s.vy, s.vz);
    vunit(FA);
    vset(FB, s.x, s.y, s.z);
    const d = useRay(FB, FA, 0.5);
    if (d < 0.49) return (vadd(FB, FB, FA, d), impactWall(FB, FA, 0.6));
  }
  if (spark) for (let i = 0; i < 3; i++) fxSpark(s.x, s.y, s.z, -s.vx * 0.2, 0.7, -s.vz * 0.2, 2.6, 0.25);
}
// one shot goes on, and meets what is in its way. SHOT_BY: for how many seconds, and how high the top of you is (in a row, or both go on the heap)
const SHOT_BY = new Float64Array(2);
function foeShotStep(s) {
  const b = BODY,
    step = SHOT_BY[0],
    top = SHOT_BY[1],
    dt = ARMS.zones.length ? step * armsPace(s.x, s.y, s.z) : step; // (the Still, 43)
  s.t += dt;
  s.x += s.vx * dt;
  s.z += s.vz * dt;
  s.y += s.h >= 0 ? (s.h - s.y) * Math.min(1, 7 * dt) : s.vy * dt;
  if (s.lost > 0) s.lost -= dt;
  const L = stillAt(s.x, s.z);
  let hit = s.t > 5 || !L || s.y < fightFloor(s.x, s.z) + 0.03;
  if (L) for (const q of L) if (s.x > q[0] - 0.03 && s.x < q[3] + 0.03 && s.z > q[2] - 0.03 && s.z < q[5] + 0.03 && s.y > q[1] - 0.03 && s.y < q[4] + 0.03 && s.t > (s.round ? 0.004 : 0.03)) ((hit = true), (s.x -= s.vx * dt), (s.z -= s.vz * dt)); // prettier-ignore
  if (hit) return foeShotEnd(s, s.t < 5);
  const x = s.x - b.x, z = s.z - b.z, d2 = x * x + z * z; // prettier-ignore
  if (s.mine || GRAB.f || s.lost > 0) {
    const f = shotMeets(s);
    if (f) {
      foeShotEnd(s, true);
      vset(FA, s.vx, 0, s.vz);
      vunit(FA);
      vset(FB, s.x, s.y, s.z);
      if (f === GRAB.f) heldHit(f, FA, FB);
      else (foeHurt(f, 2, FA, FB, false), !f.dead && !s.round && foeStagger(f, FA, 1.8));
      return;
    }
  }
  if (!s.mine && d2 < 0.0529 && s.y > b.y + 0.02 && s.y < top && !bodySafe()) {
    vset(FA, s.x - s.vx, s.y, s.z - s.vz);
    if (armsBat(s) || shotStopped(s)) return; // (the Breaker's right button; what stops a shot before it is in you: 61)
    if (fightHurt(s.hurt, FA)) {
      if (s.round) FIGHT.mercy = 0.07; // (a burst is a burst)
      return foeShotEnd(s, true);
    }
  }
  // one that goes by your ear
  if (!s.by && d2 < (s.round ? 1.1 : 0.5) && x * s.vx + z * s.vz > 0)
    ((s.by = true), s.round ? roundBy(s) : sfx("by", [s.x, s.y, s.z], 0.8));
  if (d2 > 1.2 && !s.round) s.by = false;
}
function foeShotsTick(step) {
  const b = BODY,
    top = bodyTop() - 0.06;
  let near = null,
    dn = 1e9;
  for (let sI = 0, sL = FOES.shots; sI < sL.length; sI++) {
    const s = sL[sI];
    if (!s.on) continue;
    // (a fast one goes in steps of a hand's width, so that nothing is thin enough to slip through)
    const n = s.round ? Math.max(1, Math.ceil((len3(s.vx, s.vy, s.vz) * step) / 0.15)) : 1;
    SHOT_BY[0] = step / n;
    SHOT_BY[1] = top;
    for (let i = 0; i < n && s.on; i++) foeShotStep(s);
    if (!s.on || s.round) continue;
    const d2 = (s.x - b.x) ** 2 + (s.z - b.z) ** 2;
    if (d2 < dn) ((dn = d2), (near = s));
  }
  const G = FOES.glow;
  G.on += ((near ? 1 : 0) - G.on) * Math.min(1, 12 * step);
  if (near)
    for (let i = 0; i < 3; i++)
      G.at[i] += ((i === 0 ? near.x : i === 1 ? near.y + 0.2 : near.z) - G.at[i]) * (G.on < 0.1 ? 1 : Math.min(1, 25 * step));
}
// will something pass within `gap` of you in the next `soon` seconds? (a dodge now is a dodge at the last instant)
function dangerSoon(gap, soon) {
  const b = BODY;
  for (const s of FOES.shots) {
    if (!s.on || s.mine) continue;
    const x = b.x - s.x,
      z = b.z - s.z,
      v2 = s.vx * s.vx + s.vz * s.vz,
      t = (x * s.vx + z * s.vz) / v2;
    if (t < 0 || t > soon + gap / Math.sqrt(v2)) continue;
    if (len2(x - s.vx * t, z - s.vz * t) < (s.round ? 0.3 : gap) && s.y < bodyTop() + 0.2) return true;
  }
  for (const f of FOES.list)
    if (!f.dead && f.blow && !f.hitDone && f.blow.hit - f.t < soon + 0.06 && len2(f.p.x - b.x, f.p.z - b.z) < f.K.reach + 0.3)
      return true;
  return false;
}
// ---- hitting them ----
const HIT = { foe: null, d: 0, head: false },
  HEAD = v3(),
  NECKP = v3();
// where the ray o + d t (t up to max) passes the line a-b nearer than r: t, or -1
function rayLine(o, d, max, a, b, r) {
  const ux = b[0] - a[0],
    uy = b[1] - a[1],
    uz = b[2] - a[2],
    wx = o[0] - a[0],
    wy = o[1] - a[1],
    wz = o[2] - a[2], // prettier-ignore
    B = d[0] * ux + d[1] * uy + d[2] * uz,
    C = ux * ux + uy * uy + uz * uz,
    D = d[0] * wx + d[1] * wy + d[2] * wz,
    E = ux * wx + uy * wy + uz * wz,
    q = C - B * B,
    s = clamp(q < 1e-7 ? E / (C || 1) : (E - B * D) / q, 0, 1),
    t = clamp(s * B - D, 0, max),
    x = wx + d[0] * t - ux * s,
    y = wy + d[1] * t - uy * s,
    z = wz + d[2] * t - uz * s, // prettier-ignore
    m = x * x + y * y + z * z;
  return m > r * r || t <= 0 || t >= max ? -1 : Math.max(0, t - Math.sqrt(r * r - m) * 0.8);
}
// the first of them on a ray; the same object every time, or null
function foesRay(o, d, max, but) {
  HIT.foe = null;
  HIT.d = max;
  for (const f of FOES.list) {
    if (f.dead || f.off || f.state === "held" || (but && but.includes(f))) continue;
    const p = f.p,
      k = p.k,
      x = p.x - o[0],
      z = p.z - o[2],
      t = x * d[0] + z * d[2];
    if (t < -1 || t > max + 1) continue;
    toWorld(HEAD, p.neck, 0, 0.15 * k, 0);
    toWorld(NECKP, p.neck, 0, 0.06 * k, 0);
    const head = rayLine(o, d, max, NECKP, HEAD, 0.125 * k);
    let best = head >= 0 ? head : 1e9;
    const trunk = rayLine(o, d, max, p.pelvis.p, p.neck.p, 0.21 * k * p.w);
    if (trunk >= 0) best = Math.min(best, trunk);
    for (const e of p.feet) {
      const a = rayLine(o, d, max, e.hip, e.knee, 0.11 * k),
        b = rayLine(o, d, max, e.knee, e.ankle, 0.09 * k);
      if (a >= 0) best = Math.min(best, a);
      if (b >= 0) best = Math.min(best, b);
    }
    // (an arm that sticks out beside him counts too; one before his chest or face takes nothing from those)
    if (best > 1e8 && !f.K.fly)
      for (let i = 0; i < 2; i++) {
        const q = p.arms[i], a = f.rag || (p.gib && p.gib.arm[i]) ? -1 : Math.max(rayLine(o, d, max, q.sh, q.el, 0.07 * k), rayLine(o, d, max, q.el, q.wr, 0.065 * k)); // prettier-ignore
        if (a >= 0) best = Math.min(best, a);
      }
    if (best < HIT.d) ((HIT.foe = f), (HIT.d = best), (HIT.head = head >= 0 && head <= best + 1e-6));
  }
  return HIT.foe ? HIT : null;
}
// n damage along dir at the point `at`
function foeHurt(f, n, dir, at, head, through) {
  if (f.dead || f.off) return;
  const p = f.p,
    c = Math.cos(p.yaw),
    s = Math.sin(p.yaw),
    front = -(dir[0] * c + dir[2] * s);
  if (!f.awake) n *= 2; // (they did not see it coming)
  foeWake(f, !ARMS.quiet && !f.K.fly);
  if (f.shield && !through && front > 0.25 && !f.open && f.state !== "stagger") {
    // the plate takes it: sparks, and he is pushed a little. Enough of it and the plate goes
    fxSparks(at, dir, 5);
    sfx("clank", at, 1);
    f.kickX = dir[0] * 1.4 * Math.min(1.5, n);
    f.kickZ = dir[2] * 1.4 * Math.min(1.5, n);
    if ((f.shield -= n * 0.5) <= 0) ((f.shield = 1), foeUnshield(f, dir), foeStagger(f, dir, 1.4));
    return;
  }
  if (f.K.fly) sfx("clank", at, 0.8);
  else if (f.K.plate && !through && front > 0.3 && !f.open && f.state !== "stagger" && !head) {
    n *= f.K.plate;
    fxSparks(at, dir, 4);
    sfx("clank", at, 0.9);
  } else sfx("thud", at, 1);
  f.hp -= n;
  f.hurt += n * (f.open ? 1.6 : 1);
  // the body takes it: bent and twisted away from where it came (67)
  foeFlinch(f, n, dir, at, head);
  if (f.hp <= 0) return foeFall(f, dir, 1.2 + 0.7 * Math.max(n, f.ff[FF.hitN]), head);
  if (f.hurt >= f.K.poise) foeStagger(f, dir, 1.6);
}
function foeStagger(f, dir, push) {
  if (f.dead || f.off) return;
  if (f.K.fly) {
    f.sink = 0.7;
    f.kickX = dir[0] * push * 1.4;
    f.kickZ = dir[2] * push * 1.4;
  }
  f.hurt = 0;
  f.state = "stagger";
  f.hip = null;
  f.t = 0;
  f.wait = f.K.tool === "bar" || f.K.shield ? 1.1 : 0.8;
  f.blow = null;
  f.charge = 0;
  f.open = false;
  f.moved = false;
  const l = len2(dir[0], dir[2]) || 1;
  f.kickX = (dir[0] / l) * push * 1.6;
  f.kickZ = (dir[2] / l) * push * 1.6;
  foeReel(f, dir, push);
  if (!f.K.fly) sfx("grunt", f.p.pos, 1);
}
// one of them within reach of a shot (for shots that are yours now, and for the one you hold in front of you)
function shotMeets(s) {
  for (const f of FOES.list) {
    if (f.dead || f.off || (!s.mine && f !== GRAB.f && !(s.lost > 0 && s.t > 0.35))) continue;
    if (f.K.fly) {
      if (len3(f.p.x - s.x, f.p.neck.p[1] - s.y, f.p.z - s.z) < 0.36) return f;
      continue;
    }
    if (len2(f.p.x - s.x, f.p.z - s.z) < 0.34 && s.y < 1.85) return f;
  }
  return null;
}
// shots in front of you go out like candles; says how many
function foesSweep(o, d, far, wide) {
  let n = 0;
  for (const s of FOES.shots) {
    if (!s.on || s.mine) continue;
    const x = s.x - o[0], y = s.y - o[1], z = s.z - o[2], l = len3(x, y, z); // prettier-ignore
    if (l < far && x * d[0] + y * d[1] + z * d[2] > l * wide) (n++, foeShotEnd(s, true));
  }
  if (n) lean("shoot.answer");
  return n;
}
// theirs become yours: shots near your line in the slow moment turn round and look for who sent them (the Needle's skill)
function shotsTurn(o, d) {
  if (!skill("turn")) return;
  let n = 0;
  for (const s of FOES.shots) {
    if (!s.on || s.mine) continue;
    const x = s.x - o[0], y = s.y - o[1], z = s.z - o[2], t = x * d[0] + y * d[1] + z * d[2]; // prettier-ignore
    if (t < 0 || len3(x - d[0] * t, y - d[1] * t, z - d[2] * t) > 1.5) continue;
    let best = null,
      bd = 1e9;
    for (const f of FOES.list) {
      const l = f.dead ? 1e9 : len2(f.p.x - s.x, f.p.z - s.z);
      if (l < bd) ((bd = l), (best = f));
    }
    if (!best) break;
    n++;
    s.mine = s.round = true;
    s.t = 0;
    s.h = -1;
    s.vx = ((best.p.x - s.x) / bd) * 45;
    s.vz = ((best.p.z - s.z) / bd) * 45;
    s.vy = ((1.2 - s.y) / bd) * 45;
    for (let i = 0; i < 2; i++) fxSpark(s.x, s.y, s.z, 0, 0, 0, 3, 0.25);
  }
  if (n) (sfx("turn", null, 1), lean("shoot.answer"));
}
// someone thrown hits others with their whole body (the hold's throw, and the Gate's second skill)
function foeBall(f, dir, v = 5) {
  f.ball = 0.75;
  if (!f.dead) ((f.kickX = dir[0] * 17), (f.kickZ = dir[2] * 17));
  else if (f.rag)
    for (let n = 0; n < 13; n++)
      ((f.rag.b[n * 3] -= (dir[0] * v) / 120), (f.rag.b[n * 3 + 1] -= 2 / 120), (f.rag.b[n * 3 + 2] -= (dir[2] * v) / 120));
  f.ballX = dir[0];
  f.ballZ = dir[2];
}
function foeBallTick(f, dt) {
  f.ball -= dt;
  const x = f.rag ? f.rag.a[0] : f.p.x,
    z = f.rag ? f.rag.a[2] : f.p.z;
  for (const g of FOES.list) {
    if (g === f || g.dead || g.state === "held" || len2(g.p.x - x, g.p.z - z) > 0.85) continue;
    f.ball = 0;
    vset(FA, f.ballX, 0, f.ballZ);
    vset(FB, g.p.x, (g.p.base || 0) + 1.1, g.p.z);
    foeStagger(g, FA, 2.8);
    foeHurt(g, 3, FA, FB, false);
    if (!f.dead) foeHurt(f, 2, FA, FB, false);
    return;
  }
}
// the pressure shot: whoever is in front is thrown back, shots go out. Says how many it threw
function foesBlown(o, d, far, wide) {
  let n = 0;
  foesSweep(o, d, far * 1.7, 0.6);
  for (const f of FOES.list) {
    if (f.dead || f.state === "held") continue;
    const x = f.p.x - o[0], y = (f.p.base || 0) + 1.1 - o[1], z = f.p.z - o[2], l = len3(x, y, z); // prettier-ignore
    if (l > far || x * d[0] + y * d[1] + z * d[2] < l * wide || !seesYou(f.p.x, (f.p.base || 0) + 1.2, f.p.z)) continue;
    vset(FA, x / l, 0, z / l);
    vset(FB, f.p.x, (f.p.base || 0) + 1.1, f.p.z);
    n++;
    foeStagger(f, FA, 3.4);
    foeHurt(f, 1.5, FA, FB, false);
  }
  return n;
}
// ---- falling: from the last pose the body becomes thirteen weights joined by its bones, and stays where it comes to rest -----
const RAG_R = [0.11, 0.11, 0.11, 0.11, 0.12, 0.075, 0.075, 0.05, 0.05, 0.05, 0.05, 0.045, 0.045];
const RAG_TOP = [2, 3, 4];
function foeFall(f, dir, push, head) {
  const p = f.p;
  f.ff ||= foeFeelNew(); // (somebody who was laid down dead, and never stood here: 56)
  if (f.K.fly) return droneDown(f, dir);
  if (f.shield) foeUnshield(f, dir);
  if (f === GRAB.f) grabEnd();
  f.dead = true;
  f.state = "dead";
  f.charge = 0;
  if (f.tip) f.tip.hidden = true;
  const i = PEOPLE.indexOf(f.body);
  if (i >= 0) PEOPLE.splice(i, 1);
  toWorld(HEAD, p.neck, 0, 0.12 * p.k, 0);
  const pts = [p.feet[0].hip, p.feet[1].hip, p.arms[0].sh, p.arms[1].sh, HEAD, p.feet[0].knee, p.feet[1].knee, p.feet[0].ankle, p.feet[1].ankle, p.arms[0].el, p.arms[1].el, p.arms[0].wr, p.arms[1].wr], // prettier-ignore
    R = { a: new Float64Array(39), b: new Float64Array(39), on: new Uint8Array(13), t: 0, still: 0, links: [], prop: 0, calm: 0, floor: p.base || 0 },
    l = len2(dir[0], dir[2]) || 1,
    // where it took him, and how he goes: the part that was hit flies, the knees give, and a hard shot takes him off his feet
    hitY = f.ff[FF.hitY] || 1.25,
    hard = clamp((push - 3) / 4, 0, 1),
    c = Math.cos(p.yaw),
    s = Math.sin(p.yaw),
    first = Math.random() < 0.5 ? 0 : 1; // (the knee that gives first)
  pts.forEach((v, n) => {
    const y = (v[1] - R.floor) / p.k,
      near = head ? (n === 4 ? 1.5 : n < 4 ? 0.28 : 0.1) : Math.exp(-(((y - hitY) / 0.42) ** 2)) + (n < 5 ? 0.22 + 0.35 * hard : 0.05 + 0.3 * hard),
      knee = n === 5 || n === 6 ? (n - 5 === first ? 1.7 : 0.8) * (1 - hard) + 0.2 : 0;
    for (let j = 0; j < 3; j++) {
      const way = j === 0 ? dir[0] / l : j === 2 ? dir[2] / l : 0, ahead = j === 0 ? c : j === 2 ? s : 0; // prettier-ignore
      const vel = (j === 0 ? f.vx * 0.85 : j === 2 ? f.vz * 0.85 : n < 5 ? 1.3 * hard - 0.7 * (1 - hard) : 0) + way * push * near + ahead * knee + (Math.random() - 0.5) * (n > 8 ? 1.4 : 0.6); // prettier-ignore
      R.a[n * 3 + j] = v[j];
      R.b[n * 3 + j] = v[j] - vel / 120;
    }
  });
  const link = (a, b, least = 0) => {
    const d = len3(R.a[a * 3] - R.a[b * 3], R.a[a * 3 + 1] - R.a[b * 3 + 1], R.a[a * 3 + 2] - R.a[b * 3 + 2]);
    R.links.push([a, b, least || d, least ? 1 : 0]);
  };
  for (const [a, b] of [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2], [4, 2], [4, 3], [0, 5], [5, 7], [1, 6], [6, 8], [2, 9], [9, 11], [3, 10], [10, 12]]) link(a, b); // prettier-ignore
  const k = p.k;
  for (const [a, b, d] of [[4, 0, 0.55], [4, 1, 0.55], [0, 7, 0.42], [1, 8, 0.42], [2, 11, 0.26], [3, 12, 0.26], [5, 6, 0.17], [7, 8, 0.15], [5, 2, 0.34], [6, 3, 0.34], [5, 8, 0.2], [6, 7, 0.2], [9, 0, 0.2], [10, 1, 0.2], [11, 12, 0.12], [11, 0, 0.2], [12, 1, 0.2]]) link(a, b, d * k); // prettier-ignore
  // no two lie the same: how far each leg and arm still stretches in the end (they get there by themselves, 1.1 m a second)
  R.long = [[0, 7, 0.62 + 0.21 * Math.random()], [1, 8, 0.62 + 0.21 * Math.random()], [2, 11, 0.34 + 0.18 * Math.random()], [3, 12, 0.34 + 0.18 * Math.random()]].map(([a, b, d]) => { // prettier-ignore
    const now = len3(R.a[a * 3] - R.a[b * 3], R.a[a * 3 + 1] - R.a[b * 3 + 1], R.a[a * 3 + 2] - R.a[b * 3 + 2]);
    return R.links.push([a, b, Math.max(now, d * k), 2]), Math.min(now, d * k);
  });
  // (the same weights, now lists the clock can run through without looking anything up)
  R.n = R.links.length;
  R.li = Int32Array.from(R.links.flatMap(q => [q[0], q[1], q[3]]));
  R.ld = Float64Array.from(R.links.map(q => q[2]));
  R.back = Math.random() < 0.75;
  f.rag = R;
  p.shut = true;
  p.talk = 0;
  sfx("grunt", p.pos, 1);
  // what they held drops out of their hands
  if (!f.fallen)
    f.fallen = { vy: 0.6, vx: (dir[0] / l) * 1.1, vz: (dir[2] / l) * 1.1, spin: (Math.random() - 0.5) * 3, still: false };
  armsFallen(f); // (what they held can be yours: 43)
}
function ragStep(f, dt) {
  const R = f.rag,
    p = f.p;
  if (!R) return;
  toolFall(f, dt);
  if (R.still > 0.5 || R.t > 6) return;
  R.acc = Math.min(0.05, (R.acc || 0) + dt);
  let moved = 0;
  while (R.acc >= 1 / 120) {
    R.acc -= 1 / 120;
    R.t += 1 / 120;
    moved = ragSolve(R);
  }
  if (!R.thud && R.t > 0.15 && (R.on[0] || R.on[1] || R.on[2] || R.on[3])) {
    // the weight of him comes down
    R.thud = true;
    sfx("bodyFall", p.pos, 1);
    for (let i = 0; i < 4; i++) impactBit(2, R.a[6] + impactWild(0.5), R.a[7] - 0.06, R.a[8] + impactWild(0.5), impactWild(1.6), 0.25, impactWild(1.6), 0.09, 0.9, DUST);
  }
  R.still = moved < 0.0011 ? R.still + dt : 0;
  ragPose(f);
}
function ragSolve(R) {
  const a = R.a,
    b = R.b;
  let most = 0;
  // (once he hardly moves any more, every bit of trembling dies away)
  const calm = 1 - 0.32 * smooth(clamp(R.calm / 0.5 - 0.3, 0, 1));
  for (let n = 0; n < 13; n++) {
    const i = n * 3,
      drag = (R.on[n] ? 0.84 : 0.996) * calm; // (cloth on the deck hardly slides)
    for (let j = 0; j < 3; j++) {
      const v = (a[i + j] - b[i + j]) * (j === 1 ? 0.996 * calm : drag);
      b[i + j] = a[i + j];
      a[i + j] += v - (j === 1 ? 9.8 / 14400 : 0);
    }
    if (R.on[n]) R.on[n]--;
  }
  for (let i = 0; i < 4; i++) {
    const q = R.n - 4 + i;
    if (R.ld[q] > R.long[i]) R.ld[q] = Math.max(R.long[i], R.ld[q] - 1.1 / 120);
  }
  // nobody comes to rest sitting up: a trunk that still stands tips over the way it leans. But with a wall at his back he may stay as he slid down it
  if (R.t > 0.45 && a[7] + a[10] - a[1] - a[4] > 0.34) {
    const x = a[6] + a[9] - a[0] - a[3],
      z = a[8] + a[11] - a[2] - a[5],
      l = Math.sqrt(x * x + z * z) || 1;
    if (R.back && !R.prop && (R.on[0] || R.on[1])) R.prop = ragProp(a) ? 1 : 0;
    if (!R.prop) {
      for (const n of RAG_TOP)
        ((a[n * 3] += ((l > 0.05 ? x / l : 1) * 5) / 14400), (a[n * 3 + 2] += ((l > 0.05 ? z / l : 0) * 5) / 14400));
      R.still = 0;
    } else if (l > 0.02) {
      // (he leans on it)
      const o = ragAhead(a);
      for (const n of [2, 3]) ((a[n * 3] -= (o[0] * 3) / 14400), (a[n * 3 + 2] -= (o[2] * 3) / 14400));
    }
  }
  // (limbs that are gone, 68c: their weights lie in the joint they were torn from, and pull at nothing)
  const cut = R.cut | 0;
  if (cut) ragCut(R, cut);
  for (let it = 0; it < 7; it++) {
    for (let q = 0; q < R.n; q++) {
      if (cut && ((cut >> R.li[q * 3]) | (cut >> R.li[q * 3 + 1])) & 1) continue;
      const i = R.li[q * 3] * 3,
        j = R.li[q * 3 + 1] * 3,
        x = a[j] - a[i],
        y = a[j + 1] - a[i + 1],
        z = a[j + 2] - a[i + 2],
        d = Math.sqrt(x * x + y * y + z * z) || 1e-6;
      if (R.li[q * 3 + 2] && (R.li[q * 3 + 2] === 1 ? d >= R.ld[q] : d <= R.ld[q])) continue; // (1: never nearer, 2: never further)
      const k = ((d - R.ld[q]) / d) * 0.5;
      a[i] += x * k;
      a[i + 1] += y * k;
      a[i + 2] += z * k;
      a[j] -= x * k;
      a[j + 1] -= y * k;
      a[j + 2] -= z * k;
    }
    // knees bend forward, never back
    if (!(cut & 160)) ragKnee(a, 0, 5, 7);
    if (!(cut & 320)) ragKnee(a, 1, 6, 8);
    for (let n = 0; n < 13; n++) if (!((cut >> n) & 1)) ragSolid(R, n, RAG_R[n]);
    if (cut) ragCut(R, cut);
  }
  for (let i = 0; i < 39; i++) most = Math.max(most, Math.abs(a[i] - b[i]));
  R.calm = most < 0.0026 && R.t > 0.6 ? R.calm + 1 / 120 : Math.max(0, R.calm - 1 / 60);
  return most;
}
const RAG_JOINT = [0, 1, 2, 3, 2, 0, 1, 5, 6, 2, 3, 9, 10]; // what each weight hangs on
function ragCut(R, cut) {
  for (let n = 4; n < 13; n++) if ((cut >> n) & 1) for (let j = 0; j < 3; j++) R.a[n * 3 + j] = R.b[n * 3 + j] = R.a[RAG_JOINT[n] * 3 + j];
}
const RZ = v3();
// ahead, for a body lying as the weights do
function ragAhead(a) {
  const xx = a[0] - a[3] + a[6] - a[9], xy = a[1] - a[4] + a[7] - a[10], xz = a[2] - a[5] + a[8] - a[11], // prettier-ignore
    yx = a[6] + a[9] - a[0] - a[3], yy = a[7] + a[10] - a[1] - a[4], yz = a[8] + a[11] - a[2] - a[5]; // prettier-ignore
  return vunit(vset(RZ, xy * yz - xz * yy, xz * yx - xx * yz, xx * yy - xy * yx));
}
function ragKnee(a, h, k, n) {
  ragAhead(a);
  h *= 3;
  k *= 3;
  n *= 3;
  const ahead = (a[k] - (a[h] + a[n]) / 2) * RZ[0] + (a[k + 1] - (a[h + 1] + a[n + 1]) / 2) * RZ[1] + (a[k + 2] - (a[h + 2] + a[n + 2]) / 2) * RZ[2]; // prettier-ignore
  if (ahead > 0.01) return;
  const m = (0.01 - ahead) * 0.4;
  for (let i = 0; i < 3; i++) ((a[k + i] += RZ[i] * m), (a[h + i] -= RZ[i] * m * 0.25), (a[n + i] -= RZ[i] * m * 0.25));
}
// is there something upright close behind the shoulders
function ragProp(a) {
  const o = ragAhead(a);
  vset(LOOK_O, (a[6] + a[9]) / 2, (a[7] + a[10]) / 2, (a[8] + a[11]) / 2);
  vset(LOOK_D, -o[0], 0, -o[2]);
  if (len2(o[0], o[2]) < 0.4) return false;
  vunit(LOOK_D);
  return stillRay(LOOK_O, LOOK_D, 0.32) < 0.3;
}
// keep weight n out of the deck and the boxes. What it runs into stops it: it never springs back, and what was inside a crate comes out softly
function ragSolid(R, n, r) {
  const a = R.a, b = R.b, i = n * 3, L = stillAt(a[i], a[i + 2]); // prettier-ignore
  if (!L) return;
  for (let c = 0; c < L.length; c++) {
    const s = L[c],
      x = a[i] - clamp(a[i], s[0], s[3]),
      y = a[i + 1] - clamp(a[i + 1], s[1], s[4]),
      z = a[i + 2] - clamp(a[i + 2], s[2], s[5]),
      d = Math.sqrt(x * x + y * y + z * z);
    if (d >= r) continue;
    let nx = 0, ny = 0, nz = 0, go = 0; // prettier-ignore
    if (d > 1e-5) ((nx = x / d), (ny = y / d), (nz = z / d), (go = r - d));
    else {
      const w = a[i] - s[0], e = s[3] - a[i], u = a[i + 2] - s[2], q = s[5] - a[i + 2], up = s[4] - a[i + 1], m = Math.min(w, e, u, q); // prettier-ignore
      if (up < 0.35 || up < m) ((ny = 1), (go = up + r));
      else if (m === w) ((nx = -1), (go = w + r));
      else if (m === e) ((nx = 1), (go = e + r));
      else if (m === u) ((nz = -1), (go = u + r));
      else ((nz = 1), (go = q + r));
      go = Math.min(go, 0.012);
    }
    a[i] += nx * go;
    a[i + 1] += ny * go;
    a[i + 2] += nz * go;
    const v = (a[i] - b[i]) * nx + (a[i + 1] - b[i + 1]) * ny + (a[i + 2] - b[i + 2]) * nz;
    if (v > 0) ((b[i] += nx * v), (b[i + 1] += ny * v), (b[i + 2] += nz * v));
    if (ny > 0.5) R.on[n] = 3;
  }
}
// the top of what is under (x, z) at the height y, or -9
function floorUnder(x, y, z) {
  const L = stillAt(x, z);
  let top = -9;
  if (L) for (const s of L) if (x > s[0] && x < s[3] && z > s[2] && z < s[5] && s[4] < y + 0.12 && s[4] > top) top = s[4];
  return top;
}
const ragAt = (o, a, n) => vset(o, a[n * 3], a[n * 3 + 1], a[n * 3 + 2]);
// the body's frames from its weights
function ragPose(f) {
  const p = f.p,
    a = f.rag.a,
    k = p.k,
    P = p.pelvis,
    C = p.chest,
    N = p.neck;
  ragAt(FA, a, 0);
  ragAt(FB, a, 1);
  vmix(P.p, FA, FB, 0.5);
  vadd(P.x, FA, FB, -1);
  ragAt(FC, a, 2);
  ragAt(FD, a, 3);
  vadd(C.x, FC, FD, -1);
  vmix(FC, FC, FD, 0.5); // between the shoulders
  vunit(vadd(P.y, FC, P.p, -1));
  vcopy(C.y, P.y);
  for (const F of [P, C]) {
    vunit(vadd(F.x, F.x, F.y, -vdot(F.x, F.y)));
    vcross(F.z, F.x, F.y);
  }
  vadd(C.p, P.p, P.y, BONE.waist * k);
  vadd(N.p, C.p, C.y, (BONE.neck - BONE.waist) * k);
  ragAt(FA, a, 4);
  vunit(vadd(N.y, FA, N.p, -1));
  vunit(vadd(N.x, C.x, N.y, -vdot(C.x, N.y)));
  vcross(N.z, N.x, N.y);
  for (let i = 0; i < 2; i++) {
    const e = p.feet[i],
      m = p.arms[i];
    ragAt(e.hip, a, i);
    ragAt(e.knee, a, 5 + i);
    ragAt(e.ankle, a, 7 + i);
    frameBone(e.thigh, e.hip, e.knee, P.z);
    frameBone(e.shin, e.knee, e.ankle, P.z);
    const F = e.frame;
    vcopy(F.p, e.ankle);
    vmix(F.y, e.shin.y, P.z, 0.25);
    vunit(F.y);
    vunit(vadd(F.z, e.shin.z, F.y, -vdot(e.shin.z, F.y)));
    vcross(F.x, F.y, F.z);
    ragAt(m.sh, a, 2 + i);
    ragAt(m.el, a, 9 + i);
    ragAt(m.wr, a, 11 + i);
    frameBone(m.upper, m.sh, m.el, C.z);
    frameBone(m.fore, m.el, m.wr, C.z);
    const H = m.frame;
    vcopy(H.p, m.wr);
    vcopy(H.y, m.fore.y);
    vcopy(H.x, m.fore.x);
    vcopy(H.z, m.fore.z);
    m.cur.curl = 0.42;
  }
  vset(p.pos, P.p[0], 0, P.p[2]);
  poseWrite(p);
}
// the weapon falls out of the hands, turns level and lies still
function toolFall(f, dt) {
  const T = f.fallen,
    W = f.W;
  if (!T || T.still) return;
  T.vy -= 9.8 * dt;
  W.p[0] += T.vx * dt;
  W.p[1] += T.vy * dt;
  W.p[2] += T.vz * dt;
  const rest = f.K.tool === "bar" ? 0.052 : f.K.tool === "maul" ? 0.09 : f.K.gun ? 0.036 : 0.026,
    far = f.tool.reach * 0.5,
    floor = Math.max(floorUnder(W.p[0], W.p[1], W.p[2]), floorUnder(W.p[0] + W.x[0] * far, W.p[1] + W.x[1] * far, W.p[2] + W.x[2] * far)), // (over an edge it falls on)
    end = W.p[1] + W.x[1] * f.tool.reach,
    low = Math.min(W.p[1], end) - Math.max(floor, -8);
  // whichever end is lower meets the deck first and the rest comes down after it
  if (low < rest && T.vy < 0) {
    if (T.vy < -1) sfx("toolFall", f.p.pos, 1);
    W.p[1] += rest - low;
    T.vy *= -0.22;
    T.vx *= 0.6;
    T.vz *= 0.6;
    T.spin *= 0.6;
  }
  const down = low < rest + 0.05 ? 1 : 0.25;
  W.x[1] *= Math.exp(-dt * 7 * down);
  const c = Math.cos(T.spin * dt),
    s = Math.sin(T.spin * dt),
    x = W.x[0];
  W.x[0] = x * c - W.x[2] * s;
  W.x[2] = x * s + W.x[2] * c;
  vunit(W.x);
  // it rolls over on its side
  vset(FA, W.x[2], 0, -W.x[0]);
  vmix(W.y, W.y, FA, Math.min(1, dt * 6));
  vunit(vadd(W.y, W.y, W.x, -vdot(W.y, W.x)));
  vcross(W.z, W.x, W.y);
  if (low < rest + 0.01 && Math.abs(T.vy) < 0.3 && Math.abs(W.x[1]) < 0.01) ((T.still = true), (W.p[1] = Math.max(floor, -8) + rest));
  if (f.tool2)
    ((f.W2.p[1] = Math.max(0.026, f.W2.p[1] - dt * 2.4)),
      (f.W2.x[1] *= Math.exp(-dt * 6)),
      vunit(f.W2.x),
      vcross(f.W2.z, f.W2.x, vset(FB, 0, 1, 0)),
      vunit(f.W2.z),
      vcross(f.W2.y, f.W2.z, f.W2.x));
  toolWrite(f);
  if (f.taken) f.tool.hidden = true;
  if (f.tip) f.tip.hidden = true;
}
// ---- the drone: no body, no legs. It has the same frames as a person where others ask for them ----
function droneMake(d, K) {
  const room = roomAt(d.x, 2.4, d.z) || PLACE.rooms[0],
    m = new Mover("drone", room, [0, -9, 0]), w = new Mover("drone:fans", room, [0, -9, 0]), // prettier-ignore
    C = [0.36, 0.34, 0.34], O = [0.52, 0.27, 0.12], D = [0.14, 0.14, 0.18]; // prettier-ignore
  // a flat body, a lamp for an eye, a short pipe under it, four arms with a fan each
  gunBox(m, -0.13, 0.12, -0.045, 0.045, 0.085, C, { wear: 1 });
  gunBox(m, -0.1, 0.09, 0.04, 0.07, 0.06, O, { wear: 1 });
  gunBox(m, 0.11, 0.15, -0.035, 0.035, 0.05, D);
  gunBox(m, 0.145, 0.158, -0.02, 0.02, 0.03, [1, 0.3, 0.12], { glow: 0.55, rim: 0 });
  gunBox(m, -0.16, -0.13, -0.03, 0.04, 0.05, D);
  gunBox(m, -0.03, 0.19, -0.085, -0.055, 0.018, D);
  gunBox(m, 0.17, 0.21, -0.093, -0.047, 0.024, [0.42, 0.33, 0.22], { wear: 1 });
  gunBox(m, -0.05, 0.02, -0.07, -0.04, 0.035, C);
  for (const a of [0.785, 2.356, 3.927, 5.498]) {
    gunBox(m, 0.06, 0.25, 0.0, 0.02, 0.013, D, { turn: [0, a, 0], pivot: [0, 0, 0] });
    const x = Math.cos(a) * 0.27, z = -Math.sin(a) * 0.27; // prettier-ignore
    for (let i = 0; i < 8; i++) gunBox(m, x + 0.108, x + 0.12, -0.012, 0.03, [z - 0.048, z + 0.048], i % 4 ? C : O, { wear: 1, turn: [0, (i * Math.PI) / 4, 0], pivot: [x, 0, z] }); // prettier-ignore
    for (let i = 0; i < 2; i++) gunBox(w, x - 0.1, x + 0.1, 0.012, 0.018, [z - 0.013, z + 0.013], [0.5, 0.48, 0.46], { turn: [0, i * 1.571 + a, 0], pivot: [x, 0, z], rim: 0 }); // prettier-ignore
  }
  for (const q of [m, w]) (Object.assign(q, { mat: matMove(0, -9, 0), person: true }), PLACE.movers.push(q));
  const F = frameKept(),
    p = { id: "drone" + FOES.list.length, x: d.x, z: d.z, y: 2.4, yaw: d.yaw || 0, face: 0, k: 1, w: 0.75, pos: [d.x, 2.4, d.z], feet: [], arms: [], pelvis: F, chest: F, neck: F, root: F, leanV: 0, twist: 0, tilt: 0, room, set hidden(v) { m.hidden = w.hidden = v; }, get hidden() { return m.hidden; } }, // prettier-ignore
    f = {
      p, K, kind: d.kind, body: { id: p.id, at: [d.x, -90, d.z], r: 0 }, hp: K.hp, hurt: 0, state: "idle", t: 0, wait: 1, vx: 0, vz: 0, way: new Float32Array(128), ways: 0, wayI: 0, goal: [[0, 0]], seen: 0, awake: false, shape: null, shape0: Math.floor(Math.random() * 5), told: 0, slow: 1,
      W: frameKept(), W2: frameKept(), ff: foeFeelNew(), tool: w, tip: null, aim: 0, charge: 0, tx: d.x, tz: d.z, ty: 1.2, blow: null, blowN: 0, hitDone: false, dead: false, rag: null, open: false, see: false, seeT: Math.random() * 0.2, m, side: Math.random() < 0.5 ? 1 : -1, sink: 0, kickX: 0, kickZ: 0, bob: Math.random() * 6,
      home: [d.x, d.z, d.yaw || 0], way0: d.way || null, wayN: 0, lx: d.x, lz: d.z, lost: 0, wary: false, known: null, look: v3(), stay: 2, ball: 0,
    }; // prettier-ignore
  f.tip = new Mover("fx", room, [0, -9, 0]);
  for (const [a, b, c] of [[0.05, 0.034, 0.034], [0.034, 0.05, 0.034], [0.034, 0.034, 0.05]]) f.tip.box(-a, -b, -c, a, b, c, [1, 0.6, 0.26], { glow: 1, solid: false, lampless: true, noShadow: true }); // prettier-ignore
  Object.assign(f.tip, { fx: true, hidden: true, mat: matMove(0, -9, 0) });
  PLACE.movers.push(f.tip);
  FOES.list.push(f);
  droneWrite(f);
  return f;
}
function droneBack(f, x, z, yaw) {
  Object.assign(f.p, { x, z, y: 2.4, yaw, hidden: false });
  Object.assign(f, { tx: BODY.x, tz: BODY.z, sink: 0, drop: 0 });
  droneWrite(f);
}
function droneWrite(f) {
  const p = f.p, F = p.neck, c = Math.cos(p.yaw), s = Math.sin(p.yaw), M = f.m.mat, W = f.tool.mat; // prettier-ignore
  const lean = clamp((f.vx * c + f.vz * s) * 0.07, -0.35, 0.35) + (f.spinning || 0), a = Math.cos(lean), b = Math.sin(lean); // prettier-ignore
  vset(F.p, p.x, p.y, p.z);
  vset(p.pos, p.x, p.y, p.z);
  vset(F.z, c, 0, s); // (a person's z is ahead)
  vset(F.y, 0, 1, 0);
  vset(F.x, s, 0, -c);
  M[0] = c * a;
  M[1] = -b;
  M[2] = s * a;
  M[4] = c * b;
  M[5] = a;
  M[6] = s * b;
  M[8] = -s;
  M[9] = 0;
  M[10] = c; // prettier-ignore
  M[12] = f.m.at[0] = p.x;
  M[13] = f.m.at[1] = p.y;
  M[14] = f.m.at[2] = p.z; // prettier-ignore
  for (let i = 0; i < 16; i++) W[i] = M[i];
  for (let i = 0; i < 3; i++) f.tool.at[i] = f.m.at[i];
  const k = f.dead ? 0 : f.charge,
    T = f.tip.mat;
  f.tip.hidden = k < 0.03;
  T[0] = T[5] = T[10] = k * (1 + 0.12 * Math.sin(FOES.t * 40));
  T[12] = f.tip.at[0] = p.x + c * 0.24;
  T[13] = f.tip.at[1] = p.y - 0.07;
  T[14] = f.tip.at[2] = p.z + s * 0.24;
}
function droneStep(f, dt) {
  const p = f.p, K = f.K, dx = BODY.x - p.x, dz = BODY.z - p.z, d = len2(dx, dz) || 1e-3, to = Math.atan2(dz, dx); // prettier-ignore
  f.t += dt;
  f.bob += dt;
  if ((f.seeT -= dt) <= 0)
    ((f.seeT = 0.15), (f.line = !(f.blind > 0) && d < 22 && seesYou(p.x, p.y, p.z)), (f.see = f.line && !bodyHidden(p.x, p.z) && squadSpots(f, d, to, 0.15)));
  if ((f.hum = (f.hum || 0) - dt) <= 0) ((f.hum = 0.5), d < 12 && sfx("droneHum", p.pos, 0.5));
  if (FIGHT.down) ((f.awake = false), (f.charge = 0), (f.state = "idle"));
  let wx = 0, wz = 0, high = 2.3; // prettier-ignore
  f.sink = Math.max(0, f.sink - dt);
  if (!f.awake) {
    // on its round it turns slowly and looks down; it tells the others
    p.yaw += dt * 0.35 * f.side;
    if (f.see && d < 9 && Math.abs(turnTo(p.yaw, to)) < 0.7) (f.seen += dt * (0.5 + 0.6 * SNEAK.light)) > 1 && foeWake(f, true);
    else f.seen = Math.max(0, f.seen - dt * 0.3);
  } else {
    if (f.see) ((f.lx = BODY.x), (f.lz = BODY.z), (f.lost = 0));
    else if ((f.lost += dt) > 4) ((f.awake = false), (f.seen = 0.4));
    p.yaw += clamp(turnTo(p.yaw, Math.atan2(f.lz - p.z, f.lx - p.x)), -3.4 * dt, 3.4 * dt);
    foeAim(f, dt, 7);
    if (f.state === "stagger") {
      high = 1.1;
      f.charge = 0;
      if (f.t > f.wait) ((f.state = "think"), (f.t = 0), (f.wait = 0.5));
    } else if (f.state === "attack") {
      const S = f.shape, w = S.wind * f.slow; // prettier-ignore
      if (f.t < w) ((f.charge = 0.1 + 0.3 * (f.t / w)), foeSign(f, 1, false));
      else {
        f.charge = Math.max(0, f.charge - dt * 16);
        foeFires(f, S, f.t - w);
        if (f.told >= S.shots.length)
          ((f.state = "think"), (f.t = 0), (f.wait = foeRand(...K.rest)), Math.random() < 0.4 && (f.side = -f.side));
      }
    } else {
      // round and round you, neither near nor far
      const want = d < K.near ? -1 : d > K.far ? 1 : 0;
      wx = ((dx / d) * want - (dz / d) * f.side * 0.8) * K.pace;
      wz = ((dz / d) * want + (dx / d) * f.side * 0.8) * K.pace;
      f.wait -= dt * FEELN.wait;
      if (f.wait <= 0 && f.see && d < 13 && foesMay(f)) {
        Object.assign(f, { state: "attack", t: 0, told: 0, shape: SHAPES[K.shapes[f.shape0++ % K.shapes.length]], slow: 1 });
        foeTurns(f, 0.5);
        f.slow = foeSign(f, 0.5, false) ? 1.45 : 1;
        sfx("droneWind", p.pos, 1);
      }
    }
  }
  if (f.sink > 0) high = 1.0;
  const k = Math.min(1, 4 * dt);
  f.vx += (wx + (f.kickX || 0) - f.vx) * k;
  f.vz += (wz + (f.kickZ || 0) - f.vz) * k;
  f.kickX *= Math.exp(-5 * dt);
  f.kickZ *= Math.exp(-5 * dt);
  // walls and crates: it turns the other way round
  const v = len2(f.vx, f.vz);
  if (v > 0.05) {
    vset(LOOK_O, p.x, p.y, p.z);
    vset(LOOK_D, f.vx / v, 0, f.vz / v);
    if (stillRay(LOOK_O, LOOK_D, v * dt + 0.45) < v * dt + 0.44) ((f.vx = f.vz = 0), (f.side = -f.side));
  }
  p.x += f.vx * dt;
  p.z += f.vz * dt;
  p.y += (high + Math.sin(f.bob * 2.2) * 0.09 - p.y) * Math.min(1, (f.sink > 0 ? 5 : 2) * dt);
  droneWrite(f);
}
// it is hit for the last time: it spins down, and bursts on the floor
function droneDown(f, dir) {
  f.dead = true;
  f.state = "dead";
  f.charge = 0;
  f.drop = 0.001;
  f.vx = dir[0] * 3;
  f.vz = dir[2] * 3;
  f.vy = 1.4;
  sfx("droneDie", f.p.pos, 1);
}
function droneFall(f, dt) {
  const p = f.p;
  if (!f.drop) return;
  f.drop += dt;
  f.vy -= 9.8 * dt;
  p.x += f.vx * dt;
  p.z += f.vz * dt;
  p.y += f.vy * dt;
  p.yaw += dt * 11;
  f.spinning = f.drop * 2.5;
  if (Math.random() < 0.5) fxSpark(p.x, p.y, p.z, 0, 0.5, 0, 2.5, 0.35);
  droneWrite(f);
  if (p.y > 0.12 && f.drop < 1.6) return;
  f.drop = f.spinning = 0;
  p.hidden = true;
  f.off = true;
  for (let i = 0; i < 10; i++) fxSpark(p.x, 0.15, p.z, 0, 2, 0, 5, 0.4);
  sfx("toolFall", p.pos, 1);
  sfx("spit", p.pos, 0.7);
}
Object.assign(SFX, {
  knives: k => {
    for (const t of [0, 0.16])
      (k.nz(0.12, 2600, 4600, 0.16, "bandpass", 3, t, 0.04),
        k.tone("triangle", 1750 + t * 900, 1900 + t * 900, 0.2, 0.09, t + 0.03, 0.02));
    k.tone("sawtooth", 160, 330, 0.5, 0.11, 0.05, 0.25, 900);
  },
  droneHum: k => (k.tone("triangle", 128, 131, 0.55, 0.12, 0, 0.15), k.tone("sawtooth", 256, 252, 0.55, 0.025, 0, 0.15, 900)),
  droneWind: k =>
    [0, 0.2, 0.36, 0.48, 0.57].forEach((t, i) => k.tone("triangle", 620 + i * 70, 660 + i * 70, 0.08, 0.16, t, 0.01)),
  droneDie: k => (k.tone("sawtooth", 420, 60, 0.7, 0.16, 0, 0.01, 1500), k.nz(0.08, 3600, 1200, 0.34, "bandpass", 1.2)),
  turn: k => {
    k.tone("sine", 300, 1300, 0.4, 0.3, 0, 0.05);
    k.nz(0.35, 700, 4200, 0.2, "bandpass", 2, 0, 0.1);
  },
  lightsOut: k => {
    k.tone("sine", 120, 34, 0.7, 0.7);
    k.nz(0.06, 3000, 900, 0.3);
    k.tone("sawtooth", 98, 40, 0.9, 0.12, 0.03, 0.01, 500);
  },
  lightsOn: k => {
    k.nz(0.05, 2200, 800, 0.3, "bandpass", 2);
    k.tone("sawtooth", 50, 100, 0.8, 0.12, 0.02, 0.2, 700);
  },
  gunUp: k => (k.nz(0.05, 1900, 900, 0.16, "bandpass", 2), k.tone("triangle", 620, 560, 0.05, 0.05, 0.03), k.nz(0.04, 3000, 1500, 0.1, "bandpass", 3, 0.07)), // prettier-ignore
  charge: k => {
    k.tone("sawtooth", 180, 620, 0.72, 0.1, 0, 0.35, 1800);
    k.tone("sine", 360, 1240, 0.72, 0.13, 0, 0.4);
    k.nz(0.7, 900, 3600, 0.09, "bandpass", 4, 0, 0.4);
  },
  spit: k => {
    k.tone("sine", 420, 90, 0.18, 0.5);
    k.nz(0.14, 2600, 500, 0.32, "bandpass", 1);
    k.tone("triangle", 900, 300, 0.12, 0.1);
  },
  by: k => k.nz(0.22, 1500, 500, 0.2, "bandpass", 3, 0, 0.08),
  heave: k => {
    k.nz(0.5, 300, 700, 0.2, "bandpass", 1.5, 0, 0.25);
    k.tone("sawtooth", 88, 120, 0.4, 0.2, 0.05, 0.12, 520);
    k.tone("triangle", 620, 640, 0.3, 0.06, 0.1, 0.1);
  },
  swing: k => k.nz(0.26, 300, 1500, 0.5, "bandpass", 1.2, 0, 0.12),
  slam: k => {
    k.tone("sine", 95, 28, 0.5, 1);
    k.nz(0.12, 2400, 400, 0.6);
    k.tone("triangle", 233, 226, 0.6, 0.12, 0.01);
    k.tone("triangle", 611, 600, 0.35, 0.06, 0.01);
    k.nz(0.4, 700, 160, 0.3, "lowpass", 0.7, 0.05);
  },
  thud: k => {
    k.tone("sine", 170, 60, 0.09, 0.5);
    k.nz(0.06, 1300, 400, 0.36, "lowpass", 0.8);
  },
  clank: k => {
    k.tone("triangle", 1480, 1420, 0.18, 0.13);
    k.tone("triangle", 2310, 2260, 0.1, 0.07);
    k.nz(0.03, 5200, 2400, 0.3, "bandpass", 1.2);
  },
  grunt: k => {
    k.tone("sawtooth", 150, 92, 0.2, 0.32, 0, 0.02, 700);
    k.nz(0.18, 700, 350, 0.14, "bandpass", 1.5);
  },
  foeCall: k => {
    k.tone("sawtooth", 170, 250, 0.16, 0.34, 0, 0.03, 1100);
    k.tone("sawtooth", 250, 160, 0.24, 0.34, 0.2, 0.03, 1000);
  },
  bodyFall: k => {
    k.tone("sine", 82, 34, 0.24, 0.75);
    k.nz(0.2, 600, 130, 0.42, "lowpass", 0.7);
    k.tone("sine", 214, 205, 0.14, 0.08, 0.02);
  },
  toolFall: k => {
    k.tone("triangle", 760, 730, 0.22, 0.12);
    k.tone("triangle", 1270, 1240, 0.13, 0.07, 0.01);
    k.nz(0.06, 2600, 700, 0.3, "bandpass", 1);
  },
});
