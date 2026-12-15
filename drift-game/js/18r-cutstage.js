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
  // the red emergency light: its colour, strength, the wash over the frame (grade: how far each pixel's colour turns
  // to red light, its brightness kept; hue: red light's share of each channel), the haze it reddens
  red: { c: [255, 46, 38], i: 0.8, tint: [10, 1, 1], grade: 0.8, hue: [2.1, 0.32, 0.4], fog: [40, 10, 13], dens: 1.5 },
  // a lamp-lit room's warm light (grade warm K): lit surfaces turn this hue (as red's), rose and amber; dark stays cold
  warm: { hue: [1.75, 0.74, 0.68] },
  // smoke cue: a cigarette's wisp (puffs a second, life, how fast it rises, how far it wavers) and a room's slow haze
  wisp: { rate: 12, life: 4, rise: 0.2, curl: 0.05 },
  haze: { n: 7, life: 14, size: 0.55, reach: 0.9 },
  // the scene's own lamps (lamp cue): their colours
  lamps: { warm: [255, 168, 92], cold: [150, 196, 235], red: [255, 46, 38] },
  spark: { c: [255, 168, 92], r: 2.4, i: 0.9, speed: 2.2 },
  torch: { r: 4.6, i: 0.75, half: 0.3, c: [232, 226, 206], z: 0.5, sweep: 0.3, len: 3.2 },
  slats: { n: 7, open: 0.8, body: [5, 6, 9], rim: [46, 54, 66], redRim: [110, 30, 30], edge: 0.08 },
  rim: { cold: [62, 78, 104], red: [150, 34, 30], k: 0.9, depth: 0.8 }, // the rim light on the cast: colours, strength, how much further the background must be
  swing: 1.5,
  lift: 0.9,
};
// the cues it reads: commands of their own, and things a person does
const STAGE_CUES = ["hit", "lights", "sparks", "breach", "door", "lamp", "smoke"],
  STAGE_VERBS = ["knock", "carry", "hold", "take", "drop", "torch"];
// things a scene's cast can hold (cast pkg = item package at X Y): their models
const STAGE_ITEMS = {
  package: PROP_M.package, // the stranger's package, the same one as at the bar (04-props)
  cells: PROP_M.cells, // five power cells in a band (04d-berth): Hob's rent change
  brick: PROP_M.brick, // a ration brick and a charge pack, traded in the row (04d-berth)
  pack: PROP_M.pack,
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
  sc.stage = { hits: [], lights: [], sparks: [], breaches: [], doors: [], lamps: [], smokes: [] };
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
  } else if (k === "lights") {
    // lights red|off|on [over D]: the lamps stutter and die, the red emergency light comes up (or back to normal)
    if (!["red", "off", "on"].includes(w[1])) bad("lights red, lights off or lights on");
    const d = optsOf(w.slice(2), bad).over ?? (w[1] === "red" ? 1.6 : 0.6);
    st.lights.push({ t0, d, mode: w[1] });
    c.t1 = t0 + d;
  } else if (k === "lamp") {
    // lamp X Y [Z] [radius R] [power I] [warm|cold|red] [keep] [unseen] [for D]: a light of the scene's own (a practical
    // or a key light on a dark face). It dies with the deck's lamps unless keep; a red one comes up with the
    // emergency light; unseen: no glow of its own, only its light on things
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
      ew = !solid(x - 1, y) && !solid(x + 1, y),
      from = o.from ? dirOf(sc, o.from, { x: 0, y: 0 }, t0, bad) : ew ? PI : -PI / 2,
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
    // carry B [with C] [over D]: B is lifted (over D) and carried: over the shoulder, or between them, C at B's head
    // walking in their steps
    const b = thing(2),
      o = optsOf(w.slice(3), bad),
      mate = w[3] === "with" ? thing(4) : null,
      d = o.over ?? STAGE.lift;
    cue.mate = mate && mate.id;
    cue.body = b.id;
    cue.t1 = t0 + d;
    b.cues.push({ t0, t1: t0 + d, stage: "carried", lead: a.id, mate: cue.mate, ln: c.ln });
    if (mate) actCarry(sc, a, mate, b, t0, d); // they step into place, crouch and lift: the body limp between their hands (18t)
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
      h = { x: at.x, y: at.y, z: at.z || 0 }; // from where it is in their hands (18t)
    actLetGo(sc, it, t0, 0.25);
    cue.t1 = t0 + (o.over ?? 0.6);
    it.cues.push({ t0, t1: cue.t1, stage: "fall", from: h, to: { x: p.x, y: p.y, z: 0 }, spin: 2 + luck(c.ln) * 4 });
    it.cues.sort((p, q) => p.t0 - q.t0);
  } else {
    // torch on|off|sweep: a light on their gun, still or sweeping side to side as they search
    if (!["on", "off", "sweep"].includes(w[2])) bad("torch on, torch off or torch sweep");
    cue.torch = w[2] === "off" ? null : w[2];
  }
}

// ---- people and things at a moment (from actorAt) ----
// one staging cue passed in actorAt: k is how far through it is (0..1)
function stageState(sc, s, c, t, k) {
  const v = c.stage;
  if (v === "knock") Object.assign(s, { down: true, fall: { t0: c.t0, dir: c.dir }, hold: null, mv: false });
  else if (v === "carry")
    c.mate || Object.assign(s, { hold: "carry", lift: k, carryT: c.t0 }); // between two: acted (18t)
  else if (v === "carried") s.carried = c;
  else if (v === "follow") Object.assign(s, { follow: c, hold: "lift" });
  else if (v === "take") {
    // stoop for the first part, stand back up holding it
    s.stoop = k < 0.7 ? Math.sin((k / 0.7) * PI) : 0;
    s.hold = k >= 0.55 ? "hold" : null;
  } else if (v === "hold") s.hold = "hold";
  else if (v === "held") Object.assign(s, { by: c.by, grab: c, fallen: null });
  else if (v === "fall") Object.assign(s, { by: null, fallen: c, fk: k });
  else if (v === "torch") s.torch = c.torch;
}
// what a person or thing's own cues can't say alone: someone carried, walking in another's steps, an item in hands
function stageResolve(sc, id, s, t) {
  const a = sc.actors[id];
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
  let prev = { x: L.x, y: L.y },
    left = f.gap1 === undefined ? f.gap : f.gap + (f.gap1 - f.gap) * smooth01((t - f.g0) / f.d);
  for (let i = n; i >= -1; i--) {
    const q = i >= 0 ? tr[i] : f.start,
      d = Math.hypot(q.x - prev.x, q.y - prev.y);
    if (d >= left || i < 0) {
      const k = d > 1e-6 ? Math.min(1, left / d) : 0,
        x = prev.x + (q.x - prev.x) * k,
        y = prev.y + (q.y - prev.y) * k;
      return { x, y, fa: Math.atan2(L.y - y, L.x - x) };
    }
    left -= d;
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
