// ===== Level: the Dry Cell, the bar at the bottom of the Well =====
// The old club (runners-deck.js, which the first cutscene still uses) with the glamour taken out: the long window onto the fleet
// and the bar counter stay; no booths, drapes, band or neon. One tired musician on a crate, mismatched crates, benches, stools and
// barrels for seats, a bucket under a drip, one dead lamp, a patched pane, a few worn drinkers (one asleep at a table), and at
// the far end of the bar the Stranger. Warm light only in small pools. Who sits where and what they do is life (content/life/
// dry-cell.js); the Stranger is a person (`people`) and `meet` says how you meet him (js/18u-intro.js). Format: content/README.md.
(() => {
  const AMBER = [255, 168, 92],
    STEEL = [120, 150, 190];
  const glass = [];
  for (let x = 2; x <= 12; x++) if (x !== 7) glass.push([x, 1]); // pane 7 is a steel patch (a wall cell)
  const bar = ["barD", "barB", "barA", "barD", "barC", "barD", "barB"].map((m, i) => [m, 3.5 + i, 3.2, PI / 2]);
  const props = [
    ...bar,
    ["stool", 3.4, 3.62, 0], // bar seats that do not match: two stools, a barrel, a crate on its side
    ["stool", 6.25, 3.62, 0],
    ["barrel", 8.5, 3.7, 0],
    ["backbar", 4.5, 2.19, PI / 2],
    ["backbar", 7.5, 2.19, PI / 2],
    ["pendant", 4.1, 3.2, 0], // lit
    ["pendant", 6.5, 3.2, 0], // dead: no lamp under it
    ["pendant", 8.9, 3.2, 0], // lit, flickering
    ["pendant", 10.4, 3.0, 0], // lit, over the far end of the bar
    // the room: small tables, seats that do not match
    ["tableS", 4.4, 6.0, 0],
    ["chair", 3.75, 6.0, PI / 2],
    ["tableS", 7.3, 5.6, 0.4],
    ["stool", 6.6, 5.6, 0],
    ["chair", 8.0, 5.7, PI / 2 + PI],
    ["barrel", 9.9, 6.3, 0], // a barrel for a table, two crates round it
    ["crateM", 10.4, 7.2, 0.5],
    ["crate", 9.2, 7.2, 0.2],
    ["bench", 5.6, 8.45, 0],
    ["crate", 2.5, 3.0, 0.2], // clutter
    ["crateM", 2.65, 3.75, 0.4],
    ["barrel", 11.9, 2.55, 0],
    ["crate", 11.4, 2.45, 0.1],
    ["bucket", 8.1, 7.7, 0], // under the drip
    ["scrap", 3.2, 7.4, 1],
    ["scrap", 7.0, 4.6, 2],
    ["scrap", 11.5, 5.1, 0.4],
    ["cable", 9.8, 2.2, 0.4, 0.2],
    ["vending", 2.35, 7.6, 0],
    // the musician's crate, in the far corner, with a small lamp on a barrel beside it
    ["crateM", 11.5, 7.15, 0.3],
    ["barrel", 11.9, 6.4, 0],
  ];
  addLevel({
    id: "dry-cell",
    name: "The Dry Cell",
    w: 15,
    h: 12,
    rects: [
      [2, 2, 12, 8], // the bar
      [0, 6, 0, 6], // behind the door
    ],
    doors: [[1, 6]],
    tiles: { L: [[7, 1]] }, // the patched pane
    doorTex: { "*": "L" },
    glass,
    props,
    lamps: [
      { x: 4.1, y: 3.2, r: 2.4, i: 1.5, z: 0.97, c: AMBER, hang: true },
      { x: 8.9, y: 3.2, r: 2.4, i: 1.4, z: 0.97, c: AMBER, hang: true, fl: 1 },
      { x: 11.9, y: 6.4, r: 1.6, i: 1.0, z: 0.8, c: AMBER, hang: true, cone: false }, // by the musician
      { x: 4.4, y: 6.0, r: 1.4, i: 0.8, z: 0.5, c: AMBER, hang: true, cone: false }, // a stub of a lamp on the sleeper's table
      { x: 2.4, y: 6.5, r: 1.8, i: 0.8, z: 0.7, c: AMBER, hang: true, cone: false }, // by the door
      { x: 10.55, y: 3.45, r: 3.2, i: 2.3, z: 0.8, c: AMBER, hang: true, cone: false }, // a low warm lamp over the far end of the bar: the Stranger shows from the door
      { x: 9.7, y: 4.3, r: 2.2, i: 1.2, z: 0.6, c: AMBER, hang: true, cone: false }, // a stub of a lamp on the bar's end, throwing warm light on his front
      { x: 7, y: 2.3, r: 4.5, i: 0.45, c: STEEL }, // the cold light off the window
    ],
    fx: [
      { k: "drip", x: 8.1, y: 7.7, z: 0.9, every: [1.5, 2.6] }, // a drip into the bucket
      { k: "sparks", x: 6.5, y: 3.2, z: 0.9, dir: [0, 1, 0.4], every: [4, 9], n: 3 }, // the dead lamp, now and then
    ],
    view: { ...LEVELS["runners-deck"].view }, // the same window onto the fleet as the old club (loaded before this file)
    setups: [{ name: "The Dry Cell", foes: [] }],
    spawn: [2.6, 6.5, 0],
    arrive: [2.6, 6.5, 0], // where you stand coming in from the Well (the door behind you)
    exits: [{ x: 1.5, y: 6.5, to: "well", n: "The Well" }], // E on the door: back out to the hall
    walls: "dry",
    ceil: 1.6,
    air: { fog: 0.3, dens: 0.12, fc: [26, 28, 38], hi: 0.3, hr: 0.3, lc: AMBER },
    amb: 0.45,
    gain: 3,
    warm: 0.35,
    seed: 913,
    dress: 0,
    dust: 300,
    life: "dry-cell",
    // meeting the man at the far end of the bar (js/18u-intro.js): who, how close, what he says, your answer, the card
    meet: { who: "stranger", near: 1.6, line: "You're the runner, yeah?", answer: "(Nod.)", card: "To be continued", time: 4.5 },
    market: { stranger: { x: 10.7, y: 3.75, fa: -PI / 2 + 0.7 }, hide: [[2.5, 6.5]] },
    people: [
      {
        id: "stranger",
        name: "Stranger",
        role: "stranger",
        voice: { of: "old", f: 110, mouth: 0.4 },
        calls: ["..."],
        wear: { suit: 15, dark: 0, cowl: 15, acc: 15, coat: true, mask: "wrap", maskc: 15, belt: 0, skin: 13, glove: 0, clasp: 4 },
        tasks: [{ at: "stranger", act: "watch", t: [999, 999] }],
        bonds: {},
      },
    ],
  });
})();
