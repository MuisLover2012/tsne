// ===== acoustics: how a place sounds, worked out from what it's made of and how big it is =====
// No sound is made by hand for a room. A place is described the way you'd build it: what its walls are (SURFACES:
// metal, wood, soft, concrete, open ground, vacuum) and its size, which comes from the level's own rects, so a closet,
// a corridor and a cargo hold of the same steel each sound like themselves. From that, deriveRoom works out the room's
// acoustics the way sound behaves in a real room (Sabine: more volume, longer ring; softer walls, shorter):
//   - its echo: early reflections timed off its own walls and ceiling, then a tail as long as the room rings,
//     metallic in steel, dull in wood, close to nothing in padding,
//   - its slapback taps: a footstep or a shot thrown back off the far walls (each later, quieter and duller),
//   - its tone: soft rooms swallow the highs, wood warms the low mids, open ground has no low end building up,
//   - how long the long tails in gunfire last.
// Every sound out in the world is a recipe (what made it: a boot on grating, a round into wood, a rifle) played
// through the room it happens in, placed where it happens. So a new area needs only a line of level data, e.g.
//   { name: "chapel", r: [x0, y0, x1, y1], surface: "concrete", height: 2, floor: "wood" }
// and a new kind of floor or target only a recipe (FLOORS and IMPACTS below). The format is in content/README.md.

// what walls can be made of. absorb: how much of the sound each bounce soaks up (0 rings forever, 1 is no wall at
// all); ring: how metallic the tail is; damp: where the tail's highs go (Hz); eq: the room's tone [low shelf dB @250,
// mid dB @700, high shelf dB @4.5k]; wall: what a round hitting the wall sounds like (IMPACTS)
const SURFACES = {
  metal: { absorb: 0.27, ring: 0.25, damp: 3400, eq: [0, 0, 0], wall: "metal", wet: 1 },
  concrete: { absorb: 0.24, ring: 0, damp: 2600, eq: [0.5, 0, -1], wall: "armour", wet: 0.9 },
  wood: { absorb: 0.42, ring: 0, damp: 2300, eq: [2, 2, -3], wall: "wood", wet: 0.75 },
  soft: { absorb: 0.85, ring: 0, damp: 1400, eq: [-1, 1, -6], wall: "soft", wet: 0.35 },
  open: { absorb: 0.5, sky: true, ring: 0, damp: 1800, eq: [-4, 0, 0.5], wall: "metal", wet: 0.3 },
};
// named kinds of place, so level data can say room: "hull". size and shape still come from the map
const KINDS = {
  hull: { name: "steel hull", surface: "metal" },
  bay: { name: "cargo bay", surface: "metal", height: 3.5 }, // a tall hold: the same steel, a much longer boom
  insulated: { name: "padded store", surface: "soft" },
  warm: { name: "wood-panelled room", surface: "wood" },
  open: { name: "open garden", surface: "open" },
  concrete: { name: "concrete hall", surface: "concrete" },
};
const CELL_M = 1.4, // a map cell in metres (so the deck's main hall throws a boot back in about 0.13 s, as tuned)
  STOREY_M = 2.6, // a ceiling of 1 in metres
  SOUND_MS = 343;
