// ===== Orsa Toll, Hadek and the people of the rack: who they are, what they say, what you can do for each other (Folk) =====
// In this order: looks; facts and stages; Toll in your ear; the talks; the favours (small things you DO); what they do and say with each other.
// Test: node tools/grand-folk.js. What others may call stands in GRAND-NOTES.md, "Folk".

// ---------- looks ----------
// what hangs on somebody and says from ten metres who it is. `hang` in a look names a row here; every part is built with the body part it hangs on
const FOLK_STRING = [[0.56, 0.5, 0.4], "cloth"], FOLK_PAPER = [[0.74, 0.68, 0.54], "cloth"], FOLK_STEEL = [[0.72, 0.74, 0.78], "steel"], FOLK_IRON = [[0.24, 0.23, 0.24], "steel"]; // prettier-ignore
const FOLK_HANG = {
  // her labels on strings, the leather roll of tools behind her hip; the steel fork on her breast
  toll: {
    pelvis(m, C, k) {
      bit(m, 0, 0.098 * k, 0, 0.356 * k, 0.026 * k, 0.27 * k, C.hideD);
      for (let i = 0; i < 9; i++) {
        const u = -1.25 + i * 0.235 + (i > 4 ? 0.35 : 0), x = Math.sin(u) * 0.206, z = Math.cos(u) * 0.168 + 0.006, long = 0.05 + scatter(i, 8) * 0.13, turn = [0, u, (scatter(i, 3) - 0.5) * 0.24]; // prettier-ignore
        bit(m, x * k, (0.092 - long / 2) * k, z * k, 0.005 * k, long * k, 0.005 * k, FOLK_STRING, turn);
        bit(m, x * k, (0.092 - long - 0.04) * k, (z + 0.004) * k, 0.052 * k, 0.086 * k, 0.006 * k, FOLK_PAPER, turn);
        bit(m, x * k, (0.092 - long - 0.03) * k, (z + 0.0075) * k, 0.034 * k, 0.006 * k, 0.003 * k, C.hideD, turn);
      }
      // the roll: across the small of her back, strapped twice, handles out at its end
      bit(m, -0.02 * k, 0.085 * k, -0.178 * k, 0.33 * k, 0.088 * k, 0.082 * k, [[0.4, 0.25, 0.15], "rubber"]);
      bit(m, -0.02 * k, 0.085 * k, -0.178 * k, 0.334 * k, 0.062 * k, 0.1 * k, [[0.4, 0.25, 0.15], "rubber"]);
      for (const x of [-0.12, 0.075]) bit(m, x * k, 0.085 * k, -0.178 * k, 0.022 * k, 0.096 * k, 0.106 * k, C.hideD);
      for (let i = 0; i < 3; i++) bit(m, (0.165 + i * 0.012) * k, (0.105 - i * 0.024) * k, (-0.17 - (i % 2) * 0.02) * k, 0.06 * k, 0.015 * k, 0.015 * k, i === 1 ? FOLK_STEEL : C.metalD);
    },
    chest(m, C, k) {
      const x = -0.088, z = 0.152; // prettier-ignore
      bit(m, x * k, 0.2 * k, z * k, 0.05 * k, 0.06 * k, 0.014 * k, C.hideD, [-0.1, -0.35, 0]);
      bit(m, x * k, 0.236 * k, (z + 0.004) * k, 0.009 * k, 0.03 * k, 0.009 * k, FOLK_STEEL, [-0.1, -0.35, 0]);
      bit(m, x * k, 0.253 * k, (z + 0.004) * k, 0.032 * k, 0.008 * k, 0.009 * k, FOLK_STEEL, [-0.1, -0.35, 0]);
      for (const e of [-1, 1]) bit(m, (x + e * 0.0125) * k, 0.282 * k, (z + 0.004 - e * 0.004) * k, 0.008 * k, 0.056 * k, 0.009 * k, FOLK_STEEL, [-0.1, -0.35, 0]);
    },
  },
  // a hand hook at his hip, the brass plumb of the scales on a chain across his chest
  hadek: {
    pelvis(m, C, k) {
      const x = 0.15, z = 0.165; // prettier-ignore
      bit(m, x * k, 0.05 * k, z * k, 0.03 * k, 0.12 * k, 0.034 * k, C.hide);
      bit(m, x * k, -0.11 * k, z * k, 0.022 * k, 0.24 * k, 0.022 * k, FOLK_IRON);
      bit(m, x * k, -0.235 * k, (z + 0.04) * k, 0.022 * k, 0.022 * k, 0.1 * k, FOLK_IRON);
      bit(m, x * k, -0.195 * k, (z + 0.085) * k, 0.022 * k, 0.08 * k, 0.022 * k, FOLK_IRON, [-0.25, 0, 0]);
    },
    chest(m, C, k) {
      const brass = [[0.72, 0.52, 0.22], "steel"]; // prettier-ignore
      for (const e of [-1, 1]) for (let i = 0; i < 6; i++) bit(m, e * (0.01 + i * 0.021) * k, (0.142 + i * i * 0.0035) * k, (0.199 - i * 0.003) * k, 0.026 * k, 0.014 * k, 0.012 * k, i % 2 ? brass : C.metalD, [0, 0, e * (0.15 + i * 0.12)]);
      bit(m, 0, 0.115 * k, 0.205 * k, 0.036 * k, 0.05 * k, 0.03 * k, brass);
      bit(m, 0, 0.083 * k, 0.205 * k, 0.018 * k, 0.022 * k, 0.018 * k, brass);
    },
  },
  // his count: knotted cords, hundreds of knots, round his neck and down to his knees
  oru: {
    chest(m, C, k) {
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 0.034, long = 0.3 + scatter(i, 5) * 0.12, tint = [[0.66, 0.6, 0.48], [0.6, 0.35, 0.2], [0.72, 0.68, 0.58]][i % 3]; // prettier-ignore
        bit(m, x * k, (0.275 - long / 2) * k, 0.168 * k, 0.012 * k, long * k, 0.012 * k, [tint, "cloth"]);
        for (let j = 0; j < 7; j++) bit(m, x * k, (0.25 - j * long * 0.135 - scatter(i, j) * 0.018) * k, 0.17 * k, 0.023 * k, 0.017 * k, 0.021 * k, [tone(tint, j % 3 ? 0.86 : 1.12), "cloth"]);
      }
    },
  },
  // round dark work glasses pushed up, a thin hammer and a file in her apron
  ammet: {
    head(m, C, k) {
      for (const e of [-1, 1]) (bit(m, 0.031 * e * k, 0.205 * k, 0.094 * k, 0.05 * k, 0.044 * k, 0.03 * k, C.metalD, [-0.35, 0.15 * e, 0]), bit(m, 0.031 * e * k, 0.207 * k, 0.107 * k, 0.035 * k, 0.031 * k, 0.014 * k, [[0.55, 0.3, 0.1], "steel"], [-0.35, 0.15 * e, 0]));
      for (const e of [-1, 1]) bit(m, 0.083 * e * k, 0.198 * k, 0.01 * k, 0.012 * k, 0.026 * k, 0.17 * k, C.hideD);
      bit(m, 0, 0.198 * k, -0.106 * k, 0.15 * k, 0.026 * k, 0.012 * k, C.hideD);
    },
    chest(m, C, k) {
      bit(m, 0.05 * k, 0.12 * k, 0.166 * k, 0.09 * k, 0.07 * k, 0.012 * k, C.hideD);
      bit(m, 0.032 * k, 0.17 * k, 0.17 * k, 0.012 * k, 0.1 * k, 0.012 * k, [[0.5, 0.36, 0.2], "rubber"], [0, 0, 0.06]);
      bit(m, 0.032 * k, 0.222 * k, 0.17 * k, 0.05 * k, 0.018 * k, 0.018 * k, FOLK_STEEL, [0, 0, 0.06]);
      bit(m, 0.07 * k, 0.175 * k, 0.17 * k, 0.01 * k, 0.09 * k, 0.008 * k, FOLK_IRON, [0, 0, -0.05]);
    },
  },
  // a ladle and a cloth at her belt
  nell: {
    pelvis(m, C, k) {
      bit(m, 0.2 * k, -0.03 * k, 0.09 * k, 0.014 * k, 0.24 * k, 0.012 * k, FOLK_STEEL, [0, 0.6, 0]);
      bit(m, 0.2 * k, -0.165 * k, 0.09 * k, 0.08 * k, 0.05 * k, 0.08 * k, FOLK_STEEL, [0, 0.6, 0]);
      bit(m, -0.17 * k, -0.02 * k, 0.12 * k, 0.09 * k, 0.2 * k, 0.018 * k, [[0.66, 0.6, 0.48], "cloth"], [0, -0.7, 0]);
    },
  },
  // ink, a bundle of blank labels round his neck, a brush behind his ear
  quill: {
    chest(m, C, k) {
      for (const e of [-1, 1]) bit(m, 0.043 * e * k, 0.225 * k, 0.155 * k, 0.006 * k, 0.16 * k, 0.006 * k, FOLK_STRING, [0, 0, -0.32 * e]);
      for (let i = 0; i < 4; i++) bit(m, (i - 1.5) * 0.011 * k, (0.115 - (i % 2) * 0.008) * k, (0.172 + i * 0.005) * k, 0.055 * k, 0.09 * k, 0.005 * k, FOLK_PAPER, [0, 0, (i - 1.5) * 0.13]);
    },
    head(m, C, k) {
      bit(m, -0.09 * k, 0.15 * k, 0.012 * k, 0.009 * k, 0.009 * k, 0.15 * k, [[0.5, 0.36, 0.2], "rubber"], [0.12, 0, 0]);
      bit(m, -0.09 * k, 0.139 * k, 0.095 * k, 0.012 * k, 0.012 * k, 0.03 * k, C.lash, [0.12, 0, 0]);
    },
  },
  // the hauling harness: two broad straps crossed on his chest, a ring of iron in the middle, a pad on one shoulder
  jory: {
    chest(m, C, k) {
      for (const e of [-1, 1]) bit(m, 0, 0.16 * k, 0.172 * k, 0.046 * k, 0.34 * k, 0.016 * k, [[0.46, 0.27, 0.13], "rubber"], [0, 0, 0.72 * e]);
      bit(m, 0, 0.16 * k, 0.184 * k, 0.075 * k, 0.075 * k, 0.014 * k, FOLK_IRON, [0, 0, 0.785]);
      bit(m, 0, 0.16 * k, 0.189 * k, 0.04 * k, 0.04 * k, 0.012 * k, C.hideD, [0, 0, 0.785]);
      bit(m, 0.17 * k, 0.325 * k, 0, 0.15 * k, 0.045 * k, 0.2 * k, C.hide, [0, 0, -0.3]);
    },
  },
};
for (const [part, name] of [["pelvis", "buildPelvis"], ["chest", "buildChest"], ["head", "buildHead"]]) {
  const plain = window[name];
  window[name] = (m, o, C, k, ...rest) => {
    plain(m, o, C, k, ...rest);
    const h = o.hang && FOLK_HANG[o.hang];
    if (h && h[part]) h[part](m, C, k);
  };
}
Object.assign(HEADS, {
  toll: { gait: "firm", style: "bun", hair: [0.78, 0.77, 0.75] }, hadek: { gait: "firm", style: "bald", hair: HAIR.iron, beard: "long", marks: ["brow"] }, oru: { style: "monk", hair: HAIR.white, beard: "long" },
  ammet: { style: "crest", hair: HAIR.grey, marks: ["burn"] }, lisk: { style: "long", hair: HAIR.red, marks: ["freckles"] }, nell: { style: "curls", hair: HAIR.iron, marks: ["mole"] },
  quill: { style: "swept", hair: HAIR.black }, jory: { gait: "tired", style: "rows", hair: HAIR.black, beard: "short", marks: ["cheek"] }, dace: { gait: "tired", style: "long", hair: HAIR.brown, beard: "long" },
}); // prettier-ignore
Object.assign(FOLK, {
  // straight as a rule, all in one long grey coat, white hair pinned tight; pale labels swing round her hips when she walks
  toll: {
    voice: "woman", name: "Orsa Toll",
    look: { hang: "toll", h: 1.73, fat: -0.35, broad: 0.96, fem: true, build: 1, skin: 12, old: true, chin: "pointed", nose: "straight", brow: "thin", wide: 0.94, gaunt: 0.35, top: "coat", long: true, suit: [0.25, 0.265, 0.3], roll: true, browH: 0.007, patch: [0.36, 0.36, 0.38], under: [0.6, 0.585, 0.55], dark: [0.17, 0.17, 0.19], side: 1, hide: [0.58, 0.59, 0.62], glove: "full", worn: false },
  },
  hadek: {
    voice: "deep", name: "Hadek",
    look: { hang: "hadek", h: 1.9, fat: 0.24, broad: 1.18, build: 2, skin: 2, chin: "strong", nose: "broken", wide: 1.08, top: "vest", suit: [0.5, 0.26, 0.12], under: [0.33, 0.31, 0.3], patch: DYE.mud, dark: [0.2, 0.2, 0.23], side: 1, knees: true, keys: true, pushed: true, glove: "open" },
  },
  oru: {
    voice: "old", name: "Oru",
    look: { hang: "oru", h: 1.6, fat: -0.8, broad: 0.86, build: 0, skin: 3, old: true, chin: "long", nose: "hooked", gaunt: 0.75, wide: 0.93, top: "wrap", suit: [0.55, 0.5, 0.4], patch: DYE.ash, under: DYE.bone, dark: DYE.umber, side: -1, cape: true },
  },
  ammet: {
    voice: "tired", name: "Ammet",
    look: { hang: "ammet", h: 1.68, fat: 0.05, broad: 1.06, fem: true, skin: 4, chin: "square", nose: "broad", brow: "thick", wide: 1, gaunt: 0.2, top: "apron", suit: [0.17, 0.33, 0.34], hide: [0.36, 0.2, 0.11], patch: DYE.sand, dark: DYE.ink, side: 1, pushed: true, wraps: true, tools: true },
  },
  lisk: {
    voice: "low", name: "Lisk",
    look: { hang: "lisk", h: 1.8, fat: -0.6, broad: 0.92, fem: true, build: 0, skin: 13, chin: "long", nose: "small", brow: "thin", wide: 0.94, gaunt: 0.5, top: "wrap", suit: [0.3, 0.36, 0.22], patch: DYE.moss, under: DYE.bone, dark: DYE.slate, side: -1, scarf: [0.52, 0.17, 0.2] },
  },
  nell: {
    voice: "woman", name: "Nell",
    look: { hang: "nell", h: 1.61, fat: 0.7, broad: 1, fem: true, build: 2, skin: 3, chin: "round", nose: "small", wide: 1.06, top: "apron", suit: [0.5, 0.32, 0.2], hide: [0.52, 0.45, 0.33], patch: DYE.sand, dark: DYE.mud, side: 1, pushed: true, hat: "bound", cap: [0.62, 0.5, 0.24] },
  },
  quill: {
    voice: "young", name: "Quill",
    look: { hang: "quill", h: 1.71, fat: -0.7, broad: 0.88, build: 0, skin: 12, chin: "pointed", nose: "straight", wide: 0.93, top: "jacket", suit: [0.21, 0.25, 0.36], under: [0.55, 0.51, 0.42], patch: DYE.slate, dark: DYE.umber, side: 1, acc: [0.12, 0.12, 0.17] },
  },
  jory: {
    voice: "muffled", name: "Jory",
    look: { hang: "jory", h: 1.86, fat: 0.1, broad: 1.2, build: 2, skin: 2, chin: "square", nose: "broad", wide: 1.05, top: "jersey", suit: [0.4, 0.38, 0.34], dark: [0.27, 0.2, 0.14], side: 1, knees: true, pushed: true, wraps: true },
  },
  // no ring: a paler band of skin where it was. He has not seen a lamp for eleven weeks
  dace: {
    voice: "tired", name: "Dace",
    look: { h: 1.77, fat: -1, broad: 0.94, build: 0, skin: 12, chin: "long", nose: "hooked", gaunt: 1, wide: 0.95, top: "overall", suit: [0.23, 0.22, 0.23], patch: DYE.ink, dark: DYE.ink, side: -1, stain: true },
  },
}); // prettier-ignore

// ---------- who knows you, how far the story is ----------
const FOLK_RACK = ["hadek", "bett", "oru", "ammet", "lisk", "nell", "quill", "jory", "sethe"];
const FOLKG = { jobs: {}, job: null, d: {}, t: 0, place: null, movers: [], scene: null, sceneWait: 14, heard: 0, last: {}, asked: {} };
const folkSetheHere = () => fact("pledge.sethe") === "caught" && !!FOLK.sethe;
const folkWho = id => PEOPLE.find(p => p.id === id);
const folkWith = id => fact("folk.with." + id) || 0;
// how somebody stands to you: 0 a stranger, 1 knows you, 2 on your side. It only goes up, unless `down`
const folkTrust = (id, n, down) => (down || n > folkWith(id)) && factSet("folk.with." + id, n);
const folkCount = () => FOLK_RACK.filter(id => folkWith(id) === 2).length;
// 0 the first days, 1 the Old Wind is behind you, 2 her list is filled (from the evening of the last weighing, before the car goes), 3 the Long Look is behind you: the last night, 4 it is over
const folkStage = () => (fact("grand.breakout") ? 4 : fact("grand.eye") ? 3 : fact("grand.quota") || fact("quota.done") ? 2 : fact("grand.lung") ? 1 : 0);
const folkHadek = () => fact("folk.hadek") || "";
const folkToll = (n = 0) => (n && factSet("folk.toll", clamp((fact("folk.toll") || 0) + n, -3, 3)), fact("folk.toll") || 0);
const folkNot = (...ks) => ks.every(k => !fact(k));
const folkJob = id => fact("folk.job." + id) || ""; // "" never came up, "asked", "on", "have", then how it ended
const folkGives = id => !!fact("folk.give." + id);
// one line out of a list, never the one you had last
function folkOne(key, list) {
  if (!list || !list.length) return "";
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && FOLKG.last[key] === i) i = (i + 1) % list.length;
  FOLKG.last[key] = i;
  return val(list[i]);
}
// your label, as she writes it at the time: it changes with what you do
const folkLabel = () => {
  const n = folkToll();
  if (folkStage() === 0) return "Runner. Forty years old, the ship. The other one I can't tell yet.";
  if (n >= 2) return "Runner. Rings true. Berth nine, by the warm wall.";
  if (n <= -2) return "Runner. Good metal, cracked. Don't put weight on it.";
  return "Runner. Comes back. I don't know yet what for.";
};
addThing("wordlabel", { kind: "find", grip: ["pinch"], name: "Toll's word", say: "Pale card on a string, in Quill's hand: When she is whole, nobody aboard her wears a ring. She put her thumb to it.", worth: 0, make: m => (m.box(-0.05, -0.03, -0.003, 0.05, 0.03, 0.003, [0.74, 0.68, 0.54], { kind: "cloth" }), m.box(-0.036, 0.008, 0.003, 0.034, 0.013, 0.005, [0.2, 0.17, 0.16]), m.box(-0.036, -0.004, 0.003, 0.026, 0.001, 0.005, [0.2, 0.17, 0.16]), m.box(0.014, -0.024, 0.003, 0.036, -0.008, 0.005, [0.3, 0.24, 0.2]), m.box(-0.002, 0.03, -0.001, 0.002, 0.08, 0.001, [0.56, 0.5, 0.4], { kind: "cloth" })) }); // prettier-ignore
addThing("firstring", { kind: "find", grip: ["hold"], name: "The first ring", say: "Open, uneven, a thumb's print in the weld. Strike it and every other one stops to listen.", worth: 0, make: m => { for (let i = 0; i < 13; i++) { const a = 0.5 + i * 0.44; m.box(-0.016, -0.011, -0.009, 0.016, 0.011, 0.009, i % 4 ? [0.44, 0.4, 0.36] : [0.54, 0.46, 0.34], { at: [0, 0, 0], turn: [0, 0, 0] }); const b = m.list[m.list.length - 1]; for (const e of [b.a, b.b]) ((e[0] += Math.cos(a) * 0.07), (e[1] += Math.sin(a) * 0.07)); } } }); // prettier-ignore

