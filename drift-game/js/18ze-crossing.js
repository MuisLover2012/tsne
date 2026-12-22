// ===== the crossing: out of your own lock and over their open deck on foot, with a battle breaking out over your head =====
// The way from your boarded ship to theirs (AMBU.stage 3), in the level `their-deck` (content/levels/their-deck.js, 17y: the pull, the
// sky, your breath). You wear one of their suits, so from afar you are one of them (13m-disguise). CROSS.st, in order:
//   lock    in your dark lock: E opens your side hatch, and the air goes
//   out     the hatch is open; the leap down onto the deck is yours
//   ask     the deck boss sees a suit at the lock, and wants a wave (E); without one two of the crew come to look
//   walk    over the deck among the crew, to the gate in the first wall (18zea). Two of them walk over to your ship, and find the four you left there
//   found   the alarm: lights on the deck, everyone after you
//   hail    a patrol of the Concord's has found the big ship; its lamps go out, row by row
//   battle  the patrol opens fire. Nobody cares about you now: the crew runs for the airlock, and so do you, while the patrol strafes the
//           deck and one of its ships comes down through the second wall. One of them is at its canopy, pulling: you can pull with them (`helped`)
//   shut    the airlock shuts before you: you wind it open by hand (not if you `helped`: then somebody holds it for you)
//   in      inside; it shuts behind you, the air comes back, and their ship's inside follows (ambEnterDeck)
// The battle itself is 17z (skyFight, deckStrafe, deckCrash), the words content/life/their-deck.js, the places and times AMBUSH_DATA.cross.
const CROSS = { st: "", t: 0, waved: false, again: "", crank: 0, side: 1, beams: null, eye: null };
Object.assign(SFX, {
  // your own breath, in the helmet: in, and out
  breathin: nz => [0, 0.16, 0.34].forEach((at, i) => nz(0.8 - at, 620 + i * 160, 1500, 0.01 + i * 0.008, "bandpass", 0.9, at)),
  breathout: nz => [0, 0.12, 0.3].forEach((at, i) => nz(1.15 - at, 980 - i * 120, 380, 0.014 + i * 0.008, "bandpass", 0.7, at)),
});
const crossHere = () => LEVEL.id === AMBUSH_DATA.cross.level;
// the crossing comes to its next part
function crossIs(st) {
  CROSS.st = st;
  CROSS.t = TIME;
}
// seconds in this part
const crossT = () => TIME - CROSS.t;
// your lock leads out here (17-eva asks on "lockout"): not with them still aboard behind you
on("lockout", q => {
  if (LEVEL.id !== AMBUSH_DATA.ship.level || AMBU.hold) return;
  if (AMBU.stage < 3) q.no = q.no || kitData().notYet;
  else q.go = () => crossStart();
});
// out of the runner's inside, into her lock over their deck (again: "found", "battle" or "past", where you start again from then on)
function crossStart(again = "") {
  CROSS.again = again;
  ambGo(AMBUSH_DATA.cross.level);
  S.armed = !!again; // (nobody walks home from work with a gun up; H brings it out)
  GRADE = LEVEL.grade || 0;
  sfx("hatch", 0.8);
}
// the deck made afresh (you come out, you went down, a load): you are in the lock, or where they found you, or where the battle has begun
on("reset", () => crossHere() && crossPut());
function crossPut() {
  const C = AMBUSH_DATA.cross;
  Object.assign(CROSS, {
    waved: false,
    crank: 0,
    run: null,
    said: 0,
    hit: 0,
    gone: false,
    wound: false,
    down: false,
    heard: false,
    shot: false,
    aired: false,
    armed: false,
    helped: false,
    pulled: 0,
    called: 0,
    callT: 0,
    held: false,
    sled: 0,
  });
  const again = CROSS.again;
  HD.dark = null;
  CROSS.posts = LAMPS.filter(l => l.fl === "deck")
    .map(l => [l, PROPS.find(p => Math.hypot(p.x - l.x, p.y - l.y) < 0.1)])
    .filter(q => q[1]);
  crossBeams(0, false);
  crossSuit();
  yardLeaf("hatch", C.hatch.cell, again ? 1 : 0);
  yardLeaf("theirs", C.door.cell, 1);
  crossLock(!again);
  crossAir(C.lock.air, !again);
  wallsPut(again);
  if (!again) return crossIs("lock");
  [P.x, P.y, P.a] = C.again[again];
  P.ex = P.x;
  P.ey = P.y;
  ENEMIES = ENEMIES.filter(e => e.x > P.x - 8 || (again === "found" && e.x > 40));
  if (again === "found") return crossFound("deck-gone");
  HD.dark = -99; // (the lamps went out long ago)
  crossBattle();
}
// one of their suits, the helmet shut: they take you for one of them until something gives you away
function crossSuit() {
  P.disguise = { name: "the strip crew", heavy: false, mates: [], look: AMBUSH_DATA.cross.wear };
  if (CROSS.again) P.disguise.blown = true;
  buildPlayer(); // (its sleeves on your arms)
}
// the floor of your lock, high in her side: there while you stand in it, and gone once you are down (the deck goes on below her)
function crossLock(up) {
  const { hatch, lock } = AMBUSH_DATA.cross,
    x = hatch.cell[0];
  for (let y = lock.cells[0]; y <= lock.cells[1]; y++) CUR.fh[y * MW + x] = up ? LEVEL.floorh[y][x] : CUR.leap;
}
// a lock's cells [x0, y0, x1, y1] with air in them, or without: the sound of the place comes back, or goes
function crossAir([x0, y0, x1, y1], on) {
  const room = on ? deriveRoom("hull", 2, 3, 0.5) : "vacuum";
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) SPACE.zr[y * SPACE.w + x] = room;
}
// ---- your hatch, and the leap down ----
on("built", () => {
  if (!crossHere()) return;
  const { hatch: H, door: D } = AMBUSH_DATA.cross;
  CUR.things.push({
    x: H.x,
    y: H.y,
    n: H.n,
    a: () => H.a,
    off: () => CROSS.st !== "lock",
    f: () => (crossIs("open"), sfx("hatch", 0.9), sfx("hiss", 0.9)),
  });
  CUR.things.push({
    x: D.wheel.at[0],
    y: D.wheel.at[1],
    n: D.n,
    a: () => D.a,
    off: () => CROSS.st !== "shut",
    f: () => (CROSS.wound = true),
  });
  const W = AMBUSH_DATA.cross.wreck;
  CUR.things.push({
    get x() {
      return crossWreckOn() ? crossWreckAt(W.frame)[0] : -99;
    },
    get y() {
      return crossWreckOn() ? crossWreckAt(W.frame)[1] : -99;
    },
    n: W.n,
    a: () => W.a,
    off: () => CROSS.pull,
    f: () => (CROSS.pull = true),
  });
});
// what each part does, each frame
const CROSS_TICK = {
  // your breath, the dark, and their radio in your helmet: they are talking about him
  lock(C) {
    if (CROSS.heard || crossT() < C.lock.hear) return;
    CROSS.heard = true;
    lifeStart(C.lock.say);
  },
  open(C, dt) {
    const u = clamp(crossT() / C.hatch.over, 0, 1);
    if (crossT() < dt * 1.5) ((P.shake = Math.max(P.shake, 0.22)), rumble(160, 0.5, 0.3)); // (it comes loose with a thud)
    yardLeaf("hatch", C.hatch.cell, u);
    crossGust(C.lock.gust, u, dt);
    if (u > 0.4) crossAir(C.lock.air, false); // (the air is out, and every sound with it)
    if (u < 1) return;
    crossIs("out");
  },
  // the leap: you are on their deck once your feet are
  out(C) {
    if (P.y > C.lock.out) return;
    crossLock(false);
    if (P.jz > 0) return;
    crossIs("ask");
    toast(C.hint, 4);
  },
  // somebody has seen you, and wants a wave
  ask(C) {
    const t = crossT();
    if (t > C.ask && CROSS.said === 0 && sayQuiet()) ((CROSS.said = 1), (CROSS.next = TIME + C.wave.for), lifeStart("deck-ask"));
    if (CROSS.said !== 1 || (TIME < CROSS.next && (CROSS.waved || P.x < C.wave.by))) return; // (a wave cuts the wait short; so does walking on)
    crossSay(CROSS.waved ? "deck-waved" : "deck-silent");
    crossPair(!CROSS.waved);
    CROSS.said = 0;
    CROSS.next = TIME + 1.5;
    crossIs("walk");
  },
  // over the deck: the crew's talk, and the two who go to your ship
  walk(C) {
    const next = C.talk[CROSS.said];
    if (next && P.x > next[0] && sayQuiet() && TIME > CROSS.next) (lifeStart(next[1]), CROSS.said++, (CROSS.next = TIME + 1.5));
    const know = crossPairTick(C),
      through = WALL.past > 0;
    if (WALL.let === "talk") {
      // (the boss has called them in: there is no alarm, only the patrol)
      if (through && TIME - WALL.at > AMBUSH_DATA.walls.gate.calm) crossHail();
      return;
    }
    // (while you are on this side of the first wall they wonder for a while what keeps the two)
    if ((through && (know || P.x > C.late[sayQuiet() ? 0 : 1])) || (know && TIME - CROSS.hit > AMBUSH_DATA.walls.gate.patience))
      crossFound(CROSS.gone ? "deck-gone" : CROSS.waved ? "deck-found" : "deck-found-quiet");
  },
  found(C, dt) {
    const F = C.found,
      t = crossT();
    if (t > C.beams.wait) crossBeams(dt, true);
    if (t > F.alarm && !HOSTILE) {
      goHostile("The whole deck is looking for you.", [C.hatch.x, C.hatch.y - 2]);
      wallShut();
    }
    if (HOSTILE) for (const e of ENEMIES) if (!e.dead && !e.meek && C.run.works.includes(e.name)) crossFlee(e, false, C); // (they came to cut plates)
    if (WALL.past < 1) return; // (the patrol finds the ship once you are through the first wall)
    const on = Math.min(t, TIME - WALL.at + F.alarm);
    if (on < F.lamps && !(on > F.alarm + F.least && (P.x > F.most || S.hp < F.hurt))) return;
    crossHail();
  },
  hail(C, dt) {
    const t = crossT();
    if (HD.dark == null && t > C.lights.from) HD.dark = TIME;
    crossBeams(dt, t < C.lights.from);
    if (t > C.lights.lost) P.unseen = 2; // nobody looks at you with that on the radio, and then the dark comes
    if (t > C.near) crossBattle();
  },
  battle(C, dt) {
    crossRun(C, dt);
    crossStrafe(C);
    const K = C.crash,
      D = C.door,
      t = crossT();
    if (!CROSS.down && t > K.wait && (P.x > K.x || t > K.after)) {
      CROSS.down = true;
      CROSS.next = Math.max(CROSS.next, TIME + K.quiet); // (one thing at a time)
      deckCrash(K);
      lifeStart("deck-crash");
    }
    const there = crossWreck(C, dt),
      near = Math.hypot(P.x - D.at[0], P.y - D.at[1]),
      last = ENEMIES.some(e => !e.dead && e.goesIn && e.x > D.at[0] - 7);
    if (CROSS.helped) return crossHeld(D);
    if (there) return; // (it does not shut while you are with the one at the wreck)
    if (WALL.past < 2 || ((near > D.near || (last && near > D.near / 2)) && t < D.shut)) return;
    ENEMIES = ENEMIES.filter(e => e.dead || e.x < D.at[0] - 1); // (those who made it are inside)
    for (const e of ENEMIES) if (!e.dead && !e.manned && (e.goesIn || !e.meek)) crossFlee(e, false, C);
    CROSS.next = TIME + C.strafe.door[0];
    crossIs("shut");
    lifeStart("deck-shut");
    sfx("hatch", 0.9, { pos: D.at });
  },
  shut(C, dt) {
    const D = C.door;
    crossRun(C, dt);
    crossStrafe(C);
    crossWreck(C, dt);
    if (CROSS.helped) (crossHeld(D), (CROSS.crank = Math.min(1, CROSS.crank + dt / D.crank))); // (they open it again for their own)
    const near = Math.hypot(P.x - D.at[0], P.y - D.at[1]) < 1;
    CROSS.wound = CROSS.wound && near && (keys.KeyE || PAD.b[0]);
    if (CROSS.crank >= 1) CROSS.wound = false;
    if (CROSS.wound) {
      const was = CROSS.crank;
      CROSS.crank = Math.min(1, was + dt / D.crank); // (it stays where you let go of it)
      if (Math.floor((CROSS.crank * D.crank) / D.wheel.pull) !== Math.floor((was * D.crank) / D.wheel.pull)) sfx("gear", 0.9);
    }
    if (CROSS.wound && S.armed) ((CROSS.armed = true), toggleGun()); // both hands
    if (!CROSS.pull) HS.hold = CROSS.wound ? { name: "wheel", at: wheelHands(D.wheel, CROSS.crank * D.crank) } : null;
    yardLeaf("theirs", D.cell, 1 - smooth01(crossT() / D.over) * (1 - CROSS.crank), 0.75);
    if (P.x < D.in) return;
    HS.hold = null;
    crossIs("in");
    sfx("hatch", 0.9);
  },
  in(C) {
    const D = C.door,
      t = crossT();
    P.x = Math.max(P.x, D.in);
    yardLeaf("theirs", D.cell, CROSS.crank * (1 - clamp(t / 0.9, 0, 1)));
    if (t > 0.9 && !CROSS.aired) ((CROSS.aired = true), crossAir(D.lock, true), sfx("hiss", 1)); // air, and sound
    introFade(clamp((t - D.air + 0.5) / 0.5, 0, 1));
    if (t < D.air) return;
    skyFight("");
    CROSS.st = "";
    S.armed = S.armed || CROSS.armed;
    ambEnterDeck();
    introFade(0);
  },
};
// the air of your lock goes out through the gap as the leaf slides off it (u: how far): a white breath with bits in it, the first the thickest
function crossGust(G, u, dt) {
  if (u < G.from || u > G.to) return;
  const k = 1 - (u - G.from) / (G.to - G.from),
    x0 = G.at[0] + (14.2 - G.at[0]) * u; // (the gap widens from its edge)
  for (let n = G.n * k * dt + Math.random(); n >= 1; n--) {
    const z = 0.1 + Math.random() * 0.9,
      from = 0.35 + Math.random() * 1.1;
    const v = [(x0 - 14.5) * 1.2 + (Math.random() - 0.5) * 0.5, -G.v * (0.6 + Math.random() * 0.6), (Math.random() - 0.4) * 0.5];
    fxEmit("coldgas", 14.5 + (Math.random() - 0.5) * 0.7, G.at[1] + from, z, ...v, 0.5 + Math.random() * 0.4, 0.55, 1.1);
    if (Math.random() < 0.16)
      fxEmit("casing", 14.5 + (Math.random() - 0.5) * 0.6, G.at[1] + from, z, v[0], v[1] * 1.3, 0.8, 1.6, 0.7, 0.6);
  }
}
on("shot", () => (CROSS.shot = true));
// out here there is only your own breath: loudest in the dark of your lock and when they hunt you
function crossBreath() {
  const n = Math.floor(HD.br * 2);
  if (n === CROSS.br) return;
  CROSS.br = n;
  sfx(n & 1 ? "breathout" : "breathin", HOSTILE || CROSS.st === "lock" ? 1 : 0.55);
}
// two of them cut up your wing: a torch that works in fits, its sparks and its light, for as long as they are at it
function crossCuts(C) {
  const U = C.cuts;
  for (const e of ENEMIES) {
    if (e.name !== U.by && !e.cutter) continue;
    const at = [e.x + Math.cos(e.fa) * U.at[0], e.y + Math.sin(e.fa) * U.at[0], U.at[1]],
      on = !e.dead && !HOSTILE && U.tasks.includes(e.task) && Math.sin(TIME * U.pace + e.sd * 5) > U.rest;
    if (!e.cutter) DLIGHTS.push((e.cutter = { k: "cutter", r: U.r, i: U.i, c: U.c, lv: 0, unseen: true }));
    Object.assign(e.cutter, { x: at[0], y: at[1], lv: on ? 0.55 + Math.random() * 0.45 : 0 });
    if (!on) continue;
    fxEmit("flash", ...at, 0, 0, 0, 0.05, 0.5 + Math.random() * 0.4);
    if (Math.random() < U.sparks)
      fxBurst("spark", ...at, 2, 1.8, 0.7, { dir: [-Math.cos(e.fa), -Math.sin(e.fa), 0.2], spread: 1 });
  }
}
// a lamp post's head goes dark with its light
function crossHeads() {
  for (const [l, p] of CROSS.posts) {
    const out = (l.lv ?? 1) < 0.1;
    if (out !== !!p.unlit) ((p.unlit = out), (p.mm = (out ? unlitModel : scaledModel)(p.m, p.sc)));
  }
}
on("tick", d => {
  if (!crossHere() || !CROSS.st || P.down > 0) return;
  const C = AMBUSH_DATA.cross;
  crossBreath();
  crossHeads();
  crossCuts(C);
  if (CROSS.st === "battle" || CROSS.st === "shut" || CROSS.st === "in")
    P.unseen = 2; // nobody looks at you now
  else if (HOSTILE && ["ask", "walk"].includes(CROSS.st)) crossFound(CROSS.shot ? "deck-shots" : "deck-seen"); // you gave yourself away
  crossSled();
  if (CROSS_TICK[CROSS.st]) CROSS_TICK[CROSS.st](C, d.dt);
});
// E waves at whoever is up there, while they wait for it
on("prompt", d => {
  if (!crossHere() || d.t || CROSS.st !== "ask" || CROSS.said !== 1 || CROSS.waved) return;
  const L = lifeOf("deck-ask"),
    C = AMBUSH_DATA.cross;
  if (!L || L.t < 2.6) return;
  [d.t, d.cb] = [C.wave.a, () => ((CROSS.waved = true), (CROSS.next = TIME + C.wave.seen), handsPlay("wave"))];
});
// where your hands hold a wheel on a wall to the east, `t` seconds of winding into it: a pull round, then back over it for the next. Gives, for a side,
// [x, y, z, facing, and its elbow]
const wheelHands =
  ({ at, r, pull, swing }, t) =>
  side => {
    const v = (t / pull) % 1,
      w = v < 0.65 ? smooth01(v / 0.65) * 2 - 1 : 1 - smooth01((v - 0.65) / 0.35) * 2,
      a = -w * swing + (side < 0 ? PI : 0),
      y = at[1] + Math.cos(a) * r,
      z = at[2] - HD.on.deck + Math.sin(a) * r; // (over the deck you stand on)
    return [at[0] - 0.02, y, z, 0, at[0] - 0.2, y + side * 0.05, z - 0.13];
  };
