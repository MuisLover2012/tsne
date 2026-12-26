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
  "Kid? It's Hob. Are you up?",
  "It's only me, kid. Open the door.",
  "Take your time. I'll wait.",
  "Still here, kid.",
];
// The steps, in order. line: what to do now; mark: where; begin: once, as it starts; tick: every frame; done: then the next begins.
// back: the step to start from when you come back to a save made in this one
const STORY = [
  // you stand before the mirror where you just made yourself (36-who), dressed. A quiet moment; down the hall Hob is on his round
  {
    id: "mirror",
    line: () => (QUEST.washed || QUEST.busy === "wash" ? "A quiet morning in your room" : "A quiet morning. Wash your hands"),
    mark: () => !QUEST.washed && spot("basin").tap,
    begin: () => {
      questMirror();
      const far = dx => questHall(dx);
      questBeats([
        [6, () => QUEST.step === "mirror" && sfx("knocks", far(-7), 0.5)],
        [7.4, () => QUEST.step === "mirror" && say(voiceAt("Hob", "down the hall", far(-7), HOB_VOICE), "Morning, Dena. It's rent day.", 2.4)],
        [11.5, () => QUEST.step === "mirror" && sfx("doorShut", far(-7.4), 0.5)],
      ]);
    },
    done: () => (QUEST.washed ? QUEST.t > QUEST.washed + 3.5 : QUEST.t > 26),
  },
  {
    id: "knock",
    line: () => (QUEST.calls ? "Hob is at your door: open it" : "A quiet morning in your room"),
    mark: () => QUEST.calls && vec.add(spot("doorCell").at, [0, 1.3, 0]),
    begin: () => {
      QUEST.next = 0.6;
      QUEST.calls = 0;
      // (he comes from the last door he knocked at, not from the far end of the hall)
      const h = hobMan(),
        k = spot("knock");
      if (h && !spot("doorCell").want && len2(h.at[0] - k[0], h.at[2] - k[1]) > 6) personPlace(h, k[0] - 4.5, 1.7, 0);
    },
    tick: dt => {
      // he comes to your door, knocks, calls, and tries again when you let him wait
      const D = spot("doorCell"),
        at = vec.add(D.at, [0, 1.4, 0]);
      if (D.want || (QUEST.next -= dt) > 0) return;
      QUEST.next = 99;
      const call = () => {
        if (QUEST.step !== "knock" || D.want) return;
        QUEST.next = 9;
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
    line: "Talk to Hob",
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
// steps of older saves that are gone, and the one that stands for each now
const STEP_WAS = { wake: "mirror", dress: "mirror" };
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
let questMark = () => {
  const s = stepNow();
  return (s && s.mark && s.mark()) || null;
};
// things the player did that a step may want to know (doors opened, doors knocked on)
function questEvent(what, d) {
  if (what === "knocked") questBeats([[1.1, () => QUEST.on && say(voiceAt("Behind the door", "", vec.add(d.at, [0, 1.4, 0]), "muffled"), KNOCKED[QUEST.said++ % KNOCKED.length])]]); // prettier-ignore
}
const KNOCKED = ["Not in.", "Go away. I pay tomorrow.", "...", "Wrong door, runner.", "Is that you, Hob? I'm asleep."];
// ---- the hands-on parts of the story ----
// stand before the tall mirror, as the builder left you (its camera eases into your own: 36-who)
function questMirror() {
  const M = spot("mirror");
  if (!M.at) return;
  const far = M.at[0] - Math.cos(M.yaw) * 1.42;
  if (WHO.left && len2(WHO.left.x - M.at[0], WHO.left.z - M.at[2]) > 2) WHO.left = null; // (shut before you ever stood there)
  WHO.left ? bodyPlace(WHO.left.x, WHO.left.z, WHO.left.yaw) : bodyPlace(far, M.at[2], M.yaw);
  if (WHO.left) ((BODY.pitch = WHO.left.pitch), (WHO.ease = 1), stageNudge([M.at[0], M.at[1] + 0.24, M.at[2]], 2));
  M.lamp.on = 1;
  const D = PLACE.doors && PLACE.doors.bath;
  if (D) (Object.assign(D, { want: 1, open: 1 }), D.tick(0)); // (your washroom's door stands open)
  WHO.left = null;
}
// the basin: turn the tap, hold both hands in the water, shake them off
function questWash() {
  const B = spot("basin"),
    at = B.tap,
    f = B.at;
  QUEST.busy = "wash";
  B.water.hidden = false;
  for (let i = 0; i < 5; i++) worldAfter(i * 0.42, () => sfx("drip", at, 0.7));
  sfx("adhiss", at, 0.16);
  const cup = s => ({ at: () => [f[0] + 0.13 + Math.sin(time * 5) * 0.012, f[1] + 0.05, f[2] + s * 0.055 + Math.sin(time * 5 + s) * 0.008], n: [-0.25, 1, 0], along: () => [1, 0.1, -s * 0.25], form: "loose" });
  bodyGaze([f[0] + 0.05, f[1], f[2]], 3);
  questBeats([
    [0.5, () => (handTouch(1, cup(1), 0.5), handTouch(-1, cup(-1), 0.5))],
    [2.7, () => ((B.water.hidden = true), sfx("clank", at, 0.12), handFree(1, 0.6), handFree(-1, 0.6))],
    [3.0, () => sfx("drip", at, 0.5)],
    [3.3, () => ((QUEST.busy = false), (QUEST.washed = QUEST.t))],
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
      [0.7, () => ((QUEST.busy = false), hob && say(hob, "Come back in one piece, kid.", 2.4))],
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
// a spot in the hall, dx along it from your door
const questHall = dx => {
  const d = spot("doorCell").at || [BODY.x, 0, BODY.z],
    k = spot("knock");
  return [d[0] + dx, 1.5, k.length ? k[1] : d[2] - 1];
};
// what of the place the story uses: rows for PLACE.uses. Called once the place stands
function questUses() {
  const L = spot("locker"),
    lift = spot("lift"),
    U = PLACE.uses,
    can = f => () => (QUEST.on ? f() : ""); // prettier-ignore
  if (L.at) {
    // square before the locker, so far off its face
    const standAt = (p, d) => [L.hang[0] * Math.abs(L.n[2]) + (p[0] + L.n[0] * d) * Math.abs(L.n[0]), L.hang[2] * Math.abs(L.n[0]) + (p[2] + L.n[2] * d) * Math.abs(L.n[2])];
    if (L.door)
      U.push({
        at: L.at,
        near: 1.9,
        say: can(() => (QUEST.busy || L.door.want ? "" : "Open the locker")),
        touch: { at: handRide(L.door, L.at), n: handRide(L.door, L.n, 0), form: "hook", hold: 0.3, stand: standAt(L.at, 0.74), look: [L.hang[0], 1.3, L.hang[2]], lookFor: 1.8 },
        go: () => ((L.door.want = 1), sfx("locker", L.door.at, 0.6), sfx("cloth", L.door.at, 0.2)),
      });
  }
  const basin = spot("basin");
  if (basin.water)
    U.push({
      at: basin.tap,
      near: 1.7,
      say: () => (QUEST.busy || ACT || (QUEST.on && QUEST.washed) ? "" : "Wash your hands"),
      touch: { at: basin.tap, n: [-0.4, 1, 0], form: "take", hold: 0.3, s: 1, stand: basin.stand, look: basin.at, lookFor: 1.2 },
      go: questWash,
    });
  const chair = spot("man").chair;
  if (chair) U.push({ at: chair.at, near: 1.8, say: () => (BODY.pose || WITH.on || manGone() ? "" : "Sit down with him"), go: questSit });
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
  Object.assign(QUEST, { on: true, step: "", dressed: true, washed: 0, cells: 3, showCells: 0, beats: [], calls: 0, said: 0, busy: false, pressed: false, seated: false, next: 0 }); // prettier-ignore
  ledgerIn(Object.fromEntries(Object.entries(LEDGER.facts).filter(([k]) => k.startsWith("you.")))); // (a new story, but still you)
  WORLD.mem = {};
  WITH.on = false;
  HANDS.wear = "day"; // (in the clothes you chose before the mirror)
  questGo("mirror");
}
const questSave = () => ({ step: QUEST.step, dressed: QUEST.dressed, cells: QUEST.cells, calls: QUEST.calls });
function questLoad(q) {
  Object.assign(QUEST, { on: true, dressed: true, washed: 0, cells: q.cells ?? 3, showCells: 0, beats: [], calls: q.calls || 0, said: 0, busy: false, pressed: false, seated: false }); // prettier-ignore
  WITH.on = false;
  HANDS.wear = "day";
  const s = STORY.find(k => k.id === (STEP_WAS[q.step] || q.step)) || STORY[0];
  questGo(s.back || s.id);
}
// after the end card: the doors open again and the row is yours to walk
function questStay() {
  HUD.end = false;
  playGo();
}