// ---------- Toll in your ear ----------
// Lists by situation. A line is words, or a function that gives them ("" : she says nothing). Everything she says she could say to your face
const TOLL_SAYS = {
  in: ["There you are. Mind the first step in any dead ship. It's the one nobody mended.", "I have you. You sound small in there.", "Go on in. I'm sitting down. I've got tea."],
  far: ["You're at the end of my string.", "Back a little. I can't hold you that far out.", "That's further than I sent you."],
  late: ["You've been gone longer than it takes.", "I counted on you sooner. It's counting too.", "Whatever you've found to look at, leave it."],
  count: ["I don't like this part. Come back into reach.", "Ten. You know how it goes from there.", "Don't make me listen to it."],
  back: ["There. That's all it wanted.", "Good. I'd put my cup down.", "I have you again."],
  deaf: ["I lost you just now. Was that the metal, or was that you?", "You were gone. I don't ask twice. I do ask once.", "Something stood between us. It's gone."],
  find: ["What was that? That rang. Bring me that.", "Careful with it. It's older than anybody who ever was careful with it.", "Oh, that's a good sound."],
  hurt: ["That was you. Was that you?", "Sit down a moment. The dead have time.", "Bleed on the floor, not on the goods. ...Are you all right?"],
  fight: ["I said empty. I was told empty. I'm sorry.", "Whoever that is, I didn't send them.", "Don't be brave. Be back."],
  kill: ["It's quiet. Which of you is it?", "That's one who won't need a label.", "I heard him stop. ...Come home when you can."],
  idle: ["Are you resting or hiding?", "I can hear you breathe. That's all I can hear.", "Take your time. No. Don't."],
  have: ["Is that it? Put your ear to it. Is it whole?", "You have it. I can hear you've got it. You're walking differently.", "Both hands. Please. Both hands."],
  home: ["The line's warm. Come up it slowly.", "Hadek has the gate. Nell has something on.", "Forty steps, by the sound of you."],
  empty: ["Your hands sound empty.", "You're coming back light. We'll talk about it when you've eaten.", "No. Don't explain it to me in the dark."],
  lie: ["That isn't what I heard.", "Say it again, and listen to yourself.", "All right. That's what you say. I'll write it down as that."],
  mast: ["You've found the mast. It's only an ear on a stick.", "Yes. That's how. I never told you, but you never asked me.", "It's thin, isn't it? So is the thing round your neck."],
  "lung.in": ["She was called the Old Wind before I was born. Something in her still goes. I want what makes it go.", "Listen to that. No. Stop walking, and listen."],
  "lung.breath": ["Hold on to something when it goes quiet. It goes quiet before it pulls.", "Twenty seconds. I've timed it from here. In, and out, and nobody in there to thank it.", "Low, and by the wall. It takes the ones who stand up for themselves."],
  "lung.people": ["...Who was that?", "That was a pot. Somebody put down a pot. How many are there?", "I had her down as dead. I had her down as dead for thirty years."],
  "lung.heart": ["That's it. That's the valve. It's the size of a door, and it closes like an eyelid.", "It comes out in one piece, or it doesn't come out."],
  "lung.took": ["It stopped. ...I didn't think I'd hear it stop.", "Get out of there. She has one breath left, and she'll want it all at once."],
  "lung.left": ["You're coming back without it. I can hear that you know it, too.", "They asked you nicely, I suppose. People do."],
  "lung.third": ["That's half. I can count to a half.", "It isn't what I sent you for. It may be better. I'm not sure I like that."],
  "eye.in": ["She was a lookout. She looked ahead for all of them. Then nobody asked her any more what she saw.", "There's a light in her. It isn't for you. Keep out of it."],
  "eye.beam": ["When it turns white, don't be there.", "It comes round like a hand on a table. Count it.", "Behind the metal. Stay behind it. ...Good."],
  "eye.keeper": ["Somebody's minding the lamp? Still?", "Don't lie to an old one like that. They've nothing else to do than notice."],
  "eye.lens": ["Don't touch the middle of it. Your thumb would be there for another thousand years.", "Look through it, if you like. Everybody does. Then bring it."],
  "eye.took": ["It's dark over there now. I didn't think I'd see that from my chair.", "Carry it like a child who's asleep."],
  "eye.burnt": ["I saw that from here. The whole yard has a shadow.", "Well. Nobody else will have it either."],
  "eye.third": ["You left her something. I'd have left her something.", "I'd like to know what you told them. No. I wouldn't."],
  "quota.in": ["You've got the list. If it isn't on the list, it's only heavy.", "Bett flies. You carry. I listen. It works, mostly."],
  "quota.full": ["That's all of it. Come home and wash.", "That's the list. You could stop now. You could always stop when it's the list."],
  "quota.short": ["Hadek's scales don't like me either. Short is short.", "That isn't all of it. I'm not angry. I'm counting."],
  "break.call": ["Everybody. It's me. Put down what you're holding and come and see.", "Tonight you'll all sleep in the same ship. I've waited fifty years to say that."],
  "break.dead": ["Can you hear me? ...Say something, somebody.", "So that's what it's like when nobody answers. I'd forgotten."],
  "break.word": ["I did say that.", "To the letter, then. I never kept anything any other way."],
  "break.chair": ["It's a hard chair. You'll hear all of them, all the time, asleep and awake. Good luck with it."],
  "break.last": ["Runner. Is it warm where you're going?", "I can still hear you. A little. Go on until I can't."],
};
// she says one line of the list `key`. False when she can't (the ring hears nothing there), or has nothing to say
function tollSay(key, o = {}) {
  const list = TOLL_SAYS[key];
  if (!list) return (console.warn("tollSay: no words for " + key), false);
  if (fact("ring.on") === false && !/^break/.test(key)) return false;
  if (typeof ringDeaf === "function" && ringDeaf() && !o.must) return false;
  const text = folkOne("toll." + key, list);
  if (!text) return false;
  if (typeof ringSay === "function") ringSay(text, 0, o);
  else stageSub(text, { name: FOLK.toll.name, voice: FOLK.toll.voice, id: "toll" });
  return true;
}

// ---------- the talks ----------
// a talk is: how they begin (hangs on the stage and on you), what you can ask (each its own `need`), what they answer. Every answer without
// a way on goes back to the questions; "leave" closes it
const folkBye = (id, words) => [words, null, () => folkTrust(id, 1)];
const folkIf = (need, tag) => (tag ? { need, tag } : { need });
const folkFrom = (id, tag) => ({ need: () => isFrom(id), tag });
// `once`: said once, then it is not asked again (kept in the save)
const folkOnce = (key, words, to, run, x = {}) => [words, to, () => (factSet("folk.said." + key), run && run()), { ...x, need: () => !fact("folk.said." + key) && (!x.need || x.need()) }]; // prettier-ignore
const folkSaid = key => !!fact("folk.said." + key);
function folkTree(hello, ask, nodes) {
  const all = { hello: { say: hello, opts: ask }, ...nodes };
  for (const n of Object.values(all)) if (!n.opts && !n.end && !n.next) n.opts = ask;
  return { start: "hello", nodes: all };
}
const FOLK_TALKS = {};

// ===== Orsa Toll =====
function folkTollHello() {
  const st = folkStage(), n = folkToll(), debt = fact("ring.debt") || 0; // prettier-ignore
  if (st === 4) return fact("break.end") === "word" ? ["I kept it. To the letter.", "You could have asked me for more than letters."] : ["You came back in here on your own feet. Nobody does that.", "Sit. It's only a chair now."]; // prettier-ignore
  if (st === 3) {
    const e = fact("eye.end");
    return [
      e === "burnt" ? "You burnt it. ...I've put a plain pane there instead. You can see out. You can't see far. Perhaps that's better." : e === "third" ? "Not what I asked for. I've turned it over all day, and I can't find where you cheated me." : "It's in. Have you seen? She's looking out. She was blind this morning, and she's looking out.",
      fact("eye.saw") ? "You looked through it. I would have. So now you've seen the mast, and I've seen you not mention it." : "Tonight she's finished. I keep wiping things that are clean.",
    ];
  }
  if (st === 2) return [(fact("quota.kept") || []).length ? "It weighs right. It doesn't sound right. There's something you didn't put on Hadek's scales." : "All of it, and nothing bent. You wrap things. Nobody taught you that here.", n >= 2 ? "I've moved your bunk. By the warm wall. Don't thank me, it was Quill's idea and I let him have it." : "One more. Then we can stop, all of us."]; // prettier-ignore
  if (st === 1) {
    const e = fact("lung.end"), f = fact("lung.folk"); // prettier-ignore
    if (f === "out") return [`I send you for a valve, and you bring me ${fact("lung.saved") || 19} people and a child who asks where the wind is.`, "No, I'm not angry. I'm counting bowls. Do they know a seam from a weld?", "They'll wear nothing. I never put a ring on somebody I didn't send out."];
    if (e === "left") return ["You came home with nothing, and you knew what that costs. It cost it. Show me your neck.", "...It'll fade. What was so good that you'd wear that for it?"];
    if (e === "third") return ["That's not the thing I drew for you. Hold it up. ...It fits. It fits, and I don't know why it fits.", "Who thought of that? You, or them?"];
    return ["It's breathing. In there. I put my hand on her this morning and she was breathing.", f === "lost" || f === "thin" ? "You've gone quiet since. There was somebody aboard, wasn't there? ...I had her down as dead." : "You've no idea what you carried in here."];
  }
  if (debt > 0) return ["Twice it hurts. After that you only hate it. That's worse. Stay in reach.", "What do you want to know?"];
  return fact("folk.met.toll") ? [n < 0 ? "You look at me as if I were a door. Try the handle, then." : "Did you eat?", "Ask. I'd rather you asked me than Lisk."] : ["You're up. Good. Turn round. ...No, I only wanted to see whether you favour a side.", "Ask me things. The ones who don't ask, I worry about."]; // prettier-ignore
}
FOLK_TALKS.toll = () => {
  const ask = [
    folkOnce("toll.why", "Take this off my neck", "off"),
    folkOnce("toll.who", "Who are you, to do this?", "who"),
    folkOnce("toll.rings", "What does it hear?", "hears"),
    folkOnce("toll.word", "And when your ship is done?", "word", () => factSet("folk.promise")),
    folkOnce("toll.write", "Say that again, and have it written down", "write", () => { factSet("folk.word"); gearGive("wordlabel"); folkTrust("quill", 1); }, folkIf(() => !!fact("folk.promise"))), // prettier-ignore
    folkOnce("toll.feed", "Who cut these ships from the feed?", "feed", null, folkIf(() => folkStage() >= 1)),
    folkOnce("toll.lungs", "There were people living in her", "lungs", null, folkIf(() => folkStage() >= 1 && !!fact("lung.end"))),
    folkOnce("toll.dace", "Somebody died here before I came", "dace", null, folkIf(() => folkSaid("hadek.dace") || folkWith("nell") > 0)),
    folkOnce("toll.quill", "Somebody has been asking for Quill", "quill", () => { factSet("folk.tollknows"); folkToll(-1); }, folkIf(() => ["true", "lie", "gave"].includes(folkJob("quill")))), // prettier-ignore
    folkOnce("toll.empty", "Hadek's ring is empty. Why?", "empty", null, folkIf(() => !!fact("folk.secret.ammet"))),
    folkOnce("toll.guard", "I wore the coat. I've stood where you're standing", "guard", () => folkToll(1), folkFrom("guard", "Guard")),
    folkOnce("toll.tinker", "Your third bell is cracked. I can close that", "tinker", () => folkToll(1), folkFrom("tinker", "Tinker")),
    folkOnce("toll.choir", "The Drift takes who it takes", "choir", null, folkFrom("choir", "Child of the choir")),
    folkOnce("toll.house", "In my house we kept people too. We called it service", "house", null, folkFrom("fallen", "Fallen house")),
    folkOnce("toll.hauler", "You hang your loads from one side. That beam will go", "hauler", () => folkToll(1), folkFrom("hauler", "Dock hauler")),
    ["What is that little door handle on the wall?", "night", () => factSet("folk.said.toll.night"), folkIf(() => folkStage() >= 2 && !fact("folk.night"))],
    folkOnce("toll.stay", "And if I wanted to come aboard? Freely?", "stay", null, folkIf(() => folkStage() >= 3)),
    ["I have work", null, () => factSet("folk.met.toll")],
  ];
  return folkTree(folkTollHello(), ask, {
    off: { say: ["No.", "I could tell you it's for your own good. I won't. It's for mine.", "Bring me what I ask, be back when I say, and it's only a cold thing you forget in the evenings."] },
    who: { say: ["I'm the one who came. That's all I am. Your lamp was out, and I came.", "The fleet had you written off before the line was tight. I looked. There's a list, and you were on it."] },
    hears: { say: ["Where you are. How long you're there. And me, when I speak.", "It hears a good deal of breathing. After a while you can tell people apart by it. Hadek holds his."] },
    word: { say: ["Then she needs nothing more. And nobody.", "When she is whole, nobody aboard her wears a ring. That's what it was for. You don't put a collar on somebody who's home."] },
    write: { say: ["Quill! Bring a card. Write this.", "When she is whole, nobody aboard her wears a ring. ...There's my thumb.", "Keep it. You'll find I'm tiresome about what's written down."] },
    feed: { say: ["I've two hundred and six hulls lashed in this yard, and I've read the last page of every log.", "Some say an order. Some say a mistake. One says nothing, and it's in a very neat hand.", "I used to need to know. Now I only need it not to happen to these."] },
    lungs: { get say() { return fact("lung.folk") === "out" ? ["Nineteen. Yes. I had to buy bowls.", "I'd have done the same, I hope. I don't get sent places, so I'll never know."] : fact("lung.end") === "left" ? ["I know. I heard the pot.", "You chose them over your neck. I put that on your label. Quill asked how to spell it."] : ["I heard. I sat here, and I heard you hear them.", "I could have said come back. I want you to know that I know that."]; } }, // prettier-ignore
    dace: { say: ["Dace. He went past the end of the string on purpose, with his eyes open. I talked to him the whole ten counts.", "I've not taken the ring out of the wall of that lock. Hadek wants it gone. I walk by it every morning."] },
    quill: { say: ["...You read my drawer.", "She asked twice. I never told him no. I never told him anything. That's worse, isn't it? I've been looking for a way in which it isn't.", "He's the only one who came here and laughed. Leave me a little while with it."] },
    empty: { say: ["He asked me for it. He stood there with his collar open and asked. So the others wouldn't be alone in it.", "I had Ammet leave the charge out. I couldn't have slept.", "Don't tell him. He'd think I didn't trust him to keep still. It's the other way about."] },
    guard: { say: ["Have you. And did you walk away from it, or were you sent?", "Walked. Hm. Then you know it isn't the lock that keeps people in. It's having somewhere else to stand."] },
    tinker: { say: ["The third. Yes! I've been hearing that for a year and blaming my ears.", "Do it after supper. And show me how. No, don't do it. Show me, and I'll do it."] },
    choir: { say: ["It didn't take us. That was the trouble. It left us sitting there.", "We sang as well. For eleven weeks. I can still do the low part."] },
    house: { say: ["At least I use the right word.", "What did you call it when one of them wanted to go?", "...No. I thought not."] },
    hauler: { say: ["Which? That one? ...Hadek says it's sound.", "Go and tell him it isn't. If he shouts, you're right. If he's polite, I am."] },
    night: { say: ["You've been looking at it since you came. Everybody else asks about the bells.", "I don't talk about it. I try it. Every night, when the lamps are down. Go to bed, runner. Or don't."], opts: [["I'll go to bed", null, () => worldAfter(0.4, folkTollNight)], ["Try it on what?", null, () => worldAfter(0.4, folkTollNight)]] }, // prettier-ignore
    stay: { say: ["Don't.", "Don't say that to me unless you'd say it with your neck bare. ...I'd want it so much that I'd believe you."] },
  });
};

// ===== Hadek, the foreman =====
// Twenty-two years ago a deck of plate came down on nineteen men of his; the lane had saved on the props, and the lane's book says it was him. Nobody
// out there would give him a gang again. Here nobody died on his shift for nine years. Then Dace did
FOLK_TALKS.hadek = () => {
  const st = folkStage(), w = folkWith("hadek"), how = fact("folk.hadek") || "", job = folkJob("hadek"), held = job === "held"; // prettier-ignore
  const hello =
    how === "yours" ? (st >= 3 ? ["I've oiled the gate. I haven't oiled that gate in nine years.", "Say when. I'll be standing where I always stand. That's the good of me."] : ["I weigh what you bring me. If the needle sticks a little, that's an old needle."])
    : how === "told" ? (held ? ["Don't talk to me about my neck.", "...Is it true? No. I know it's true. I shook it."] : ["You. You had to tell me that.", "I've a job. I'm doing my job. Put it on the scales."])
    : how === "lame" ? ["Forty kilos over. No, that's my leg. I lean on the scales now.", "Somebody let go of a brake. I've written down that it slipped."]
    : st === 0 ? (w ? ["Stand on the plate. ...You've lost a kilo. Eat."] : ["New one. Stand on the plate. Not for her, for me. I like to know what I'm answering for.", "I'm Hadek. I say when the gate opens, and I say when it shuts. I wear one too, before you ask."])
    : st === 1 ? [fact("lung.folk") === "out" ? "Nineteen, she says. ...Nineteen. I went and weighed them. All of them. The small one twice, she wanted to." : fact("lung.end") === "took" ? "That valve weighs more than you do. I'd like to have seen you carry it." : "She told me what you came back with. She didn't shout. I'd rather she shouted.", "You're walking. That's one more night I don't have to write anything."]
    : st === 2 ? ["The list's full. That's the first time since autumn. Well. Since what we call autumn.", w > 1 ? "Sit a minute. Nobody's looking. I'm the one who looks." : "Don't get proud. Proud ones reach too far."]
    : ["Tonight. She's had me polish the gate.", "I've got a berth in there with my name on it. Number four. I've been to look at it three times."]; // prettier-ignore
  const ask = [
    folkOnce("hadek.proud", "You asked for that ring?", "proud"),
    folkOnce("hadek.stay", "Why don't you walk out of here?", "stay"),
    folkOnce("hadek.nineteen", "What happened to your nineteen?", "nineteen", null, folkIf(() => folkSaid("hadek.stay"))),
    folkOnce("hadek.dace", "Who slept in my bunk before me?", "dace"),
    ["What needs doing?", "need", null, folkIf(() => !folkJob("hadek") && folkHadek() !== "told")],
    ["The plate. I'll hold the brake for you", "brake", null, folkIf(() => folkJob("hadek") === "asked")],
    folkOnce("hadek.hauler", "I've carried under worse foremen than you", "hauler", () => folkTrust("hadek", 1), folkFrom("hauler", "Dock hauler")),
    folkOnce("hadek.guard", "You stand like a man with an order he doesn't like", "guard", null, folkFrom("guard", "Guard")),
    ["Your ring is empty, Hadek. There's no charge in it", "empty", null, folkIf(() => !!fact("folk.secret.ammet") && !["told", "yours"].includes(folkHadek()))],
    ["Dace isn't dead", "alive", null, folkIf(() => !!fact("folk.secret.nell") && folkHadek() !== "yours")],
    folkOnce("hadek.last", "Tonight, when it starts: whose side are you on?", "last", null, folkIf(() => st >= 3)),
    folkBye("hadek", how === "told" ? "I'm sorry" : "I'll let you work"),
  ];
  return folkTree(hello, ask, {
    proud: { say: ["I did. She'd put them on eight people, and I was to give the orders. You can't tell a man to walk to the end of a string you're not on.", "I keep it clean. It's a tool. You look after a tool."] },
    stay: { say: ["Out there I'm in a book. Nineteen men, foreman's error. Nobody gives a gang to that book.", "In here nobody died on my shift for nine years. If I go, who does it next? Somebody who shouts. Somebody who guesses."] },
    nineteen: { say: ["Low lane, a breaking dock. I asked for forty props. They sent me eleven and a form.", "I signed the form. That's all I did. I could have not signed it.", "I know their weights. I don't know why that's what stayed."] },
    dace: { say: ["Dace. Eighty-one kilos. He walked past the end one night, and I heard it from my desk.", "Nine years. Then that. I haven't slept on my left side since. That's the side the lock is on."] },
    need: { say: ["There's a hull plate hung in the quay with a seized shackle. Four hundred kilos. Somebody has to go under it and knock the pin out.", "I do that sort myself. But I need a hand on the brake. If the brake lets go, it comes down, and I'm what it comes down on.", "I don't ask people who like me. I ask people who can hold still."], opts: [["Show me the brake", "brake"], ["Find somebody else", "nobrake"]] }, // prettier-ignore
    nobrake: { say: ["Good. That's an honest answer. I'd rather have that than a shaky hand."], run: () => factSet("folk.job.hadek", "asked") },
    brake: { say: ["Lever by the post. You take it, you lean on it, you don't take your hands away till I'm out and I've said so.", "It'll jump. It always jumps, about halfway."], end: true, run: () => (factSet("folk.job.hadek", "asked"), folkTrust("hadek", 1), folkStart("hadek")) },
    hauler: { say: ["Low quay? Which crew? ...They struck the whole crew off? On one sheet?", "It's always one sheet. You'd think they'd be ashamed to be so short about it."] },
    guard: { say: ["And you talk like somebody who folded a coat and put it down.", "I haven't got anywhere to put mine."] },
    empty: { say: ["...Say that again.", "No. I've felt it warm. I've felt it, when I stood too long at the...", "Knock on it, you say. With a spoon."], next: "empty2" }, // prettier-ignore
    empty2: {
      say: [
        "(He knocks on it. It sounds like a cup.)",
        held ? "Nine years I walked at the end of nothing. I wasn't kept here. I stayed. ...I'll have to think about whether that's better." : "She didn't tell me. Ammet didn't tell me. And you tell me here, at the scales, with people coming. What do you want for it?",
        held ? "You held the brake. You could have told me this that day, with me under it. You waited till I could sit down." : "Go away. I've got a gate to mind. I know how to mind a gate.",
      ],
      run: () => (factSet("folk.hadek", held ? "yours" : "told"), held && (folkTrust("hadek", 2), factSet("folk.give.hadek"))),
    }, // prettier-ignore
    alive: { say: ["Don't.", "I wrote him down. I wrote the weight. Don't you come to me with..."], opts: [["He's behind the boiler. Nell feeds him. Go and look", "alive2", () => factSet("folk.told.dace")], ["I'm wrong. Forget it", "alive3", () => folkTrust("nell", 1, true)]] }, // prettier-ignore
    alive2: {
      say: ["Nell. That's why there's always a bowl short.", "...Eighty-one kilos. He'll be sixty, if he's living on soup.", how === "lame" ? "You dropped a plate on me, and you bring me this. I can't add you up." : "My book says he's dead. I won't correct it. It's the first thing in that book I've ever been glad to have wrong.", "Who else knows? All of them? All of them knew, and they looked at me every morning, and none of them said? ...That's fair."],
      run: () => (factSet("folk.hadek", "yours"), folkTrust("hadek", 2, true), factSet("folk.give.hadek"), folkTrust("nell", 1)),
    }, // prettier-ignore
    alive3: { say: ["Then don't say things like that. Not that one. Say anything else to me."] },
    last: { get say() { return how === "yours" ? ["You've had my answer. It's in the hinges.", "If they run, let them run on the left. The floor's bad on the right."] : how === "lame" ? ["I'm at the gate. I can't chase you. I can still shut it."] : ["The side where nobody's under anything when it comes down.", "If you break this place, people get hurt. I'll stand in front of that. I won't enjoy it, and I won't step aside."]; } }, // prettier-ignore
  });
};

