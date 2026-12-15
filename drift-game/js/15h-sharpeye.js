// ===== sharp eye (Focus tree "eye", perks in content/skills.js): tag guards, see them through walls, read where they
// look, hit their weak spots, see where a round lands and shoot through walls at what you've tagged =====
//   tag         B (pad: tap d-pad right) tags the guard you aim at: its outline glows through walls and cover, with a
//               marker over its head
//   bulletdrop  while aiming, a small marker sits where the round would land, coloured by what it hits, with the range
//   roomtag     tap the tag button twice: a pulse tags every guard in your room (rank 2: the whole place); a cooldown
//   sightlines  each tagged guard's view cone is drawn on the floor (yellow calm, orange when it half sees you, red at war)
//   weakspot    a tagged guard's weak spots glow instead of the marker (the head; the back from behind). A hit there is
//               a crit half the time: crit chances never add up, the highest that applies wins (shotroll, 13-walk).
//               With Deadly weak spots (perk "deadly") such a crit hits about twice as hard and may kill outright
//   penetrate   rounds go through walls and cover to a tagged guard behind them (walls up to SHARP.wall thick), weaker
// Tags last until the guard goes down or the room is reset.
const SHARP = {
  aim: 0.07, // how far off your aim (radians, beyond the guard's own width) a guard can be and still be tagged
  range: 40, // the farthest you can tag
  twice: 0.35, // two taps this close together pulse the room
  roomCd: [0, 20, 30], // the pulse's cooldown by rank (the whole place takes longer)
  roomCells: 700, // the most floor cells a room's flood fill takes in
  pulseLen: 0.8, // how long the pulse ring takes to spread
  pulseR: [0, 12, 30], // how far it is drawn spreading
  weakCh: 0.5, // crit chance on a weak spot
  deadlyMul: 2, // a weak-spot crit's weight with Deadly weak spots
  deadlyKill: 0.25, // and its chance to kill outright
  thruDmg: 0.75, // what's left of a round after a wall
  wall: 1.2, // the thickest wall a round goes through
  cone: 7, // how far a drawn view cone reaches
};
const WEAK = { head: true, back: true }; // the weak spots (where a round struck: guardLoc, 13-walk)
const SE = { tags: new Set(), tapT: -9, pulse: null, thru: null, roll: null, preview: false, mark: null }; // mark: the last impact shown
// the extra buffers the see-through pass keeps the frame in while it draws the tagged guards alone
const XR_FB = new Uint16Array(W * H),
  XR_Z = new Float32Array(W * H),
  XR_ZBV = new Float32Array(W);
// the pulse, the tag chirp and a weak-spot crit
Object.assign(SFX, {
  tag: (nz, tone) => {
    tone("sine", 1500, 2100, 0.06, 0.12);
    tone("sine", 2300, 2600, 0.08, 0.1, 0.06);
  },
  pulse: (nz, tone) => {
    tone("sine", 420, 1800, 0.5, 0.18);
    tone("triangle", 1800, 900, 0.7, 0.07, 0.12);
    nz(0.5, 5000, 900, 0.05, "bandpass", 5);
  },
  weakcrit: (nz, tone) => {
    tone("triangle", 2600, 1900, 0.12, 0.14);
    tone("square", 900, 300, 0.06, 0.06);
  },
});

