// ===== life: little scenes between people that play in the world while you keep control (how to write one: LIFE.md) =====
// A life scene is a cutscene script (CUTSCENES.md: cast, walks, poses, acting cues, says, doors) with a clock of its own, so
// many run at once, with no camera, bars or fades and without holding the world. It plays through the cutscene engine's own
// pure functions (compileScene, actorAt, castBody, actModel): the same bodies, hands and touches, drawn into the live frame.
// A level lists its scenes in `life` (a name in LIFE_SETS: content/life/*.js, addLife) and each says what starts it:
//   near: [x, y, r]  you come within r cells of the point      always: true  it plays from the start
//   event: "name"    lifeStart("name") or emit("life:name") starts it
//   loop: true       it starts over when it ends (the script must end where it began)
//   story: true      it is for you: a line said while its speaker is out of your sight shows as a caption (09b); "you" may speak
//   skip: true       it keeps up with you: a stretch between two gates you have both opened already is left out (lifeSkip)
//   after: "id"      (with loop) once lifeTurn() is called it does not go round again but goes on as that scene (or as a function says)
//   held: true       you are held in place while it plays (a scripted hold): it never waits for you, and its people don't block you
//   see: N           drawn from this many cells off (26): people far down a great hall
//   acted: true      its bodies are worked out as often as a cutscene's (18t actModel): for a fast scene close by with many people in it
// While a scene's clock waits (at a gate, before it starts, after its end, in a talk with you) its people live on: they breathe, sway
// and blink (sc.idle). What someone does while you talk to them stands in the script as parts (`part NAME`, lifePart below).
// Until it starts, the people stand as the script's cast lines put them. What they say shows as the usual speech bark over
// their head and is heard as mumble from where they stand (muffled behind a door); only when you are within earshot.
// The same file also keeps the level's ambient decay (`fx`: a steam leak, sparks, a drip) and holds the level's doors
// (`holds`: doors held open or part open), since all of it is "things happening in the place by themselves".
// "you" as a place in a life scene's script (look at you): where your eyes are at that moment; you-feet and you-belt: your boots
// and your hip, wherever you stand
const youPlace = z => ({
  get x() {
    return P.x;
  },
  get y() {
    return P.y;
  },
  get z() {
    return z() * (1 - 0.33 * (P.cr || 0));
  },
});
const YOU_AT = youPlace(() => EYE),
  YOU_MARKS = { you: YOU_AT, "you-feet": youPlace(() => 0), "you-belt": youPlace(() => 0.34) };
const LIFE_SRC = {}, // scene scripts by name
  LIFE_SETS = {}, // a level's list of scenes: [{ scene, near | always | event, loop, ear }]
  LIFE = { list: [], speakers: [], fx: [], sets: {}, ear: 9, stage: null }; // stage: { sc, t } of the scene whose light and sparks are on (lifeStage)
