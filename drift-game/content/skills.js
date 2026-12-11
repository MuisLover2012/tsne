// ===== skills as data: five stats and their skill trees (the system that uses them: js/15b-skills.js) =====
// STATS are five numbers from 0 to 10 (Body, Endurance, Reflex, Nerve, Focus). Each point adds a little to some
// game stats (stat modifiers, 05b): { key: { add } } adds add × points, { key: { mul } } multiplies by 1 + mul × points
// (a negative mul lowers it); "every: n" only counts every nth point (an extra stim at 5 and 10).
// TREES are real trees, like an upside-down family tree: one root perk at the top, and each perk names the perk above
// it (up). Branches split and never join again. How deep a perk sits (its tier: the root is tier 0) decides how high
// the tree's stat must be to learn it (TIER_NEED). Each stat has its own tree; between every two neighbouring stats on
// the ring Body – Reflex – Nerve – Focus – Endurance – Body sits a bridge tree, whose tiers go by the average of its two
// stats. A tree has d (what it is for, in words). A perk: id, n (name), d (what one rank does), max ranks, up (the perk above it), per (mods per rank), and
// optionally branch (the name of the branch a perk right under the root starts), stages (what each rank adds, in words), guns (only works while you hold one of those gun types) and when (a moment it only works in: still,
// firing, slow (slow motion), low (under a third of your health), moving (mid-dodge, slide or jump), light (in no
// chest armour or light chest armour)), and act and mode (an ability, see below). A few more read by id in 15b:
// bullet, slide, adrenaline, hotswap. Smart guns sit in no tree yet: they will get their own approach.
// Points: one stat point and one perk point a level (LEVELUP). While testing (LEVELUP.free) points never run out.
const LEVELUP = { statStart: 0, perkStart: 0, statPer: 1, perkPer: 1, max: 30, free: true, xp: lv => 100 + 60 * (lv - 1) };
// you start from zero: a raw recruit. These mods always apply (source "start"); perks and stat points earn them back.
// Moves: no dodge, no slide, no wall jumps, no air dodge (perks below add them); killcams only come with a perk that
// gives a killcam chance. Handling: slow to aim, more kick and spread, slow reloads. Half the health (50).
const START = {
  maxHp: { add: -50 }, // 100 → 50
  dodges: { add: -1 }, // dodge locked: Bullet dodge gives it
  slides: { add: -1 }, // slide locked: Slide focus gives it
  wallJumps: { add: -3 }, // 3 → 0: Wall dancer (+2), Hull kicker (+1)
  airDodges: { add: -1 }, // 1 → 0: Wall dancer, Light touch
  aimSpeed: { mul: 0.55 }, // raising the sights takes almost twice as long
  recoil: { mul: 1.5 }, // half again the kick
  spread: { mul: 1.4 }, // shots wander more
  reload: { mul: 1.4 }, // reloads take 40% longer
};
// what each kind of kill is worth
const XP_FOR = { shot: 25, strike: 30, takedown: 40, killcam: 10 };
// the stat (or average of the two stats, for a bridge) each tier needs: the root needs nothing
const TIER_NEED = [0, 2, 4, 6, 8];