// ===== Oru, who counts =====
FOLK_TALKS.oru = () => {
  const st = folkStage(), w = folkWith("oru"), job = folkJob("oru"); // prettier-ignore
  const n = [41206, 41219, 41233, 41240][Math.min(st, 3)];
  const hello = [
    w ? ["Sh. ...There. Sit. That was only the west chain."] : ["Don't step on the cord. That's last year.", "I'm Oru. I count. Somebody has to know how long it's been."],
    [`${n}. That's how often she's moved since I came. You slept through six of them.`, fact("lung.folk") === "out" ? "And nineteen new pairs of feet. The little one jumps the last step. I've given her a cord." : "It's been quiet since that ship stopped breathing. I'd got used to counting by it."],
    [`${n}. The chains are longer between groans. She's getting heavy, that ship in the middle.`, "All this will lean one day. Everything that hangs, leans."],
    ["I haven't slept. I didn't want to lose count tonight.", folkGives("oru") ? "It's coming. You'll feel it in your teeth first. Then you have your ninety." : `${n}. I'd have liked to say that number to somebody who knew what it was for.`],
    ["I stopped. Did they tell you? I stopped counting.", "I wake up at night and there's no number. It's like a tooth that's gone."],
  ][st]; // prettier-ignore
  const ask = [
    folkOnce("oru.what", "What do you count?", "what"),
    folkOnce("oru.long", "How long have you been here?", "long"),
    folkOnce("oru.rings", "Have you counted those?", "rings"),
    ["What stands behind door 5?", "door5", () => factSet("lead.look"), folkIf(() => folkStage() >= 1 && !fact("lead.look"))],
    ["You keep turning your head to that side", "ear", null, folkIf(() => !folkJob("oru"))],
    ["Let me listen with you", "sit", null, folkIf(() => folkJob("oru") === "asked")],
    ["You were one short", "short", null, folkIf(() => folkJob("oru") === "have")],
    ["Same as yours. To the last one", "same", null, folkIf(() => folkJob("oru") === "have")],
    folkOnce("oru.secret", "Why does nobody sit next to you?", "secret", () => factSet("folk.secret.oru"), folkIf(() => folkWith("oru") >= 1 && !!folkJob("oru") && folkJob("oru") !== "asked")),
    folkOnce("oru.choir", "Forty in one cold hall. I still count the beats", "choir", () => folkTrust("oru", 1), folkFrom("choir", "Child of the choir")),
    folkBye("oru", "I'll leave you to it"),
  ];
  return folkTree(hello, ask, {
    what: { say: ["The bangs. Two hundred hulls on chains, all pulling. A light one's a plate cooling. A heavy one's the whole yard turning over in its sleep.", "One knot for a heavy one. She lets me have the string."] },
    long: { say: ["Thirty-eight years, if a year is what I say it is.", "I was a counter on a ration quay. I found a mistake. It was four hundred loaves big, and it had a name on the end of it."] },
    rings: { say: ["Three, since I came. Those I don't tie.", "Dace was the last. It sounded wrong. I've thought about it. It sounded like a ring on a floor."], run: () => factSet("folk.hint.dace") },
    door5: { say: ["The mast. I hear it through the wall. So does your neck. Cut it, and not one ring has anything to listen to.", "If it's the only one. I was on a ship that had a second, and it came on by itself. If ours does that, everybody on my cord starts counting.", "Nobody in here can see our roof. From the Long Look you could. That glass saw everybody."] },
    ear: { say: ["You saw that. ...The left one went, some time in spring. I hear half of it, and guess the rest.", "When everything leans at once, the mast hears nothing. A minute and a half. It happens every few weeks, and I know when. I knew when.", "If I've lost one, I'm wrong by hours. I need a second pair of ears. Once. Will you?"], opts: [["Now?", "sit"], ["Another time", "later"]] }, // prettier-ignore
    later: { say: ["Don't leave it too long. I'm still counting. I just don't know what."], run: () => factSet("folk.job.oru", "asked") },
    sit: { say: ["Hand on the pipe. Not your ear, your hand. The heavy ones you feel in the wrist.", "Knock for each heavy one. Only the heavy ones. Don't look at me. If you look at me, you'll count what I count."], end: true, run: () => (factSet("folk.job.oru", "asked"), folkStart("oru")) },
    short: { say: ["...Which one?", "The fourth. After the two light ones. Yes. I heard that. I told myself it was a plate.", "So I've been wrong since spring. Give me the end of that cord. No, hold it. I'll untie, you count.", "There. Now I know when. When it comes I'll take off my hat. You'll have ninety seconds nobody can hear."], run: () => (factSet("folk.job.oru", "true"), factSet("folk.oruHour", "right"), factSet("folk.give.oru"), folkTrust("oru", 2)) }, // prettier-ignore
    same: { say: ["Is it? Is it! Then I'm not... well. Good. Good.", "I'll tell you when it leans. When it comes I'll take off my hat. ...You're kind. You'd say if it weren't so?"], opts: [["I'd say", "same2", () => factSet("folk.oruHour", "wrong")], ["You missed the fourth. I'm sorry", "short"]] }, // prettier-ignore
    same2: { say: ["Yes. You would."], run: () => (factSet("folk.job.oru", "kind"), factSet("folk.give.oru"), folkTrust("oru", 2)) },
    secret: { say: ["Because I count out loud. When I'm tired.", "There was a woman, years back. She'd worked out how many steps it was. She went at night, and I lay there, and I counted her steps. I didn't know I was doing it.", "Hadek heard the number. She only got to thirty.", "She's not dead. She was sent to another yard. That's what they said. I never found out what the number was for that."] }, // prettier-ignore
    choir: { say: ["Do you? Which hand?", "...So do I. Nobody ever knows what I mean when I ask that."] },
  });
};

// ===== Ammet, who made the rings =====
FOLK_TALKS.ammet = () => {
  const st = folkStage(), w = folkWith("ammet"), job = folkJob("ammet"); // prettier-ignore
  const hello = [
    w ? ["Is it rubbing? There's a cloth. Fold it twice, put the seam outside."] : ["Hold still. ...It sits well. I'm sorry. That's what I say about my own work, before I hear myself.", "Ammet. Yes. I made it. You can hit me if you like. Jory did. It helped him for a day."],
    [fact("ring.debt") ? "It went off. Let me see. ...I built it to do that, and I've never got used to seeing where." : "You came back with your skin on. Good.", "She's asked for one more. I said I'm out of copper. I'm sitting on the copper."],
    ["I can't feel these two fingers in the morning. It's a judgement, Lisk says. It's the hammer, I say."],
    ["She's asked me to be ready tonight, with my pliers. For all of us. She means it, you know. She always means it.", w > 1 ? "I'd still rather have it from a friend than from her." : "I don't know if I want to be thanked for taking off what I put on."],
    ["I melted them. All that there were. It made one good pan."],
  ][st]; // prettier-ignore
  const ask = [
    folkOnce("ammet.how", "How is it made?", "how", () => factSet("folk.hint.note")),
    folkOnce("ammet.why", "And why do you wear one?", "why"),
    folkOnce("ammet.open", "Can you open it?", "open"),
    ["What would you do, if you had two good hands for an hour?", "want", null, folkIf(() => !folkJob("ammet"))],
    ["How do I know your ring from her bells?", "tell", null, folkIf(() => folkJob("ammet") === "asked" && !gearHas("firstring"))],
    ["Is this it?", "back", null, folkIf(() => ["asked", "on", "have"].includes(folkJob("ammet")) && gearHas("firstring"))],
    folkOnce("ammet.secret", "You look at Hadek's neck a lot", "secret", () => factSet("folk.secret.ammet"), folkIf(() => folkWith("ammet") === 2)),
    folkOnce("ammet.spoon", "Yours. Can you open yours?", "spoon", null, folkIf(() => folkWith("ammet") === 2)),
    folkOnce("ammet.tinker", "You've a spare tooth in the catch. That isn't a mistake", "tinker", () => (folkTrust("ammet", 1), typeof ringLearn === "function" ? ringLearn("metal") : factSet("ring.weak.metal")), folkFrom("tinker", "Tinker")),
    folkOnce("ammet.note", "It listens for one note. Whose?", "note", null, folkIf(() => folkStage() >= 2)),
    folkBye("ammet", "I'll fold it twice"),
  ];
  return folkTree(hello, ask, {
    how: { say: ["Two halves, a catch, a charge no bigger than a bean. And a reed. The reed's the clever part. It listens to the mast, and as long as it hears it, it's happy.", "Before me it was a bolt and a prayer. Bett's old one weighed two kilos. I made them all light. I was so pleased with that reed. I ran through the yard to show her.", "There's a place here where it hears nothing at all. I won't say where by day. When the lamps are out, see where Oru goes."] },
    why: { say: ["I finished the ninth and asked for my pay and a seat on the next tug. She thought about it all evening.", "She said: you're the only one who knows how they open. She wasn't cruel about it. She'd warmed the metal first."] },
    open: { say: ["Each has its own tooth. Nine teeth. They're in her room, on a ring of their own. Without the tooth, the bean goes.", "I could make another set. It'd take me a year, and she comes in here every day to look at my hands."] },
    want: {
      say: ["I'd have my first one back. The trial. It has no charge, it isn't even round. But I cut its reed too strong. Strike it, and every other ring stops what it's doing and listens. Twenty breaths.", "I couldn't melt it, and I couldn't keep it. So I hung it where nobody looks for a ring. Among her bells. She rings them every week. She's got a label on it: unknown, rings true."],
      opts: [["I'll find it", "tell"], ["Why not ask her for it?", "askher"], ["Leave it hanging", "leave"]],
    }, // prettier-ignore
    askher: { say: ["Because she'd give it to me. She'd be glad I wanted something. And then she'd think about why.", "She'd hang it up again somewhere, and there'd be two labels."], opts: [["I'll find it", "tell"], ["Let me think", "leave"]] },
    leave: { say: ["That's what I've done. Nine years. It's easier than it sounds."], run: () => factSet("folk.job.ammet", "asked") },
    tell: { say: ["Knock on them, one at a time, with your knuckle. A bell's only a bell. When it's mine, you'll feel it. Here. In your own.", "Do it when she's out on the floor. If she's in, she'll hear that you stopped knocking."], run: () => (factSet("folk.job.ammet", "asked"), folkStart("ammet")) },
    back: { say: ["...It's so ugly. Look at that weld. I was so young.", "You keep it. I'd only polish it. Tonight or any night: strike it hard, hold it up, and you have twenty breaths. All nine of us."], opts: [["We'll use it together", "back2"], ["What do you want for it?", "back3"]] }, // prettier-ignore
    back2: { say: ["We. ...Yes. All right. We."], run: () => (factSet("folk.job.ammet", "kept"), factSet("folk.give.ammet"), folkTrust("ammet", 2)) },
    back3: { say: ["Nothing. I've been paid for rings. I'd like to do one for nothing, and see how that is."], run: () => (factSet("folk.job.ammet", "kept"), factSet("folk.give.ammet"), folkTrust("ammet", 2)) },
    secret: { say: ["...There's nothing in it. No bean. She told me to leave it out, and to say nothing.", "Nine years he's walked to the end of the string and back, to show us it can be borne. And there's no string.", "If you tell him, be sitting down. Be sure he is."] },
    spoon: { say: ["With a spoon. In about as long as it takes to stir tea. I've been able to for six years.", "I made nine. When the last of the others is off, I'll go and get the spoon."] },
    tinker: { say: ["You saw that. Nobody's ever seen that.", "Put yourself behind a lot of iron, and the reed hears nothing at all. It takes it for a wall. I left it so. I thought: one of them will be a tinker, one day."] },
    note: { say: ["Hers. She hummed it to me. I thought it was the first bit of a song.", "I cut nine reeds to it before I heard the little door handle on her desk. It's that. It's exactly that. I've never told her I know.", "It hangs on her wall. Every night she takes it down and goes somewhere with it. Ask her. If you had that note in your own hand, a ring would have to listen to you."] },
  });
};

// ===== Lisk, who sings so that others can talk =====
FOLK_TALKS.lisk = () => {
  const st = folkStage(), w = folkWith("lisk"), job = folkJob("lisk"); // prettier-ignore
  const hello = [
    w ? ["Mm. Go on, I can hum and listen."] : ["Talk while I hum. Don't stop when I stop, that looks bad. Get quieter when I do.", "I'm Lisk. The wall of the rack has an ear in it. I'm what it hears."],
    [fact("lung.folk") === "out" ? "The child from the breathing ship asked me what song it is. I said it's a blanket." : "You were talking in your sleep. I sang over it. You're welcome."],
    [job === "done" ? "I slept. Did you hear? Nobody sang, and I slept. The steam does my shift." : "It's going. Hear that? There's a hole in the middle of it, like a sock."],
    ["Everybody's so gentle today. It's horrible. It's like the day before somebody's operation.", folkGives("lisk") ? "I've drunk something hot. I'm ready. It'll be loud." : "I'll sing her aboard, I suppose. I've sung worse things."],
    ["I sang for nobody, last night. By an open door. It isn't very good, did you know that? It's only long."],
  ][st]; // prettier-ignore
  const ask = [
    folkOnce("lisk.song", "What is that song?", "song"),
    folkOnce("lisk.ear", "What happens if you don't sing?", "ear"),
    ["Your voice is going", "voice", null, folkIf(() => !folkJob("lisk"))],
    ["The steam cock. Tell me again", "how", null, folkIf(() => folkJob("lisk") === "asked")],
    ["Listen to that. That's your night off", "thanks", null, folkIf(() => folkJob("lisk") === "have")],
    folkOnce("lisk.secret", "You don't hate her", "secret", () => factSet("folk.secret.lisk"), folkIf(() => folkWith("lisk") >= 1)),
    folkOnce("lisk.last", "Could you sing so that nobody hears an order?", "last", () => (factSet("folk.give.lisk"), folkTrust("lisk", 2)), folkIf(() => folkWith("lisk") === 2 && !folkGives("lisk"))),
    folkOnce("lisk.thief", "Best cover I ever worked under", "thief", () => folkTrust("lisk", 1), folkFrom("thief", "Row thief")),
    folkOnce("lisk.choir", "Your second verse goes down, not up", "choir", () => folkTrust("lisk", 1), folkFrom("choir", "Child of the choir")),
    folkBye("lisk", "I'll get quieter"),
  ];
  return folkTree(hello, ask, {
    song: { say: ["It had words. It was for washing something. Floors, or a grandfather.", "I made it slower. It holds more talk that way."] },
    ear: { say: ["Then she hears us. All of us, all night. She doesn't even use it. She only wants to know we're there.", "That's the worst of it. You can hate somebody who listens for secrets. She listens for breathing."] },
    voice: {
      say: ["You can hear it? ...Four months of nights. It's like singing through a towel.", "If I stop, they stop. Oru says his number to somebody every night. Quill reads out what he wrote. If they can't do that, they'll go like cups on a shelf.", "There's a steam cock at the end of the rack. Open, it'd hiss all night, and no ear hears through that. But it screams when you turn it. So you turn it while I sing. Never in a breath."],
      opts: [["Sing, then", "go"], ["Not tonight", "later"]],
    }, // prettier-ignore
    how: { say: ["You turn while I sing. I breathe, you stop. Four quarters, and it's open."], opts: [["Sing, then", "go"], ["Not tonight", "later"]] },
    later: { say: ["No. Well. I've got a few more nights in me. Not many, but good ones."], run: () => factSet("folk.job.lisk", "asked") },
    go: { say: ["Go and stand by it. I'll come in on the low part."], end: true, run: () => (factSet("folk.job.lisk", "asked"), folkTrust("lisk", 1), folkStart("lisk")) },
    thanks: { say: ["Sh. ...That's lovely. That's the ugliest, loveliest noise.", "When you need a noise made for you, you say so. I've some left. I'll use all of it."], run: () => (factSet("folk.job.lisk", "done"), factSet("folk.give.lisk"), folkTrust("lisk", 2), typeof ringLearn === "function" ? ringLearn("steam") : factSet("ring.weak.steam")) }, // prettier-ignore
    secret: { say: ["No. I try, on the even days.", "I was nine days in a pod with the lamp out. She sat on the other side of the hatch while they cut, and talked the whole time, so that I'd know which way was out.", "Then she put this on me. It was the same hands."] },
    last: { say: ["Into the ring. All of ours at once. If I sit under the mast and sing low, it goes up it and comes out of everybody.", "She'd be giving orders into a song. ...I'd like that. I'd like her to hear the whole of it, once."] },
    thief: { say: ["Ha! You can tell. I open with the loud bit so that people look at my face.", "What did you take, back then? No, don't tell me. Hum it."] },
    choir: { say: ["It does not. ...Sing it. Quietly.", "Oh. Oh, that's where it goes. All these years it's been going the wrong way up the stairs."] },
  });
};

// ===== Nell, who cooks for one more than there are =====
FOLK_TALKS.nell = () => {
  const st = folkStage(), w = folkWith("nell"), job = folkJob("nell"), told = fact("folk.told.dace"); // prettier-ignore
  const hello = [
    w ? ["Bowl's there. If it moves, it's fresh."] : ["Sit, sit. You're the ninth. I had a hook up for you before you woke.", "Nell. It's brown today. Tomorrow it's brown with bits."],
    [fact("lung.folk") === "out" ? "Nineteen! And they say thank you! I had to go and stand in the store for a minute." : "You're back. I'd put yours in the warm. I put it in the warm every time, so don't make anything of it."],
    [told ? "Hadek came in here last night. He took the second bowl out of my hand and carried it himself. He never said a word. He'd combed his beard." : "There's a list for everything here, but nobody's ever asked me how many bowls I wash."],
    ["I'm doing it with salt tonight. The whole tin. What would I keep it for?", "She asked me what I'd like in the new galley. I said a window. She'd already put one."],
    ["You'll eat before you say anything. That's the rule in here. It was always my rule, not hers."],
  ][st]; // prettier-ignore
  const ask = [
    folkOnce("nell.long", "How did you come here?", "long"),
    folkOnce("nell.well", "She feeds you well, your owner", "well"),
    ["There are more bowls than people", "bowls", null, folkIf(() => !folkJob("nell") && (folkWith("nell") > 0 || folkSaid("oru.rings")))],
    ["Give me the bowl. I'll take it", "take", null, folkIf(() => folkJob("nell") === "asked")],
    ["He ate. He says there wasn't any salt", "ate", null, folkIf(() => folkJob("nell") === "have")],
    folkOnce("nell.lost", "It got cold. I'm sorry", "lost", () => factSet("folk.job.nell", "asked"), folkIf(() => folkJob("nell") === "lost")),
    folkOnce("nell.thief", "You took a spoon off Hadek's belt just now. I saw it", "thief", () => folkTrust("nell", 1), folkFrom("thief", "Row thief")),
    folkOnce("nell.house", "I never learned to wash a bowl. Show me", "house", () => folkTrust("nell", 1), folkFrom("fallen", "Fallen house")),
    folkBye("nell", "Thank you for the bowl"),
  ];
  return folkTree(hello, ask, {
    long: { say: ["I was the cook on a hauler. Our lamps went, and she came, and everybody else had somewhere they'd rather be. I had a stove.", "Fourteen years. It's a good stove."] },
    well: { say: ["She does. I've asked myself what I'd do if she fed us badly. I'd know where I was, then.", "I cook as if you'd all paid. That's mine. She can't have that."] },
    bowls: {
      say: ["...Keep stirring. Look at the pot, not at me.", "The rack knows. Hadek doesn't, and she doesn't. Dace isn't dead. He lay down in the boiler's water tank with only his nose out, and the ring couldn't hear a thing down there. He got his head out of it. Then he threw it down the quay lock, and it banged there by itself.", "He's behind the boiler. He hasn't seen a lamp in eleven weeks. I can't go tonight, my knee's like a loaf. Somebody has to walk past Hadek with a bowl."],
      run: () => (factSet("folk.secret.nell"), typeof ringLearn === "function" ? ringLearn("water") : factSet("ring.weak.water")),
      opts: [["Give it here", "take"], ["I can't be caught with that", "cant"]],
    }, // prettier-ignore
    cant: { say: ["No. Nobody can. We do it anyway, by turns.", "Think about it. He'll be hungry tomorrow as well."], run: () => factSet("folk.job.nell", "asked") },
    take: { say: ["Both hands. Don't run, it slops. Through the rack, behind the last bunk, on your belly.", "If anybody asks, it's yours, and you like to eat alone."], end: true, run: () => (factSet("folk.job.nell", "asked"), factSet("folk.secret.nell"), folkTrust("nell", 1), folkStart("nell")) },
    ate: { say: ["He said that? The cheek of him! ...He's all right, then.", "There's a hatch on the far side of the boiler, from outside. He's been filing at it with a spoon. When you need a door that nobody's watching, you knock there, and he'll have it open."], run: () => (factSet("folk.job.nell", "done"), factSet("folk.give.nell"), folkTrust("nell", 2)) }, // prettier-ignore
    lost: { say: ["Then we warm up another. Don't stand there like a wet towel. It's soup."] },
    thief: { say: ["Which spoon? ...This spoon?", "He's got eleven. I give them back on his birthday."] },
    house: { say: ["Hot first, then cold, and you don't put your rings in. ...Oh, dear. That came out wrong.", "Look at you, though. You're doing it like it's glass."] },
  });
};

// ===== Quill, who writes the labels =====
FOLK_TALKS.quill = () => {
  const st = folkStage(), w = folkWith("quill"), job = folkJob("quill"); // prettier-ignore
  const hello = [
    w ? ["Mind the wet ones. That's a galley door drying."] : ["You're the new one! I did your card. Do you want to know how I spelled you?", "Quill. I write what she says. She has a lovely way of looking at things, and terrible letters."],
    [fact("lung.end") ? "She made me write it on the valve myself. My hand shook. It says what it is, and who carried it. That's you." : "Card thirteen hundred and four. I'm told it's a record, but I keep the record."],
    [job === "true" || job === "gave" ? "I've written her a letter. My mother. I've got as far as her name." : "I've labelled the whole west side. If I ever go, they'll have to find out what a pump is by themselves."],
    [folkGives("quill") ? "I've tied a card on every one of us, for tonight. They only say the name. I left the rest off." : "She let me choose the lettering for the ship's name. Then she couldn't think of one."],
    ["I've no more cards. I just say what things are, now. People find it tiring."],
  ][st]; // prettier-ignore
  const ask = [
    folkOnce("quill.like", "You like it here", "like"),
    folkOnce("quill.mine", "What does mine say?", "mine"),
    ["What does yours say?", "yours", null, folkIf(() => !folkJob("quill"))],
    ["Where does she keep them?", "where", null, folkIf(() => folkJob("quill") === "asked")],
    ["I read it", "read", null, folkIf(() => folkJob("quill") === "have")],
    folkOnce("quill.thief", "I can teach you to open that drawer yourself", "thief", () => folkTrust("quill", 1), { ...folkFrom("thief", "Row thief"), need: () => isFrom("thief") && !folkJob("quill") }), // prettier-ignore
    folkOnce("quill.keys", "She trusts you with her room", "keys", () => factSet("folk.give.quill"), folkIf(() => folkWith("quill") === 2 && !folkGives("quill"))),
    folkBye("quill", "Careful, you've ink on your ear"),
  ];
  return folkTree(hello, ask, {
    like: { say: ["Shouldn't I? I've a bunk, and paper. I was on a mud barge. You haven't seen mud till you've been on a mud barge.", "...I got the ring at twenty, like everybody. I'd been here a year by then. I asked what mine was for, if I wasn't going anywhere. She said: so that you're not the only one without."] },
    mine: { get say() { return [folkLabel(), folkToll() >= 2 ? "She had me do it over, so the letters came out straight." : "She changes them, you know. She had me take back somebody's 'useless' once. She'd slept badly over it."]; } }, // prettier-ignore
    yours: { say: ["I don't know. Isn't that funny? She wrote that one herself. In her awful letters.", "It's in the drawer of her desk, with all of ours. I've had the key in my hand. I dust in there!", "I don't dare. You look like somebody who'd dare."], opts: [["I'll read it for you", "where"], ["Some things you leave in a drawer", "leave"]] }, // prettier-ignore
    where: { say: ["Her desk, in the gallery, under the lamp. The left drawer. It sticks, so lift it a little.", "Go when she's out by the crane. And you have to tell me what it really says. Promise."], run: () => (factSet("folk.job.quill", "asked"), folkTrust("quill", 1), folkStart("quill")) },
    leave: { say: ["That's what I tell myself. Every time I dust."], run: () => factSet("folk.job.quill", "asked") },
    read: {
      say: ["And? Is it bad? It's bad. You've got your face on."],
      opts: [
        ["Your mother has asked for you. Twice. Toll never told you", "true", () => factSet("folk.job.quill", "true")],
        ["It says: kept for the laugh", "lie", () => factSet("folk.job.quill", "lie")],
        ["(Give him the card)", "gave", () => (factSet("folk.job.quill", "gave"), folkToll(-1))],
      ],
    }, // prettier-ignore
    true: { say: ["Twice.", "...When? Did it say when? No. She never writes when.", "I labelled the box her letters came in. I must have. I did all the boxes. Oh, that's... that's neat, isn't it.", "All right. What do you need? I've got the key to her room, and very good handwriting."], run: () => (folkTrust("quill", 2), factSet("folk.give.quill")) }, // prettier-ignore
    gave: { say: ["\"Quill. Asked for by his mother, twice. I have not said. He laughs.\"", "...She wrote 'he laughs' at the bottom. As if that was the reason. It is the reason.", "She'll miss this card. I hope she does. What do you need from me?"], run: () => (folkTrust("quill", 2), factSet("folk.give.quill")) }, // prettier-ignore
    lie: { say: ["Kept for the laugh. ...That's nice! That's really nice.", "Why do you look like that, then?"], run: () => folkTrust("quill", 1) },
    thief: { say: ["With a hairpin? Really? ...No. I'd do it, and then I'd label the hairpin.", "You do it. I'll be somewhere else, being seen."] },
    keys: { say: ["She does. That's the worst part of having it.", "Here's what I'll do. I'll leave it in the lock, one night, and forget. I'm young. I'm allowed to forget things."] },
  });
};

