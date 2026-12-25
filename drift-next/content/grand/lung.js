// ===== the Old Wind: the ship that still breathes. Made by hand; metres; you come in at the east end and go WEST. y 0 is every walkway people can fight on; G (6) the high one =====
//   car      x 150..152.5, z -1.3..1.3: the car on the line back to the Gather (gatherCar); its door in the west side. The crate with your own ship's air plant stands in the mouth
//   mouth    x 142..149.5, z -3..3, 2.8 high: the safe room where you learn the breath: rags, a bar, a plate to stand behind
//   throat   x 128..141.5, z -2..2: three clap doors that open only for the breath going in; niches between them
//   stair    x 120.5..127.5, z -12..2, 10 high: up to G; at its top a curtain of strips
//   hall     x 40..120, z -11..11, y -9..16.5: the two lungs. The cold one hangs on the east wall, the warm one on the west wall. In: the wind goes west. Out: east
//            north, high: x 103.7..120 (the first look). A stair down west along the wall. North walk y 0: x 40.5..104, a hole of 6.5 m at x 84..90.5; a gate at x 71 (opened from the west)
//            bridge x 77.2..78.8 to the south walk y 0: x 64..83. South, high: x 60..73. The sail car runs on a rail, high, from x 61 to 45; its landing x 40.2..43.6
//   pipes    x 82..93.5, z -21.5..-11.5: the other way round the hole: turn the breath into one pipe and it lifts a plate for you
//   camp     x 73..83, z 11.5..19: where the strippers sleep
//   shaft    x 65.5..71, z 11.5..16.5, 11 high: the breath going out carries you up it, y 0 to G
//   valve    x 24..39.5, z -11.2..11.2, 10.5 high: the clapper, which makes the breath; you come in high at the south, down a stair
//   warm     x 1..23.5, z -9..9, 5.2 high: where nineteen people live. Doors: "warm" from the valve, "wash" south
//   garden   x 5..21, z -20..-9.5: what grows. wash: x 7..17, z 9.5..15.5: steam (the ring hears nothing)
// What happens there: js/81-lung.js
const LUNGC = { rib: [0.4, 0.34, 0.29], old: [0.33, 0.25, 0.21], rust: [0.42, 0.24, 0.15], ochre: [0.56, 0.38, 0.17], bone: [0.5, 0.45, 0.36], hide: [0.3, 0.2, 0.15], plate: [0.24, 0.23, 0.27], dark: [0.13, 0.13, 0.17], red: [0.55, 0.17, 0.1], teal: [0.17, 0.29, 0.31], wine: [0.37, 0.15, 0.14], moss: [0.28, 0.35, 0.2], leaf: [0.24, 0.42, 0.18], brass: [0.6, 0.44, 0.2] }; // prettier-ignore
const LUNG_G = 6, LUNG_N = 14; // how high the high walks are; how many sides a lung has
const LUNG_BARS = []; // where you can hold on: { at: [x, y, z] the bar, stand: [x, z], y, yaw }, filled as the place is made

// ---------- who lives here, and who cuts here ----------
Object.assign(FOLK, {
  lungsefa: { voice: "old", name: "Sefa", look: { h: 1.62, fat: -0.4, broad: 0.94, fem: true, build: 0, skin: 4, hair: HAIR.white, style: "bun", chin: "round", nose: "broad", gaunt: 0.5, old: true, top: "apron", suit: [0.42, 0.34, 0.24], hide: [0.33, 0.21, 0.13], patch: DYE.rust, dark: DYE.mud, side: 1, pushed: true, tools: true, scarf: [0.55, 0.32, 0.14] } },
  lungdan: { voice: "young", name: "Dan", look: { h: 1.81, fat: -0.5, broad: 1, build: 0, skin: 13, hair: HAIR.black, style: "rows", chin: "strong", nose: "straight", top: "vest", suit: [0.5, 0.42, 0.3], under: [0.33, 0.2, 0.15], patch: DYE.teal, dark: DYE.umber, side: -1, pushed: true, wraps: true, strap: true } },
  lungmiri: { voice: "child", name: "Miri", look: { h: 1.27, fat: -0.4, broad: 0.86, build: 0, fem: true, skin: 3, hair: HAIR.dark, style: "curls", chin: "round", nose: "small", top: "wrap", suit: [0.55, 0.36, 0.17], patch: DYE.teal, under: DYE.bone, dark: DYE.mud, side: 1, marks: ["freckles"] } },
  lungikka: { voice: "woman", name: "Ikka", look: { h: 1.7, fat: 0.5, broad: 1.03, fem: true, skin: 2, hair: HAIR.red, style: "bun", chin: "round", nose: "broad", top: "apron", suit: [0.45, 0.24, 0.17], hide: [0.5, 0.44, 0.33], patch: DYE.sand, dark: DYE.mud, side: 1, pushed: true }, lines: ["Eat while it's going in. Going out it blows your soup in your lap.", "Nineteen bowls. I like that it's nineteen. It's the most we've been."] },
  lungbo: { voice: "deep", name: "Bo", look: { h: 1.84, fat: 0.1, broad: 1.12, build: 2, skin: 5, hair: HAIR.iron, style: "buzz", beard: "short", chin: "square", nose: "broad", top: "overall", suit: [0.26, 0.33, 0.22], patch: DYE.sand, dark: DYE.mud, side: 1, knees: true, pushed: true }, lines: ["They lean one way, then the other. A plant that never leans is a sick plant.", "Mind the small ones. That row is the winter."] },
  lungnahla: { voice: "tired", name: "Nahla", look: { h: 1.68, fat: -0.2, broad: 0.95, fem: true, skin: 12, hair: HAIR.brown, style: "ponytail", chin: "pointed", nose: "straight", top: "wrap", suit: [0.3, 0.2, 0.22], patch: DYE.sand, under: DYE.bone, dark: DYE.ink, side: -1 }, lines: ["She sleeps best on the out. On the in she listens.", "You came through the hall? With it blowing? Are you all right?"] },
  lungteo: { voice: "child", name: "Teo", look: { h: 1.12, fat: -0.3, broad: 0.84, build: 0, skin: 13, hair: HAIR.black, style: "short", chin: "round", nose: "small", top: "jersey", suit: [0.2, 0.34, 0.34], patch: DYE.rust, dark: DYE.mud, side: 1 }, lines: ["Where you're from, does the wind come from the other side?", "I can hold my breath a whole in and half the still."] },
  lungpell: { voice: "low", name: "Pell", look: { h: 1.72, fat: -0.8, broad: 0.92, build: 0, skin: 9, hair: HAIR.white, style: "monk", beard: "long", chin: "long", nose: "hooked", gaunt: 0.7, old: true, top: "coat", suit: [0.34, 0.27, 0.2], patch: DYE.wine || DYE.rust, dark: DYE.mud, side: -1 }, lines: ["I fell asleep on the in and woke on the in. That's old age.", "My brother went through the hall to look for the end of it. That was before Dan was born."] },
  lungrue: { voice: "woman", name: "Rue", look: { h: 1.66, fat: 0, broad: 0.96, fem: true, skin: 7, hair: HAIR.dark, style: "bun", chin: "round", nose: "straight", top: "vest", suit: [0.24, 0.3, 0.33], patch: DYE.sand, dark: DYE.mud, side: 1, pushed: true }, lines: ["Wash goes out on the in, comes back on the out. If it doesn't come back it was never yours.", "Four trousers and three pair of legs. Somebody's lying to me."] },
  lungabe: { voice: "tired", name: "Abe", look: { h: 1.75, fat: 0.7, broad: 1.08, build: 1, skin: 6, hair: HAIR.iron, style: "short", beard: "short", chin: "square", nose: "broad", top: "jersey", suit: [0.42, 0.28, 0.17], patch: DYE.teal, dark: DYE.mud, side: -1 }, lines: ["I mend the lamps' wheels. They wear on one side. The out is stronger, see.", "Is it true it's quiet, where you live? All the time?"] },
  lungoda: { voice: "old", name: "Oda", look: { h: 1.58, fat: 0.4, broad: 0.96, fem: true, skin: 5, hair: HAIR.white, style: "bob", chin: "round", nose: "broad", old: true, top: "wrap", suit: [0.46, 0.2, 0.15], patch: DYE.sand, under: DYE.bone, dark: DYE.mud, side: 1 }, lines: ["Sit, sit. There's a stool that only wobbles on the out.", "I've put my cup down eleven thousand times and never spilled."] },
  lungwim: { voice: "deep", name: "Wim", look: { h: 1.8, fat: 0.5, broad: 1.1, build: 2, skin: 3, hair: HAIR.red, style: "monk", beard: "long", chin: "square", nose: "broad", top: "overall", suit: [0.22, 0.31, 0.32], patch: DYE.rust, dark: DYE.mud, side: -1, pushed: true }, lines: ["Roots again. I like roots.", "You've got something on your neck. No? As you like."] },
  lungtass: { voice: "young", name: "Tass", look: { h: 1.72, fat: -0.4, broad: 0.95, fem: true, skin: 13, hair: HAIR.black, style: "locs", chin: "pointed", nose: "straight", top: "vest", suit: [0.5, 0.34, 0.15], under: [0.24, 0.3, 0.32], patch: DYE.plum, dark: DYE.umber, side: 1, wraps: true }, lines: ["Dan says he'd go and look. Dan says a lot when the table's laid.", "What do you eat, out there? Same as us?"] },
  lungkoro: { voice: "tired", name: "Koro", look: { h: 1.69, fat: -0.3, broad: 0.98, skin: 8, hair: HAIR.iron, style: "topknot", beard: "short", chin: "long", nose: "hooked", top: "jersey", suit: [0.36, 0.33, 0.27], patch: DYE.teal, dark: DYE.ink, side: 1, scarf: [0.42, 0.22, 0.16] }, lines: ["I had the night. Somebody has to listen to it.", "It skipped once, the year Tass was born. Nobody spoke for a day."] },
  lungfen: { voice: "young", name: "Fen", look: { h: 1.66, fat: -0.5, broad: 0.92, skin: 2, hair: HAIR.fair, style: "curls", chin: "round", nose: "small", top: "jersey", suit: [0.44, 0.38, 0.25], patch: DYE.rust, dark: DYE.slate, side: -1, marks: ["freckles"] }, lines: ["Is that a real gun? Don't show Teo.", "I'm next at the valve, after Sefa. I've got my own brush."] },
  lunghild: { voice: "woman", name: "Hild", look: { h: 1.75, fat: 0.2, broad: 1.04, build: 1, fem: true, skin: 6, hair: HAIR.dark, style: "bun", chin: "square", nose: "straight", top: "apron", suit: [0.25, 0.3, 0.24], hide: [0.4, 0.3, 0.2], patch: DYE.sand, dark: DYE.mud, side: -1, pushed: true }, lines: ["Fold on the still. Fold on the in and you fold it twice.", "These were a sail before they were trousers. They'll be a sail again."] },
  lungsol: { voice: "low", name: "Sol", look: { h: 1.77, fat: 0, broad: 1.02, build: 1, skin: 12, hair: HAIR.black, style: "swept", stubble: 0.7, chin: "strong", nose: "straight", top: "coat", suit: [0.29, 0.22, 0.18], patch: DYE.moss, dark: DYE.mud, side: 1 }, lines: ["There's people cutting in the hall. We hear it. We don't go and ask.", "Eat something. You're grey."] },
  lungjun: { voice: "woman", name: "Jun", look: { h: 1.63, fat: 0.1, broad: 0.95, fem: true, skin: 9, hair: HAIR.brown, style: "short", chin: "round", nose: "small", top: "wrap", suit: [0.2, 0.28, 0.26], patch: DYE.bone, under: DYE.sand, dark: DYE.umber, side: -1 }, lines: ["Mika! Shoes! ...She has them. They're on her hands.", "Mind the rug, it's my mother's coat."] },
  lungmika: { voice: "child", name: "Mika", look: { h: 1.04, fat: -0.2, broad: 0.84, fem: true, skin: 9, hair: HAIR.brown, style: "ponytail", chin: "round", nose: "small", top: "wrap", suit: [0.5, 0.2, 0.17], patch: DYE.sand, under: DYE.bone, dark: DYE.mud, side: 1 }, lines: ["I'm the wind. You're a rag. Go on. Hang.", "Teo says you're from a hole."] },
  lunglenn: { voice: "young", name: "Lenn", look: { h: 1.6, fat: -0.6, broad: 0.88, build: 0, skin: 10, hair: HAIR.fair, style: "short", chin: "pointed", nose: "small", top: "jersey", suit: [0.42, 0.34, 0.2], patch: DYE.rust, dark: DYE.ink, side: 1, marks: ["freckles"], pushed: true } },
  lungmardu: { voice: "low", name: "Mardu", look: { h: 1.79, fat: -0.1, broad: 1.1, build: 1, skin: 8, hair: HAIR.dark, style: "buzz", stubble: 1, chin: "strong", nose: "hooked", top: "coat", suit: [0.33, 0.25, 0.2], patch: DYE.rust, dark: DYE.ink, side: 1, marks: ["brow"] } },
}); // prettier-ignore

