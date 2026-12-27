// ===== who: making your character: how you look and how you became a runner =====
// You stand before the mirror on your berth's wall, in your own body (08c), and see it in the glass (08d); `WHO.me` is the short list of choices, kept in the
// ledger as `you.look`; `whoLook()` makes a full look of it for 12a. Backgrounds and the two questions: content/backgrounds.js. Look: css/who.css
const WHO = { on: false, page: "look", tab: 0, row: 0, me: null, name: "Sarn", they: "they", voice: "mid", from: "hauler", why: "", owes: "", work: null, turn: 0, spin: 0, near: 0, t: 0, px: 0, py: 0, hx: 0, hy: 0, act: null, again: false };

// ---------- what there is to choose from ----------
const WHO_SKINS = ["37231e", "482c23", "5a3a2c", "6d4837", "805541", "94644a", "a87052", "b67f61", "c49073", "cfa186", "dab49b", "e2c4b1"];
WHO_SKINS.forEach((c, i) => (SKINS["w" + i] = c));
const WHO_HAIR = [[0.09, 0.075, 0.08], [0.16, 0.115, 0.1], [0.26, 0.17, 0.12], [0.37, 0.23, 0.14], [0.38, 0.2, 0.135], [0.47, 0.36, 0.24], [0.66, 0.54, 0.36], [0.36, 0.35, 0.35], [0.6, 0.58, 0.56], [0.34, 0.13, 0.14], [0.15, 0.27, 0.3]]; // prettier-ignore
const WHO_DYES = { slate: [0.23, 0.235, 0.31], rust: [0.33, 0.215, 0.18], teal: [0.19, 0.26, 0.27], moss: [0.25, 0.265, 0.205], plum: [0.275, 0.205, 0.255], sand: [0.36, 0.32, 0.265], ink: [0.145, 0.15, 0.19] }; // prettier-ignore
const WHO_SHIRTS = [[0.52, 0.48, 0.41], [0.36, 0.4, 0.42], [0.4, 0.25, 0.2], [0.19, 0.19, 0.22]];
const WHO_LEGS = [[0.29, 0.22, 0.18], [0.2, 0.21, 0.27], [0.3, 0.3, 0.23], [0.15, 0.145, 0.17]];
const WHO_CUFFS = [[0.6, 0.34, 0.17], [0.55, 0.45, 0.2], [0.2, 0.42, 0.42], [0.5, 0.18, 0.16], [0.36, 0.28, 0.45], [0.56, 0.53, 0.46]];
// words for each kind of thing: [what it is called, how 12a is told]
const WHO_JAWS = [["Square", "square"], ["Round", "round"], ["Pointed", "pointed"], ["Strong", "strong"], ["Long", "long"]]; // prettier-ignore
const WHO_NOSES = [["Straight", "straight"], ["Small", "small"], ["Broad", "broad"], ["Hooked", "hooked"], ["Broken", "broken"]]; // prettier-ignore
const WHO_BROWS = [["Plain", 0.0085], ["Thin", 0.005], ["Heavy", 0.0125], ["Bushy", 0.016], ["None", 0]]; // prettier-ignore
const WHO_EYES = [["Even", [0.0245, 0.0145, 0.13, 0.0115]], ["Wide", [0.0265, 0.0185, 0.05, 0.0105]], ["Narrow", [0.0275, 0.0095, 0.12, 0.0115]], ["Slanted", [0.027, 0.0115, 0.3, 0.0115]], ["Tired", [0.0255, 0.0115, -0.2, 0.0085]]]; // prettier-ignore
const WHO_MARKS = [["None", []], ["Freckles", ["freckles"]], ["Scar through the brow", ["brow"]], ["Scar on the cheek", ["cheek"]], ["Split lip", ["lip"]], ["Old burn", ["burn"]], ["Birthmark", ["mole"]], ["Freckles and a scar", ["freckles", "cheek"]]]; // prettier-ignore
const WHO_BEARDS = [["None", {}], ["Shadow", { stubble: 0.35 }], ["Stubble", { stubble: 0.75 }], ["Short beard", { beard: "short", stubble: 0.5 }], ["Long beard", { beard: "long", stubble: 0.5 }]]; // prettier-ignore
const WHO_STYLES = [["Short", "short"], ["Cropped", "buzz"], ["Bald", "bald"], ["Thinning", "monk"], ["Swept over", "swept"], ["Bob", "bob"], ["Long", "long"], ["Tied back", "ponytail"], ["Bun", "bun"], ["Top knot, shaved sides", "topknot"], ["Crest", "crest"], ["Curls", "curls"], ["Tight round", "afro"], ["Short twists", "twists"], ["Rows, tied behind", "rows"], ["Locs", "locs"], ["Cloth round the head", "bound"], ["Knitted cap", "knit"]]; // prettier-ignore
const WHO_NECKS = [["Bare", {}], ["Scarf", { scarf: 1 }], ["Rolled collar", { roll: true }], ["Hood down", { hoodDown: true }]]; // prettier-ignore
const WHO_THEY = { she: ["she", "her", "her", "is", "has"], he: ["he", "him", "his", "is", "has"], they: ["they", "them", "their", "are", "have"] }; // prettier-ignore
const WHO_VOICES = [["Even", "mid"], ["Low", "low"], ["Deep", "deep"], ["Light", "high"], ["Warm", "woman"], ["Tired", "tired"], ["Worn", "old"]].filter(v => typeof VOICES === "undefined" || VOICES[v[1]]); // prettier-ignore
const WHO_NAMES = ["Sarn", "Ossa", "Veyl", "Dace", "Nemmi", "Tovik", "Talla", "Jorr", "Pell", "Wick", "Brack", "Moth", "Rill", "Ovan", "Iska", "Tamber", "Corro", "Hesk", "Quen", "Sede", "Marrow", "Ansk", "Lune", "Orrin", "Dett", "Suvi", "Harl"]; // prettier-ignore
// who you are when you touch nothing
const WHO_PLAIN = { h: 1.75, fat: 0.05, build: 1, broad: 1, curved: 0, age: 29, skin: 6, jaw: 0, nose: 0, brow: 0, eyes: 0, wide: 1, hollow: 0.1, beard: 0, marks: 0, hair: 0, hairC: 1, jacket: "slate", shirt: 0, legs: 0, cuff: 0, neck: 0, knees: 1 }; // prettier-ignore