// ===== Jory, who hardly speaks =====
FOLK_TALKS.jory = () => {
  const st = folkStage(), w = folkWith("jory"), job = folkJob("jory"); // prettier-ignore
  const hello = [
    w ? ["(He nods. He moves over.)"] : ["(He looks at your hands, then at your shoes. He holds up two fingers: twice, he tried it. He taps his stiff leg.)", "Jory."],
    ["(He has cut you a stick to lean on. It is the right length.)"],
    [job === "done" ? "She does it at eight. I'd forgotten it was at eight." : "(He is looking out of the window, at the place where the living fleet would be.)"],
    [folkGives("jory") ? "Crane's mine tonight. You look up, I'm there." : "(He has put on a clean shirt.)"],
    ["I talk too much, she says. My wife. She's had six years to think about what she'd say, and it's that."],
  ][st]; // prettier-ignore
  const ask = [
    folkOnce("jory.leg", "Twice?", "leg"),
    ["What are you looking for out there?", "light", null, folkIf(() => !folkJob("jory"))],
    ["I'll do the lamp for you", "lamp", null, folkIf(() => folkJob("jory") === "asked")],
    ["She answered", "saw", null, folkIf(() => folkJob("jory") === "have")],
    folkOnce("jory.crane", "Can you work that crane?", "crane", () => (factSet("folk.give.jory"), folkTrust("jory", 2)), folkIf(() => folkWith("jory") === 2 && !folkGives("jory"))),
    folkOnce("jory.hauler", "(Show him the callus on your own shoulder)", "hauler", () => folkTrust("jory", 1), folkFrom("hauler", "Dock hauler")),
    folkOnce("jory.quiet", "(Sit with him and say nothing)", "quiet", () => folkTrust("jory", 1)),
    folkBye("jory", "(Nod)"),
  ];
  return folkTree(hello, ask, {
    leg: { say: ["First time, I ran. Second time, I walked. (He shows with his hand how far. The second time was further.)"] },
    light: { say: ["Wife.", "Third lamp from the end. When I was late she'd cover it three times. So I'd know which door.", "Six years. I can't stand up that long at the glass. (He taps the leg.) I don't know if she still..."], opts: [["What do I do?", "lamp"], ["Maybe better not to know", "dont"]] }, // prettier-ignore
    dont: { say: ["(He thinks about that. He shakes his head, not at you.)"], run: () => factSet("folk.job.jory", "asked") },
    lamp: { say: ["Lamp at the north glass, in the mess. There's a lid on it. Three times, slow. Then you wait.", "Longer than you'd like. Then longer than that."], end: true, run: () => (factSet("folk.job.jory", "asked"), folkTrust("jory", 1), folkStart("jory")) },
    saw: { say: ["(He doesn't say anything. He puts his hand flat on the table, and looks at it.)", "Three times?", "...Six years she's gone to that window. I thought: she'll have stopped. I hoped she'd stopped. I'd have, for her, hoped that.", "What do you need carried?"], run: () => (factSet("folk.job.jory", "done"), factSet("folk.give.jory"), folkTrust("jory", 2)) }, // prettier-ignore
    crane: { say: ["Four levers. I can work three. The fourth only drops things. (He almost smiles.)"] },
    hauler: { say: ["(He shows you his. It is on the same side. He bangs his shoulder against yours, once, quite hard.)"] },
    quiet: { say: ["(It takes a long time. A chain moves somewhere. He passes you half of what he's eating.)", "Good. That."] },
  });
};

// ===== Sethe Varn, if the guards had her =====
FOLK_TALKS.sethe = () => {
  const st = folkStage(), w = folkWith("sethe"), job = folkJob("sethe"), deal = fact("pledge.deal"), mine = gearHas("tack"); // prettier-ignore
  const hello = [
    w ? ["You again. Stand where I can see the door."] : [deal ? "You gave me your word down there. Then the guards came. I've had time to work out which of those was first." : "Of all the necks. ...They had me one night. In the morning I was sold, by weight. I signed for it. They make you sign.", mine ? "Is that it? On your hip? No. Don't show me. I'd only read the number." : "Don't be sorry. I can't use sorry in here."],
    ["You came back with all your fingers. I've got a tally of who does. It's a guard's habit."],
    ["I've been in nine rooms here, and I know how I'd hold every one of them. I don't know how I'd leave one."],
    [folkGives("sethe") ? "I've got the big one by the gate. Don't look at me when it starts, look at your own feet." : "I'm going tonight, whatever the rest of you do. I thought somebody should know which way."],
    ["Eleven years I read it off that gun every morning. Two two nine one. I said it just now to buy bread."],
  ][st]; // prettier-ignore
  const ask = [
    folkOnce("sethe.sold", "The lane sold you?", "sold"),
    folkOnce("sethe.blame", "This is my doing", "blame", () => folkTrust("sethe", 1)),
    ["You're chalking something on the floor", "chalk", null, folkIf(() => !folkJob("sethe"))],
    ["Show me your line", "walk", null, folkIf(() => folkJob("sethe") === "asked")],
    ["There's one place where it hears nothing", "spot", null, folkIf(() => folkJob("sethe") === "have")],
    folkOnce("sethe.gun", "(Turn the gun so that she can read the number)", "gun", () => folkTrust("sethe", 1), folkIf(() => mine)),
    folkOnce("sethe.guard", "Which gate had you? I had the ninth", "guard", () => folkTrust("sethe", 1), folkFrom("guard", "Guard")),
    folkBye("sethe", "Watch the door, then"),
  ];
  return folkTree(hello, ask, {
    sold: { say: ["There's a form. Persons without berth, transferred to private keeping. I've handed people that form. I used to say: read it first.", "Nobody reads it first. I didn't."] },
    blame: { say: ["Some of it. Don't take all of it, there's a queue.", "...It's something that you said it. Nobody at the lane ever did, about anything."] },
    chalk: { say: ["The line round her ship. Step over, and it talks to you. I want to know if it does that everywhere. A guard always has one place he can't see. So has a thing like that.", "I've done three sides. On the fourth my legs stopped. They just stopped. I stood there giving them orders."], opts: [["I'll walk it. You listen", "walk"], ["Leave it for tonight", "later"]] }, // prettier-ignore
    later: { say: ["Tonight's as good as tomorrow. That's what's wrong with it here."], run: () => factSet("folk.job.sethe", "asked") },
    walk: { say: ["Four chalk marks. Step over each and stand. It'll ask you to come back. Stand anyway, three breaths.", "One of them won't ask. That's the one I want."], end: true, run: () => (factSet("folk.job.sethe", "asked"), folkTrust("sethe", 1), folkStart("sethe")) },
    spot: { say: ["Behind the drive bells. All that iron. Of course.", "Then there's a way across the floor that nobody hears. When it starts I'll come out of that spot, and the one by the gate will have his back to it. You won't have to do him."], run: () => (factSet("folk.job.sethe", "done"), factSet("folk.give.sethe"), folkTrust("sethe", 2)) }, // prettier-ignore
    gun: { say: ["Two. Two. Nine. One.", "...So I'm not mad. Put it away. Thank you. Put it away."] },
    guard: { say: ["The fourth, low quay. ...The ninth! You had the heater! We hated the ninth.", "And you folded your coat, I heard. I kept mine on till they took it off me. I still don't know which of us was stupid."] },
  });
};

// ===== Bett, in the Gather =====
// (they. On the tug Bett's words are the Tail's; here it is another matter: forty years with the thing under the scarf)
FOLK_TALKS.bett = () => {
  const st = folkStage(), w = folkWith("bett"), job = folkJob("bett"); // prettier-ignore
  const hello = [
    w ? ["Well? Say it, whatever it is. I've got a kettle on."] : ["I pulled your line in. That was me. I'd sooner you had it from me than from Lisk.", "I mended what I could of your ship. I didn't mend that."],
    ["You went aboard that breathing one and came home. I had the engine warm. I always have the engine warm. She thinks it's for the pipes."],
    ["Two runs, and you didn't drop my hook once. I've had men with papers who dropped my hook."],
    [folkGives("bett") ? "One pull, and she's off. I've had my hand on the lever since supper, to get used to it." : "I'll fly her where I'm told, I suppose. I've got very good at that."],
    ["Get off my step. ...No. Sit on it. I only say that."],
  ][st]; // prettier-ignore
  const ask = [
    folkOnce("bett.forty", "Forty years, with that on?", "forty"),
    folkOnce("bett.free", "She'd let you go, if you asked", "free", () => factSet("folk.secret.bett"), folkIf(() => folkWith("bett") >= 1)),
    ["What holds the tug here?", "pin", null, folkIf(() => !folkJob("bett"))],
    ["Give me the false one", "swap", null, folkIf(() => folkJob("bett") === "asked")],
    ["It's in. From two steps off you'd swear by it", "done", null, folkIf(() => folkJob("bett") === "have")],
    folkOnce("bett.tinker", "Your pump's knocking. I've brought a washer", "tinker", () => folkTrust("bett", 1), folkFrom("tinker", "Tinker")),
    folkBye("bett", "Mind the kettle"),
  ];
  return folkTree(hello, ask, {
    forty: { say: ["Under the scarf. I knitted the scarf for it. It was a bad year, and I had wool.", "You forget it. Then you go to scratch, and there's metal, and you're twenty-six again."] },
    free: { say: ["She did. Twice. The second time she'd even put the pliers out.", "I said: and who fetches them in, then? The ones with their lamps out? Somebody with a contract?", "So don't you go thinking I'm kept. I'm worse. I've got a reason."] },
    pin: {
      say: ["A pin as thick as your wrist, through the mooring eye. Hadek looks at it every hour. He's never once touched it.", "I've made one out of soap. Soap and lampblack, and a bit of real rust for the smell. It'll hold her as long as nobody pulls.", "Somebody with quick hands has to change it. While he's counting he doesn't look up. He says the numbers out loud. When he stops, you stop."],
      opts: [["Give it here", "swap"], ["You're mad", "mad"]],
    }, // prettier-ignore
    mad: { say: ["I'm sixty-six. I've been sensible for forty of them, and look."], run: () => factSet("folk.job.bett", "asked") },
    swap: { say: ["Don't squeeze it. And don't get it wet. And if you drop the real one, drop it on your foot."], end: true, run: () => (factSet("folk.job.bett", "asked"), folkTrust("bett", 1), folkStart("bett")) },
    done: { say: ["You've soap on your sleeve.", "...Well. That's that, then. She's loose. She's been loose since this morning, and nobody knows it but her.", "One pull, when it's time. I'd like to see that lock from the other side, once, with nobody's voice in my ear."], run: () => (factSet("folk.job.bett", "done"), factSet("folk.give.bett"), folkTrust("bett", 2)) }, // prettier-ignore
    tinker: { say: ["Knocking, is it. I thought that was my heart.", "Go on, then. The grey tin, not the green. The green's biscuits."] },
  });
};

// ===== Dace, who is dead =====
FOLK_TALKS.dace = () => {
  const job = folkJob("nell"), st = folkStage(); // prettier-ignore
  const ask = [
    folkOnce("dace.how", "How did you get it off?", "how"),
    folkOnce("dace.why", "Why are you still here?", "why"),
    folkOnce("dace.hadek", "Hadek thinks he killed you", "hadek", null, folkIf(() => !fact("folk.told.dace"))),
    folkOnce("dace.back", "Hadek has been here?", "back", null, folkIf(() => !!fact("folk.told.dace"))),
    ["Eat", null],
  ];
  return folkTree(job === "on" || job === "asked" ? ["Two short, one long. That's how Nell knocks. You knock like the police.", "...Is that soup?"] : st >= 3 ? ["I can hear them up there, dressing. Is it tonight?", "I've got the hatch down to a finger of metal. I'll be a dead man opening a door. People will talk."] : ["It's you. Sit where the warm comes out."], ask, {
    how: { say: ["Water. It can't hear in water. I lay in the tank three hours with my nose out, and it went mad, and it didn't know where I was.", "And I'd gone thin. That's the rest of it. You can't get it over your head till you've gone thin. I wouldn't recommend that part."] },
    why: { say: ["And go where? I've no suit and no ship. I got out of the ring, and I'm in a cupboard.", "The first week I laughed about it."] },
    hadek: { say: ["I know. I heard him, the night after. He sat by the lock and said my weight.", "I nearly came out. I had my hand on the grate. ...Tell him, if you think he can carry it. I can't work out if he can."] },
    back: { say: ["He brought the bowl. He stood there, and I stood here. He said: you're sixty-three kilos. I said: about that.", "Then he fixed the draught in the wall. He'd brought the putty with him."] },
  });
};

// ===== who came along out of the wrecks: no rings, but no way to leave either =====
FOLK_TALKS.lungsefa = () => {
  const st = folkStage(), third = fact("lung.end") === "third"; // prettier-ignore
  const hello = st >= 3 ? ["The small ones are dressed. I've told them it's washing day. They know it isn't."] : folkSaid("sefa.met") ? ["It never blows here. I still put the cup down every eleven seconds."] : ["There you are. We've a stove, and nobody has to hold the door. Teo slept through. He's never slept through."]; // prettier-ignore
  return folkTree(hello, [
    folkOnce("sefa.met", "Are they treating you well?", "met"),
    folkOnce("sefa.ring", "Has she tried to put a ring on any of you?", "ring"),
    folkOnce("sefa.valve", "I took your wind", "valve", null, folkIf(() => !third)),
    folkOnce("sefa.last", "When the bells go, bring them to the tug", "last", () => factSet("folk.told.sefa"), folkIf(() => folkStage() >= 3)),
    folkBye("lungsefa", "Look after them"),
  ], {
    met: { say: ["The cook does. The big one in orange counts us at meals. Nineteen, every time. I think it does him good that it comes out right."] },
    ring: { say: ["She came to look. She stood in front of Miri quite a time, with her hands behind her back.", "Then she asked did she want the bed by the pipe, it's warmest. And she went away again. I don't know what that was. Do you?"] },
    valve: { say: ["You did. And you came back for the ones who breathed it.", "I'm eighty-one, love. I can hold two things about a person."] },
    last: { say: ["Which way?", "Then I'll put the pots by that door tonight. If anybody asks, I'm old, and I put things in odd places."] },
  });
};
FOLK_TALKS.lungdan = () =>
  folkTree(folkStage() >= 3 ? ["If I had a thing like her, I'd want to see her go as well. I'd just not lock people in to watch."] : folkSaid("dan.out") ? ["I look a little further every day. Today I got to the second row."] : ["All that out there. It's all just... out. Does it stop anywhere?"], [
    folkOnce("dan.out", "You wanted to see outside. And?", "out"),
    folkOnce("dan.sail", "What are you sewing?", "sail"),
    folkOnce("dan.wind", "Do you miss the wind?", "wind"),
    folkBye("lungdan", "Don't look too long"),
  ], {
    out: { say: ["I was sick in a bucket. Then I looked again.", "Forty years I've mended sails for a wind that went in and out of one room. I thought we were most of it."] },
    sail: { say: ["Hers. She gave me a sheet to patch, for over the frame. It's good cloth. Somebody's cabin, by the hooks.", "I've left my own mark in the corner. You always do. Whose it was is still in there as well, if you know where to feel."] },
    wind: { say: ["I wake when it doesn't come. All nineteen of us, at once. Then somebody laughs."] },
  });
FOLK_TALKS.senn = () => {
  const fleet = fact("eye.signal") === "fleet", rack = fact("eye.signal") === "rack"; // prettier-ignore
  const hello = folkSaid("senn.met") ? ["You. Left heel, and the thing on your neck hums a hair under the others."] : ["Don't tell me who it is. ...You walk like you're ready to pay for something.", "Forty doors on this wall. I've done it twice with my hand. Thirty-nine of them were opened from outside, last. One wasn't."]; // prettier-ignore
  return folkTree(hello, [
    folkOnce("senn.met", "Which one wasn't?", "door"),
    folkOnce("senn.keeper", "The one who minded the lamp is resting", "rest", null, folkIf(() => fact("eye.keeper") === "rest")),
    folkOnce("senn.wall", "I wrote on this wall with the lamp. Did it reach them?", "wall", null, folkIf(() => rack)),
    folkOnce("senn.fleet", "Somebody out there answered us", "fleet", null, folkIf(() => fleet)),
    folkOnce("senn.toll", "What do you make of Toll?", "toll"),
    folkBye("senn", "Keep counting"),
  ], {
    door: { say: ["This. It's low, for a door. All the wear is on the wrong side, down here, where a child would have it.", "Nobody asked me. I only count."] },
    rest: { say: ["Good. It mended my gloves, you know. I never got to say."] },
    wall: { say: ["I couldn't say what it said. But the whole rack stopped breathing, and then nobody mentioned it at supper. So, yes. It reached them."] },
    fleet: { say: ["How many times?", "Three. Three's not a fault. A fault doesn't know when to stop."] },
    toll: { say: ["She comes at night and stands there. Six steps, and a stop. She has a thing in her hand and she holds it to a door, and then the next.", "I keep quiet. She thinks because I can't see, there's nobody here."] },
  });
};

// ---------- opening a talk ----------
// what stands at the dot when you look at one of them
const folkSayUse = id => (TALK.on || stageHolds() || FOLKG.job || (FOLKG.night && id === "toll") ? "" : `Talk to ${(FOLK[id] || {}).name ? FOLK[id].name.split(" ").pop().replace("Varn", "Sethe") : id}`);
// `p`: the person, if they are not in PEOPLE under their own id
function folkTalk(id, done, p = folkWho(id)) {
  const make = FOLK_TALKS[id];
  if (!make || !p || TALK.on || (FOLKG.night && id === "toll")) return false;
  FOLKG.asked[id] = (FOLKG.asked[id] || 0) + 1;
  folkSceneStop();
  if (p.feet && !p.sitting) p.face = Math.atan2(BODY.z - p.z, BODY.x - p.x);
  if (p.feet) personLook(p, "you");
  talkOpen(p, make(), () => { if (p.feet) p.look_ = null; if (done) done(); }); // prettier-ignore
  return true;
}

