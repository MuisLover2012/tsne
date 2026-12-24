// ===== tales, second set (how they are told: js/56-tail-tales.js; how to write one: NOTES-5.md, "Teller"). In none of these do you read your way to the end: =====
// longbreath: lie down among people who play dead, and be robbed.   evenhand: divide a ship between two who both own it.
// hindmost: somebody walks behind you, and comes nearer as long as you don't look.   again: a wreck you have been in, and what came of what you did there.
{
const S0 = { kind: "cloth", solid: false }, IRON = [0.33, 0.33, 0.38], WOOD = [0.36, 0.26, 0.18], DUST = [0.3, 0.27, 0.24], AMB = [1, 0.62, 0.28], CHALK = [0.76, 0.73, 0.66]; // prettier-ignore
const once = (T, k) => !T.mind[k] && (T.mind[k] = true);
const asThing = (id, d, f) => addThing(id, { kind: "find", worth: 0, grip: ["palm"], make: m => f((x0, y0, z0, x1, y1, z1, c, o) => m.box(x0, y0, z0, x1, y1, z1, c, o)), ...d });
const inBag = () => ((TAIL.run && TAIL.run.got) || {}).parts || 0;
// pay so many parts: out of the bag first, then out of the bin at home. False when there are not enough
const canPay = n => inBag() + tailKept().parts >= n;
function pay(n) {
  if (!canPay(n)) return false;
  const G = TAIL.run.got, a = Math.min(n, G.parts); // prettier-ignore
  G.parts -= a;
  tailKept().parts -= n - a;
  return true;
}
// where a person of a scene goes: a point of that corner, by foot, or (when there is no way) they are put there
function goTo(L, id, x, z, face, pace = 1.1, then = null) {
  const q = L.at(x, 0, z), yaw = L.yaw(face), p = PEOPLE.find(v => v.id === id && v.feet); // prettier-ignore
  if (!p || L.K.W !== TAIL.W) return;
  if (!tailWalk(id, q[0], q[2], pace, then, yaw)) (personPlace(p, q[0], q[2], yaw), then && then());
}
// a room next to this one, nearer to the way in, that you are not in: people come out of it
function roomBefore(R) {
  const P = TAIL.plan, L = P.doors.filter(d => d.kind !== "crawl" && !d.lock && (d.a === R.id || d.b === R.id)).map(d => P.rooms.find(q => q.id === (d.a === R.id ? d.b : d.a))); // prettier-ignore
  return L.filter(q => q && q !== TAIL.at).sort((a, b) => a.dist - b.dist)[0] || null;
}

// ==================================================================================================================
// 7. THE LONG BREATH. A ship that is not dead, and hides it. Thirty-one people lie down whenever a lock opens. You lie down with them, and somebody goes through your pockets.
// struck: they were cut off and written down as dead; nobody cuts off the dead twice. owed: they have sold the hull for salvage, three times. cough: there was a sickness, and they keep others out; it has been over for seven years, and nobody dares say so
// ==================================================================================================================
FOLK.marl = { name: "Marl", voice: "woman", look: { h: 1.65, fat: -0.2, broad: 0.96, fem: true, build: 1, skin: 12, hair: [0.36, 0.33, 0.3], style: "short", old: true, gaunt: 0.4, chin: "square", nose: "straight", brow: "thick", top: "jersey", suit: [0.36, 0.33, 0.29], patch: [0.26, 0.24, 0.22], dark: [0.22, 0.2, 0.2], side: 1, knees: true, scarf: [0.4, 0.37, 0.32] } };
FOLK.okko = { name: "Okko Tain", voice: "tired", look: { h: 1.79, fat: 0.25, broad: 1.0, skin: 4, hair: [0.2, 0.17, 0.15], style: "swept", chin: "long", nose: "hooked", brow: "thin", top: "coat", suit: [0.2, 0.24, 0.3], under: [0.52, 0.48, 0.4], patch: [0.24, 0.24, 0.28], dark: [0.15, 0.15, 0.19], side: -1, strap: true, glove: "open" } };
FOLK.ott = { name: "Ott", voice: "deep", look: { h: 1.84, fat: -0.3, broad: 1.08, skin: 3, hair: [0.5, 0.42, 0.3], style: "buzz", beard: "short", chin: "square", nose: "broken", top: "vest", suit: [0.3, 0.29, 0.25], under: [0.4, 0.36, 0.3], patch: [0.24, 0.23, 0.22], dark: [0.2, 0.19, 0.19], side: 1, knees: true } };
FOLK.sanna = { name: "Sanna", voice: "young", look: { h: 1.6, fat: -0.1, broad: 0.93, fem: true, build: 0, skin: 12, hair: [0.3, 0.17, 0.09], style: "bob", chin: "round", nose: "small", top: "overall", suit: [0.38, 0.35, 0.28], patch: [0.28, 0.25, 0.2], dark: [0.22, 0.2, 0.2], side: -1, knees: true } };
const COVERS = [[0.33, 0.29, 0.24], [0.28, 0.29, 0.3], [0.35, 0.32, 0.26], [0.27, 0.24, 0.25], [0.31, 0.3, 0.24]];
const breathKnows = T => T.know("why7") && T.know("proof7");
function marlTalk(T) {
  const m = T.mind, stop = { struck: ["If thirty-one people say good evening, he has to write thirty-one.", "stop"], owed: ["Give the money back, and stand up.", "stop"], cough: ["The last cross is seven years old.", "stop"] }[T.truth], ask = [ // prettier-ignore
    ["Why do you do this?", "why"],
    ["How many of you are there?", "many"],
    tailIf("dust", ["You keep a box of dust.", "dust"]),
    tailFrom("choir", "Choir", ["We learnt to breathe like that. Low, and in the back.", "low"]),
    tailFrom("thief", "Thief", ["The kettle's warm. Anybody would have noticed.", "kettle"]),
    ["What happens now?", "now"],
    ["Go on lying. I was never here.", null],
  ]; // prettier-ignore
  if (T.ended()) return { start: "x", nodes: { x: { say: [{ dead: "Go on, then. Quietly. We like to have five minutes, after.", paid: "So we're yours. What do we call you? Not that. Something shorter.", told: "Don't stand there. You've got a door. Use it.", up: "My knees. Nine years, and it's my knees that mind." }[T.ended()]], next: null } } }; // prettier-ignore
  return { start: m.stage ? "wait" : m["met:marl"] ? "b" : "a", nodes: {
    a: { say: ["(One eye opens. It looks at you, and at the door, and at you.)", "Could you not have gone left? Everybody goes left."], run: () => { const p = T.who("marl"); if (p) Object.assign(p, { shut: false, dropWant: 0.1 }); T.learn("marl"); }, opts: ask }, // prettier-ignore
    b: { say: [T.back && once(T, "mback") ? "You again. Ott said you'd come. He's insufferable, he's won a spoon." : "(One eye.) What?"], opts: ask },
    why: { say: { struck: ["Nine years ago the feed went, between one cup and the next. We wrote to them. They wrote back that we were dead. They gave us the date.", "So we thought, all right. Nobody cuts off the dead twice."], owed: ["We sold her. The ship. For salvage, as she lies. To a very nice man, forty down.", "And then there was another very nice man. It's three now. When one of them comes to look, he has to find what he's bought."], cough: ["There was a cough. Eleven of us went. We called out that people should keep off, and they came all the same, to see what there was to take.", "They don't come in so far, when they've had to step over somebody."] }[T.truth], run: () => T.learn("why7"), opts: ask }, // prettier-ignore
    many: { say: ["Thirty-one. It would go better with thirty. Sanna laughs at her own stomach.", "(Somewhere under a coat, somebody breathes out through the nose.)"], opts: ask },
    dust: { say: ["You have to sieve it. If you throw it, it lies like thrown dust.", "We ran out, two years ago. You wouldn't think that could happen."], opts: ask },
    low: { say: ["Then you know. It isn't the breathing, it's the swallowing. Nobody warns you about the swallowing."], run: () => (m.trust = true), opts: ask },
    kettle: { say: ["Eleven people have come through here. You're the first who touched it.", "They touch the locks. They touch the boots. Nobody ever thinks: is there tea?"], run: () => (m.trust = true), opts: ask },
    now: { say: ["Now you're in the way. There's one coming, he hails before he docks, he's proud of that. Okko Tain. He puts a number on a hull, and after him come the saws.", "He's got as far as the second hall, twice. Lie down, or go away. Don't stand there being alive."], run: () => T.learn("okko?"), opts: [["Where do I lie?", "lie"], ["I'll talk to him.", "talk"], tailIf(() => breathKnows(T), stop), ["Wait. Let me look round first.", "b"]] }, // prettier-ignore
    lie: { say: ["There, next to Ott. There's a gap where Bel was.", "Hands down. When he's close, don't look at him. You'll want to. Everybody he's ever caught was looking."], run: () => { m.stage = "gap"; T.learn("gap"); }, next: null }, // prettier-ignore
    talk: { say: ["Talk. ... Nobody's talked to him for nine years. We've wanted to. He says such stupid things.", "Then stand up straight, and be the only one."], run: () => { m.stage = "stand"; breathStand(T); }, next: null }, // prettier-ignore
    stop: { say: { struck: ["There's no column for that. He'd have to draw one.", "... He'd hate that. He'd have to turn the paper."], owed: ["We've still got it. All of it, a hundred and twenty. Nobody dares spend it. It's in the flour.", "Do you know what that is, being rich and flat on your back?"], cough: ["I know. I can count crosses. Some nights I say it to the ceiling: it's over. It's been over.", "But I've got to say it to thirty people. If I'm wrong, I'm wrong thirty times."] }[T.truth], opts: [[{ struck: "Then let him turn it.", owed: "I've eaten worse flour. Stand up.", cough: "I've breathed your air for an hour. Listen to me. Nothing." }[T.truth], "stop2"], ["You know best.", "b"]] }, // prettier-ignore
    stop2: { say: ["(She says nothing for a while. Under the coats it is quieter than it was.)", "When he's standing right there, you say good evening. Loud. Then we'll see who's still got the knees for it."], run: () => { m.agreed = true; T.learn("agreed"); m.stage = "stand"; breathStand(T); }, next: null }, // prettier-ignore
    wait: { say: [m.stage === "gap" ? "The gap. Next to Ott. Lie down!" : "(Without moving her lips.) He's in the hall. Look at him, not at me."], next: null },
  } }; // prettier-ignore
}
// the man who puts a number on hulls. He only talks to you when you are the one who is standing
function okkoTalk(T) {
  const m = T.mind, sold = T.is("owed"), ask = [
    ["They're dead. And I was here first.", "claim"],
    ["What do you look for?", "look"],
    ["What if one of them isn't dead?", "column"],
    tailFrom("guard", "Guard", ["This is a closed lane. Papers.", "papers"]),
    tailFrom("tinker", "Tinker", ["Her spine's cracked at the third frame. Didn't you hear it, coming in?", "spine"]),
    tailIf(() => m.agreed, ["(Loud.) Good evening.", "evening"]),
    ["They're not dead.", "tell"],
    ["Don't let me keep you.", "stay"],
  ]; // prettier-ignore
  return { start: m["met:okko"] ? "b" : "a", nodes: {
    a: { say: ["Good... ah. A person with a pulse. That saves me a form.", sold ? "Okko Tain. I value hulls. This one's been paid for, you know. Not by you." : "Okko Tain. I value hulls. After people have finished with them."], run: () => T.learn("okko"), opts: ask },
    b: { say: ["Yes? I'm at the drains."], opts: ask },
    look: { say: ["Dust. Dust tells you. This is very even dust. I've seldom seen such even dust.", "And I count. You can only take a hull apart when the count is nought."], opts: ask },
    column: { say: ["There's no column for it.", "It happened once. I wrote him down as furniture."], opts: ask },
    papers: { say: ["Oh, for... You people. Nine years I've had a stamp for this lane, and it's always the other stamp.", "I'll put her down as closed. Dead, closed. Happy? I'll want a claim on it, all the same."], run: () => (m.cheap = true), opts: ask },
    spine: { say: ["Is it? ... Then the saws are out, they won't put a crew on a cracked spine. That takes half off her.", "You might have told me before I walked all this way."], run: () => (m.cheap = true), opts: ask },
    get claim() { const n = m.cheap ? 5 : 10; return { say: ["Were you. Then you'll want to say so on paper. " + (n === 5 ? "Five parts, seeing what's wrong with her." : "Ten parts, that's what a line costs.") + " And then she's yours, with contents.", "If not, she goes on the list, and they come for her within the month."], opts: [[`Here. ${n} parts.`, "paid", () => { pay(n); m.paid = n; }, { need: () => canPay(n) }], ["I haven't got that.", "poor"], ["Let me think.", "b"]] }; }, // prettier-ignore
    poor: { say: ["No. People who are first never do."], opts: ask },
    paid: { say: ["One hull, dead, thirty-one aboard, to... I'll put 'the Marrow'. Sign there. It doesn't matter what.", "Look after them. Ha. You know what I mean."], run: () => { T.end("paid"); okkoGoes(T); }, next: null }, // prettier-ignore
    tell: { say: ["(Behind you, thirty-one people stop breathing. You wouldn't have thought there was anything left to stop.)", "Say that again?"], opts: [["They're alive. All of them. They're lying down.", "told"], ["Nothing. It's draughty in here.", "b"]] }, // prettier-ignore
    told: { say: ["(He looks at the coats for a long time. He takes a step back, off somebody's hand.)", "That's twelve parts, for a true count. I'm obliged to give you that. I'm not obliged to like it."], run: () => { tailGet({ parts: 12 }, true); T.end("told"); okkoGoes(T, 2); worldAfter(5, () => T.say("marl", "He didn't even look. It was you who looked.", 4)); }, next: null }, // prettier-ignore
    evening: { say: ["Good evening. You said that alr..."], run: () => { T.end("up"); breathUp(T); }, next: null },
    stay: { say: ["You aren't. I count as fast when somebody's watching. Slower, if anything."], next: null },
  } }; // prettier-ignore
}
// he comes in out of the next room, to where the first of them lie
function okkoComes(T, x, then) {
  const L = TAILT.at.hall7, p = T.who("okko"); // prettier-ignore
  if (!L || !p || L.K.W !== TAIL.W) return;
  const R = roomBefore(L.K.room);
  for (const d of TAIL.plan.doors) if (R && [d.a, d.b].includes(R.id) && [d.a, d.b].includes(L.K.room.id) && !d.lock) callSafe("door", tailOpen, d.id);
  const q = R ? [(R.x0 + R.x1) / 2, (R.z0 + R.z1) / 2] : null, s = q && FOES.nav && navOk(...q) ? q : null; // prettier-ignore
  if (s) personPlace(p, s[0], s[1], 0);
  else { const a = L.at(x, 0, 2.7); personPlace(p, a[0], a[2], L.yaw(-Math.PI / 2)); } // prettier-ignore
  p.hidden = false;
  goTo(L, "okko", x, 2.45, -Math.PI / 2, 1.15, then);
}
function okkoGoes(T, pace = 1.1) {
  const p = T.who("okko"); // prettier-ignore
  tailDone("okkogone", true);
  worldAfter(1.6, () => { const R = TAIL.plan && TAIL.plan.rooms.find(q => q.id === TAIL.plan.entry); if (p && R && tailWalk("okko", (R.x0 + R.x1) / 2, (R.z0 + R.z1) / 2, pace, () => (p.hidden = true))) worldWhen(t => t > 20 && !jobInView(p.x, p.z), () => (p.hidden = true)); else if (p) worldWhen(t => t > 2 && !jobInView(p.x, p.z), () => (p.hidden = true)); }); // prettier-ignore
}
// you stay on your feet: he comes, and finds you
function breathStand(T) {
  hudTell("A knock on the hull. Two short, one long, like somebody who thinks he is polite.", 4.5);
  sfx("clank", null, 0.7);
  worldAfter(4, () => okkoComes(T, 0.2, () => { T.mind.stage = "there"; T.say("okko", "Evening, all.", 2.4); })); // prettier-ignore
  worldAfter(26, () => { if (T.mind.stage === "stand") { T.mind.stage = "there"; const L = TAILT.at.hall7, p = T.who("okko"); if (p && L && L.K.W === TAIL.W) { const q = L.at(0.2, 0, 2.45); delete SCENES.actors.okko; p.hidden = false; personPlace(p, q[0], q[2], L.yaw(-Math.PI / 2)); } } }); // (he never got there: then he is there) // prettier-ignore
}
// he bends down to you, or gets up again
function okkoStoop(T, low, lean) {
  const p = T.who("okko");
  if (p) Object.assign(p, { crouchWant: low, leanWant: lean, dropWant: lean ? 0.35 : 0 });
}
// you lie down with them. What he says and does while you are down there, by the clock: [seconds, what]
const LYING = [
  [2.6, T => (sfx("clank", null, 0.8), hudTell("Lie still. When he stands over you, don't look round.", 4))],
  [5.5, T => okkoComes(T, -1.75)],
  [13, T => T.say("okko", "Evening, all. No, don't get up.", 2.8)],
  [17, T => T.say("okko", "One. Two. Very even dust.", 2.6)],
  [20.5, T => goTo(TAILT.at.hall7, "okko", -0.45, 2.42, -Math.PI / 2, 0.8)],
  [23.5, (T, S) => ((S.near = true), personLook(T.who("okko"), "you"), T.say("okko", "And you're new.", 2.4))],
  [27, T => { const G = TAIL.run.got, n = Math.ceil(G.parts / 2); T.mind.robbed = n; G.parts -= n; sfx("cloth", null, 0.8); okkoStoop(T, 0.75, 0.5); hudTell(n ? `He goes through your pockets. He takes ${n} part${n > 1 ? "s" : ""}, and leaves the rest, out of manners.` : "He goes through your pockets. There is nothing in them. He sighs.", 4.5); }], // prettier-ignore
  [31.5, T => okkoStoop(T, 0, 0) || T.say("okko", "Warm boots. Somebody died with his boots by the stove.", 3)],
  [35.5, (T, S) => ((S.near = false), personLook(T.who("okko"), null), goTo(TAILT.at.hall7, "okko", 1.5, 2.42, -Math.PI / 2, 0.8))],
  [38.5, T => T.say("okko", "Thirty-one, thirty-two. Nothing here for the saws. Nought.", 3.2)],
  [42.5, T => (T.say("okko", "Good night, all.", 2), okkoGoes(T))],
  [48, T => (T.end("dead"), T.say("marl", "... You can breathe.", 2.4), sfx("sigh" in SFX ? "sigh" : "cloth", null, 0.6))],
]; // prettier-ignore
function breathLie(T) {
  const L = TAILT.at.hall7, C = bodyCam(1), y = L.yaw(Math.PI / 2), at = (x, h, z) => { const q = L.at(x, h, z); return [q[0], q[1], q[2]]; }, a = at(-0.45, 1.15, 1.9), b = at(-0.45, 0.24, 0.5), c = at(-0.45, 1.0, 1.7), e = at(-0.45, 0, 2.35); // prettier-ignore
  const from = BODY.yaw, near = v => from + turnTo(from, v); // (the short way round)
  bodyPose([
    [0, ...C.eye, from, C.pitch, 0], [1.3, ...a, near(y), -0.5, 0], [2.4, ...b, near(y), 0.42, 0.03], [3, ...b, near(y), 0.42, 0.03],
    [50, ...b, near(y), 0.42, 0.03], [50.6, ...b, near(y), 0.42, 0.03], [51.8, ...c, near(y), -0.1, 0], [53, e[0], C.eye[1], e[2], near(y), 0, 0],
  ], null); // prettier-ignore
  BODY.pose.up = () => { if (TAILT.chase.lie && TAILT.chase.lie.t > 3) breathCaught(T, "You sit up."); }; // prettier-ignore
  T.mind.stage = "down";
  TAILT.chase.lie = { t: 0, i: 0, near: false, turned: 0, yaw: null };
}
function breathLieTick(dt, T) {
  const S = TAILT.chase.lie;
  if (!S) return;
  S.t += dt;
  while (S.i < LYING.length && S.t >= LYING[S.i][0]) LYING[S.i++][1](T, S);
  if (S.i >= LYING.length) return void (TAILT.chase.lie = null);
  // he is right over you: every look counts
  if (!S.near) return void (S.yaw = null);
  if (S.yaw !== null) S.turned += Math.abs(turnTo(S.yaw, BODY.yaw)) + Math.abs(BODY.pitch - S.pitch);
  ((S.yaw = BODY.yaw), (S.pitch = BODY.pitch));
  if (S.turned > 0.45 && once(T, "slip")) ((S.turned = 0), T.say("okko", "... They settle, of course. The first year or two.", 3), hudTell("He saw something. Don't look at him.", 3));
  else if (S.turned > 0.9) breathCaught(T, "You looked at him. He was looking at you.");
}
// one of the dead looks back at him
function breathCaught(T, words) {
  TAILT.chase.lie = null;
  if (T.ended()) return;
  T.mind.caught = true;
  const L = TAILT.at.hall7, q = L.at(-0.45, 0, 2.0), y = BODY.yaw; // prettier-ignore
  bodyPlace(q[0], q[2], y);
  T.end("told");
  hudTell(words, 3.5);
  T.say("okko", "That one's warm! That one's... good God. All of them?", 3.5);
  okkoGoes(T, 2);
  worldAfter(4.5, () => T.say("marl", "Nine years. And then you.", 4));
}
// all of them: the lamp goes, and when it comes back they are on their feet
function breathUp(T) {
  const L = TAILT.at.hall7;
  if (L.lampOf) L.lampOf.on = 0;
  sfx("lightsOut", null, 0.8);
  worldAfter(0.9, () => {
    for (const c of L.covers) c.hidden = true;
    for (const id of ["ott", "sanna"]) { const p = T.who(id); if (p) p.hidden = false; } // prettier-ignore
    const p = T.who("marl"), q = L.at(1.75, 0, 1.0); // prettier-ignore
    if (p) (personStand(p), Object.assign(p, { shut: false, dropWant: 0, leanWant: 0 }), personPlace(p, q[0], q[2], L.yaw(Math.PI / 2)));
    if (L.lampOf) L.lampOf.on = 1;
    T.say("ott", "Good evening.", 2);
  });
  worldAfter(3, () => T.say("sanna", "Evening!", 1.8));
  worldAfter(4.6, () => T.say("marl", "Good evening, Okko. We've heard a lot from you.", 3.4));
  worldAfter(8.2, () => T.say("okko", "... I'll need to turn the paper.", 3));
  worldAfter(12, () => okkoGoes(T, 1.7));
  worldAfter(15, () => T.say("sanna", "Did you see him? He said good evening back. Did you see that?", 4));
}
addTale("longbreath", {
  hull: "hauler", ship: "Long Breath", name: "The long breath",
  radio: "Nothing. A very careful nothing. Then, close to the microphone, somebody swallows.",
  radioBack: "Nothing at all. It is better than last time. They have practised.",
  job: "Nine years at the edge of the dish, and nobody ever claimed her. Bett finds that odd.",
  truths: { struck: {}, owed: {}, cough: {} },
  want: { rooms: [9, 13], company: ["nobody"], decks: [1, 1], not: ["thin", "leak"] },
  beats: [
    { id: "row", room: ["way", "side", "hall"], size: [2.6, 2.1], build: (L, T) => {
      const c = [];
      for (let i = 0; i < 3; i++) { if (i === 1) { for (const s of [-1, 1]) { const m = L.mover("row7" + s, s * 0.14, 0, 0.05, b => (b(-0.09, 0, 0.12, 0.09, 0.2, 0.34, COVERS[1], S0), b(-0.24, 0, 0.34, 0.24, 0.21, 0.82, COVERS[1], S0), b(-0.2, 0, 0.8, 0.2, 0.18, 1.32, COVERS[1], S0), b(-0.17, 0, 1.3, 0.17, 0.13, 1.68, COVERS[1], S0))); m.hidden = s > 0 === !T.mind.shifted; c.push(m); } } else L.covered((i - 1) * 0.85, 1.05, { c: COVERS[i] }); } // prettier-ignore
      L.see("row", 0, 0.3, 1.0, () => (T.mind.shifted ? "Look at them again" : "Look at them"), () => (T.mind.shifted ? "The middle one lay closer to the left. You are nearly sure of it." : "Three, laid straight under coats. There is dust on the coats, very even. There is none in the folds."), { go: () => (T.mind.rowseen = true), use: { near: 2.4 } });
      // (you go out, and when you come back one of them lies a hand's breadth over)
      L.K.tick(() => { if (T.mind.rowseen && !T.mind.shifted && TAIL.at !== L.K.room && len2(BODY.x - L.x, BODY.z - L.z) > 6) { T.mind.shifted = true; c[0].hidden = true; c[1].hidden = false; } }); // prettier-ignore
    } },
    { id: "kettle", room: ["side", "rest", "way"], size: [1.8, 1], build: L => {
      const h = L.table(0, 0.45, 1.5, 0.6);
      for (let i = 0; i < 9; i++) L.cup(-0.6 + (i % 5) * 0.12, h, 0.3 + (i > 4 ? 0.14 : 0), { over: true });
      disc((...a) => L.box(...a), 0.4, 0.42, 0.11, h, h + 0.15, [0.34, 0.33, 0.35], TAIL_PLAIN); L.box(0.36, h + 0.15, 0.4, 0.44, h + 0.2, 0.44, WOOD, TAIL_PLAIN); L.box(0.5, h + 0.08, 0.4, 0.6, h + 0.12, 0.44, [0.34, 0.33, 0.35], TAIL_PLAIN);
      L.cloth(-0.1, h, 0.62, 0.4, 0.2, 0.02, [0.5, 0.45, 0.36]);
      L.see("kettle", 0.4, h + 0.15, 0.42, "Feel the kettle", "Warm. Nine cups stand upside down next to it, and there is water in the rims.");
    } },
    { id: "dust", room: ["side", "way", "rest"], after: "row", size: [1.7, 0.9], build: (L, T) => {
      L.chest(-0.3, 0.4, 0.8, 0.5, 0.4, true); L.box(-0.67, 0.03, 0.18, 0.07, 0.3, 0.62, [0.46, 0.44, 0.41], S0);
      disc((...a) => L.box(...a), 0.45, 0.4, 0.2, 0, 0.07, WOOD, TAIL_PLAIN); disc((...a) => L.box(...a), 0.45, 0.4, 0.18, 0.02, 0.0715, [0.42, 0.42, 0.42], { solid: false, rim: 0 });
      L.box(0.2, 0.9, 0.07, 0.24, 1.35, 0.1, WOOD, TAIL_PLAIN); L.box(0.12, 0.74, 0.07, 0.32, 0.9, 0.12, [0.5, 0.42, 0.28], S0);
      L.see("dust", -0.1, 0.4, 0.4, "Look in the chest", "Dust. A chest full of it, sieved, with the sieve next to it, and a soft brush on a nail. Somebody has been careful with it: there isn't much left.");
    } },
    { id: "board7", room: ["side", "way", "rest"], after: "kettle", size: [1.7, 0.6], build: (L, T) => {
      L.box(-0.75, 0.85, 0.27, 0.75, 1.9, 0.3, [0.17, 0.2, 0.2], { wear: 0.8, solid: false }); for (const x of [-0.7, 0.66]) L.box(x, 0, 0.27, x + 0.04, 0.85, 0.3, WOOD, TAIL_PLAIN); // (on legs, clear of ribs and windows)
      for (let i = 0; i < 31; i++) { const x = -0.62 + (i % 8) * 0.175, y = 1.72 - Math.floor(i / 8) * 0.2; L.box(x - 0.03, y, 0.3, x + 0.06, y + 0.032, 0.303, i === 13 ? [0.6, 0.3, 0.2] : CHALK, S0); L.box(x - 0.065, y + 0.002, 0.3, x - 0.038, y + 0.03, 0.303, i === 13 ? [0.6, 0.3, 0.2] : CHALK, S0); } // prettier-ignore
      L.tape("board7", 0.5, 1.9, 0.285, [["A woman", "woman", "Lock's open. Down. Down! Left hall, you're too neat, one of you fall over something."], ["A man", "deep", "Marl, I've got a cramp."], ["A woman", "woman", "Then have it dead."], ["A girl", "young", "(Laughs. Is shushed. Laughs.)"]], { label: "Play the recorder on the board" });
      L.see("spots", -0.2, 1.4, 0.32, "Look at the board", "Thirty-one small chalk figures, lying down, each with its own place. One is drawn in red. Next to it: NOT FACING THE DOOR, SANNA.");
    } },
    { id: "proof", room: ["side", "way", "hall", "rest"], after: "dust", size: [1.7, 0.9], build: (L, T) => {
      if (T.is("struck")) { const h = L.table(0, 0.42, 1.2, 0.55); L.sheet(-0.25, h, 0.42, { turn: 0.1 }); L.sheet(0.15, h, 0.42, { turn: -0.2, c: [0.72, 0.68, 0.58] }); L.pinned(-0.3, 1.5, 21); L.pinned(0.1, 1.46, 8); L.box(0.35, 1.2, 0.07, 0.55, 1.7, 0.09, [0.3, 0.3, 0.34], TAIL_PLAIN); } // prettier-ignore
      if (T.is("owed")) { L.chest(0, 0.42, 0.8, 0.46, 0.5, true, [0.44, 0.38, 0.28]); L.box(-0.36, 0.03, 0.22, 0.36, 0.34, 0.6, [0.7, 0.66, 0.56], S0); for (let i = 0; i < 3; i++) L.sheet(-0.18 + i * 0.18, 0.345, 0.42, { turn: i * 0.4 - 0.3, c: [[0.66, 0.6, 0.47], [0.6, 0.62, 0.56], [0.68, 0.56, 0.44]][i] }); } // prettier-ignore
      if (T.is("cough")) { L.box(-0.75, 1.25, 0.23, 0.75, 1.85, 0.26, [0.2, 0.22, 0.22], { wear: 0.8, solid: false }); for (let i = 0; i < 11; i++) { const x = -0.6 + (i % 6) * 0.24, y = 1.7 - Math.floor(i / 6) * 0.28; for (const s of [-1, 1]) L.box(x - 0.055, y, 0.261, x + 0.055, y + 0.018, 0.264, CHALK, { ...S0, turn: [0, 0, s * 0.78] }); } for (const x of [-0.7, 0.66]) L.box(x, 0, 0.23, x + 0.04, 1.25, 0.26, WOOD, TAIL_PLAIN); L.table(0, 0.52, 1, 0.5); L.cup(-0.2, 0.74, 0.5); L.cup(0.1, 0.74, 0.52, { over: true }); L.tally(-0.6, 1.02, 0, 5); } // prettier-ignore
      L.see("proof7", 0, T.is("owed") ? 0.4 : 1.3, 0.45, { struck: "Read the letter", owed: "Look in the flour", cough: "Look at the crosses" }[T.truth], { struck: "\"We regret to confirm the loss of all hands. The supply was ended on that date. Any further letters from this ship will be treated as a mistake.\" It is addressed to all hands.", owed: "Three bills of sale, for one ship, to three different people, each for the whole of her. The money is under them, in flour bags. It has never been counted out.", cough: "Eleven crosses, each with a date under it. The first ten are all from the same three months. The last one is seven years old. After it somebody has gone on writing dates, one a month, with nothing over them." }[T.truth], { use: { near: 2.2 } }); // prettier-ignore
    } },
    { id: "hall7", room: ["hall", "goal", "heart", "side"], after: "board7", who: true, size: [4.4, 2.3], build: (L, T) => {
      const up = T.ended() === "up"; // prettier-ignore
      L.covers = [-1.85, -1.15, 0.25, 0.95].map((x, i) => { const m = L.mover("hall7" + i, x, 0, 0.12, b => { const c = COVERS[i]; b(-0.09, 0, 0.1, 0.09, 0.2, 0.32, c, S0); b(-0.24, 0, 0.32, 0.24, 0.21, 0.78, c.map(v => v * 1.06), S0); b(-0.2, 0, 0.76, 0.2, 0.18, 1.26, c, S0); b(-0.17, 0, 1.24, 0.17, 0.13, 1.62, c.map(v => v * 0.92), S0); b(-0.27, 0, 0.56, 0.05, 0.03, 1.36, c.map(v => v * 0.85), S0); for (const s of [-1, 1]) b(s * 0.08 - 0.045, 0, 1.62, s * 0.08 + 0.045, 0.23, 1.72, [0.2, 0.14, 0.11], S0); }); m.hidden = up; return m; }); // prettier-ignore
      L.cloth(-0.45, 0, 1.0, 0.6, 1.5, 0.02, [0.3, 0.29, 0.26]); // the gap
      L.lampOf = L.lamp(0, 2.3, 1.3, { c: [1, 0.86, 0.68], power: 5.5, reach: 5.5 });
      L.see("breath", 0.25, 0.3, 0.9, "Hold your lamp glass to the mouth", "You wait. The glass goes white. You wait, and it goes white again.", { when: () => !T.ended() && !T.know("breath"), use: { near: 2.2 } });
      L.use(-0.45, 0.2, 1.2, () => (T.mind.stage === "gap" && !T.ended() ? "Lie down in the gap" : ""), () => breathLie(T), { near: 2.4 });
    } },
  ],
  people: [
    { id: "marl", beat: "hall7", who: "marl", seat: [1.75, 0.36, 0.07, Math.PI / 2], shut: true, talk: marlTalk, near: 2.4, word: T => (T.ended() ? "Talk" : T.know("marl") ? "Talk to her" : "Look at her closely") },
    { id: "okko", beat: "hall7", who: "okko", x: 0.2, z: 2.45, face: -Math.PI / 2, hidden: () => true, talk: okkoTalk, may: T => T.mind.stage === "there" && !T.ended() },
    { id: "ott", beat: "hall7", who: "ott", x: -1.5, z: 1.35, face: Math.PI / 2, hidden: T => T.ended() !== "up", talk: () => ({ start: "a", nodes: { a: { say: ["Good evening.", "I've not said that to anybody for nine years. It's a good one. Good evening."], next: null } } }) },
    { id: "sanna", beat: "hall7", who: "sanna", x: 0.6, z: 1.35, face: Math.PI / 2, hidden: T => T.ended() !== "up", talk: () => ({ start: "a", nodes: { a: { say: ["I only laughed the once. It was the stomach.", "Is it true there's stairs, on some ships? Just for going up?"], next: null } } }) },
  ],
  // she sits as the dead sit, until you speak to her; after a load the man with the list is where he was
  tick: (dt, T) => {
    const p = T.who("marl"), o = T.who("okko"); // prettier-ignore
    if (p && !T.know("marl") && !p.laid7) (p.laid7 = true, Object.assign(p, { drop: 0.7, dropWant: 0.7, shut: true, lean: 0.1, leanWant: 0.1 })); // prettier-ignore
    if (o && T.mind.stage === "there" && o.hidden && !T.ended()) { const q = TAILT.at.hall7.at(0.2, 0, 2.45); o.hidden = false; personPlace(o, q[0], q[2], TAILT.at.hall7.yaw(-Math.PI / 2)); } // prettier-ignore
    if (T.mind.stage === "down" && !TAILT.chase.lie && !T.ended() && !BODY.pose) T.mind.stage = "gap"; // (loaded in the middle of it: once more)
    breathLieTick(dt, T);
  },
  moved: T => Object.assign(T.mind, { stage: "", shifted: true, slip: false }),
  notes: [
    ["row", "Dead people under coats. The dust on them is very even."], ["kettle", "The kettle is warm."], ["dust", "Somebody aboard keeps a chest of sieved dust."], ["spots", "Thirty-one places to lie down, on a board."], ["breath", "One of them breathes."],
    ["marl", "They are alive, all thirty-one. They lie down when a lock opens. Marl leads it."], ["why7", T => ({ struck: "They were cut off, and written down as dead.", owed: "They have sold the ship for salvage, three times.", cough: "There was a sickness, and they want nobody near." })[T.truth]],
    ["proof7", T => ({ struck: "They have it in writing that they are dead.", owed: "The money is in the flour, and nobody has touched it.", cough: "The last cross on the wall is seven years old." })[T.truth]], ["okko?", "Okko Tain is coming to put a price on the hull. After him come the saws."], ["gap", "There is a gap to lie in, next to Ott."], ["agreed", "When he stands there, I say good evening."],
  ],
  ends: { dead: { say: "You lay down with the dead, and were counted as one of them." }, paid: { say: "You bought the ship, with everybody on it." }, told: { say: "Okko Tain knows that they are alive." }, up: { say: "Thirty-one people said good evening." } },
  after: [
    { id: "d1", runs: 0, when: e => e.end === "dead", bett: e => [`Empty, was she? ... There's dust all down your back. In the shape of a floor.${e.mind.robbed ? " And your bag's lighter than your face." : ""}`] },
    { id: "d2", runs: 2, when: e => e.end === "dead", letter: ["M.", e => ["He wrote thirty-two.", "We've had it out over supper, and nobody here can say which of us is the extra one. Ott thinks it's him.", { struck: "It's in their books now. If you ever feel poorly, you're dead already, it's all arranged.", owed: "One of the three nice men has asked for his forty back. We've sent him somebody else's.", cough: "You breathed next to Ott for fifty breaths. I counted. He's fine. We talk about that." }[e.truth]]], gift: { parts: 9 } },
    { id: "d3", runs: 4, when: e => e.end === "dead" && e.truth === "cough", letter: ["Marl", ["We sit up now, in the evenings. With the door open, a hand wide.", "Sanna coughed. It was flour. We stayed awake round her all night, and in the morning she was hungry and very annoyed.", "I've stopped writing the dates."]] },
    { id: "p1", runs: 0, when: e => e.end === "paid", bett: e => ["You've bought a ship. With what's in my bin.", "And what's on it? ... Thirty-one what?"] },
    { id: "p2", runs: 2, when: e => e.end === "paid", letter: ["Marl, the Long Breath", ["We've talked about what one pays an owner. Nobody knew. Ott had an uncle who paid in eggs.", "This is what we thought. Say if it's wrong. Don't come and collect it, we'd only lie down."]], gift: { parts: 6 } },
    { id: "p3", runs: 5, when: e => e.end === "paid", letter: ["Marl, the Long Breath", ["Second rent. Sanna has painted your name on the lock, on the inside. It's spelled three ways, she wasn't sure.", { struck: "It's a strange thing. We're dead, and we belong to somebody.", owed: "The three nice men have found one another. They stood outside the lock, shouting that she was theirs. We held up your paper.", cough: "One of us went out. To the next hull, for salt. He came back with salt and a cold. An ordinary cold. We were so proud." }]], gift: { parts: 8 } },
    { id: "t1", runs: 0, when: e => e.end === "told", bett: e => (e.mind.caught ? ["That valuer came by the dish, talking to himself. Thirty-one, he said. Thirty-two. He sounded like a man who'd stood on something."] : ["Twelve parts, from a man with a clean cuff. What did you give him for that?"]) },
    { id: "t2", runs: 1, when: e => e.end === "told", radio: e => ({ struck: "Nothing. It isn't the careful kind.", owed: "Three men, all shouting: \"Mine.\" A door. Somebody laughs, high up, and can't stop.", cough: "A bell, slow, on a long wire. \"Keep off. Keep off. They're breathing.\"" })[e.truth], bett: e => ({ struck: ["They went by your Long Breath and did her feed again. Properly, this time. There wasn't anybody in her. They'd gone in the night, in whatever floats. One of them was here, for a blanket.", "They wouldn't say your name. I noticed that, because I said it."], owed: ["Three buyers turned up for one hull, on the same day. It got to a point where they needed the flour.", "I had forty down on her myself. Years back. Don't look like that. I've got eleven of it again."], cough: ["Nobody went aboard her. They put a hook on her and towed her out past the last light, with everybody on, waving.", "There's a lamp on her now. It means keep off. You can see it from the lock, if you stand to the left."] })[e.truth] },
    { id: "u1", runs: 0, when: e => e.end === "up", bett: ["You're grinning. You've walked in here grinning. I'm not going to ask.", "... Did he really turn the paper?"] },
    { id: "u2", runs: 2, when: e => e.end === "up", letter: ["Okko Tain, valuer", e => ["There was no column. I have drawn one. It is headed \"Good evening\", I couldn't think of another word.", { struck: "I sent it in with the others, thirty-one under it. It came back the same day with a line through it. I've sent it in again.", owed: "They've paid back all three. In flour bags. I have a cough from it.", cough: "I had that cough myself, eight years ago, on another hull. I never said so. I go by on rest days, with soup." }[e.truth], "I've gone back over my old lists since. I'd rather not have."]], gift: { cells: 4 } }, // prettier-ignore
    { id: "u3", runs: 5, when: e => e.end === "up", bett: ["Sanna's on the dish every evening now, from the Long Breath. She says good evening to every ship there is, by name. It takes her an hour.", "She does the dead ones too."] },
  ],
});
{
  const row = TAIL.tales.longbreath.after.find(r => r.id === "p3"), l = row.letter[1]; // (one line hangs on the truth)
  row.letter = [row.letter[0], e => l.map(q => (typeof q === "object" ? q[e.truth] : q))];
}

// ==================================================================================================================
// 8. EVENHAND. Two who both say a ship is theirs, and let the next stranger divide it. There is one stove, one tap and one good suit. You hang the tags. Each asks for what they'd be ashamed not to ask for, and neither says what they need.
// ruta: she was born here; his paper is his own work. tarik: he was; hers is glued together. both: one man sold the same ship twice in one afternoon
// ==================================================================================================================
FOLK.ruta = { name: "Ruta", voice: "woman", look: { h: 1.69, fat: 0.1, broad: 1.04, fem: true, build: 2, skin: 3, hair: [0.46, 0.4, 0.34], style: "ponytail", old: true, chin: "square", nose: "straight", brow: "thick", top: "vest", suit: [0.46, 0.2, 0.15], under: [0.46, 0.42, 0.36], patch: [0.3, 0.22, 0.2], dark: [0.2, 0.18, 0.18], side: 1, pushed: true, knees: true } };
FOLK.tarik = { name: "Tarik", voice: "mid", look: { h: 1.74, fat: -0.35, broad: 0.95, skin: 13, hair: [0.12, 0.1, 0.1], style: "short", beard: "short", gaunt: 0.4, chin: "pointed", nose: "hooked", brow: "thick", top: "jacket", suit: [0.18, 0.26, 0.4], under: [0.4, 0.4, 0.42], patch: [0.24, 0.28, 0.36], dark: [0.17, 0.17, 0.21], side: -1, wraps: true, knees: true, scarf: [0.3, 0.36, 0.46] } };
const EVEN = { stove: "the stove", tap: "the tap", suit: "the suit" }, TAGC = { red: [0.62, 0.18, 0.12], blue: [0.16, 0.3, 0.56], white: [0.76, 0.74, 0.68] }, TAGN = { red: "Ruta", blue: "Tarik" }; // prettier-ignore
const falseOne = T => (T.is("ruta") ? "tarik" : T.is("tarik") ? "ruta" : "");
const bothPapers = T => T.know("paperruta") && T.know("papertarik");
// what each of them has to say about the tags, the paper, the other
function evenTalk(T, me) {
  const m = T.mind, R = me === "ruta", he = R ? "tarik" : "ruta", glued = falseOne(T) === me, ask = [ // prettier-ignore
    ["What do you want?", "want"],
    ["Whose ship is it?", "whose"],
    ["What about that line on the floor?", "line"],
    ...(R ? [tailIf("cloths", ["Who are the wet cloths for?", "need"])] : [tailIf("gloves", ["You're wearing two pairs of gloves.", "need"])]),
    tailIf(() => T.is("both") && bothPapers(T), ["You've got the same paper. The same hand wrote both.", "same"]),
    tailIf(() => glued && T.know("paper" + me) && T.know("under"), [R ? "That stamp is glued on." : "You drew that stamp yourself.", "false"]),
    ...(R ? [tailFrom("fallen", "Fallen house", ["Mine went by paper too. I held it. It said nothing.", "house"])] : [tailFrom("hauler", "Hauler", ["Give me those hands. Rub. No, harder than that.", "hands"])]),
    ["I'll go and look at things.", null],
  ];
  if (T.ended()) return { start: "x", nodes: { x: { say: [{ fair: R ? "Water! He's got his feet in it. He's singing." : "I can feel the needle. I pricked myself, look. Look at that!", all: m.to === (R ? "red" : "blue") ? "Well. That's settled. ... It's a lot of ship, isn't it, for one." : "I'll need until tonight. I haven't got a bag.", half: "It's what you said. So it's what we'll do.", line: "I scrubbed my half and " + (R ? "he" : "she") + " scrubbed the other. We met at the stove." }[T.ended()]], next: null } } }; // prettier-ignore
  return { start: m["met:" + me] ? "b" : "a", nodes: {
    a: { say: R
      ? ["Stop. You're standing on his side. ... Now you're on mine. Come in, then.", "Good. You're nobody's. He and I agreed: the next one through that lock who knows neither of us decides. Four months we've waited."]
      : ["You're on the line. One foot each. That's more than anybody's managed.", "You'll be the one, then. She told you? The next stranger divides it, and we've both sworn to it. She swore louder."], run: () => { T.learn("met" + me); if (!m.tags) ((m.tags = true), T.learn("tags"), worldAfter(0.2, () => hudTell("Three pairs of tags on a string. Red for Ruta, blue for Tarik, white for both.", 5))); }, opts: ask }, // prettier-ignore
    b: { say: [T.back && once(T, "eback" + me) ? "You went off with the tags in your pocket. We've been very polite since. It's been awful." : R ? "Have you decided? No. Sit. Don't sit there." : "Yes? Talk, I'm only sewing. I'm trying to sew."], opts: ask },
    want: { say: R
      ? ["The stove. Obviously the stove. And the suit. Whoever has the suit can leave, and I'm not having him able to leave and me not.", "The tap he can... well. He'll want that. He can ask."]
      : ["The tap. And the suit, for the same reason she wants it. I'm not proud of that reason.", "She'll say stove. Let her have the stove. I've got gloves."], opts: [["Is that what you need?", "need0"], ["And if I gave you all three?", "bribe"], ["I see.", "b"]] }, // prettier-ignore
    need0: { say: [R ? "It's what I said." : "It's what I asked for. That's two things, I know they're two things."], opts: ask },
    bribe: { say: R ? ["Then I'd say there are eight parts under the bunk that nobody's counted.", "I'm not asking you to lie. I'm only telling you what's under the bunk."] : ["I've got eight parts. I was saving them for a needle that isn't bent.", "It isn't a bribe. It's a... no. It's a bribe."], opts: [["All right. (Take the eight.)", "bribed", null, { need: () => !m.bribe }], ["Keep them.", "clean"]] }, // prettier-ignore
    bribed: { say: [R ? "Good. Then we've never talked." : "I feel sick. Do you feel sick? Go on, go."], run: () => { m.bribe = R ? "red" : "blue"; tailGet({ parts: 8 }, true); T.learn("bribe"); }, opts: ask }, // prettier-ignore
    clean: { say: [R ? "Hm. That's inconvenient. I'd started to dislike you." : "Oh, thank God."], opts: ask },
    whose: { say: R
      ? ["Mine. My father bought the berth, and I've the paper. It's on the shelf there, you can read it.", T.is("ruta") ? "I was a child here. I know which plate rattles." : T.is("tarik") ? "It's all in order. It's a very clear stamp." : "I paid a man for it, and he shook my hand. Twice."]
      : ["Mine. There's a paper, over the bunk. Read it, everybody else gets to be believed without.", T.is("tarik") ? "I learnt to walk on that deck. It slopes. I still walk as if it slopes." : T.is("ruta") ? "Every stamp's in its place. I'm careful with stamps. With paper, I mean." : "I bought it from a man called Ferren. He was in a hurry. I thought that was because of the cold."], opts: ask }, // prettier-ignore
    line: { say: R ? ["I painted it. He measured it. We were very good at it together, it only took us an afternoon.", "At night I hear him walk up to it, and stand there. I don't know what he wants. I'm generally standing there myself."] : ["It's dead straight. She's got a good arm.", "One night I put a cup on it. In the morning it was washed, and on my side."], run: () => T.learn("cup"), opts: ask }, // prettier-ignore
    need: { say: R ? ["... My father. Osk. He's behind the curtain, don't shout, he pretends he's asleep.", "He burns. All day, he's like a plate off the stove. I wet the cloths from a drip. It gives me a cup an hour.", "I'm not saying that to him over there. He'd give me the tap, and then I'd have to have been given it."] : ["They go white. Then they go blue. Then I can't feel the needle, and I sew myself to the shirt.", "Don't tell her. She'd send the stove over. She'd carry it herself. I couldn't look at her."], run: () => T.learn(R ? "needtap" : "needstove"), opts: ask }, // prettier-ignore
    house: { say: ["No. They don't, do they. You hold them up to the light, and it's only paper.", "I'll tell you something for that. Ask me who the cloths are for."], run: () => T.learn("cloths"), opts: ask },
    hands: { say: ["Ow. Ow. Oh. ... There they are. I'd forgotten I had ten.", "It won't last. It never lasts. It wants a stove, that's all it ever wants."], run: () => (T.learn("gloves"), T.learn("needstove")), opts: ask },
    same: { say: ["The same... give it here. \"Recieved.\" He's spelled it like that on mine.", "Ferren. He sold it in the morning, and he sold it after lunch.", R ? "Four months. I've hated that man over there for four months, on account of a man who can't spell." : "She paid more than I did. Oh, she's not going to like that."], opts: [["Then neither of you owns it.", "same2"], ["Then you both do.", "same2"]] }, // prettier-ignore
    same2: { say: [R ? "It's all the same, isn't it, from where I'm sitting. Is there a brush on this ship?" : "I'll have to go over there. On foot. Across it.", "Keep your tags. I'll tell " + (R ? "him" : "her") + " myself, I want to see " + (R ? "his" : "her") + " face."], run: () => { T.end("line"); evenMeet(T, me); }, next: null }, // prettier-ignore
    false: { say: R ? ["(She looks at the paper for a while, as if it might help.)", "I cut it off a ration book. My father can't be moved. I'd have glued anything to anything."] : ["(He takes the paper down, and folds it very small.)", "Four evenings. I'm good at stamps. I had nowhere else to put my hands."], opts: [["I won't say it. Go and ask for a room.", "ask1"], ["The ship isn't yours. You'll have to go.", "out1"], ["Then you know what you're asking me.", "b"]] }, // prettier-ignore
    ask1: { say: ["Ask. ... As if one could just.", R ? "He put a cup on the line once. I washed it, and put it back. I didn't know what else you do with a cup." : "She washed the cup, you know. I never said thank you. I'll start with the cup."], run: () => { T.end("line"); evenMeet(T, me); }, next: null }, // prettier-ignore
    out1: { say: ["Yes. That's right. That's what's right.", R ? "He'll have to be carried. Is there somebody on your tug who can carry?" : "I've only got the needle, and the gloves. Which is your lock?"], opts: [["Come. I'll tell " + (R ? "him" : "her") + ".", "out2"], ["Wait. Not like this.", "b"]] }, // prettier-ignore
    out2: { say: ["No. Don't tell " + (R ? "him" : "her") + ". Just say we went."], run: () => { m.to = R ? "blue" : "red"; m.out = me; T.end("all"); worldAfter(2, () => tailAboard(me, 0.8)); worldAfter(7, () => T.say(he, "Where's " + (R ? "she" : "he") + " going? ... What did you say?", 4)); }, next: null }, // prettier-ignore
  } }; // prettier-ignore
}
// one goes over the line to the other
function evenMeet(T, me) {
  const he = me === "ruta" ? "tarik" : "ruta", L = TAILT.at[he + "side"]; // prettier-ignore
  worldAfter(2, () => L && goTo(L, me, 0.75, 1.75, -Math.PI / 2, 1, () => {
    T.say(me, me === "ruta" ? "I've brought the cup." : "Thank you for the cup.", 3);
    worldAfter(3.6, () => T.say(he, "You're on my side.", 2.4));
    worldAfter(6.4, () => T.say(me, "Yes. I know.", 2.4));
  })); // prettier-ignore
}
// red, blue, white: a tag on a thing that is there only once
function evenTag(L, T, k, x, y, z) {
  const ms = {}, m = T.mind, tag = () => (m.tag ||= {}); // prettier-ignore
  for (const c in TAGC) ms[c] = L.mover("tag:" + k + c, x, y, z, b => (b(-0.004, 0, -0.004, 0.004, 0.1, 0.004, [0.6, 0.54, 0.42], S0), b(-0.05, -0.15, -0.006, 0.05, 0, 0.006, TAGC[c], S0), b(-0.012, -0.03, 0.006, 0.012, -0.01, 0.009, BLACK, S0)));
  L.K.tick(() => { for (const c in ms) ms[c].hidden = tag()[k] !== c; });
  const next = { undefined: "red", "": "red", red: "blue", blue: "white", white: "" };
  L.use(x, y, z + 0.05, () => (!m.tags || T.ended() ? "" : { red: `Hang a red tag on ${EVEN[k]}: Ruta's`, blue: `Make ${EVEN[k]} blue: Tarik's`, white: `Make ${EVEN[k]} white: for both`, "": `Take the tag off ${EVEN[k]}` }[next[tag()[k]]]), () => { tag()[k] = next[tag()[k]]; sfx("cloth", null, 0.5); T.learn("tag" + k); }, { near: 2.1 }); // prettier-ignore
}
// the pan is struck: what you hung stays
function evenSettle(T) {
  const t = T.mind.tag, c = Object.values(t), one = c.every(v => v === c[0]) && c[0] !== "white", fair = t.tap === "red" && t.stove === "blue" && t.suit === "white"; // prettier-ignore
  if (one) T.mind.to = c[0];
  T.mind.crossed = !!T.mind.bribe && !(one && c[0] === T.mind.bribe);
  T.end(one ? "all" : fair ? "fair" : "half");
  sfx("tailBell" in SFX ? "tailBell" : "clank", null, 0.8);
  const L = TAILT.at.line8;
  goTo(L, "ruta", -1.15, 1.6, 0, 1.2);
  goTo(L, "tarik", 1.15, 1.6, Math.PI, 1.2);
  worldAfter(7, () => T.say("ruta", fair ? "The tap. ... Who told you about the tap?" : one ? (c[0] === "red" ? "All of it? I only asked for the... All of it?" : "All of it. To him.") : t.tap === "red" ? "The tap. And he's got nothing warm. Did he say nothing?" : "The stove. Good. That's what I asked for. That's exactly what I asked for.", 4)); // prettier-ignore
  worldAfter(12, () => T.say("tarik", fair ? "She gets the water and I get the stove. That's... who told you about the stove?" : one ? (c[0] === "blue" ? "I don't want all of it. What would I do with all of it?" : "Well. I swore, too.") : "It's fair. I mean, it's what I asked for. I should have asked for something else.", 4)); // prettier-ignore
  if (fair) worldAfter(17, () => T.say("ruta", "And the suit's both. Then you'd have to say it to me, if you went.", 4)), worldAfter(21.5, () => T.say("tarik", "I'd have to say it to you anyway.", 3)); // prettier-ignore
  else if (one) worldAfter(17, () => { const id = c[0] === "red" ? "tarik" : "ruta"; T.say(id, "Is there room on that tug? Only as far as the next light.", 4); T.mind.out = id; worldAfter(5, () => tailAboard(id, 0.8)); }); // prettier-ignore
}
addTale("evenhand", {
  hull: "lockup", ship: "Evenhand", name: "Evenhand",
  radio: "A woman: \"This is the Evenhand. She's mine.\" A man, further off: \"This is the Evenhand. She isn't.\"",
  radioBack: "Two people, at the same time, very politely: \"After you.\"",
  job: "Two voices on the radio, and both of them say it's theirs. Bett would like the cell racks, whoever it belongs to.",
  truths: { ruta: {}, tarik: {}, both: {} },
  want: { rooms: [10, 14], company: ["nobody"], decks: [1, 1], not: ["dark"] },
  beats: [
    { id: "line8", room: ["hall", "heart", "set", "way", "side"], size: [3, 2.2], build: (L, T) => {
      const gone = T.ended() === "line"; // prettier-ignore
      if (!gone) { L.box(-0.035, 0, 0.02, 0.035, 0.003, 2.2, [0.78, 0.74, 0.62], S0); L.box(-0.035, 0, 0.066, 0.035, 2.1, 0.07, [0.78, 0.74, 0.62], S0); } // prettier-ignore
      L.box(-1.1, 1.35, 0.067, -0.5, 1.75, 0.07, TAGC.red, S0); L.box(0.5, 1.35, 0.067, 1.1, 1.75, 0.07, TAGC.blue, S0);
      L.box(-0.32, 1.9, 0.07, 0.32, 1.94, 0.3, IRON, TAIL_PLAIN); L.box(-0.006, 1.62, 0.25, 0.006, 1.9, 0.262, [0.6, 0.52, 0.36], S0); disc((x0, y0, z0, x1, y1, z1, c, o) => L.box(x0, z0 + 1.45, 0.245 + y0, x1, z1 + 1.45, 0.245 + y1, c, o), 0, 0, 0.19, 0, 0.03, [0.58, 0.44, 0.24], TAIL_PLAIN);
      L.stool(-0.75, 0.9); L.stool(0.75, 0.9);
      L.see("under", -0.8, 0.95, 0.15, "Look under the paint", { ruta: "Under the red there are cuts in the steel, one above the other, each a hand higher. Next to every one of them, in a child's letters: RUTA.", tarik: "Under the blue there are cuts in the steel, one above the other, each a hand higher. Next to every one of them, in a child's letters: TARIK.", both: "Under the red and under the blue there are numbers, stamped, in rows: a guard's shifts. Nobody ever measured a child here." }[T.truth]);
      let sure = false;
      L.use(0, 1.45, 0.32, () => (T.ended() ? "" : ["stove", "tap", "suit"].every(k => (T.mind.tag || {})[k]) && T.know("metruta") && T.know("mettarik") ? "Strike the pan: it is settled" : "Look at the pan"), () => {
        if (!["stove", "tap", "suit"].every(k => (T.mind.tag || {})[k]) || !T.know("metruta") || !T.know("mettarik")) return void (T.learn("pan"), hudTell("A pan on a string, and a spoon to hit it with. When it sounds, it is settled: the stove, the tap and the suit each go to whoever's tag is on them.", 6)); // prettier-ignore
        if (!sure) { sure = true; return hudTell(`The stove: ${TAGN[T.mind.tag.stove] || "both"}. The tap: ${TAGN[T.mind.tag.tap] || "both"}. The suit: ${TAGN[T.mind.tag.suit] || "both"}. Once more, and they'll live by it.`, 6); } // prettier-ignore
        evenSettle(T);
      }, { near: 2.2 });
    } },
    { id: "rutaside", room: ["side", "rest", "way"], apart: "tarikside", who: true, size: [2.8, 1.8], build: (L, T) => {
      L.bunk(-0.35, 0.44, "slept", [0.46, 0.24, 0.18], 1.8); L.lamp(0, 2.1, 1.1, { c: [1, 0.76, 0.5], power: 5, reach: 5 });
      L.box(-1.3, 1.62, 0.3, 1.3, 1.63, 0.31, [0.6, 0.54, 0.42], S0); for (let i = 0; i < 7; i++) L.box(-1.15 + i * 0.36, 1.22 + 0.06 * (i % 2), 0.295, -0.9 + i * 0.36, 1.62, 0.315, [0.62 - 0.03 * (i % 3), 0.58, 0.5], S0); // cloths on a line
      for (let i = 0; i < 5; i++) L.cup(0.85 + (i % 3) * 0.12, 0, 0.3 + Math.floor(i / 3) * 0.14, { full: [0.2, 0.26, 0.28] });
      L.box(0.75, 0.9, 0.08, 1.25, 0.93, 0.26, WOOD, TAIL_PLAIN); L.sheet(1, 0.93, 0.18);
      L.see("cloths", -0.2, 1.35, 0.35, "Look at the cloths", "Seven cloths on a line, wet. A row of cups on the floor under a drip. It is warm in here, and her sleeves are rolled up.");
      L.see("paperruta", 1, 0.95, 0.2, "Read her paper", { ruta: "A deed for one berth, forty years old, in the name of Osk, with a daughter. The fold has been opened so often that it is coming apart.", tarik: "A deed. The stamp is thicker than the paper. If you hold it to the light, there is half a loaf on the back of it.", both: "A bill of sale, four months old. \"Recieved in full, for one ship, the Evenhand.\" Signed: Ferren." }[T.truth]);
    } },
    { id: "tarikside", room: ["side", "rest", "way"], apart: "rutaside", who: true, size: [2.8, 1.8], build: (L, T) => {
      L.bunk(0.35, 0.44, "slept", [0.2, 0.28, 0.42], 1.8); const h = L.table(-0.9, 0.42, 0.8, 0.55); L.lamp(0, 2.1, 1.1, { c: [0.8, 0.88, 1], power: 4.5, reach: 5 });
      L.cloth(-0.95, h, 0.4, 0.5, 0.34, 0.03, [0.4, 0.42, 0.46]); L.box(-0.68, h, 0.55, -0.6, h + 0.004, 0.555, [0.8, 0.8, 0.84], S0); L.cup(-0.62, h, 0.3, { full: [0.24, 0.13, 0.06] });
      for (let i = 0; i < 3; i++) L.cloth(0.4, 0.52 + i * 0.05, 0.46, 1.1, 0.7, 0.05, [[0.26, 0.3, 0.38], [0.34, 0.34, 0.36], [0.22, 0.26, 0.36]][i]);
      L.pinned(0.4, 1.5, 44);
      L.see("gloves", -0.8, h + 0.05, 0.42, "Look at his work", "A shirt, half sewn. The stitches are tiny, and then they wander, and then there is a spot of blood. The tea has not been drunk. The cup is worn where two hands go round it.");
      L.see("papertarik", 0.4, 1.5, 0.12, "Read his paper", { ruta: "A deed. It is very fine work. Every line of the stamp has the same small gap in it, one after another, like stitches.", tarik: "A deed for one berth, forty years old, for a couple and one boy. On the back somebody has drawn a ship, with one leg.", both: "A bill of sale, four months old. \"Recieved in full, for one ship, the Evenhand.\" Signed: Ferren." }[T.truth]);
    } },
    { id: "stove8", room: ["side", "rest", "hall", "way"], apart: "tap8", size: [1.6, 1], build: (L, T) => {
      L.box(-0.35, 0, 0.12, 0.35, 0.8, 0.62, IRON, { wear: 1 }); L.box(-0.07, 0.8, 0.28, 0.07, 2.2, 0.42, [0.3, 0.29, 0.31], TAIL_PLAIN); L.box(-0.22, 0.25, 0.62, 0.22, 0.55, 0.65, [1, 0.45, 0.14], { solid: false, glow: 0.3, lampless: true }); L.lamp(0, 0.7, 1.0, { c: [1, 0.6, 0.3], power: 3, reach: 3.5 });
      L.box(-0.5, 0, 0.1, -0.44, 0.003, 1, [0.78, 0.74, 0.62], S0);
      evenTag(L, T, "stove", 0.25, 1.05, 0.5);
      L.see("stove8", -0.2, 0.75, 0.6, "Look at the stove", "One stove. There are two kettles by it, a red one and a blue one, on two hooks, as far apart as the wall lets them.");
      L.box(-0.62, 1.2, 0.08, -0.5, 1.32, 0.2, TAGC.red, TAIL_PLAIN); L.box(0.5, 1.2, 0.08, 0.62, 1.32, 0.2, TAGC.blue, TAIL_PLAIN);
    } },
    { id: "tap8", room: ["side", "way", "rest"], apart: "stove8", size: [1.5, 0.9], build: (L, T) => {
      L.box(-0.03, 0, 0.09, 0.03, 1.2, 0.15, [0.44, 0.42, 0.42], TAIL_PLAIN); L.box(-0.02, 1.08, 0.15, 0.02, 1.12, 0.36, [0.56, 0.46, 0.28], TAIL_PLAIN); L.box(-0.07, 1.14, 0.2, 0.07, 1.17, 0.24, [0.6, 0.2, 0.12], TAIL_PLAIN); disc((...a) => L.box(...a), 0, 0.36, 0.2, 0, 0.3, [0.4, 0.4, 0.42], TAIL_PLAIN); disc((...a) => L.box(...a), 0, 0.36, 0.18, 0.3, 0.302, [0.16, 0.24, 0.26], { solid: false, rim: 0, wet: 0.9 });
      L.tally(-0.6, 1.5, 24, 6, { per: 2, s: 0.9 }); L.tally(0.25, 1.5, 24, 6, { per: 2, s: 0.9, c: [0.4, 0.55, 0.8] });
      evenTag(L, T, "tap", 0.12, 1.3, 0.12);
      L.see("tap8", -0.45, 1.5, 0.12, "Look at the marks", "Every cup that was ever taken from this tap, hers on the left, his on the right. They are exactly equal. There are eleven of hers rubbed out, and put back.");
    } },
    { id: "suit8", room: ["way", "side", "entry", "hall"], size: [1.3, 0.7], build: (L, T) => {
      L.coat(0, 1.95, [0.5, 0.46, 0.38], 0.1); L.box(-0.17, 1.92, 0.1, 0.17, 2.16, 0.36, [0.46, 0.46, 0.48], TAIL_PLAIN); L.box(-0.11, 1.97, 0.36, 0.11, 2.1, 0.375, [0.16, 0.2, 0.24], { solid: false, wet: 0.8 }); L.boots(0, 0.35, 0, { c: [0.42, 0.4, 0.36] });
      evenTag(L, T, "suit", 0.3, 1.4, 0.2);
      L.see("suit8", -0.05, 1.5, 0.25, "Look at the suit", "The one suit that still holds air. In the left pocket, a list: salt, thread, something for fever. In the right pocket, a list: salt, thread, something for fever. Two hands.", { use: { near: 1.9 } });
    } },
  ],
  people: [
    { id: "ruta", beat: "rutaside", who: "ruta", x: 0.55, z: 1.35, face: Math.PI / 2, talk: T => evenTalk(T, "ruta"), may: T => T.mind.out !== "ruta" },
    { id: "tarik", beat: "tarikside", who: "tarik", x: -0.3, z: 1.35, face: Math.PI / 2, talk: T => evenTalk(T, "tarik"), may: T => T.mind.out !== "tarik" },
  ],
  moved: T => (T.mind.tag = {}),
  notes: [
    ["tags", "The next stranger divides the ship. Red is Ruta, blue is Tarik, white is for both. When all three tags hang, I strike the pan by the line."], ["paperruta", T => ({ ruta: "Ruta's deed is old, and often unfolded.", tarik: "The stamp on Ruta's deed is glued on.", both: "Ruta's paper was written by one Ferren, who can't spell." })[T.truth]], ["papertarik", T => ({ ruta: "The stamp on Tarik's deed was drawn by somebody who sews.", tarik: "Tarik's deed is old. A child has drawn on it.", both: "Tarik's paper was written by one Ferren, who can't spell." })[T.truth]],
    ["under", T => ({ ruta: "Ruta grew up here. It is cut in the steel.", tarik: "Tarik grew up here. It is cut in the steel.", both: "Neither of them grew up here." })[T.truth]], ["cloths", "Wet cloths on Ruta's side, and cups under a drip."], ["gloves", "Tarik can't hold his needle straight."], ["needtap", "Ruta's father has a fever. She needs the tap, and asks for the stove."], ["needstove", "Tarik's hands go blue. He needs the stove, and asks for the tap."], ["suit8", "In the suit's pockets are two lists, and they are the same."], ["bribe", T => `I took eight parts from ${TAGN[T.mind.bribe] || "one of them"}.`],
  ],
  ends: { fair: { say: "You gave each of them what they hadn't asked for." }, all: { say: "You gave the whole ship to one." }, half: { say: "You divided it, and they live by it." }, line: { say: "They scrubbed the line off the floor." } },
  after: [
    { id: "f1", runs: 0, when: e => e.end === "fair", bett: e => [e.mind.bribe ? "Eight parts from a ship with nothing in it. And a face like that on you. Somebody paid you, and you did the other thing." : "Three tags? That's all you had on you? You were gone long enough for three walls."] },
    { id: "f2", runs: 2, when: e => e.end === "fair", letter: ["Ruta (T. holds the pen, his hands are warm)", e => ["My father got up. He walked to the stove and said good morning to the wrong person, and sat there till supper.", "We've hung the racks out for your Bett. They were on the line, so nobody could say whose they were.", { ruta: "He's told me about the stamp. I knew. I'm a fair hand with paper myself. I said it was a lovely stamp.", tarik: "She's told me about the stamp. There was half a loaf on it. I'd seen it the first week.", both: "We've found out about Ferren. We're writing him a letter. We can't agree on the spelling." }[e.truth]]], gift: { parts: 14 } },
    { id: "a1", runs: 0, until: 3, when: e => e.end === "all" && e.mind.out, guest: e => 0, bett: e => (e.mind.out === "ruta" ? ["She's got her father on a door. She carried one end, and I carried the other. He weighs nothing. He told me I had cold hands, and to keep them there."] : ["He's sewn up every curtain on this tug. Nobody asked him. I find him in the night with his hands on the kettle."]) },
    { id: "a2", runs: 2, when: e => e.end === "all" && e.mind.to === "red", letter: ["Ruta", e => ["It's a good ship. It's all mine. I've put a chair on his side, and I don't sit in it.", e.truth === "tarik" ? "I'll say it to you, since I've nobody else to say it to: that stamp was glued. I think you knew. I don't know why you'd do that for me." : "There's a cup on the floor where the line was. I put it there every evening. I don't know what I think is going to happen."]], gift: { cells: 3 } },
    { id: "a3", runs: 2, when: e => e.end === "all" && e.mind.to === "blue", letter: ["Tarik", e => ["I have the stove and the tap and the suit. I can feel all ten fingers, and there's nothing I want to sew.", e.truth === "ruta" ? "The paper was false. I drew it. Every night I think: today I'll go and find her. And then there's the stove." : "I've washed the cup. It's been washed a good deal, that cup."]], gift: { cells: 3 } },
    { id: "h1", runs: 1, when: e => e.end === "half", radio: "A man, politely: \"This is the Evenhand, blue side.\" A woman, politely: \"This is the Evenhand, red side.\" Then nobody knows what to say.", bett: ["Your two on the Evenhand have built a wall. I can hear it. When she talks now, it's all echo."] },
    { id: "h2", runs: 3, when: e => e.end === "half", letter: ["Tarik", e => ["They carried her father out this morning. She had asked for a stove, and got what she asked for, and he had a fever.", "I've taken the wall down. I did it with a spoon. It gave me something to do with my hands.", "I'm not writing to blame you. I'm writing because you had the tags, and there isn't anybody else."]] },
    { id: "l1", runs: 1, when: e => e.end === "line", radio: "Two people, one microphone: \"This is the...\" \"You say it.\" \"No, you.\" \"The Evenhand!\"", bett: ["They've sent my cell racks. Both ends of the parcel are tied by a different person. It took me an hour."] },
    { id: "l2", runs: 3, when: e => e.end === "line", letter: ["The Evenhand", e => ["We've one kettle. We had words about which. It's going to be purple.", e.truth === "both" ? "We found Ferren. He's selling a tug now. She's called the Marrow, he says, one owner. We thought somebody should tell you." : "There's a paper on the wall with both our names on it. It has no stamp. Osk signed it. He signed it 'nurse'."]], gift: { parts: 12 } },
    { id: "b1", runs: 1, when: e => !!e.mind.bribe && e.mind.crossed, bett: ["Somebody rang, about eight parts. I said, what eight parts. They said: ask. Then they said never mind.", "I put eight in a sack and sent them back. Out of your side of the bin."], gift: { parts: -8 } },
    { id: "b2", runs: 3, when: e => !!e.mind.bribe && !e.mind.crossed, bett: ["Word's got round about you and that ship. Two people have asked me what you cost."], fact: ["tail.bought", true] },
  ],
});
for (const row of TAIL.tales.evenhand.after) if (row.id === "a1") row.guest = { who: e => e.mind.out || "ruta", lines: e => (e.mind.out === "ruta" ? ["He's asleep. He's really asleep, this time. It took me by surprise.", "I keep looking for the line. I walk round it, and there isn't one.", "Did he say anything? When we went? No. He wouldn't."] : ["Your cuff was coming down. I've done it. I did the other one too.", "It's warm in here. You don't know what that is, do you, you've always had it.", "She'll need to bleed the tap on cold mornings. I forgot to say. Could somebody say?"]) };

// ==================================================================================================================
// 9. HINDMOST. Somebody has walked behind you from wreck to wreck. You have seen the signs (asides "shade0".."shade2"). Here you hear them. They stop when you stop. They go when you look. So don't look.
// pup: Jib, put through small holes by a strip crew, ran off, and learns the trade by watching yours. clerk: Dallo, paid by the page to write down what leaves each wreck; has never met who reads it. widow: Senna, looking for one man among all the dead; she goes in after you because she can't be the first
// ==================================================================================================================
FOLK.jib = { name: "Jib", voice: "young", look: { h: 1.52, fat: -0.4, broad: 0.88, skin: 4, hair: [0.28, 0.2, 0.12], style: "bob", chin: "pointed", nose: "small", top: "overall", suit: [0.4, 0.34, 0.2], patch: [0.3, 0.3, 0.32], dark: [0.2, 0.19, 0.19], side: 1, knees: true, wraps: true, goggles: true, scarf: [0.5, 0.24, 0.13] } };
FOLK.dallo = { name: "Dallo", voice: "low", look: { h: 1.7, fat: 0.05, broad: 0.95, skin: 13, hair: [0.3, 0.28, 0.27], style: "monk", beard: "short", chin: "round", nose: "straight", brow: "thin", top: "coat", suit: [0.3, 0.29, 0.26], under: [0.5, 0.47, 0.4], patch: [0.26, 0.25, 0.24], dark: [0.19, 0.18, 0.18], side: -1, strap: true, goggles: true } };
FOLK.senna = { name: "Senna", voice: "woman", look: { h: 1.73, fat: -0.2, broad: 0.98, fem: true, build: 1, skin: 3, hair: [0.16, 0.12, 0.1], style: "bun", gaunt: 0.3, chin: "long", nose: "broad", brow: "thick", top: "jersey", suit: [0.22, 0.26, 0.26], patch: [0.3, 0.28, 0.24], dark: [0.18, 0.17, 0.18], side: 1, knees: true, scarf: [0.44, 0.42, 0.36], strap: true } };
const SHADE = { pup: "jib", clerk: "dallo", widow: "senna" };
// which of the three it is, for this whole game: the signs in earlier wrecks have already said so
function tailShadeOf(K = tailKept()) {
  return tailRnd(K.seed).fork("shade").pick(["pup", "clerk", "widow"]);
}
// what they say while you still have your back to them
function shadeBack(T) {
  const p = T.who("shade"), v = FOLK[SHADE[T.truth]].voice, m = T.mind, say = { // prettier-ignore
    pup: { a: ["Don't turn round. ... Please.", "You breathe through your mouth when you think. Did you know that?"], who: ["Nobody. I'm smaller than you, you don't have to do anything.", "I do what you do. You go left first, so I go left first. It works. I'm still alive."], since: ["Since the one with the bent ladder. You dropped a bandage. I've still got it, it's not used."], may: ["You'll laugh.", "... All right. Slowly."] },
    clerk: { a: ["Don't turn round. It's easier for both of us.", "You're late today. You're generally in the third room by now."], who: ["I write down what you carry out. That's all. It's a job.", "You're not the only one. You're the only one who hums."], since: ["Since your first. I had to run for that one, I hadn't got my shoes on."], may: ["It isn't done.", "But then nor is any of this. Yes. Slowly, I've got ink."] },
    widow: { a: ["Don't turn round yet.", "You always take the tools first, and then you look at the face. I've watched you do it."], who: ["I come after. When you've taken the tools, I do their hands. I put them straight.", "Somebody should."], since: ["Four ships. Five. I wait at the lock until I hear you cough, and then I know there's air."], may: ["I've got my face all wrong. I've been... well. It's dusty.", "Yes. Turn round."] },
  }[T.truth], ask = [
    ["I won't. Who are you?", "who"],
    ["How long have you been there?", "since"],
    ["May I turn round now?", "may"],
    ["(Turn round.)", "turn"],
  ];
  return [{ name: "Behind you", voice: v, at: p ? [p.x, 1.5, p.z] : [BODY.x, 1.5, BODY.z], id: "behind" }, { start: "a", nodes: {
    a: { say: say.a, run: () => T.learn("behind"), opts: ask }, who: { say: say.who, opts: ask }, since: { say: say.since, opts: ask },
    may: { say: say.may, run: () => { m.asked9 = true; m.met9 = true; T.learn("shade"); }, next: null },
    turn: { say: ["(A step back. Another. But they don't run.)"], run: () => { m.met9 = true; T.learn("shade"); }, next: null },
  } }]; // prettier-ignore
}
function shadeTalk(T) {
  const m = T.mind, end = T.ended(), go = e => () => T.end(e); // prettier-ignore
  if (end) return { start: "x", nodes: { x: { say: [{ come: "I'm coming. You go in front. I know how that goes.", keep: "Go on. Walk. I'll catch up, I always do.", off: "Yes. I heard you.", gave: { pup: "It fits. Does it look like it fits?", clerk: "Three cells. I never thought what it would cost. I should have asked four.", widow: "Leave us a bit. I'll find my own way. I've had practice." }[T.truth] }[end]], next: null } } }; // prettier-ignore
  const come = ["Come home with me. There's a bunk.", "come"], keep = ["Then go on. Only walk where I can hear you.", "keep"], off = ["Stop it. Don't follow me again.", "off"], bye = ["I'll look round some more.", null]; // prettier-ignore
  if (T.is("pup")) {
    const rig = () => (TAIL.run.rigs || []).filter(id => TAIL.rigs[id]).slice(-1)[0], ask = [["Where do you come from?", "from"], ["What do you want?", "want"], tailIf("den", ["You've kept my rubbish.", "den"]), tailFrom("thief", "Thief", ["You're good. I never heard you until the second ship.", "good"]), ["(Give them what you found on the last dead man.)", "gave", null, { need: () => !!rig() && T.know("want9") }], come, keep, off, bye]; // prettier-ignore
    return { start: m["met:shade"] ? "b" : "a", nodes: {
      a: { say: [m.asked9 ? "(Small. A scarf like Bett's, tied the way you tie yours.)" : "(Small, and ready to run. A scarf like Bett's, tied the way you tie yours.)", "You're shorter than I thought. From behind you look very tall."], opts: ask },
      b: { say: ["(They stand the way you stand.) What are we doing now?"], opts: ask },
      from: { say: ["The Saw. It's a strip crew. I was the smallest, so I went in the holes. You go in first, and if you shout, it's not safe, and if you don't shout, it's not safe either.", "I got too big for it. They hadn't noticed yet. I had."], run: () => T.learn("from9"), opts: ask },
      want: { say: ["I want to do what you do. With a line, and somebody on the other end of it.", "I've got gloves. I haven't got anything to hold."], run: () => T.learn("want9"), opts: ask },
      den: { say: ["That's not rubbish. That's a list. This is from the time you were frightened. And this is from the time you laughed at a door."], opts: ask },
      good: { say: ["You heard me on the second ship? ... I thought it was the fourth.", "What did I do wrong? No, tell me. Was it the ladder?"], run: () => T.learn("want9"), opts: ask },
      gave: { say: ["(They hold it the wrong way round. You turn it. They hold it the right way round for a long time.)", "Then I don't need to walk behind you any more.", "That's a pity, a bit. Isn't it?"], run: () => { const id = rig(), R = TAIL.run.rigs; if (id) { TAIL.rigs[id].off && callSafe("rig", TAIL.rigs[id].off); R.splice(R.lastIndexOf(id), 1); const K = tailKept(); if ((K.kept || []).includes(id)) K.kept = K.kept.filter(q => q !== id); m.gift9 = TAIL.rigs[id].name.toLowerCase(); tailRigButtons(); } T.end("gave"); }, next: null }, // prettier-ignore
      come: { say: ["On the tug? With Bett? They look so cross.", "Does one have to go in front, there, or is there a place behind?"], run: go("come"), next: null },
      keep: { say: ["You're not angry?", "I'll walk louder. I can do that. I've been doing it soft on purpose, you know, it's harder."], run: go("keep"), next: null },
      off: { say: ["Oh.", "I'll go left, then. If you always go left first, I'll be... no. I'll go right."], run: go("off"), next: null },
    } }; // prettier-ignore
  }
  if (T.is("clerk")) {
    const ask = [["Who pays you?", "who"], ["What do you write about me?", "write"], tailIf("post9", ["I've seen the tin. And the paper.", "paper"]), tailFrom("guard", "Guard", ["I know that ruling. Four lines and a margin. That's lane office paper.", "office"]), ["What do you want for the book?", "price"], come, keep, off, bye]; // prettier-ignore
    return { start: m["met:shade"] ? "b" : "a", nodes: {
      a: { say: [m.asked9 ? "(A man with a coat like a cupboard, full of pencils. He looks relieved.)" : "(A man with a coat like a cupboard, full of pencils. He holds a book in front of his chest.)", "So that's your face. I've had you down as 'tall'."], opts: ask },
      b: { say: ["Yes? I've got to have this finished by the time you're out."], opts: ask },
      who: { say: ["I put a page in a tin, and next time there are two cells in the tin. I've never seen anybody. I waited, once. Three days. Nobody came, and then I sneezed, and then there were two cells in the tin.", tailKept().tin ? "Only once it was empty. I went without that week. I'm not saying anything." : "They're good cells. I don't ask. I've got a sister."], run: () => T.learn("tin9"), opts: ask },
      write: { say: ["What you take. What you leave. Whether anybody walks out with you, that they want underlined.", `You left a tin of fish on your ${tailKept().runs > 4 ? "third" : "second"} ship. I underlined that myself.`], run: () => T.learn("write9"), opts: ask },
      paper: { say: ["You've got pages like that? On a wall? ... Those are the ones that go the other way. I've never seen one. I only see mine.", "So somebody reads them. All these years, I thought it might be nobody. I think I liked that better."], run: () => T.learn("paper9"), opts: ask },
      office: { say: ["Is it? It comes in the tin. I thought it was only cheap.", "The lane office shut before I was born. So either somebody has a lot of old paper, or you're wrong. I'd like you to be wrong."], run: () => T.learn("paper9"), opts: ask },
      price: { say: ["For the... You can't buy it. Nobody's ever wanted it.", "Three cells. That's a page and a half. I don't know what I'm saying."], opts: [["Here. Three cells.", "gave", null, { need: () => (QUEST.cells || 0) >= 3 }], ["What will you write instead?", "instead"], ["Another time.", "b"]] },
      instead: { say: ["That I lost you. That's happened. There's a word for it, I've used it twice.", "They'll send somebody else, if they mind. Somebody with quieter shoes. I'd look round now and then, if I were you."], opts: [["Here. Three cells.", "gave", null, { need: () => (QUEST.cells || 0) >= 3 }], ["Keep it.", "b"]] },
      gave: { say: ["(He tears out the last page, reads it, and puts it back.)", "It's all true, what's in there. I'd like you to know that. I never made you worse than you were."], run: () => { QUEST.cells = Math.max(0, (QUEST.cells || 0) - 3); QUEST.showCells = 4; gearGive("ledger9", 1, { quiet: true }); T.end("gave"); }, next: null }, // prettier-ignore
      come: { say: ["Is there a table? With a lamp?", "I'd have to put down that somebody walked out with you. And that it was me. I don't know how you underline yourself."], run: go("come"), next: null },
      keep: { say: ["You don't mind? People mind.", "Then I'll put you down as you'd like it. No. I'll put you down as you are. But I'll use the good pencil."], run: go("keep"), next: null },
      off: { say: ["I'll tell the tin.", "Whoever's next will be better at it. That's not a threat. It's only what I'd do, if it was my tin."], run: go("off"), next: null },
    } }; // prettier-ignore
  }
  const sees = T.know("man9"), took = m.bag9, ask = [["Who are you looking for?", "who"], ["Why don't you go in first?", "first"], tailIf("man9", ["There's a man at the end of this ship.", "man"]), tailFrom("choir", "Choir", ["Do you say something over them?", "over"]), come, keep, off, bye]; // prettier-ignore
  return { start: m["met:shade"] ? "b" : "a", nodes: {
    a: { say: [m.asked9 ? "(A woman with a wet cloth in her hand. She looks at your boots first, and then at you.)" : "(A woman with a wet cloth in her hand. She has gone white, but she stays.)", "I thought you'd be younger. You walk as if somebody were waiting for you."], opts: ask },
    b: { say: ["Yes. I'm here. I'm not going anywhere, that's the whole trouble."], opts: ask },
    who: { say: ["Aro. He did what you do. Six years ago he said, one more, a small one, back for supper.", "He's got a mended boot. Left. I did it with sail thread, it's very ugly, you'd know it at once."], run: () => T.learn("aro9"), opts: ask },
    first: { say: ["Because one day it'll be him. And I'd open the door, and I'd be the first one to see it, all alone, with a lamp.", "If you've been in, and you come out, and you're only tired, then it was somebody else."], opts: ask },
    over: { say: ["I say: there you are. And then I say what they've got on. It's not much. But it's true, and somebody's said it."], opts: ask },
    man: { say: ["(She looks at the cloth in her hand.)", "I know there is. I've been in all the rooms but one. I've been in all of them twice.", "What's on his feet?"], opts: [tailIf("aro9", ["The left one is mended. With sail thread.", "man2"]), ["Boots. I didn't look.", "b"], ["I'd rather you didn't go in.", "man3"]] },
    man2: { say: ["Is it ugly?"], opts: [["Very.", "man4"], ["It has held.", "man4"]] },
    man3: { say: ["That's an answer. Thank you. That's a kind way of saying it.", "What's on his feet?"], opts: [tailIf("aro9", ["The left one is mended. With sail thread.", "man2"]), ["I'll go and look again.", null]] },
    man4: { say: ["Then I'd like to go in. If you'd go first. You always do.", took ? "And his bag? He had a bag. ... No. Never mind. I can see you've got a bag." : "He'll have a bag with him. You can have that, he'd have... No. Let me look in it first. He may have got me something."], opts: [...(took ? [["Here. It's his.", "gave", () => { TAIL.run.got.parts = Math.max(0, inBag() - 14); m.bagback = true; }, { need: () => inBag() >= 14 }]] : []), [took ? "(Say nothing about the bag.)" : "Hold on to my sleeve.", "gave"]] }, // prettier-ignore
    gave: { say: [took && !m.bagback ? "(She looks at your bag once more, and then she takes your sleeve anyway.)" : "(She takes your sleeve. Her hand is very cold, and she does not let go of the cloth.)"], run: () => { T.end("gave"); sennaGoes(T); }, next: null },
    come: { say: ["For a night? I could wash. I could wash with somebody else's soap.", "Then we go on after that. You first."], run: go("come"), next: null },
    keep: { say: ["You'll go in, and I'll do the hands. It's a sort of trade.", "Cough when there's air. You do that so nicely."], run: go("keep"), next: null },
    off: { say: ["Yes. It must be horrible, having me there.", "I'll wait till you've gone home, then. It only means I'm further behind."], run: go("off"), next: null },
  } }; // prettier-ignore
}
// she goes in with you, to the last room
function sennaGoes(T) {
  const L = TAILT.at.man9;
  worldAfter(1.5, () => L && goTo(L, "shade", 0.35, 1.15, -Math.PI / 2, 0.9, () => {
    const p = T.who("shade"); // prettier-ignore
    T.say("shade", "There you are.", 3);
    if (p) ((p.crouchWant = 0.8), (p.dropWant = 0.5));
    worldAfter(4.5, () => T.say("shade", "You've got your brown coat on. And the boot. You kept the boot.", 5));
    worldAfter(11, () => T.say("shade", "Supper's cold.", 3));
  })); // prettier-ignore
}
// where you have been, a step at a time, so that they can walk in it
function shadeTick(dt, T, W) {
  const p = T.who("shade"), m = T.mind; // prettier-ignore
  if (!p || !W.navOk || TALK.on || TAIL.deck !== 0) return;
  const S = (TAILT.chase.shade ||= { t: 0, seen: 0, still: 0, trail: [], calm: 4, next: 0, x: BODY.x, z: BODY.z, step: 0 }), L = S.trail, d = len2(p.x - BODY.x, p.z - BODY.z); // prettier-ignore
  if (m.met9) {
    if (p.hidden) { p.hidden = false; const q = L[Math.max(0, L.length - 3)] || [BODY.x, BODY.z]; if (len2(q[0] - BODY.x, q[1] - BODY.z) > 1) personPlace(p, q[0], q[1], 0); } // prettier-ignore
    const e = T.ended(); // prettier-ignore
    if (e && once(T, "gone9") && e !== "gave") worldAfter(2.5, () => tailAboard("shade", e === "off" ? 1.5 : 1));
    if (e === "gave" && !T.is("widow") && once(T, "gone9b")) worldAfter(3, () => tailAboard("shade", 1.2));
    return;
  }
  const last = L[L.length - 1];
  if (!last || len2(last[0] - BODY.x, last[1] - BODY.z) > 0.6) (L.push([BODY.x, BODY.z]), L.length > 60 && L.shift());
  S.t += dt;
  S.still = len2(BODY.x - S.x, BODY.z - S.z) > 0.25 ? ((S.x = BODY.x), (S.z = BODY.z), 0) : S.still + dt;
  // they come in behind you once you have been in three rooms
  if (p.hidden) {
    if (S.t > 14 && L.length > 22) { const q = L.slice(0, -14).find(v => !jobInView(v[0], v[1]) && len2(v[0] - BODY.x, v[1] - BODY.z) > 6 && navOk(v[0], v[1])); if (q) (personPlace(p, q[0], q[1], 0), (p.hidden = false), once(T, "heard9") && worldAfter(0.4, () => hudTell("You stop. One step too many sounds behind you, and stops as well.", 5))); } // prettier-ignore
    return;
  }
  const ang = Math.abs(turnTo(BODY.yaw, Math.atan2(p.z - BODY.z, p.x - BODY.x))), seen = ang < 0.75 && d < 16 && useSees([BODY.x, 1.6, BODY.z], [p.x, 1.4, p.z]); // prettier-ignore
  if ((S.calm -= dt) > 0) return;
  // you looked: they are gone, back the way you came
  S.seen = seen ? S.seen + dt : Math.max(0, S.seen - dt * 2);
  if (S.seen > 0.3) {
    ((S.seen = 0), (S.calm = 5), (S.still = 0));
    m.shy = (m.shy || 0) + 1;
    const R = [...W.plan.rooms].filter(q => q.role !== "duct" && q !== TAIL.at).sort((a, b) => len2((a.x0 + a.x1) / 2 - p.x, (a.z0 + a.z1) / 2 - p.z) - len2((b.x0 + b.x1) / 2 - p.x, (b.z0 + b.z1) / 2 - p.z)); // prettier-ignore
    for (const q of R.slice(0, 5)) if (tailWalk("shade", q.id, 0, 2.3)) break;
    if (m.shy === 1) hudTell("Somebody was there. As soon as you looked, they went.", 4);
    if (m.shy === 3) hudTell("They go when you look. They come when you don't.", 4.5);
    return;
  }
  // else: as you go, some steps behind; and when you stand still, nearer
  if ((S.next -= dt) < 0 && !seen) {
    const wait = S.still > 1.2, back = wait ? 0 : 7, q = wait ? null : L[L.length - 1 - back]; // prettier-ignore
    S.next = 0.7;
    if (wait && d > 1.9) { const a = BODY.yaw + Math.PI, o = [1.5, 1.2, 1.9].flatMap(r => [0, 0.5, -0.5, 0.9, -0.9].map(k => [BODY.x + Math.cos(a + k) * r, BODY.z + Math.sin(a + k) * r])).find(v => navOk(...v)); if (o) tailWalk("shade", o[0], o[1], 1.0); } // prettier-ignore
    else if (q && d > 5.5 && navOk(...q)) tailWalk("shade", q[0], q[1], d > 10 ? 1.7 : 1.25);
  }
  if (p.v > 0.2 && d < 12 && (S.step -= dt * p.v) < 0) ((S.step = 0.72), sfx("stepSoft", [p.x, 0.1, p.z], 0.7));
  if (d < 2.4 && S.still > 2.2 && ang > 1.2) { delete SCENES.actors.shade; talkOpen(...shadeBack(T), () => personLook(p, "you")); } // prettier-ignore
}
addTale("hindmost", {
  hull: "crank", ship: "Hindmost", name: "The hindmost",
  may: K => (K.shade || 0) >= 2,
  truthOf: tailShadeOf,
  radio: "Footsteps. They stop when the recording was started, as if somebody had looked round.",
  radioBack: "Footsteps, and then a few more footsteps, from somebody lighter.",
  job: "Bett says this one went in behind you twice on the dish. A ship doesn't. Somebody's boat does.",
  truths: { pup: {}, clerk: {}, widow: {} },
  want: { rooms: [10, 14], company: ["nobody"], decks: [1, 1], not: ["leak", "burst"] },
  beats: [
    { id: "prints", room: ["way", "side", "hall"], size: [1.8, 1.4], build: (L, T) => {
      for (let i = 0; i < 4; i++) { const x = -0.6 + i * 0.4, z = 0.6 + (i % 2) * 0.24; L.box(x - 0.13, 0.001, z - 0.045, x + 0.13, 0.003, z + 0.045, [0.13, 0.11, 0.1], S0); L.box(x - (T.is("pup") ? 0.08 : 0.11) + 0.03, 0.003, z - 0.03, x + 0.1, 0.0045, z + 0.03, [0.24, 0.21, 0.18], S0); } // prettier-ignore
      L.see("prints", 0, 0.05, 0.75, "Look at the prints", { pup: "Your tread, from the ship before this one. And in each of your prints a smaller one, set down in the middle, on purpose, as you would step on stones.", clerk: "Your tread, from the ship before this one. Beside it runs another, flat shoes, with a small round hole every fourth step: a stick, or the point of a pencil when somebody rests a book on his knee.", widow: "Your tread, from the ship before this one. Beside it, a narrow one. It keeps to your heels, and at every door it stands still for a long time." }[T.truth], { use: { near: 2.2 } }); // prettier-ignore
    } },
    { id: "cups9", room: ["side", "rest", "hall"], after: "prints", size: [1.6, 1], build: (L, T) => {
      const h = L.table(0, 0.45, 1.0, 0.6); L.cup(-0.2, h, 0.4, { full: [0.24, 0.13, 0.06] }); L.cup(0.24, h, 0.4, T.mind.pour ? { full: [0.24, 0.13, 0.06] } : {}); L.handlamp(0.42, h, 0.28, { power: 1.5 }); L.stool(-0.25, 1.05);
      disc((...a) => L.box(...a), 0, 0.3, 0.07, h, h + 0.12, [0.5, 0.32, 0.2], TAIL_PLAIN);
      L.see("cups9", -0.2, h + 0.08, 0.4, "Look at the cups", "Two cups. One is full, and still warm. The other is empty, and turned towards the door you came in by.");
      L.use(0.24, h + 0.08, 0.4, () => (T.mind.pour || !T.know("cups9") ? "" : "Pour the second cup"), () => { T.mind.pour = true; sfx("cloth", null, 0.4); hudTell("You pour it, and leave it, and go and stand with your back to the door. It is the politest thing you can think of.", 5); }); // prettier-ignore
    } },
    { id: "den9", room: ["rest", "side", "heart"], after: "cups9", size: [2.2, 1.1], build: (L, T) => {
      L.cloth(-0.4, 0, 0.55, 1.2, 0.7, 0.08, [0.36, 0.3, 0.24]); L.heap(0.55, 0.4, [0.3, 0.27, 0.22], 0.8);
      L.box(-1, 0.95, 0.08, 0.9, 0.98, 0.26, WOOD, TAIL_PLAIN); const c = [[0.66, 0.6, 0.47], [0.5, 0.3, 0.2], [0.4, 0.42, 0.45], [0.6, 0.5, 0.3], [0.3, 0.4, 0.3], [0.62, 0.62, 0.66]]; for (let i = 0; i < 6; i++) L.box(-0.88 + i * 0.3, 0.98, 0.12, -0.8 + i * 0.3, 1.02 + 0.03 * (i % 3), 0.2, c[i], TAIL_PLAIN); // prettier-ignore
      L.see("den9", 0, 1.02, 0.2, "Look at the shelf", "A cap from a bottle. Half a bandage. A bent spark. It takes you a while to see what they have to do with one another. You dropped them. All of them, on different ships.", { go: () => T.learn("den") });
    } },
    { id: "sign9", room: ["side", "way", "hall"], after: "prints", size: [1.6, 0.9], build: (L, T) => {
      if (T.is("pup")) { L.box(-0.6, 0.6, 0.07, 0.6, 1.6, 0.11, [0.36, 0.3, 0.2], { wear: 0.8, solid: false }); for (let i = 0; i < 5; i++) { L.box(-0.5 + i * 0.22, 1.1, 0.11, -0.38 + i * 0.22, 1.3, 0.15, IRON, TAIL_PLAIN); if (i < 4) L.box(-0.47 + i * 0.22, 1.06, 0.13, -0.41 + i * 0.22, 1.1, 0.16, [0.62, 0.5, 0.28], TAIL_PLAIN); } L.stool(0, 0.6); } // prettier-ignore
      if (T.is("clerk")) { L.box(-0.04, 0, 0.14, 0.04, 1.1, 0.22, IRON, TAIL_PLAIN); disc((...a) => L.box(...a), 0, 0.18, 0.1, 1.1, 1.3, [0.46, 0.46, 0.44], TAIL_PLAIN); L.sheet(0.02, 1.3, 0.18, { turn: 0.5 }); L.pinned(-0.5, 1.5, 70); } // prettier-ignore
      if (T.is("widow")) { L.table(0, 0.42, 1.1, 0.5); disc((...a) => L.box(...a), -0.25, 0.42, 0.14, 0.74, 0.82, [0.5, 0.48, 0.44], TAIL_PLAIN); for (let i = 0; i < 4; i++) L.cloth(0.2, 0.74 + i * 0.02, 0.42, 0.26, 0.2, 0.02, [0.6 - i * 0.05, 0.57 - i * 0.05, 0.5 - i * 0.04]); } // prettier-ignore
      L.see(T.is("clerk") ? "post9" : "sign9", 0, 1.2, 0.25, { pup: "Look at the locks", clerk: "Look in the tin", widow: "Look at the cloths" }[T.truth], { pup: "Five locks screwed to a plank, and a stool in front of them. Four have been picked, over and over, the way you do it, and once with a hammer. The fifth is still shut.", clerk: "A tin on a post, where anybody might pass. Two cells in it, and a sheet of paper, ruled, empty. It is the paper of the pages on Bett's wall.", widow: "A bowl of water, gone grey. Clean cloths, folded. Next to them a row of small things: a ring, a button, a pin with a name. They come from dead people's hands. She has laid them out as if to give them back." }[T.truth]); // prettier-ignore
      if (T.is("clerk")) L.use(0, 1.32, 0.18, () => (tailDone("tin9") || !T.know("post9") ? "" : "Take the two cells"), () => { tailDone("tin9", true); tailGet({ cells: 2 }); }); // prettier-ignore
    } },
    { id: "man9", room: ["goal", "rest", "side", "heart"], after: "den9", size: [2.4, 1.5], build: (L, T) => {
      if (!T.is("widow")) {
        L.dead("man9", -0.5, 0.42, "sit", Math.PI / 2, T.is("pup") ? 2 : 0); L.heap(0.6, 0.45, [0.3, 0.28, 0.24], 0.8); L.handlamp(0.2, 0, 0.6, { dead: true });
        return void L.see("man9", -0.5, 0.7, 0.55, "Look at him", { pup: "A stripper, with a saw on his badge. He has been dead a week. Somebody has put a bandage on him. It is yours. It is on the wrong arm, and it came too late, but it has been tied with great care.", clerk: "A man with flat shoes and ink on his fingers. There is a book on his knee, and the last page is about somebody else, a woman, who took a kettle and cried. So there was one before this one." }[T.truth]); // prettier-ignore
      }
      L.dead("man9", -0.5, 0.42, "sit", Math.PI / 2, { h: 1.76, fat: -0.4, broad: 1, skin: 13, hair: [0.3, 0.22, 0.15], style: "short", gaunt: 1, beard: "short", top: "coat", suit: [0.36, 0.25, 0.16], patch: [0.28, 0.2, 0.14], dark: [0.2, 0.17, 0.16], side: 1 });
      L.boots(0.05, 0.6, 0, { one: true, c: [0.3, 0.2, 0.14] }); L.box(0, 0.09, 0.62, 0.1, 0.098, 0.72, [0.8, 0.76, 0.64], S0); L.box(0.02, 0.12, 0.6, 0.08, 0.128, 0.7, [0.8, 0.76, 0.64], S0);
      L.see("man9", -0.5, 0.7, 0.55, "Look at him", "A salvager, brown coat, dead for years. He had taken off his left boot, to look at it. It has been mended with sail thread, by somebody who couldn't sew. The door of this room has not been opened since. There are fresh prints up to it, and back.");
      const bag = L.mover("bag9", 0.75, 0, 0.4, b => (b(-0.2, 0, -0.13, 0.2, 0.26, 0.13, [0.4, 0.33, 0.22], S0), b(-0.14, 0.26, -0.06, 0.14, 0.3, 0.06, [0.34, 0.27, 0.18], S0), b(-0.02, 0.18, 0.13, 0.02, 0.24, 0.15, [0.6, 0.48, 0.28], TAIL_PLAIN)));
      bag.hidden = !!T.mind.bag9 && !T.mind.bagback;
      L.use(0.75, 0.28, 0.42, () => (T.mind.bag9 || T.ended() ? "" : "Take his bag"), () => { T.mind.bag9 = true; bag.hidden = true; tailGet({ parts: 14 }, true); sfx("pickup", null, 0.8); hudTell("Fourteen parts. And on top a comb, wrapped in paper, with a price on it.", 5); }); // prettier-ignore
    } },
  ],
  people: [{ id: "shade", beat: "prints", who: T => SHADE[T.truth], x: 0, z: 1.8, face: Math.PI / 2, hidden: T => !T.mind.met9 || (!!T.ended() && !(T.is("widow") && T.ended() === "gave")), talk: shadeTalk, may: T => !!T.mind.met9 }],
  tick: shadeTick,
  moved: T => Object.assign(T.mind, { shy: 0, pour: true }),
  // you went home, and never turned your head: they go on doing what they did
  leave: (T, fell) => !fell && T.mind.met9 && T.end("keep"),
  notes: [
    ["prints", T => ({ pup: "Somebody small walks in my footprints.", clerk: "Somebody in flat shoes walks beside my prints, and writes.", widow: "Somebody follows at my heels, and waits at every door." })[T.truth]], ["cups9", "Somebody has put out two cups."], ["den", "They have kept everything I dropped."], ["post9", "A tin on a post: two cells, and the paper the pages of the Count are written on."], [T => !T.know("behind") && T.mind.shy > 1, "They go when I look. They come when I stand still with my back to them."],
    ["behind", "They spoke to me from behind."], ["shade", T => ({ pup: "Jib. Ran from a strip crew, and does what I do.", clerk: "Dallo. He is paid to write down what I carry out.", widow: "Senna. She looks for one man, and lets me go in first." })[T.truth]], ["aro9", "Aro's left boot was mended with sail thread."], ["man9", T => (T.is("widow") ? "The man in the last room has a mended boot." : "There is a dead man in the last room.")], ["tin9", "He has never seen who pays him."], ["paper9", "He writes on the same paper. Somebody reads what he writes."],
  ],
  ends: { come: { say: "They walked home with you. In front, for once." }, keep: { say: "You told them to go on following you." }, off: { say: "You told them to stop." }, gave: { say: "You gave them what they were after." } },
  after: [
    { id: "c1", runs: 0, until: 3, when: e => e.end === "come", guest: { who: e => SHADE[e.truth], lines: e => ({ pup: ["I don't have to go left first here. There's only one door.", "Bett tied my scarf again. They said it was crooked. It was crooked on purpose, it was like yours.", "I shouted, before. In the winch room. Nobody was cross. I only wanted to know."], clerk: ["Thirty-nine spoons. I'm only saying.", "I wrote Bett down. They asked to see it. They said: 'dry' isn't a colour.", "I put a page in the tin that says I'm dead. It seemed fair, I'd read somewhere that it's usual."], widow: ["I've washed everything. I'm sorry, I couldn't sit. Where do the blankets go?", "When you come in I hear you cough. I still count to ten after it.", "I'll look for him again next week. I say that every day. It's rather restful."] })[e.truth] }, bett: e => ({ pup: ["That small one walks behind me. All day. I stop, they stop. I made a turn round the table, to see. We went round four times."], clerk: ["He's counted my spoons. Nobody asked him. And now I can't stop knowing it."], widow: ["She's scrubbed the wall behind the stove. The warm wall. She said good day to it, first. I hadn't told her."] })[e.truth] },
    { id: "c2", runs: 3, when: e => e.end === "come", letter: [e => FOLK[SHADE[e.truth]].name, e => ({ pup: ["I've got a line. A real one, on a boat called the Lark. Tove holds the other end.", "She says I go left first, and who taught me that. I said somebody tall.", "I shout when it isn't safe, and she pulls. That's how it goes. Did you know it goes like that?"], clerk: ["I'm in a cloth shop. I write down cloth.", "Somebody still goes to the tin. I went by to look. There was a new page in it, in a hand I didn't know. It was about a man in a cloth shop.", "They're not very good. They missed the hat."], widow: ["I went on, by myself. I opened the first door. My knees were like soup, and there was nobody behind it, only a broom.", "I opened eleven more. He was behind the twelfth.", "I was all alone, with a lamp. And I could do it after all."] })[e.truth], ], gift: { cells: 3 } }, // prettier-ignore
    { id: "k1", runs: 0, when: e => e.end === "keep", bett: ["There were two on that line today. One heavy, one light. I said nothing. I let it run a bit slower."] },
    { id: "k2", runs: 2, when: e => e.end === "keep", letter: [e => (e.truth === "clerk" ? "a page, ruled" : "a note in the lock"), e => ({ pup: ["You left a glove. I've put it in. I wore it a bit.", "At the third door there was somebody with a saw. I threw a pan down the other corridor. Did you hear it? You looked so surprised."], clerk: ["For your own use. A copy.", `Ships gone into: ${tailKept().runs}. Times carried home by the line: ${tailKept().falls}. Things put back that could have been taken: more than I'm paid to notice.`, "Hums, when frightened."], widow: ["I did the hands of the one in the narrow room. You'd put his cap back on, I saw that. I straightened it.", "That makes nineteen. None of them was him. Thank you for coughing."] })[e.truth]], gift: { parts: 7 } }, // prettier-ignore
    { id: "o1", runs: 0, when: e => e.end === "off", bett: ["Quiet on the line today. Just you. ... It's a funny thing to miss."] },
    { id: "o2", runs: 2, when: e => e.end === "off", bett: e => ({ pup: ["A strip crew's got their small one back, I hear. The one that ran. They've made a new hole for it."], clerk: ["There's a new pair of shoes behind you. I can't hear them. I only know because the dish skips a beat. The last one was worse at it. I liked him better."], widow: ["A woman's been asking at the low lights who goes in first, these days. She'll pay. She hasn't got anything, but she'll pay."] })[e.truth] },
    { id: "g1", runs: 0, when: e => e.end === "gave", bett: e => ({ pup: [`You've come home without your ${e.mind.gift9 || "tool"}. I'll not ask. ... Small hands? Good. It was made for small hands.`], clerk: ["What's that, a book? With you in it? Read me one. ... No. Stop. It's too much like you."], widow: e.mind.bag9 && !e.mind.bagback ? ["There's a comb in with these parts. With the price still on. Who was that for?"] : ["You've been crying. No you haven't. All right.", "She came by the lock, your Senna. She had him on a sled. She said good evening for the both of them."] })[e.truth] },
    { id: "g2", runs: 3, when: e => e.end === "gave", letter: [e => FOLK[SHADE[e.truth]].name, e => ({ pup: ["I've done four ships. Alone. I went in the front.", "On the last one there was somebody behind me. I could hear it. I didn't look round. I put down a cup.", "I'll let you know."], clerk: ["I told the tin I'd lost you. There were four cells in it, the next time. Not two.", "I don't know what that means. I've put them in with this. I don't want them in the house."], widow: e.mind.bag9 && !e.mind.bagback ? ["I've put him in the wall, at my sister's. It's a good wall.", "He'd bought me something, I know it. He always had something, on top, in paper.", "If anybody should ever come across it, I'd like to know what it was. Only that."] : ["He had bought me a comb. The price is still on it. Far too much, I'd have been so cross.", "I use it every morning. I've left the price on."] })[e.truth]], gift: { cells: 4 } }, // prettier-ignore
  ],
});
asThing("ledger9", { name: "Dallo's book", say: "\"Went back for the lamp. Went back again, to turn it off. Hums.\" It goes on like that, for pages.", worth: 2 }, b => (b(-0.09, 0, -0.06, 0.09, 0.03, 0.06, [0.24, 0.28, 0.24], { kind: "cloth" }), b(-0.085, 0.004, -0.055, 0.094, 0.026, 0.055, [0.7, 0.66, 0.54], { kind: "cloth" }), b(-0.03, 0.03, 0.062, 0.07, 0.036, 0.068, [0.6, 0.42, 0.2])));

// ==================================================================================================================
// 10. THE SAME DOOR. A wreck you have been in: the same rooms, the doors as you left them, the boxes as empty as you made them. Somebody came after you, and found it like that. (Which wreck: tailKept().past, see tailPastKeep below)
// nest: Sefa and her mother live here now, because a door stood open, and think that somebody meant it. owner: Ugo had hidden what you took. He sits by the empty box. mate: Katsa comes for the dead man whose tools you wear
// ==================================================================================================================
FOLK.sefa = { name: "Sefa", voice: "young", look: { h: 1.64, fat: -0.3, broad: 0.93, fem: true, build: 0, skin: 13, hair: [0.12, 0.09, 0.08], style: "long", chin: "round", nose: "small", brow: "thick", top: "jersey", suit: [0.46, 0.36, 0.2], patch: [0.34, 0.28, 0.2], dark: [0.2, 0.18, 0.18], side: 1, knees: true, wraps: true } };
FOLK.ugo = { name: "Ugo", voice: "old", look: { h: 1.68, fat: 0.35, broad: 1.02, skin: 3, hair: [0.7, 0.68, 0.64], style: "bald", beard: "short", old: true, chin: "round", nose: "broad", brow: "thick", top: "overall", suit: [0.26, 0.3, 0.34], patch: [0.36, 0.3, 0.2], dark: [0.2, 0.19, 0.2], side: -1, knees: true, tools: true } };
FOLK.katsa = { name: "Katsa", voice: "deep", look: { h: 1.76, fat: 0.05, broad: 1.08, fem: true, build: 2, skin: 12, hair: [0.4, 0.38, 0.36], style: "buzz", chin: "square", nose: "broken", brow: "thick", top: "vest", suit: [0.3, 0.22, 0.16], under: [0.36, 0.38, 0.36], patch: [0.22, 0.2, 0.2], dark: [0.18, 0.17, 0.18], side: 1, strap: true, tools: true, knees: true, glove: "open" } };
const pastOf = T => T.run.past || { loot: 0, kit: "", doors: 0, parts: 6, forced: 0 };
const owes = T => clamp(pastOf(T).parts || 6, 6, 14);
function againTalk(T) {
  const m = T.mind, P = pastOf(T), n = owes(T), end = T.ended(); // prettier-ignore
  if (T.is("nest")) {
    const ask = [["How did you find this place?", "found"], ["Who do you think left it open?", "who"], tailIf("sill", ["That chalk by the door. What is it?", "chalk"]), ["Is it warm enough?", "warm"], ["It was me. I forgot to shut it.", "me", null, { need: () => m.hope }], [`(Put ${n} parts on the table.)`, "gave", null, { need: () => canPay(n) }], ["Whoever it was, they'd be glad.", "glad", null, { need: () => m.hope }], ["There's a tug. It has a stove.", "tug"], ["Good night.", null]]; // prettier-ignore
    if (end) return { start: "x", nodes: { x: { say: [{ gave: "She's put them in a row. She says they're too good to use. I'll wait till she's asleep.", said: "I've shut it. The door. It shuts very easily, I'd never tried.", hid: "Good night. If you see them, tell them we've got a kettle." }[end]], next: null } } }; // prettier-ignore
    return { start: m["met:late"] ? "b" : "a", nodes: {
      a: { say: ["Sh. My mother's asleep. She's behind there. ... You came in by the door?", "Of course by the door. Everybody can. That's what's so wonderful about it."], run: () => T.learn("late"), opts: ask },
      b: { say: [T.back && once(T, "aback") ? "You've been away. I kept saying: somebody comes by here. They don't stay. But they come by." : "Low, please. What is it?"], opts: ask },
      found: { say: ["We were in a boat with eleven others, and then we weren't. Every hull we knocked at was shut. Six. Seven. My mother said: the next one, and then I'm going to sit down.", "And then there was this one. And it was open."], run: () => (m.hope = true), opts: ask },
      who: { say: ["Somebody who thought: there'll be people. They'll be tired.", P.loot ? "They took out everything that was heavy, and left the boxes for us to keep things in. Who thinks of that?" : "They didn't take a thing. It was all still in the boxes. Who does that?"], run: () => ((m.hope = true), T.learn("hope")), opts: ask },
      chalk: { say: ["My mother makes it, every evening. One for each day that nobody has shut the door.", "She says thank you to it. She's quite sensible otherwise."], run: () => (m.hope = true), opts: ask },
      warm: { say: ["In this room. We don't go in the others much. There are so many, and somebody has been in all of them."], opts: ask },
      me: { say: ["You... forgot.", "(She looks at the door, and at the marks beside it.)", "Don't tell her. Please. You can say it to me, I'm young. But don't tell her."], run: () => T.end("said"), next: null },
      glad: { say: ["Do you think so? I'd like to have said it to them.", "She says that if you've been thanked for something, you sleep better, even if you're somewhere else, and even if you don't know. Is that so? Do you sleep?"], run: () => T.end("hid"), next: null },
      gave: { say: ["What's this? We can't... For what?", "(You say it was in the wrong place. She counts them, and gives you one back, to be polite.)"], run: () => { pay(n); T.end("gave"); }, next: null },
      tug: { say: ["That's kind. Ask me again when she's rested. She's sat down now. I don't think I could get her up for a stove."], run: () => (m.tug = true), opts: ask },
    } }; // prettier-ignore
  }
  if (T.is("owner")) {
    const ask = [["What was in it?", "what"], ["Who took it, do you think?", "who"], ["Why did you leave it here?", "why"], tailIf("box", ["That box was open when I... It's open.", "slip"]), ["It was me.", "me", null, { need: () => T.know("what10") }], ["I hope you find them.", "hope", null, { need: () => T.know("what10") }], ["Good evening to you.", null]]; // prettier-ignore
    if (end) return { start: "x", nodes: { x: { say: [{ gave: "Go on. I've a boat to finish. I'd forgotten how that sounds.", said: "You've said it. I'd made up quite a speech, and you've gone and said it first.", hid: "I'll sit a bit longer. They come back, you know. They can't help it." }[end]], next: null } } }; // prettier-ignore
    return { start: m["met:late"] ? "b" : "a", nodes: {
      a: { say: ["Ah. Come in, come in. Don't mind the box, there's nothing in it.", "That's rather the point of the box, just now."], run: () => T.learn("late"), opts: ask },
      b: { say: ["Still here. I've got all the time there is. That was in the box as well, you might say."], opts: ask },
      what: { say: [`${n} parts. Not good ones. Eleven years of them. One out of every pay, and then I'd walk out here, and put it in, and walk home.`, "It was going to be a boat. A small one. With a seat for a person who isn't here any more either. So there was no hurry, really."], run: () => T.learn("what10"), opts: ask },
      who: { say: ["Somebody quick. No mess. They shut the lid again and then they opened it, as if they'd thought better of it.", "I'm not angry. I was angry for about a week. I'd only like to see what sort of face it is."], opts: ask },
      why: { say: ["Who'd look on a dead ship? ... Yes. I hear it too, when I say it.", "I'm an old man. When I was young nobody went into these."], opts: ask },
      slip: { say: ["It's open, yes.", "(He looks at you for a while, quite friendly.)", "You were going to say something else, I think."], run: () => T.learn("what10?"), opts: ask },
      me: { say: ["Yes.", "I thought so when you ducked. There's a pipe by that door, everybody hits it, the first time."], opts: [[`Here. ${n} parts.`, "gave", null, { need: () => canPay(n) }], ["I haven't got them any more.", "said"], ["I thought nobody was left.", "said"]] },
      said: { say: ["No. Well. That's how things go into other things.", "What did they go into? ... A tug? Is it a good tug? Does she run well?", "Then some of my boat is going somewhere. That's not nothing. It's not a boat."], run: () => T.end("said"), next: null },
      gave: { say: ["(He puts them in, one by one. He knows them. He turns one round.)", "That's them. That's not even all the same ones, is it. You've given me better ones. Don't think I don't see it."], run: () => { pay(n); T.end("gave"); }, next: null },
      hope: { say: ["So do I. I've brought two cups.", "Mind the pipe. ... You knew about the pipe."], run: () => T.end("hid"), next: null },
    } }; // prettier-ignore
  }
  const R = TAIL.rigs[P.kit] || { name: "Tool" }, has = () => (tailKept().kept || []).includes(P.kit) || (TAIL.run.rigs || []).includes(P.kit), nm = R.name.toLowerCase(), ask = [["Who was he?", "who"], ["What are you looking for?", "look"], tailIf("man10", ["Somebody has laid him straight.", "straight"]), ["I took his tools.", "me", null, { need: () => T.know("look10") }], ["I never saw any tools.", "lie", null, { need: () => T.know("look10") }], ["I'm sorry.", null]]; // prettier-ignore
  if (end) return { start: "x", nodes: { x: { say: [{ gave: "It's still got his thumb worn in it. Look. That's where the thumb went.", said: "I've heard you. I'm still listening to it.", hid: "Then it was somebody else. There are plenty of them about." }[end]], next: null } } }; // prettier-ignore
  return { start: m["met:late"] ? "b" : "a", nodes: {
    a: { say: ["Slowly. ... You're a salvager. Good. So am I. So was he.", "Did you know there's a man in here? I expect you did. You all walk round him."], run: () => T.learn("late"), opts: ask },
    b: { say: ["Hm."], opts: ask },
    who: { say: ["Lenn. We worked one line, nineteen years. I held it, he went in. That day I had a tooth out, so he went alone. He said, it's only a small one.", "I've still got the hole. I put my tongue in it, and I think: that's what it cost."], opts: ask },
    look: { say: [`His ${nm}. He made it himself, more or less. He was never without it. He ate with it next to the plate.`, "He's here, and it isn't. So somebody bent over him, and thought: that'll do nicely."], run: () => T.learn("look10"), opts: ask },
    straight: { say: ["That was me. He was sitting. He sat there as if he was waiting for me to come and say it: you should have waited for the tooth."], opts: ask },
    me: { say: ["(She says nothing. She's bigger than you thought.)", "Did you look at him? When you did it?"], opts: [["Yes. I did.", "me2"], ["Not for long.", "me2"]] },
    me2: { say: ["Hm. ... And does it work? The " + nm + "? Does it stick, if you hold it too far up?"], opts: [[`It's yours. Here. The ${nm}.`, "gave", null, { need: has }], [`I haven't got it any more. Take ${n} parts.`, "gave2", null, { need: () => !has() && canPay(n) }], ["It works. It got me out, more than once.", "said"]] },
    said: { say: ["Then it's doing what it's for.", "He'd have said that. I'd have hit you. So we'd have come out about there."], run: () => T.end("said"), next: null },
    gave: { say: ["(She holds it the way he must have held it, further down than you do.)", "You've oiled it. ... Well. Go on. Before I say something nice."], run: () => { const K = tailKept(), run = TAIL.run; for (const L of [K.kept, run.rigs]) if (L && L.includes(P.kit)) { if (L === run.rigs && TAIL.rigs[P.kit].off) callSafe("rig", TAIL.rigs[P.kit].off); L.splice(L.indexOf(P.kit), 1); } tailRigButtons(); m.rig10 = true; T.end("gave"); }, next: null }, // prettier-ignore
    gave2: { say: ["I don't want parts for him.", "... Give them here. There's his mother."], run: () => { pay(n); T.end("gave"); }, next: null },
    lie: { say: ["No.", `(She looks at your belt, and at your hands, and at your belt.) No, you'd have said.`], run: () => T.end("hid"), next: null },
  } }; // prettier-ignore
}
const LATE = { nest: "sefa", owner: "ugo", mate: "katsa" };
addTale("again", {
  hull: "", ship: "", name: "The same door",
  may: K => !!K.past && K.runs > K.past.at,
  radio: "You know this one. There is a hiss, and a door, twice. It sounds the way it did, only now somebody has a kettle on.",
  radioBack: "The same hiss, the same door. Whoever it is has moved a chair.",
  job: "You've been in her. Bett is sure of it. The dish says she's warmer than she was.",
  truths: { nest: {}, owner: {}, mate: {} },
  truthOf: K => { const s = (K.past && K.past.sum) || {}, L = ["nest", ...(s.loot ? ["owner"] : []), ...(s.kit ? ["mate"] : [])]; return tailRnd(K.seed + 77).pick(L); }, // (only what you really did can come back to you) // prettier-ignore
  want: { rooms: [9, 13], company: ["nobody"], decks: [1, 1] },
  make: (seed, wish) => tailPastRun(seed, wish),
  beats: [
    { id: "sill", room: ["way", "side", "hall"], size: [1.3, 0.6], build: (L, T) => {
      const P = pastOf(T); // prettier-ignore
      if (T.is("nest")) { L.tally(-0.5, 1.35, 34, 5, { cross: true, per: 3, c: CHALK }); L.box(-0.2, 0, 0.12, 0.05, 0.06, 0.22, WOOD, TAIL_PLAIN); L.boots(0.35, 0.3, 0, { c: [0.36, 0.26, 0.16] }); }
      else if (T.is("owner")) { L.boots(-0.2, 0.32, 0, { c: [0.26, 0.24, 0.24] }); L.box(0.25, 0, 0.1, 0.29, 1.1, 0.14, WOOD, TAIL_PLAIN); L.box(0.18, 1.1, 0.09, 0.36, 1.14, 0.15, WOOD, TAIL_PLAIN); }
      else { L.coil(0.1, 0, 0.35, 0.2); L.box(-0.4, 0, 0.15, -0.1, 0.3, 0.4, [0.3, 0.26, 0.2], TAIL_PLAIN); L.box(-0.36, 0.3, 0.2, -0.14, 0.34, 0.24, RIM, TAIL_PLAIN); }
      const you = P.forced ? "You know this corridor. You broke a lock here, and the bits are still on the floor. " : P.doors ? "You know this corridor. The doors stand as you left them. " : "You know this corridor. "; // prettier-ignore
      L.see("sill", 0, 0.9, 0.2, "Look at what is new here", you + { nest: "What's new is the chalk by the door: a mark a day, thirty-four of them. And a wedge, so that it can't fall shut. And two pairs of boots' worth of dust, going in.", owner: "What's new is a walking stick against the wall, and somebody's good boots next to it. He has gone in on his socks.", mate: "What's new is a coil of line, tied off properly, running in ahead of you, and a toolbox with two names on it. One of them has been scratched out, and written in again." }[T.truth], { use: { near: 2.3 } }); // prettier-ignore
    } },
    { id: "box", room: ["side", "rest", "way", "hall"], size: [1.5, 0.9], build: (L, T) => {
      const P = pastOf(T); // prettier-ignore
      L.chest(-0.25, 0.36, 0.62, 0.42, 0.34, true, [0.27, 0.29, 0.31]);
      if (T.is("nest")) { L.cloth(-0.25, 0.04, 0.36, 0.5, 0.3, 0.16, [0.5, 0.4, 0.26]); L.doll(-0.3, 0.2, 0.36); } // prettier-ignore
      if (T.is("owner")) (L.stool(0.42, 0.5), L.cup(0.5, 0, 0.75, { full: [0.24, 0.13, 0.06] }), L.cup(0.32, 0, 0.78, { over: true }));
      L.see("box", -0.25, 0.3, 0.4, P.loot ? "Look in the box you emptied" : "Look in the box", { nest: "Clothes, folded, and an old doll with one eye on top. Somebody has moved in, as far as a box can be moved into.", owner: "Empty. It has been dusted, inside as well. There is a stool in front of it, and two cups. One of them has been drunk from, and the other is waiting.", mate: P.loot ? "Empty, as you left it. Somebody has been through it after you, and turned it over, and set it down again." : "Turned over, and set down again. Whoever did it was looking for one thing." }[T.truth]); // prettier-ignore
    } },
    { id: "man10", room: ["side", "rest", "hall"], size: [1.9, 1.2], build: (L, T) => {
      const P = pastOf(T); // prettier-ignore
      if (T.is("mate")) { L.box(-0.85, 0, 0.12, 0.85, 0.02, 0.62, [0.34, 0.3, 0.24], S0); for (const [x0, x1, y, w] of [[-0.82, -0.62, 0.18, 0.09], [-0.62, -0.16, 0.2, 0.22], [-0.18, 0.32, 0.17, 0.19], [0.3, 0.66, 0.13, 0.16]]) L.box(x0, 0.02, 0.37 - w, x1, y, 0.37 + w, [0.3, 0.24, 0.18], S0); L.box(-0.3, 0.19, 0.3, 0.1, 0.22, 0.44, [0.6, 0.55, 0.42], S0); L.handlamp(0.8, 0, 0.75, { power: 1.4 }); } // prettier-ignore
      else { L.box(-0.5, 0.001, 0.15, 0.1, 0.003, 0.7, [0.16, 0.14, 0.13], S0); L.box(0.3, 0, 0.25, 0.6, 0.1, 0.5, [0.36, 0.25, 0.15], S0); L.sprout(0.7, 0, 0.3, T.is("nest") ? 1 : 0.5); }
      L.see("man10", 0, 0.3, 0.4, "Look round", { mate: "He sat against the wall, when you were here. Now he lies on a clean board under a good coat, and his roll of tools lies on his chest, tied shut. There is a dent in it, where one thing is missing.", nest: P.kit ? "There was a dead man here. You bent over him. Somebody has put him somewhere better since, and set a plant in the place." : "Somebody has swept here, and set a plant down where there was only floor.", owner: P.kit ? "There was a dead man here. He has been taken away. There's a tidy square in the dust, and the tools that you left are wrapped up again, with a label: somebody's." : "Somebody has swept a square of this floor, and got tired." }[T.truth]); // prettier-ignore
    } },
    { id: "late", room: ["goal", "rest", "hall", "side", "heart"], who: true, size: [2.4, 1.5], build: (L, T) => {
      const h = 0.74; // prettier-ignore
      if (T.is("nest")) { L.bunk(-0.35, 0.44, "slept", [0.46, 0.36, 0.22], 1.7); L.box(-1.15, 0.5, 0.86, 0.5, 1.7, 0.88, [0.42, 0.34, 0.26], S0); L.box(-1.2, 1.7, 0.85, 0.55, 1.73, 0.89, WOOD, TAIL_PLAIN); L.handlamp(0.85, 0, 0.4); L.cup(0.7, 0, 0.6, { full: [0.24, 0.13, 0.06] }); } // prettier-ignore
      if (T.is("owner")) { L.table(-0.4, 0.45, 1.3, 0.6); L.sheet(-0.5, h, 0.42); L.sheet(-0.2, h, 0.45, { turn: 0.4 }); L.toyship(-0.8, h, 0.4); L.toyship(0.1, h, 0.4, [0.3, 0.36, 0.42]); L.handlamp(0.75, 0, 0.35); L.stool(-0.1, 1.05); } // prettier-ignore
      if (T.is("mate")) { L.table(-0.45, 0.45, 1.2, 0.6); L.cup(-0.7, h, 0.4, { full: [0.24, 0.13, 0.06] }); L.cup(-0.2, h, 0.4, { full: [0.24, 0.13, 0.06] }); L.coil(0.7, 0, 0.4, 0.18); L.handlamp(0.1, h, 0.35); } // prettier-ignore
      L.see("late10", -0.45, T.is("nest") ? 1.2 : h + 0.04, T.is("nest") ? 0.92 : 0.45, { nest: "Listen at the curtain", owner: "Look at the drawings", mate: "Look at the table" }[T.truth], { nest: "Somebody breathes behind it, slow and deep, like a person who has not slept behind an open door for a long time, and has decided to.", owner: "A boat, drawn from the side, from above, from in front. Nine metres. Two seats. On the last sheet only one seat has been inked in.", mate: "Two cups. Both full, both cold. She poured one for him, and then didn't know what to do with it." }[T.truth]); // prettier-ignore
    } },
  ],
  people: [{ id: "late", beat: "late", who: T => LATE[T.truth], x: 0.65, z: 1.25, face: Math.PI / 2, talk: againTalk }],
  notes: [
    [T => true, T => `I have been on the ${T.run.ship} before.`], ["sill", T => ({ nest: "Somebody has put a wedge in the door I left open, and counts the days.", owner: "An old man has gone in on his socks.", mate: "A salvager's line runs in ahead of me." })[T.truth]], ["box", T => ({ nest: "They keep clothes in the box now.", owner: "Somebody sits in front of the empty box.", mate: "Somebody has been through the box, looking for one thing." })[T.truth]], [T => T.know("man10") && T.is("mate"), "The dead salvager has been laid out. One tool is missing."],
    ["late", T => ({ nest: "Sefa and her mother live here. They think somebody left the door open for them.", owner: "Ugo had been filling that box for eleven years.", mate: "Katsa held the line for the dead man." })[T.truth]], ["what10", T => `It was ${owes(T)} parts, for a boat.`], ["look10", T => `She is looking for his ${(TAIL.rigs[pastOf(T).kit] || { name: "tool" }).name.toLowerCase()}.`],
  ],
  ends: { gave: { say: "You gave it back." }, said: { say: "You said that it was you." }, hid: { say: "You let them think it was somebody else." } },
  after: [
    { id: "g1", runs: 0, when: e => e.end === "gave", bett: e => ({ nest: ["The bin's lighter. ... Curtains? You bought two people curtains?", "No, I'm not saying anything. I'm looking at the bin."], owner: ["You've paid back a man for a box. I've been in this trade for forty years, and I didn't know you could do that."], mate: ["You've come back with one tool less, and you're walking straighter. I wouldn't have thought it weighed that much."] })[e.truth] },
    { id: "g2", runs: 3, when: e => e.end === "gave", letter: [e => FOLK[LATE[e.truth]].name, e => ({ nest: ["We've got neighbours. They knocked. We didn't have to open, it was open.", "My mother has stopped with the chalk. She says that after a hundred it's just a door.", "One of your parts is in the stove, and two are in the tap. The rest she's still looking at."], owner: ["She floats. She pulls to the right, and there's a leak in the seat that isn't there.", "I went round your tug in her, the other night. You were asleep. I tapped on the hull. It's a thing people do with boats."], mate: ["I went in. Myself. I've got nobody on the line, so I tied it to the door.", "The tool sticks if you hold it too far up. I'd forgotten that. I laughed out loud, in there.", "I found this next to a kettle. You'll know what to do with it."] })[e.truth]], gift: { cells: 5 } }, // prettier-ignore
    { id: "s1", runs: 0, when: e => e.end === "said", bett: e => ({ nest: ["You told her? That it was only a door? ... No. I'd have told her. And I'd have been sorry the whole way home, like you."], owner: ["He knew. They always know. My mother used to leave the tin open, just to see whether I'd say it."], mate: ["You said it to her face? And you've still got a face. She must have liked him very much."] })[e.truth] },
    { id: "s2", runs: 2, when: e => e.end === "said", letter: [e => FOLK[LATE[e.truth]].name, e => ({ nest: ["I told her after all. That you forgot.", "She said: of course they forgot. If you do it on purpose, you stand there and wait for somebody to say thank you.", "She's put the wedge back."], owner: ["I've started again. One part. I've put it in the same box. I leave it open now, so nobody has to break anything.", "If you're passing, you might put one in. Or take it out. I'd like to know which."], mate: ["I've been thinking about what you said. That it got you out.", "I'd like a list. Which ships, and what of. He always asked me that, at night: well, what did it do today?"] })[e.truth]] },
    { id: "h1", runs: 0, when: e => e.end === "hid", bett: e => ({ nest: ["So there's somebody out there who says thank you to a door. Well. There's worse things to be."], owner: ["An old man asked me on the radio if I knew who'd been in that hull. I said I'd ask. I'm asking."], mate: ["There was a woman on the dish. She said nothing. I heard her listening to the way your tug runs."] })[e.truth] },
    { id: "h2", runs: 3, when: e => e.end === "hid", bett: e => ({ nest: ["She's got the whole family in there now, that Sefa. They've called the door something. They've got a day for it."], owner: ["That old man sits by his box still. He's got two cups, they say. He's had visitors, by the way, since: he offers them one, and he watches their hands."], mate: ["Katsa's telling it round the low lights: whoever wears that thing is a thief. She describes it very well. I'd wear it under my coat."] })[e.truth], fact: ["tail.hid", true] },
  ],
});

// ---------- the wreck you have been in: kept when you come home from one without a tale, if you did anything there at all ----------
// what you did there, in numbers
function tailPastSum(run) {
  const D = run.done || {}, k = Object.keys(D).filter(q => D[q]); // prettier-ignore
  const kit = k.find(q => q.startsWith("kit:"));
  return { loot: k.filter(q => q.startsWith("loot:")).length, kit: kit && TAIL.rigs[D[kit]] ? D[kit] : "", doors: k.filter(q => q.startsWith("open:")).length, forced: D.forced || 0, parts: (run.got || {}).parts || 0 };
}
function tailPastKeep(run) {
  const K = tailKept(), s = tailPastSum(run); // prettier-ignore
  if ((run.tale && !tailKnotOf(run)) || K.tales.again || run.decks.length > 1 || !(s.loot || s.kit || s.doors)) return;
  if (K.past && K.past.sum.loot + (K.past.sum.kit ? 2 : 0) >= s.loot + (s.kit ? 2 : 0)) return; // (the one where you did most)
  K.past = { at: K.past ? K.past.at : K.runs, hull: run.hull, ship: run.ship, sum: s, run: JSON.parse(JSON.stringify({ ...run, know: {}, mind: {}, got: null, carry: null, rigs: [], charge: {} })) };
}
// the same rooms, with what is new put into them. Without a wreck to go back to: any ship, and we say that you did this and that there
function tailPastRun(seed, wish) {
  const K = tailKept(), P = K.past; // prettier-ignore
  let run;
  if (P) run = JSON.parse(JSON.stringify(P.run));
  else {
    run = tailRunMake(seed, { ...wish, tale: null, truth: null, hull: wish.hull || "hauler", decks: 1, company: "nobody" });
    for (const q of run.decks[0].rooms) for (const p of q.put) if (p.what === "kit") (Object.assign(p, { id: "kit0", data: { rigs: ["ear", "felt"], look: 0, pose: "sit" } }), (run.done["kit:kit0"] = "ear")); // prettier-ignore
  }
  Object.assign(run, { seed: P ? P.run.seed : seed, tale: "again", truth: wish.truth || (K.tales.again || {}).truth || TAIL.tales.again.truthOf(K), company: "nobody", past: P ? P.sum : { loot: 1, kit: "ear", doors: 2, forced: 0, parts: 8 }, end: undefined, been: false, back: 0, filled: false, troubles: [...(wish.troubles || [])] });
  const D = run.decks[0], r = tailRnd(run.seed).fork("again"), at = {}; // prettier-ignore
  D.took = {};
  // (its foes have gone; the dead salvager and one box give up their place to what became of them)
  for (const q of D.rooms) q.put = q.put.filter(p => p.what !== "foe" && p.what !== "folk" && p.what !== "beat");
  const drop = (test, keep) => { for (const q of D.rooms) { const p = q.put.find(test); if (p) { q.put.splice(q.put.indexOf(p), 1); return q; } } return null; }; // prettier-ignore
  const where = { box: drop(p => p.what === "loot" && run.done["loot:" + p.id]) || drop(p => p.what === "loot"), man10: drop(p => p.what === "kit" && run.done["kit:" + p.id]) }; // prettier-ignore
  for (const q of D.rooms) for (const p of q.put) if (p.held) (D.took[q.id] ||= []).push([...p.held, null, 0, 0]);
  const top = Math.max(...D.rooms.map(q => q.dist));
  for (const b of TAIL.tales.again.beats) {
    const L = D.rooms.filter(q => !["duct", "entry"].includes(q.role) && !at[q.id]), want = b.id === "sill" ? 0.15 : b.id === "late" ? 1 : 0.55, list = [...(where[b.id] ? [where[b.id]] : []), ...L.sort((p, q) => Math.abs(p.dist / top - want) - Math.abs(q.dist / top - want))]; // prettier-ignore
    let put = null;
    for (const loose of [0, 1]) for (const q of list) if (!put) { if (loose) D.took[q.id] = []; const place = tailBig(q, b.size[0] + 0.2, b.size[1] + 0.2, false, D, true, r); if (place) ((put = { what: "beat", id: b.id, need: b.size, place, ...(b.who && { who: true }) }), loose && (q.put = q.put.filter(p => p.what === "beat" || p.what === "key" || p.what === "cut")), q.put.push(put), (at[q.id] = 1)); } // prettier-ignore
  }
  delete D.took;
  return run;
}
}

