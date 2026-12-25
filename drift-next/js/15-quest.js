// ===== quest: the story as a list of steps: what to do, where, and when it is done =====
const QUEST = { on: false, step: "", t: 0, dressed: false, cells: 3, showCells: 0, beats: [], calls: 0 };
const hobMan = () => bodyPeople().find(p => p.id === "hob");
// is Hob at your door?
const questHobNear = () => {
  const p = hobMan(),
    k = spot("knock");
  return len2(p.at[0] - k[0], p.at[2] - k[1]) < 0.7;
};
// what the place says of a thing the story uses (berth-row.js, `spots`)
const spot = k => (PLACE.story && PLACE.story[k]) || {};
// a voice from behind a wall: said at a place, with where it comes from
const voiceAt = (name, where, at, voice) => ({ name, where, at, voice, id: "far:" + name });
// play a scene of 13 when it knows it; else says false
function questScene(id, then) {
  return typeof scenePlay === "function" && !!hobMan() && callSafe("scenePlay", scenePlay, id, then) !== false;
}
// things that happen at set times from now: [seconds, () => {}]
const questBeats = list => QUEST.beats.push(...list.map(([t, f]) => ({ t, f })));
// (what is said at the door, and every answer: HOB_DOOR in content/choices.js)
const HOB_VOICE = "old";
const HOB_CALLS = [
  "Kid? You in there? It's Hob.",
  "Open up, kid. It's about the rent.",
  "I can hear you in there. Open the door.",
  "Kid. Door. Now. I haven't got all day.",
];
// The steps, in order. line: what to do now; mark: where; begin: once, as it starts; tick: every frame; done: then the next begins.
// back: the step to start from when you come back to a save made in this one
const STORY = [
  {
    id: "wake",
    line: "",
    begin: () => {
      questLie();
      const hob = voiceAt("Hob", "down the row", questHall(-7), "old"),
        n = voiceAt("Neighbour", "down the row", questHall(-7.4), "woman");
      questBeats([
        [1.2, () => sfx("knocks", hob.at, 0.6)],
        [1.9, () => say(hob, "Rent.", 1.6)],
        [3.7, () => say(n, "Two days, Hob. Two days.", 2.2)],
        [6.2, () => sfx("doorShut", n.at, 0.6)],
      ]);
    },
    done: () => !BODY.pose,
  },
  {
    id: "dress",
    line: "Put your clothes on: they hang in the locker",
    mark: () => val(spot("locker").at),
    done: () => QUEST.dressed && !ACT,
  },
  {
    id: "knock",
    line: "",
    mark: () => vec.add(spot("doorCell").at, [0, 1.3, 0]),
    begin: () => {
      QUEST.next = 0;
      questBeats([[0.7, () => say(voiceAt("Through the wall", "", questWall(), "muffled"), "Thirty-one. He's coming.", 2.6)]]);
    },
    tick: dt => {
      // he comes to your door, knocks, calls, and tries again when you let him wait
      const D = spot("doorCell"),
        at = vec.add(D.at, [0, 1.4, 0]);
      if (D.want || (QUEST.next -= dt) > 0) return;
      QUEST.next = 99;
      const call = () => {
        if (QUEST.step !== "knock" || D.want) return;
        QUEST.next = 8;
        hudLine("Somebody is at the door");
        say(voiceAt("Hob", "through the door", at, HOB_VOICE), HOB_CALLS[QUEST.calls++ % HOB_CALLS.length]);
      };
      if (questScene("hobknock", call)) return;
      sfx("knocks", at, 1);
      questBeats([[1.2, call]]);
    },
    // the door is open and he stands there (open it early and you see him coming)
    done: () => spot("doorCell").open > 0.75 && (!hobMan() || questHobNear()),
  },
  {
    id: "hob",
    line: "",
    back: "knock",
    begin: () => {
      QUEST.busy = true;
      HUD.bubbles.forEach(b => (b.t = 0));
      questScene("hobdoor");
      questBeats([[0.5, () => talkOpen(hobMan() || voiceAt("Hob", "", vec.add(spot("doorCell").at, [0, 1.6, -0.6]), "old"), HOB_DOOR, hobDone)]]); // prettier-ignore
    },
    done: () => !QUEST.busy,
  },
  {
    id: "lift",
    line: "Go down to the bar: the lift is at the end of the row",
    mark: () => val((spot("lift").call || {}).at),
    begin: () => fact("row.hob") && questScene("hobleave"),
    done: () => questInLift(0.3),
  },
  {
    id: "car",
    line: "Press the panel",
    back: "lift",
    mark: () => val((spot("lift").panel || {}).at),
    tick: () => !questInLift(-0.2) && questGo("lift"),
    done: () => QUEST.pressed && questInLift(0.1) && spot("lift").doors.every(d => d.open === 0),
  },
  {
    id: "ride",
    line: "",
    back: "lift",
    begin: () => {
      QUEST.pressed = false;
      questDown();
    },
    done: () => PLACE.id === "well",
  },
  { id: "down", line: "", back: "well", done: () => PLACE.id !== "well" || PLACE.arrived() },
  {
    id: "well",
    line: "Find the bar: a man in a hood wants a runner",
    mark: () => val(spot("bar").at),
    done: () => PLACE.id === "bar",
  },
  {
    id: "bar",
    line: "The man in the hood: he sits in the corner",
    mark: () => manWay(),
    begin: () => PLACE.id === "bar" && !fact("story.gunWanted") && !MINDS.keep.left && questBeats([[2.2, () => QUEST.step === "bar" && !QUEST.seated && hudTell("A hood in the corner. A full cup, and no hand on it", 4)]]),
    done: () => PLACE.id === "bar" && QUEST.seated,
  },
  // he tests you, and sends you off for a gun; or you get up before that
  {
    id: "test",
    line: "",
    back: "bar",
    begin: () => questBeats([[1.2, () => manTest(lay => (lay ? questGo("lay") : (questStand(), questGo(fact("story.gunWanted") ? "gun" : "bar"))))]]),
    done: () => false,
  },
  // no marker until somebody told you something (content/story.js)
  {
    id: "gun",
    line: () => gunTask(),
    mark: () => gunWay(),
    begin: () => (QUEST.asked = false),
    // (you may sit down with him all the same)
    tick: () => {
      if (!QUEST.seated) QUEST.asked = false;
      else if (!QUEST.asked && !storyGun()) ((QUEST.asked = true), manEmpty(questStand));
    },
    done: () => !!storyGun() && !TALK.on,
  },
  {
    id: "show",
    line: "You have a gun. Show it to the man in the hood",
    mark: () => manWay(),
    tick: () => !fact("story.gunShown") && !storyGun() && !BODY.pose && questGo("gun"),
    done: () => PLACE.id === "bar" && QUEST.seated && !TALK.on,
  },
  {
    id: "lay",
    line: "",
    back: "show",
    begin: () => {
      const tell = () => manReveal(() => (fact("bar.way") ? questGo("rise") : (questStand(), questGo("show"))));
      fact("story.gunShown") ? tell() : gunLay(tell);
    },
    done: () => false,
  },
  { id: "rise", line: "", back: "docks", begin: () => withRise(), done: () => QUEST.t > 5 && WITH.up && !BODY.pose },
  {
    id: "docks",
    line: "Walk with him to the docks: the orange door under the terrace",
    mark: () => withWay(),
    begin: () => WITH.on || withHere(),
    done: () => (PLACE.id === "docks" && DOCKS.step === "in") || PLACE.id === "lane",
  },
  {
    id: "board",
    line: () => (PLACE.id === "docks" ? "Shut the hatch, then take the helm" : "Take the helm"),
    mark: () => (PLACE.id === "docks" ? val(PLACE.uses.find(u => u.door === PLACE.doors.hatch).at) : null),
    begin: () => (afterSet(), WITH.on || withHere()),
    done: () => PLACE.id === "lane" && HELM.on,
  },
  { id: "out", line: "", back: "board", done: () => PLACE.id === "lane" && !HELM.away },
  { id: "raid", line: "", back: "board", begin: () => (afterSet(), fact("fall.downed") && factSet("fall.downed", false)), done: () => (HELM.won && HELM.t > HELM.won + 5) || HELM.dead > FALL_DOWN },
  { id: "end", line: "", back: "free", begin: () => ((WITH.on = false), (HUD.end = true), playStop("end")), done: () => !HUD.end },
  { id: "free", line: "", begin: () => questStand() },
];
let STEP_NOW = null;
const stepNow = () => (STEP_NOW && STEP_NOW.id === QUEST.step ? STEP_NOW : (STEP_NOW = STORY.find(s => s.id === QUEST.step)));
// begin a step
function questGo(id) {
  const s = STORY.find(q => q.id === id);
  if (!s) return;
  Object.assign(QUEST, { step: id, t: 0 });
  hudLine(val(s.line));
  if (typeof sceneStory === "function") sceneStory(id);
  if (s.begin) s.begin();
  saveNow();
}
// sit down on the chair across from the man, and get up again. The place says where: story.man.chair { at, seat: [x, z], yaw (the way you
// look when you sit), out: [x, z] where you stand beside it }
function questSit() {
  const c = spot("man").chair,
    f = BODY.y,
    e = bodyCam(1).eye,
    turn = BODY.yaw + Math.atan2(Math.sin(c.yaw - BODY.yaw), Math.cos(c.yaw - BODY.yaw)),
    [x, z] = c.seat,
    k = [Math.cos(c.yaw), Math.sin(c.yaw)],
    leg = (t, a, h, b) => [t, a[0], f + h, a[1], b[0], f + SELF.ankle, b[1], 0],
    back = [x - k[0] * 0.13, z - k[1] * 0.13],
    foot = [x + k[0] * 0.3, z + k[1] * 0.3];
  handFree(1);
  bodyPose([[0, e[0], e[1], e[2], BODY.yaw, BODY.pitch, 0], [1.0, c.out[0], f + 1.6, c.out[1], turn, -0.25, 0], [1.9, x, f + 1.38, z, turn, -0.3, 0], [2.5, x, f + 1.27, z, turn, -0.08, 0], [1e6, x, f + 1.27, z, turn, -0.08, 0]], null); // prettier-ignore
  BODY.pose.legs = [leg(0, [e[0], e[2]], 0.93, [e[0], e[2]]), leg(1.0, c.out, 0.92, c.out), leg(1.9, back, 0.56, foot), leg(2.5, back, 0.53, foot), leg(1e6, back, 0.53, foot)];
  if (!QUEST.on) BODY.pose.up = questStand; // (no story to get you up again: you do it yourself)
  sfx("cloth", null, 0.7);
  worldAfter(2.6, () => (QUEST.seated = true));
}
function questStand() {
  const c = spot("man").chair;
  if (!QUEST.seated || !c || !BODY.pose) return;
  QUEST.seated = false;
  const f = BODY.y,
    e = bodyCam(1).eye,
    y = BODY.yaw;
  sfx("cloth", null, 0.7);
  bodyPose([[0, e[0], e[1], e[2], y, BODY.pitch, 0], [0.8, e[0], f + 1.4, e[2], y, -0.25, 0], [1.6, c.out[0], f + WALK.eye, c.out[1], y, -0.05, 0]], saveNow);
  // (your hips over the seat, then over your feet beside the chair)
  const [x, z] = c.seat, cx = Math.cos(c.yaw), cz = Math.sin(c.yaw), foot = [x + cx * 0.3, f + SELF.ankle, z + cz * 0.3, 0]; // prettier-ignore
  BODY.pose.legs = [[0, x - cx * 0.13, f + 0.53, z - cz * 0.13, ...foot], [0.8, x - cx * 0.02, f + 0.68, z - cz * 0.02, ...foot], [1.6, c.out[0], f + 0.92, c.out[1], c.out[0], f + SELF.ankle, c.out[1], 0]]; // prettier-ignore
}
// every frame: the beats, then the step
function questTick(dt) {
  if (!QUEST.on) return;
  for (const b of QUEST.beats) if ((b.t -= dt) <= 0) ((b.gone = true), b.f());
  for (let i = QUEST.beats.length; i--; ) if (QUEST.beats[i].gone) QUEST.beats.splice(i, 1);
  QUEST.t += dt;
  withTick(dt);
  hintTick(dt);
  const s = stepNow();
  if (!s) return;
  if (s.tick) s.tick(dt);
  if (s === stepNow() && typeof s.line === "function") hudLine(s.line());
  if (s === stepNow() && s.done && s.done()) questGo(STORY[STORY.indexOf(s) + 1].id);
}
const questMark = () => {
  const s = stepNow();
  return (s && s.mark && s.mark()) || null;
};
// things the player did that a step may want to know (doors opened, doors knocked on)
function questEvent(what, d) {
  if (what === "knocked") questBeats([[1.1, () => QUEST.on && say(voiceAt("Behind the door", "", vec.add(d.at, [0, 1.4, 0]), "muffled"), KNOCKED[QUEST.said++ % KNOCKED.length])]]); // prettier-ignore
}
const KNOCKED = ["Not in.", "Go away. I pay tomorrow.", "...", "Wrong door, runner.", "Is that you, Hob? I'm asleep."];
// ---- the hands-on parts of the story ----
// lie in your bunk, looking up; E (or a step) gets you up: sit, legs over the side, stand
function questLie() {
  const B = spot("bunk"),
    [x, y, z] = B.at,
    h = [Math.cos(B.head), Math.sin(B.head)],
    o = [Math.cos(B.out), Math.sin(B.out)],
    near = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)), // turn the short way
    feet = near(0, B.head + Math.PI),
    out = near(feet, B.out),
    S = B.stand || [x + o[0] * (B.side || 0.95), z + o[1] * (B.side || 0.95)],
    end = near(out, B.look ?? out);
  bodyPose(
    [
      [0, x + h[0] * 0.62, y + 0.2, z + h[1] * 0.62, feet, 0.95, 0.05],
      [0.55, x + h[0] * 0.5, y + 0.36, z + h[1] * 0.5, feet, 0.35, 0.02],
      [1.25, x + h[0] * 0.16 + o[0] * 0.05, y + 0.72, z + h[1] * 0.16 + o[1] * 0.05, lerp(feet, out, 0.25), -0.18, 0],
      [2.1, x + o[0] * 0.24, y + 0.7, z + o[1] * 0.24, out, -0.32, -0.02],
      [2.55, x + o[0] * 0.42, Math.max(y + 0.66, 1.05), z + o[1] * 0.42, out, -0.42, 0],
      [3.4, S[0], WALK.eye - WALK.bob * 2, S[1], end, -0.05, 0],
    ],
    saveNow,
    true,
  );
  BODY.pose.bed = y; // your hands lie on it
  // and its long edge on your side: a point of it, and the way out over it
  const m = solidNear(x, z, 0.1).find(s => s[0] < x && s[3] > x && s[2] < z && s[5] > z && Math.abs(s[4] - y) < 0.03),
    half = m ? Math.max(Math.abs(o[0]) * (o[0] > 0 ? m[3] - x : x - m[0]), Math.abs(o[1]) * (o[1] > 0 ? m[5] - z : z - m[2])) : 0.43;
  BODY.pose.edge = [x + o[0] * half, z + o[1] * half, o[0], o[1]];
  // your hips and your feet on the way: along the bed, over its edge, on the deck, under you
  const hip = y + 0.11,
    F = SELF.ankle,
    key = (t, hb, ho, hy, fb, fo, fy, flat) => [t, x + h[0] * hb + o[0] * ho, hy, z + h[1] * hb + o[1] * ho, x + h[0] * fb + o[0] * fo, fy, z + h[1] * fb + o[1] * fo, flat], // prettier-ignore
    back = SELF.back;
  BODY.pose.legs = [
    key(0, 0, 0, hip, -0.8, 0, y + 0.1, 1),
    key(0.6, 0, 0, hip, -0.78, 0.02, y + 0.12, 1),
    key(1.2, 0, 0.04, hip, -0.55, 0.3, y + 0.16, 0.85),
    key(1.65, 0, 0.12, hip, -0.3, 0.66, y + 0.06, 0.3),
    key(2.1, 0, 0.2, hip, 0, 0.72, F, 0),
    key(2.6, 0, 0.36, hip + 0.1, 0, 0.74, F, 0),
    [3.4, S[0] - Math.cos(end) * back, 0.94, S[1] - Math.sin(end) * back, S[0] - Math.cos(end) * back, F, S[1] - Math.sin(end) * back, 0],
  ];
}
function questRise() {
  const p = BODY.pose;
  if (!p || !p.hold) return;
  p.hold = false;
  sfx("cloth", null, 0.7);
  // a hand on the edge of the mattress as you swing round and push yourself up
  const B = spot("bunk"),
    o = [Math.cos(B.out), Math.sin(B.out)],
    h = [Math.cos(B.head), Math.sin(B.head)],
    s = -o[1] * h[0] + o[0] * h[1] > 0 ? 1 : -1;
  questBeats([
    [0.75, () => handTouch(s, { at: [B.at[0] + h[0] * 0.36 + o[0] * 0.3, B.at[1], B.at[2] + h[1] * 0.36 + o[1] * 0.3], n: [0, 1, 0], form: "flat" }, 0.4)], // prettier-ignore
    [2.35, () => handFree(s, 0.5)],
    [2.9, () => sfx("stepSoft", null, 0.5)],
  ]);
}
// take the clothes off their hook and put them on: the hand on the cloth, the cloth comes to you, arms into the sleeves, a pull at the cuff
function questDress() {
  const L = spot("locker"),
    m = L.clothes,
    s = HANDS.arms[1].goal ? 1 : -1;
  QUEST.busy = true;
  sfx("cloth", null, 1);
  if (m) handsGrab(s, m, true); // the clothes come along, hanging as they hung
  questBeats([
    [0.55, () => ((HANDS.hold = null), m && (m.hidden = true), (HANDS.wear = "day"), sfx("cloth", null, 0.8))],
    [1.0, () => questCuff()],
    [1.2, () => (QUEST.dressed = true)],
    [2.7, () => ((QUEST.busy = false), L.door && L.door.want && ((L.door.want = 0), sfx("locked", L.door.at, 0.3)))], // prettier-ignore
  ]);
}
// one arm across in front of you, and the other hand pulls its cuff straight
function questCuff() {
  const view = (f, r, u) => {
      const c = Math.cos(USE_CAM.yaw),
        q = Math.sin(USE_CAM.yaw);
      return [c * f - q * r, u, q * f + c * r];
    },
    arm = () => HANDS.arms[-1].parts["fore:day"].frame,
    cuff = () => handOut(arm(), [CUFF.at, CUFF.top, 0]); // the top of the left cuff, from the arm as it is drawn
  // your eyes go off to the lit wall beside the locker: the dark sleeves show against it
  const L = spot("locker");
  bodyGaze([L.at[0] - L.n[0] * 0.5 + L.n[2] * 0.85, 1.28, L.hang[2] - L.n[0] * 0.85 - L.n[2] * 0.5], 1.4);
  handTouch(-1, { at: () => vec.add(USE_CAM.eye, view(0.5, 0.05, -0.2)), n: [0, 1, 0], form: "loose", still: [0.3, 0.9, 0.12] }, 0.5);
  questBeats([
    [0.4, () => handTouch(1, { at: cuff, n: () => arm().y, form: "take", along: () => view(0.75, -0.55, 0) }, 0.42)],
    [1.0, () => sfx("cloth", null, 0.6)],
    [1.3, () => handFree(1, 0.42)],
    [1.4, () => handFree(-1, 0.5)],
  ]);
}
// where the cells lie in Hob's open hand, and what they are (a thing of 13), if he has them
function questCells() {
  const it = typeof SCENES !== "undefined" && SCENES.items && SCENES.items.cells;
  return it && it.F && it.by ? it : null;
}
// take the cells out of Hob's open hand: your fingers close on them from above, and they come along in yours
function questTake() {
  const hob = hobMan(),
    had = QUEST.cells,
    it = questCells(),
    top = it ? Math.max(...it.m.list.map(b => b.b[1])) : 0,
    lies = it ? vec.add(it.F.p, it.F.y, top) : vec.add(hob ? hob.at : [BODY.x, 0, BODY.z], [0, 1.05, 0]); // (his hand sways: yours goes to where it is now)
  bodyGaze(lies, 0.9);
  QUEST.busy = "take";
  useTouch({ at: lies, n: [0, 1, 0], form: "take", hold: 0.3, s: 1, time: 0.55 }, () => {
    QUEST.cells += 5;
    QUEST.showCells = 5;
    sfx("pickup", null, 0.8);
    if (it) (itemPut(it, [...it.F.p], 0), handsGrab(1, it.m));
    questBeats([
      [0.7, () => ((QUEST.busy = false), hob && say(hob, "Don't keep him waiting, kid. He's waited enough.", 2.4))],
      [0.75, () => ((HANDS.hold = null), it && (it.show = false))],
    ]);
  });
  questBeats([[3, () => QUEST.busy && ((QUEST.busy = false), QUEST.cells < had + 5 && (QUEST.cells = had + 5))]]); // (whatever happens, he goes on)
}
// the lift goes down: a jolt, and in that moment you are in the Well's own car, high up its shaft (js/17-world.js)
function questDown() {
  sfx("lift", null, 1);
  worldNear("well", true);
  worldAfter(0.35, () => ((BODY.lift += 0.045), worldJoin("well", { move: [0, WELL.top, 0], then: () => PLACE.ride() })));
}
// are you inside the lift, `in` metres past its doorsill?
function questInLift(pad) {
  const b = spot("lift").box;
  return !!b && BODY.x > b[0] + pad && BODY.x < b[2] - pad && BODY.z > b[1] + pad && BODY.z < b[3] - pad;
}
// a spot in the hall, dx along it from your door; and one behind your own wall
const questHall = dx => {
  const d = spot("doorCell").at || [BODY.x, 0, BODY.z],
    k = spot("knock");
  return [d[0] + dx, 1.5, k.length ? k[1] : d[2] - 1];
};
const questWall = () => {
  const B = spot("bunk"),
    h = [Math.cos(B.out), Math.sin(B.out)];
  return [B.at[0] - h[0] * 1.2, 1.2, B.at[2] - h[1] * 1.2];
};
// the point on the front of a hanging thing at height y (n: the way it looks out), measured on its boxes
function questFront(m, hang, n, y) {
  const ax = Math.abs(n[0]) > 0.5 ? 0 : 2,
    az = 2 - ax,
    out = Math.sign(n[ax]),
    p = [...hang];
  let far = -9;
  p[1] = y;
  p[az] += 0.07; // (beside its opening)
  for (const b of m ? m.list : [])
    if (b.a[1] + m.at[1] < y && b.b[1] + m.at[1] > y && b.a[az] + m.at[az] < p[az] && b.b[az] + m.at[az] > p[az]) far = Math.max(far, out * ((out > 0 ? b.b : b.a)[ax] + m.at[ax]));
  if (far > -9) p[ax] = out * far;
  return p;
}
// what of the place the story uses: rows for PLACE.uses. Called once the place stands
function questUses() {
  const L = spot("locker"),
    lift = spot("lift"),
    U = PLACE.uses,
    can = f => () => (QUEST.on ? f() : ""); // prettier-ignore
  if (L.at) {
    // square before the locker, so far off its face; and the front of the clothes at chest height, where your hand goes
    const standAt = (p, d) => [L.hang[0] * Math.abs(L.n[2]) + (p[0] + L.n[0] * d) * Math.abs(L.n[0]), L.hang[2] * Math.abs(L.n[0]) + (p[2] + L.n[2] * d) * Math.abs(L.n[2])],
      front = questFront(L.clothes, L.hang, L.n, 1.33);
    if (L.door)
      U.push({
        at: L.at,
        near: 1.9,
        say: can(() => (QUEST.busy || L.door.want ? "" : "Open the locker")),
        touch: { at: handRide(L.door, L.at), n: handRide(L.door, L.n, 0), form: "hook", hold: 0.3, stand: standAt(L.at, 0.74), look: [L.hang[0], 1.3, L.hang[2]], lookFor: 1.8 },
        go: () => ((L.door.want = 1), sfx("locker", L.door.at, 0.6), sfx("cloth", L.door.at, 0.2)),
      });
    U.push({
      at: () => val(L.hang) || val(L.at),
      near: 1.9,
      say: can(() => (QUEST.busy || QUEST.dressed || (L.door && L.door.open < 0.7) ? "" : "Put your clothes on")),
      touch: () => ({ at: front, n: L.n, form: "take", hold: 0.65, s: 1, stand: standAt(front, 0.8), look: [front[0], 1.32, front[2]], lookFor: 3.4 }),
      go: questDress,
    });
  }
  const chair = spot("man").chair;
  if (chair) U.push({ at: chair.at, near: 1.8, say: () => (BODY.pose || WITH.on || manGone() ? "" : "Sit down with him"), go: questSit });
  if (L.clothes && PLACE.id === "berth-row" && QUEST.on && QUEST.dressed) L.clothes.hidden = true; // (back from the Well: you wear them)
  if (spot("doorCell").at) spot("doorCell").guard = () => (QUEST.dressed ? "" : "Not like this. Put your clothes on first.");
  if (!lift.call) return;
  // its doors wait for people like every other door, only slower; they are shut until you call it
  for (const d of lift.doors) {
    d.open = d.want = 0;
    d.tick(0);
  }
  const open = () => lift.doors.some(d => d.want);
  U.push({
    at: lift.call.at,
    near: 1.9,
    say: () => (open() ? "" : "Call the lift"),
    touch: { ...lift.call, form: "press", hold: 0.22 },
    go: () => {
      sfx("button", val(lift.call.at));
      worldAfter(0.9, () => lift.doors.forEach(d => doorSet(d, true)));
    },
  });
  U.push({
    at: lift.panel.at,
    near: 1.9,
    say: () => (!open() || !questInLift(-0.1) ? "" : "Down to the Well"),
    touch: { ...lift.panel, form: "press", hold: 0.22 },
    go: () => {
      sfx("button", val(lift.panel.at));
      if (!QUEST.on || QUEST.step !== "car") return void worldAfter(0.5, () => liftLeave(lift.doors, questDown));
      QUEST.pressed = true;
      questBeats([[0.5, () => lift.doors.forEach(d => doorSet(d, false))]]);
    },
  });
}
// start the story from the top (the place has just been made)
function questStart() {
  Object.assign(QUEST, { on: true, step: "", dressed: false, cells: 3, showCells: 0, beats: [], calls: 0, said: 0, busy: false, pressed: false, seated: false, next: 0 }); // prettier-ignore
  ledgerIn(Object.fromEntries(Object.entries(LEDGER.facts).filter(([k]) => k.startsWith("you.")))); // (a new story, but still you)
  WORLD.mem = {};
  WITH.on = false;
  HANDS.wear = "night";
  if (spot("locker").clothes) spot("locker").clothes.hidden = false;
  questGo("wake");
}
const questSave = () => ({ step: QUEST.step, dressed: QUEST.dressed, cells: QUEST.cells, calls: QUEST.calls });
function questLoad(q) {
  Object.assign(QUEST, { on: true, dressed: !!q.dressed, cells: q.cells ?? 3, showCells: 0, beats: [], calls: q.calls || 0, said: 0, busy: false, pressed: false, seated: false }); // prettier-ignore
  WITH.on = false;
  HANDS.wear = QUEST.dressed ? "day" : "night";
  const m = spot("locker").clothes;
  if (m) m.hidden = QUEST.dressed;
  const s = STORY.find(k => k.id === q.step) || STORY[0];
  questGo(s.back || s.id);
}
// after the end card: the doors open again and the row is yours to walk
function questStay() {
  HUD.end = false;
  playGo();
}