const STATS = [
  {
    id: "body",
    n: "Body",
    d: "Strength and size. A point: 5% more health, 3% less kick, 8% harder punches, 6% stronger takedowns and grip.",
    per: { maxHp: { mul: 0.05 }, recoil: { mul: -0.03 }, melee: { mul: 0.08 }, takedown: { mul: 0.06 }, grip: { mul: 0.06 } },
  },
  {
    id: "end",
    n: "Endurance",
    d: "Taking punishment and lasting. A point: 2% less damage on top of armour, 10% more stamina (sprint longer), air lasts 8% longer on a spacewalk; an extra stim at 5 and 10.",
    per: { dmgTaken: { mul: -0.02 }, stamina: { mul: 0.1 }, breath: { mul: 0.08 }, stims: { add: 1, every: 5 } },
  },
  {
    id: "ref",
    n: "Reflex",
    d: "Quick hands and feet. A point: 5% faster aiming, 2% faster walk and sprint, 3% faster reloads and dodges ready 3% sooner.",
    per: { aimSpeed: { mul: 0.05 }, walk: { mul: 0.02 }, run: { mul: 0.02 }, reload: { mul: -0.03 }, dodgeCd: { mul: -0.03 } },
  },
  {
    id: "nrv",
    n: "Nerve",
    d: "Keeping cool. A point: a fifth of a point of stealth, disguises hold 5% longer, bluffs land a little more often, takedowns 3% quicker.",
    per: {
      stealth: { add: 0.2 },
      disguise: { mul: -0.05 },
      persuade: { add: 4 },
      speech: { add: 1, every: 2 },
      takedownHold: { mul: -0.03 },
    },
  },
  {
    id: "foc",
    n: "Focus",
    d: "A calm eye. A point: 1% more critical hit chance and crits 5% harder, 2% less spread, shots 3% quieter, slow motion 6% longer.",
    per: {
      critCh: { add: 0.01 },
      critMul: { add: 0.05 },
      spread: { mul: -0.02 },
      gunNoise: { mul: -0.03 },
      focusLen: { mul: 0.06 },
    },
  },
];