// ---- tagging
// the guard nearest your aim that you can see, or null
function tagTarget() {
  let best = null,
    bd = SHARP.aim;
  for (const e of ENEMIES) {
    if (e.dead || e.hidden) continue;
    const dx = e.x - P.x,
      dy = e.y - P.y,
      d = Math.hypot(dx, dy);
    if (d > SHARP.range || d < 0.2) continue;
    const off = Math.abs(angDiff(P.a, Math.atan2(dy, dx))) - Math.atan2(0.25, d);
    if (off < bd && los(P.ex, P.ey, e.x, e.y)) [best, bd] = [e, off];
  }
  return best;
}
// the tag button: tag what you aim at; twice quickly, pulse the room
function tagKey() {
  if (MODE !== "walk" || !P || !abilityRank("tag")) return;
  const twice = TIME - SE.tapT < SHARP.twice;
  SE.tapT = twice ? -9 : TIME;
  if (twice && abilityRank("roomtag") && roomPulse()) return;
  const e = tagTarget();
  if (!e || SE.tags.has(e)) return;
  SE.tags.add(e);
  sfx("tag");
}
on("tagkey", tagKey);
// the floor cells of the room at (x, y): open cells reached without passing a door (a door cell is in, but stops it)
function roomCells(x, y) {
  const seen = new Set([(y | 0) * MW + (x | 0)]),
    q = [...seen];
  for (let i = 0; i < q.length && seen.size < SHARP.roomCells; i++) {
    const cx = q[i] % MW,
      cy = (q[i] / MW) | 0;
    if (MAP[cy][cx] !== ".") continue;
    for (const [nx, ny] of [
      [cx - 1, cy],
      [cx + 1, cy],
      [cx, cy - 1],
      [cx, cy + 1],
    ]) {
      const n = ny * MW + nx;
      if (nx < 0 || ny < 0 || nx >= MW || ny >= MH || seen.has(n) || (MAP[ny][nx] !== "." && MAP[ny][nx] !== "D")) continue;
      seen.add(n);
      q.push(n);
    }
  }
  return seen;
}
// a pulse: tag every guard in the room (rank 2: everywhere). False while it recharges
function roomPulse() {
  const r = abilityRank("roomtag");
  if (!abilityReady("roomtag", stat("tagCd", SHARP.roomCd[r]))) {
    toast("Tag the room · " + Math.ceil(AB.cd.roomtag - TIME) + " s", 0.8);
    return false;
  }
  const cells = r < 2 ? roomCells(P.x, P.y) : null;
  let n = 0;
  for (const e of ENEMIES)
    if (!e.dead && !e.hidden && !SE.tags.has(e) && (!cells || cells.has((e.y | 0) * MW + (e.x | 0)))) {
      SE.tags.add(e);
      n++;
    }
  SE.pulse = { x: P.x, y: P.y, t: TIME, r: SHARP.pulseR[r] };
  sfx("pulse");
  toast(n ? `${n} tagged` : "Nobody new here", 1);
  return true;
}

// ---- hits: weak spots, deadly crits, rounds through walls
// a round about to land: a weak spot raises the crit chance (the highest wins); through a wall it lands weaker
function sharpRoll(R) {
  SE.roll = R;
  if (R.who === SE.thru) R.dmg *= SHARP.thruDmg;
  if (!WEAK[R.loc] || !abilityRank("weakspot") || !SE.tags.has(R.who)) return; // only on someone you tagged
  R.ch = Math.max(R.ch, SHARP.weakCh);
  if (rankOf("deadly")) {
    R.mul *= SHARP.deadlyMul;
    if (!R.who.heavy && !R.who.elite) R.kill = Math.max(R.kill, SHARP.deadlyKill); // tough enemies are never one-shot
  }
}
on("shotroll", sharpRoll);
// a weak-spot crit landed: its own ring
function weakHit({ who, how }) {
  const R = SE.roll;
  SE.roll = null;
  if (how === "shot" && R && R.who === who && R.crit && WEAK[R.loc] && abilityRank("weakspot")) sfx("weakcrit");
}
on("hurt", weakHit);
on("kill", weakHit);
// how much solid wall a round crosses between two distances along its path
function wallDepth(dx, dy, t0, t1) {
  let n = 0;
  for (let t = t0; t < t1; t += 0.05) if (solid(CX + dx * t, CY + dy * t)) n++;
  return n * 0.05;
}
// a round stopped by a wall or cover: with Shoot through it carries on to a tagged guard behind
function shootThrough(h) {
  SE.thru = null;
  if ((h.kind !== "wall" && h.kind !== "prop") || !SE.tags.size || !abilityRank("penetrate")) return;
  const was = [h.kind, h.who, h.t];
  h.t = 14;
  for (const e of SE.tags) if (!e.dead) h.body("enemy", e, e.crouch);
  if (h.who === was[1] || wallDepth(h.dx, h.dy, was[2], h.t) > SHARP.wall) return void ([h.kind, h.who, h.t] = was);
  SE.thru = h.who;
  if (SE.preview) return;
  const x = CX + h.dx * was[2],
    y = CY + h.dy * was[2]; // where it punched in: chips and a hole
  burst(x - h.dx * 0.02, y - h.dy * 0.02, h.zAt(was[2]), 6, [12, 4, 13]);
  DECALS.push({ x: x - h.dx * 0.015, y: y - h.dy * 0.015, z: h.zAt(was[2]) });
}
on("trace", shootThrough);

