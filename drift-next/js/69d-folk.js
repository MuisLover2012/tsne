// ===== folk: your gun among people who are no enemies. Loaded after 69b and 69c =====
// In the four places where people live (lawPlace) you can draw what you own: 1, 2 or 3, or a click with nothing there to use; the same key puts it
// away. Take a gun that is yours to keep, and it is up at once (folkTook). Shots and blows meet everybody, everywhere: they cry out, run or fight back (personReact: their temper decides), and go down after two hits or one to the head. Nobody dies of it: a minute later
// they are back at their spot, and afraid of you. Who is in a scene of the story, or walks with you, only flinches. What it costs: CRIMES.shot and .fire (41).
const TOWNGUN = { on: false, place: null, load: null, live: false, hurt: {}, down: [], foes: [], stood: new Map(), aim: 0, noiseT: -99, told: 0, busy: -9 }; // busy: when a talk or a menu last had your clicks
Object.assign(CRIMES, {
  shot: { fine: 14, mark: 3.2, name: "shooting at people", mind: "hurt" },
  fire: { fine: 4, mark: 1.3, name: "firing a gun among people", mind: "" },
});
Object.assign(TOWN_STIR, { shot: [45, 1], fire: [24, 0.75] });
const TOWNGUN_CRY = {
  hit: ["Aah! What... why?", "You shot me!", "My arm! My ARM!", "Somebody! Help!"],
  story: ["Stop that! Are you mad?", "Do that again and we're done.", "What is WRONG with you?"],
  man: ["That was me. Look where you point it.", "Once more and you walk alone.", "Are you trying to get rid of me?"],
};