// ---------- pieces ----------
// a box given by its middle, its halves and its turn (a quaternion), for slanted things on a slanted ring
function lungSlant(m, mid, half, q, c, o) {
  const b = m.box(mid[0] - half[0], mid[1] - half[1], mid[2] - half[2], mid[0] + half[0], mid[1] + half[1], mid[2] + half[2], c, { solid: false, wear: 1, ...o }),
    ax = [0, 1, 2].map(i => quatPut(q, [0, 1, 2].map(k => (k === i ? half[i] : 0)))), out = [0, 1, 2].map(k => Math.abs(ax[0][k]) + Math.abs(ax[1][k]) + Math.abs(ax[2][k])); // prettier-ignore
  return Object.assign(b, { quat: q, lo: mid.map((v, i) => v - out[i]), hi: mid.map((v, i) => v + out[i]) });
}
// first round z by p, then round x by a (so its length lies on a cone round the x axis)
const lungTurn = (p, a) => { const [s, c, S, C] = [Math.sin(p / 2), Math.cos(p / 2), Math.sin(a / 2), Math.cos(a / 2)]; return [S * c, -S * s, C * s, C * c]; }; // prettier-ignore
// a ring of plates that lie on a cone round x: from (x0, r0) to (x1, r1), t thick
function lungCone(m, x0, r0, x1, r1, t, c, o = {}) {
  const l = Math.hypot(x1 - x0, r1 - r0), p = Math.atan2(r1 - r0, x1 - x0), r = (r0 + r1) / 2, n = o.n || LUNG_N; // prettier-ignore
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * 6.28319, w = Math.max(r0, r1) * Math.tan(Math.PI / n) * 1.03;
    lungSlant(m, [(x0 + x1) / 2, Math.cos(a) * r, Math.sin(a) * r], [l / 2, t / 2, w], lungTurn(p, a), typeof c === "function" ? c(i) : c, o);
  }
}
const LUNG_R = [7.7, 7.0, 6.3, 5.65, 5.05, 4.5, 4.0, 3.6, 3.3], LUNG_RW = [7.75, 7.65, 7.5, 7.35, 7.15, 6.95, 6.7, 6.45, 6.15]; // the rings of a lung, from the wall to its mouth
// one lung: skins that fold like a concertina (one mover, stretched), ribs (each its own), the mouth with its flaps. dir: which way it reaches out
function lungBellows(r, movers, name, x, dir, y, warm, near = 8, far = 16) {
  const L = { x, dir, y, warm, ribs: [], k: -1 }, quiet = { noShadow: true, solid: false }, faces = [], RR = warm ? LUNG_RW : LUNG_R; // prettier-ignore
  const skin = new Mover(name + "skin", r, [x, y, 0]);
  for (let i = 0; i < 8; i++) {
    const a = RR[i], b = RR[i + 1], low = (a + b) / 2 - 1.05, q = i * 13.7 + (warm ? 3 : 0); // prettier-ignore
    for (const [x0, r0, x1, r1, s] of [[i, a - 0.1, i + 0.5, low, 0], [i + 0.5, low, i + 1, b - 0.1, 1]])
      lungCone(skin, dir * x0, r0, dir * x1, r1, 0.07, j => {
        const h = hash(q + j * 2.3 + s * 7.1); // prettier-ignore
        if (warm) return [0.75 + 0.25 * h, 0.24 + 0.14 * h, 0.05 + 0.05 * h];
        return h < 0.14 ? LUNGC.rust : h < 0.24 ? LUNGC.bone.map(v => v * 0.6) : LUNGC.hide.map(v => v * (0.75 + 0.6 * h));
      }, warm ? { glow: 0.13 - i * 0.004 + s * 0.05, ...quiet, lampless: true } : { kind: "cloth", ...quiet }); // prettier-ignore
  }
  if (warm) { // (patches somebody sewed on: they stay dark when it glows)
    for (let i = 0; i < 64; i++) { const c = i % 8, a = hash(i * 3.1) * 6.283, b = RR[c] - 0.1, low = (RR[c] + RR[c + 1]) / 2 - 1.05, p = Math.atan2(low - b, 0.5), u = 0.25 + 0.5 * hash(i * 1.7), R = lerp(b, low, u) + 0.05; lungSlant(skin, [dir * (c + u * 0.5), Math.cos(a) * R, Math.sin(a) * R], [0.16, 0.02, 0.25 + 0.4 * hash(i)], lungTurn(dir * p, a), [0.2, 0.1, 0.07], { kind: "cloth", ...quiet }); } // prettier-ignore
    faces.push(...skin.list.filter(b => b.glow));
  }
  movers.push(skin);
  for (let i = 0; i <= 8; i++) {
    const m = new Mover(name + "rib" + i, r, [x, y, 0]), R = RR[i], w = 0.2 - i * 0.008; // prettier-ignore
    lungCone(m, -w, R + 0.02, w, R + 0.02, 0.34, j => (hash(i * 5 + j) < 0.2 ? LUNGC.rust : warm ? [0.2, 0.15, 0.13] : LUNGC.rib.map(v => v * (0.7 + 0.35 * hash(j * 3 + i)))), quiet);
    if (i < 8) for (let j = 0; j < LUNG_N; j += 2) { const a = (j / LUNG_N) * 6.283; lungSlant(m, [0, Math.cos(a) * (R + 0.2), Math.sin(a) * (R + 0.2)], [w + 0.07, 0.1, 0.16], lungTurn(0, a), 15, quiet); } // prettier-ignore
    if (i === 8) {
      // the mouth: a plate with a dark throat, and leaves that let the wind in
      if (warm) {
        // (the warm one's face is skin too, sewn between spokes: it lights up as it fills)
        lungCone(m, 0.03, 2.4, 0.3, 6.05, 0.05, j => [0.72 + 0.28 * hash(j * 2.7), 0.22 + 0.14 * hash(j * 1.9), 0.045 + 0.04 * hash(j)], { glow: 0.1 + 0.05 * 1, ...quiet, lampless: true }), faces.push(...m.list.filter(b => b.glow)); // prettier-ignore
        for (let j = 0; j < LUNG_N; j++) { const a = ((j + 0.0) / LUNG_N) * 6.283; lungSlant(m, [0.3, Math.cos(a) * 4.2, Math.sin(a) * 4.2], [0.09, 1.9, 0.09], lungTurn(0, a), [0.2, 0.15, 0.13], quiet); if (j % 3 === 1) lungSlant(m, [0.32, Math.cos(a + 0.2) * 4.6, Math.sin(a + 0.2) * 4.6], [0.06, 0.4 + 0.4 * hash(j), 0.35], lungTurn(0.07, a + 0.2 + hash(j)), [0.24, 0.12, 0.08], { ...quiet, kind: "cloth" }); } // prettier-ignore
        lungCone(m, 0.24, 4.3, 0.36, 4.3, 0.14, 15, quiet);
      }
      lungCone(m, -0.1, 2.5, 0.1, 2.5, warm ? 0.5 : 1.5, warm ? [0.22, 0.17, 0.15] : LUNGC.old, quiet), lungCone(m, 0.02, 1.62, dir * 0.24, 1.62, 0.24, LUNGC.ochre, quiet);
      m.box(-0.07, -1.6, -1.6, 0.0, 1.6, 1.6, [0.03, 0.025, 0.03], { ...quiet, wear: 0, rim: 0 });
      for (let j = 0; j < 7; j++) { const a = (j / 7) * 6.283; lungSlant(m, [dir * 0.1, Math.cos(a) * 2.5, Math.sin(a) * 2.5], [0.12, 0.72, 0.12], lungTurn(0, a), 15, quiet); } // prettier-ignore
    }
    L.ribs.push(m), movers.push(m);
  }
  // its leaves: slats that stand open while it draws
  L.leaves = [-1.05, -0.35, 0.35, 1.05].map((v, i) => { const m = new Mover(name + "leaf" + i, r, [x, y + v, 0]), w = i % 3 ? 1.5 : 1.15; m.box(-0.04, -0.33, -w, 0.04, 0.33, w, warm ? [0.32, 0.2, 0.13] : LUNGC.plate, { ...quiet, wear: 1 }), m.box(-0.06, -0.36, -w, 0.06, -0.28, w, 15, quiet); movers.push(m); return m; }); // prettier-ignore
  L.skin = skin;
  L.faces = faces;
  // stretch: 0 folded, 1 full. far: how far the mouth is from the wall then
  L.set = k => {
    if (Math.abs(k - L.k) < 0.0004 || L.gone) return;
    L.k = k;
    const s = lerp(near, far, k) / 8; // prettier-ignore
    skin.mat = skin.mat || matMove(x, y, 0);
    skin.mat[0] = s;
    L.ribs.forEach((m, i) => (m.at[0] = x + dir * s * i));
    L.front = x + dir * s * 8;
  };
  L.set(0);
  return L;
}
// a walk of worn plates along x, on beams, held to the wall by brackets. wall: -1 north, 1 south; m: a Mover or the room
function lungWalk(m, x0, x1, z0, z1, y, wall, ox = 0) {
  const o = { wear: 1, solid: m instanceof Room }, n = Math.max(1, Math.round((x1 - x0) / 1.33)), soft = { wear: 1, solid: false }; // prettier-ignore
  for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), h = hash(a * 1.3 + y); m.box(a - ox + 0.012, y - 0.05, z0, lerp(x0, x1, (i + 1) / n) - ox - 0.012, y, z1, [0.31, 0.27, 0.25].map(v => v * (0.8 + 0.4 * h)), { ...o, kind: "deck" }); } // prettier-ignore
  for (const z of [z0 + 0.06, z1 - 0.2]) m.box(x0 - ox, y - 0.3, z, x1 - ox, y - 0.05, z + 0.14, LUNGC.old, soft);
  for (let x = x0 + 1; x < x1; x += 2.66) { const z = wall < 0 ? z0 : z1, u = wall < 0 ? z1 - 0.3 : z0 + 0.3, l = Math.abs(u - z); m.box(x - ox - 0.07, y - 0.36, Math.min(z, u), x - ox + 0.07, y - 0.2, Math.max(z, u), 15, soft), m.box(x - ox - 0.06, y - 0.36 - l / 2 - 0.06, (z + u) / 2 - l * 0.72, x - ox + 0.06, y - 0.36 - l / 2 + 0.06, (z + u) / 2 + l * 0.72, LUNGC.rust, { ...soft, turn: [wall < 0 ? -0.78 : 0.78, 0, 0] }); } // prettier-ignore
}
// a rail with posts, on a Mover or a room
function lungRail(m, x0, x1, z, y, ox = 0) {
  const o = { wear: 1, solid: m instanceof Room }, n = Math.max(1, Math.round((x1 - x0) / 1.9)); // prettier-ignore
  for (let i = 0; i <= n; i++) { const x = lerp(x0 + 0.04, x1 - 0.04, i / n) - ox; m.box(x - 0.035, y - 0.1, z - 0.035, x + 0.035, y + 0.98, z + 0.035, [0.34, 0.29, 0.27], o); } // prettier-ignore
  m.box(x0 - ox, y + 0.95, z - 0.04, x1 - ox, y + 1.02, z + 0.04, LUNGC.ochre, o), m.box(x0 - ox, y + 0.47, z - 0.025, x1 - ox, y + 0.52, z + 0.025, [0.34, 0.29, 0.27], o);
}
// a bar in the wall that thousands of hands wore bright, with a rag on it: hold on here. side: which way the wall looks (wallFace)
function lungBar(put, u, y, stand, yaw) {
  const o = { wear: 1, solid: false }; // prettier-ignore
  for (const v of [-0.34, 0.34]) put(u - 0.05, y + 1.2 + v - 0.05, 0, u + 0.05, y + 1.2 + v + 0.05, 0.16, 15, o);
  put(u - 0.028, y + 0.8, 0.12, u + 0.028, y + 1.6, 0.18, LUNGC.brass, o);
  put(u - 0.05, y + 1.42, 0.09, u + 0.05, y + 1.5, 0.2, LUNGC.red, { kind: "cloth", solid: false }), put(u + 0.02, y + 1.1, 0.17, u + 0.05, y + 1.44, 0.19, LUNGC.red, { kind: "cloth", solid: false }), put(u - 0.05, y + 1.2, 0.17, u - 0.02, y + 1.44, 0.186, LUNGC.red.map(v => v * 0.8), { kind: "cloth", solid: false }); // prettier-ignore
  const n = put.side === "N" ? [0, 0, 1] : put.side === "S" ? [0, 0, -1] : put.side === "W" ? [1, 0, 0] : [-1, 0, 0], at = put.side === "N" || put.side === "S" ? [u, y + 1.24, put.line + n[2] * 0.18] : [put.line + n[0] * 0.18, y + 1.24, u]; // prettier-ignore
  LUNG_BARS.push({ at, n, y, stand: stand || [at[0] + n[0] * 0.42, at[2] + n[2] * 0.42], yaw });
}
// strips that hang from a rail and lie on the wind: one mover, turning round its rail. along z, from z0 to z1
function lungStrips(r, movers, x, y, z0, z1, l, seed, c = [LUNGC.wine, LUNGC.bone, LUNGC.ochre, LUNGC.teal, LUNGC.old]) {
  const m = new Mover("strips", r, [x, y, 0]), n = Math.round(Math.abs(z1 - z0) / 0.34); // prettier-ignore
  r.box(x - 0.03, y - 0.03, z0, x + 0.03, y + 0.03, z1, 15, { solid: false, wear: 1 });
  for (let i = 0; i < n; i++) {
    const z = lerp(z0, z1, (i + 0.3 + 0.4 * hash(seed + i)) / n), k = l * (0.55 + 0.45 * hash(seed * 1.7 + i)), w = 0.05 + 0.07 * hash(i + seed * 3), col = c[Math.floor(hash(seed + i * 4.1) * 0.999 * c.length)]; // prettier-ignore
    for (let j = 0; j < 3; j++) m.box(-0.008 + j * 0.05, (-k * (j + 1)) / 3, z - w * (1 - j * 0.2), 0.008 + j * 0.05, (-k * j) / 3, z + w * (1 - j * 0.2), col.map(v => v * (1 - j * 0.09)), { kind: "cloth", solid: false, noShadow: true }); // prettier-ignore
  }
  Object.assign(m, { strip: true, hang: 0, hv: 0, seed, x0: x, y0: y });
  movers.push(m);
  return m;
}
// a round thing: four boxes turned on each other (the lids a millimetre apart, so that none flickers)
function lungDisc(r, x, z, R, y0, y1, c, o = {}) {
  const n = R > 0.3 ? 4 : 2, h = R * Math.cos(Math.PI / 4 / n), w = R * Math.sin(Math.PI / 4 / n); // prettier-ignore
  for (let i = 0; i < n * 2; i++) r.box(x - h, y0, z - (n > 2 ? w * 1.02 : w * 1.02), x + h, y1 - 0.001 * i, z + w * 1.02, c, { ...o, solid: i % n ? false : o.solid, turn: [0, (i * Math.PI) / n / 2, 0] });
}
// a stair along x: its foot at (x0, y0), n steps of 0.25 going dir
function lungStair(r, x0, dir, z0, z1, y0, top) {
  const n = Math.round((top - y0) / 0.25), d = 0.305; // prettier-ignore
  for (let i = 0; i < n; i++) {
    const y = y0 + 0.25 * (i + 1), a = x0 + dir * i * d, b = a + dir * d, lo = Math.min(a, b), hi = Math.max(a, b); // prettier-ignore
    r.box(lo, y - 0.07, z0, hi, y - (i === n - 1 ? 0.004 : 0), z1, [0.33, 0.28, 0.26], { kind: "deck", wear: 1 });
    r.box(lo + 0.02, y - 0.32, z0 + 0.02, hi - 0.02, y - 0.07, z1 - 0.02, [0.17, 0.15, 0.16], { wear: 1 });
    for (const z of [z0 - 0.05, z1]) r.box(lo, y - 0.5, z, hi, y + 0.03, z + 0.05, LUNGC.old, { wear: 1 });
    if (i % 3 === 1) for (const z of [z0 - 0.045, z1 + 0.005]) r.box((lo + hi) / 2 - 0.02, y, z, (lo + hi) / 2 + 0.02, y + 0.95, z + 0.04, LUNGC.bone, { wear: 1 }); // prettier-ignore
  }
}
// a drum or a plate that lies loose. Round its own middle
function lungLoose(name, r, kind, at) {
  const m = new Mover(name, r, at), o = { wear: 1, solid: false }; // prettier-ignore
  if (kind === "drum") for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; lungSlant(m, [0, 0, 0], [0.1, 0.36, 0.44], [0, 0, Math.sin(a / 4), Math.cos(a / 4)], i % 2 ? LUNGC.rust : LUNGC.ochre.map(v => v * 0.7), o); } // prettier-ignore
  else m.box(-0.62, -0.035, -0.5, 0.62, 0.035, 0.5, LUNGC.plate.map(v => v * 1.5), { ...o, kind: "deck" }), m.box(-0.62, 0.035, -0.06, 0.62, 0.07, 0.06, LUNGC.rust, o);
  m.mat = matMove(...at);
  return m;
}
// a bunk place with a curtain, two high, by a wall along x (its back at z)
function lungHome(r, x, z, dir, seed) {
  const K = [LUNGC.wine, LUNGC.ochre, LUNGC.teal, LUNGC.bone]; // prettier-ignore
  for (const y of [0.4, 1.5]) {
    const z0 = Math.min(z, z + dir * 0.9), z1 = Math.max(z, z + dir * 0.9), c = K[Math.floor(hash(seed + y) * 3.99)]; // prettier-ignore
    r.box(x, y, z0, x + 2.1, y + 0.07, z1, LUNGC.old, { wear: 1 }), r.box(x + 0.05, y + 0.07, z0 + 0.05, x + 2.05, y + 0.18, z1 - 0.05, c.map(v => v * 0.8), { kind: "cloth", solid: false });
    r.box(x + 0.1, y + 0.18, z0 + 0.12, x + 0.5, y + 0.28, z1 - 0.15, LUNGC.bone, { kind: "cloth", solid: false }), r.box(x + 0.7, y + 0.18, z0 + 0.1, x + 1.95, y + 0.27, z1 - 0.1, K[Math.floor(hash(seed * 3 + y) * 3.99)], { kind: "cloth", solid: false, turn: [0, 0.05, 0] });
    if (hash(seed * 7 + y) > 0.3) bigCloth(r, 0, x + (hash(seed + y) > 0.5 ? 0.55 : 1.5), y + 1.0, z + dir * 0.95, 1.0, 0.86, K[Math.floor(hash(seed * 5 + y) * 3.99)], seed + y);
  }
  for (const u of [-0.05, 2.09]) r.box(x + u, 0, z + dir * 0.86 - 0.04, x + u + 0.07, 2.62, z + dir * 0.86 + 0.04, LUNGC.rib, { wear: 1 });
  r.box(x - 0.05, 2.56, z + dir * 0.86 - 0.05, x + 2.16, 2.64, z + dir * 0.86 + 0.05, LUNGC.rib, { wear: 1 });
}
// a tin with something green in it: a mover's worth of leaves is kept apart so that they can lean. Returns the leaves' boxes in m
function lungPlant(m, x, y, z, h, seed) {
  const n = 5 + Math.floor(hash(seed) * 4); // prettier-ignore
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + seed, l = h * (0.6 + 0.5 * hash(seed + i)), t = 0.25 + 0.5 * hash(seed * 2 + i), c = LUNGC.leaf.map(v => v * (0.7 + 0.7 * hash(seed + i * 3))); // prettier-ignore
    m.box(x - 0.012, y, z - 0.012, x + 0.012, y + l * 0.6, z + 0.012, c.map(v => v * 0.7), { kind: "cloth", solid: false, noShadow: i > 2, turn: [Math.cos(a) * t * 0.5, 0, Math.sin(a) * t * 0.5], pivot: [x, y, z] });
    m.box(x + Math.sin(a) * -l * 0.3 - 0.07, y + l * 0.5, z + Math.cos(a) * l * 0.3 - 0.05, x + Math.sin(a) * -l * 0.3 + 0.07, y + l * 0.53, z + Math.cos(a) * l * 0.3 + 0.05, c, { kind: "cloth", solid: false, noShadow: true, turn: [Math.cos(a) * t, a, Math.sin(a) * t] });
  }
}

