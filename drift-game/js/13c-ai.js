// ===== enemy AI: how guards move, turn, fight and look for you =====
// Unaware (the stealth meter, 13b): patrol → stop and stare when something catches the eye → search where they saw or
// heard it, then a few spots round it → back to the route. Aware (this guard has seen you, or the alarm is up):
// fight (strafe and shoot while they can see you) ⇄ cover (break line of sight, crouch, peek out again)
// → chase (run to where you were last seen) → hunt (search round there). Guards walk paths found on a fine grid,
// keep apart from each other, turn at a set rate and get round each other and corners instead of sticking.
const NAVR = 2; // nav cells per map cell
const BOLT_DMG = 16; // a guard's bolt: about six of them drop you with no armour
// speeds in cells per second, turn rates in radians per second
const AI = {
  walk: 0.9,
  search: 1.25,
  run: 2.6,
  strafe: 0.85, // side-stepping while aiming at you: a careful walk, not a glide
  raise: 0.18, // seconds to bring the gun up and level before the first shot
  slide: { from: 1.9, to: 0.8, t: 0.55, drag: 2.6 }, // sprinting to cover: drop into a slide this far out (from-to), for t s
  backoff: 1.3, // falling back to cover while you can see it: a jog, still facing you and shooting
  hold: [0.8, 1.8], // seconds a guard stands and fights at a spot before moving to the next
  // getting out of your sights: after your aim has rested on it this long (s), when hit, or when you charge in
  // closer than near*1.5, a guard side-steps dist at speed, then waits cd (a range) before it dodges again
  dodge: { sighted: 0.45, dist: 1.3, speed: 2.1, t: 0.7, cd: [1.8, 3.2], hit: 0.5 },
  turn: 3.4,
  turnFight: 9,
  accel: 9,
  r: 0.22,
  sight: 13,
  near: 2.2,
  keep: 4.2,
  shooters: 3, // how many may be firing (or about to) at once
};
let NAV = null,
  NW = 0,
  NH = 0,
  NAVG = null,
  NAVF = null,
  NAVC = null,
  NAVH = null,
  ALERT = null; // ALERT: where the guards last knew you were, shared once the alarm is up
// is a map cell a wall for walking (doors count as open: they slide open for anyone near; a drop or a drum, `nowalk`, counts)
function wallCell(x, y) {
  if (x < 0 || y < 0 || x >= MW || y >= MH) return true;
  const t = MAP[y | 0][x | 0];
  if (CUR.nowalk && CUR.nowalk[(y | 0) * MW + (x | 0)]) return true;
  return (t !== "." && t !== "D") || (!!CUR.leap && riseAt(x, y) > CUR.leap + MOVE.stepH); // (or something standing on the deck, 13y)
}
// build the nav grid for the room: a fine cell is blocked if a guard's body there would touch a wall or a prop
function navReset() {
  NW = MW * NAVR;
  NH = MH * NAVR;
  NAV = new Uint8Array(NW * NH);
  NAVG = new Float32Array(NW * NH);
  NAVF = new Int32Array(NW * NH);
  NAVC = new Uint16Array(NW * NH);
  NAVH = new Int32Array(NW * NH);
  NAVLATE = BUILD_NEAR ? 0 : MH; // a lift ride (06-level BUILD_NEAR): its rows are worked out over the next frames (navMore)
  if (!BUILD_NEAR) navPatch(0, 0, MW, MH);
  ALERT = null;
}
// the first row of the map whose nav cells are not worked out yet (MH: all done)
let NAVLATE = 0;
// work out more rows of the nav grid after a lift ride's build, for about this many milliseconds; true when it is all done
function navMore(ms) {
  const t0 = performance.now();
  while (NAVLATE < MH && performance.now() - t0 < ms) navPatch(0, NAVLATE, MW, ++NAVLATE);
  return NAVLATE >= MH;
}
// work the nav grid out again over a box of the map (a prop broke there, 13p): a fine cell is blocked if a guard's
// body there would touch a wall or a prop
function navPatch(x0, y0, x1, y1) {
  const r = 0.21;
  for (let j = Math.max(0, (y0 * NAVR) | 0); j < Math.min(NH, Math.ceil(y1 * NAVR)); j++)
    for (let i = Math.max(0, (x0 * NAVR) | 0); i < Math.min(NW, Math.ceil(x1 * NAVR)); i++) {
      const x = (i + 0.5) / NAVR,
        y = (j + 0.5) / NAVR;
      NAV[j * NW + i] =
        wallCell(x - r, y - r) ||
        wallCell(x + r, y - r) ||
        wallCell(x - r, y + r) ||
        wallCell(x + r, y + r) ||
        propAt(x, y, r) ||
        (CUR.rise && !CUR.leap && navLedge(x, y, 0.3))
          ? 1
          : 0;
    }
}
// is there a ledge within r of (x, y) (they keep off it, and go round by the stairs; the grid is half a cell fine)
const navLedge = (x, y, r) => {
  const own = riseAt(x, y);
  return [[-r, -r], [r, -r], [-r, r], [r, r]].some(([a, b]) => !wallCell(x + a, y + b) && Math.abs(riseAt(x + a, y + b) - own) > MOVE.stepH); // prettier-ignore
};
// the nav cell at a point; if that one is blocked, the nearest open one on the same floor (or -1)
function navCell(x, y) {
  const i = clamp((x * NAVR) | 0, 0, NW - 1),
    j = clamp((y * NAVR) | 0, 0, NH - 1);
  if (!NAV[j * NW + i]) return j * NW + i;
  for (let r = 1; r <= 3; r++)
    for (let v = -r; v <= r; v++)
      for (let u = -r; u <= r; u++) {
        const a = i + u,
          b = j + v;
        if (a >= 0 && b >= 0 && a < NW && b < NH && !NAV[b * NW + a] && sameFloor(x, y, (a + 0.5) / NAVR, (b + 0.5) / NAVR))
          return b * NW + a;
      }
  return -1;
}
const navFree = (x, y) => {
  const i = (x * NAVR) | 0,
    j = (y * NAVR) | 0;
  return i >= 0 && j >= 0 && i < NW && j < NH && !NAV[j * NW + i];
};
// is there a drop (or a ledge too high to step) between two points close together? (levels with floor heights: a pit's edge)
const navDrop = (ax, ay, bx, by) =>
  !!CUR.fh && !CUR.leap && Math.abs(CUR.fh[(ay | 0) * MW + (ax | 0)] - CUR.fh[(by | 0) * MW + (bx | 0)]) > MOVE.stepH;
