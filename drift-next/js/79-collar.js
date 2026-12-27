// ===== collar: the iron ring round your neck, and what Orsa Toll can do with it: a thing you see, a small lamp, a note, a rule with a clock and a reach, her voice in your ear =====
// What others call is in GRAND-NOTES.md, "Collar". In short: ringPut, ringOff, ringOn, ringRule, ringTime, ringCalm, ringHold, ringSafe, ringSay, ringDeaf, ringLearn, ringOnPerson, ringAllOut.
// How it feels: asleep it is only a weight and a dull amber point. It speaks when you are too far or too long: a tone, a blink, her voice. Then it counts, faster, and the world closes in.
const RING = {
  rule: null, // what she wants now: { secs, left, at, far, say, early, free, spare, fail, hold, done, line, ... }
  state: 0, // 0 asleep, 1 warns, 2 counts
  why: "", // "time" | "far" | "hold"
  over: 0, // how long you have been too far (s)
  beat: 0, // until the next blink
  blink: 0, // how bright the lamp is now, over its sleep
  safe: null, // where you come back to
  bang: null, // it went off: { t, why, then }
  deaf: "", // why she can't count now
  deafT: 0,
  hush: 0, // the second fork has quieted it for so long
  load: 1, // the fork is ready again at 1
  said: [], // what she still has to say
  near: 0, // how close the world has closed in, 0..1
  asked: 0,
  t: 0,
  lights: 0, // how many small lamps burn near you (03, 06): yours first
  lamps: new Float32Array(16),
  glow: new Float32Array(12),
  people: [],
  dead: false,
};
const RING_AMBER = [1, 0.5, 0.12];
const RING_FAR = 10; // seconds you may be too far before it goes
// what she says in it. One of a list at a time, none twice until all have been said. Folk may put in better ones
const RING_SAY = {
  half: ["You are halfway through your time. I'm telling you because I'd want to be told.", "Half gone. No hurry. I only count.", "That's half of it. Don't look at your hands, look at the work."],
  early: ["Start thinking about the way back.", "It's getting late out there. Come home while it's still your own idea."],
  ten: ["Now you should be running.", "I don't like this part either. Come in.", "Come in. Please. I've only the one of you."],
  far: ["That's far enough.", "You're thin on my dish. Come back a little.", "Not that way. I can hear you getting small."],
  back: ["There you are.", "Good. That's better for both of us.", "Thank you."],
  bang: ["You felt where it would have been. That's as near as I let it come. Go on, then.", "I had my thumb on it. I took it away again. I won't always be quick enough.", "Sit a moment. Everybody shakes. Then get up and do it again, sooner.", "I don't do that to be cruel. I do it so that you know I can stop."],
  lost: ["You went quiet just now. Where were you?", "I lost you for a bit. I don't like that. Say something, next time.", "There you are again. What's in there? Steam?"],
}; // prettier-ignore
const RING_WEAK = {
  steam: "The steam lies on the iron, and the note goes dull. In here she can't count you.",
  metal: "Metal on all sides, close by. The ring hears only itself. In here she can't count you.",
  water: "Water up to your collar, and the ring is quiet. Down here she can't count you.",
  note: "Two forks of one note, a hair apart: they drown each other out. For a few breaths the ring listens to yours.",
  mast: "All of the rings listen to one mast. No mast, no note.",
};