// ---------- the place ----------
addPlaceSteps("lung", function* () {
  const C = LUNGC, G = LUNG_G, o = { wear: 1 }, soft = { wear: 1, solid: false }, movers = [], doors = {}, L = { strips: [], breath: [], loose: [], wash: [], plants: [] }, // prettier-ignore
    room = (n, b, a, more = {}) => Object.assign(new Room(n, b, a), more),
    cold = [0.085, 0.09, 0.115], warm = [0.27, 0.195, 0.145],
    hall = room("hall", [39.75, -11.25, 120.25, 11.25, -12, 18], [0.062, 0.062, 0.082], { haze: 0.0042, cell: 8, tall: 16 }),
    mouth = room("mouth", [141.75, -3.3, 149.98, 3.3, -1, 3.2], cold, { haze: 0.006 }),
    throat = room("throat", [127.75, -3.3, 141.75, 3.3, -1, 3.4], [0.12, 0.105, 0.115], { haze: 0.007 }),
    stair = room("stair", [120.25, -12.3, 127.75, 2.3, -1, 10.5], [0.075, 0.075, 0.095], { haze: 0.005, tall: 10 }),
    pipes = room("pipes", [81.7, -21.8, 93.8, -11.25, -1, 6.4], [0.085, 0.075, 0.08], { haze: 0.006, tall: 6 }),
    camp = room("camp", [72.7, 11.25, 83.3, 19.3, -1, 4], [0.12, 0.09, 0.08]),
    shaft = room("shaft", [65.2, 11.25, 71.3, 16.8, -1, 12], [0.075, 0.075, 0.09], { haze: 0.006, tall: 11 }),
    valve = room("valve", [23.75, -11.5, 39.75, 11.5, -1, 11], [0.105, 0.082, 0.075], { haze: 0.0045, cell: 6, tall: 10 }),
    home = room("home", [0.7, -9.25, 23.75, 9.25, -1, 5.6], warm, { haze: 0.0028, cell: 5, acoustic: "soft" }),
    garden = room("garden", [4.7, -20.3, 21.3, -9.25, -1, 4.2], [0.17, 0.17, 0.12], { haze: 0.004, acoustic: "soft" }),
    wash = room("wash", [6.7, 9.25, 17.3, 15.8, -1, 3.2], [0.2, 0.15, 0.125], { haze: 0.012 }),
    rooms = [hall, mouth, throat, stair, pipes, camp, shaft, valve, home, garden, wash],
    link = (a, b) => (a.sees.push(b), b.sees.push(a));
  LUNG_BARS.length = 0;
  L.hall = hall;
  link(mouth, throat), link(throat, stair), link(stair, hall), link(hall, pipes), link(hall, camp), link(hall, shaft), link(hall, valve), link(valve, home), link(home, garden), link(home, wash);
  const lampB = (l, amp = 1, base = 0.12, at = l.at[0]) => (L.breath.push({ l, amp, base, late: (at - 40) / 80 }), l); // a lamp that lives on the breath (late: when it gets there, 0 west..1 east)
  // the little wind wheel by a lamp that says why it burns up and down
  const wheel = (put, u, v) => { const m = new Mover("wheel", put.room, [0, 0, 0]), at = put.side === "N" || put.side === "S" ? [u, v, put.line + (put.side === "N" ? 0.2 : -0.2)] : [put.line + (put.side === "W" ? 0.2 : -0.2), v, u]; put(u - 0.03, v - 0.03, 0, u + 0.03, v + 0.03, 0.18, 15, soft); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; m.box(-0.045 + Math.cos(a) * 0.12, -0.045 + Math.sin(a) * 0.12, -0.01, 0.045 + Math.cos(a) * 0.12, 0.045 + Math.sin(a) * 0.12, 0.01, C.bone, { solid: false, wear: 1, noShadow: true, turn: [0, 0, a + 0.4] }); } m.at = at; (L.wheels ||= []).push(m), Object.assign(m, { wheel: true,  flat: put.side === "W" || put.side === "E" }); movers.push(m); return m; }; // prettier-ignore

  // ---- the mouth: the safe room ----
  {
    const r = mouth, h = 2.8, W = { c: [0.33, 0.3, 0.3], worn: 0.35, mix: 0.25 }; // prettier-ignore
    deckAndRoof(r, 142, -3, 149.5, 3, h, { plate: 1.25, worn: 1, c: [0.28, 0.26, 0.27], roof: [0.15, 0.14, 0.17], hang: [[144, 2]] });
    yield;
    const n = hullWall(r, "N", -3, 142, 149.5, h, [], { ...W, plain: [[142, 149.5]] }), s = hullWall(r, "S", 3, 142, 149.5, h, [], W); // prettier-ignore
    yield;
    const w = hullWall(r, "W", 142, -3, 3, h, [[-0.9, 0.9, 2.2]], { ...W, top: 2.24 }), e = hullWall(r, "E", 149.5, -3, 3, h, [[-0.7, 0.7, 2.1]], { ...W, top: 2.21 }); // prettier-ignore
    raidArch(r, 1, 141.75, -0.9, 0.9, 2.2);
    for (const z of [-0.78, 0.78]) r.box(149.45, 0, z - 0.08, 150, 2.2, z + 0.08, 15, o);
    r.box(149.45, 2.1, -0.86, 150, 2.24, 0.86, C.ochre, { ...o, kind: "hazard" }), r.box(149.45, -0.3, -0.7, 150.05, 0.002, 0.7, 15, { ...o, kind: "deck" });
    // a plate on edge, bolted to the floor: worn smooth on its east side by backs
    r.box(145.2, 0, 1.0, 145.34, 1.5, 2.96, C.plate.map(v => v * 1.3), o), r.box(145.14, 1.44, 1.0, 145.4, 1.54, 2.96, 15, o), r.box(145.0, 0, 1.1, 145.2, 0.12, 1.4, 15, soft), r.box(145.34, 0.5, 1.6, 145.352, 1.3, 2.5, [0.46, 0.42, 0.4], soft);
    lungBar(n, 146.6, 0), lungBar(n, 143.5, 0);
    for (const [x, a, b, l] of [[148.6, -2.6, 2.6, 0.9], [144.4, -2.4, 0.4, 0.8], [142.5, -1.6, 1.6, 1.0]]) L.strips.push(lungStrips(r, movers, x, h - 0.2, a, b, l, x));
    // strokes in the wall: somebody counted breaths here
    for (let i = 0; i < 34; i++) s(143 + i * 0.075 + Math.floor(i / 5) * 0.07, 1.36, 0.046, 143.02 + i * 0.075 + Math.floor(i / 5) * 0.07, 1.62 + 0.04 * hash(i), 0.05, [0.72, 0.68, 0.6], SOFT);
    raidCrate(r, 147.6, 2.0, 1.1, 0.85, 0.7, C.old), pipeRun(r, [[142, 2.5, -2.7], [149.5, 2.5, -2.7]], 0.11, C.teal, { joints: 2.1 });
    puddle(r, 147.8, -1.6, 1.1, 0.7), footDirt(r, 149, 0, 142.4, 0, 0, 8), floorGrate(r, 143, -0.6, 144, 0.6);
    L.mouth = lampB(wallLamp(s, 146.4, 1.95, { size: 1.5, power: 8, reach: 7, c: [1, 0.55, 0.24] }), 0.8, 0.55), wheel(s, 146.9, 2.0);
    L.mouth2 = lampB(raidHang(r, 143.6, -0.4, 2.05, h, { power: 7, reach: 6, c: [1, 0.6, 0.3] }), 1, 0.3);
    r.lamp(149.3, 2.0, 0, { power: 2.2, reach: 4.5, c: [0.6, 0.8, 1], cone: 170, dir: [-1, -0.4, 0], shadow: false, fill: 0.4 });
    // the crate: the air plant out of your own ship, with a handle at each end. Toll pays beforehand
    L.box = { at: [148.2, 0, -2.2] };
    const B = (L.plant = new Mover("lungplant", r, [148.2, 0, -2.2])), t = C.teal.map(v => v * 1.5); // prettier-ignore
    B.box(-0.55, 0.06, -0.36, 0.55, 0.12, 0.36, C.old, o), B.box(-0.5, 0.12, -0.32, 0.5, 0.74, 0.32, t, o), B.box(-0.55, 0.74, -0.36, 0.55, 0.8, 0.36, 15, soft), B.box(-0.55, 0, -0.36, -0.42, 0.06, 0.36, 15, soft), B.box(0.42, 0, -0.36, 0.55, 0.06, 0.36, 15, soft);
    for (const x of [-0.36, 0, 0.36]) B.box(x - 0.13, 0.2, 0.32, x + 0.13, 0.62, 0.35, 15, soft), B.box(x - 0.1, 0.23, 0.345, x + 0.1, 0.59, 0.36, BLACK, { solid: false, rim: 0 });
    for (const z of [-0.2, 0.2]) B.box(-0.66, 0.5, z - 0.03, -0.5, 0.56, z + 0.03, 15, soft), B.box(0.5, 0.5, z - 0.03, 0.66, 0.56, z + 0.03, 15, soft);
    B.box(-0.66, 0.5, -0.2, -0.6, 0.56, 0.2, C.brass, soft), B.box(0.6, 0.5, -0.2, 0.66, 0.56, 0.2, C.brass, soft), B.box(-0.2, 0.8, -0.14, 0.2, 0.812, 0.14, C.ochre, soft), B.box(0.3, 0.8, 0.12, 0.36, 0.84, 0.18, [0.4, 1, 0.5], { glow: 0.25, solid: false, lampless: true });
    movers.push(B);
  }
  yield;
  // ---- the throat: three clap doors ----
  {
    const r = throat, h = 3, W = { c: [0.3, 0.27, 0.27], worn: 0.45, mix: 0.3 }, HS = [138.4, 134.2, 130]; // prettier-ignore
    deckAndRoof(r, 128, -2, 141.5, 2, h, { plate: 1.3, worn: 1, c: [0.25, 0.23, 0.24], roof: [0.12, 0.12, 0.15], gone: [[136, 0]] });
    yield;
    // niches to stand in: the walls step back by a metre between the frames
    const cut = [[139.2, 140.8], [135, 137.4], [130.8, 133.2]]; // prettier-ignore
    for (const [side, z, d] of [["N", -2, -1], ["S", 2, 1]]) {
      hullWall(r, side, z, 128, 141.5, h, cut.filter((_, i) => (d < 0 ? i !== 1 : true)).map(([a, b]) => [a, b, 2.1]), W);
      yield;
      for (const [i, [a, b]] of cut.entries()) if (d > 0 || i !== 1) { const p = hullWall(r, side, z + d, a - 0.1, b + 0.1, 2.1, [], { ...W, top: 1.9, mix: 0, plain: [[0, 999]] }); r.box(a - 0.2, 2.1, Math.min(z, z + d) - 0.2, b + 0.2, 2.3, Math.max(z, z + d) + 0.2, C.old, o), r.box(a, -0.3, Math.min(z, z + d), b, 0, Math.max(z, z + d), C.old, { ...o, kind: "deck" }); for (const u of [a - 0.2, b]) r.box(u, 0, Math.min(z, z + d), u + 0.2, 2.1, Math.max(z, z + d), C.old, o); lungBar(p, (a + b) / 2, 0); } // prettier-ignore
      yield;
    }
    L.flaps = HS.map((x, i) => {
      for (const z of [-1, 1]) r.box(x - 0.16, 0, z < 0 ? -2 : 0.95, x + 0.16, h, z < 0 ? -0.95 : 2, C.old, o), r.box(x - 0.2, 0, z < 0 ? -1.05 : 0.9, x + 0.2, 2.25, z < 0 ? -0.9 : 1.05, C.ochre, { ...o, kind: "hazard" });
      r.box(x - 0.16, 2.2, -0.95, x + 0.16, h, 0.95, C.old, o);
      hazardStrip(r, x - 0.6, -0.9, x - 0.3, 0.9);
      const m = new Mover("flap" + i, r, [x, 2.17, 0]); // (it hangs on its upper edge)
      m.box(-0.045, -2.12, -0.88, 0.045, 0, 0.88, C.plate.map(v => v * 1.25), soft);
      for (const v of [-0.4, -1.05, -1.7]) m.box(-0.08, v - 0.07, -0.86, 0.08, v + 0.07, 0.86, C.rust, soft);
      m.box(-0.09, -2.13, -0.89, 0.09, -2.02, 0.89, C.ochre, { ...soft, kind: "hazard" });
      m.mat = matMove(x, 2.17, 0), movers.push(m);
      return { m, x, a: 0, v: 0, most: i === 2 ? 1.12 : 1.35 }; // (the third is bent: under it only low)
    });
    L.strips.push(lungStrips(r, movers, 141.2, 2.6, -1.4, 1.4, 0.7, 4), lungStrips(r, movers, 132, 2.7, -1.7, 1.7, 0.6, 9));
    const s = wallFace(r, "S", 2), n = wallFace(r, "N", -2); // prettier-ignore
    L.t1 = lampB(wallLamp(s, 138.9, 2.45, { size: 1.4, power: 17, reach: 8.5, c: [1, 0.5, 0.2] }), 1, 0.4), lampB(wallLamp(n, 134.8, 2.45, { size: 1.4, power: 17, reach: 8.5, c: [1, 0.5, 0.2] }), 1, 0.4), lampB(wallLamp(s, 130.4, 2.45, { size: 1.4, power: 17, reach: 8.5, c: [1, 0.46, 0.18] }), 1, 0.4); // prettier-ignore
    pipeRun(r, [[128, 2.75, 1.7], [141.5, 2.75, 1.7]], 0.12, C.rust, { joints: 2.4 }), puddle(r, 133, 0.6, 1.4, 0.8), footDirt(r, 141, 0, 128.4, 0, 0, 10);
    for (let i = 0; i < 6; i++) r.box(128.4 + i * 2.1, 0, -1.93 + 0.1 * hash(i), 128.7 + i * 2.1 + 0.3 * hash(i * 3), 0.04, -1.6, C.bone.map(v => v * 0.6), { kind: "cloth", solid: false }); // (what blew here and stayed)
  }
  yield;
  // ---- the stair ----
  {
    const r = stair, h = 9.8, W = { c: [0.31, 0.27, 0.26], worn: 0.4, mix: 0.25 }; // prettier-ignore
    deckAndRoof(r, 120.5, -12, 127.5, 2, h, { plate: 1.5, worn: 1, c: [0.26, 0.24, 0.25], roof: [0.1, 0.1, 0.13] });
    yield;
    const n = bigWall(r, "N", -12, 120.5, 127.5, h, [], [], W, 3), s = bigWall(r, "S", 2, 120.5, 127.5, h, [], [], W, 5); // prettier-ignore
    yield;
    const w = bigWall(r, "W", 120.5, -12, 2, h, [], [[-10.9, -8.7, G, G + 2.6]], W, 7), e = bigWall(r, "E", 127.5, -12, 2, h, [[-0.95, 0.95, 2.2]], [], { ...W, top: 2.24 }, 11); // prettier-ignore
    yield;
    raidArch(r, 1, 127.75, -0.95, 0.95, 2.2);
    bigStair(r, 121.2, 122.9, -0.9, -1, G); // (24 steps north to z -8.2)
    raidWalk(r, 120.5, -11.95, 124.4, -8.2, G, [[124.2, -11.8], [124.2, -8.4]]), raidRail(r, 124.35, -11.9, 124.35, -8.25, G), raidRail(r, 122.98, -8.25, 124.3, -8.25, G);
    for (const z of [-10.98, -8.62]) r.box(119.9, G, z - 0.08, 120.62, G + 2.6, z + 0.08, 15, o);
    r.box(119.9, G + 2.55, -11.05, 120.62, G + 2.75, -8.55, C.ochre, { ...o, kind: "hazard" }), r.box(119.98, G - 0.3, -10.9, 120.52, G, -8.7, 15, { ...o, kind: "deck" });
    // a curtain of heavy strips: behind it is the hall. It lives
    for (const [k, l] of [[0, 2.35], [0.09, 2.2]]) L.strips.push(lungStrips(r, movers, 120.3 + k, G + 2.5, -10.85, -8.75, l, 21 + k * 50, [C.old, C.wine, [0.22, 0.17, 0.14], C.ochre.map(v => v * 0.6)]));
    L.curtain = L.strips.slice(-2);
    L.strips.push(lungStrips(r, movers, 126.6, 2.7, -3, 1.6, 0.8, 13));
    lungBar(w, -3.4, 0);
    raidCrate(r, 125.4, -11.4, 1.4, 1.2, 1.1, C.rust), raidCrate(r, 125.7, -9.6, 1.1, 1.4, 0.9, C.ochre), raidCrate(r, 125.2, -5, 1.6, 1.1, 1.2, C.old), raidCrate(r, 125.6, -11.2, 0.9, 0.8, 0.7, C.teal, 1.1);
    for (const x of [126.9, 126.5]) pipe(r, [x, 0, -7], [x, h, -7], 0.17, x > 126.6 ? C.rust : C.teal, { joints: 2.2 });
    L.st = lampB(raidHang(r, 124.2, -3.6, 4.2, h, { power: 24, reach: 11, c: [1, 0.55, 0.24] }), 1, 0.35), L.st2 = lampB(wallLamp(n, 122.2, G + 2.1, { size: 1.4, power: 6, reach: 6, c: [1, 0.46, 0.18] }), 1, 0.35), wheel(n, 122.8, G + 2.2);
    wallLamp(e, -4.6, 2.3, { size: 1.3, power: 5, reach: 6, c: [0.55, 0.78, 1], fail: "stutter", failing: 0.4 });
    puddle(r, 124.4, -2.4, 1.5, 1.2, [0.08, 0.1, 0.14]), footDirt(r, 127, 0, 122, -0.6, 0, 7);
  }
  yield* lungHallSteps(hall, movers, L, { lampB, wheel });
  yield* lungSideSteps({ pipes, camp, shaft }, movers, L, { lampB, wheel });
  yield* lungWarmSteps({ valve, home, garden, wash }, movers, doors, L, { lampB, wheel });
  // what flies on the breath: threads, flakes, bits of rag. They live near you, wherever you are (81)
  L.dust = [];
  for (let i = 0; i < 44; i++) { const m = new Mover("lungdust" + i, hall, [0, -9, 0]), l = 0.05 + 0.13 * hash(i * 1.7), w = 0.004 + 0.012 * hash(i * 2.9); m.box(-l, -w * 0.4, -w, l, w * 0.4, w, [C.bone, C.ochre, C.rust, [0.55, 0.52, 0.5]][i % 4], { kind: "cloth", solid: false, noShadow: true, rim: 0 }); m.fx = true, m.hidden = true, m.mat = matMove(0, -9, 0), movers.push(m), L.dust.push({ m, x: 0, y: 0, z: 0, k: hash(i * 3.3), live: false }); } // prettier-ignore
  yield;
  const P = {
    name: "The Old Wind", rooms, movers, doors, L, uses: [], spawn: [148.4, 0, Math.PI], spots: {},
    nav: [40, -11, 84, 19], shout: 12, ground: (x, z) => (x > 103.7 && x < 124.4 && z < -8.2 ? G : 0),
    steams: [{ at: [9.4, 0.1, 13.6], r: 1.9 }, { at: [13.4, 0.1, 14.2], r: 1.8 }, { at: [15.6, 0.1, 11.6], r: 1.4 }],
    ringDeaf: [{ box: [6.7, 9.6, 17.3, 15.8], why: "steam" }],
    drips: [[146, 2.6, -2.6], [132, 2.7, 1.6], [12, 2.6, 13]],
    foes: [],
    notice: (f, d) => lungNotice(f, d), again: () => lungAgain(), ready: () => lungReady(), tick: dt => lungTick(dt),
  }; // prettier-ignore
  // the car on the line home (Yard's; without it a small one of our own)
  if (typeof gatherCar === "function") L.car = gatherCar(mouth, movers, 150, 0);
  else lungCarOwn(mouth, L);
  // outside its window on the ride home: small lights, dead hulls, and hers, the one yellow lamp, that comes nearer
  L.sky2 = new Mover("ridestars", mouth, [0, 0, 0]), L.hulls = new Mover("ridehulls", mouth, [0, 0, 0]), L.yard = new Mover("rideyard", mouth, [0, 0, 0]); // prettier-ignore
  { const out = { solid: false, rim: 0, wear: 0, noShadow: true, lampless: true }; // prettier-ignore
    for (let i = 0; i < 240; i++) { const z = -190 + 380 * hash(i * 1.71), y = -45 + 90 * hash(i * 2.93), k = hash(i * 5.7), q = 0.06 + 0.2 * k * k * k; L.sky2.box(240, y - q, z - q, 240.1, y + q, z + q, k > 0.8 ? [1, 0.75, 0.45] : [0.65, 0.78, 1], { ...out, glow: 0.6 + k }); }
    for (const [x, y, z, l] of [[190, -8, -70, 46], [205, 16, 20, 64], [180, -20, 74, 40], [210, 5, 130, 60]]) for (let i = 0; i < 9; i++) { const w = l * (0.05 + 0.05 * (1 + Math.sin(i * 1.7 + x))); L.hulls.box(x, y - w, z + (l * i) / 9, x + 3, y + w * 0.9, z + (l * (i + 0.95)) / 9, [0.075, 0.095, 0.14].map(v => v * (0.7 + 0.5 * hash(i + x))), { ...out, glow: 0.05 }); } // prettier-ignore
    for (let i = 0; i < 12; i++) { const w = 1 + 2.2 * hash(i * 3.3); L.yard.box(0, -w, -14 + i * 2.4, 2, w * 0.8, -11.8 + i * 2.4, [0.1, 0.11, 0.15], { ...out, glow: 0.05 }); } // prettier-ignore
    L.yard.box(-0.2, 3.2, -0.5, 0, 4.2, 0.5, [1, 0.7, 0.28], { ...out, glow: 2 });
    for (const m of [L.sky2, L.hulls, L.yard]) (m.hidden = true), movers.push(m); }
  fightReady(P);
  return P;
});
function lungCarOwn(r, L) {
  const o = { wear: 1 }, C = LUNGC; // prettier-ignore
  r.box(150, -0.3, -1.3, 152.5, 0, 1.3, C.old, { ...o, kind: "deck" }), r.box(150, 2.4, -1.3, 152.5, 2.6, 1.3, C.old, o), r.box(152.3, 0, -1.3, 152.5, 2.4, 1.3, C.ochre, o);
  for (const z of [-1.3, 1.15]) r.box(150, 0, z, 152.5, 2.4, z + 0.15, C.ochre.map(v => v * 0.8), o);
  r.bounds[2] = 152.6;
  r.lamp(151.3, 2.25, 0, { power: 3, reach: 4, c: [1, 0.65, 0.35], shadow: false });
  L.car = { door: null, at: [151.3, 0], own: true };
}

