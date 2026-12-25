// ===== leads: your own trail under her orders (what they are: content/grand/leads.js) =====
// It puts one line of your own under the task, lets people say what begins a lead, and keeps "The ring" on the page of what you know.
const LEADR = { t: 0, quiet: 0 }; // quiet: how long nobody has said anything
const leadOn = () => QUEST.on && ringOn() && GRAND.some(g => g[0] === QUEST.step && g[0] !== "taken");
// the one you are on: the first that has begun, isn't done, and has something to say here
const leadNow = () => (leadOn() ? LEADS.find(l => l.cue() && !l.done() && l.line()) : null);
function leadTick(dt) {
  if ((LEADR.t -= dt) > 0) return;
  LEADR.t = 0.5;
  const l = leadNow();
  hudOwn(l ? l.line() : "");
  const still = !TALK.on && !STAGE.on && !BODY.pose && STAGE.fade > 0.9 && !HUD.bubbles.length && !RING.said.length && !(STAGE.subT > 0) && !RING.state;
  LEADR.quiet = still ? LEADR.quiet + 0.5 : 0;
  if (leadOn() && LEADR.quiet > 1.4) for (const q of LEAD_TELLS) if (!fact("lead.told." + q.id) && q.when() && leadTell(q)) break;
}
// somebody says it; false when nobody is near enough
function leadTell(q) {
  const words = val(q.words);
  if (q.who === "toll") ringSay(words, 0, { must: true });
  else {
    const p = leadMouth(q);
    if (!p) return false;
    words.forEach((w, i) => (i ? worldAfter(i * 3.6, () => say(p, w)) : say(p, w)));
    personLook(p, "you"), worldAfter(3.5, () => !TALK.on && personLook(p, null)); // prettier-ignore
  }
  factSet("lead.told." + q.id);
  LEADR.quiet = 0;
  if (q.then) q.then();
  return true;
}
// whose mouth: the one it asks for, or whoever of the rack is closest
function leadMouth(q) {
  const far = p => len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z);
  const all = PEOPLE.filter(p => p.pos && !p.hidden && (q.who === "near" ? FOLK_RACK.includes(p.id) && p.id !== "ammet" : p.id === q.who) && far(p) < q.near);
  return all.sort((a, b) => far(a) - far(b))[0];
}
addEventListener("DOMContentLoaded", () => {
  const tick = worldTick;
  worldTick = dt => (tick(dt), callSafe("leads", leadTick, dt));
  // what you know about the ring, in the order you found it
  const lines = JOURNAL.lines;
  JOURNAL.lines = () => {
    const begun = fact("grand.taken") ? LEADS.filter(l => l.cue()) : [], text = begun.map(l => val(l.done() ? l.found : l.note)).filter(Boolean), out = lines(); // prettier-ignore
    if (text.length) out.unshift({ id: "leads", name: "How the ring comes off", done: !ringOn(), text });
    return out;
  };
});