// every room profile worked out so far, by its key (surface, size, height); vacuum is the one fixed case
const ROOMS = {
  // the vacuum outside: no air, so nothing reaches you through it. What you hear comes through your suit: your own
  // body and gun, and what you touch (a round striking the hull plate you stand on is a dull thump in your boots)
  vacuum: {
    name: "vacuum",
    wall: "metal",
    rt: 0.05,
    len: 0.1,
    decay: 40,
    wet: 0,
    taps: [],
    tail: 0.35,
    eq: [3, -2, -12],
    lp: 650,
    gain: 0.55,
    carry: 2.5, // how far off (cells) a hit still reaches you through the hull
  },
};
// a room's acoustics from what it's made of and its size in cells (w by l, ceiling h in storeys)
function deriveRoom(kind, w, l, h) {
  if (kind === "vacuum") return kind; // (outside: 17y)
  const K = KINDS[kind] || { surface: kind in SURFACES ? kind : "metal" },
    S0 = SURFACES[K.surface] || SURFACES.metal,
    H = h * (K.height || 1),
    key = (K.name || K.surface) + "|" + w + "x" + l + "x" + H.toFixed(2);
  if (ROOMS[key]) return key;
  const W = w * CELL_M,
    L = l * CELL_M,
    Hm = H * STOREY_M,
    V = W * L * Hm,
    floor = W * L,
    walls = 2 * (W + L) * Hm,
    area = 2 * floor + walls,
    // open ground: no ceiling, and its walls are far off and few, so most of the sound just leaves
    soak = S0.sky ? floor * 1 + floor * S0.absorb + walls * 0.9 : area * S0.absorb,
    rt = clamp((0.161 * V) / soak, 0.08, 3.2), // how long it rings (s), as Sabine has it
    refl = 1 - S0.absorb, // what each bounce keeps
    near = (2 * Math.min(W, L, Hm)) / SOUND_MS, // the first bounce back off the nearest surface
    far = (2 * ((W + L) / 2)) / SOUND_MS; // a slap back off the far walls
  const early = [];
  for (const [d, g] of [
    [Hm, 0.5],
    [Math.min(W, L), 0.45],
    [Math.max(W, L), 0.3],
  ])
    early.push([((2 * d) / SOUND_MS) * 1000, g * refl]);
  const taps = [];
  if (S0.sky) taps.push([Math.max(0.25, far), 0.05]);
  else for (let k = 1; k <= 3; k++) if (far * k > 0.04) taps.push([far * k, 0.6 * refl ** (2 * k) * (k > 1 ? 0.8 : 1)]);
  ROOMS[key] = {
    name: K.name || K.surface + " room",
    kind,
    surface: K.surface,
    wall: S0.wall,
    rt,
    len: Math.min(3, rt * 1.15 + 0.1),
    decay: 6.9 / rt,
    ring: S0.ring,
    damp: S0.damp,
    early,
    near,
    wet: clamp(0.12 + rt * 0.25, 0.05, 0.38) * S0.wet,
    taps,
    tail: clamp(rt / 0.55, 0.4, 1.4),
    eq: S0.eq,
  };
  return key;
}
const FLOORS = {
  metal: { name: "deck plate", key: "clank", carry: 1 },
  grate: { name: "grating", key: "grate", carry: 1.25 },
  dirt: { name: "dirt", key: "dirt", carry: 0.65 },
  wood: { name: "wood boards", key: "wood", carry: 0.85 },
  mat: { name: "rubber matting", key: "mat", carry: 0.5 },
};
// the acoustics of the level being played, cell by cell (built with the level): each cell's room comes from the kind
// of place it's in and the size of the level rect (or zone) around it
const SPACE = { room: "hull", floor: "metal", w: 0, zr: null, zf: null, zn: null, heard: {}, last: null };
// build a level's sound zones: the room kind and the floor of every cell
function spaceBuild(L) {
  const A = (L && L.acoustics) || {};
  SPACE.room = A.room || "hull";
  SPACE.floor = A.floor || "metal";
  SPACE.w = L ? L.w : 0;
  SPACE.last = null;
  const n = L ? L.w * L.h : 0,
    kind = new Array(n).fill(SPACE.room),
    size = new Array(n).fill(null);
  SPACE.zr = new Array(n).fill(null);
  SPACE.zf = new Array(n).fill(SPACE.floor);
  SPACE.zn = new Array(n).fill(null);
  SPACE.zw = new Array(n).fill(null);
  if (!L) return;
  // each cell's room is the biggest open rect it stands in: a door cell belongs to the room, not the doorway
  for (const r of L.rects || []) {
    const w = r[2] - r[0] + 1,
      l = r[3] - r[1] + 1;
    for (let y = r[1]; y <= r[3]; y++)
      for (let x = r[0]; x <= r[2]; x++) {
        const i = y * L.w + x;
        if (!size[i] || size[i][0] * size[i][1] < w * l) size[i] = [w, l];
      }
  }
  const h = {};
  for (const z of A.zones || [])
    for (let y = z.r[1]; y <= z.r[3]; y++)
      for (let x = z.r[0]; x <= z.r[2]; x++) {
        const i = y * L.w + x;
        if (z.room || z.surface) kind[i] = z.room || z.surface;
        if (z.height) h[i] = z.height;
        if (z.floor) SPACE.zf[i] = z.floor;
        if (z.wall) SPACE.zw[i] = z.wall;
        if (z.size) size[i] = z.size; // a zone can say how big it sounds (a hall seen through a window, say)
        SPACE.zn[i] = z.name || null;
      }
  const ceil = L.ceil || 1;
  for (let i = 0; i < n; i++) {
    const [w, l] = size[i] || [6, 6];
    SPACE.zr[i] = deriveRoom(kind[i], w, l, ceil * (h[i] || 1));
  }
  SPACE.room = deriveRoom(SPACE.room, 8, 8, ceil);
}
const spaceI = (x, y) => {
  const cx = x | 0,
    cy = y | 0;
  return SPACE.w && cx >= 0 && cy >= 0 && cy * SPACE.w + cx < SPACE.zr.length ? cy * SPACE.w + cx : -1;
};
// the room kind at a point
function roomAt(x, y) {
  const i = spaceI(x, y);
  return i < 0 ? SPACE.room : SPACE.zr[i];
}
// the floor kind at a point
function floorAt(x, y) {
  const i = spaceI(x, y);
  return i < 0 ? SPACE.floor : SPACE.zf[i];
}
// the room you're hearing the world from (out of the walk, the ship's hull)
function roomNow() {
  if (typeof MODE === "undefined") return deriveRoom("hull", 16, 16, 1);
  if (MODE === "eva") return "vacuum";
  return MODE === "walk" && typeof P !== "undefined" && P && SPACE.w ? roomAt(P.x, P.y) : deriveRoom("hull", 6, 6, 1); // a ship's cabin
}
// what a round at (x, y) strikes: kind is "floor", "ceil" or "wall" (dx, dy: the way it was going, so a wall's zone is
// read from just in front of it)
function surfaceMat(kind, x, y, dx = 0, dy = 0) {
  if (kind === "floor") return floorAt(x, y);
  if (kind === "ceil") return "metal";
  const i = spaceI(x - dx * 0.1, y - dy * 0.1),
    r = i < 0 ? SPACE.room : SPACE.zr[i];
  return (SPACE.zw && i >= 0 && SPACE.zw[i]) || (ROOMS[r] || ROOMS.vacuum).wall;
}
// where a sound at (x, y) sits for you: { v: loudness, pan, seen } or null when you can't hear it at all. Sounds carry
// further in a ringing hall than a padded store; behind a wall they're quieter and muffled, but their echo still
// travels round to you through the room. In vacuum only what's touching your hull reaches you
function soundPlace(x, y) {
  if (typeof P === "undefined" || !P) return { v: 1, pan: 0, seen: true };
  const dx = x - P.x,
    dy = y - P.y,
    d = Math.hypot(dx, dy),
    r = roomNow(),
    R = ROOMS[r] || ROOMS[deriveRoom("hull", 16, 16, 1)];
  if (R.carry !== undefined && d > R.carry) return null;
  const reach = clamp(14 + R.rt * 14, 12, 34); // a ringing hall carries a sound further than a padded room
  if (d > reach) return null;
  let side = Math.atan2(dy, dx) - P.a;
  side = Math.sin(Math.atan2(Math.sin(side), Math.cos(side)));
  const seen = d < 0.8 || typeof los !== "function" || los(P.x, P.y, x - dx * 0.04, y - dy * 0.04);
  return {
    v: clamp(1.15 - d / reach, 0.06, 1) / (1 + d * 0.06),
    pan: clamp(side * Math.min(1, d / 2) * 0.85, -0.85, 0.85),
    seen,
  };
}
// the nodes a placed sound goes through: panned to its side, muffled behind a wall, and its echo send kept up when
// occluded (you hear the hall ring with it even when the hit itself is round a corner)
function placeChain(C, out, rev, pl) {
  const pn = C.createStereoPanner();
  pn.pan.value = pl.pan;
  pn.connect(out);
  let dry = pn;
  if (!pl.seen) {
    const lp = C.createBiquadFilter(),
      g = C.createGain();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    g.gain.value = 0.55;
    lp.connect(g);
    g.connect(pn);
    dry = lp;
  }
  let wet = null;
  if (rev) {
    wet = C.createGain();
    wet.gain.value = pl.seen ? 1 : 1.6;
    wet.connect(rev);
  }
  return [dry, wet];
}
// a round, a bolt or a thrown thing striking something of stuff mat at (x, y): the hit as that stuff sounds, placed
// where it happened, ringing in the room. Metal now and then sings off as a ricochet
function impactAt(mat, x, y, v = 1) {
  const k = "imp_" + (IMPACT_OF[mat] || "metal");
  sfx(k, v, { pos: [x, y] });
  if ((k === "imp_metal" || k === "imp_armour") && Math.random() < 0.3) sfx("ric", 0.45 * v, { pos: [x, y] });
}
// what each floor, wall or object is made of, as a hit sounds
const IMPACT_OF = {
  metal: "metal",
  grate: "grate",
  dirt: "dirt",
  wood: "wood",
  mat: "soft",
  soft: "soft",
  armour: "armour",
  glass: "glass",
  flesh: "flesh",
};
// the footstep to play for a boot at (x, y): m is W walk, R run, S crouched, L landing
function footKey(m, x, y) {
  return (FLOORS[floorAt(x, y)] || FLOORS.metal).key + m;
}
// how far a step at (x, y) carries to a listener: the floor, and the room it's in
function stepCarry(x, y) {
  const r = roomAt(x, y);
  return (FLOORS[floorAt(x, y)] || FLOORS.metal).carry * clamp(0.75 + ((ROOMS[r] && ROOMS[r].rt) || 0.8) * 0.3, 0.75, 1.25);
}

