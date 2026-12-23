// ===== cutscene staging on a deck: what a scene does to the room and its people beyond walking and talking =====
// The cues in CUTSCENES.md "On the deck": a hit (a hard shake, a flash, everyone thrown), the lights cutting to red
// emergency light, a broken panel spitting sparks and smoke, a breach cut round a door until it gives, doors held shut
// or forced, a closet door swinging, torches sweeping, someone knocked out and lying limp, carried off by one or two
// others, things held, dropped and picked up, and a camera hidden behind a closet's louvres looking out.
// Like the rest of 18m it is all worked out from the scene's clock: the light map, the particles and the louvre mask are
// built fresh for each frame, so any moment draws on its own. 18m calls in here: stageCue / stageActorCue when compiling,
// stageState / stageResolve from actorAt, stageDoors from cutDoors, cutStage when the camera is set, stageBody when a
// person is drawn, stageFront after the frame's post settings, stageSound when the sound is laid out.

// the numbers: how a hit throws people, the red emergency light, a broken panel's sparks and light, the torches, the
// louvres, the closet door's swing, a carry's lift
const STAGE = {
  hit: { len: 1.6, lean: 0.3, shake: 2.2, flash: [112, 94, 72], flashLen: 0.2 },
  // the red emergency light: its colour, strength and reach (of each lamp's own radius), the wash over the frame (grade: how far each pixel's colour turns
  // to red light, its brightness kept; hue: red light's share of each channel), the haze it reddens
  red: {
    c: [255, 46, 38],
    i: 0.5,
    reach: 0.7,
    tint: [3, 0.3, 0.3],
    grade: 0.26,
    hue: [2.1, 0.32, 0.4],
    fog: [16, 7, 10],
    dens: 1.3,
  },
  air: { amb: 2.6, gain: 2.7 }, // the dark air of `air dark 1`: how dark an unlit surface is, how strongly lamps light (04a AMB, LGAIN)
  // a lamp-lit room's warm light (grade warm K): lit surfaces turn this hue (as red's), rose and amber; dark stays cold
  warm: { hue: [1.75, 0.74, 0.68] },
  // smoke cue: a cigarette's wisp (puffs a second, life, how fast it rises, how far it wavers) and a room's slow haze
  wisp: { rate: 12, life: 4, rise: 0.2, curl: 0.05 },
  haze: { n: 7, life: 14, size: 0.55, reach: 0.9 },
  // a charge going off: how long its smoke hangs; its light (reach, power, how fast it dies, colour); fire, sparks and smoke: how many, how
  // fast they fly out (cells a second), how long they last
  blast: {
    life: 4,
    r: 5,
    i: 3.2,
    fall: 3.4,
    c: [255, 176, 104],
    fire: [16, 3.4, 0.5],
    spark: [34, 4.2, 0.8],
    smoke: [16, 1.3, 3.4],
  },
  boots: { every: 0.62, n: 7, life: 1.5 }, // on the hull above: seconds a step, bits of dust it shakes down, how long they fall
  // the scene's own lamps (lamp cue): their colours
  lamps: { warm: [255, 168, 92], cold: [150, 196, 235], red: [255, 46, 38] },
  spark: { c: [255, 168, 92], r: 2.4, i: 0.9, speed: 2.2 },
  torch: {
    r: 5,
    i: 1.3,
    half: 0.34,
    c: [232, 226, 206],
    z: 0.5,
    sweep: 0.3,
    len: 3.2,
    glare: [64, 70, 80],
    pool: 1.8,
    poolI: 2.3,
    aim: 4,
  }, // glare: the wash over the frame when one shines in your eyes; pool, poolI: how wide and strong the light lies round a spot on the deck it is held on; aim: held on something further off, it reaches this many times as far
  // the louvres before your eyes: few, thin (your eye is close to them), top: how much of the gap you look through lies above the horizon (the
  // rest is below it, where things happen), lit: their lips under a torch
  slats: {
    n: 3.4,
    open: 0.92,
    top: 0.36,
    body: [5, 6, 9],
    rim: [46, 54, 66],
    redRim: [110, 30, 30],
    lit: [215, 224, 236],
    edge: 0.06,
  },
  rim: { cold: [62, 78, 104], red: [150, 34, 30], redK: 0.4, k: 0.9, depth: 0.8 }, // the rim light on the cast: colours, strength, how much further the background must be
  swing: 1.5,
  lift: 0.9,
};
// the cues it reads: commands of their own, and things a person does
const STAGE_CUES = ["hit", "lights", "air", "sparks", "breach", "door", "lamp", "smoke", "gate", "part", "boots", "blast"],
  STAGE_VERBS = ["knock", "carry", "hold", "take", "drop", "torch", "stow"];
// power cells in a banded stack of n, as people hand them over (in your own hand: 13s heldCells): 0.18 x 0.12 m, 2 to 4 cm a cell
const cellStack = n =>
  model(
    9,
    6,
    n + 2,
    k => {
      k.box(0, 8, 0, 5, 0, 0, 15);
      for (let z = 1; z <= n; z++) {
        k.bev(0, 8, 0, 5, z, z, z & 1 ? 13 : 14, 1);
        for (const y of [0, 5]) k.box(1, 7, y, y, z, z, 20);
      }
      k.box(4, 4, 0, 5, 0, n + 1, 15); // the band round them
    },
    107,
  );
