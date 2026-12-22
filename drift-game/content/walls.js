// ===== the two walls over their open deck (the flow is js/18zea-walls.js, the level content/levels/their-deck.js) =====
// Containers stand across the whole deck, side to side, twice. Each wall has a few openings, and each opening asks something of you: words, nerve,
// your feet or your gun. Places are the level's cells, heights are over the deck, times seconds.
AMBUSH_DATA.walls = {
  // wall one: a cage gate between two towers of containers, over the middle way. `cells` it stands in, how `high`, how long it takes to go up; its winch
  gate: {
    cells: [53, 29, 53, 31],
    high: 3.2,
    over: 3.2,
    past: 58.3, // past this x you are through the wall
    wheel: { at: [51.93, 33.1, 1.44], r: 0.14, pull: 1.05, swing: 0.85 },
    n: "Gate winch",
    a: "wind the gate up <small>(hold)</small>",
    locked: "locked. The deck boss carries the key",
    wind: 4, // seconds at the wheel
    boss: "Deck boss",
    hail: [8, "Hold it there, strip crew. Come here and talk."], // the boss says it when you are so near
    near: 2.7, // and hears you from here
    patience: 70, // so long after they opened your ship and found your four they stop wondering, and the alarm goes
    leave: 2, // so many of the barricade's crew go inside when you turn the boss
    calm: 5, // and so long after that you are through before the patrol is there
  },
  // the way over a container and through the next one, on wall one's south flank: its cells as a room [x0, y0, x1, y1], the floor in it and its roof
  crawl: { r: [53, 44, 58, 45], foot: 1.2, roof: 2.42 },
  // who works there and the searchlight over it. `zone`: nobody but them has any business here. The light goes round `way` in `loop` seconds; stand in it
  // for `seen` seconds, or let them watch you for as long, and the alarm goes
  side: {
    zone: [46.5, 40, 58, 50.5],
    who: "Loader",
    say: ["You. Nothing to fetch back here.", "Hey! That's no way through! Boss!"],
    seen: 1.1,
    lamp: { from: [52.6, 40.6, 9.8], way: [[49.6, 47.6], [50.4, 44.4], [47.6, 42.4], [44, 44.6], [45.6, 48.6]], loop: 11, r: 2.7 }, // prettier-ignore
  },
  // wall two: the barricade in its gap. `stands`: breastworks and the steps behind them that they fire from [cells, how high]; `gun`: the one on three legs
  hold: {
    past: 90, // past this x you are through
    gap: [27, 34], // and between these y you came through the gap
    stands: [
      [[85, 27, 85, 30], 0.5],
      [[87, 31, 87, 33], 0.5],
      [[86, 27, 86, 30], 0.3],
      [[88, 31, 88, 33], 0.3],
    ],
    gun: [85.55, 29.4, 0.74],
    // who holds it: where each stands and whether at the big gun
    posts: [
      { x: 86.42, y: 29.4, gun: true },
      { x: 86.42, y: 27.5 },
      { x: 88.42, y: 31.5 },
      { x: 86.42, y: 28.4 },
      { x: 88.42, y: 33.4 },
    ],
    who: "Barricade",
    sp: 2.9, // how fast they run to it
    see: 23, // how far off they shoot at you
    up: [2.4, 4], // how long they stand and fire, and how long they are down behind it
    down: [0.7, 1.5],
    react: 0.55, // seconds between seeing you and the first round
    burst: [4, 0.14, 0.55], // rounds, seconds between them, the pause after: a rifle's, and the big gun's
    big: [11, 0.085, 0.9],
    dmg: 15, // each round that finds you (your suit takes no part of it so near)
    leave: 2, // with so few of them left they give it up
    lost: "Leave it! Get inside, get inside!",
    go: ["Go! We've got you!", "Through, runner! Heads down!"], // to a friend who comes up to it
    ours: [63, 84, 21, 43], // between these x and these y you can call out to them
    call: "Call out to the barricade",
    name: "Barricade",
    quiet: 5, // a friend at the barricade: no run of fire comes for so long
  },
  // the piece of wall two that the patrol's ship breaks out on its way down: containers by its middle fly (`stack` in content/space/deck-battle.js), and
  // these [x0, y0, x1, y1, how many high, how high its foot is] go with them
  breach: {
    blocks: [
      [84, 10, 88, 15, 7],
      [84, 16, 88, 19, 4, 3.6],
      [84, 20, 88, 24, 6],
    ],
  },
  // the container on fire on wall two's south flank
  burning: { r: [84, 45, 89, 46], roof: 1.34 },
  // fire over a way through: it breaks out for `on` seconds of every `loop`, and what it touches it burns: [x, y, how wide], which way it blows
  fires: {
    loop: 3.6,
    on: 1.5,
    dmg: 11,
    every: 0.4,
    light: { r: 6.5, i: 2.4, c: [255, 150, 64] },
    list: [
      { x: 84.8, y: 10.9, r: 1.35, to: [0.2, -0.3, 0.8], phase: 0, breach: true },
      { x: 85.4, y: 13.6, r: 1.45, to: [0.3, -0.8, 0.6], phase: 1.9, breach: true },
      { x: 86.2, y: 16.4, r: 1.4, to: [0.3, -0.6, 0.7], phase: 0.5, breach: true },
      { x: 83.4, y: 45.5, r: 0.9, to: [-1, 0, 0.35], phase: 0.6 },
      { x: 87.2, y: 45.5, r: 0.9, to: [1, 0, 0.2], phase: 2.4 },
    ],
  },
  try: { gate: [43, 30.5], barricade: [70, 30.6] }, // where #ambush=gate and #ambush=barricade put you
  key: { talk: "The deck boss hands you a stim." },
};

