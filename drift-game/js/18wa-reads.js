// ===== Things to read: a notice, a slate, a tag on a suit (a level's `reads`; content/levels/shop-*.js) =====
// A level lists them as `reads: [{ x, y, ask: "Read the board", note: "the words" }]`. Walk up to one and look at it: the prompt shows `ask`,
// E puts `note` up on the screen for a few seconds. Nothing here has state: it is the words and nothing else.
const READ = {
  reach: 1.5, // cells; a read may set its own `reach`
  facing: 0.5,
  secs: 7,
};
// the thing to read in front of you (within reach and in view), or null
function readTarget() {
  let best = null,
    bd = 99;
  for (const r of (LEVEL && LEVEL.reads) || []) {
    const dx = r.x - P.x,
      dy = r.y - P.y,
      d = Math.hypot(dx, dy) || 0.01;
    if (d < Math.min(bd, r.reach || READ.reach) && (dx * Math.cos(P.a) + dy * Math.sin(P.a)) / d > READ.facing)
      ((bd = d), (best = r));
  }
  return best;
}
// offer "Read ..." on E when nothing nearer wants it (the "prompt" event of js/13a-move.js)
on("prompt", A => {
  const r = !A.t && !TALK.p && !CUT.on && !INTRO.lock && !INTRO.ride && readTarget();
  if (!r) return;
  A.t = r.ask;
  A.cb = () => toast(r.note, READ.secs);
});
