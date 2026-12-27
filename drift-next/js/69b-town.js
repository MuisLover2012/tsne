// ===== town: how the people of a place answer what you do in front of them. Loaded after 41 and 45: they book deeds, this shows what a crowd makes of them =====
// You bump into somebody, stare at them, point a weapon, or do something bad where others see it: they look, step back, put up their hands or run, by their
// nerve (26). Their first words to you fit how they feel about you. What is said round you in a loop is heard twice, then rests a long while.
// Held people: somebody whose daily round waits while they are afraid. Only a loop ever waits, never a scene of the story, and never for long.
const TOWN = { place: null, clock: 0, held: {}, said: {}, words: {}, bumps: {}, stare: { id: "", t: 0 }, looked: {}, quiet: 0, shut: 0, at: null, k: 0, seen: 0, off: 0, booked: {}, tells: {}, go: 45, trip: 0 };
const townIs = () => !!lawPlace() && (!FIGHT.on || (typeof TOWNGUN === "object" && TOWNGUN.on)); // (the four places where people live; not in the middle of a fight)
const townPick = (list, id, n = 0) => list[(Math.floor(mindNumber(id, "words") * 97) + n) % list.length];
const townFar = p => len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z);
// may this one be pulled out of what they do? Not guards, not who walks with you, nobody in a scene of the story, nobody on their way somewhere for the law
function townFree(p) {
  const a = SCENES.actors[p.id];
  return p.feet && !p.hidden && !p.free && !p.shut && lawGroup(p.id) !== "guard" && p.id !== "man" && !LAW.men.includes(p) && !(LAW.tell && LAW.tell.id === p.id) && !(TALK.on && TALK.person === p) && (!a || a.loop || a.steps === EMPTY) && !(p.path && !(a && a.loop));
}

