// ===== use: what you look at, your hand going to it, and doors =====
// A thing to use, in PLACE.uses: { at: [x, y, z] or () => it, near, say: () => words or "", go: () => {}, touch }. With `touch`
// ({ at, n, form, hold }: a point on its face, the way that face looks, how the hand lies on it; or () => that) your hand goes there
// first and go() runs as it lands. tight: () => true when only a look right at it counts. say2, go2: a second thing to do with it (F), with its own touch2.
let USE = null,
  ACT = null, // the thing your hand is busy with: { u, s, t, stage, ... }
  USE_CAM = { eye: [0, 1.6, 0], yaw: 0, pitch: 0 };
const val = v => (typeof v === "function" ? v() : v);
// how far a ray from o along d (one long) goes before it meets something solid, `max` at most
function useRay(o, d, max, skip) {
  const x = o[0],
    y = o[1],
    z = o[2],
    // (one over the direction; a tiny one instead of none, so nothing is divided by zero)
    ix = 1 / (Math.abs(d[0]) < 1e-7 ? 1e-7 : d[0]),
    iy = 1 / (Math.abs(d[1]) < 1e-7 ? 1e-7 : d[1]),
    iz = 1 / (Math.abs(d[2]) < 1e-7 ? 1e-7 : d[2]),
    ex = x + d[0] * max,
    ez = z + d[2] * max,
    x0 = Math.min(x, ex) - 0.1,
    x1 = Math.max(x, ex) + 0.1,
    z0 = Math.min(z, ez) - 0.1,
    z1 = Math.max(z, ez) + 0.1,
    k = SOLID.cell,
    still = SOLID.still,
    mark = ++SOLID.mark,
    flat = x1 - x0 < 0.21,
    R = RAY_IN;
  let best = max;
  ((R[0] = x), (R[1] = y), (R[2] = z), (R[3] = ix), (R[4] = iy), (R[5] = iz), (R[6] = best));
  // only the cells of the grid (04) that it goes through: a shot across a hall does not ask every box of the hall
  for (let i = Math.floor(x0 / k) | 0, last = Math.floor(x1 / k) | 0; i <= last; i++) {
    let a = 0,
      b = max;
    if (!flat) {
      const p = (i * k - 0.01 - x) * ix,
        q = ((i + 1) * k + 0.01 - x) * ix;
      a = Math.max(0, Math.min(p, q));
      b = Math.min(max, Math.max(p, q));
      if (a > b || a > best) continue;
    }
    const p = z + d[2] * a,
      q = z + d[2] * b;
    for (let j = Math.floor((Math.min(p, q) - 0.01) / k) | 0, n = Math.floor((Math.max(p, q) + 0.01) / k) | 0; j <= n; j++) {
      const cell = still.get(i * 4096 + j);
      if (!cell) continue;
      for (let c = 0; c < cell.length; c++) {
        const s = cell[c];
        if (s[6] === mark) continue;
        s[6] = mark;
        if (rayMeets(s) && !(skip && skip(s))) best = R[6] = R[7];
      }
    }
  }
  for (let mI = 0, mL = PLACE.movers; mI < mL.length; mI++) {
    const m = mL[mI];
    if (m.eye || m.hidden) continue;
    const L = m.hard || moverHard(m);
    if (!L.length) continue;
    const ax = m.at[0],
      ay = m.at[1],
      az = m.at[2];
    for (let c = 0; c < L.length; c++) {
      const h = L[c],
        o = h.o,
        s = h.s;
      if (o[0] + ax > x1 || o[3] + ax < x0 || o[2] + az > z1 || o[5] + az < z0) continue;
      ((s[0] = o[0] + ax), (s[1] = o[1] + ay), (s[2] = o[2] + az), (s[3] = o[3] + ax), (s[4] = o[4] + ay), (s[5] = o[5] + az));
      if (rayMeets(s) && !(skip && skip(s))) best = R[6] = R[7];
    }
  }
  return best;
}
// does the ray meet box s before R[6]? Then R[7] is how far along it. RAY_IN: where it starts (3), one over its direction (3), the nearest yet, this one
// (in a row, not handed on: a number given to a function that is not folded in is put on the heap, and this is asked for every box)
const RAY_IN = new Float64Array(8);
function rayMeets(s) {
  const R = RAY_IN,
    x = R[0],
    y = R[1],
    z = R[2],
    ix = R[3],
    iy = R[4],
    iz = R[5],
    x0 = (s[0] - x) * ix,
    x1 = (s[3] - x) * ix,
    y0 = (s[1] - y) * iy,
    y1 = (s[4] - y) * iy,
    z0 = (s[2] - z) * iz,
    z1 = (s[5] - z) * iz,
    a = Math.max(0, Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1));
  R[7] = a;
  return a < Math.min(R[6], Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1));
}
// can your eyes see the point? (what is within 12 cm of it is the thing itself)
function useSees(eye, at) {
  const x = at[0] - eye[0],
    y = at[1] - eye[1],
    z = at[2] - eye[2],
    l = len3(x, y, z) || 1;
  SIGHT[0] = x / l;
  SIGHT[1] = y / l;
  SIGHT[2] = z / l;
  return useRay(eye, SIGHT, l) > l - 0.12;
}
const SIGHT = [0, 0, 0],
  RANK = { n: new Float64Array(512), near: new Float64Array(512), of: [] }; // for each of PLACE.uses, how well you look at each thing in reach: less is better; its `near`, and whose that is
