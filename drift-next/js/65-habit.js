// ===== habit: how you notice that you are growing. A small spark when something you do counts, a line when a fight has made a habit of it, and
// the key of your newest change when the next fight begins. What grows and how much: 24a (lean, leanRest). Test: tools/habits.js =====
// t: until the next spark; on: how long it still glows; said: which habits you were told of just now
const HABIT = { el: null, at: -9, was: "" };
SFX.habit = k => (k.tone("sine", 990, 1320, 0.07, 0.09), k.tone("sine", 1980, 1980, 0.05, 0.02, 0.03));
// it counted: a small light beside your breath, at most once in two seconds
function growSpark() {
  if (time - HABIT.at < 2 && time >= HABIT.at) return;
  HABIT.at = time;
  const L = HABIT;
  let e = L.el;
  if (!e) {
    e = L.el = Object.assign(document.createElement("div"), { id: "habit" });
    const style = document.createElement("style");
    style.textContent = `#habit { position: absolute; right: -21px; bottom: 3px; width: 7px; height: 7px; rotate: 45deg; opacity: 0; pointer-events: none; background: rgb(255 176 96); box-shadow: 0 0 12px 3px rgb(255 150 60 / .55) }
#habit.on { animation: habit 1.1s ease-out } @keyframes habit { 0% { opacity: 0; scale: .3 } 18% { opacity: .95; scale: 1.25 } 40% { opacity: .8; scale: 1 } 100% { opacity: 0; scale: .7; translate: 0 -9px } }`;
    document.head.append(style);
  }
  if (!e.parentNode) (el("vital") || $("hud")).append(e);
  e.classList.remove("on");
  void e.offsetWidth;
  e.classList.add("on");
  sfx("habit", null, 0.5);
}
// after a fight: what you did most, in words. The first three habits only; from then on the skill screen says it
function growSaid(id) {
  const n = fact("skills.habits") || "", L = LEANS[id]; // prettier-ignore
  if (n.split(" ").includes(id) || n.split(" ").length > 3 || leanOf(id) < 2 || FIGHT.down || SKILLED.got[L.first.id]) return;
  factSet("skills.habits", (n + " " + id).trim());
  hudTell(`More and more, you ${L.lean}.`, 4);
}
// a fight begins: the key of what came last, once
function growFight() {
  const k = SKILL_AT[GROW.again], key = k && SKILLED.got[k.id] && skillKey(k); // prettier-ignore
  GROW.fights++;
  GROW.again = "";
  if (key && growReal()) hudTell(`${key}: ${k.name}`, 3.5);
}