// things a scene's cast can hold (cast pkg = item package at X Y): their models
const STAGE_ITEMS = {
  package: PROP_M.package, // the stranger's package, the same one as at the bar (04-surfaces)
  cells: cellStack(5), // five power cells in a band: Hob's rent change
  cells1: cellStack(1),
  cells2: cellStack(2),
  cells3: cellStack(3),
  brick: PROP_M.brick, // a ration brick and a charge pack, traded in the row (04d-berth)
  pack: PROP_M.pack,
  // a thrown charge, a short grey canister with a lamp on its end (it rolls across a deck and goes off)
  charge: model(
    8,
    6,
    6,
    k => {
      k.bev(0, 7, 0, 5, 0, 5, 15, 1);
      k.box(1, 2, 1, 4, 5, 5, 19);
      k.box(5, 6, 1, 4, 5, 5, 14);
    },
    64,
  ),
  // what someone carries off when there is no time: a blanket rolled round it all, tied twice
  bundle: model(
    18,
    10,
    10,
    k => {
      k.cylX(4.5, 4.5, 4.4, 0, 17, 2);
      for (const x of [4, 13]) k.cylX(4.5, 4.5, 4.8, x, x + 1, 15);
      k.box(1, 3, 3, 6, 8, 9, 13);
    },
    64,
  ),
  // a pawned parcel in grey wrap with a paper tag tied to its cord (the pawn shop's boy shelves them): 0.3 x 0.2 x 0.17 m
  parcel: model(
    9,
    6,
    5,
    k => {
      k.bev(0, 8, 0, 5, 0, 4, 14, 1);
      k.box(4, 4, 0, 5, 0, 4, 15);
      k.box(4, 5, 5, 5, 1, 3, 12);
    },
    64,
  ),
  // a ledger held open in the hand or laid on a desk: dark covers, two pale pages with ruled lines: 0.28 x 0.2 m
  ledger: model(
    8,
    6,
    2,
    k => {
      k.box(0, 7, 0, 5, 0, 0, 15);
      k.box(0, 3, 0, 5, 1, 1, 12);
      k.box(4, 7, 0, 5, 1, 1, 12);
      for (const y of [1, 3]) k.box(1, 6, y, y, 1, 1, 14);
    },
    64,
  ),
  // a tin from the store's shelves: a steel can with a paper band, 0.1 m across, 0.13 m tall
  tin: model(
    3,
    3,
    4,
    k => {
      k.box(0, 2, 0, 2, 0, 3, 13);
      k.box(0, 2, 0, 2, 1, 2, 12);
    },
    64,
  ),
  // a broom held in the hand, at a person's scale (64 to a cell, 0.62 cell long: up to the chest; PROP_M.broom is a
  // leaning prop's, taller than whoever holds it): a thin handle, a bound head of straw
  broom: model(
    6,
    6,
    40,
    k => {
      k.box(2, 3, 2, 3, 9, 39, 2);
      k.bev(0, 5, 1, 4, 0, 8, 3);
      k.box(0, 5, 1, 4, 0, 0, 4);
      k.box(1, 4, 1, 4, 8, 9, 13);
    },
    64,
  ),
};
// particle kinds of its own (05c): molten metal cooling along a cut, and the dust lit up in a torch beam
fxBake("slag", {
  draw: "glow",
  ramp: [
    [0, 255, 245, 200, 1.6],
    [0.08, 255, 170, 80, 1],
    [0.4, 220, 70, 30, 0.45],
    [1, 120, 30, 20, 0],
  ],
  s0: 0.03,
  s1: 0.02,
  drag: 0,
  g: 0,
  soft: 0,
});
// a cigarette's smoke (a pale thread that wavers and spreads) and the slow haze that hangs in a smoky room, both shown
// as bright as the light where they are (cutStage)
fxBake("wisp", {
  draw: "smoke",
  ramp: [
    [0, 196, 184, 190, 0],
    [0.05, 200, 186, 192, 0.5],
    [0.45, 176, 162, 170, 0.22],
    [1, 150, 140, 152, 0],
  ],
  s0: 0.006,
  s1: 0.07,
  drag: 0,
  g: 0,
  soft: 0.2,
});
fxBake("haze", {
  draw: "smoke",
  ramp: [
    [0, 150, 128, 132, 0],
    [0.3, 150, 128, 132, 0.07],
    [0.7, 140, 120, 128, 0.06],
    [1, 130, 116, 126, 0],
  ],
  s0: 0.3,
  s1: 0.7,
  drag: 0,
  g: 0,
  soft: 0.5,
});
// grit shaken off a ceiling: pale specks that fall and fade (boots cue)
fxBake("grit", {
  draw: "smoke",
  ramp: [
    [0, 150, 140, 128, 0.75],
    [0.7, 128, 118, 108, 0.5],
    [1, 110, 102, 96, 0],
  ],
  s0: 0.007,
  s1: 0.012,
  drag: 0,
  g: 0,
  soft: 0,
});
fxBake("beam", {
  draw: "glow",
  ramp: [
    [0, 255, 246, 226, 0.5],
    [1, 255, 246, 226, 0.5],
  ],
  s0: 0.06,
  s1: 0.06,
  drag: 0,
  g: 0,
  soft: 0.15,
});
// a number from 0 to 1 that is always the same for the same a, b: chance laid out by the clock
const luck = (a, b = 0) => {
  const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
// smooth 0..1 between t0 and t1
const ramp01 = (t, t0, d) => (d > 0 ? EASE.inout(clamp((t - t0) / d, 0, 1)) : t >= t0 ? 1 : 0);

// ---- compiling ----
// a fresh scene's staging lists
function stageInit(sc) {
  sc.stage = {
    hits: [],
    lights: [],
    sparks: [],
    breaches: [],
    doors: [],
    lamps: [],
    smokes: [],
    gates: [],
    parts: [],
    boots: [],
    air: [],
    blasts: [],
  };
}
// a staging command: hit, lights, sparks, breach, door
function stageCue(sc, c) {
  const w = c.words,
    k = w[0],
    bad = c.bad,
    st = sc.stage,
    t0 = c.t0;
  if (k === "hit") {
    // hit [AMOUNT] [from DIR]: the camera shakes hard, a flash, everyone standing is thrown away from DIR
    const n = isNaN(+w[1]) ? 1 : +w[1],
      o = optsOf(w.slice(isNaN(+w[1]) ? 1 : 2), bad),
      a = o.from ? dirOf(sc, o.from, { x: 0, y: 0 }, t0, bad) : null;
    st.hits.push({ t0, amt: n, a, ln: c.ln });
    sc.shakes.push({ t0, t1: t0 + STAGE.hit.len, amt: n * STAGE.hit.shake });
    c.t1 = t0 + STAGE.hit.len;
  } else if (k === "gate") {
    // gate NAME [for D]: a life scene's clock waits here (18v lifeGate) until the game opens it (lifeGo), or D s have passed
    st.gates.push({ t0, name: w[1], max: optsOf(w.slice(2), bad).for ?? 0, ln: c.ln });
  } else if (k === "part") {
    // part [NAME [then OTHER]]: from here to the next part is what they do for one line of a talk with you (18v lifePart); no name: the
    // end of them. then: it leaves them in the middle of something (a hand held out), and the part OTHER, or one more, goes on from there
    st.parts.push({ t0, name: w[1], then: w[2] === "then" ? w.slice(3).filter(q => q !== ",") : null, ln: c.ln });
  } else if (k === "lights") {
    // lights red|off|on [over D]: the lamps stutter and die, the red emergency light comes up (or back to normal)
    if (!["red", "off", "on"].includes(w[1])) bad("lights red, lights off or lights on");
    const d = optsOf(w.slice(2), bad).over ?? (w[1] === "red" ? 1.6 : 0.6);
    st.lights.push({ t0, d, mode: w[1] });
    c.t1 = t0 + d;
  } else if (k === "air") {
    // air dark K [over D]: what no lamp reaches goes darker, and lamps and torches stand out harder against it (0: the room's own light)
    if (w[1] !== "dark" || isNaN(+w[2])) bad("air dark K [over D]");
    const d = optsOf(w.slice(3), bad).over ?? 1;
    st.air.push({ t0, d, to: +w[2] });
    c.t1 = t0 + d;
  } else if (k === "lamp") {
    // lamp X Y [Z] [radius R] [power I] [warm|cold|red] [keep] [unseen] [stutter] [for D]: a light of the scene's own (a
    // practical or a key light on a dark face). It dies with the deck's lamps unless keep; a red one comes up with the
    // emergency light; unseen: no glow of its own, only its light on things; stutter: a tube knocked loose
    const r = posWords(w, 1);
    if (!r || r.p.x === undefined) bad("lamp needs a place: lamp X Y [Z]");
    const o = optsOf(w.slice(r.i), bad),
      kind = o.red ? "red" : o.cold ? "cold" : "warm";
    st.lamps.push({
      t0,
      t1: t0 + (o.for ?? 1e9),
      x: r.p.x,
      y: r.p.y,
      z: r.p.z,
      r: o.radius ?? 2.2,
      i: o.power ?? 0.6,
      kind,
      keep: !!o.keep,
      unseen: !!o.unseen,
      stutter: !!o.stutter,
    });
  } else if (k === "smoke") {
    // smoke X Y [Z] [for D] [haze], or smoke ID: a cigarette's wisp curling up (off ID's right hand, following it), or
    // a slow haze drifting round the place, catching the light
    const r = posWords(w, 1);
    if (!r) bad("smoke needs a place or someone: smoke X Y [Z], smoke ID");
    const who = r.p.name && sc.actors[r.p.name] ? r.p.name : null,
      p = who ? null : placeOf(sc, r.p, t0, bad),
      o = optsOf(w.slice(r.i), bad);
    st.smokes.push({
      t0,
      t1: t0 + (o.for ?? 1e9),
      who,
      x: p && p.x,
      y: p && p.y,
      z: (p && p.z) ?? 0.45,
      haze: !!o.haze,
      ln: c.ln,
      at: {},
    });
    c.t1 = t0 + (o.for ?? 0);
  } else if (k === "boots") {
    // boots X Y to X Y [over D] [every S]: someone walks on the hull above, from here to there: each step thuds through the plates and shakes
    // dust off the ceiling
    const r = posWords(w, 1),
      o = r ? optsOf(w.slice(r.i), bad) : {};
    if (!r || !o.to) bad("boots X Y to X Y [over D] [every S]");
    const p = placeOf(sc, r.p, t0, bad),
      q = placeOf(sc, o.to, t0, bad),
      d = o.over ?? 4,
      n = Math.max(1, Math.round(d / (o.every ?? STAGE.boots.every)));
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        t = t0 + d * u + (i & 1 ? 0.04 : 0);
      st.boots.push({ t, x: p.x + (q.x - p.x) * u + (i & 1 ? 0.07 : -0.07), y: p.y + (q.y - p.y) * u, ln: c.ln + i });
      sc.fire.push({ t, sfx: "hullstep", vol: i & 1 ? 0.8 : 1, at: [p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * u] });
    }
    c.t1 = t0 + d;
  } else if (k === "blast") {
    // blast X Y [Z] [size S]: a charge goes off there: its flash and fire, sparks, smoke rolling out, and its light on the room (hit throws people)
    const r = posWords(w, 1);
    if (!r || r.p.x === undefined) bad("blast X Y [Z] [size S]");
    st.blasts.push({ t0, x: r.p.x, y: r.p.y, z: r.p.z ?? 0.12, size: optsOf(w.slice(r.i), bad).size ?? 1, ln: c.ln });
    c.t1 = t0 + STAGE.blast.life;
  } else if (k === "sparks") {
    // sparks X Y [Z] [for D]: a broken panel spitting sparks and smoke, flickering warm light round it
    const r = posWords(w, 1);
    if (!r || r.p.x === undefined) bad("sparks needs a place: sparks X Y [Z]");
    const o = optsOf(w.slice(r.i), bad),
      p = r.p;
    st.sparks.push({ t0, t1: t0 + (o.for ?? 1e9), x: p.x, y: p.y, z: p.z ?? 0.7, out: wallOut(p.x, p.y), ln: c.ln });
    c.t1 = t0 + (o.for ?? 0);
  } else if (k === "breach") {
    // breach X Y [for D] [from DIR]: a cutter runs round the door at cell X Y from the far side; it is held shut until
    // then, and bursts open at the end
    const x = +w[1],
      y = +w[2];
    if (!MAP[y] || MAP[y][x] !== "D") bad("breach needs a door's cell: breach X Y");
    const o = optsOf(w.slice(3), bad),
      d = o.for ?? 5,
      way = o.from ? dirOf(sc, o.from, { x: 0, y: 0 }, t0, bad) : null,
      ew = way === null ? !solid(x - 1, y) && !solid(x + 1, y) : Math.abs(Math.cos(way)) > 0.5, // (which way its passage runs)
      from = way ?? (ew ? PI : -PI / 2),
      out = ew ? [Math.cos(from) < 0 ? 1 : -1, 0] : [0, Math.sin(from) < 0 ? 1 : -1];
    st.breaches.push({ t0, t1: t0 + d, x, y, ew, out });
    st.doors.push({ t0: 0, d: 0, key: y * MW + x, to: 0 }, { t0: t0 + d, d: 0.3, key: y * MW + x, to: 1 });
    c.t1 = t0 + d;
  } else {
    // door X Y open|shut|auto [over D], or door closet open|shut [over D]: a deck door or a closet door held or moved
    const cell = !isNaN(+w[1]),
      mode = w[cell ? 3 : 2],
      o = optsOf(w.slice(cell ? 4 : 3), bad);
    if (!["open", "shut", "auto"].includes(mode)) bad("door X Y open|shut|auto, or door closet open|shut");
    let key;
    if (cell) {
      if (!MAP[+w[2]] || MAP[+w[2]][+w[1]] !== "D") bad(`there is no door at ${w[1]} ${w[2]}`);
      key = +w[2] * MW + +w[1];
    } else {
      if (!PROPS.some(p => p.m === w[1] && PROP_M[p.m + "Door"])) bad(`no ${w[1]} with a door on this deck`);
      key = w[1];
    }
    const d = o.over ?? (cell ? 0.3 : 0.6);
    st.doors.push({ t0, d, key, to: mode === "open" ? 1 : mode === "shut" ? 0 : null });
    c.t1 = t0 + d;
  }
}
// which way is out of the wall next to (x, y): a unit vector into the room
function wallOut(x, y) {
  let ox = 0,
    oy = 0;
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    if (solid(x + dx * 0.3, y + dy * 0.3)) {
      ox -= dx;
      oy -= dy;
    }
  const l = Math.hypot(ox, oy) || 1;
  return [ox / l, oy / l];
}
// a person's staging cue: knock, carry, hold, take, drop, torch (cue: the one actorCue started)
function stageActorCue(sc, a, c, cue) {
  const w = c.words,
    v = w[1],
    bad = c.bad,
    t0 = c.t0;
  const thing = (i, what) => {
    const b = sc.actors[w[i]];
    if (!b || (what === "item") !== !!b.item) bad(`${a.id} ${v} needs ${what === "item" ? "an item" : "someone"} from the cast`);
    return b;
  };
  cue.stage = v;
  if (v === "knock") {
    // knock [toward DIR]: they go down limp, falling toward DIR (backwards unless told)
    const o = optsOf(w.slice(2), bad),
      s = actorAt(sc, a.id, t0);
    cue.dir = o.to ? dirOf(sc, o.to, s, t0, bad) : s.fa + PI;
    cue.t1 = t0 + 0.45;
  } else if (v === "carry") {
    // carry B [with C] [over D] [resist R]: B is lifted (over D) and carried: over the shoulder, or between them, C behind
    // B's head walking in their steps (18tc); carry B down [over D]: the two lay them down again
    const b = thing(2),
      o = optsOf(w.slice(3), bad),
      mate = w[3] === "with" ? thing(4) : null,
      down = w.includes("down"),
      d = o.over ?? (down ? CARRY2.lower : mate ? CARRY2.lift : STAGE.lift);
    cue.down = down;
    cue.mate = mate && mate.id;
    cue.body = b.id;
    cue.t1 = t0 + d;
    if (down) return actSetDown(sc, a, b, t0, d);
    b.cues.push({ t0, t1: t0 + d, stage: "carried", lead: a.id, mate: cue.mate, ln: c.ln });
    if (mate) actCarry(sc, a, mate, b, t0, d, o.resist); // they step into place, squat and lift him between them (18tc)
    b.cues.sort((p, q) => p.t0 - q.t0);
  } else if (v === "hold" || v === "take") {
    // hold ITEM: it's in their hands now; take ITEM [over D]: they stoop, pick it up and stand holding it
    const it = thing(2, "item"),
      d = v === "take" ? (optsOf(w.slice(3), bad).over ?? 1.2) : 0;
    cue.item = it.id;
    cue.t1 = t0 + d;
    it.cues.push({ t0, t1: t0 + d, stage: "held", by: a.id, ln: c.ln });
    it.cues.sort((p, q) => p.t0 - q.t0);
  } else if (v === "drop") {
    // drop ITEM [to PLACE] [over D]: it leaves their hands and lands there (at their feet unless told), tumbling
    const it = thing(2, "item"),
      o = optsOf(w.slice(3), bad),
      s = actorAt(sc, a.id, t0),
      p = o.to ? placeOf(sc, o.to, t0, bad) : { x: s.x + Math.cos(s.fa) * 0.3, y: s.y + Math.sin(s.fa) * 0.3 },
      at = actorAt(sc, it.id, t0),
      h = { x: at.x, y: at.y, z: s.body ? Math.max(0.05, s.hz - 0.12) : at.z || 0 }; // from where it is in their hands (18t), or under someone thrown down
    actLetGo(sc, it, t0, 0.25);
    cue.t1 = t0 + (o.over ?? 0.6);
    it.cues.push({ t0, t1: cue.t1, stage: "fall", from: h, to: { x: p.x, y: p.y, z: 0 }, spin: 2 + luck(c.ln) * 4 });
    it.cues.sort((p, q) => p.t0 - q.t0);
  } else if (v === "stow") {
    // stow [off]: the gun goes away (slung, holstered): their body is the unarmed one from now on; stow off takes it out again
    cue.stow = w[2] !== "off";
  } else {
    // torch on|off|sweep: a light on their gun, still or sweeping side to side as they search; torch at X Y [Z]: held on a spot (Z: how high it
    // is); torch at ID [Z]: held on someone, following them
    if (!["on", "off", "sweep", "at"].includes(w[2])) bad("torch on, torch off, torch sweep or torch at X Y [Z] | ID [Z]");
    const r = w[2] === "at" && posWords(w, 3),
      who = r && r.p.name && sc.actors[r.p.name] ? r.p.name : null;
    if (w[2] === "at" && !r) bad("torch at X Y [Z] | ID [Z]");
    cue.torch = w[2] === "off" ? null : who ? { who, z: +(w[4] ?? 0.5) } : r ? placeOf(sc, r.p, t0, bad) : w[2];
  }
}

