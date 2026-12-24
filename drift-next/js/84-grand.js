// ===== grand: the spine of the big quests: which chapter follows which. Each chapter's own file has its `go` and calls grandDone("id") when it is over (GRAND.md) =====
const GRAND = [
  // [step, the function that opens it, the task line until the chapter says something better]
  ["taken", () => takenGo(), ""],
  ["gather", () => gatherGo("first"), "Find out where you are"],
  ["lung", () => lungGo(), "The first piece: the Old Wind"],
  ["quota", () => quotaGo(), "Fill her list"],
  ["eye", () => eyeGo(), "The second piece: the Long Look"],
  ["breakout", () => breakGo(), "Tonight"],
];
// a chapter is over: the story goes on to the next
const grandDone = id => factSet(`grand.${id}`, true);
storyBefore("end", ...GRAND.map(([id, go, line]) => ({ id, line, begin: () => !fact(`grand.${id}`) && callSafe(id, go), done: () => !!fact(`grand.${id}`) }))); // prettier-ignore
// open any chapter by itself, with the story running from there: index.html#grand=lung, or grandTry("lung") in a test
function grandTry(id) {
  if (TALK.on) ((TALK.done = null), talkShut());
  HUD.end = false;
  Object.assign(QUEST, { on: true, dressed: true, beats: [], seated: false, busy: false });
  for (const [k] of GRAND.slice(GRAND.findIndex(g => g[0] === id))) delete LEDGER.facts[`grand.${k}`];
  for (const [k] of GRAND.slice(0, GRAND.findIndex(g => g[0] === id))) factSet(`grand.${k}`, true);
  questGo(id);
  playGo();
}