// ---------- the hall of the two lungs ----------
function* lungHallSteps(r, movers, L, { lampB, wheel }) {
  const C = LUNGC, G = LUNG_G, o = { wear: 1 }, soft = { wear: 1, solid: false }, far = { ...soft, noShadow: true }, cloth = { kind: "cloth", solid: false }; // prettier-ignore
  // its cross section, half: (z, y) from the keel up to the crown
  const cut = [[7, -9.6], [11, -6.5], [11, 9], [9.6, 12.4], [6.4, 15.2], [0, 16.4]]; // prettier-ignore
  // plates between two of those points, in the bay x0..x1. s: -1 north, 1 south
  const skin = (x0, x1, a, b, s, t, c, more = {}) => { const [z0, y0] = a, [z1, y1] = b, l = Math.hypot(z1 - z0, y1 - y0) / 2, th = Math.atan2(-(y1 - y0), s * (z1 - z0)); return r.box(x0, (y0 + y1) / 2 - t / 2, (s * (z0 + z1)) / 2 - l, x1, (y0 + y1) / 2 + t / 2, (s * (z0 + z1)) / 2 + l, c, { ...soft, turn: [th, 0, 0], ...more }); }; // prettier-ignore
  r.box(39.9, -10, -11.3, 120.1, -9.6, 11.3, [0.1, 0.1, 0.13], o); // (the keel)
  for (let b = 0; b < 10; b++) {
    const x0 = 40 + b * 8, x1 = x0 + 8, tear = b >= 7 && b < 10; // prettier-ignore
    for (const s of [-1, 1]) {
      const into = s > 0 && tear ? (L.tear ||= Object.assign(new Mover("tearwall", r, [0, 0, 0]), { mat: matMove(0, 0, 0) })) : r;
      // the solid wall behind (the arches to the side rooms stay open: see `holes`)
      const holes = s < 0 ? [[91.2, 92.6, 0, 2.2], [82.4, 83.7, 0, 2.2]] : [[77, 79, 0, 2.3], [67.4, 69, 0, 2.3], [67, 70, G, G + 2.5]]; // prettier-ignore
      for (const [y0, y1] of [[-6.5, -0.4], [-0.4, 2.35], [2.35, 5.6], [5.6, 8.6], [8.6, 9]]) {
        const H = holes.filter(q => q[0] < x1 && q[1] > x0 && q[2] < y1 && q[3] > y0).sort((p, q) => p[0] - q[0]); let u = x0; // prettier-ignore
        for (const q of [...H, [x1, x1]]) { if (q[0] > u) into.box(u, y0, s > 0 ? 11 : -11.24, q[0], y1, s > 0 ? 11.24 : -11, DARK, { wear: 0.4, solid: into === r }); if (q.length > 2) { if (q[2] > y0 + 0.01) into.box(q[0], y0, s > 0 ? 11 : -11.24, q[1], q[2], s > 0 ? 11.24 : -11, DARK, o); if (q[3] < y1 - 0.01) into.box(q[0], q[3], s > 0 ? 11 : -11.24, q[1], y1, s > 0 ? 11.24 : -11, DARK, o); } u = q[1]; } // prettier-ignore
      }
      // big plates, two metres and more, worn and patched
      for (let i = 0; i < 3; i++) for (const [j, y] of [-6.4, -3.3, -0.1, 2.5, 5.7].entries()) {
        const a = x0 + 0.5 + (i * 7) / 3, e = a + 7 / 3 - 0.08, v = [-3.4, -0.2, 2.4, 5.6, 8.9][j], k = hash(b * 7.1 + i * 3.3 + j * 5.7 + s); // prettier-ignore
        if (holes.some(q => q[0] - 0.2 < e && q[1] + 0.2 > a && q[2] - 0.1 < v && q[3] + 0.2 > y)) continue;
        if (k < 0.07) { into.box(a, y, s > 0 ? 10.99 : -11, e, v, s > 0 ? 11 : -10.99, BLACK, { solid: false, rim: 0 }); for (const u of [0.3, 0.55, 0.8]) into.box(lerp(a, e, u) - 0.05, y, s > 0 ? 10.9 : -11, lerp(a, e, u) + 0.05, v, s > 0 ? 11 : -10.9, C.rust, soft); continue; } // prettier-ignore
        const d = 0.05 + 0.05 * hash(k * 9); // prettier-ignore
        into.box(a, y, s > 0 ? 11 - d : -11, e, v, s > 0 ? 11 : -11 + d, (k > 0.86 ? C.rust : k > 0.74 ? C.teal : [0.3, 0.27, 0.27]).map(q => q * (0.72 + 0.5 * hash(k * 5))), soft);
        if (k > 0.45 && k < 0.6) into.box(a + 0.4, y + 0.5, s > 0 ? 10.86 : -11, a + 1.4, y + 1.6, s > 0 ? 11 : -10.86, C.old, soft);
        for (let q = 0; q < 4; q++) into.box(a + 0.08 + (q % 2) * (e - a - 0.24), q < 2 ? y + 0.08 : v - 0.16, s > 0 ? 11 - d - 0.03 : -11 + d, a + 0.16 + (q % 2) * (e - a - 0.24), q < 2 ? y + 0.16 : v - 0.08, s > 0 ? 11 - d : -11 + d + 0.03, RIM, { ...SOFT, noShadow: true });
        if (k > 0.6 && k < 0.75) for (let q = 0; q < 3; q++) into.box(a + 0.5 + q * 0.4, y + 0.1, s > 0 ? 11 - d - 0.006 : -11 + d, a + 0.53 + q * 0.4 + 0.03 * hash(q), v, s > 0 ? 11 - d : -11 + d + 0.006, [0.2, 0.13, 0.1], { ...SOFT, rim: 0, noShadow: true });
      }
      // the bilge and the vault
      skin(x0, x1, cut[0], cut[1], s, 0.2, [0.17, 0.15, 0.16]);
      for (let i = 2; i < 5; i++) for (const u of [0, 0.5]) skin(x0 + u * 8 + 0.06, x0 + u * 8 + 3.94, cut[i], cut[i + 1], s, 0.16, [0.2, 0.18, 0.19].map(v => v * (0.7 + 0.6 * hash(b + i * 3 + u + s))), i === 4 ? {} : {});
      yield;
      // the rib: from the keel up to the crown, thick as a man is tall
      if (!(tear && s > 0) || b === 7) for (let i = 0; i < 5; i++) {
        const p = cut[i].map((v, q) => (q ? v : v - 0.32)), e = cut[i + 1].map((v, q) => (q ? v - (i > 3 ? 0.32 : 0) : i === 4 ? 0 : v - 0.32)); // prettier-ignore
        i === 1 ? r.box(x0 - 0.32, -6.5, s > 0 ? 10.5 : -11, x0 + 0.32, 9, s > 0 ? 11 : -10.5, C.rib, { ...o, solid: false }) : skin(x0 - 0.32, x0 + 0.32, p, e, s, 0.62, C.rib);
        if (i > 1 || i === 0) skin(x0 - 0.44, x0 - 0.3, p, e, s, 0.72, C.old, far), skin(x0 + 0.3, x0 + 0.44, p, e, s, 0.72, C.old, far);
      }
      else for (let i = 1; i < 5; i++) i === 1 ? L.tear.box(x0 - 0.32, -6.5, 10.5, x0 + 0.32, 9, 11, C.rib, soft) : skin(x0 - 0.32, x0 + 0.32, cut[i].map((v, q) => (q ? v : v - 0.32)), cut[i + 1].map((v, q) => (q ? v : v - 0.3)), s, 0.62, C.rib);
    }
    r.box(x0 - 0.05, 16.3, -6.6, x1 + 0.05, 16.6, 6.6, [0.09, 0.09, 0.12], soft);
  }
  movers.push(L.tear);
  yield;
  // the two end walls, each with a great round collar the lung is sewn to
  for (const [side, x, holes] of [["E", 120, [[-10.9, -8.7, G, G + 2.6]]], ["W", 40, [[-10.34, -9.06, 0, 2.17], [9.0, 10.4, G, G + 2.3]]]]) {
    const put = wallFace(r, side, x), Z = [-11, -10.9, -10.34, -9.06, -8.7, -4, 0, 4, 9, 10.4, 11].filter(z => !holes.some(h => z > h[0] && z < h[1])); // prettier-ignore
    for (let i = 0; i + 1 < Z.length; i++) { const [a, b] = [Z[i], Z[i + 1]], h = holes.find(q => q[0] <= a && q[1] >= b); if (!h) put(a, -9.6, -0.24, b, 16.4, 0, [0.15, 0.14, 0.17], { wear: 0.6 }); else (put(a, -9.6, -0.24, b, h[2], 0, [0.15, 0.14, 0.17], { wear: 0.6 }), put(a, h[3], -0.24, b, 16.4, 0, [0.15, 0.14, 0.17], { wear: 0.6 })); } // prettier-ignore
    for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) { const a = -10.9 + i * 2.43, y = -9 + j * 3.1, k = hash(i * 3.7 + j * 1.9 + x); if (holes.some(q => q[0] - 0.2 < a + 2.35 && q[1] + 0.2 > a && q[2] - 0.2 < y + 3 && q[3] + 0.2 > y) || Math.hypot(a + 1.2, y + 1.5 - 3) < 5.4) continue; put(a, y, 0, a + 2.35, y + 3, 0.05 + 0.04 * k, (k > 0.8 ? C.rust : [0.27, 0.25, 0.26]).map(v => v * (0.7 + 0.5 * k)), soft); } // prettier-ignore
    const ring = { box: (...a) => r.box(...a) }, d = side === "W" ? 1 : -1; // prettier-ignore
    lungCone(ring, x, 8.1, x + d * 0.5, 8.1, 0.7, i => (i % 3 ? C.old : C.rust), far), lungCone(ring, x, 7.8, x + d * 0.7, 7.8, 0.2, C.ochre.map(v => v * 0.7), far);
    r.list.slice(-28).forEach(b => ((b.a[1] += 3), (b.b[1] += 3), (b.lo[1] += 3), (b.hi[1] += 3)));
  }
  yield;
  L.cold = lungBellows(r, movers, "cold", 120, -1, 3, false, 5, 10);
  yield;
  L.warm = lungBellows(r, movers, "warm", 40, 1, 3, true, 12, 33);
  yield;
  // the light in the warm one: what shines through its skins comes out into the hall
  const lw = r.lamp(68, 3.4, 0, { power: 230, reach: 46, cone: 179, fill: 0.22, c: [1, 0.42, 0.14], dir: [1, 0.05, 0], shadow: false, bare: true, pure: true });
  lw.faces = L.warm.faces;
  L.glow = lw;
  L.glow2 = r.lamp(56, 13.6, 0, { power: 110, reach: 24, cone: 179, fill: 0.3, c: [1, 0.4, 0.14], dir: [0.3, -0.8, 0], shadow: false, bare: true, pure: true });
  L.glow3 = r.lamp(58, -6.8, 0, { power: 90, reach: 22, cone: 179, fill: 0.3, c: [1, 0.36, 0.12], dir: [0.6, 0.7, 0], shadow: false, bare: true, pure: true });
  // the five stays that hold the cold one to the ship: four are cut
  L.stays = [[-7.4, 11.6], [7.4, 11.6], [8.6, 1.4], [7.2, -4.6], [-7.2, -4.6]].map(([z, y], i) => {
    const whole = i === 0, m = new Mover("stay" + i, r, [0, 0, 0]), a = [119.6, y, z], b = [104.6, y + (y > 0 ? 0.7 : -2.4), z * 1.08]; // prettier-ignore
    const n = whole ? 1 : 0.62, q = [0, 1, 2].map(k => lerp(a[k], b[k], n)), dz = q.map((v, k) => v - a[k]), l = Math.hypot(...dz), mid = a.map((v, k) => (v + q[k]) / 2); // prettier-ignore
    { const d = dz.map(v => v / l), w = 1 + d[0], k = [0, -d[2], d[1], w], h = Math.hypot(...k) || 1; lungSlant(m, mid, [l / 2, 0.13, 0.13], k.map(v => v / h), whole ? C.ochre : C.plate.map(v => v * 1.2), soft); }
    if (!whole) m.box(q[0] - 0.16, q[1] - 0.16, q[2] - 0.16, q[0] + 0.16, q[1] + 0.16, q[2] + 0.16, [0.75, 0.62, 0.42], { ...soft, glow: 0.05, lampless: true }), m.box(b[0] - 0.13, b[1] - 0.5, b[2] - 0.13, b[0] + 0.13, b[1] + 0.3, b[2] + 0.13, C.plate, soft);
    movers.push(m);
    return m;
  });
  yield;
  // ---- north, high: where you step out ----
  const nw = wallFace(r, "N", -11), sw = wallFace(r, "S", 11); // prettier-ignore
  lungWalk(r, 103.7, 120, -11, -8.3, G, -1), lungRail(r, 103.9, 119.4, -8.34, G);
  lungBar(nw, 117.6, G), lungBar(nw, 112.4, G), lungBar(nw, 106.6, G);
  for (const [x, z, w, d, h, c] of [[114.2, -11, 1.3, 0.9, 1.1, C.rust], [109, -10.95, 1.1, 0.8, 0.75, C.teal]]) raidCrate(r, x, z, w, d, h, c, G);
  lungStair(r, 96.38, 1, -10.95, -9.45, 0, G);
  yield;
  // ---- the north walk, in pieces that can fall ----
  L.decks = [];
  const deck = (x0, x1, z0, z1, wall, rail) => { const m = new Mover("lungdeck" + L.decks.length, r, [(x0 + x1) / 2, 0, 0]); lungWalk(m, x0, x1, z0, z1, 0, wall, (x0 + x1) / 2); if (rail) lungRail(m, x0, x1, wall < 0 ? z1 - 0.05 : z0 + 0.05, 0, (x0 + x1) / 2); movers.push(m); L.decks.push({ m, x0, x1, z0, z1, rail: rail ? (wall < 0 ? z1 - 0.05 : z0 + 0.05) : null, wall }); }; // prettier-ignore
  for (const [a, b, rail] of [[40.2, 44, 1], [44, 48, 1], [48, 52, 1], [52, 56, 1], [56, 60, 1], [60, 64, 1], [64, 68, 1], [68, 72, 1], [72, 76.9, 1], [76.9, 79.1, 0], [79.1, 84, 1], [90.5, 94, 1], [94, 98, 1], [98, 104, 1]]) (deck(a, b, -11, -8.2, -1, rail), yield);
  // broken ends at the hole
  for (const [x, d] of [[84, 1], [90.5, -1]]) for (let i = 0; i < 5; i++) r.box(Math.min(x, x + d * (0.3 + 0.8 * hash(i + x))), -0.24 - 0.3 * hash(i), -10.8 + i * 0.6, Math.max(x, x + d * (0.3 + 0.8 * hash(i + x))), -0.1 - 0.3 * hash(i), -10.6 + i * 0.6, C.rust, { ...soft, turn: [0, 0, -d * 0.35 * hash(i * 3 + x)], pivot: [x, -0.1, -10.8] });
  for (const x of [84.6, 86.6, 88.6]) (nw(x, 1.0, 0.05, x + 0.9, 1.05, 0.12, C.brass, soft), nw(x + 0.3, 0.7, 0.05, x + 0.36, 1.05, 0.1, C.red, { kind: "cloth", solid: false })); // (rags: others leapt here)
  lungBar(nw, 95.4, 0), lungBar(nw, 91.2, 0, null), lungBar(nw, 81.6, 0), lungBar(nw, 75, 0), lungBar(nw, 60, 0), lungBar(nw, 52, 0), lungBar(nw, 44.6, 0);
  // the gate across the north walk, its wheel on the west side
  for (const z of [-10.98, -8.42]) r.box(70.9, 0, z - 0.02, 71.1, 2.6, z + 0.2, 15, o);
  r.box(70.88, 2.5, -11, 71.12, 2.75, -8.2, C.ochre, { ...o, kind: "hazard" });
  L.gate = new Mover("lunggate", r, [71, 0, -9.6]);
  for (let i = 0; i < 9; i++) L.gate.box(-0.03, 0.05, -1.2 + i * 0.29, 0.03, 2.5, -1.13 + i * 0.29, C.plate.map(v => v * 1.3), soft);
  for (const y of [0.1, 1.2, 2.35]) L.gate.box(-0.05, y, -1.25, 0.05, y + 0.1, 1.3, C.rust, soft);
  movers.push(L.gate);
  yield;
  // ---- the bridge: narrow, a mast in its middle to hold on to ----
  // (a Mover: in the last breath the lung goes through it. What is solid of it comes from raidStop in 81)
  const B = (L.bridge = new Mover("lungbridge", r, [0, 0, 0])), M = (L.mastpost = new Mover("lungmast", r, [0, 0, 0])); // prettier-ignore
  for (const [z0, z1] of [[-8.2, -3], [-3, 3], [3, 8.2]]) {
    B.box(76.9, -0.06, z0, 79.1, 0, z1, [0.3, 0.26, 0.25], { ...soft, kind: "deck" });
    for (const x of [76.95, 78.93]) B.box(x, -0.32, z0, x + 0.12, -0.06, z1, C.old, soft);
  }
  for (let z = -7.6; z < 8; z += 1.9) for (const x of [76.95, 79.05]) if (Math.abs(z) > 1) B.box(x - 0.03, 0, z - 0.03, x + 0.03, 0.42, z + 0.03, C.rust, soft); // (stumps: the rail was sold)
  M.box(77.7, -9, -0.3, 78.3, 13.5, 0.3, C.rib, soft), M.box(77.55, 0, -0.42, 78.45, 1.35, 0.42, C.old, soft);
  for (const [x, s] of [[78.62, "W"], [77.38, "E"]]) { const put = wallFace(M, s, s === "W" ? 78.45 : 77.55); lungBar(put, 0, 0, [s === "W" ? 79.0 : 77.0, 0], s === "W" ? Math.PI : 0); } // prettier-ignore
  for (const s of [-1, 1]) B.box(77.9, -5.3, s < 0 ? -8.6 : 0.2, 78.1, -5.0, s < 0 ? -0.2 : 8.6, C.old, { ...soft, turn: [s * 0.52, 0, 0] });
  movers.push(B, M);
  yield;
  // ---- the south walk and the high one over it ----
  for (const [a, b] of [[64, 77.2], [77.2, 78.8], [78.8, 83]]) (lungWalk(r, a, b, 8.2, 11, 0, 1), b - a > 2 && lungRail(r, a, b, 8.25, 0));
  raidRail(r, 64.05, 8.3, 64.05, 10.9, 0), raidRail(r, 82.95, 8.3, 82.95, 10.9, 0);
  lungWalk(r, 60.6, 73, 8.3, 11, G, 1), lungRail(r, 62.6, 72.9, 8.35, G), raidRail(r, 72.95, 8.4, 72.95, 10.9, G);
  lungBar(sw, 80.4, 0), lungBar(sw, 74.6, 0), lungBar(sw, 65.4, 0), lungBar(sw, 65.4, G), lungBar(sw, 71.6, G);
  for (const [x, z, w, d, h, c] of [[75.8, 8.5, 0.5, 1.5, 1.2, C.rust], [70.4, 9.7, 0.6, 1.25, 1.25, C.old], [65.8, 8.5, 0.6, 1.3, 1.1, C.teal], [81.4, 9.2, 0.7, 0.9, 1.0, C.ochre], [72.3, -11, 0.6, 0.9, 1.1, C.rust], [73.6, -9.6, 0.6, 1.2, 1.15, C.old]]) raidCrate(r, x, z, w, d, h, c);
  // the sail's rail and its landing
  for (const z of [8.7, 10.5]) r.box(43.5, G + 3.05, z, 62.2, G + 3.2, z + 0.12, C.plate.map(v => v * 1.2), soft);
  for (let x = 45; x < 62; x += 4) (r.box(x - 0.08, G + 3.2, 8.6, x + 0.08, G + 3.34, 11, 15, soft), r.box(x - 0.07, G + 2.6, 10.75, x + 0.07, G + 3.3, 11, C.old, soft));
  lungWalk(r, 40.2, 43.6, 8.3, 11, G, 1), lungRail(r, 40.4, 43.5, 8.35, G);
  r.box(39.75, G - 0.3, 9, 40.25, G, 10.4, 15, { ...o, kind: "deck" });
  const sail = (L.sail = new Mover("sailcar", r, [60, G, 9.65]));
  sail.box(-0.95, -0.07, -0.95, 0.95, 0, 0.95, [0.38, 0.28, 0.19], { ...o, kind: "deck" }), sail.box(-0.95, -0.2, -0.8, 0.95, -0.07, -0.68, C.old, soft), sail.box(-0.95, -0.2, 0.68, 0.95, -0.07, 0.8, C.old, soft);
  for (const z of [-0.93, 0.85]) (sail.box(-0.95, 0.5, z, 0.95, 0.56, z + 0.08, C.ochre, o), sail.box(-0.95, 0.95, z, 0.95, 1.02, z + 0.08, C.ochre, o));
  for (const x of [-0.9, 0.82]) for (const z of [-0.93, 0.85]) sail.box(x, 0, z, x + 0.08, 3.1, z + 0.08, C.rust, o);
  for (const x of [-0.86, 0.86]) for (const z of [-0.89, 0.89]) sail.box(x - 0.12, 3.12, z - 0.09, x + 0.12, 3.34, z + 0.09, 15, soft);
  movers.push(sail);
  // the sail itself: brown squares sewn together by hand; rolled up on its yard, or down and full
  L.cloth = new Mover("sailcloth", r, [60, G + 2.95, 9.65]);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const b = 0.16 * Math.sin(((i + 0.5) / 5) * Math.PI) * Math.sin(((j + 0.5) / 5) * Math.PI) * 2; L.cloth.box(-0.02 - b, -(j + 1) * 0.47, -0.82 + i * 0.328, 0.0 - b, -j * 0.47, -0.82 + (i + 1) * 0.328, [[0.56, 0.44, 0.3], [0.47, 0.33, 0.22], [0.5, 0.26, 0.15], [0.6, 0.52, 0.4]][Math.floor(hash(i * 3.7 + j * 1.3) * 3.99)], { kind: "cloth", solid: false }); } // prettier-ignore
  L.cloth.mat = matMove(60, G + 2.95, 9.65), movers.push(L.cloth);
  sail.box(-0.05, 2.92, -0.9, 0.05, 3.02, 0.9, [0.45, 0.33, 0.2], soft);
  yield;
  // ---- what hangs and lies loose ----
  for (const [x, y, a, b, l] of [[112, 12.8, -8.6, 8.6, 2.6], [101, 14.6, -6.4, 6.4, 3.4], [93, 13.4, -8, 8, 2.8], [85, 14.6, -6.4, 6.4, 3.6], [73, 14.6, -6.4, 6.4, 3.4], [65, 13.4, -8, 8, 2.8], [57, 14.6, -6, 6, 2.4], [97, 5.2, -10.9, -9.7, 1.1], [68, -1.2, 2.6, 8, 2.2], [94, -1, -8, -2, 2.4], [78, 8.6, -8, 8, 2.2], [88, 5.8, -10.9, -8.8, 1.4]]) (L.strips.push(lungStrips(r, movers, x, y, a, b, l, x + y)), y > 12 && [a + 0.3, b - 0.3].forEach(z => r.box(x - 0.02, y, z - 0.02, x + 0.02, 16.4, z + 0.02, BLACK, { kind: "rubber", solid: false }))); // prettier-ignore
  yield;
  for (const [i, [k, x, z, y0]] of [["drum", 92.6, -8.95, 0.38], ["drum", 101.5, -8.95, 0.38], ["drum", 97.6, -8.95, 0.38], ["plate", 82, 9.0, 0.3], ["plate", 82, 9.6, 0.45], ["plate", 82, 9.2, 0.6]].entries()) { const m = lungLoose("loose" + i, r, k, [x, y0, z]); movers.push(m), L.loose.push({ m, k, x, z, y: y0, v: 0, a: 0, lane: k === "drum" ? [91.2, 103.4] : [64.6, 82.3], tied: k === "plate" }); } // prettier-ignore
  // what the first breath tears off somebody's walk and carries past you: a cap, sheets of wash, a bucket, a stool, somebody's papers
  L.flies = ["cap", "sheet", "bucket", "sheet", "stool", "paper", "paper", "board", "paper", "sheet", "tin", "paper"].map((k, i) => {
    const m = new Mover("fly" + i, r, [0, -30, 0]), c = [C.ochre, C.teal, C.rust, C.wine, C.bone][i % 5]; // prettier-ignore
    if (k === "cap") m.box(-0.1, -0.04, -0.11, 0.1, 0.06, 0.11, [0.62, 0.36, 0.16], cloth), m.box(-0.08, 0.06, -0.09, 0.08, 0.1, 0.09, [0.55, 0.3, 0.13], cloth), m.box(-0.115, -0.06, -0.125, 0.115, -0.015, 0.125, [0.24, 0.32, 0.32], cloth);
    if (k === "sheet") for (let j = 0; j < 5; j++) m.box(-0.8 + j * 0.32, -0.5 + 0.07 * Math.sin(j * 1.9), -0.01 + 0.05 * Math.sin(j * 2.3), -0.48 + j * 0.32, 0.5 + 0.06 * Math.cos(j * 1.3), 0.01 + 0.05 * Math.sin(j * 2.3), c, cloth);
    if (k === "bucket") lungDisc(m, 0, 0, 0.15, -0.16, 0.16, C.teal, soft), lungDisc(m, 0, 0, 0.12, 0.16, 0.165, BLACK, soft);
    if (k === "stool") m.box(-0.18, 0.18, -0.18, 0.18, 0.22, 0.18, C.ochre, soft), [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => m.box(a * 0.15 - 0.02, -0.22, b * 0.15 - 0.02, a * 0.15 + 0.02, 0.18, b * 0.15 + 0.02, C.old, soft));
    if (k === "paper") m.box(-0.13, -0.003, -0.09, 0.13, 0.003, 0.09, [0.62, 0.58, 0.48], cloth);
    if (k === "board") m.box(-0.9, -0.02, -0.12, 0.9, 0.02, 0.12, C.rust, soft);
    if (k === "tin") lungDisc(m, 0, 0, 0.08, -0.1, 0.1, C.brass, soft);
    (m.mat = matMove(0, -30, 0)), (m.hidden = true), movers.push(m);
    return { m, k, i };
  });
  L.capOn = new Mover("capon", r, [0, -30, 0]), L.capOn.box(-0.1, -0.04, -0.11, 0.1, 0.06, 0.11, [0.62, 0.36, 0.16], cloth), L.capOn.box(-0.115, -0.06, -0.125, 0.115, -0.015, 0.125, [0.24, 0.32, 0.32], cloth), (L.capOn.hidden = true), movers.push(L.capOn);
  yield;
  // the plate that will lie on somebody's legs in the last breath
  L.fallen = new Mover("fallenplate", r, [94.6, -20, -9.7]), L.fallen.box(-0.8, 0, -0.75, 0.8, 0.07, 0.75, C.plate.map(v => v * 1.6), { ...o, kind: "deck", solid: false }), L.fallen.box(-0.8, 0.07, -0.08, 0.8, 0.14, 0.08, C.rust, soft), movers.push(L.fallen);
  // the strap that holds the strippers' plates
  L.strap = new Mover("strap", r, [82, 0, 9.3]), L.strap.box(-0.05, 0, -0.62, 0.05, 0.78, -0.56, C.red, { kind: "cloth", solid: false }), L.strap.box(-0.05, 0.74, -0.62, 0.05, 0.79, 0.9, C.red, { kind: "cloth", solid: false }), L.strap.box(-0.05, 0, 0.84, 0.05, 0.78, 0.9, C.red, { kind: "cloth", solid: false }), movers.push(L.strap);
  // the pit: water that never dries, fallen plates, a dead crane
  for (let i = 0; i < 26; i++) { const x = 46 + 70 * hash(i * 1.9), z = -7 + 14 * hash(i * 3.3); r.box(x - 0.6 - hash(i), -9.6, z - 0.5, x + 0.6 + hash(i * 2), -9.3 + 0.5 * hash(i * 5), z + 0.6, [C.old, C.rust, C.plate, C.teal][i % 4].map(v => v * 0.8), { ...soft, turn: [0.3 * hash(i), hash(i * 7) * 3, 0.3 * hash(i * 9)] }); } // prettier-ignore
  for (const [x, w] of [[60, 9], [80, 12], [101, 8]]) lungPuddle(r, x, -9.58, 0, w, 7);
  yield;
  // ---- light: small wind wheels feed them; so they swell with the breath, one after the other ----
  const amber = [1, 0.52, 0.2]; // prettier-ignore
  for (const [x, y, p, sh] of [[118.4, G + 2.3, 12, 1], [110, G + 2.3, 16, 0], [100.4, 4.4, 20, 1], [92.2, 2.7, 16, 1], [81.4, 2.7, 16, 1], [73.4, 2.7, 14, 0], [62, 2.7, 13, 0], [50, 2.7, 13, 0]]) (lampB(wallLamp(nw, x, y, { size: 2, power: p, reach: 11, c: amber, shadow: !!sh, fill: 0.3 }), 1.15, 0.2), wheel(nw, x + 0.6, y + 0.1));
  for (const [x, y, p, sh] of [[81, 2.7, 16, 1], [72.4, 2.7, 16, 0], [64.8, 2.7, 13, 0], [63.6, G + 2.3, 15, 1], [71.4, G + 2.3, 13, 0], [42, G + 2.4, 13, 0]]) (lampB(wallLamp(sw, x, y, { size: 2, power: p, reach: 11, c: amber, shadow: !!sh, fill: 0.3 }), 1.15, 0.2), wheel(sw, x - 0.6, y + 0.1));
  // cold light from high up: the crown has slits; it never changes
  for (const [x, z, d, p] of [[106, 4.4, [-0.3, -0.9, 0.3], 190], [92, -3, [0.1, -0.93, 0.36], 150], [78, 4, [0.25, -0.92, -0.3], 110]]) (r.box(x - 1.6, 16.28, z - 0.3, x + 1.6, 16.3, z + 0.3, [0.6, 0.78, 1], { glow: 0.3, solid: false, lampless: true, noShadow: true }), r.lamp(x, 15.6, z, { power: p, reach: 34, cone: 84, fill: 0.14, c: [0.5, 0.72, 1], dir: d, shadow: x > 80, bare: true }));
  L.mast = lampB(raidHang(r, 78, 0.8, 5.4, 16.4, { power: 24, reach: 11, c: amber, shadow: false }), 1.1, 0.2, 78);
  // for the last breath: what comes in when the wall is gone (cold, from outside), and two that only burn while it tears (81)
  L.sky = r.lamp(109, 7, 10.4, { power: 260, reach: 34, cone: 165, fill: 0.3, c: [0.62, 0.78, 1], dir: [0, -0.22, -1], shadow: false, bare: true, pure: true, on: 0 });
  L.tearLamp = r.lamp(84.5, 9.6, -7.9, { power: 60, reach: 34, cone: 120, fill: 0.25, c: [1, 0.62, 0.32], dir: [0.9, -0.25, 0.42], shadow: false, bare: true, pure: true, on: 0 });
  L.stayLamp = r.lamp(107.4, 11.2, -4.6, { power: 20, reach: 13, cone: 150, fill: 0.4, c: [1, 0.66, 0.36], dir: [0.8, 0.3, -0.5], shadow: false, bare: true, pure: true, on: 0 });
  // outside: behind the wall that will go. The dark, small lights, dead hulls going the same way
  r.box(30, -80, 90, 420, 120, 90.2, [0.012, 0.014, 0.024], { solid: false, rim: 0, wear: 0, noShadow: true });
  for (let i = 0; i < 850; i++) { const x = 60 + 320 * hash(i * 1.71), y = -70 + 170 * hash(i * 2.93), k = hash(i * 5.7), s = 0.09 + 0.26 * k * k * k; r.box(x - s, y - s, 89.7, x + s, y + s, 89.8, k > 0.8 ? [1, 0.75, 0.45] : [0.65, 0.78, 1], { glow: 0.6 + 1.3 * k, solid: false, lampless: true, noShadow: true }); } // prettier-ignore
  // (hulls of the dead fleet, black against a faint far light; here and there somebody's lamp)
  for (const [x, y, z, l, t, n] of [[104, 9, 60, 26, 0.12, 1], [126, -9, 74, 34, -0.05, 2], [96, -16, 50, 15, 0.3, 0], [150, 20, 80, 44, 0.2, 3], [196, 0, 76, 60, -0.08, 2], [262, 24, 84, 70, 0.1, 1], [180, -34, 82, 50, 0.16, 0]]) {
    for (let i = 0; i < 9; i++) { const w = l * (0.05 + 0.055 * (1 + Math.sin(i * 1.7 + x))) * (i % 8 ? 1 : 0.5); r.box(x + (l * i) / 9, y - w, z, x + (l * (i + 0.94)) / 9, y + w * 0.9, z + 3, [0.1, 0.125, 0.18].map(v => v * (0.7 + 0.5 * hash(i + x))), { glow: 0.2, lampless: true, solid: false, noShadow: true, turn: [0, 0, t], pivot: [x, y, z] }); if (i % 3 === 1) r.box(x + (l * (i + 0.4)) / 9, y + w, z + 1, x + (l * (i + 0.5)) / 9, y + w * 2.1, z + 1.3, [0.1, 0.125, 0.18], { glow: 0.16, lampless: true, solid: false, noShadow: true, turn: [0, 0, t], pivot: [x, y, z] }); } // prettier-ignore
    for (let i = 0; i < n; i++) { const u = x + l * (0.2 + 0.6 * hash(i * 3 + x)); r.box(u, y - 0.2, z - 0.1, u + 0.3, y + 0.1, z, [1, 0.62, 0.26], { glow: 1.2, lampless: true, solid: false, noShadow: true, turn: [0, 0, t], pivot: [x, y, z] }); } // prettier-ignore
  }
}
// a puddle not on y 0
function lungPuddle(r, x, y, z, w, d) {
  for (let i = 0; i < 5; i++) { const a = x + (hash(x + i) - 0.5) * w * 0.6, b = z + (hash(x * 2 + i) - 0.5) * d * 0.6, k = 0.4 + 0.5 * hash(i + x * 3); r.box(a - (w * k) / 2, y - 0.01, b - (d * k) / 2, a + (w * k) / 2, y + 0.004 + i * 0.002, b + (d * k) / 2, [0.05, 0.06, 0.09], { solid: false, wet: 1, rim: 0, noShadow: true }); } // prettier-ignore
}