// ---------- somebody's round waits ----------
// mode: "look", "hands" (up), "back" (a step away as well), "flee" (off, and home again later), "low" (nowhere to run: down behind what is there)
function townHold(p, mode, secs) {
  const was = TOWN.held[p.id];
  if (was) {
    was.left = Math.max(was.left, secs);
    if (was.mode !== "look" || mode === "look") return was;
  } else if (!townFree(p)) return null;
  const H = was || { p, actor: SCENES.actors[p.id], home: [p.x, p.z, p.face], arms: [0, 1].map(i => townArm(p.arms[i])), lean: p.leanWant, twist: p.twistWant, crouch: p.crouchWant, look: p.look_, stage: "" };
  Object.assign(H, { mode, left: secs, t: 0 });
  TOWN.held[p.id] = H;
  p.lookBack = 0;
  p.path = null;
  personLook(p, "you");
  if (mode === "look") return H;
  p.leanWant = p.twistWant = 0;
  if (p.sit < 0.1) p.face = Math.atan2(BODY.z - p.z, BODY.x - p.x);
  if (mode === "flee" && !townRun(p)) H.mode = mode = p.sitting ? "hands" : "low";
  if (mode === "low") p.crouchWant = 0.75;
  if (mode === "flee") for (const i of [0, 1]) armRest(p, i, 0.35);
  else for (const i of [0, 1]) armHold(p, i, [i ? -0.29 : 0.29, 0.36 + 0.03 * i, 0.17], [i ? -0.1 : 0.1, 1, 0.1], [0, 0, 1], 0.45, 0.12); // (open hands, beside the head)
  if (mode === "back") townBack(p);
  return H;
}
// what an arm was told to do, kept, and told again
const townArm = a => ({ kind: a.kind, pos: [...a.pos], n: [...a.n], f: [...a.f], hasF: a.hasF, grip: a.grip, curl: a.curl, at: a.at });
function townArmBack(p, i, s) {
  const a = armGo(p, i, s.kind, 0.6, s.curl);
  (vcopy(a.pos, s.pos), vcopy(a.n, s.n), vcopy(a.f, s.f));
  Object.assign(a, { hasF: s.hasF, grip: s.grip, at: s.at });
}
// a step away from you, if there is room for it
function townBack(p) {
  if (p.sitting || p.sit > 0) return;
  const d = townFar(p) || 1, x = p.x + ((p.x - BODY.x) / d) * 0.75, z = p.z + ((p.z - BODY.z) / d) * 0.75; // prettier-ignore
  if (clearAt(x, z, 0.26) && clearAt((p.x + x) / 2, (p.z + z) / 2, 0.22) && bodiesClear(p, x, z, 0.55) && !throughDoor(p.x, p.z, x, z)) ((p.shyX = x - p.x), (p.shyZ = z - p.z));
}
// off, to somewhere well away from you that legs can reach
function townRun(p) {
  if (p.sitting || p.sit > 0 || Math.abs(p.base) > 0.1 || !lawPlace()) return false;
  const away = Math.atan2(p.z - BODY.z, p.x - BODY.x);
  for (const r of [9, 6.5, 4.5])
    for (const a of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
      const x = p.x + Math.cos(away + a) * r, z = p.z + Math.sin(away + a) * r; // prettier-ignore
      if (clearAt(x, z, 0.3) && bodiesClear(p, x, z, 0.8) && lawWalk(p, x, z, 2.3)) return true;
    }
  return false;
}
// 13 asks: does the round of this one wait? (a new scene for them, or a hidden one, ends the waiting at once)
function townWaits(id, actor) {
  const H = TOWN.held[id];
  if (!H) return false;
  if (H.actor === actor && !H.p.hidden) return true;
  delete TOWN.held[id];
  H.p.crouchWant = H.p.shyX = H.p.shyZ = 0;
  return false;
}
// 41 asks: is this one under a weapon? Then what they have to tell waits
function townLater(id, what) {
  if (!TOWN.at || TOWN.at.id !== id) return false;
  TOWN.tells[id] = what;
  return true;
}
// ...until you have turned away
function townTellTick() {
  for (const id in TOWN.tells) {
    const p = mindBody(id);
    if (p && !p.hidden && (TOWN.at === p || TOWN.held[id] || p.path || TALK.on)) continue;
    if (p && !p.hidden && !LAW.tell && !LAW.mode && !LAW.soon && lawWould(id, id, TOWN.tells[id].kind)) lawTeller([id], TOWN.tells[id]);
    delete TOWN.tells[id];
  }
}
// it is over: back to their spot, and on with what they did
function townLet(H) {
  const p = H.p;
  delete TOWN.held[p.id];
  p.shyX = p.shyZ = 0; // (their feet take them back)
  personLook(p, H.look === "you" ? null : H.look);
  if (H.mode !== "look") {
    Object.assign(p, { leanWant: H.lean, twistWant: H.twist, crouchWant: H.crouch });
    for (const i of [0, 1]) townArmBack(p, i, H.arms[i]);
    if (!p.sitting) p.face = H.home[2];
  }
  if (H.actor && SCENES.actors[p.id] === H.actor) Object.assign(H.actor, { A: { t: 0, fresh: true } });
}
function townHeldTick(dt) {
  for (const id in TOWN.held) {
    const H = TOWN.held[id], p = H.p; // prettier-ignore
    if (TALK.on && TALK.person === p) {
      if (H.errand && p.path) ((H.stop = true), (p.path = null)); // (they stand still for you)
      continue;
    }
    if (!SCENES.actors[id] && SHOP.held && SHOP.held.p === p) continue;
    if (SCENES.actors[id] !== H.actor || p.hidden || LAW.men.includes(p) || (LAW.tell && LAW.tell.id === id)) {
      delete TOWN.held[id]; // (somebody else has other work for them)
      p.crouchWant = p.shyX = p.shyZ = 0;
      continue;
    }
    H.t += dt;
    if (H.stop) ((H.stop = false), personLook(p, null), H.stage !== "home" && lawWalk(p, H.errand[2], H.errand[3], 1.15, H.errand[4]));
    if (H.stage === "home") {
      const d = len2(p.x - H.home[0], p.z - H.home[1]), off = d > 0.08; // prettier-ignore
      if (off && H.t > 20 && !jobInView(p.x, p.z) && !jobInView(H.home[0], H.home[1])) (jobPut(p.id, ...H.home), (H.t = 99)); // (you stood in the way all the time, and look elsewhere now)
      else if (p.path && H.t < 90) continue;
      else if (off && d < 1.1 && H.t < 90) {
        personWalk(p, [[H.home[0], H.home[1]]], 0.8, H.home[2]); // (the last step, off the ground that guards know)
        continue;
      } else if (off && H.t < 90 && lawWalk(p, H.home[0], H.home[1], 0.95, H.home[2])) continue; // (somebody stood in the way: once more)
      townLet(H);
    } else if (!(H.errand && p.path) && (H.left -= dt) <= 0 && !p.path) {
      if (H.mode === "flee" || H.errand || len2(p.x - H.home[0], p.z - H.home[1]) > 0.3) {
        Object.assign(H, { stage: "home", t: 0 });
        for (const i of [0, 1]) if (p.arms[i].kind !== "rest") armRest(p, i, 0.6);
        personLook(p, null);
        if (!lawWalk(p, H.home[0], H.home[1], 1, H.home[2])) personWalk(p, [[H.home[0], H.home[1]]], 1, H.home[2]);
      } else townLet(H);
    } else if (H.mode === "flee" && !p.path) p.face = Math.atan2(BODY.z - p.z, BODY.x - p.x); // (from there they look back at you)
  }
}