// ---- the live sound of each room: its echo and its tone, built once per audio context and room ----
const ROOM_BUS = new Map();
// the room's echo as an impulse: early reflections, then noise that dies (and, in metal, rings), its highs dulling
function roomImpulse(C, R) {
  const sr = C.sampleRate,
    n = (sr * R.len) | 0,
    b = C.createBuffer(2, n, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    // a one-pole low pass on the noise: the higher damp, the brighter the tail
    const a = R.damp ? Math.exp((-2 * PI * R.damp) / sr) : 0;
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr,
        env = R.pow ? (1 - i / n) ** R.pow : Math.exp(-t * R.decay),
        ring = R.ring ? 1 - R.ring + R.ring * Math.sin(t * 2 * PI * (ch ? 431 : 377)) ** 2 : 1;
      lp = a ? lp * a + (Math.random() * 2 - 1) * (1 - a) * 2.2 : Math.random() * 2 - 1;
      d[i] = lp * env * ring;
    }
    for (const [ms, g] of R.early || []) {
      const i = (((ms + ch * 5) * sr) / 1000) | 0;
      if (i < n) d[i] += g * (ch ? -1 : 1);
    }
  }
  return b;
}
// a room's buses: "in" takes the dry world sound through the room's tone; "rev" is the send into its echo
function roomBus(C, name) {
  let byCtx = ROOM_BUS.get(C);
  if (!byCtx) ROOM_BUS.set(C, (byCtx = {}));
  if (byCtx[name]) return byCtx[name];
  const R = ROOMS[name] || ROOMS[deriveRoom("hull", 16, 16, 1)],
    lo = C.createBiquadFilter(),
    mid = C.createBiquadFilter(),
    hi = C.createBiquadFilter(),
    cv = C.createConvolver(),
    wet = C.createGain();
  lo.type = "lowshelf";
  lo.frequency.value = 250;
  lo.gain.value = R.eq[0];
  mid.type = "peaking";
  mid.frequency.value = 700;
  mid.Q.value = 0.8;
  mid.gain.value = R.eq[1];
  hi.type = "highshelf";
  hi.frequency.value = 4500;
  hi.gain.value = R.eq[2];
  lo.connect(mid);
  mid.connect(hi);
  let end = hi;
  if (R.lp) {
    const lp = C.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = R.lp;
    end.connect(lp);
    end = lp;
  }
  if (R.gain) {
    const g = C.createGain();
    g.gain.value = R.gain;
    end.connect(g);
    end = g;
  }
  end.connect(C.destination);
  cv.buffer = roomImpulse(C, R);
  wet.gain.value = R.wet;
  cv.connect(wet);
  wet.connect(hi); // the echo is coloured by the room's tone too
  return (byCtx[name] = { in: lo, rev: cv, R });
}
// the first time you walk into a place that sounds different, a quiet note says what you're hearing (on the training deck)
function spaceTick() {
  if (typeof MODE === "undefined" || MODE !== "walk" || !P || !SPACE.zn) return;
  const i = spaceI(P.x, P.y);
  if (i < 0) return;
  const k = (LEVEL && LEVEL.id) + ":" + (SPACE.zn[i] || "base"),
    was = SPACE.last;
  SPACE.last = k;
  if (!was || was === k || SPACE.heard[k]) return; // arriving in a level says nothing; nor does a place already heard
  SPACE.heard[k] = 1;
  coach("Sound: " + ROOMS[roomAt(P.x, P.y)].name + ", " + FLOORS[floorAt(P.x, P.y)].name + " underfoot", 1.6);
}