// ---------- drawing it, and putting it away ----------
const gunFolkFree = () => PLAYING && !!lawPlace() && !TALK.on && !BODY.pose && !ACT && !HUD.menu && !CARDS.on && !HELM.on && !STAGE.on && !["stop", "fight"].includes(LAW.mode);
const folkOwn = () => Object.keys(GUNS).filter(id => gearHas(armThing(id)) > 0);
// a weapon of yours in your hands, in a place where people live. `id`: that one
function folkDraw(id) {
  const P = PLACE;
  if (FIGHT.on || P.fight || !gunFolkFree()) return false;
  if (GEAR.hand) gearPocket(true);
  if (!P.lawArmed) ((P.lawArmed = true), fightReady(P));
  Object.assign(P, { fight: true, nav: lawPlace().nav, waves: null, foes: [], guns: folkOwn(), again: null });
  Object.assign(TOWNGUN, { on: true, place: P, aim: 0 });
  fightOpen();
  LAW.nav = null; // (the ground was built anew)
  if (TOWNGUN.load) for (const k in TOWNGUN.load) if (k in GUN.load) GUN.load[k] = TOWNGUN.load[k]; // (it does not fill itself under your coat)
  if (id && GUN.have.includes(id)) ((GUN.id = id), gunKit(id));
  if (GUN.id) sfx(gunNow().up, null, 0.6);
  return true;
}
function folkHolster() {
  if (!TOWNGUN.on) return;
  const P = TOWNGUN.place;
  for (const D of [...TOWNGUN.foes]) folkCalm(D);
  TOWNGUN.load = { ...GUN.load };
  Object.assign(TOWNGUN, { on: false, place: null });
  TOWN.at = null;
  P.fight = false;
  if (P === PLACE && FIGHT.place === P) (lawFightOff(), sfx("cloth", null, 0.5));
}
// the gun you would draw first, or your hand weapon
function folkFirst() {
  const own = folkOwn().filter(id => GUNS[id].slot !== "throw"), last = own.includes(GUN.id) && GUN.id; // prettier-ignore
  return last || own.find(id => GUNS[id].slot !== "hand") || own[0] || "";
}
// you took a gun of your own just now: it is up and loaded as soon as your hands are free (hide: it stays under your coat until you click)
function folkTook(id, hide) {
  if (hide) return hudTell(PLAYWITH.now === "keys" ? "Under your apron. Click, and it is in your hand" : "Under your apron, out of sight", 4.5);
  const here = PLACE;
  worldWhen(t => t > 6 || PLACE !== here || FIGHT.on || gunFolkFree(), () => {
    if (PLACE !== here || !gearHas(armThing(id)) || !(FIGHT.on ? GUN.id === id : folkDraw(id))) return;
    hudTell(PLAYWITH.now === "keys" ? "Click to shoot. 1 puts it away, a click draws it again" : "It is in your hand", 4.5);
  });
}
// a number key where people live: the weapon of that number comes out, and pressed again it goes away
function folkKey(code) {
  const n = ["Digit1", "Digit2", "Digit3"].indexOf(code);
  if (n < 0) return false;
  if (TOWNGUN.on) {
    if (GUN.next || GUN.id !== (n < 2 ? GUN.belt[n] : GUN.arm)) return false;
    if (TOWNGUN.foes.some(D => !D.f.dead)) return false; // (not while somebody comes at you)
    return (folkHolster(), true);
  }
  if (FIGHT.on || !gunFolkFree()) return false;
  const own = folkOwn(), hand = own.filter(id => GUNS[id].slot === "hand"), guns = [...new Set([...(fact("arms") || []).filter(id => own.includes(id)), ...own])].filter(id => !["hand", "throw"].includes(GUNS[id].slot)); // prettier-ignore
  const id = n === 2 ? hand[0] : guns[n] || guns[0];
  return !!id && folkDraw(id);
}
{
  const key = fightKey, mouse = fightMouse, stop = lawStop, fight = lawFight; // prettier-ignore
  fightKey = code => (PLAYING && folkKey(code)) || key(code);
  // (a click: the weapon in your hand comes up, whatever is near; or your own from under your coat, when there is nothing to use.
  // Are they after you, then the same press shoots as well)
  fightMouse = (button, down) => {
    if (!FIGHT.on && down && button !== 1 && time - TOWNGUN.busy > 0.5) {
      const held = GEAR.hand && GEAR.hand.stage === "carry" && lawArmed(), id = GUNS[held] ? held : (!USE || USE === TOWN_ROW) && !GEAR.hand && folkFirst(); // prettier-ignore
      if (id && folkDraw(id)) {
        if (LAW.mode) return mouse(button, down);
        if (!fact("folk.away")) (factSet("folk.away"), hudTell("Put it away with 1", 3.5));
        return true;
      }
    }
    return mouse(button, down);
  };
  lawStop = (...a) => (folkHolster(), stop(...a));
  // (it comes to blows with the gun already out: it stays in your hand, with what is left in it)
  lawFight = (...a) => {
    for (const D of [...TOWNGUN.foes]) folkCalm(D);
    const was = TOWNGUN.on && { id: GUN.id, load: { ...GUN.load } };
    Object.assign(TOWNGUN, { on: false, place: null });
    fight(...a);
    if (!was || LAW.mode !== "fight") return;
    Object.assign(GUN.load, was.load);
    if (GUN.have.includes(was.id)) ((GUN.id = was.id), (GUN.up = 1), gunKit(was.id));
  };
}