// ---------- hair and marks that 12a does not know: it asks here ----------
// at: a hair voxel over the skull (colour or null); scalp: the colour of the head itself under it
const inRows = x => Math.abs(((x / 0.031 + 100.5) % 1) - 0.5) < 0.3;
const shavenSide = (x, y) => (Math.abs(x) < 0.048 || y > 0.222 ? "hairD" : "stub");
const HAIRS = {
  swept: {
    at: (x, y, z, low, skull, shade, r) => (y > low - (x > -0.02 && z > 0.05 ? 0.024 * clamp((x + 0.02) / 0.05, 0, 1) : 0) && skull(x, y, z, 0.013 + 0.017 * clamp((x + 0.075) / 0.14, 0, 1) + r * 0.3) ? shade(x, y, z) : null),
  },
  curls: {
    at: (x, y, z, low, skull, shade) => (y > low - 0.016 && skull(x, y, z, 0.017 + scatter(Math.floor(x * 46 + 40), Math.floor(y * 46), Math.floor(z * 46 + 40)) * 0.026) ? (scatter(Math.floor(x * 46 + 40), Math.floor(y * 46), Math.floor(z * 46 + 41)) < 0.4 ? "hairD" : "hair") : null),
  },
  twists: {
    at: (x, y, z, low, skull) => (y > low && skull(x, y, z, inRows(x) !== inRows(z + 0.015) ? 0.012 : 0.031) ? (inRows(x) !== inRows(z + 0.015) ? "hairD" : "hair") : null),
  },
  rows: {
    scalp: x => (inRows(x) ? "hairD" : "dim"),
    at: (x, y, z, low, skull) => {
      if (Math.hypot(x, y - 0.12, z + 0.112) < 0.026) return "hairD";
      if (z < -0.098 && z > -0.128 && y < 0.12 && y > -0.03 && Math.abs(Math.abs(x) - 0.02) < 0.012) return Math.round(y / 0.017) & 1 ? "hair" : "hairD";
      return y > low && inRows(x) && skull(x, y, z, 0.0125) ? "hair" : null;
    },
  },
  locs: {
    at: (x, y, z, low, skull) => {
      const a = (Math.atan2(x, z + 0.01) / Math.PI) * 11 + 40,
        gap = a % 1 < 0.3,
        c = Math.floor(a) & 1 ? "hair" : "hairL";
      if (y > low - 0.004 && skull(x, y, z, gap ? 0.013 : 0.024)) return gap ? "hairD" : c;
      if (z < 0.05 && y > -0.045 + scatter(Math.floor(a), 3) * 0.05 && y < 0.17 && (Math.abs(x) > 0.062 || z < -0.05) && skull(x, Math.max(y, 0.11), z, 0.024)) return gap ? null : c;
      return null;
    },
  },
  topknot: {
    scalp: shavenSide,
    at: (x, y, z, low, skull, shade) => (Math.hypot(x, (y - 0.262) * 1.1, z + 0.045) < 0.034 ? "hair" : Math.abs(x) < 0.052 && y > low && y > 0.13 && skull(x, y, z, 0.013) ? shade(x, y, z) : null),
  },
  crest: {
    scalp: shavenSide,
    at: (x, y, z, low, skull, shade) => (Math.abs(x) < 0.03 && y > low - 0.004 && skull(x, y, z, 0.024 + clamp((y - 0.12) / 0.1, 0, 1) * 0.026) ? shade(x, y, z) : null),
  },
};
// scars, freckles and the like, on the face as thin small boxes
function whoMarks(m, o, C, k) {
  const pale = [[C.skin[0][0] * 0.78 + 0.13, C.skin[0][1] * 0.66 + 0.08, C.skin[0][2] * 0.64 + 0.08], "skin"],
    spot = [C.skin[0].map((v, i) => v * [0.72, 0.62, 0.58][i]), "skin"],
    // how far out the face is at x, y
    out = (x, y) => (y > 0.1 ? 0.087 : 0.085) * (1 - (Math.abs(x) / 0.078) ** 2.9) ** (1 / 2.9);
  for (const q of o.marks) {
    if (q === "freckles")
      for (let i = 0; i < 13; i++) {
        const x = (scatter(i, 1) * 0.034 + 0.018) * (i & 1 ? 1 : -1),
          y = 0.088 + scatter(i, 2) * 0.03;
        bit(m, x * k, y * k, out(x, y) * k, 0.0052 * k, 0.0052 * k, 0.003 * k, spot, [0, x * 5, 0]);
      }
    if (q === "brow") (bit(m, 0.043 * k, 0.17 * k, 0.0875 * k, 0.0055 * k, 0.05 * k, 0.013 * k, pale, [0, 0.2, 0.22]), bit(m, 0.037 * k, 0.106 * k, 0.0835 * k, 0.0055 * k, 0.028 * k, 0.005 * k, pale, [0, 0.2, 0.22]));
    if (q === "cheek") (bit(m, -0.045 * k, 0.083 * k, out(0.045, 0.083) * k, 0.052 * k, 0.0058 * k, 0.005 * k, pale, [0, -0.42, 0.5]), bit(m, -0.04 * k, 0.08 * k, (out(0.04, 0.083) + 0.0005) * k, 0.006 * k, 0.018 * k, 0.005 * k, pale, [0, -0.35, 0.3]));
    if (q === "lip") bit(m, 0.017 * k, 0.058 * k, 0.0845 * k, 0.0055 * k, 0.034 * k, 0.005 * k, pale, [0, 0.05, -0.18]);
    if (q === "mole") bit(m, 0.03 * k, 0.076 * k, out(0.03, 0.08) * k, 0.0085 * k, 0.0085 * k, 0.004 * k, C.deep, [0, 0.2, 0]);
    if (q === "burn")
      for (let i = 0; i < 16; i++) {
        const y = 0.045 + scatter(i, 4) * 0.075,
          x = 0.05 + scatter(i, 5) * 0.021;
        bit(m, x * k, y * k, (out(x, y) - 0.001) * k, 0.016 * k, 0.011 * k, 0.006 * k, i % 3 ? pale : C.red, [0, 0.75, scatter(i, 6)]);
      }
  }
}

// ---------- the look, the name, the words ----------
// the full look of a list of choices, for personMake and 12a. wear: "day" or "night"
function whoLookOf(me, wear = "day") {
  me = { ...WHO_PLAIN, ...me };
  const pick = (L, i) => L[clamp(i | 0, 0, L.length - 1)],
    style = pick(WHO_STYLES, me.hair)[1],
    grey = clamp((me.age - 40) / 32, 0, 0.92) * (me.hairC > 8 ? 0.3 : 1),
    hair = pick(WHO_HAIR, me.hairC).map((v, i) => lerp(v, [0.6, 0.58, 0.56][i], grey)),
    jacket = WHO_DYES[me.jacket] || WHO_DYES.slate,
    neck = pick(WHO_NECKS, me.neck)[1],
    cuff = pick(WHO_CUFFS, me.cuff),
    o = {
      make: 2, h: me.h, build: me.build, fat: me.fat, broad: me.broad, fem: !!me.curved, skin: "w" + clamp(me.skin | 0, 0, 11), hair, style,
      chin: pick(WHO_JAWS, me.jaw)[1], nose: pick(WHO_NOSES, me.nose)[1], browH: pick(WHO_BROWS, me.brow)[1], brow: me.brow === 4 ? "none" : "plain", eyeCut: pick(WHO_EYES, me.eyes)[1],
      wide: me.wide, gaunt: me.hollow, old: me.age >= 58, marks: pick(WHO_MARKS, me.marks)[1], ...pick(WHO_BEARDS, me.beard)[1],
      top: "jacket", suit: jacket, under: pick(WHO_SHIRTS, me.shirt), dark: pick(WHO_LEGS, me.legs), acc: cuff, patch: [0.24, 0.19, 0.16], side: 1, knees: !!me.knees, bootTop: 0.55, ...neck,
    }; // prettier-ignore
  if (o.scarf) o.scarf = cuff.map(v => v * 0.8);
  if (o.hoodDown) o.cap = jacket.map(v => v * 0.85);
  if (style === "bound" || style === "knit") Object.assign(o, { hat: style, style: style === "bound" ? "bald" : "short", cap: style === "bound" ? cuff.map(v => v * 0.85) : [0.29, 0.28, 0.3], hoodDown: undefined }); // prettier-ignore
  if (wear === "night") Object.assign(o, { top: "jersey", suit: [0.36, 0.4, 0.47], under: [0.36, 0.4, 0.47], dark: [0.31, 0.35, 0.42], patch: undefined, knees: false, bare: true, scarf: undefined, roll: false, hoodDown: undefined, goggles: false }); // prettier-ignore
  return o;
}
const whoLook = wear => whoLookOf(fact("you.look"), wear);
const whoSkin = () => rgbHex(SKINS[whoLook().skin]);
const whoVoice = () => fact("you.voice") || "mid";
const youName = () => fact("you.name") || "Sarn";
// she, he or they; also "them", "their", "is", "has" as they go with it
const youThey = (w = "they") => (WHO_THEY[fact("you.they")] || WHO_THEY.they)[Math.max(0, ["they", "them", "their", "is", "has"].indexOf(w))];
// the clothes of 08c, in your colours and your skin: before your arms and body are built
function whoWear(me = fact("you.look")) {
  WALK.eye = me ? clamp(1.66 + (whoLookOf(me).h - 1.75) * 0.5, 1.56, 1.76) : 1.66; // (as tall as you are, as far as seats and doors allow)
  if (!me) return;
  const o = whoLookOf(me);
  SKINS.you = SKINS[o.skin];
  OWN.build = [0.92, 1, 1.08][clamp(me.build ?? 1, 0, 2)] + clamp(o.fat, 0, 1) * 0.08;
  for (const w of ["night", "day"]) Object.assign(WEARS[w], { skin: "you", fat: Math.min(0.55, o.fat), hair: o.hair });
  Object.assign(WEARS.day, { suit: o.suit, under: o.under, dark: o.dark, acc: o.acc, knees: o.knees });
}
// build your own arms and body again, here and now (after a choice, or for a save with another look)
function whoArms() {
  whoWear();
  ownLook(); // (08b makes your hands and your body again from WEARS)
}

// ---------- people by chance ----------
// a good stranger: things that go together, no two alike
function whoRandom() {
  const R = Math.random,
    n = k => Math.floor(R() * k),
    of = (...L) => L[n(L.length)],
    curved = R() < 0.5 ? 1 : 0,
    age = Math.round(19 + (R() * 0.6 + R() * 0.4) * 52),
    skin = n(12),
    hair = skin < 6 ? of(0, 1, 6, 7, 8, 9, 11, 12, 12, 13, 13, 14, 14, 15, 15, 16, 17) : of(0, 0, 1, 4, 4, 5, 6, 7, 8, 9, 10, 11, 11, 15, 16, 17),
    f = R() + R() - 1;
  return {
    h: +(curved ? 1.55 + R() * 0.27 : 1.6 + R() * 0.32).toFixed(2), fat: +(f * (f > 0 ? 0.95 : 0.8)).toFixed(2), build: of(0, 1, 1, 2), broad: +(0.88 + R() * 0.26).toFixed(2), curved,
    age, skin, jaw: n(5), nose: n(5), brow: of(0, 0, 1, 2, 3), eyes: n(5), wide: +(0.94 + R() * 0.12).toFixed(2), hollow: +(Math.max(0, R() - 0.3)).toFixed(2),
    beard: curved || R() < 0.4 ? 0 : 1 + n(4), marks: R() < 0.45 ? 0 : 1 + n(7), hair: !curved && age > 45 && R() < 0.3 ? 3 : hair, hairC: R() < 0.12 ? of(9, 10) : skin < 6 ? of(0, 0, 1, 1, 2) : of(0, 1, 2, 3, 4, 5, 6),
    jacket: of(...Object.keys(WHO_DYES)), shirt: n(4), legs: n(4), cuff: n(6), neck: of(0, 0, 1, 2, 3), knees: of(0, 1, 1),
  }; // prettier-ignore
}

