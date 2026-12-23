// ===== things: everything you can carry (js/38-gear.js says how; NOTES-3.md, "Gear"). Each is built standing on y = 0, in metres =====
// worth: cells. bulk: how much of a pocket it fills (1). use: what it is good for. Clothes: slot, wear (a look in WEARS), looks (whom you pass for)
{
const EAT = (say, heal, words, o = {}) => ({ say, how: "mouth", go: () => gearEat(heal, words), sound: "cloth", ...o });
// a tin: body, two rims, a paper band
const tinBox = (m, r, h, c, band) => {
  disc((...q) => m.box(...q), 0, 0, r, 0.004, h - 0.004, c, { wear: 0.7 });
  for (const v of [0, h - 0.006]) disc((...q) => m.box(...q), 0, 0, r + 0.002, v, v + 0.006, c.map(k => k * 1.25), { wear: 0.7 });
  if (band) disc((...q) => m.box(...q), 0, 0, r + 0.0012, h * 0.24, h * 0.76, band, { kind: "cloth" });
};
// ---------- food ----------
addThing("ration", {
  name: "Ration bar", say: "Grey, dense, pressed by the thousand. It keeps you going.", kind: "food", worth: 1, grip: ["rod", 0.014, 0],
  make: m => (m.box(-0.07, 0, -0.022, 0.07, 0.026, 0.022, [0.44, 0.42, 0.36], { kind: "cloth" }), m.box(-0.071, 0.004, -0.0225, -0.02, 0.0265, 0.0225, [0.62, 0.32, 0.16], { kind: "cloth" }), m.box(0.07, 0.006, -0.018, 0.08, 0.02, 0.018, [0.5, 0.48, 0.42], { kind: "cloth" })),
  use: [EAT("Eat it", 1, "It tastes of nothing. You feel better.")],
}); // prettier-ignore
addThing("tin", {
  name: "Sealed tin", say: "Real food, sealed long ago. Hesk counts hers every night.", kind: "food", worth: 3, grip: ["side", 0.037],
  make: m => (tinBox(m, 0.037, 0.105, [0.42, 0.41, 0.38], [0.55, 0.28, 0.14]), m.box(-0.007, 0.105, -0.022, 0.007, 0.109, 0.01, [0.6, 0.58, 0.5])),
  use: [EAT("Open it and eat", 2, "Warm fat and salt. You had forgotten.")],
}); // prettier-ignore
addThing("flatbread", {
  name: "Flatbread", say: "Burnt on one side. Still a bit warm.", kind: "food", worth: 1, grip: ["palm"],
  make: m => (disc((...q) => m.box(...q), 0, 0, 0.068, 0, 0.014, [0.62, 0.45, 0.25], { kind: "cloth" }), disc((...q) => m.box(...q), 0.004, 0, 0.056, 0.014, 0.02, [0.7, 0.52, 0.3], { kind: "cloth" }), m.box(-0.03, 0.02, -0.02, -0.012, 0.0215, 0.004, [0.3, 0.18, 0.1], { kind: "cloth" }), m.box(0.014, 0.02, 0.004, 0.036, 0.0215, 0.02, [0.34, 0.2, 0.11], { kind: "cloth" })),
  use: [EAT("Eat it", 1, "Warm bread. Good.")],
}); // prettier-ignore
addThing("broth", {
  name: "Cup of broth", say: "Hot. Don't ask what of.", kind: "food", worth: 1, bulk: 2, grip: ["side", 0.036],
  make: m => (tinBox(m, 0.036, 0.085, [0.3, 0.42, 0.42]), disc((...q) => m.box(...q), 0, 0, 0.031, 0.083, 0.0855, [0.5, 0.28, 0.12], { wet: 1 })),
  use: [EAT("Drink it", 1, "Heat goes down into your legs.")],
}); // prettier-ignore
const bottle = (m, r, h, c, cap) => {
  disc((...q) => m.box(...q), 0, 0, r, 0, h * 0.66, c, { wear: 0.4, wet: 0.5 });
  disc((...q) => m.box(...q), 0, 0, r * 0.72, h * 0.66, h * 0.74, c, { wear: 0.4 });
  disc((...q) => m.box(...q), 0, 0, r * 0.42, h * 0.74, h * 0.94, c, { wear: 0.4 });
  disc((...q) => m.box(...q), 0, 0, r * 0.5, h * 0.92, h, cap, { wear: 0.8 });
};
addThing("water", {
  name: "Bottle of water", say: "Clean, or nearly. One cell a cup at the kiosk.", kind: "food", worth: 1, grip: ["side", 0.034, 0.08],
  make: m => bottle(m, 0.034, 0.21, [0.2, 0.36, 0.4], [0.62, 0.46, 0.22]),
  use: [EAT("Drink it", 1, "Cold and clean.")],
}); // prettier-ignore
addThing("grog", {
  name: "Bottle of grog", say: "Brown and strong. People open up to it.", kind: "food", worth: 2, grip: ["side", 0.034, 0.08],
  make: m => (bottle(m, 0.034, 0.22, [0.34, 0.17, 0.08], [0.2, 0.2, 0.22]), m.box(-0.014, 0.05, -0.0348, 0.014, 0.11, -0.03, [0.62, 0.55, 0.4], { kind: "cloth" })),
  use: [EAT("Drink it", 1, "It burns all the way down. The room is kinder now.", { for: 1.8 })],
}); // prettier-ignore
// ---------- care ----------
addThing("bandage", {
  name: "Bandage", say: "A clean roll. Somebody boiled it.", kind: "care", worth: 2, grip: ["side", 0.028],
  make: m => (disc((...q) => m.box(...q), 0, 0, 0.028, 0, 0.07, [0.72, 0.68, 0.58], { kind: "cloth" }), disc((...q) => m.box(...q), 0, 0, 0.012, 0.07, 0.0712, [0.4, 0.37, 0.32], { kind: "cloth" }), m.box(-0.004, 0.002, -0.0295, 0.011, 0.068, -0.024, [0.78, 0.74, 0.64], { kind: "cloth" })),
  use: [{ say: "Wrap your wounds", when: () => FIGHT.hp < FIGHT.max || !FIGHT.on, go: () => ((FIGHT.hp = Math.min(FIGHT.max, FIGHT.hp + 3)), sfx("cloth", null, 0.8), hudTell("Tight. It holds.")) }],
}); // prettier-ignore
addThing("tonic", {
  name: "Nerve tonic", say: "One swallow and the world slows down.", kind: "care", worth: 4, grip: ["side", 0.02],
  make: m => (bottle(m, 0.02, 0.11, [0.16, 0.42, 0.4], [0.7, 0.66, 0.56]), m.box(-0.007, 0.02, -0.0207, 0.007, 0.05, -0.016, [0.7, 0.34, 0.14], { glow: 0.12 })),
  use: [EAT("Drink it", 1, "Your hands stop shaking.", { go: () => (gearEat(1, "Everything goes quiet."), FIGHT.on && slowStart()) })],
}); // prettier-ignore
// ---------- tools ----------
const THING_IRON = [0.32, 0.33, 0.38],
  GRIPC = [0.44, 0.22, 0.12];
addThing("hook", {
  name: "Hook iron", say: "A docker's hook. Freight, doors, or worse.", kind: "tools", worth: 4, bulk: 2, grip: ["rod", 0.015, -0.12],
  make: m => {
    m.box(-0.18, 0, -0.015, -0.06, 0.03, 0.015, GRIPC, { kind: "rubber" });
    for (const x of [-0.165, -0.12, -0.075]) m.box(x, -0.0, -0.0165, x + 0.01, 0.0315, 0.0165, [0.26, 0.13, 0.08], { kind: "rubber" });
    m.box(-0.06, 0.004, -0.011, 0.16, 0.026, 0.011, THING_IRON, { wear: 1 });
    m.box(0.14, 0.004, 0.0, 0.17, 0.026, 0.07, THING_IRON, { wear: 1 });
    m.box(0.09, 0.006, 0.062, 0.165, 0.024, 0.084, THING_IRON, { wear: 1 });
    m.box(0.066, 0.009, 0.066, 0.092, 0.021, 0.08, [0.55, 0.55, 0.58], { wear: 1 });
  },
  use: [{ say: "Knock it on the metal", keep: true, go: () => (sfx("rattle", null, 0.9), gearNoise([BODY.x, BODY.y + 1, BODY.z], 11)) }],
}); // prettier-ignore
addThing("wrench", {
  name: "Wrench", say: "Worn to somebody else's hand.", kind: "tools", worth: 3, bulk: 2, grip: ["rod", 0.012, -0.06],
  make: m => {
    m.box(-0.13, 0, -0.012, 0.085, 0.016, 0.012, THING_IRON, { wear: 1 });
    m.box(-0.12, 0.0, -0.0135, -0.01, 0.024, 0.0135, [0.2, 0.32, 0.34], { kind: "rubber" });
    m.box(0.08, 0, -0.03, 0.105, 0.022, 0.03, THING_IRON, { wear: 1 });
    for (const z of [-0.03, 0.015]) m.box(0.105, 0, z, 0.135, 0.022, z + 0.015, THING_IRON, { wear: 1 });
  },
}); // prettier-ignore
addThing("pick", {
  name: "Set of picks", say: "Five thin irons on a ring. Only one trade needs these.", kind: "tools", worth: 5, grip: ["rod", 0.01, -0.03],
  make: m => {
    for (let i = 0; i < 5; i++) m.box(-0.045, 0.002 + i * 0.004, -0.004, 0.055 + 0.008 * (i % 3), 0.005 + i * 0.004, 0.003, [0.5, 0.5, 0.55].map(v => v - 0.05 * i), { turn: [0, (i - 2) * 0.16, 0], pivot: [-0.045, 0, 0], wear: 0.6 });
    m.box(-0.06, 0, -0.012, -0.045, 0.022, 0.012, [0.62, 0.46, 0.22], { wear: 0.8 });
  },
}); // prettier-ignore
addThing("lampstick", {
  name: "Lamp stick", say: "Crack it and it burns cold for a while. Good to throw.", kind: "tools", worth: 1, grip: ["rod", 0.012, -0.05],
  make: m => (m.box(-0.09, 0, -0.012, 0.0, 0.024, 0.012, [0.3, 0.3, 0.33], { kind: "rubber" }), m.box(0, 0.001, -0.011, 0.085, 0.023, 0.011, [1, 0.62, 0.26], { glow: 0.6 }), m.box(0.085, 0, -0.012, 0.095, 0.024, 0.012, [0.3, 0.3, 0.33], { kind: "rubber" })),
}); // prettier-ignore
addThing("tape", {
  name: "Roll of tape", say: "Holds the whole Row together.", kind: "tools", worth: 1, grip: ["side", 0.036, 0.024],
  make: m => (disc((...q) => m.box(...q), 0, 0, 0.042, 0, 0.044, [0.36, 0.38, 0.42], { kind: "rubber", wear: 0.4 }), disc((...q) => m.box(...q), 0, 0, 0.022, 0.044, 0.0452, [0.1, 0.09, 0.09], { kind: "rubber" }), m.box(0.036, 0.002, -0.016, 0.0445, 0.042, 0.004, [0.44, 0.46, 0.5], { kind: "rubber" })),
}); // prettier-ignore
// ---------- parts ----------
addThing("fuse", {
  name: "Fuse", say: "Unburnt. Half the dark lamps down here want one.", kind: "parts", worth: 2, grip: ["side", 0.018],
  make: m => (disc((...q) => m.box(...q), 0, 0, 0.018, 0.014, 0.076, [0.55, 0.36, 0.18], { wet: 0.6 }), m.box(-0.003, 0.016, -0.0187, 0.003, 0.074, -0.017, [1, 0.75, 0.4], { glow: 0.3 }), disc((...q) => m.box(...q), 0, 0, 0.021, 0, 0.016, [0.5, 0.5, 0.55]), disc((...q) => m.box(...q), 0, 0, 0.021, 0.074, 0.09, [0.5, 0.5, 0.55])),
}); // prettier-ignore
addThing("coil", {
  name: "Copper coil", say: "Wound by hand. A tinker would smile.", kind: "parts", worth: 3, grip: ["side", 0.03],
  make: m => {
    disc((...q) => m.box(...q), 0, 0, 0.022, 0, 0.075, [0.2, 0.18, 0.18], { kind: "rubber" });
    for (let i = 0; i < 6; i++) disc((...q) => m.box(...q), 0, 0, 0.03, 0.006 + i * 0.011, 0.014 + i * 0.011, i % 2 ? [0.62, 0.34, 0.16] : [0.72, 0.42, 0.2], { wear: 0.4 });
  },
}); // prettier-ignore
addThing("valve", {
  name: "Valve wheel", say: "Off some pipe that hopefully didn't need it.", kind: "parts", worth: 2, bulk: 2, grip: ["palm"],
  make: m => {
    for (let i = 0; i < 8; i++) m.box(-0.026, 0.006, 0.054, 0.026, 0.024, 0.07, [0.55, 0.2, 0.12], { turn: [0, (i * Math.PI) / 4, 0], pivot: [0, 0.015, 0], wear: 1 });
    for (const a of [0, Math.PI / 2]) m.box(-0.06, 0.009, -0.007, 0.06, 0.021, 0.007, [0.48, 0.18, 0.11], { turn: [0, a, 0], pivot: [0, 0.015, 0], wear: 1 });
    disc((...q) => m.box(...q), 0, 0, 0.016, 0, 0.034, THING_IRON, { wear: 1 });
  },
}); // prettier-ignore
addThing("scrap", {
  name: "Good scrap", say: "Clean metal. Somebody always melts it.", kind: "parts", worth: 1, grip: ["palm"],
  make: m => (m.box(-0.055, 0, -0.035, 0.05, 0.008, 0.04, [0.36, 0.36, 0.42], { wear: 1 }), m.box(-0.03, 0.008, -0.03, 0.055, 0.02, 0.02, [0.42, 0.26, 0.18], { turn: [0, 0.4, 0], wear: 1 }), m.box(-0.04, 0.02, -0.012, 0.03, 0.036, 0.012, THING_IRON, { turn: [0, -0.7, 0], wear: 1 })),
}); // prettier-ignore
addThing("crate", {
  name: "Freight crate", say: "It takes both your arms.", kind: "parts", worth: 6, bulk: 20, big: true, grip: ["both"],
  make: m => {
    const W = 0.21, D = 0.15, H = 0.26, c = [0.27, 0.33, 0.35], e = [0.5, 0.33, 0.17]; // prettier-ignore
    m.box(-W + 0.01, 0.01, -D + 0.01, W - 0.01, H - 0.01, D - 0.01, c, { wear: 1 });
    for (const x of [-W, W - 0.035]) for (const z of [-D, D - 0.035]) m.box(x, 0, z, x + 0.035, H, z + 0.035, e, { wear: 1 });
    for (const y of [0, H - 0.03]) for (const z of [-D + 0.002, D - 0.032]) m.box(-W + 0.03, y, z, W - 0.03, y + 0.03, z + 0.03, e, { wear: 1 });
    m.box(-0.07, H - 0.012, -0.05, 0.08, H - 0.006, 0.04, [0.62, 0.55, 0.42], { kind: "cloth" });
    m.box(-0.02, 0.1, -D - 0.001, 0.05, 0.16, -D + 0.012, [0.62, 0.32, 0.14], { wear: 1 });
  },
}); // prettier-ignore
// ---------- keepsakes ----------
const letter = (seal, c) => m => {
  m.box(-0.062, 0, -0.043, 0.062, 0.006, 0.043, c, { kind: "cloth", wear: 0.7 });
  m.box(-0.05, 0.006, -0.012, 0.055, 0.0075, 0.02, c.map(v => v * 0.86), { kind: "cloth", turn: [0, 0.03, 0] });
  if (seal) disc((...q) => m.box(...q), 0.004, 0.002, 0.012, 0.007, 0.012, [0.56, 0.14, 0.1], { wet: 0.5 });
  else m.box(-0.055, 0.0075, 0.02, 0.05, 0.0085, 0.024, c.map(v => v * 0.6), { kind: "cloth" });
};
addThing("letter", { name: "Worn letter", say: "Folded and unfolded so often that the ink is gone.", kind: "keep", worth: 0, bulk: 0, grip: ["palm"], make: letter(false, [0.66, 0.58, 0.44]) });
addThing("sealed", { name: "Sealed letter", say: "Not for you. The seal is whole.", kind: "keep", worth: 2, bulk: 0, grip: ["palm"], make: letter(true, [0.72, 0.68, 0.58]) }); // prettier-ignore
addThing("ring", {
  name: "House ring", say: "From the upper rings. The stone has been turned inward for years.", kind: "keep", worth: 9, bulk: 0, grip: ["palm"],
  make: m => {
    for (let i = 0; i < 10; i++) m.box(-0.0045, 0, 0.0105, 0.0045, 0.006, 0.0135, [0.78, 0.58, 0.26], { turn: [0, (i * Math.PI) / 5, 0], pivot: [0, 0, 0], wear: 0.3 });
    m.box(-0.006, 0, 0.012, 0.006, 0.0085, 0.019, [0.3, 0.75, 0.8], { glow: 0.12 });
  },
}); // prettier-ignore
addThing("figure", {
  name: "Small figure", say: "A singer, eyes shut, worn smooth by a child's thumb.", kind: "keep", worth: 2, grip: ["side", 0.018],
  make: m => (m.box(-0.018, 0, -0.016, 0.018, 0.05, 0.016, [0.42, 0.3, 0.2], { kind: "rubber" }), m.box(-0.014, 0.05, -0.013, 0.014, 0.066, 0.013, [0.46, 0.33, 0.22], { kind: "rubber" }), m.box(-0.011, 0.066, -0.011, 0.011, 0.09, 0.011, [0.56, 0.42, 0.28], { kind: "rubber" }), m.box(0.0105, 0.074, -0.004, 0.0118, 0.078, 0.004, [0.15, 0.08, 0.06]), m.box(0.012, 0.02, -0.012, 0.022, 0.036, 0.012, [0.56, 0.42, 0.28], { kind: "rubber" })),
  use: [{ say: "Set your thumb on it", keep: true, go: () => hudTell(isFrom("choir") ? "You know the song. You don't sing it." : "Somebody loved this.") }],
}); // prettier-ignore
// ---------- relics: technology older than the decks ----------
const OLD = [0.17, 0.17, 0.2],
  BRASS = [0.6, 0.44, 0.2],
  LIGHT = [0.42, 0.9, 0.95];
// the nearest living soul within `far` metres (yourself not counted): { p, d }
function relicNear(far) {
  let best = null;
  const see = (x, z) => {
    const d = len2(x - BODY.x, z - BODY.z);
    if (d > 0.5 && d < far && (!best || d < best.d)) best = { x, z, d };
  };
  for (const p of PEOPLE) if (p.feet && !p.hidden && Math.abs((p.base || 0) - BODY.y) < 2) see(p.pos[0], p.pos[2]);
  for (const f of FOES.list) if (!f.dead) see(f.p.x, f.p.z);
  return best;
}
addThing("eye", {
  name: "The eye", say: "It is older than the decks. It turns towards whoever breathes near it.", kind: "relic", worth: 12, grip: ["palm"],
  make: m => {
    disc((...q) => m.box(...q), 0, 0, 0.03, 0, 0.012, BRASS, { wear: 0.8 });
    disc((...q) => m.box(...q), 0, 0, 0.036, 0.012, 0.046, OLD, { wet: 0.5, wear: 0.3 });
    disc((...q) => m.box(...q), 0, 0, 0.027, 0.046, 0.058, OLD, { wet: 0.5, wear: 0.3 });
    m.box(0.03, 0.018, -0.014, 0.0385, 0.042, 0.014, BRASS, { wear: 0.6 });
    m.box(0.037, 0.022, -0.009, 0.0405, 0.038, 0.009, LIGHT, { glow: 0.5 });
    for (const z of [-0.02, 0.016]) m.box(-0.02, 0.0575, z, 0.02, 0.0595, z + 0.003, LIGHT, { glow: 0.16 });
  },
  use: [{ say: "Ask it who is near", keep: true, go: () => {
    const n = relicNear(16);
    sfx("spark", null, 0.25);
    if (!n) return hudTell("It stays still. Nobody is near.");
    const a = Math.atan2(n.z - BODY.z, n.x - BODY.x) - BODY.yaw,
      t = Math.atan2(Math.sin(a), Math.cos(a)),
      where = Math.abs(t) < 0.5 ? "ahead of you" : Math.abs(t) > 2.5 ? "behind you" : t > 0 ? "to your right" : "to your left";
    hudTell(`It turns. Somebody is ${where}, ${n.d < 4 ? "very close" : n.d < 9 ? "a few steps off" : "further off"}.`);
  } }],
}); // prettier-ignore
addThing("shard", {
  name: "Warm shard", say: "Black glass that never cools. Nobody knows what it broke off.", kind: "relic", worth: 7, grip: ["side", 0.02],
  make: m => {
    m.box(-0.018, 0, -0.012, 0.018, 0.07, 0.012, [0.07, 0.06, 0.09], { wet: 1, wear: 0 });
    m.box(-0.012, 0.055, -0.009, 0.01, 0.115, 0.009, [0.09, 0.07, 0.1], { wet: 1, wear: 0, turn: [0, 0, 0.16] });
    for (const [x, a, b] of [[-0.004, 0.008, 0.06], [0.006, 0.03, 0.085]]) m.box(x, a, -0.0126, x + 0.003, b, 0.0126, [1, 0.5, 0.18], { glow: 0.5 });
  },
  use: [{ say: "Warm your hands on it", keep: true, go: () => ((GEAR.warm = 60), (FIGHT.breath = FIGHT.most), hudTell("The heat goes up your arms. Your breath comes easy.")) }],
}); // prettier-ignore
const singerWorks = () => !!fact("gear.singer");
addThing("singer", {
  name: "The singer", say: "A small old machine with a mouth of fine wire. It is missing a fuse.", kind: "relic", worth: 10, bulk: 2, grip: ["side", 0.034],
  make: m => {
    m.box(-0.034, 0, -0.03, 0.034, 0.012, 0.03, BRASS, { wear: 0.7 });
    m.box(-0.03, 0.012, -0.027, 0.03, 0.1, 0.027, OLD, { wet: 0.4, wear: 0.4 });
    for (let i = 0; i < 5; i++) m.box(0.0295, 0.05 + i * 0.008, -0.018, 0.0315, 0.0535 + i * 0.008, 0.018, BRASS, { wear: 0.4 });
    m.box(0.0295, 0.022, -0.006, 0.0318, 0.036, 0.006, LIGHT, { glow: 0.25 });
    m.box(-0.022, 0.1, -0.02, 0.022, 0.112, 0.02, BRASS, { wear: 0.7 });
    m.box(-0.006, 0.112, -0.006, 0.006, 0.13, 0.006, OLD);
  },
  use: [
    { say: "Mend it with a fuse", keep: true, when: () => !singerWorks() && gearHas("fuse") && (isFrom("tinker") || gearHas("wrench") > 0), go: () => (gearTake("fuse"), factSet("gear.singer"), sfx("spark", null, 0.7), hudTell("It draws a breath. It works.")) },
    { say: "Let it sing", keep: true, when: singerWorks, go: () => ([0, 0.5, 1.1].forEach((t, i) => setTimeout(() => sfx("liftStop", null, 0.3 + 0.1 * i), t * 1000)), gearNoise([BODY.x, BODY.y + 1, BODY.z], 16), hudTell(isFrom("choir") ? "The long note. They sang you to sleep with it." : "One long note. Everybody turns.")) },
    { say: "Shake it", keep: true, when: () => !singerWorks(), go: () => (sfx("rattle", null, 0.3), hudTell(isFrom("tinker") ? "The fuse is gone. That's all it is." : "Something small is missing inside.")) },
  ],
}); // prettier-ignore
// ---------- contraband ----------
addThing("dust", {
  name: "Twist of dust", say: "Sleep, in paper. The lane guard locks you up for less.", kind: "hot", worth: 5, bulk: 0, grip: ["side", 0.014, 0.03],
  make: m => (m.box(-0.015, 0, -0.015, 0.015, 0.034, 0.015, [0.62, 0.58, 0.5], { kind: "cloth" }), m.box(-0.006, 0.034, -0.006, 0.006, 0.046, 0.006, [0.55, 0.5, 0.42], { kind: "cloth" }), m.box(-0.014, 0.046, -0.004, 0.014, 0.062, 0.004, [0.62, 0.58, 0.5], { kind: "cloth" }), m.box(-0.0156, 0.01, -0.0156, 0.0156, 0.016, 0.0156, [0.45, 0.16, 0.4], { kind: "cloth" })),
}); // prettier-ignore
addThing("pass", {
  name: "Guard's pass", say: "A lane guard's plate. He will want it back.", kind: "hot", worth: 8, bulk: 0, grip: ["palm"],
  make: m => (m.box(-0.045, 0, -0.03, 0.045, 0.005, 0.03, [0.4, 0.42, 0.47], { wear: 0.8 }), m.box(-0.045, 0.005, -0.03, -0.022, 0.0062, 0.03, [0.62, 0.3, 0.12]), m.box(0.0, 0.005, -0.012, 0.03, 0.0065, 0.012, [0.2, 0.55, 0.6], { glow: 0.2 }), m.box(0.045, 0.0, -0.008, 0.054, 0.004, 0.008, THING_IRON)),
}); // prettier-ignore
// ---------- clothes: folded in your hand, whole on your body ----------
const folded = (a, b) => m => {
  m.box(-0.13, 0, -0.1, 0.13, 0.03, 0.1, a, { kind: "cloth", wear: 0.8 });
  m.box(-0.125, 0.03, -0.096, 0.127, 0.058, 0.094, a.map(v => v * 1.1), { kind: "cloth", wear: 0.8 });
  m.box(-0.05, 0.058, -0.097, 0.05, 0.068, -0.03, b, { kind: "cloth", wear: 0.6 });
  m.box(-0.128, 0.026, 0.02, 0.13, 0.034, 0.045, b, { kind: "cloth", wear: 0.6 });
};
const capShape = (c, badge) => m => {
  m.box(-0.085, 0.02, -0.08, 0.085, 0.085, 0.085, c, { kind: "cloth", wear: 0.7 });
  m.box(-0.088, 0.0, -0.083, 0.088, 0.024, 0.088, c.map(v => v * 0.7), { kind: "cloth", wear: 0.7 });
  m.box(-0.07, 0.0, 0.085, 0.07, 0.012, 0.145, c.map(v => v * 0.8), { kind: "cloth", wear: 0.7 });
  if (badge) m.box(-0.018, 0.03, 0.085, 0.018, 0.058, 0.09, badge, { wear: 0.5 });
};
// on your head: the same, where the head is (12: a body's own axes; you see it from outside, and as your shadow)
const capOn = (c, badge) => m => {
  m.box(-0.1, 0.07, -0.27, 0.1, 0.155, -0.05, c, { kind: "cloth" });
  m.box(-0.08, 0.07, -0.05, 0.08, 0.085, 0.02, c.map(v => v * 0.8), { kind: "cloth" });
  if (badge) m.box(-0.02, 0.095, -0.05, 0.02, 0.125, -0.045, badge);
};
const cloth = (id, name, say, worth, slot, o) => addThing(id, { name, say, worth, slot, kind: "clothes", bulk: 2, grip: ["palm"], ...o });
cloth("coat", "Long coat", "Patched twice. Warm.", 5, "body", { make: folded([0.27, 0.2, 0.15], [0.42, 0.3, 0.2]), wear: "coat" });
cloth("dockcoat", "Docker's jacket", "Orange shoulders. On the docks nobody looks twice.", 6, "body", { make: folded([0.5, 0.27, 0.12], [0.24, 0.26, 0.3]), wear: "docker", looks: "docker" });
cloth("guardcoat", "Guard's coat", "Lane guard blue, the collar cut off. Wear it and walk slowly.", 12, "body", { make: folded([0.15, 0.2, 0.32], [0.62, 0.6, 0.52]), wear: "guard", looks: "guard" });
cloth("cap", "Work cap", "It keeps the drip out of your eyes.", 2, "head", { make: capShape([0.34, 0.24, 0.16]), cap: capOn([0.34, 0.24, 0.16]), looks: "docker", bulk: 1 });
cloth("guardcap", "Guard's cap", "The plate on it still shines.", 5, "head", { make: capShape([0.15, 0.2, 0.32], [0.72, 0.68, 0.55]), cap: capOn([0.15, 0.2, 0.32], [0.72, 0.68, 0.55]), looks: "guard", bulk: 1 });
cloth("gloves", "Work gloves", "Thick palms. Hot pipes and sharp edges don't bother you.", 2, "hands", {
  bulk: 1,
  glove: [0.36, 0.23, 0.14],
  make: m => {
    for (const [y, a] of [[0, 0.1], [0.016, -0.14]]) {
      const o = { kind: "cloth", wear: 0.8, turn: [0, a, 0], pivot: [0, y, 0] };
      m.box(-0.07, y, -0.032, 0.025, y + 0.016, 0.032, [0.36, 0.23, 0.14], o);
      m.box(-0.09, y - 0.0, -0.035, -0.065, y + 0.017, 0.035, [0.6, 0.34, 0.17], o);
      for (let i = 0; i < 4; i++) m.box(0.025, y + 0.002, -0.031 + i * 0.016, 0.075 - 0.006 * Math.abs(i - 1.5), y + 0.014, -0.018 + i * 0.016, [0.33, 0.21, 0.13], o);
      m.box(-0.025, y + 0.001, 0.03, 0.02, y + 0.014, 0.05, [0.36, 0.23, 0.14], o);
    }
  },
}); // prettier-ignore
// the looks they give you (your own work clothes underneath: WEARS.day in 08c)
Object.assign(WEARS, {
  coat: { ...WEARS.day, top: "coat", suit: [0.27, 0.2, 0.15], patch: [0.36, 0.27, 0.19] },
  docker: { ...WEARS.day, suit: [0.5, 0.27, 0.12], patch: [0.24, 0.26, 0.3], under: [0.3, 0.3, 0.33] },
  guard: { ...WEARS.day, top: "coat", suit: [0.15, 0.2, 0.32], patch: [0.12, 0.15, 0.25], under: [0.5, 0.48, 0.42] },
});
}
// what each background has on them from the first day
// ---------- the small loose things of the rooms: the models of js/11-models.js, as things to take (js/38-gear.js: GEAR_LOOSE) ----------
{
// a model of 11, its middle dz before its own back, turned to the front
const own = (name, dz, o = {}) => m => MODELS[name]((x0, y0, z0, x1, y1, z1, c, p = {}) => m.box(x0, y0, z0 - dz, x1, y1, z1 - dz, c, p.pivot ? { ...p, pivot: [p.pivot[0], p.pivot[1], p.pivot[2] - dz] } : { ...p }), o); // prettier-ignore
// the nearest of a few colours: its place in the list
const nearest = (c, list) => (c ? list.map((q, i) => [q.reduce((n, v, k) => n + Math.abs(v - c[k]), 0), i]).sort((a, b) => a[0] - b[0])[0][1] : 0);
const MUGS = [[0.5, 0.5, 0.55], [0.45, 0.27, 0.18], [0.35, 0.45, 0.45]],
  GLASS = [[0.2, 0.36, 0.3], [0.42, 0.24, 0.1]],
  BOOTS = [[0.2, 0.17, 0.17], [0.3, 0.2, 0.15]]; // prettier-ignore
MUGS.forEach((c, i) => addThing("mug" + i, { name: ["Tin mug", "Clay mug", "Painted mug"][i], say: ["Dented by three owners.", "Somebody down here still has a wheel and an oven.", "The paint is gone where the lips go."][i], kind: "keep", worth: 1, grip: ["side", 0.04], make: own("mug", 0.04, { c }) })); // prettier-ignore
GLASS.forEach((c, i) => addThing("bottle" + i, { name: "Bottle", say: ["Empty. It still smells of the bar.", "Brown glass, empty. It would break well."][i], kind: "keep", worth: 1, grip: ["side", 0.035, 0.09], make: own("bottle", 0.035, { c }) })); // prettier-ignore
BOOTS.forEach((c, i) => addThing("boots" + i, { name: "Pair of boots", say: ["Worn flat on the outside. A long way in these.", "Good soles. Somebody will miss them."][i], kind: "clothes", worth: 2, bulk: 3, grip: ["side", 0.06, 0.2], make: m => own("boots", 0.06, { c, off: 0.04 })({ box: (x0, y0, z0, x1, y1, z1, k, p) => m.box(-x1, y0, -z1, -x0, y1, -z0, k, p) }) })); // prettier-ignore
addThing("radio", { name: "Small radio", say: "It finds the fleet's voices, on a good night.", kind: "parts", worth: 3, bulk: 3, grip: ["side", 0.05, 0.11], make: own("radio", 0.05), use: [{ say: "Turn the knob", keep: true, go: () => (sfx("spark", null, 0.2), gearNoise([BODY.x, BODY.y + 1, BODY.z], 6), hudTell(["Somebody is counting, very far off. Then only hiss.", "A song, half of it. It stops where the hull is thick.", "Hiss. Then your own berth's hum, coming back."][Math.floor(time) % 3])) }] }); // prettier-ignore
addThing("bucket", { name: "Bucket", say: "Whatever drips, drips in here.", kind: "tools", worth: 1, bulk: 20, big: true, grip: ["both"], make: own("bucket", 0.15) }); // prettier-ignore
// books of a shelf: [colour, how thick, how high, name, what it says inside]
const BOOKS = [
  [CLOTHS.teal, 0.034, 0.2, "Pump manual", "How to mend a pump nobody makes any more. Page nine is worn through."],
  [CLOTHS.rust, 0.026, 0.18, "Book of debts", "Names, and what they owe. Yours is in it, crossed out twice."],
  [CLOTHS.grey, 0.044, 0.215, "Book of the lanes", "Every lane of the hull. Half of them are shut now."],
  [CLOTHS.sand, 0.03, 0.19, "Child's reader", "A is for air. Somebody drew a cat beside it."],
  [CLOTHS.night, 0.038, 0.225, "Songs of the long dark", "The words are here. Nobody wrote down the tune."],
  [CLOTHS.moss, 0.024, 0.175, "What grows under lamps", "Beans, mostly. And a long sad part about apples."],
  [CLOTHS.wine, 0.04, 0.205, "The two brothers", "A story. The last pages are torn out."],
]; // prettier-ignore
BOOKS.forEach(([c, t, h, name, text], i) =>
  addThing("book" + i, { name, say: "The cloth is worn at the corners.", kind: "keep", worth: 1, grip: ["side", t / 2, h * 0.45], use: [{ say: "Read a page", keep: true, go: () => (sfx("cloth", null, 0.3), hudTell(text)) }], make: m => {
    for (const z of [-t / 2, t / 2 - 0.004]) m.box(-0.07, 0, z, 0.07, h, z + 0.004, c, { kind: "cloth" });
    m.box(0.066, 0, -t / 2 + 0.0005, 0.0705, h, t / 2 - 0.0005, c, { kind: "cloth" }); // its back
    m.box(-0.065, 0.004, -t / 2 + 0.004, 0.066, h - 0.004, t / 2 - 0.004, PAPER, { kind: "cloth" });
    m.box(0.0702, h * 0.2, -t / 2 + 0.001, 0.0712, h * 0.26, t / 2 - 0.001, RIM);
  } }),
); // prettier-ignore
const CANS = [CLOTHS.rust, CLOTHS.teal, CLOTHS.sand];
CANS.forEach((c, i) => addThing("can" + i, { name: ["Tin of screws", "Tin of buttons", "Tin of tea dust"][i], say: ["Sorted by nobody.", "None of them match.", "Enough for one cup. You keep saving it."][i], kind: i ? "keep" : "parts", worth: 1, grip: ["side", 0.043], make: m => (m.box(-0.043, 0, -0.043, 0.043, 0.11, 0.043, TINNY), m.box(-0.0445, 0.03, -0.0445, 0.0445, 0.085, 0.0445, c), m.box(-0.036, 0.11, -0.036, 0.036, 0.116, 0.036, TINNY)), use: [{ say: "Shake it", keep: true, go: () => (sfx("rattle", null, 0.3), gearNoise([BODY.x, BODY.y + 1, BODY.z], 5)) }] })); // prettier-ignore
Object.assign(GEAR_LOOSE, {
  // (what stands on a shelf over your head, or is drawn small, stays part of the room)
  mug: (o, y) => (y > 1.2 ? null : [["mug" + nearest(o.c, MUGS), 0, 0.04]]),
  bottle: (o, y) => (y > 1.2 ? null : [["bottle" + nearest(o.c, GLASS), 0, 0.035]]),
  boots: o => (o.scale ? null : [["boots" + nearest(o.c, BOOTS), 0, 0.06, Math.PI]]),
  radio: o => (o.scale ? null : [["radio", 0, 0.05]]),
  bucket: o => (o.scale ? null : [["bucket", 0, 0.15]]),
  // a shelf only when it says so (loose: true): each book and tin for itself
  shelf: o => {
    if (!o.loose) return null;
    const w = o.w || 0.9,
      rows = [];
    for (let i = 0, x = -w / 2 + 0.05; x < w / 2 - 0.1; i++) {
      const r = hash((o.seed || 1) * 3 + i),
        q = Math.floor(hash((o.seed || 1) + i * 7) * 97);
      if (r > 0.72) (rows.push(["can" + (q % 3), x + 0.045, 0.1]), (x += 0.11 + r * 0.06));
      else (rows.push(["book" + (q % 7), x + BOOKS[q % 7][1] / 2, 0.1, Math.PI / 2]), (x += BOOKS[q % 7][1] + 0.003));
    }
    return rows;
  },
}); // prettier-ignore
}
const GEAR_FROM = {
  hauler: ["hook", "gloves"], fallen: ["ring", "sealed"], guard: ["guardcap", "bandage"], thief: ["pick", "lampstick"], choir: ["figure", "flatbread"], tinker: ["wrench", "fuse"], // prettier-ignore
};
// ---------- what lies about: [thing, x, y, z, yaw, whose] (it settles on what is under it) ----------
gearLay("berth-row", [
  ["water", 14.42, 0.8, 7.86, 0.3], ["letter", 13.95, 0.8, 8.16, 0.4],
  ["gloves", 21.4, 0.76, 5.5, 1.5], ["cap", 24.7, 0.8, -4.4, 0.6, "ilse"], ["coil", 32, 0.6, -3.6, 0, "venn"],
  ["broth", 24.62, 0.8, 7.86, 0], ["grog", 36.6, 0.8, 6.5, 0], ["scrap", 52.6, 0.52, -1.1, 0.4], ["lampstick", 53.2, 0.52, -0.95, 1.2],
  ["fuse", 54.3, 1.2, 3.62, 0], ["crate", 7.7, 0.1, 5.2, 0.2],
]); // prettier-ignore
gearLay("bar", [
  ["grog", 4.4, 1.14, 2.1, 0, "keeper"], ["ration", 7.7, 0.52, 8.6, 0.8], ["valve", 7.5, 0.8, 7.55, 0],
  ["dust", 8.8, 1.06, -2.9, 0, "keeper"], ["guardcoat", 8.8, 1.06, -2.35, 1.57, "keeper"], ["guardcap", 8.8, 1.06, -1.75, 1.57, "keeper"], ["figure", 8.8, 1.06, -1.4, 0.5],
]); // prettier-ignore
gearLay("docks", [["wrench", -1.75, 0.8, 1.7, 0.4], ["tape", -1.6, 0.8, 1.95, 0]]);
gearLay("well", [["eye", 48.85, 8, 22.68, 0, "hesk"], ["bandage", 49.6, 8, 22.68, 0, "hesk"]].map(([id, x, , z, yaw, who]) => [id, x, 7.85, z, yaw, who]));
gearLay("raid", [["guardcoat", 18.0, 0.8, 1.2, 0, ""], ["guardcap", 5.3, 1.08, 18.35, 1.57, ""]]);