// ---------- what a shot or a blow meets ----------
// each of them stands in for a foe while a shot asks who is in its way (22, 43 and 64 know foes only)
function folkStand(p) {
  let f = TOWNGUN.stood.get(p);
  if (!f) TOWNGUN.stood.set(p, (f = { p, folk: p, K: { poise: 99, hp: 99 }, kind: "", state: "folk", ff: foeFeelNew(), body: null, tip: null }));
  return Object.assign(f, { hp: 99, hurt: 0, awake: true, dead: false, off: false, shield: 0, vx: 0, vz: 0, burn: 0, tied: 0, blind: 0 });
}
const folkThere = p => !!p.feet && !!p.neck && !p.hidden && !p.lies && p.k > 0.78; // (never a child)
{
  const ray = foesRay, hurt = foeHurt, stagger = foeStagger, ball = foeBall, reach = armReach, burst = armBurst, fire = gunFire, fly = armFlyTick, one = []; // prettier-ignore
  foesRay = (o, d, max, but) => {
    const hit = ray(o, d, max, but);
    if (!TOWNGUN.live) return hit;
    let who = hit && hit.foe, far = hit ? hit.d : max, head = hit && hit.head; // prettier-ignore
    const list = FOES.list;
    for (const p of PEOPLE) {
      if (!folkThere(p) || (but && but.some(q => q.p === p))) continue;
      const x = p.x - o[0], z = p.z - o[2], t = x * d[0] + z * d[2]; // prettier-ignore
      if (t < -1 || t > far + 1 || x * x + z * z - t * t > 1.5) continue;
      one[0] = folkStand(p);
      FOES.list = one;
      const h = ray(o, d, far);
      if (h) ((who = h.foe), (far = h.d), (head = h.head));
    }
    FOES.list = list;
    Object.assign(HIT, { foe: who || null, d: far, head: !!head });
    return who ? HIT : null;
  };
  foeHurt = (f, n, dir, at, head, through) => (f.folk ? folkHurt(f.folk, n, dir, at, head) : hurt(f, n, dir, at, head, through));
  foeStagger = (f, ...a) => f.folk || stagger(f, ...a);
  foeBall = (f, ...a) => f.folk || ball(f, ...a);
  // blows
  armReach = (far, wide, run, most) => {
    const list = FOES.list;
    FOES.list = list.concat(PEOPLE.filter(folkThere).map(folkStand));
    try {
      return reach(far, wide, run, most);
    } finally {
      FOES.list = list;
    }
  };
  // what bursts
  armBurst = (x, y, z, r, n, you) => {
    for (const p of PEOPLE) {
      const d = folkThere(p) ? len3(p.x - x, 1.1 + (p.base || 0) - y, p.z - z) : 99;
      if (d < r) folkHurt(p, n * lerp(1, 0.4, d / r), [(p.x - x) / (d || 1), 0, (p.z - z) / (d || 1)], [p.x, 1.1 + (p.base || 0), p.z], false);
    }
    return burst(x, y, z, r, n, you);
  };
  const live = f => (...a) => {
    const was = TOWNGUN.live;
    TOWNGUN.live = true;
    try {
      return f(...a);
    } finally {
      TOWNGUN.live = was;
    }
  }; // prettier-ignore
  const shoot = live(fire);
  gunFire = g => {
    const out = shoot(g);
    if (TOWNGUN.on && g.noise > 8) folkNoise(g.noise);
    return out;
  };
  armFlyTick = live(fly);
}
// a gun goes off where people live: whoever sees it gets away from you, and the guards come to look
function folkNoise(loud) {
  if (FIGHT.t - TOWNGUN.noiseT < 12 && FIGHT.t >= TOWNGUN.noiseT) return;
  TOWNGUN.noiseT = FIGHT.t;
  crimeDone("fire", {});
  if (PEOPLE.some(p => p.feet && !p.hidden && townFar(p) < loud * 1.5)) lawGuardsCome([BODY.x, 0, BODY.z], 7);
}