// ---------- what others call ----------
const ringOn = () => !!fact("ring.on") && !RING.dead;
const ringWorn = () => !!fact("ring.on"); // (dead, it is still round your neck)
const ringNow = () => (ringOn() ? RING.state : 0);
const ringLeft = () => (RING.rule && RING.rule.left !== undefined ? RING.rule.left : null);
const ringKnows = id => !!fact("ring.weak." + id);
// it closes round your neck
function ringPut(o = {}) {
  RING.dead = false;
  factSet("ring.dead", false);
  factSet("ring.on", true);
  RING.blink = 1;
  if (!o.quiet) (ringSound("shut"), ringTone(0.8), setTimeout(() => ringOn() && !STAGE.on && bodyFlinch(0.35), 60));
}
// it is off for good. how: "open" it opens with a click; "cut" it falls; "dead" it stays where it is, and is only iron
function ringOff(how = "open") {
  if (!ringWorn()) return;
  ringCalm();
  RING.said.length = 0;
  ringSound(how === "dead" ? "die" : how);
  if (how === "dead") return void ((RING.dead = true), factSet("ring.dead", true));
  factSet("ring.on", false);
  factSet("ring.off", how);
}
// a task under the ring. Another one takes the place of the one before
function ringRule(o = {}) {
  const r = { ...o };
  if (r.secs) r.left = r.secs;
  Object.assign(RING, { rule: r, state: 0, why: "", over: 0, beat: 0, told: "" });
  ringSafe();
  if (r.say) ringSay(r.say);
  return r;
}
const ringTime = secs => RING.rule && RING.rule.left !== undefined && (RING.rule.left = Math.max(1, RING.rule.left + secs));
// it is over: silent
function ringCalm() {
  if (RING.state > 1 && ringOn()) ringSound("rest");
  Object.assign(RING, { rule: null, state: 0, why: "", over: 0 });
}
// do this, or it goes: it counts from the first moment
const ringHold = (o = {}) => Object.assign(ringRule({ secs: 10, ...o }), { hold: true });
// from here again, if it goes off
function ringSafe() {
  if (!PLACE || BODY.pose) return;
  RING.safe = { place: PLACE.id, x: BODY.x, y: BODY.y, z: BODY.z, yaw: BODY.yaw, left: RING.rule ? RING.rule.left : undefined };
}
// Toll in your ear. Where she can't hear you, you can't hear her (o.must: say it anyway)
function ringSay(text, secs = 0, o = {}) {
  if (!text) return 0;
  if (!o.must && ringDeaf()) return (ringSound("hiss"), 0);
  const L = Array.isArray(text) ? text : [text];
  for (const q of L) RING.said.push([q, secs]);
  if (RING.said.length > 4) RING.said.splice(0, RING.said.length - 4);
  return L.reduce((n, q) => n + Math.max(secs, 1.9 + q.length * 0.055), 0);
}
const RING_VOICE = { name: "Toll", id: "toll", voice: { of: "woman", f: 158, rate: 0.86, sing: 0.7, breath: 0.4, gravel: 0.12, lp: 1900 } };
// one of her lines of that kind, none twice until all of them have been said
function ringWord(kind) {
  const L = RING_SAY[kind] || [], had = ((RING.had ||= {})[kind] ||= []); // prettier-ignore
  if (had.length >= L.length) had.splice(0, had.length - (L.length > 1 ? 1 : 0));
  const left = L.filter(q => !had.includes(q)), q = left[Math.floor(Math.random() * left.length)]; // prettier-ignore
  if (q) had.push(q);
  return q;
}
// the same, in the words Folk has for her when there are any (content/grand/folk.js)
const RING_KEYS = { far: "far", early: "late", ten: "count", back: "back", lost: "deaf" };
const ringTell = kind => (RING_KEYS[kind] && typeof tollSay === "function" && tollSay(RING_KEYS[kind])) || ringSay(ringWord(kind));
// why she can't hear or count you where you are now, or ""
const ringDeaf = () => (RING.hush > 0 ? "note" : RING.deaf);
function ringDeafHere() {
  const D = PLACE && PLACE.ringDeaf, x = BODY.x, z = BODY.z; // prettier-ignore
  if (!D && PLACE.id === "gather" && typeof gatherDeaf === "function") return gatherDeaf(x, z) || "";
  if (typeof D === "function") return D() || "";
  for (const d of D || []) {
    if (d.when && !d.when()) continue;
    if (d.box ? x > d.box[0] && z > d.box[1] && x < d.box[2] && z < d.box[3] : d.at && len2(x - d.at[0], z - d.at[1]) < (d.r || 1.5)) if (d.y === undefined || Math.abs(d.y - BODY.y) < 1.8) return d.why || "metal"; // prettier-ignore
  }
  const r = roomAt(x, BODY.y + 1, z);
  if (r && r.ringDeaf) return val(r.ringDeaf) || "";
  // steam that hangs in the air is enough by itself (22, 23: what hides you from a guard hides you from her)
  if (PLACE.fight || PLACE.id === "tug") for (const s of STEAM.all) if (s.thick > 0.6 && len2(s.at[0] - x, s.at[2] - z) < s.r * 0.8 && Math.abs(s.at[1] - BODY.y) < 1.6) return "steam";
  return "";
}
// you know one more thing about it
function ringLearn(id, words) {
  if (ringKnows(id)) return false;
  factSet("ring.weak." + id, true);
  hudTell(words || RING_WEAK[id] || "", 6);
  return true;
}
// your own fork against hers: for twelve seconds it hears nothing else
const RING_HUSH = { secs: 12, load: 26 };
const ringForkHas = () => ringKnows("note") || (typeof gearHas === "function" && gearHas("fork"));
function ringFork() {
  if (!ringOn() || !ringForkHas() || RING.load < 1 || RING.bang || (!RING.rule && !RING.state)) return false;
  Object.assign(RING, { hush: RING_HUSH.secs, load: 0 });
  ringSound("fork");
  ringLearn("note");
  return true;
}