// ---------- an errand: now and then a trader leaves the stall for a little while, and it stands empty ----------
// (who goes where: TOWN_ERRANDS in content/well-life.js)
function townErrand(dt) {
  const E = TOWN_ERRANDS[PLACE.id];
  if (!E || (TOWN.go -= dt) > 0) return;
  TOWN.go = 5; // (not now: ask again soon)
  if (TALK.on || LAW.mode || LAW.tell || LAW.soon || TOWN.quiet > 0 || lawWanted()) return;
  const R = E[TOWN.trip++ % E.length], p = mindBody(R[0]); // prettier-ignore
  if (!p || p.sitting || TOWN.held[p.id] || !townFree(p) || townFar(p) < 2.6) return;
  const H = townHold(p, "look", R[1]);
  for (const i of [0, 1]) armRest(p, i, 0.6);
  Object.assign(H, { mode: "errand", errand: R });
  Object.assign(p, { leanWant: 0, twistWant: 0, crouchWant: 0 });
  personLook(p, null);
  TOWN.go = 110 + 60 * Math.random();
  if (!lawWalk(p, R[2], R[3], 1.15, R[4])) return townLet(H);
  worldWhen(
    t => TOWN.held[p.id] !== H || t > 60 || (t > 1 && !p.path && !H.stop && len2(p.x - R[2], p.z - R[3]) < 0.5),
    () => TOWN.held[p.id] === H && H.mode === "errand" && ((H.left = R[1]), say(p, R[5], 2.4)),
  );
}
{
  const talk = shopTalk, open = tradeOpen; // prettier-ignore
  shopTalk = id => (townAway(id) ? say(mindBody(id), "At the counter. Give me a moment.", 2.2) : talk(id));
  tradeOpen = (id, o) => (townAway(id) ? hudTell("Nobody there to ask") : open(id, o));
}
// is this one away from the stall? (then nobody sells there)
const townAway = id => !!(TOWN.held[id] && TOWN.held[id].errand && TOWN.held[id].mode === "errand");