// ---- footsteps on each floor (metal plate is SFX.clank in 02-audio) ----
// each takes the room's boot echo (taps) from its third argument, like the metal one
Object.assign(SFX, {
  // open grating: a thinner, hollow clank with the mesh rattling under the boot
  grate: (nz, tone, k, taps) => {
    const m = k[5],
      r = stepPitch(),
      loud = m === "S" ? 0.22 : m === "L" ? 0.75 : m === "R" ? 0.55 : 0.4,
      hit = (g, at, dull) => {
        tone("sine", 110 * r, 50, 0.07, 0.22 * loud * g, at);
        nz(0.05, 1800 * r * dull, 500, 0.08 * loud * g, "lowpass", 0.7, at);
        [1, 1.58, 2.9].forEach((h, i) => {
          if (m === "S" && i > 0) return;
          tone("triangle", 410 * r * h, 405 * r * h, 0.09 / (i + 1), (0.022 * loud * g * dull) / (i + 1), at);
        });
        // the mesh: a short buzz of loose bars
        nz(m === "S" ? 0.04 : 0.11, 2600 * r * dull, 1500, 0.05 * loud * g, "bandpass", 6, at + 0.006);
      };
    hit(1, 0, 1);
    if (m === "R" || m === "L") nz(0.14, 3400 * r, 1900, 0.035 * loud, "bandpass", 8, 0.03);
    taps.forEach(([at, g]) => hit(g, at, 0.5));
  },
  // packed dirt: a soft low thud and the crunch of grit under the sole; no ring at all
  dirt: (nz, tone, k, taps) => {
    const m = k[4],
      r = stepPitch(),
      loud = m === "S" ? 0.25 : m === "L" ? 0.85 : m === "R" ? 0.62 : 0.45,
      grains = m === "S" ? 3 : m === "R" ? 9 : 6,
      hit = (g, at, dull) => {
        tone("sine", 70 * r, 38, 0.09, 0.3 * loud * g, at);
        nz(0.06, 420 * r * dull, 180, 0.14 * loud * g, "lowpass", 0.8, at);
      };
    hit(1, 0, 1);
    // grit: tiny bursts spread over the sole rolling down, heel to toe
    for (let i = 0; i < grains; i++) {
      const at = 0.004 + Math.random() * (m === "R" ? 0.05 : 0.08);
      nz(
        0.012 + Math.random() * 0.02,
        (900 + Math.random() * 1600) * r,
        600,
        (0.025 + Math.random() * 0.03) * loud,
        "bandpass",
        1.4,
        at,
      );
    }
    // the scuff as the foot lifts
    nz(0.09, 1500 * r, 700, 0.02 * loud, "bandpass", 0.9, m === "R" ? 0.05 : 0.09);
    taps.forEach(([at, g]) => hit(g * 0.6, at, 0.5));
  },
  // wood boards: a hollow knock with a little body to it, and now and then a board creaks
  wood: (nz, tone, k, taps) => {
    const m = k[4],
      r = stepPitch(),
      loud = m === "S" ? 0.22 : m === "L" ? 0.8 : m === "R" ? 0.55 : 0.4,
      hit = (g, at, dull) => {
        tone("sine", 150 * r, 95, 0.09, 0.3 * loud * g, at);
        tone("triangle", 360 * r, 330 * r, 0.05, 0.06 * loud * g * dull, at);
        nz(0.045, 1300 * r * dull, 400, 0.12 * loud * g, "lowpass", 0.9, at);
      };
    hit(1, 0, 1);
    nz(0.02, 3800 * r, 2000, 0.025 * loud, "bandpass", 1.5); // the heel's click
    if (m !== "S" && Math.random() < 0.22) tone("triangle", 610 * r, 575 * r, 0.14, 0.006 * loud * 3, 0.03); // creak
    taps.forEach(([at, g]) => hit(g, at, 0.6));
  },
  // rubber matting: almost nothing, a muffled pat and a faint squeak of the sole
  mat: (nz, tone, k, taps) => {
    const m = k[3],
      r = stepPitch(),
      loud = m === "S" ? 0.2 : m === "L" ? 0.7 : m === "R" ? 0.5 : 0.36,
      hit = (g, at) => {
        tone("sine", 78 * r, 44, 0.07, 0.26 * loud * g, at);
        nz(0.05, 380 * r, 160, 0.12 * loud * g, "lowpass", 0.7, at);
      };
    hit(1, 0);
    if (m === "R" && Math.random() < 0.35) tone("sine", 1900 * r, 2300 * r, 0.03, 0.006, 0.04);
    taps.forEach(([at, g]) => hit(g, at));
  },
});
for (const f of ["grate", "dirt", "wood", "mat"]) for (const m of "WRSL") SFX[f + m] = SFX[f];