// ---------- the clock ----------
// where you are allowed to be: how far from it you are, and how far you may
function ringReach() {
  const r = RING.rule, at = r && r.far && r.at ? val(r.at) : null; // prettier-ignore
  return at ? len2(BODY.x - at[0], BODY.z - at[1]) / r.far : 0;
}
function ringClock(dt) {
  RING.t += dt;
  ringSayTick();
  if (RING.bang) return ringBangTick(dt);
  if (!ringOn()) return ringQuiet(dt);
  // is there something round you that she can't hear through
  if ((RING.asked -= dt) < 0) {
    RING.asked = 0.15;
    const was = RING.deaf;
    RING.deaf = ringDeafHere();
    if (was && !RING.deaf && RING.deafT > 9 && RING.rule && RING.t - (RING.lostT ?? -99) > 45) ((RING.lostT = RING.t), ringTell("lost"));
  }
  RING.deafT = RING.deaf ? RING.deafT + dt : 0;
  if (RING.hush > 0) RING.hush -= dt;
  else if (RING.load < 1) RING.load = Math.min(1, RING.load + dt / RING_HUSH.load);
  const r = RING.rule, deaf = ringDeaf(); // prettier-ignore
  if (RING.deaf && RING.deafT > 1.5 && r && (RING.state || r.left !== undefined)) ringLearn(RING.deaf);
  if (!r) return ringQuiet(dt);
  // in a scene, a talk or a fall nothing counts against you
  const still = stageHolds() || (TALK.on && !r.hold) || FIGHT.down || (r.free && r.free()) || TRADE.on || !!WORLD.next?.wait;
  if (r.done && r.done()) return ringCalm();
  if (deaf || still) return ringQuiet(dt, true);
  const d = ringReach();
  if (d > 1) RING.over += dt;
  else RING.over = Math.max(0, RING.over - dt * 3);
  if (r.left !== undefined) r.left = Math.max(0, r.left - dt);
  const gone = RING.over > 0 ? RING_FAR - RING.over : Infinity, left = r.left ?? Infinity, was = RING.state; // prettier-ignore
  const far = gone < left, n = Math.min(gone, left); // prettier-ignore
  RING.why = r.hold ? "hold" : far || (d > 0.86 && left > 30) ? "far" : left < Infinity ? "time" : "";
  RING.state = d > 1 || left <= 10 || r.hold ? 2 : d > 0.86 || left <= 30 ? 1 : 0;
  // her voice, at the few moments it helps
  if (d > 0.86 && RING.told !== "far" && RING.t - (RING.farT ?? -99) > 12) ((RING.told = "far"), (RING.farT = RING.t), ringTell("far"));
  if (d < 0.8 && RING.told === "far") ((RING.told = ""), RING.out && ringTell("back"), (RING.out = false));
  if (RING.over > 3) RING.out = true;
  if (r.secs && !r.hold) {
    if (r.secs > 100 && left < r.secs / 2 && !r.s1) ((r.s1 = true), ringTone(0.35), (RING.blink = 1), ringTell("half"));
    if (left < 30 && !r.s2 && r.secs > 40) ((r.s2 = true), (r.early ? ringSay(r.early) : ringTell("early")));
    if (left < 10 && !r.s3 && r.secs > 15) ((r.s3 = true), ringTell("ten"));
  }
  // the lamp and the tone: once in two seconds when it warns; then once a second, and faster
  if (RING.state) {
    if ((RING.beat -= dt) <= 0) {
      const k = clamp(n / 10, 0, 1);
      RING.beat = RING.state === 1 ? 2.1 : lerp(0.13, 1, k);
      RING.blink = 1;
      RING.state === 1 ? ringTone(0.4) : ringSound("count", 1 - k);
    }
  } else RING.beat = 0.2;
  if (was < 2 && RING.state === 2) ((RING.beat = 0.8), (RING.blink = 1), ringSound("count", 0));
  RING.near += ((RING.state === 2 ? 0.25 + 0.75 * (1 - clamp(n / 10, 0, 1)) : 0) - RING.near) * Math.min(1, dt * 5);
  RING.blink = Math.max(0, RING.blink - dt / (RING.state === 2 ? 0.22 : 0.6));
  if (n <= 0) ringGo(RING.why);
}
// nothing counts (`held`: only for now)
function ringQuiet(dt, held) {
  RING.blink = Math.max(0, RING.blink - dt / 0.6);
  RING.near += (0 - RING.near) * Math.min(1, dt * 4);
  if (RING.near < 0.004) RING.near = 0;
  RING.state = 0;
  if (!held) RING.over = 0;
}
// it goes
function ringGo(why = "time", then) {
  const r = RING.rule;
  if (RING.bang) return;
  if (r && r.fail && r.fail(why) === true) return ringCalm();
  factAdd("ring.debt", 1);
  factAdd("ring.bangs", 1);
  RING.bang = { t: 0, why, then, stop: false, left: r ? (r.left ?? null) : null };
  RING.said.length = 0;
  stageSub("");
  if (typeof tailHush === "function") tailHush();
  ringSound("bang");
}
function ringBangTick(dt) {
  const B = RING.bang;
  B.t += dt;
  RING.near = Math.max(0, RING.near - dt * 6);
  RING.blink = B.t < 0.28 ? 1 : 0;
  INPUT.f = INPUT.s = 0;
  if (B.t > 0.28 && !B.white) ((B.white = true), stageShake(1, 0.5), ringVeil(1));
  if (B.t > 1.9 && !B.stop) {
    B.stop = true;
    const r = RING.rule, S = RING.safe; // prettier-ignore
    FIGHT.hp = Math.max(FIGHT.hp, FIGHT.max * 0.6);
    if (B.then) callSafe("ring", B.then);
    else if (r && r.spare) callSafe("ring spare", r.spare, B.why);
    else if (S && S.place === PLACE.id) (bodyPlace(S.x, S.z, S.yaw, S.y), (BODY.pitch = -0.5));
    if (RING.rule === r && r) {
      // (time to do it right: what you had there, and never under forty seconds, or the whole if the whole is less)
      if (r.left !== undefined) r.left = Math.min(r.secs, Math.max(40, S && S.left !== undefined ? S.left : 0, r.secs * 0.3));
      Object.assign(r, { s2: r.left < 30, s3: false });
    }
    Object.assign(RING, { over: 0, state: 0, told: "" });
  }
  if (B.t > 2.5 && !B.up) ((B.up = true), ringVeil(0), bodyPlace(BODY.x, BODY.z, BODY.yaw, BODY.y), (BODY.pitch = -0.7), bodyGazeUp());
  if (B.t > 4) ((RING.bang = null), ringSay(ringWord("bang"), 0, { must: true }));
}
// (you come to with your eyes on the deck, and look up)
const bodyGazeUp = () => bodyGaze([BODY.x + Math.cos(BODY.yaw) * 3, BODY.y + 1.5, BODY.z + Math.sin(BODY.yaw) * 3], 1.6, 0.05, 0, 2.2);
const bodyFlinch = k => stageShake(k, 0.4);