// ==================================================================================================================
// BETWEEN THE RUNS: what Bett says, what hangs on the tug, and whom you meet again
// ==================================================================================================================
// Bett has one new thing for each time you come home. [id, when(K, L, D), lines, asks]. K: what is kept between runs. L: the last run. D: what you did in it (tailPastSum).
// The first list is about what you did; one of the second comes when nothing in the first fits. None is ever said twice. asks: [your answer, key, what they say to it]; K.said[id] remembers the key
const TAIL_BETT = [
  ["fell2", (K, L) => L.fell && K.falls >= 2, ["I've moved your bunk nearer the winch. It's only practical."]],
  ["fell4", (K, L) => L.fell && K.falls >= 4, ["There's a groove in the drum now, where the line always stops with you on it. It fits you. I don't like that it fits you."]],
  ["airlow", (K, L) => L.air < 0.12 && !L.fell, ["You had about thirty breaths left in that bottle. I listen, you know. I breathe along, and then I get dizzy.", "Come home at sixty. For my head."]],
  ["killed", (K, L) => L.killed > 0, ["That on your sleeve. That's not oil.", "I'm not asking. There's another soap for that, it's under the good soap."], [["They came at me.", "had", ["They will have. They had someone holding a line too, that's all. ... Cold water, not hot. Hot sets it."]], ["Ask me.", "ask", ["How many? No. ... Were they somebody's? No. I can't do it, I'm no good at it. Sit down, I'll do your sleeve."]]]],
  ["killed5", (K, L) => L.killed > 0 && K.deeds.killed >= 6, ["The strip crews have started leaving a cup of something at the lock of every ship they've finished with. For whoever comes. They think it's the ship that does it.", "I haven't told them it's you. I drank one. It's not bad."]],
  ["clean", K => K.runs >= 6 && !K.deeds.killed, [K => `${K.runs} ships, and never a stain on that coat. I'd have thrown something at somebody by now.`, "I did, once. A tin. I still see his face. He was only surprised."]],
  ["past", (K, L) => L.company === "strippers" && !L.killed && !L.fell, ["There were cutters in there, and I didn't hear a shot. You went round them?", "I sat here with my hands on the brake the whole time. Look, they've stayed like that."]],
  ["forced", (K, L, D) => D.forced > 0, ["You forced a door in there. I get it down the line, it goes 'tk'.", "The last one who worked with me never forced one. He'd stand in front of it and be sad until I sent the torch over."]],
  ["kit", (K, L, D) => !!D.kit, [(K, L, D) => `That ${TAIL.rigs[D.kit].name.toLowerCase()} was on somebody.`, "Was he sitting down?"], [["Yes. Against the wall.", "sat", ["Good. Then he had a minute."]], ["No.", "lay", ["Hm. ... You could have said yes."]], ["I didn't look.", "not", ["Look, next time. I can't, from here."]]]],
  ["kits", K => K.deeds.kits >= 4, ["Do you ever think what they'd take, off you? I've had a look, while you slept.", "The boots. I'm sorry. It'd be the boots."]],
  ["heavy", (K, L) => L.parts >= 22, [(K, L) => `${L.parts} parts. I had to count it twice, and then I went and looked at the wall for a bit.`, "My mother's best was nineteen. I've said it out loud now. She'll have heard, she's right there."]],
  ["nothing", (K, L) => !L.fell && !L.parts && !L.cells && !L.end, ["All that air, and an empty bag. You went for a walk. I'm not cross.", "What was in there, then?"], [["Rooms.", "rooms", ["Rooms. Well. Somebody has to look at them."]], ["Nothing worth taking.", "none", ["You didn't take it. That's not the same. ... I'll shut up. I'll put the kettle on."]]]],
  ["guests", K => (K.guests || []).filter(Boolean).length >= 2, ["Four at breakfast. I own three bowls.", "I ate out of the lid. It's a perfectly good lid. I'm only saying that I noticed."]],
  ["shelf3", K => (K.home || []).length >= 3, ["There used to be fuses on that shelf. Now there's all this. None of it does anything.", "I dusted it. I don't know why I'm telling you."]],
  ["shelf8", K => (K.home || []).length >= 8, ["A man came by to buy fuses, and he stood in front of your shelf for an hour. He bought no fuses. He asked how much for the whole wall.", "I told him it was load-bearing."]],
  ["marrow2", K => (K.marrow || []).length >= 2, ["She doesn't rattle in the turns any more. I lay awake. I got up and loosened something."]],
  ["marrow4", K => (K.marrow || []).length >= 4, ["There's nothing left to mend on her. I went round with the spanner this morning and only touched things.", "What do people do, when it's done?"], [["They sit down.", "sit", ["Hm. ... How long for?"]], ["They break something.", "break", ["Good. I thought I was the only one. It was the tap, if you're wondering what that noise was."]]]],
  ["deed", K => !!K.deed && K.runs > K.deed.run, [K => `You bought the ${K.deed.ship}? With a paper? From a man?`, "We pull those for nothing. We've got nine hundred of them behind us, and now one of them is yours. I've written your name on the chart. It's a very small name."]],
  ["hauler", (K, L) => L.hull === "hauler", ["I like the haulers. You always find a shoe. On every one of them. I've never found a pair."]],
  ["crank", (K, L) => L.hull === "crank", ["You smell of grease and feet. That's a crank ship. My aunt walked a wheel for thirty years. When she sat down, her legs went on."]],
  ["choir", (K, L) => L.hull === "choir", ["Did you say anything out loud, in the choir ship? ... I always do. One word. Then I wait until it's stopped, and it takes so long that I'm sorry I said that one."], [["What word?", "word", ["'Kettle'. I was nervous."]], ["I kept quiet.", "quiet", ["They've had plenty of that. But it's polite."]]]],
  ["green", (K, L) => L.hull === "green", ["Something green is stuck to your boot. No, leave it. Leave it on the mat.", "It's still there tomorrow, we'll give it a tin."]],
  ["lockup", (K, L) => L.hull === "lockup", ["I don't go in the lock-ups. I went in one, and the door behind me shut. Only the draught. Four seconds.", "I've taken every bolt off this tug since. You'll have seen."]],
  ["lamp", (K, L) => L.hull === "lamp", ["I bought a hat on a lamp station once, when I was twenty. In front of everybody. It was yellow.", "It's under my bunk. If you laugh, I'll hear it through the line."]],
  ["cistern", (K, L) => L.hull === "cistern", ["A water works. You've got clean hands! Show me the other one. ... Look at that. I didn't know they were that colour.", "My mother took me to one, to see. She held on to my collar the whole time."]],
  ["tin2", K => !!K.tin && K.runs >= 5, ["Two cells wrapped in ruled paper, in your pocket. I found them when I did the coat. That's how they pay people who aren't supposed to say who pays them.", "I'm only telling you what I know about paper."]],
];
const TAIL_BETT_ON = [
  ["sugar", 1, ["You had two spoons in that tea, and you drank it. I put them in to see. Nobody takes two."], [["I can't taste much.", "taste", ["That's the bottle air. It comes back. One morning it's all back, and it's horrible."]], ["I was being polite.", "polite", ["For a whole cup? ... Don't do that here. There isn't the room."]], ["I take three.", "three", ["Three. God. We'll need another ship."]]]],
  ["pan", 1, ["That knocking when we turn is her pan. My mother's. I put it in the wall with her.", "She'd have wanted the good one. So I put in the other one, and she's been knocking since."]],
  ["hums", 2, ["You hum in there. It's been the same tune since your first ship. It comes down the line, a bit flat.", "What is it?"], [["I don't hum.", "not", ["No. Of course not."]], ["My mother's.", "mum", ["Then I'll stop doing it over the washing. I'd got the middle wrong anyway."]], ["I made it up.", "own", ["It hasn't got an end, did you know that? You always come home before the end."]]]],
  ["four", 3, ["The one before you did four ships."], [["What happened to them?", "ask", ["They got married. They're on a grain hauler, they've got a cat. What did you think?"]], ["I'm sorry.", "sorry", ["What for? He's fine. He's got a cat. You should see your face."]]]],
  ["smell", 3, ["What did it smell of, your ship? Before. I don't want to know about the drive."], [["Soup.", "soup", ["What sort? ... No, don't tell me. I'd try, and it'd be wrong."]], ["Oil, and me.", "oil", ["Then you're home, near enough."]], ["I can't remember.", "gone", ["No. It's the first thing that goes. You think it'll be the faces."]]]],
  ["sugar2", 4, [K => ({ taste: "Can you taste that? ... No? I put salt in. All right. Not yet, then.", polite: "Is that tea nice? ... You can say. ... Ha! There. That's what your face looks like, when you mean it.", three: "I've got you your own tin. It says 'three' on it. It's cost me a bulkhead lamp." })[(K.said || {}).sugar] || "I've stopped putting sugar in. I never got an answer about that."]],
  ["letter", 4, ["I've got a letter I've never opened. It's from him. My husband, that was. It's eleven years old.", "What if it only says where the good scissors are?"], [["Open it.", "open", ["Hm. ... It's in the drawer with the good scissors. I found those on my own."]], ["Leave it shut.", "shut", ["Yes. As long as it's shut, it might be anything. It's the best letter I've got."]], ["I'll read it to you.", "read", ["You? ... I'll think about it. You do read nicely. I've heard you read labels."]]]],
  ["knock", 5, ["When it's you at the lock, knock twice. Once is only the hull, she does that by herself.", "I got up for the hull three times last night. I'd put my teeth in and everything."]],
  ["yard", 6, ["Somebody offered me a berth up the line. Dry. With a door, and a number on it.", "I said I'd think about it."], [["You should go.", "go", ["... That was quick. You might have pretended to think about it."]], ["What about me?", "me", ["What about you? You've got two legs. ... I said no. I said it before he'd finished with the number."]], ["And did you?", "did", ["It took me as long as it takes to say 'no'. But I did think it, all the way through."]]]],
  ["smell2", 7, [K => ({ soup: "There's a pot on. It's not your soup. I know it isn't. It's got the same sort of things in it.", oil: "I've spilled a bit of oil by your bunk. On purpose. I'm not saying why, you'd only be nice about it.", gone: "Did it come back to you, that smell? ... I've left the stove door open a bit, and a wet coat, and some rope. I thought, one of those." })[(K.said || {}).smell] || "I burned something. It smells almost like a home."]],
  ["letter2", 8, [K => ({ open: "I opened it. ... It's four lines. He says the winch wants grease, and he says he's a coward, and he says there's bread. He's right about the winch.", shut: "I nearly opened that letter. I had the knife under the flap. Then I thought of you saying leave it, and I had some bread.", read: "Here. You said you'd read it. ... No. Give it back. You'd got as far as 'Dear', I saw your mouth. That'll do me for this year." })[(K.said || {}).letter] || "I moved the letter to another drawer. It's been good for both of us."]],
  ["name", 9, ["I had the paint out to do her name again. MARROW. My mother chose it.", "She said, it's what's left when they've had all the meat, and it's the best bit. She always said it with her mouth full."]],
  ["wave", 9, ["A strip crew went by while you were in there. All of them at the window. They waved.", "I've been trying to work out all day what they meant by it. I waved back. With a spanner."]],
  ["three", 10, ["There were three of us on this boat, when I was small. My mother, me, and somebody called Nim, who had the bunk you've got.", "She went into a hull and the line came back with a neat bow in it. She'd untied it. My mother kept the bow."], [["Did you find her?", "find", ["We never looked for her. We looked for the parts, and we kept our eyes open. ... No."]], ["Why would she untie it?", "why", ["I was nine. I thought it was because of something I'd said. I'm sixty-four, and I've got it down to two things."]]]],
  ["yard2", 11, [K => ((K.said || {}).yard === "go" ? "That berth's gone. A man's got it, with a bird. ... You said I should. I'm not cross. I've only thought about it every single day." : "They've written about that berth again. They've put in that there's a shelf. I've got a shelf.")]],
  ["bow", 12, ["I've hung a hook up by the lock. It's for your line, when you come in. So it's not on the floor.", "Tie it how you like. Not a bow."]],
  ["back", 13, ["If I'm not at the table when you come out one day, pull the line twice and wait. I'm in the back. I'm only ever in the back.", "I'm just saying it. My knee's been talking."]],
  ["hums2", 14, [K => ((K.said || {}).hums === "own" ? "I've found an end for that tune of yours. It just goes down and stops. ... You don't have to use it." : (K.said || {}).hums === "mum" ? "You've started humming the middle the way I had it. The wrong way. I heard it all the way down the line." : "You weren't humming, today. For about an hour. I had my hand on the winch. Then you started, and I sat down.")]],
  ["nim", 15, ["You asked why she'd untie it. Nobody ever asks that. I think there was somebody in there. And I think she liked them better.", "I'd like that to be it. I'd send a cup over."]],
  ["count", 16, [K => `That's ${K.runs} ships you've come home from. I don't count. The pan counts.`]],
  ["learn", 17, ["Hold this. ... That's the brake. You feel that? That's her weight. If I'm ever on the other end of it, that's what you'd be holding.", "No, I'm not going anywhere. I only wanted to see if your hand fits."]],
  ["yellow", 18, ["I wore a hat, today, while you were gone. For about an hour. I took it off when the line moved."]],
];
// the next new thing Bett has to say, or null
function tailBettNew() {
  const K = tailKept(), L = K.last || {}, D = L.did || {}, seen = (K.seen.bett ||= []); // prettier-ignore
  K.deeds ||= { killed: 0, kits: 0, forced: 0 };
  const row = TAIL_BETT.find(q => !seen.includes(q[0]) && q[1](K, L, D)) || TAIL_BETT_ON.find(q => !seen.includes(q[0]) && K.runs >= q[1]);
  return row && { id: row[0], say: row[2].map(q => (typeof q === "function" ? q(K, L, D) : q)), asks: row[3] || [] };
}

