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
//   held: true       you are held in place while it plays (a scripted hold): it never waits for you, and its people don't block you
// Until it starts, the people stand as the script's cast lines put them. What they say shows as the usual speech bark over
// their head and is heard as mumble from where they stand (muffled behind a door); only when you are within earshot.
// The same file also keeps the level's ambient decay (`fx`: a steam leak, sparks, a drip) and holds the level's doors
// (`holds`: doors held open or part open), since all of it is "things happening in the place by themselves".
const LIFE_SRC = {}, // scene scripts by name
  LIFE_SETS = {}, // a level's list of scenes: [{ scene, near | always | event, loop, ear }]
  LIFE = { list: [], speakers: [], fx: [], sets: {}, ear: 9, stage: null }; // stage: { sc, t } of the scene whose light and sparks are on (lifeStage)
// register a scene script (the cutscene format; its name is on its `scene NAME` line)
function addLifeScene(src) {
  const m = src.match(/^\s*scene\s+([\w-]+)/m);
  if (!m) throw new Error("a life scene needs a 'scene NAME' line");
  LIFE_SRC[m[1]] = { name: m[1], src };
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
  LIFE.list = [];
  LIFE.speakers = [];
  LIFE.fx = (LEVEL.fx || []).map(f => ({ ...f, st: {}, t: Math.random() * 2 }));
  for (const [x, y, v] of LEVEL.holds || []) if (DOORS[y * MW + x]) DOORS[y * MW + x].hold = v;
  for (const e of LIFE_SETS[LEVEL.life] || []) {
    const sc = compileScene(e.scene, LIFE_SRC[e.scene]);
    sc.life = true; // its walks turn into their way and out of it (18t walkFacing)
    sceneWarm(sc);
    const first = sc.actors[sc.order[0]] && sc.actors[sc.order[0]].init;
    LIFE.list.push({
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
      staged: lifeStaged(sc),
    });
  }
}
on("reset", lifeInit);
// the level's shut doors you can use: E on an unlocked one slides it open (it shuts again when you are away), E on the rest says Locked
on("built", () => {
  const key = (x, y) => y * MW + x,
    skip = LEVEL.intro && LEVEL.intro.doorCell ? key(...LEVEL.intro.doorCell) : -1,
    open = (x, y) => (DOORS[key(x, y)] ? DOORS[key(x, y)].open > 0.05 : true);
  for (const [x, y, v] of LEVEL.holds || []) {
    if (v !== 0 || key(x, y) === skip || (CUR.bare && CUR.bare[key(x, y)])) continue; // (a ship's own hatch is opened by whoever draws it)
    const free = (LEVEL.unlocked || []).some(u => u[0] === x && u[1] === y);
    CUR.things.push({
      get x() {
        return open(x, y) || (LEVEL.intro && INTRO.on && INTRO.lock) ? -99 : x + 0.5;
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
// start a scene by name (again, if it has run before)
function lifeStart(id) {
  const L = lifeOf(id);
  if (!L) return false;
  L.state = "run";
  L.t = 0;
  L.hidden = false;
  for (const g of L.gates) ((g.open = false), (g.wait = 0));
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
// a scene's clock stops at a closed gate (and opens it once its `for` time has run out)
function lifeGate(L, dt) {
  const g = L.gates.find(q => !q.open && L.t >= q.t0);
  if (!g) return;
  L.t = g.t0;
  if (g.max && (g.wait += dt) >= g.max) lifeGo(L.id, g.name, true);
}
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
// scenes near you stand in your way (BLOCKERS, 13a-move), and a scene waits while you stand in the way of one who walks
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
    if (!L.hidden && !L.held && far < 14 && lifeBlocks(L)) continue; // someone walking into you: the scene holds still
    if (L.state !== "run") continue;
    const was = L.t;
    L.t += dt * (L.pace || 1);
    if (L.skip) lifeSkip(L, was);
    lifeGate(L, dt);
    lifeLines(L, was);
    lifeDoors(L);
    if (L.t >= L.dur) {
      if (L.loop) L.t -= L.dur;
      else {
        L.t = L.dur;
        L.state = "done";
        lifeDoors(L);
        emit("lifedone", { name: L.id });
      }
    }
  }
  lifeFx(dt);
  lifeStage();
}
on("tick", d => lifeTick(d.dt));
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
// put the scene's people in your way (BLOCKERS); true when one of them is walking and you stand just ahead of them
function lifeBlocks(L) {
  let stop = false;
  for (const id of L.sc.order) {
    const a = L.sc.actors[id];
    if (a.prop || a.item || a.ship) continue;
    const s = actorAt(L.sc, id, L.t);
    if (!s.vis || s.down) continue;
    const dx = P.x - s.x,
      dy = P.y - s.y,
      d = Math.hypot(dx, dy);
    if (d > 2) continue;
    BLOCKERS.push({ x: s.x, y: s.y, r: 0.2 });
    if (s.mv && L.state === "run" && d < 0.75 && dx * Math.cos(s.fa) + dy * Math.sin(s.fa) > 0.2 * d) stop = true;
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
    const a = sc.actors[q.who];
    if (L.story && (q.off || q.who === "you")) {
      say(a.name, q.text, { you: q.who === "you", voice: a.voice }); // you yourself, a radio: a caption (09b)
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
      // a closet's door (18r): swung by the script, or held where the game puts it (L.closet, 18z)
      const from = list.length > 1 ? (list[list.length - 2].to ?? 0) : 1 - d.to;
      L.sc.closets = {
        ...(L.sc.closets || {}),
        [key]: L.closet !== undefined ? L.closet : from + (d.to - from) * ramp01(L.t, d.t0, d.d),
      };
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
    if (Math.hypot(L.at[0] - P.x, L.at[1] - P.y) > 26 || L.hidden) continue;
    for (const id of L.sc.order) {
      const s = actorAt(L.sc, id, L.t);
      if (s.vis && !s.down && !L.sc.actors[id].prop && !L.sc.actors[id].item) floorShadow(s.x, s.y, 0.2);
    }
  }
}
// draw the people (and things) of every scene that is near, as the cutscene draws its cast
function lifeDraw() {
  for (const sp of LIFE.speakers) sp.rect = null;
  for (const L of LIFE.list) {
    if (Math.hypot(L.at[0] - P.x, L.at[1] - P.y) > 26 || L.hidden) continue;
    const sc = L.sc;
    for (const id of sc.order) {
      const a = sc.actors[id],
        s = actorAt(sc, id, L.t);
      if (!s.vis || a.ship) continue;
      if (a.prop) {
        drawVox(a.look, s.x, s.y, s.fa, false, s.z);
        continue;
      }
      if (!voxSeen(s.x, s.y, 0.8)) continue;
      const b = castBody(sc, id, s, L.t);
      VMARK = 2;
      const r = drawVox(b.m, b.x, b.y, b.fa, false, b.oz, b.lean);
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