// ---------- her voice, one line after another ----------
function ringSayTick() {
  if (!RING.said.length || STAGE.subT > 0 || TALK.on || RING.bang) return;
  const [text, secs] = RING.said.shift(), T = (typeof FOLK === "object" && FOLK.toll) || {}; // prettier-ignore
  ringSound("open");
  stageSub(text, { name: "Toll", id: "toll", voice: T.voice || RING_VOICE.voice }, secs);
}

// ---------- the sound: warm iron, and a tuning fork ----------
// It goes past the world's own way out, so that the world can close in round it (g.near) while the ring stays clear
{
  const graph = soundGraph;
  soundGraph = C => {
    const g = graph(C);
    // all but the ring goes through this one: open, or dull as under a blanket
    const f = C.createBiquadFilter(), shelf = C.createBiquadFilter(); // prettier-ignore
    f.type = "lowpass";
    f.Q.value = 0.4;
    f.frequency.value = Math.min(18000, C.sampleRate * 0.45);
    shelf.type = "highshelf";
    shelf.frequency.value = 4000;
    shelf.gain.value = -6;
    g.master.disconnect();
    g.master.connect(f);
    f.connect(shelf);
    shelf.connect(g.limit);
    g.near = f;
    g.ring = C.createGain();
    g.ring.connect(shelf);
    return g;
  };
}
const RING_NOTE = 440; // (an A: the score's own Toll is tuned to it, 71)
const RING_SFX = {
  // the fork: one clear note, a second one a hair off so that it beats slowly, and the clang of the first touch
  tone(k, v) {
    k.tone("sine", RING_NOTE, RING_NOTE * 0.999, 1.5, 0.16 * v, 0, 0.012);
    k.tone("sine", RING_NOTE * 1.004, RING_NOTE * 1.003, 1.2, 0.08 * v, 0, 0.02);
    k.tone("sine", RING_NOTE * 2.76, RING_NOTE * 2.75, 0.16, 0.022 * v, 0, 0.004);
    k.tone("sine", 98, 97, 0.5, 0.12 * v, 0, 0.02); // (the iron, felt more than heard)
  },
  // it counts: a short hard touch of the same iron, higher as it gets nearer
  count(k, v) {
    const f = RING_NOTE * (1 + 0.5 * v);
    k.tone("sine", f, f * 0.998, 0.22, 0.13 + 0.05 * v, 0, 0.005);
    k.tone("sine", f * 2.02, f * 2, 0.07, 0.025, 0, 0.004);
    k.tone("sine", 104, 70, 0.12, 0.2, 0, 0.005);
  },
  rest(k) {
    k.tone("sine", RING_NOTE, RING_NOTE * 0.5, 0.9, 0.09, 0, 0.02);
    k.tone("sine", 98, 80, 0.5, 0.1, 0, 0.02);
  },
  shut(k) {
    k.nz(0.05, 1900, 700, 0.3, "bandpass", 1.4);
    k.tone("sine", 210, 120, 0.12, 0.34);
    k.tone("sine", 95, 52, 0.22, 0.4, 0.02);
    k.nz(0.3, 700, 300, 0.05, "bandpass", 3, 0.09, 0.05); // the pin turning home
    k.tone("sine", 140, 90, 0.1, 0.3, 0.42);
  },
  open(k) {
    k.nz(0.03, 1200, 700, 0.035, "bandpass", 1.5);
  },
  hiss(k) {
    k.nz(0.5, 900, 600, 0.03, "bandpass", 0.7, 0, 0.1);
  },
  cut(k) {
    RING_SFX.shut(k);
    for (const [at, f] of [[0.55, 330], [0.78, 300], [0.93, 352]]) (k.tone("sine", f, f * 0.98, 0.3, 0.14, at), k.tone("sine", f * 2.7, f * 2.6, 0.12, 0.03, at), k.nz(0.05, 1500, 600, 0.14, "bandpass", 1, at)); // prettier-ignore
  },
  die(k) {
    k.tone("sine", RING_NOTE, RING_NOTE * 0.25, 1.8, 0.14, 0, 0.02);
    k.tone("sine", RING_NOTE * 1.004, RING_NOTE * 0.24, 1.7, 0.08, 0, 0.02);
    k.nz(0.03, 1500, 700, 0.12, "bandpass", 1.5, 1.75);
  },
  // your own fork against hers: the two of them beat, and sink into one another
  fork(k) {
    k.nz(0.02, 1500, 900, 0.12, "bandpass", 1.5);
    k.tone("sine", RING_NOTE * 1.03, RING_NOTE * 1.003, 2.6, 0.15, 0, 0.01);
    k.tone("sine", RING_NOTE, RING_NOTE, 2.4, 0.11, 0, 0.05);
    k.tone("sine", RING_NOTE * 2.78, RING_NOTE * 2.76, 0.4, 0.02, 0, 0.005);
  },
  // it goes off: the note draws in, one short hard blow, and then only your own ears
  bang(k) {
    k.tone("sine", RING_NOTE * 1.5, RING_NOTE * 3, 0.27, 0.12, 0, 0.03);
    k.nz(0.05, 5200, 900, 0.95, "lowpass", 0.7, 0.28, 0.002);
    k.nz(0.5, 1400, 90, 0.7, "lowpass", 0.7, 0.285, 0.003);
    k.tone("sine", 120, 30, 0.6, 0.9, 0.28, 0.003);
    k.tone("sine", 2100, 2060, 2.4, 0.02, 0.4, 0.25);
  },
};
function ringSound(name, v = 1) {
  const g = SOUND.g, make = RING_SFX[name]; // prettier-ignore
  if (!g || !g.ring || !make || SOUND.vol <= 0) return;
  g.ring.gain.value = g.master.gain.value;
  make(soundKit(g, g.ring, 1, g.C.currentTime + 0.01), v);
}
const ringTone = (k = 0.6) => ringSound("tone", k);
// the world grows dull as it counts
function ringNearSound() {
  const g = SOUND.g, n = Math.round(RING.near * 20) / 20; // prettier-ignore
  if (!g || !g.near || RING.heard === n) return;
  RING.heard = n;
  g.near.frequency.setTargetAtTime(Math.min(18000, g.C.sampleRate * 0.45) * (1 - n) ** 3 + 420, g.C.currentTime, 0.12);
}

