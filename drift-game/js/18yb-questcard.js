// ===== quest cards: a quest that starts, moves on or ends says so, upper left, and never stops you =====
// Every open quest stands in QUEST_LOG (18b). A few times a second each one's step (the first that is not done()) is compared
// with the furthest it has been: a quest not seen before shows a card "new", a later step "next", all steps done "done".
// What is already behind you is never told: a load, Start over and a freshly opened page take the quests over silently (a load
// then shows the step you are on, once). A quest whose story you only hear on the way names the step its first card comes with
// (`told`). Cards wait while you talk, watch, read a caption or have a menu open, and the newest card about a quest replaces an
// older one still waiting. The look is in css/style.css (#qcard).
const QCARD = {
  every: 0.25, // seconds between looks at the log
  quiet: 0.5, // the screen must have been quiet this long before a card comes
  stale: 20, // a "next" or "where" card that has waited this long is dropped (the compass shows the step anyway)
  hold: { new: 6, next: 4, done: 6, where: 4.5 }, // seconds a card stands
  out: 0.45, // ...and takes to go
  again: 2, // a card cut off (a talk began) sooner than this comes back later
  seen: 0.8, // ...but not one of a `once` quest that stood longer than this
  label: { new: "New", story: "Your story", done: "Done", where: "Where you were" },
  sound: { new: ["qNew", 0.9], next: ["qNext", 0.7], done: ["qDone", 0.9], where: ["qNext", 0.5] },
};
const QC = {
  seen: new Map(), // quest id -> the furthest step it has been at (steps.length: finished)
  take: true, // the next look takes the quests over without cards
  where: false, // ...and then says where you were (after a load)
  queue: [], // { id, kind, from, age }
  on: null, // the card on the screen: { c, t (age), left }
  t: 0,
  calm: 0, // how long the screen has been quiet
  el: null,
};
// the cards' own notes: soft and short, quieter than your own step
Object.assign(SFX, {
  qNew: (nz, tone) => {
    tone("sine", 196, 196, 0.8, 0.075);
    tone("sine", 294, 292, 0.6, 0.022, 0.07);
  },
  qNext: (nz, tone) => tone("triangle", 1240, 1190, 0.06, 0.028),
  qDone: (nz, tone) => {
    tone("sine", 196, 196, 0.9, 0.07);
    tone("sine", 294, 294, 0.8, 0.04, 0.13);
    tone("sine", 392, 390, 0.9, 0.022, 0.26);
  },
});
// the step a quest is on: the first not done, or how many it has when all are
function qcAt(q) {
  const i = q.steps.findIndex(s => !s.done());
  return i < 0 ? q.steps.length : i;
}
// is this quest one of the place you are in (some belong to one level)
const qcHere = q => !q.level || q.level === LEVEL.id;
// forget what waits and what shows, and take the log over afresh at the next look (where: say where you were)
function qcRetake(where) {
  QC.seen.clear();
  QC.queue.length = 0;
  QC.take = true;
  QC.where = where;
  qcRemove();
}
// put a card in the queue, in place of an older one about the same quest
function qcAsk(id, kind, from) {
  const i = QC.queue.findIndex(c => c.id === id),
    old = i < 0 ? null : QC.queue[i],
    c = { id, kind, from, age: 0 };
  if (old && kind !== "done") Object.assign(c, { kind: old.kind === "new" ? "new" : kind, from: old.from });
  if (old) QC.queue[i] = c;
  else QC.queue.push(c);
}
// look at the log: what is new, further on or finished since the last look
function qcLook() {
  for (const q of QUEST_LOG) {
    const k = qcAt(q),
      was = QC.seen.get(q.id);
    if (!qcHere(q) || k < (q.told || 0)) continue;
    if (was === undefined) {
      QC.seen.set(q.id, k);
      // a level's own quests are part of the room, not news
      if (!QC.take && !q.level) qcAsk(q.id, k >= q.steps.length ? "done" : "new", 0);
    } else if (k > was) {
      QC.seen.set(q.id, k);
      if (!QC.take) qcAsk(q.id, k >= q.steps.length ? "done" : "next", was);
    }
  }
  QC.take = false;
  if (!QC.where) return;
  QC.where = false;
  const st = trackedStep(),
    q = st && QUEST_LOG.find(x => x.steps.includes(st));
  if (q) qcAsk(q.id, "where", 0);
}
// is the screen taken: a talk, a scene, the dark, a menu, a line being said, a hold on you
function qcBusy() {
  const fade = $("cutFade").style;
  return !!(
    PAUSEO ||
    MENUO ||
    STARTPICK ||
    TALK.p ||
    CUT.on ||
    P.held ||
    INTRO.lock ||
    EXIT.t >= 0 ||
    CAPS.on ||
    CAPS.q.length ||
    $("cap").style.display === "block" ||
    (fade.display === "block" && +fade.opacity > 0.05) ||
    $("cutTitle").style.display === "flex" ||
    $("looks").style.display === "flex" ||
    document.body.matches(".cut, .title, .fell, .talking")
  );
}
// text safe to put in the page
const qcSafe = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
// the words of a card, from the log as it is now (null: its quest is gone)
function qcWords(c) {
  const q = QUEST_LOG.find(x => x.id === c.id);
  if (!q || !qcHere(q)) return null;
  const k = qcAt(q),
    kind = k >= q.steps.length ? "done" : c.kind === "done" ? "next" : c.kind, // (a load or a reset may have taken it back)
    out = q.side && questOf(q.id).out,
    step = i => (q.steps[i] ? qcSafe(stepText(q.steps[i])) : "");
  return {
    kind,
    label: kind === "new" && q.main ? QCARD.label.story : QCARD.label[kind] || "",
    name: qcSafe(q.n),
    line: kind === "new" ? qcSafe(q.d) : out ? qcSafe(QUESTS[q.id].outs[out]) : "",
    old: kind === "next" ? step(c.from) : "",
    step: kind === "done" ? "" : step(k),
  };
}
// the card's markup
function qcMarkup(w) {
  const big = w.kind === "new" || w.kind === "done",
    part = (cls, t) => (t ? `<div class="${cls}">${t}</div>` : "");
  return (
    `<i class="qLine"></i>` +
    part("qLab", big ? w.label : w.label || w.name) +
    part("qName", big ? w.name : "") +
    part("qDesc", w.line) +
    (w.old ? `<div class="qOld"><i class="qDia"></i><span>${w.old}<s aria-hidden="true">${w.old}</s></span></div>` : "") +
    (w.step ? `<div class="qStep"><i class="qDia"></i><span>${w.step}</span></div>` : "") +
    part("qFor", w.kind === "where" ? w.name : "")
  );
}
// bring a card up
function qcShow(c) {
  const w = qcWords(c);
  if (!w) return;
  if (!QC.el) document.body.appendChild((QC.el = Object.assign(document.createElement("div"), { id: "qcard" })));
  const el = QC.el;
  el.className = "ui q-" + w.kind;
  el.innerHTML = qcMarkup(w);
  el.style.display = "block";
  const old = el.querySelector(".qOld"),
    step = el.querySelector(".qStep"),
    rise = old && step ? step.offsetTop - old.offsetTop : 0; // (how far the next step comes up into the old one's place)
  el.style.setProperty("--oh", rise + "px");
  el.style.setProperty("--cut", ((100 * rise) / el.offsetHeight).toFixed(1) + "%");
  document.body.classList.add("qcard");
  QC.on = { c, t: 0, left: QCARD.hold[w.kind], out: false };
  sfx(...QCARD.sound[w.kind]);
}
// take the card off the page
function qcRemove() {
  QC.on = null;
  document.body.classList.remove("qcard");
  if (QC.el) QC.el.style.display = "none";
}
// send the card on its way
function qcLeave() {
  QC.on.out = true;
  QC.on.left = QCARD.out;
  QC.el.classList.add("out");
}
// every frame: time the card that stands, and look at the log and the queue a few times a second
function qcTick(dt) {
  const O = QC.on,
    busy = qcBusy();
  QC.calm = busy ? 0 : QC.calm + dt;
  if (O) {
    O.t += dt;
    O.left -= dt;
    if (busy && !O.out) {
      // (a quest that says `once` shows each of its cards one time, once it has been there long enough to read)
      const read = O.t > QCARD.seen && QUEST_LOG.some(q => q.id === O.c.id && q.once);
      if (O.t < QCARD.again && !read) qcAsk(O.c.id, O.c.kind, O.c.from);
      qcLeave();
    } else if (O.left <= 0) O.out ? qcRemove() : qcLeave();
  }
  for (const c of QC.queue) c.age += dt;
  QC.t += dt;
  if (QC.t < QCARD.every) return;
  QC.t = 0;
  if (!STARTPICK) qcLook();
  for (let i = QC.queue.length - 1; i >= 0; i--) {
    const c = QC.queue[i];
    if (c.age > QCARD.stale && (c.kind === "next" || c.kind === "where")) QC.queue.splice(i, 1);
  }
  if (QC.on || QC.calm < QCARD.quiet) return;
  // in a fight only the small card of a next step
  const i = QC.queue.findIndex(c => !HOSTILE || c.kind === "next");
  if (i >= 0) qcShow(QC.queue.splice(i, 1)[0]);
}
on("ui", d => qcTick(d.dt));
on("load", () => qcRetake(true));
on("newgame", () => qcRetake(false));
// index.html#cards: the three cards one after another on the training deck, with one of the side jobs
function qcDemo() {
  const id = "orrin",
    at = [
      [1.5, () => questSet(id, 1)],
      [10, () => questSet(id, 2)],
      [16.5, () => questSet(id, 0, "straight")],
    ];
  let t = 0;
  const off = on("ui", d => {
    t += d.dt;
    if (at.length && t >= at[0][0]) at.shift()[1]();
    if (!at.length) off();
  });
}