// find what you look at, and show what you can do with it
function useLook(cam) {
  USE_CAM = cam;
  USE = null;
  if (!ACT && !BODY.pose && !HUD.end) {
    const dx = Math.cos(cam.yaw) * Math.cos(cam.pitch),
      dy = Math.sin(cam.pitch),
      dz = Math.sin(cam.yaw) * Math.cos(cam.pitch);
    const U = PLACE.uses;
    if (RANK.n.length < U.length) ((RANK.n = new Float64Array(U.length * 2)), (RANK.near = new Float64Array(U.length * 2)), (RANK.of.length = 0));
    const rank = RANK.n;
    for (let i = 0; i < U.length; i++) {
      const u = U[i];
      rank[i] = 99;
      if (typeof u.off === "function" && u.off()) continue;
      const at = val(u.at),
        // (typed lists and plain ones read apart: at one spot that meets too many kinds every number read is put on the heap)
        typed = at.BYTES_PER_ELEMENT !== undefined,
        x = (typed ? at[0] : at[0]) - cam.eye[0],
        z = (typed ? at[2] : at[2]) - cam.eye[2],
        top = (typed ? at[1] : at[1]) - cam.eye[1],
        // (somebody behind a counter is more than a face: looking at their chest is looking at them)
        y = u.tall ? clamp(Math.tan(cam.pitch) * len2(x, z), top - u.tall, top) : top,
        l = len3(x, y, z) || 1;
      if (RANK.of[i] !== u) ((RANK.of[i] = u), (RANK.near[i] = u.near || 1.9));
      if (l >= RANK.near[i]) continue;
      const c = (x * dx + y * dy + z * dz) / l;
      // near things may be further from the middle of your view; what lies nearest to the middle wins
      if (c > (u.tight && u.tight() ? 0.965 : lerp(0.76, 0.95, clamp(l / 2, 0, 1)))) rank[i] = Math.acos(Math.min(1, c)) * l + l * 0.05;
    }
    for (let n = 0; n < 4 && !USE; n++) {
      let at = -1,
        least = 99;
      for (let i = 0; i < U.length; i++) if (rank[i] < least) ((least = rank[i]), (at = i));
      if (at < 0) break;
      const best = U[at];
      if ((best.say() || (best.say2 && best.say2())) && useSees(cam.eye, val(best.at))) USE = best;
      rank[at] = 99;
    }
  }
  hudAsk(USE);
}
// use the thing you look at; `second` for the other thing it can do
function usePress(second) {
  if (!PLAYING || ACT || !USE) return;
  const u = USE;
  if (second && !(u.say2 && u.say2())) return;
  if (!second && !u.say()) return;
  const go = second ? u.go2 : u.go,
    touch = val(second ? u.touch2 : u.touch);
  touch ? useTouch(touch, go) : go();
}
// put a hand on a point and do `go` as it lands. touch: { at, n, form, hold: seconds it stays, raps: how often it knocks, s: which hand,
// d: how far off you stand, stand: [x, z] where, look: [x, y, z] what your eyes go to, within: how near to it (radians) is good }
function useTouch(touch, go) {
  const at = val(touch.at),
    n = val(touch.n),
    side = -Math.sin(BODY.yaw) * (at[0] - BODY.x) + Math.cos(BODY.yaw) * (at[2] - BODY.z),
    s = touch.s || (HANDS.hold ? -HANDS.hold.s : side < -0.16 ? -1 : 1),
    form = touch.form || "press",
    goal = { at: touch.at, n: touch.n, form, lift: touch.raps ? 0.07 : 0 };
  ACT = { s, touch, goal, go, t: 0, stage: "reach", late: 0, stand: touch.stand ? [...touch.stand] : null };
  // before a button you stand a little to the side, so that your arm comes in from the corner of the picture
  if (!ACT.stand && form === "press" && Math.abs(n[1]) < 0.5) ACT.stand = [at[0] + n[0] * 0.66 - n[2] * 0.15 * s, at[2] + n[2] * 0.66 + n[0] * 0.15 * s];
  handTouch(s, goal, touch.time || 0.42);
  if (touch.look) bodyGaze(touch.look, touch.lookFor || 1, touch.within ?? 0.05);
  else if (!BODY.gaze) bodyGaze([at[0], at[1] - 0.07, at[2]], 0.9, 0.26); // you see what your hand does
}
const STEP_TO = [0, 0];
// the step your body takes so that the hand can reach: to where you want to stand, near enough for your arm. Returns how much it still
// falls short; ACT.off says how far you are from that spot
function useStep() {
  poolOpen();
  const g = handGoal(ACT.goal, USE_CAM, ACT.s),
    far = vec.len(vec.sub(g.f.p, handShoulder(USE_CAM, ACT.s))) - handsReach() - HANDS.lean + 0.03,
    x = g.at[0] - BODY.x,
    z = g.at[2] - BODY.z,
    d = len2(x, z) || 1,
    S = ACT.stand,
    want = ACT.touch.d || 0.66;
  let dx = S ? S[0] - BODY.x : (x / d) * (d - want),
    dz = S ? S[1] - BODY.z : (z / d) * (d - want);
  poolShut();
  if (!S && d > want && far < 0) dx = dz = 0; // near enough
  // (nearer than usual because your arm was too short from there: you stay, or it would push you off and pull you back until time is up)
  if (!S && d < want && d > 0.42 && far > -0.03) dx = dz = 0;
  ACT.off = len2(dx, dz);
  if (ACT.off < 0.06 && far > 0) {
    // (your arm is too short from there: a little nearer)
    if (S) ((S[0] += (x / d) * far * 0.2), (S[1] += (z / d) * far * 0.2));
    else ((dx = (x / d) * far), (dz = (z / d) * far));
  }
  const l = len2(dx, dz),
    v = l > 0.01 ? Math.min(l * 7, 1.5) / l : 0;
  STEP_TO[0] = dx * v;
  STEP_TO[1] = dz * v;
  INPUT.to = STEP_TO;
  return far;
}
// the clock of what your hand does
function useTick(dt) {
  handsTick(dt);
  if (!ACT) return;
  const a = ACT,
    h = HANDS.arms[a.s];
  a.t += dt;
  const far = a.stage === "reach" ? useStep() : (INPUT.to = null, 0); // (once it is there, your feet are yours again)
  if (a.stage === "reach") {
    if (h.k >= 1 && far < 0.03 && (a.off < 0.06 || a.t > 0.9)) ((a.stage = "on"), (a.t = 0));
    else if (a.t > 1.6) return (hudTell("You can't reach it from here"), useStop()); // (something is in the way: the hand comes back, nothing happens)
    else return;
    if (!a.touch.raps) a.go();
  }
  if (a.stage === "on") {
    if (a.touch.raps) {
      const len = 0.21,
        n = Math.floor(a.t / len);
      if (n < a.touch.raps) {
        a.goal.lift = 0.07 * Math.abs(Math.cos((a.t / len) * Math.PI)); // on the wood in the middle of each rap
        if (a.t % len >= len / 2 && a.done !== n) ((a.done = n), sfx("knock", val(a.touch.at), 0.8));
        return;
      }
      if (!a.told) ((a.told = true), (a.t = a.touch.raps * len), a.go());
    }
    if (a.t > (a.touch.raps ? a.touch.raps * 0.21 + 0.05 : (a.touch.hold ?? 0.2))) useStop();
  }
}
// the hand is done: let go, and your feet are yours again
function useStop() {
  if (!ACT) return;
  handFree(ACT.s);
  INPUT.to = null;
  ACT = null;
}
// ---- doors ----
// is somebody at x, z in the way of the door?
const doorHits = (d, x, z) =>
  d.axis ? Math.abs(x - d.at[0]) < 0.36 && Math.abs(z - d.shut) < (d.half || 0.78) : Math.abs(z - d.at[2]) < 0.36 && Math.abs(x - d.shut) < (d.half || 0.78);
