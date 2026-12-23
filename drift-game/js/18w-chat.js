// ===== chat: talking to everyone you can see (the people of the life scenes, js/18v-life.js) =====
// addChat(id, { text, opts: [[answer, reply, act], ...] }) writes what a person says and what you may answer. `reply` is their next line (shown
// with the answers you have not used, or "Leave." when none are left), or null to end the talk (what comes then may be a deal, 18wb). `act(person)` is optional: it runs when that answer is picked (take cells, hand something over) and may
// return another reply to say instead (a string or a whole chat). A reply may also be a whole chat
// ({ text, opts }), to go deeper. A life scene's cast line names the chat with `chat ID`: cast tarn = look "..." at 20 6 chat tarn.
// E on a person of a scene in front of you opens the usual talk (13k): you stay free, their scene waits, and goes on after. As they
// talk their mouth and hands go with the words, and they do what a line begins with: "{shrug} Never seen it." (REACTS and MOODS of 18t,
// more than one: "{wary nod}"). A scene may act a line out in full: a `part NAME` (18v) with the name of the talk's node, or of the
// chat (`part: "NAME"` next to its `text`). A person with no chat brushes you off with one line over their head, so E always does something.
const CHATS = {}, // chats by id
  LIFE_CHAT = {}, // scene name -> { cast id: chat id }
  CHAT = { sp: null, who: null, L: null, sc: null, id: null, near: null, t: 0, n: 0 }; // (who: sp, kept after the talk)