// ---------- what their hands do while they talk ----------
// (words in brackets are what somebody does: nobody says them aloud)
{
  const plain = voiceSay;
  voiceSay = (text, ...rest) => (typeof text === "string" && text[0] === "(" ? 0.6 + text.length * 0.035 : plain(text, ...rest));
}
Object.assign(HOLDS, {
  fork: { at: [0.0096, 0.1, 0.024], y: [0, 1, 0], z: [0, 0, 1], curl: 0.55, grip: "pinch" },
  card: { at: [0.0032, 0.1, 0.031], y: [0, 1, 0], z: [1, 0, 0], curl: 0.55, grip: "pinch" },
  knots: { at: [0.0096, 0.1, 0.024], y: [0, 1, 0], z: [0, 0, 1], curl: 0.6, grip: "pinch" },
  handle: { at: [0, 0.06, 0.03], y: [0, 0, 1], z: [0, 1, 0], curl: 0.45, grip: "palm" },
  supper: { at: [0, 0.052, 0.03], y: [0, 0, 1], z: [0, 1, 0], curl: 0.2, grip: "palm" },
});
Object.assign(ITEM_SHAPES, {
  fork: m => (m.box(-0.004, -0.05, -0.004, 0.004, 0.02, 0.004, FOLK_STEEL[0]), m.box(-0.017, 0.02, -0.004, 0.017, 0.028, 0.004, FOLK_STEEL[0]), m.box(-0.017, 0.028, -0.004, -0.01, 0.105, 0.004, FOLK_STEEL[0]), m.box(0.01, 0.028, -0.004, 0.017, 0.105, 0.004, FOLK_STEEL[0])),
  card: m => (m.box(-0.035, -0.02, -0.002, 0.035, 0.07, 0.002, FOLK_PAPER[0], { kind: "cloth" }), m.box(-0.024, 0.035, 0.002, 0.024, 0.04, 0.003, [0.2, 0.17, 0.16]), m.box(-0.024, 0.02, 0.002, 0.014, 0.025, 0.003, [0.2, 0.17, 0.16]), m.box(-0.001, 0.07, -0.001, 0.001, 0.13, 0.001, FOLK_STRING[0])),
  knots: m => { m.box(-0.005, -0.34, -0.005, 0.005, 0.03, 0.005, [0.66, 0.6, 0.48], { kind: "cloth" }); for (let i = 0; i < 9; i++) m.box(-0.012, -0.33 + i * 0.037, -0.011, 0.012, -0.314 + i * 0.037, 0.011, [0.58, 0.5, 0.38], { kind: "cloth" }); }, // prettier-ignore
  // the door handle, from the inside of a ship's lock: a plate that was screwed on, a lever worn bright where a small hand held it
  handle: m => { const w = [0.6, 0.55, 0.45]; m.box(-0.012, -0.02, -0.14, 0.012, 0.006, 0.14, w); for (const z of [-0.12, 0.12]) m.box(-0.005, 0.006, z - 0.005, 0.005, 0.008, z + 0.005, [0.04, 0.03, 0.03]); m.box(-0.012, 0.006, -0.02, 0.012, 0.04, 0.02, w), m.box(-0.012, 0.03, -0.02, 0.19, 0.052, 0.014, w), m.box(0.06, 0.0295, -0.0205, 0.17, 0.0525, 0.0145, [0.8, 0.72, 0.52]); }, // prettier-ignore
  lantern: m => { m.box(-0.07, 0, -0.07, 0.07, 0.05, 0.07, [0.3, 0.13, 0.08]); m.box(-0.045, 0.05, -0.045, 0.045, 0.17, 0.045, [1, 0.74, 0.42], { glow: 1.1, lampless: true }); for (const a of [-0.06, 0.05]) for (const b of [-0.06, 0.05]) m.box(a, 0.05, b, a + 0.01, 0.17, b + 0.01, [0.2, 0.18, 0.18]); m.box(-0.07, 0.17, -0.07, 0.07, 0.2, 0.07, [0.3, 0.13, 0.08]); m.box(-0.012, 0.2, -0.012, 0.012, 0.26, 0.012, [0.2, 0.18, 0.18]); },
  supper: m => { for (const [r, y0, y1] of [[0.05, 0, 0.014], [0.07, 0.012, 0.03], [0.083, 0.028, 0.055]]) for (const [k, l] of [[1, 0.42], [0.75, 0.75], [0.42, 1]]) m.box(-r * k, y0 - k * 0.001, -r * l, r * k, y1 - k * 0.001, r * l, [0.6, 0.56, 0.48]); for (const [k, l] of [[1, 0.42], [0.75, 0.75], [0.42, 1]]) m.box(-0.07 * k, 0.05, -0.07 * l, 0.07 * k, 0.0565 + k * 0.0005, 0.07 * l, [0.46, 0.27, 0.12]); }, // prettier-ignore
});
const folkItem = kind => SCENES.items["folk." + kind] || itemMake({ name: "folk." + kind, kind, at: [BODY.x, 0.1, BODY.z], hidden: true });
const FOLK_POSE = {
  neck: ["hold", 1, [-0.045, 0.3, 0.15], [0.35, 0.9, 0.1], [0, 0, -1], 0.6, 0.55], // to the thing round the neck
  chin: ["hold", 1, [-0.02, 0.4, 0.15], [0.15, 0.95, 0.1], [0, 0, -1], 0.6, 0.6],
  open: ["hold", 1, [-0.27, 0.13, 0.33], [0, 0, 1], [0, 1, 0], 0.55, 0.12],
  flat: ["hold", 1, [-0.19, 0.06, 0.34], [0, 0, 1], [0, -1, 0], 0.5, 0.08],
  point: ["hold", 1, [-0.3, 0.26, 0.5], [0, 0, 1], [1, 0, 0], 0.5, 0.7],
  heart: ["hold", 1, [0.03, 0.17, 0.2], [0.9, 0.4, 0], [0, 0, -1], 0.6, 0.15],
  holdR: ["hold", 1, [-0.07, 0.16, 0.27], [0.2, 0.75, 0.6], [0.7, 0, -0.7], 0.5, 0.55],
  holdL: ["hold", 0, [0.06, 0.12, 0.27], [-0.4, 0.4, 0.8], [0, 0.4, -0.9], 0.5, 0.5],
  both: ["all", ["hold", 1, [-0.05, 0.1, 0.26], [0.75, 0.2, 0.55], [0, 0.2, -1], 0.5, 0.5], ["hold", 0, [0.05, 0.1, 0.26], [-0.75, 0.2, 0.55], [0, 0.2, -1], 0.5, 0.5]],
  low: ["all", ["rest", 0, 0.6], ["rest", 1, 0.6]],
};
const folkBoth = [["all", ["hold", 1, [-0.05, 0.1, 0.26], [0.75, 0.2, 0.55], [0, 0.2, -1], 0.5, 0.5], ["hold", 0, [0.05, 0.1, 0.26], [-0.75, 0.2, 0.55], [0, 0.2, -1], 0.5, 0.5]], ["hold", 1, [-0.09, 0.14, 0.25], [0.75, 0.4, 0.45], [0, 0.2, -1], 0.45, 0.6], ["hold", 1, [-0.05, 0.09, 0.26], [0.75, 0.1, 0.55], [0, 0.2, -1], 0.45, 0.4], ["hold", 0, [0.09, 0.13, 0.25], [-0.75, 0.4, 0.45], [0, 0.2, -1], 0.45, 0.6]]; // prettier-ignore
// what each of them does again and again: a small habit you know them by. [thing taken out of a pocket, steps]
const FOLK_HABITS = {
  toll: [["fork", [FOLK_POSE.holdR, ["wait", 0.2], ["sfx", "folkfork", 0.5], ["hold", 1, [-0.12, 0.36, 0.14], [0, 1, 0.1], [0.6, 0, 0.6], 0.7, 0.55], ["wait", 1.4], FOLK_POSE.holdR]], [null, [FOLK_POSE.flat, ["wait", 0.8], FOLK_POSE.low]], ["card", [FOLK_POSE.holdR, FOLK_POSE.holdL, ["wait", 1.6]]], [null, [FOLK_POSE.heart, ["wait", 1], FOLK_POSE.low]]],
  hadek: [[null, [FOLK_POSE.neck, ["wait", 1.2], FOLK_POSE.low]], [null, [FOLK_POSE.flat, ["wait", 0.7], FOLK_POSE.low]], [null, [FOLK_POSE.point, ["wait", 0.9], FOLK_POSE.low]]],
  oru: [["knots", [FOLK_POSE.holdR, FOLK_POSE.holdL, ["hold", 0, [0.07, 0.17, 0.25], [-0.4, 0.6, 0.7], [0, 0.4, -0.9], 0.4, 0.6], ["hold", 0, [0.05, 0.1, 0.27], [-0.4, 0.3, 0.8], [0, 0.4, -0.9], 0.4, 0.5], ["wait", 0.5]]], [null, [["hold", 1, [-0.12, 0.42, 0.1], [0.1, 1, 0], [1, 0, 0], 0.7, 0.3], ["wait", 1.3], FOLK_POSE.low]]],
  ammet: [[null, folkBoth], [null, [FOLK_POSE.point, ["wait", 0.6], FOLK_POSE.neck, ["wait", 0.8], FOLK_POSE.low]], [null, [FOLK_POSE.open, ["wait", 1], FOLK_POSE.low]]],
  lisk: [[null, [FOLK_POSE.neck, ["wait", 1.4], FOLK_POSE.low]], [null, [FOLK_POSE.open, ["wait", 0.9], FOLK_POSE.low]]],
  nell: [["towel", [FOLK_POSE.holdR, FOLK_POSE.holdL, ["hold", 1, [-0.1, 0.2, 0.26], [0.2, 0.75, 0.6], [0.7, 0, -0.7], 0.4, 0.55], ["hold", 1, [-0.05, 0.12, 0.28], [0.2, 0.75, 0.6], [0.7, 0, -0.7], 0.4, 0.55], ["wait", 0.4]]], [null, [FOLK_POSE.point, ["wait", 0.7], FOLK_POSE.low]]],
  quill: [["card", [FOLK_POSE.holdR, FOLK_POSE.holdL, ["wait", 1.2], ["hold", 1, [-0.1, 0.24, 0.28], [0.2, 0.85, 0.5], [0.7, 0, -0.7], 0.5, 0.5], ["wait", 0.8]]], [null, [FOLK_POSE.open, ["wait", 0.7], FOLK_POSE.low]], [null, [FOLK_POSE.chin, ["wait", 1.1], FOLK_POSE.low]]],
  jory: [[null, [FOLK_POSE.flat, ["wait", 2]]], [null, [FOLK_POSE.heart, ["wait", 1.6], FOLK_POSE.low]]],
  sethe: [["cell", [FOLK_POSE.holdR, ["hold", 1, [-0.09, 0.2, 0.28], [0.2, 0.75, 0.6], [0.7, 0, -0.7], 0.35, 0.65], FOLK_POSE.holdR, ["hold", 1, [-0.09, 0.2, 0.28], [0.2, 0.75, 0.6], [0.7, 0, -0.7], 0.35, 0.65], ["wait", 0.6]]], [null, [FOLK_POSE.neck, ["wait", 0.7], FOLK_POSE.low]]],
  bett: [[null, [FOLK_POSE.neck, ["wait", 1], FOLK_POSE.low]], [null, [FOLK_POSE.flat, ["wait", 0.8], FOLK_POSE.low]]],
  dace: [[null, folkBoth], [null, [FOLK_POSE.neck, ["wait", 1.3], FOLK_POSE.low]]],
}; // prettier-ignore
Object.assign(SFX, {
  // her fork, touched to metal; hard bright notes stay under 2 kHz
  folkfork: (k, v) => (k.tone("sine", 440, 439.6, 1.7, 0.09 * v, 0, 0.012), k.tone("sine", 1214, 1210, 0.14, 0.012 * v, 0, 0.004)),
  folkheavy: (k, v) => (k.tone("sine", 52, 31, 1.5, 0.4 * v, 0, 0.02), k.tone("triangle", 104, 63, 0.7, 0.16 * v, 0.02, 0.02), k.tone("sine", 196, 186, 1.9, 0.05 * v, 0.05, 0.05)),
  folklight: (k, v) => (k.tone("triangle", 310, 236, 0.16, 0.12 * v, 0, 0.004), k.tone("sine", 620, 590, 0.4, 0.03 * v, 0, 0.01)),
  folkbell: (k, v, at) => { const f = [262, 294, 330, 349, 392, 494][Math.round(v * 10) % 6]; k.tone("sine", f, f * 0.998, 2.2, 0.14, 0, 0.006); k.tone("sine", f * 2.4, f * 2.39, 0.8, 0.03, 0, 0.004); }, // prettier-ignore
  folkhum: (k, v) => [[0, 196, 1.3], [1.4, 220, 0.8], [2.3, 196, 0.7], [3.1, 165, 1.6]].forEach(([t, f, d]) => (k.tone("sine", f, f * 0.99, d, 0.09 * v, t, 0.16), k.tone("triangle", f, f * 0.99, d, 0.03 * v, t, 0.2))),
  folksqueal: (k, v) => k.tone("triangle", 820, 1240, 0.5, 0.09 * v, 0, 0.05),
}); // prettier-ignore

// somebody's own day stands still while you talk with them, and goes on where it was
function folkHold(id) {
  const a = SCENES.actors[id], K = (FOLKG.kept ||= {}), p = folkWho(id); // prettier-ignore
  if (p && !K[id]) {
    K[id] = { a: a && !a.folk ? a : null, x: p.x, z: p.z, yaw: p.face, sit: p.sitting, phase: typeof GATHER === "object" ? GATHER.phase : "" };
    if (folkYard(id)) GATHER.folk[id].mine = true;
  }
  delete SCENES.actors[id];
}
// (is it one of Yard's, who has a day to go back to)
const folkYard = id => typeof GATHER === "object" && PLACE.id === "gather" && GATHER.folk && GATHER.folk[id];
function folkFree(id) {
  const p = folkWho(id), k = FOLKG.kept && FOLKG.kept[id]; // prettier-ignore
  if (p) for (const i of [0, 1]) { const it = p.arms[i].holding; if (it && it.name.startsWith("folk.")) { it.show = false; it.by = null; p.arms[i].holding = null; } } // prettier-ignore
  if (SCENES.actors[id] && SCENES.actors[id].folk) delete SCENES.actors[id];
  if (FOLKG.kept) delete FOLKG.kept[id];
  if (!p || !k) return;
  p.look_ = null;
  p.crouchWant = 0;
  for (const i of [0, 1]) if (!p.arms[i].holding) p.sitting ? armLap(p, i, 0.7) : armRest(p, i, 0.7);
  const same = len2(p.x - k.x, p.z - k.z) < 0.5 && p.sitting === k.sit && !p.hidden && (!folkYard(id) || k.phase === GATHER.phase) && !k.moved;
  if (folkYard(id)) GATHER.folk[id].mine = false;
  if (same) (k.a && (SCENES.actors[id] = k.a), p.sitting || (p.face = k.yaw));
  else if (folkYard(id) && typeof gatherBack === "function") gatherBack(id);
  else if (k.a) SCENES.actors[id] = k.a;
}
// the way from where somebody is to (x, z), by the doors
const folkWay = (id, x, z) => { const p = folkWho(id); return p && typeof gatherPath === "function" && !FOLKG.flat ? gatherPath(p.x, p.z, x, z) : [[x, z]]; }; // prettier-ignore
const folkRun = (id, steps) => (folkHold(id), actorRun(id, steps, false), (SCENES.actors[id].folk = true));
// the next small habit of theirs. Whoever has something of the place in their hand keeps still
function folkHabit(id) {
  const p = folkWho(id), H = FOLK_HABITS[id]; // prettier-ignore
  if (!p || !p.feet || !H) return;
  const theirs = i => p.arms[i].holding && !p.arms[i].holding.name.startsWith("folk.");
  if (theirs(0) || theirs(1)) return;
  const n = (p.folkHabit = ((p.folkHabit ?? -1) + 1) % H.length), [kind, steps] = H[n], old = p.arms[1].holding; // prettier-ignore
  const out = [];
  if (old && old.kind !== kind) out.push(FOLK_POSE.low, ["stow", 1, old.name]);
  if (kind && !(old && old.kind === kind)) (folkItem(kind), out.push(["hold", 1, [-0.17, 0.02, 0.16], [0, -0.6, 0.6], [0, 0, -1], 0.35, 0.5], ["take", 1, "folk." + kind]));
  folkRun(id, [...out, ...steps]);
}

// ---------- the small things you do for them ----------
// Each runs in the Gather, begun by a talk (folkStart) and over when it is over; fact `folk.job.ID` says how. Walk away, load, or leave: it is "asked" again.
// row: { say: the line of what to do, start(D), tick(dt, D), stop(D), spots(D): [uses] }. Things that stand there always are made in folkDress.
const FOLKP = {
  pipe: [20.72, 1.2, -10.9], cock: [56.2, 1.1, -28.2], post: [7.3, 0, -1.5], plate: [9.4, 0, -1.9], pin: [0.74, 1.2, -1.35], drawer: [49.22, 0.55, 29.62], lamp: [31.0, 1.29, -34.9], star: [30.6, 8, -130],
  stove: [21.3, 0.985, -27.2], dace: [57.75, -26.1, -0.5], chalk: [[39, -8.4], [47.4, 0], [39, 8.4], [30.6, 0]],
}; // prettier-ignore
const FOLK_NO = { solid: false, wear: 1 }, FOLK_CH = [0.78, 0.76, 0.68]; // prettier-ignore
function folkMover(name, at, fill) {
  const m = new Mover("folk:" + name, roomAt(at[0], Math.max(at[1], 0.5), at[2]) || PLACE.rooms[0], at);
  fill(m);
  m.mat = matMove(...at);
  PLACE.movers.push(m);
  return (FOLKG.movers[name] = m);
}
// stand it at a place, turned by `a` round an axis: "x", "y" or "z"
function folkTurn(m, at, a = 0, axis = "z") {
  const c = Math.cos(a), s = Math.sin(a), M = m.mat; // prettier-ignore
  M.set(axis === "z" ? [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0] : axis === "x" ? [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0] : [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0]);
  ((M[12] = at[0]), (M[13] = at[1]), (M[14] = at[2]), (M[15] = 1), (m.at[0] = at[0]), (m.at[1] = at[1]), (m.at[2] = at[2]));
}
const folkFloor = (a, b) => len2(a[0] - b[0], a[1] - b[1]);
const folkNear = (id, r, x = BODY.x, z = BODY.z) => { const p = folkWho(id); return p && !p.hidden && len2(p.x - x, p.z - z) < r ? p : null; }; // prettier-ignore
const folkSay = (id, text, secs) => { const p = folkWho(id); p ? say(p, text, secs) : stageSub(text, { name: FOLK[id].name, voice: FOLK[id].voice, id }); }; // prettier-ignore
const FOLK_JOBS = {};

// Oru: which bangs are heavy. He ties a knot for each he hears; one he misses
FOLK_JOBS.oru = {
  say: "Hand on the pipe. Knock for each heavy one",
  start(D) {
    D.list = [[3, 1], [6.2, 0], [8.4, 1], [11.6, 0], [13.2, 1], [16.4, 0], [17.7, 0], [19.6, 1], [23.4, 1], [26, 0], [27.9, 1], [31.6, 0], [33.2, 1], [36.6, 1]].map(([t, h]) => ({ t, h, hit: false, done: false })); // prettier-ignore
    D.good = D.bad = D.heavy = 0;
  },
  tick(dt, D) {
    for (const b of D.list) {
      if (b.done || D.t < b.t) continue;
      b.done = true;
      sfx(b.h ? "folkheavy" : "folklight", FOLKP.pipe, b.h ? 1 : 0.7);
      if (!b.h) continue;
      D.heavy++;
      stageShake(0.12, 0.5);
      // (he ties one each time; at the fourth his hands stay where they are)
      if (D.heavy === 4) folkRun("oru", [["wait", 0.7], ["look", null], ["hold", 1, [-0.12, 0.42, 0.1], [0.1, 1, 0], [1, 0, 0], 0.7, 0.3]]);
      else folkRun("oru", [...(folkWho("oru") && folkWho("oru").arms[1].holding ? [] : [["call", () => folkItem("knots")], ["take", 1, "folk.knots"]]), ["wait", 0.3], FOLK_POSE.holdR, FOLK_POSE.holdL, ["hold", 0, [0.07, 0.18, 0.25], [-0.4, 0.6, 0.7], [0, 0.4, -0.9], 0.3, 0.6]]);
    }
    if (D.t > 39.5) {
      const ok = D.good >= 6 && D.bad <= 2;
      folkSay("oru", ok ? "There. That was the west chain going home. Seven, I make it. ...And you?" : "No. No, you're knocking for plates. You're tired. Come back when you've slept.");
      if (ok) (hudTell("You knocked eight times for heavy ones. He tied seven knots", 5), folkTrust("oru", 1));
      folkEnd(ok ? "have" : "asked");
    }
  },
  spots: D => [{ at: FOLKP.pipe, near: 1.7, name: "Pipe", say: () => "Knock", touch: { at: FOLKP.pipe, n: [1, 0, 0], form: "flat", hold: 0.05, time: 0.18 }, go: () => FOLK_JOBS.oru.knock(D) }], // prettier-ignore
  knock(D) {
    sfx("knock", FOLKP.pipe, 0.5);
    const b = D.list.find(q => q.done && !q.hit && D.t - q.t < 1.9);
    if (b && b.h) ((b.hit = true), D.good++);
    else (D.bad++, b && (b.hit = true));
  },
}; // prettier-ignore

// Ammet: her first ring among Toll's bells. Knock on them; one makes your own answer
FOLK_JOBS.ammet = {
  say: "Knock on Toll's bells. One of them is a ring",
  bells: () => PLACE.movers.filter(m => m.R !== undefined && m.swing !== undefined && m.mat),
  start(D) {
    const B = FOLK_JOBS.ammet.bells(), low = B.filter(b => b.at[1] - b.R * 1.6 < 2.1); // prettier-ignore
    D.bells = (low.length > 3 ? low : B).slice(0, 9);
    D.is = D.bells[Math.min(D.bells.length - 1, 4)];
    D.found = false;
  },
  tick(dt, D) {
    if (!D.bells.length) return (gearGive("firstring"), folkEnd("have")); // (no bells in this yard: she had it in her apron)
    const t = folkNear("toll", 7);
    if (t && D.t > (D.said || 0)) ((D.said = D.t + 14), say(t, D.found ? "You stopped." : folkOne("bells", ["That one's the Lark's. It's flat. I like it flat.", "Go on. They like being asked.", "Use your knuckle. A hammer makes them all say the same."])));
  },
  spots: D => D.bells.map((b, i) => {
    const at = () => [b.at[0], Math.min(b.at[1] - b.R * 0.9, 1.9), b.at[2]];
    return { at, near: 2.1, name: () => (D.found && b === D.is ? "Not a bell" : "Bell"), say: () => "Knock on it", say2: () => (D.found && b === D.is ? "Take it down" : ""), go2: () => FOLK_JOBS.ammet.take(D),
      go: () => { (typeof gatherBellHit === "function" && PLACE.L && PLACE.L.bells ? gatherBellHit(PLACE.L.bells.indexOf(b), 0.5) : sfx("folkbell", at(), (i % 6) / 10 + 0.01), (b.swing = Math.max(b.swing, 0.12))); if (b === D.is) worldAfter(0.5, () => { D.found = true; if (typeof ringTone === "function") ringTone(0.7); stageShake(0.08, 0.5); hudTell("Your own ring answers it", 4); }); } }; // prettier-ignore
  }),
  take(D) {
    D.is.hidden = true;
    factSet("folk.ringtaken");
    gearGive("firstring");
    if (folkNear("toll", 9)) (folkSay("toll", "That's the one with no ship. Unknown, rings true. ...Take it, if you like it. Tell me one day what you like about it."), folkToll(1), factSet("folk.tollsaw"));
    folkEnd("have");
  },
}; // prettier-ignore

// Lisk: the steam cock. Turn while she sings; in a breath it screams through the whole yard
FOLK_JOBS.lisk = {
  say: "Turn the steam cock while Lisk sings. Stop when she breathes",
  start(D) {
    ((D.k = 0), (D.slips = 0), (D.turning = false), (D.song = -1), (D.there = false));
    const p = folkWho("lisk");
    if (!p || folkIn(p.x, p.z) === "rack") D.there = true;
    else folkRun("lisk", [["stand"], ["walk", folkWay("lisk", 47, -30.2), 1.25, 0], ["call", () => (D.there = true)]]);
  },
  tick(dt, D) {
    if (!D.there) { D.t = 0; return; } // prettier-ignore
    const T = 6.2, n = Math.floor((D.t + 4.4) / T), u = (D.t + 4.4) % T; // prettier-ignore
    D.sings = u < 4.5;
    if (n !== D.song && D.sings) {
      D.song = n;
      const p = folkWho("lisk");
      sfx("folkhum", p ? p.head() : FOLKP.cock, 1);
      if (p) (say(p, ["Mm, mm. Mm.", "Mm. Mm, mm.", "...and the water goes down, mm."][n % 3], 4), folkRun("lisk", [FOLK_POSE.neck, ["wait", 3.4], FOLK_POSE.low]));
    }
    if (D.turning) {
      if (D.sings) ((D.k += dt / 15.5), (D.creak = (D.creak || 0) - dt) < 0 && ((D.creak = 0.7), sfx("ratchet", FOLKP.cock, 0.35)));
      else if (!D.slipped) {
        ((D.slipped = true), (D.turning = false), D.slips++, sfx("folksqueal", FOLKP.cock, 1), stageShake(0.06, 0.3));
        folkSay("hadek", ["What was that?", "Who's at the pipes?", "Right. I'm coming in there."][Math.min(2, D.slips - 1)]);
      }
    }
    if (D.sings) D.slipped = false;
    if (FOLKG.movers.wheel) folkTurn(FOLKG.movers.wheel, FOLKP.cock, D.k * 6.28, "x");
    if (D.slips >= 3) return (hudTell("You let go of it. He stands in the door for a long time", 4), folkEnd("asked"));
    if (D.k >= 1) {
      sfx("steamhiss" in SFX ? "steamhiss" : "adhiss", FOLKP.cock, 0.8);
      folkSteam();
      hudTell("It hisses. All along the rack, people stop whispering, and then begin to talk", 6);
      folkEnd("have");
    }
  },
  spots: D => [{ at: FOLKP.cock, near: 1.8, name: "Steam cock", say: () => (D.turning ? "Hold it there" : "Turn it"), touch: { at: FOLKP.cock, n: [-1, 0, 0], form: "bar", hold: 0.1 }, go: () => (D.turning = !D.turning) }],
}; // prettier-ignore
// from then on it hisses there, and the ring hears nothing in it
function folkSteam() {
  if (!PLACE || PLACE.id !== "gather" || PLACE.folkSteam || !["have", "done"].includes(folkJob("lisk")) && FOLKG.job !== "lisk") return;
  PLACE.folkSteam = true;
  const [x, , z] = FOLKP.cock;
  if (typeof STEAM === "object") for (const [a, b, r] of [[x - 1.1, z, 1.3], [x - 2.6, z - 1.6, 1.1]]) STEAM.all.push({ at: [a, 0.2, b], r, thick: 0.7, life: Infinity, seed: a, lit: [] });
  if (Array.isArray(PLACE.ringDeaf)) PLACE.ringDeaf.push({ box: [x - 6, z - 6, x + 0.6, z + 3], why: "steam" });
}

