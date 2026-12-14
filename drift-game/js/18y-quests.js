// ===== side quests: small jobs people give you in talk, each with more than one way to end (content/quests/*.js) =====
// addQuest({ id, n, d, steps: [[text, where]...], outs: { id: line } }) writes one. A quest is not in the log until a chat's action starts it
// (questSet(id, 1)); questSet(id, at) moves it to step `at` (counted from 1), questSet(id, 0, out) ends it with an outcome, whose line
// goes up as a toast and stays in the log. Who says what after it is the chats' business: they read questOf(id) ({ at, out }).
// The state is saved (part "quests"); `emit("quest", { id, at, out })` tells anyone listening (the intro's man at the bar, 18u).
const QUESTS = {}, // definitions by id
  QS = {}; // state by id: { at: the step you are on (1..), out: how it ended }
// register a quest
function addQuest(def) {
  QUESTS[def.id] = def;
}
// a quest's state ({} before it starts)
const questOf = id => QS[id] || {};
// how many quests have ended (with any outcome)
const questsEnded = () => Object.values(QS).filter(q => q.out).length;
// start a quest, move it to a step, or end it with an outcome
function questSet(id, at, out) {
  const q = (QS[id] = QS[id] || {}),
    def = QUESTS[id],
    fresh = !q.at && !q.out;
  if (out) Object.assign(q, { out, at: def.steps.length + 1 });
  else q.at = at;
  questLog();
  if (out) toast(def.n + ": " + def.outs[out], 5);
  else if (fresh) toast("New: " + def.n + ". " + def.steps[0][0], 4);
  emit("quest", { id, at: q.at, out });
}
// put the started side quests in the log (18b QUEST_LOG), after the main ones: a step is done once you are past it
function questLog() {
  for (let i = QUEST_LOG.length - 1; i >= 0; i--) if (QUEST_LOG[i].side) QUEST_LOG.splice(i, 1);
  for (const id in QS) {
    const def = QUESTS[id],
      q = QS[id];
    if (!def) continue;
    QUEST_LOG.push({
      id,
      side: true,
      n: def.n,
      d: q.out ? def.d + " " + def.outs[q.out] : def.d,
      steps: def.steps.map(([t, where], i) => ({ t, done: () => q.at > i + 1, where: where || (() => null) })),
    });
  }
}
// a cell payment in a quest: the money moves and a toast says so (negative pays)
function questCells(n, why) {
  S.cr += n;
  sfx("tink", 0.6);
  toast((n > 0 ? "+" : "") + n + " cells" + (why ? ": " + why : ""), 2.4);
}
saveable(
  "quests",
  () => JSON.parse(JSON.stringify(QS)),
  d => {
    for (const k in QS) delete QS[k];
    Object.assign(QS, d || {});
    questLog();
  },
);
on("newgame", () => {
  for (const k in QS) delete QS[k];
  questLog();
});