// ---------- what they make of it: their temper decides ----------
// Anybody can be asked: personReact(p, why, o) picks by nerve, temper, loyalty and how they feel about you now, does it, and says what it was:
//   "freeze" hands up, or down on the deck   "shout" calls for the guards   "tell" runs to fetch them   "flee" gets away   "fight" comes at you
// why: "shot", "saw" (something you may not do), "threat". o.not: ["fight"] what they may not do here; o.to: [x, z] where the guards are, in a place
// without law of its own; o.brave: it is their own place, so nerve alone is enough to fight; o.alarm(p, how): called once the guards know (there it is yours to say what comes). personWould says it without doing it
const REACT_SAYS = {
  freeze: ["I can't move. Why can't I move.", "Don't look at me. I'm not here.", "I saw nothing. I see nothing."],
  shout: ["GUARDS! Over here! GUARDS!", "Somebody! Here! Quick!", "Here! That one! HERE!"],
  tell: ["The guards. I have to get the guards.", "They'll know what to do. Run. Run.", "You won't get away with this."],
  flee: ["Out. Out. I want to go home.", "Not today. Not like this.", "Legs, come on. Come ON."],
  fight: ["Enough. I've had ENOUGH of your kind.", "You think I'm scared of you?", "Come here. Come HERE."],
};
function personWould(p, why = "saw", o = {}) {
  const T = mindTemper(p.id), s = mindOf(p.id), not = o.not || []; // prettier-ignore
  const nerve = T.nerve + s.anger * 0.25 - s.fear * 0.3 - (why === "saw" ? 0 : 6), hot = T.temper * 0.6 + T.pride * 0.4 + s.anger * 0.25, duty = T.loyal + (s.trust < 30 ? 12 : s.trust > 65 ? -30 : 0); // prettier-ignore
  const can = {
    fight: (o.brave ? nerve > 50 : nerve > 58 && hot > 54) && !p.sitting && Math.abs((p.base || 0) - BODY.y) < 0.6,
    shout: nerve > 46 && !SILENT.includes(p.id),
    tell: nerve > 30 && duty > 48 && !p.sitting && !SILENT.includes(p.id),
    flee: nerve > 22 && !p.sitting,
    freeze: true,
  };
  return Object.keys(can).find(k => can[k] && !not.includes(k)) || "freeze";
}
function personReact(p, why = "saw", o = {}) {
  let how = personWould(p, why, o);
  if (how === "fight") folkUntell(p);
  if (how === "fight" && !folkFight(p)) how = personWould(p, why, { ...o, not: [...(o.not || []), "fight"] });
  const law = !!lawPlace(), alarm = () => (o.alarm ? o.alarm(p, how) : law && lawGuardsCome([BODY.x, 0, BODY.z], 5)); // prettier-ignore
  p.reacts = how;
  // (the law sent them off to tell already? Then that is what they do, or it is called off)
  if (LAW.tell && LAW.tell.id === p.id) {
    if (how === "tell" || (how === "flee" && LAW.tell.walk)) return ((p.reacts = "tell"), worldAfter(0.35, () => !p.lies && say(p, townPick(REACT_SAYS.tell, p.id), 2.4, true)), "tell");
    folkUntell(p);
  }
  if (how !== "fight") {
    const H = townHold(p, how === "freeze" ? (mindTemper(p.id).nerve < 35 && !p.sitting ? "low" : "hands") : how === "flee" || (how === "tell" && law && !o.to) ? "flee" : "look", how === "freeze" ? 10 : 14);
    if (!H) mindGlance(p, "you", 6);
    if (how === "shout") {
      if (H) ((H.mode = "point"), p.sitting || armHold(p, 1, [-0.1, 0.27, 0.5], [0, 0, 1], [0, -1, 0], 0.3, 0.75));
      worldAfter(0.9, () => !p.lies && !p.hidden && alarm());
    } else if (how === "tell" && o.to) {
      // (there the guards are where you say: they run, and it is known once they are there. Down on the way, and nobody knows)
      if (H) H.mode = "flee";
      const here = PLACE, going = personRun(p, o.to[0], o.to[1]); // prettier-ignore
      if (going) worldWhen(t => PLACE !== here || p.lies || p.hidden || t > 25 || len2(p.x - o.to[0], p.z - o.to[1]) < 0.8, () => PLACE === here && !p.lies && !p.hidden && alarm()); // prettier-ignore
      else worldAfter(0.9, () => !p.lies && !p.hidden && alarm());
    } else if (how === "tell") worldAfter(4, () => !p.lies && !p.hidden && alarm());
  }
  worldAfter(0.35, () => !p.lies && !p.hidden && say(p, townPick(REACT_SAYS[how], p.id), 2.4, true));
  return how;
}
// off to (x, z), by the ground guards know, or straight there
function personRun(p, x, z) {
  if (p.sitting) return false;
  if (lawPlace()) return lawWalk(p, x, z, 2.3);
  const W = { p, way: new Float32Array(128), ways: 0, wayI: 0 }, pts = []; // prettier-ignore
  if (!PLACE.nav || !navWay(W, x, z)) return false;
  for (let i = 0; i < W.ways; i++) pts.push([W.way[i * 2], W.way[i * 2 + 1]]);
  return (personWalk(p, pts, 2.3), true);
}
// somebody picks up a bar and comes at you: the same person, as a foe (22). Two at most
FOE_KINDS.folkbar = { hp: 4, poise: 1.3, pace: 2.1, rush: 3.3, reach: 1.95, tool: "bar", rest: [0.6, 1.2], blows: ["sweep", "back"], looks: [{}] };
function folkFight(p) {
  if (!p.feet || p.lies || ["stop", "fight"].includes(LAW.mode) || TOWNGUN.foes.length > 1 || p.id === "man" || (lawPlace() && !folkFalls(p))) return false;
  if (!FIGHT.on && !folkDraw()) return false;
  const actor = SCENES.actors[p.id] || null, H = TOWN.held[p.id], home = H ? H.home : [p.x, p.z, p.face]; // prettier-ignore
  delete TOWN.held[p.id];
  if (TOWN.at === p) TOWN.at = null;
  Object.assign(p, { path: null, look_: null, crouchWant: 0, leanWant: 0, twistWant: 0, shyX: 0, shyZ: 0 });
  const f = foeMake({ kind: "folkbar", name: p.name, x: p.x, z: p.z, yaw: p.yaw }, 0, p);
  // (whoever asks for them by name meanwhile finds the stand-in: it is where they are)
  Object.defineProperties(f.body, { x: { get: () => p.x }, z: { get: () => p.z }, neck: { get: () => p.neck }, base: { get: () => p.base } });
  Object.assign(f.body, { name: p.name, voice: p.voice, head: () => p.head() });
  f.hp = Math.max(1, f.K.hp - (TOWNGUN.hurt[p.id] || 0));
  TOWNGUN.foes.push({ p, f, actor, home: [...home], seat: null, t: 0, lost: 0, place: PLACE });
  foeWake(f, false);
  return true;
}
// you were seen at it: the bravest near you comes at you, and whoever has the voice for it calls the guards
function folkWitness({ kind, of, eyes }) {
  if (!["pocket", "theft", "robbery", "assault"].includes(kind) || !lawIs() || !lawPlace() || TALK.on || STAGE.on || WITNESS.t > time) return;
  const near = eyes.map(mindBody).filter(p => p && p.feet && !p.hidden && !p.lies && p.k > 0.78 && lawGroup(p.id) !== "guard" && mindMood(p.id) !== "warm" && townFar(p) < 7 && Math.abs((p.base || 0) - BODY.y) < 0.6); // prettier-ignore
  const would = way => near.find(p => folkFalls(p) && personWould(p, "saw", { brave: p.id === of }) === way), hot = would("fight"), loud = would("shout"); // prettier-ignore
  if (!hot && !loud) return;
  WITNESS.t = time + 20;
  if (hot) worldAfter(0.6, () => !hot.lies && !hot.hidden && !TALK.on && personReact(hot, "saw", { brave: true }));
  if (loud) worldAfter(1.1, () => !loud.lies && !loud.hidden && !TALK.on && personReact(loud, "saw", { not: ["fight"] }));
}
const WITNESS = { t: -9 };
{
  const book = lawBook;
  lawBook = (kind, of, eyes, o) => (book(kind, of, eyes, o), callSafe("folkWitness", folkWitness, { kind, of, eyes: eyes || [] }));
}
// it is over between you: a person again, where they stand or lie
function folkCalm(D) {
  const { p, f } = D, i = PEOPLE.indexOf(f.body), k = FOES.list.indexOf(f); // prettier-ignore
  TOWNGUN.foes.splice(TOWNGUN.foes.indexOf(D), 1);
  if (i >= 0) PEOPLE.splice(i, 1);
  if (k >= 0) FOES.list.splice(k, 1);
  for (const m of [f.tool, f.tip]) if (m) ((m.hidden = true), D.place.movers.includes(m) && D.place.movers.splice(D.place.movers.indexOf(m), 1));
  if (D.place !== PLACE) return;
  if (!PEOPLE.includes(p)) PEOPLE.push(p);
  if (f.dead && f.rag) return void ((p.lies = true), (D.t = 0), TOWNGUN.down.push(D));
  for (const n of [0, 1]) armRest(p, n, 0.4);
  p.face = p.yaw;
  if (D.actor) SCENES.actors[p.id] = D.actor;
  const H = townHold(p, "back", 8);
  if (H) H.home = D.home;
}