// ---------- a weapon pointed at somebody ----------
const TOWN_FEAR = {
  hands: ["All right. All right.", "Take it. Whatever it is, take it.", "Please don't."],
  flee: ["No. No no no!", "Not me!", "Get away from me!"],
  low: ["Please. Please.", "I'm down. I'm down.", "Don't. I've done nothing."],
  stand: ["Put that away. You look silly.", "You would have done it by now.", "Go on, then. Everybody's looking."],
};
// how they take it: by their nerve, and by how sour they are already
function townNerve(p) {
  const n = mindTemper(p.id).nerve + mindOf(p.id).anger * 0.2 - mindOf(p.id).fear * 0.25;
  return n > 66 ? "stand" : n > 40 ? "hands" : "flee";
}
// whom you point at: nearest to the middle of your view, in reach of words
function townAimed(far = 5) {
  const c = USE_CAM; // prettier-ignore
  let who = null, best = 0.33; // prettier-ignore
  for (const p of PEOPLE) {
    if (!p.feet || p.hidden) continue;
    const h = p.head(), x = h[0] - c.eye[0], y = h[1] - 0.25 - c.eye[1], z = h[2] - c.eye[2], l = len3(x, y, z) || 1; // prettier-ignore
    if (l > far) continue;
    const on = (x * Math.cos(c.yaw) * Math.cos(c.pitch) + y * Math.sin(c.pitch) + z * Math.sin(c.yaw) * Math.cos(c.pitch)) / l;
    const off = Math.sqrt(Math.max(0, 2 - 2 * on)) * l; // (metres off the middle of their chest and face)
    if (off < best && useSees(c.eye, h)) ((who = p), (best = off));
  }
  return who;
}
const townGun = () => !!lawArmed() && townIs() && (TOWNGUN.on ? GUN.ads : !!GEAR.hand && GEAR.hand.stage === "carry") && !TALK.on && !BODY.pose && !LAW.mode;
// 38 asks how far the weapon is up, 0 to 1
const townRaise = () => TOWN.k;
function townPoint(p) {
  TOWN.at = p;
  TOWN.off = 0;
  sfx("switch", null, 0.35);
  if (p.id === "man") return void (personLook(p, "you"), say(p, "Not at me. We need each other.", 2.6));
  if (lawGroup(p.id) === "guard") return void crimeDone("threat", { of: p.id, seen: true });
  const how = townNerve(p),
    H = how === "stand" ? null : townHold(p, how === "hands" && mindNumber(p.id, "step") > 0.4 ? "back" : how, 5),
    kind = how === "stand" || !H ? "stand" : H.mode === "back" ? "hands" : H.mode;
  if (!H) mindGlance(p, "you", 5);
  if (H || how === "stand") say(p, townPick(TOWN_FEAR[kind] || TOWN_FEAR.hands, p.id), 2.4, true);
  if (TOWN.booked[p.id]) return;
  TOWN.booked[p.id] = true;
  crimeDone("threat", { of: p.id, seen: true });
}
function townPointTick(dt) {
  const p = TOWN.at;
  if (p) {
    const c = USE_CAM, a = Math.abs(turnTo(c.yaw, Math.atan2(p.pos[2] - c.eye[2], p.pos[0] - c.eye[0]))); // prettier-ignore
    TOWN.off = a > 0.45 || p.hidden || townFar(p) > 11 ? TOWN.off + dt : 0;
    const H = TOWN.held[p.id];
    if (H && H.mode !== "flee") H.left = Math.max(H.left, 2.2); // (as long as it points at them)
    if (!townGun() || TOWN.off > 0.8 || (H && H.mode === "flee" && H.t > 2)) TOWN.at = null;
    else if (!H && p.lookBack < 1) mindGlance(p, "you", 2);
  }
  TOWN.k = clamp(TOWN.k + (TOWN.at ? dt : -dt) / 0.25, 0, 1);
}
// the words at the dot: with a weapon in your hand, somebody a few steps off can be pointed at, and then it can be lowered
const TOWN_ROW = { at: () => TOWN_ROW.who.head(), who: null, was: null, name: "", say: () => (TOWN_ROW.was ? TOWN_ROW.was.say() : ""), say2: () => "Point it at them", go: () => TOWN_ROW.was.go(), go2: () => townPoint(TOWN_ROW.who) };
const TOWN_LOWER = { at: () => (TOWN.at ? TOWN.at.head() : USE_CAM.eye), name: "", say: () => "", say2: () => "Lower it", go: () => {}, go2: () => (TOWN.at = null) };
{
  const look = useLook;
  useLook = cam => {
    look(cam);
    if (!GEAR.hand || !townGun() || ACT || HUD.end || !PLAYING) return;
    if (TOWN.at) return void hudAsk((USE = TOWN_LOWER));
    const p = townAimed(),
      own = p && USE && !USE.held && USE.name === p.name; // (near enough to talk to, or to give it to: talking stays, and a small thing can still be given)
    if (!p || (USE && !USE.held && !own && gearRight(USE, cam)) || (own && !GEAR.hand.big && !THINGS[gearHeld()].gun)) return;
    Object.assign(TOWN_ROW, { who: p, name: p.name, was: own ? USE : null });
    hudAsk((USE = TOWN_ROW));
  };
}

