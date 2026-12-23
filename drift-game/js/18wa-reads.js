// ===== Things to read: a notice, a slate, a tag on a suit (a level's `reads`; content/levels/shop-*.js) =====
// A level lists them as `reads: [{ x, y, ask: "Read the board", note: "the words" }]`. Walk up to one and look at it: the prompt shows `ask`,
// E puts `note` up on the screen for a few seconds and emits "read"; with `when: () => true or false` it is only there while that holds (a price board's `learn: [who, { good: price }, thought]` is
// taken in by 18we). Nothing here has state: it is the words and nothing else.
const READ = {
  reach: 1.5, // cells; a read may set its own `reach`
  facing: 0.5, // cosine of the angle off your look: in view
  aimed: 0.93, // looking straight at it: beats a person's "Talk to" on E
  secs: 7,
};
// the thing to read in front of you (within reach and in view, and at least `facing` cosine of the way you look), or null
function readTarget(facing = READ.facing) {
  let best = null,
    bd = 99;
  for (const r of (LEVEL && LEVEL.reads) || []) {
    if (r.when && !r.when()) continue;
    const dx = r.x - P.x,
      dy = r.y - P.y,
      d = Math.hypot(dx, dy) || 0.01;
    if (d < Math.min(bd, r.reach || READ.reach) && (dx * Math.cos(P.a) + dy * Math.sin(P.a)) / d > facing) ((bd = d), (best = r));
  }
  return best;
}
// offer "Read ..." on E when nothing else wants it, or when you look straight at it and only a person's talk is on offer (the "prompt" event of js/13a-move.js)
on("prompt", A => {
  const r = !TALK.p && !CUT.on && !INTRO.lock && !INTRO.ride && readTarget(A.t ? READ.aimed : READ.facing);
  if (!r) return;
  A.t = r.ask;
  A.cb = () => (toast(r.note, READ.secs), emit("read", r)); // (a read may teach something: `learn`, 18we)
});