// ---------- hurt ----------
// may this one go down? Nobody whom a scene of the story needs on their feet, nobody who walks with you
function folkFalls(p) {
  const a = SCENES.actors[p.id];
  return !!lawPlace() && p.id !== "man" && !p.free && !STAGE.on && !(TALK.on && TALK.person === p) && lawGroup(p.id) !== "guard" && (!a || a.loop || a.steps === EMPTY);
}
function folkHurt(p, n, dir, at, head) {
  if (!folkThere(p)) return;
  const id = p.id, all = (TOWNGUN.hurt[id] = (TOWNGUN.hurt[id] || 0) + n * (head ? 1.5 : 1)), first = all <= n * 1.5 + 1e-6, l = len2(dir[0], dir[2]) || 1; // prettier-ignore
  FIGHT.mark = 1;
  sfx("thud", at, 1);
  if (SET.gore) for (let i = 0; i < 7; i++) impactBit(0, at[0], at[1], at[2], dir[0] * 1.6 + impactWild(0.8), 0.5 + impactWild(0.5), dir[2] * 1.6 + impactWild(0.8), 0.007 + Math.random() * 0.01, 5, RED); // prettier-ignore
  // the body takes it
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw), front = -(dir[0] * c + dir[2] * s) / l, side = (dir[0] * s - dir[2] * c) / l; // prettier-ignore
  p.headVP = (p.headVP || 0) - front * (head ? 6 : -2.5);
  p.headVY = (p.headVY || 0) + side * (head ? 6 : 2.5);
  const guard = lawGroup(id) === "guard" && !!lawPlace();
  if (guard && LAW.mode !== "fight" && lawReach()) return void folkGuard(p, n, dir, at, head);
  if (folkFalls(p) && (head || all >= (mindTemper(id).nerve > 65 ? 3 : 2))) return void folkDown(p, dir, n, head);
  if (TOWNGUN.told < time - 1.2 || first) {
    TOWNGUN.told = time;
    sfx("grunt", p.pos, 1);
    say(p, townPick(id === "man" ? TOWNGUN_CRY.man : guard || folkFalls(p) ? TOWNGUN_CRY.hit : TOWNGUN_CRY.story, id, Math.round(all)), 2.2, true);
  }
  if (!lawPlace() || id === "man") return void mindGlance(p, "you", 4);
  if (!first) return;
  const eyes = crimeDone("shot", { of: id, seen: true });
  personReact(p, "shot");
  // (and a friend of theirs who sees it does not always stand by)
  const pal = eyes.map(mindBody).find(q => q && q !== p && mindTies(q.id, id) && personWould(q, "saw") === "fight");
  if (pal) worldAfter(0.8, () => !pal.lies && !pal.hidden && personReact(pal, "saw"));
}
// a guard shot at does not ask anything: it is a fight, and he feels the first one
function folkGuard(p, n, dir, at, head) {
  LAW.men = [p, ...LAW.men.filter(q => q !== p && !q.hidden)];
  LAW.soon = null;
  lawMark(2, "shot");
  lawFight();
  const f = FOES.list[0];
  if (LAW.mode === "fight" && f) foeHurt(f, n * (head ? 1.5 : 1), [...dir], [...at], false);
}
// they were on their way to tell somebody: not any more. Gives the spot they left
function folkUntell(p) {
  const T = LAW.tell;
  if (!T || T.id !== p.id) return null;
  if (T.use) PLACE.uses = PLACE.uses.filter(u => u !== T.use);
  LAW.tell = null;
  p.path = null;
  if (T.was && !SCENES.actors[p.id]) SCENES.actors[p.id] = T.was;
  return T.home || null;
}
// down on the deck
function folkDown(p, dir, n, head) {
  const id = p.id;
  if (TOWNGUN.hurt[id] <= n * 1.5 + 1e-6) crimeDone("shot", { of: id });
  else lawMark(0.8, "shot");
  const from = folkUntell(p), H = TOWN.held[id], actor = SCENES.actors[id] || null, home = from || (H ? H.home : [p.x, p.z, p.face]); // prettier-ignore
  delete TOWN.held[id];
  if (TOWN.at === p) TOWN.at = null;
  const seat = p.sitting ? p.seat : null, f = { p, K: {}, kind: "", vx: 0, vz: 0, fallen: { still: true }, tip: null, body: null }; // prettier-ignore
  Object.assign(p, { path: null, sitting: false, sit: 0, lies: true, talk: 0 });
  foeFall(f, dir, 1.3 + 0.8 * Math.min(4, n), head);
  TOWNGUN.down.push({ p, f, actor, home: [...home], seat, base: p.base, t: 0, place: PLACE });
  if (!fact("folk.breathe")) (factSet("folk.breathe"), hudTell("They breathe. Be somewhere else when the guards come", 4.5));
}
// back at their spot, on their feet, and they have not forgotten
function folkUp(D) {
  const p = D.p;
  TOWNGUN.down.splice(TOWNGUN.down.indexOf(D), 1);
  p.lies = false;
  p.shut = false;
  if (D.place !== PLACE || !PEOPLE.includes(p)) return;
  TOWNGUN.hurt[p.id] = 0;
  const other = SCENES.actors[p.id] !== D.actor && SCENES.actors[p.id]; // (a scene has called for them)
  jobPut(p.id, D.home[0], D.home[1], D.home[2], D.seat);
  if (other || D.actor) SCENES.actors[p.id] = other || Object.assign(D.actor, { A: { t: 0, fresh: true } });
}
// does something need them now? Then they are back at once: the story never waits for somebody on the deck
const folkWanted = D => STAGE.on || (TALK.on && TALK.person === D.p) || (SCENES.actors[D.p.id] || null) !== D.actor;
function gunFolkTick(dt) {
  const L = TOWNGUN;
  if (TALK.on || HUD.menu) L.busy = time;
  if (L.seen !== PLACE) {
    if (L.on && L.place !== PLACE) ((L.load = { ...GUN.load }), (L.place.fight = false), Object.assign(L, { on: false, place: null }));
    for (const D of [...L.foes]) if (D.place !== PLACE) folkCalm(D);
    for (const D of [...L.down]) if (D.place !== PLACE) folkUp(D);
    Object.assign(L, { seen: PLACE, hurt: {}, noiseT: -99 });
    L.stood.clear();
    if (lawPlace() && QUEST.on && !fact("folk.keys") && PLAYWITH.now === "keys" && folkOwn().length) (factSet("folk.keys"), worldAfter(6, () => lawPlace() && !FIGHT.on && hudTell("1 or 2 draws your gun here too. The same key puts it away", 5))); // prettier-ignore
  }
  for (const D of [...L.down]) {
    D.t += dt;
    ragStep(D.f, dt);
    const seen = jobInView(D.p.pos[0], D.p.pos[2]) || jobInView(D.home[0], D.home[1]);
    if (folkWanted(D) || D.t > 100 || (D.t > 60 && !seen)) folkUp(D);
  }
  for (const D of [...L.foes]) {
    const f = D.f;
    D.lost = f.awake || f.dead ? 0 : D.lost + dt;
    if ((f.dead && (D.t += dt) > 2) || D.lost > 5 || !FOES.list.includes(f)) folkCalm(D);
    else if (!f.dead && FIGHT.down > 2.4 && lawPlace()) return lawCell("beaten");
  }
  if (!L.on) return;
  if (!gunFolkFree()) return folkHolster();
  // along the gun at somebody: they see where it points
  const who = GUN.ads && GUN.id && !TOWN.at ? townAimed(6) : null;
  L.aim = who ? L.aim + dt : 0;
  if (L.aim > 0.3) ((L.aim = 0), townPoint(who));
}
{
  const step = sceneTick, move = personMove, pose = personPose, waits = townWaits; // prettier-ignore
  personMove = (p, dt) => p.lies || move(p, dt);
  personPose = (p, dt) => p.lies || pose(p, dt);
  townWaits = (id, actor) => (TOWNGUN.down.length + TOWNGUN.foes.length > 0 && (TOWNGUN.down.some(D => D.p.id === id && D.actor === actor) || TOWNGUN.foes.some(D => D.p.id === id && D.actor === actor))) || waits(id, actor);
  sceneTick = dt => (step(dt), callSafe("gunFolkTick", gunFolkTick, dt));
  // (nobody sells, or tells, lying on the deck)
  const talk = shopTalk, open = tradeOpen, lies = id => TOWNGUN.down.some(D => D.p.id === id); // prettier-ignore
  shopTalk = id => (lies(id) ? hudTell("Nobody there to ask") : talk(id));
  tradeOpen = (id, o) => (lies(id) ? hudTell("Nobody there to ask") : open(id, o));
}