// ---------- the rows of the builder ----------
// a row: { say, get, set, and one of: list (names), low/high/step/tell (a slider), dots (colours) }
const whoPick = (say, k, L) => ({ say, list: L.map(q => q[0]), get: () => WHO.me[k], set: v => (WHO.me[k] = v) });
const whoSlide = (say, k, low, high, step, tell) => ({ say, low, high, step, tell, get: () => WHO.me[k], set: v => (WHO.me[k] = v) });
const whoDots = (say, k, dots, keys) => ({ say, dots, get: () => (keys ? keys.indexOf(WHO.me[k]) : WHO.me[k]), set: v => (WHO.me[k] = keys ? keys[v] : v) });
const whoHex = c => (typeof c === "string" ? "#" + c : `rgb(${c.map(v => Math.round(Math.min(1, v * 1.25) * 255)).join(" ")})`);
const WHO_TABS = [
  ["Body", 0, [
    whoPick("Shape", "curved", [["Straight"], ["Curved"]]),
    whoSlide("Height", "h", 1.52, 1.96, 0.01, v => Math.round(v * 100) + " cm"),
    whoSlide("Weight", "fat", -1, 1, 0.05, v => (v < -0.6 ? "Bony" : v < -0.2 ? "Lean" : v < 0.25 ? "Even" : v < 0.6 ? "Heavy" : "Fat")),
    whoSlide("Shoulders", "broad", 0.86, 1.16, 0.01, v => (v < 0.94 ? "Narrow" : v < 1.05 ? "Even" : "Broad")),
    whoPick("Limbs", "build", [["Thin"], ["Even"], ["Strong"]]),
    whoDots("Skin", "skin", WHO_SKINS),
    whoSlide("Age", "age", 18, 78, 1, v => String(v)),
  ]],
  ["Face", 1, [
    whoPick("Jaw", "jaw", WHO_JAWS),
    whoPick("Nose", "nose", WHO_NOSES),
    whoPick("Eyes", "eyes", WHO_EYES),
    whoPick("Brows", "brow", WHO_BROWS),
    whoSlide("Width", "wide", 0.92, 1.08, 0.01, v => (v < 0.97 ? "Narrow" : v < 1.03 ? "Even" : "Wide")),
    whoSlide("Cheeks", "hollow", 0, 0.8, 0.05, v => (v < 0.25 ? "Full" : v < 0.45 ? "Even" : "Hollow")),
    whoPick("Marks", "marks", WHO_MARKS),
  ]],
  ["Hair", 1, [
    whoPick("Hair", "hair", WHO_STYLES),
    whoDots("Colour", "hairC", WHO_HAIR),
    whoPick("Beard", "beard", WHO_BEARDS),
  ]],
  ["Clothes", 0.35, [
    whoDots("Jacket", "jacket", Object.values(WHO_DYES), Object.keys(WHO_DYES)),
    whoDots("Shirt", "shirt", WHO_SHIRTS),
    whoDots("Cuffs", "cuff", WHO_CUFFS),
    whoDots("Trousers", "legs", WHO_LEGS),
    whoPick("Neck", "neck", WHO_NECKS),
    whoPick("Knees", "knees", [["Plain"], ["Patched"]]),
  ]],
  ["Name", 0.8, [
    { say: "Name", word: true, get: () => WHO.name, set: v => (WHO.name = v) },
    { say: "Others say", list: ["She", "He", "They"], get: () => ["she", "he", "they"].indexOf(WHO.they), set: v => (WHO.they = ["she", "he", "they"][v]), still: true },
    { say: "Voice", list: WHO_VOICES.map(q => q[0]), get: () => Math.max(0, WHO_VOICES.findIndex(q => q[1] === WHO.voice)), set: v => ((WHO.voice = WHO_VOICES[v][1]), whoSpeak()), still: true },
  ]],
]; // prettier-ignore
// the tabs there are: with your night clothes on there are no clothes to choose; later in the game only hair and clothes
const whoTabs = () => (WHO.again ? [2, 3] : [0, 1, 2, 4]);
// a line in your own voice
const whoSpeak = () => typeof voiceSay === "function" && voiceSay("Thirty-one. That's me.", null, WHO.voice, "you");