// ---- drawing over the world
// a dot in the world at (x, y, z): bright where it can be seen, sparse and dim behind things
function worldDot(x, y, z, c) {
  const q = proj3(x, y, z);
  if (!q) return;
  const sx = q[0] | 0,
    sy = q[1] | 0;
  if (sx < 0 || sy < 0 || sx >= W || sy >= H) return;
  const i = sy * W + sx;
  if (1 / q[2] >= ZBUF[i]) FB[i] = c;
  else if ((sx + sy) & 1) FB[i] = DKX[2][c];
}
// a round glowing dot on the screen, radius r: a white-hot middle
function glowDot(x, y, r, c) {
  for (let v = -r; v <= r; v++)
    for (let u = -r; u <= r; u++) if (u * u + v * v <= r * r) px(x + u, y + v, u * u + v * v < (r * r) / 4 ? 12 : c);
}
// the tagged guards drawn alone into a cleared frame, to learn which of their pixels the world hides; then the frame
// comes back and those get a glowing outline and a faint fill (visible ones just the outline)
function xrayTagged() {
  XR_FB.set(FB);
  XR_Z.set(ZBUF);
  XR_ZBV.set(ZBV);
  ZBV.fill(1e9);
  ZBUF.fill(0);
  MASK.fill(0);
  MB[0] = MB[1] = 1e9;
  MB[2] = MB[3] = -1;
  VMARK = true;
  for (const e of SE.tags) if (!e.hidden) drawEnemy(e);
  VMARK = false;
  const x0 = Math.max(1, MB[0]),
    x1 = Math.min(W - 2, MB[2]),
    y0 = Math.max(1, MB[1]),
    y1 = Math.min(H - 2, MB[3]);
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (MASK[i] && XR_Z[i] > ZBUF[i] * 1.001) MASK[i] = 2;
    }
  FB.set(XR_FB);
  ZBUF.set(XR_Z);
  ZBV.set(XR_ZBV);
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const i = y * W + x,
        m = MASK[i];
      if (!m) continue;
      if (!MASK[i - 1] || !MASK[i + 1] || !MASK[i - W] || !MASK[i + W]) FB[i] = m === 2 ? 2 : 3;
      else if (m === 2 && BAY[((y & 3) << 2) | (x & 3)] < 0.35) FB[i] = XE + 2 * NL + 16;
    }
}
// over a tagged guard: a small marker over its head, or with Weak spots its weak spots glowing
function tagMark(e) {
  const k = e.crouch ? 0.73 : 1;
  if (abilityRank("weakspot")) {
    const pulse = 1 + 0.25 * Math.sin(TIME * 7),
      head = proj3(e.x, e.y, ((NECK_Z + TOP_Z) / 2) * k);
    if (head) glowDot(head[0] | 0, head[1] | 0, Math.max(1, Math.min(6, ((0.05 * FV) / head[2]) * pulse)) | 0, 4);
    const fx = Math.cos(e.fa ?? 0),
      fy = Math.sin(e.fa ?? 0);
    if ((CX - e.x) * fx + (CY - e.y) * fy > -0.2) return; // the back only shows from behind
    const back = proj3(e.x - fx * 0.13, e.y - fy * 0.13, NECK_Z * k * 0.72);
    if (back) glowDot(back[0] | 0, back[1] | 0, Math.max(1, Math.min(5, ((0.04 * FV) / back[2]) * pulse)) | 0, 4);
    return;
  }
  const q = proj3(e.x, e.y, TOP_Z * k + 0.12);
  if (!q) return;
  const x0 = q[0] | 0,
    y0 = q[1] | 0,
    s = Math.max(2, Math.round(3 * RS));
  for (let v = 0; v <= s; v++)
    for (let u = -s + v - 1; u <= s - v + 1; u++) px(x0 + u, y0 - s + v, Math.abs(u) > s - v - 1 || v === 0 ? 0 : 2);
}
// a tagged guard's view cone on the floor: its edges and the far arc, stopped by walls
function sightCone(e) {
  const war = HOSTILE || e.aggro,
    half = war ? 0.1 : (e.cone ?? 1),
    c = war ? 2 : e.seeing || e.sus > 0.3 ? 3 : 4,
    fa = e.fa ?? 0,
    N = 10;
  let px0 = 0,
    py0 = 0;
  for (let j = 0; j <= N; j++) {
    const a = fa - half + (2 * half * j) / N,
      dx = Math.cos(a),
      dy = Math.sin(a),
      L = Math.min(SHARP.cone, rayWall(e.x, e.y, dx, dy)),
      ex = e.x + dx * L,
      ey = e.y + dy * L;
    if (j === 0 || j === N) for (let t = 0.3; t < L; t += 0.12) worldDot(e.x + dx * t, e.y + dy * t, 0.03, c);
    if (j) for (let k = 0; k < 1; k += 0.2) worldDot(px0 + (ex - px0) * k, py0 + (ey - py0) * k, 0.03, c);
    px0 = ex;
    py0 = ey;
  }
}
// the pulse spreading out over the floor from where you sent it
function pulseRing() {
  const p = SE.pulse,
    k = (TIME - p.t) / SHARP.pulseLen;
  if (k > 1) return void (SE.pulse = null);
  const r = p.r * Math.sqrt(k),
    n = Math.min(240, (r * 12) | 0);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283;
    worldDot(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 0.03, k < 0.6 ? 11 : 10);
  }
}
// tiny 3x5 figures for the range readout
const FIG = {
  0: "111101101101111",
  1: "010110010010111",
  2: "111001111100111",
  3: "111001111001111",
  4: "101101111001001",
  5: "111100111001111",
  6: "111100111101111",
  7: "111001010010010",
  8: "111101111101111",
  9: "111101111001111",
  ".": "000000000000010",
  m: "000000111111101",
};
// a short line of figures at (x, y), with a dark rim so it reads on anything
function drawFigures(str, x, y, c) {
  for (let n = 0; n < str.length; n++) {
    const g = FIG[str[n]];
    for (let i = 0; i < 15; i++) {
      if (g[i] !== "1") continue;
      const gx = x + n * 4 + (i % 3),
        gy = y + ((i / 3) | 0);
      for (const [u, v] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        if (FB[(gy + v) * W + gx + u] !== c) px(gx + u, gy + v, 0);
      px(gx, gy, c);
    }
  }
}
// while aiming: where the round would land (red on a guard, yellow on a head, orange through a wall) and how far
function impactMark() {
  SE.preview = true;
  const h = traceShot(DX, DY, 0);
  SE.preview = false;
  const z = h.zAt(h.t),
    q = proj3(CX + DX * h.t, CY + DY * h.t, z);
  SE.mark = { t: h.t, kind: h.kind, who: h.who };
  if (!q) return;
  const foe = h.kind === "enemy",
    c = foe && SE.thru ? 3 : foe ? (z > NECK_Z * (h.who.crouch ? 0.73 : 1) ? 4 : 2) : h.kind === "npc" ? 3 : 11,
    x0 = q[0] | 0,
    y0 = q[1] | 0;
  for (let k = 2; k <= 3; k++) {
    px(x0 + k, y0, c);
    px(x0 - k, y0, c);
    px(x0, y0 + k, c);
    px(x0, y0 - k, c);
  }
  px(x0, y0, c);
  drawFigures(h.t.toFixed(1) + "m", x0 + 5, y0 + 4, c);
}
// once a frame, after the world: the pulse, tagged guards (cones, outlines, marks) and the impact marker
function sharpDraw() {
  if (SE.pulse) pulseRing();
  for (const e of SE.tags) if (e.dead || !ENEMIES.includes(e)) SE.tags.delete(e);
  if (SE.tags.size) {
    if (abilityRank("sightlines")) for (const e of SE.tags) sightCone(e);
    xrayTagged();
    for (const e of SE.tags) tagMark(e);
  }
  if (abilityRank("bulletdrop") && S.armed && P.gun >= 1 && P.ads > 0.5 && P.rel <= 0) impactMark();
}
on("draw", sharpDraw);
on("reset", () => {
  SE.tags.clear();
  SE.pulse = SE.thru = SE.roll = null;
  SE.tapT = -9;
});