// ---- people and things at a moment (from actorAt) ----
// one staging cue passed in actorAt: k is how far through it is (0..1)
function stageState(sc, s, c, t, k) {
  const v = c.stage;
  if (v === "knock") Object.assign(s, { down: true, fall: { t0: c.t0, dir: c.dir }, hold: null, mv: false });
  else if (v === "carry")
    c.mate || c.down || Object.assign(s, { hold: "carry", lift: k, carryT: c.t0 }); // between two: acted (18tc)
  else if (v === "carried") s.carried = c;
  else if (v === "follow") Object.assign(s, { follow: c, hold: "lift" });
  else if (v === "haul") carry2Haul(sc, s, c, t);
  else if (v === "take") {
    // stoop for the first part, stand back up holding it
    s.stoop = k < 0.7 ? Math.sin((k / 0.7) * PI) : 0;
    s.hold = k >= 0.55 ? "hold" : null;
  } else if (v === "hold") s.hold = "hold";
  else if (v === "held") Object.assign(s, { by: c.by, grab: c, fallen: null });
  else if (v === "fall") Object.assign(s, { by: null, fallen: c, fk: k });
  else if (v === "torch") s.torch = c.torch;
  else if (v === "stow") s.stowed = c.stow;
}
// a person's gun away or in hand (the `stow` cue, from actorAt's s.stowed): their body, its poses and its acted frames are
// swapped for the unarmed (gun 0) or the armed ones, each kept with its own caches
function stageArms(a, stowed) {
  if (a.item || a.prop || a.ship || (!a.look.gun && !a.vars)) return;
  const want = stowed ? "plain" : "armed";
  if ((a.hand || "armed") === want) return;
  const V = (a.vars = a.vars || {});
  V[a.hand || "armed"] = { look: a.look, set: a.set, poses: a.poses, act: a.act };
  if (!V[want]) {
    const look = { ...V.armed.look, gun: 0 };
    V[want] = { look, set: personSet(look, true), poses: {}, act: null };
  }
  ({ look: a.look, set: a.set, poses: a.poses, act: a.act } = V[want]);
  a.hand = want;
}
// what a person or thing's own cues can't say alone: someone carried, walking in another's steps, an item in hands
function stageResolve(sc, id, s, t) {
  const a = sc.actors[id];
  if (s.body) bodyState(sc, s, t); // others have hold of them (18tb)
  if (s.haul) carry2Face(sc, s, t); // the front one of a two-person carry (18tc)
  if (s.follow) {
    const f = s.follow,
      L = actorAt(sc, f.lead, t),
      p = trailPoint(sc, f, t);
    Object.assign(s, {
      x: p.x,
      y: p.y,
      fa: p.fa,
      mv: L.mv,
      ph: L.ph + 0.5,
      gait: L.gait,
      mode: L.mode,
      vis: L.vis,
      pose: "idle",
      lift: L.lift,
    });
  }
  if (s.carried) {
    const c = s.carried,
      L = actorAt(sc, c.lead, t),
      M = c.mate ? actorAt(sc, c.mate, t) : null;
    s.x = M ? (L.x + M.x) / 2 : L.x;
    s.y = M ? (L.y + M.y) / 2 : L.y;
    s.vis = L.vis;
    s.down = true;
  }
  if (a.item) {
    s.down = true;
    if (s.by) {
      const H = actorAt(sc, s.by, t),
        h = stageHeldAt(H),
        g = s.grab,
        k = g.t1 > g.t0 ? clamp((t - g.t0 - (g.t1 - g.t0) * 0.35) / ((g.t1 - g.t0) * 0.3), 0, 1) : 1,
        e = EASE.inout(k);
      // picked up: from where it lay to the hands, partway through the stoop
      s.x += (h.x - s.x) * e;
      s.y += (h.y - s.y) * e;
      s.z = (s.z || 0) + (h.z - (s.z || 0)) * e;
      if (k >= 1) s.fa = H.fa;
      s.vis = s.vis && (k < 1 || H.vis);
    } else if (s.fallen) {
      // thrown or dropped: an arc to where it lands, a little hop, and it lies there turned
      const c = s.fallen,
        k = s.fk,
        f = Math.min(1, k / 0.8),
        hop = k > 0.8 ? Math.sin(((k - 0.8) / 0.2) * PI) * 0.03 : 0;
      s.x = c.from.x + (c.to.x - c.from.x) * f;
      s.y = c.from.y + (c.to.y - c.from.y) * f;
      s.z = Math.max(0, c.from.z * (1 - f) + Math.sin(f * PI) * 0.18) + hop;
      s.fa = c.spin * f;
      s.tumble = k < 0.8 ? Math.sin(f * PI) * 0.9 : 0;
    }
  }
}
// where the hands of someone holding something are (a rough point in front of the chest, for items and the camera)
const stageHeldAt = s => ({
  x: s.x + Math.cos(s.fa) * 0.17,
  y: s.y + Math.sin(s.fa) * 0.17,
  z: (s.stoop ? 0.45 - s.stoop * 0.3 : 0.45) + (s.up || 0),
});
// where someone walking in another's steps is: gap behind the lead along the path the lead has walked since the carry
// began (and before that, the straight line back to where they stood), facing along it
function trailPoint(sc, f, t) {
  if (!f.trail && sc.dur !== undefined) {
    // the lead's path from the start of the carry to the end of the scene, sampled every 0.05 s
    f.trail = [];
    for (let u = f.t0; u <= sc.dur + 0.05; u += 0.05) {
      const q = actorAt(sc, f.lead, u);
      f.trail.push({ x: q.x, y: q.y });
    }
  }
  const tr = f.trail || [],
    n = Math.min(tr.length - 1, Math.floor((t - f.t0) / 0.05)),
    L = actorAt(sc, f.lead, t);
  const left = f.gap1 === undefined ? f.gap : f.gap + (f.gap1 - f.gap) * smooth01((t - f.g0) / f.d),
    far = q => Math.hypot(q.x - L.x, q.y - L.y);
  // back along the lead's path to the first point that is `left` away in a straight line (what is carried between
  // them is rigid: round a corner the one behind keeps the same distance, not the same length of path)
  let prev = { x: L.x, y: L.y };
  for (let i = n; i >= -1; i--) {
    const q = i >= 0 ? tr[i] : f.start;
    if (far(q) >= left || i < 0) {
      const a = far(prev),
        b = far(q),
        k = b - a > 1e-6 ? clamp((left - a) / (b - a), 0, 1) : 1,
        x = prev.x + (q.x - prev.x) * k,
        y = prev.y + (q.y - prev.y) * k;
      return { x, y, fa: Math.atan2(L.y - y, L.x - x) };
    }
    prev = q;
  }
  return { x: f.start.x, y: f.start.y, fa: 0 };
}