// ---- the two who go over to your ship ----
const crossTwo = () => [0, 1].map(i => ENEMIES.find(e => e.pairOf === i));
// they set off: with their guns up if nobody waved
function crossPair(wary) {
  const { way, under, sp } = AMBUSH_DATA.cross.pair;
  ENEMIES.slice(0, 2).forEach((e, i) => {
    e.pairOf = i;
    e.wary = wary;
    e.duties = [
      ...way.map(([x, y]) => ({ x, y: y + i * 0.9, kind: "walk", sp: sp[wary ? 1 : 0], t: [0.1, 0.2] })),
      {
        x: under[0] + i * 1.3,
        y: under[1] - i * 0.4,
        fa: PI / 2,
        kind: i ? "watch" : "stand",
        sp: sp[wary ? 1 : 0],
        t: [999, 999],
      },
    ];
    Object.assign(e, { di: 0, dT: 0.1 + i * 0.5, path: null, look: null, task: null, cleared: wary ? 0 : TIME + 60 }); // (a wave is enough for them)
  });
}
// they walk, the first leaps up into your lock, and there he finds them. True then (or when neither can tell any more)
function crossPairTick(C) {
  const [a] = crossTwo(),
    Q = C.pair;
  if (CROSS.hit) return TIME - CROSS.hit > Q.finds;
  if (a && !a.dead && !a.met && !a.wary && Math.hypot(a.x - P.x, a.y - P.y) < Q.say[0]) ((a.met = true), bark(a, Q.say[1], 1));
  if (!a || a.dead) return ((CROSS.hit = TIME), (CROSS.gone = true), false); // (he will not answer when they call him)
  if (a.leapT) {
    const u = clamp((TIME - a.leapT) / Q.leap, 0, 1),
      up = LEVEL.floorh[C.lock.cells[0]][C.hatch.cell[0]] - CUR.leap;
    a.lift = up * Math.sin((Math.min(1, u * 1.15) * PI) / 2);
    a.y = Q.under[1] + (C.lock.cells[0] + 1 - Q.under[1]) * smooth01((u - 0.35) / 0.65);
    if (u >= 1) ((ENEMIES = ENEMIES.filter(e => e !== a)), (CROSS.hit = TIME));
    return false;
  }
  if (a.task === "stand" && Math.hypot(a.x - Q.under[0], a.y - Q.under[1]) < 0.5)
    ((a.leapT = TIME), (a.held = true), sfx("dash", 0.4, { pos: [a.x, a.y] }));
  return false;
}
// something new on the radio, over whatever was being said there
function crossSay(id) {
  for (const L of LIFE.list) if (L.state === "run" && L.id.startsWith("deck-")) L.state = "done";
  sayHush();
  lifeStart(id);
}
// they know: the suit does not hide you any more, and after a moment everyone is after you
function crossFound(scene) {
  if (P.disguise) P.disguise.blown = true;
  if (!S.armed && carriedGunTypes().some(kitHasGun)) toggleGun(); // your gun comes up
  CROSS.again = "found";
  crossIs("found");
  crossSay(scene);
}
// one of their own suits takes a part of what they shoot at you
on("youhurt", h => {
  if (crossHere() && h.how === "bolt" && !wallFighting()) h.dmg *= AMBUSH_DATA.cross.found.suit;
});
// a patrol of the Concord's has found the big ship
function crossHail() {
  crossIs("hail");
  skyFight("lamps");
  crossSay("deck-hail");
}
// ---- the battle ----
// the patrol opens fire: from here on you start again if you go down
function crossBattle() {
  if (CROSS.again !== "past") CROSS.again = "battle";
  crossBeams(0, false);
  HOSTILE = false;
  ALERT = null;
  BOLTS = [];
  for (const e of ENEMIES)
    if (!e.manned) Object.assign(e, { aggro: false, st: "patrol", sus: 0, inv: null, ask: null, tell: 0, burst: 0 });
  CROSS.run = null;
  CROSS.said = 0;
  CROSS.next = TIME + AMBUSH_DATA.cross.strafe.first;
  if (HD.dark == null) HD.dark = TIME;
  crossIs("battle");
  skyFight("near");
  crossSay("deck-battle");
}
// the crew drops everything: who stands nearer to the airlock than you runs for it and is gone once through, the others hide
function crossRun(C) {
  const D = C.door;
  if (!CROSS.run && crossT() > C.run.at && CROSS.st === "battle") {
    CROSS.run = true;
    for (const e of ENEMIES) if (!e.dead && !e.meek) crossFlee(e, e.x > P.x + 3, C);
  }
  for (const e of ENEMIES) if (!e.dead) ((e.sus = 0), (e.aggro = false));
  if (CROSS.st === "battle") ENEMIES = ENEMIES.filter(e => e.dead || e.x <= D.cell[0] + 1.3);
}
// one of them runs: into the airlock, or to the nearest place to hide behind, where it stays down
function crossFlee(e, inside, C) {
  const { sp, spread, hide } = C.run,
    D = C.door,
    lane = (e.sd % 1) * 2 - 1,
    fast = sp + (e.sd % 0.5);
  let to = null;
  if (!inside)
    for (const h of hide)
      if (!h.by || h.by.dead || h.by === e || !ENEMIES.includes(h.by))
        if (!to || Math.hypot(h.x - e.x, h.y - e.y) < Math.hypot(to.x - e.x, to.y - e.y)) to = h;
  if (to) to.by = e;
  Object.assign(e, {
    aggro: false,
    st: "patrol",
    sus: 0,
    inv: null,
    ask: null,
    path: null,
    look: null,
    held: false,
    task: "walk",
  });
  Object.assign(e, { di: 0, dT: (e.sd % spread) + 0.1, patrol: null, meek: true, goesIn: !to });
  e.duties = to
    ? [
        { x: to.x, y: to.y, kind: "walk", sp: fast, t: [0.01, 0.02] },
        { x: to.x, y: to.y, fa: to.fa, kind: "hide", sp: fast, t: [999, 999] },
      ]
    : [
        { x: D.at[0] - 1.2, y: D.at[1] + lane * 0.7, kind: "walk", sp: fast, t: [0.01, 0.02] },
        { x: D.cell[0] + 1.6, y: D.at[1], kind: "walk", sp: fast, t: [999, 999] },
      ];
}
// the patrol's runs over the deck: each lies across the way you are going, where you will be if you just go on. At the airlock they come up
// to the door itself: let go of the wheel and step aside
function crossStrafe(C) {
  const S0 = C.strafe,
    door = CROSS.st === "shut" && P.x > C.door.at[0] - 9,
    gap = door ? S0.door : S0.every;
  if (TIME < CROSS.next) return;
  CROSS.next = TIME + gap[0] + Math.random() * (gap[1] - gap[0]);
  if (P.x > C.door.cell[0] - 0.2) return; // (you are in the doorway)
  CROSS.side *= -1;
  const by =
      crossWreckOn() && Math.hypot(...crossWreckAt(C.wreck.stand).map((v, i) => v - [P.x, P.y][i])) < 3.5 ? C.wreck.miss : 0,
    [ox, oy] = by ? SKYF.crash.B.r : [0, 0], // (beside the wreck it goes past you)
    x = P.x + P.vx * S0.lead + ox * by,
    y = clamp(P.y + P.vy * S0.lead, ...S0.keep) + oy * by,
    skew = door ? S0.up : S0.skew,
    // they come at you from ahead, aslant, so that you see it walk toward you; near the tower along its front, not out of its wall
    least = door ? 0 : Math.acos(clamp((C.door.cell[0] - S0.wall - x) / S0.from, 0, 1)),
    a = (door ? 0 : PI) + CROSS.side * Math.max(least, skew[0] + Math.random() * (skew[1] - skew[0])),
    [back, on] = door ? S0.stop : [S0.half, S0.half],
    c = Math.cos(a),
    n = Math.sin(a);
  deckStrafe({
    a: [x - c * back, y - n * back],
    b: [x + c * on, y + n * on],
    w: S0.w,
    warn: S0.warn,
    climb: door ? S0.climb : 0,
  });
}
// a sled of crates crosses your way and waits for you to pass (scene sled-over); once the alarm goes they hurry it to its place, and run
function crossSled() {
  const L = lifeOf("sled-over");
  if (!CROSS.sled && CROSS.st === "walk" && P.x > AMBUSH_DATA.cross.sled.near) ((CROSS.sled = 1), lifeStart("sled-over"));
  if (CROSS.sled !== 1) return;
  L.pace = HOSTILE ? 2 : 1;
  if (HOSTILE && L.state === "done") ((CROSS.sled = 2), (L.hidden = true), lifeStart("sled-left"));
}
// ---- the one at the wreck ----
// it lies still, and nobody has got its pilot out yet
const crossWreckOn = () =>
  crossHere() && !CROSS.helped && ["battle", "shut"].includes(CROSS.st) && !!SKYF.crash && SKYF.crash.t === Infinity;