// ---------- opening and leaving ----------
// a clean place, and nothing left of an older story but you: the story then begins right here, in front of the glass (the film before it, 36d, asks this first)
function whoClean() {
  if (PLACE === BOOT.pure) return;
  if (QUEST.on) (saveNow(), (WHO.back = true));
  if (TALK.on) ((TALK.done = null), talkShut());
  HUD.end = QUEST.on = WITH.on = false;
  WORLD.mem = {};
  ledgerIn(Object.fromEntries(Object.entries(LEDGER.facts).filter(([k]) => k.startsWith("you."))));
  placeStart("berth-row");
}
// from the menu: the radio on your sink (36c), then make your character, then the story begins. skip: straight to the glass (tools)
function whoBegin(skip) {
  radioStop();
  callSafe("soundStart", soundStart);
  whoClean();
  whoOpen(() => playFresh());
  morningBegin();
  if (skip) morningSkip();
}
// again: later in the game you look in the mirror once more: only hair and clothes, and nothing begins
function whoOpen(done, again = false) {
  if (PLACE.id !== "berth-row") placeStart("berth-row");
  if (SCENES.place !== PLACE) sceneOpen();
  if (!again) menuShut();
  const M = spot("mirror");
  Object.assign(WHO, { on: true, done, again, morning: null, page: "look", tab: again ? 2 : 0, row: 0, t: 0, near: 0, turn: 0, spin: 0, px: 0, py: 0, hx: 0, hy: 0, act: null, last: 0, side: undefined, me: { ...WHO_PLAIN, ...(fact("you.look") || {}) } });
  for (const k of ["name", "they", "voice", "from", "why", "owes"]) WHO[k] = fact("you." + k) || WHO[k];
  // your body comes to the mirror; where it was, it goes back to if you leave without a choice
  WHO.was = { x: BODY.x, y: BODY.y, z: BODY.z, yaw: BODY.yaw, wear: HANDS.wear, pose: BODY.pose, gaze: BODY.gaze };
  BODY.pose = BODY.gaze = null;
  ACT = null;
  for (const s of [-1, 1]) Object.assign(HANDS.arms[s], { goal: null, from: null, k: 0 });
  HANDS.wear = again ? "day" : "night"; // (the first time you have just got up)
  HUD.menu = "who";
  HUD.rows = [];
  if (document.pointerLockElement) document.exitPointerLock();
  whoMake(true);
  whoPage();
}
// your body again after a choice. now: at once; else a little every frame, the old one stays until the new one is whole.
// part: only what the row can change ("head", "body"; else all of you)
function whoMake(now, part) {
  whoWear(WHO.me);
  selfSize();
  WHO.dayMade = false;
  WHO.part = WHO.work && WHO.part !== part ? undefined : part;
  const P = WHO.part;
  WHO.work = selfSteps(m => (m.wear === "" ? P !== "body" : m.wear === HANDS.wear && P !== "head"));
  WHO.hands = P !== "head";
  whoWork(now ? 1e9 : 5);
}
function whoWork(ms) {
  if (!WHO.work) return;
  const t0 = performance.now();
  let r;
  do r = WHO.work.next();
  while (!r.done && performance.now() - t0 < ms);
  if (!r.done) return;
  WHO.work = null;
  if (WHO.hands) ownLook({}, false);
}
// your day clothes too, after your look: the maker the first time builds only what you have on
function whoDay() {
  if (WHO.again || WHO.dayMade) return;
  WHO.dayMade = true;
  WHO.work = selfSteps(m => m.wear === "day");
  WHO.hands = true;
}
// done choosing: at the sink you straighten up first (36c); else out at once
const whoLeave = () => (WHO.morning && !WHO.again ? morningUp() : whoShut());
// something was chosen: your body changes, and your hand goes to what you changed
const WHO_DOES = { Hair: "hair", Colour: "hair", Beard: "chin", Jaw: "chin", Nose: "cheek", Eyes: "brow", Brows: "brow", Width: "cheek", Cheeks: "cheek", Marks: "cheek", Skin: "cheek", Age: "cheek", Jacket: "collar", Shirt: "collar", Neck: "collar", Cuffs: "cuff" }; // prettier-ignore
function whoChanged(row) {
  if (row && row.still) return;
  LATER = null;
  const tab = WHO_TABS[WHO.tab][0];
  whoMake(false, !row || row.say === "Skin" ? undefined : tab === "Face" || tab === "Hair" ? "head" : row.say === "Age" ? "head" : tab === "Clothes" ? "body" : undefined);
  if (row && WHO_DOES[row.say]) whoDoes(WHO_DOES[row.say]);
}
// a small thing your hands do before the mirror: to your hair, your cheek, chin or brow, tug your collar, look at a cuff
const WHO_AT = { hair: [-0.062, 0.1, 0.0, -0.75, 0.62, 0.12], cheek: [-0.072, -0.04, 0.0, -0.8, -0.05, 0.55], brow: [-0.06, 0.035, 0.005, -0.72, 0.2, 0.62], chin: [-0.03, -0.09, 0.012, -0.35, -0.45, 0.8] }; // where on your head [left, up, ahead of your eyes], and the way out of it
function whoDoes(what) {
  const old = WHO.act;
  if (old && old.what === what && old.t < 1.6) return void (old.t = Math.min(old.t, 0.7)); // (it stays there while you go on)
  if (old) for (const s of old.s) handFree(s, 0.4);
  const A = (WHO.act = { what, t: 0, s: what === "collar" ? [1, -1] : [1] });
  for (const s of A.s) {
    const out = [0, 0, 0],
      way = [0, 0, 0],
      up = [0, 0, 0];
    // a point and a way of your head or chest, in the world
    const put = (o, x, y, z, p) => {
      const M = p === "chest" ? SELF.parts.chest[0].mat : SELF.parts.skull[0].mat;
      for (let i = 0; i < 3; i++) o[i] = M[i] * x + M[4 + i] * y + M[8 + i] * z;
      return M;
    };
    if (what === "collar" || what === "cuff") {
      const c = what === "cuff";
      handTouch(s, {
        at: () => {
          const tug = Math.sin(clamp(A.t - 0.55, 0, 1.2) * 7) * 0.012,
            k = SELF.k,
            M = put(out, c ? 0.02 : -0.066 * s, (c ? 0.17 : 0.255 + tug) * k, (c ? 0.3 : 0.135 + SELF.fat * 0.03) * k, "chest");
          for (let i = 0; i < 3; i++) out[i] += M[12 + i];
          return out;
        },
        n: () => (put(way, c ? 0.2 : -0.25 * s, c ? 0.3 : 0.1, 1, "chest"), vec.unit(way)),
        along: () => (put(up, 0.75 * s, c ? 0.5 : 0.55, c ? 0.5 : 0, "chest"), up),
        form: c ? "loose" : "take",
      }, 0.45); // prettier-ignore
    } else {
      const q = WHO_AT[what];
      handTouch(s, {
        at: () => {
          const rub = Math.sin(Math.max(0, A.t - 0.5) * 5),
            k = SELF.hk,
            M = put(out, q[0] * k, (q[1] + 0.124 + rub * (what === "hair" ? 0.012 : 0.006)) * k, (q[2] + 0.093 - (what === "hair" ? rub * 0.022 : 0)) * k);
          for (let i = 0; i < 3; i++) out[i] += M[12 + i];
          return out;
        },
        n: () => (put(way, q[3], q[4], q[5]), vec.unit(way)),
        along: () => (put(up, what === "chin" ? 0.7 : 0.3, 1, what === "hair" ? -0.7 : 0.05), up),
        form: what === "hair" ? "flat" : "loose",
      }, 0.5); // prettier-ignore
    }
  }
}
// leave it: write down who you are, and put the berth back as it was
function whoShut(go = true) {
  const W = WHO.was;
  if (WHO.work) whoWork(1e9);
  if (go) (whoDay(), whoWork(1e9));
  if (!go && !WHO.again) radioStop(0.4);
  morningEnd();
  Object.assign(WHO, { on: false, work: null, act: null });
  SELF.look = null;
  SELF.gaze[0] = SELF.gaze[1] = 0;
  for (const s of [-1, 1]) handFree(s, 0.5);
  el("who").hidden = true;
  HUD.menu = null;
  if (go) whoKeep();
  whoWear();
  if (WHO.again) {
    // you go on from where you stand
    ownLook();
    bodyPlace(BODY.x, BODY.z, WHO.was.yaw0 ?? Math.PI, BODY.y);
    HANDS.wear = W.wear;
    return;
  }
  if (!go) {
    Object.assign(BODY, { x: W.x, y: W.y, z: W.z, yaw: W.yaw, hip: W.yaw, pose: W.pose, gaze: W.gaze, old: [W.x, W.y, W.z], fresh: true });
    HANDS.wear = W.wear;
    const back = WHO.back && saveLoad(); // (you were in the middle of a story: back to it)
    WHO.back = false;
    return (back || ownLook(), menuOpen(back ? "pause" : "start"));
  }
  WHO.back = false;
  // you stay where you stand: 15-quest puts you just there (questStood)
  WHO.left = morningStood();
  whoArms();
  WHO.done && WHO.done();
  QUEST.cells = BACKGROUNDS[fact("you.from")].cells ?? QUEST.cells;
}
function whoKeep() {
  const name = (WHO.name || "").trim().slice(0, 18) || WHO_NAMES[0];
  for (const [k, v] of [["look", { ...WHO.me }], ["name", name], ["they", WHO.they], ["voice", WHO.voice], ["from", WHO.from], ["why", WHO.why || "debt"], ["owes", WHO.owes || "hob"]]) factSet("you." + k, v); // prettier-ignore
}

// ---------- every frame ----------
const WHO_CAM = { eye: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, fov: 0.8, fade: 1, nod: [0, 0, 0] };
// you before the mirror, out of your own eyes (10-main asks this while WHO.on)
function whoDraw() {
  const M = spot("mirror"),
    dt = clamp(time - (WHO.last || time), 0, 0.1),
    C = WHO_CAM,
    b = BODY;
  WHO.last = time;
  WHO.t += dt;
  whoWork(6);
  if (WHO.morning) return whoShow(C, dt, morningFrame(C, dt)); // (the first time: at your sink, 36c)
  const near = WHO.page === "look" ? WHO_TABS[WHO.tab][1] : 0,
    tall = innerWidth < innerHeight,
    ease = r => (WHO.t < 0.05 ? 1 : 1 - Math.exp(-r * dt));
  WHO.near = lerp(WHO.near, near, ease(4));
  if (!WHO.held) WHO.turn += (WHO.spin *= Math.exp(-4 * dt)) * dt;
  if (!WHO.held && Math.abs(WHO.spin) < 0.02 && Math.abs(WHO.turn) < 0.12) WHO.turn *= 1 - ease(3);
  WHO.hx = lerp(WHO.hx, WHO.px, ease(5)); // your head goes a little after the mouse
  WHO.hy = lerp(WHO.hy, WHO.py, ease(5));
  const n = WHO.near,
    turn = WHO.turn,
    face = M.yaw,
    far = lerp(tall ? 1.75 : 1.42, tall ? 0.62 : 0.5, n), // a step back for the whole of you, close by for your face
    sway = WHO.hx * 0.035 + Math.sin(time * 0.43) * 0.004;
  // your body: it breathes, shifts its weight, and turns with a drag
  b.x = M.at[0] - Math.cos(face) * far;
  b.z = M.at[2] - Math.sin(face) * far;
  b.y = PLACE.ground ? PLACE.ground(b.x, b.z) : 0;
  b.old[0] = b.x;
  b.old[1] = b.y;
  b.old[2] = b.z;
  b.vx = b.vz = b.pace = b.low = b.lift = b.step = 0;
  b.yaw = b.hip = face + turn * 0.9 + WHO.hx * 0.1;
  b.fresh = true;
  C.eye[0] = b.x - Math.sin(face) * sway;
  C.eye[1] = b.y + WALK.eye + Math.sin(time * 1.35) * 0.0022 - WALK.bob * 2 * 0 - Math.abs(WHO.hx) * 0.004;
  C.eye[2] = b.z + Math.cos(face) * sway;
  // you look at the glass; it stands to the right, the words to the left of it (a phone held upright: the words are below)
  C.fov = tall ? lerp(1.25, 0.8, n) : lerp(0.84, 0.6, n);
  const wide = Math.tan(C.fov / 2) * (innerWidth / innerHeight),
    side = tall ? 0 : Math.atan(wide * (WHO.page === "look" ? lerp(0.5, 0.42, n) : WHO.page === "from" ? 0.8 : 0.5));
  WHO.side = WHO.side === undefined || WHO.t < 0.05 ? side : lerp(WHO.side, side, ease(4));
  C.yaw = face - WHO.side + WHO.hx * 0.02;
  C.pitch = (tall ? -lerp(0.5, 0.2, n) : -lerp(0.235, 0.015, n)) + WHO.hy * 0.015;
  // your head turns with the mouse, all the way with a drag; your eyes stay on the glass as long as they can
  const L = (SELF.look ||= { yaw: 0, pitch: 0 });
  L.yaw = face + turn + WHO.hx * 0.42;
  L.pitch = WHO.hy * 0.24 + Math.sin(time * 0.61) * 0.006;
  SELF.gaze[0] = clamp((turn + WHO.hx * 0.42) * 2.4, -1, 1);
  SELF.gaze[1] = clamp(-WHO.hy * 1.2, -1, 1);
  whoShow(C, dt, dt);
}
// your hands and your body as they are now, and the picture out of your eyes C. step: the time your hands go on by
function whoShow(C, dt, step) {
  if (!WHO.on) return; // (you straightened up: you play)
  const M = spot("mirror"),
    A = WHO.act;
  if (A && (A.t += dt) > 1.7) {
    for (const s of A.s) WHO.morning ? handTouch(s, morningGrip(s), 0.55) : handFree(s, 0.55); // (back to the sink)
    WHO.act = null;
  }
  handsTick(step);
  const third = SET.third;
  SET.third = 0; // (you are in your own eyes here)
  VIEW.k = 0;
  if (!WHO.morning) M.lamp.on = lerp(M.lamp.on, 1, 1 - Math.exp(-6 * (WHO.t < 0.05 ? 9 : dt)));
  M.lamp.face && (M.lamp.face.glow = 0.4 * M.lamp.on);
  handsPlace(C);
  for (const m of WRIST.list) m.hidden = true;
  selfPlace(C);
  SET.third = third;
  radioDress(dt);
  drawFrame(C, time);
  if (WHO.page === "radio") morningPrompt();
}
// later in the game: the tube over the mirror burns while you stand before it
function whoLamp(dt) {
  if (WHO.ease > 0) WHO.ease = Math.max(0, WHO.ease - dt / 1.6);
  const M = PLACE.id === "berth-row" && PLACE.story && PLACE.story.mirror;
  if (!M || !M.lamp) return;
  const x = BODY.x - M.at[0],
    to = x > 0 && x < 2.3 && Math.abs(BODY.z - M.at[2]) < 1.3 && !BODY.pose ? 1 : 0;
  if (Math.abs(M.lamp.on - to) < 0.002) return;
  M.lamp.on = to > M.lamp.on ? Math.min(to, M.lamp.on + dt * 5) : Math.max(to, M.lamp.on - dt * 2);
  M.lamp.face && (M.lamp.face.glow = 0.02 + 0.38 * M.lamp.on);
}