// ---------- the pipes, the camp, the shaft ----------
function* lungSideSteps({ pipes, camp, shaft }, movers, L, { lampB, wheel }) {
  const C = LUNGC, G = LUNG_G, o = { wear: 1 }, soft = { wear: 1, solid: false }, amber = [1, 0.54, 0.22]; // prettier-ignore
  // ---- the pipes: a wall of throats, each as wide as somebody is long. Three have a plate you can shut
  {
    const r = pipes, h = 6, W = { c: [0.31, 0.27, 0.26], worn: 0.3, mix: 0.1 }; // prettier-ignore
    deckAndRoof(r, 82, -21.5, 93.5, -11.5, h, { plate: 1.45, worn: 1, c: [0.27, 0.24, 0.24], roof: [0.11, 0.1, 0.13] });
    yield;
    const n = bigWall(r, "N", -21.5, 82, 93.5, h, [], [], W, 13), s = bigWall(r, "S", -11.5, 82, 93.5, h, [[82.4, 83.7, 2.2], [91.2, 92.6, 2.2]], [], { ...W, top: 2.24 }, 17); // prettier-ignore
    yield;
    const w = bigWall(r, "W", 82, -21.5, -11.5, h, [], [], W, 19), e = bigWall(r, "E", 93.5, -21.5, -11.5, h, [], [], W, 23); // prettier-ignore
    raidArch(r, 0, -11.25, 82.4, 83.7, 2.2), raidArch(r, 0, -11.25, 91.2, 92.6, 2.2);
    yield;
    // the throats stand along the north wall, no two as high; their lips are bright
    L.pipes = [];
    for (let i = 0; i < 7; i++) {
      const x = 83.2 + i * 1.5, R = 0.62 - 0.05 * (i % 3), top = 3 + 2.6 * hash(i * 3.1 + 2), z = -20.6; // prettier-ignore
      for (let j = 0; j < 8; j++) { const a = (j / 8) * 6.283 + 0.39; r.box(x + Math.cos(a) * R - 0.27, 0.9, z + Math.sin(a) * R - 0.05, x + Math.cos(a) * R + 0.27, top, z + Math.sin(a) * R + 0.05, [C.brass.map(v => v * 0.55), C.rust, C.teal, C.old][i % 4].map(v => v * (0.75 + 0.4 * hash(i * 5 + j))), { ...soft, turn: [0, Math.PI / 2 - a, 0] }); } // prettier-ignore
      r.box(x - R * 0.7, 0, z - R * 0.7, x + R * 0.7, top + 0.1, z + R * 0.7, [0.05, 0.045, 0.055], { wear: 0 }), r.box(x - R - 0.12, 0, z - 0.4, x + R + 0.12, 0.92, z + R + 0.2, 15, o);
      r.box(x - 0.36, 1.55, z + R + 0.03, x + 0.36, 1.66, z + R + 0.16, C.brass, soft), r.box(x - 0.32, 1.66, z + R + 0.02, x + 0.32, 1.98, z + R + 0.06, BLACK, { solid: false, rim: 0 });
      if (i === 3 || i > 4) { const m = new Mover("damper" + i, r, [x, 0, z + R + 0.13]); m.box(-0.38, 0, -0.03, 0.38, 0.44, 0.03, C.plate.map(v => v * 1.4), soft), m.box(-0.06, 0.12, 0.03, 0.06, 0.3, 0.12, C.red, soft); movers.push(m), L.pipes.push({ m, x, z: z + R + 0.13, shut: 0, k: 0 }); m.at[1] = 2.1; } // prettier-ignore
    }
    // the plate that hangs in the way: a frame across the room, west of the throats' middle
    for (const [a, b] of [[-21.5, -15.6], [-13.8, -11.5]]) r.box(86.9, 0, a, 87.2, h, b, C.old, o), r.box(86.82, 0, a < -15 ? b - 0.1 : a, 87.28, 2.4, a < -15 ? b : a + 0.1, C.ochre, { ...o, kind: "hazard" }); // prettier-ignore
    r.box(86.9, 2.35, -15.6, 87.2, h, -13.8, C.old, o);
    L.lift = new Mover("lungplate", r, [87.05, 0, -14.7]);
    L.lift.box(-0.08, 0.02, -0.92, 0.08, 2.34, 0.92, C.rust, soft), L.lift.box(-0.12, 1.1, -0.9, 0.12, 1.25, 0.9, 15, soft), L.lift.box(-0.12, 0.02, -0.9, 0.12, 0.14, 0.9, C.ochre, { ...soft, kind: "hazard" }), movers.push(L.lift);
    pipeRun(r, [[87.05, 3.4, -20], [87.05, 3.4, -14.7]], 0.2, C.brass.map(v => v * 0.7), { joints: 1.5 });
    raidCrate(r, 90.4, -13.8, 1.3, 1.2, 1.1, C.ochre), raidCrate(r, 92.2, -17.6, 1.1, 1.5, 0.9, C.rust), raidCrate(r, 82.3, -17.4, 1.2, 1.2, 1.2, C.teal), raidCrate(r, 84.2, -13, 1.1, 0.8, 0.8, C.old);
    lampB(raidHang(r, 90, -17.2, 3.2, h, { power: 18, reach: 10, c: amber }), 1.1, 0.3), lampB(raidHang(r, 84.4, -16, 3, h, { power: 13, reach: 9, c: amber }), 1.1, 0.3), lampB(wallLamp(s, 90.2, 2.4, { size: 1.4, power: 6, reach: 6, c: amber }), 1, 0.4), wheel(s, 89.7, 2.5);
    L.strips.push(lungStrips(r, movers, 88.4, 4.6, -19, -13, 1.2, 41)), puddle(r, 88.8, -15.4, 1.6, 1);
    yield;
  }
  // ---- the camp: six people who sleep between what they cut
  {
    const r = camp, h = 3.6, W = { c: [0.32, 0.27, 0.25], worn: 0.3, mix: 0.25 }; // prettier-ignore
    deckAndRoof(r, 73, 11.5, 83, 19, h, { plate: 1.35, worn: 1, c: [0.29, 0.25, 0.24], roof: [0.14, 0.12, 0.13], gone: [[80, 17]] });
    yield;
    const n = hullWall(r, "N", 11.5, 73, 83, h, [[77, 79, 2.3]], { ...W, top: 2.34 }), s = hullWall(r, "S", 19, 73, 83, h, [], W), w = hullWall(r, "W", 73, 11.5, 19, h, [], W), e = hullWall(r, "E", 83, 11.5, 19, h, [], W); // prettier-ignore
    raidArch(r, 0, 11.25, 77, 79, 2.3);
    yield;
    // cut metal in piles, each with a chalk stroke; ribs of the cold lung among it
    for (const [x, z, a, b, m, c] of [[73.4, 12, 1.5, 2.2, 5, C.plate], [73.3, 14.8, 1.4, 1.8, 7, C.rust], [80.9, 12, 1.8, 1.7, 4, C.hide], [80.6, 17, 2, 1.6, 6, C.plate]]) for (let i = 0; i < m; i++) r.box(x + 0.1 * hash(i + x), i * 0.14, z + 0.1 * hash(i * 2 + z), x + a - 0.1 * hash(i * 3), i * 0.14 + 0.12, z + b - 0.1 * hash(i * 5), c.map(v => v * (0.8 + 0.6 * hash(i + x * 2))), { ...o, solid: i === m - 1 || i === 0 || i === 3 });
    for (const [x, z, c] of [[74, 17.9, C.wine], [76.2, 18.1, C.teal], [78.4, 17.9, C.ochre]]) (r.box(x, 0, z - 0.4, x + 1.8, 0.1, z + 0.4, c, { kind: "cloth", solid: false }), r.box(x + 1.4, 0.1, z - 0.3, x + 1.75, 0.22, z + 0.3, C.bone, { kind: "cloth", solid: false }));
    r.box(77.2, 0, 14.8, 78.6, 0.42, 16, C.rust, o), r.box(77.3, 0.42, 14.9, 78.5, 0.46, 15.9, C.old, o), modelAt(r, "bottle", 77.6, 0.46, 15.2, "N", { fixed: true, solid: false }), modelAt(r, "mug", 78.1, 0.46, 15.6, "N", { fixed: true, solid: false }), modelAt(r, "stool", 79.4, 0, 15.5, "W"), modelAt(r, "stool", 76.6, 0, 15.2, "E");
    // the cutter's bottles; a sack of copper
    for (const [i, x] of [82.1, 82.5].entries()) lungDisc(r, x, 15.6 + i * 0.1, 0.16, 0, 1.2, i ? C.red : C.teal, o);
    L.campLamp = raidHang(r, 78, 15.4, 1.95, h, { power: 13, reach: 7.5, c: [1, 0.6, 0.3] }), wallLamp(w, 15.6, 2, { size: 1.3, power: 5, reach: 5, c: amber, shadow: false }), footDirt(r, 78, 11.8, 78, 17, 0, 6);
    yield;
  }
  // ---- the shaft: the way out of the breath, straight up
  {
    const r = shaft, h = 11, W = { c: [0.27, 0.26, 0.29], worn: 0.35, mix: 0.1 }; // prettier-ignore
    deckAndRoof(r, 65.5, 11.5, 71, 16.5, h, { plate: 1.4, worn: 1, c: [0.22, 0.22, 0.24], roof: [0.08, 0.08, 0.1] });
    yield;
    const n = bigWall(r, "N", 11.5, 65.5, 71, h, [[67.4, 69, 2.3]], [[67, 70, G, G + 2.5]], { ...W, top: 2.34 }, 29), s = bigWall(r, "S", 16.5, 65.5, 71, h, [], [], W, 31); // prettier-ignore
    yield;
    const w = bigWall(r, "W", 65.5, 11.5, 16.5, h, [], [], W, 37), e = bigWall(r, "E", 71, 11.5, 16.5, h, [], [], W, 41); // prettier-ignore
    raidArch(r, 0, 11.25, 67.4, 69, 2.3), r.box(67, G - 0.3, 10.98, 70, G, 11.52, 15, { ...o, kind: "deck" });
    for (const x of [66.95, 69.95]) r.box(x, G, 10.95, x + 0.12, G + 2.5, 11.56, 15, o);
    // a great grating in the floor, dark under it; bright rings up the wall like a throat
    r.box(66, 0.002, 12.4, 70.5, 0.012, 16.2, BLACK, { solid: false, rim: 0 });
    for (let x = 66; x < 70.6; x += 0.3) r.box(x, 0.004, 12.4, x + 0.06, 0.03, 16.2, C.plate.map(v => v * 1.3), soft);
    for (const z of [12.4, 14.3, 16.14]) r.box(66, 0.004, z, 70.5, 0.036, z + 0.08, C.rust, soft);
    for (const y of [3.6, 5.6, 8.6, 10.2]) for (const [a, b, c, d] of [[65.5, 16.3, 71, 16.5], [65.5, 11.5, 65.7, 16.5], [70.8, 11.5, 71, 16.5]]) r.box(a, y, b, c, y + 0.2, d, C.ochre.map(v => v * 0.6), soft);
    L.strips.push(lungStrips(r, movers, 68.2, 10.8, 12.2, 16, 1.1, 51));
    L.shaftRags = [0, 1, 2, 3, 4, 5].map(i => { const m = new Mover("rag" + i, r, [66.4 + hash(i) * 3.6, 0.1, 13 + hash(i * 3) * 2.8]); m.box(-0.12, -0.006, -0.09, 0.12, 0.006, 0.09, [C.wine, C.bone, C.ochre][i % 3], { kind: "cloth", solid: false, noShadow: true }); movers.push(m); return { m, x: m.at[0], z: m.at[2], y: 0.05, v: 0 }; }); // prettier-ignore
    lampB(wallLamp(s, 68.2, 2.3, { size: 1.6, power: 9, reach: 8, c: amber }), 1.1, 0.35), lampB(wallLamp(e, 14, G + 1.8, { size: 1.6, power: 10, reach: 8, c: amber }), 1.1, 0.35);
    r.lamp(68.2, 10.6, 14, { power: 16, reach: 12, cone: 70, c: [0.5, 0.72, 1], shadow: false, bare: true, fill: 0.2 });
    yield;
  }
}