// ---------- a crowd that has seen it ----------
// how hard each deed hits a room: how long the talk stops, and how many steps back they take
const TOWN_STIR = { pocket: [7, 0], theft: [8, 0], threat: [14, 0.35], robbery: [20, 0.6], assault: [22, 0.8], kill: [40, 1] };
const TOWN_CRY = { theft: ["That one! With the hand still in it!", "Thief. There."], pocket: ["That one! With the hand still in it!", "Thief. There."], threat: ["Leave them be!", "Somebody stop that one."], other: ["Did you see that? Did you SEE that?", "Get back. Everybody, get back."] };
function townStir(kind, { of, eyes }) {
  const S = TOWN_STIR[kind];
  if (!S || !townIs() || !eyes.length) return;
  const [secs, back] = S;
  TOWN.quiet = Math.max(TOWN.quiet, secs);
  if (back > 0.5) TOWN.shut = secs + 10;
  let cried = LAW.tell && !LAW.tell.walk; // (somebody shouts for the guards already)
  for (const p of PEOPLE) {
    if (!p.feet || p.hidden || (p.id === of && kind === "threat") || townFar(p) > 9 || Math.abs((p.base || 0) - BODY.y) > 3) continue;
    const saw = eyes.includes(p.id), n = mindNumber(p.id, "stir"); // prettier-ignore
    if (!saw && !(back > 0 && useSees(p.head(), USE_CAM.eye))) continue; // (who saw it, and who heard the others)
    worldAfter(0.15 + n * 0.7, () => {
      if (p.hidden || !PEOPLE.includes(p)) return;
      const scared = back * 100 > mindTemper(p.id).nerve;
      const H = townHold(p, scared ? (back > 0.7 && mindTemper(p.id).nerve < 40 ? "flee" : "back") : "look", secs * (0.45 + n * 0.4));
      if (!H) return void mindGlance(p, "you", 4);
      if (cried || !saw || SILENT.includes(p.id) || scared || mindMood(p.id) === "warm") return;
      cried = true;
      if (!p.sitting && p.arms[1].kind !== "world") armHold(p, 1, [-0.1, 0.27, 0.5], [0, 0, 1], [0, -1, 0], 0.35, 0.75); // (an arm out: that one)
      if (H.mode === "look") H.mode = "point";
      say(p, townPick(TOWN_CRY[kind] || TOWN_CRY.other, p.id), 2.4);
    });
  }
}
{
  const book = lawBook;
  lawBook = (kind, of, eyes, o) => (book(kind, of, eyes, o), callSafe("townStir", townStir, kind, { of, eyes }));
}
// 41 asks: is the shutter of the galley down for a while?
const townShut = () => TOWN.shut > 0;
// 13 asks before a line of a loop: is it quiet now, or have you heard this one twice? Then only the hands go on
function townHush(p, text) {
  if (!townIs() || !p.pos) return false;
  if (TOWN.quiet > 0) return true;
  if (townFar(p) > 9) return false;
  const S = (TOWN.said[text] ||= { n: 0, until: 0, rest: 100 });
  if (TOWN.clock < S.until) return true;
  if (++S.n <= 2) return false;
  Object.assign(S, { n: 0, until: TOWN.clock + S.rest, rest: Math.min(420, S.rest * 2) });
  return true;
}

