// ===== focus: a life scene's "look at this" (LIFE.md, "Focus"). Your view eases toward what matters and holds there softly,
// the view closes in a little, the world slows a touch and the rest of the place goes quiet; a hard move of the mouse (or
// the stick) breaks free, and it lets go by itself at the span's end (`focus off`, `for D`, or the scene's end). Never a cut:
// it only ever adds a gentle turn to your own looking, so you keep walking and looking the whole time.
//   focus ID [ID ...] [for D] [slow K] [zoom Z] [near R]    the view goes to the middle of these people
//   focus off                                               lets go (e.g. when the door shuts behind them)
const ATTN = {
  on: null, // the span holding now: { L, q }
  key: "", // which span (a new one may take hold again after you broke free of the last)
  w: 0, // how strongly it holds, 0..1, eased
  free: false, // you broke free of this span
  push: 0, // how hard you have been moving the view lately (mouse pixels, decaying)
  at: null, // the point it looks at: [x, y]
  hush: 1, // how loud the rest of the place is (1: as usual)
  slowed: "", // the span that started a slow-down
  off: false, // tools: never pull the view
  breakAt: 140, // mouse pixels in a short moment that break free
  rate: 3.2, // how quickly the view comes round (per second, at full hold)
  maxTurn: 1.9, // and never faster than this (radians a second)
  ease: [1.4, 2.2], // how fast the hold builds and fades (per second)
};
// read a focus cue into the scene's spans (18m compileCue)
function focusCue(sc, c) {
  const w = c.words,
    bad = c.bad,
    open = sc.focus.find(q => q.t1 === Infinity);
  c.t1 = c.t0;
  if (w[1] === "off") return void (open ? (open.t1 = c.t0) : bad("focus off, but no focus is on"));
  if (open) open.t1 = c.t0; // a new focus takes over from the one before
  const q = { t0: c.t0, t1: Infinity, who: [], slow: 0.85, zoom: 0.14, near: 12, ln: c.ln };
  for (let i = 1; i < w.length; i++) {
    const k = w[i];
    if (k === "for" || k === "slow" || k === "zoom" || k === "near") {
      if (isNaN(+w[i + 1])) bad(`focus: '${k}' needs a number after it`);
      if (k === "for") q.t1 = c.t0 + +w[++i];
      else q[k] = +w[++i];
    } else if (sc.actors[k] && !sc.actors[k].ship) q.who.push(k);
    else bad(`focus ID [ID ...] [for D] [slow K] [zoom Z] [near R], or focus off: '${k}' is not in the cast`);
  }
  if (!q.who.length) bad("focus needs someone from the cast to look at");
  sc.focus.push(q);
}
// the point a span looks at now: the middle of its people who can be seen, or null
function focusPoint(L, q) {
  let x = 0,
    y = 0,
    n = 0;
  for (const id of q.who) {
    const s = actorAt(L.sc, id, L.t);
    if (!s.vis) continue;
    x += s.x;
    y += s.y;
    n++;
  }
  return n ? [x / n, y / n] : null;
}
// can you see this one of the scene's people from where you stand
function focusSeen(L, id) {
  const s = actorAt(L.sc, id, L.t);
  return s.vis && los(P.x, P.y, s.x, s.y);
}
// the span that wants your eye this moment: of a running scene, near you, in sight
function focusWanted() {
  if (ATTN.off) return null;
  for (const L of LIFE.list) {
    if (L.state !== "run" || !L.sc.focus) continue;
    for (const q of L.sc.focus) {
      if (L.t < q.t0 || L.t >= q.t1) continue;
      const p = focusPoint(L, q);
      // it takes hold only of what you can see; once holding it stays to the end (into a doorway, behind its frame)
      const held = ATTN.key === L.id + "@" + q.t0 && ATTN.w > 0;
      if (p && Math.hypot(p[0] - P.x, p[1] - P.y) < q.near && (held || q.who.some(id => focusSeen(L, id)))) return { L, q, p };
    }
  }
  return null;
}
// let a slow-down that a focus started run out from where it is now (no jump in speed: 13g timeScale's own ease out)
function focusUnslow() {
  if (SLOWMO.src !== "life" || SLOWMO.t <= 0) return;
  const e = SLOWMO.k < 1 ? (1 - SLOWMO.now) / (1 - SLOWMO.k) : 0;
  SLOWMO.t = Math.min(SLOWMO.t, 0.3 * SLOWMO.len * clamp(e, 0, 1));
  ATTN.slowed = "";
}
// every frame on foot: find the span, see whether you are breaking free, and turn the view a share of the way to it
function focusTick() {
  const dt = FDT || 1 / 60, // real time: the view eases the same in a slow-down
    want = focusWanted(),
    key = want ? want.L.id + "@" + want.q.t0 : "";
  if (key !== ATTN.key) ((ATTN.key = key), (ATTN.free = false), (ATTN.push = 0));
  ATTN.push =
    ATTN.push * Math.exp(-dt * 5) +
    Math.abs(mdx) +
    Math.abs(mdy) * 0.6 +
    (Math.abs(PAD.yaw) + Math.abs(PAD.pitch) + (keys.ArrowLeft || keys.ArrowRight ? 1 : 0)) * dt * 260;
  if (want && ATTN.w > 0.2 && ATTN.push > ATTN.breakAt) ATTN.free = true;
  const hold = want && !ATTN.free ? 1 : 0;
  ATTN.w += (hold - ATTN.w) * Math.min(1, dt * ATTN.ease[hold ? 0 : 1]);
  if (ATTN.w < 0.002) ATTN.w = 0;
  ATTN.on = want;
  for (const L of LIFE.list) L.sc.vip = (!!want && want.L === L && ATTN.w > 0.05) || chatSeen(L); // its bodies (or those you talk to) are worked out as often as a cutscene's (18t actModel)
  if (want) ATTN.at = want.p;
  // the view: a share of the way round each frame (so a small move of yours is drawn back, softly), and level. Once you
  // broke free it stops pulling at once (the close-in, the hush and the slow-down still fade out)
  const w = ATTN.w;
  if (w > 0 && ATTN.at && !ATTN.free) {
    const da = angDiff(P.a, Math.atan2(ATTN.at[1] - P.y, ATTN.at[0] - P.x)),
      k = 1 - Math.exp(-dt * ATTN.rate * w);
    P.a += clamp(da * k, -ATTN.maxTurn * dt, ATTN.maxTurn * dt);
    P.pitch += (0 - P.pitch) * (1 - Math.exp(-dt * 1.6 * w));
  }
  // the view closes in a little on far people (13g feelTick reads P.fovK), the rest of the place goes quiet
  const q = want ? want.q : null,
    far = ATTN.at ? Math.hypot(ATTN.at[0] - P.x, ATTN.at[1] - P.y) : 0;
  P.fovK = 1 + (q ? q.zoom : 0.14) * w * clamp((far - 1.5) / 3, 0, 1);
  ATTN.hush = 1 - 0.6 * w;
  // a touch of slow motion while it holds, for as long as the span has left
  if (q && hold && w > 0.3 && q.slow < 1 && ATTN.slowed !== key && SLOWMO.t <= 0) {
    const left = Math.min(q.t1 - want.L.t, want.L.dur - want.L.t, 6);
    slowMo(left / q.slow, q.slow, "life");
    ATTN.slowed = key;
  }
  if (ATTN.slowed && (!hold || ATTN.slowed !== key)) focusUnslow();
}
on("tick", focusTick);
// how loud a life scene is while a focus holds: the focused one as usual, every other one hushed (18v lifeLines, 18o lifeMusic)
// (LIFE.quiet, set by a scene that wants the room to itself: only story scenes are heard)
const lifeHush = L => (LIFE.quiet && !L.story ? 0.3 : ATTN.on && ATTN.on.L === L ? 1 : ATTN.hush);
// a room reset lets go at once
on("reset", () => {
  focusUnslow();
  Object.assign(ATTN, { on: null, key: "", w: 0, free: false, push: 0, at: null, hush: 1 });
  P.fovK = 1;
});
