// ===== Talk overheard in the Dry Cell, Kesh's card table (a side quest, content/quests/intro-side.js), (he is at the counter from the start)
// =====
(() => {
  const L = o => 'look "' + JSON.stringify({ belt: 14, ...o }).replace(/"/g, "'") + '"';
  const look = {
    runA: L({ skin: 12, hair: 0, style: "buzz", suit: 13, dark: 15, acc: 2, coat: true, collar: "high" }),
    runB: L({ skin: 4, hair: 15, style: "long", suit: 6, dark: 14, acc: 13, beard: 15, bst: "full" }),
    kesh: L({ skin: 3, hair: 13, style: "crest", suit: 2, dark: 15, acc: 27, coat: true, brow: "thin" }),
  };
  // a run gone bad: two by the back wall, low voices
  addLifeScene(`
scene badrun "Sabe's crew"
cast ra = ${look.runA} at 8.6 8.4 face E name "Runner" voice mid chat dt-runA
cast rb = ${look.runB} at 9.5 8.45 face W name "Runner" voice deep pose cross chat dt-runB
0     ra feel sad .5
0     rb feel wary .5
${talkLines(
  1,
  [
    ["ra", "You heard about Sabe's crew?"],
    ["rb", "The salvage? The dead hull out in the drift?"],
    ["ra", "Wasn't dead. The reactor was still ticking, and nobody checked."],
    ["rb", "...All four?"],
    ["ra", "Three. Sabe walked out. Doesn't talk now."],
    ["rb", "Who paid for the job?"],
    ["ra", "Nobody, now. That's the joke."],
    ["rb", "!sigh"],
  ],
  8,
)}
`);
  // Kesh deals high card at the smoker's table and talks to anyone in earshot
  addLifeScene(`
scene kesh "Kesh deals high card"
cast ks = ${look.kesh} at 10.6 7.34 face N pose sit+table name "Kesh" voice high chat q-kesh
cast deck = item deck at 10.71 7.165 0.344 face S
0     ks loop sit+table sit+rest sit+table every 1.6
0     ks feel calm .7
${talkLines(
  2,
  [
    ["ks", "Two cells a hand. High card takes it."],
    ["ks", "Nothing up my sleeve but my arm."],
    ["ks", "Crown wins. Crown always wins."],
  ],
  8,
)}
`);
  if (typeof addChat === "function") {
    addChat("dt-runA", { text: "Sabe's my cousin. Don't ask.", opts: [["Sorry.", "He's alive. That's the sorry part."]] });
    addChat("dt-runB", {
      text: "Reactors on the old hulls tick for years after. Remember that, if you're running salvage.",
      opts: [["I'll remember.", "Everyone says that. Then they're hungry."]],
    });
  }
  addLife("dry-cell", [
    { scene: "badrun", always: true, loop: true },
    { scene: "kesh", always: true, loop: true, when: () => !questOf("cards").out }, // (then keshafter, side-cards.js)
  ]);
})();