// register a scene script (the cutscene format; its name is on its `scene NAME` line)
function addLifeScene(src) {
  const m = src.match(/^\s*scene\s+([\w-]+)/m);
  if (!m) throw new Error("a life scene needs a 'scene NAME' line");
  LIFE_SRC[m[1]] = { name: m[1], src, life: true };
  return m[1];
}
// register a level's scenes under the name its `life` key gives (a second call adds to them: the overheard talk, content/life/*-talk.js)
function addLife(id, list) {
  LIFE_SETS[id] = (LIFE_SETS[id] || []).concat(list);
}
// put the level's life in place: compile each scene, hold its doors, set its fx going (after every room reset)
function lifeInit() {
  for (const L of LIFE.list) lifeMusic(L, false); // the old room's tunes stop
  LIFE.stage = CUT.lmBack = CUT.dl = null; // a staged scene's light went with the old room
  airBack(); // ...and its dark air (18r)
  LIFE.list = [];
  LIFE.speakers = [];
  LIFE.fx = (LEVEL.fx || []).map(f => ({ ...f, st: {}, t: Math.random() * 2 }));
  for (const [x, y, v] of LEVEL.holds || []) if (DOORS[y * MW + x]) DOORS[y * MW + x].hold = v;
  for (const e of LIFE_SETS[LEVEL.life] || []) LIFE.list.push(lifeEntry(e));
}
// one scene of a level, compiled and ready (also to put one that was rebuilt in its place, 18uc)
function lifeEntry(e) {
  const sc = sceneOf(e.scene);
  sc.life = true; // its walks turn into their way and out of it (18t walkFacing)
  sc.acted = !!e.acted;
  // until lifeTick knows how far off it is: else a frame before that builds a body for everyone in the level (never a story scene: it is
  // measured and shown whole from the first frame)
  if (!e.story) sc.rate = LIFE_LOD.at(-1)[1];
  sceneWarm(sc);
  const first = sc.actors[sc.order[0]] && sc.actors[sc.order[0]].init;
  return {
    ...e,
    id: e.scene,
    sc,
    t: 0,
    dur: sc.dur,
    state: e.always ? "run" : "wait",
    hidden: !!e.event, // a scene that waits for an event shows nobody until it starts
    at: e.near ? e.near : first ? [first.x, first.y, 12] : [0, 0, 12],
    hold0: {},
    gates: sc.stage.gates.map(g => ({ ...g, open: false, wait: 0 })),
    parts: lifeParts(sc),
    staged: lifeStaged(sc),
  };
}
on("reset", lifeInit);
// the level's shut doors you can use: E on an unlocked one slides it open (it shuts again when you are away), E on the rest says Locked
on("built", () => {
  const key = (x, y) => y * MW + x,
    skip = LEVEL.intro && LEVEL.intro.doorCell ? key(...LEVEL.intro.doorCell) : -1,
    open = (x, y) => (DOORS[key(x, y)] ? DOORS[key(x, y)].open > 0.05 : true);
  for (const [x, y, v] of LEVEL.holds || []) {
    if (v !== 0 || key(x, y) === skip || (CUR.bare && CUR.bare[key(x, y)])) continue; // (a ship's own hatch is opened by whoever draws it)
    if ((LEVEL.locks || []).some(l => l.x === x && l.y === y)) continue; // a real lock: its door is js/18wg-hands.js's
    const free = (LEVEL.unlocked || []).some(u => u[0] === x && u[1] === y);
    CUR.things.push({
      get x() {
        // (a locked door is not offered while a scene has you: someone is about to open it)
        return open(x, y) || (!free && DEAL.id) || (LEVEL.intro && INTRO.on && INTRO.lock) ? -99 : x + 0.5;
      },
      y: y + 0.5,
      n: "Door",
      a: () => (free ? "open it" : "try it"),
      f: () => {
        if (!free) return void (toast("Locked.", 1.4), sfx("knock", 0.35, { pos: [x + 0.5, y + 0.5] }));
        DOORS[key(x, y)].hold = 1;
        DOORS[key(x, y)].user = true;
      },
    });
  }
});
// a door you opened shuts again when you walk off
on("tick", () => {
  for (const k in DOORS) {
    const D = DOORS[k];
    if (D.user && Math.hypot(P.x - D.x - 0.5, P.y - D.y - 0.5) > 3.2) ((D.hold = 0), (D.user = false));
  }
});
const lifeOf = id => LIFE.list.find(L => L.id === id);
// ---- a talk with you, acted: parts ----
// `part NAME` lines hang on a gate: what they do for one line of the talk (18w: the part named as the talk's node), from there to the
// next `part`; a `part` with no name ends them, and the scene goes on from there once the gate opens. They are not played in the order
// they stand, so each starts and ends with everyone just as the gate finds them. A part's own `say` moves the mouth and the hands (the
// talk says and shows the words); `look at you`, `look free` (back to you) and glances take the eyes off you and back.
// A scene that goes round without a gate has its parts after its end: they are played from wherever it is, and it goes on from there
// the parts of a scene: [{ name, t0, t1, then }], with no gap between them
function lifeParts(sc) {
  const ps = sc.stage.parts;
  return ps
    .map((q, i) => ({ name: q.name, t0: q.t0, t1: i + 1 < ps.length ? ps[i + 1].t0 : sc.dur, then: q.then }))
    .filter(q => q.name);
}
// the gate a scene's parts hang on, if it has one
const partGate = L => L.gates.filter(q => q.t0 <= L.parts[0].t0).pop();
// play a part next, from the clock time `at` (null: no more, back to where the scene was). The one playing hurries to be done by then;
// one that left them in the middle of something (`then`) is seen through first. With a gate, only from that gate (or from another
// part): elsewhere in the scene they would jump
function lifePart(L, name, at = TIME) {
  if (!L.parts.length) return;
  const g = partGate(L),
    find = n => L.parts.find(q => q.name === n) || null,
    now = L.next ? L.next.part : L.part, // (what they do now, or are about to)
    part = find(name);
  if (g && !L.part && Math.abs(L.t - g.t0) >= 0.01) return;
  if (now && now.then && !now.then.includes(name)) L.next = { part: find(now.then[0]), at, after: { part, at } };
  else L.next = part || L.part ? { part, at } : null; // (over before its first part began: that one is called off)
}
// a frame of a part: its clock runs to its end and waits there; then the next one starts, or it is back at the gate. True when it jumped
function partTick(L, dt) {
  const N = L.next,
    end = L.part ? L.part.t1 - 0.002 : 0;
  if (L.part && L.t < end) {
    const left = end - L.t;
    L.t = Math.min(end, L.t + dt * (N ? Math.max(1, left / Math.max(0.15, N.at - TIME)) : 1));
    return false;
  }
  if (!N || TIME < N.at || handing()) return false; // (your hands bring or take something first, 13x)
  if (!L.part) L.back = partGate(L) ? L.parts[0].t0 : L.t;
  lifeHop(L, L); // (18wb: from how they stand now)
  L.next = N.after || null;
  L.part = N.part;
  L.t = N.part ? N.part.t0 - 0.0001 : L.back;
  return true;
}
// start a scene by name (again, if it has run before)
function lifeStart(id) {
  const L = lifeOf(id);
  if (!L) return false;
  L.state = "run";
  L.t = 0;
  L.part = L.next = null;
  L.hidden = false;
  for (const g of L.gates) Object.assign(g, { open: false, there: false, wait: 0 });
  return true;
}
// open a scene's gate (a `gate NAME` line, 18r): its clock runs on from there. Event lifegate { scene, name, timeout }
function lifeGo(id, name, timeout = false) {
  const L = lifeOf(id),
    g = L && L.gates.find(q => q.name === name && !q.open);
  if (!g) return false;
  g.open = true;
  emit("lifegate", { scene: id, name, timeout });
  return true;
}
// a scene's clock stops at a closed gate (and opens it once its `for` time has run out). Event lifeat { scene, name } as it gets there
function lifeGate(L, dt) {
  const g = L.gates.find(q => !q.open && L.t >= q.t0);
  if (!g) return;
  L.t = g.t0;
  if (!g.there) ((g.there = true), emit("lifeat", { scene: L.id, name: g.name }));
  if (g.max && (g.wait += dt) >= g.max) lifeGo(L.id, g.name, true);
}
// something held out to you: at a gate `take-ID` (ID: an item in the scene's cast) E takes it: your hand goes out for it (13x), and the
// gate opens as it closes on it (the script hides the item there). What the prompt calls each kind of item
const TAKE_WORDS = { cells: "the cells", cells1: "the cell", cells2: "the cells", cells3: "the cells", package: "the package" };
on("prompt", A => {
  if (TALK.p || handing()) return;
  for (const L of LIFE.list) {
    const g = L.state === "run" && !L.hidden && L.gates.find(q => q.there && !q.open && q.name.startsWith("take-"));
    if (!g) continue;
    const id = g.name.slice(5),
      at = () => ((q = actorAt(L.sc, id, L.t)) => [q.x, q.y, q.z, q.fa])(),
      [x, y] = at(),
      d = Math.hypot(x - P.x, y - P.y) || 0.01;
    if (d > 1.4 || ((x - P.x) * Math.cos(P.a) + (y - P.y) * Math.sin(P.a)) / d < 0.5) continue;
    const kind = L.sc.actors[id].name;
    A.t = "Take " + (TAKE_WORDS[kind] || "it");
    A.cb = () => handTake([kind], at, () => lifeGo(L.id, g.name));
  }
});
// a scene that must not lag behind you (`skip` on its addLife entry): coming to a gate you have opened long ago, and the next one
// too, its clock goes on to the next (what was to be said in between is left out; everyone stands at ease at such gates)
function lifeSkip(L, was) {
  for (const [i, g] of L.gates.entries()) {
    const n = L.gates[i + 1];
    if (g.open && n && n.open && was <= g.t0 && L.t > g.t0) was = L.t = n.t0 + 0.001;
  }
}
on("life", d => d && d.name && lifeStart(d.name));
// how often a scene's bodies are worked out (poses a second, read as sc.rate by 18t actModel) by how far it is: far ones less
const LIFE_LOD = [
  [5, 30],
  [10, 15],
  [1e9, 8],
];
// every frame: start scenes, run their clocks, say their lines, move their doors, and the level's decay. The people of the
// scenes near you stand in your way (BLOCKERS, 13a-move); one who walks steps round you, and the scene waits if they can't
function lifeTick(dt) {
  BLOCKERS.length = 0;
  for (const L of LIFE.list) {
    if (L.state === "wait" && L.near && Math.hypot(P.x - L.near[0], P.y - L.near[1]) <= (L.near[2] || 8)) lifeStart(L.id);
    lifeMusic(L, L.state === "run");
    if (L.story && L.state === "run") {
      const w = lifeWhere(L, L.sc.order[0], L.t); // someone who comes along with you: the scene is where they are
      L.at = [w.x, w.y, 12];
    }
    const far = Math.hypot(L.at[0] - P.x, L.at[1] - P.y);
    L.sc.rate = LIFE_LOD.find(q => far < q[0])[1];
    const was = L.t,
      blocked = !L.hidden && !L.held && far < 22 && lifeBlocks(L, dt); // someone walking into you: the scene holds still
    if (L.part || L.next) lifeLines(L, partTick(L, dt) ? L.t : was);
    else if (L.state === "run" && !blocked && !chatHolds(L)) lifeRun(L, dt);
    // the bodies' own clock runs on whatever the scene's does; a walk that was stopped draws in its feet
    L.sc.idle = (L.sc.idle || 0) + dt - (L.t - was);
    L.sc.halt = clamp((L.sc.halt || 0) + (L.state === "run" && L.t === was ? dt : -dt) / 0.3, 0, 1);
  }
  lifeFx(dt);
  lifeStage();
}
on("tick", d => lifeTick(d.dt));
// a frame of a running scene: its clock (gates, what it leaves out), its lines, its doors, its end
function lifeRun(L, dt) {
  const ps = L.parts;
  let was = L.t;
  L.t += dt * (L.pace || 1);
  if (L.skip) lifeSkip(L, was);
  lifeGate(L, dt);
  if (ps.length && was <= ps[0].t0 && L.t > ps[0].t0) was = L.t += ps[ps.length - 1].t1 - ps[0].t0; // past the talk's parts, and what is said in them
  lifeLines(L, was);
  lifeDoors(L);
  if (L.t < L.dur) return;
  if (L.loop && !L.turned) return void (L.t -= L.dur);
  L.t = L.dur;
  L.state = "done";
  lifeDoors(L);
  emit("lifedone", { name: L.id });
  const next = L.turned && (typeof L.after === "function" ? L.after() : L.after); // (what they do now that things have changed)
  if (next) ((L.hidden = true), lifeStart(next));
}
// things have changed for good: every round scene with an `after` hurries to its end and goes on as that one, which begins as the round one ends
function lifeTurn() {
  for (const L of LIFE.list) if (L.loop && L.after && !L.turned) Object.assign(L, { turned: true, pace: 1.5 });
}
// does the script light or break anything (lights, lamps, sparks, smoke, a breach, a torch)? Then it is staged as a cutscene is
const lifeStaged = sc => {
  const st = sc.stage;
  return (
    !!(st.lights.length || st.lamps.length || st.sparks.length || st.smokes.length || st.breaches.length) ||
    sc.order.some(id => sc.actors[id].cues.some(c => c.stage === "torch"))
  );
};
// the room for a running staged scene's clock (18r cutStage: the red light, lamps, sparks, smoke, torch beams). When it has
// ended its light stays (the ship stays dark and red); the particles of a running one are rebuilt each frame, so it clears
// the level's own. At most one scene is staged at a time
function lifeStage() {
  const L =
    LIFE.list.find(q => q.staged && q.state === "run" && !q.hidden) || LIFE.list.find(q => q.staged && q.state === "done");
  if (!L) {
    if (LIFE.stage) ((LIFE.stage = null), stageEnd());
    return;
  }
  LIFE.stage = { sc: L.sc, t: L.t };
  cutStage(L.sc, L.t, L.state === "done");
}
// put the scene's people in your way (BLOCKERS); true when one of them is walking, you stand just ahead and there is no way round
// you (18va-dodge: they step round you where they can)
function lifeBlocks(L, dt) {
  let stop = false;
  for (const id of L.sc.order) {
    const a = L.sc.actors[id];
    if (a.prop || a.item || a.ship) continue;
    const s = actorAt(L.sc, id, L.t);
    if (!s.vis || s.down) continue;
    const dx = P.x - s.x,
      dy = P.y - s.y,
      d = Math.hypot(dx, dy);
    if (d > DODGE.near) continue;
    BLOCKERS.push({ x: s.x, y: s.y, r: 0.2 });
    if (L.state !== "run") continue;
    if (canDodge(s) || (L.sc.dodge && L.sc.dodge[id])) {
      stop = dodgeStep(L, id, dt) || stop;
      continue;
    }
    if (!s.mv || d > 0.75) continue;
    const n = actorAt(L.sc, id, L.t + 0.25), // where the next steps take them (not where they face: they may still have to turn)
      mx = n.x - s.x,
      my = n.y - s.y;
    if (dx * mx + dy * my > 0.2 * d * Math.hypot(mx, my) && Math.hypot(mx, my) > 0.01) stop = true;
  }
  return stop;
}
// the lines and sounds whose time passed this frame: speech as barks when within earshot, sounds placed in the world
function lifeLines(L, was) {
  const sc = L.sc,
    wrap = L.t >= L.dur,
    inSpan = t => (t > was && t <= L.t) || (wrap && L.loop && t <= L.t - L.dur);
  for (const q of sc.says) {
    if (!inSpan(q.t0) || lifeHush(L) < 0.8) continue; // another scene holds your eye (18v-focus): this one's talk goes unheard
    if (L.part && q.who === CHAT.id) continue; // what they say to you: the talk shows it (13k)
    const a = sc.actors[q.who];
    if (L.story && (q.off || q.who === "you")) {
      say(a.name, q.text, { you: q.who === "you", voice: a.voice, now: q.now }); // you yourself, a radio: a caption (09b)
      continue;
    }
    const sp = lifeSpeaker(L, q.who);
    Object.assign(sp, lifeWhere(L, q.who, q.t0));
    if (Math.hypot(sp.x - P.x, sp.y - P.y) < (L.ear || LIFE.ear)) bark(sp, q.text, 1);
  }
  for (const f of sc.fire) {
    if (!inSpan(f.t)) continue;
    if (f.emit) emit(f.emit, { scene: sc.name });
    else if (f.sfx) {
      if (f.at)
        sfx(f.sfx, (f.vol ?? 1) * lifeHush(L), { pos: f.at }); // placed by the room's own hearing (02b soundPlace)
      else {
        const x = L.at[0],
          y = L.at[1],
          d = Math.hypot(x - P.x, y - P.y);
        if (d < 16) sfx(f.sfx, (f.vol ?? 1) * Math.max(0.1, 1 - d / 16) * lifeHush(L), { pos: [x, y] });
      }
    }
  }
}
// where someone is at time t (and where they stand now)
const lifeWhere = (L, id, t) => {
  const s = actorAt(L.sc, id, t);
  return { x: s.x, y: s.y };
};
// the thing that speaks for a cast member: placed, named and voiced like a person, so the bark and the mumble work
function lifeSpeaker(L, id) {
  const key = L.id + "." + id;
  let sp = LIFE.speakers.find(s => s.id === key);
  if (!sp) {
    const a = L.sc.actors[id];
    sp = { id: key, name: a.name, voice: a.voice, role: "runner", story: !!L.story, dead: false, rect: null, x: 0, y: 0 };
    LIFE.speakers.push(sp);
  }
  return sp;
}
// the doors a scene holds (shut, open, part way), eased by its clock; a finished scene leaves them as it left them
function lifeDoors(L) {
  const by = {};
  for (const d of L.sc.stage.doors) if (d.t0 <= L.t) (by[d.key] = by[d.key] || []).push(d);
  for (const key in by) {
    const list = by[key],
      d = list[list.length - 1],
      D = DOORS[key];
    if (!D) {
      // a closet's door (18r), swung by the script
      const from = list.length > 1 ? (list[list.length - 2].to ?? 0) : 1 - d.to;
      L.sc.closets = { ...(L.sc.closets || {}), [key]: from + (d.to - from) * ramp01(L.t, d.t0, d.d) };
      continue;
    }
    if (L.hold0[key] === undefined) L.hold0[key] = D.hold ?? D.open;
    if (d.to === null) {
      delete D.hold;
      continue;
    }
    const from = list.length > 1 ? (list[list.length - 2].to ?? 0) : L.hold0[key],
      k = d.d > 0 ? clamp((L.t - d.t0) / d.d, 0, 1) : 1;
    D.hold = from + (d.to - from) * k;
  }
}
// soft shadows under the people of the scenes that are near and in view
function lifeShadows() {
  for (const L of LIFE.list) {
    if (Math.hypot(L.at[0] - P.x, L.at[1] - P.y) > (L.see || 26) || L.hidden) continue;
    for (const id of L.sc.order) {
      const s = actorAt(L.sc, id, L.t);
      if (s.vis && !s.down && !L.sc.actors[id].prop && !L.sc.actors[id].item) floorShadow(s.x, s.y, 0.2 * (s.size || 1));
    }
  }
}
// draw the people (and things) of every scene that is near, as the cutscene draws its cast
function lifeDraw() {
  for (const sp of LIFE.speakers) sp.rect = null;
  for (const L of LIFE.list) {
    if (Math.hypot(L.at[0] - P.x, L.at[1] - P.y) > (L.see || 26) || L.hidden) continue;
    const sc = L.sc;
    for (const id of sc.order) {
      const a = sc.actors[id],
        s = actorAt(sc, id, L.t);
      if (!s.vis || a.ship) continue;
      if (a.prop) {
        drawVox(a.look, s.x, s.y, s.fa, false, s.z);
        continue;
      }
      if (!voxSeen(s.x, s.y, 0.8) || (!s.z && yardHidesBody(s.x, s.y))) continue;
      const b = castBody(sc, id, s, L.t);
      if (LIFE.stage) VMARK = 2;
      const face = CHAT.L === L && CHAT.id === id && CHAT.who, // the one you talk to (18w)
        up = L.flat ? (b.oz || 0) - FHO(b.x, b.y) : b.oz, // (`flat`: they stay on the deck, whatever lies on it)
        r = talkFace(face, b.m, () => drawVox(b.m, b.x, b.y, b.fa, false, up, b.lean));
      VMARK = true;
      const sp = LIFE.speakers.find(q => q.id === L.id + "." + id);
      if (sp) Object.assign(sp, { x: s.x, y: s.y, rect: r });
    }
  }
}
// the level's decay: a steam leak (with haze), sparks from a dying panel, a shorting panel's fits, a drip into a bucket
function lifeFx(dt) {
  for (const f of LIFE.fx) {
    if (Math.hypot(f.x - P.x, f.y - P.y) > 16) continue;
    if (f.k === "steam") {
      const pulse = 0.7 + 0.3 * Math.sin(TIME * 3 + f.x);
      fxJet(f.st, "steam", [f.x, f.y, f.z], norm3(f.dir), [0, 0, 0], dt, {
        rate: f.rate * pulse,
        speed: f.speed,
        spread: 0.3,
        life: 1.2,
        size: 1.5,
      });
      if (f.haze) hazeAdd(f.x + f.dir[0] * 0.5, f.y + f.dir[1] * 0.5, f.haze * dt);
      continue;
    }
    if (f.k === "short" && f.pops > 0 && (f.pt -= dt) <= 0) {
      fxPop(f.x, f.y, f.z, f.dir, 3, [200, 220, 255], "zap"); // one crack of a shorting panel's fit
      f.pops--;
      f.pt = 0.04 + Math.random() * 0.12;
    }
    if (f.land && TIME >= f.land) (sfx("plip", 0.3, { pos: [f.x, f.y] }), (f.land = 0));
    if ((f.t -= dt) > 0) continue;
    f.t = f.every[0] + Math.random() * (f.every[1] - f.every[0]);
    if (f.k === "sparks") fxPop(f.x, f.y, f.z, f.dir, f.n + ((Math.random() * 4) | 0), [255, 190, 120], "tink");
    else if (f.k === "short") ((f.pops = 2 + ((Math.random() * 4) | 0)), (f.pt = 0));
    else if (f.k === "drip") f.land = TIME + fxDrip(f.x, f.y, f.z);
  }
}
// scenes that ran to their end are kept in a save, so they are not played twice
saveable(
  "life",
  () => ({ done: LIFE.list.filter(L => L.state === "done").map(L => L.id) }),
  d => {
    for (const id of d.done || []) {
      const L = lifeOf(id);
      if (L) {
        L.t = L.dur;
        L.state = "done";
        lifeDoors(L);
      }
    }
  },
);
