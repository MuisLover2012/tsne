// The rock book: styles, chord runs, riffs and drum beats for hard rock, grunge and everything loud. Only data; composer.js plays it.
{
  // Chord runs, written around C. A 5 is a power chord: root and fifth, nothing in between.
  const PROGS = {
    hard: {
      major: ["C5 C5 F5 C5", "C5 Bb5 F5 C5", "C5 C5 Bb5 F5", "C5 F5 C5 G5", "F5 F5 C5 G5"],
      minor: ["C5 C5 Eb5 F5", "C5 C5 Bb5 F5", "C5 C5 C5 Bb5_F5", "Ab5 Bb5 C5 C5", "C5 Eb5 F5 Ab5_Bb5", "C5 Bb5 Ab5 Bb5"],
    },
    grunge: {
      major: ["C5 F5 Bb5 F5", "C5 Eb5 F5 C5", "C5 A5 F5 Ab5"],
      minor: ["C5 F5 Eb5 Ab5", "C5 Eb5 Bb5 F5", "C5 C5 Ab5 G5", "C5 Ab5 Eb5 F5", "F5 Ab5 C5 Bb5", "C5 Gb5 F5 Ab5"],
    },
    heavy: {
      major: ["C5 C5 C5 Bb5", "C5 C5 Eb5 F5"],
      minor: ["C5 C5 C5 Db5", "C5 C5 Eb5 Db5", "C5 C5 Gb5 F5", "C5 C5 C5 Bb5", "C5 Eb5 C5 Gb5_F5", "Ab5 Ab5 C5 C5"],
    },
    punk: {
      major: ["C5 F5 G5 F5", "C5 G5 A5 F5", "C5 C5 F5 G5", "F5 G5 C5 A5"],
      minor: ["C5 Ab5 Eb5 Bb5", "C5 Bb5 Ab5 G5", "C5 Eb5 Bb5 F5"],
    },
    rockballad: {
      major: ["C G/B Am F", "C Em F G", "Am F C G", "C Csus4 F Fm"],
      minor: ["Cm Ab Eb Bb", "Cm Bb Ab Gsus4_G", "Cm Eb Fm Ab", "Cmadd9 Abmaj7 Eb Bb"],
    },
    drop: {
      major: ["Cadd9 Csus2 Fadd9 C", "C Bb Fadd9 C", "C5 Ebmaj7 Bb F"],
      minor: ["Cm Csus2 Abmaj7 Bb", "Cm Eb Fsus2 Ab", "Cmadd9 Gm Ab Fm", "Cm Cm Ebmaj7 Bb"],
    },
  };
  // Riffs: two bars, split by |. Each token is a step of the bar: a number of half steps above the chord, "." keeps ringing, "-" is silence.
  // Endings: p power chord, m muted with the palm, pm muted power chord, b bent up into the note.
  const RIFFS = {
    hard: [
      "0p . - 0m 3p . 5p . | 0p . - 0m 5p 3p 0p .",
      "0m 0m 3p . 0m 0m 5p . | 0m 0m 6p 5p 3p . 0p .",
      "0p . . 0m 0m . 10 . 12 . 10 . 7 . 5b . | 0p . . 0m 0m . 3 . 5 . 3b . 0 . . .",
      "0p - 0p - 3p . 0m 0m | 5p - 5p 3p 0p . . .",
      "0 3 5 0 3 6 5 . | 0 3 5 3 0p . . .",
      "0p . 0m 0m -2p . 0p . | 0p . 0m 0m 3p 5p 3p .",
    ],
    grunge: [
      "0p . . 0pm 0p . 1p . | 0p . . 0pm 3p . 1p .",
      "0p . 0p . - 0p 3p . | 0p . 0p . - 5p 6p .",
      "0 . 0m 3 . 3m 5 6 | 0 . 0m 3 . 1 0 .",
      "0p . . . 6p . 5p . | 0p . . . 3p . . .",
      "0m 0 3 0m 5b . 3 0 | 0m 0 3 0m 1p . . .",
      "0p 0p - 0pm 0pm 0p - 3p | 0p 0p - 0pm 5p . 3p .",
    ],
    metal: [
      "0m . 0m 0m 0m . 0m 0m 3p . 0m 0m 1p . . . | 0m . 0m 0m 0m . 0m 0m 6p . 5p . 3p . 1p .",
      "0m 0m 0m 0m 0p . 0m 0m 0m 0m 1p . 0m 0m 3p . | 0m 0m 0m 0m 0p . 0m 0m 5p . 3p . 1p . 0p .",
      "0p . 0m 0m 0m 0m 0p . 0m 0m 0m 0m 1p . 0m 0m | 0p . 0m 0m 0m 0m 0p . 3p . . . 1p . . .",
      "0m 0m 7 . 0m 0m 8 . 0m 0m 7 . 6 . 3 . | 0m 0m 7 . 0m 0m 8 . 10 . 8 . 7 . 6 .",
      "0m . 0m . 0m 0m 0m . 0m . 0m . 3p . 1p . | 0m . 0m . 0m 0m 0m . 6p . . . 5p . . .",
    ],
    sludge: [
      "0p . . . . . 3p . | 1p . . . 0p . . .",
      "0p . . . 0p . 6p . | 5p . . . 3p . 1p .",
      "0p . . . . . . . | 0m 0m 3p . 1p . 0p .",
      "0 . 3 . 0 . 6b . | 5 . 3 . 1 . 0p .",
    ],
    stoner: [
      "0 . 0 3 . 0 5 . | 0 . 0 3 . 5 3b .",
      "0p . 0 0 10 . 12 . | 0p . 0 0 7 5 3 .",
      "0 0 . 3 0 0 . 5 | 0 0 . 6 5 3 0 .",
      "0 . 12 10 . 7 5b . | 0 . 3 5 . 3 0 .",
    ],
    punk: [
      "0p 0p 0p 0p 0p 0p 0p 0p | 0p 0p 0p 0p 3p 3p 5p 5p",
      "0p 0p 0pm 0p 0p 0pm 0p 0p | 0p 0p 0pm 0p 5p 5p 3p 3p",
      "0p 0p - 0p 0p - 0p 0p | 0p 0p - 0p -2p -2p 0p 0p",
    ],
    garage: [
      "0p . 0p 3p . 3p 5p . | 5p . 5p 3p . 3p 0p .",
      "0 0 3 5 . 3 5 . | 0 0 3 5 . 3 0 .",
      "0p . - 0p 5p . - 5p | 0p . - 0p 3p . 5p .",
    ],
    industrial: [
      "0pm - 0pm - 0pm - 0pm 0pm 0pm - 0pm - 1p . . . | 0pm - 0pm - 0pm - 0pm 0pm 3p . . . 1p . . .",
      "0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0m 0p . . . | 0m 0m 0m 0m 0m 0m 0m 0m 1p . . . -1p . . .",
      "0p - - 0pm 0p - - 0pm 0p - 0pm 0pm 3p - 1p - | 0p - - 0pm 0p - - 0pm 0p - - - 6p . . .",
    ],
  };
  // Drum beats, 16 steps a bar (12 in three). "loud" takes over in a loud chorus.
  const BEATS = {
    hard: {
      kick: ["X-----X-X-X-----", "X-----X-----"],
      snare: ["----X-------X---", "----X---X---"],
      hat: ["X-x-X-x-X-x-X-x-", "X-x-X-x-X-x-"],
      loud: { hat: null, hatopen: ["X-x-X-x-X-x-X-x-", "X-x-X-x-X-x-"] },
    },
    grunge: {
      kick: ["X--X--X---XX----", "X--X--X-----"],
      snare: ["----X--o-o--X---", "----X---X---"],
      hat: ["X-x-X-x-X-x-X-x-", "X-x-X-x-X-x-"],
      loud: { hat: null, crash: ["X-------X-------", "X-----------"], hatopen: ["----X-------X---", "----X---X---"] },
    },
    punk: {
      kick: ["X---X-X-X---X-X-", "X---X-X-X---"],
      snare: ["--X---X---X---X-", "--X---X---X-"],
      hat: ["X-X-X-X-X-X-X-X-", "X-X-X-X-X-X-"],
      loud: { hat: null, ride: ["X-X-X-X-X-X-X-X-", "X-X-X-X-X-X-"] },
    },
    metal: {
      kick: ["X-xxX-xxX-xxX-xx", "X-xxX-xxX-xx"],
      snare: ["----X-------X---", "----X---X---"],
      hat: ["X---X---X---X---", "X---X---X---"],
      loud: { kick: ["XxxxXxxxXxxxXxxx", "XxxxXxxxXxxx"], hat: null, ride: ["X---X---X---X---", "X---X---X---"] },
    },
    sludge: {
      kick: ["X-----X---X-----", "X-----X-----"],
      snare: ["--------X-------", "------X-----"],
      hatopen: ["X---x---X---x---", "X---x---x---"],
      loud: { hatopen: null, crash: ["X-------X-------", "X-----------"], ride: ["----X-------X---", "----X---X---"] },
    },
    stoner: {
      kick: ["X-X---X-X-X-----", "X-X---X-----"],
      snare: ["----X-------X--o", "----X---X--o"],
      ride: ["X-x-X-x-X-x-X-x-", "X-x-X-x-X-x-"],
    },
    stomp: {
      kick: ["X-X-----X-X-----", "X-X---------"],
      snare: ["----X-------X---", "----X---X---"],
      tomlo: ["x-x-----x-x-----", "x-x---------"],
    },
    machine: {
      kick: ["X---X---X---X---", "X---X---X---"],
      snare: ["----X-------X---", "----X-----X-"],
      hat: ["--X---X---X---X-", "--X---X---X-"],
      tomlo: ["-------x------xx", "-------x--xx"],
    },
  };
  const GROOVES = {
    hard: "Hard rock beat",
    grunge: "Grunge beat",
    punk: "Punk beat",
    metal: "Double kick",
    sludge: "Slow and crushing",
    stoner: "Rolling desert beat",
    stomp: "Stomping toms",
    machine: "Machine beat",
  };
  const ROLES = {
    riff: ["Riff, then big chords", "h"],
    chug: ["Palm-muted chugging", "h"],
    slam: ["Loose power chords", "h"],
    wall: ["Big ringing power chords", "h"],
    octaves: ["Octaves on the beat", "h"],
    shred: ["Fast picking on one note", "h"],
    riffbass: ["Bass follows the riff", "b"],
    solo: ["Guitar solo", "m"],
  };
  // Line-up rows: instrument, what it plays, energy it joins at, volume, effects, and the only sections it plays in (A verse, B chorus, C bridge).
  const HEAVY = { amp: "heavy", drive: 0.6, tone: 0.55, double: true },
    DIST = { amp: "dist", drive: 0.55, tone: 0.5, double: true },
    CRUNCH = { amp: "crunch", drive: 0.6, tone: 0.5 },
    FUZZ = { amp: "fuzz", drive: 0.6, tone: 0.45, double: true },
    LEAD = { amp: "dist", drive: 0.65, tone: 0.45, echo: 0.3, space: 0.25 },
    WAH = { ...LEAD, wah: 0.6 },
    WATER = { chorus: 0.7, space: 0.2 },
    GRIT = { amp: "crunch", drive: 0.35, tone: 0.35 },
    MUD = { amp: "fuzz", drive: 0.35, tone: 0.3 };
  const group = "Hard rock and grunge";
  const STYLES = {
    hardrock: {
      name: "Hard rock",
      bpm: [108, 138],
      prog: "hard",
      riffs: "hard",
      modes: ["minor", "mixolydian", "dorian"],
      sets: [
        [
          ["emily", "riff", 0, 0.62, DIST],
          ["emily", "wall", 0.6, 0.4, CRUNCH, "B"],
          ["emily", "solo", 0, 0.62, LEAD, "C"],
          ["ebass", "riffbass", 0.2, 0.8, GRIT],
          ["rock", "hard", 0.2, 0.72],
        ],
        [
          ["emily", "riff", 0, 0.62, DIST],
          ["emily", "melody", 0.5, 0.55, LEAD, "BC"],
          ["ebass", "drive", 0.2, 0.8, GRIT],
          ["rock", "stomp", 0.2, 0.72],
        ],
      ],
    },
    grunge: {
      name: "Grunge",
      bpm: [92, 122],
      prog: "grunge",
      riffs: "grunge",
      gap: 0.14,
      modes: ["minor", "phrygian", "dorian"],
      sets: [
        [
          ["emily", "arp", 0, 0.55, WATER, "A"],
          ["emily", "slam", 0.6, 0.64, { ...DIST, drive: 0.7 }, "B"],
          ["emily", "riff", 0.6, 0.6, FUZZ, "C"],
          ["ebass", "drive", 0, 0.82, GRIT],
          ["rock", "grunge", 0.15, 0.72],
        ],
        [
          ["emily", "riff", 0, 0.62, { ...DIST, drive: 0.7 }],
          ["emily", "melody", 0.5, 0.5, { amp: "fuzz", drive: 0.5, tone: 0.5, chorus: 0.4 }, "BC"],
          ["growl", "riffbass", 0.2, 0.75, MUD],
          ["rock", "grunge", 0.2, 0.72],
        ],
      ],
    },
    quietloud: {
      name: "Quiet, then loud",
      bpm: [80, 112],
      prog: "grunge",
      riffs: "grunge",
      gap: 0.24,
      room: 0.25,
      modes: ["minor", "dorian"],
      sets: [
        [
          ["emily", "arp", 0, 0.6, { ...WATER, trem: 0.25 }, "AC"],
          ["emily", "slam", 0.6, 0.66, { ...DIST, drive: 0.75 }, "B"],
          ["emily", "melody", 0, 0.5, { chorus: 0.4, echo: 0.4, space: 0.3 }, "AC"],
          ["ebass", "root", 0, 0.82, GRIT],
          ["rock", "grunge", 0.2, 0.7],
        ],
      ],
    },
    unplugged: {
      name: "Unplugged grunge",
      bpm: [72, 98],
      prog: "drop",
      room: 0.3,
      push: -0.1,
      loud: 0,
      modes: ["minor", "dorian"],
      sets: [
        [
          ["steel", "strum", 0, 0.7],
          ["cello", "pad", 0.45, 0.45],
          ["steel", "melody", 0.4, 0.75],
          ["ebass", "root", 0.3, 0.75],
          ["brushes", "half", 0.35, 0.5],
        ],
        [
          ["steel", "strum", 0, 0.7],
          ["emily", "melody", 0.35, 0.55, { amp: "crunch", drive: 0.25, tone: 0.4, trem: 0.4, space: 0.4 }],
          ["ubass", "two", 0.3, 0.75],
        ],
      ],
    },
    metal: {
      name: "Metal",
      bpm: [132, 172],
      prog: "heavy",
      riffs: "metal",
      busy: 0.7,
      keys: [0, 2, 4],
      modes: ["phrygian", "minor", "harmonic"],
      sets: [
        [
          ["emily", "riff", 0, 0.62, HEAVY],
          ["emily", "shred", 0.6, 0.38, { ...LEAD, amp: "heavy" }, "B"],
          ["emily", "solo", 0, 0.62, LEAD, "C"],
          ["ebass", "riffbass", 0.1, 0.75, GRIT],
          ["rock", "metal", 0.15, 0.74],
        ],
        [
          ["emily", "chug", 0, 0.62, HEAVY],
          ["emily", "melody", 0.5, 0.52, { ...LEAD, double: true }, "BC"],
          ["ebass", "drive", 0.1, 0.75, GRIT],
          ["rock", "metal", 0.15, 0.74],
        ],
      ],
    },
    sludge: {
      name: "Slow and crushing",
      bpm: [54, 74],
      prog: "heavy",
      riffs: "sludge",
      room: 0.4,
      keys: [0, 1, 2],
      busy: 0.35,
      modes: ["phrygian", "minor"],
      sets: [
        [
          ["emily", "riff", 0, 0.66, { ...FUZZ, drive: 0.7, octave: 0.5 }],
          ["emily", "melody", 0.55, 0.45, { ...LEAD, space: 0.6, echo: 0.5 }, "BC"],
          ["growl", "riffbass", 0.1, 0.8, MUD],
          ["rock", "sludge", 0.15, 0.76],
        ],
      ],
    },
    stoner: {
      name: "Desert rock",
      bpm: [84, 108],
      prog: "hard",
      riffs: "stoner",
      room: 0.25,
      warm: 0.25,
      swing: 0.53,
      keys: [0, 2, 4],
      modes: ["dorian", "minor", "blues"],
      sets: [
        [
          ["emily", "riff", 0, 0.66, { ...FUZZ, phaser: 0.3 }],
          ["emily", "solo", 0, 0.6, WAH, "C"],
          ["growl", "riffbass", 0.1, 0.8, MUD],
          ["rock", "stoner", 0.15, 0.7],
        ],
      ],
    },
    punk: {
      name: "Punk",
      bpm: [164, 194],
      prog: "punk",
      riffs: "punk",
      busy: 0.7,
      modes: ["major", "minor"],
      sets: [
        [
          ["emily", "power", 0, 0.64, { ...DIST, tone: 0.65 }],
          ["emily", "octaves", 0.6, 0.45, CRUNCH, "B"],
          ["ebass", "drive", 0.1, 0.85, { ...GRIT, tone: 0.6 }],
          ["rock", "punk", 0.15, 0.7],
        ],
      ],
    },
    garage: {
      name: "Garage rock",
      bpm: [118, 148],
      prog: "hard",
      riffs: "garage",
      room: 0.3,
      wear: 0.3,
      modes: ["mixolydian", "minor", "blues"],
      sets: [
        [
          ["emily", "riff", 0, 0.68, { amp: "crunch", drive: 0.85, tone: 0.6 }],
          ["emily", "solo", 0, 0.6, { amp: "fuzz", drive: 0.5, tone: 0.55, trem: 0.2, space: 0.3 }, "C"],
          ["ebass", "drive", 0.1, 0.8, GRIT],
          ["rock", "hard", 0.15, 0.7, { amp: "crunch", drive: 0.1, tone: 0.5 }],
        ],
      ],
    },
    rockballad: {
      name: "Rock ballad",
      bpm: [64, 82],
      prog: "rockballad",
      room: 0.4,
      gap: 0.16,
      loud: 0.5,
      modes: ["minor", "major"],
      sets: [
        [
          ["steel", "arp", 0, 0.65],
          ["emily", "wall", 0.6, 0.45, { ...DIST, drive: 0.4 }, "B"],
          ["emily", "melody", 0.4, 0.6, { ...LEAD, drive: 0.45, space: 0.5 }, "BC"],
          ["ebass", "root", 0.25, 0.8],
          ["rock", "half", 0.35, 0.68],
          ["organ", "pad", 0.6, 0.25],
        ],
      ],
    },
    industrial: {
      name: "Industrial",
      bpm: [96, 128],
      prog: "heavy",
      riffs: "industrial",
      room: 0.3,
      keys: [0, 1, 2],
      modes: ["phrygian", "minor"],
      sets: [
        [
          ["emily", "riff", 0, 0.62, HEAVY],
          ["grand", "ostinato", 0.3, 0.4, { radio: 0.6, amp: "crunch", drive: 0.2, tone: 0.5 }],
          ["growl", "drive", 0.1, 0.75, { ...MUD, drive: 0.6 }],
          ["rock", "machine", 0.1, 0.76, { amp: "crunch", drive: 0.2, tone: 0.6 }],
        ],
      ],
    },
  };
  for (const s of Object.values(STYLES)) {
    s.group = group;
    s.heavy = true;
    s.room ??= 0.18;
    s.warm ??= 0.1;
    s.busy ??= 0.55;
    s.push ??= 0.14; // rock is played harder than everything else
    s.loud ??= 0.8;
    s.keys ??= [0, 2, 4, 5, 7, 9];
  }
  const WORDS = {
    hardrock: "hard rock|hardrock|heavy rock|arena rock|classic rock|rock and roll|rock n roll|harde rock",
    grunge: "grunge|grungy|seattle|dirty guitar|dirty guitars|grunge rock",
    quietloud: "quiet loud|quiet then loud|quiet-loud|alternative rock|alt rock|alt-rock|alternative|indie rock|shoegaze",
    unplugged: "unplugged|acoustic grunge|acoustic rock|unplugged grunge",
    metal: "metal|heavy metal|thrash|double kick|shred|djent",
    sludge: "sludge|sludgy|doom|doom metal|slow metal|crushing|slow and heavy",
    stoner: "desert rock|stoner|stoner rock|fuzz|fuzzy|fuzz rock|psychedelic|psychedelic rock",
    punk: "punk|punk rock|pop punk|hardcore",
    garage: "garage|garage rock|raw rock",
    rockballad: "rock ballad|power ballad",
    industrial: "industrial|industrial rock|industrial metal",
  };
  const api = { PROGS, RIFFS, BEATS, GROOVES, ROLES, STYLES, WORDS };
  if (typeof module !== "undefined") module.exports = api;
  else window.RockBook = api;
}