// ---- voices in the walk: what a guard or a passer-by says is heard as mumble speech (02c-mumble), from where they
// stand: panned to their side of you, quieter further off, muffled behind a wall, and ringing in the room you're in.
// So a busy room doesn't turn into a wall of babble, only a few are heard at once (VOICE_CAP): whoever is talking to you
// silences everyone else, a callout beats chatter, and nearer beats further. The words still show; only the sound waits.
// V: their voice (voiceFor); prio: 0 background chatter, 1 a callout, 2 talking to you. Returns the mumble's handle (its
// plan's typewriter times, stop), or null if it isn't heard
// near/nearVol: the close-by voice that's clearly louder; farVol: the quiet bed everyone further off sits in
const VOICE_CAP = { max: 2, range: 12, chatter: 10, second: 0.5, near: 3.5, nearVol: 0.8, farVol: 0.25, on: [] };
function liveVoice(who, text, V, prio = 1) {
  try {
    if (typeof MODE === "undefined" || (MODE !== "walk" && MODE !== "ship") || !P) return null; // (on a ship: whoever is aboard with you)
    const dx = who.x - P.x,
      dy = who.y - P.y,
      d = Math.hypot(dx, dy),
      Q = VOICE_CAP;
    if (d > (prio ? Q.range : Q.chatter)) return null;
    AC = AC || new AudioContext();
    // who's still talking; the one talking to you shuts the rest up, and nobody starts over them
    Q.on = Q.on.filter(o => o.h.end > AC.currentTime && o.who !== who);
    if (Q.on.some(o => o.prio === 2)) return null;
    if (prio === 2) (Q.on.forEach(o => o.h.stop()), (Q.on = []));
    // full: a more important or nearer voice takes the place of the least one, otherwise this one stays quiet
    const rank = (p, dd) => p * 100 - dd;
    if (Q.on.length >= Q.max) {
      const least = Q.on.reduce((a, b) => (rank(a.prio, a.d) < rank(b.prio, b.d) ? a : b));
      if (rank(least.prio, least.d) >= rank(prio, d)) return null;
      least.h.stop();
      Q.on.splice(Q.on.indexOf(least), 1);
    }
    AC = AC || new AudioContext();
    const C = AC,
      bus = roomBus(C, roomNow()),
      seen = d < 0.5 || typeof los !== "function" || los(P.x, P.y, who.x, who.y),
      pan = C.createStereoPanner(),
      lp = C.createBiquadFilter(),
      out = C.createGain();
    let side = Math.atan2(dy, dx) - P.a;
    side = Math.sin(Math.atan2(Math.sin(side), Math.cos(side)));
    pan.pan.value = clamp(side * 0.8, -0.8, 0.8);
    lp.type = "lowpass";
    lp.frequency.value = seen ? 20000 : 650;
    // quiet with distance, but someone right by you is clearly louder; chatter is a little softer than a callout, and a
    // second voice sits under the first
    const near = clamp(1 - d / Q.near, 0, 1) ** 1.5,
      far = clamp(1 - d / (prio ? Q.range : Q.chatter), 0, 1) ** 1.3;
    out.gain.value = (Q.nearVol * near + Q.farVol * far) * (seen ? 1 : 0.5) * (prio ? 1 : 0.85) * (Q.on.length ? Q.second : 1);
    lp.connect(out);
    out.connect(pan);
    pan.connect(bus.in);
    out.connect(bus.rev);
    const h = mumble(C, text, V, C.currentTime + 0.08, lp);
    Q.on.push({ who, h, prio, d });
    return h;
  } catch (e) {
    return null;
  }
}

