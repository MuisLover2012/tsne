// ===== life scenes: people on a scripted walk step round whoever stands in their way (18v-life) =====
// The script says where someone walks; what they really do is the script's place plus a small step aside (sc.dodge[id]: { x, y,
// fa }), laid over actorAt. They see you coming, pass on the freer side and come back to their path before they arrive. Only
// when there is no room on either side does the scene wait for you (lifeBlocks), and after a while they say so.
const DODGE = { look: 1.3, gap: 0.5, speed: 0.85, back: 0.5, near: 7, stop: 0.36, ask: 2.5, every: 7 };
const DODGE_ASK = ["Let me through.", "Excuse me.", "Coming past.", "Mind out."];
const actorAtScript = actorAt;
actorAt = (sc, id, t) => {
  const s = actorAtScript(sc, id, t),
    D = sc.dodge && sc.dodge[id];
  if (D && (D.x || D.y)) {
    s.x += D.x;
    s.y += D.y;
    if (s.mv) s.fa += D.fa;
  }
  return s;
};
// can this one step aside: walking by themselves, nobody and nothing they hold on to
const canDodge = s => s.mv && !s.hands && !s.hold && !s.body && !s.limp && !s.carried;
// room for a body to stand at (x, y), and no ledge between there and (sx, sy)
const dodgeRoom = (x, y, sx, sy) => navFree(x, y) && spotFree(x, y, 0.17) && navLine(sx, sy, x, y);
// the step aside someone at s (script's place) needs to pass whoever is ahead of them: [x, y], [0, 0] when the way is clear, or null
// when there is no room. (ux, uy): the way they walk; D: how they stand aside now
function dodgeWant(s, ux, uy, D) {
  let hit = null,
    near = DODGE.look;
  for (const o of [P, ...PEOPLE, ...ENEMIES]) {
    if (o.dead || o.enemy || o.held || o.hidden) continue;
    const dx = o.x - s.x,
      dy = o.y - s.y,
      ahead = dx * ux + dy * uy;
    if (ahead < -0.3 || ahead > near || Math.abs(dx * -uy + dy * ux) > DODGE.gap - 0.04) continue;
    if (o !== P && (o.vx || 0) * ux + (o.vy || 0) * uy > 0.5) continue; // going the same way
    ((hit = o), (near = ahead));
  }
  if (!hit) return ((D.side = 0), [0, 0]);
  const at = (hit.x - s.x) * -uy + (hit.y - s.y) * ux; // how far off their path that one is
  if (!D.side) D.side = at > 0 ? -1 : 1;
  for (const side of [D.side, -D.side]) {
    const k = at + side * DODGE.gap,
      x = -uy * k,
      y = ux * k;
    if (
      !dodgeRoom(s.x + x, s.y + y, s.x, s.y) ||
      !dodgeRoom(hit.x - uy * side * DODGE.gap, hit.y + ux * side * DODGE.gap, s.x + x, s.y + y)
    )
      continue;
    D.side = side;
    return [x, y];
  }
  return null;
}
// a frame of one person's stepping aside; true when they can't get past and the scene has to wait
function dodgeStep(L, id, dt) {
  const sc = L.sc,
    s = actorAtScript(sc, id, L.t),
    all = sc.dodge || (sc.dodge = {}),
    D = all[id];
  if (!D && !canDodge(s)) return false;
  const n = actorAtScript(sc, id, L.t + 0.25),
    v = Math.hypot(n.x - s.x, n.y - s.y) * 4,
    go = s.mv && v > 0.05,
    ux = go ? (n.x - s.x) / (v / 4) : D ? D.ux || 1 : 1,
    uy = go ? (n.y - s.y) / (v / 4) : D ? D.uy || 0 : 0,
    d = D || { x: 0, y: 0, fa: 0, side: 0, wait: 0 };
  let want = go && canDodge(s) ? dodgeWant(s, ux, uy, d) : [0, 0];
  const stuck = !want;
  // back on their path before they arrive
  if (want && go) {
    const later = actorAtScript(sc, id, L.t + 0.2 + Math.hypot(d.x, d.y) / DODGE.back);
    if (!later.mv && Math.hypot(P.x - later.x, P.y - later.y) > DODGE.gap) want = [0, 0];
  }
  if (!want) want = [d.x, d.y];
  const wx = want[0] - d.x,
    wy = want[1] - d.y,
    l = Math.hypot(wx, wy),
    top = want[0] || want[1] ? DODGE.speed : DODGE.back,
    sp = Math.min(top, l * 5);
  if (l < 0.004) ((d.x = want[0]), (d.y = want[1]));
  else ((d.x += (wx / l) * sp * dt), (d.y += (wy / l) * sp * dt));
  // they face the way they really go
  const turn = go && l > 0.004 ? Math.atan2(((wx / l) * -uy + (wy / l) * ux) * sp, Math.max(0.5, v)) : 0;
  d.fa += (turn - d.fa) * Math.min(1, dt * 8);
  Object.assign(d, { ux, uy });
  if (d.x || d.y || d.side || stuck) all[id] = d;
  else delete all[id];
  // too close still, or no way past: wait, and say so in the end
  const px = P.x - s.x - d.x,
    py = P.y - s.y - d.y,
    close = go && Math.hypot(px, py) < DODGE.stop && px * ux + py * uy > 0;
  if (!(stuck && Math.hypot(px, py) < 0.75 && px * ux + py * uy > 0) && !close)
    return ((d.wait = Math.max(0, d.wait - dt)), false);
  if (stuck && (d.wait += dt) > DODGE.ask && !(d.said > TIME)) {
    d.said = TIME + DODGE.every;
    bark(Object.assign(lifeSpeaker(L, id), { x: s.x, y: s.y }), DODGE_ASK[(Math.random() * DODGE_ASK.length) | 0], 1);
  }
  return true;
}