// ---- doors ----
// doors and closet doors the script holds or moves, over what cutDoors worked out (deck doors: DOORS[key].open)
function stageDoors(sc, t) {
  const st = sc.stage;
  if (!st) return;
  const last = {};
  for (const d of st.doors) if (d.t0 <= t) (last[d.key] = last[d.key] || []).push(d);
  for (const key in last) {
    const list = last[key],
      d = list[list.length - 1];
    if (d.to === null) continue;
    const from = list.length > 1 ? (list[list.length - 2].to ?? 0) : 1 - d.to,
      v = from + (d.to - from) * ramp01(t, d.t0, d.d);
    if (DOORS[key]) DOORS[key].open = v;
    else sc.closets = { ...(sc.closets || {}), [key]: v };
  }
}

// ---- the room at this moment: lamps, emergency light, torches, sparks, smoke ----
// the room for the scene's clock: called each frame when the camera is set (cutCam)
function cutStage(sc, t, still) {
  if (sc.space || !LM) return;
  const lights = stageLamps(sc, t);
  if (sc.stage.air.length) stageAir(sc, t);
  if (still) return (stageClosets(sc), stageLit(lights)); // a life scene that has ended: its light stays, its sparks and beams are over
  stageClosets(sc);
  fxClear(); // the scene's particles are built fresh for this moment
  for (const sp of sc.stage.sparks) if (t >= sp.t0 && t < sp.t1) sparkPanel(sp, t, lights);
  for (const b of sc.stage.breaches) if (t >= b.t0) breachCut(b, t, lights);
  for (const sm of sc.stage.smokes) if (t >= sm.t0 && t < sm.t1) (sm.haze ? hazeDrift : smokeWisp)(sc, sm, t);
  for (const b of sc.stage.boots) if (t >= b.t && t < b.t + STAGE.boots.life) bootGrit(b, t - b.t);
  for (const b of sc.stage.blasts) if (t >= b.t0 && t < b.t0 + STAGE.blast.life) blastFire(b, t - b.t0, lights);
  sc.glare = 0;
  for (const id of sc.order) {
    const s = actorAt(sc, id, t);
    if (s.torch && s.vis && !s.down) torchBeam(sc, s, t, id, lights);
  }
  stageLit(lights);
}
// the scene's lights on the room, over the room's own (kept in CUT.dl until the scene ends)
function stageLit(lights) {
  DLIGHTS = (CUT.dl = CUT.dl || DLIGHTS.filter(l => l.k !== "scene")).concat(lights);
  updLight();
}
// how lit the deck's lamps are (0..1) and how strong the red emergency light is, at time t
function lightLevels(sc, t) {
  let lamp = 1,
    red = 0;
  for (const L of sc.stage.lights) {
    if (t < L.t0) break;
    const k = clamp((t - L.t0) / L.d, 0, 1),
      was = lamp,
      wasR = red;
    if (L.mode === "red" || L.mode === "off") {
      // the lamps stutter as they die: on, off, a weak buzz, gone
      const flick = luck(Math.floor(t * 22), L.t0) < 0.55 * (1 - k) ? 1 : 0.06;
      lamp = was * (k < 1 ? flick * (1 - k * k) : 0);
      // the emergency light catches late, stuttering on
      const catchOn = k >= 1 ? 1 : (luck(Math.floor(t * 14), 3) < 0.75 ? 1 : 0.3) * ramp01(k, 0.55, 0.45);
      red = L.mode === "red" ? wasR + (1 - wasR) * catchOn : 0;
    } else {
      lamp = was + (1 - was) * k;
      red = wasR * (1 - k);
    }
  }
  // the emergency light breathes slowly, like something running on its last cells
  return { lamp, red: red * (0.86 + 0.14 * Math.sin(t * 2.3)) };
}
// how dark the air is made at time t (air cue), and the level's own light set by it: STAGE.air says how far each step of it goes
function stageAir(sc, t) {
  let k = 0;
  for (const A of sc.stage.air) if (t >= A.t0) k += (A.to - k) * smooth01((t - A.t0) / A.d);
  AMB = LEVEL.amb + (STAGE.air.amb - LEVEL.amb) * k;
  LGAIN = LEVEL.gain + (STAGE.air.gain - LEVEL.gain) * k;
}
// the level's own light back
const airBack = () => ([AMB, LGAIN] = [LEVEL.amb, LEVEL.gain]);
// the baked light, blended between the lamps on and off; returns the red emergency lights at the lamps' fittings
function stageLamps(sc, t) {
  if (!sc.lm) sc.lm = stageBake();
  const { lamp, red } = lightLevels(sc, t),
    B = sc.lm;
  for (let i = 0; i < LMS.length; i++) LMS[i] = B.off[i] + (B.on[i] + B.fl[i] - B.off[i]) * lamp;
  LMK.of = null; // (changed in place)
  LAMPS.forEach((l, i) => {
    l.i = B.i[i] * lamp;
    l.off = lamp < 0.03;
  });
  sc.red = red;
  sc.lamp = lamp;
  const R = STAGE.red;
  const out = red > 0.02 ? B.at.map(l => ({ k: "scene", x: l.x, y: l.y, r: l.r * R.reach, i: R.i * red, lv: 1, c: R.c })) : [];
  for (const L of sc.stage.lamps)
    if (t >= L.t0 && t < L.t1) {
      const lv = L.kind === "red" ? red : L.keep ? 1 : lamp;
      if (lv > 0.02)
        out.push({
          k: "scene",
          x: L.x,
          y: L.y,
          z: L.z,
          r: L.r,
          i: L.i * (L.stutter ? tubeStutter(t - L.t0, L.x) : 1),
          lv,
          c: STAGE.lamps[L.kind],
          unseen: L.unseen,
          cone: L.z === undefined ? undefined : false,
        });
    }
  return sc.dark ? out.filter(l => l.x < sc.dark[0] || l.x > sc.dark[1]) : out; // (dark: someone has cut the power between these two x)
}
// a tube knocked loose: it coughs on for a second, then burns with a dip now and then
const tubeStutter = (u, seed) => (luck(Math.floor(u * 15), seed) < (u < 1.3 ? 0.4 : 0.05) ? 0.2 : 1);
// the light map with the lamps on and with them off, kept for blending (built once a scene, put back when it ends)
function stageBake() {
  const on = LMS,
    fl = LMF,
    i = LAMPS.map(l => l.i),
    was = LAMPS.map(l => l.off);
  LAMPS.forEach(l => (l.off = true));
  bakeLight();
  const off = LMS;
  LAMPS.forEach((l, k) => (l.off = was[k]));
  LMS = new Float32Array(on.length);
  LMF = new Float32Array(on.length);
  CUT.lmBack = { on, fl, i, was };
  return { on, fl, off, i, at: LAMPS.filter(l => !l.off).map(l => ({ x: l.x, y: l.y, r: l.r })) };
}
// the closets' models for how far their doors stand open (the door itself is drawn swinging in stageDraw)
function stageClosets(sc) {
  for (const p of PROPS) {
    if (!PROP_M[p.m + "Door"]) continue;
    const v = (sc.closets || {})[p.m] ?? 0,
      slats = stageSlats(sc);
    p.mm = scaledModel(v > 0.001 || slats ? p.m + "Open" : p.m, p.sc);
  }
}
// the camera shot playing now
const shotNow = sc => [...sc.cam].reverse().find(q => q.t0 <= CUT.t);
// whether the louvres of a hiding place are over the view: a cutscene's shot with slats
const stageSlats = sc => (!sc.life && shotNow(sc) && shotNow(sc).o.slats ? 1 : 0);
// a broken panel: bursts of sparks at moments laid out by the clock, smoke curling up, warm light flickering with them
function sparkPanel(sp, t, lights) {
  const S = STAGE.spark,
    age = t - sp.t0;
  let flash = 0;
  for (const b of sparkBursts(sp, t)) {
    const u = t - b.t;
    flash = Math.max(flash, b.n * Math.max(0, 1 - u / 0.18));
    for (let j = 0; j < b.n; j++) {
      const r = q => luck(b.t * 97 + j, q),
        life = 0.35 + r(1) * 0.55;
      if (u >= life) continue;
      const sp2 = S.speed * (0.4 + r(2) * 0.8),
        a = Math.atan2(sp.out[1], sp.out[0]) + (r(3) - 0.5) * 2.2,
        vx = Math.cos(a) * sp2,
        vy = Math.sin(a) * sp2,
        vz = (r(4) - 0.2) * sp2,
        z = sp.z + vz * u - 3.5 * u * u;
      fxAt("spark", sp.x + vx * u, sp.y + vy * u, Math.max(0.01, z), u, life, 1, 1, [vx, vy, z > 0.01 ? vz - 7 * u : 0]);
    }
  }
  // smoke: a steady thin plume, rising and leaning as it goes
  for (let j = 0; j < 22; j++) {
    const born = Math.floor(t * 8) / 8 - j / 8,
      u = t - born,
      r = q => luck(born * 31, q);
    if (born < sp.t0) break;
    fxAt(
      "smoke",
      sp.x + sp.out[0] * (0.1 + u * 0.12) + (r(1) - 0.5) * u * 0.3,
      sp.y + sp.out[1] * (0.1 + u * 0.12) + (r(2) - 0.5) * u * 0.3,
      Math.min(0.95, sp.z + u * 0.16),
      u,
      2.8,
      0.7 + r(3) * 0.5,
      0.7,
    );
  }
  const fade = Math.max(0.35, 1 - age / 30);
  lights.push({
    k: "scene",
    x: sp.x + sp.out[0] * 0.2,
    y: sp.y + sp.out[1] * 0.2,
    z: sp.z,
    r: S.r,
    i: S.i * (0.15 + Math.min(1, flash / 10)) * fade,
    lv: 1,
    c: S.c,
    cone: false,
  });
}
// the bursts of a broken panel still in the air at time t: { t, n } (a big first one, then a sputter that slowly tires)
function sparkBursts(sp, t) {
  const out = [];
  let u = sp.t0,
    i = 0;
  while (u <= t && u < sp.t1) {
    if (t - u < 1) out.push({ t: u, n: i ? Math.round(5 + luck(i, sp.ln) * 9) : 26 });
    u += 0.18 + luck(i, sp.ln + 1) * 1.1 * (1 + (u - sp.t0) / 25);
    i++;
  }
  return out;
}
// the point a breach's cutter has reached (k 0..1 round the door's frame) and the frame's corners, in the world
function breachPoint(b, k) {
  const cx = b.x + 0.5,
    cy = b.y + 0.5,
    face = 0.53, // just this side of the door's face (a door fills its cell)
    corners = [
      [-0.42, 0.06],
      [-0.42, 0.88],
      [0.42, 0.88],
      [0.42, 0.06],
      [-0.42, 0.06],
    ];
  const seg = Math.min(3.999, k * 4),
    i = seg | 0,
    f = seg - i,
    [a0, z0] = corners[i],
    [a1, z1] = corners[i + 1],
    a = a0 + (a1 - a0) * f,
    z = z0 + (z1 - z0) * f;
  return b.ew ? [cx + b.out[0] * face, cy + a, z] : [cx + a, cy + b.out[1] * face, z];
}
// a breach being cut: a white-hot point running round the door's frame, sparks spraying into the room, the cut glowing
// and cooling behind it; when it's through, the door is forced (its door cue) and smoke rolls in
function breachCut(b, t, lights) {
  const d = b.t1 - b.t0,
    k = clamp((t - b.t0) / d, 0, 1);
  for (let j = 0; j <= 110 * k; j++) {
    const kk = j / 110,
      p = breachPoint(b, kk);
    fxAt("slag", p[0], p[1], p[2], t - (b.t0 + kk * d), 7, 1, 1);
  }
  if (k < 1) {
    const p = breachPoint(b, k);
    fxAt("flash", p[0], p[1], p[2], 0.02, 0.2, 1.6, 1.2);
    for (let j = 0; j < 60; j++) {
      const born = Math.floor(t * 90) / 90 - j / 90,
        u = t - born,
        r = q => luck(born * 53, q),
        life = 0.25 + r(1) * 0.4;
      if (u >= life || born < b.t0) continue;
      const q = breachPoint(b, (born - b.t0) / d),
        sp = 1.2 + r(2) * 2.4,
        vx = b.out[0] * sp + (r(3) - 0.5) * 1.6,
        vy = b.out[1] * sp + (r(4) - 0.5) * 1.6,
        vz = (r(5) - 0.3) * 1.5,
        z = q[2] + vz * u - 3.5 * u * u;
      fxAt("spark", q[0] + vx * u, q[1] + vy * u, Math.max(0.01, z), u, life, 1, 1, [vx, vy, vz - 7 * u]);
    }
    lights.push({
      k: "scene",
      x: b.x + 0.5 + b.out[0] * 0.6,
      y: b.y + 0.5 + b.out[1] * 0.6,
      z: p[2],
      r: 3,
      i: 0.75 + luck(Math.floor(t * 30)) * 0.5,
      lv: 1,
      c: STAGE.spark.c,
      cone: false,
    });
  } else {
    // forced: smoke rolls out of the gap into the room and hangs
    const u = t - b.t1;
    for (let j = 0; j < 26; j++) {
      const r = q => luck(j * 7 + b.x, q),
        life = 3 + r(1) * 2;
      if (u >= life) continue;
      const sp = 0.5 + r(2) * 0.8,
        e = 1 - Math.exp(-u * 1.6),
        x = b.x + 0.5 + b.out[0] * (0.5 + sp * e) + (b.ew ? 0 : (r(3) - 0.5) * e * 0.8),
        y = b.y + 0.5 + b.out[1] * (0.5 + sp * e) + (b.ew ? (r(3) - 0.5) * e * 0.8 : 0);
      fxAt("smoke", x, y, 0.15 + r(4) * 0.7 + u * 0.05, u, life, 0.8 + r(5) * 0.6, 0.9);
    }
  }
}
// how squarely a torch at (ox, oy) pointing along a shines into your eyes (0..1): you are in its cone, within its reach,
// and no wall stands between
function torchGlare(ox, oy, a) {
  const T = STAGE.torch,
    dx = CX - ox,
    dy = CY - oy,
    d = Math.hypot(dx, dy),
    off = Math.abs(angDiff(a, Math.atan2(dy, dx)));
  if (d > T.r || d < 0.05 || off > T.half) return 0;
  for (let u = 0.15; u < d; u += 0.15) if (solid(ox + (dx / d) * u, oy + (dy / d) * u)) return 0;
  return (1 - off / T.half) ** 1.6 * (1 - d / T.r) ** 0.5;
}
// a torch on someone's gun: a cone of light on the light map, a glow at the lens, dust lit along the beam until a wall,
// and its glare when it points at you (sc.glare, for stageFront)
function torchBeam(sc, s, t, id, lights) {
  const T = STAGE.torch,
    seed = id.length * 1.7 + id.charCodeAt(0),
    ox = s.x + Math.cos(s.fa) * 0.22,
    oy = s.y + Math.sin(s.fa) * 0.22,
    at = s.torch.who ? { ...actorAt(sc, s.torch.who, t), z: s.torch.z } : s.torch.x === undefined ? null : s.torch, // held on someone, or on a spot
    oz = T.z - (actable(sc.actors[id], s) ? kneelAt(s) * 0.14 : 0),
    far = at && Math.max(0.12, Math.hypot(at.x - ox, at.y - oy)),
    low = at && at.z < 0.3, // on the deck, or someone lying there: a pool of light round it, and none in your eyes
    a = at
      ? Math.atan2(at.y - oy, at.x - ox)
      : s.fa + (s.torch === "sweep" ? T.sweep * Math.sin(t * 0.85 + seed) + 0.12 * Math.sin(t * 2.3 + seed * 2) : 0),
    len = low ? far : T.len,
    fall = at ? (oz - at.z) / far : 0.05;
  if (low)
    lights.push({ k: "scene", x: at.x, y: at.y, r: T.pool, i: T.poolI, lv: 1, c: T.c, z: at.z, cone: false, unseen: true });
  else {
    lights.push({
      k: "scene",
      x: ox,
      y: oy,
      r: Math.max(T.r, (far || 0) * T.aim),
      i: T.i,
      lv: 1,
      c: T.c,
      fa: a,
      half: T.half,
      z: oz,
      cone: false,
    });
    sc.glare = Math.max(sc.glare || 0, torchGlare(ox, oy, a));
  }
  for (let d = low ? 0.02 : 0.2; d < len; d += low ? 0.05 : 0.11) {
    const x = ox + Math.cos(a) * d,
      y = oy + Math.sin(a) * d;
    if (solid(x, y)) break;
    fxAt(
      "beam",
      x,
      y,
      oz - d * fall,
      0,
      1,
      low ? 0.35 + (d / len) * 0.9 : 0.6 + d * 0.9,
      low ? 0.1 : 0.16 * (1 - d / T.len) ** 1.4,
    );
  }
}