// ---------- the warm end ----------
function* lungWarmSteps({ valve, home, garden, wash }, movers, doors, L, { lampB, wheel }) {
  const C = LUNGC, G = LUNG_G, o = { wear: 1 }, soft = { wear: 1, solid: false }, amber = [1, 0.6, 0.3], cloth = { kind: "cloth", solid: false }; // prettier-ignore
  // ---- the valve house ----
  {
    const r = valve, h = 10.5, W = { c: [0.34, 0.28, 0.25], worn: 0.18, mix: 0.2, plate: 1.6 }; // prettier-ignore
    deckAndRoof(r, 24, -11.2, 39.5, 11.2, h, { plate: 1.55, worn: 1, c: [0.29, 0.25, 0.23], roof: [0.11, 0.1, 0.11] });
    yield;
    const n = bigWall(r, "N", -11.2, 24, 39.5, h, [], [], W, 43), s = bigWall(r, "S", 11.2, 24, 39.5, h, [], [], W, 47); // prettier-ignore
    yield;
    const w = bigWall(r, "W", 24, -11.2, 11.2, h, [[-0.64, 0.64, 2.17]], [], { ...W, top: 2.21 }, 53), e = bigWall(r, "E", 39.5, -11.2, 11.2, h, [[-10.34, -9.06, 2.17], [-2.4, 2.4, 2.75]], [[-2.4, 2.4, 2.7, 5.3], [9, 10.4, G, G + 2.3]], { ...W, top: 2.21 }, 59); // prettier-ignore
    yield;
    for (const x of [27.5, 32, 36.5]) (bigRib(r, 1, x, -11.2, 1, h, 5, C.rib, { thick: 0.5 }), x < 28 || bigRib(r, 1, x, 11.2, -1, h, 5, C.rib, { thick: 0.3 }));
    yield;
    // the landing you come in on, and the stair down
    raidWalk(r, 33, 8.3, 39.5, 11.15, G, [[33.2, 8.5], [36.4, 8.5], [39.2, 8.5]]), raidRail(r, 33, 8.36, 39.45, 8.36, G);
    lungStair(r, 25.7, 1, 9.62, 11.1, 0, G);
    for (const z of [8.92, 10.4]) r.box(39.4, G, z, 40.1, G + 2.3, z + 0.12, 15, o);
    r.box(39.4, G + 2.25, 8.92, 40.1, G + 2.45, 10.52, C.ochre, { ...o, kind: "hazard" });
    // the great clapper: a ring as high as a house door is twice, sewn to the lung behind it
    const q = { box: (...a) => r.box(...a) }, Y = 2.75, from = r.list.length; // prettier-ignore
    lungCone(q, 36.4, 2.55, 39.5, 2.75, 0.24, i => (i % 4 ? C.old : C.rust), soft), lungCone(q, 36.5, 2.62, 37.2, 2.62, 0.62, i => [0.33, 0.29, 0.27].map(v => v * (0.8 + 0.4 * hash(i * 3))), soft), lungCone(q, 36.36, 2.5, 36.56, 2.5, 0.5, C.ochre, soft);
    for (const b of r.list.slice(from)) (b.a[1] += Y, b.b[1] += Y, b.lo[1] += Y, b.hi[1] += Y); // prettier-ignore
    r.box(36.4, 0, -3.1, 37.3, 0.5, 3.1, C.old, o), r.box(36.2, 0, -3.2, 37.5, 0.14, 3.2, 15, o);
    for (const z of [-2.95, 2.55]) r.box(36.5, 0, z, 37.2, 2.8, z + 0.4, C.old, o);
    lungPane(r, 37.25, 0, -2.6, 37.35, 5.6, 2.6);
    // the light of the lung behind it: a round of skin that glows, and what comes through the leaves when they open
    const back = new Mover("lungback", r, [39.2, Y, 0]); // prettier-ignore
    lungCone(back, 0, 0.1, -0.5, 2.5, 0.05, i => [1, 0.42 + 0.1 * hash(i), 0.14], { glow: 0.055, solid: false, noShadow: true, lampless: true }), movers.push(back);
    L.valveLight = r.lamp(36.9, Y, 0, { power: 70, reach: 17, cone: 150, fill: 0.3, c: [1, 0.46, 0.16], dir: [-1, -0.12, 0], shadow: true, bare: true, pure: true });
    L.valveLight.faces = back.list, (L.back = back);
    // the two leaves on their pin: dark metal nobody makes any more, bright at the lip where they meet
    L.leaf = [-1, 1].map(s => {
      const m = new Mover("leaf" + s, r, [36.75, Y, 0]); // prettier-ignore
      for (let i = 0; i < 8; i++) { const y0 = -2.24 + i * 0.56, y = y0 + 0.28, z = Math.sqrt(Math.max(0.1, 2.3 * 2.3 - y * y)); m.box(-0.07, y0, s * 0.09, 0.07, y0 + 0.555, s * z, [0.21, 0.22, 0.27].map(v => v * (0.9 + 0.25 * hash(i + s))), { ...soft, kind: "steel" }); } // prettier-ignore
      for (const y of [-1.3, 0, 1.3]) m.box(-0.13, y - 0.09, s * 0.05, 0.13, y + 0.09, s * 1.7, C.brass, soft);
      m.box(-0.1, -2.2, s * 0.05, 0.1, 2.2, s * 0.14, [0.75, 0.68, 0.5], soft), m.mat = matMove(36.75, Y, 0), movers.push(m);
      return m;
    });
    r.box(36.62, 0.4, -0.08, 36.88, 5.2, 0.08, [0.5, 0.42, 0.28], soft);
    // four dogs hold the pin's collar: big red handles
    L.dogs = [[0.62, -0.55], [0.62, 0.55], [1.02, -0.55], [1.02, 0.55]].map(([y, z], i) => { const m = new Mover("dog" + i, r, [36.3, y, z]); m.box(-0.1, -0.06, -0.24, 0.05, 0.06, 0.24, C.red, soft), m.box(-0.06, -0.1, -0.07, 0.16, 0.1, 0.07, 15, soft), movers.push(m); return m; }); // prettier-ignore
    r.box(36.32, 0.5, -0.35, 36.6, 1.2, 0.35, C.plate.map(v => v * 1.2), soft);
    yield;
    // whoever minds it: a stool, a shelf of oil tins, a blanket, a worn step; strokes on the wall, thousands
    r.box(34.9, 0, -1.3, 36.2, 0.16, 1.3, [0.42, 0.33, 0.25], { ...o, kind: "deck" }), modelAt(r, "stool", 34.4, 0, 2.6, "E"), r.box(33.9, 0, 3.4, 35.6, 0.5, 4.1, C.old, o), r.box(33.95, 0.5, 3.45, 35.5, 0.6, 4.05, C.ochre, cloth);
    for (let i = 0; i < 7; i++) lungDisc(r, 37.7 + (i % 2) * 0.35, 4.2 + i * 0.32, 0.09, 0, 0.24 + 0.1 * hash(i), [C.teal, C.rust, C.brass][i % 3], soft);
    r.box(37.4, 0, 3.9, 38.4, 0.06, 6.8, C.old, soft);
    for (let i = 0; i < 160; i++) { const u = -8 + (i % 40) * 0.12 + Math.floor((i % 40) / 5) * 0.08, v = 1.86 - Math.floor(i / 40) * 0.3; n(32 + u * 0.6, v, 0.046, 32.02 + u * 0.6, v + 0.2, 0.05, [0.7, 0.64, 0.54], SOFT); } // prettier-ignore
    L.crateAt = [33.6, 0, -2.6];
    // the lamp somebody sets down when all others are out
    L.hand = new Mover("handlamp", r, [31.7, -20, -0.25]), L.hand.box(-0.09, 0, -0.09, 0.09, 0.05, 0.09, C.old, soft), L.hand.box(-0.06, 0.05, -0.06, 0.06, 0.22, 0.06, [1, 0.62, 0.26], { glow: 1.1, solid: false, lampless: true }), L.hand.box(-0.09, 0.22, -0.09, 0.09, 0.26, 0.09, C.old, soft), L.hand.box(-0.07, 0.36, -0.01, 0.07, 0.38, 0.01, 15, soft);
    for (const x of [-0.07, 0.055]) L.hand.box(x, 0.24, -0.008, x + 0.015, 0.37, 0.008, 15, soft);
    movers.push(L.hand);
    L.handLamp = r.lamp(31.7, 0.42, -0.25, { power: 15, reach: 10, cone: 179, fill: 0.5, c: [1, 0.62, 0.3], dir: [0, 1, 0], shadow: false, bare: true, pure: true, on: 0 });
    // pipes that carry the breath on to the west wall
    for (const [z, y, R] of [[-4.6, 4.4, 0.55], [4.6, 4.4, 0.55]]) (pipe(r, [24, y, z], [38.6, y, z], R, C.teal, { joints: 3 }), r.box(38, y - 1.7, z - 0.5, 39.5, y + 0.7, z + 0.5, C.old, o));
    raidCrate(r, 25, -10.4, 1.6, 1.3, 1.2, C.ochre), raidCrate(r, 27, -10.6, 1.2, 1.1, 0.9, C.teal), raidCrate(r, 30.6, -10.8, 1.4, 0.9, 1.5, C.rust);
    lampB(raidHang(r, 30, 0, 4.6, h, { power: 30, reach: 12, c: amber }), 0.5, 0.65), lampB(wallLamp(w, 2.6, 2.2, { size: 1.6, power: 9, reach: 8, c: amber }), 0.4, 0.7), lampB(wallLamp(e, -8, 2.6, { size: 1.5, power: 8, reach: 7, c: amber }), 0.5, 0.6), lampB(wallLamp(s, 35, G + 1.9, { size: 1.5, power: 9, reach: 7, c: amber }), 0.5, 0.6);
    L.strips.push(lungStrips(r, movers, 33.4, 7.6, -7, 7, 1.3, 61, [C.ochre, C.bone, C.wine, C.moss]));
    lungBar(e, 6.2, 0), lungBar(e, -5.6, 0), footDirt(r, 25, 0, 34, 0, 0, 12), footDirt(r, 38.6, -9.7, 28, -2, 0, 7);
    doors.north = slideDoorZ([valve, L.hall || r], movers, 39.75, -9.7, { name: "north", c: [0.5, 0.33, 0.2], bare: 20 });
    // its bolts are on this side
    L.bolts = new Mover("lungbolts", r, [39.16, 0, -9.7]);
    for (const y of [0.7, 1.5]) L.bolts.box(-0.04, y, -0.8, 0.04, y + 0.12, 0.8, C.rust, soft), L.bolts.box(-0.07, y - 0.05, 0.3, 0.05, y + 0.17, 0.42, C.brass, soft);
    movers.push(L.bolts);
    doors.warm = slideDoorZ([home, valve], movers, 23.75, 0, { name: "warm", c: [0.62, 0.4, 0.18], bare: 22 });
    yield;
  }
  // ---- where they live ----
  {
    const r = home, h = 5.2, W = { c: [0.4, 0.33, 0.26], worn: 0.12, mix: 0.25, plate: 1.6 }; // prettier-ignore
    deckAndRoof(r, 1, -9, 23.5, 9, h, { plate: 1.5, worn: 0.9, c: [0.36, 0.3, 0.25], roof: [0.17, 0.14, 0.13], hang: [[4, -3]] });
    yield;
    const n = bigWall(r, "N", -9, 1, 23.5, h, [[13.9, 16.1, 2.4]], [], { ...W, top: 2.44 }, 71), s = bigWall(r, "S", 9, 1, 23.5, h, [[11.36, 12.64, 2.17]], [], { ...W, top: 2.21 }, 73); // prettier-ignore
    yield;
    const w = bigWall(r, "W", 1, -9, 9, h, [], [], W, 79), e = bigWall(r, "E", 23.5, -9, 9, h, [[-0.64, 0.64, 2.17]], [], { ...W, top: 2.21 }, 83); // prettier-ignore
    yield;
    for (const x of [5.4, 10.4, 17.6]) (bigRib(r, 1, x, 9, -1, h, 3.6, C.bone, { thick: 0.3 }), bigRib(r, 1, x, -9, 1, h, 3.6, C.bone, { thick: 0.3 }));
    raidArch(r, 0, -9.25, 13.9, 16.1, 2.4);
    // the great pipes come through the wall: the whole room is fed by them; rags on their lips
    for (const z of [-4.6, 4.6]) (pipe(r, [17.6, 4.4, z], [23.5, 4.4, z], 0.55, C.teal, { joints: 2.4 }), r.box(17.5, 3.75, z - 0.62, 17.7, 5.05, z + 0.62, C.brass, soft), r.box(17.44, 3.9, z - 0.46, 17.5, 4.9, z + 0.46, BLACK, { solid: false, rim: 0 }), L.strips.push(lungStrips(r, movers, 17.2, 4.95, z - 0.5, z + 0.5, 0.8, 71 + z, [C.wine, C.ochre, C.bone])));
    yield;
    for (const [x, z, d, q] of [[1.5, -8.95, 1, 3], [4, -8.95, 1, 7], [6.5, -8.95, 1, 11], [17.4, -8.95, 1, 13], [19.9, -8.95, 1, 23], [1.5, 8.95, -1, 17], [4, 8.95, -1, 29], [6.5, 8.95, -1, 31], [14.6, 8.95, -1, 37], [17.1, 8.95, -1, 41]]) (lungHome(r, x, z, d, q), q % 3 || (yield)); // prettier-ignore
    yield;
    // the long table, made out of one of the lung's own ribs; nineteen places, no two seats alike
    r.box(8, 0.7, -0.75, 15.4, 0.77, 0.75, [0.44, 0.32, 0.22], o), r.box(8, 0.62, -0.1, 15.4, 0.7, 0.1, C.old, o);
    for (const x of [8.6, 11.6, 14.6]) r.box(x, 0, -0.5, x + 0.14, 0.7, 0.5, C.rust, o);
    for (let i = 0; i < 9; i++) for (const q of [-1, 1]) { const x = 8.2 + i * 0.8, k = hash(i * 3 + q); if (k > 0.55) modelAt(r, "stool", x + 0.3, 0, q * 1.2, q < 0 ? "N" : "S"); else r.box(x + 0.05, 0, q * 1.2 - 0.2, x + 0.52, 0.4 + 0.06 * k, q * 1.2 + 0.2, [C.ochre, C.teal, C.old, C.wine][Math.floor(k * 7) % 4], o); if (k > 0.2) lungDisc(r, x + 0.3, q * 0.45, 0.1, 0.77, 0.82, [C.bone, C.teal, C.rust][(i + (q > 0 ? 1 : 0)) % 3], soft); } // prettier-ignore
    modelAt(r, "bottle", 10.6, 0.77, 0.05, "N", { fixed: true, solid: false }), modelAt(r, "bottle", 13.3, 0.77, -0.1, "N", { fixed: true, solid: false });
    // supper: soup in the bowls, a big dish of roots, flat bread torn up, a lamp; and the cloth that is being folded
    for (let i = 0; i < 9; i++) for (const q of [-1, 1]) { const x = 8.5 + i * 0.8; hash(i * 3 + q) > 0.2 && lungDisc(r, x, q * 0.45, 0.082, 0.8, 0.823, [0.42, 0.21, 0.08], soft); } // prettier-ignore
    lungDisc(r, 11.3, -0.02, 0.24, 0.77, 0.83, C.teal, soft);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, R = 0.05 + 0.016 * i; r.box(11.3 + Math.cos(a) * R - 0.04, 0.83, -0.02 + Math.sin(a) * R - 0.035, 11.3 + Math.cos(a) * R + 0.04, 0.88 + 0.025 * hash(i), -0.02 + Math.sin(a) * R + 0.035, i % 3 ? [0.6, 0.33, 0.14] : [0.5, 0.4, 0.22], { ...soft, turn: [0, a, 0] }); } // prettier-ignore
    for (const [x, z, a] of [[8.95, 0.05, 0.4], [10.1, -0.12, 1.3], [12.0, 0.2, 2.2], [14.2, 0.06, 0.9], [14.9, -0.1, 0.2]]) for (let i = 0; i < 3; i++) r.box(x - 0.1 + 0.02 * i, 0.77 + i * 0.022, z - 0.08, x + 0.1 - 0.03 * i, 0.79 + i * 0.022, z + 0.08, [0.56, 0.41, 0.22].map(v => v * (1 - 0.1 * i)), { ...soft, turn: [0, a + i * 0.5, 0] }); // prettier-ignore
    r.box(19.7, 0.78, -7.4, 20.5, 0.84, -6.4, [0.42, 0.31, 0.21], o), r.box(19.8, 0, -7.3, 19.9, 0.78, -7.2, C.rust, o), r.box(20.3, 0, -6.6, 20.4, 0.78, -6.5, C.rust, o), r.box(20.3, 0, -7.3, 20.4, 0.78, -7.2, C.rust, o), r.box(19.8, 0, -6.6, 19.9, 0.78, -6.5, C.rust, o);
    for (let i = 0; i < 5; i++) r.box(20.12, 0.84 + i * 0.05, -7.3, 20.45, 0.885 + i * 0.05, -6.95, [C.wine, C.bone, C.ochre, C.teal, C.old][i], cloth);
    r.box(19.74, 0.84, -7.2, 20.05, 0.92, -6.6, C.ochre, cloth);
    yield;
    // the stove and its pot
    r.box(19.2, 0, 2.2, 21, 0.86, 3.6, [0.2, 0.17, 0.17], o), r.box(19.1, 0.86, 2.1, 21.1, 0.92, 3.7, C.rust, o), r.box(19.18, 0.3, 2.5, 19.2, 0.62, 3.3, [1, 0.44, 0.13], { glow: 0.35, solid: false }), lungDisc(r, 20.1, 2.9, 0.42, 0.92, 1.35, C.plate.map(v => v * 1.2), soft), pipe(r, [20.8, 0.9, 3.4], [20.8, h, 3.4], 0.1, C.old, { joints: 1.6 });
    L.fire = r.lamp(18.9, 0.5, 2.9, { power: 6, reach: 5.5, c: [1, 0.42, 0.14], dir: [-1, 0.1, 0], cone: 170, shadow: false, fill: 0.5 });
    r.box(21.6, 0.9, 1.6, 23.4, 0.95, 2.2, C.old, soft), n; // prettier-ignore
    L.bowl = new Mover("lungbowl", r, [18.95, 0.95, 2.35]), lungDisc(L.bowl, 0, 0, 0.1, 0, 0.055, C.teal, soft), (L.soup = new Mover("lungsoup", r, [18.95, 0.95, 2.35])), lungDisc(L.soup, 0, 0, 0.083, 0.03, 0.058, [0.42, 0.21, 0.08], soft), movers.push(L.bowl, L.soup);
    r.box(18.7, 0.9, 2.14, 19.2, 0.95, 2.56, C.old, soft);
    // the children's corner: rugs of old skin, blocks, the wind drawn many times, all as the same two arrows of lines; heights on a post
    r.box(2, 0, -5.6, 6.4, 0.03, -2, C.hide, cloth), r.box(2.4, 0.03, -5.2, 5.9, 0.045, -2.4, C.ochre.map(v => v * 0.7), cloth);
    for (let i = 0; i < 8; i++) r.box(3 + hash(i) * 2.6, 0.045, -4.8 + hash(i * 3) * 2, 3.2 + hash(i) * 2.6, 0.2 + 0.1 * hash(i * 2), -4.6 + hash(i * 3) * 2, [C.wine, C.teal, C.bone, C.brass][i % 4], { ...soft, turn: [0, i, 0] });
    for (let i = 0; i < 7; i++) paperSheet(w, -6 + i * 0.62, 1.1 + 0.25 * (i % 3), 0.42, 0.34, 101 + i * 7);
    heightMarks(w, -1.2, 0.046, 11);
    // washing: it lifts, all of it, twenty times... whenever the breath comes
    const dye = [[0.44, 0.24, 0.15], [0.52, 0.45, 0.35], [0.2, 0.3, 0.32], [0.36, 0.36, 0.24], [0.36, 0.18, 0.17], [0.58, 0.42, 0.2]]; // prettier-ignore
    for (const [x, y, a, b, q] of [[6.6, 3.5, -8, -1.6, 3], [8.4, 3.9, 1.6, 8, 7], [11.8, 4.1, -8, -1.4, 13], [12.9, 3.7, 1.5, 7.4, 19], [18.4, 3.6, -7.6, -5.6, 23], [3.4, 3.7, 1.4, 7.8, 29]]) {
      const m = new Mover("washing", r, [x, y, 0]), k = Math.round((b - a) / 0.62); // prettier-ignore
      cable(r, [x, y + 0.02, a], [x, y + 0.02, b], 0, BLACK, 0.008);
      for (let i = 0; i < k; i++) { const z = lerp(a, b, (i + 0.5) / k), l = 0.5 + 0.55 * hash(q + i * 3), u = 0.17 + 0.09 * hash(q * 2 + i), c = dye[Math.floor(hash(q + i * 7) * 5.99)]; m.box(-0.012, -l, z - u, 0.012, 0, z + u, c, { ...cloth, noShadow: false }); if (hash(i + q) > 0.4) for (const e2 of [-1, 1]) m.box(-0.012, -l * 0.5, z + e2 * u, 0.012, -0.02, z + e2 * (u + 0.1), c.map(v => v * 0.85), cloth); } // prettier-ignore
      Object.assign(m, { strip: true, washing: true, hang: 0, hv: 0, seed: q, x0: x, y0: y }), movers.push(m), L.strips.push(m), L.wash.push(m);
    }
    yield;
    // mats sewn out of whatever wore out last: none is square
    for (const [x0, z0, x1, z1, c, q] of [[16.8, -2, 20.6, 1.2, C.wine, 3], [7, -3.8, 11, -1.7, C.teal, 5], [12.4, 1.9, 16.6, 4.6, C.ochre, 9], [5.4, 4.8, 9.4, 7.6, C.rust, 11], [17.8, -6.8, 22, -4, C.moss, 17]]) {
      r.box(x0, 0.002, z0, x1, 0.016, z1, c.map(v => v * 0.62), cloth);
      for (let i = 0; i < 9; i++) { const u = lerp(x0, x1 - 0.7, hash(q + i)), v = lerp(z0, z1 - 0.6, hash(q * 3 + i * 2.1)); r.box(u, 0.016, v, u + 0.4 + 0.5 * hash(i * q), 0.02 + i * 0.0012, v + 0.3 + 0.5 * hash(i + q * 5), [C.wine, C.teal, C.bone, C.ochre, C.rust][(i + q) % 5].map(k => k * 0.8), cloth); } // prettier-ignore
    }
    // pots, a basket of roots, a stack of bowls
    for (const [x, z, R, h2, c] of [[22.6, 4.4, 0.3, 0.55, C.rust], [22.0, 5.1, 0.24, 0.4, C.teal], [22.8, 5.7, 0.34, 0.7, C.old], [18.2, 6, 0.32, 0.45, C.brass], [2, -8, 0.28, 0.5, C.teal], [21.8, -8, 0.36, 0.8, C.rust]]) (lungDisc(r, x, z, R, 0, h2, c, o), lungDisc(r, x, z, R * 0.8, h2, h2 + 0.01, BLACK, soft));
    for (let i = 0; i < 6; i++) lungDisc(r, 19.6, 3.35, 0.1, 0.92 + i * 0.035, 0.95 + i * 0.035, i % 2 ? C.bone : C.teal, soft);
    // a workbench where sails are sewn
    r.box(1.3, 0.72, 2, 2.4, 0.78, 5.4, [0.42, 0.31, 0.21], o), r.box(1.4, 0, 2.1, 1.5, 0.72, 2.2, C.rust, o), r.box(2.2, 0, 5.2, 2.3, 0.72, 5.3, C.rust, o), r.box(1.5, 0.78, 2.4, 2.5, 0.84, 4.4, [0.56, 0.44, 0.3], cloth), r.box(2.38, 0.2, 2.6, 2.44, 0.84, 4.1, [0.5, 0.36, 0.24], cloth), modelAt(r, "stool", 3, 0, 3.6, "W");
    for (const [x, z, y, p, sh] of [[11.6, 0, 2.5, 26, 1], [4.2, -3.8, 2.7, 13, 1], [20.4, 0.4, 2.6, 15, 0], [4.4, 4.6, 2.5, 13, 0], [17, -5.6, 2.6, 12, 0]]) lampB(raidHang(r, x, z, y, h, { power: p * 1.9, reach: 11, c: [1, 0.66, 0.36], shadow: !!sh, fill: 0.4 }), 0.35, 0.78);
    bigString(r, [1.4, 3.7, -6.5], [17.5, 4.3, 1], 0.4, 26), bigString(r, [5.4, 4.2, 8], [22, 4, -3], 0.5, 24);
    footDirt(r, 23, 0, 16, 0.6, 0, 7), footDirt(r, 15, -8.6, 15, -1.6, 0, 7);
    // plants in tins wherever there is light
    const pm = new Mover("plants0", r, [0, 1.0, 0]); // prettier-ignore
    for (const [i, [x, y, z]] of [[9.4, 0.77, 0.1], [12.3, 0.77, 0.12], [22.4, 0.95, 1.9], [21.9, 0.95, 1.9], [1.8, 0.78, 5.1]].entries()) { lungDisc(r, x, z, 0.1, y, y + 0.16, [C.rust, C.teal, C.brass][i % 3], soft); pm.box(x - 0.08, y - 0.86, z - 0.08, x + 0.08, y - 0.85, z + 0.08, [0.1, 0.07, 0.05], soft); lungPlant({ box: (a, b, c, d, e2, f, col, q) => pm.box(a, b - 1, c, d, e2 - 1, f, col, { ...q, pivot: q.pivot && [q.pivot[0], q.pivot[1] - 1, q.pivot[2]] }) }, x, y + 0.14, z, 0.36, i * 5 + 3); } // prettier-ignore
    movers.push(pm);
    doors.wash = slideDoor([home, wash], movers, 12, 9.25, { name: "wash", c: [0.36, 0.42, 0.4], bare: 16 });
    yield;
  }
  // ---- the garden ----
  {
    const r = garden, h = 3.8, W = { c: [0.31, 0.34, 0.27], worn: 0.15, mix: 0.15 }; // prettier-ignore
    deckAndRoof(r, 5, -20, 21, -9.5, h, { plate: 1.5, worn: 1, c: [0.27, 0.26, 0.21], roof: [0.15, 0.16, 0.14] });
    yield;
    hullWall(r, "N", -20, 5, 21, h, [], W), hullWall(r, "S", -9.5, 5, 21, h, [[13.9, 16.1, 2.4]], { ...W, top: 2.44 });
    yield;
    hullWall(r, "W", 5, -20, -9.5, h, [], W), hullWall(r, "E", 21, -20, -9.5, h, [], W);
    L.strips.push(lungStrips(r, movers, 15, 2.5, -9.6, -9.4, 0.4, 87));
    for (const [j, z] of [-18.6, -16, -13.4].entries()) {
      for (const [a, b] of [[6, 12.6], [14.4, 20.2]]) {
        r.box(a, 0, z - 0.62, b, 0.5, z + 0.62, [C.rust, C.old, C.teal][j], o), r.box(a + 0.08, 0.5, z - 0.54, b - 0.08, 0.53, z + 0.54, [0.09, 0.06, 0.045], { kind: "cloth", solid: false }), r.box(a, 0.44, z - 0.66, b, 0.54, z - 0.6, C.brass.map(v => v * 0.8), soft), r.box(a, 0.44, z + 0.6, b, 0.54, z + 0.66, C.brass.map(v => v * 0.8), soft);
        const m = new Mover("plants" + j + a, r, [0, 0.53, z]); // prettier-ignore
        for (let i = 0; i * 0.42 < b - a - 0.5; i++) lungPlant({ box: (x0, y0, z0, x1, y1, z1, c, q) => m.box(x0, y0, z0, x1, y1, z1, c, q) }, a + 0.3 + i * 0.42, 0, (hash(i * 3 + j) - 0.5) * 0.7, [0.45, 0.85, 1.15][j], i * 3.1 + j * 17 + a);
        movers.push(m), L.plants.push(m);
        r.box(a + 0.4, 2.55, z - 0.16, b - 0.4, 2.62, z + 0.16, [0.95, 0.9, 0.7], { glow: 0.42, solid: false, lampless: true }), r.box(a + 0.3, 2.62, z - 0.24, b - 0.3, 2.68, z + 0.24, 15, soft);
        for (const x of [a + 0.6, b - 0.6]) r.box(x - 0.01, 2.68, z - 0.01, x + 0.01, h, z + 0.01, BLACK, soft);
        lampB(r.lamp((a + b) / 2, 2.5, z, { power: 11, reach: 6.5, cone: 176, c: [1, 0.88, 0.6], pure: true, shadow: j === 1, fill: 0.4 }), 0.25, 0.85);
        yield;
      }
    }
    puddle(r, 13.4, -15, 1.2, 1.6), puddle(r, 13.6, -18.4, 0.9, 0.9), footDirt(r, 15, -9.7, 13.4, -18, 0, 8);
    lungDisc(r, 20.2, -10.4, 0.42, 0, 0.95, C.teal, o), pipeRun(r, [[5, 3.4, -10], [21, 3.4, -10]], 0.09, C.teal, { joints: 2.4 });
  }
  yield;
  // ---- the wash-house: warm fog, tubs, nobody hears you here but who sits beside you ----
  {
    const r = wash, h = 2.8, W = { c: [0.32, 0.36, 0.35], worn: 0.2, mix: 0.2 }; // prettier-ignore
    deckAndRoof(r, 7, 9.5, 17, 15.5, h, { plate: 1.3, worn: 1, c: [0.25, 0.26, 0.26], roof: [0.16, 0.16, 0.17] });
    yield;
    const n = hullWall(r, "N", 9.5, 7, 17, h, [[11.36, 12.64, 2.17]], { ...W, top: 2.21 }), s = hullWall(r, "S", 15.5, 7, 17, h, [], W); // prettier-ignore
    hullWall(r, "W", 7, 9.5, 15.5, h, [], W), hullWall(r, "E", 17, 9.5, 15.5, h, [], W);
    bigPump(r, 8, 14.4, 3.2, 0.72, 5);
    for (const [x, z, c] of [[13.4, 14.4, C.rust], [15.4, 14.2, C.teal]]) (lungDisc(r, x, z, 0.7, 0, 0.72, c, o), lungDisc(r, x, z, 0.6, 0.72, 0.73, [0.2, 0.24, 0.26], { ...soft, wet: 1 }), lungDisc(r, x, z, 0.74, 0.66, 0.74, C.brass.map(v => v * 0.8), soft));
    r.box(9, 0.4, 10, 11, 0.46, 10.5, [0.42, 0.31, 0.21], o), r.box(9.1, 0, 10.1, 9.2, 0.4, 10.4, C.rust, o), r.box(10.8, 0, 10.1, 10.9, 0.4, 10.4, C.rust, o), r.box(13.2, 0.4, 10, 15.4, 0.46, 10.5, [0.42, 0.31, 0.21], o), r.box(13.3, 0, 10.1, 13.4, 0.4, 10.4, C.rust, o), r.box(15.2, 0, 10.1, 15.3, 0.4, 10.4, C.rust, o);
    washLine(r, 7.4, 12.2, 16.6, 12.2, 2.45, 9, 91, 0.06);
    puddle(r, 13.8, 12.9, 2, 1.2), puddle(r, 10, 12.4, 1.2, 0.9);
    wallLamp(s, 11.8, 1.95, { size: 1.5, power: 12, reach: 7, c: [1, 0.62, 0.34] }), ceilingLamp(r, 14, 11.6, h, { w: 0.8, d: 0.34, power: 8, reach: 6, c: [1, 0.66, 0.4], fail: "dip", failing: 0.2 });
  }
  yield;
}
// something solid you don't see
const lungPane = (r, x0, y0, z0, x1, y1, z1) => r.box(x0, y0, z0, x1, y1, z1, BLACK, { wear: 0, rim: 0, noShadow: true, gone: false, kind: "glass" });