// a place in the wreck's own frame (cells ahead of its middle, to its right): [x, y]
const crossWreckAt = ([f, r]) => toWorld(SKYF.crash.p, SKYF.crash.B, [f, r, 0]).slice(0, 2);
// one of them pulls at its canopy (scene deck-wreck) and calls, whoever you are. While you hold E beside them you pull too, for as long as it takes;
// then it comes, and two of them drag him to the airlock. Walk away and it is simply not done. True while you are with them
function crossWreck(C, dt) {
  const W = C.wreck,
    L = lifeOf("deck-wreck");
  if (CROSS.helped && L.part && L.t >= L.part.t1 - 0.01) L.state = "done";
  if (CROSS.helped && SKYF.crash) {
    SKYF.crash.lid = Math.min(1, (SKYF.crash.lid || 0) + dt * 3); // (the glass swings up, and he comes out)
    SKYF.crash.out = true; // (the scene has him from here, behind the glass)
  }
  if (!crossWreckOn()) return false;
  if (L.state !== "run") lifeStart("deck-wreck");
  const [x, y] = crossWreckAt(W.stand),
    d = Math.hypot(P.x - x, P.y - y);
  if (d < W.heard[CROSS.called] && TIME > CROSS.callT) {
    lifeStart(["deck-help", "deck-help-near"][CROSS.called++]);
    CROSS.callT = TIME + 3.5;
  }
  CROSS.pull = CROSS.pull && d < W.near && (keys.KeyE || PAD.b[0]);
  if (CROSS.pull && S.armed) ((CROSS.armed = true), toggleGun()); // both hands
  HS.hold = CROSS.pull ? { name: "wheel", at: crossFrameAt } : null;
  if (!CROSS.pull) return ((CROSS.eye = null), d < W.heard[1]);
  const [u, v] = crossWreckAt([crossGrip(), W.frame[1] + W.reach]), // (you step up to it)
    k = 1 - Math.exp(-dt * 6);
  if (spotFree(P.x + (u - P.x) * k, P.y + (v - P.y) * k, 0.2)) ((P.x += (u - P.x) * k), (P.y += (v - P.y) * k));
  crossEyes(dt);
  const was = CROSS.pulled;
  CROSS.pulled = Math.min(1, was + dt / W.pull); // (it gives a little, and stays there)
  SKYF.crash.lid = W.give * CROSS.pulled * (1 + 0.3 * Math.sin(TIME * 5.2));
  if (Math.floor(CROSS.pulled * 3) !== Math.floor(was * 3)) (sfx("gear", 0.8), (P.shake = Math.max(P.shake, 0.08)));
  if (CROSS.pulled < 1) return true;
  CROSS.helped = true;
  CROSS.pull = false;
  HS.hold = null;
  sfx("hatch", 0.8);
  P.shake = Math.max(P.shake, 0.16);
  lifePart(L, "free");
  return true;
}
// how far along the wreck you take hold: straight before you, beside theirs, between the two posts your hands go to
function crossGrip() {
  const f = AMBUSH_DATA.cross.wreck.frame[0],
    { p, B } = SKYF.crash,
    mine = (P.x - p[0]) * B.f[0] + (P.y - p[1]) * B.f[1] - f;
  return f + (mine < 0 ? -1 : 1) * clamp(Math.abs(mine), 0.42, 0.44);
}
// a point on the post of the glass `along` it (cells from its middle), `z` high, [x, y, height over the deck]: it moves as the glass gives
function crossPost(along, z) {
  const [p, L] = crashLid(SKYF.crash),
    q = toWorld(p, L, [along, 0.655, z]);
  return [q[0], q[1], q[2] - DECK_BATTLE.deck];
}
// where that hand of yours holds the glass (as wheelHands): the outer one on its corner post, the inner one higher, on the next, over theirs
function crossFrameAt(side) {
  const at = crossGrip() > AMBUSH_DATA.cross.wreck.frame[0] ? 1 : -1,
    two = [crossPost(at * 0.6, 0.58), crossPost(at * 0.215, 0.74)],
    left = ([x, y]) => angDiff(P.a, Math.atan2(y - P.y, x - P.x)), // (how far to your right it is)
    [x, y, z] = two[left(two[0]) < left(two[1]) === side < 0 ? 0 : 1],
    in_ = Math.atan2(-SKYF.crash.B.r[1], -SKYF.crash.B.r[0]), // into the ship
    out = [-Math.cos(in_), -Math.sin(in_)],
    across = [-Math.sin(P.a) * side, Math.cos(P.a) * side];
  return [x, y, z, in_, x + out[0] * 0.14 + across[0] * 0.1, y + out[1] * 0.14 + across[1] * 0.1, z - 0.3];
}
// as you take hold your eyes go to the glass, in 0.4 s, unless you look somewhere else yourself
function crossEyes(dt) {
  const E = CROSS.eye || (CROSS.eye = { t: 0, a: P.a, pitch: P.pitch, a0: P.a, p0: P.pitch });
  if (E.t >= 0.4 || Math.abs(angDiff(P.a, E.a)) > 0.004 || Math.abs(P.pitch - E.pitch) > 0.5) return void (E.t = 9);
  const [x, y, z] = crossPost((crossGrip() - AMBUSH_DATA.cross.wreck.frame[0]) * 0.95, 0.66),
    far = Math.hypot(x - P.x, y - P.y),
    k = smooth01((E.t += dt) / 0.4);
  P.a = E.a = E.a0 + angDiff(E.a0, Math.atan2(y - P.y, x - P.x)) * k;
  P.pitch = E.pitch = E.p0 + (clamp(((z - CHt) * FV) / (RS * far), -60, 20) - E.p0) * k;
}
// the airlock is held for the two who drag him: one of them stands at its wheel, and waves you in
function crossHeld(D) {
  if (!CROSS.held) ((CROSS.held = true), lifeStart("deck-held"));
  if (Math.hypot(P.x - D.at[0], P.y - D.at[1]) < D.near * 0.7) lifeGo("deck-held", "near");
  if (CROSS.st !== "battle" || P.x < D.in) return;
  CROSS.crank = 1; // (it goes down behind you, as when you had wound it open)
  crossIs("in");
  sfx("hatch", 0.9);
}
// ---- the lights ----
// two searchlights on the tower, from the alarm until the lamps go out: each pool feels its way over the deck, and to you once they are after you
function crossBeams(dt, on) {
  const B = AMBUSH_DATA.cross.beams;
  if (!on) {
    if (CROSS.beams) DLIGHTS = DLIGHTS.filter(l => l.k !== "hunt");
    CROSS.beams = null;
    return;
  }
  if (!CROSS.beams) {
    CROSS.beams = B.at.map((from, i) => ({
      k: "hunt",
      from,
      x: B.over[i][0],
      y: B.over[i][1],
      r: B.r,
      i: B.i,
      c: B.c,
      lv: 0,
      unseen: true,
    }));
    DLIGHTS.push(...CROSS.beams);
  }
  CROSS.beams.forEach((l, i) => {
    const s = TIME * B.pace[i],
      at = HOSTILE ? [P.x, P.y] : B.over[i],
      sway = HOSTILE ? B.feel : B.sway,
      k = 1 - Math.exp(-dt * B.quick);
    l.lv = Math.min(1, l.lv + dt * 3);
    l.x += (at[0] + Math.sin(s) * sway[0] - l.x) * k;
    l.y += (at[1] + Math.cos(s * 0.73 + i) * sway[1] - l.y) * k;
  });
}
on("draw", () => crossHere() && WALL.beam && (CROSS.beams || WALL.beam.lv > 0) && deckDraw(crossBeamsDraw));
// the light of them in the dark between the tower and the deck, and of the one over the first wall's dark flank
function crossBeamsDraw() {
  const B = AMBUSH_DATA.cross.beams;
  for (const l of [...(CROSS.beams || []), ...(WALL.beam.lv > 0 && P.x < 70 ? [WALL.beam] : [])]) {
    const d = [l.x - l.from[0], l.y - l.from[1], HD.on.deck - l.from[2]],
      len = Math.hypot(...d);
    beamDraw(l.from, norm3(d), len, l.r / 2 / len, B.k * l.lv * (l.k === "wall" ? 0.7 : 1));
    crossGlare(l, clamp(1.4 - Math.hypot(l.x - P.x, l.y - P.y) / 9, 0.25, 1));
  }
}
// the lamp itself, glaring as far as it looks your way (k 0 to 1)
function crossGlare(l, k) {
  const q = evaProj(...l.from),
    B = AMBUSH_DATA.cross.beams;
  if (q)
    for (const [r, al] of B.glare)
      fxBlob(q[0], q[1], q[2] * 0.98, (3 + r * k * k) * RS, B.look, ...B.c, al * l.lv * (0.5 + 0.7 * k));
}
// the emergency lamp in your lock: old and uneven, and it sinks while the hatch draws on it
FLICKER.lock = t => {
  const low = CROSS.st === "open" ? 0.5 : 1;
  return low * (0.86 + 0.09 * Math.sin(t * 2.9) * Math.sin(t * 7.3) - (Math.sin(t * 1.7) * Math.sin(t * 5.3) > 0.72 ? 0.3 : 0));
};
FLICKER.hunt = () => (CROSS.beams ? 1 : 0); // their lamps up there
// the deck's lamps: each goes out as the dark comes to it, with a stutter, and stays out (a lamp's `fl`; its `seed`: how far down the deck)
FLICKER.deck = (t, n) => {
  if (HD.dark == null) return 1;
  const u = t - HD.dark - (n / 11) * AMBUSH_DATA.cross.lights.row;
  return u < 0 ? 1 : u < 0.35 && Math.sin(u * 61) > 0 ? 0.7 : 0;
};
// where the way leads now (the compass)
const crossWhere = () => {
  const { hatch: H, door: D } = AMBUSH_DATA.cross;
  return crossHere() ? (CROSS.st === "lock" ? { x: H.x, y: H.y } : wallWhere() || { x: D.at[0] + 0.6, y: D.at[1] }) : null;
};
// the lock of your own ship (the compass mark aboard her, once she is yours again)
const crossOut = () => {
  const al = LEVEL.airlock;
  return LEVEL.id === AMBUSH_DATA.ship.level && AMBU.stage === 3 && al ? { x: al.x, y: al.y } : null;
};
// ---- inside: the fight goes on over your head ----
// a dull blow through the hull: the light sinks, dust comes down before you, the deck gives a little
function crossThud(k) {
  const I = AMBUSH_DATA.cross.inside,
    a = P.a + (Math.random() - 0.5) * 1.1,
    d = 0.8 + Math.random() * 1.6;
  sfx("shipblast", I.vol * k, { pos: [P.x + Math.cos(a) * 9, P.y + Math.sin(a) * 9] });
  P.shake = Math.max(P.shake, I.shake * k);
  rumble(140, 0.3 * k, 0.15 * k);
  AMB = Math.max(0, AMB - I.dip * k); // (the hold's tick, 18zb, brings it back)
  for (let i = 0; i < I.dust * k; i++) {
    const w = Math.random() - 0.5,
      x = P.x + Math.cos(a) * d - Math.sin(a) * w,
      y = P.y + Math.sin(a) * d + Math.cos(a) * w,
      z = I.high - Math.random() * 0.12;
    if (solid(x, y)) continue;
    fxEmit("casing", x, y, z, w * 0.15, 0, -0.1, 1.4, 0.45, 0.7); // grit, and the dust it came out of
    if (i % 3 === 0) fxEmit("coldgas", x, y, z, w * 0.1, 0, -0.35 - Math.random() * 0.2, 1 + Math.random() * 0.6, 0.3, 0.28);
  }
}
// from their airlock to the door of the hold, a blow every so often; it is calm once that door is open. (skyFight can take this over: 17z)
on("tick", () => {
  if (!holdHere() || AMBU.stage !== 4 || holdOpen()) return void (CROSS.thud = 0);
  const [from, to] = AMBUSH_DATA.cross.inside.every;
  if (!CROSS.thud) CROSS.thud = TIME + from * 0.4;
  if (TIME < CROSS.thud) return;
  CROSS.thud = TIME + from + Math.random() * (to - from);
  crossThud(0.6 + Math.random() * 0.4);
});
saveable(
  "crossing",
  () => ({ again: CROSS.again, helped: !!CROSS.helped }),
  d => {
    CROSS.again = (d && d.again) || "";
    CROSS.helped = !!(d && d.helped);
    if (crossHere()) crossPut();
  },
);
on("newgame", () => Object.assign(CROSS, { st: "", again: "" }));
