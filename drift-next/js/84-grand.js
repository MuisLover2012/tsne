// ===== grand: the spine of the big quests: which chapter follows which. Each chapter's own file has its `go` and calls grandDone("id") when it is over (GRAND.md) =====
const GRAND = [
  // [step, the function that opens it, the task line until the chapter says something better]
  ["taken", () => takenGo(), ""],
  ["gather", () => gatherGo("first"), "Find out where you are"],
  ["lung", () => lungGo(), "The Old Wind: bring the valve, so that her ship can breathe"],
  ["quota", () => quotaGo(), "Two ships from her list, to hold the ribs"],
  ["eye", () => eyeGo(), "The Long Look: bring the lens, so that her ship can see"],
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
  delete LEDGER.facts[`${id}.begun`];
  questGo(id);
  playGo();
}
// index.html#grand=lung opens that chapter once everything is loaded
addEventListener("DOMContentLoaded", () => {
  const id = (location.hash.match(/^#grand=([\w-]+)/) || [])[1];
  if (id && GRAND.some(g => g[0] === id)) setTimeout(() => grandTry(id), 0);
});
// each chapter by itself in the menu's "Try a part"
{
  const rows = [
    ["Taken: the line in the dark", "taken"],
    ["The Gather: her yard", "gather"],
    ["The Old Wind", "lung"],
    ["Her list, and Bett's tug", "quota"],
    ["The Long Look", "eye"],
    ["The last night", "breakout"],
  ];
  for (const [name, id] of rows) PARTS.push([name, "grand:" + id, ""]);
  const part = playPart;
  playPart = id => (/^grand:/.test(id) ? grandTry(id.slice(6)) : part(id));
}