// ---------- who lives here ----------
const lungAtEase = () => LUNG.s && LUNG.s.home && !LUNG.s.end && !TALK.on && !STAGE.on && BODY.x < 23; // (they talk among themselves)
addLife("lung", () => {
  const S = Math.PI / 2, N = -S, W = Math.PI, down = [0, -1, 0], at = (id, x, z, yaw, more = {}) => ({ id, ...FOLK[id], x, z, yaw, ...more }), sit = (x, z, yaw, h = 0.45) => ({ seat: { x, z, h, yaw }, arms: ["lap", "lap"], drop: 0.12 }); // prettier-ignore
  return {
    people: [
      at("lungmiri", 32.4, 1.6, 0), at("lungsefa", 16.8, 1.7, 0), at("lungdan", 3.7, 3.6, W, sit(3.45, 3.6, W)), at("lungikka", 18.75, 2.95, 0), at("lungbo", 13.5, -15.2, W), at("lungnahla", 10.1, -1.7, S, sit(10.1, -1.24, S)),
      at("lungteo", 4.6, -3.2, W), at("lungpell", 12.6, 1.7, N, sit(12.6, 1.24, N)), at("lungrue", 13.1, 12.9, S), at("lungabe", 9.3, 1.7, N, sit(9.3, 1.24, N)), 
      at("lungoda", 8.5, -1.7, S, sit(8.5, -1.24, S)), at("lungwim", 11.7, -1.7, S, sit(11.7, -1.24, S)), at("lungtass", 13.3, -1.7, S, sit(13.3, -1.24, S)), at("lungkoro", 10.9, 1.7, N, sit(10.9, 1.24, N)), at("lungfen", 14.1, 1.7, N, sit(14.1, 1.24, N)), at("lungsol", 14.9, -1.7, S, sit(14.9, -1.24, S)),
      at("lunghild", 19.2, -6.9, 0), at("lungjun", 7.6, -6.2, 2.4), at("lungmika", 3.3, -2.9, 0),
      { ...at("lungmardu", 94.6, -10.3, 0), hidden: true }, { ...at("lunglenn", 60.7, -10.3, 0), hidden: true },
    ],
    items: [], furniture: [],
    keeps: { lung: { save: lungSave, load: lungLoad } },
    scenes: {
      lungstove: { auto: true, loop: true, acts: { lungikka: [["touch", 0, [19.75, 1.42, 2.9], down, 0.8, 0.8, "palm", [1, 0, 0]], ["look", [20.1, 1.2, 2.9]], ["wait", 5], ["rest", 0, 0.7], ["look", [12, 1, 0]], ["wait", 4]] } },
      lungsew: { auto: true, loop: true, acts: { lungdan: [["look", [2, 0.9, 3.4]], ["touch", 1, [2.36, 0.9, 3.5], down, 0.7, 0.5, "pinch", [-1, 0, 0]], ["wait", 2.2], ["rest", 1, 0.9], ["wait", 1.2]] } },
      lungrows: { auto: true, loop: true, acts: { lungbo: [["walk", [[13.5, -15.4]], 0.7, W], ["touch", 1, [12.75, 0.95, -15.7], down, 0.8, 0.4, "pinch", [-1, 0, 0]], ["wait", 4], ["rest", 1, 0.7], ["walk", [[13.5, -17.6]], 0.7, 0], ["wait", 5]] } },
      lungtalk: { auto: true, loop: true, acts: { lungnahla: [["look", [12.6, 1.3, 1.2]], ["wait", 6], ["look", [4.6, 1, -3.4]], ["wait", 4]] } },
      lungold: { auto: true, loop: true, acts: { lungpell: [["look", [10.1, 1.3, -1.2]], ["wait", 5], ["look", [12, 0.9, 0]], ["wait", 6]] } },
      lungabet: { auto: true, loop: true, acts: { lungabe: [["look", [9.3, 0.8, 0.2]], ["wait", 7], ["look", [12, 2.5, 0]], ["wait", 3]] } },
      lungplay: { auto: true, loop: true, acts: { lungteo: [["walk", [[4.6, -3.2]], 1, W], ["wait", 3], ["walk", [[5.6, -4.8]], 1.3, 2.4], ["wait", 4], ["walk", [[3.4, -5.6]], 1.3, W], ["wait", 3]] } },
      // supper: a hand to the bowl, a look at who speaks, and now and then a word over the table (not with you in a talk, and not once the valve is out)
      ...Object.fromEntries([["oda", 8.5, -1, 0, [9.3, 1.25, 1.2]], ["wim", 11.7, -1, 1, [12.6, 1.3, 1.2]], ["tass", 13.3, -1, 0, [14.1, 1.3, 1.2]], ["koro", 10.9, 1, 1, [11.7, 1.35, -1.2]], ["fen", 14.1, 1, 0, [13.3, 1.3, -1.2]], ["sol", 14.9, -1, 1, [14.1, 1.3, 1.2]]].map(([id, x, q, i, to], n) => ["lungeat" + id, { auto: true, loop: true, acts: { ["lung" + id]: [["wait", 0.7 * n], ["look", [x, 0.85, q * 0.4]], ["touch", i, [x + (q > 0 ? 1 : -1) * (i ? 0.13 : -0.13) * -1, 0.84, q * 0.6], down, 0.8, 0.55, "pinch", [0, 0, -q]], ["wait", 2.4 + 0.5 * n], ["look", to], ["wait", 2], ["lap", i, 0.8], ["wait", 3 + n * 0.4], ["look", [20, 1.4, 2.9]], ["wait", 1.6]] } }])),
      lungchat: { auto: true, loop: true, acts: { lungnahla: [["wait", 9], ["when", lungAtEase], ["say", "Who had the small spoon?", 2], ["signal", "lungspoon"], ["wait", 34]], lungpell: [["until", "lungspoon"], ["wait", 2.3], ["say", "I had it. I put it where it goes.", 2.6], ["signal", "lungwhere"]], lungabe: [["until", "lungwhere"], ["wait", 2.9], ["say", "Then it's in the soup.", 2.2]] } },
      lungfold: { auto: true, loop: true, acts: { lunghild: [["look", [20.1, 0.9, -6.9]], ["touch", 0, [19.86, 0.94, -7.02], down, 0.7, 0.6, "palm", [1, 0, 0]], ["touch", 1, [19.86, 0.94, -6.74], down, 0.7, 0.6, "palm", [1, 0, 0]], ["wait", 1.6], ["rest", 0, 0.6], ["wait", 0.8], ["touch", 0, [19.86, 0.94, -7.02], down, 0.6, 0.6, "palm", [1, 0, 0]], ["wait", 2]] } },
      lungmind: { auto: true, loop: true, acts: { lungjun: [["look", [4.6, 0.8, -3.6]], ["wait", 7], ["look", [12, 1.2, 0]], ["wait", 3]] } },
      lungwindy: { auto: true, loop: true, acts: { lungmika: [["walk", [[4.4, -2.6], [5.7, -3.4]], 1.7, 0], ["wait", 1], ["walk", [[5.2, -4.2], [3.6, -4.4], [3.1, -3.4]], 1.7, 0.6], ["wait", 2.5]] } },
      lungtub: { auto: true, loop: true, acts: { lungrue: [["touch", 0, [13.35, 0.85, 13.9], down, 0.8, 0.5, "palm", [0, 0, 1]], ["look", [13.4, 0.7, 14.4]], ["wait", 4], ["rest", 0, 0.7], ["look", null], ["wait", 3]] } },
    },
  }; // prettier-ignore
});
