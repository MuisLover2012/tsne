// ===== Talk overheard in Berth Row: short conversations between the row's people, as barks over their heads (js/18v-life.js, LIFE.md) =====
// They stand along the north wall so the south lane stays free. The rent, the fleet, the docks: what the row worries about.
(() => {
  const L = o => 'look "' + JSON.stringify({ belt: 14, ...o }).replace(/"/g, "'") + '"';
  const look = {
    door: L({ skin: 13, hair: 15, style: "short", suit: 6, dark: 14, acc: 12, beard: 15, bst: "stubble" }),
    hall: L({ skin: 4, hair: 8, style: "bun", suit: 13, dark: 15, acc: 3, brow: "thin" }),
    conA: L({ skin: 3, hair: 0, style: "buzz", suit: 8, dark: 15, acc: 11, coat: true, collar: "high" }),
    conB: L({ skin: 12, hair: 13, style: "crest", suit: 1, dark: 14, acc: 4 }),
  };
  // the rent: one leans by his door, one stops in the hall; Hob has been round
  addLifeScene(`
scene rentdoor "Hob's been round"
cast dr = ${look.door} at 4.6 7.2 face E name "Runner" voice low pose cross chat br-rentdoor
cast hl = ${look.hall} at 5.5 7.3 face W name "Runner" voice woman chat br-renthall
0     dr feel tired .7
${talkLines(
  1,
  [
    ["hl", "Hob been round?"],
    ["dr", "Twice. Told him next shift."],
    ["hl", "You told him that last shift."],
    ["dr", "And he believed me. Say it like you mean it."],
    ["hl", "...Do you mean it?"],
    ["dr", "Not even a little."],
    ["hl", "!laugh"],
  ],
  8,
)}
`);
  // the docks: two by the wall talk about the convoy in, and who it never hires
  addLifeScene(`
scene convoy "A convoy at the docks"
cast ca = ${look.conA} at 24.0 7.25 face E name "Runner" voice deep chat br-convoyA
cast cb = ${look.conB} at 24.9 7.25 face W name "Runner" voice mid pose cross chat br-convoyB
0     ca feel calm .6
${talkLines(
  1,
  [
    ["ca", "Convoy's in at the docks. Three haulers off the Ninth Ring."],
    ["cb", "Hiring?"],
    ["ca", "Crews of twelve. Papers. Clean records."],
    ["cb", "Clean records."],
    ["cb", "!laugh"],
    ["ca", "Ore and splitfuel for the core ship. Never stops for us."],
    ["cb", "Never does."],
  ],
  8,
)}
`);
  if (typeof addChat === "function") {
    addChat("br-rentdoor", {
      text: "If you're Hob, I'm not in. You're not Hob.",
      opts: [["Pay him, maybe?", "With what? My good looks are behind on rent too."]],
    });
    addChat("br-renthall", {
      text: "Don't listen to him. He's been 'next shift' for a cycle.",
      opts: [["And you?", "Two cycles. But I don't brag."]],
    });
    addChat("br-convoyA", {
      text: "Haulers don't hire off the Row. Don't waste the walk.",
      opts: [["Where do they hire, then?", "Up the rings. Where people have names."]],
    });
    addChat("br-convoyB", {
      text: "Clean records. On this hull. Ha.",
      opts: [["Got one?", "I've got a record. It's not clean."]],
    });
  }
  addLife("berth-row", [
    { scene: "rentdoor", near: [5.5, 7.5, 7], loop: true },
    { scene: "convoy", near: [24.5, 7.5, 8], loop: true },
  ]);
})();