function doorBusy(d) {
  if (doorHits(d, BODY.x, BODY.z)) return true;
  for (const p of bodyPeople()) if (p.at && !p.hidden && doorHits(d, p.at[0], p.at[p.at.length - 1])) return true;
  return false;
}
// a sliding door goes to where it should be; it never shuts on you or on anybody: with someone in it, it opens again and waits.
// d: { at, shut, open, want, wide, locked, axis: 0 slides along x (or 2: along z), half: half the opening and a body, rate: its speed }
function doorTick(d, dt) {
  const ax = d.axis || 0,
    inWay = d.want < d.open && doorBusy(d),
    to = inWay ? 1 : d.want,
    was = d.open;
  d.speed = lerp(d.speed || 0, clamp((to - d.open) * 9, -(d.rate || 1.5), d.rate || 1.5), 1 - Math.exp(-10 * dt)); // it gets going and slows down softly
  d.open = Math.abs(to - d.open) < 0.002 ? to : clamp(d.open + d.speed * dt, 0, 1);
  if (d.open === to) d.speed = 0;
  if (d.open === 0 && was > 0 && d.shutDone) d.shutDone();
  d.shake = Math.max(0, (d.shake || 0) - dt);
  d.at[ax] = d.shut + d.open * d.wide + (d.shake ? Math.sin(d.shake * 70) * 0.004 * Math.min(1, d.shake * 5) : 0);
}
// the middle of the strip of a leaf that still shows when it has slid into its wall
const doorEdge = d => (d.wide > 0 ? d.list[0].a[d.axis || 0] + 0.03 : d.list[0].b[d.axis || 0] - 0.03);
// where a hand goes on a door, on the side you stand: its handle, or the edge that shows when it is open
function doorTouch(d, form = "hook", hold) {
  const ax = d.axis || 0,
    az = 2 - ax,
    out = Math.sign([BODY.x, 0, BODY.z][az] - d.at[az]) || 1,
    leaf = d.list[0],
    pick = () => {
      const local = [0, 1.1, 0],
        n = [0, 0, 0];
      n[az] = out;
      if (d.open > 0.4) ((local[ax] = doorEdge(d)), (local[az] = out > 0 ? leaf.b[az] : leaf.a[az])); // prettier-ignore
      else if (form === "fist") ((local[ax] = 0.08), (local[1] = 1.32), (local[az] = out > 0 ? leaf.b[az] : leaf.a[az])); // prettier-ignore
      else {
        const t = (d.touch || []).find(q => q[3 + az] * out > 0);
        if (t) return { local: t.slice(0, 3), n: t.slice(3) };
        ((local[ax] = -0.345), (local[1] = 1.08), (local[az] = 0.07 * out));
      }
      return { local, n };
    },
    p = pick();
  return { at: () => vec.add(p.local, d.at), n: p.n, form, hold, raps: form === "fist" ? 3 : 0 };
}
// a door you can use: open and shut it; a locked one rattles, and can be knocked on. d.guard: () => words that say why you can't yet
function doorUse(d) {
  const ax = d.axis || 0,
    p = [0, 1.2, 0]; // where you look at it: one list, written over each time
  PLACE.uses.push({
    door: d,
    at: () => {
      p[2 - ax] = d.at[2 - ax];
      p[ax] = d.open > 0.4 ? d.at[ax] + doorEdge(d) : d.shut - 0.1;
      return p;
    },
    near: 1.9,
    tight: () => d.open > 0.4, // (look at its edge to shut it, not at what is behind it)
    say: () => (d.fixed ? "" : d.locked ? "Try the door" : d.want ? "Close" : "Open"),
    touch: () => doorTouch(d, d.press ? "press" : d.open > 0.4 ? "flat" : "hook", d.locked ? 0.5 : 0.3),
    go: () => {
      const no = d.guard && !d.want && d.guard();
      if (no) d.aloud ? say(youVoice(), no, 2.2) : hudTell(no);
      if (no || d.locked) return ((d.shake = 0.45), sfx("locked", d.at));
      d.want = d.want ? 0 : 1;
      sfx(d.want ? "doorOpen" : "doorShut", d.at);
      questEvent("door", d);
    },
    say2: () => (d.locked && !d.fixed ? "Knock" : ""),
    touch2: () => doorTouch(d, "fist"),
    go2: () => (questEvent("knocked", d), typeof sceneKnock === "function" && sceneKnock(d)),
  });
}
// open a door from the story, or shut it
function doorSet(d, open) {
  if (!d || d.want === (open ? 1 : 0)) return;
  d.want = open ? 1 : 0;
  sfx(open ? "doorOpen" : "doorShut", d.at);
}