// ---------- you walk into them; you stand and stare ----------
const TOWN_BUMP = { walk: ["Careful.", "Mind yourself.", "There's room for two."], run: ["Oi!", "Slow down!", "Watch where you're going!"], again: ["Again? Walk ROUND me.", "Do that once more.", "Are you blind?"] };
// 12 calls this as somebody has to step out of your way
function townBump(p) {
  if (!townIs() || TALK.on || p.id === "man" || p.free || p.hidden || p.shut) return;
  const B = (TOWN.bumps[p.id] ||= { n: 0, t: -99 }), run = len2(BODY.vx, BODY.vz) > 2.4 || BODY.pace > 2.4; // prettier-ignore
  if (TOWN.clock - B.t < 1.6) return;
  B.t = TOWN.clock;
  B.n++;
  mindGlance(p, "you", 2.2);
  // (the shoulder goes with the blow, and comes back)
  const side = Math.sign((BODY.x - p.x) * p.root.x[0] + (BODY.z - p.z) * p.root.x[2]) || 1, was = p.twistWant; // prettier-ignore
  p.twistWant = clamp(was + side * (run ? 0.55 : 0.3), -0.7, 0.7);
  const to = p.twistWant;
  worldAfter(0.45, () => p.twistWant === to && (p.twistWant = was));
  sfx("cloth", p.pos, run ? 0.9 : 0.5);
  if (run || B.n > 1) mindFeel(p.id, { anger: run ? 9 : 5, trust: -3 });
  if (B.n > 3) return;
  if (B.n === 3) mindTake(p.id, "insulted", p.id, 100, 0.5);
  if (!hudSpeaking(p)) say(p, townPick(B.n > 1 ? TOWN_BUMP.again : run ? TOWN_BUMP.run : TOWN_BUMP.walk, p.id), 1.8);
}
const TOWN_STARE = [["What?", "Something on my face?", "Do I know you?"], ["Go and look at something else.", "You're starting to worry me.", "I don't like this."]];
function townStareTick(dt) {
  const S = TOWN.stare, p = BODY.pace < 0.2 && !TALK.on && !BODY.pose && !TOWN.at && !HUD.menu ? townAimed(2.4) : null; // prettier-ignore
  if (!p || p.shut || p.id === "man" || p.free || shopOf(p.id) || lawGroup(p.id) === "guard" || LAW.mode) return void (S.t = Math.max(0, S.t - dt * 2));
  if (S.id !== p.id) Object.assign(S, { id: p.id, t: 0 });
  S.t += dt;
  const n = TOWN.looked[p.id] || 0;
  if (n > 1 || S.t < [6, 14][n] || (mindMood(p.id) === "warm" && !n && S.t < 11)) return;
  TOWN.looked[p.id] = n + 1;
  if (!n) mindGlance(p, "you", 4);
  else (mindGlance(p, mindAway(p), 5), mindFeel(p.id, { trust: -4, fear: 4 }));
  if (!hudSpeaking(p)) say(p, townPick(TOWN_STARE[n], p.id), 2);
}