// register a chat (a def may be a function that returns one: a talk that changes with a quest, content/quests/*.js)
function addChat(id, def) {
  CHATS[id] = def;
}
// the lines for someone who has nothing to say to you
const BRUSH_OFF = ["Busy.", "Not now, runner.", "Not today.", "Ask someone else.", "Keep walking.", "Not interested."];
// life scene scripts carry `chat ID` on their cast lines: take it off the line (the cutscene parser does not know it) and keep it by scene
const addLifeSceneBase = addLifeScene;
addLifeScene = src => {
  const name = addLifeSceneBase(src.replace(/^(\s*cast\s+\w+\s*=.*?)\s+chat\s+([\w-]+)/gm, "$1"));
  for (const m of src.matchAll(/^\s*cast\s+(\w+)\s*=.*?\s+chat\s+([\w-]+)/gm))
    (LIFE_CHAT[name] = LIFE_CHAT[name] || {})[m[1]] = m[2];
  return name;
};
// the person's own talk (set as `talk` on the stand-in the talk system uses): the chat's lines, and the answers not yet used
function chatTalk(p, node) {
  if (node === "say") Object.assign(p, { chatNow: { text: p.chatOver }, chatUsed: [], chatLine: p.chatOver });
  else if (node === "hello" || !p.chatNow) Object.assign(p, { chatNow: p.chatDef, chatUsed: [], chatLine: p.chatDef.text });
  else if (node !== "again") {
    const i = +String(node).slice(1),
      o = p.chatNow.opts[i],
      a = o[2] ? o[2](p) : null,
      r = a || o[1];
    p.chatUsed.push(i);
    if (o[2] && !(r && typeof r === "object")) p.chatUsed = p.chatNow.opts.map((_, j) => j); // a deed done (cells, a quest): nothing more to pick
    if (r && typeof r === "object")
      Object.assign(p, { chatNow: r, chatUsed: [], chatLine: r.text }); // a reply that goes deeper
    else p.chatLine = r;
  }
  const left = (p.chatNow.opts || []).map((o, i) => [o, i]).filter(([, i]) => !p.chatUsed.includes(i));
  return {
    text: p.chatLine,
    part: p.chatLine === p.chatNow.text ? p.chatNow.part : null,
    opts: left.length
      ? left.map(([o, i]) => [o[0], () => (o[1] === null ? chatEnds(p, o) : "r" + i), o[3] && o[3](p)]) // o[3]: the read bar (18wd readOpt)
      : [["Leave.", () => null]],
  };
}
// an answer that ends the talk (null): what it does is done, and a line it returns is said after all (you have not got the cells)
function chatEnds(p, o) {
  p.chatOver = (o[2] && o[2](p)) || null;
  return p.chatOver ? "say" : null;
}
// who in the scenes is near you, in front, in the clear, and has something to say or at least a "busy" (refreshed ten times a second)
function chatFind() {
  let best = null,
    bd = 1.6;
  const c = Math.cos(P.a),
    s = Math.sin(P.a);
  for (const L of LIFE.list) {
    if (L.hidden || Math.hypot(L.at[0] - P.x, L.at[1] - P.y) > 26) continue;
    for (const id of L.sc.order) {
      const a = L.sc.actors[id];
      if (a.prop || a.item || a.ship || (L.story && !(LIFE_CHAT[L.id] || {})[id])) continue; // (in the middle of the story: no "Busy.")
      const q = actorAt(L.sc, id, L.t),
        dx = q.x - P.x,
        dy = q.y - P.y,
        d = Math.hypot(dx, dy);
      if (
        !q.vis ||
        q.down ||
        d >= bd ||
        !onMyFloor(q.x, q.y) ||
        (dx * c + dy * s) / (d || 1) < 0.5 ||
        !lightClear(P.x, P.y, q.x, q.y)
      )
        continue;
      bd = d;
      best = { L, id, q };
    }
  }
  return best;
}
// the lines of an overheard talk for a life scene script, timed to be read (15 letters a second, a breath between): [[who, line], ...]
// from time t0; a line "!laugh" is an acting cue (react) at that moment. The scene ends `rest` seconds after the last line (a loop's pause)
function talkLines(t0, list, rest) {
  let t = t0;
  const out = [];
  for (const [who, text] of list) {
    if (text[0] === "!") {
      out.push(`${t.toFixed(1)}  ${who} react ${text.slice(1)}`);
      continue;
    }
    const d = Math.max(1.4, text.length / 15);
    out.push(`${t.toFixed(1)}  say ${who} "${text}" for ${d.toFixed(1)}`);
    t += d + 0.5;
  }
  out.push(`${(t + rest).toFixed(1)}  wait 0.1`);
  return out.join("\n");
}
// where a person of a life scene in this level stands now (a quest step's compass mark), or null
function lifeSpot(scene, id) {
  const L = lifeOf(scene);
  if (!L || L.hidden) return null;
  const q = actorAt(L.sc, id, L.t);
  return { x: q.x, y: q.y };
}
// offer "Talk to NAME" on E when nothing nearer wants it (the "prompt" event of js/13a-move.js)
on("prompt", A => {
  if (TALK.p || CUT.on || INTRO.lock || INTRO.ride || DEAL.id) return; // (settling something with someone: one thing at a time, 18wb)
  if (TIME - CHAT.t > 0.1) {
    CHAT.t = TIME;
    CHAT.near = chatFind();
  }
  const f = CHAT.near;
  if (!f) return;
  const sp = lifeSpeaker(f.L, f.id);
  A.t = "Talk to " + sp.name;
  A.cb = () => chatStart(f);
});
// E on a person: the talk if they have a chat, else one line of brush-off over their head
function chatStart(f) {
  const sp = lifeSpeaker(f.L, f.id),
    id = (LIFE_CHAT[f.L.id] || {})[f.id],
    def = id && (typeof CHATS[id] === "function" ? CHATS[id]() : CHATS[id]);
  Object.assign(sp, f.q.x === undefined ? {} : { x: f.q.x, y: f.q.y, fa: f.q.fa });
  if (!def) return void bark(sp, BRUSH_OFF[(CHAT.n++ + textSeed(sp.name)) % BRUSH_OFF.length], 1.2);
  const again = sp.story && TALK.left && TALK.left.who === sp; // you walked off in the middle: they go on from there
  if (!again) sp.chatDef = def;
  sp.talk = chatTalk;
  chatWith(sp, f.L, f.id, actAnchored(f.q));
  startTalk(sp, again ? "again" : "hello");
}
// sp talks to you with the body of scene L's `id`. still: they stay as they are and turn head and chest only (18t), and as far
// on their feet as the scene's `swing` lets them. A scene with parts keeps its people as they are, unless its entry says `turns: true`
function chatWith(sp, L, id, still) {
  Object.assign(CHAT, {
    sp,
    who: sp,
    L,
    sc: L.sc,
    id,
    t0: TIME,
    t1: 0,
    fa: sp.fa,
    still: still || (L.parts.length > 0 && !L.turns),
  });
  const w = L.swing && L.swing[id];
  if (!w) CHAT.swing = null;
  else if (!CHAT.swing || CHAT.swing.of !== w) CHAT.swing = { of: w, at: 0, to: 0, v: 0, ph: 0, t: TIME };
}
// someone with a hand on something (the man on his package) can still turn on their feet, as far round as the scene lets them
// (`swing: { ID: [to their left, to their right, back] }` on its addLife entry: degrees, and how many cells they step back from it as
// they do). When you are further round than an easy turn of the head (SWING.far) they shift their feet until you are within one
// (SWING.easy), the way round that leaves the least for the neck
const SWING = { far: 1.05, easy: 0.55, rate: 2.2, step: 0.55, reach: 0.4 }; // rate: radians a second; step: radians a footfall; reach: of a walk's step
function chatSwing(s, on) {
  const W = CHAT.swing;
  if (!W) return;
  const [lo, hi] = W.of.map(d => (d * PI) / 180),
    back = W.of[2] || 0,
    dt = clamp(TIME - W.t, 0, 0.1);
  if (dt > 0) {
    W.t = TIME;
    const you = angDiff(s.fa, Math.atan2(P.y - s.y, P.x - s.x)),
      rest = to => Math.abs(angDiff(s.fa + to, s.fa + you));
    if (!on) W.to = 0;
    else if (rest(W.to) > SWING.far) {
      const ways = [you, you - 2 * PI * Math.sign(you || 1)].map(a =>
        clamp(a - Math.sign(a) * Math.min(Math.abs(a), SWING.easy), lo, hi),
      );
      W.to = rest(ways[0]) <= rest(ways[1]) ? ways[0] : ways[1];
    }
    const left = W.to - W.at,
      v = Math.sign(left) * Math.min(SWING.rate, 5 * Math.abs(left)); // (it slows into the end)
    W.v += clamp(v - W.v, -9 * dt, 9 * dt);
    if (Math.abs(left) < 0.01 && Math.abs(W.v) < 0.1) Object.assign(W, { at: W.to, v: 0 });
    else W.at += W.v * dt;
    W.ph += (Math.abs(W.v) * dt) / SWING.step / 2;
  }
  const out = back * Math.min(1, Math.abs(W.at));
  s.x -= Math.cos(s.fa) * out;
  s.y -= Math.sin(s.fa) * out;
  s.fa += W.at;
  if (Math.abs(W.v) > 0.05) s.tread = [W.ph % 1, SWING.reach * clamp(Math.abs(W.v) / 1.2, 0, 1)];
}
// is this scene waiting while you talk to someone in it?
const chatHolds = L => !!TALK.p && CHAT.L === L && TALK.p === CHAT.sp;
// ...or is one of its people turning back to what they did, just after it? (their body follows at once meanwhile, 18v-focus)
const chatSeen = L => CHAT.L === L && (!!CHAT.sp || (!!CHAT.t1 && TIME - CHAT.t1 < 1.4));
// a line of theirs begins: the scene acts it out if it has a part for it
on("talkline", ({ who, part, at }) => {
  if (who === CHAT.sp) lifePart(CHAT.L, part, at);
});
on("talkend", ({ who }) => who === CHAT.sp && lifePart(CHAT.L, null));
// while you talk, the person turns to you (their scene waits, so only their facing is taken over), and after it eases back
// to where their scene has them face. Someone seated, perched or with their hands on something turns head and chest only (18t)
const actorAtBase = actorAt;
actorAt = (sc, id, t) => {
  const s = actorAtBase(sc, id, t);
  if (!CHAT.sp || sc !== CHAT.sc || id !== CHAT.id) return s;
  const on = TALK.p === CHAT.sp;
  if (!on && !CHAT.t1) CHAT.t1 = TIME;
  const k = on ? clamp((TIME - CHAT.t0) / 0.5, 0, 1) : 1 - (TIME - CHAT.t1) / 0.6;
  chatSwing(s, on);
  if (!on && k <= 0 && !(CHAT.swing && CHAT.swing.at)) return ((CHAT.sp = null), (ACT.turnTo = null), s);
  if (CHAT.still)
    ACT.turnTo = {
      sc,
      id,
      x: P.x,
      y: P.y,
      z: YOU_AT.z,
      k: Math.max(0, k),
      part: CHAT.L.part ? CHAT.L.part.t0 - 0.001 : Infinity,
    };
  else if (on) s.fa = CHAT.fa = CHAT.sp.fa;
  else s.fa = CHAT.fa + angDiff(CHAT.fa, s.fa) * smooth01(1 - k);
  if (on) chatActs(s, t);
  return s;
};
// what a body does with a line said to you: the mouth and the hands go with the words, as with a line of the scene's own (18t), over
// whatever the scene's part for it has them do, and the reactions and moods the line begins with. t: the scene's clock
function chatActs(s, t) {
  const q = TALK.say,
    age = q ? TIME - q.t0 : -1;
  if (age < 0) return; // (nothing said yet: a read bar may ask where everyone stands before the first line)
  if (TIME < q.t1 && !s.talk) Object.assign(s, { talk: age, left: q.t1 - TIME, seed: textSeed(q.text) % 97, q });
  for (const name of (q.act || "").split(" ")) {
    const R = REACTS[name];
    if (R && age < R.d) s.reacts = (s.reacts || []).concat({ name, d: R.d, t0: t - age });
    if (MOODS[name]) s.mood = { now: { mood: name, amt: 1, t0: t - age, over: 0.7 }, was: s.mood && s.mood.now };
  }
}
// finished scenes stay finished in a level you come back to (the row's shove does not run again), as in a save: after the life system
// has remade the level's scenes, the ones that ran to their end in an earlier visit are put at their end again
const LIFE_DONE = {};
on("lifedone", d => d && d.name && ((LIFE_DONE[LEVEL.id] = LIFE_DONE[LEVEL.id] || {})[d.name] = 1));
on("reset", () => {
  if (!INTRO.on) return;
  for (const id in LIFE_DONE[LEVEL.id] || {}) {
    const L = lifeOf(id);
    if (L && L.state !== "done") {
      L.t = L.dur;
      L.state = "done";
      lifeDoors(L);
    }
  }
});
