// ===== the two walls over their open deck: what each opening asks of you (the crossing is 18ze, the data and the words content/walls.js) =====
// Wall one, before the alarm: a cage gate held by the deck boss and two hands. They let one of their own through (a talk: "suit"), or you turn them
// (Nerve or Strong: "talk", some of the crew go inside and the barricade knows you), or you go through a container on the dark flank ("side": one who
// works there, and a searchlight), or you shoot and wind the gate up yourself ("fight"). Wall two, with the battle on: a barricade that shoots at
// whoever comes, unless it knows you ("talk": from the gate, from the wreck, or you call out to it), the hole a falling ship makes and a container
// on fire ("side"), or past the crew ("fight"). What you did is kept in AMBU.deeds.wall1, wall2 and pilot; each wall behind you is a place to
// start again from (CROSS.again "battle", "past").
const WALL = { past: 0, let: "", friend: false, gate: 0, opening: false };
const wallData = () => AMBUSH_DATA.walls;
// the deck boss, while they stand
const wallBoss = () => ENEMIES.find(e => !e.dead && e.name === wallData().gate.boss);
// the ones who hold the barricade and are still at it
const wallCrew = () => ENEMIES.filter(e => !e.dead && e.holds && !e.goesIn);
// the deck made afresh: the walls as they are at the part you start in (18ze crossPut)
function wallsPut(again) {
  const { hold: { posts }, gate: { leave } } = wallData(), // prettier-ignore
    turned = AMBU.deeds.wall1 === "talk";
  Object.assign(WALL, { past: { battle: 1, past: 2 }[again] || 0, let: "", opening: false, doubt: 0, said: 0, lit: 0, wind: 0, winding: false, kept: false }); // prettier-ignore
  Object.assign(WALL, { friend: !!again && again !== "found" && (turned || !!AMBU.deeds.pilot), called: false, hear: 0, hurt: 0, cheer: 0, gate: 0, gave: 0 }); // prettier-ignore
  DLIGHTS = DLIGHTS.filter(l => l.k !== "wall");
  WALL.beam = { k: "wall", r: wallData().side.lamp.r, i: 2.6, c: [210, 225, 255], x: 0, y: 0, lv: 0, unseen: true, from: wallData().side.lamp.from }; // prettier-ignore
  WALL.fires = wallData().fires.list.map(f => ({ ...f, k: "wall", ...wallData().fires.light, r: f.r, lv: 0, unseen: true, wide: f.r, on: 0 })); // prettier-ignore
  for (const f of WALL.fires) f.r = wallData().fires.light.r;
  DLIGHTS.push(WALL.beam, ...WALL.fires);
  const crew = ENEMIES.filter(e => e.name === wallData().hold.who);
  crew.forEach((e, i) => Object.assign(e, { post: posts[i], aimT: 0 }));
  wallGate(WALL.past ? 1 : 0);
  if (!WALL.past) return;
  if (turned) ENEMIES = ENEMIES.filter(e => !crew.slice(-leave).includes(e));
  for (const e of wallCrew()) Object.assign(e, { x: e.post.x, y: e.post.y });
  wallMan();
}
// the gate as far up as u (0 to 1): from .75 on you walk under it, and so do they
function wallGate(u) {
  const [x0, y0, x1, y1] = wallData().gate.cells,
    open = u > 0.75,
    cells = [];
  WALL.gate = YARD.pose.gate = u;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const i = y * MW + x;
      if (CUR.yfloor[i] === (open ? 0 : 1)) continue;
      CUR.fh[i] = open ? CUR.leap : LEVEL.floorh[y][x];
      CUR.yfloor[i] = open ? 0 : 1;
      cells.push(i);
    }
  groundNav(cells);
}
// ---- what the talk at the gate comes to (content/walls.js) ----
// they let you through: "suit", as one of theirs, or "talk", for what you told them
function wallLet(how) {
  WALL.let = how;
  WALL.opening = true;
  sfx("gear", 0.9);
}
// the boss believes you: the gate goes up, both hands and some of the barricade's crew go inside, and a stim for you
function wallTurn() {
  const { gate, hold } = wallData();
  wallLet("talk");
  WALL.friend = true;
  S.stims++;
  toast(wallData().key.talk, 3);
  const go = ENEMIES.filter(e => !e.dead && (e.name === "Gate hand" || (e.holds && hold.posts.indexOf(e.post) >= hold.posts.length - gate.leave))); // prettier-ignore
  for (const e of go) crossFlee(e, true, AMBUSH_DATA.cross);
}
// an answer nobody on this deck would give: they look at you harder, and the third is one too many
function wallDoubt() {
  if (++WALL.doubt >= 3) wallAlarm();
}
// they know: the gate stays down, and everyone comes
function wallAlarm() {
  crossFound("deck-seen");
}
// the barricade knows you: not a round at you any more
function wallFriend() {
  WALL.friend = true;
}
// or it does not, and it will not listen a second time
function wallRefused() {
  WALL.called = true;
}
// ---- each frame ----
on("tick", ({ dt }) => {
  if (!crossHere() || !CROSS.st || P.down > 0) return;
  if (WALL.opening) {
    const u = Math.min(1, WALL.gate + dt / wallData().gate.over);
    if (Math.floor(u * 4) !== Math.floor(WALL.gate * 4)) sfx("gear", 0.8, { pos: wallData().gate.wheel.at.slice(0, 2) });
    wallGate(u);
    if (u === 1) WALL.opening = false;
  }
  wallPassed();
  wallShut();
  wallGateTick(dt);
  wallSide(dt);
  wallHold(dt);
  wallFires(dt);
  YARD.pose.breach = SKYF.stack.some(b => b.t >= 0) ? 1 : 0;
});
// you are through one of them: how is kept, and you start again from here from now on
function wallPassed() {
  const { gate, hold } = wallData();
  if (WALL.past < 1 && P.x > gate.past) {
    WALL.past = 1;
    WALL.at = TIME;
    const [, y0, , y1] = gate.cells;
    ambDid("wall1", P.y > y0 - 1 && P.y < y1 + 2 ? WALL.let || "fight" : "side");
    CROSS.again = "battle";
  }
  if (WALL.past === 1 && P.x > hold.past) {
    WALL.past = 2;
    const [a, b] = hold.gap;
    ambDid("wall2", P.y < a || P.y > b ? "side" : WALL.friend ? "talk" : "fight");
    CROSS.again = "past";
  }
  if (CROSS.helped && !WALL.gave) ((WALL.gave = 1), ambDid("pilot"), wallFriend()); // (they saw you pull)
}
// while the gate is down nobody behind it can come: they stay at what they do (or they would look for a way that is not there), and come when it goes up
function wallShut() {
  const shut = HOSTILE && WALL.past < 1 && WALL.gate <= 0.75;
  if (shut === !!WALL.kept) return;
  WALL.kept = shut;
  for (const e of ENEMIES) {
    if (shut ? e.meek || e.x < wallData().gate.cells[0] + 1 : !e.kept) continue;
    Object.assign(e, { meek: shut, kept: shut, ...(shut && { aggro: false, sus: 0, st: "patrol", inv: null, path: null }) });
  }
}
// is it still quiet: they take you for one of theirs
const wallQuiet = () => ["ask", "walk"].includes(CROSS.st) && !HOSTILE;
// the boss calls you over, and has patience with you while you talk
function wallGateTick(dt) {
  const G = wallData().gate,
    boss = wallBoss();
  if (WALL.winding) wallWind(dt);
  if (!boss || !wallQuiet() || WALL.past) return;
  const d = Math.hypot(P.x - boss.x, P.y - boss.y);
  if (d < G.hail[0] && !WALL.said) ((WALL.said = 1), bark(boss, G.hail[1], 1));
  for (const e of ENEMIES)
    if (e.name === "Gate hand" || e === boss) {
      e.cleared = TIME + 5;
      if (TALK.p || WALL.let) e.sus = 0;
    }
}
// E on the boss, and calling out to the barricade from behind something
on("prompt", A => {
  if (!crossHere() || TALK.p || A.t) return;
  const { gate, hold } = wallData(),
    boss = wallBoss(),
    talk = (e, chat) => (Object.assign(e, { talk: chatTalk, chatDef: CHATS[chat](), say: null }), startTalk(e));
  if (boss && wallQuiet() && !WALL.past && Math.hypot(P.x - boss.x, P.y - boss.y) < gate.near && talkable(boss))
    return ([A.t, A.cb] = ["Talk to the deck boss", () => talk(boss, "deck-gate")]);
  const e = wallCrew()[0];
  if (!e || !wallFighting() || WALL.friend || WALL.called || P.x < hold.ours[0] || P.x > hold.ours[1] || P.y < hold.ours[2] || P.y > hold.ours[3]) return; // prettier-ignore
  [A.t, A.cb] = [hold.call, () => (talk(e, "deck-barricade"), (e.ask = { call: true }))]; // (13k: far off, the talk goes on all the same)
});
// do you look at them
const talkable = e => Math.cos(P.a - Math.atan2(e.y - P.y, e.x - P.x)) > 0.6;
// the winch is out of their hands once the boss is down
on("built", () => {
  if (!crossHere()) return;
  const G = wallData().gate;
  CUR.things.push({
    x: G.wheel.at[0],
    y: G.wheel.at[1],
    n: G.n,
    a: () => (wallBoss() ? G.locked : G.a),
    off: () => WALL.gate >= 1 || WALL.opening || CROSS.pull,
    f: () => (WALL.winding = !wallBoss()),
  });
});
// hold E at it: both hands on the wheel, and the gate goes up as far as you have wound it
function wallWind(dt) {
  const G = wallData().gate,
    was = WALL.gate;
  WALL.winding = (keys.KeyE || PAD.b[0]) && was < 1 && Math.hypot(P.x - G.wheel.at[0], P.y - G.wheel.at[1]) < 1;
  HS.hold = WALL.winding ? { name: "wheel", at: wheelHands(G.wheel, was * G.wind) } : null;
  if (!WALL.winding) return;
  if (S.armed) toggleGun(); // both hands
  wallGate(Math.min(1, was + dt / G.wind));
  if (Math.floor((WALL.gate * G.wind) / G.wheel.pull) !== Math.floor((was * G.wind) / G.wheel.pull)) sfx("gear", 0.9);
}
// the dark flank: a searchlight goes round there, and one of them loads crates. Neither may see you for long
function wallSide(dt) {
  const D = wallData().side,
    L = D.lamp,
    u = ((TIME / L.loop) % 1) * L.way.length,
    [a, b] = [L.way[u | 0], L.way[((u | 0) + 1) % L.way.length]],
    k = smooth01((u % 1) * 1.6 - 0.3),
    B = WALL.beam;
  B.lv = HD.dark == null && CROSS.st !== "lock" ? Math.min(1, B.lv + dt) : 0;
  [B.x, B.y] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const [x0, y0, x1, y1] = D.zone,
    who = ENEMIES.find(e => !e.dead && e.name === D.who);
  if (!wallQuiet() || WALL.past || P.x < x0 || P.y < y0 || P.x > x1 || P.y > y1)
    return void (WALL.lit = Math.max(0, WALL.lit - dt));
  const inside = P.x > wallData().crawl.r[0] - 0.2,
    beam = !inside && Math.hypot(P.x - B.x, P.y - B.y) < L.r * 0.6,
    seen = who && who.seeing && Math.hypot(P.x - who.x, P.y - who.y) < 9 * (0.45 + 0.55 * P.vis);
  if (!beam && !seen) return void (WALL.lit = Math.max(0, WALL.lit - dt * 0.6));
  if (WALL.lit === 0 && who) bark(who, D.say[0], 1);
  if ((WALL.lit += dt) < D.seen) return;
  if (who) bark(who, D.say[1], 1);
  wallAlarm();
}
// ---- the barricade ----
// is the battle on, and you before wall two
const wallFighting = () => ["battle", "shut"].includes(CROSS.st) && WALL.past === 1;
// they run to their posts (and, once there, only this file moves them: `meek`, 13c)
function wallMan() {
  const H = wallData().hold;
  for (const e of wallCrew()) {
    const q = e.post;
    Object.assign(e, { meek: true, aggro: false, sus: 0, st: "patrol", inv: null, ask: null, path: null, look: null, held: false, di: 0, dT: 0.1, patrol: null, manned: true }); // prettier-ignore
    e.duties = [{ x: q.x, y: q.y, fa: PI, kind: "post", sp: H.sp + (e.sd % 0.6), t: [999, 999] }];
    e.turn = TIME + 1 + (e.sd % 1.5);
  }
}
// each frame: up and firing, or down behind it. Whoever shows himself and is no friend is shot at, everyone else shoots at the sky
function wallHold(dt) {
  const H = wallData().hold,
    crew = wallCrew(),
    on = ["hail", "battle", "shut"].includes(CROSS.st);
  if (!on || !crew.length) return;
  if (!crew.some(e => e.manned)) return wallMan();
  if (crew.length <= H.leave && WALL.hurt && !WALL.friend) {
    bark(crew[0], H.lost, 1);
    for (const e of crew) ((e.drawn = false), crossFlee(e, true, AMBUSH_DATA.cross));
    return;
  }
  if (WALL.friend && P.x > H.ours[0] + 8 && WALL.past === 1 && WALL.cheer < H.go.length && TIME > (WALL.next || 0)) {
    WALL.next = TIME + 4;
    bark(crew[WALL.cheer % crew.length], H.go[WALL.cheer++], 1);
    CROSS.next = Math.max(CROSS.next, TIME + H.quiet); // (they keep the sky off you)
  }
  const talking = TALK.p && crew.includes(TALK.p);
  for (const e of crew) if (Math.hypot(e.x - e.post.x, e.y - e.post.y) < 0.6) wallShoot(e, H, dt, talking);
}
// one of them at its post
function wallShoot(e, H, dt, talking) {
  if (TIME > e.turn) {
    e.isUp = !e.isUp;
    const [a, b] = e.isUp ? H.up : H.down;
    e.turn = TIME + a + Math.random() * (b - a);
  }
  const d = Math.hypot(P.x - e.x, P.y - e.y),
    see =
      !WALL.friend &&
      !talking &&
      CROSS.st !== "hail" &&
      d < H.see &&
      los(e.x, e.y, P.ex, P.ey) &&
      !coverBetween(e.x, e.y, P.ex, P.ey, EYE - 0.2 * P.cr + P.jz + 0.02);
  if (see && !e.isUp && e.turn - TIME > 0.3) e.turn = TIME + 0.3; // (no long wait while you run at them)
  e.duties[0].kind = e.isUp || talking ? "post" : "hide";
  e.drawn = e.isUp && !talking;
  if (!e.isUp || talking) return void (e.saw = 0);
  const [n, gap, rest] = e.post.gun ? H.big : H.burst;
  e.saw = see ? (e.saw || 0) + dt : 0;
  e.aimT = see ? e.aimT + dt : 0;
  if (see) turnTo(e, Math.atan2(P.y - e.y, P.x - e.x), 7, dt);
  if (see && e.saw < H.react) return;
  if ((e.cd -= dt) > 0) return;
  if (!(e.left > 0)) e.left = n;
  e.cd = --e.left > 0 ? gap : rest * (0.7 + Math.random() * 0.6);
  if (see) return fireBolt(e, d, EYE - 0.2 * P.cr + P.jz);
  // at the patrol: up into the sky before them
  const m = guardMuzzle(e),
    a = PI + Math.sin(TIME * 0.7 + e.sd * 3) * 0.7;
  e.look = a;
  muzzleFx(...m, Math.cos(e.fa), Math.sin(e.fa));
  skyBolt([m[0], m[1], m[2] + riseAt(e.x, e.y)], [m[0] + Math.cos(a) * 50, m[1] + Math.sin(a) * 50, 34 + 8 * Math.sin(TIME + e.sd)], DECK_BATTLE.flak.bolt, 1.1); // prettier-ignore
  if (d < 26) sfx("egun", 0.5, { pos: [e.x, e.y] });
}
// a round of yours found one of them: friends no longer, whatever you told them
const wallHurt = d => {
  if (!d.who || !d.who.holds || d.how === "sky" || !crossHere()) return;
  WALL.hurt++;
  if (WALL.friend) ((WALL.friend = false), (WALL.called = true));
};
on("hurt", wallHurt);
on("kill", wallHurt);
// ---- the fires over two of the ways through ----
// each breaks out and sinks again by the clock: you see it, hear it, and go in between
function wallFires(dt) {
  const F = wallData().fires,
    lit = ["battle", "shut"].includes(CROSS.st),
    torn = SKYF.crash && SKYF.crash.t === Infinity;
  for (const f of WALL.fires) {
    const u = (TIME + f.phase) % F.loop,
      hot = lit && u < F.on && (!f.breach || torn);
    f.lv =
      clamp(f.lv + (hot ? dt * 5 : -dt * 2.5), lit && (!f.breach || torn) ? 0.16 : 0, 1) * (hot ? 0.9 + Math.random() * 0.1 : 1);
    if (!lit || (f.breach && !torn) || Math.hypot(f.x - P.x, f.y - P.y) > 34) continue;
    const n = hot ? +(Math.random() < 0.55) : +(Math.random() < (u > F.loop - 0.7 ? 0.35 : 0.06)); // (it spits before it comes back)
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.3,
        r = Math.random() * f.wide * 0.6,
        v = hot ? 3.4 : 0.8;
      skyPuff("fire", [f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, 1.15 + Math.random() * 0.3], f.to.map(q => q * v + Math.random() - 0.5), 0.08, hot ? 0.24 + f.wide * 0.28 : 0.2, 0.5); // prettier-ignore
    }
    if (!hot || Math.hypot(P.x - f.x, P.y - f.y) > f.wide || TIME < (WALL.burnt || 0)) continue;
    WALL.burnt = TIME + F.every;
    P.shake = Math.max(P.shake, 0.1);
    if (hurtYou(F.dmg, "blast")) playerDown();
  }
}
// where the way leads now, through the walls (the compass)
function wallWhere() {
  const { gate, hold } = wallData(),
    boss = wallBoss();
  if (WALL.past < 1) return WALL.gate > 0.75 ? { x: 59, y: 30.5 } : boss && wallQuiet() ? { x: boss.x, y: boss.y } : { x: gate.wheel.at[0], y: gate.wheel.at[1] }; // prettier-ignore
  return WALL.past < 2 ? { x: 84.5, y: 32.5 } : null;
}
// #ambush=gate: down on the deck, waved at, before the first wall; #ambush=barricade: the battle is on, the wreck lies in the second
function wallsTry(part) {
  const [x, y] = wallData().try[part];
  crossStart(part === "gate" ? "" : "battle");
  if (part === "gate") {
    crossLock(false);
    CROSS.waved = true;
    crossPair(false);
    CROSS.next = TIME + 1.5;
    CROSS.said = AMBUSH_DATA.cross.talk.length;
    crossIs("walk");
    yardLeaf("hatch", AMBUSH_DATA.cross.hatch.cell, 1);
  } else {
    CROSS.down = true;
    deckCrash({ ...AMBUSH_DATA.cross.crash, done: true });
  }
  Object.assign(P, { x, y, ex: x, ey: y, a: 0, flo: null, jz: 0 });
}