// Hadek: he goes in under the plate, and you have the brake
FOLK_JOBS.hadek = {
  say: "Take the brake lever. Do not let go",
  start(D) {
    ((D.held = false), (D.st = 0), (D.y = 2.35), (D.v = 0));
    const [x, , z] = FOLKP.plate;
    folkRun("hadek", [["stand"], ["walk", folkWay("hadek", x + 2.2, z + 0.9), 1.3, Math.PI], ["call", () => (D.there = true)], ["say", "Take it. Both hands. Tell me when you've got it.", 3]]);
  },
  tick(dt, D) {
    const [x, , z] = FOLKP.plate, h = folkWho("hadek"), at = folkFloor([BODY.x, BODY.z], [FOLKP.post[0], FOLKP.post[2]]); // prettier-ignore
    if (D.held && at > 1.7) FOLK_JOBS.hadek.drop(D); // (whoever walks away lets go)
    if (D.st === 1 && D.under) {
      D.u = (D.u || 0) + dt;
      if (D.u > 4.6 && !D.jump) ((D.jump = true), (D.y -= 0.24), sfx("slam", FOLKP.plate, 0.7), stageShake(0.4, 0.9), hudTell("The lever kicks. It wants out of your hands", 3), folkSay("hadek", "Hold it! ...Hold it. I've nearly got it."), scoreHit("blow"));
      if (D.u > 12) {
        ((D.st = 2), sfx("clank", FOLKP.plate, 1), folkSay("hadek", "It's out! Don't let go. Not till I say."));
        folkRun("hadek", [["wait", 0.8], ["walk", [[x + 2.2, z + 0.9]], 1.3, Math.PI], ["call", () => (D.out = true)], ["say", "Now. Let it down. Slowly.", 3]]);
      }
    }
    if (D.fall) {
      D.v += 9 * dt;
      D.y = Math.max(0.1, D.y - D.v * dt);
      if (D.y <= 0.1 && !D.landed) ((D.landed = true), sfx("slam", FOLKP.plate, 1), sfx("folkheavy", FOLKP.plate, 1), stageShake(1, 1.2));
    } else if (D.down) ((D.y = Math.max(0.1, D.y - dt * 0.8)), D.y <= 0.1 && !D.landed && ((D.landed = true), sfx("thud", FOLKP.plate, 0.8)));
    else if (D.st === 1) D.y += Math.sin(D.t * 23) * 0.0006;
    folkPlate(D.y);
    if (FOLKG.movers.lever) folkTurn(FOLKG.movers.lever, [FOLKP.post[0], 1.0, FOLKP.post[2]], D.held ? 0.55 + (D.jump && D.u < 5.2 ? Math.sin(D.t * 40) * 0.05 : 0) : -0.35, "z");
    if (D.landed && !D.over) {
      D.over = true;
      if (D.lame) worldAfter(1.6, () => { (h && (h.crouchWant = 0.7)); folkSay("hadek", "...My leg. It's only my leg. Get... no. You stay there. You've done your bit."); }); // prettier-ignore
      else if (D.clear) worldAfter(1, () => folkSay("hadek", "Four hundred and six. I said four hundred. ...You didn't look at your hands once. You looked at me.")); // prettier-ignore
      worldAfter(D.lame ? 6 : 4.5, () => {
        if (FOLKG.job !== "hadek") return;
        if (D.lame) (factSet("folk.hadek", "lame"), folkTrust("hadek", 0, true), factAdd("folk.slipped"), folkToll(-1), folkEnd("dropped"));
        else (folkTrust("hadek", 1), folkEnd(D.clear ? "held" : "asked"));
      });
    }
  },
  // your hands off it: what that means hangs on where he is
  drop(D) {
    ((D.held = false), sfx("ratchet", FOLKP.post, 0.8));
    if (D.st === 2 && D.out) return ((D.clear = D.down = true), sfx("pump" in SFX ? "pump" : "creak", FOLKP.plate, 0.6));
    ((D.fall = true), (D.lame = D.st >= 1 && !!D.under && !D.out));
    if (D.lame) folkRun("hadek", [["walk", [[FOLKP.plate[0] + 1.6, FOLKP.plate[2] + 0.6]], 3.4], ["set", "crouchWant", 0.9]]);
    else folkSay("hadek", "It's as well I was over here. Wind it up again. We'll say that was a try.");
  },
  spots: D => [{ at: [FOLKP.post[0], 1.25, FOLKP.post[2]], near: 1.6, name: "Brake", say: () => (D.over ? "" : D.held ? (D.st === 2 && D.out ? "Let it down" : "Let go") : D.there ? "Take the brake" : ""),
    touch: { at: [FOLKP.post[0], 1.3, FOLKP.post[2]], n: [1, 0, 0], form: "bar", hold: 0.2 },
    go() {
      if (D.held) return FOLK_JOBS.hadek.drop(D);
      ((D.held = true), (D.st = 1), sfx("lever" in SFX ? "lever" : "clank", FOLKP.post, 0.6), say(folkWho("hadek") || { name: "Hadek", at: FOLKP.plate, voice: "deep" }, "Good. Going in.", 2));
      const [x, , z] = FOLKP.plate;
      folkRun("hadek", [["wait", 0.8], ["walk", [[x + 0.3, z + 0.1]], 0.8, Math.PI], ["call", () => (D.under = true)], ["hold", 1, [-0.12, 0.62, 0.12], [0, 1, 0.1], [0, 0, 1], 0.6, 0.6], ["hold", 0, [0.12, 0.6, 0.12], [0, 1, 0.1], [0, 0, 1], 0.6, 0.6]]);
    } }],
}; // prettier-ignore
function folkPlate(y) {
  const m = FOLKG.movers.plate, c = FOLKG.movers.platechain, [x, , z] = FOLKP.plate; // prettier-ignore
  if (!m) return;
  folkTurn(m, [x, y, z], Math.sin(time * 0.9) * 0.012);
  const M = c.mat, top = 4.9; // prettier-ignore
  ((M[5] = top - y - 0.1), (M[12] = x), (M[13] = y + 0.1), (M[14] = z), (M[0] = M[10] = M[15] = 1));
}

// Nell: a bowl of soup, through the rack, for somebody who is dead
FOLK_JOBS.nell = {
  say: "Take the second bowl to the boiler room, behind the last bunk. Don't run",
  start: D => ((D.has = false), (D.slop = 0)),
  tick(dt, D) {
    const it = folkItem("supper");
    if (!D.has) { if (it.by === null && !it.set) (itemSet(it, FOLKP.stove, 0), (it.show = true), (it.set = true)); return; } // prettier-ignore
    const v = len2(BODY.vx || 0, BODY.vz || 0);
    if (v > 3.4) (D.slop += dt, D.slop > (D.told || 0) + 0.6 && ((D.told = D.slop), hudTell("It slops over your hands", 2), sfx("tailWade" in SFX ? "tailWade" : "cloth", null, 0.3)));
    if (D.slop > 2.2) return (hudTell("Most of it is on the floor", 4), folkEnd("lost"));
    const h = folkNear("hadek", 4.2);
    if (h && !D.asked && !TALK.on && useSees(h.head(), [BODY.x, BODY.y + 1.2, BODY.z])) ((D.asked = true), FOLK_JOBS.nell.stop1(h, D));
  },
  stop1(h, D) {
    const end = lost => () => lost && worldAfter(0.2, () => FOLKG.job === "nell" && folkEnd("lost"));
    talkOpen(h, { start: "a", nodes: {
      a: { say: ["Where's that going?"], opts: [["I like to eat alone", "alone"], ["(Drink it, looking at him)", "drink"], ["To Dace", "dace", null, { need: () => folkWith("hadek") >= 1 }]] },
      alone: { say: ["So did he. The one before you.", "...Don't let it get cold."] },
      drink: { say: ["Slowly. There's no more till tomorrow."], run: end(true) },
      dace: { say: ["...", "Say that again, and I'll put you on the scales with your boots off."], run: () => factAdd("folk.hinted"), opts: [["Come and see", "come"], ["It's what we call the boiler", "boiler"]] },
      boiler: { say: ["That isn't funny. ...It's quite funny. Go on."] },
      come: { say: ["No. Not now. Not with people looking at my face.", "Take it to him. Take it while it's hot."], run: () => (factSet("folk.told.dace"), factSet("folk.hadek", "yours"), folkTrust("hadek", 2), factSet("folk.give.hadek")) },
    } }); // prettier-ignore
  },
  spots: D => [
    { at: () => FOLKP.stove, near: 1.8, name: "The second bowl", say: () => (D.has ? "" : "Take it, with both hands"), go: () => { ((D.has = true), (folkItem("supper").show = false), sfx("pickup", null, 0.5), hudTell("It's hot. It's full to the edge", 3)); folkDace(true); } },
    { at: () => { const p = folkWho("dace"); return p ? p.head() : [FOLKP.dace[0], 1.3, FOLKP.dace[1]]; }, near: 2, name: "Somebody", say: () => (D.has ? "Give him the bowl" : ""), go: () => FOLK_JOBS.nell.give(D) },
  ],
  give(D) {
    const p = folkWho("dace"), it = folkItem("supper"); // prettier-ignore
    D.has = false;
    if (p) (itemSet(it, [p.x + Math.cos(p.yaw) * 0.4, 1.0, p.z + Math.sin(p.yaw) * 0.4], 0), itemTake(it, p, 1), folkRun("dace", [["hold", 1, [-0.08, 0.16, 0.27], [0.3, 0, 1], [0, 1, 0], 0.5, 0.2], ["hold", 0, [0.1, 0.16, 0.27], [-0.4, 0, 1], [0, 1, 0], 0.5, 0.2], ["wait", 1.2], ["say", "...There's no salt in it.", 3], ["nod"]]));
    folkEnd("have");
    if (p) worldAfter(3, () => PLACE.id === "gather" && folkTalk("dace"));
  },
}; // prettier-ignore
// he is behind the boiler from the moment you know of him
function folkDace(must) {
  if (PLACE.id !== "gather" || folkWho("dace") || !(must || fact("folk.secret.nell"))) return;
  const [x, z, yaw] = FOLKP.dace, p = personMake({ id: "dace", ...FOLK.dace, x, z, yaw }); // prettier-ignore
  Object.assign(p, { voice: FOLK.dace.voice, name: "Dace" });
  personSit(p, { x, z, h: 0.36, yaw });
  p.folkSeat = true;
  const tin = itemMake({ name: "folk.dacetin", kind: "lantern", at: [x + 0.5, 0, z - 0.42], yaw: 0.5 }); // (he keeps the lamp from his pod)
  tin.show = true;
}

// Quill: the drawer with everybody's label
FOLK_JOBS.quill = {
  say: "The left drawer of Toll's desk, in the gallery",
  start: D => (D.k = 0),
  tick(dt, D) {
    const t = folkNear("toll", 6.5, FOLKP.drawer[0], FOLKP.drawer[2]);
    if (t && D.open && !D.caught) {
      D.caught = true;
      folkToll(-1);
      say(t, "It sticks. You have to lift it. ...Did you find yours? Go on, read. I'd rather you read it than guessed.", 6);
    }
    const m = FOLKG.movers.drawer;
    if (m) ((D.k = clamp(D.k + (D.open ? dt * 2 : -dt * 2), 0, 1)), folkTurn(m, [FOLKP.drawer[0], FOLKP.drawer[1], FOLKP.drawer[2] + 0.32 * smooth(D.k)]));
  },
  spots: D => [{ at: FOLKP.drawer, near: 1.7, name: "Left drawer", say: () => (D.read ? "" : folkNear("toll", 3.5) && !D.open ? "" : D.open ? "Read the cards" : "Lift, and pull"), go: () => (D.open ? FOLK_JOBS.quill.read(D) : ((D.open = true), sfx("rattle", FOLKP.drawer, 0.5))) }],
  read(D) {
    D.read = true;
    const st = folkStage(), cards = { name: "A card", voice: "mid", id: "folkcard", at: FOLKP.drawer }; // prettier-ignore
    const line = (id, text) => `(${id}: ${text})`;
    talkOpen(cards, { start: "a", nodes: {
      a: { say: [line("Hadek", "Carries it so that others can. Doesn't know what he's carrying."), line("Oru", "Keep him near a wall. He likes to hear."), line("Ammet", "Can open hers. Hasn't. I don't ask.")], opts: [["Turn to Quill's", "q"], ["Look for your own", "you"], ["See what stands at the very back", "back"]] },
      you: { say: [line("You", folkLabel())], opts: [["Turn to Quill's", "q"], ["See what stands at the very back", "back"]] },
      back: { say: [line("O. Toll, 8", "Found behind a door. Doesn't speak. Hands bad. Keep? The K is crossed out, and written again.")], run: () => factSet("folk.saw.toll"), opts: [["Turn to Quill's", "q"]] },
      q: { say: [line("Quill", "Asked for by his mother, twice. I have not said. He laughs.")], opts: [["Shut the drawer", null]] },
    } }, () => { ((D.open = false), sfx("doorShut", FOLKP.drawer, 0.2)); folkEnd("have"); }); // prettier-ignore
  },
}; // prettier-ignore

// Jory: a lamp at a window, three times, and then you wait
FOLK_JOBS.jory = {
  say: "Cover the lamp three times, slowly. Then wait",
  start: D => ((D.n = 0), (D.shut = false), (D.ans = 0)),
  tick(dt, D) {
    if (D.shut) D.since += dt;
    if (D.n >= 3 && !D.shut) {
      D.wait = (D.wait || 0) + dt;
      if (D.wait > 9 && !D.doubt) ((D.doubt = true), folkSay("jory", "...", 2));
      if (D.wait > 17 && D.ans < 6 && D.wait > 17 + D.ans * 1.1) (D.ans++, D.ans === 1 && score("warm", 4), sfx("folklight", FOLKP.lamp, 0.12));
      if (D.wait > 26) return ((FOLKG.star = false), hudTell("Third from the end. Three times. Then it stays on", 6), folkEnd("have"));
    }
    FOLKG.star = D.ans > 0 ? D.ans % 2 === 0 : true;
    const m = FOLKG.movers.lid;
    if (m) ((D.k = clamp((D.k || 0) + (D.shut ? dt * 5 : -dt * 5), 0, 1)), folkTurn(m, [FOLKP.lamp[0], FOLKP.lamp[1] + 0.3 - 0.27 * smooth(D.k), FOLKP.lamp[2]]));
    if (FOLKG.lamp) FOLKG.lamp.power = FOLKG.lampP * (1 - 0.94 * (D.k || 0));
  },
  spots: D => [{ at: FOLKP.lamp, near: 1.8, name: "Lamp", say: () => (D.n >= 3 && !D.shut ? "" : D.shut ? "Uncover it" : "Cover it"), go() {
    sfx("switch", FOLKP.lamp, 0.4);
    if (!D.shut) return ((D.shut = true), (D.since = 0));
    D.shut = false;
    if (D.since < 0.8) (hudTell("Too quick. That could be anything", 2.5), (D.n = 0));
    else if (D.since > 5) (hudTell("Too long. That's only a lamp going out", 2.5), (D.n = 0));
    else (D.n++, hudTell(["", "Once", "Twice", "Three times. Now you wait"][D.n], 2));
  } }],
}; // prettier-ignore

// Sethe: step over the line at four chalk marks. At one of them the thing round your neck says nothing
FOLK_JOBS.sethe = {
  say: "Step over the line at each chalk mark. Stand, and listen",
  start: D => ((D.got = {}), (D.n = 0)),
  tick(dt, D) {
    const i = FOLKP.chalk.findIndex(c => folkFloor([BODY.x, BODY.z], c) < 1);
    if (i !== D.on) ((D.on = i), (D.s = 0), (D.tone = 0));
    if (i < 0 || D.got[i]) return;
    D.s += dt;
    const deaf = i === 1;
    if (!deaf && (D.tone -= dt) < 0) ((D.tone = 1.1), typeof ringTone === "function" && ringTone(0.35 + D.s * 0.12));
    if (D.s < (deaf ? 4.4 : 3.6)) return;
    ((D.got[i] = true), D.n++, folkSay("sethe", deaf ? "...Nothing? Wait. Take a breath. Still nothing?" : ["It asks. Step back.", "It asks there too.", "And there."][D.n - 1] || "It asks."));
    if (FOLKG.movers["chalk" + i]) FOLKG.movers["chalk" + i].hidden = true;
    if (deaf) { if (typeof ringLearn === "function") ringLearn("metal"); else factSet("ring.weak.metal"); worldAfter(2.4, () => FOLKG.job === "sethe" && folkEnd("have")); } // prettier-ignore
  },
  spots: () => [],
}; // prettier-ignore