// can a guard walk straight from a to b (every fine cell along the line open, no drop on the way)
function navLine(ax, ay, bx, by) {
  const d = Math.hypot(bx - ax, by - ay),
    n = Math.ceil(d / 0.12);
  let px = ax,
    py = ay;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const x = ax + (bx - ax) * t,
      y = ay + (by - ay) * t;
    if (!navFree(x, y) || navDrop(px, py, x, y)) return false;
    ((px = x), (py = y));
  }
  return true;
}
// A* over the nav grid (8 ways, no cutting corners), then pulled straight: a short list of points to walk through
let NAVSTAMP = 0;
const NAVQ = [];
// a path of cells from a to b round walls and props, or null
function navPath(ax, ay, bx, by) {
  const s = navCell(ax, ay),
    g = navCell(bx, by);
  if (s < 0 || g < 0) return null;
  if (navLine(ax, ay, bx, by)) return [[bx, by]];
  NAVSTAMP = (NAVSTAMP + 1) & 0xffff || 1;
  const gx = g % NW,
    gy = (g / NW) | 0,
    hh = k => {
      const dx = Math.abs((k % NW) - gx),
        dy = Math.abs(((k / NW) | 0) - gy);
      return Math.max(dx, dy) + 0.414 * Math.min(dx, dy);
    };
  NAVQ.length = 0;
  NAVG[s] = 0;
  NAVC[s] = NAVSTAMP;
  NAVF[s] = -1;
  NAVQ.push(s);
  NAVH[s] = 0;
  const fOf = k => NAVG[k] + hh(k);
  let found = false;
  while (NAVQ.length) {
    // pop the lowest f (a small binary heap)
    const k = NAVQ[0],
      last = NAVQ.pop();
    if (NAVQ.length) {
      NAVQ[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1,
          r = l + 1;
        let m = i;
        if (l < NAVQ.length && fOf(NAVQ[l]) < fOf(NAVQ[m])) m = l;
        if (r < NAVQ.length && fOf(NAVQ[r]) < fOf(NAVQ[m])) m = r;
        if (m === i) break;
        [NAVQ[i], NAVQ[m]] = [NAVQ[m], NAVQ[i]];
        i = m;
      }
    }
    if (NAVH[k] === -1) continue;
    NAVH[k] = -1; // closed
    if (k === g) {
      found = true;
      break;
    }
    const kx = k % NW,
      ky = (k / NW) | 0;
    for (let v = -1; v <= 1; v++)
      for (let u = -1; u <= 1; u++) {
        if (!u && !v) continue;
        const x = kx + u,
          y = ky + v;
        if (x < 0 || y < 0 || x >= NW || y >= NH) continue;
        const n = y * NW + x;
        if (NAV[n] || (u && v && (NAV[ky * NW + x] || NAV[y * NW + kx]))) continue;
        if (CUR.fh && navDrop((kx + 0.5) / NAVR, (ky + 0.5) / NAVR, (x + 0.5) / NAVR, (y + 0.5) / NAVR)) continue;
        const ng = NAVG[k] + (u && v ? 1.414 : 1);
        if (NAVC[n] === NAVSTAMP && (NAVH[n] === -1 || ng >= NAVG[n])) continue;
        NAVC[n] = NAVSTAMP;
        NAVG[n] = ng;
        NAVF[n] = k;
        NAVH[n] = 0;
        // push and sift up
        NAVQ.push(n);
        let i = NAVQ.length - 1;
        while (i > 0) {
          const p = (i - 1) >> 1;
          if (fOf(NAVQ[p]) <= fOf(NAVQ[i])) break;
          [NAVQ[i], NAVQ[p]] = [NAVQ[p], NAVQ[i]];
          i = p;
        }
      }
  }
  if (!found) return null;
  const pts = [];
  for (let k = g; k !== s && k >= 0; k = NAVF[k]) pts.push([((k % NW) + 0.5) / NAVR, (((k / NW) | 0) + 0.5) / NAVR]);
  pts.reverse();
  pts[pts.length - 1] = navFree(bx, by) ? [bx, by] : pts[pts.length - 1];
  // pull the string: skip every point you can already walk straight to
  const out = [];
  let cx = ax,
    cy = ay,
    i = 0;
  while (i < pts.length) {
    let j = pts.length - 1;
    while (j > i && !navLine(cx, cy, pts[j][0], pts[j][1])) j--;
    out.push(pts[j]);
    [cx, cy] = pts[j];
    i = j + 1;
  }
  return out;
}
// the shortest turn from angle a to b
const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
// turn a guard toward an angle at a set rate, easing in over the last bit so it doesn't snap
function turnTo(e, ang, rate, dt) {
  const d = angDiff(e.fa, ang),
    s = Math.min(Math.abs(d), rate * dt * Math.min(1, 0.35 + Math.abs(d) * 1.6));
  e.fa += Math.sign(d) * s;
  return Math.abs(d) - s;
}
// walk a guard toward a point along its path at speed sp: accelerates, keeps clear of the others, slides along walls,
// and finds a new path if it stops making progress. Returns true once there.
function steer(e, tx, ty, sp, dt, face = true) {
  if (e.stair) sp *= STAIR.slow; // a little slower on steps
  const d = Math.hypot(tx - e.x, ty - e.y);
  if (d < 0.18) {
    brake(e, dt);
    return true;
  }
  e.repath = (e.repath || 0) - dt;
  if (!e.path || Math.hypot(tx - e.ptx, ty - e.pty) > 0.5 || e.repath <= 0) {
    const np = navPath(e.x, e.y, tx, ty);
    e.path = np && np.length ? np : [[tx, ty]]; // no path (or an empty one): head straight for it
    e.ptx = tx;
    e.pty = ty;
    e.wp = 0;
    e.repath = 1 + Math.random() * 0.4;
  }
  let w = e.path[e.wp];
  while (e.wp < e.path.length - 1 && Math.hypot(w[0] - e.x, w[1] - e.y) < 0.3) w = e.path[++e.wp];
  const wd = Math.hypot(w[0] - e.x, w[1] - e.y) || 1;
  // slow down for the last stretch, and for sharp turns in the path
  const slow = Math.min(1, d / 0.7);
  let ux = (w[0] - e.x) / wd,
    uy = (w[1] - e.y) / wd;
  const round = face ? roundBody(e, ux, uy, wd, tx, ty) : null; // someone in the way: past them, on the freer side
  if (round) [ux, uy] = round;
  let [wx, wy] = separate(e, ux * sp * slow, uy * sp * slow, round);
  const wl = Math.hypot(wx, wy),
    cap = Math.max(sp * 1.3, 0.6); // being nudged apart never makes a guard much faster than it's going
  if (!face && wl > cap) [wx, wy] = [(wx / wl) * cap, (wy / wl) * cap];
  accelBody(e, wx, wy, face ? AI.accel : AI.accel * 0.55, dt); // side-stepping changes pace more slowly
  const moved = walkStep(e, dt);
  if (face && moved > 0.002) turnTo(e, Math.atan2(wy, wx), AI.turn * (sp > 1.5 ? 2 : 1), dt);
  // stuck: going much slower than asked for a while. Find a new path, and side-step if that doesn't help
  if (moved < sp * dt * 0.25 * slow) e.stuck = (e.stuck || 0) + dt;
  else e.stuck = Math.max(0, (e.stuck || 0) - dt * 2);
  if (e.stuck > 0.5) {
    e.path = null;
    if (e.stuck > 1.1) {
      const a = Math.atan2(wy, wx) + (Math.random() < 0.5 ? 1.5 : -1.5);
      e.vx = Math.cos(a) * sp;
      e.vy = Math.sin(a) * sp;
      e.stuck = 0.3;
    }
  }
  return false;
}
// stepping round whoever stands in the way (you, a guard, one of the people, someone in a scene): look: how far ahead they
// notice, gap: how far from them they pass, keep: seconds they stay with the side they chose
const ROUND = { look: 1.4, gap: 0.5, keep: 0.7 };
const roundList = [];
// e is walking the way (ux, uy) with its next corner wd away, to (tx, ty): the way to go instead to pass the nearest one in the
// way, or null when the way is clear (or there is no room on either side)
function roundBody(e, ux, uy, wd, tx, ty) {
  let by = null,
    near = Math.min(ROUND.look, wd + 0.25),
    off = 0;
  roundList.length = 0;
  roundList.push(P, ...ENEMIES, ...PEOPLE, ...BLOCKERS);
  for (const o of roundList) {
    if (o === e || o.dead || o.enemy || o.held || o.hidden || Math.hypot(o.x - tx, o.y - ty) < 0.45) continue; // (not whoever they are going to)
    const dx = o.x - e.x,
      dy = o.y - e.y,
      ahead = dx * ux + dy * uy,
      side = dx * -uy + dy * ux; // to their right (+) or left
    if (ahead < 0.05 || ahead > near || Math.abs(side) > ROUND.gap - 0.06) continue;
    if ((o.vx || 0) * ux + (o.vy || 0) * uy > 0.5) continue; // going the same way
    ((by = o), (near = ahead), (off = side));
  }
  if (!by) return null;
  if (!(e.roundT > TIME)) e.roundS = Math.abs(off) > 0.08 ? -Math.sign(off) : e.sd % 2 < 1 ? 1 : -1;
  for (const s of [e.roundS, -e.roundS]) {
    const x = by.x - uy * s * ROUND.gap,
      y = by.y + ux * s * ROUND.gap;
    if (!navLine(e.x, e.y, x, y)) continue;
    e.roundS = s;
    e.roundT = TIME + ROUND.keep;
    const d = Math.hypot(x - e.x, y - e.y) || 1;
    return [(x - e.x) / d, (y - e.y) / d];
  }
  return null;
}
// push the wanted velocity away from other guards close by and from you, so they spread out instead of stacking. round: the way
// they are passing someone (roundBody): then it only pushes them sideways, never back the way they came
function separate(e, wx, wy, round) {
  const x0 = wx,
    y0 = wy;
  for (const o of [...ENEMIES, ...PEOPLE]) {
    if (o === e || o.dead || o.enemy) continue;
    const dx = e.x - o.x,
      dy = e.y - o.y,
      d = Math.hypot(dx, dy);
    if (d < 0.8 && d > 0.001) {
      const k = ((0.8 - d) / 0.8) * 2.2;
      wx += (dx / d) * k;
      wy += (dy / d) * k;
    }
  }
  const dx = e.x - P.x,
    dy = e.y - P.y,
    d = Math.hypot(dx, dy);
  if (d < 0.6 && d > 0.001) {
    wx += (dx / d) * 1.5;
    wy += (dy / d) * 1.5;
  }
  const back = round ? (wx - x0) * round[0] + (wy - y0) * round[1] : 0;
  return back < 0 ? [wx - back * round[0], wy - back * round[1]] : [wx, wy];
}
// ease a guard to a stop
function brake(e, dt) {
  accelBody(e, 0, 0, AI.accel * 1.4, dt);
  walkStep(e, dt);
}
// move a guard by its velocity for one frame; its feet always keep up: the step cycle advances by the ground it
// actually covered, so no guard ever slides. Returns that distance
function walkStep(e, dt) {
  const ox = e.x,
    oy = e.y;
  if (Math.abs(e.vx) + Math.abs(e.vy) > 0.01) bodyMove(e, e.vx * dt, e.vy * dt, AI.r);
  return walkedTo(e, ox, oy, dt);
}
// the step cycle of a guard or one of the people who has just moved from (ox, oy): by the gait's reach, or on steps by the
// treads (05e-stairs). Returns that distance
function walkedTo(e, ox, oy, dt) {
  const dx = e.x - ox,
    dy = e.y - oy,
    moved = Math.hypot(dx, dy),
    aim = e.act === "aim" || (!!e.st && aimsGun(e));
  walkPhase(e, dx, dy, moved, gaitAdvance(e, dx, dy, dt, e.ph, { fa: e.fa ?? Math.PI / 2, aim, crouch: e.crk || 0, r: AI.r }));
  return moved;
}
// a guard sprinting the last stretch to cover drops into a slide when the way is straight and clear (AI.slide)
function slideStart(e) {
  const sp = Math.hypot(e.vx, e.vy),
    d = Math.hypot(e.tx - e.x, e.ty - e.y),
    ta = Math.atan2(e.ty - e.y, e.tx - e.x);
  if (sp < AI.run * 0.8 || d > AI.slide.from || d < AI.slide.to || (e.slideCd || 0) > TIME) return;
  if (Math.abs(angDiff(Math.atan2(e.vy, e.vx), ta)) > 0.35 || !navLine(e.x, e.y, e.tx, e.ty)) return;
  e.slideT = AI.slide.t;
  e.slideCd = TIME + 3; // not again straight away
  e.fa = ta;
  sfx("slide", 0.6, { pos: [e.x, e.y] });
}
// one frame of a guard's slide: feet first, slowing on the deck; it gets up in cover when it stops
function slideTick(e, dt) {
  e.slideT -= dt;
  const k = Math.max(0, 1 - AI.slide.drag * dt);
  e.vx *= k;
  e.vy *= k;
  walkStep(e, dt);
}
// whether a guard holds its gun up: in a fight it can see you, in cover with you in sight, and always through the
// warning before a burst and the burst itself (13-walk draws the aiming arms from this)
function aimsGun(e) {
  if (e.drawn && !e.dead && !e.held && !(e.slideT > 0) && e.task !== "rest") return true; // on alert after a body (13n)
  if (!(HOSTILE || e.aggro) || e.dead || e.held || e.slideT > 0) return false;
  return (e.st === "fight" && e.lost < 1) || (e.st === "cover" && e.saw) || e.tell > 0 || e.burst > 0;
}
// what this guard can see of you while it knows you're about: a wide cone, all round up close
function aiSees(e, d, CH) {
  // in the dark they lose you sooner (but not up close, and not right after you fire)
  if (d > Math.max(AI.near * 1.5, AI.sight * (0.35 + 0.65 * Math.min(1, seenVis())))) return false;
  if (hiddenFrom(e, d)) return false; // invisible, or in smoke (13b)
  if (!e.thermal && d > 0.9 && hazeSight(e.x, e.y, P.ex, P.ey) < 0.15) return false; // a thick cloud between you (05d-haze)
  const da = Math.abs(angDiff(e.fa, Math.atan2(P.y - e.y, P.x - e.x)));
  if (da > 1.4 && d > AI.near) return false;
  return los(e.x, e.y, P.ex, P.ey) && !coverBetween(e.x, e.y, P.ex, P.ey, CH + 0.02);
}
// a spot to fight from: in sight of you, at a good range, not crowding the others, and off to one side (flankers
// go wide round you). Strafing means each new spot is mostly sideways from you.
function pickFightSpot(e, CH) {
  e.atSpot = false;
  let best = null,
    bs = 1e9;
  const ax = P.x - e.x,
    ay = P.y - e.y,
    al = Math.hypot(ax, ay) || 1;
  for (let i = 0; i < 18; i++) {
    const a = Math.random() * 6.283,
      r = 0.8 + Math.random() * 2.2,
      x = e.x + Math.cos(a) * r,
      y = e.y + Math.sin(a) * r;
    if (!navFree(x, y) || !navLine(e.x, e.y, x, y)) continue;
    const d = Math.hypot(P.x - x, P.y - y),
      vis = los(x, y, P.x, P.y) && !coverBetween(x, y, P.x, P.y, CH);
    let sc = (vis ? 0 : 6) + Math.abs(d - (ROLE_KEEP[e.role] || AI.keep)) * 0.7 + (d < 2 ? 4 : 0);
    sc += Math.abs((Math.cos(a) * ax + Math.sin(a) * ay) / al) * 1.2; // sideways beats straight at you or away
    sc += crowd(e, x, y) + (shieldInLine(x, y, P.x, P.y) ? 3 : 0); // an angle past the colleague you hold
    if (e.flank) sc -= Math.min(Math.abs(angDiff(P.a, Math.atan2(y - P.y, x - P.x))), 1.6) * 1.1;
    sc += Math.random() * 0.4;
    if (sc < bs) {
      bs = sc;
      best = [x, y];
    }
  }
  [e.tx, e.ty] = best || [e.x, e.y];
  e.path = null;
}
// a guard in a gunfight doesn't stand still in your sights: with your aim resting on it, when it's hit, or with you
// charging in, it side-steps out of the line (AI.dodge), still facing you
function evade(e, see, d, dt) {
  if (!see || e.role === "push" || e.dodgeT > 0) return;
  const off = Math.abs(angDiff(P.a, Math.atan2(e.y - P.y, e.x - P.x)));
  e.sighted = off < 0.1 + 0.35 / Math.max(1, d) ? (e.sighted || 0) + dt : 0;
  if ((e.dodgeCd || 0) > TIME) return;
  const closing = d < AI.near * 1.5 && ((e.x - P.x) * P.vx + (e.y - P.y) * P.vy) / (d || 1) > 1.2,
    hit = e.fl > 0.15 && Math.random() < AI.dodge.hit * dt * 8;
  if (e.sighted > AI.dodge.sighted || closing || hit) dodge(e, closing);
}
// side-step out of your line of fire to whichever side is open (and back a little if you're rushing it)
function dodge(e, back) {
  const a = Math.atan2(e.y - P.y, e.x - P.x),
    s = Math.random() < 0.5 ? 1 : -1,
    r = AI.dodge.dist;
  for (const k of [s, -s]) {
    const x = e.x + Math.cos(a + (k * Math.PI) / 2) * r + (back ? Math.cos(a) * 0.7 : 0),
      y = e.y + Math.sin(a + (k * Math.PI) / 2) * r + (back ? Math.sin(a) * 0.7 : 0);
    if (!navFree(x, y) || !navLine(e.x, e.y, x, y)) continue;
    [e.tx, e.ty] = [x, y];
    e.path = null;
    e.atSpot = false;
    e.t2 = 0;
    e.sighted = 0;
    e.dodgeT = AI.dodge.t;
    e.dodgeCd = TIME + AI.dodge.cd[0] + Math.random() * (AI.dodge.cd[1] - AI.dodge.cd[0]);
    return true;
  }
  return false;
}
// a spot out of your sight: behind a wall or low cover (they crouch behind it), not too close to you or the others
function pickCoverSpot(e) {
  let best = null,
    bs = 1e9;
  for (let i = 0; i < 24; i++) {
    const a = Math.random() * 6.283,
      r = 0.8 + Math.random() * 4,
      x = e.x + Math.cos(a) * r,
      y = e.y + Math.sin(a) * r;
    if (!navFree(x, y)) continue;
    const d = Math.hypot(P.x - x, P.y - y),
      hid = !los(x, y, P.ex, P.ey) || coverBetween(x, y, P.ex, P.ey, 0.42);
    let sc = (hid ? 0 : 8) + r * 0.45 + (d < 2.5 ? 5 : 0) + crowd(e, x, y);
    // running across your line of fire is a bad idea
    const tx = x - e.x,
      ty = y - e.y,
      px = P.x - e.x,
      py = P.y - e.y,
      t = clamp((tx * px + ty * py) / (r * r), 0, 1);
    if (Math.hypot(e.x + tx * t - P.x, e.y + ty * t - P.y) < 1.5) sc += 3;
    sc += Math.random() * 0.5;
    if (sc < bs) {
      bs = sc;
      best = [x, y];
    }
  }
  [e.tx, e.ty] = best || [e.x, e.y];
  e.path = null;
}
// how crowded a spot is: near another guard, or near where another one is heading, or in line with one from you
function crowd(e, x, y) {
  let c = 0;
  const ba = Math.atan2(y - P.y, x - P.x);
  for (const o of ENEMIES) {
    if (o === e || o.dead) continue;
    if (Math.hypot(o.x - x, o.y - y) < 1.3) c += 3;
    if (o.tx != null && Math.hypot(o.tx - x, o.ty - y) < 1.3) c += 2;
    if (Math.abs(angDiff(ba, Math.atan2(o.y - P.y, o.x - P.x))) < 0.35) c += 1.2;
  }
  return c;
}
// a random open spot near a point, for looking round (null if none)
function nearSpot(x, y, r) {
  for (let i = 0; i < 12; i++) {
    const a = Math.random() * 6.283,
      k = 0.8 + Math.random() * r,
      sx = x + Math.cos(a) * k,
      sy = y + Math.sin(a) * k;
    if (navFree(sx, sy) && navCell(sx, sy) >= 0 && navPath(x, y, sx, sy)) return [sx, sy];
  }
  return null;
}
// send a guard to cover now (when hit, or after a while in the open)
function takeCover(e) {
  if (Math.random() < 0.5) bark(e, e.hp < 50 ? "I'm hit! Falling back!" : "Moving to cover!");
  e.st = "cover";
  e.t = 1.3 + Math.random() * 1.3;
  pickCoverSpot(e);
}
// unaware: walk the route (or hold a post), stop and stare when something catches the eye, check out what they noticed
function calmTick(e, dt) {
  if (calmJob(e, dt)) return; // questioning you in a disguise (13m), or carrying off a body (13n)
  if (e.seeing && e.sus > 0.22 && e.sus < 0.5) {
    // stare: stop and turn to make out what that was; past half full they walk over to look
    brake(e, dt);
    turnTo(e, Math.atan2(P.y - e.y, P.x - e.x), 2.2, dt);
    return;
  }
  if (e.inv) {
    e.task = null;
    if (e.st !== "search") {
      e.st = "search";
      e.sweeps = 0;
      e.path = null;
    }
    const arr = steer(e, e.inv[0], e.inv[1], e.sus > 0.6 ? AI.search * 1.25 : AI.search, dt);
    if (arr) {
      if (e.look == null) e.look = e.fa;
      turnTo(e, e.look + Math.sin(TIME * 1.3 + e.sd) * 1.2, 2, dt);
      e.invT -= dt;
      if (e.invT <= 0) {
        e.look = null;
        const sp = e.sweeps < 2 && nearSpot(e.inv[0], e.inv[1], 2.4);
        if (sp) {
          e.inv = sp;
          e.invT = 1.4 + Math.random();
          e.sweeps++;
        } else {
          e.inv = null;
          e.st = "patrol";
          e.path = null;
          bark(e, e.drawn ? "Clear here. Keep sweeping." : e.sus > 0.6 ? "Nothing... stay sharp." : "Must be the vents.");
          if (e.pat) {
            // go on from the nearest point of the route
            let bi = 0;
            e.pat.forEach((p, i) => {
              if (Math.hypot(p[0] - e.x, p[1] - e.y) < Math.hypot(e.pat[bi][0] - e.x, e.pat[bi][1] - e.y)) bi = i;
            });
            e.pi = bi;
          }
        }
      }
    }
    return;
  }
  e.st = "patrol";
  if (e.duties) return dutyTick(e, dt);
  if (e.pat) {
    const t = e.pat[e.pi];
    if (steer(e, t[0], t[1], AI.walk, dt)) {
      if (e.look == null) e.look = e.fa;
      turnTo(e, e.look + Math.sin(TIME * 0.8 + e.sd) * 0.7, 1.2, dt);
      e.pw -= dt;
      if (e.pw <= 0) {
        e.pi = (e.pi + 1) % e.pat.length;
        e.pw = 1.5 + Math.random() * 2.5;
        e.look = null;
      }
    }
  } else if (steer(e, e.hx, e.hy, AI.walk, dt)) turnTo(e, e.fa0 + Math.sin(TIME * 0.32 + e.sd) * 0.85, 1, dt);
}
// aware: fight, cover, chase and hunt
function fightTick(e, d, see, dt, CH) {
  e.t -= dt;
  e.t2 -= dt;
  e.reload = (e.reload || 0) - dt;
  e.under = (e.under || 0) - dt;
  e.dodgeT = (e.dodgeT || 0) - dt;
  // aim settles while it has you in view, and slips fast once you duck out: short peeks from cover draw near misses,
  // standing in the open draws settled fire
  e.aimT = see ? (e.aimT || 0) + dt : Math.max(0, (e.aimT || 0) - dt * 4);
  if (see) {
    e.lk = [P.x, P.y];
    e.lkv = [P.vx, P.vy];
    e.lkT = TIME;
    e.lost = 0;
    if (HOSTILE) ALERT = { x: P.x, y: P.y, vx: P.vx, vy: P.vy, t: TIME };
  } else {
    e.lost += dt; // out of sight: it goes by where it last saw you (and where you were heading, predictSpot)
    // the alarm is up: what one guard sees, they all know
    if (HOSTILE && ALERT && ALERT.t > (e.lkT || 0)) {
      e.lk = [ALERT.x, ALERT.y];
      if (ALERT.fake) e.lkFake = e.lk;
      e.lkv = [ALERT.vx, ALERT.vy];
      e.lkT = ALERT.t;
    }
  }
  if (!e.lk) e.lk = ALERT ? [ALERT.x, ALERT.y] : [e.x, e.y];
  // a lone guard who has seen you but lost you for long enough goes back to looking, wary
  if (!HOSTILE && e.aggro && e.lost > 14) {
    e.aggro = false;
    e.sus = 0.8;
    e.inv = e.lk;
    e.invT = 3;
    e.st = "search";
    bark(e, "Lost them. Searching.", 1);
    return;
  }
  if (see && (e.st === "chase" || e.st === "hunt")) {
    bark(e, "There! Got eyes on them!", 1);
    e.st = "fight";
    e.t = 2.5 + Math.random() * 2;
    e.t2 = 0;
  }
  // you've gone to ground (13i-cover): the plan for digging you out moves it instead of the usual fight moves
  if (!coverPlan(e, see, dt)) {
    if (e.st === "fight") {
      if (!see && e.lost > (e.role === "push" ? 0.35 : 0.7)) {
        e.st = "chase";
        e.path = null;
        lostCall(e);
      } else if ((e.t <= 0 && e.role !== "push") || (e.hp < hurtHp(e) && !e.hurtCover)) {
        e.hurtCover = e.hp < hurtHp(e); // the timid break for cover at the first hurt, the reckless hardly ever (13o)
        takeCover(e);
      } else {
        // walk to a spot, stand and fight there a moment (AI.hold), then pick the next; a spot it can't reach in
        // a few seconds is given up. Out of the way first if you have it in your sights
        evade(e, see, d, dt);
        const at = e.tx != null && Math.hypot(e.tx - e.x, e.ty - e.y) < 0.2;
        if (at && !e.atSpot) {
          e.atSpot = true;
          e.t2 = see ? AI.hold[0] + Math.random() * (AI.hold[1] - AI.hold[0]) : 0; // no point standing if you're not in view
        }
        if ((at && e.t2 <= 0) || e.t2 < (see ? -4 : -1.2)) {
          e.atSpot = false;
          e.t2 = 0;
          pickFightSpot(e, CH);
        }
      }
    } else if (e.st === "cover") {
      // after a breather (or if the spot can't be reached): peek out to a spot with a line on you, or, if you've
      // been out of sight a while, come looking
      if (e.t <= 0 && (Math.hypot(e.tx - e.x, e.ty - e.y) < 0.3 || e.t < -1.5)) {
        if (e.lost > 1.5) {
          e.st = "chase";
          e.path = null;
          e.chaseTo = null;
        } else {
          e.st = "fight";
          e.t = 2.4 + Math.random() * 2;
          e.t2 = 1.2;
          pickFightSpot(e, CH);
        }
      }
    } else if (e.st === "chase") {
      // run to where you were last seen, a little ahead of where you were going
      if (!e.chaseTo) e.chaseTo = predictSpot(e);
      if (steer(e, e.chaseTo[0], e.chaseTo[1], AI.run, dt)) {
        e.st = "hunt";
        bark(e, HOSTILE ? "Not here. Spread out!" : "Gone... keep looking.");
        e.t = 2.5;
        e.hunted = 0;
        e.look = e.fa;
        e.chaseTo = null;
        e.tx = e.ty = null; // look round here first, not walk back to the last fighting spot
      }
    } else if (e.st === "hunt") {
      // look round, then try spots near there
      if (!e.tx || Math.hypot(e.tx - e.x, e.ty - e.y) < 0.25) {
        turnTo(e, e.look + Math.sin(TIME * 1.8 + e.sd) * 1.4, 3, dt);
        if (e.t <= 0) {
          const sp = nearSpot(e.lk[0], e.lk[1], 3.5);
          if (sp) [e.tx, e.ty] = sp;
          e.path = null;
          e.t = 1.5 + Math.random() * 1.5;
          e.look = Math.atan2(e.lk[1] - e.y, e.lk[0] - e.x) + Math.PI;
        }
      } else steer(e, e.tx, e.ty, AI.search * 1.3, dt);
    }
    // moving: fight and cover spots are walked to while facing you if they can see you
    if (e.st === "fight" || e.st === "cover") {
      const sp =
        e.st === "cover" ? (see ? AI.backoff : AI.run) : see ? (e.dodgeT > 0 ? AI.dodge.speed : AI.strafe) : AI.search * 1.4;
      if (e.tx == null) pickFightSpot(e, CH);
      if (e.st === "cover" && !see) slideStart(e);
      steer(e, e.tx, e.ty, sp, dt, !see); // in sight of you, it keeps facing you and fighting as it moves
    }
  }
  if (see) turnTo(e, Math.atan2(P.y - e.y, P.x - e.x), AI.turnFight, dt);
  // they need a moment to react when they spot you, and only a few (AI.shooters) may shoot at once (so moving and flanking pays off)
  // a moment to react when it (re)gains sight of you: longer the first time, short once it's in a fight
  if (see && !e.saw) e.cd = Math.max(e.cd, HOSTILE ? 0.2 + Math.random() * 0.25 : 0.5 + Math.random() * 0.45);
  e.saw = see;
  // shooting (13h-tactics): at you while it can see you, or, suppressing, at where you just were. A warning flare
  // before each burst, only AI.shooters at once, a pause after each burst, a reload after a few
  const supp =
    !see &&
    (e.job === "pin" || ((e.role === "suppress" || e.role === "hang") && e.lost < 2.5)) &&
    e.lk &&
    !lkGuess(e) &&
    los(e.x, e.y, e.lk[0], e.lk[1]);
  e.cd -= dt; // getting ready counts down whatever it's doing, so a guard moving in arrives ready to fire
  e.up = aimsGun(e) ? (e.up || 0) + dt : 0; // how long the gun has been up
  // it shoots from a fighting spot, or from cover when it can see you
  // a pillar right by you (where it sees you, knows you just were, or thinks you've gone to ground): blow it instead
  // (13p-break)
  const spot = see ? [P.x, P.y] : GROUND.on ? [GROUND.x, GROUND.y] : e.lost < 4 && !lkGuess(e) ? e.lk : null,
    col = (e.st === "fight" || e.st === "cover") && spot ? pillarShot(e, spot) : null;
  if (!col && (!(e.st === "fight" || (e.st === "cover" && see)) || !(see || supp))) return;
  const tx = col ? col.x : see ? P.ex : e.lk[0],
    ty = col ? col.y : see ? P.ey : e.lk[1],
    ta = Math.atan2(ty - e.y, tx - e.x);
  if (supp || col) turnTo(e, ta, AI.turnFight, dt);
  if (!col && holdFire(e, tx, ty, dt)) return;
  if (Math.abs(angDiff(e.fa, ta)) > 0.3) return;
  if (e.reload > 0 || e.under > 0 || e.cd > 0) return;
  if (e.burst <= 0) {
    if (!(e.tell > 0)) {
      let firing = 0;
      for (const o of ENEMIES) if (!o.dead && o !== e && (o.burst > 0 || o.tell > 0)) firing++;
      if (firing >= squadShooters()) return void (e.cd = 0.3);
      return tellCue(e);
    }
    if ((e.tell -= dt) > 0 || e.up < AI.raise) return; // never fires before the gun is up and level
    e.tell = 0;
    e.burst = 4;
  }
  fireBolt(e, Math.hypot(tx - e.x, ty - e.y), CH, tx, ty);
  if (!HOSTILE) fightNoise(e.x, e.y);
  if (--e.burst > 0) e.cd = 0.15;
  else afterBurst(e);
}
// the guard you hold up as a shield (15g) in the line of a shot from (x, y) to (tx, ty), or null
function shieldInLine(x, y, tx, ty) {
  const dx = tx - x,
    dy = ty - y,
    L2 = dx * dx + dy * dy || 1;
  for (const o of ENEMIES) {
    if (!o.shield || o.dead) continue;
    const t = ((o.x - x) * dx + (o.y - y) * dy) / L2;
    if (t > 0 && t < 1 && Math.hypot(x + dx * t - o.x, y + dy * t - o.y) < 0.45) return o;
  }
  return null;
}
// a colleague held as your shield is in the way: hold fire a moment (longer for the timid, hardly for the reckless),
// say so, and move for a better angle; after that it fires anyway. True while it holds
function holdFire(e, tx, ty, dt) {
  const sh = shieldInLine(e.x, e.y, tx, ty);
  if (!sh) {
    e.hes = Math.max(0, (e.hes || 0) - dt * 0.3);
    return false;
  }
  if ((e.hes = (e.hes || 0) + dt) > hesitate(e)) return false;
  if (e.hesSaid !== sh) {
    e.hesSaid = sh;
    bark(e, e.temper === "reckless" ? "Move, " + sh.name + "!" : "Hold fire! They've got " + sh.name + "!", 1);
  }
  if (e.st === "fight" && e.atSpot) e.t2 = Math.min(e.t2, 0); // no shot from here: on to the next spot
  e.cd = Math.max(e.cd, 0.2);
  return true;
}
// its last known spot is only a guess (a false trail, 15f Untraceable): worth searching, not worth shooting at
const lkGuess = e => !!e.lk && e.lk === e.lkFake;
// where to look for you: where you were last seen, plus a second of where you were heading (if that's open floor)
function predictSpot(e) {
  const [x, y] = e.lk,
    [vx, vy] = e.lkv || [0, 0],
    px = x + vx * 0.9,
    py = y + vy * 0.9;
  return navFree(px, py) && navLine(x, y, px, py) ? [px, py] : [x, y];
}
// the tip of a guard's shouldered rifle in the world (RIFLE_MUZZLE, 03-voxels; s runs opposite to the plan's x)
function guardMuzzle(e) {
  const [a, b, h] = RIFLE_MUZZLE,
    f = b * VS * PSY,
    s = -a * VS * PSX;
  return [e.x + Math.cos(e.fa) * f + Math.sin(e.fa) * s, e.y + Math.sin(e.fa) * f - Math.cos(e.fa) * s, h * VS * PS];
}
// a guard's bolt: leaves the gun with a flash, spread wider the faster you move (and while you dodge or slide)
function fireBolt(e, d, CH, tx = P.ex, ty = P.ey) {
  e.rk = 0.12;
  // leading: once its aim has settled a guard fires where you'll be when the bolt arrives, so running straight at it
  // (or straight across it) doesn't save you; changing direction does
  if (tx === P.ex && ty === P.ey) {
    const lead = 0.85 * clamp((e.aimT || 0) / TAC.settle, 0, 1) * (d / 14);
    tx += P.vx * lead;
    ty += P.vy * lead;
  }
  const [gx, gy, gz] = guardMuzzle(e),
    c = Math.cos(e.fa),
    sn = Math.sin(e.fa);
  muzzleFx(gx, gy, gz, c, sn);
  const sp =
      (Math.random() - 0.5) *
      (0.025 +
        d * 0.005 +
        Math.min(0.07, P.spd * 0.02) + // running helps a little, not a lot
        (P.dodgeT > 0 || P.slide > 0 || P.jz > 0 ? 0.15 : 0) +
        (1 - Math.min(1, P.vis)) * 0.12), // harder to hit in the dark
    an = Math.atan2(ty - e.y, tx - e.x) + sp + missAngle(e, d), // at your eye: when you lean out, that's all they can hit
    v = 14, // fast enough that you can't sidestep a bolt you see coming
    tz = CH - 0.1 + (CUR.rise ? riseAt(P.x, P.y) - riseAt(e.x, e.y) : 0), // your chest (13y: on another floor than theirs)
    z0 = gz + (e.lift || 0); // from the muzzle: a guard stands up out of cover to fire over it
  BOLTS.push({
    x: gx,
    y: gy,
    z: z0,
    vx: Math.cos(an) * v,
    vy: Math.sin(an) * v,
    vz: (tz - z0) / (Math.max(0.5, d) / v),
    sx: e.x,
    sy: e.y,
    by: e,
  });
  sfx("egun", 1.1, { pos: [e.x, e.y] }); // placed where the guard stands, in the room you're in (02b-acoustics)
}
// every guard, every frame: knockback, then the stealth meter while unaware, or the fight once aware; then the bolts
function updEnemies(dt) {
  const CH = EYE - 0.2 * P.cr + P.jz; // your head: up in the air while you jump, so cover may not hide it
  radioTick(dt);
  fightClock(dt);
  roleTick(dt);
  planTick(dt);
  if (!GROUND.on) campTick(dt);
  chargeTick(dt);
  breakTick(dt);
  for (const e of ENEMIES) {
    if (e.kvx || e.kvy) {
      bodyMove(e, e.kvx * dt, e.kvy * dt, AI.r);
      const k = Math.max(0, 1 - dt * (e.dead ? 5 : 8));
      e.kvx *= k;
      e.kvy *= k;
      if (Math.abs(e.kvx) + Math.abs(e.kvy) < 0.02) e.kvx = e.kvy = 0;
    }
    if (e.dead) {
      e.dieT = (e.dieT ?? 1) + dt;
      e.fl -= dt; // the flinch from the killing hit fades, or the body stays tipped past flat, into the deck
      continue;
    }
    if (e.held) continue; // in your grip (13l)
    e.flash -= dt;
    e.fl -= dt;
    e.rk -= dt;
    if (e.blind > 0) {
      e.blind -= dt; // it stands there and sees nothing (18zd: steam)
      brake(e, dt);
      continue;
    }
    if (e.slideT > 0) {
      slideTick(e, dt);
      continue;
    }
    const d = Math.hypot(P.x - e.x, P.y - e.y),
      ph = e.ph;
    if (e.meek)
      dutyTick(e, dt); // no fighter: it only does what it has set out to do (running for cover, 18ze)
    else if (!HOSTILE && !e.aggro) {
      senseTick(e, d, dt, CH);
      if (!e.aggro) calmTick(e, dt);
    } else {
      e.task = null;
      e.stag -= dt;
      if (e.stag > 0) {
        brake(e, dt);
        continue;
      }
      // a lone guard who has seen you: the call goes through unless you drop him first
      if (!HOSTILE && e.aggro) {
        const backup = ENEMIES.some(o => o !== e && !o.dead && o.aggro);
        e.callT -= dt * (e.seeing || aiSees(e, d, CH) ? 1 : CALL.blind) * (backup ? CALL.backup : 1);
        if (e.callT <= 0) {
          stealthAlert("He got the call out. The whole room is coming!", e.lk);
          continue;
        }
      }
      fightTick(e, d, aiSees(e, d, CH), dt, CH);
    }
    // their footsteps, one for each foot that lands: you can hear them coming
    if (Math.floor(e.ph) !== Math.floor(ph) && d < 9)
      sfx(footKey(e.mv && Math.hypot(e.vx, e.vy) > 1.8 ? "R" : "W", e.x, e.y), clamp(1.2 - d / 9, 0, 1) * 0.4, {
        pos: [e.x, e.y],
      });
  }
  return updBolts(dt, CH);
}
// a guard held up as a shield (15g) in the way of a round at this spot, or null: the round hits it instead of you
function shieldAt(x, y, z) {
  for (const e of ENEMIES) if (e.shield && !e.dead && z < TOP_Z && Math.hypot(x - e.x, y - e.y) < 0.3) return e;
  return null;
}
// bolts in flight: sparks on walls and cover, a hurt flash and a hit direction on you. True if that put you down.
function updBolts(dt, CH) {
  for (let i = BOLTS.length - 1; i >= 0; i--) {
    const b = BOLTS[i];
    hazeLine(b.x, b.y, b.x + b.vx * dt, b.y + b.vy * dt, HAZE.trail); // its trail hangs in the air (05d-haze)
    b.z = zOver(b.z + b.vz * dt, b.x, b.y, b.x + b.vx * dt, b.y + b.vy * dt); // (over the floor under it: 13y)
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    const pr = propHit(b.x, b.y, b.z);
    if (solid(b.x, b.y) || b.z < 0 || b.z > (CUR.ceil || 1) || pr) {
      if (pr) hitProp(pr, b.x, b.y, b.z, b.vx / 14, b.vy / 14, BOLT_DMG, b.by || "guard");
      else hitPillar(b.x, b.y, BOLT_DMG * 5, b.by || "guard", b.z, b.vx, b.vy); // a guard going for a pillar aims at its weak seams
      burst(b.x - b.vx * 0.01, b.y - b.vy * 0.01, b.z, 7, [3, 4, 12]);
      const dp = Math.hypot(b.x - P.x, b.y - P.y);
      // what it struck, heard from where it struck (02b-acoustics); a prop makes its own sound (13p)
      if (!pr) {
        const vl = Math.hypot(b.vx, b.vy) || 1;
        impactAt(
          b.z < 0.02
            ? floorAt(b.x, b.y)
            : b.z > (CUR.ceil || 1) - 0.02
              ? "metal"
              : surfaceMat("wall", b.x, b.y, b.vx / vl, b.vy / vl),
          b.x,
          b.y,
          dp < 3.5 ? 1 : 0.8,
        );
      }
      BOLTS.splice(i, 1);
      continue;
    }
    const sh = shieldAt(b.x, b.y, b.z);
    if (sh) {
      BOLTS.splice(i, 1);
      burst(b.x, b.y, b.z, 6, [2, 3, 12]);
      emit("shieldhit", { who: sh, bolt: b });
      continue;
    }
    const dd = Math.min(Math.hypot(b.x - P.x, b.y - P.y), Math.hypot(b.x - P.ex, b.y - P.ey) + 0.1);
    if (dd < 0.27 && Math.abs(b.z - (CH - 0.2)) < 0.38 && P.ifr > 0) {
      // mid-dodge: it goes through where you were. Once per bolt, a "close call" and a whiz
      if (!b.dodged) {
        b.dodged = 1;
        sfx("whiz", 1);
        emit("dodged", { bolt: b });
        if (TIME - (P.dodgeToast || 0) > 1.5) {
          P.dodgeToast = TIME;
          toast("Dodged!", 0.6);
        }
      }
    } else if (!b.dodged && dd < 0.27 && Math.abs(b.z - (CH - 0.2)) < 0.38) {
      BOLTS.splice(i, 1);
      const down = hurtYou(BOLT_DMG * ((b.by && b.by.harm) || 1), "bolt", b.by);
      gunJolt(-40 * stat("flinch", 1), Math.random() < 0.5 ? -2.5 : 2.5); // a hit knocks the view (some perks: less)
      P.shake = 0.18;
      rumble(220, 0.8, 0.4);
      P.hd = Math.atan2(b.sy - P.y, b.sx - P.x);
      P.hdT = 0.8;
      if (down) return playerDown();
      continue;
    }
    // a round close past you snaps as it goes by, from its side (02b-acoustics), before the whine
    if (dd < 2.2 && !b.sn) {
      b.sn = 1;
      sfx("snap", clamp(1.3 - dd / 2.2, 0.3, 1), { pos: [b.x, b.y] });
    }
    if (dd < 0.8 && !b.wz) {
      b.wz = 1;
      sfx("whiz", 0.7);
    }
  }
  return false;
}
