// ===== skills as data: five stats and their skill trees (the system that uses them: js/15b-skills.js) =====
// Design: the "Drift skill trees" doc. STATS are five numbers from 0 to 10 (Body, Endurance, Reflex, Nerve, Focus); each
// point gives a passive buff through stat modifiers (05b): { key: { add } } adds add × points, { key: { mul } } multiplies
// by 1 + mul × points (a negative mul lowers it); "every: n" only counts every nth point.
// TREES: each stat has one main tree (main: true, 6–8 perks, a signature perk at the top). A tree is a real tree,
// like an upside-down family tree: one root perk at the top (the starting perk), and
// each perk names the perk above it (up). How deep a perk sits (its tier: the root is tier 0) decides how high the
// tree's stat must be to learn it (TIER_NEED); a signature perk (sig: true) always needs the top tier. There are no
// bridge trees. A tree has d (what it is for, in words). A perk: id, n (name), d (what one rank does), max
// ranks, up (the perk above it), per (mods per rank), and optionally stages (what each rank adds, in words), guns (only
// works while you hold one of those gun types) and when (a moment it only works in: still, firing, slow (slow motion),
// low (under a third of your health), moving (mid-dodge, slide or jump), light (in no chest armour or light chest
// armour)), and act (an ability, js/15c-abilities.js and the tree files 15e–15i). Perks give you something new to do,
// not bigger numbers; a few rare ones carry a number.
// Points: one stat point and one perk point a level (LEVELUP). While testing (LEVELUP.free) points never run out.
const LEVELUP = { statStart: 0, perkStart: 0, statPer: 1, perkPer: 1, max: 30, free: true, xp: lv => 100 + 60 * (lv - 1) };
// you start as a courier with no training. These mods always apply (source "start"); perks earn them back.
// Moves: no dodge, no slide, no wall jumps, no air dodge, no takedowns (perks add them); killcams only come with a perk.
// Handling: slow to aim, more kick and spread, slow reloads. Full health (100).
const START = {
  dodges: { add: -1 }, // dodge locked: Dodge gives it
  slides: { add: -1 }, // slide locked: Slide gives it
  wallJumps: { add: -3 }, // 3 → 0: Wall jump (+2), Hull kicker (+1)
  airDodges: { add: -1 }, // 1 → 0: Wall jump, Light touch
  takedowns: { add: -1 }, // takedowns locked: Takedowns gives them
  aimSpeed: { mul: 0.55 }, // raising the sights takes almost twice as long
  recoil: { mul: 1.5 }, // half again the kick
  spread: { mul: 1.4 }, // shots wander more
  reload: { mul: 1.4 }, // reloads take 40% longer
};
// what each kind of kill is worth
const XP_FOR = { shot: 25, strike: 30, takedown: 40, killcam: 10 };
// the stat each tier needs (layers 1 to 5 of a tree: 1, 3, 5, 7 and 10 points)
const TIER_NEED = [1, 3, 5, 7, 10];

const STATS = [
  {
    id: "body",
    n: "Body",
    d: "Strength and size. A point: 10% more health and 10% more you can carry. Your Body moves grow with it: you hold a human shield 5% longer and rammed guards stay down 5% longer.",
    per: { maxHp: { mul: 0.1 }, carry: { mul: 0.1 }, shieldHold: { mul: 0.05 }, ramDown: { mul: 0.05 } },
  },
  {
    id: "end",
    n: "Endurance",
    d: "Taking punishment and lasting. A point: 10% more stamina and 3% less damage, on top of armour. Your Endurance moves grow with it: a bandage heals 5% more and sprinting on reserve costs 5% less health.",
    per: { stamina: { mul: 0.1 }, dmgTaken: { mul: -0.03 }, patchHeal: { mul: 0.05 }, reserveCost: { mul: -0.05 } },
  },
  {
    id: "ref",
    n: "Reflex",
    d: "Quick hands and feet. A point: run 3% faster, reload and switch guns 5% faster. Your Reflex moves grow with it: the dodge is ready 6% sooner, and you run on a wall and hang on one 5% longer.",
    per: {
      walk: { mul: 0.03 },
      run: { mul: 0.03 },
      reload: { mul: -0.05 },
      swap: { mul: -0.05 },
      dodgeCd: { mul: -0.06 },
      wallRunLen: { mul: 0.05 },
      wallHold: { mul: 0.05 },
    },
  },
  {
    id: "nrv",
    n: "Nerve",
    d: "Keeping cool. A point: 6% harder to spot in the dark, 5% quieter, and talking and bargaining land 5% more often. Your Nerve moves grow with it: guards fooled by an untraceable shot search the wrong place 8% longer.",
    per: {
      darkSpot: { mul: -0.06 },
      stepNoise: { mul: -0.05 },
      persuade: { add: 5 },
      speech: { add: 1, every: 2 },
      traceLen: { mul: 0.08 },
    },
  },
  {
    id: "foc",
    n: "Focus",
    d: "A calm eye. A point: 3% more critical hit chance and crits 10% harder. Your Focus moves grow with it: tagging a whole room is ready 4% sooner. Later: flying a ship.",
    per: { critCh: { add: 0.03 }, critMul: { add: 0.1 }, tagCd: { mul: -0.04 } },
  },
];