// ---------- their first words ----------
// by what they know of you (the worst, or the best, of what they keep in mind), else by their mood
const TOWN_WORDS = {
  robbed: ["You've got a nerve, coming back here.", "I count my things now, when you come by."],
  threatened: ["I said nothing. I told nobody.", "What do you want now?"],
  hurt: ["Stay over there.", "It still hurts. Go away."],
  told: ["You gave them a name. We all know.", "Ask the guards. You talk to them."],
  unpaid: ["You owe. Come back when you don't.", "First what you owe."],
  insulted: ["Oh. You.", "Walk round me, will you?"],
  caught: ["Keep your hands where I see them.", "Hands. Show me."],
  saw: ["I saw what you did.", "I was standing there. I saw it."],
  afraid: ["Please. I've got nothing.", "Not so near."],
  angry: ["I've nothing to say to you.", "Not today. Not to you."],
  helped: ["There you are. I was hoping.", "Good. It's you."],
};
function townWord(id) {
  const m = mindMood(id), s = mindOf(id); // prettier-ignore
  if (m === "calm") return "";
  if (m === "warm") return s.mem.some(q => ["helped", "returned", "spared", "tip"].includes(q.k) && q.of === id) ? "helped" : "";
  const bad = s.mem.filter(q => MIND_ACTS[q.k] && MIND_ACTS[q.k].bad > 0).sort((a, b) => MIND_ACTS[b.k].bad * b.n - MIND_ACTS[a.k].bad * a.n)[0];
  if (!bad) return m === "cold" ? "" : m;
  return bad.of === id ? (TOWN_WORDS[bad.k] ? bad.k : m === "cold" ? "" : m) : MIND_ACTS[bad.k].bad > 1 ? (bad.k === "told" ? "told" : "saw") : m === "cold" ? "" : m;
}
// 13 asks as you talk to somebody who has only a few words: true when they had others for you than their usual ones
function townTalk(p) {
  if (!townIs()) return false;
  const k = townWord(p.id), W = (TOWN.words[p.id] ||= { k: "", n: 0 }), sour = k && k !== "helped"; // prettier-ignore
  if (!k) return false;
  if (W.k !== k) Object.assign(W, { k, n: 0 });
  if (!sour && W.n) return false; // (glad to see you: said once, then they talk as ever)
  const n = W.n++;
  if (n < 2) say(p, townPick(TOWN_WORDS[k], p.id, n), 2.6);
  if (!sour) return ((p.nod = 1), true);
  // small talk they refuse: a shake of the head, and they turn away (or draw back)
  p.nod = 0;
  worldAfter(1.6, () => {
    if (TALK.on || p.hidden) return;
    mindGlance(p, mindAway(p), 5);
    if (mindMood(p.id) === "afraid" && townFar(p) < 1.6 && townFree(p) && !TOWN.held[p.id]) {
      const H = townHold(p, "look", 5);
      if (H) (townBack(p), (H.mode = "off"));
    }
  });
  return true;
}
// with something of the story to say they say that first word too, once in a visit, and then all the rest as ever
{
  const open = talkOpen;
  talkOpen = (person, tree, done) => {
    const id = person && person.feet && person.id,
      k = id && id !== "man" && townIs() && !LAW.mode && lawGroup(id) !== "guard" && !(LAW.tell && LAW.tell.id === id) && !(TOWN.words[id] || {}).n && townWord(id);
    if (!k) return open(person, tree, done);
    TOWN.words[id] = { k, n: 1 };
    const nodes = Object.create(tree.nodes, { townword: { value: { say: [townPick(TOWN_WORDS[k], id)], next: tree.start } } }), part = tree.part; // prettier-ignore
    return open(person, Object.assign(Object.create(tree), { start: "townword", nodes, part: part && (q => q !== "townword" && part.call(tree, q)) }), done);
  };
}