// ---- drawing people and things ----
// a person or thing as drawn now, given what actorModel made (b: { m, x, y, fa, oz, lean }): thrown by a hit, fallen,
// carried, an item lying or in hands
function stageBody(sc, a, s, b, t) {
  if (a.item)
    return {
      m: a.look,
      x: s.x,
      y: s.y,
      fa: s.fa,
      oz: s.z || 0,
      lean: [Math.cos(s.fa) * (s.tumble || 0), Math.sin(s.fa) * (s.tumble || 0)],
    };
  if (s.carried) return carriedBody(sc, a, s, t);
  if (s.fall) return actorFall(a, s, t);
  // thrown by a hit: a hard lurch away from it that springs back
  for (const h of sc.stage.hits) {
    const u = t - h.t0;
    if (u < 0 || u > STAGE.hit.len) continue;
    const ang = h.a !== null ? h.a + PI : luck(a.id.length, h.t0) * 2 * PI,
      k = STAGE.hit.lean * h.amt * u * 7 * Math.exp(1 - u * 7) * (1 + 0.25 * Math.sin(u * 16));
    b.lean = [b.lean[0] + Math.cos(ang) * k, b.lean[1] + Math.sin(ang) * k];
  }
  return b;
}
// someone knocked down: they fall (13r) and lie limp
function actorFall(a, s, t) {
  const o = (a.fallO = a.fallO || {});
  Object.assign(o, {
    staged: true,
    x: s.x,
    y: s.y,
    fa: s.fa,
    dieT: t - s.fall.t0,
    ddx: Math.cos(s.fall.dir),
    ddy: Math.sin(s.fall.dir),
  });
  return fallBody(o, a.set);
}
// someone being carried: lifted from where they lay (over the carry's first moments) to over the lead's shoulder, or
// between the lead's hands at their ankles and the mate's at their head
function carriedBody(sc, a, s, t) {
  const c = s.carried,
    L = castBody(sc, c.lead, actorAt(sc, c.lead, t), t);
  let to;
  if (c.mate) {
    const M = actorAt(sc, c.mate, t),
      h = planPoint(L, DRAG.hands),
      dx = M.x - L.x,
      dy = M.y - L.y,
      l = Math.hypot(dx, dy) || 1,
      ux = dx / l,
      uy = dy / l,
      an = DRAG.ankle * PS * VS;
    to = {
      m: (a.poses.tow = a.poses.tow || towModel(a.look, 0)),
      x: h[0] - ux * an,
      y: h[1] - uy * an,
      oz: h[2],
      fa: Math.atan2(-uy, -ux),
      lean: [(ux * PI) / 2, (uy * PI) / 2],
    };
  } else {
    const m = (a.poses.drape = a.poses.drape || slingModel(a.look, 0));
    to = { m, ...slungAt(L, m) };
  }
  // between two the lift is acted (18tc limpPose, from when their hands are on): until then the body lies where it fell
  const k = c.mate && !s.limp ? 0 : EASE.inout(clamp((t - c.t0) / (c.t1 - c.t0), 0, 1));
  if (k >= 1) return to;
  // the lift: from lying where they fell, eased
  const was = actorAt(sc, a.id, c.t0 - 0.001),
    from = was.fall ? actorFall(a, was, t) : { m: a.set.idle, x: was.x, y: was.y, fa: was.fa, oz: 0, lean: [0, 0] },
    lf = Math.hypot(...from.lean),
    lt = Math.hypot(...to.lean),
    af = Math.atan2(from.lean[1], from.lean[0]),
    at = Math.atan2(to.lean[1], to.lean[0]),
    la = af + angDiff(af, at) * k,
    lm = lf + (lt - lf) * k;
  return {
    m: k < 0.5 ? from.m : to.m,
    x: from.x + (to.x - from.x) * k,
    y: from.y + (to.y - from.y) * k,
    fa: from.fa + angDiff(from.fa, to.fa) * k,
    oz: from.oz + (to.oz - from.oz) * k,
    lean: [Math.cos(la) * lm, Math.sin(la) * lm],
  };
}
// a cigarette's smoke: puffs born through the clock rise from where the hand was when each left it, wavering more as
// they go and spreading into nothing; each shows as much as the light where it is
function smokeWisp(sc, sm, t) {
  const S = STAGE.wisp;
  for (let j = 0; j < S.rate * S.life; j++) {
    const n = Math.floor(t * S.rate) - j,
      born = n / S.rate,
      u = t - born;
    if (born < sm.t0) break;
    const src = smokeFrom(sc, sm, n, born),
      sway = Math.sin(born * 1.7 + u * 2.3) * S.curl * u + Math.sin(u * 5.1 + n * 0.3) * 0.012 * u,
      x = src.x + sway,
      y = src.y + Math.cos(born * 1.3 + u * 1.9) * S.curl * 0.6 * u,
      z = Math.min(CUR.ceil - 0.05, src.z + S.rise * u * (1.2 - u / S.life / 2));
    fxAt("wisp", x, y, z, u, S.life, 1, smokeLit(x, y));
  }
  for (const k in sm.at) if (k < Math.floor(t * S.rate) - S.rate * S.life - 2) delete sm.at[k];
}
// where puff n of a wisp left from: the place, or the smoker's right hand at the moment it was born (kept, by number)
function smokeFrom(sc, sm, n, born) {
  if (!sm.who) return sm;
  if (!sm.at[n]) {
    const h = castHands(sc, sm.who, born);
    sm.at[n] = h ? { ...h[1], z: h[1].z + 0.02 } : { ...actorAt(sc, sm.who, born), z: 0.45 };
  }
  return sm.at[n];
}
// a room's haze: big soft swathes drifting slowly round a place, coming and going, lit where the lamps are
function hazeDrift(sc, sm, t) {
  const S = STAGE.haze;
  for (let j = 0; j < S.n; j++) {
    const ph = luck(sm.ln, j) * S.life,
      u = (((t + ph) % S.life) + S.life) % S.life,
      born = t - u,
      r = q => luck(Math.floor((t + ph) / S.life) * 7 + j, q),
      a = r(1) * 2 * PI,
      d = r(2) * S.reach,
      x = sm.x + Math.cos(a) * d + Math.sin(born * 0.3 + j) * 0.04 * u,
      y = sm.y + Math.sin(a) * d + Math.cos(born * 0.2 + j) * 0.03 * u,
      z = sm.z + (r(3) - 0.5) * 0.3 + u * 0.012;
    if (!solid(x, y)) fxAt("haze", x, y, z, u, S.life, 0.7 + r(4) * 0.6, smokeLit(x, y));
  }
}
// a boot has come down on the hull above, u s ago: grit falls out of the ceiling's seams there
function bootGrit(b, u) {
  const S = STAGE.boots;
  for (let j = 0; j < S.n; j++) {
    const r = q => luck(b.ln * 13 + j, q),
      v = 0.35 + r(1) * 0.5, // each speck falls at its own speed
      z = CUR.ceil - 0.02 - u * v - u * u * 0.25;
    if (z > 0.02) fxAt("grit", b.x + (r(2) - 0.5) * 0.4, b.y + (r(3) - 0.5) * 0.3, z, u, S.life, 0.6 + r(4), smokeLit(b.x, b.y));
  }
}
// a charge has gone off at b, u s ago: fire swelling and going out, sparks thrown round, smoke rolling out and up, its light dying down
function blastFire(b, u, lights) {
  const S = STAGE.blast,
    out = (v, drag) => (v * (1 - Math.exp(-u * drag))) / drag; // how far something thrown at v has come, slowed by the air
  lights.push({
    k: "scene",
    x: b.x,
    y: b.y,
    z: 0.4,
    r: S.r,
    i: S.i * b.size * Math.exp(-u * S.fall),
    lv: 1,
    c: S.c,
    cone: false,
    unseen: true,
  });
  for (const [i, kind] of ["fireball", "spark", "smoke"].entries()) {
    const [n, speed, life] = S[["fire", "spark", "smoke"][i]];
    for (let j = 0; j < n; j++) {
      const r = q => luck(b.ln * 19 + i * 40 + j, q),
        last = life * (0.6 + r(1) * 0.4);
      if (u >= last) continue;
      const a = r(2) * 2 * PI,
        up = r(3) * 1.1,
        v = speed * b.size * (0.35 + r(4) * 0.65),
        d = out(v * Math.cos(up), i === 1 ? 1.5 : 5),
        rise = i === 1 ? v * Math.sin(up) * u - 3.4 * u * u : out(v * Math.sin(up), 5) + (i === 2 ? u * 0.07 : 0),
        x = b.x + Math.cos(a) * d,
        y = b.y + Math.sin(a) * d,
        z = clamp(b.z + rise, 0.01, CUR.ceil - 0.06);
      if (!solid(x, y))
        fxAt(kind, x, y, z, u, last, i === 2 ? 1.2 + r(5) : 0.45 + r(5) * 0.4, i === 2 ? smokeLit(x, y) * 0.8 : 1);
    }
  }
}
// how much a puff of smoke shows at (x, y): as much as the light falling there (smoke in the dark is lost in it)
const smokeLit = (x, y) => clamp(0.3 + lmAt(x, y) * 1.4, 0.3, 1);
// the closet doors swinging on their hinges, drawn with the cast (each closet's body is drawn open meanwhile)
function stageDraw(sc) {
  const slats = stageSlats(sc);
  for (const p of PROPS) {
    const D = PROP_M[p.m + "Door"],
      v = (sc.closets || {})[p.m] ?? 0;
    if (!D || slats || v <= 0.001) continue;
    // the hinge on the front's left edge: the door turns about it, out into the room
    const s = D.s,
      th = -v * STAGE.swing,
      ax = [-Math.sin(p.fa), Math.cos(p.fa)],
      ay = [Math.cos(p.fa), Math.sin(p.fa)],
      hx = p.x - ax[0] * (D.X / 2) * s + ay[0] * (D.Y / 2) * s,
      hy = p.y - ax[1] * (D.X / 2) * s + ay[1] * (D.Y / 2) * s,
      f = p.fa + th,
      bx = [-Math.sin(f), Math.cos(f)],
      by = [Math.cos(f), Math.sin(f)];
    drawVox(D, hx + bx[0] * (D.X / 2) * s - by[0] * (D.Y / 2) * s, hy + bx[1] * (D.X / 2) * s - by[1] * (D.Y / 2) * s, f);
  }
}

