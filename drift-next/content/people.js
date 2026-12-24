// ===== who lives on Berth Row, and how they look. Colours are numbers of the palette (PAL, 04); skin: 2, 3, 4, 12, 13; h in metres =====
// coats and trousers are mixed here, not taken neat from the palette: dyed cloth that has been worn for years
const DYE = {
  rust: [0.41, 0.25, 0.19], teal: [0.22, 0.31, 0.31], sand: [0.45, 0.38, 0.28], slate: [0.27, 0.31, 0.39], plum: [0.37, 0.24, 0.32],
  bone: [0.47, 0.42, 0.34], umber: [0.36, 0.25, 0.19], moss: [0.31, 0.33, 0.24], ash: [0.38, 0.36, 0.34], ink: [0.17, 0.18, 0.23], mud: [0.24, 0.2, 0.18],
}; // prettier-ignore
// Hob, who collects the rent: one man, three ways to dress him. A: a long oilcloth coat wrapped over to one side; B: a quilted vest over a
// jersey, a scarf, his tally case on a strap; C: an old shift warden's overall with a short cape and a knitted cap
const HOB = { h: 1.74, build: 0, belly: 1, skin: 4, hair: [0.5, 0.47, 0.43], style: "monk", chin: "long", nose: "hooked", wide: 1.0, gaunt: 0.5, old: true, stubble: 0.55, eye: [0.2, 0.24, 0.26] };
const LOOKS = {
  hobA: { ...HOB, top: "coat", long: true, suit: [0.36, 0.265, 0.175], patch: DYE.moss, under: DYE.ash, dark: DYE.mud, side: 1, keys: true, cells: 4 },
  hobB: { ...HOB, top: "vest", suit: [0.29, 0.27, 0.22], under: [0.36, 0.23, 0.19], patch: DYE.mud, scarf: [0.44, 0.38, 0.27], dark: DYE.slate, side: -1, pushed: true, strap: true, glove: "open", keys: true },
  hobC: { ...HOB, top: "overall", suit: [0.29, 0.34, 0.27], patch: [0.33, 0.27, 0.2], cape: true, knees: true, hat: "knit", cap: [0.29, 0.29, 0.31], dark: DYE.mud, side: 1, keys: true, cells: 3 },
}; // prettier-ignore
// Hob as he is in the game: fat, bald and old, in one worn, oil-stained overall that no longer fits
LOOKS.hob = { ...HOB, h: 1.69, build: 1, make: 2, fat: 1, broad: 0.9, bib: true, under: [0.5, 0.455, 0.385], gaunt: 0, belly: 0, chin: "round", wide: 1.02, stubble: 0.5, hair: [0.56, 0.54, 0.5], top: "overall", suit: [0.43, 0.365, 0.3], patch: [0.34, 0.285, 0.235], dark: DYE.mud, side: 1, stain: true, keys: true, cells: 3 };
// whose head it is: hair, beard and marks of everybody, in one table, so that no two who stand together look alike (styles: 12a and HAIRS in 36-who)
const HAIR = { black: [0.13, 0.1, 0.1], dark: [0.2, 0.14, 0.11], brown: [0.33, 0.21, 0.13], red: [0.47, 0.22, 0.11], fair: [0.55, 0.43, 0.27], iron: [0.34, 0.32, 0.31], grey: [0.56, 0.53, 0.5], white: [0.72, 0.7, 0.66] }; // prettier-ignore
const HEADS = {
  maret: { hair: HAIR.dark, marks: ["mole"] }, ilse: { hair: HAIR.white }, ketch: { beard: "short", stubble: 0, hair: HAIR.black, marks: ["cheek"] },
  w1: { style: "twists", hair: HAIR.black, beard: "short" }, w2: { style: "ponytail", hair: HAIR.red, marks: ["freckles"] }, w3: { gait: "tired", style: "swept", hair: HAIR.brown },
  d1: { hair: HAIR.black }, d2: { style: "crest", hair: HAIR.dark, marks: ["brow"] }, vos: { style: "swept", hair: HAIR.fair },
  tarn: { style: "rows", hair: HAIR.black, beard: "short", marks: ["brow"] }, venn: { style: "curls", hair: HAIR.brown }, buyer: { style: "topknot", hair: HAIR.dark, beard: "short" },
  seller: { style: "long", hair: HAIR.black }, patch: { style: "curls", hair: HAIR.red, marks: ["freckles"] }, odd: { style: "monk", hair: HAIR.white, beard: "long" }, sill: { hair: HAIR.grey, beard: "long" },
  kesh: { style: "swept", hair: HAIR.iron, beard: "short" }, vash: { gait: "firm", beard: "long", hair: HAIR.black }, keeper: { style: "topknot", hair: HAIR.grey }, imre: { style: "long", hair: HAIR.red },
  drinker: { gait: "tired", style: "long", hair: HAIR.grey, beard: "long" }, b1: { style: "locs", hair: HAIR.dark }, b2: { style: "bob", hair: HAIR.fair },
  dguard: { gait: "firm", style: "swept", hair: HAIR.dark, marks: ["cheek"] }, lane1: { style: "short", hair: HAIR.brown, beard: "short" }, lane2: { style: "bun", hair: HAIR.red }, newone: { style: "curls", hair: HAIR.fair },
  dock1: { style: "twists", hair: HAIR.black, beard: "short" }, dock2: { style: "rows", hair: HAIR.black }, dock3: { style: "monk", hair: HAIR.grey, beard: "long" }, dena: { style: "long", hair: HAIR.iron },
  tess: { style: "curls", hair: HAIR.dark }, bram: { style: "long", hair: HAIR.brown, beard: "short" }, oke: { beard: "long", hair: HAIR.black }, runa: { hair: HAIR.white }, pell: { style: "swept", hair: HAIR.fair },
  gorm: { beard: "long", hair: HAIR.dark, marks: ["brow"] }, sava: { style: "locs", hair: HAIR.black }, hesk: { hair: HAIR.white }, tamo: { style: "topknot", hair: HAIR.dark, beard: "short" }, hale: { gait: "tired", hair: HAIR.white, beard: "long" },
  dov: { style: "short", hair: HAIR.red, beard: "short", marks: ["cheek"] }, issa: { style: "rows", hair: HAIR.black }, noor: { style: "long", hair: HAIR.dark }, wick: { style: "twists", hair: HAIR.dark }, tamsin: { style: "crest", hair: HAIR.fair },
  man: { gait: "calm", cape: true, cloak: true, patch: [0.225, 0.205, 0.215], cap: [0.225, 0.205, 0.215] },
  orrin: { gait: "firm", hair: HAIR.grey, beard: "short" }, ansa: { style: "curls", hair: HAIR.red, marks: ["freckles"] }, hutman: { gait: "firm", style: "short", hair: HAIR.black, beard: "short", marks: ["cheek"] }, grab: { style: "crest", hair: HAIR.dark },
}; // prettier-ignore
// everybody there is. Whoever is written in here, in this file or in a later one, gets the head of their name from HEADS
const headOn = (id, d) => (d && d.look && typeof d.look === "object" && HEADS[id] && Object.assign(d.look, HEADS[id]), d);
const FOLK = new Proxy({}, { set: (all, id, d) => ((all[id] = headOn(id, d)), true) });
Object.assign(FOLK, {
  maret: {
    voice: "woman",
    name: "Maret",
    look: { h: 1.68, fat: -0.1, broad: 0.95, fem: true, skin: 4, hair: [0.17, 0.13, 0.12], style: "bun", chin: "pointed", nose: "straight", brow: "thin", wide: 0.95, top: "wrap", suit: DYE.plum, patch: DYE.ash, under: DYE.bone, dark: DYE.ink, side: 1, wraps: true },
    lines: ["He's in there. I can hear him breathing.", "Enough that I'm standing here."],
  },
  ilse: {
    voice: "old",
    name: "Ilse",
    look: { h: 1.62, fat: -0.7, broad: 0.88, fem: true, build: 0, skin: 13, hair: [0.55, 0.52, 0.48], style: "bun", chin: "long", nose: "hooked", brow: "thin", wide: 0.94, gaunt: 0.6, old: true, top: "apron", suit: DYE.teal, patch: DYE.sand, dark: DYE.mud, side: -1, pushed: true, tools: true, hide: [0.33, 0.23, 0.15] },
    lines: ["Ninth sole this month.", "Boots outlast everyone."],
  },
  ketch: {
    voice: "deep",
    name: "Ketch",
    look: { h: 1.83, fat: 0.12, broad: 1.12, skin: 3, hair: [0.17, 0.13, 0.12], style: "bald", chin: "square", nose: "broken", wide: 1.06, top: "vest", suit: DYE.slate, under: DYE.umber, patch: DYE.mud, dark: DYE.ink, side: 1, stubble: 0.5, roll: true, knees: true, glove: "open" },
    lines: ["Mind your own.", "Just passing? Then pass."],
  },
  hob: {
    voice: "old",
    name: "Hob",
    look: "hob",
  },
  w1: {
    voice: "mid",
    name: "Runner",
    look: { h: 1.78, fat: 0.05, broad: 1.03, skin: 3, hair: [0.13, 0.1, 0.1], style: "short", chin: "strong", nose: "broad", top: "overall", suit: DYE.sand, patch: DYE.umber, dark: DYE.mud, side: 1, knees: true, tools: true },
    lines: ["Pump's out again. Wait your turn."],
  },
  w2: {
    voice: "woman",
    name: "Runner",
    look: { h: 1.66, fat: -0.4, broad: 0.92, fem: true, build: 0, skin: 12, hair: [0.13, 0.1, 0.1], style: "ponytail", chin: "pointed", nose: "small", wide: 0.95, top: "jersey", suit: DYE.rust, patch: DYE.mud, dark: DYE.ink, side: -1, scarf: DYE.moss, wraps: true },
    lines: ["Water's rationed anyway.", "Why am I even in this line?"],
  },
  w3: {
    voice: "high",
    name: "Runner",
    look: { h: 1.85, fat: -0.7, broad: 0.98, build: 0, skin: 4, hair: [0.13, 0.1, 0.1], style: "buzz", chin: "long", nose: "hooked", gaunt: 0.7, wide: 0.96, stubble: 0.3, top: "vest", suit: DYE.moss, under: DYE.ash, patch: DYE.rust, dark: DYE.ink, side: 1, pushed: true, strap: true },
    lines: ["Not my pump. Don't look at me."],
  },
  d1: {
    voice: "mid",
    name: "Runner",
    look: { h: 1.79, fat: 0.32, broad: 0.98, build: 2, skin: 2, hair: [0.17, 0.13, 0.12], style: "afro", chin: "round", nose: "broad", wide: 1.05, belly: 1, beard: "short", top: "wrap", suit: DYE.rust, patch: DYE.slate, under: DYE.bone, dark: DYE.mud, side: -1 },
    lines: ["Double or nothing. You in?"],
  },
  d2: {
    voice: "woman",
    name: "Runner",
    look: { h: 1.69, fat: 0.1, broad: 1.04, fem: true, skin: 4, hair: [0.13, 0.1, 0.1], style: "bob", chin: "strong", nose: "broken", top: "overall", suit: DYE.teal, patch: DYE.plum, dark: DYE.mud, side: 1, pushed: true, under: DYE.ash, goggles: true, wraps: true },
    lines: ["He's got nothing. He still rolls."],
  },
  sleeper: {
    voice: "muffled",
    name: "Runner",
    look: { h: 1.73, fat: 0.2, broad: 0.94, skin: 12, hair: [0.13, 0.1, 0.1], style: "short", chin: "round", nose: "small", stubble: 0.4, top: "coat", suit: DYE.ash, patch: DYE.umber, dark: DYE.ink, side: 1, hood: true, cap: DYE.umber },
    lines: ["...five more minutes."],
  },
  vos: {
    voice: "mid",
    name: "Vos",
    look: { h: 1.76, fat: -0.1, broad: 1, skin: 13, hair: [0.17, 0.13, 0.12], style: "short", chin: "strong", nose: "straight", stubble: 0.35, gaunt: 0.3, top: "jersey", suit: DYE.slate, patch: DYE.sand, under: DYE.ash, dark: DYE.umber, side: -1, hoodDown: true, cap: DYE.mud, strap: true, knees: true },
    lines: ["Waiting on the lift. Same as ever.", "Ask me after the shift."],
  },
});
for (const id in FOLK) if (typeof FOLK[id].look === "string") FOLK[id].look = LOOKS[FOLK[id].look];
Object.assign(FOE_KINDS.hauler.looks[0], { style: "short", hair: HAIR.red, beard: "long" });
Object.assign(Object.values(FOE_KINDS)[0].looks[1], { style: "ponytail", hair: HAIR.fair, marks: ["brow"] });
// a bare, evenly lit floor to look people over on (tools/people.js)
addPlace("people-test", () => {
  const r = new Room("floor", [-20, -20, 20, 20], [0.16, 0.14, 0.15]);
  r.box(-8, 0, -2.4, 8, 3.4, -2.2, [0.3, 0.27, 0.27], { wear: 0.6 });
  r.box(-8, -0.2, -8, 8, 0, 8, [0.3, 0.31, 0.36], { kind: "rubber", wear: 0.2 });
  for (const [x, z] of [[2.6, 2.6], [2.6, -2.6], [-2.6, 2.6], [-2.6, -2.6]]) r.lamp(x, 3.4, z, { dir: [-x * 0.3, -1, -z * 0.3], power: 9, reach: 9, c: [1, 0.8, 0.58], cone: 140, fill: 0.2 }); // prettier-ignore
  return { name: "people", rooms: [r], movers: [], uses: [], spawn: [0, 2, -Math.PI / 2] };
});
