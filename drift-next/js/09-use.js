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
  let best = max;
  for (const s of solidNear(o[0] + (d[0] * max) / 2, o[2] + (d[2] * max) / 2, max / 2 + 0.1)) {
    let a = 0,
      b = best;
    for (let i = 0; i < 3 && a <= b; i++) {
      if (Math.abs(d[i]) < 1e-7) {
        if (o[i] < s[i] || o[i] > s[i + 3]) b = -1;
        continue;
      }
      const p = (s[i] - o[i]) / d[i],
        q = (s[i + 3] - o[i]) / d[i];
      a = Math.max(a, Math.min(p, q));
      b = Math.min(b, Math.max(p, q));
    }
    if (a < b && a < best && !(skip && skip(s))) best = a;
  }
  return best;
}
// can your eyes see the point? (what is within 12 cm of it is the thing itself)
function useSees(eye, at) {
  const v = vec.sub(at, eye),
    l = Math.hypot(...v);
  return useRay(eye, v.map(q => q / (l || 1)), l) > l - 0.12; // prettier-ignore
}
// find what you look at, and show what you can do with it
function useLook(cam) {
  USE_CAM = cam;
  const d = [Math.cos(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.sin(cam.yaw) * Math.cos(cam.pitch)],
    found = [];
  if (!ACT && !BODY.pose && !HUD.end)
    for (const u of PLACE.uses) {
      if (u.off && u.off()) continue;
      const v = vec.sub(val(u.at), cam.eye),
        l = Math.hypot(...v),
        c = vec.dot(v, d) / (l || 1);
      // near things may be further from the middle of your view; what lies nearest to the middle wins
      if (l < (u.near || 1.9) && c > (u.tight && u.tight() ? 0.965 : lerp(0.72, 0.93, clamp(l / 2, 0, 1)))) found.push([Math.acos(Math.min(1, c)) * l + l * 0.05, u]);
    }
  found.sort((a, b) => a[0] - b[0]);
  USE = null;
  for (const [, u] of found)
    if ((u.say() || (u.say2 && u.say2())) && useSees(cam.eye, val(u.at))) {
      USE = u;
      break;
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
// put a hand on a point and do `go` as it lands. touch: { at, n, form, hold: seconds it stays, raps: how often it knocks, s: which hand }
function useTouch(touch, go) {
  const at = val(touch.at),
    side = -Math.sin(BODY.yaw) * (at[0] - BODY.x) + Math.cos(BODY.yaw) * (at[2] - BODY.z),
    s = touch.s || (HANDS.hold ? -HANDS.hold.s : side < -0.16 ? -1 : 1),
    goal = { at: touch.at, n: touch.n, form: touch.form || "press", lift: touch.raps ? 0.07 : 0 };
  ACT = { s, touch, goal, go, t: 0, stage: "reach", late: 0 };
  handTouch(s, goal, touch.time || 0.36);
  if (!BODY.gaze) bodyGaze([at[0], at[1] - 0.07, at[2]], 0.9, 0.2); // you see what your hand does
}
// the step your body takes so that the hand can reach: towards the thing, or back when you stand on top of it
function useStep() {
  const g = handGoal(ACT.goal, USE_CAM, ACT.s),
    sh = handShoulder(USE_CAM, ACT.s),
    far = Math.hypot(...vec.sub(g.f.p, sh)) - 0.64,
    dx = g.at[0] - BODY.x,
    dz = g.at[2] - BODY.z,
    d = Math.hypot(dx, dz) || 1,
    near = 0.56 - d,
    v = far > 0.005 ? clamp(far * 7, 0.15, 1.5) : near > 0.02 && ACT.stage === "reach" ? -clamp(near * 5, 0, 0.7) : 0;
  INPUT.to = v || !(INPUT.f || INPUT.s) || ACT.stage === "reach" ? [(dx / d) * v, (dz / d) * v] : null;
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
    if (h.k >= 1 && far < 0.05) ((a.stage = "on"), (a.t = 0));
    else if (a.t > 1.6) return useStop(); // (something is in the way: the hand comes back, nothing happens)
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
// a sliding door goes to where it should be; it never shuts on you or on anybody: with someone in it, it opens again and waits.
// d: { at, shut, open, want, wide, locked, axis: 0 slides along x (or 2: along z), half: half the opening and a body, rate: its speed }
function doorTick(d, dt) {
  const ax = d.axis || 0,
    az = 2 - ax,
    hits = (x, z) => {
      const p = [x, 0, z];
      return Math.abs(p[az] - d.at[az]) < 0.36 && Math.abs(p[ax] - d.shut) < (d.half || 0.78);
    },
    inWay = d.want < d.open && (hits(BODY.x, BODY.z) || bodyPeople().some(p => p.at && !p.hidden && hits(p.at[0], p.at[p.at.length - 1]))),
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
function doorTouch(d, form = "flat", hold) {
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
  const ax = d.axis || 0;
  PLACE.uses.push({
    door: d,
    at: () => {
      const p = [...d.at];
      p[1] = 1.2;
      p[ax] = d.open > 0.4 ? d.at[ax] + doorEdge(d) : d.shut - 0.1;
      return p;
    },
    near: 1.9,
    tight: () => d.open > 0.4, // (look at its edge to shut it, not at what is behind it)
    say: () => (d.fixed ? "" : d.locked ? "Try the door" : d.want ? "Close" : "Open"),
    touch: () => doorTouch(d, d.touch && d.press ? "press" : "flat", d.locked ? 0.5 : 0.3),
    go: () => {
      const no = d.guard && !d.want && d.guard();
      if (no) hudTell(no);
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