// ---------- what hangs on the tug because of you: a ledge by the small table, one thing for each tale, and a stroke on the wall for each run (red: wound in) ----------
// [what you see, how it looks: b(box) round its own foot]
const LEDGE = {
  prisoner: [e => (e.end === "shut" ? "A fuse. It fits a board on the Straight Edge that you left as it was." : "A brass button with a seven scratched into the back of it."), b => b(-0.02, 0, -0.02, 0.02, 0.012, 0.02, [0.7, 0.54, 0.24])],
  quiet: [e => (["rod", "pump"].includes(e.end) ? "A cup. You don't remember putting it in the bag." : "A cup from the Marro Tan. There were four, she only needed the three."), b => (b(-0.035, 0, -0.035, 0.035, 0.075, 0.035, [0.5, 0.36, 0.26]), b(0.035, 0.015, -0.006, 0.055, 0.06, 0.006, [0.5, 0.36, 0.26]))],
  sixhundred: [() => "A wooden grip from the Dray, worn to the shape of a hand that isn't yours.", b => (b(-0.055, 0, -0.018, 0.055, 0.036, 0.018, [0.4, 0.27, 0.17]), b(-0.03, -0.001, -0.021, 0.01, 0.038, 0.021, [0.3, 0.19, 0.12]))],
  sleep: [e => (e.end === "wrong" ? "A prayer slip with a name on it. Bett has laid it face down." : "A prayer slip, folded very small. Thirty-nine lines."), b => b(-0.05, 0, -0.03, 0.05, 0.006, 0.03, [0.7, 0.64, 0.5])],
  ration: [e => ({ water: "An empty bean tin. It was washed in sweet water.", yes: "A seed tin with a picture on it, for people who can't read. You're not in the picture." })[e.end] || "A bean, in a tin, with three leaves. Everybody waters it. Everybody has been told not to.", (b, e) => (b(-0.04, 0, -0.04, 0.04, 0.07, 0.04, [0.44, 0.42, 0.37]), ["water", "yes"].includes(e.end) || (b(-0.004, 0.07, -0.004, 0.004, 0.17, 0.004, [0.26, 0.4, 0.18]), [0, 1, 2].forEach(i => b(-0.035 + i * 0.024, 0.11 + i * 0.022, -0.012, 0.005 + i * 0.024, 0.117 + i * 0.022, 0.012, [0.32, 0.5, 0.2]))))],
  lampnine: [e => (e.end === "table" ? "A spoon from Lamp Nine. Halla's, or Brod's. They are having a word about it." : "A pinch of salt in a twist of paper. It was in your cuff."), b => (b(-0.05, 0, -0.006, 0.03, 0.006, 0.006, [0.62, 0.62, 0.66]), b(0.03, 0, -0.016, 0.07, 0.009, 0.016, [0.62, 0.62, 0.66]))],
  longbreath: [e => (e.end === "told" ? "A little bag of flour. It was hanging on the lock, and nobody had knocked." : "A little bag of flour. \"For your face, if you ever need it. M.\""), b => (b(-0.035, 0, -0.03, 0.035, 0.07, 0.03, [0.74, 0.71, 0.64]), b(-0.018, 0.07, -0.016, 0.018, 0.09, 0.016, [0.74, 0.71, 0.64]), b(-0.02, 0.066, -0.018, 0.02, 0.074, 0.018, [0.5, 0.2, 0.14]))],
  evenhand: [e => (e.end === "line" ? "A tag. Somebody has painted it purple." : "Three tags on a string: red, blue, and a white one."), (b, e) => [[0.6, 0.18, 0.12], [0.2, 0.32, 0.55], [0.74, 0.72, 0.66]].forEach((c, i) => b(-0.06 + i * 0.045, 0, -0.02, -0.025 + i * 0.045, 0.005 + i * 0.001, 0.025, e.end === "line" ? [0.4, 0.2, 0.44] : c))],
  hindmost: [e => ({ pup: "A bit of chalk, chewed at one end.", clerk: "A pencil, very short. Somebody has written on it which way up it goes.", widow: "A reel of sail thread, and a needle stuck in it." })[e.truth], (b, e) => (e.truth === "widow" ? (b(-0.02, 0, -0.02, 0.02, 0.05, 0.02, [0.66, 0.6, 0.46]), b(-0.026, 0.05, -0.026, 0.026, 0.056, 0.026, [0.4, 0.28, 0.18])) : b(-0.03, 0, -0.007, 0.03, 0.014, 0.007, e.truth === "pup" ? [0.8, 0.78, 0.72] : [0.62, 0.42, 0.14]))],
  again: [e => (e.end === "hid" ? "A nut from a door you once forced. You know which door. Nobody else does." : "A nut from a door you once forced. You've thought of taking it back."), b => (b(-0.02, 0, -0.02, 0.02, 0.016, 0.02, [0.5, 0.49, 0.52]), b(-0.008, 0.016, -0.008, 0.008, 0.0165, 0.008, [0.06, 0.05, 0.05]))],
  ninth: [e => (e.end === "taken" ? "A jar. It says OWED on it. Nobody has drunk from it, and nobody has poured it out." : e.end === "told" ? "A sign. OPEN, it says, and on the back, in another hand, CLOSED." : "A tin cup. It holds a bit less than you'd think."), (b, e) => (e.end === "told" ? b(-0.05, 0, -0.004, 0.05, 0.06, 0.004, [0.24, 0.42, 0.38]) : e.end === "taken" ? (b(-0.035, 0, -0.035, 0.035, 0.1, 0.035, [0.12, 0.3, 0.34]), b(-0.028, 0.1, -0.028, 0.028, 0.115, 0.028, [0.55, 0.32, 0.18])) : b(-0.035, 0, -0.035, 0.035, 0.075, 0.035, [0.62, 0.62, 0.64]))],
  bottom: [e => ({ took: "A tin with a name on it. This one Bett wouldn't sell.", left: "A small brush, stiff with red paint." })[e.end] || { brother: "A comb. MINE, it says on it.", things: "A tin with a name on it, and nothing in it. It was handed on.", nothing: "A drawing of somebody with nineteen toes. Bett has counted them." }[e.truth], (b, e) => (e.end === "left" ? (b(-0.05, 0, -0.008, 0.03, 0.016, 0.008, [0.36, 0.26, 0.18]), b(0.03, 0, -0.012, 0.055, 0.02, 0.012, [0.6, 0.18, 0.12])) : e.end !== "took" && e.truth !== "things" ? b(-0.05, 0, -0.03, 0.05, 0.006, 0.03, e.truth === "brother" ? [0.5, 0.3, 0.2] : [0.7, 0.66, 0.56]) : b(-0.035, 0, -0.035, 0.035, 0.075, 0.035, [0.5, 0.46, 0.42]))],
};
// built anew each time the tug is opened or you come home
function tailMarksShow() {
  const K = tailKept(), room = PLACE.rooms.find(r => r.name === "cabin") || PLACE.rooms[0], at = [-8.88, 1.36, 2.44]; // prettier-ignore
  let M = TAILR.marks;
  if (!M || M.place !== PLACE) {
    M = TAILR.marks = { place: PLACE, m: new Mover("ledge", room, at), n: 0 };
    PLACE.movers.push(M.m);
    PLACE.uses.push({ at: [at[0], at[1] + 0.05, at[2] - 0.08], near: 2.1, say: () => (TALK.on || !M.ids.length ? "" : M.ids.length > 1 ? "Look along the ledge" : "Look at the ledge"), go: () => { const id = M.ids[M.n++ % M.ids.length]; hudTell(LEDGE[id][0](tailKept().tales[id]), 6); } }); // prettier-ignore
  }
  M.ids = Object.keys(LEDGE).filter(id => (K.tales[id] || {}).end);
  const m = M.m, soft = { solid: false, wear: 0 }; // prettier-ignore
  m.list.length = 0;
  m.box(-0.55, -0.03, -0.12, 0.55, 0, 0.02, [0.34, 0.24, 0.16], { solid: false, wear: 0.9 });
  M.ids.forEach((id, i) => LEDGE[id][1]((x0, y0, z0, x1, y1, z1, c) => m.box(x0 - 0.49 + i * 0.089, y0, z0 - 0.055, x1 - 0.49 + i * 0.089, y1, z1 - 0.055, c, soft), K.tales[id]));
  // (the last sixty runs)
  const L = (K.log || "").slice(-60);
  for (let i = 0; i < L.length; i++) { const b = Math.floor(i / 5), k = i % 5, x = 0.5 - (b % 6) * 0.17 - k * 0.026, y = 0.44 - Math.floor(b / 6) * 0.14, c = L[i] === "f" ? [0.66, 0.2, 0.12] : [0.76, 0.72, 0.62]; k === 4 ? m.box(x - 0.005, y + 0.045, 0.004, x + 0.1, y + 0.053, 0.012, c, { ...soft, turn: [0, 0, 0.2] }) : m.box(x - 0.004, y, 0.004, x + 0.004, y + 0.1, 0.012, c, soft); } // prettier-ignore
  m.hard = null;
}