// ---- the deck boss at the gate: who lets you in, and why. Whoever listened to the radio on the way here knows the answers ----
(() => {
  const back = "{wary} ...No. You've been out here too long. Go back and finish your cut.",
    doubt = say => [say, () => wallDoubt()],
    turned = ["{nod} ...Forty-one people. Open it! You two, inside, get them down to the hold! And you, here. Take this. Don't make me sorry.", () => wallTurn()], // prettier-ignore
    go = say => [say, () => wallLet("suit")];
  addChat("deck-gate", () => {
    const nerve = rankOf("nrv") >= 1,
      strong = rankOf("body") >= 1,
      last = WALL.doubt >= 2,
      count = {
        text: "A whole cell? We burn less than that in a week. How many sleep below, strip crew? You'd know, if you slept there.",
        opts: [
          ["Forty-one.", ...go("{nod} Forty-one. ...Go on in. Tell them I said half a cell.")],
          ["Thirty or so.", ...doubt(back)],
          [
            "Too many for one lamp.",
            { text: "{nod} That's the truth. ...How many, though?", opts: [["Forty-one.", ...go("{nod} Go on in. Get warm.")], ["I never counted.", ...doubt(back)]] }, // prettier-ignore
          ],
        ],
      },
      box = {
        text: "{wary} Did Oru. Then you know where it's kept.",
        opts: [
          ["In the hold, by the lamp.", ...go("{nod} ...All right. Don't touch it. Nobody touches it.")],
          ["Locked in the tower.", ...doubt(back)],
          ["I'm not saying that on an open radio.", ...go("{nod} Good. That's the right answer. Go on in.")],
        ],
      },
      patrol = {
        text: "{wary} A patrol. And how would strip crew know that?",
        opts: [
          ["I saw their lamps go out. They only do that when they come close.", ...turned],
          ["I'm not strip crew. I'm telling you anyway.", ...turned],
          ["Forget it.", ...doubt("{shrug} ...Strange one.")],
        ],
      },
      lift = {
        text: "{wary} ...You would, too. What's the hurry?",
        opts: [
          ["This deck is about to be shot to pieces. Get your people below.", ...turned],
          ["Stand aside and you won't find out.", "{angry} That's no strip crew! Shut it! Shut everything!", () => wallAlarm()],
        ],
      };
    if (WALL.let) return { text: "It's open. Go on, before I think about it.", opts: [["Going.", null], ["Keep your head down.", "{nod} You too."]] }; // prettier-ignore
    return {
      text: last
        ? "{wary} I told you. Go back. Last time I say it."
        : WALL.doubt
          ? CROSS.waved
            ? "{wary} You again. Make it quick."
            : "{wary} You're the one who didn't wave. What do you want inside?"
          : "Strip crew. You're early. What do you want inside?",
      opts: [
        !last && ["My cutter's dry. I need a cell.", count],
        !last && ["Oru sent for me. About the box.", box],
        nerve
          ? ["(Nerve) There's a patrol coming. Get your people off this deck.", patrol]
          : ["(Nerve) There's a patrol coming. Get your people off this deck.", ...doubt("{shrug} You're shaking, strip crew. There's always a patrol coming.")], // prettier-ignore
        strong
          ? ["(Strong) Open it, or I lift it off its chain.", lift]
          : ["(Strong) Open it, or I lift it off its chain.", ...doubt("{laugh} With those arms? Go and sit down.")],
        ["Just open the gate.", ...doubt("{angry} Just open it, they say. No.")],
        ["Nothing. I'll go back.", null],
      ].filter(Boolean),
    };
  });
  // ---- the ones at the barricade, with both sides firing: what you did out here speaks louder than you do ----
  addChat("deck-barricade", () => {
    const shot = AMBU.deeds.shot || 0,
      nerve = rankOf("nrv") >= 1,
      yes = say => [say, () => wallFriend()],
      no = say => [say, () => wallRefused()];
    return {
      text: "{wary} Who's that? One more step and we shoot!",
      opts: [
        ["I'm off the dead ship! They're shooting at me too!", ...(shot < 3 || nerve ? yes("...The runner? {nod} Hold fire! Let that one through! Run!") : no("{angry} You killed ours to get here! Stay down there!"))], // prettier-ignore
        ["There are people below who can't fight. Let me get to them.", ...(shot < 2 ? yes("{nod} ...Then run. We'll keep their heads up. Go!") : no("{angry} Don't you talk about our people. Not after today."))], // prettier-ignore
        ["(Nerve) You're wasting rounds on me! Watch the sky!", ...(nerve ? yes("...Do it! Guns up, all of you! Runner, move!") : no("We've got rounds for both!"))], // prettier-ignore
        ["Let me through, or I come through.", ...no("{angry} Come on, then!")],
      ],
    };
  });
})();