// ---- hits: a round, bolt or shard striking each kind of stuff ----
// each is a hit(g, at, dull) played once, then again for each of the room's echo taps, later, quieter and duller, so in
// the steel hull a struck plate rings off down the hall and in the padded store it just stops
const IMPACTS = {
  // hull plate: a sharp crack, a thump, and the plate ringing in partials that don't line up (like real sheet metal)
  metal: (nz, tone) => {
    const f = 520 + Math.random() * 380;
    return (g, at, dull) => {
      nz(0.025, 7000 * dull, 3000, 0.28 * g, "highpass", 0.8, at);
      tone("sine", 190, 80, 0.05, 0.22 * g, at);
      [1, 2.32, 3.86, 5.4].forEach((h, i) =>
        tone(
          i % 2 ? "triangle" : "sine",
          f * h,
          f * h * 0.992,
          (0.34 - i * 0.06) * (dull < 1 ? 0.7 : 1),
          (0.06 * g * (dull < 1 ? dull : 1)) / (i + 1),
          at,
        ),
      );
      nz(0.08, 3200 * dull, 1400, 0.08 * g, "bandpass", 3, at + 0.004);
    };
  },
  // armour plate and heavy cover: deeper, a heavy dead clank that barely rings
  armour: (nz, tone) => {
    const f = 250 + Math.random() * 120;
    return (g, at, dull) => {
      nz(0.03, 5000 * dull, 2000, 0.25 * g, "highpass", 0.8, at);
      tone("sine", 140, 55, 0.08, 0.32 * g, at);
      [1, 1.73, 2.91].forEach((h, i) => tone("triangle", f * h, f * h * 0.99, 0.16 - i * 0.03, (0.05 * g * dull) / (i + 1), at));
      nz(0.07, 1400 * dull, 500, 0.1 * g, "lowpass", 1, at);
    };
  },
  // open grating: a thin clang and the bars buzzing against each other
  grate: (nz, tone) => {
    const f = 700 + Math.random() * 300;
    return (g, at, dull) => {
      nz(0.02, 6500 * dull, 3000, 0.3 * g, "highpass", 0.8, at);
      tone("sine", 170, 80, 0.05, 0.2 * g, at);
      [1, 1.58, 2.9].forEach((h, i) => tone("triangle", f * h, f * h * 0.99, 0.18 - i * 0.04, (0.07 * g * dull) / (i + 1), at));
      nz(0.16, 2600 * dull, 1500, 0.14 * g, "bandpass", 7, at + 0.008);
    };
  },
  // wood: a hollow thock and splinters crackling off
  wood: (nz, tone) => (g, at, dull) => {
    tone("sine", 230, 120, 0.06, 0.3 * g, at);
    nz(0.06, 1300 * dull, 600, 0.2 * g, "bandpass", 2, at);
    if (dull === 1)
      for (let i = 0; i < 5; i++)
        nz(
          0.008 + Math.random() * 0.012,
          3500 + Math.random() * 3000,
          2500,
          0.08 * g,
          "highpass",
          1,
          at + 0.01 + Math.random() * 0.05,
        );
  },
  // packed dirt: a soft thud and a spray of grit pattering down
  dirt: (nz, tone) => (g, at, dull) => {
    tone("sine", 90, 45, 0.08, 0.3 * g, at);
    nz(0.07, 900 * dull, 300, 0.2 * g, "lowpass", 0.8, at);
    if (dull === 1)
      for (let i = 0; i < 7; i++)
        nz(
          0.01 + Math.random() * 0.015,
          1500 + Math.random() * 2000,
          900,
          0.05 * g,
          "bandpass",
          1.5,
          at + 0.04 + Math.random() * 0.22,
        );
  },
  // padding and matting: a dull thwap, swallowed at once
  soft: (nz, tone) => (g, at) => {
    tone("sine", 120, 60, 0.05, 0.22 * g, at);
    nz(0.05, 650, 250, 0.18 * g, "lowpass", 0.8, at);
  },
  // glass: a tick and a little tinkle
  glass: (nz, tone) => (g, at, dull) => {
    nz(0.03, 7000, 4000, 0.18 * g, "highpass", 1, at);
    if (dull === 1)
      for (let i = 0; i < 3; i++) tone("triangle", 3000 + Math.random() * 2500, 2500, 0.05, 0.03 * g, at + 0.02 + i * 0.04);
  },
  // a body through a suit: a short wet thwack
  flesh: (nz, tone) => (g, at, dull) => {
    tone("sine", 150, 60, 0.07, 0.3 * g, at);
    nz(0.05, 1100 * dull, 400, 0.22 * g, "bandpass", 1.2, at);
  },
};
for (const m in IMPACTS)
  SFX["imp_" + m] = (nz, tone, k, taps) => {
    const hit = IMPACTS[m](nz, tone);
    hit(1, 0, 1);
    taps.forEach(([at, g]) => hit(g * 0.8, at, 0.5));
  };