const TOUGH = ["scatter", "cannon"]; // shotguns and the hand cannon
const TREES = [
  {
    id: "jugg",
    n: "Juggernaut",
    stats: ["body"],
    main: true,
    look: { hue: 26 },
    d: "Standing in the fire and shooting back.",
    k: [
      {
        id: "lean",
        n: "Lean",
        act: "lean",
        max: 1,
        per: {},
        d: "Lean out of cover (Z/X). While you lean from cover you get extra armour on top of Endurance and your gear.",
      },
      {
        id: "killcam",
        n: "Killcam",
        up: "lean",
        act: "killstreak",
        max: 1,
        per: {},
        d: "Six kills inside a minute earn a killcam: for a second, rounds go straight through you so you can keep shooting.",
      },
      {
        id: "ram",
        n: "Battering ram",
        up: "lean",
        act: "charge",
        max: 2,
        per: {},
        d: "Run into a guard and it falls over (special enemies stay up). You also run straight through crates and cover, never through explosives or pillars.",
        stages: ["Knocks guards down and breaks crates and cover.", "Down for longer, flung further, and it hurts."],
      },
      {
        id: "shield",
        n: "Human shield",
        up: "ram",
        act: "humanshield",
        max: 1,
        per: {},
        d: "Grab a guard in a fight and hold it in front of you as a shield.",
      },
      {
        id: "heavyfast",
        n: "Heavy but quick",
        up: "lean",
        guns: ["heavy"],
        act: "heavyfast",
        max: 1,
        per: {},
        d: "Heavy guns no longer slow you down: turn and move freely and sweep a room.",
      },
      {
        id: "walkload",
        n: "Walking reload",
        up: "heavyfast",
        guns: ["heavy"],
        act: "walkload",
        max: 1,
        per: {},
        d: "Reload heavy guns while you keep walking.",
      },
      {
        id: "intimidate",
        n: "Intimidation",
        up: "killcam",
        act: "intimidate",
        max: 1,
        per: {},
        d: "Drop a few quickly and guards nearby panic: they pull back or shoot wild.",
      },
      {
        id: "killchain",
        n: "Killcam chain",
        up: "intimidate",
        sig: true,
        act: "killstreak",
        max: 1,
        per: {},
        d: "Killcams come far more often, about every two kills, so you can chain them.",
      },
    ],
  },
  {
    id: "acro",
    n: "Acrobatics",
    stats: ["ref"],
    main: true,
    look: { hue: 12 },
    d: "Moving as a weapon: dodging, over walls and past enemies.",
    k: [
      {
        id: "bullet",
        n: "Dodge",
        act: "dodge",
        max: 1,
        per: { dodges: { add: 1 }, dodgeCd: { mul: 2 } },
        d: "You can dodge (double-tap a direction). It carries you partly through gunfire, enough to rush a room, but it has a hefty cooldown (shorter with every point of Reflex) and doesn't slow time.",
      },
      {
        id: "slide",
        n: "Slide",
        up: "bullet",
        max: 1,
        per: { slides: { add: 1 } },
        d: "You can slide (crouch while sprinting).",
      },
      {
        id: "slideshot",
        n: "Slide shot",
        up: "slide",
        max: 1,
        per: { slideAim: { add: 1 } },
        d: "Shoot while sliding as accurately as standing still.",
      },
      {
        id: "quickhands",
        n: "Dodge reload",
        up: "bullet",
        act: "dodgereload",
        max: 1,
        per: {},
        d: "Dodge (or slide) while reloading and the reload is done.",
      },
      {
        id: "dancer",
        n: "Wall jump",
        up: "bullet",
        max: 1,
        per: { wallJumps: { add: 2 }, airDodges: { add: 1 } },
        d: "Kick off walls: two wall jumps and a dodge in the air.",
      },
      {
        id: "wallgrab",
        n: "Wall grab",
        up: "dancer",
        act: "wallgrab",
        max: 1,
        per: {},
        d: "Jump at a wall, pushing into it, and hold on: hang there a few seconds before you slip down. Jump to kick off, crouch to drop.",
      },
      {
        id: "wallrun",
        n: "Wall run",
        up: "wallgrab",
        act: "wallrun",
        max: 1,
        per: {},
        d: "Sprint along a wall in mid-air and you run on it for a moment, then drop or jump off.",
      },
      {
        id: "timeslip",
        n: "Perfect dodge",
        up: "wallrun",
        sig: true,
        act: "timeslip",
        max: 1,
        per: {},
        d: "Dodges, slides and wall runs give you a few i-frames. Time one just as a round arrives and time slows: a little less for you than for them, enough for a few kills. Your moves also chain: a slide or a wall run makes the dodge ready at once, and a dodge readies the slide and the wall run again.",
      },
    ],
  },
  {
    id: "infil",
    n: "Infiltration",
    stats: ["nrv"],
    main: true,
    look: { hue: -8 },
    d: "Get in unseen, take them out quietly, and vanish.",
    k: [
      {
        id: "takedown",
        n: "Takedowns",
        act: "takedown",
        max: 1,
        per: { takedowns: { add: 1 } },
        d: "Choke an unaware enemy from behind. It takes a few seconds of struggle, so others can see you, and it doesn't work on heavies yet.",
      },
      {
        id: "crouchrun",
        n: "Crouch run",
        up: "takedown",
        act: "crouchrun",
        max: 1,
        per: { crouchRun: { add: 0.65 } }, // a crouch run's speed, as a share of a full sprint
        d: "Sprint while crouched: faster than a crouch walk, and only heard close by.",
      },
      {
        id: "rungrab",
        n: "Running grab",
        up: "crouchrun",
        act: "rungrab",
        max: 1,
        per: {},
        d: "While crouch running, E throws a body over your shoulder and you carry it off without stopping.",
      },
      {
        id: "unseen",
        n: "Untraceable",
        up: "takedown",
        act: "unseen",
        max: 1,
        per: {},
        d: "A long shot doesn't give away where you are: guards search the wrong place.",
      },
      {
        id: "smoke",
        n: "Smoke screen",
        up: "unseen",
        act: "smoke",
        max: 1,
        per: {},
        d: "Crouched in smoke (B throws a smoke bomb; broken barrels pour it), guards may lose you. Only if nobody sees you go in, and you must leave crouched and out of sight. Thermal sights and helmets aren't fooled.",
      },
      {
        id: "quicktake",
        n: "Quick takedown",
        up: "rungrab",
        act: "quicktake",
        max: 1,
        per: { takedowns: { add: 1 } },
        d: "Takedowns land at once, silently, with no struggle, and work on heavies too.",
      },
      {
        id: "vanish",
        n: "Vanish",
        up: "quicktake",
        sig: true,
        act: "vanish",
        max: 1,
        per: {},
        d: "After a takedown you're invisible for a few seconds, so you can chain takedowns.",
      },
    ],
  },
  {
    id: "eye",
    n: "Sharp eye",
    stats: ["foc"],
    main: true,
    look: { hue: 0 },
    d: "See everything, and hit what others can't see.",
    k: [
      { id: "tag", n: "Tag", act: "tag", max: 1, per: {}, d: "Mark an enemy. You see tagged enemies through walls and cover." },
      {
        id: "bulletdrop",
        n: "See bullet drop",
        up: "tag",
        act: "bulletdrop",
        max: 1,
        per: {},
        d: "Your sights show where a round really lands at range.",
      },
      {
        id: "roomtag",
        n: "Tag the room",
        up: "tag",
        act: "roomtag",
        max: 2,
        per: {},
        d: "Tag every enemy in a room at once.",
        stages: ["Everyone in the room.", "Everyone in the building."],
      },
      {
        id: "sightlines",
        n: "Sight lines",
        up: "roomtag",
        act: "sightlines",
        max: 1,
        per: {},
        d: "See where tagged enemies are looking.",
      },
      {
        id: "weakspot",
        n: "Weak spots",
        up: "tag",
        act: "weakspot",
        max: 1,
        per: {},
        d: "A tagged enemy's weak spot glows instead of a marker, even through walls. Weak spots are the head and other body parts; a hit there has a 50% chance to crit.",
      },
      {
        id: "deadly",
        n: "Deadly weak spots",
        up: "weakspot",
        act: "weakspot",
        max: 1,
        per: {},
        d: "Crits on weak spots do about double damage, with a chance to kill in one shot (never heavies or elites).",
      },
      {
        id: "through",
        n: "Shoot through",
        up: "sightlines",
        sig: true,
        act: "penetrate",
        max: 1,
        per: {},
        d: "Your rounds go through surfaces, so you can hit tagged enemies behind cover.",
      },
    ],
  },
  {
    id: "tough",
    n: "Tough",
    stats: ["end"],
    main: true,
    look: { hue: -14 },
    d: "Taking hits and pushing on. Anyone can use medkits, even running; this tree gives you more.",
    k: [
      {
        id: "patch",
        n: "Patch up",
        act: "patchup",
        max: 1,
        per: {},
        d: "Bandage yourself once a minute, even mid-fight: about 10% health, much less than a medkit, and never above 60%.",
      },
      {
        id: "reserve",
        n: "On reserve",
        up: "patch",
        act: "reserve",
        max: 1,
        per: {},
        d: "Out of stamina, you can still sprint: it costs a little health instead.",
      },
      {
        id: "longbreath",
        n: "Long breath",
        up: "patch",
        max: 1,
        per: { stamina: { mul: 2 } },
        d: "Sprinting costs far less stamina, so you can chain moves.",
      },
      {
        id: "ignorepain",
        n: "Ignore pain",
        up: "longbreath",
        act: "ignorepain",
        max: 1,
        per: {},
        d: "After a minute without being hit, hits do half damage for the first 3 seconds.",
      },
      {
        id: "takelife",
        n: "Take a life",
        up: "patch",
        act: "takelife",
        max: 1,
        per: {},
        d: "A close kill gives you some health back.",
      },
      {
        id: "bloodscent",
        n: "Blood scent",
        up: "takelife",
        act: "bloodscent",
        max: 1,
        per: {},
        d: "After a close kill you take 30% less damage for 3 seconds and run a little faster.",
      },
      {
        id: "adrenaline",
        n: "Adrenaline",
        up: "bloodscent",
        act: "adrenaline",
        max: 1,
        per: {},
        d: "Drop under half health and for 10 seconds you move and reload faster and take half damage, and you jump back to 70% health. Ready again after 2 minutes.",
      },
      {
        id: "laststand",
        n: "Last breath",
        up: "adrenaline",
        sig: true,
        act: "laststand",
        max: 1,
        per: {},
        d: "Hit 0 health and you fight on for a few seconds. A kill in that time brings you back to half health. Ready again after 2 minutes.",
      },
    ],
  },
];

// test characters (testLevel, 15b): which stats to raise in turn and which trees to learn from
const PLANS = {
  none: { stats: ["body", "end", "ref", "nrv", "foc"], trees: ["jugg", "tough"] },
  runGun: { stats: ["ref", "foc", "end"], trees: ["acro", "eye"] },
  ghost: { stats: ["nrv", "foc", "ref"], trees: ["infil", "eye"] },
  gunslinger: { stats: ["nrv", "foc", "ref"], trees: ["infil", "acro"] },
  marksman: { stats: ["foc", "nrv"], trees: ["eye"] },
  rifleman: { stats: ["ref", "body", "end"], trees: ["acro", "jugg"] },
  brawler: { stats: ["body", "end"], trees: ["jugg", "tough"] },
  breacher: { stats: ["end", "body"], trees: ["tough"] },
  juggernaut: { stats: ["body", "end"], trees: ["jugg", "tough"] },
  implant: { stats: ["ref", "foc"], trees: ["acro", "eye"] },
  saboteur: { stats: ["nrv", "ref"], trees: ["infil", "eye"] },
};