// ---------- the words over it ----------
const whoEsc = s => String(s).replace(/[&<>"]/g, c => "&#" + c.charCodeAt(0) + ";");
function whoRowHtml(r, i) {
  const v = r.get(),
    on = i === WHO.row ? " on" : "";
  let mid = "";
  if (r.word) mid = `<input id="whoname" maxlength="18" spellcheck="false" autocomplete="off" value="${whoEsc(v)}"><button class="other" data-other="1">Another</button>`;
  else if (r.dots) mid = `<span class="dots">${r.dots.map((c, j) => `<button data-v="${j}" class="${j === v ? "on" : ""}" style="background:${whoHex(c)}" aria-label="${r.say} ${j + 1}"></button>`).join("")}</span>`; // prettier-ignore
  else if (r.list) mid = `<button data-d="-1" aria-label="Back">‹</button><b>${r.list[v] ?? ""}</b><button data-d="1" aria-label="On">›</button>`;
  else mid = `<input type="range" min="${r.low}" max="${r.high}" step="${r.step}" value="${v}" aria-label="${r.say}"><b>${r.tell(v)}</b>`;
  return `<div class="row${on}${r.dots ? " wide" : ""}" data-i="${i}"><i>${r.say}</i>${mid}</div>`;
}
// write the page you are on
function whoPage() {
  let e = document.getElementById("who");
  if (!e) {
    e = document.createElement("div");
    e.id = "who";
    document.body.appendChild(e);
    whoHands(e);
  }
  e.hidden = false;
  e.className = WHO.page;
  if (WHO.page === "radio") morningPage(e);
  else if (WHO.page === "up") e.innerHTML = "";
  else if (WHO.page === "look")
    e.innerHTML = `<div class="side"><h2>${WHO.again ? "Your own face" : "Who looks back at you?"}</h2><nav>${whoTabs().map(i => `<button data-tab="${i}" class="${i === WHO.tab ? "on" : ""}">${WHO_TABS[i][0]}</button>`).join("")}</nav>
      <div class="rows">${WHO_TABS[WHO.tab][2].map(whoRowHtml).join("")}</div>
      <div class="foot">${WHO.again ? `<button data-do="skip" class="go">Done</button>` : `<button data-do="any">Surprise me</button><button data-do="skip">Start as you are</button><button data-do="next" class="go">${WHO.tab < WHO_TABS.length - 1 ? WHO_TABS[whoTabs()[whoTabs().indexOf(WHO.tab) + 1]][0] : "Your past"} ›</button>`}</div></div><p class="turn">Drag to turn</p>`;
  else if (WHO.page === "from")
    e.innerHTML = `<div class="cards"><h2>What were you before you became a runner?</h2><div class="six">${Object.entries(BACKGROUNDS)
      .map(
        ([id, b]) =>
          `<button data-from="${id}" class="${id === WHO.from ? "on" : ""}"><img src="content/pics/${id}.jpg" alt=""><h3>${b.name}</h3><p>${b.line}</p><p class="can">${b.can}</p><p class="cost">${b.cost}</p></button>`,
      )
      .join("")}</div><div class="foot"><button data-do="back">‹ Mirror</button><button data-do="next" class="go">This was me ›</button></div></div>`;
  else {
    const q = ASKED[WHO.page === "why" ? 0 : 1],
      now = WHO[WHO.page];
    e.innerHTML = `<div class="side ask"><h2>${q.ask}</h2><div class="three">${q.answers.map(([id, w, s]) => `<button data-answer="${id}" class="${id === now ? "on" : ""}"><b>${w}</b><p>${s}</p></button>`).join("")}</div>
      <div class="foot"><button data-do="back">‹ Back</button></div></div>`;
  }
}
// only one row again (so a slider you drag is not taken from under your finger)
function whoRow(i) {
  const r = WHO_TABS[WHO.tab][2][i],
    e = document.querySelector(`#who .row[data-i="${i}"]`);
  if (!e) return;
  if (r.tell) return ((e.querySelector("b").textContent = r.tell(r.get())), (e.querySelector("input").value = r.get()));
  const t = document.createElement("div");
  t.innerHTML = whoRowHtml(r, i);
  e.replaceWith(t.firstChild);
}
// mark row i as the one the keys change
function whoMark(i) {
  WHO.row = i;
  document.querySelectorAll("#who .row").forEach((e, j) => e.classList.toggle("on", j === i));
}
// one further or back on row i
function whoTurn(i, d) {
  const r = WHO_TABS[WHO.tab][2][i];
  if (!r || r.word) return;
  const n = (r.list || r.dots || []).length;
  r.set(n ? (r.get() + d + n) % n : clamp(+(r.get() + d * r.step * (r.step < 0.05 ? 2 : 1)).toFixed(3), r.low, r.high));
  whoRow(i);
  whoChanged(r);
}
const whoGo = page => ((WHO.page = page), (WHO.row = 0), whoPage());
// the buttons at the bottom
function whoDo(what) {
  sfx("switch", null, 0.25);
  if (what === "any") {
    WHO.me = whoRandom();
    if (WHO.tab === 4 || !WHO.named) ((WHO.name = whoName()), (WHO.voice = WHO_VOICES[Math.floor(Math.random() * WHO_VOICES.length)][1]));
    whoChanged();
    whoPage();
  } else if (what === "skip") whoLeave();
  else if (what === "back") whoGo({ from: "look", why: "from", owes: "why" }[WHO.page]);
  else if (WHO.page === "look") WHO.tab < WHO_TABS.length - 1 ? whoTab(whoTabs()[whoTabs().indexOf(WHO.tab) + 1]) : whoGo("from");
  else if (WHO.page === "from") whoGo("why");
}
const whoTab = i => ((WHO.tab = i), (WHO.row = 0), whoPage());
// a name nobody just had
function whoName() {
  let n;
  do n = WHO_NAMES[Math.floor(Math.random() * WHO_NAMES.length)];
  while (n === WHO.name);
  return n;
}
function whoAnswer(id) {
  sfx("switch", null, 0.25);
  WHO[WHO.page] = id;
  WHO.page === "why" ? whoGo("owes") : whoLeave();
}
// mouse and finger
function whoHands(e) {
  e.addEventListener("click", ev => {
    if (WHO.page === "radio" || WHO.page === "up") return; // (36c hears the pointer itself: the mouse may be locked)
    const b = ev.target.closest("button"),
      row = ev.target.closest(".row");
    if (row) whoMark(+row.dataset.i);
    if (!b) return;
    const d = b.dataset,
      i = row ? +row.dataset.i : 0;
    if (d.tab) return (sfx("switch", null, 0.2), whoTab(+d.tab));
    if (d.do) return whoDo(d.do);
    if (d.answer) return whoAnswer(d.answer);
    if (d.from) {
      if (WHO.from === d.from) return;
      WHO.from = d.from;
      sfx("switch", null, 0.25);
      return e.querySelectorAll(".six button").forEach(q => q.classList.toggle("on", q === b));
    }
    if (d.other) return ((WHO.name = whoName()), (WHO.named = true), whoRow(i));
    if (d.d) return (sfx("switch", null, 0.15), whoTurn(i, +d.d));
    if (d.v) {
      const r = WHO_TABS[WHO.tab][2][i];
      r.set(+d.v);
      whoRow(i);
      whoChanged(r);
    }
  });
  e.addEventListener("input", ev => {
    const i = +ev.target.closest(".row").dataset.i,
      r = WHO_TABS[WHO.tab][2][i];
    if (r.word) return ((WHO.name = ev.target.value), (WHO.named = true));
    r.set(+ev.target.value);
    ev.target.parentNode.querySelector("b").textContent = r.tell(r.get());
    whoChanged(r);
  });
  // a drag on the mirror turns you
  e.addEventListener("pointerdown", ev => {
    if (WHO.page === "radio" || (ev.target !== e && !ev.target.classList.contains("turn"))) return;
    WHO.held = { id: ev.pointerId, x: ev.clientX };
    e.setPointerCapture(ev.pointerId);
    e.classList.add("held");
  });
  e.addEventListener("pointermove", ev => {
    if (ev.pointerType === "mouse") ((WHO.px = (ev.clientX / innerWidth) * 2 - 1), (WHO.py = 1 - (ev.clientY / innerHeight) * 2));
    if (!WHO.held || WHO.held.id !== ev.pointerId) return;
    const dx = ev.clientX - WHO.held.x;
    WHO.held.x = ev.clientX;
    WHO.turn += dx * 0.007;
    WHO.spin = clamp(dx * 0.2, -4, 4);
  });
  for (const t of ["pointerup", "pointercancel"]) e.addEventListener(t, () => (WHO.held = null));
}
// keys, before anybody else hears them
addEventListener(
  "keydown",
  ev => {
    if (!WHO.on || ev.metaKey || ev.ctrlKey || ev.altKey || ev.code === "F3") return;
    ev.stopImmediatePropagation();
    const c = ev.code,
      typing = document.activeElement && document.activeElement.id === "whoname",
      L = WHO.page === "from" ? Object.keys(BACKGROUNDS) : null;
    if (WHO.page === "up" || (c === "Escape" && WHO.page === "radio" && morningFree())) return;
    if (c === "Escape") return typing ? document.activeElement.blur() : WHO.page === "look" || WHO.page === "radio" ? whoShut(false) : whoDo("back");
    if (typing && c !== "Enter" && c !== "Tab" && c !== "ArrowUp" && c !== "ArrowDown") return;
    const x = c === "ArrowRight" || c === "KeyD" ? 1 : c === "ArrowLeft" || c === "KeyA" ? -1 : 0,
      y = c === "ArrowDown" || c === "KeyS" ? 1 : c === "ArrowUp" || c === "KeyW" ? -1 : 0;
    if (x || y || ["Tab", "Enter", "Space"].includes(c)) ev.preventDefault();
    if (typing) document.activeElement.blur();
    whoKey(x, y, c === "Tab" ? (ev.shiftKey ? -1 : 1) : 0, (c === "Enter" || c === "Space" || c === "KeyE") && !ev.repeat, L);
  },
  true,
);
// one step with keys or a pad: across, down, a tab, yes
function whoKey(x, y, tab, yes) {
  if (WHO.page === "up") return;
  if (WHO.page === "radio") {
    if (yes) morningPress();
  } else if (WHO.page === "look") {
    const n = WHO_TABS[WHO.tab][2].length;
    const T = whoTabs();
    if (tab) return whoTab(T[(T.indexOf(WHO.tab) + tab + T.length) % T.length]);
    if (y) whoMark((WHO.row + y + n) % n);
    if (x) whoTurn(WHO.row, x);
    if (yes) whoDo("next");
  } else if (WHO.page === "from") {
    const L = Object.keys(BACKGROUNDS);
    if (x || y) document.querySelector(`#who [data-from="${L[(L.indexOf(WHO.from) + x + y * 3 + 6) % 6]}"]`).click();
    if (yes) whoDo("next");
  } else {
    const L = ASKED[WHO.page === "why" ? 0 : 1].answers.map(a => a[0]);
    if (y || x) ((WHO[WHO.page] = L[(L.indexOf(WHO[WHO.page]) + (y || x) + (L.indexOf(WHO[WHO.page]) < 0 && (y || x) < 0 ? 4 : 3)) % 3]), whoPage());
    if (yes) whoAnswer(WHO[WHO.page] || L[0]);
  }
}
// a pad: cross to choose, A yes, B back, shoulders the tabs, X by chance, the right stick turns you
function whoPad(hit, rx, dt, ry) {
  if (WHO.page === "radio") morningLook(rx * Math.abs(rx) * 2.9 * dt * SET.look, ry * Math.abs(ry) * 2.1 * dt * SET.look);
  else WHO.turn += rx * 2.5 * dt;
  whoKey(hit(15) ? 1 : hit(14) ? -1 : 0, hit(13) ? 1 : hit(12) ? -1 : 0, hit(5) ? 1 : hit(4) ? -1 : 0, hit(0));
  if (WHO.on && hit(2) && WHO.page === "look") whoDo("any");
  else if (WHO.on && hit(2) && WHO.page === "radio") morningPress();
  if (WHO.on && hit(1) && WHO.page !== "up") WHO.page === "look" || WHO.page === "radio" ? whoShut(false) : whoDo("back");
}

// ---------- what your background can do: canDo("lift") and ready-made rows for PLACE.uses ----------
const CAN = { lift: "hauler", house: "fallen", rounds: "guard", steal: "thief", words: "choir", mend: "tinker" };
const canDo = what => fact("you.from") === CAN[what] || (what === "steal" && skill("fingers")); // (Light fingers, 24, can be learned)
// hauler: a jammed door gives way to your shoulder
const whoForce = (door, done) => ({
  at: () => [door.at[0] + (door.open > 0.1 ? doorEdge(door) : 0), 1.3, door.at[2]],
  near: 1.8,
  name: "Jammed door",
  say: () => (canDo("lift") && door.open < 0.95 && !door.forced ? "Force it open" : ""),
  touch: () => ({ ...doorTouch(door, "flat"), hold: 0.9, stand: [door.at[0] + (door.open > 0.1 ? doorEdge(door) : 0) - 0.12, door.at[2] + (Math.sign(BODY.z - door.at[2]) || 1) * 0.62] }),
  go: () => {
    door.forced = true;
    door.stuck = door.locked = door.fixed = false;
    door.rate = 0.5;
    door.shake = 0.5;
    BODY.lift -= 0.05;
    sfx("rattle", door.at, 0.9);
    worldAfter(0.35, () => (doorSet(door, true), sfx("locker", door.at, 1), done && done()));
  },
});
// the spot on the side of a thing that your eyes meet (its middle lies inside it, out of sight and out of reach)
function whoSide(m) {
  const dx = m.at[0] - BODY.x,
    dz = m.at[2] - BODY.z,
    l = len2(dx, dz) || 1;
  if (canDo("lift") && l < 3)
    for (const h of [0.95, 0.7, 0.45]) {
      const y = m.at[1] + h,
        t = useRay([BODY.x, y, BODY.z], [dx / l, 0, dz / l], l);
      if (t < l - 0.05) return [BODY.x + (dx / l) * t, y, BODY.z + (dz / l) * t];
    }
  return [m.at[0], m.at[1] + 0.9, m.at[2]];
}
// hauler: something heavy goes [dx, dz] metres over the deck, once, at the pace of your legs
const whoShove = (m, [dx, dz], done) => ({
  at: () => whoSide(m),
  near: 1.9,
  say: () => (canDo("lift") && !m.shoved ? "Shove it aside" : ""),
  touch: () => {
    const l = len2(dx, dz) || 1;
    const at = whoSide(m);
    return { at, n: [-dx / l, 0, -dz / l], form: "flat", hold: 0.9, stand: [at[0] - (dx / l) * 0.5, at[2] - (dz / l) * 0.5] };
  },
  go: () => {
    const [x, z] = [m.at[0], m.at[2]];
    let t = 0;
    m.shoved = true;
    sfx("rattle", m.at, 1);
    WHO.jobs.push(dt => {
      t = Math.min(1, t + dt / (0.6 + len2(dx, dz) * 0.7));
      m.at[0] = x + dx * smooth(t);
      m.at[2] = z + dz * smooth(t);
      if (t === 1) (sfx("land", m.at, 0.7), done && done());
      return t < 1;
    });
  },
});
// fallen: one sentence in the voice of a house, and the door opens. words: what is said inside
const whoHouse = (door, words = "At once. Forgive the wait.", done) => ({
  at: () => [door.shut + 0.3, 1.45, door.at[2]],
  near: 1.9,
  name: "Shut door",
  say: () => (canDo("house") && !door.want && !door.asked ? "Speak as a house" : ""),
  go: () => {
    door.asked = true;
    say(youVoice(), "Open. In the name of the house.", 2);
    worldAfter(2.2, () => say(voiceAt("Behind the door", "", [door.shut, 1.4, door.at[2]], "muffled"), words, 2.4));
    worldAfter(4.2, () => ((door.locked = false), doorSet(door, true), done && done()));
  },
});
// choir: the old words, and a believer answers them. to: a person or a door
const whoWords = (to, answer = "And the drift holds us. Here.", done) => {
  const where = () => (to.head ? to.head() : [to.shut + 0.3, 1.45, to.at[2]]);
  return {
    at: where,
    near: 2,
    say: () => (canDo("words") && !to.blessed ? "Say the old words" : ""),
    go: () => {
      to.blessed = true;
      say(youVoice(), "We are carried.", 1.6);
      worldAfter(1.9, () => (say(to.head ? to : voiceAt("Behind the door", "", where(), "muffled"), answer, 2.6), done && done()));
    },
  };
};
// thief: a hand in a pocket. Only from behind, and while nobody looks at your hands. o: { cells, name, got }
// (look at their back for the pocket, at their head to talk)
const whoTake = (p, o = {}) => ({
  at: () => [p.at[0], (p.base || 0) + clamp(1.62 + Math.tan(BODY.pitch) * len2(p.at[0] - BODY.x, p.at[2] - BODY.z), 0.5, 1.25 * (p.k || 1)), p.at[2]],
  near: 1.35,
  name: p.name,
  off: () => p.hidden || p.dead,
  say: () => (!canDo("steal") || fact("who.took." + p.id) || !whoBehind(p) ? "" : whoWatched(p) ? "" : "Take from the pocket"),
  touch: () => ({ at: [p.at[0] - Math.cos(p.yaw) * 0.16 - Math.sin(p.yaw) * 0.12, (p.base || 0) + 0.93 * (p.k || 1), p.at[2] - Math.sin(p.yaw) * 0.16 + Math.cos(p.yaw) * 0.12], n: [-Math.cos(p.yaw), 0, -Math.sin(p.yaw)], form: "take", hold: 0.35, time: 0.6, stand: [p.at[0] - Math.cos(p.yaw) * 0.66, p.at[2] - Math.sin(p.yaw) * 0.66] }),
  go: () => {
    factSet("who.took." + p.id);
    if (o.cells) ((QUEST.cells += o.cells), (QUEST.showCells = 4));
    if (typeof uiFound === "function" && !o.cells) uiFound(o.name || "Something", null, 1, "Taken");
    if (o.got) o.got(); // (no sound: that is the point)
  },
}); // prettier-ignore
// are you behind p, and does anybody else near have your hands in their eyes?
const whoBehind = p => Math.cos(p.yaw) * (BODY.x - p.at[0]) + Math.sin(p.yaw) * (BODY.z - p.at[2]) < -0.05;
const whoWatched = p => bodyPeople().some(q => q !== p && !q.hidden && !q.dead && !q.shut && q.feet && len2(q.at[0] - BODY.x, q.at[2] - BODY.z) < 5 && Math.cos(q.yaw + (q.headYaw || 0)) * (BODY.x - q.at[0]) + Math.sin(q.yaw + (q.headYaw || 0)) * (BODY.z - q.at[2]) > 0.8 * len2(q.at[0] - BODY.x, q.at[2] - BODY.z)); // prettier-ignore
// tinker: a panel you wake, and put to sleep again. o: { at, n, say, sleep, go(on) }
const whoPanel = o => ({
  at: o.at,
  near: 1.9,
  name: "Old panel",
  say: () => (!canDo("mend") ? "" : o.on ? o.sleep || "Put it to sleep" : o.say || "Wake it"),
  touch: { at: o.at, n: o.n, form: "take", hold: 0.7, look: o.at },
  go: () => {
    o.on = !o.on;
    sfx("spark", o.at, 0.7);
    worldAfter(0.3, () => (sfx("switch", o.at, 1), o.go(o.on)));
  },
});
// guard: where they will walk. list: [{ p, route: [[x, z], ...], off, once }]; once: a way with an end, not a round; marks on the deck run ahead of each of them, on their way round
function whoRounds(list) {
  WHO.rounds = list;
  if (!canDo("rounds") || !list.length) return;
  WHO.marks = [];
  WHO.marksIn = PLACE;
  for (let i = 0; i < Math.min(8, list.length) * 6; i++) {
    const m = new Mover("fx:round", PLACE.rooms[0], [0, -9, 0]);
    for (const e of [-1, 1]) m.box(-0.13, 0.006, -0.018, 0.05, 0.012, 0.018, [1, 0.62, 0.28], { glow: 0.16, solid: false, lampless: true, noShadow: true, turn: [0, e * 0.7, 0], pivot: [0.05, 0, 0] }); // prettier-ignore
    Object.assign(m, { fx: true, hidden: true, mat: matMove(0, -9, 0) });
    WHO.marks.push(m);
    PLACE.movers.push(m);
  }
}
const ROUND = [0, 0, 0];
// the spot `d` metres further on a route that goes round, from the point of it nearest to (x, z)
function roundAt(R, x, z, d, once) {
  let best = 1e9,
    leg = 0,
    k = 0;
  for (let i = 0; i < R.length - (once ? 1 : 0); i++) {
    const a = R[i],
      b = R[(i + 1) % R.length],
      l2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1,
      t = clamp(((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l2, 0, 1),
      q = len2(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z);
    if (q < best) ((best = q), (leg = i), (k = t));
  }
  for (let n = 0; n < 40; n++, leg++, k = 0) {
    if (once && leg >= R.length - 1) return null;
    const a = R[leg % R.length],
      b = R[(leg + 1) % R.length],
      l = len2(b[0] - a[0], b[1] - a[1]) || 1e-6;
    if (d <= l * (1 - k)) {
      k += d / l;
      ROUND[0] = lerp(a[0], b[0], k);
      ROUND[1] = lerp(a[1], b[1], k);
      ROUND[2] = Math.atan2(b[1] - a[1], b[0] - a[0]);
      break;
    }
    d -= l * (1 - k);
  }
  return ROUND;
}
function roundsTick() {
  if (!WHO.marks || WHO.marksIn !== PLACE) return;
  WHO.marks.forEach((m, i) => {
    const r = WHO.rounds[Math.floor(i / 6)],
      p = r.p;
    m.hidden = !p || !!(p.dead || p.hidden || r.route.length < 2 || (r.off && r.off()) || len2(p.at[0] - BODY.x, p.at[2] - BODY.z) > 16);
    if (m.hidden) return;
    const at = roundAt(r.route, p.at[0], p.at[2], 0.7 + (i % 6) * 0.75 + ((time * 0.9) % 0.75), r.once);
    if ((m.hidden = !at)) return;
    const [x, z, a] = at,
      c = Math.cos(a),
      s = Math.sin(a),
      M = m.mat;
    m.room = p.room;
    M[0] = c;
    M[2] = s;
    M[8] = -s;
    M[10] = c;
    m.at[0] = M[12] = x;
    m.at[1] = M[13] = p.base || 0;
    m.at[2] = M[14] = z;
  });
}
// you, as someone who speaks: under your own chin
const youVoice = () => ({ name: "You", where: "", id: "you", voice: whoVoice(), at: [BODY.x, BODY.y + 1.5, BODY.z] });

// ---------- every place: your gift there, and what takes time ----------
Object.assign(WHO, { jobs: [], place: null });
// from 10-main, every frame while you play
function whoTick(dt) {
  whoLamp(dt);
  radioDress(dt);
  if (WHO.place !== PLACE && SCENES.place === PLACE) {
    WHO.place = PLACE;
    WHO.jobs.length = 0;
    if (PLACE.id === "berth-row") {
      whoRow31();
      const M = spot("mirror");
      PLACE.uses.push({ at: [M.at[0], 1.5, M.at[2]], near: 1.5, say: () => (["mirror", "knock"].includes(QUEST.on && QUEST.step) || TALK.on || FIGHT.on ? "" : "Fix your hair and clothes"), go: () => whoOpen(null, true) });
      radioUse();
    }
    whoPeople();
    if (PLACE.rounds) whoRounds(val(PLACE.rounds)); // (a place may say itself who walks where)
  }
  for (let i = WHO.jobs.length; i--; ) if (!WHO.jobs[i](dt)) WHO.jobs.splice(i, 1);
  roundsTick();
  whoKnown(dt);
}
// ---------- who knows you: what your past costs you, and who comes back to it (content/backgrounds.js: WARY, OWED) ----------
// on coming into a place: who thinks less (or more) of you from the start, and who has something to settle with you
function whoPeople() {
  WHO.known = [];
  WHO.owed = null;
  WHO.quiet = 3;
  if (!QUEST.on) return;
  const here = id => PEOPLE.find(p => p.id === id);
  for (const w of WARY[fact("you.from")] || []) {
    const p = w.at === PLACE.id && here(w.id);
    if (!p) continue;
    if (!fact("who.wary." + w.id)) (mindFeel(w.id, { trust: w.trust }), factSet("who.wary." + w.id, "seen"));
    WHO.known.push({ p, w, next: 0 });
  }
  for (const o of OWED) {
    const p = o.at === PLACE.id && fact(o.key) === o.is && here(o.id);
    if (!p || !o.open(fact("who.owed." + o.is))) continue;
    WHO.owed = { p, o, called: false };
    PLACE.uses.unshift({ at: () => [p.pos[0], p.neck.p[1], p.pos[2]], near: 2.3, say: () => (WHO.owed && WHO.owed.o === o && !p.hidden && !TALK.on ? o.name : ""), go: () => whoSettle(p, o) });
  }
}
// the talk with the one who has something to settle; it is over when an answer was given
function whoSettle(p, o) {
  personLook(p, "you");
  WHO.owed.called = true;
  talkOpen(p, val(o.tree), () => {
    personLook(p, null);
    if (fact("who.owed." + o.is)) WHO.owed = null;
  });
}
// can this one see you from where they are, near enough to speak?
const whoNear = (p, far) => !p.hidden && !p.dead && Math.abs(p.pos[1] - BODY.y) < 1.5 && len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z) < far && useSees([...p.head()], USE_CAM.eye);
// four times a second: they look a second time, and say it once
function whoKnown(dt) {
  if (!WHO.known || (WHO.beat = (WHO.beat || 0) - dt) > 0) return;
  WHO.beat = 0.25;
  WHO.quiet -= 0.25;
  if (BODY.pose || HUD.menu || TALK.on) return;
  const story = HUD.bubbles.some(b => /^(you|man|hob)$/.test(b.person.id)), // (never into a line of the story)
    calm = WHO.quiet <= 0 && !story && !HUD.bubbles.some(b => b.person.pos && len2(b.person.pos[0] - BODY.x, b.person.pos[2] - BODY.z) < 5.5); // (nor of somebody close by, for a while)
  if (calm && WHO.owed && !WHO.owed.called && whoNear(WHO.owed.p, 4.5)) {
    WHO.owed.called = true;
    WHO.quiet = 9;
    mindGlance(WHO.owed.p, "you", 5);
    return say(WHO.owed.p, WHO.owed.o.call, 2.8);
  }
  for (const k of WHO.known) {
    if (((k.next -= 0.25) > 0 && k.said) || !whoNear(k.p, 5.5) || (/^lane/.test(k.w.id) && LANE.away)) continue; // (the moment you slip by is yours)
    if (k.next <= 0) ((k.next = 7), k.w.trust < 0 && mindGlance(k.p, "you", 2.6));
    k.said ||= fact("who.wary." + k.w.id) === "said";
    k.waits = (k.waits || 0) + 0.25;
    if (k.said || hudSpeaking(k.p) || !(calm || (k.waits > 4 && WHO.quiet <= 0 && !story))) continue;
    WHO.quiet = 9;
    k.said = true;
    factSet("who.wary." + k.w.id, "said");
    mindGlance(k.p, "you", 3.4);
    return say(k.p, k.w.say, 2.8);
  }
}
// a few loose cells that lie somewhere; `from`: they slide in from there. Taken is taken (a fact)
function whoCells(key, n, x, z, from) {
  const up = from ? 0 : 0.8; // (they lie on a small crate, or slid over the deck: then you stoop for them)
  if (fact(key)) return;
  const room = roomAt(x, 1, z) || PLACE.rooms[0],
    m = new Mover("cells:" + key, room, [from ? from[0] : x, up, from ? from[1] : z]);
  if (up) {
    const c = new Mover("crate:" + key, room, [x, 0, z]);
    c.box(-0.2, 0, -0.17, 0.2, up, 0.17, [0.33, 0.25, 0.18], { wear: 1 });
    for (const y of [0.05, up - 0.09]) c.box(-0.21, y, -0.18, 0.21, y + 0.05, 0.18, [0.19, 0.18, 0.2], { wear: 1, solid: false });
    PLACE.movers.push(c);
  }
  for (let i = 0; i < n; i++) {
    const a = i * 0.062 - n * 0.031,
      b = (i % 2) * 0.03;
    m.box(a - 0.02, 0.004, b - 0.045, a + 0.02, 0.04, b + 0.045, [0.24, 0.42, 0.42], { solid: false });
    m.box(a - 0.013, 0.012, b + 0.045, a + 0.013, 0.032, b + 0.052, [1, 0.72, 0.36], { solid: false, glow: 0.12, lampless: true });
  }
  PLACE.movers.push(m);
  let t = 0;
  if (from) WHO.jobs.push(dt => ((t = Math.min(1, t + dt * 2.2)), (m.at[0] = lerp(from[0], x, smooth(t))), (m.at[2] = lerp(from[1], z, smooth(t))), t < 1));
  PLACE.uses.push({
    at: () => [m.at[0], up + 0.05, m.at[2]],
    near: 2.1,
    name: "Cells",
    info: String(n),
    say: () => (m.hidden ? "" : "Take"),
    touch: up ? () => ({ at: [m.at[0], up + 0.045, m.at[2]], n: [0, 1, 0], form: "take", hold: 0.25 }) : null,
    go: () => {
      m.hidden = true;
      if (!up) BODY.lift -= 0.3;
      QUEST.cells += n;
      QUEST.showCells = 4;
      factSet(key);
      sfx("pickup", null, 0.7);
    },
  });
}
// what each of the six can do on Berth Row, in the first hour
function whoRow31() {
  const D = {},
    U = PLACE.uses,
    man = id => PEOPLE.find(p => p.id === id);
  for (const m of PLACE.movers) if (/^[NS]\d$/.test(m.name) && m.shut !== undefined) D[m.name] ||= m;
  // hauler: the burnt berth, its door jammed for a year. Nobody has been in since
  if (D.S7) {
    if (fact("row.forced")) ((D.S7.forced = true), (D.S7.open = D.S7.want = 1));
    U.push(whoForce(D.S7, () => factSet("row.forced")));
    whoCells("row.burntCells", 3, D.S7.shut + 1.25, 5.15);
  }
  // fallen: the dark berth, 26. Someone in there still jumps up for a house
  if (D.N6) {
    if (fact("row.houseDoor")) ((D.N6.asked = true), (D.N6.locked = false));
    U.push(whoHouse(D.N6, "A house? Down here? Yes. At once.", () => factSet("row.houseDoor")));
    whoCells("row.houseCells", 2, D.N6.shut + 1.0, -3.9);
  }
  // choir: behind the door across from yours, 22, lives a believer
  if (D.N2) {
    D.N2.blessed = !!fact("row.believer");
    U.push(whoWords(D.N2, "The one who left. ...We are carried. Take these. Go.", () => (factSet("row.believer"), worldAfter(1.4, () => (sfx("cloth", D.N2.at, 0.5), whoCells("row.believerCells", 2, D.N2.shut + 0.12, 0.32, [D.N2.shut + 0.12, -0.12])))))); // prettier-ignore
  }
  // thief: whoever stands with their back to you
  for (const [id, cells] of [["w1", 1], ["w2", 2], ["w3", 1], ["ketch", 3], ["tarn", 2], ["venn", 1], ["maret", 1]]) if (man(id)) U.push(whoTake(man(id), { cells })); // prettier-ignore
  // tinker: the open box at bay 5, whose burnt circuit makes the far lamps fail
  const far = PLACE.rooms.filter(r => /^hall[567]$/.test(r.name)).flatMap(r => r.lamps.filter(l => l.at[1] > 2.2 && l.power > 3)),
    was = far.map(l => [l.fail, l.power]),
    wake = on => {
      factSet("row.lamps", on ? "awake" : "asleep");
      far.forEach((l, i) => {
        l.fail = null;
        l.flick = l.on = on ? 1 : 0.02;
        l.power = was[i][1] * (on ? 1.35 : 1);
      });
      const who = ["w1", "w2", "d2"].map(man).find(p => p && !p.hidden && len2(p.at[0] - BODY.x, p.at[2] - BODY.z) < 12);
      if (who && PLAYING) worldAfter(1.1, () => say(who, on ? "Look at that. Light." : "Who killed the lamps?", 2.2));
    };
  U.push(whoPanel({ at: [32.5, 1.5, 0.16], n: [0, 0, 1], say: "Wake the far lamps", sleep: "Put them to sleep", on: fact("row.lamps") === "awake", go: wake }));
  if (fact("row.lamps")) (far.forEach((l, i) => ((l.fail = null), (l.flick = l.on = fact("row.lamps") === "awake" ? 1 : 0.02), (l.power = was[i][1] * (fact("row.lamps") === "awake" ? 1.35 : 1))))); // prettier-ignore
}
// who you are, as a page of the menu
if (typeof uiPage === "function")
  uiPage("you", {
    tab: "You",
    title: () => youName(),
    say: () => (BACKGROUNDS[fact("you.from")] || {}).name || "Runner",
    rows: () => {
      const b = BACKGROUNDS[fact("you.from")];
      return b ? [{ name: "What you were", text: b.say }, { name: "What you can do", text: b.can }, { name: "What it costs you", text: b.cost }, ...ASKED.map(q => q.answers.find(a => a[0] === fact(q.key)) && { name: q.answers.find(a => a[0] === fact(q.key))[1], text: q.answers.find(a => a[0] === fact(q.key))[2] }).filter(Boolean)] : []; // prettier-ignore
    },
    empty: "A runner. Nobody asked for more.",
  });
