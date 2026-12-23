// ===== duties: what guards do when nothing is wrong, and how they keep track of each other =====
// A guard's duties are a loop of tasks (set per guard in the level file, content/levels/): walk to a point, work a console, stand watch,
// rest by the barrels, check the crates (with a word on it as it gets there: `say`), or meet another guard and talk. Busy guards notice less (FOCUS): head down at
// a console you can slip past; a guard on watch sweeps wide and sees further.
// They keep track of each other: every so often the first guard calls a roll call over the radio and each answers.
// One who doesn't answer (because you took them down) gets checked on: the nearest guard walks to where they should be,
// searches round it, and if it finds the body everyone left goes wary. A talking partner who never shows up is
// checked on the same way. Hide bodies away from posts and keep the roll call in mind.
const FOCUS = { console: 0.55, rest: 0.5, talk: 0.65, inspect: 0.8, walk: 1, watch: 1.15 };
// the lines two guards say to each other, in turn
const TALK_LINES = [
  ["Third shift on this deck. Again.", "Better than the reactor ring."],
  ["Council voted on the ration share.", "They always vote. Nothing changes."],
  ["You hear the hull groan last night?", "Every night. Don't think about it."],
  ["Who's got the long watch?", "You. Always you."],
];
// turn a duty written in a room's setup into a task: "w:x,y" walk to a point, "talk:spot:side" meet someone there,
// or the name of a work spot in the level's work table (sp: how fast it goes there; a walk if left out)
function parseDuty(d) {
  if (typeof d !== "string") return d;
  if (d.startsWith("w:")) {
    const [x, y] = d.slice(2).split(",").map(Number);
    return { x, y, kind: "walk", t: [0.4, 1.4] };
  }
  if (d.startsWith("talk:")) {
    const [, spot, side] = d.split(":");
    return { ...LEVEL.talks[spot][+side], kind: "talk", talk: spot, side: +side, t: [9, 12] };
  }
  return LEVEL.work[d];
}
// where a guard should be right now (its current duty spot, patrol point or post)
function postOf(o) {
  if (o.duties) return [o.duties[o.di].x, o.duties[o.di].y];
  if (o.pat) return o.pat[o.pi];
  return [o.hx, o.hy];
}
// one unaware guard doing its duties: walk to the task, do it for its time, move on
function dutyTick(e, dt) {
  const d = e.duties[e.di];
  if (!e.dT) e.dT = d.t[0] + Math.random() * (d.t[1] - d.t[0]);
  const there = e.up === d && Math.hypot(e.x - d.x, e.y - d.y) < 0.8; // already stepped up to it (and not called away since)
  if (!there && !steer(e, d.x, d.y, d.sp || AI.walk, dt)) {
    e.task = "walk";
    return;
  }
  if (d.near) stepUp(e, d, dt);
  if (d.say && e.task === "walk") dutySay(e, d);
  e.task = d.kind;
  if (e.look == null) e.look = d.fa ?? e.fa;
  if (d.kind === "talk") return talkTick(e, d, dt);
  // where it looks while it works: fixed on a console, a slow wide sweep on watch, a little to and fro otherwise
  const sweep = d.kind === "watch" ? 1.1 : d.kind === "console" ? 0.08 : d.kind === "rest" ? 0.3 : 0.6;
  turnTo(e, e.look + Math.sin(TIME * (d.kind === "watch" ? 0.5 : 0.9) + e.sd) * sweep, 1.3, dt);
  if ((e.dT -= dt) <= 0) nextDuty(e);
}
// a word as it gets there (a duty's `say`: [line, what the nearest other answers]), the first time round
function dutySay(e, d) {
  const said = (e.said = e.said || new Set()),
    [line, answer] = d.say;
  if (said.has(d)) return;
  said.add(d);
  bark(e, line, 1);
  if (!answer) return;
  const reply = () => {
    const far = o => Math.hypot(o.x - e.x, o.y - e.y),
      mate = ENEMIES.filter(o => o !== e && !o.dead && !o.aggro && !o.held).sort((a, b) => far(a) - far(b))[0];
    if (mate && !e.dead && !e.aggro) bark(mate, answer, 1);
  };
  RADIO.q.push({ t: 1.4 + line.length * 0.05, f: reply });
}
// at the spot: a last step up to what they work at (d.near), closer than paths go
function stepUp(e, d, dt) {
  const k = Math.min(1, dt * 4),
    ox = e.x,
    oy = e.y;
  e.up = d;
  e.vx = e.vy = 0;
  e.x += (d.x + Math.cos(d.fa) * d.near - e.x) * k;
  e.y += (d.y + Math.sin(d.fa) * d.near - e.y) * k;
  walkedTo(e, ox, oy, dt); // (the last step up to it is walked, not slid)
}
// move a guard on to its next duty
function nextDuty(e) {
  e.up = null;
  e.di = (e.di + 1) % e.duties.length;
  e.dT = 0;
  e.look = null;
  e.path = null;
  e.task = "walk";
}
// talking: wait for the partner at the other spot, then trade lines; if they never come, go and see why
function talkTick(e, d, dt) {
  const mate = ENEMIES.find(o => o !== e && o.duties && o.duties[o.di].talk === d.talk && o.duties[o.di].side !== d.side);
  const here = mate && !mate.dead && mate.task === "talk";
  if (here) {
    e.waitT = 0; // they came: the next wait starts afresh
    turnTo(e, Math.atan2(mate.y - e.y, mate.x - e.x), 2, dt);
    e.talkT = (e.talkT || 0) + dt;
    // side 0 starts each exchange, side 1 answers a moment later
    const beat = Math.floor((e.talkT + (d.side ? 0 : 1.6)) / 3.2);
    if (beat !== e.beat) {
      e.beat = beat;
      // (level key `earshot`: how far off small talk is heard, on a place far wider than a room)
      if (Math.hypot(e.x - P.x, e.y - P.y) < (LEVEL.earshot || 99))
        bark(e, TALK_LINES[(beat + d.talk.length) % TALK_LINES.length][d.side], 1);
    }
    if ((e.dT -= dt) <= 0) {
      e.talkT = 0;
      nextDuty(e);
    }
    return;
  }
  turnTo(e, d.fa ?? e.fa, 1.5, dt);
  e.waitT = (e.waitT || 0) + dt;
  // a partner who's alive is on the way: wait a good while for them; a missing one, only a little
  const partner = ENEMIES.find(o => o !== e && !o.dead && o.duties && o.duties.some(t => t.talk === d.talk && t.side !== d.side));
  if (e.waitT > (partner ? 30 : 9)) {
    e.waitT = 0;
    const gone = ENEMIES.find(o => o !== e && o.dead && !o.reported && o.duties && o.duties.some(t => t.talk === d.talk));
    if (gone) checkOn(e, gone, "Where's " + gone.name + "? Should be here by now.");
    else nextDuty(e);
  }
}
// a guard goes to look for a missing one: to where the missing one should have been, wary
function checkOn(e, gone, line) {
  gone.reported = true;
  bark(e, line, 1);
  e.sus = Math.max(e.sus, 0.6);
  e.inv = postOf(gone);
  e.invT = 4;
  e.path = null;
  e.look = null;
}
// a body found: the finder calls it in quietly, everyone left goes wary (they see further and stop slacking),
// and the nearest other guard comes over to help search
function bodyFound(e, body) {
  body.reported = true;
  let near = null;
  netAlert(e, body); // the finder's whole radio net goes on a long alert (13n)
  for (const o of ENEMIES) {
    if (o.dead || o === e || !sameNet(o, e)) continue;
    o.wary = true;
    if (!o.aggro && (!near || Math.hypot(o.x - body.x, o.y - body.y) < Math.hypot(near.x - body.x, near.y - body.y))) near = o;
  }
  e.wary = true;
  if (near) {
    near.sus = Math.max(near.sus, 0.6);
    near.inv = [body.x, body.y];
    near.invT = 4;
    near.path = null;
    e.radioT = TIME + 1.8;
    RADIO.q.push({
      t: 1.2,
      f: () => !near.dead && ((near.radioT = TIME + 1.6), bark(near, "Copy, " + e.name + ". On my way.", 1)),
    });
  }
}
// the radio: a roll call every half minute or so. Each guard answers in turn; a silent one gets checked on
// (every: seconds between roll calls; first: seconds to the first one after a reset. Rare, so it reads as routine)
const RADIO = { t: 60, q: [], every: [100, 160], first: 60, n: 0 }; // n: whose net's turn it is
// what the lead asks and how each answers, a different line each time
const ROLL_ASK = ["Roll call. Sound off.", "Radio check. Everyone.", "Check in, people.", "Status. Go."];
const ROLL_ANSWER = [
  ". Clear.",
  " here. Quiet.",
  ". Nothing to report.",
  ". All quiet.",
  ", still here.",
  ". Bored stiff, otherwise fine.",
  ". Nothing moving.",
];
const pickLine = a => a[(Math.random() * a.length) | 0];
// the radio: lines waiting to be said, and the roll call
function radioTick(dt) {
  for (let i = RADIO.q.length - 1; i >= 0; i--)
    if (HOSTILE && RADIO.q[i].roll)
      RADIO.q.splice(i, 1); // the alarm is up: no more roll call (squad orders still answered)
    else if ((RADIO.q[i].t -= dt) <= 0) {
      RADIO.q[i].f();
      RADIO.q.splice(i, 1);
    }
  if (HOSTILE || (RADIO.t -= dt) > 0) return;
  RADIO.t = RADIO.every[0] + Math.random() * (RADIO.every[1] - RADIO.every[0]);
  // one radio net at a time, in turn: only the guards on it hear the call and answer (as with a body found, 13n)
  const nets = [...new Set(ENEMIES.filter(o => !o.dead && !o.aggro && o.net).map(o => o.net))],
    net = nets[RADIO.n++ % Math.max(1, nets.length)],
    on = ENEMIES.filter(o => o.net === net),
    lead = on.find(o => !o.dead && !o.aggro);
  if (!lead || on.length < 2) return;
  bark(lead, pickLine(ROLL_ASK), 1);
  lead.radioT = TIME + 1.6; // a hand to the helmet while on the radio (13t)
  let t = 1.4;
  for (const o of on) {
    if (o === lead || o.reported || o.deck) continue; // the market's warden isn't on the Unvoted's net
    if (!o.dead && (o.aggro || o.held)) continue; // busy fighting you, or in your grip: no "all quiet" from them
    const at = t;
    if (!o.dead)
      RADIO.q.push({ t: at, roll: 1, f: () => !o.dead && ((o.radioT = TIME + 1.6), bark(o, o.name + pickLine(ROLL_ANSWER), 1)) });
    else {
      RADIO.q.push({
        t: at,
        roll: 1,
        f: () => !lead.dead && ((lead.radioT = TIME + 2), bark(lead, o.name + "? " + o.name + ", respond.", 1)),
      });
      RADIO.q.push({
        t: at + 2.2,
        roll: 1,
        f: () => {
          if (o.reported) return;
          // the guard nearest to where the silent one should be goes to look
          const [px, py] = postOf(o),
            who = on
              .filter(g => !g.dead && !g.aggro)
              .sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
          if (who) checkOn(who, o, "No answer from " + o.name + ". Going to look.");
        },
      });
    }
    t += 1.4;
  }
}
