// ===== The ambush: what comes after the intro (the flow is js/18z-ambush.js, the people's scenes content/life/ambush.js) =====
// On the dock the man asks which ship is yours; you take him aboard Runner Seven and fly for the Concord. Ships with no
// lane lights come out of the dark: a fight you cannot win. Their big ship pulls yours down onto her deck, and the gun on her
// tower puts one shot into your nose: it throws you out of your seat onto the floor of your cockpit and the man past you to the
// door. You lie there awake, a rack over your legs, while they come aboard, take him and drag him off. Then you: get up, take a
// gun from the footlocker, clear your own ship of the ones they left to strip her, walk out over their open deck in one of their
// suits, into a battle (`cross`), and get past their crew to what they took him for: the hold at the back, and a choice (`hold`).
// It all plays in first person, round you, with no cutscenes: the people act in life scenes (content/life/ambush.js).
// Only data here: the words, the fight in space, the crossing, and the levels (your runner at her berth, boarded, their ship).
(() => {
  // the boarders' looks, as guard gear: they come over an open deck, so each has a vac suit on, sealed, with a red slit of a visor and an air pack
  const SP = { helmet: 0, visor: 16 + 2, bulk: false, glove: 0, collar: "high", pack: 0 },
    LOOKS = [
      { ...SP, suit: 14, dark: 0, acc: 2, build: 2 },
      { ...SP, suit: 15, dark: 0, acc: 2, belt: 14, build: 1 },
      { ...SP, suit: 14, dark: 15, acc: 2, helmet: 15, build: 2 },
      { ...SP, suit: 15, dark: 0, acc: 2, belt: 0, helmet: 15, build: 1 },
    ],
    // a boarder, as a guard of a level (js/06-level.js mkFoe). Each wears a vac suit you can take off the body (`suit`, a gear id,
    // js/18a-gear.js) and carries its gun and spare charge packs, plus whatever `more.carry` adds (js/18e-loot.js, js/18za-kit.js)
    boarder = (name, x, y, fa, look, more = {}) => ({
      name,
      x,
      y,
      fa,
      net: "spacers",
      rank: 0.35, // people with worn guns and thin suits, no soldiers: you are alone, and it is your ship
      hp: 100,
      harm: 0.65,
      wear: LOOKS[look],
      suit: "spacer",
      ...more,
      carry: [["sidegun", 1], ["cells", 8], ...(more.carry || [])],
    });

  window.AMBUSH_DATA = {
    // the quest in the log while it runs: where you are in it
    quest: {
      id: "ambush",
      n: "The Concord run",
      d: "One man, one package, six hours of lane. A thousand cells on the Concord's dock.", // (the log's line, and `lost`: after the ambush)
      lost: "They took the man and left you for dead. They were wrong about that.",
      // how it ended: who and what is with you, and how it stands with Wen
      ends: {
        both: "You held on to the man and the package. There is nobody left to bring them to.",
        man: "You held on to him, and let the thing he paid for go.",
        box: "You held on to the package. The man who paid for it is out there somewhere.",
        none: "You came out of it with your own two hands.",
        wen: {
          trust: "Wen keeps the lamp going for you.",
          deal: "Wen keeps half the air, and half the lamp.",
          force: "Wen does not turn a back to you.",
        },
      },
      steps: {
        berth: "Take him to your ship, berth four",
        helm: "Take the helm",
        fly: "Fly him to the Concord",
        gun: "Take your gun from the footlocker",
        theirs: "Take a gun off one of them",
        clear: "Clear your ship",
        suit: "Take a vac suit off one of them (search a body)",
        out: "Go out by your lock, onto their deck",
        cross: "Cross their deck to the airlock in the tower",
        look: "Find out where they took the man and the package",
        man: "Get the man out of the sick bay, up on the north gallery",
        box: "Get the package. Oru has it by the last lamp, on the floor to the south",
        lone: "Leave with what you have, or look further", // (one of the two is settled)
        way: "Get to the hangar behind the great door at the far end",
        launch: "Go aboard their launch",
        hold: "Hold on",
        left: "See what is left of the ship",
        knock: "Someone is knocking. Find them",
        air: "Put air in the room",
        lamp: "Wind the lamp",
        see: "Look out of the hangar's mouth",
      },
    },
    // what you own in the story (js/18za-kit.js): you wake with your clothes and your cells, and the rest you buy, find or take
    kit: {
      // who you are, on the Character screen
      who: { n: "Runner", d: "A small ship, a late rent, no crew and no flag. What you carry you bought, found or took." },
      // the sidearm from the Well by how you got it (the gun quest's outcome; `none`: a test that skipped the quest): its type
      // and make (js/15a-weapons.js WVARS: 3 the old heavy one off the pawn hook, 0 a warden's), and the spare rounds packed
      // with it in the footlocker
      gun: {
        buy: ["pistol", 3, 14],
        haggle: ["pistol", 3, 14],
        backroom: ["pistol", 3, 14],
        beat: ["pistol", 3, 14],
        blackmail: ["pistol", 3, 14],
        stolen: ["pistol", 0, 18],
        lie: null, // you said you had one, and had none
        none: ["pistol", 3, 14],
      },
      // a boarder's gun (their `carry`: sidegun): the first you take is your second gun, the next give only their charge pack
      second: ["smg", 0],
      spare: 6,
      took: "Their gun, and it's yours now.<br><small>Tab (or Y) swaps guns</small>",
      spareTook: "You have one of these. You take the charge pack out of it.",
      suit: "spacer", // the suit they wear (js/18a-gear.js)
      // your runner's lock stays shut while you have no suit that holds air, or no gun at all
      noSuit: "No suit. Yours hangs in the pawn shop, tag thirty-one.<br><small>Theirs hold air. Take one off a body</small>",
      noGun: "Not out there with empty hands.<br><small>Your sidearm is in the footlocker by the helm</small>",
      notYet: "Not with them still in here, behind your back.",
      later: { res: 40, stims: 1, decoys: 2 }, // a test start past the boarded ship: what you would have by then
      cells: 6, // your cells when a test starts the story at the ambush
    },
    // from the docks to the inside of your ship, on foot, him behind you (js/18zc-boarding.js): his word after your answer to "Which one is
    // yours?" ([line, seconds]); `level` the docks, `hall` where she lies, `scene` what he does there; how far behind you he
    // walks (`gap`), his two paces and from how `far` behind he hurries (in the hall his scene runs `hurry` times as fast); how far off
    // he may be when you go through the hall's door (`lost`: you are told `alone`)
    dock: {
      level: "docks",
      hall: "berth-four",
      scene: "board-berth",
      lead: "Lead on.",
      talk: "Not here. On your ship.",
      alone: "Not without him.",
      gap: 1.7,
      pace: [1.75, 2.9],
      far: 5,
      hurry: 1.3,
      lost: 7,
      room: 1.4, // he comes in once you have left the hall's door this far (or after `late` seconds)
      late: 5,
      down: 8.2, // past this x you are on the way down
      // her side hatch: where you use it, its cell, how long it takes to open; `deep` in her lock there is room for him behind you, and what
      // he says when you stand in his way so many seconds
      hatch: { x: 30.5, y: 13.95, n: "Side hatch", a: "open her up", cell: [30, 14] },
      open: 1.3,
      deep: 1.45,
      in: 0.6, // from here in you count as inside: the hatch can shut behind you both
      nag: ["I can't get past you, runner.", 3],
      // the hatch shuts behind you both (`shut` seconds); the dark starts, falls, stays and lifts (seconds); her own lock (level
      // runner-launch): its outer door's x, the middle of its floor's y
      shut: 1.1,
      dark: [0.9, 0.5, 0.7, 0.9],
      lock: [11, 4], // her lock's cell inside; you come in facing the way you went
    },
    // aboard: he walks up to the bridge with you (life scene ambush-aboard, content/life/ambush.js); at the helm you sit down and fly
    aboard: {
      level: "runner-launch",
      helm: { x: 22.2, y: 6.5, n: "Helm", a: "sit down" },
    },
    // the flight: where the runner starts (far up the lane, nose to the Concord), the fight at its end, and how that ends whatever you
    // do: her hull runs out, or you cut your drive as they ask (`yield`), or after `doom` seconds their big ship opens up on you
    // (`flak`: damage a burst, a burst every `every` s); then it takes you (js/17o-snare.js)
    flight: {
      // the berth she lies in and that you fly her out of (js/17q-berth.js): where her middle rests and which way is out, and
      // what the berth's keeper says over the radio
      berth: {
        at: [-1394.2, 18, 9],
        yaw: 0,
        who: "Holdfast",
        say: {
          wake: "Four. I see your lamps. Let go when you're ready.",
          door: "Your door's moving. Don't touch the sides.",
          wait: ["Four, the door is open. You're letting the cold in.", "Forward, four. That's the end with the stars."],
          bump: ["Mind the walls.", "Those walls were here before you, four.", "I'm writing that one down."],
          clear: "You're clear, four. Door's closing. Good lamps.",
          clean: "Not a scratch. Didn't think she had it in her. Good lamps, four.",
        },
      },
      delay: 5.2, // seconds after the burn has let you go until they come (js/18z-ambush.js): what lies there in the dark slides past first
      // you got up on the burn and it ends: he calls you to the helm (seconds after the end, then again every so many); they wait for you
      call: { text: "Runner? There is something out there.", first: 4.5, every: 9 },
      // the lane (js/17n-lane.js): the Holdfast you fly out of (an old habitat hull of worn slate plate, turned so its flank faces
      // the way out; `open`: the hole in it that the berth's hall stands in: how far out of the flank, half its width, its foot, its
      // head, how deep), buoys in pairs a `step` apart either side of the lane's middle `mid` (`dead` dark ones after the burn, then
      // none), and the long burn: past x = `from` you may light it, it carries you `dist` at `speed`, ends at x = `to`, and `passed` of
      // the `left` hours to the Concord are gone; the lamps are lit for the first `lit` of it
      lane: {
        holdfast: { at: [-1421.8, 18, 9], yaw: Math.PI / 2, len: 260, seed: 4, open: [5, 4.2, -1.55, 2.45, 20.2] },
        buoys: { from: -1348, step: 55, spread: 16, dead: 6, mid: [18, 9] },
        // (`empty`: the ships of the fleet thin out between these shares of the way: past it there is nobody)
        burn: {
          n: "Light the long burn",
          from: -1330,
          to: -560,
          dist: 9600,
          speed: 430,
          left: 6,
          passed: 4,
          lit: 0.7,
          empty: [0.5, 0.8],
        },
      },
      // their own ship, far too big to fight (the format: js/17s-bighull.js): dark across your way to the Concord, then after you.
      // The dead rocks and the stripped hauler lie round the place where the burn ends (`field`)
      big: {
        model: "spacer",
        lie: { ahead: 150, side: 60, under: 1, slide: 21 },
        turn: 4.6,
        far: [140, 64],
        close: 24,
        under: 15,
        eye: [-28.8, 0, 8.5],
        gun: [-26.2, 0, 6.7], // it ends the catch with one shot into her nose (17o)
        beams: [
          [-28.8, 5.2, 11.7],
          [-28.8, -5.2, 11.7],
        ],
        rest: [-4.6, 0, 2.85, 0.09, -0.06], // (nose up a little, and leaning on the side where her engine was)
        lines: [
          { from: [-28.7, 3.6, 10.2], to: [2.5, -0.6, 0.1] }, // (two from its bridge to her nose: from your seat you see them go taut)
          { from: [-28.7, -3.6, 10.2], to: [2.5, 0.6, 0.1] },
          { from: [-2.5, -13.6, 5.5], to: [-1.9, 1.3, 0] },
          { from: [-2.5, 13.6, 5.5], to: [-1.9, -1.3, 0] },
        ],
        field: { by: [-650, 10, 4], wreck: [-420, -96, 28] },
      },
      fight: "ambush",
      view: "chase", // the view slides out behind her once she is clear of the berth, unless you picked one yourself (V, any time)
      slide: 1.2, // seconds after that
      hull: 50, // her hull here (SHIP.max, 400, in other fights): she is a freighter's runner, not a fighter
      plates: 5, // ...and it holds 5 hits (8 in other fights): every bolt that finds her middle takes one, however hard
      patches: 1, // patch kits (3 in other fights; js/17t-duel.js)
      mercy: 1.2, // after a hit the next bolts pass through this long (SHIP.mercy, 1 s): a volley costs one plate, not all of them
      // what the hits tear off: under this share of her hull a part of her is shot off (SHIPS.runner.spots; js/17g-spacefx.js shipShed):
      // the first hit takes a gun, the third an engine
      shed: [
        [0.9, "gunR"],
        [0.5, "engineR"],
      ],
      peel: 2.1, // ...and then they break off toward their own ship for this long, and come round again
      // they ask first (`words`: seconds into the call you know what they want), and hold their fire for `wait` seconds more: slower than
      // `slow` cells a second for `for` seconds means yes, a shot means no
      yield: {
        words: 2.2,
        wait: 6.5,
        slow: 5,
        for: 3,
        hint: "They wait for you<br><small>Brake and hold still, or shoot</small>",
      },
      doom: 70,
      flak: { dmg: 16, every: 0.45 },
      say: {
        doom: "Every gun on it is on you now.",
        wave: "More of them come off its deck.",
      },
    },
    // the boarding, played in the world round you (life scene ambush-blast, content/life/ambush.js; the flow: js/18zd-taken.js). The shot from
    // their bridge throws your seat over with you in it, and him down the whole length of the hold to the hatch. You stay on your bridge, awake,
    // and see them take him. All times are seconds into the scene, places cells, heights over the deck.
    blast: {
      seat: [22.75, 6.5],
      seatCr: 0.3, // how low you sit (P.cr: 0 standing, 1 flat down)
      // you go down with your seat: [seconds, x, y, height over the bridge, how far round from where you looked to `way` (0..1), up or down (P.pitch), turned over (degrees)]
      fall: {
        hurt: 12,
        way: 3.05,
        path: [
          [0.08, 22.72, 6.5, 0.62, 0.1, 10, -6],
          [0.26, 22.6, 6.5, 0.62, 0.62, 16, -16],
          [0.45, 22.45, 6.52, 0.5, 0.96, 6, -30],
          [0.66, 22.35, 6.54, 0.33, 1, -14, -28],
          [0.85, 22.3, 6.54, 0.54, 1, -10, -17],
          [1.15, 22.3, 6.54, 0.54, 1, -14, -14],
        ],
      },
      dimBang: { to: 0.1, hold: 1.4, out: 3.6 }, // what you hear after it: this little, for so long, and back over so long
      // hanging in it: where your eyes are, how far you can look from `way` (radians, P.pitch), your head's tilt (degrees), seconds a breath. The belt:
      // from `from` s on you can pull, it takes `tries` pulls of `over` s, each `give`s your eyes so much [x, y, height] and rights you by `right`.
      // Your hands lie on the buckle [ahead, right, height from the eye], left and right, along `lies`, and go up `lift` as you pull
      belt: {
        at: [22.3, 6.54, 0.54],
        yaw: 1.5,
        pitch: [-60, 44],
        spin: -12,
        breath: 2.4,
        from: 2,
        tries: 3,
        over: 0.75,
        give: [-0.02, -0.02, 0.03],
        right: 0.2,
        a: ["Pull at the belt", "Pull at the belt again", "Pull it loose"],
        hands: [
          [0.25, -0.045, -0.2],
          [0.23, 0.045, -0.21],
        ],
        lies: 3.05,
        lift: 0.05,
      },
      loose: { over: 0.9, to: [21.9, 6.6, Math.PI, -84] }, // out of the seat, low behind it, here
      peek: { x: 22, to: 0.7, near: 2.4 }, // on your bridge this far aft, looking this straight down the ship, you see it this much closer
      hatch: [11.5, 4.7], // where they step in
      // if you only said you were armed (the gun quest's outcome `lie`): he says it to nobody, as they cut
      lie: { at: 8.3, say: '"I carry." You said it, runner. You said it to my face.' },
      out: 39.5, // he is carried out: from here on they search the ship
      hurry: 1.4, // how much quicker they are about it once they have seen you
      // their people, seen through your glass (17s crewDraw): two come down the lines to your nose and over your roof (their boots: `boots` in the
      // scene), five over the deck past your right side, on to the hatch
      deck: [
        { line: 0, t: [0, 6.1, 7.5], look: "scav" },
        { line: 1, t: [0.5, 6.6, 8], look: "scav" },
        { from: [-16.5, -10.8], to: [-9, -7.6], t: [-6, 9], look: "heavy" },
        { from: [-17.4, -11.6], to: [-9.6, -8.5], t: [-5.7, 9.5], look: "scav" },
        { from: [-17.9, -10.2], to: [-10.4, -7.4], t: [-5.2, 10], look: "scav" },
        { from: [-20.2, -11.9], to: [-11.2, -8.9], t: [-5.5, 11], look: "scav" },
        { from: [-21.4, -10.6], to: [-12.2, -8], t: [-4.9, 12], look: "heavy" },
      ],
      // what shakes the ship: [seconds, how hard]
      jolts: [
        [0, 1],
        [0.66, 0.6],
        [5.2, 0.14],
        [9, 0.3],
        [30.4, 0.16],
      ],
    },
    // after he is gone: the guards are the four who stayed; the rest is the level
    ship: {
      level: "runner-boarded",
      airloss: 0.55, // how much of your steps they still hear over the air going out through the cracked glass
      back: [21.9, 6.6, Math.PI], // where you are again if you go down
      gun: { x: 21.6, y: 6.05, n: "Footlocker", a: "take your sidearm" },
      took: "Your sidearm, a charge pack, and the old pistol's weight. Good.",
      // the gun you got in the Well (content/quests/intro-gun.js), packed for the drive
      tookBy: {
        buy: "The pawn counter's old sidearm, packed in the footlocker with a charge pack. Older than the hull. It'll do.",
        haggle: "The pawn counter's old sidearm, eight cells' worth, and a charge pack. It'll do.",
        backroom: "The old sidearm out of the pawn's back room, and a charge pack. It'll do.",
        beat: "The pawn keeper's old sidearm, and a charge pack. You know what it cost. It'll do.",
        blackmail: "The pawn keeper's old sidearm, and a charge pack. It cost you nothing. It cost them something.",
        kesh: "Kesh's pistol, won off him at cards, and a charge pack. It pulls left. It'll do.",
        stolen: "The warden's sidearm, wrapped in a rag, and a charge pack. Someone is missing it. Not your problem now.",
      },
      empty: {
        id: "footlocker",
        give: { stims: 1 },
        took: "One stim, and no gun. You told him you carry. You'll have to take one of theirs.",
      }, // (you lied about it)
      // the belt you tore yourself out of is still in your hands: with it you can choke a man who has not seen you, trained or not
      strap: "The belt came away with you.<br><small>Behind somebody who has not seen you: hold</small> ",
      // what else you can lay hands on: `take` gives what it says, `breaker` puts the red lamps between two x out (and the nearest of them comes to `look`),
      // `steam` blows at `burst` [x, y, height] along `dir` for `over` s: whoever is within `r` is `blind` so long; heard this far
      things: [
        {
          id: "med",
          does: "take",
          x: 22.4,
          y: 7.5,
          n: "Med box",
          a: "take the stim",
          give: { stims: 1 },
          took: "One stim, two years past its date. It'll do.",
        },
        { id: "tools", does: "take", x: 23, y: 7.5, n: "Tool roll", a: "take the wrenches", give: { decoys: 2 }, took: "Two hull wrenches. Thrown, they ring like a dropped hatch.<br><small>G throws one</small>" }, // prettier-ignore
        { id: "breaker", does: "breaker", x: 22.5, y: 5.5, n: "Breaker board", a: "cut the lamps in the hold", back: "put the lamps back on", dark: [11.9, 18], look: [21.9, 6.3], took: "The hold goes dark. They will come to see why.", say: "Lamps are out. The board's up front, I'll look." }, // prettier-ignore
        { id: "steam", does: "steam", x: 21.4, y: 7.6, n: "Steam valve", a: "open it", burst: [16.9, 7.8, 0.5], dir: [-0.4, -0.85, 0.2], over: 2.6, r: 1.7, blind: 3.4, heard: 6, took: "It blows at the foot of the stair.", say: "Agh! Steam! I can't see!" }, // prettier-ignore
      ],
      clear: "Your ship is yours again. Out by the hatch, and across their deck.",
      lock: [11.5, 6.4, Math.PI / 2], // where you stand coming back in through the hatch (or after going down out there)
    },
    // on foot over their open deck, in one of their suits (js/18ze-crossing.js; the level content/levels/their-deck.js; what is said on the
    // radio content/life/their-deck.js). Times in seconds, places in the level's cells
    cross: {
      level: "their-deck",
      // your own side hatch, from the inside: where you use it, its cell, how long it takes; below `out` you have left the lock
      hatch: { x: 14.5, y: 28.5, n: "Side hatch", a: "open her up", cell: [14, 28], over: 1.6 },
      // in the lock you `hear` them on the radio after a moment: what they `say`; `gust`: the last air going out past you as the hatch comes loose
      // (from and to this part of its way; where the gap is: x, y; puffs a second, how fast)
      lock: { cells: [28, 30], air: [14, 28, 14, 30], out: 27.9, hear: 1.8, say: "deck-talk-man", gust: { from: 0.1, to: 0.62, at: [14.93, 28.75], n: 240, v: 3.4 } }, // prettier-ignore
      // the deck boss asks who stands at the lock, `ask` after you have come down; so long you have to answer (`wave.for`)
      ask: 1.6,
      wave: { a: "Wave", for: 13, by: 29, seen: 1.1 }, // (or until you are past x `by`; so long after you wave they answer)
      // two of them come over to your ship: from where they stand, along the middle way, to under the lock; one goes in, and so long after
      // that he finds the four you left
      pair: {
        way: [
          [29, 27.4],
          [17, 25.6],
        ],
        under: [14.5, 27.2],
        sp: [2.1, 2.5],
        leap: 1.7,
        finds: 2.2,
        say: [4.2, "Go on in. Get warm, if you can find warm."], // the first says it as you pass each other, so near
      },
      // two of them with a sled of crates over the middle way: they set off once you are past `near`, along this `x`, `from` there to the `stop` where they
      // let you pass, and on `to` its place; how far each stands from its middle (the one before it, the one behind), and the way they run `off` once the alarm goes
      sled: {
        near: 22.5,
        x: 35.6,
        from: 38.2,
        stop: 32.2,
        to: 21.2,
        gap: [0.82, 0.68],
        off: [
          [31.5, 14.5],
          [29.5, 6.5],
        ],
      },
      late: [61, 66], // past this x they have found them, however far the two have come (the second: while somebody is talking on the radio)
      // what the crew says on the radio while you cross: past this x, this scene
      talk: [
        [18, "deck-talk-box"],
        [33, "deck-talk-below"],
      ],
      // the alarm; the patrol is there after so long, or (at `least` so long after the alarm) past this x, or when you are this badly hurt (all of it counted from the first wall); `suit`: the
      // part of a shot that comes through the suit you wear
      found: { alarm: 4, lamps: 11, least: 1.6, most: 66, hurt: 45, suit: 0.5 },
      // the tower's two searchlights: how long after they know, where they shine from, what they sweep over (and how far) until they are after you
      // (then round you, `feel`), how big and bright a pool, how strong the beam, and the lamp's glare when it looks at you (radius, strength)
      beams: { wait: 3, at: [[110.4, 11, 19.6], [110.4, 50, 19.6]], over: [[60, 26], [78, 35]], sway: [16, 8], feel: [2.6, 2.2], pace: [0.62, 0.81], quick: 1.5, r: 6.5, i: 3, k: 2.2, c: [210, 225, 255], glare: [[46, 0.16], [20, 0.3], [7, 0.8]], look: { soft: 2, smoke: false } }, // prettier-ignore
      // the deck's lamps go out, from this long after it hails them, a row every so often; the crew loses you so long after the hail
      lights: { from: 3.6, row: 0.4, lost: 2.2 },
      near: 6.3, // and so long after it hails them it opens fire
      wear: { suit: 13, dark: 15, acc: 2, glove: 14, belt: 14 }, // the suit you took off one of the strip crew: its sleeves and gloves are yours now
      // the torches of who cuts at your ship's wing: whose (`by`), at which work, how far before them and how high over what they cut, how often they pause
      // (`pace`, `rest`: higher is longer), how thick the sparks fly, and the light
      cuts: {
        by: "Cutter",
        tasks: ["console"],
        at: [0.62, 0.06],
        pace: 1.1,
        rest: -0.35,
        sparks: 0.4,
        r: 4.6,
        i: 2.3,
        c: [170, 205, 255],
      },
      // the crew runs for the airlock, or to the nearest of these places to hide behind (x, y, which way they look); who only `works` here hides
      // as soon as the alarm goes
      run: {
        works: ["Cutter", "Rigger", "Hauler"],
        at: 1.4,
        sp: 2.7,
        spread: 1.3,
        hide: [
          { x: 36.2, y: 17.5, fa: 0.6 },
          { x: 43.4, y: 37.4, fa: -0.5 },
          { x: 49.3, y: 41.6, fa: -0.4 },
          { x: 48.4, y: 16.5, fa: 0.4 },
          { x: 58.8, y: 21.4, fa: 0.4 },
          { x: 59.2, y: 36.6, fa: -0.6 },
          { x: 65.2, y: 20.4, fa: 1.2 },
          { x: 62.3, y: 45.4, fa: -1 },
          { x: 78.6, y: 39.4, fa: -1.4 },
          { x: 78.6, y: 41.6, fa: -1.2 },
          { x: 60.4, y: 7.6, fa: 1.4 },
          { x: 104.2, y: 22.6, fa: 2.4 },
          { x: 104.2, y: 39.4, fa: -2.4 },
          { x: 107.6, y: 22.4, fa: 2 },
          { x: 107.6, y: 39.6, fa: -2 },
        ],
      },
      // the patrol's runs over the deck: the first, then one every so often; each crosses your way where you will be in `lead` seconds, `w` wide,
      // to be seen coming for `warn` seconds; half its length, and how much aslant it comes at you (radians), more near the tower: `from` this far off
      // it must be `wall` cells clear of it. At the shut door: how often, how steep they come up to it, from how far before you to how far past, and
      // how the boat pulls up
      strafe: { first: 0.8, every: [3.6, 5], lead: 1.58, w: 2.4, warn: 1.25, half: 9, skew: [0.38, 0.7], from: 31, wall: 7, keep: [20, 41], door: [4, 5.2], up: [0.6, 0.9], stop: [15, 0.6], climb: 2.4 }, // prettier-ignore
      // a patrol ship comes down over the north side and breaks through the second wall: past this x (or after so long), but not before `wait`; it meets the deck `at`, slides to `rest`
      // and turns by `turn` degrees as it does. For `quiet` seconds no run comes
      crash: { x: 66, wait: 0.9, after: 13, quiet: 6.4, at: [69, 10], rest: [82, 18], turn: 17.9, slide: 2.4, way: [[190, 74, 30], [96, 48, 11], [26, 15, 2]] }, // prettier-ignore
      // one of them at its canopy, getting the pilot out (scene deck-wreck): where they `stand` in the wreck's own frame (cells ahead of its middle, cells
      // to its right) and the `frame` they pull at (ahead, right, over the deck); so near you can pull with them, for `pull` seconds, at arm's `reach`; a run
      // of fire keeps `miss` cells off you there; `heard`: how near you hear them call, and call you; the way they drag him to the airlock, and who comes to help: from where
      wreck: { stand: [4.1, 3.87], frame: [4.1, 3.58, 0.5], give: 0.05, near: 1.9, reach: 0.4, n: "The canopy", a: "pull with them <small>(hold)</small>", pull: 3, miss: 3.4, heard: [17, 6], from: [83.2, 31.8], off: [[82.6, 30.4], [84.6, 32.5], [86.5, 31.5], [87.5, 29.5], [90.6, 29.6], [106, 31.4], [113.2, 30.5]] }, // prettier-ignore
      // inside, on the way to the hold: a blow through the hull every so many seconds, how loud, how much it shakes, how far the light sinks, how much
      // dust comes down and from how `high`
      inside: { vol: 0.45, shake: 0.09, dip: 0.38, dust: 26, high: 0.98 },
      // where you start again if you go down: once they have found you, behind the first wall with the battle on, behind the second (x, y, which way)
      again: { found: [44.4, 36.4, -0.3], battle: [62, 30.5, 0], past: [92.4, 34.4, 0] },
      // their airlock: its cell and the place before it; the crew shuts it when you are this near, or after so long; then you wind it open by hand
      door: {
        cell: [112, 30],
        lock: [111, 30, 113, 30],
        at: [110.52, 31.86],
        wheel: { at: [111.06, 31.86, 1.44], r: 0.14, pull: 1.05, swing: 0.85 }, // its middle and size; seconds a pull, how far round your hands go (radians)
        n: "Their airlock",
        a: "wind it open by hand <small>(hold)</small>",
        near: 10,
        shut: 32,
        over: 1.5,
        crank: 5,
        in: 113.05,
        air: 2.6,
      },
      hint: "They take you for one of their own. Walk, and keep your distance.",
    },
    // their ship inside, in by their airlock
    deck: {
      level: "their-ship",
      in: "You cycle their lock by hand. Warm air. Then the floor ends, and there is a whole town below you.",
    },
    // the man, the package and the way out (js/18zb-hold.js; who is there and what they say: content/life/their-hold.js)
    hold: {
      sick: [56, 7], // the sick bay's door
      closet: [45, 6],
      duct: { cell: [51, 3], at: [50.6, 3.5], hear: 5 }, // the cover of the duct from the pump closet
      grate: {
        cells: [
          [35, 40],
          [36, 40],
        ],
        at: [36, 39.7],
      }, // the grating behind the lamp, over the pump way
      gate: {
        rows: [23, 24, 25],
        x: 75,
        wheel: [
          [74.6, 27.1],
          [76.5, 22.6],
        ],
        time: 4.5,
        in: 2.2,
      }, // the way through the great door: a hand crank on either side
      lamp: [34.5, 36.6, 5.6], // round the last lamp guns stay down: x, y, how far
      bridge: {
        x: [62, 63],
        y: [12, 33],
        ends: [
          [62.9, 11.2],
          [62.9, 36.6],
        ],
        high: 6.75,
        low: 5,
        wreck: [
          [15, 20],
          [27, 32],
        ],
        sill: 0.5,
      },
      rouse: 5, // you shot this many of theirs, and the two who walk the hall shoot when they see you
      heard: 17, // so far into the talk at the lock you know where they both are
      watch: { near: 7, wait: 3.5 }, // the sick bay's guards see him leave with you, and nobody told them: how near, how long they wait
      man: { from: [59.28, 3.17, 2.356], start: 2.1, stop: 1.35, far: 5, pace: 1.15, run: 2.7, lost: 13, trail: 3 },
      stays: [31.6, 37.2, -0.5], // where he waits by their lamp, if you traded him
      drop: 0.62, // how far before you the package goes down
      need: { nrv: 2, body: 2 }, // what it takes to be believed, and to stand in somebody's way
      calls: {
        lamp: [
          ["last-lamp", "oru", "That's far enough."],
          ["last-lamp", "oru", "Nobody here has a gun. Look for yourself. Then come and talk."],
        ],
        given: ["last-lamp", "oru", "Both hands. She's heavier than she looks."],
        taken: ["last-lamp", "oru", "Put it down. Put it... Somebody stop them! They have the box!"],
        sneaked: "The box is gone. Whoever has it: it's all we have. Bring it back. Please.",
        tam: ["last-lamp", "tam", "That's ours! That's our lamp!"],
        leaves: ["Hey. Where's he going?", "He stays. You take him back in there. Now."],
        gate: "Winding it up. Stand clear.",
      },
      say: {
        door: "locked from the inside",
        box: "You put the package down.",
        parcel: "Both hands. No gun while you carry it.",
        man: "He keeps two steps behind you.",
        lost: "He has fallen behind. You hear him on the plates.",
        stub: "The launch is ready. (What follows is not in this build.)",
      },
    },
    // how their ship comes apart while you are in it (js/18zg-breaking.js). It goes by how far you have come, never by a clock. `at`: how much has
    // happened (0: you came in; one more for each of `marks`); every: seconds between two blows; k: how hard; dark: bays of the hall whose lamps
    // are out; fires, steam: which of the places below burn or blow; falls: what comes down once you are clear of it
    breaking: {
      marks: { down: 6.5, east: 44, lobby: 75 }, // off the gallery; past the drum; behind the great door
      run: 3, // from this step on those who carried bundles through the hall drop it and run (13ja)
      // how often and how hard she is struck, the bays that are dark for good, how many fires and leaks, what may fall (18zg) and which big blows come (18zga)
      steps: [
        { every: [14, 22], k: 0.45, dark: [], fires: 0, steam: 1, falls: [], blows: [] },
        { every: [11, 18], k: 0.55, dark: [3], fires: 0, steam: 2, falls: ["loose"], blows: [] },
        { every: [9, 15], k: 0.7, dark: [3, 1], fires: 1, steam: 3, falls: ["loose"], blows: ["jet", "lamps"] },
        { every: [7, 12], k: 0.85, dark: [3, 1, 6], fires: 2, steam: 4, falls: ["loose", "bridge"], blows: ["jet", "lamps", "beamA"], hum: true }, // prettier-ignore
        { every: [5, 9], k: 1, dark: [3, 1, 6, 0, 4], fires: 3, steam: 5, falls: ["loose", "bridge", "bulkhead"], blows: ["jet", "lamps", "beamA", "tip", "beamB"], hum: true }, // prettier-ignore
        { every: [4, 7], k: 1.15, dark: [3, 1, 6, 0, 4, 2], fires: 3, steam: 6, falls: ["loose", "bridge", "bulkhead"], blows: ["jet", "lamps", "beamA", "tip", "beamB", "tipB"], hum: true }, // prettier-ignore
      ],
      // `at` [x, y, height over the lowest floor]; wait: seconds until it comes though you do not look
      blows: {
        jet: { kind: "jet", at: [56.6, 15.1, 3.5], to: [-0.1, 1, -0.16], len: 7.5, wide: 2.2, time: 7, wait: 12 }, // a pipe in the north terrace's face
        lamps: { kind: "lamps", lead: 2.4, each: 0.42, hold: 1.1, wait: 16 }, // the hall's lamps go out from the far end up to you, and come back
        beamA: { kind: "swing", at: [56.5, 18, 16.8], way: 1, len: 11.5, rest: 1.6, stop: 0.53, wait: 22 }, // hangs by its north end
        beamB: { kind: "swing", at: [48.5, 30, 16.8], way: -1, len: 11, rest: 1.6, stop: 0.56, wait: 18 },
        tip: { kind: "tip", deg: 5, time: 3.4, wait: 2.5 }, // the floor leans
        tipB: { kind: "tip", deg: -6, time: 4, wait: 3 },
      },
      // few and big (their light: the level's lamps `burning`, by number)
      fires: [
        { at: [57.2, 18.6, 0.3], high: 2.7, wide: 1.9 },
        { at: [42.2, 31, 0.3], high: 3, wide: 2.1 },
        { at: [68.4, 39.2, 9.2], high: 2.4, wide: 1.7 },
      ],
      steam: [
        [31.4, 19.6, 1.4, 0.3, -1],
        [6.2, 30.4, 3, 1, 0.2],
        [74.7, 20.4, 2.2, -1, 0.3],
        [47.9, 11.9, 10.6, 0, 1],
        [74.7, 30.4, 1.2, -1, -0.4],
        [40, 24.6, 1.6, 1, 0.2],
      ], // x, y, height, which way it blows
      loose: { x: [26, 31], y: [8, 11], to: 4.5, near: 6, time: 0.75, wait: 25 }, // a piece of the north gallery comes down a floor
      bridge: { near: 5, time: 1.5 }, // it falls before you as you come up to it, or behind you once you are over
      bulkhead: [
        [60, 41],
        [60, 42],
      ], // a door in the pump way, shut once the great door's leaf is up
      cries: [
        "Leave it! Leave it, just go!",
        "Is that the reactor? That's not how she sounds.",
        "Take my hand. The other one. Good.",
        "Bay four's gone dark!",
        "Shut that door behind you!",
        "Has anyone seen my brother?",
        "Down the stairs, slowly! Slowly!",
      ],
    },
    loose: {
      // the Concord hangs far off in the hangar's mouth, the fleet's old hulls between
      world: {
        fleet: { seed: 7, clear: 150, far: 520, calm: true, reach: 1100, minPx: 12, spread: 900, haze: 3200 },
        concord: { at: { x: 5200, y: 620, z: 560 }, radius: 250, glow: 0.3 },
      },
      // the battle: `calm` pairs of boats at first, all of them once it is bad. at: cells from the hangar (x out of its mouth, y south, z up)
      war: {
        calm: 3,
        dogs: [
          { of: ["raider", "patrol"], at: [150, 26, 22], r: [40, 60, 14], w: 0.5, ph: 0 },
          { of: ["patrol", "raider2"], at: [230, -20, 44], r: [60, 90, 22], w: 0.42, ph: 2.1 },
          { of: ["raider2", "patrol"], at: [190, 60, 8], r: [50, 70, 16], w: 0.46, ph: 4 },
          { of: ["patrol", "raider"], at: [96, 16, 16], r: [22, 46, 10], w: 0.7, ph: 1.2 },
          { of: ["raider", "patrol"], at: [120, -6, 34], r: [30, 60, 12], w: 0.62, ph: 3.3 },
          { of: ["raider2", "patrol"], at: [80, 24, 9], r: [14, 50, 6], w: 0.8, ph: 5.1 },
          { of: ["patrol", "raider"], at: [170, 40, 52], r: [60, 60, 18], w: 0.5, ph: 0.8 },
        ],
        // the big ones: which side (raider: theirs, patrol: the Concord's), from how bad a battle on, how it lies (degrees) and creeps
        big: [
          { ship: "hulkA", side: "patrol", from: 0, at: [640, -70, 60], v: [-1.2, 0.8], yaw: 70, dark: -0.5 },
          { ship: "hulkC", side: "raider", from: 0, at: [520, 230, -10], v: [0.6, -0.8], yaw: 150, dark: -0.3 },
          { ship: "hulkB", side: "patrol", from: 0.5, at: [330, 20, 74], v: [-3.4, 1.6, -0.6], yaw: 200, dark: -0.7 },
          { ship: "hulkA", side: "patrol", from: 0.6, at: [420, 150, 30], v: [-4, -0.6], yaw: 165, dark: -0.6 },
          { ship: "hulkC", side: "raider", from: 0.6, at: [250, -66, 6], v: [0.4, 1.2], yaw: 82, dark: -0.4 },
        ],
        gun: [0.5, 1.6], // seconds between two salvos of theirs, and between two bursts
        boom: [0.9, 2.8],
        bolt: { raider: { c: 19, speed: 300, len: 16, wide: 0.5 }, patrol: { c: 28, speed: 340, len: 18, wide: 0.45 } },
      },
      // you at the hatch, and what follows, in seconds from your hand on it (js/18zh-adrift.js); places are the hall's own (HANGAR), in cells
      hatch: { n: "Their launch", a: "open the hatch" },
      box: [17.7, 12.95, 2.2], // where you set the package down for that
      speaker: [
        [1.4, "Magazine two is burning. Everyone off the hull. Everyone."],
        [6.9, "Hold on to something. Hold on."],
      ],
      hit: 4.2, // the big one out there takes it
      blasts: [
        [8.4, 0.35, 1], // when, how hard, and which row of lamps goes out with it (seed)
        [10.1, 0.55, 2],
        [11.4, 0.75, 4],
      ],
      throw: {
        at: 12.6,
        over: 1.9,
        hurt: 12,
        to: [14.3, 15.6],
        // [part of the way, how high your eyes are over the floor, turned over (degrees), up or down]
        path: [[0, 0.75, 0, 0], [0.3, 1.35, 24, 12], [0.62, 1.1, 48, -10], [0.8, 0.2, 62, -8], [0.93, 0.24, 40, 0], [1, 0.3, 12, 0]], // prettier-ignore
      },
      boat: { at: 12.9, out: 4.4 }, // the launch tears off, and is through the mouth so many seconds later
      weak: 14.6, // the curtain begins to fail
      post: 2, // the post everyone gets to (HANGAR.posts)
      strap: { n: "The strap on the post", a: ["pull it loose", "pull it round you", "hook it shut"], hint: [15.4, "The posts have straps.<br><small>The curtain in the mouth is failing</small>"], done: "It holds. Both your hands are free.", late: "No time. You have the post with one hand." }, // prettier-ignore
      wall: 24, // the bulkhead you came in by is torn away
      stand: [12.05, 16.5],
      close: [12.14, 16.78], // and with his hand in yours // where the wind presses you against the post
      wind: 1.5, // how long it takes you there if you are not strapped to it
      choice: { from: 26.6, to: 33.6, man: "Take his hand", box: "Grab the package", both: "Both of them are slipping.", one: "One hand has the post. One is free." }, // prettier-ignore
      still: 35.5, // the air is gone, and the sound with it
      last: 45, // the last big blast in what slides away
      fade: [54, 57.5],
      // what is left of their ship: how big (cells), how it goes ([start, first speed, then more * t^pow]), how it turns (radians), when its lamps go
      // out (from, over), and where it burns: [x, y, z, from when, how big]
      rest: {
        long: 330,
        wide: 46,
        high: 34,
        start: 7,
        first: 1.6,
        more: 0.42,
        pow: 1.95,
        side: 0.12,
        sink: -0.35,
        turn: 0.0062,
        nod: 0.0016,
        roll: 0.004,
        dark: [6, 26],
        fires: [
          [-3, -14, -4, 0, 5],
          [-6, 22, 9, 0, 7],
          [-60, 40, 6, 3, 9],
          [-150, -10, 20, 6, 12],
          [-120, 44, -6, 21, 26],
          [-200, 0, 22, 21.4, 22],
        ],
      },
    },
    // adrift (js/18zi-stranded.js): each thing there: where, what it is called, what E does, where your hand goes (`hand`, `high`) and what you find
    adrift: {
      wake: { over: 5.2, path: [[0, 0.14, 38], [1.8, 0.15, 32], [3, 0.24, 14], [4.2, 0.3, -6], [5.2, 0.3, 0]], say: "Six hours, your suit says.<br><small>Air for the seventh</small>" }, // prettier-ignore
      knock: "Three knocks, through the plates under your feet. Then three more.",
      bottle: {
        at: [22.4, 27.1],
        n: "A suit bottle",
        a: "take it",
        high: 0.55,
        say: "Two thirds full. Enough for a room, for a day or two.",
      },
      kit: { at: [19.7, 27.1], n: "A box with a red lid", a: "open it", high: 0.5, say: "Two stims, and somebody's comb." },
      door: { at: [13.5, 14.6], n: "The door that still shuts", a: "knock back" },
      valve: {
        at: [11.4, 12.2],
        hand: [11.2, 12.2],
        n: "The room's air valve",
        a: "empty the bottle into it",
        high: 0.5,
        say: "The room fills. You can hear again.",
      },
      crank: {
        at: [13.5, 10.4],
        hand: [13.5, 10.3],
        axle: [13.5, 10.34, 1.5],
        n: "A lamp with a crank",
        a: "wind it",
        high: 0.5,
      },
      box: {
        at: [14.6, 10.3],
        n: "The shelf under the lamp",
        a: "put the package down",
        high: 0.62,
        say: "It blinks at the lamp. The lamp blinks back.",
      },
      glove: {
        at: [18.6, 21.6],
        n: "Something caught on the torn edge",
        a: "look at it",
        say: "A glove. His. The fingers are still closed round a piece of the rail.",
      },
      // the nearest hull (its seed in the level's `wrecks`; end: how far along it, 1 or -1 its very ends): a light blinks at its bow, and a rope hangs off it. Look at it for `look` seconds and the quest goes on;
      // the compass points there on its own after `hint` seconds
      hook: {
        hull: 5,
        end: 0.75,
        out: 30,
        look: 0.8,
        near: 0.09,
        hint: 25,
        rope: 34,
        hang: [0.1, 0.75, -0.6],
        say: "A light. And under it a rope, tied by someone, hanging out into the dark.",
      },
      lost: [310, 64, 30], // where the package blinks if you let it go
      band: { way: 0.62, up: 0.16, wide: 0.42, high: 0.016, lean: 0.1, n: 420 }, // the lights you came from
      // what they say in your ear as you look out over it all
      out: {
        trust: [["Wen", "You see it? We called it the Quiet. We'd drag dead ships past here, and never stop."], ["Wen", "Come back in when you're cold. I'll keep the lamp going."]], // prettier-ignore
        deal: [["Wen", "That's the Quiet. Nobody comes here. Half the lamp, half the air. We said."]],
        force: [["Wen", "Look at it well. There's nobody out there to point your voice at."]],
        man: "I have paid for a great many maps, runner. This place is on none of them.",
      },
    },
  };

  // the fight you lose: raiders with no lane lights (the opening's arrowheads), fast and hard-hitting, waves without end off their ship
  addShipFight({
    id: "ambush",
    name: "No lane lights",
    delay: AMBUSH_DATA.flight.delay,
    lane: AMBUSH_DATA.flight.lane,
    big: AMBUSH_DATA.flight.big,
    shed: AMBUSH_DATA.flight.shed,
    hull: AMBUSH_DATA.flight.hull,
    plates: AMBUSH_DATA.flight.plates,
    mercy: AMBUSH_DATA.flight.mercy,
    patches: AMBUSH_DATA.flight.patches,
    ships: [
      // (all of them come off their big ship: `from`, a place on it; the first two go past you, one on each side)
      { type: "cutter", model: "raider", from: [34, -9, 3], pass: -1, skill: 0.85 },
      { type: "cutter", model: "raider2", from: [30, 11, 3], pass: 1, skill: 0.85 },
      { type: "lancer", model: "cutter", from: [-6, 0, 14], after: 14 },
      { type: "dart", model: "raider", from: [8, 15, 4], after: 20 },
      { type: "dart", model: "raider2", from: [8, -15, 4], after: 20 },
    ],
    // each time all are down, the next wave comes out of the dark (js/18z-ambush.js)
    waves: [
      [
        { type: "cutter", model: "raider", from: [30, -12, 4], skill: 0.9 },
        { type: "cutter", model: "raider2", from: [30, 12, 4], skill: 0.9 },
        { type: "reaver", from: [-8, 0, 14] },
      ],
      [
        { type: "warden", from: [-8, 0, 16] },
        { type: "dart", model: "raider", from: [14, 14, 4] },
        { type: "dart", model: "raider2", from: [14, -14, 4] },
      ],
    ],
  });

  // the crew at work on their open deck (level their-deck): the first two are the pair that goes over to your ship
  const E = 0,
    S = Math.PI / 2,
    Wd = Math.PI,
    N = -Math.PI / 2;
  AMBUSH_DATA.cross.crew = [
    boarder("Relief", 32.4, 27.2, Wd, 1, { duties: [{ x: 32.4, y: 27.2, fa: Wd, kind: "post", t: [60, 90] }] }),
    boarder("Relief", 33.6, 28.4, Wd, 0, { duties: [{ x: 33.6, y: 28.4, fa: -2.6, kind: "post", t: [60, 90] }] }),
    // two who cut up what is left of your ship's wing (`cross.cuts`), out where you see their torches from your hatch; one who kneels at the beams she stands on, then looks at her nose
    boarder("Cutter", 19.3, 12.64, S, 2, { duties: [{ x: 19.3, y: 12.64, fa: S, kind: "console", t: [60, 90] }] }),
    boarder("Cutter", 17.34, 12.64, S, 3, { duties: [{ x: 17.34, y: 12.64, fa: S, kind: "console", t: [60, 90] }] }),
    boarder("Rigger", 27.65, 31.5, Wd, 1, {
      duties: [
        { x: 27.65, y: 31.5, fa: Wd, kind: "rest", t: [22, 30] },
        { x: 35.6, y: 26.4, fa: Wd, kind: "inspect", t: [22, 30] },
      ],
    }),
    // a pair that talks by the containers, one who walks the crates up and down
    boarder("Hauler", 40.2, 36.4, E, 1, { duties: ["talk:crates:0"] }),
    boarder("Hauler", 41.6, 36.4, Wd, 3, { duties: ["talk:crates:1"] }),
    // at the gate in the first wall: the deck boss and two hands; one who loads crates by its dark flank; one on watch between the walls
    boarder("Deck boss", 51.2, 30.1, Wd, 0, { heavy: true, voice: "radio", rank: 0.8, temper: "steady", duties: [{ x: 51.2, y: 30.1, fa: Wd, kind: "post", t: [60, 90] }] }), // prettier-ignore
    boarder("Gate hand", 51.3, 28.3, Wd, 1, { duties: [{ x: 51.3, y: 28.3, fa: 2.7, kind: "post", t: [60, 90] }] }),
    boarder("Gate hand", 50.7, 32.2, Wd, 3, { duties: [{ x: 50.7, y: 32.2, fa: 3.5, kind: "watch", t: [60, 90] }] }),
    boarder("Loader", 47.4, 41.7, E, 3, {
      duties: [
        { x: 48.4, y: 41.9, fa: Wd, kind: "inspect", t: [8, 10] },
        { x: 48.2, y: 47.6, fa: S, kind: "inspect", t: [7, 9] },
      ],
    }),
    boarder("Lookout", 72, 22.9, S, 0, { duties: [{ x: 72, y: 22.9, fa: S, kind: "watch", t: [60, 90] }] }),
    // stacking crates behind the second wall: they man its barricade when the patrol comes (the posts: content/walls.js)
    ...[
      [91.5, 29, 0],
      [92.4, 32.6, 1],
      [94.5, 30, 2],
      [91.2, 26.4, 3],
      [95, 34, 1],
    ].map(
      ([x, y, look], i) =>
      boarder("Barricade", x, y, Wd, look, { holds: true, carry: i === 1 ? [["stim", 1]] : [], duties: [{ x, y, fa: (i * 2.4) % 6, kind: "inspect", t: [60, 90] }] }), // prettier-ignore
    ),
    boarder("Heavy", 108.4, 27.6, Wd, 3, { heavy: true, temper: "steady", duties: [{ x: 108.4, y: 27.6, fa: Wd, kind: "post", t: [60, 90] }] }), // prettier-ignore
  ];

  // Runner Seven after the boarding: red emergency light, the helm shot to pieces, and the four they left aboard to strip her,
  // each where the boarding scene (ambush-blast) leaves them. Her lock takes you out onto the hull, where she hangs off their ship
  const R = LEVELS.runner;
  addLevel({
    ...R,
    id: "runner-boarded",
    name: "Runner Seven, boarded",
    cabin: null, // the helm is dead, and there's no sleeping now
    view: null,
    yard: runnerYard({ torn: true }), // outside her glass: the plates they tore open
    bridge: { seat: [22.75, 6.5], cr: 0.3, caught: AMBUSH_DATA.flight.big }, // she lies on their deck: you see it through her glass (17p, 17s)
    // the shot went into her nose: the console is burst open, the seat bent back, the glass starred, one plate of the
    // ceiling is down; the desk's chair went aft with everything else that was loose
    props: [
      ...R.props.filter(
        p =>
          !["binS", "flightdash", "pilotseat", "sillMed"].includes(p[0]) &&
          !(p[0] === "chairS" && p[1] > 17) &&
          !(p[1] === 22.52 && p[2] > 7),
      ),
      ["sillMed", 22.52, 7.775, -Math.PI / 2], // (the first of the south lockers is gone: the head of the stair is wide enough to come up in a hurry)
      ["dashBurst", 23.72, 6.5, Math.PI],
      ["seatTorn", 22.8, 6.45, 0.25],
      ["plateDown", 22.55, 6.16, 0], // with the seat it hides whoever is crouched up by the glass from the stair and the rail
      ["glassStar", 23.96, 6.5, Math.PI, 0.36],
      ["floorClutter", 22.6, 5.75, 0.7],
      ["pipeRiser", 21.4, 7.84, Math.PI], // the steam pipe at the head of the stair
      ["toolTray", 23.1, 7.74, Math.PI, 0.36],
    ],
    propScale: { ...R.propScale, dashBurst: 0.7, seatTorn: 0.55, pipeRiser: 0.6, toolTray: 0.5 },
    // every fitting is dead (a dark, dusty lens: no white panel glaring in the dark); the boarding scene's emergency light pools red at each
    // of them (STAGE.red: its strength and reach), a few dim pools, and the rest of the ship falls to dark. After the scene the pools stay
    lamps: [
      ...R.lamps.filter(l => l.fl !== "glass").map(l => ({ ...l, dead: true })),
      { x: 21.6, y: 6.4, z: 0.95, r: 1.7, i: 0.25, c: [255, 50, 40], hang: true, dead: true },
      { x: 18.4, y: 5.9, z: 1.6, r: 2.5, i: 0.5, c: [255, 50, 40], hang: true, dead: true },
      { x: 14, y: 6.5, z: 2.4, r: 2.6, i: 0.4, c: [255, 50, 40], hang: true, dead: true },
      { x: 9.5, y: 6.5, z: 1.8, r: 2.4, i: 0.35, c: [255, 50, 40], hang: true, dead: true },
      { x: 23.9, y: 6.4, z: 0.9, r: 1.9, i: 0.5, c: [190, 210, 255], cone: false, hang: true, fl: "glass" }, // their searchlights, in through the glass
    ],
    setups: [
      {
        name: "Runner Seven, boarded",
        foes: [
          // the four who stay, each where he is as the man is carried out, and how he goes through the ship from there: from the back to the front, one after
          // the other, the first up your stair some 40 s later. `in`: when he steps in through the hatch (seconds of the scene ambush-blast) and what he does until then
          boarder("Hask", 9.3, 6.5, Math.PI, 0, {
            in: { t: 10.9, duties: [{ x: 9.3, y: 6.5, fa: Math.PI, kind: "console", t: [99, 99] }] },
            duties: [
              { x: 9.3, y: 6.5, fa: Math.PI, kind: "console", t: [9, 10], say: ["Drive's dead. The coils are good."] },
              {
                x: 14.4,
                y: 5.6,
                fa: -Math.PI / 2,
                kind: "inspect",
                t: [8, 9],
                say: ["Lockers. Boots, somebody's size.", "Mine?"],
              },
              { x: 17.6, y: 5.7, fa: 0, kind: "inspect", t: [5, 6] },
              { x: 21.5, y: 6.6, fa: 2.7, kind: "post", t: [16, 19], say: ["Nobody up here. Cold, and a broken chair."] },
              { x: 15.4, y: 6.5, fa: Math.PI, kind: "post", t: [8, 12] },
            ],
          }),
          boarder("Dov", 14.9, 5.6, -Math.PI / 2, 1, {
            in: { t: 13, duties: [{ x: 14.9, y: 5.6, fa: -Math.PI / 2, kind: "inspect", t: [99, 99] }] },
            duties: [
              {
                x: 13,
                y: 5.6,
                fa: -Math.PI / 2,
                kind: "console",
                t: [13, 14],
                say: ["The kettle's still warm.", "Take it. Take the cups."],
              },
              {
                x: 15.6,
                y: 5.6,
                fa: -Math.PI / 2,
                kind: "inspect",
                t: [16, 18],
                say: ["A blanket. A good one.", "You had the last blanket."],
              },
              { x: 12.6, y: 7.2, fa: Math.PI / 2, kind: "inspect", t: [16, 18] },
              {
                x: 22.4,
                y: 7.2,
                fa: 0,
                kind: "inspect",
                t: [14, 18],
                say: ["They sat here and flew it through all that. Alone."],
              },
            ],
            carry: [["stim", 1]],
          }),
          boarder("Reck", 12.4, 7.3, Math.PI / 2, 2, {
            temper: "reckless",
            in: { t: 19, duties: [{ x: 12.4, y: 7.3, fa: Math.PI / 2, kind: "inspect", t: [99, 99] }] },
            duties: [
              {
                x: 12.4,
                y: 7.3,
                fa: Math.PI / 2,
                kind: "inspect",
                t: [22, 24],
                say: ["Ration bricks. Two boxes.", "Leave one. ...No. Take both."],
              },
              { x: 14.6, y: 7.3, fa: Math.PI / 2, kind: "inspect", t: [20, 22] },
              { x: 9.6, y: 5.8, fa: Math.PI, kind: "console", t: [14, 16] },
              { x: 17.6, y: 5.7, fa: 0, kind: "inspect", t: [14, 16], say: ["Charts. All the lanes, by hand."] },
              { x: 21.6, y: 6.15, fa: -Math.PI / 2, kind: "inspect", t: [12, 16] },
            ],
            carry: [["decoy", 2]],
          }),
          boarder("Old Sall", 11.7, 6.1, 0, 3, {
            temper: "steady",
            in: { t: 40, duties: [] },
            duties: [
              { x: 11.7, y: 6.1, fa: 0, kind: "post", t: [50, 60], say: ["Four of us, one small hull. Be quick."] },
              { x: 15.6, y: 6.4, fa: 0, kind: "watch", t: [20, 30] },
            ],
            carry: [
              ["vest", 1],
              ["seal", 1],
              ["stim", 1],
            ],
          }),
        ],
      },
    ],
    spawn: [22.05, 6.3, Math.PI],
    chests: [],
    rails: [[21, 5, 7, RUNNER_GEO.up + 0.36]], // the bridge's edge
    grade: 1,
    grime: [...R.grime, { k: "scorch", at: [22.9, 6.5], s: 1.5 }, { k: "scorch", at: [21.7, 6.8], s: 0.7 }],
    fx: [...R.fx, { k: "short", x: 23.3, y: 6.7, z: 0.36, dir: [-0.6, 0.2, 0.7], every: [1.6, 5] }],
    life: "runner-boarded", // the blast and the taking, played round you (content/life/ambush.js)
  });

  // Runner Seven at her berth, the way the intro hands over: you come in by the lock with him, he walks up to the bridge with
  // you (life scene ambush-aboard), and the helm casts off (js/18z-ambush.js)
  addLevel({
    ...R,
    id: "runner-launch",
    name: "Runner Seven",
    cabin: null,
    view: null,
    bridge: { seat: [22.75, 6.5], cr: 0.3 }, // her glass shows the real world outside, and you fly her from this seat (js/17p-bridge.js)
    airlock: null, // (no stepping out of the lock into a berth)
    // the console's glow is dark until you wake her; light from outside falls in through the glass (17p: `helm`, `glass`)
    lamps: [...R.lamps.map(l => (l.console ? { ...l, fl: "helm" } : l))],
    spawn: [11.5, 5.6, Math.PI / 2],
    life: "runner-launch",
  });
})();