// ---------- what you did elsewhere, heard of here ----------
// [is it so, place, who, what they say as you come near, once]. Facts that the raid, the law and the talks of the Row had written down
const TOWN_HEARD = [
  [() => fact("raid.booth") === "paid", "docks", "dguard", "Orrin says you're good company. He didn't say what it cost."],
  [() => fact("raid.booth") === "afraid", "docks", "dguard", "Orrin won't sit in that booth alone any more. Know why?"],
  [() => fact("raid.steam"), "well", "oke", "Every pipe under the docks went last night. I'll be mending till I'm old."],
  [() => fact("raid.leader") === "talked", "docks", "dock1", "The leader says there was a new hand below. Good worker, he says. Who was that?"],
  [() => fact("row.ilseKnows"), "berth-row", "ilse", "You said sorry. Nobody says sorry on this row."],
  [() => fact("row.gaveBack"), "berth-row", "hob", "The one who gives cells back. I told my sister. She doesn't believe me."],
  [() => fact("story.guardKnows"), "well", "lane2", "Still looking for pawn shops? Funny thing to ask a guard."],
  [() => lawNum("law.fights") > 0, "well", "lane2", "My jaw still clicks. I know your walk now."],
]; // prettier-ignore
// those who hid you, or spoke for you, want something for it when you come by
function townOwes() {
  for (const k in LEDGER.facts) {
    const id = k.startsWith("law.owes.") && fact(k) ? k.slice(9) : "", p = id && mindBody(id); // prettier-ignore
    if (!p || p.owes) continue;
    p.owes = true;
    PLACE.uses.unshift({
      at: () => p.head(), near: 1.7,
      say: () => (fact(k) && !p.hidden && !TALK.on && !LAW.mode && QUEST.cells > 0 && lawHeat() < 2 && !jobNowOf(id) ? "Settle what you owe" : ""),
      go: () => jobTalk(id, "a", {
        a: { say: ["They asked me about you. I said you ran the other way."], opts: [
          ["Two cells. And thank you", "paid", () => (choicePay(2), factSet(k, 0), mindDid("paid", id), factAdd("law.kind." + (lawGroup(id) || "well"), 0.5)), { need: () => QUEST.cells >= 2 }],
          ["I won't forget it", "later"],
          ["I never asked you to", "no", () => (factSet(k, 0), mindTake(id, "insulted", id), factAdd("law.sour." + (lawGroup(id) || "well"), 0.8))],
        ] },
        paid: { say: ["You remembered. Most don't."] },
        later: { say: ["I know. That's why I said it."] },
        no: { say: ["No. You didn't. Next time I'll wait until you ask."] },
      }),
    }); // prettier-ignore
  }
}
// (their own business with you comes before that)
const jobNowOf = id => PLACE.uses.some(u => u.who === id && u.say && u.say() && u.say() !== "Talk");
function townHeard() {
  for (const [is, at, id, text] of TOWN_HEARD) {
    if (PLACE.id !== at || !is() || fact("town.heard." + id + text.length)) continue;
    const here = PLACE;
    worldWhen(
      t => t > 1.5 && (PLACE !== here || (!TALK.on && !LAW.mode && TOWN.quiet <= 0 && mindBody(id) && townFar(mindBody(id)) < 3.6 && !hudSpeaking(mindBody(id)) && useSees(mindBody(id).head(), USE_CAM.eye))),
      () => {
        if (PLACE !== here || fact("town.heard." + id + text.length)) return;
        factSet("town.heard." + id + text.length);
        mindGlance(mindBody(id), "you", 4);
        say(mindBody(id), text, 3.8);
      },
    );
  }
}

// ---------- the clock of it ----------
function townTick(dt) {
  if (TOWN.place !== PLACE) {
    Object.assign(TOWN, { place: PLACE, held: {}, said: {}, words: {}, bumps: {}, looked: {}, booked: {}, tells: {}, quiet: 0, shut: 0, at: null, k: 0, go: 45 });
    if (lawPlace() && lawIs()) (townHeard(), townOwes());
  }
  if (!lawPlace()) return;
  TOWN.clock += dt;
  TOWN.quiet = Math.max(0, TOWN.quiet - dt);
  TOWN.shut = Math.max(0, TOWN.shut - dt);
  townHeldTick(dt);
  if (!townIs()) return void (TOWN.at = null);
  townPointTick(dt);
  if ((TOWN.seen += dt) > 0.2) (townErrand(TOWN.seen), townStareTick(TOWN.seen), townTellTick(), (TOWN.seen = 0));
}
{
  const step = sceneTick;
  sceneTick = dt => (step(dt), callSafe("townTick", townTick, dt));
}