// Bett: a pin of soap for a pin of steel, while Hadek counts
FOLK_JOBS.bett = {
  say: "Change the mooring pin while Hadek counts out loud. When he stops, stop",
  start(D) {
    ((D.k = 0), (D.slips = 0), (D.pull = false), (D.n = 31 + Math.floor(Math.random() * 9)), (D.next = 0));
    const h = folkWho("hadek");
    if (!h || (h.x < 20 && Math.abs(h.z) < 5)) D.there = true;
    else folkRun("hadek", [["stand"], ["walk", folkWay("hadek", 16.1, -3.0), 1.3, -Math.PI / 2], ["touch", 1, [15.95, 1.09, -4.05], [0, -1, 0], 0.7, 0.4, "pinch"], ["call", () => (D.there = true)]]);
  },
  tick(dt, D) {
    if (!D.there) { ((D.t = 0), (D.pull = false)); return; } // prettier-ignore
    const T = 8.4, u = D.t % T, was = D.counts; // prettier-ignore
    D.counts = u < 6;
    if (D.counts && (D.next -= dt) <= 0) ((D.next = 1.45), D.n++, folkSay("hadek", folkNumber(D.n), 1.2));
    if (was && !D.counts) ((D.next = 0), (D.lift = true), folkSay("hadek", ["...", "Hm.", "Was that forty? No."][Math.floor(D.t / T) % 3], 1.5));
    if (D.counts) D.slipped = false;
    if (D.pull) {
      if (D.counts) ((D.k += dt / 19), (D.creak = (D.creak || 0) - dt) < 0 && ((D.creak = 0.9), sfx("creak", FOLKP.pin, 0.25)));
      else if (!D.slipped && u > 6.45) ((D.slipped = true), (D.pull = false), D.slips++, sfx("clank", FOLKP.pin, 0.7), folkSay("hadek", ["Who's touching my chain?", "I said, who's there?", "That's enough. Away from it."][Math.min(2, D.slips - 1)]));
    }
    const m = FOLKG.movers.pin;
    if (m) (folkTurn(m, [FOLKP.pin[0] + 0.02, FOLKP.pin[1] + (D.k < 0.5 ? D.k * 0.62 : (1 - D.k) * 0.62), FOLKP.pin[2]]), (m.hidden = Math.abs(D.k - 0.5) < 0.04));
    if (D.slips >= 3) return folkEnd("asked");
    if (D.k >= 1) (sfx("cloth", FOLKP.pin, 0.5), hudTell("It sits. It even looks tired, like the other one. The real one is very heavy in your sleeve", 5), folkEnd("have"));
  },
  spots: D => [{ at: FOLKP.pin, near: 1.7, name: "Mooring pin", say: () => (D.pull ? "Hands still" : D.k < 0.5 ? "Work it loose" : "Push the soap one in"), touch: { at: FOLKP.pin, n: [-1, 0, 0], form: "bar", hold: 0.1 }, go: () => (D.pull = !D.pull) }],
}; // prettier-ignore
const folkNumber = n => { const a = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], b = ["", "Ten", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"]; return n < 20 || n > 99 ? String(n) : (b[Math.floor(n / 10)] + " " + a[n % 10]).trim() + "."; }; // prettier-ignore

// begin one (from a talk's `run`): once the talk is shut
function folkStart(id) {
  if (FOLKG.job) folkEnd("asked");
  worldAfter(0.3, function go() {
    if (TALK.on) return worldAfter(0.3, go);
    if (PLACE.id !== "gather" || FOLKG.job) return;
    folkDress();
    Object.assign(FOLKG, { job: id, d: { t: 0 }, was: HUD.line || "" });
    const J = FOLK_JOBS[id], D = FOLKG.d; // prettier-ignore
    factSet("folk.job." + id, "on");
    J.start(D);
    D.uses = J.spots(D);
    PLACE.uses.push(...D.uses);
    hudLine(J.say);
  });
}
function folkEnd(how) {
  const id = FOLKG.job, D = FOLKG.d; // prettier-ignore
  if (!id) return;
  FOLKG.job = null;
  factSet("folk.job." + id, how);
  if (PLACE.uses && D.uses) PLACE.uses = PLACE.uses.filter(u => !D.uses.includes(u));
  if (USE && D.uses && D.uses.includes(USE)) USE = null;
  if (FOLK_JOBS[id].stop) FOLK_JOBS[id].stop(D);
  hudLine(FOLKG.was || "");
  worldAfter(how === "asked" ? 0.5 : 4, () => !FOLKG.job && FOLK_RACK.forEach(q => FOLKG.kept && FOLKG.kept[q] && (!FOLKG.scene || !FOLKG.scene.who.includes(q)) && !(TALK.on && TALK.person.id === q) && folkFree(q)));
}
// what stands in the Gather for all this, made when the place opens
function folkDress() {
  if (!PLACE || PLACE.id !== "gather" || FOLKG.place === PLACE) return;
  if (FOLKG.night) handFree(-1);
  FOLKG.lent = FOLKG.night = null;
  Object.assign(FOLKG, { place: PLACE, movers: {}, kept: {}, scene: null, staged: null, sceneWait: 9, lamp: null, usesT: 1 });
  if (FOLKG.job) (factSet("folk.job." + FOLKG.job, "asked"), (FOLKG.job = null));
  for (const id of FOLK_RACK) if (folkJob(id) === "on") factSet("folk.job." + id, "asked");
  if (typeof folkPlaces === "function") folkPlaces();
  const P = FOLKP, iron = [0.3, 0.28, 0.28], rust = [0.44, 0.24, 0.15], brass = [0.62, 0.46, 0.2]; // prettier-ignore
  folkMover("pipe", [P.pipe[0], 0, P.pipe[2]], m => { m.box(-0.07, 0, -0.07, 0.07, 3.2, 0.07, rust, FOLK_NO); for (const y of [0.5, 1.7, 2.9]) m.box(-0.1, y, -0.1, 0.1, y + 0.09, 0.1, iron, FOLK_NO); m.box(-0.075, 1.02, -0.075, 0.075, 1.3, 0.075, [0.6, 0.5, 0.38], FOLK_NO); m.box(-0.2, 2.92, -0.05, -0.06, 3.0, 0.05, iron, FOLK_NO); }); // prettier-ignore
  folkMover("cockpipe", [P.cock[0], 0, P.cock[2]], m => { m.box(0.08, 0, -0.06, 0.2, 2.6, 0.06, rust, FOLK_NO); m.box(0.02, P.cock[1] - 0.05, -0.05, 0.1, P.cock[1] + 0.05, 0.05, brass, FOLK_NO); m.box(0.05, 2.1, -0.11, 0.21, 2.34, 0.11, iron, FOLK_NO); }); // prettier-ignore
  folkMover("wheel", P.cock, m => { for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; m.box(-0.014, Math.sin(a) * 0.13 - 0.02, Math.cos(a) * 0.13 - 0.036, 0.014, Math.sin(a) * 0.13 + 0.02, Math.cos(a) * 0.13 + 0.036, [0.55, 0.16, 0.1], { ...FOLK_NO, turn: [a, 0, 0] }); } m.box(-0.012, -0.13, -0.012, 0.012, 0.13, 0.012, iron, FOLK_NO); m.box(-0.012, -0.012, -0.13, 0.012, 0.012, 0.13, iron, FOLK_NO); m.box(-0.02, -0.03, -0.03, 0.04, 0.03, 0.03, brass, FOLK_NO); }); // prettier-ignore
  folkMover("post", [P.post[0], 0, P.post[2]], m => { m.box(-0.2, 0, -0.2, 0.2, 0.06, 0.2, iron, FOLK_NO); m.box(-0.07, 0.06, -0.05, 0.07, 1.06, 0.05, [0.5, 0.36, 0.14], { wear: 1 }); m.box(-0.12, 0.9, -0.08, 0.12, 1.12, 0.08, iron, FOLK_NO); }); // prettier-ignore
  folkMover("lever", [P.post[0], 1.0, P.post[2]], m => { m.box(-0.018, 0, -0.105, 0.018, 0.5, -0.075, [0.62, 0.6, 0.58], FOLK_NO); m.box(-0.025, 0.36, -0.115, 0.025, 0.56, -0.065, [0.55, 0.16, 0.1], FOLK_NO); }); // prettier-ignore
  folkMover("plate", [P.plate[0], 2.35, P.plate[2]], m => { m.box(-1.1, 0, -0.75, 1.1, 0.09, 0.75, [0.34, 0.36, 0.42], FOLK_NO); m.box(-1.02, 0.09, -0.68, 1.02, 0.11, 0.68, [0.28, 0.3, 0.36], FOLK_NO); for (const x of [-0.9, -0.3, 0.3, 0.9]) for (const z of [-0.6, 0.6]) m.box(x - 0.04, -0.015, z - 0.04, x + 0.04, 0, z + 0.04, 15, FOLK_NO); m.box(-0.5, -0.03, -0.55, 0.4, 0, 0.5, rust, FOLK_NO); m.box(-0.12, 0.09, -0.12, 0.12, 0.2, 0.12, iron, FOLK_NO); m.box(-0.06, -0.12, -0.32, 0.06, 0, -0.2, brass, FOLK_NO); }); // prettier-ignore
  folkMover("platechain", [P.plate[0], 2.4, P.plate[2]], m => { for (const s of [-1, 1]) m.box(s * 0.03 - 0.014, 0, -0.014, s * 0.03 + 0.014, 1, 0.014, [0.3, 0.27, 0.27], FOLK_NO); }); // prettier-ignore
  folkPlate(2.35);
  folkMover("eye", [P.pin[0], P.pin[1], P.pin[2]], m => { m.box(-0.12, -0.3, -0.3, -0.04, 0.3, 0.3, iron, FOLK_NO); for (const y of [-0.16, 0.08]) m.box(-0.05, y, -0.12, 0.16, y + 0.08, 0.12, rust, FOLK_NO); m.box(-0.02, -0.07, -0.05, 0.06, 0.07, 0.05, [0.3, 0.27, 0.27], FOLK_NO); for (let i = 0; i < 5; i++) m.box(0.0 + (i % 2) * 0.02, -0.2 - i * 0.16, -0.045 + (i % 2) * 0.02, 0.05 + (i % 2) * 0.02, -0.06 - i * 0.16, 0.045 - (i % 2) * 0.02, [0.3, 0.27, 0.27], FOLK_NO); }); // prettier-ignore
  folkMover("pin", P.pin, m => { m.box(-0.035, -0.24, -0.035, 0.075, 0.22, 0.035, [0.42, 0.36, 0.32], FOLK_NO); m.box(-0.05, 0.2, -0.05, 0.09, 0.27, 0.05, [0.5, 0.44, 0.38], FOLK_NO); }); // prettier-ignore
  folkMover("jorylamp", P.lamp, m => { m.box(-0.1, -0.16, -0.08, 0.1, -0.12, 0.08, iron, FOLK_NO); for (const s of [-1, 1]) m.box(s * 0.085 - 0.012, -0.12, -0.07, s * 0.085 + 0.012, 0.18, -0.05, brass, FOLK_NO); m.box(-0.1, 0.18, -0.08, 0.1, 0.22, 0.08, iron, FOLK_NO); m.box(-0.045, -0.1, -0.04, 0.045, 0.1, 0.04, [1, 0.72, 0.36], { glow: 0.8, solid: false, lampless: true }); }); // prettier-ignore
  folkMover("lid", [P.lamp[0], P.lamp[1] + 0.3, P.lamp[2]], m => { for (const s of [-1, 1]) (m.box(s * 0.12 - 0.008, -0.13, -0.1, s * 0.12 + 0.008, 0.13, 0.1, [0.33, 0.33, 0.36], FOLK_NO), m.box(-0.12, -0.13, s * 0.1 - 0.008, 0.12, 0.13, s * 0.1 + 0.008, [0.33, 0.33, 0.36], FOLK_NO)); m.box(-0.12, 0.12, -0.1, 0.12, 0.135, 0.1, [0.33, 0.33, 0.36], FOLK_NO); }); // prettier-ignore
  folkMover("star", P.star, m => m.box(-0.28, -0.28, -0.05, 0.28, 0.28, 0.05, [1, 0.74, 0.4], { glow: 1.6, solid: false, lampless: true }));
  if (P.drawerMake !== false) folkMover("drawer", P.drawer, m => { m.box(-0.2, -0.07, -0.012, 0.2, 0.07, 0.012, [0.34, 0.24, 0.16], { kind: "rubber", solid: false }); m.box(-0.05, -0.012, 0.012, 0.05, 0.012, 0.035, brass, FOLK_NO); m.box(-0.18, -0.065, -0.34, 0.18, -0.05, -0.012, [0.28, 0.2, 0.14], FOLK_NO); for (let i = 0; i < 9; i++) m.box(-0.14, -0.05, -0.045 - i * 0.03, 0.14, 0.035 - (i % 3) * 0.01, -0.04 - i * 0.03, FOLK_PAPER[0], { kind: "cloth", solid: false }); }); // prettier-ignore
  P.chalk.forEach(([x, z], i) => folkMover("chalk" + i, [x, 0, z], m => { for (const a of [0.7, -0.75]) m.box(-0.3, 0.004, -0.02, 0.3, 0.009, 0.02, FOLK_CH, { solid: false, turn: [0, a, 0] }); })); // prettier-ignore
  folkDace();
  folkSteam();
}
// E on each of them, if the place gave no row of its own
function folkUses() {
  for (const id of [...FOLK_RACK, "toll", "dace"]) if (folkWho(id) && !PLACE.uses.some(u => u.who === id)) PLACE.uses.push(folkUse(id));
}
// what is to be seen of it now
function folkShow() {
  const M = FOLKG.movers, on = FOLKG.job; // prettier-ignore
  for (let i = 0; i < 4; i++) if (M["chalk" + i]) M["chalk" + i].hidden = !(["asked", "on", "have"].includes(folkJob("sethe")) && !(on === "sethe" && FOLKG.d.got && FOLKG.d.got[i])) || !folkSetheHere();
  if (M.star) M.star.hidden = on === "jory" ? !FOLKG.star : false;
  if (on !== "hadek" && M.plate) folkPlate(["held", "dropped"].includes(folkJob("hadek")) ? 0.1 : 2.35);
  if (on !== "hadek" && M.lever) folkTurn(M.lever, [FOLKP.post[0], 1.0, FOLKP.post[2]], -0.35, "z");
  if (on !== "quill" && M.drawer) folkTurn(M.drawer, FOLKP.drawer);
}