// ---- over the picture ----
// after the frame's post settings: the red light washing the air, a hit's flash, and the louvres of a hiding place
function stageFront(sc = CUT.sc, t = CUT.t) {
  if (sc.space || !sc.stage) return;
  const R = STAGE.red,
    red = sc.red || 0;
  let tint = red > 0.02 ? R.tint.map(v => v * red) : null;
  for (const h of sc.stage.hits) {
    const u = t - h.t0;
    if (u >= 0 && u < STAGE.hit.flashLen)
      tint = STAGE.hit.flash.map((v, i) => v * h.amt * (1 - u / STAGE.hit.flashLen) ** 2 + (tint ? tint[i] : 0));
  }
  if (tint) POST.tint = POST.tint ? POST.tint.map((v, i) => v + tint[i]) : tint;
  if (red > 0.02) {
    POST.fc = POST.fc.map((v, i) => v + (R.fog[i] - v) * red * 0.8);
    POST.dens *= 1 + (R.dens - 1) * red;
    washLight(red * R.grade, R.hue);
  } else if (sc.warm ?? LEVEL.warm) washLight((sc.warm ?? LEVEL.warm) * (sc.lamp ?? 1), STAGE.warm.hue);
  rimLight(red * STAGE.rim.redK);
  const glare = sc.glare || 0;
  if (glare > 0.02) POST.tint = STAGE.torch.glare.map((v, i) => v * glare * glare + (POST.tint ? POST.tint[i] : 0)); // a wash only when it is full in your eyes
  const slats = stageSlats(sc);
  if (slats > 0) slatMask(sc, t, red, slats, Math.sqrt(glare)); // the slats' lips light up as soon as a beam brushes the door
}
// a rim of light round the cast where they stand against something further off, as a studio lights a dark figure off
// a dark set (cold, or red under the emergency light); in play, round whoever you talk to. amt: how strong
function rimLight(red, amt = 1) {
  const R = STAGE.rim,
    col = R.cold.map((v, i) => v + (R.red[i] - v) * red),
    gl = FXL.glow;
  let any = false;
  for (let y = Math.max(1, MB[1]), ye = Math.min(H - 2, MB[3]); y <= ye; y++)
    for (let x = Math.max(1, MB[0]), xe = Math.min(W - 2, MB[2]); x <= xe; x++) {
      const i = y * W + x;
      if (MASK[i] !== 2) continue;
      const z = ZBUF[i] * R.depth,
        k = (ZBUF[i - W] < z ? 1 : 0) + (ZBUF[i + 1] < z ? 0.7 : 0); // lit from above and one side
      if (!k) continue;
      const o = i * 3,
        f = Math.min(1, k) * R.k * amt;
      gl[o] += col[0] * f;
      gl[o + 1] += col[1] * f;
      gl[o + 2] += col[2] * f;
      if (!any) {
        any = true;
        for (let r = 0; r < H; r++) ((FXL.x0[r] = 0), (FXL.x1[r] = W - 1));
      }
    }
  if (any) FXL.on = true;
}
// coloured light over everything (the red emergency light, a room's warm lamplight): each pixel's colour turned part of
// the way (k, more on lit surfaces) to light of hue hu at the same brightness, added in the finish (01-core present, or
// GPU_FS in 01b-gpu) so the frame's own colours stay untouched underneath. What a window shows (13q VIEWZ) stays as it
// is: outside is cold. `room`: a room's ordinary lamplight, which leaves surfaces their own colour (LITK). The table is only worked out again when k or hu change
const WASHK = [-1, -1, -1, -1, -1];
function washLight(k, hu, room = false) {
  if (k !== WASHK[0] || hu[0] !== WASHK[1] || hu[1] !== WASHK[2] || hu[2] !== WASHK[3] || room !== WASHK[4]) {
    WASHK[0] = k;
    WASHK[4] = room;
    [WASHK[1], WASHK[2], WASHK[3]] = hu;
    // what each shade gains (the wash depends on nothing but the shade)
    for (let v = 0; v < XN * 3; v += 3) {
      const r = XRGB[v],
        g = XRGB[v + 1],
        b = XRGB[v + 2],
        L = r * 0.3 + g * 0.55 + b * 0.15,
        // lit surfaces take the light; the deep shadow stays cold
        kk = k * (room ? LITM[v / 3] : Math.min(1, 0.25 + L / 70)),
        own = room ? LITO[v / 3] : 0;
      WASHL[v] = ((L + (r - L) * own) * hu[0] - r) * kk;
      WASHL[v + 1] = ((L + (g - L) * own) * hu[1] - g) * kk;
      WASHL[v + 2] = ((L + (b - L) * own) * hu[2] - b) * kk;
    }
    WASHL.dirty = true;
  }
  // which shade each pixel is washed by: the one it shows now (what you hold is drawn later and
  // sets its own, 13s heldOver), or none (XN) where a window shows the outside
  const vz = CUR.view || CUR.out ? VIEWZ : null;
  WASHFB.set(FB);
  if (vz) for (let i = 0, n = W * H; i < n; i++) if (vz[i] && vz[i] === ZBUF[i]) WASHFB[i] = XN;
  POST.wash = WASHL;
}
// the louvres of a closet door right in front of the camera: dark slats across the frame with gaps to look out through,
// their lower edges catching the room's light, softly out of focus, the edges of the door frame dark
function slatMask(sc, t, red, k, glare = 0) {
  const L = STAGE.slats,
    pitch = H / L.n,
    off = HZ - pitch * L.top, // a gap level with the eyes, where faces are
    rim = L.rim.map((v, i) => v + (L.redRim[i] - v) * red + (L.lit[i] - v) * glare), // the lips catch a torch that finds the door
    soft = 0.08,
    g0 = L.open,
    sm = FXL.smoke,
    gl = FXL.glow,
    col = [0, 0, 0];
  for (let y = 0; y < H; y++) {
    const f = ((((y - off) / pitch) % 1) + 1) % 1, // 0 at a gap's top, the slat from g0 to 1
      // cover: 0 in the gap, 1 on the slat, soft at both edges (the slats are too near to be in focus)
      cov = f >= g0 ? 1 : f < soft ? 1 - f / soft : f > g0 - soft ? (f - g0 + soft) / soft : 0,
      lit = f >= g0 && f < g0 + 0.1 ? 1 - (f - g0) / 0.1 : 0; // the slat's upper lip, catching the room's light
    for (let j = 0; j < 3; j++) col[j] = rim[j] * lit + L.body[j] * (1 - lit);
    FXL.x0[y] = 0;
    FXL.x1[y] = W - 1;
    for (let x = 0; x < W; x++) {
      const e = Math.min(x, W - 1 - x) / (W * L.edge), // the door frame's dark edges
        c = (e < 1 ? Math.max(cov, 1 - e) : cov) * k,
        i = y * W + x,
        o = i * 4,
        o3 = i * 3;
      if (c <= 0.001) continue;
      const q = e < 1 ? e : 1; // the frame's edge is dark, not lit
      sm[o] = (L.body[0] + (col[0] - L.body[0]) * q) * c;
      sm[o + 1] = (L.body[1] + (col[1] - L.body[1]) * q) * c;
      sm[o + 2] = (L.body[2] + (col[2] - L.body[2]) * q) * c;
      sm[o + 3] = c;
      gl[o3] *= 1 - c;
      gl[o3 + 1] *= 1 - c;
      gl[o3 + 2] *= 1 - c;
      if (c > 0.5) DEP[i] = 0.1;
    }
  }
  FXL.on = true;
}

