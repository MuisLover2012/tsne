// ===== the crossing: out of your own lock and over their open deck on foot, with a battle breaking out over your head =====
// The way from your boarded ship to theirs (AMBU.stage 3), in the level `their-deck` (content/levels/their-deck.js, 17x: the pull, the
// sky, your breath). You wear one of their suits, so from afar you are one of them (13m-disguise). CROSS.st, in order:
//   lock    in your dark lock: E opens your side hatch, and the air goes
//   out     the hatch is open; the leap down onto the deck is yours
//   ask     the deck boss sees a suit at the lock, and wants a wave (E); without one two of the crew come to look
//   walk    over the deck among the crew. Two of them walk over to your ship, and find the four you left there
//   found   the alarm: lights on the deck, everyone after you
//   hail    a patrol of the Concord's has found the big ship; its lamps go out, row by row
//   battle  the patrol opens fire. Nobody cares about you now: the crew runs for the airlock, and so do you, while the patrol strafes the
//           deck and one of its ships comes down on it
//   shut    the airlock shuts before you: you wind it open by hand
//   in      inside; it shuts behind you, the air comes back, and their ship's inside follows (ambEnterDeck)
// The battle itself is 17y (skyFight, deckStrafe, deckCrash), the words content/life/their-deck.js, the places and times AMBUSH_DATA.cross.
const CROSS = { st: "", t: 0, waved: false, again: false, crank: 0 };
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
// out of the runner's inside, into her lock over their deck (again: where the battle has begun, for a test)
function crossStart(again = false) {
  CROSS.again = again;
  ambGo(AMBUSH_DATA.cross.level);
  GRADE = LEVEL.grade || 0;
  sfx("hatch", 0.8);
}
// the deck made afresh (you come out, you went down, a load): you are in the lock, or where the battle has begun
on("reset", () => crossHere() && crossPut());
function crossPut() {
  const C = AMBUSH_DATA.cross;
  S.armed = false; // (nobody walks home from work with a gun up; H brings it out)
  Object.assign(CROSS, { waved: false, crank: 0, run: null, said: 0, hit: 0, gone: false, wound: false, down: false });
  HD.dark = null;
  crossSuit();
  yardLeaf("hatch", C.hatch.cell, 0);
  yardLeaf("theirs", C.door.cell, 1);
  crossLock(true);
  if (!CROSS.again) return crossIs("lock");
  yardLeaf("hatch", C.hatch.cell, 1);
  crossLock(false);
  [P.x, P.y, P.a] = C.again;
  P.ex = P.x;
  P.ey = P.y;
  HD.dark = -99; // (the lamps went out long ago)
  ENEMIES = ENEMIES.filter(e => e.x > P.x - 8);
  crossBattle();
}
// one of their suits, the helmet shut: they take you for one of them until something gives you away
function crossSuit() {
  P.disguise = { name: "the strip crew", heavy: false, mates: [], look: {} };
  if (CROSS.again) P.disguise.blown = true;
}
// the floor of your lock, high in her side: there while you stand in it, and gone once you are down (the deck goes on below her)
function crossLock(up) {
  const { hatch, lock } = AMBUSH_DATA.cross,
    x = hatch.cell[0];
  for (let y = lock.cells[0]; y <= lock.cells[1]; y++) CUR.fh[y * MW + x] = up ? LEVEL.floorh[y][x] : CUR.leap;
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
    f: () => (crossIs("open"), sfx("hatch", 0.9)),
  });
  CUR.things.push({
    x: D.at[0] + 0.3,
    y: D.at[1],
    n: D.n,
    a: () => D.a,
    off: () => CROSS.st !== "shut",
    f: () => (CROSS.wound = true),
  });
});
// what each part does, each frame
const CROSS_TICK = {
  open(C) {
    const u = clamp(crossT() / C.hatch.over, 0, 1);
    yardLeaf("hatch", C.hatch.cell, u);
    if (u < 1) return;
    crossIs("out");
  },
  // the leap: you are on their deck once your feet are
  out(C) {
    if (P.jz > C.lock.gap) P.y = Math.max(P.y, C.lock.pod); // (her engine hangs beside the hatch: down between the two)
    if (P.y > C.lock.out) return;
    crossLock(false);
    if (P.jz > 0) return;
    crossIs("ask");
    toast(C.hint, 4);
  },
  // somebody has seen you, and wants a wave
  ask(C) {
    const t = crossT();
    if (t > C.ask && CROSS.said === 0) ((CROSS.said = 1), lifeStart("deck-ask"));
    if (CROSS.said !== 1 || lifeOf("deck-ask").state !== "done") return;
    if (!CROSS.waved && t < C.ask + 6 + C.wave.for) return;
    lifeStart(CROSS.waved ? "deck-waved" : "deck-silent");
    crossPair(!CROSS.waved);
    CROSS.said = 0;
    CROSS.next = TIME + 1.5;
    crossIs("walk");
  },
  // over the deck: the crew's talk, and the two who go to your ship
  walk(C) {
    const next = C.talk[CROSS.said];
    if (next && P.x > next[0] && sayQuiet() && TIME > CROSS.next) (lifeStart(next[1]), CROSS.said++, (CROSS.next = TIME + 1.5));
    if (crossPairTick(C) || P.x > C.late) crossFound(CROSS.gone ? "deck-gone" : CROSS.waved ? "deck-found" : "deck-found-quiet");
  },
  found(C) {
    const F = C.found,
      t = crossT();
    if (t > F.alarm && !HOSTILE) goHostile("The whole deck is looking for you.", [C.hatch.x, C.hatch.y - 2]);
    if (t < F.lamps && P.x < F.most && !(t > F.alarm && S.hp < F.hurt)) return;
    crossIs("hail");
    skyFight("lamps");
    lifeStart("deck-hail");
  },
  hail(C) {
    if (HD.dark == null && crossT() > C.lights.from + 2.6) HD.dark = TIME;
    if (crossT() > C.near) crossBattle();
  },
  battle(C, dt) {
    crossRun(C, dt);
    crossStrafe(C);
    const K = C.crash,
      D = C.door,
      t = crossT();
    if (!CROSS.down && (P.x > K.x || t > K.after)) ((CROSS.down = true), deckCrash(K), lifeStart("deck-crash"));
    if (Math.hypot(P.x - D.at[0], P.y - D.at[1]) > D.near && t < D.shut) return;
    ENEMIES = ENEMIES.filter(e => e.dead || e.x < D.cell[0] - 0.4); // (those who made it are inside)
    crossIs("shut");
    lifeStart("deck-shut");
    sfx("hatch", 0.9, { pos: D.at });
  },
  shut(C, dt) {
    const D = C.door;
    crossRun(C, dt);
    crossStrafe(C);
    const near = Math.hypot(P.x - D.at[0], P.y - D.at[1]) < 1;
    CROSS.wound = CROSS.wound && near && (keys.KeyE || PAD.b[0]);
    CROSS.crank = clamp(CROSS.crank + (CROSS.wound ? dt : -dt * 0.4) / D.crank, 0, 1);
    yardLeaf("theirs", D.cell, 1 - smooth01(crossT() / D.over) * (1 - CROSS.crank), 0.75);
    if (P.x < D.in) return;
    crossIs("in");
    sfx("hatch", 0.9);
  },
  in(C) {
    const D = C.door,
      t = crossT();
    P.x = Math.max(P.x, D.in);
    yardLeaf("theirs", D.cell, CROSS.crank * (1 - clamp(t / 0.9, 0, 1)));
    introFade(clamp((t - D.air + 0.5) / 0.5, 0, 1));
    if (t < D.air) return;
    skyFight("");
    CROSS.st = "";
    ambEnterDeck();
    introFade(0);
  },
};
on("tick", d => {
  if (!crossHere() || !CROSS.st || P.down > 0) return;
  const C = AMBUSH_DATA.cross;
  if (CROSS.st === "battle" || CROSS.st === "shut" || CROSS.st === "in")
    P.unseen = 2; // nobody looks at you now
  else if (HOSTILE && ["ask", "walk"].includes(CROSS.st)) crossFound("deck-shots"); // you gave yourself away
  if (CROSS_TICK[CROSS.st]) CROSS_TICK[CROSS.st](C, d.dt);
});
// E waves at whoever is up there, while they wait for it
on("prompt", d => {
  if (!crossHere() || d.t || CROSS.st !== "ask" || CROSS.said !== 1 || CROSS.waved) return;
  const L = lifeOf("deck-ask");
  if (!L || L.t < 2.6) return;
  [d.t, d.cb] = [AMBUSH_DATA.cross.wave.a, () => ((CROSS.waved = true), handsPlay("wave"))];
});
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
    Object.assign(e, { di: 0, dT: 0.1 + i * 0.5, path: null, look: null, task: null });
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
// they know: the suit does not hide you any more, and after a moment everyone is after you
function crossFound(scene) {
  if (P.disguise) P.disguise.blown = true;
  if (!S.armed && carriedGunTypes().some(kitHasGun)) toggleGun(); // your gun comes up
  crossIs("found");
  lifeStart(scene);
}
// ---- the battle ----
// the patrol opens fire: from here on you start again if you go down
function crossBattle() {
  CROSS.again = true;
  HOSTILE = false;
  ALERT = null;
  BOLTS = [];
  for (const e of ENEMIES) Object.assign(e, { aggro: false, st: "patrol", sus: 0, inv: null, ask: null, tell: 0, burst: 0 });
  CROSS.run = null;
  CROSS.said = 0;
  CROSS.next = TIME + AMBUSH_DATA.cross.strafe.first;
  if (HD.dark == null) HD.dark = TIME;
  crossIs("battle");
  skyFight("near");
  lifeStart("deck-battle");
}
// the crew drops everything and runs for the airlock; who is through it is gone
function crossRun(C) {
  const { at, sp, spread } = C.run,
    D = C.door;
  if (!CROSS.run && crossT() > at && CROSS.st === "battle") {
    CROSS.run = true;
    for (const e of ENEMIES) {
      if (e.dead) continue;
      const lane = (e.sd % 1) * 2 - 1;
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
        di: 0,
      });
      e.dT = (e.sd % spread) + 0.1;
      e.duties = [
        { x: D.at[0] - 1.2, y: D.at[1] + lane * 0.7, kind: "walk", sp: sp + (e.sd % 0.5), t: [0.01, 0.02] },
        { x: D.cell[0] + 1.6, y: D.at[1], kind: "walk", sp, t: [999, 999] },
      ];
    }
  }
  for (const e of ENEMIES) if (!e.dead) ((e.sus = 0), (e.aggro = false));
  if (CROSS.st === "battle" && ENEMIES.some(e => !e.dead && e.x > D.cell[0] + 0.6))
    ENEMIES = ENEMIES.filter(e => e.dead || e.x <= D.cell[0] + 0.6);
}
// the patrol's runs over the deck: each lies across the way you are going, where you will be if you just go on
function crossStrafe(C) {
  const S0 = C.strafe;
  if (TIME < CROSS.next) return;
  CROSS.next = TIME + S0.every[0] + Math.random() * (S0.every[1] - S0.every[0]);
  const side = Math.random() < 0.5 ? -1 : 1,
    way = P.spd > 0.6 ? Math.atan2(P.vy, P.vx) : 0,
    a = way + side * (S0.skew[0] + Math.random() * (S0.skew[1] - S0.skew[0])),
    x = P.x + P.vx * (S0.lead + S0.warn * 0.5),
    y = clamp(P.y + P.vy * (S0.lead + S0.warn * 0.5), ...S0.keep),
    d = [Math.cos(a) * S0.half, Math.sin(a) * S0.half];
  deckStrafe({ a: [x - d[0], y - d[1]], b: [x + d[0], y + d[1]], w: S0.w, warn: S0.warn });
}
// the deck's lamps: each goes out as the dark comes to it, with a stutter, and stays out (a lamp's `fl`; its `seed`: how far down the deck)
FLICKER.deck = (t, n) => {
  if (HD.dark == null) return 1;
  const u = t - HD.dark - (n / 11) * AMBUSH_DATA.cross.lights.row;
  return u < 0 ? 1 : u < 0.35 && Math.sin(u * 61) > 0 ? 0.7 : 0;
};
// where the way leads now (the compass)
const crossWhere = () => {
  const { hatch: H, door: D } = AMBUSH_DATA.cross;
  return crossHere() ? (CROSS.st === "lock" ? { x: H.x, y: H.y } : { x: D.at[0] + 0.6, y: D.at[1] }) : null;
};
// the lock of your own ship (the compass mark aboard her, once she is yours again)
const crossOut = () => {
  const al = LEVEL.airlock;
  return LEVEL.id === AMBUSH_DATA.ship.level && AMBU.stage === 3 && al ? { x: al.x, y: al.y } : null;
};
saveable(
  "crossing",
  () => ({ again: CROSS.again }),
  d => {
    CROSS.again = !!(d && d.again);
    if (crossHere()) crossPut();
  },
);
on("newgame", () => Object.assign(CROSS, { st: "", again: false }));