const TOUGH = ["scatter", "cannon"]; // shotguns and the hand cannon: Endurance's "tough guns"
// A perk mostly gives you something new to do (an ability), not a bigger number. A perk's "per" is not like a stat's:
// { add } adds that much a rank and { mul } multiplies by that factor a rank (0.6: down to 60%; 2: doubled). Its ranks
// are stages: when "per" is a list, each rank adds its own stage's modifiers, and "stages" says in words what each rank adds. "act" names an
// ability the code runs (js/15c-abilities.js, ABILITY): mode (after a killcam you go into a mode for a while, and
// every killcam inside it keeps it going and stacks it), charge (a sprint into a guard knocks it down), knockdown
// (punches floor guards), pin (rounds make a guard flinch and hold fire), laststand (cheat death once a room),
// secondwind (run dry and get your stamina back at once), timeslip (a dodge in a fight slows the world),
// dodgereload (a dodge finishes your reload), scopeslow (hold still on the scope and the world slows), vanish (after
// a quiet kill you're hard to see for a moment). Plain % bonuses are kept for roots and a few rare cases.
// a tree may take icon: "path/to/image" for an icon shown faint behind it on the Skills screen (15b treeIconHtml)
// look: each tree's own shade of the orange (hue: degrees to turn it; 15d-skillvox)
const TREES = [
  // ---- the five stat trees
  {
    id: "body",
    n: "Body",
    stats: ["body"],
    look: { hue: 26 },
    look: { hue: 8 },
    look: { hue: 18 },
    look: { hue: -14 },
    look: { hue: 0 },
    d: "Raw strength: heavy machine guns, fists and takedowns, and carrying more.",
    k: [
      {
        id: "charge",
        n: "Shoulder charge",
        act: "charge",
        max: 2,
        per: {},
        d: "Sprint into a guard to knock it off its feet.",
        stages: ["Knocks a guard down for a moment.", "Down for longer, flung further, and it hurts."],
      },
      // heavy weapons
      {
        id: "hvdrill",
        branch: "Machine guns",
        n: "Heavy handling",
        up: "charge",
        guns: ["heavy"],
        max: 3,
        d: "Machine guns become easy to handle.",
        stages: ["Kick cut by a third.", "Reloads a third faster.", "Spins up at once."],
        per: [{ recoil: { mul: 0.67 } }, { reload: { mul: 0.67 } }, { spinUp: { mul: 0.05 } }],
      },
      {
        id: "showstop",
        n: "Showstopper",
        up: "hvdrill",
        guns: ["heavy"],
        max: 2,
        per: { killcamChance: { add: 0.25 } },
        d: "Kills with a machine gun earn a killcam far more often.",
        stages: ["A killcam on one kill in four, besides the usual ones.", "One in two."],
      },
      {
        id: "rampage",
        n: "Rampage",
        up: "showstop",
        act: "mode",
        max: 2,
        per: {},
        mode: {
          n: "Rage",
          len: 6,
          lenPer: 3,
          stack: 3,
          mods: { freeShot: { add: 1 }, dmgTaken: { mul: 0.75 }, flinch: { mul: 0 } },
        },
        d: "After a killcam you fly into a rage: your magazine never empties, hits barely move you and you take a quarter less. Another killcam inside it keeps it going and stacks it.",
        stages: ["Rage for 6 s.", "Rage for 9 s."],
      },
      // melee and takedowns
      {
        id: "knock",
        branch: "Melee and takedowns",
        n: "Bone breaker",
        up: "charge",
        act: "knockdown",
        max: 2,
        per: {},
        d: "Your punches knock guards off their feet.",
        stages: ["Down for a second.", "Down for two, flung back."],
      },
      {
        id: "grip",
        n: "Iron grip",
        up: "knock",
        max: 2,
        per: [{ takedownHold: { mul: 0.6 } }, { grip: { mul: 1.6 } }],
        d: "Takedowns that land fast, and struggles you win.",
        stages: ["Takedowns take less than half the time.", "Heavies can barely fight your grip."],
      },
      {
        id: "menace",
        n: "Menace",
        up: "grip",
        max: 1,
        per: { intimidate: { add: 1 } },
        d: "Threats work: talk people down, or scare them off, where words alone wouldn't.",
      },
      // carrying
      {
        id: "mule",
        branch: "Carrying",
        n: "Pack mule",
        up: "charge",
        max: 1,
        per: { dragSpeed: { mul: 2 } },
        d: "Carry a body at nearly full walking speed.",
      },
      {
        id: "pockets",
        n: "Deep pockets",
        up: "mule",
        max: 2,
        per: [
          { stims: { add: 1 }, ammo: { add: 30 } },
          { stims: { add: 1 }, decoys: { add: 2 } },
        ],
        d: "Room for more.",
        stages: ["One more stim and 30 more rounds.", "Another stim and two more noise-makers."],
      },
    ],
  },
  {
    id: "end",
    n: "Endurance",
    stats: ["end"],
    d: "Lasting longer: shotguns and the hand cannon, stamina, and staying on your feet.",
    k: [
      {
        id: "secondwind",
        n: "Second wind",
        act: "secondwind",
        max: 2,
        per: {},
        d: "Run dry and your stamina comes straight back.",
        stages: ["Once every 30 s.", "Once every 15 s."],
      },
      // tough guns: shotguns and the hand cannon
      {
        id: "kick",
        branch: "Shotguns and hand cannon",
        n: "Door kicker",
        up: "secondwind",
        guns: TOUGH,
        max: 2,
        per: { stagger: { add: 0.5 } },
        d: "Shotgun and hand cannon hits knock guards back on their heels.",
        stages: ["A hit staggers them for half a second.", "A whole second."],
      },
      {
        id: "shells",
        n: "Shell dance",
        up: "kick",
        guns: TOUGH,
        act: "dodgereload",
        max: 1,
        per: {},
        d: "Dodge while you reload a tough gun and the reload is done.",
      },
      {
        id: "stand",
        n: "Stand your ground",
        up: "shells",
        guns: TOUGH,
        when: "firing",
        max: 1,
        per: { flinch: { mul: 0 }, dmgTaken: { mul: 0.85 } },
        d: "While you fire a tough gun, hits don't move your aim and do 15% less.",
      },
      // staying up
      {
        id: "adrenaline",
        branch: "Staying up",
        n: "Adrenaline",
        up: "secondwind",
        max: 3,
        per: {},
        d: "Every kill heals you.",
        stages: ["6 health a kill.", "12.", "18."],
      },
      {
        id: "laststand",
        n: "Last stand",
        up: "adrenaline",
        act: "laststand",
        max: 2,
        per: {},
        d: "Once a room, a hit that would drop you leaves you on 1 health and slows the world for a moment.",
        stages: ["A second of slow motion.", "Two seconds, and you get 25 health back."],
      },
      {
        id: "edge",
        n: "Unstoppable",
        up: "laststand",
        when: "low",
        max: 1,
        per: { stamina: { mul: 100 }, flinch: { mul: 0 } },
        d: "Under a third of your health your sprint never runs out and hits don't move your aim.",
      },
    ],
  },
  {
    id: "ref",
    n: "Reflex",
    stats: ["ref"],
    d: "Speed: dodging and slow motion, SMGs, and quick hands.",
    k: [
      {
        id: "bullet",
        n: "Bullet dodge",
        max: 3,
        per: [
          { bulletTime: { add: 1 }, dodges: { add: 1 } },
          { bulletTime: { add: 1 }, dodge: { mul: 1.25 } },
          { bulletTime: { add: 1 }, focusSelf: { add: 0.6 } },
        ],
        d: "You can dodge (double-tap a direction), and a bolt that goes through your dodge slows the world.",
        stages: [
          "You can dodge. A short, deep slow motion.",
          "Dodges cover a quarter more ground, and the slow lasts longer.",
          "Inside it the world slows by half but you only by a fifth.",
        ],
      },
      // agility
      {
        id: "timeslip",
        branch: "Agility",
        n: "Time slip",
        up: "bullet",
        act: "timeslip",
        max: 2,
        per: {},
        d: "Any dodge in a fight slows the world for a moment.",
        stages: ["Every 8 s.", "Every 4 s, and longer."],
      },
      {
        id: "dancer",
        n: "Wall dancer",
        up: "timeslip",
        max: 2,
        per: { wallJumps: { add: 2 }, airDodges: { add: 1 } },
        d: "Two more wall jumps and one more dodge in the air, a rank.",
      },
      // sub machine guns
      {
        id: "kata",
        branch: "SMGs",
        n: "Gun kata",
        up: "bullet",
        guns: ["smg"],
        when: "moving",
        max: 2,
        per: [{ spread: { mul: 0.4 } }, { critCh: { add: 1 } }],
        d: "SMGs come alive while you dodge, slide or jump.",
        stages: ["Your spread tightens right up.", "Every round is a critical hit."],
      },
      {
        id: "trigger",
        n: "Hair trigger",
        up: "kata",
        guns: ["smg"],
        max: 1,
        per: { fireCd: { mul: 0.75 } },
        d: "SMGs fire a quarter faster.",
      },
      // handling and reloads
      {
        id: "quickhands",
        branch: "Reloads",
        n: "Tactical reload",
        up: "bullet",
        act: "dodgereload",
        max: 1,
        per: {},
        d: "Dodge or slide while reloading any gun and the reload is done.",
      },
      {
        id: "hotswap",
        n: "Hot swap",
        up: "quickhands",
        max: 1,
        per: {},
        d: "A kill puts a third of a magazine back in your gun.",
      },
    ],
  },
  {
    id: "nrv",
    n: "Nerve",
    stats: ["nrv"],
    d: "Staying cool: sneaking unseen, disguises and talking your way out.",
    k: [
      {
        id: "vanish",
        n: "Vanish",
        act: "vanish",
        max: 2,
        per: {},
        d: "After a quiet kill you melt away: for a moment you're very hard to see.",
        stages: ["3 s.", "6 s."],
      },
      // sneaking
      {
        id: "shadow",
        branch: "Sneaking",
        n: "Shadow",
        up: "vanish",
        when: "still",
        max: 1,
        per: { stealth: { add: 3 } },
        d: "Stand or crouch still and you all but disappear.",
      },
      { id: "tricks", n: "Bag of tricks", up: "shadow", max: 1, per: { decoys: { add: 3 } }, d: "Three more noise-makers." },
      // disguises and talking
      {
        id: "cover",
        branch: "Disguises and talk",
        n: "Cover story",
        up: "vanish",
        max: 2,
        per: { disguise: { mul: 0.6 } },
        d: "In a disguise, guards take much longer to see through you.",
      },
      {
        id: "tongue",
        n: "Silver tongue",
        up: "cover",
        max: 1,
        per: { persuade: { add: 30 } },
        d: "Your lies and bluffs land far more often.",
      },
      {
        id: "haggle",
        n: "Haggler",
        up: "tongue",
        max: 1,
        per: { price: { mul: 0.8 } },
        d: "The market sells to you for a fifth less.",
      },
    ],
  },
  {
    id: "foc",
    n: "Focus",
    stats: ["foc"],
    d: "A calm eye: sniper rifles, critical hits and flow, and silent kills.",
    k: [
      { id: "sharp", n: "Sharp eye", max: 2, per: { critCh: { add: 0.05 } }, d: "5% more critical hit chance a rank." },
      // snipers
      {
        id: "steady",
        branch: "Sniper rifles",
        n: "Hold your breath",
        up: "sharp",
        guns: ["sniper"],
        act: "scopeslow",
        max: 2,
        per: {},
        d: "Hold still on a sniper's scope for a moment and the world slows around your shot.",
        stages: ["Once every 10 s.", "Every 5 s, and longer."],
      },
      {
        id: "headhunt",
        n: "Headhunter",
        up: "steady",
        guns: ["sniper"],
        max: 1,
        per: { killcamChance: { add: 0.5 } },
        d: "Sniper kills earn a killcam half the time.",
      },
      {
        id: "through",
        n: "Through and through",
        up: "headhunt",
        guns: ["sniper"],
        max: 1,
        per: { pierce: { add: 2 } },
        d: "Sniper rounds go through two more bodies.",
      },
      // crits and flow
      {
        id: "deadeye",
        branch: "Crits and flow",
        n: "Deadeye",
        up: "sharp",
        when: "slow",
        max: 1,
        per: { critCh: { add: 1 } },
        d: "In slow motion every round is a critical hit.",
      },
      {
        id: "flow",
        n: "Flow",
        up: "deadeye",
        act: "mode",
        max: 2,
        per: {},
        mode: {
          n: "Flow",
          len: 5,
          lenPer: 3,
          stack: 3,
          slow: 0.7,
          mods: { critCh: { add: 0.25 }, aimSpeed: { mul: 1.5 }, reload: { mul: 0.7 } },
        },
        d: "After a killcam you slip into flow: the world runs a little slow, you aim and reload faster and crit more. Another killcam inside it keeps it going and stacks it.",
        stages: ["Flow for 5 s.", "Flow for 8 s."],
      },
      // silent kills
      {
        id: "hush",
        branch: "Silent kills",
        n: "Hushed fire",
        up: "sharp",
        max: 1,
        per: { gunNoise: { mul: 0.6 } },
        d: "Every gun is much quieter.",
      },
      {
        id: "ambush",
        n: "Ambush",
        up: "hush",
        max: 1,
        per: { sneak: { add: 1 } },
        d: "Shots at a guard who hasn't seen you hit three times as hard, not twice.",
      },
    ],
  },
  // ---- the five bridge trees: each sits between two neighbouring stats, and its perks lean one way or the other
  {
    id: "rifles",
    n: "Assault rifles",
    stats: ["body", "ref"],
    look: { hue: 6 },
    d: "Assault rifles: the Body side holds them steady, the Reflex side fires on the move.",
    k: [
      {
        id: "rifledrill",
        n: "Rifle drill",
        guns: ["rifle"],
        max: 1,
        per: { recoil: { mul: 0.8 } },
        d: "Rifles kick a fifth less.",
      },
      {
        id: "suppress",
        branch: "Body side",
        n: "Suppressing fire",
        up: "rifledrill",
        guns: ["rifle"],
        act: "pin",
        max: 2,
        per: {},
        d: "Rifle hits make a guard flinch and hold its fire. (Body)",
        stages: ["Holds for half a second.", "A whole second."],
      },
      {
        id: "braced",
        n: "Braced",
        up: "suppress",
        guns: ["rifle"],
        when: "still",
        max: 1,
        per: { recoil: { mul: 0.4 }, flinch: { mul: 0.3 } },
        d: "Standing still with a rifle, it barely kicks and hits barely move you. (Body)",
      },
      {
        id: "runfire",
        branch: "Reflex side",
        n: "Running fire",
        up: "rifledrill",
        guns: ["rifle"],
        when: "moving",
        max: 1,
        per: { spread: { mul: 0.5 } },
        d: "Rifles stay accurate while you dodge, slide or jump. (Reflex)",
      },
      {
        id: "snapfire",
        n: "Snap fire",
        up: "runfire",
        guns: ["rifle"],
        act: "dodgereload",
        max: 1,
        per: {},
        d: "Dodge or slide while reloading a rifle and the reload is done. (Reflex)",
      },
    ],
  },
  {
    id: "infil",
    n: "Infiltration",
    stats: ["ref", "nrv"],
    look: { hue: 12 },
    d: "Getting in unseen and fast: the Reflex side slides and vaults, the Nerve side moves light and quiet.",
    k: [
      { id: "lightfoot", n: "Quiet sprint", max: 1, per: { stepNoise: { mul: 0.5 } }, d: "Your sprinting is heard half as far." },
      {
        id: "slide",
        branch: "Reflex side",
        n: "Slide focus",
        up: "lightfoot",
        max: 2,
        per: { slides: { add: 1 } },
        d: "You can slide (crouch while sprinting), and a slide while guards are hunting you starts a short slow motion. (Reflex)",
        stages: ["You can slide. Short slow motion.", "Longer."],
      },
      {
        id: "vaulter",
        n: "Over the top",
        up: "slide",
        max: 1,
        per: { vaultT: { mul: 0.5 } },
        d: "Vaults take half the time. (Reflex)",
      },
      {
        id: "lightarmour",
        branch: "Nerve side",
        n: "Light armour",
        up: "lightfoot",
        when: "light",
        max: 1,
        per: { stealth: { add: 1 }, run: { mul: 1.08 } },
        d: "In no chest armour or light chest armour you are quicker and harder to see. (Nerve)",
      },
      {
        id: "ghostrun",
        n: "Ghost run",
        up: "lightarmour",
        max: 1,
        per: { stepNoise: { mul: 0.1 } },
        d: "Nobody hears you sprint at all. (Nerve)",
      },
    ],
  },
  {
    id: "handguns",
    n: "Handguns",
    stats: ["nrv", "foc"],
    look: { hue: 20 },
    d: "Pistols: the Nerve side kills quietly up close, the Focus side fires fast and true.",
    k: [
      {
        id: "sidearm",
        n: "Quick draw",
        guns: ["pistol"],
        max: 1,
        per: { aimSpeed: { mul: 2 } },
        d: "Pistols snap up to the sights twice as fast.",
      },
      {
        id: "execute",
        branch: "Nerve side",
        n: "Execution",
        up: "sidearm",
        guns: ["pistol"],
        max: 1,
        per: { sneak: { add: 2 } },
        d: "A pistol shot at a guard who hasn't seen you hits four times as hard. (Nerve)",
      },
      {
        id: "whisper",
        n: "Whisper",
        up: "execute",
        guns: ["pistol"],
        act: "vanish",
        max: 1,
        per: {},
        d: "After a quiet pistol kill you're hard to see for a moment. (Nerve)",
      },
      {
        id: "fan",
        branch: "Focus side",
        n: "Fan the hammer",
        up: "sidearm",
        guns: ["pistol"],
        max: 1,
        per: { fireCd: { mul: 0.6 } },
        d: "Pistols fire much faster. (Focus)",
      },
      {
        id: "coldshot",
        n: "Cold shot",
        up: "fan",
        guns: ["pistol"],
        max: 1,
        per: { critCh: { add: 0.25 } },
        d: "One pistol round in four is a critical hit. (Focus)",
      },
    ],
  },
  {
    id: "eva",
    n: "Zero-G",
    stats: ["foc", "end"],
    look: { hue: -8 },
    d: "Zero gravity and moving in the air: the Focus side steers and aims mid-air, the Endurance side kicks off walls.",
    k: [
      {
        id: "spacer",
        n: "Spacer",
        max: 1,
        per: { breath: { mul: 1.5 } },
        d: "Your air lasts half as long again on a spacewalk.",
      },
      {
        id: "airsteer",
        branch: "Focus side",
        n: "Light touch",
        up: "spacer",
        max: 2,
        per: { airAccel: { mul: 1.5 }, airDodges: { add: 1 } },
        d: "Steer in the air, with one more dodge in the air a rank. (Focus)",
      },
      {
        id: "floataim",
        n: "Floating aim",
        up: "airsteer",
        when: "moving",
        max: 1,
        per: { critCh: { add: 0.3 } },
        d: "Mid-dodge, slide or jump, one round in three is a critical hit. (Focus)",
      },
      {
        id: "hullkick",
        branch: "Endurance side",
        n: "Hull kicker",
        up: "spacer",
        max: 2,
        per: { wallKick: { mul: 1.2 }, wallJumps: { add: 1 } },
        d: "Harder wall kicks and one more wall jump a rank. (Endurance)",
      },
    ],
  },
  {
    id: "heavyarm",
    n: "Heavy armour",
    stats: ["end", "body"],
    look: { hue: -18 },
    d: "Wearing heavy armour: the Endurance side soaks hits, the Body side moves and rams in it.",
    k: [
      {
        id: "platedrill",
        n: "Plate drill",
        max: 2,
        per: { armorRating: { mul: 1.15 } },
        d: "Everything you wear counts 15% more armour a rank.",
      },
      {
        id: "hardhead",
        branch: "Endurance side",
        n: "Hard head",
        up: "platedrill",
        max: 1,
        per: { armorHead: { mul: 1 } },
        d: "Your helmet counts double. (Endurance)",
      },
      {
        id: "rooted",
        n: "Rooted",
        up: "hardhead",
        max: 1,
        per: { flinch: { mul: 0 } },
        d: "Hits never knock your aim. (Endurance)",
      },
      {
        id: "heavyset",
        branch: "Body side",
        n: "Heavy set",
        up: "platedrill",
        max: 1,
        per: { walk: { mul: 1.1 }, run: { mul: 1.1 } },
        d: "You move in heavy plate as if it weighed nothing. (Body)",
      },
      {
        id: "ram",
        n: "Battering ram",
        up: "heavyset",
        act: "charge",
        max: 1,
        per: {},
        d: "A sprint into a guard knocks it flat (a shoulder charge, even without Body's). (Body)",
      },
    ],
  },
];

// the way each test build spends a level's points ("Test level" and the difficulty bots, 15b testLevel): stats in
// turn from this list, then perks in these trees, top down
const PLANS = {
  none: { stats: ["body", "end", "ref", "nrv", "foc"], trees: ["body", "end"] },
  runGun: { stats: ["ref", "foc", "end"], trees: ["ref", "foc"] },
  ghost: { stats: ["nrv", "foc", "ref"], trees: ["nrv", "foc", "infil"] },
  gunslinger: { stats: ["nrv", "foc", "ref"], trees: ["handguns", "ref"] },
  marksman: { stats: ["foc", "nrv"], trees: ["foc", "handguns"] },
  rifleman: { stats: ["body", "ref", "end"], trees: ["rifles", "body"] },
  brawler: { stats: ["body", "end"], trees: ["body", "end"] },
  breacher: { stats: ["end", "body"], trees: ["end", "heavyarm"] },
  juggernaut: { stats: ["body", "end"], trees: ["body", "heavyarm", "end"] },
  implant: { stats: ["ref", "foc"], trees: ["ref", "eva"] },
  saboteur: { stats: ["nrv", "ref"], trees: ["nrv", "infil"] },
};