// ---- sound ----
// the staging's sounds, placed in the room by play(k, t, x, y, v) (18o): the blast, the sparks crackling, the cutter
// screaming round the door and the door giving, the emergency tone, bodies falling, torches clicking on
function stageSound(sc, play) {
  const st = sc.stage;
  for (const h of st.hits) play("blast", h.t0, undefined, undefined, 0.9 * Math.min(1.4, h.amt));
  for (const sp of st.sparks)
    for (const b of sparkBursts(sp, Math.min(sp.t1, sc.dur))) play("crackle", b.t, sp.x, sp.y, b.n > 20 ? 0.9 : 0.35);
  for (const b of st.breaches) {
    for (let t = b.t0; t < b.t1; t += 0.45) play("cutter", t, b.x + 0.5, b.y + 0.5, 0.5);
    play("bang", b.t1, b.x + 0.5, b.y + 0.5, 1);
  }
  for (const L of st.lights)
    if (L.mode === "red") for (let k = 0; k < 4; k++) play("klaxon", L.t0 + L.d + k * 2.6, undefined, undefined, 0.3 - k * 0.05);
  for (const id of sc.order)
    for (const c of sc.actors[id].cues) {
      if (!c.stage) continue;
      const s = actorAt(sc, id, c.t1);
      if (c.stage === "knock") play("thud", c.t1, s.x, s.y, 0.8);
      else if (c.stage === "torch" && c.torch) play("tink", c.t0, s.x, s.y, 0.4);
      else if (c.stage === "take") play("parcel", c.t0 + (c.t1 - c.t0) * 0.5, s.x, s.y, 0.7);
      else if (c.stage === "fall") play("thud", c.t1, c.to.x, c.to.y, 0.35);
      else if (c.stage === "carry") play("rustle", c.t0, s.x, s.y, 0.9);
    }
}
// the staging's sound recipes, in SFX's form (02-audio)
Object.assign(SFX, {
  // a hit on the hull from inside: a crack, a deep boom, the frame groaning and things rattling loose
  blast: (nz, tone) => {
    nz(0.08, 6000, 900, 0.5, "lowpass", 0.7);
    tone("sine", 70, 24, 0.7, 0.6);
    tone("sawtooth", 46, 30, 0.6, 0.12, 0.02);
    nz(0.6, 900, 80, 0.4, "lowpass", 0.8, 0.02);
    nz(0.6, 400, 60, 0.25, "lowpass", 1, 0.5);
    tone("triangle", 180, 140, 0.7, 0.05, 0.25);
    tone("triangle", 233, 190, 0.6, 0.04, 0.4);
    for (let i = 0; i < 7; i++) nz(0.04, 3000 + i * 300, 2000, 0.06, "bandpass", 2, 0.15 + i * 0.09 + Math.random() * 0.05);
  },
  // a panel shorting: a crackle of sharp snaps and a buzz
  crackle: (nz, tone) => {
    for (let i = 0; i < 6; i++) nz(0.015, 7000, 4000, 0.12, "highpass", 0.8, i * 0.03 + Math.random() * 0.03);
    tone("square", 120, 118, 0.18, 0.02);
  },
  // a cutter on a door: a hissing scream with a grinding edge
  cutter: (nz, tone) => {
    nz(0.5, 4200, 3600, 0.08, "bandpass", 3);
    nz(0.5, 9000, 8000, 0.03, "highpass", 0.7);
    tone("sawtooth", 880 + Math.random() * 60, 860, 0.48, 0.012);
  },
  // the cut door giving: a slam of metal and its ring
  bang: (nz, tone) => {
    nz(0.1, 5000, 700, 0.45, "lowpass", 0.7);
    tone("sine", 95, 40, 0.5, 0.45);
    tone("triangle", 310, 300, 0.6, 0.05, 0.01);
    tone("triangle", 515, 505, 0.5, 0.03, 0.01);
    nz(0.5, 700, 120, 0.2, "lowpass", 0.8, 0.05);
  },
  // the emergency tone: two low falling notes
  klaxon: (nz, tone) => {
    tone("square", 330, 326, 0.4, 0.03);
    tone("square", 262, 258, 0.5, 0.03, 0.45);
  },
  // a body hitting the deck
  thud: (nz, tone) => {
    tone("sine", 90, 45, 0.25, 0.3);
    nz(0.18, 600, 150, 0.15, "lowpass", 0.7);
  },
  // a boot on the hull above you: a dull blow through the plate, and the frame humming with it
  hullstep: (nz, tone) => {
    const r = 0.92 + Math.random() * 0.16;
    tone("sine", 74 * r, 38, 0.22, 0.34);
    nz(0.09, 420 * r, 130, 0.2, "lowpass", 0.8);
    tone("triangle", 196 * r, 188 * r, 0.45, 0.022, 0.015);
    nz(0.12, 1500, 700, 0.02, "bandpass", 2, 0.05);
  },
  // held breath let out, close: a soft rush of air
  breath: nz => {
    nz(0.6, 900, 500, 0.05, "bandpass", 0.6);
    nz(0.6, 700, 350, 0.04, "bandpass", 0.6, 0.55);
  },
});

// ---- the end of a scene ----
// put the deck's light back as it was, and drop the scene's lights and particles
function stageEnd() {
  if (CUT.lmBack) {
    LMS = CUT.lmBack.on;
    LMF = CUT.lmBack.fl;
    LAMPS.forEach((l, i) => ((l.i = CUT.lmBack.i[i]), (l.off = CUT.lmBack.was[i])));
    CUT.lmBack = null;
  }
  if (CUT.dl) DLIGHTS = CUT.dl;
  CUT.dl = null;
  if (CUT.sc && CUT.sc.stage && CUT.sc.stage.air.length) airBack();
  for (const p of PROPS) if (PROP_M[p.m + "Door"]) p.mm = scaledModel(p.m, p.sc);
  fxClear();
}