// ---------- the thing itself ----------
// worn iron: a band of small plates, a hinge behind the left ear, a pin at the right, a housing before the throat with a small amber lens in it, and her label.
// Its zero is the middle of the neck, y up, z ahead; R: how wide (m). which: "iron" the ring, "low" the lens asleep, "lit" the lens as it blinks
function ringShape(m, which, R, k = 1, no = 7) {
  const put = (x0, y0, z0, x1, y1, z1, c, o) => m.box(x0, y0, z0, x1, y1, z1, c, { solid: false, ...o }),
    Z = R * 1.06, zf = Z + 0.005 * k; // prettier-ignore
  if (which !== "iron") {
    const lit = which === "lit", s = lit ? 0.0125 * k : 0.011 * k; // prettier-ignore
    put(-s, -0.017 * k - s, zf + 0.026 * k, s, -0.017 * k + s, zf + (lit ? 0.0325 : 0.031) * k, lit ? [1, 0.6, 0.2] : [0.8, 0.36, 0.08], { glow: lit ? 1 : 0.4, lampless: true });
    // (a slit in the top of the housing: you see it blink when you look down at yourself)
    put(-0.012 * k, 0.011 * k, zf + 0.004 * k, 0.012 * k, 0.0135 * k, zf + 0.0105 * k, lit ? [1, 0.6, 0.2] : [0.5, 0.2, 0.05], { glow: lit ? 1 : 0.25, lampless: true });
    return;
  }
  const iron = [0.29, 0.26, 0.245], dark = [0.13, 0.115, 0.11], worn = [0.33, 0.28, 0.24], N = 22; // prettier-ignore
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) / N) * Math.PI * 2, x = Math.sin(a) * R, z = Math.cos(a) * Z, w = (Math.PI * (R + Z)) / N / 2 + 0.0016 * k, t = 0.0055 * k; // prettier-ignore
    const o = { turn: [0, Math.atan2(x / (R * R), z / (Z * Z)), 0], pivot: [x, 0, z], wear: 0.9 };
    put(x - w, -0.015 * k, z - t, x + w, 0.015 * k, z + t, i % 7 === 3 ? worn : iron, o);
    put(x - w, 0.0115 * k, z - t * 1.35, x + w, 0.0165 * k, z + t * 1.35, dark, o);
    put(x - w, -0.0165 * k, z - t * 1.35, x + w, -0.0115 * k, z + t * 1.35, dark, o);
  }
  // hinge and pin
  put(R * 0.93 - 0.008 * k, -0.021 * k, -Z * 0.42 - 0.009 * k, R * 0.93 + 0.012 * k, 0.021 * k, -Z * 0.42 + 0.009 * k, worn, { wear: 1 });
  put(-R * 0.93 - 0.012 * k, -0.019 * k, -Z * 0.42 - 0.011 * k, -R * 0.93 + 0.008 * k, 0.019 * k, -Z * 0.42 + 0.011 * k, dark, { wear: 1 });
  put(-R * 0.93 - 0.007 * k, 0.019 * k, -Z * 0.42 - 0.004 * k, -R * 0.93 + 0.001 * k, 0.027 * k, -Z * 0.42 + 0.004 * k, worn, { wear: 1 });
  // the housing before the throat: a small block with two bolts, a hooded lens, and what she files you under
  put(-0.027 * k, -0.036 * k, zf - 0.008 * k, 0.027 * k, 0.012 * k, zf + 0.02 * k, iron, { wear: 1 });
  put(-0.0225 * k, -0.031 * k, zf + 0.018 * k, 0.0225 * k, 0.007 * k, zf + 0.0265 * k, dark, { wear: 0.8 });
  put(-0.017 * k, -0.0035 * k, zf + 0.024 * k, 0.017 * k, 0.0 * k, zf + 0.036 * k, worn, { wear: 1 });
  put(-0.0145 * k, -0.0315 * k, zf + 0.026 * k, 0.0145 * k, -0.0035 * k, zf + 0.029 * k, [0.3, 0.15, 0.05], { lampless: true });
  for (const s of [-1, 1]) put(s * 0.018 * k - 0.0028 * k, 0.001 * k, zf + 0.026 * k, s * 0.018 * k + 0.0028 * k, 0.0056 * k, zf + 0.029 * k, worn, { wear: 1 });
  digits((a, b, c, d, e, f, g, o) => put(a, b, c, d, e, f, g, o), no, R * 0.62, -0.005 * k, Z * 0.86, 0.0034 * k, [0.62, 0.5, 0.36], 1);
}
const RING_PARTS = ["iron", "low", "lit"];
// yours: a part of your own body (08c), so mirrors, your shadow and the camera outside have it as well
{
  const build = selfBuild, place = selfPlace; // prettier-ignore
  selfBuild = room => {
    build(room);
    RING.mine = RING_PARTS.map(which => {
      const m = new Mover("self:ring", room, [0, -9, 0]);
      Object.assign(m, { person: true, self: true, hidden: true, mat: matMove(0, -9, 0), wear: "", up: 0, ringPart: which });
      ringShape(m, which, 0.094 * SELF.k, SELF.k);
      SELF.all.push(m);
      return m;
    });
    SELF.parts.ring = RING.mine;
  };
  selfPlace = cam => {
    place(cam);
    ringMine(cam);
  };
}
// where it lies on you this frame: { p, y: up through it, z: to your throat }. Standing it hangs askew on your collar bones; on your back it slips up them, its block to your chest
const RING_SEAT = { p: [0, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function ringSeat(cam) {
  const C = SELF.parts.chest && SELF.parts.chest[0], M = C && C.mat, k = SELF.k, S = RING_SEAT, flat = SELF.now.flat || 0; // prettier-ignore
  if (!M) return null;
  // the neck's joint, out of the chest's own place
  const up = NECK_UP * k + C.up - 0.046 * k, down = (typeof VIEW === "object" ? 1 - VIEW.k * (1 - VIEW.near) : 1) * clamp((-cam.pitch - 0.45) / 0.7, 0, 1), ah = 0.014 + 0.04 * down * (1 - flat), t = 0.16 + 0.42 * flat; // prettier-ignore
  for (let i = 0; i < 3; i++) {
    S.p[i] = M[12 + i] + M[4 + i] * (up - 0.075 * Math.max(down, flat)) + M[8 + i] * ah;
    S.y[i] = M[4 + i] + M[8 + i] * t;
    S.z[i] = M[8 + i] - M[4 + i] * t;
  }
  return S;
}
// it lies on your collar bones. Looking down you see it at the lower edge of the picture (a loose thing: it slides a little ahead)
function ringMine(cam) {
  const C = SELF.parts.chest && SELF.parts.chest[0], M = C && C.mat, k = SELF.k, L = RING.lamps, on = ringWorn(); // prettier-ignore
  RING.lights = 0;
  if (!on && RING.mine) for (const m of RING.mine) m.hidden = true;
  else if (M && RING.mine) {
    const { y, z } = ringSeat(cam), p = vecTo((RING.p ||= [0, 0, 0]), RING_SEAT.p); // prettier-ignore
    selfPut("ring", p[0], p[1], p[2], y[0], y[1], y[2], z[0], z[1], z[2], C.room);
    const b = ringOn() ? RING.blink : 0;
    for (const m of RING.mine) if ((m.ringPart === "lit" && b < 0.12) || (m.ringPart === "low" && !ringOn())) m.hidden = true;
    if (ringOn()) {
      for (let i = 0; i < 3; i++) L[i] = p[i] + M[8 + i] * (0.15 * k) + M[4 + i] * -0.03;
      ringGlow(b, RING.state === 2 ? 1.25 : 1);
    }
  }
  ringOthers(cam);
}
// one more small lamp for the card, at the place already written in RING.lamps
function ringGlow(b, k = 1) {
  const i = RING.lights++, s = (0.012 + 0.2 * b * b) * k; // prettier-ignore
  RING.lamps[i * 4 + 3] = 0.5 + 1.9 * b;
  for (let j = 0; j < 3; j++) RING.glow[i * 3 + j] = RING_AMBER[j] * s;
}
// on somebody's neck. o: { live: false (a dead one), R (wider: over a scarf), no: the number on it }
function ringOnPerson(p, o = {}) {
  if (!p || p.ring || !p.parts) return p && p.ring;
  o = typeof o === "object" ? o : {};
  const L = p.look || {}, R = o.R || (0.104 + (p.fat || 0) * 0.02 + (L.scarf !== undefined ? 0.018 : 0) + (L.top === "coat" || L.roll ? 0.018 : 0)) * p.k; // prettier-ignore
  const no = o.no ?? 2 + (([...String(p.id)].reduce((n, c) => n * 31 + c.charCodeAt(0), 3) >>> 0) % 9);
  p.ring = { lit: o.live !== false && !o.dark, blink: 0, R, up: (L.scarf !== undefined || L.top === "coat" || L.roll ? 0.35 : 0.342) * p.k, t: hash(no * 3.1) * 9, fast: 0, movers: [] };
  p.ring.movers = RING_PARTS.map(which => {
    const m = new Mover(p.id + ":ring", p.room, p.spot);
    Object.assign(m, { person: true, who: p, part: "ring", mat: new Float32Array(16), ringPart: which });
    m.mat.set(ONE);
    ringShape(m, which, R, p.k, no);
    PLACE.movers.push(m);
    p.movers.push(m);
    return m;
  });
  ringPose(p);
  return p.ring;
}
function ringPose(p) {
  const r = p.ring, C = p.parts.chest && p.parts.chest.mat; // prettier-ignore
  if (!C) return;
  for (const m of r.movers) {
    const M = m.mat, y = r.up - 0.033 * p.k, z = 0.012 * p.k, t = 0.2; // prettier-ignore
    for (let i = 0; i < 3; i++) {
      M[i] = C[i];
      M[4 + i] = C[4 + i] * 0.98 + C[8 + i] * t;
      M[8 + i] = C[8 + i] * 0.98 - C[4 + i] * t;
      M[12 + i] = C[12 + i] + C[4 + i] * y + C[8 + i] * z;
    }
    M[15] = 1;
    m.room = p.room;
    m.hidden = p.hidden || (m.ringPart === "low" && !r.lit) || (m.ringPart === "lit" && (!r.lit || r.blink < 0.12));
  }
}
// everybody's: the lamp's slow breath (one short blink in nine seconds), and the three nearest that shine really light what is round them
function ringOthers(cam) {
  const L = RING.people;
  L.length = 0;
  for (const p of PEOPLE) {
    const r = p.ring;
    if (!r) continue;
    const dt = clamp(time - (r.at ?? time), 0, 0.1);
    r.at = time;
    r.t += dt * (r.fast ? 1 : 0.11);
    r.blink = r.lit ? Math.max(0, 1 - (r.t % (r.fast || 1)) * (r.fast ? 5 : 14)) : 0;
    if (!r.lit || p.hidden) continue;
    const M = r.movers[0].mat;
    r.d = len3(M[12] - cam.eye[0], M[13] - cam.eye[1], M[14] - cam.eye[2]);
    if (r.d < 9) L.push(p);
  }
  if (L.length > 1) L.sort((a, b) => a.ring.d - b.ring.d);
  for (let i = 0; i < L.length && RING.lights < 4; i++) {
    const r = L[i].ring, M = r.movers[0].mat, j = RING.lights * 4, z = r.R * 1.06 + 0.075; // prettier-ignore
    for (let c = 0; c < 3; c++) RING.lamps[j + c] = M[12 + c] + M[8 + c] * z - M[4 + c] * 0.01;
    ringGlow(Math.max(r.blink, 0.12), r.fast ? 2.2 : 1);
  }
}
// the last night: every amber light goes out at one moment, yours as well
function ringAllOut() {
  for (const p of PEOPLE) if (p.ring) p.ring.lit = false;
  ringOff("dead");
}
{
  const write = poseWrite, steps = personSteps; // prettier-ignore
  poseWrite = p => {
    write(p);
    if (p.ring) ringPose(p);
  };
  // `ring: true` (or { live, R, no }) in somebody's row of `people`: they come with one on
  personSteps = function* (d, trial) {
    const p = yield* steps(d, trial);
    if (!trial && d.ring) ringOnPerson(p, d.ring);
    return p;
  };
}

// ---------- what you see on the glass of your eyes: the world closing in, one small sign, the white and the black ----------
{
  const box = document.createElement("div");
  box.id = "ring";
  box.innerHTML = '<i class="near"></i><i class="veil"></i><div id="ringsign"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="25"/><circle class="go" cx="32" cy="32" r="25"/><path d="M26 54h12v8H26z"/></svg><b></b><span></span><em></em></div>';
  const st = document.createElement("style");
  st.textContent = `#ring,#ring>i{position:absolute;inset:0;pointer-events:none}#ring{z-index:5;overflow:hidden}
#ring .near{opacity:0;background:radial-gradient(ellipse 62% 66% at 50% 52%,rgba(40,14,0,0) 34%,rgba(24,9,3,.72) 74%,#0a0504 100%)}
#ring .veil{opacity:0;background:#fff3df}
#ringsign{position:absolute;left:50%;top:7%;transform:translateX(-50%);display:flex;align-items:center;gap:.7em;opacity:0;transition:opacity .35s;color:#f3d7ab;font-size:clamp(14px,1.55vw,20px);text-shadow:0 1px 3px #000,0 0 9px #000;white-space:nowrap}
#ringsign.on{opacity:1}#ringsign svg{width:3em;height:3em;fill:none;stroke:#6b5644;stroke-width:5;overflow:visible}
#ringsign .go{stroke:#ee9a3c;stroke-dasharray:157;transform:rotate(90deg);transform-origin:50% 50%}#ringsign path{fill:#6b5644;stroke:none}
#ringsign.beat path{fill:#ffb14e}#ringsign b{position:absolute;left:0;width:3em;text-align:center;font-weight:600;font-variant-numeric:tabular-nums}
#ringsign em{font-style:normal;color:#ee9a3c;display:inline-block;width:1.2em;height:1.2em}#ringsign em::before{content:"";display:block;width:0;height:0;margin:.12em auto;border:.42em solid transparent;border-top:0;border-bottom:.85em solid #ee9a3c}
#ringsign.deaf{color:#a9b4bd}#ringsign.deaf .go{stroke:#5d6b76}`;
  document.head.appendChild(st);
  (document.getElementById("hud") || document.body).parentNode.appendChild(box);
}
const RING_EL = { near: document.querySelector("#ring .near"), veil: document.querySelector("#ring .veil"), sign: document.getElementById("ringsign") };
Object.assign(RING_EL, { go: RING_EL.sign.querySelector(".go"), n: RING_EL.sign.querySelector("b"), say: RING_EL.sign.querySelector("span"), way: RING_EL.sign.querySelector("em") });
// white at once and black right after (1), or open your eyes again (0)
function ringVeil(on) {
  const v = RING_EL.veil;
  v.style.transition = "none";
  v.style.background = on ? "#fff3df" : "#050406";
  v.style.opacity = 1;
  void v.offsetWidth;
  v.style.transition = on ? "background .16s ease-in .05s" : "opacity 1.3s ease-in";
  on ? (v.style.background = "#050406") : (v.style.opacity = 0);
}
const RING_SEEN = { near: -1, on: false, n: "", say: "", arc: -1, beat: false, deaf: false, way: -99 };
// what to do about it, in as few words as there are
function ringHow() {
  const r = RING.rule, deaf = ringDeaf(); // prettier-ignore
  if (deaf) return deaf === "note" ? "It hears only your fork" : "She can't count you here";
  if (RING.why === "far") return r.lineFar || "Too far out. Go back";
  return r.line || (RING.why === "hold" ? "Do as she says" : "Your time is running out. Go back");
}
function ringSign() {
  const E = RING_EL, W = RING_SEEN, r = RING.rule, near = Math.round(RING.near * 50) / 50; // prettier-ignore
  if (W.near !== near) E.near.style.opacity = W.near = near;
  const deaf = !!r && !!ringDeaf(), low = r && r.left !== undefined && r.left <= 30; // prettier-ignore
  const on = !!r && ringOn() && !RING.bang && !stageHolds() && !HUD.menu && (RING.state > 0 || (deaf && (low || RING.over > 0 || r.hold || RING.hush > 0)));
  if (W.on !== on) E.sign.classList.toggle("on", (W.on = on));
  if (!on) return;
  const n = RING.hush > 0 ? RING.hush : RING.why === "far" ? (RING.over > 0 ? RING_FAR - RING.over : RING_FAR) : (r.left ?? RING_FAR), all = RING.hush > 0 ? RING_HUSH.secs : RING.why === "far" ? RING_FAR : r.hold ? r.secs : 30; // prettier-ignore
  const text = RING.why === "far" && !(RING.over > 0) && !RING.hush ? "" : String(Math.ceil(n)), say = ringHow(), arc = Math.round(157 * (1 - clamp(n / all, 0, 1))); // prettier-ignore
  if (W.n !== text) E.n.textContent = W.n = text;
  if (W.say !== say) E.say.textContent = W.say = say;
  if (W.arc !== arc) E.go.style.strokeDashoffset = W.arc = arc;
  const beat = RING.blink > 0.3;
  if (W.beat !== beat) E.sign.classList.toggle("beat", (W.beat = beat));
  if (W.deaf !== deaf) E.sign.classList.toggle("deaf", (W.deaf = deaf));
  // which way back is
  const at = !deaf && (RING.why === "far" ? val(r.at) : val(r.home || r.at)), way = at ? Math.round((Math.atan2(at[1] - BODY.z, at[0] - BODY.x) - BODY.yaw) * 14) / 14 : -99; // prettier-ignore
  if (W.way !== way) ((W.way = way), (E.way.style.display = at ? "" : "none"), at && (E.way.style.transform = `rotate(${way}rad)`));
}

// ---------- hung in ----------
addEventListener("keydown", e => {
  if (e.code === "KeyN" && !e.repeat && PLAYING && !HUD.menu && !e.metaKey && !e.ctrlKey) ringFork();
});
const RING_BUTTON = document.createElement("button");
Object.assign(RING_BUTTON, { id: "tring", hidden: true, textContent: "Fork", onclick: () => ringFork() });
RING_BUTTON.style.cssText = "right:calc(var(--r) + 96px);bottom:calc(var(--b) + 214px)";
document.getElementById("thumbs").append(RING_BUTTON);
addEventListener("DOMContentLoaded", () => {
  const world = worldTick, load = saveLoad; // prettier-ignore
  worldTick = dt => {
    callSafe("ring", ringClock, dt);
    ringSign();
    ringNearSound();
    const pad = PLAYWITH.pad && PLAYWITH.pad.down, down = !!(pad && pad[10]), can = ringOn() && ringForkHas() && RING.load >= 1 && RING.state > 0; // prettier-ignore
    if (down && !RING.padWas && can) ringFork();
    RING.padWas = down;
    if (RING_BUTTON.hidden === can) RING_BUTTON.hidden = !can;
    if (can && RING.state === 2 && !RING.forkTold) ((RING.forkTold = true), hudTell(`You have a fork of your own (${PLAYWITH.now === "pad" ? "press the left stick" : PLAYWITH.now === "touch" ? "the Fork button" : "N"}).`, 4));
    world(dt);
  };
  saveLoad = () => {
    ringCalm();
    Object.assign(RING, { bang: null, hush: 0, load: 1, near: 0, said: [], safe: null });
    const ok = load();
    RING.dead = !!fact("ring.dead");
    return ok;
  };
});