// ---- a shot in a room: the report ringing round it, and the round through the air ----
// on top of the gun's own sound and the room's echo: the crack coming back off the nearest walls and ceiling (early),
// the boom slapping back off the far walls (taps), and in a steel room the plates themselves humming for as long as
// the room rings. A silenced gun barely starts it; a heavy one fills the room
function gunReport(nz, tone, R, k) {
  const q = k.startsWith("sgun") ? 0.25 : k === "gunH" ? 1.35 : k === "gunL" ? 0.8 : k === "gunE" ? 0.7 : 1;
  for (const [ms, g] of R.early || []) nz(0.05, 2600, 900, 0.1 * g * q * Math.min(1, R.wet * 3), "bandpass", 0.8, ms / 1000);
  R.taps.forEach(([at, g], i) => {
    nz(0.14 + i * 0.05, 1900 / (i + 1), 260, 0.42 * g * q, "lowpass", 0.8, at);
    tone("sine", 95, 40, 0.12, 0.18 * g * q, at);
  });
  if (R.ring) {
    const r = 0.96 + Math.random() * 0.08,
      ring = Math.min(1.4, R.len);
    [97, 131, 177, 233, 311].forEach((f, i) =>
      tone(
        i % 2 ? "triangle" : "sine",
        f * r,
        f * r * 0.99,
        ring * (1 - i * 0.12),
        (0.014 * q * R.ring * 4) / (1 + i * 0.4),
        0.02,
      ),
    );
  }
}
// your round going downrange: a short tearing zip, longer the further it flies
SFX.zipS = nz => nz(0.06, 5200, 2200, 0.05, "bandpass", 1.6, 0.01);
SFX.zipL = nz => {
  nz(0.16, 5600, 1300, 0.06, "bandpass", 1.4, 0.01);
  nz(0.12, 2400, 900, 0.025, "bandpass", 1, 0.06);
};
// a round passing close by you: the sharp snap of it breaking the air, then its whine
SFX.snap = (nz, tone) => {
  nz(0.012, 8000, 4000, 0.32, "highpass", 0.9);
  nz(0.05, 3600, 1800, 0.1, "bandpass", 2, 0.006);
  tone("sine", 2600 + Math.random() * 600, 700, 0.12, 0.05, 0.01);
};
// a round passing you: a zip, longer for a long flight (none in vacuum or up close)
function bulletFlight(ax, ay, bx, by) {
  const d = Math.hypot(bx - ax, by - ay);
  if (roomNow() === "vacuum" || d < 1.5) return;
  sfx(d > 8 ? "zipL" : "zipS", Math.min(1, 0.5 + d / 20));
}