// ---------- people you have met, in another wreck, some runs later: once each, in a ship with no tale and nobody else in it (a sign, see tailFill in 56) ----------
FOLK.ferren = { name: "Ferren", voice: "mid", look: { h: 1.75, fat: 0.3, broad: 1.04, skin: 12, hair: [0.18, 0.12, 0.08], style: "swept", beard: "short", chin: "round", nose: "straight", top: "coat", suit: [0.4, 0.26, 0.3], patch: [0.3, 0.24, 0.2], under: [0.6, 0.55, 0.42], dark: [0.18, 0.16, 0.18], side: 1, scarf: [0.62, 0.5, 0.2] } }; // prettier-ignore
const tailEndOf = (K, id) => ((K.tales[id] || {}).end ? K.tales[id] : {}), tailSince = (K, id, n = 4) => K.runs - (tailEndOf(K, id).run ?? 1e9) >= n; // prettier-ignore
const tailOnce = key => !TAIL.run.mind[key] && (TAIL.run.mind[key] = true); // (once in this ship)
// { who, when, hail: said when you come in, talk: nodes; a: the first, b: when you come back to them }
const TAIL_FACES = {
  rusk: { who: K => (tailEndOf(K, "prisoner").end === "booth" ? "ruskbooth" : "ruskcell"), name: "Seven Strokes", when: K => tailSince(K, "prisoner") && ["booth", "cell"].includes(tailEndOf(K, "prisoner").end) && tailEndOf(K, "prisoner").truth !== tailEndOf(K, "prisoner").end && tailEndOf(K, "prisoner").truth !== "neither", hail: "Don't shoot. I've still got your pan.", talk: () => {
    const ask = [["You took Bett's blanket.", "blanket"], ["What are you doing in here?", "do"], ["Are you a guard now?", "guard"], ["Mind how you go.", null]]; // prettier-ignore
    return { a: { say: ["It's you. I look round corners for you, did you know that? And then it's you, and I've got nothing ready."], opts: ask }, b: { say: ["Still here. I like a door I can see from both sides."], opts: ask },
      blanket: { say: ["I gave it away. To a boy with worse feet than mine. Tell them that. No, tell them I lost it, they'd be nicer about it."], opts: ask },
      do: { say: ["Same as you. Only I do the locks for nothing. I hear a shut one, and I have to go and see.", "I've opened everything forward of here. There was nobody in it. I looked in every one."], run: () => { for (const D of Object.values(TAIL.W.doors)) if (D.lock && D.kind !== "crawl") tailUnlock(D, "rig"); }, opts: ask },
      guard: { say: ["I kept the coat. People tell you things, when you've got the coat. Mostly they tell you they didn't do it.", "I say, I know. They cry, sometimes."], opts: ask } };
  } },
  isa: { who: () => "isa", when: K => tailSince(K, "quiet", 5) && ["out", "together"].includes(tailEndOf(K, "quiet").end), hail: "Sh. Listen. ... No, it's stopped. Hello!", talk: () => {
    const ask = [["You're on a ship again.", "ship"], ["What do you hear?", "hear"], ["How is the low quay?", "quay"], ["Come home when you're cold.", null]]; // prettier-ignore
    return { a: { say: ["I heard you from three rooms off. You put your left foot down like somebody closing a drawer."], opts: ask }, b: { say: ["Drawer. Drawer. Drawer. Yes. It's you."], opts: ask },
      ship: { say: ["One night. I've brought sandwiches. I wanted to see if I could be in one and then go home again.", "I've checked the lock eleven times. It opens every time. It's marvellous."], opts: ask },
      hear: { say: ["The tank's got a quarter left. There's a cell loose behind that panel, it ticks. Here, I got it out with a fork."], run: () => tailOnce("isa2") && tailGet({ cells: 2 }), opts: ask },
      quay: { say: ["Loud. A man sells fish that isn't fish, right under my window, and I know all the words now.", "I say 'good night' and four people answer. I don't even know who the fourth one is."], opts: ask } };
  } },
  okko: { who: () => "okko", when: K => tailSince(K, "longbreath"), hail: "One moment. I'm in the middle of a wall.", talk: K => {
    const up = tailEndOf(K, "longbreath").end === "up", told = tailEndOf(K, "longbreath").end === "told", ask = [["What are you measuring?", "wall"], [up ? "Do you still say good evening?" : "Do you remember the Long Breath?", "breath"], ["What's she worth?", "worth"], ["I'll leave you to it.", null]]; // prettier-ignore
    return { a: { say: [up ? "Good evening. ... I say it at every lock now. It's held me up dreadfully." : told ? "You. We've met. You were helpful." : "Have we met? You have the look of somebody I've seen lying down."], opts: ask }, b: { say: ["Four metres ten. Four ten. If you talk to me now, I'll have to start again. ... Four what?"], opts: ask },
      wall: { say: ["Everything. They pay by the metre, and nobody ever checks. I could write anything. I've thought about that for twenty-six years, and I've measured every wall."], opts: ask },
      breath: { say: up ? ["There's soup on rest days. They fight over who may be the draught. I've got my own place on the floor, by the way. For practice."] : told ? ["I gave that report in. I was told 'well done'. I'd never been told that. I went home and I couldn't get my shoes off."] : ["Thirty-two. It was thirty-one, the year before. I wrote it down, and I've been wondering ever since how the dead got one more.", "You've a very still face, has anyone told you?"], opts: ask },
      worth: { say: ["To them? Sixty parts. To you, whatever you can lift. Hold the end of this. ... Thank you. There's an item for 'assistance'. Nobody has ever used it."], run: () => tailOnce("okko2") && tailGet({ parts: 6 }), opts: ask } };
  } },
  ferren: { who: () => "ferren", when: K => tailSince(K, "evenhand", 3), hail: "Welcome aboard! Mind the step. There's a step. It's a feature.", talk: K => {
    const ship = TAIL.run.ship, ask = [["You sold the Evenhand twice.", "twice"], ["Is this one yours?", "yours"], ["What does she cost?", "cost"], ["Good luck.", null]]; // prettier-ignore
    return { a: { say: [`The ${ship}! One owner. Very quiet people. Look at that wall, that's all original.`], opts: ask }, b: { say: ["Back for another look? They all come back. Two of them came back with a pipe."], opts: ask },
      twice: { say: [{ line: "And they're happy! I heard. One kettle. If I'd sold it once, they'd never have met. I don't say it to boast.", half: "Did I? ... I heard about the old man. I sold them a ship with a stove. I didn't sell them a wall." }[tailEndOf(K, "evenhand").end] || "Twice? It's a big ship. Two people looked at me, and they both wanted it so much. I'm no good at no."], opts: ask },
      yours: { say: ["Nobody else has said so. You'd be surprised how far you get with that."], opts: ask },
      cost: { say: ["For you? Five parts. With a stamp on it. It's a real stamp, I've got the thing it came off."], opts: [["Here. Five parts.", "sold", null, { need: () => ((TAIL.run.got || {}).parts || 0) >= 5 && !K.deed }], ["She's a wreck, Ferren.", "wreck"], ["No.", "b"]] },
      wreck: { say: ["She's been let go a bit. ... I sleep in them, you know. The night before. So that I can say it's a good ship to sleep in."], opts: ask },
      sold: { say: ["(He writes your name. He asks how it's spelled, and he gets it right.)", "There. You're the first one who's ever read it before they paid."], run: () => { TAIL.run.got.parts -= 5; K.deed = { ship, run: K.runs }; gearGive("deed", 1, { quiet: true }); }, opts: [["Good luck, Ferren.", null]] } };
  } },
  katsa: { who: () => "katsa", when: K => tailSince(K, "again") && tailEndOf(K, "again").truth === "mate" && tailEndOf(K, "again").end !== "hid", hail: "There you are. I've been putting a face on you all week, and it was wrong.", talk: K => {
    const gave = tailEndOf(K, "again").end === "gave", ask = [["How is it, working alone?", "alone"], ["What did you find?", "found"], ["What was Lenn like?", "lenn"], ["Watch your air.", null]]; // prettier-ignore
    return { a: { say: [gave ? "I've got Lenn's thing on me. It pulls to the left. Lenn did, too." : "I'm not here to shout. I've done that already. You weren't there, it was very good."], opts: ask }, b: { say: ["Yes? I'm still not shouting."], opts: ask },
      alone: { say: ["I say 'your turn' at every door, and then it's my turn. It takes all day."], opts: ask },
      found: { say: ["Five parts, and a hat. I'll keep the hat. Take the parts, I only picked them up because my hands do it."], run: () => tailOnce("katsa2") && tailGet({ parts: 5 }), opts: ask },
      lenn: { say: ["Slow. Always the last one out. I used to stand in the lock and say, one day they'll shut the door on you.", "It's an awful thing, being right. It lasts so long."], opts: ask } };
  } },
  jib: { who: () => "jib", when: K => tailSince(K, "hindmost", 5) && tailEndOf(K, "hindmost").truth === "pup" && ["gave", "come"].includes(tailEndOf(K, "hindmost").end), hail: "Stop! ... Ha. You stopped. I've always wanted to do that.", talk: () => {
    const ask = [["You were in here first.", "first"], ["Does anybody follow you?", "follow"], ["Show me what you do.", "show"], ["Go on. I'm behind you.", null]]; // prettier-ignore
    return { a: { say: ["I heard you at the lock, and I knew it was you, and I waited anyway with my heart going like that. You can have the left half."], opts: ask }, b: { say: ["You're in my half."], opts: ask },
      first: { say: ["By an hour! I've done the doors. The floor's bad in one place, I put a pan on it. If you see a pan, that's me."], opts: ask },
      follow: { say: ["Sometimes I hear something. Then I put down half my bread and go left.", "It's gone, when I come back. It might be rats. I don't mind if it's rats."], opts: ask },
      show: { say: ["You stand like this. You breathe through your nose. Then you do the tools first, and then the face. ... No. I do the face first. Here, that's from the left half, it's yours."], run: () => tailOnce("jib2") && tailGet({ parts: 5 }), opts: ask } };
  } },
  halla: { who: () => "halla", when: K => tailSince(K, "lampnine", 5) && tailEndOf(K, "lampnine").end === "table", hail: "If you're Brod, I'm not here.", talk: K => {
    const t = tailEndOf(K, "lampnine").truth, ask = [["What are you looking for?", "for"], ["How is Brod?", "brod"], ["Do they still come to the table?", "table"], ["I haven't seen you.", null]]; // prettier-ignore
    return { a: { say: ["Oh, good, it's only you. It's his turn to have me find out what he wants for his birthday, and he wants a spoon. We've four hundred spoons."], opts: ask }, b: { say: ["I'm still not here."], opts: ask },
      for: { say: ["A spoon that isn't one of ours. You wouldn't think it was hard. Here, I don't want these, they were in the way."], run: () => tailOnce("halla2") && tailGet({ cells: 2 }), opts: ask },
      brod: { say: [{ false: "He's paid the bet. All of it, in bread, on one day. I can't look at bread. He knew that.", true: "He goes and sits with the four, after supper. He tells them who came. I stand outside and hold his coat.", paid: "He's got a list of names, everybody with money, eighteen years ago. He crosses one out every week. I don't know what he'll do when there's one left. I don't think he does." }[t]], opts: ask },
      table: { say: ["Twenty-six, last time. Wenna told one of them to use a plate. She's got so strict. It's lovely."], opts: ask } };
  } },
};
addThing("deed", { kind: "find", grip: ["palm"], name: "Deed to a wreck", say: "Your name, spelled right. A stamp, half a loaf on it. One owner.", worth: 1, make: m => (m.box(-0.08, 0, -0.055, 0.08, 0.005, 0.055, [0.72, 0.66, 0.5], { kind: "cloth" }), m.box(0.03, 0.005, 0.01, 0.06, 0.008, 0.04, [0.56, 0.2, 0.14], { kind: "cloth" })) });
// which of them is due (the dish can tell that somebody is there)
const tailFaceDue = K => Object.keys(TAIL_FACES).find(id => !(K.met || []).includes(id) && TAIL_FACES[id].when(K)) || "";
// where each of them is, and what they are busy with: build(L) -> { x, z, face } or { seat: [x, z, h, face], arms }, and acts
const TAIL_FACE_AT = {
  // a locker that is shut, and Rusk has heard it
  rusk(L) {
    const m = [0.3, 0.33, 0.36];
    L.box(-0.5, 0, 0.07, 0.5, 1.92, 0.44, m, { wear: 1 }); L.box(-0.47, 0.06, 0.44, -0.015, 1.86, 0.455, [0.34, 0.37, 0.4], { wear: 0.8, solid: false }); L.box(0.015, 0.06, 0.44, 0.47, 1.86, 0.455, [0.34, 0.37, 0.4], { wear: 0.8, solid: false });
    L.box(-0.06, 0.94, 0.455, 0.08, 1.08, 0.49, [0.62, 0.5, 0.24], TAIL_PLAIN); L.box(0.0, 0.98, 0.49, 0.012, 1.03, 0.492, [0.04, 0.04, 0.05], TAIL_SOFT);
    L.box(-0.86, 0, 0.72, -0.5, 0.01, 1.0, [0.32, 0.24, 0.18], TAIL_SOFT); for (let i = 0; i < 6; i++) L.box(-0.82 + i * 0.052, 0.01, 0.76, -0.812 + i * 0.052, 0.018, 0.9 + (i % 3) * 0.02, [0.62, 0.62, 0.66], TAIL_PLAIN);
    L.box(0.62, 0, 0.62, 0.86, 0.07, 0.86, [0.2, 0.2, 0.22], TAIL_PLAIN); L.box(0.86, 0.045, 0.72, 1.06, 0.065, 0.76, [0.2, 0.2, 0.22], TAIL_PLAIN); L.handlamp(-0.68, 0, 0.6, { power: 2.3, reach: 4 });
    return { x: 0.02, z: 1.02, face: -Math.PI / 2, acts: [["set", "crouchWant", 0.35], ["set", "leanWant", 0.25], L.gaze("face", 0.01, 1.0, 0.48), L.press(1, 0.05, 1.01, 0.53, [0, 0, -1], [0, 0.4, -1], 0.9, 0.8), ["wait", 2.6], ["sfx", "clank", 0.12], L.press(0, -0.14, 1.12, 0.48, [0, 0, -1], [0, 1, 0], 0.8, 0.2), ["wait", 2], ["say", "(to the lock) Yes. I know. I know.", 2.2], ["wait", 3.4], ["rest", 1, 0.7], ["rest", 0, 0.7], ["wait", 1], L.gaze("face", -0.68, 0.02, 0.85), ["wait", 1.6]] };
  },
  // Isa on a low box by the wall, a hand on it, and sandwiches next to her for two
  isa(L) {
    L.box(-0.5, 0, 0.2, 0.0, 0.4, 0.62, [0.4, 0.31, 0.22], { wear: 0.8 }); L.box(0.42, 0, 0.5, 0.86, 0.012, 0.86, [0.62, 0.3, 0.24], TAIL_SOFT); for (const [x, z, y] of [[0.5, 0.58, 0], [0.5, 0.58, 0.04], [0.66, 0.6, 0], [0.62, 0.74, 0]]) L.box(x, 0.012 + y, z, x + 0.11, 0.048 + y, z + 0.1, [0.72, 0.58, 0.38], TAIL_SOFT);
    L.box(0.1, 0.72, 0.07, 0.46, 1.28, 0.1, [0.42, 0.43, 0.46], { wear: 1, solid: false }); for (const [x, y] of [[0.13, 0.75], [0.41, 0.75], [0.13, 1.23], [0.41, 1.23]]) L.box(x, y, 0.1, x + 0.02, y + 0.02, 0.108, [0.7, 0.7, 0.7], TAIL_PLAIN); L.box(0.62, 0, 0.16, 0.65, 0.02, 0.36, [0.66, 0.66, 0.7], TAIL_PLAIN);
    L.handlamp(-0.7, 0, 0.55, { power: 2.3, reach: 4 }); L.boots(-0.78, 0.9, 0, { c: [0.26, 0.2, 0.2] });
    return { seat: [-0.22, 0.44, 0.4, 0], arms: ["lap", "lap"], acts: [["set", "shut", true], ["set", "leanWant", 0.18], L.press(0, 0.18, 1.0, 0.12, [0, 0, -1], [0.7, 0.7, 0], 1, 0.1), ["wait", 5], ["say", "(very low) Tick.", 1.2], ["wait", 2.6], ["say", "Tick.", 1], ["set", "shut", false], ["lap", 0, 0.9], ["set", "leanWant", 0], L.gaze("face", 0.6, 0.05, 0.65), ["wait", 3.4]] };
  },
  // Okko, in the middle of a wall, with a tape on it and a book of figures
  okko(L) {
    L.box(-0.95, 1.2, 0.07, 0.95, 1.225, 0.078, [0.8, 0.68, 0.24], TAIL_SOFT); for (let i = 0; i < 19; i++) L.box(-0.93 + i * 0.1, 1.2, 0.078, -0.926 + i * 0.1, i % 5 ? 1.211 : 1.225, 0.08, [0.1, 0.09, 0.08], TAIL_SOFT);
    for (const x of [-0.95, 0.35]) L.box(x, 1.32, 0.07, x + 0.004, 1.5, 0.074, [0.86, 0.82, 0.72], TAIL_SOFT); L.chest(-0.72, 0.3, 0.4, 0.36, 0.5); L.sheet(-0.72, 0.5, 0.3, { turn: 0.1 }); L.box(-0.6, 0.5, 0.2, -0.59, 0.512, 0.34, [0.2, 0.2, 0.24], TAIL_PLAIN); L.handlamp(0.8, 0, 0.35, { power: 2.3, reach: 4 });
    return { x: -0.05, z: 0.6, face: -Math.PI / 2, acts: [L.gaze("face", 0.0, 1.22, 0.08), L.press(0, -0.24, 1.2, 0.1, [0, 0, -1], [0, 1, 0], 0.8, 0.25), L.press(1, 0.2, 1.21, 0.1, [0, 0, -1], [0, 1, 0], 0.9, 0.25), ["wait", 1.8], ["say", "Four metres ... ten.", 2], ["wait", 2.4], ["rest", 0, 0.7], ["rest", 1, 0.7], ...L.go("face", 0.4, 0.6, -Math.PI / 2, 0.6), L.gaze("face", 0.42, 1.22, 0.08), L.press(1, 0.58, 1.21, 0.1, [0, 0, -1], [0, 1, 0], 0.8, 0.25), ["wait", 2.2], ["rest", 1, 0.7], ["say", "And ten.", 1.4], ["wait", 1], ...L.go("face", -0.05, 0.6, -Math.PI / 2, 0.6)] };
  },
  // Ferren has hung up a sign, and is getting a thumb mark off the wall next to it
  ferren(L) {
    L.box(-0.85, 1.12, 0.07, -0.05, 1.62, 0.1, [0.72, 0.64, 0.46], { ...TAIL_PLAIN, solid: false }); L.box(-0.88, 1.09, 0.068, -0.02, 1.65, 0.085, [0.5, 0.2, 0.18], TAIL_PLAIN);
    // (a ship with smoke that is much too good, and a row of stars)
    L.box(-0.75, 1.3, 0.1, -0.35, 1.4, 0.103, [0.24, 0.3, 0.4], TAIL_SOFT); L.box(-0.35, 1.325, 0.1, -0.28, 1.375, 0.103, [0.24, 0.3, 0.4], TAIL_SOFT); for (let i = 0; i < 4; i++) L.box(-0.7 + i * 0.09, 1.33, 0.103, -0.66 + i * 0.09, 1.37, 0.106, [0.94, 0.78, 0.36], TAIL_SOFT); for (let i = 0; i < 5; i++) L.box(-0.75 + i * 0.12, 1.2, 0.1, -0.71 + i * 0.12, 1.24, 0.103, [0.62, 0.2, 0.14], TAIL_SOFT); L.box(-0.75, 1.46, 0.1, -0.15, 1.5, 0.103, [0.2, 0.16, 0.14], TAIL_SOFT); L.box(-0.75, 1.54, 0.1, -0.4, 1.57, 0.103, [0.2, 0.16, 0.14], TAIL_SOFT);
    L.box(0.0, 0, 0.12, 0.5, 0.42, 0.42, [0.38, 0.24, 0.2], { wear: 0.6 }); L.box(0.08, 0.42, 0.18, 0.28, 0.46, 0.32, [0.7, 0.64, 0.5], TAIL_SOFT); L.box(0.36, 0.42, 0.22, 0.43, 0.5, 0.29, [0.5, 0.2, 0.14], TAIL_PLAIN); L.handlamp(0.75, 0, 0.35, { power: 2.4, reach: 4 });
    const wipe = (x, y) => L.press(1, x, y, 0.1, [0, 0, -1], [0, 1, 0], 0.45, 0.15); // prettier-ignore
    return { x: 0.2, z: 0.66, face: -Math.PI / 2, acts: [L.gaze("face", 0.36, 1.3, 0.08), wipe(0.32, 1.26), wipe(0.44, 1.34), wipe(0.32, 1.36), wipe(0.44, 1.26), wipe(0.36, 1.32), ["wait", 0.5], ["rest", 1, 0.6], ...L.go("face", -0.2, 1.15, -Math.PI / 2, 0.8), L.gaze("face", -0.45, 1.35, 0.1), ["wait", 2.6], ["nod"], ["say", "Lovely.", 1.4], ["wait", 2], ...L.go("face", 0.2, 0.66, -Math.PI / 2, 0.8)] };
  },
  // Katsa sits on a crate, with the line in a coil at her feet, and the hat has a crate of its own
  katsa(L) {
    L.box(-0.5, 0, 0.3, 0.02, 0.44, 0.72, [0.34, 0.27, 0.2], { wear: 0.9 }); L.box(0.3, 0, 0.36, 0.7, 0.46, 0.74, [0.36, 0.3, 0.22], { wear: 0.9 });
    L.box(0.36, 0.46, 0.41, 0.64, 0.475, 0.69, [0.24, 0.3, 0.26], TAIL_SOFT); L.box(0.42, 0.475, 0.47, 0.58, 0.58, 0.63, [0.24, 0.3, 0.26], TAIL_SOFT); L.box(0.415, 0.475, 0.465, 0.585, 0.5, 0.635, [0.62, 0.42, 0.2], TAIL_SOFT);
    L.coil(-0.22, 0, 1.15); for (let i = 0; i < 9; i++) L.box(-0.02 + i * 0.1, 0.0, 1.16 + 0.03 * Math.sin(i * 1.3), 0.085 + i * 0.1, 0.014, 1.176 + 0.03 * Math.sin(i * 1.3), [0.62, 0.36, 0.18], TAIL_SOFT); L.handlamp(-0.72, 0, 0.5, { power: 2.3, reach: 4 });
    return { seat: [-0.24, 0.6, 0.44, Math.PI / 2], arms: ["lap", "lap"], acts: [L.gaze("face", -0.2, 0.1, 1.2), ["wait", 3.4], ["say", "Your turn.", 1.3], ["wait", 2.6], L.gaze("face", 0.5, 0.55, 0.55), ["wait", 1.2], L.press(0, 0.42, 0.6, 0.55, [0, -1, 0], [1, 0, 0], 0.9, 0.4), ["wait", 1.8], ["lap", 0, 0.9], ["say", "My turn.", 1.3], ["wait", 4]] };
  },
  // Jib, crouched over tools laid out by size; the pan is where the floor is bad
  jib(L) {
    L.box(-0.52, 0, 0.42, 0.42, 0.01, 0.78, [0.3, 0.26, 0.2], TAIL_SOFT); for (let i = 0; i < 7; i++) L.box(-0.46 + i * 0.12, 0.01, 0.74 - 0.05 - i * 0.034, -0.43 + i * 0.12, 0.034, 0.74, [0.58, 0.58, 0.62], TAIL_PLAIN); L.box(0.55, 0, 0.42, 0.8, 0.06, 0.67, [0.2, 0.2, 0.22], TAIL_PLAIN); L.box(0.66, 0.035, 0.67, 0.7, 0.055, 0.88, [0.2, 0.2, 0.22], TAIL_PLAIN); L.box(-0.86, 0, 0.5, -0.72, 0.05, 0.6, [0.7, 0.55, 0.34], TAIL_SOFT); L.handlamp(-0.72, 0, 0.3, { power: 2.4, reach: 4 });
    const pick = i => [L.gaze("face", -0.44 + i * 0.12, 0.02, 0.65), L.press(1, -0.44 + i * 0.12, 0.045, 0.7, [0, -1, 0], [0, 0, -1], 0.7, 0.6), ["wait", 0.9]]; // prettier-ignore
    return { x: -0.1, z: 1.06, face: -Math.PI / 2, acts: [["set", "crouchWant", 1], ["set", "leanWant", 0.5], ...pick(2), ...pick(4), ...pick(3), ["say", "Tools first.", 1.4], ["rest", 1, 0.7], ["wait", 1.4], L.gaze("face", 0.6, 1.5, 3), ["wait", 2.4], ["say", "... Rats.", 1.3], ["wait", 2]] };
  },
  // Halla and a crate of somebody's spoons: what she has looked at lies in rows
  halla(L) {
    const h = L.table(0.2, 0.42, 1.3, 0.56, 0.84); L.box(0.36, h, 0.24, 0.76, h + 0.16, 0.27, [0.44, 0.33, 0.22], TAIL_PLAIN); L.box(0.36, h, 0.57, 0.76, h + 0.16, 0.6, [0.44, 0.33, 0.22], TAIL_PLAIN); L.box(0.36, h, 0.27, 0.39, h + 0.16, 0.57, [0.44, 0.33, 0.22], TAIL_PLAIN); L.box(0.73, h, 0.27, 0.76, h + 0.16, 0.57, [0.44, 0.33, 0.22], TAIL_PLAIN);
    for (let i = 0; i < 12; i++) L.box(0.41 + 0.24 * hash(i), h + 0.02 + i * 0.006, 0.3 + 0.2 * hash(i * 3), 0.43 + 0.24 * hash(i), h + 0.03 + i * 0.006, 0.4 + 0.15 * hash(i * 3), [0.7, 0.7, 0.72], TAIL_PLAIN);
    for (let i = 0; i < 10; i++) { const x = -0.36 + (i % 5) * 0.11, z = 0.25 + Math.floor(i / 5) * 0.2; L.box(x, h, z, x + 0.01, h + 0.006, z + 0.1, [0.7, 0.7, 0.72], TAIL_PLAIN); L.box(x - 0.01, h, z + 0.1, x + 0.02, h + 0.009, z + 0.145, [0.7, 0.7, 0.72], TAIL_PLAIN); } L.handlamp(0.3, h, 0.62, { power: 2, reach: 4 });
    return { x: 0.14, z: 1.06, face: -Math.PI / 2, acts: [["set", "leanWant", 0.2], L.gaze("face", 0.56, 0.95, 0.42), L.press(1, 0.5, 0.98, 0.52, [0, -1, 0], [0.3, 0, -1], 0.8, 0.7), ["sfx", "clank", 0.1], ["wait", 1.2], L.press(1, 0.58, 0.96, 0.52, [0, -1, 0], [0.3, 0, -1], 0.4, 0.7), ["wait", 0.9], ["rest", 1, 0.6], L.gaze("face", -0.1, 0.86, 0.45), L.press(0, -0.06, 0.86, 0.55, [0, -1, 0], [0, 0, -1], 0.8, 0.5), ["wait", 1.4], ["say", "Ours. ... Ours.", 1.8], ["wait", 1.8], ["rest", 0, 0.7]] };
  },
}; // prettier-ignore
addAside("face", { sign: 2, rooms: ["side", "rest", "hall", "heart", "set", "way"], size: [1.9, 1.4], when: (K, run) => !run.tale && run.company === "nobody" && !!tailFaceDue(K), build(L) {
  const K = tailKept(), id = (TAIL.run.mind.face ||= tailFaceDue(K)), F = TAIL_FACES[id]; // prettier-ignore
  if (!F) return;
  const who = F.who(K), d = FOLK[who], P = TAIL_FACE_AT[id](L), q = L.at(P.x || 0, 0, P.z || 1), s = P.seat && L.at(P.seat[0], 0, P.seat[1]), at = [0, 0, 0], p = () => PEOPLE.find(v => v.id === "face" && v.feet); // prettier-ignore
  L.K.who({ id: "face", ...d, name: F.name || d.name, look: { ...d.look }, x: q[0], z: q[2], yaw: L.yaw(P.face ?? Math.PI / 2), lines: undefined, acts: P.acts, ...(P.arms && { arms: P.arms }), ...(s && { seat: { x: s[0], z: s[2], h: P.seat[2], yaw: L.yaw(P.seat[3]) } }) });
  L.K.use({ who: "face", near: 2.3, at: () => { const o = p(); return o ? vset(at, o.neck.p[0], o.neck.p[1] + 0.1, o.neck.p[2]) : [0, -50, 0]; }, say: () => (TALK.on || !p() ? "" : "Talk"), go: () => { const o = p(), met = (K.met ||= []).includes(id); met || (K.met.push(id), tailSaveNow()); personLook(o, "you"); talkOpen(o, { start: met ? "b" : "a", nodes: F.talk(K) }, () => personLook(o, null)); } }); // prettier-ignore
  L.K.tick(() => { const o = p(); if (o && !TALK.on && !TAIL.run.mind.hailed && len2(o.x - BODY.x, o.z - BODY.z) < 4.5 && useSees([o.x, 1.6, o.z], [BODY.x, 1.4, BODY.z])) ((TAIL.run.mind.hailed = true), personLook(o, "you"), say(o, F.hail, 3.5)); }); // prettier-ignore
} }); // prettier-ignore