// ---------- one night: the piece she started with ----------
// You ask about the little handle, and she won't say. But the lamps go down round you, and she takes it off its nail and goes along her forty doors with it, one after another, as she does every night.
// Go with her and she gives you the lamp to hold: she sees no more of a door than you light. Or listen from your bunk, or anywhere: at the last door she strikes her fork, and every neck answers. No film: you walk.
// FOLKG.night: { ph: "up" "doors" "last" "talk" "after", i: which door, lamp: "her" "you" "floor" }. How it ends: `folk.night` told, kept, left; `folk.nightLamp`: you held it
const FOLK_DOORS = [27, 20, 12, 5].map(i => 26.15 + i * 0.755 + 0.377), FOLK_LAST = [30.3, 33.02], FOLK_NAIL = [50.0, 23.2]; // prettier-ignore
function folkTollNight() {
  const p = folkWho("toll");
  if (!p || PLACE.id !== "gather" || FOLKG.night) return;
  if (typeof gatherHour === "function" && typeof GATHER === "object" && !GATHER.night) gatherHour(23, false); // (the lamps go down before your eyes)
  folkHold("toll");
  FOLKG.night = { ph: "up", t: 0, i: -1, lamp: "her", at: [50, 0.6, 28], said: {}, near: 0 }; // prettier-ignore
  folkItem("handle").show = false;
  score("grief", 6);
  const up = p.sitting ? [["call", q => personStand(q)], ["wait", 1.6]] : [];
  folkRun("toll", [...up, ["walk", folkWay("toll", ...FOLK_NAIL), 1, -Math.PI / 2], ["touch", 1, [50.01, 1.6, 22.66], [0, 0, -1], 0.7, 0.5, "pinch"], ["call", () => (folkNail(true), folkNightLamp(true), sfx("clank", p.pos, 0.35))], ["take", 1, "folk.handle"], ["hold", 1, [-0.1, 0.12, 0.26], [0.1, 0.3, 0.9], [0, 0.7, -0.6], 0.6, 0.45], ["wait", 0.8], ["call", () => folkNightNext()]]); // prettier-ignore
}
// she goes to the next door, or down on her knees before the last
function folkNightNext() {
  const N = FOLKG.night, p = folkWho("toll"); // prettier-ignore
  if (!N || !p) return;
  N.i++;
  N.ph = N.i >= FOLK_DOORS.length - 1 ? "last" : "doors";
  N.t = 0;
  N.there = N.tried = N.asked = false;
  const x = N.ph === "last" ? FOLK_LAST[0] : FOLK_DOORS[N.i], way = N.i === 0 ? [[49.0, 25.4], [47.9, 31.2], [47.9, 33.0], [x, 33.0]] : [[x, 33.0]]; // prettier-ignore
  folkRun("toll", [["walk", way, 0.95, Math.PI / 2], ["call", () => ((N.there = true), (N.t = 0))]]);
}
const folkDoorAt = N => [N.ph === "last" ? FOLK_LAST[0] : FOLK_DOORS[N.i], N.ph === "last" ? 0.85 : 1.05, 33.86];
// she tries it: held on, turned, listened to
function folkNightTry(N, p) {
  N.tried = true;
  const low = N.ph === "last", y = low ? -0.02 : -0.14; // prettier-ignore
  folkRun("toll", [...(low ? [["set", "crouchWant", 0.85], ["wait", 1.2]] : []), ["hold", 1, [-0.05, y, 0.44], [0, 0.95, 0.2], [0, 0, 1], 0.9, 0.45], ["sfx", "rattle", 0.5], ["wait", 0.7], ["hold", 1, [-0.07, y - 0.03, 0.45], [0.35, 0.85, 0.2], [0, 0, 1], 0.4, 0.45], ["sfx", "ironBack", 0.45], ["wait", 0.9], ["hold", 1, [-0.05, y, 0.44], [0, 0.95, 0.2], [0, 0, 1], 0.4, 0.45], ["wait", 0.5], ["call", () => (low ? (N.t = 0) : ((p.look_ = null), folkNightNext()))]]); // prettier-ignore
}
const folkNightSay = (N, key, text, secs) => N.said[key] || ((N.said[key] = true), folkSay("toll", text, secs)); // prettier-ignore
function folkNightTick(dt) {
  const N = FOLKG.night, p = folkWho("toll"); // prettier-ignore
  if (!N) return;
  if (!p || (typeof GATHER === "object" && !FOLKG.flat && !GATHER.night && N.ph !== "after" && (N.day = (N.day || 0) + dt) > 3)) return folkNightOver(false); // (somebody slept, and it is morning)
  N.t += dt;
  const d = len2(BODY.x - p.x, BODY.z - p.z), here = d < 4.6, mine = N.lamp === "you", door = N.i >= 0 && N.i < FOLK_DOORS.length ? folkDoorAt(N) : null; // prettier-ignore
  folkNightCarry(N, p, dt);
  if (N.ph === "up" || TALK.on) return;
  if (N.ph === "after") return void ((d > 11 || roomAt(BODY.x, 1, BODY.z) !== roomAt(p.x, 1, p.z)) && N.t > 4 ? folkNightOver(true) : N.t > 60 && folkNightOver(true));
  if (mine && d > 6.5) return folkNightDown(N, "You've put her lamp on the floor.");
  // she hears you before she sees you, and turns round once
  if (!here && d < 13 && N.i > 0 && !N.said.heard && (SNEAK.loud > 2.5 || stageSeen(p.head, 0.3, 13)) && N.ph === "doors") {
    folkNightSay(N, "heard", "I can hear your ring breathe, runner. Come here, or go to bed.", 3.6);
    personLook(p, "you");
    p.face = Math.atan2(BODY.z - p.z, BODY.x - p.x);
    worldAfter(3, () => FOLKG.night === N && N.ph === "doors" && ((p.look_ = null), (p.face = Math.PI / 2)));
  }
  if (!N.there) return;
  if (!N.tried) {
    // the lamp: she holds it out to you, and waits a while
    if (here && N.lamp === "her" && !N.asked && N.ph === "doors") {
      N.asked = true;
      personLook(p, "you");
      p.face = Math.atan2(BODY.z - p.z, BODY.x - p.x);
      folkRun("toll", [["hold", 0, [0.1, 0.12, 0.42], [0, 0.1, 1], [0, -1, 0], 0.7, 0.7]]);
      folkNightSay(N, "hold", "You're not asleep. ...Hold this, then. I've two hands, and I need both.", 3.4);
      N.act = stageAct({ say: "Take the lamp", at: () => N.at, near: 2.3, secs: 0.35, most: 9, done: ok => { N.act = null; if (FOLKG.night !== N) return; (p.face = Math.PI / 2), (p.look_ = null), armRest(p, 0, 0.8); if (!ok) return; N.lamp = "you"; factSet("folk.nightLamp"); sfx("clank", N.at, 0.3); handTouch(-1, { at: folkNightFist, n: [0, 1, 0], along: () => [Math.cos(BODY.yaw), 0, Math.sin(BODY.yaw)], form: "grip" }, 0.35); folkNightSay(N, "higher", "So. Where I look, not where you look.", 2.8); } }); // prettier-ignore
    }
    if (N.act && N.t < 10) return;
    // by your light she waits until it lies on the door
    if (mine && N.t < 11) {
      const lit = len2(BODY.x - door[0], BODY.z - door[2]) < 3.2 && stageSeen(door, 0.62, 4);
      N.near = lit ? N.near + dt : 0;
      if (!lit && N.t > 3) folkNightSay(N, "dark" + N.i, ["The door, runner.", "I can't see it.", "Here. Lower.", "Closer."][N.i % 4], 2);
      if (N.near < 0.8) return;
    } else if (N.t < 0.5) return;
    N.near = 0;
    folkNightTry(N, p);
    if (here && N.ph === "doors") { const w = ["This one's off a bakery. It smelled, the first year.", "No.", "I always think it's this one."][N.i]; if (w && N.said.hold) folkNightSay(N, "door" + N.i, w, 3); } // prettier-ignore
    return;
  }
  if (N.ph !== "last" || (SCENES.actors.toll && SCENES.actors.toll.steps.length)) return;
  // the last door, a low one. If you are with her she says it; if not, you hear it all the same
  if (d < 3.4) {
    N.stay = (N.stay || 0) + dt;
    if (N.stay > 0.6 && !N.said.forty) (folkNightSay(N, "forty", "Forty doors. I've tried it on every one of them.", 3.2), (N.t = 0));
    if (N.said.forty && N.t > 3.6 && !N.said.none) (folkNightSay(N, "none", "It fits none. It's from the inside. That's how low it sat.", 3.4), (N.t = 0));
    if (N.said.none && N.t > 2.4 && N.offer === undefined) folkNightOffer(N);
    if (N.offer === "done" && N.t > 1.2) {
      N.ph = "talk";
      if (mine) folkNightDown(N, "");
      p.face = Math.atan2(BODY.z - p.z, BODY.x - p.x);
      personLook(p, "you");
      talkOpen(p, folkNightTalk(p), () => folkNightEnd(p));
    }
  } else if (N.t > (N.said.forty ? 14 : 20) && !N.act) {
    // alone she strikes the fork: it goes through the whole yard, and your own neck says it back
    N.ph = "talk";
    folkNightStrike(p);
    worldAfter(3.6, () => FOLKG.night === N && (hudTell("One small note, from her gallery. Your ring has said it after her.", 4.5), folkNightEnd(p)));
  }
}
// she holds it out to you, handle first. Lay it to the door yourself: it is a hand's width too small for all of them
function folkNightOffer(N) {
  const at = () => [FOLK_LAST[0] + 0.24, 0.95, 33.7], h = () => folkItem("handle"); // prettier-ignore
  N.offer = "out";
  folkSay("toll", "Go on. You do it. Perhaps it's my hand.", 3);
  N.act = stageAct({ say: "Lay it to the door, and turn", at, near: 1.75, secs: 1.8, most: 12,
    tick: (k, on) => {
      if (on && !N.mine) ((N.mine = true), handTouch(1, { at, n: [0, 0, -1], along: [-1, 0.3, 0], form: "grip" }, 0.3), folkRun("toll", [["rest", 1, 0.6]]), (h().show = true), sfx("rattle", at(), 0.4));
      if (N.mine) { const i = h(); if (i.by) (i.by.arms[i.arm].holding = null); itemSet(i, [FOLK_LAST[0] + 0.14, 0.95, 33.8], 0); vset(i.F.y, 0, Math.sin(k * 0.7), -Math.cos(k * 0.7)), vset(i.F.z, 0, Math.cos(k * 0.7), Math.sin(k * 0.7)), vcross(i.F.x, i.F.y, i.F.z); } // prettier-ignore
    },
    done: ok => {
      N.act = null;
      N.offer = "done";
      N.t = 0;
      handFree(1);
      if (FOLKG.night !== N) return;
      if (ok) (sfx("ironBack", at(), 0.6), factSet("folk.nightTried"));
      folkSay("toll", ok ? "No. ...No, it's not my hand." : "No. Better not.", 2.4);
      folkRun("toll", [["take", 1, "folk.handle"], ["hold", 1, [-0.05, 0.1, 0.3], [0.1, 0.6, 0.7], [0, 0.7, -0.6], 0.5, 0.45]]);
      h().show = true;
    },
  }); // prettier-ignore
}
// where your fist is with her lamp in it
const FOLK_FIST = [0, 0, 0];
const folkNightFist = () => { const c = Math.cos(BODY.yaw), s = Math.sin(BODY.yaw), e = BODY.see; return vset(FOLK_FIST, e.x + c * 0.46 + s * 0.26, e.y + 1.36 - 0.5 * BODY.low, e.z + s * 0.46 - c * 0.26); }; // prettier-ignore
// her lamp is where somebody has it: at her side, in your fist, or on the floor
function folkNightCarry(N, p, dt) {
  const i = folkItem("lantern");
  if (!i.show) return;
  let yaw = p.yaw;
  if (N.lamp === "you") { const f = folkNightFist(); vset(N.at, f[0], f[1] - 0.225, f[2]); yaw = BODY.yaw; if (typeof GUN === "object") GUN.away = 0.2; } // prettier-ignore
  else if (N.lamp === "her") {
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw), low = p.crouch || 0, w = N.act && N.ph === "doors" ? [p.x + c * 0.44 + s * 0.09, 0.93, p.z + s * 0.44 - c * 0.09] : [p.x + c * 0.2 + s * 0.29, 0.62 * (1 - low) + 0.02 * low, p.z + s * 0.2 - c * 0.29], k = Math.min(1, dt * 14); // prettier-ignore
    for (let j = 0; j < 3; j++) N.at[j] += (w[j] - N.at[j]) * (len3(N.at[0] - w[0], N.at[1] - w[1], N.at[2] - w[2]) > 1 ? 1 : k);
  }
  itemSet(i, N.at, yaw);
  i.show = true;
  folkNightLend(N.at[0]);
  const l = FOLKG.lent && FOLKG.lent.l;
  // (the light sits a little behind the lamp when it is in your fist, so that the door frames don't shut it off)
  if (l) (vset(l.at, N.at[0], N.at[1] + 0.32, N.at[2] - (N.lamp === "you" ? 0.45 : 0.05)), N.lamp === "floor" ? vset(l.dir, 0, 1, 0) : vset(l.dir, 0, 0.35, 0.94), l.was && l.was.set && l.was.set(l.at), (l.power = N.act && N.lamp === "her" ? 2.5 : 5), (l.on = 1));
}
// you put it down, or walk away from her with it: it stands on the floor
function folkNightDown(N, words) {
  handFree(-1);
  N.lamp = "floor";
  const x = clamp(BODY.x, 27, 55.5), z = clamp(BODY.z, 23.5, 33.1), c = Math.cos(BODY.yaw), s = Math.sin(BODY.yaw); // prettier-ignore
  vset(N.at, clamp(x + c * 0.5 + s * 0.25, 27, 56), 0, clamp(z + s * 0.5 - c * 0.25, 23.2, 33.4));
  sfx("clank", N.at, 0.4);
  if (words) hudTell(words, 2.6);
}
// it is said, or you have gone. She stays where she is; the morning comes when you leave her there
function folkNightEnd(p) {
  const N = FOLKG.night;
  if (typeof ringLearn === "function") ringLearn("note");
  else factSet("ring.weak.note");
  if (!fact("folk.night")) factSet("folk.night", "left");
  if (!N) return;
  Object.assign(N, { ph: "after", t: 0 });
  p.look_ = null;
  p.face = Math.PI / 2;
  score("none", 6);
}
function folkNightOver(whole) {
  const N = FOLKG.night, p = folkWho("toll"); // prettier-ignore
  if (!N) return;
  if (N.act && STAGE.act === N.act) stageActStop();
  FOLKG.night = null;
  handFree(-1);
  folkItem("handle").show = false;
  folkNightLamp(false);
  folkNail(false);
  if (p) ((p.crouchWant = 0), folkFree("toll"));
  if (!whole) return;
  hudTell("She is still sitting there when the lamps come up.", 4);
  if (typeof gatherHour === "function") gatherHour(7, false);
}
// (the one on the nail over her desk is gone while she has it in her hand)
// her hand lamp. 96 lamps is all there is, and a lamp lights only the floor cells it was near when the place was made: so the frost light behind the panes
// nearest to her is lent for it, and the next one when she is further along the wall
function folkNightLamp(on) {
  folkItem("lantern").show = on;
  folkNightLend(on ? 50 : null);
}
function folkNightLend(x) {
  const all = (PLACE.L || {}).frost || [], T = FOLKG.lent, l = x === null ? null : all[x > 43.5 ? 2 : x > 34.5 ? 1 : 0]; // prettier-ignore
  if (T && T.l === l) return;
  if (T) Object.assign(T.l, T.was);
  FOLKG.lent = null;
  if (!l) return;
  FOLKG.lent = { l, was: { at: l.at, dir: l.dir, c: l.c, power: l.power, reach: l.reach, cone: l.cone, fill: l.fill, burn: l.burn, on: l.on } };
  Object.assign(l, { at: [50, 0.9, 24], dir: [0, 0.35, 0.94], c: [1, 0.62, 0.3], power: 8, reach: 7, cone: 178, fill: 0.5, burn: [1, 0.5, 0.17] });
}
const folkNail = gone => { const m = PLACE.movers.find(q => q.name === "firsthandle"); if (m) m.hidden = gone; }; // prettier-ignore
// she strikes it. Your neck answers, and one after another so do the bells
function folkNightStrike(p) {
  folkRun("toll", [["hold", 0, [0.1, 0.06, 0.36], [-0.3, 0.5, 0.8], [0, 0, -1], 0.35, 0.5], ["call", () => sfx("folkfork", p.pos, 1.6)], ["hold", 0, [0.16, 0.12, 0.3], [-0.3, 0.6, 0.7], [0, 0, -1], 0.5, 0.3]]);
  worldAfter(1.7, () => { if (typeof ringTone === "function") ringTone(0.9); stageShake(0.06, 0.8); });
  FOLK_JOBS.ammet.bells().slice(0, 7).forEach((b, i) => worldAfter(2.5 + i * 0.32, () => { (b.swing = 0.07), sfx("folkbell", b.at, (i % 6) / 10 + 0.01); }));
}
function folkNightTalk(p) {
  const ask = [
    folkOnce("night.cut", "Who cut her from the feed?", "cut"),
    folkOnce("night.came", "You came for me", "came", () => folkToll(1)),
    folkOnce("night.ring", "And then you put a ring on me", "ring"),
    folkOnce("night.choir", "We sang when the lamps went. What did you sing?", "sang", () => folkToll(1), folkFrom("choir", "Child of the choir")),
    folkOnce("night.fallen", "Nobody came for my house either", "house", () => folkToll(1), folkFrom("fallen", "Fallen house")),
    ["What does it sound like?", "strike"],
  ];
  return folkTree(["She was called the Tessen. Forty-one of us. First the lamps went, then the heat.", "They said: somebody will come, and somebody should be at the door to let them in. I was the smallest. I used the least air. So that was my work. I held this."], [["For how long?", "long"]], {
    long: { say: ["Eleven weeks.", "It went quiet from the back of the ship forward. I didn't look round. I had a job.", "And somebody came. A breaking gang. They'd been told she was empty. They came in through the wall.", "Nobody ever used the door."], opts: ask },
    cut: { say: ["I've got her last page. It says: received and understood. That's us. That's what we sent back.", "What it was we'd understood, I never found. There's no page for them. There never is."], opts: ask },
    came: { say: ["Yes. ...Yes, I did, didn't I?", "Through the wall as well, now I think of it."], opts: ask },
    ring: { say: ["I know what I did. I was afraid you'd go.", "That's not a reason. I'm not giving it you as a reason. It's only what happened."], opts: ask },
    sang: { say: ["A thing for washing floors. Lisk does it. She doesn't know I know the words."], opts: ask },
    house: { say: ["No. You don't look like somebody anybody came for.", "It's in how you stand near doors. I saw it the first day."], opts: ask },
    strike: { say: ["Like this.", "...", "That was you. That came from your neck."], run: () => folkNightStrike(p), opts: [["It's the note they all listen for. It always was", "told"], ["Only tonight. It's a small ring, it hums at anything", "kept"]] }, // prettier-ignore
    told: { say: ["I hummed it to her. To Ammet. I said, cut it to that, it's a sound I can always pick out.", "Nine necks. I've hung that door round nine necks.", "Go to bed. Please. I'd like to be here by myself for a bit. I'm used to it."], end: true, run: () => factSet("folk.night", "told") }, // prettier-ignore
    kept: { say: ["You're a kind liar. It's a poor thing to be good at.", "Go to bed, runner. You've got my list in the morning, and I've got forty doors."], end: true, run: () => factSet("folk.night", "kept") },
  });
}
// ---------- what they say to each other ----------
// Small scenes you may overhear in the mess, the rack and the boiler room. at: the room; when(): may it come; who: all of them must be there;
// beats: [who, words, what the hands do] · ["-", seconds] · ["do", fn]. hush: what is said when you walk up to them (left out: they go on)
const folkRing = id => folkWho(id) && [folkWho(id).x, folkWho(id).z];
const FOLK_SCENES = [
  { id: "bowl", at: "mess", who: ["nell", "oru", "quill"], when: () => !fact("folk.told.dace"), hush: ["nell", "...and that's why you never wash a pan with sand."], beats: [
    ["nell", "One more, then I'm rid of the pot. Who's got a bit left?", "point"], ["do", () => folkPass("nell")], ["oru", "I had two spoons more than I needed. Here.", "open"], ["do", () => folkPass("oru")],
    ["quill", "You can have the lump. I was saving the lump.", "open"], ["do", () => folkPass("quill")], ["nell", "Look at that. That's nearly a supper.", "holdR"], ["-", 1.2], ["oru", "Hadek's counted the bowls again.", "chin"], ["nell", "Let him. He can count. He can't add.", "flat"], ["do", () => folkPass(null)]] },
  { id: "first", at: "mess", who: ["lisk", "jory", "quill"], beats: [
    ["quill", "First thing. The very first thing. When you walk out of here.", "point"], ["lisk", "Be hoarse. Shout at somebody in a market till I can't speak.", "open"], ["quill", "I'd buy something, and not write down what it is.", "chin"], ["quill", "Jory?", "open"], ["-", 2.4], ["jory", "Stairs.", "flat"],
    ["quill", "Stairs?", "open"], ["jory", "Mine. Up. Late.", "heart"], ["-", 1.8], ["lisk", "That's better than ours.", "neck"]] },
  { id: "sorry", at: "mess", who: ["ammet", "jory"], beats: [
    ["ammet", "Is it rubbing on the left again?", "point"], ["jory", "No.", "neck"], ["ammet", "You've a red place there as wide as my thumb.", "open"], ["jory", "...Some.", "low"], ["ammet", "I've brought felt. It's the inside of a boot. It's clean, mostly.", "both"], ["-", 2], ["ammet", "You could hit me again, you know. If it'd help.", "low"], ["jory", "Did that. Didn't.", "flat"]] },
  { id: "weigh", at: "mess", who: ["hadek", "nell"], when: () => folkHadek() !== "yours", hush: ["hadek", "Plates. Then back to work."], beats: [
    ["hadek", "You drew nine and washed ten.", "point"], ["nell", "I dropped one, and washed it twice.", "flat"], ["hadek", "That's what you said last week.", "neck"], ["nell", "I dropped it last week as well. It's a slippery one.", "holdR"], ["-", 1.6], ["hadek", "Is he... is it a good soup, this one?", "low"], ["nell", "It's all right. It wants salt.", "open"], ["hadek", "I might have some salt.", "low"]] },
  { id: "found", at: "mess", who: ["nell", "hadek"], when: () => !!fact("folk.told.dace"), beats: [
    ["hadek", "Is that his?", "point"], ["nell", "That's his.", "holdR"], ["hadek", "It's not very full.", "low"], ["nell", "It's as full as yours.", "open"], ["-", 1.4], ["hadek", "Then put some of mine in it. I'll say I was careless.", "flat"]] },
  { id: "steps", at: "rack", who: ["oru", "quill"], when: () => folkStage() >= 0, beats: [
    ["oru", "Forty-one thousand, two hundred and nine.", "both"], ["quill", "Is that good?", "open"], ["oru", "It's not good or bad. It's how many.", "flat"], ["quill", "What do you do when you get to the end?", "chin"], ["-", 1.6], ["oru", "Child, I've been hoping you'd tell me.", "low"]] },
  { id: "read", at: "rack", who: ["quill", "lisk", "ammet"], hush: ["lisk", "Mm, mm. Mm."], beats: [
    ["quill", "Today I did a kettle. I wrote: kettle. From a kitchen. Somebody wrapped the handle in blue wool.", "holdR"], ["lisk", "Mm. Go on. I've got you.", "neck"], ["quill", "She said leave out the wool, it isn't information. I left it in.", "open"], ["ammet", "Good.", "low"], ["quill", "It's very small. I wrote it on the back.", "holdR"], ["ammet", "Read me the one about the shoes again.", "both"], ["-", 1], ["quill", "Shoes. A pair. One mended by somebody who loved them, and one mended by somebody else.", "heart"]] },
  { id: "form", at: "rack", who: ["sethe", "oru"], when: folkSetheHere, beats: [
    ["sethe", "You're the one who counted that woman's steps.", "point"], ["oru", "Yes.", "low"], ["sethe", "I stood at a gate for eleven years and wrote down who went through. I never once asked what it was for.", "neck"], ["-", 1.6], ["oru", "Did you ever get one wrong?", "open"], ["sethe", "No.", "flat"], ["oru", "No. Nor me. That's what I can't get over.", "both"]] },
  { id: "wind", at: "rack", who: ["lisk", "nell"], when: () => fact("lung.folk") === "out", beats: [
    ["nell", "The little one asked me what we do wrong, that we've got these on.", "neck"], ["lisk", "What did you say?", "open"], ["nell", "I said we were all very hard to find, once.", "low"], ["-", 1.6], ["lisk", "I'm going to steal that.", "heart"], ["nell", "You can have it. It didn't work. She said: but now she's found you.", "flat"]] },
  { id: "lungs", at: "still", who: ["ammet", "oru"], when: () => ["took"].includes(fact("lung.end")) && ["lost", "thin"].includes(fact("lung.folk")), hush: ["ammet", "It's nothing. Go to bed."], beats: [
    ["oru", "It used to go every twenty seconds. The breathing one. I'd set my knots by it.", "both"], ["ammet", "And now?", "open"], ["oru", "Now it doesn't.", "flat"], ["-", 1.8], ["ammet", "Did the new one say if there was anybody in her?", "neck"], ["oru", "The new one didn't say. The new one said nothing, very clearly.", "low"]] },
  { id: "four", at: "rack", who: ["hadek", "jory"], when: () => folkStage() >= 2, beats: [
    ["hadek", "She's giving me number four. Next to the hatch. It's got a little shelf.", "point"], ["-", 1.4], ["jory", "What'll you put on it?", "open"], ["-", 2.6], ["hadek", "I haven't got anything.", "low"], ["jory", "(He takes off his neckcloth, folds it, and gives it to him.)", "open"], ["hadek", "...That's a good cloth.", "holdR"]] },
  { id: "last", at: "mess", who: ["nell", "ammet", "lisk", "oru"], when: () => folkStage() === 3, beats: [
    ["nell", "It's got salt in. All the salt. Say something.", "point"], ["-", 1.6], ["oru", "It's wet in my eyes. Is that the salt?", "neck"], ["lisk", "If it goes well, who washes up?", "open"], ["ammet", "Whoever's left.", "low"], ["-", 1.8], ["nell", "Don't you leave that in the pan, then. Any of you.", "flat"], ["lisk", "No, Nell.", "heart"]] },
  { id: "tap", at: "still", who: ["ammet", "oru"], when: () => folkStage() >= 1, hush: ["oru", "It's only the new one. Go on."], beats: [
    ["ammet", "She came to look at my hands again.", "both"], ["oru", "And?", "open"], ["ammet", "She'd brought me grease for them. Good grease. In a little tin.", "low"], ["-", 1.8], ["oru", "That's bad. It's worse when it's a little tin.", "neck"]] },
]; // prettier-ignore
// the second bowl goes from hand to hand (null: it is set aside)
function folkPass(id) {
  const it = folkItem("supper"), p = id && folkWho(id); // prettier-ignore
  if (it.by) it.by.arms[it.arm].holding = null;
  if (!p) return ((it.show = false), (it.by = null));
  if (!it.show) itemSet(it, [p.x + Math.cos(p.yaw) * 0.35, 1.0, p.z + Math.sin(p.yaw) * 0.35], 0);
  itemTake(it, p, 0);
  folkRun(id, [["hold", 0, [0.1, 0.12, 0.3], [-0.3, 0, 1], [0, 1, 0], 0.5, 0.2]]);
}
// where somebody is: "mess", "rack", "still" or ""
const FOLK_ROOMS = { mess: [20.5, -35, 37.6, -22.5], rack: [38, -35, 56.5, -22.5], still: [57, -35, 67, -22.5] };
const folkIn = (x, z) => Object.keys(FOLK_ROOMS).find(k => { const b = FOLK_ROOMS[k]; return x > b[0] && z > b[1] && x < b[2] && z < b[3]; }) || ""; // prettier-ignore
// where they are in the rack when a scene needs them there: put there while you can't see it, given back when you don't come
const FOLK_RACKS = [{ x: 44.6, z: -28.0, h: 0.48, yaw: -Math.PI / 2 }, [45.5, -29.9, 2.0], [43.6, -30.1, 1.1]];
function folkStageRack() {
  if (FOLKG.staged || !folkYard("lisk") || !["night", "eve"].includes(GATHER.phase) || folkIn(BODY.x, BODY.z) || len2(BODY.x - 47, BODY.z + 21) > 9) return;
  const s = FOLK_SCENES.find(q => q.at === "rack" && !fact("folk.heard." + q.id) && (!q.when || q.when()) && q.who.every(id => { const p = folkWho(id); return p && !GATHER.folk[id].mine && (p.hidden || len2(p.x - BODY.x, p.z - BODY.z) > 9 || folkIn(p.x, p.z) === "rack"); }));
  if (!s || (PLACE.doors && PLACE.doors.rack && PLACE.doors.rack.open > 0.02)) return;
  FOLKG.staged = s;
  s.who.forEach((id, i) => {
    const p = gatherTake(id), at = FOLK_RACKS[i]; // prettier-ignore
    ((p.sitting = false), (p.sit = 0));
    if (at.h) (personPlace(p, at.x, at.z + 0.3, at.yaw), personSeated(p, at));
    else personPlace(p, ...at);
  });
  FOLKG.sceneWait = 2;
}
function folkUnstage() {
  const s = FOLKG.staged;
  FOLKG.staged = null;
  if (s && !FOLKG.scene) for (const id of s.who) gatherBack(id, true);
}
const folkMay = s => !fact("folk.heard." + s.id) && (!s.when || s.when()) && s.who.every(id => { const p = folkWho(id); return p && !p.hidden && !p.path && folkIn(p.x, p.z) === s.at; }); // prettier-ignore
function folkScenePlay(id) {
  const s = FOLK_SCENES.find(q => q.id === id);
  if (!s || FOLKG.scene) return false;
  FOLKG.scene = { ...s, i: -1, t: 0, wait: 0.6, near: false };
  s.who.forEach(folkHold);
  if (FOLKG.staged === s) for (const id of s.who) if (FOLKG.kept[id]) FOLKG.kept[id].moved = true;
  return true;
}
function folkSceneStop(how) {
  const s = FOLKG.scene;
  if (!s) return;
  FOLKG.scene = null;
  FOLKG.sceneWait = 26 + Math.random() * 16;
  if (how === "done") (factSet("folk.heard." + s.id), FOLKG.heard++);
  if (s.beats.some(b => b[0] === "do")) folkPass(null);
  for (const id of s.who) { const p = folkWho(id); if (p) ((p.look_ = null), folkFree(id)); } // prettier-ignore
}
function folkSceneTick(dt) {
  const s = FOLKG.scene;
  if (!s) {
    if (TALK.on || FOLKG.job || FOLKG.night || QUEST.step === "breakout" || (FOLKG.sceneWait -= dt) > 0) return;
    const room = folkIn(BODY.x, BODY.z);
    FOLKG.sceneWait = 2.5;
    if (FOLKG.staged) {
      if (room === "rack") return void (folkScenePlay(FOLKG.staged.id) && (FOLKG.staged = null));
      return void (len2(BODY.x - 47, BODY.z + 21) > 16 && folkUnstage());
    }
    folkStageRack();
    if (FOLKG.staged) return;
    const next = FOLK_SCENES.find(q => (q.at === room || (room === "rack" && q.at === "mess") || (room === "mess" && q.at === "rack")) && folkMay(q));
    if (next) folkScenePlay(next.id);
    return;
  }
  if (TALK.on || stageHolds() || FOLKG.job) return folkSceneStop();
  if (s.hush && !s.near && s.i > 0 && folkWith(s.hush[0]) < 2 && s.who.some(id => folkNear(id, 1.5))) {
    s.near = true;
    say(folkWho(s.hush[0]), s.hush[1], 2.4);
    for (const id of s.who) personLook(folkWho(id), "you");
    return folkSceneStop();
  }
  if ((s.wait -= dt) > 0) return;
  const b = s.beats[++s.i];
  if (!b) return folkSceneStop("done");
  if (b[0] === "-") return void (s.wait = b[1]);
  if (b[0] === "do") return b[1](), void (s.wait = 0.9);
  const p = folkWho(b[0]);
  if (!p) return folkSceneStop();
  for (const id of s.who) if (id !== b[0]) personLook(folkWho(id), p.head);
  const to = folkWho(s.who.find(id => id !== b[0])); // prettier-ignore
  personLook(p, to ? to.head : null);
  if (b[2] && FOLK_POSE[b[2]] && !(p.arms[1].holding && !p.arms[1].holding.name.startsWith("folk."))) folkRun(b[0], [FOLK_POSE[b[2]], ["wait", 1.2], FOLK_POSE.low]);
  s.wait = Math.max(1.5, (say(p, b[1], 2.2) || 0) + 0.7, 0.9 + b[1].length * 0.045);
}

// ---------- hung in ----------
function folkTick(dt) {
  if (!PLACE || PLACE.id !== "gather") {
    if (FOLKG.job) (factSet("folk.job." + FOLKG.job, "asked"), (FOLKG.job = null), hudLine(FOLKG.was || ""));
    if (FOLKG.night) (handFree(-1), (FOLKG.night = null));
    FOLKG.scene = FOLKG.place = null;
    return;
  }
  if (!PEOPLE.length && SCENES.place !== PLACE) return;
  folkDress();
  if ((FOLKG.usesT = (FOLKG.usesT || 0) - dt) < 0) ((FOLKG.usesT = 1.5), folkUses());
  for (const id in FOLK_TALKS) if (FOLK_HABITS[id] && TALK.on && TALK.person && TALK.person.id === id && TALK.on.nodes[TALK.id] && FOLKG.node !== TALK.node) ((FOLKG.node = TALK.node), !TALK.on.nodes.strike && folkHabit(id)); // prettier-ignore
  if (FOLKG.talked && (!TALK.on || TALK.person.id !== FOLKG.talked)) (FOLKG.night && FOLKG.talked === "toll" ? 0 : folkFree(FOLKG.talked), (FOLKG.talked = null));
  if (TALK.on && TALK.person && FOLK_HABITS[TALK.person.id] && !FOLKG.job && !(FOLKG.night && TALK.person.id === "toll")) FOLKG.talked = TALK.person.id;
  if (FOLKG.job && !stageHolds()) ((FOLKG.d.t += dt), !TALK.on && FOLK_JOBS[FOLKG.job].tick(dt, FOLKG.d));
  folkNightTick(dt);
  folkShow();
  folkSceneTick(dt);
}
{
  const world = worldTick;
  worldTick = dt => (world(dt), callSafe("folk", folkTick, dt));
}
// for who places them: a row for `people` of a place
function folkLook(id) {
  const f = FOLK[id];
  if (id !== "sethe" || !f) return f;
  return { ...f, look: { ...f.look, top: "jersey", suit: [0.33, 0.32, 0.34], patch: DYE.mud, scarf: undefined, hat: undefined, strap: undefined, goggles: undefined } };
}
const folkRow = (id, x, z, yaw, more = {}) => ({ id, ...folkLook(id), look: { ...folkLook(id).look }, x, z, yaw, ring: FOLK_RACK.includes(id), ...more });
function folkPut(id, x, z, yaw, more) {
  const d = folkRow(id, x, z, yaw, more), p = personMake(d); // prettier-ignore
  p.voice = d.voice;
  if (d.ring && typeof ringOnPerson === "function" && !p.ring) ringOnPerson(p);
  return p;
}
// E on one of them (Yard may use this row, or call folkTalk itself)
const folkUse = id => ({ who: id, at: () => { const p = folkWho(id); return p ? [p.pos[0], p.neck.p[1], p.pos[2]] : [0, -99, 0]; }, near: 2, name: () => (FOLK[id] || {}).name || "", say: () => (folkWho(id) && !folkWho(id).hidden ? folkSayUse(id) : ""), go: () => folkTalk(id) }); // prettier-ignore
if (!FOLK.sethe) FOLK.sethe = { voice: "woman", name: "Sethe", look: { h: 1.75, fat: -0.2, broad: 1.02, fem: true, skin: 3, hair: HAIR.dark, style: "short", chin: "strong", nose: "broken", top: "jersey", suit: [0.33, 0.32, 0.34], dark: DYE.ink, side: 1 } }; // prettier-ignore
FOLK.toll.voice = { of: "woman", f: 158, rate: 0.86, sing: 0.7, breath: 0.4, gravel: 0.12 }; // (the same in your ear: 79)
// they hear what you did with the night before the last one
{
  const plain = folkTollHello;
  folkTollHello = () => { const L = plain(); return folkStage() === 3 && fact("folk.night") === "told" ? [L[0], "I had Ammet in. I asked her if nine reeds could be cut to something else. She said yes, by morning. I said never mind, by morning they'll be off."] : L; }; // prettier-ignore
}
