// ===== plain guns: powder, brass and lead. Twelve of them, made and mended by people who are alive today. Loaded after 43: rows of GUNS like all others =====
// More than 21 and 43 know: burst: so many rounds for one pull; each: loaded one by one, and you can stop halfway; slip: how far the left hand goes with the pump;
// scope: you look through a glass, not along the gun (the picture that much narrower). What their skills do: 64
const PLAIN = { left: 0, t: 0, el: null, was: -1 };
// the same movements of the left hand, further along the gun or higher (what lies at the belt, and the hold itself, stay)
const handsShifted = (K, x, y) => K.map(([t, h], i) => [t, i && i < K.length - 1 && h.p[1] > -0.28 ? { ...h, p: [h.p[0] + x, h.p[1] + y, h.p[2]] } : h]); // prettier-ignore
const PLAIN_SIGHT = { sight: 0.24, trick: () => gunSight(true), untrick: () => gunSight(false) };
const PISTOL_HOLD = {
  ready: [0.1, -0.132, 0.48],
  turn: [0, 0, -0.08],
  aim: [0, -0.074, 0.42],
  run: [0.1, -0.2, 0.33],
  runTurn: [-0.55, 0.35, 0.2],
};
const LONG_HOLD = {
  ready: [0.135, -0.165, 0.33],
  turn: [0, 0, -0.05],
  aim: [0, -0.099, 0.27],
  run: [0.14, -0.25, 0.25],
  runTurn: [0.35, -0.55, 0.22],
};
// a scoped gun goes down out of your sight while the glass comes up
const GLASS_HOLD = { ...LONG_HOLD, aim: [0, -0.46, 0.22] };
const OILED = [0.17, 0.175, 0.21], BLUED = [0.13, 0.145, 0.2], RUSTY = [0.36, 0.23, 0.16], ASH = [0.4, 0.37, 0.33], PLANK = [0.37, 0.22, 0.12], PLANK2 = [0.28, 0.16, 0.09], CANVAS = [0.32, 0.3, 0.22]; // prettier-ignore
// ---- their pieces ----
// a flat grip with two worn cheeks, a guard and a trigger
function plainGrip(m, c, o = {}) {
  const t = { turn: [0, 0, o.turn ?? -0.2], pivot: [0, 0, 0] }, l = o.long || 0.1, w = o.w || 0.0145; // prettier-ignore
  gunBox(m, -0.032, 0.02, -l, 0.006, w - 0.003, OILED, t);
  gunBox(m, -0.029, 0.017, -l + 0.008, -0.004, w, c, { ...t, wear: 1, kind: o.kind || "steel" });
  for (let i = 0; i < 4; i++)
    gunBox(m, -0.026, 0.014, -l + 0.018 + i * 0.018, -l + 0.022 + i * 0.018, w + 0.0008, OILED, { ...t, rim: 0 });
  gunBox(m, 0.028, 0.074, -0.034, -0.029, 0.005, OILED);
  gunBox(m, 0.07, 0.075, -0.031, 0.004, 0.005, OILED);
  gunBox(m, 0.045, 0.05, -0.021, 0.004, 0.003, GUN_WORN, { turn: [0, 0, 0.25] });
}
// a barrel with a dark hole in its end
function plainBarrel(m, x0, x1, y, r, c = OILED) {
  armRod(m, x0, x1, y, 0, r, c);
  armRod(m, x1 - 0.0005, x1 + 0.0008, y, 0, r * 0.55, A_BLACK, { rim: 0 });
}
// a notch behind and a white post in front
function plainSights(back, x0, front, x1, y0, y1, top) {
  for (const s of [-1, 1]) gunBox(back, x0, x0 + 0.008, y0, top, [s * 0.0045, s * 0.0105], A_BLACK);
  gunBox(front, x1, x1 + 0.007, y1, top - 0.004, 0.002, A_BLACK);
  gunBox(front, x1 - 0.0004, x1 + 0.0074, top - 0.005, top, 0.0022, A_BONE, { rim: 0 });
}
// a shoulder piece: along the top line, with a pad at its end
function plainStock(m, x0, x1, y0, y1, w, c, o) {
  gunBox(m, x0 + (x1 - x0) * 0.4, x1, y1 - 0.034, y1, w, c, { wear: 1, ...o });
  gunBox(m, x0, x0 + (x1 - x0) * 0.62, y0, y1, w, c, { wear: 1, ...o });
  gunBox(m, x0 - 0.013, x0, y0 - 0.004, y1 + 0.002, w + 0.0015, A_BLACK, { kind: "rubber" });
}
// a box of rounds. x: its middle at the top; lean: how far it curves to the front; the brass of the last rounds shows at its side
function plainBox(c, x, y0, y1, deep, w, col, lean = 0) {
  const n = lean ? 3 : 1;
  for (let i = 0; i < n; i++) {
    const a = lerp(y1, y0, i / n), b = lerp(y1, y0, (i + 1) / n), q = x + lean * (i / n) ** 1.5; // prettier-ignore
    gunBox(c, q - deep, q + deep, b - 0.001, a, w, col, { wear: 1 });
  }
  gunBox(c, x + lean - deep - 0.003, x + lean + deep + 0.003, y0 - 0.008, y0, w + 0.0015, OILED);
  for (let i = 0; i < 3; i++) gunBox(c, x + lean * 0.3 - deep * 0.6, x + lean * 0.3 + deep * 0.6, lerp(y1, y0, 0.3 + i * 0.16) - 0.003, lerp(y1, y0, 0.3 + i * 0.16), w + 0.0006, GUN_BRASS, { rim: 0 }); // prettier-ignore
}
// a glass to look through, on two rings
function plainGlass(m, x0, x1, y, r) {
  armRod(m, x0, x1, y, 0, r * 0.72, OILED);
  armRod(m, x1 - 0.045, x1, y, 0, r, OILED);
  armRod(m, x0, x0 + 0.035, y, 0, r * 0.95, OILED);
  armRod(m, x1 - 0.001, x1 + 0.0006, y, 0, r * 0.82, [0.13, 0.17, 0.24], { rim: 0, wear: 0 });
  armRod(m, x0 - 0.0006, x0 + 0.001, y, 0, r * 0.75, [0.1, 0.13, 0.2], { rim: 0, wear: 0 });
  armRod(m, (x0 + x1) / 2 - 0.008, (x0 + x1) / 2 + 0.008, y + r * 0.7, 0, r * 0.4, GUN_WORN);
  for (const x of [x0 + 0.055, x1 - 0.07]) gunBox(m, x, x + 0.014, y - r - 0.012, y + r * 0.8, r * 0.85, GUN_WORN, { wear: 1 });
}
const pistolLoad = (time, x, y, mid) => ({
  ...GUNS.tack.reload, time,
  hand: handsShifted(GUNS.tack.reload.hand, x, y),
  cell: { ...GUNS.tack.reload.cell, mid },
}); // prettier-ignore
const longLoad = (time, x, mid, left = ARM_UNDER) => ({
  ...GUNS.rasp.reload, time,
  hand: handsShifted(GUNS.rasp.reload.hand, x, 0).map((k, i, L) => (!i || i === L.length - 1 ? [k[0], left] : k)),
  cell: { ...GUNS.rasp.reload.cell, mid },
}); // prettier-ignore
// the bolt at its side jumps back with every shot; slow: it comes home at its leisure (a heavy round, a long spring)
const boltMove = slow => (P, G, S) => {
  const g = GUNS[S.id], k = slow ? smooth(clamp(Math.min((g.gap - S.rest) * 7, S.rest * 2.6), 0, 1)) * 0.06 : clamp(S.back * 1.6, 0, 0.045); // prettier-ignore
  vecTo(P.bolt.frame.p, handPut(G, -(S.rest > 0 || !slow ? k : 0), 0, 0));
};

// ---- in one hand ----
Object.assign(GUNS, {
  // The Clerk: small enough for a sleeve. People who count other people's cells keep one under the table
  clerk: {
    name: "Clerk", what: "Small pistol", plain: true, worth: 9, from: "pawnshops, desks, the sleeve of anybody who counts cells", who: "quiet people",
    say: "Small, quick to hand, and not very loud. Right button: aim.", tale: "They make them two streets from here, out of pump parts. Everybody who sits behind a table owns one.",
    fire: 0.75, swap: 0.2, heavy: 0.7, noise: 11, drop: 0, sparks: 2, up: "cellIn", load: 7, gap: 0.12, hurt: 0.8, spread: 0.01, far: 24,
    kick: { back: 1.7, up: 4, cam: 0.011 }, sound: "clerk", bore: 0.03, muzzle: [0.132, 0.03, 0], ...PLAIN_SIGHT,
    hold: { ...PISTOL_HOLD, aim: [0, -0.066, 0.4] }, right: GUN_HOLDS.grip, left: GUN_HOLDS.cup,
    build(part) {
      const m = part("body"), b = part("block"), c = part("cell"); // prettier-ignore
      plainGrip(m, [0.44, 0.4, 0.33], { long: 0.082, w: 0.0125 });
      gunBox(m, -0.026, 0.104, 0.004, 0.02, 0.0105, ASH, { wear: 1 });
      plainBarrel(m, 0.09, 0.132, 0.03, 0.007, GUN_WORN);
      gunBox(b, -0.036, 0.112, 0.02, 0.043, 0.0118, ASH, { wear: 1 });
      gunBox(b, 0.03, 0.062, 0.034, 0.0436, [0.002, 0.0122], A_BLACK, { rim: 0 });
      for (let i = 0; i < 4; i++) gunBox(b, -0.031 + i * 0.007, -0.0285 + i * 0.007, 0.023, 0.041, 0.0126, OILED, { rim: 0 });
      plainSights(b, -0.034, b, 0.1, 0.043, 0.043, 0.0505);
      gunBox(c, -0.027, 0.012, -0.084, 0, 0.0085, GUN_WORN, { turn: [0, 0, -0.2], pivot: [0, 0, 0] });
      gunBox(c, -0.034, 0.018, -0.092, -0.082, 0.0125, OILED, { turn: [0, 0, -0.2], pivot: [0, 0, 0] });
    },
    reload: pistolLoad(0.85, -0.095, -0.012, [-0.008, -0.075, 0]),
  },
  // The Warrant: what the lane guards wear at their belt. Fourteen rounds, no surprises
  warrant: {
    name: "Warrant", what: "Service pistol", plain: true, worth: 16, from: "lane guards, and whoever robbed one", who: "anybody",
    say: "Fourteen rounds that go where you look. Right button: aim.", tale: "The Watch had four thousand of them made in one winter. A number is cut in the side. Most of the numbers have been filed off.",
    fire: 1.1, swap: 0.34, heavy: 1, noise: 21, drop: 0, sparks: 3, up: "cellIn", load: 14, gap: 0.135, hurt: 0.95, spread: 0.008,
    kick: { back: 1.8, up: 3.8, cam: 0.013 }, sound: "warrant", bore: 0.039, muzzle: [0.182, 0.039, 0], ...PLAIN_SIGHT,
    hold: { ...PISTOL_HOLD, aim: [0, -0.079, 0.42] }, right: GUN_HOLDS.grip, left: GUN_HOLDS.cup,
    build(part) {
      const m = part("body"), b = part("block"), c = part("cell"); // prettier-ignore
      plainGrip(m, [0.16, 0.18, 0.2], { long: 0.104, w: 0.0155 });
      gunBox(m, -0.034, 0.15, 0.004, 0.026, 0.0135, OILED, { wear: 0.8 });
      gunBox(m, 0.082, 0.146, -0.004, 0.006, 0.0105, OILED);
      for (let i = 0; i < 4; i++) gunBox(m, 0.092 + i * 0.013, 0.098 + i * 0.013, -0.006, -0.003, 0.0108, A_BLACK, { rim: 0 });
      plainBarrel(m, 0.14, 0.182, 0.039, 0.0085, GUN_WORN);
      gunBox(b, -0.046, 0.172, 0.026, 0.055, 0.0152, BLUED, { wear: 1 });
      gunBox(b, -0.046, 0.168, 0.055, 0.059, 0.0115, BLUED, { wear: 1 });
      gunBox(b, 0.045, 0.085, 0.043, 0.0595, [0.001, 0.0156], A_BLACK, { rim: 0 });
      for (const x of [-0.04, 0.132]) for (let i = 0; i < 4; i++) gunBox(b, x + i * 0.008, x + 0.0035 + i * 0.008, 0.03, 0.053, 0.016, A_BLACK, { rim: 0 });
      gunBox(b, 0.0, 0.03, 0.034, 0.045, [-0.0156, -0.015], [0.5, 0.48, 0.44], { rim: 0, wear: 1 }); // the filed place
      plainSights(b, -0.043, b, 0.158, 0.059, 0.059, 0.067);
      gunBox(c, -0.027, 0.012, -0.108, 0, 0.0105, GUN_WORN, { turn: [0, 0, -0.2], pivot: [0, 0, 0] });
      gunBox(c, -0.035, 0.022, -0.116, -0.104, 0.0155, OILED, { turn: [0, 0, -0.2], pivot: [0, 0, 0] });
    },
    reload: pistolLoad(1.05, -0.09, -0.03, [-0.002, -0.095, 0]),
  },
  // The Elder: six rounds in a wheel. Slow, loud, and nobody asks you to say it twice
  elder: {
    name: "Elder", what: "Heavy revolver", plain: true, worth: 28, from: "old captains, the case in the pawnshop", who: "people who aim well",
    say: "Six heavy rounds. One is mostly enough. Right button: aim.", tale: "Captains used to give theirs to the next captain. Now they turn up in pawnshops, with names scratched in them.",
    fire: 2.1, swap: 0.44, heavy: 1.25, noise: 30, drop: -1, sparks: 5, up: "drumIn", load: 6, gap: 0.42, hurt: 3, spread: 0.006,
    kick: { back: 3.2, up: 9.5, cam: 0.034 }, sound: "elder", bore: 0.049, muzzle: [0.25, 0.049, 0], ...PLAIN_SIGHT, sight: 0.3,
    hold: { ...PISTOL_HOLD, aim: [0, -0.089, 0.44] }, right: GUN_HOLDS.grip, left: GUN_HOLDS.cup,
    build(part) {
      const m = part("body"), c = part("cell"); // prettier-ignore
      plainGrip(m, PLANK, { long: 0.096, w: 0.0165, turn: -0.32 });
      gunBox(m, -0.034, 0.03, 0.0, 0.05, 0.013, GUN_STEEL, { wear: 1 });
      gunBox(m, -0.03, 0.1, 0.062, 0.074, 0.0095, GUN_STEEL, { wear: 1 }); // the strap over the wheel
      gunBox(m, 0.02, 0.1, 0.0, 0.01, 0.011, GUN_STEEL, { wear: 1 });
      gunBox(m, 0.086, 0.108, 0.004, 0.072, 0.0135, GUN_STEEL, { wear: 1 });
      plainBarrel(m, 0.1, 0.25, 0.049, 0.0115, GUN_STEEL);
      gunBox(m, 0.1, 0.246, 0.058, 0.068, 0.006, GUN_STEEL, { wear: 1 });
      armRod(m, 0.105, 0.2, 0.028, 0, 0.007, GUN_WORN);
      gunBox(m, 0.1, 0.238, 0.024, 0.042, 0.007, GUN_STEEL, { wear: 1 });
      gunBox(part("hammer"), -0.044, -0.03, 0.044, 0.074, 0.005, GUN_WORN, { turn: [0, 0, 0.35] });
      plainSights(m, -0.028, m, 0.234, 0.074, 0.068, 0.0785);
      // the wheel: round zero, turned by `move`
      for (let i = 0; i < 4; i++) gunBox(c, -0.026, 0.026, -0.0255, 0.0255, 0.0108, GUN_WORN, { turn: [(i * Math.PI) / 4, 0, 0], pivot: [0, 0, 0], wear: 1 });
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3, y = Math.sin(a) * 0.0165, z = Math.cos(a) * 0.0165; // prettier-ignore
        armRod(c, -0.0285, -0.026, y, z, 0.0062, GUN_BRASS, { rim: 0 });
        armRod(c, 0.0258, 0.0265, y, z, 0.005, A_BLACK, { rim: 0 });
      }
    },
    places: { cell: [0.057, 0.036, 0] },
    move(P, G, S) {
      const left = S.load.elder, go = clamp((GUNS.elder.gap - S.rest) * 9, 0, 1); // prettier-ignore
      gunTurn(P.cell.frame, "y", "z", ((6 - left - (S.rest > 0 ? 1 - smooth(go) : 0)) * Math.PI) / 3);
      vecTo(P.hammer.frame.p, handPut(G, S.rest > 0.1 ? 0 : -0.006, S.rest > 0.1 ? 0 : -0.004, 0));
    },
    reload: { ...pistolLoad(1.6, -0.03, 0.085, [0, 0, 0]), sounds: [[0.08, "gateOpen"], [0.3, "cellFall"], [0.69, "drumIn"], [0.87, "gateShut"]] },
  },
  // The Sparrow: a pistol somebody would not leave alone. It empties itself before you have thought about it
  sparrow: {
    name: "Sparrow", what: "Machine pistol", plain: true, worth: 22, from: "raiders, the back rooms of the Well", who: "people who jump about",
    say: "Hold the trigger and it is empty in a breath. It climbs. Right button: aim.", tale: "Take the stop out of a Warrant and this is what is left. It is forbidden, and any child can do it.",
    fire: 1, swap: 0.3, heavy: 0.95, noise: 22, drop: 0, sparks: 2, up: "cellIn", load: 22, gap: 0.062, hurt: 0.42, spread: 0.036, far: 30, climb: 0.0105, auto: 0.01, quiet: true,
    kick: { back: 1.5, up: 2.1, cam: 0.006 }, sound: "sparrow", bore: 0.036, muzzle: [0.19, 0.036, 0], ...PLAIN_SIGHT,
    hold: { ...PISTOL_HOLD, aim: [0, -0.076, 0.42] }, right: GUN_HOLDS.grip, left: GUN_HOLDS.cup,
    build(part) {
      const m = part("body"), b = part("block"), c = part("cell"); // prettier-ignore
      plainGrip(m, [0.42, 0.15, 0.1], { long: 0.1, w: 0.0148 });
      gunBox(m, -0.034, 0.13, 0.004, 0.024, 0.013, RUSTY, { wear: 1 });
      plainBarrel(m, 0.1, 0.19, 0.036, 0.0075, GUN_WORN);
      armRod(m, 0.15, 0.189, 0.036, 0, 0.012, OILED);
      for (let i = 0; i < 3; i++) gunBox(m, 0.155 + i * 0.011, 0.16 + i * 0.011, 0.046, 0.0488, 0.006, A_BLACK, { rim: 0 });
      gunBox(b, -0.044, 0.118, 0.024, 0.05, 0.0145, OILED, { wear: 1 });
      gunBox(b, -0.03, 0.02, 0.05, 0.055, 0.0095, RUSTY, { wear: 1 });
      gunBox(b, 0.035, 0.075, 0.038, 0.0505, [0.001, 0.015], A_BLACK, { rim: 0 });
      plainSights(b, -0.041, b, 0.104, 0.05, 0.05, 0.063);
      gunBox(c, -0.026, 0.011, -0.162, 0, 0.0098, GUN_WORN, { turn: [0, 0, -0.2], pivot: [0, 0, 0], wear: 1 }); // a box much too long for it
      gunBox(c, -0.03, 0.015, -0.17, -0.16, 0.0125, [0.42, 0.15, 0.1], { turn: [0, 0, -0.2], pivot: [0, 0, 0] });
      for (let i = 0; i < 3; i++) gunBox(c, -0.018, 0.003, -0.122 - i * 0.012, -0.118 - i * 0.012, 0.0102, GUN_BRASS, { turn: [0, 0, -0.2], pivot: [0, 0, 0], rim: 0 });
    },
    reload: pistolLoad(1, -0.085, -0.05, [0.01, -0.125, 0]),
  },
}); // prettier-ignore

// ---- in two hands ----
Object.assign(GUNS, {
  // The Stitch: short, light, and it never seems to stop
  stitch: {
    name: "Stitch", what: "Submachine gun", plain: true, worth: 26, from: "raiders, boarding crews", who: "people who never stand still",
    say: "Light and fast, and it hardly climbs. Best from close by. Right button: aim.", tale: "Bent tube, four springs and a pipe bender's patience. One man in the yards makes ten in a week.",
    fire: 1.1, swap: 0.32, heavy: 1, noise: 23, drop: 0, sparks: 2, up: "drumIn", load: 34, gap: 0.072, hurt: 0.46, spread: 0.026, far: 32, climb: 0.0036, auto: 0.01, quiet: true,
    kick: { back: 1.4, up: 1.1, cam: 0.005 }, sound: "stitch", bore: 0.034, muzzle: [0.36, 0.034, 0], ...PLAIN_SIGHT, sight: 0.26,
    hold: { ...LONG_HOLD, aim: [0, -0.089, 0.29] }, right: GUN_HOLDS.grip, left: ARM_UNDER,
    build(part) {
      const m = part("body"), c = part("cell"); // prettier-ignore
      plainGrip(m, [0.3, 0.27, 0.2]);
      armRod(m, -0.1, 0.24, 0.034, 0, 0.0195, [0.19, 0.21, 0.22]); // one long tube
      armRod(m, -0.106, -0.096, 0.034, 0, 0.021, GUN_WORN);
      gunBox(m, -0.03, 0.17, 0.0, 0.02, 0.014, OILED, { wear: 1 });
      for (let i = 0; i < 5; i++) for (const s of [-1, 1]) gunBox(m, 0.186 + i * 0.022, 0.198 + i * 0.022, 0.028, 0.04, [s * 0.0192, s * 0.0202], A_BLACK, { rim: 0 });
      armFore(m, 0.18, 0.29, CANVAS, [0.24, 0.23, 0.17]);
      armRod(m, 0.24, 0.31, 0.034, 0, 0.0165, OILED);
      plainBarrel(m, 0.3, 0.36, 0.034, 0.0095, GUN_WORN);
      // a wire that folds out to your shoulder
      for (const y of [0.012, -0.03]) armRod(m, -0.28, y > 0 ? -0.09 : -0.05, y, 0, 0.0042, GUN_WORN);
      gunBox(m, -0.05, -0.044, -0.03, 0.02, 0.004, GUN_WORN);
      gunBox(m, -0.287, -0.278, -0.075, 0.022, 0.0065, GUN_WORN, { wear: 1 });
      plainSights(m, -0.07, m, 0.27, 0.052, 0.05, 0.073);
      plainBox(c, 0.12, -0.172, 0.0, 0.016, 0.011, [0.28, 0.27, 0.28]);
      gunBox(part("bolt"), 0.03, 0.044, 0.03, 0.038, [0.0195, 0.036], GUN_WORN);
    },
    move: boltMove(),
    reload: longLoad(1.25, 0, [0.12, -0.09, 0]),
  },
  // The Marcher: three rounds for every pull, all three where you looked
  marcher: {
    name: "Marcher", what: "Burst rifle", plain: true, worth: 32, from: "the big ship's watch, convoy guards", who: "people who aim well",
    say: "Three rounds for every pull. It leaps in your hands, so look along it. Right button: aim.", tale: "Made for the convoys, when there were convoys. The third round was added after somebody got up from two.",
    fire: 1.5, swap: 0.46, heavy: 1.25, noise: 28, drop: 0, sparks: 3, up: "drumIn", load: 24, gap: 0.44, burst: 3, hurt: 0.95, spread: 0.034, climb: 0.014, far: 60,
    kick: { back: 1.6, up: 1.6, cam: 0.009 }, sound: "marcher", bore: 0.036, muzzle: [0.55, 0.036, 0], ...PLAIN_SIGHT, sight: 0.38,
    hold: { ...LONG_HOLD, aim: [0, -0.107, 0.27] }, right: GUN_HOLDS.grip, left: ARM_UNDER,
    build(part) {
      const m = part("body"), c = part("cell"), G = [0.23, 0.26, 0.2], G2 = [0.18, 0.2, 0.155]; // prettier-ignore
      plainGrip(m, G);
      gunBox(m, -0.09, 0.18, 0.004, 0.05, 0.0185, OILED, { wear: 1 });
      gunBox(m, -0.086, 0.176, 0.05, 0.062, 0.014, BLUED, { wear: 1 });
      gunBox(m, 0.02, 0.09, 0.03, 0.045, [0.0185, 0.0195], A_BLACK, { rim: 0 });
      plainStock(m, -0.285, -0.085, -0.05, 0.05, 0.0155, G);
      gunBox(m, 0.18, 0.37, 0.006, 0.054, 0.0215, G, { wear: 1 });
      for (let i = 0; i < 6; i++) gunBox(m, 0.196 + i * 0.028, 0.206 + i * 0.028, 0.004, 0.0555, 0.0222, G2, { rim: 0 });
      gunBox(m, 0.19, 0.36, -0.002, 0.008, 0.016, G2);
      plainBarrel(m, 0.36, 0.55, 0.036, 0.009, OILED);
      armRod(m, 0.505, 0.548, 0.036, 0, 0.0135, GUN_WORN);
      armRod(m, 0.36, 0.44, 0.053, 0, 0.0055, GUN_WORN);
      gunBox(m, 0.436, 0.452, 0.03, 0.078, 0.007, OILED);
      gunBox(m, -0.06, 0.03, 0.062, 0.076, 0.0075, OILED);
      plainSights(m, -0.05, m, 0.44, 0.076, 0.076, 0.091);
      plainBox(c, 0.122, -0.128, 0.004, 0.0185, 0.0118, G2, 0.014);
      gunBox(part("bolt"), 0.03, 0.06, 0.036, 0.046, [0.0185, 0.034], GUN_WORN);
    },
    move: boltMove(),
    reload: longLoad(1.5, 0, [0.12, -0.075, 0]),
  },
  // The Dray: one heavy round at a time, as fast as you can stand it
  dray: {
    name: "Dray", what: "Heavy rifle", plain: true, worth: 34, from: "haulers, the crane yard", who: "people who stand their ground",
    say: "One heavy round for every pull, and it kicks like a door. Right button: aim.", tale: "It shoots the bolts they used to hang cranes from. Haulers made it, and it feels like that.",
    fire: 2, swap: 0.52, heavy: 1.55, noise: 32, drop: -1, sparks: 5, up: "drumIn", load: 10, gap: 0.25, hurt: 2.1, spread: 0.02, far: 60,
    kick: { back: 3.4, up: 5.2, cam: 0.024 }, sound: "dray", bore: 0.036, muzzle: [0.6, 0.036, 0], ...PLAIN_SIGHT, sight: 0.36,
    hold: { ...LONG_HOLD, aim: [0, -0.104, 0.27] }, right: GUN_HOLDS.grip, left: ARM_UNDER,
    build(part) {
      const m = part("body"), c = part("cell"); // prettier-ignore
      plainGrip(m, PLANK, { w: 0.0165 });
      gunBox(m, -0.1, 0.19, 0.002, 0.056, 0.0215, RUSTY, { wear: 1 });
      gunBox(m, -0.096, 0.186, 0.056, 0.066, 0.015, OILED, { wear: 1 });
      for (const x of [-0.08, -0.02, 0.16]) for (const s of [-1, 1]) gunBox(m, x, x + 0.01, 0.012, 0.022, [s * 0.0215, s * 0.0245], GUN_WORN);
      gunBox(m, 0.01, 0.1, 0.034, 0.05, [0.0215, 0.0225], A_BLACK, { rim: 0 });
      plainStock(m, -0.3, -0.095, -0.06, 0.05, 0.018, PLANK, { kind: "rubber" });
      gunBox(m, -0.27, -0.2, -0.062, 0.052, 0.0192, GUN_WRAP, { kind: "cloth", rim: 0 });
      gunBox(m, 0.19, 0.42, 0.002, 0.044, 0.022, PLANK, { wear: 1, kind: "rubber" });
      gunBox(m, 0.19, 0.4, 0.05, 0.062, 0.013, PLANK2, { wear: 1, kind: "rubber" });
      for (const x of [0.205, 0.4]) gunBox(m, x, x + 0.014, 0, 0.064, 0.0235, OILED, { wear: 1 });
      plainBarrel(m, 0.4, 0.6, 0.036, 0.0125, OILED);
      gunBox(m, 0.55, 0.6, 0.02, 0.052, 0.018, GUN_WORN, { wear: 1 });
      for (const x of [0.56, 0.577]) gunBox(m, x, x + 0.009, 0.024, 0.048, 0.0185, A_BLACK, { rim: 0 });
      plainSights(m, -0.06, m, 0.535, 0.066, 0.048, 0.087);
      plainBox(c, 0.12, -0.1, 0.002, 0.026, 0.0145, OILED);
      gunBox(part("bolt"), 0.03, 0.07, 0.038, 0.05, [0.0215, 0.042], GUN_WORN);
    },
    move: boltMove(),
    reload: longLoad(1.7, 0, [0.12, -0.05, 0]),
  },
  // The Broom: a pump, a tube and six fat shells
  broom: {
    name: "Broom", what: "Pump shotgun", plain: true, worth: 24, from: "barkeepers, cleaners of the lower lanes", who: "people who come close",
    say: "It clears what is in front of you. Shells go in one at a time: shoot, and you stop loading. Right button: aim.", tale: "Every barkeeper has one behind the bar. They call it cleaning up.",
    fire: 2.6, swap: 0.44, heavy: 1.35, noise: 30, drop: 0, sparks: 2, up: "gateShut", load: 6, gap: 0.68, pellets: 8, hurt: 0.55, spread: 0.075, far: 18, each: 0.34, slip: true,
    kick: { back: 3, up: 5, cam: 0.024 }, sound: "broom", bore: 0.038, muzzle: [0.55, 0.038, 0], ...PLAIN_SIGHT, sight: 0.2,
    hold: { ...LONG_HOLD, aim: [0, -0.082, 0.29] }, right: GUN_HOLDS.grip, left: ARM_UNDER,
    build(part) {
      const m = part("body"), p = part("pump"), c = part("cell"); // prettier-ignore
      plainGrip(m, PLANK2, { kind: "rubber", w: 0.0155 });
      gunBox(m, -0.09, 0.13, 0.0, 0.056, 0.0185, OILED, { wear: 1 });
      gunBox(m, -0.086, 0.126, 0.056, 0.062, 0.012, OILED, { wear: 1 });
      gunBox(m, 0.02, 0.095, 0.026, 0.046, [0.0185, 0.0195], A_BLACK, { rim: 0 });
      gunBox(m, 0.05, 0.125, -0.0015, 0.002, 0.011, A_BLACK, { rim: 0 }); // where the shells go in
      plainStock(m, -0.29, -0.085, -0.055, 0.046, 0.0165, PLANK, { kind: "rubber" });
      for (let i = 0; i < 4; i++) gunBox(m, -0.2 + i * 0.024, -0.186 + i * 0.024, 0.014, 0.036, [0.0165, 0.0235], [0.5, 0.17, 0.1], { wear: 0.8 }); // shells in a strap on its side
      plainBarrel(m, 0.12, 0.55, 0.038, 0.0125, OILED);
      armRod(m, 0.12, 0.48, 0.0125, 0, 0.0105, GUN_WORN); // the tube
      gunBox(m, 0.47, 0.488, 0.0, 0.054, 0.0145, OILED);
      gunBox(m, 0.54, 0.546, 0.049, 0.06, 0.0025, A_BONE, { rim: 0 });
      gunBox(m, -0.05, -0.04, 0.062, 0.065, 0.006, A_BLACK);
      gunBox(p, 0.2, 0.33, -0.008, 0.03, 0.0215, PLANK, { kind: "rubber", wear: 1 });
      for (let i = 0; i < 6; i++) gunBox(p, 0.21 + i * 0.02, 0.218 + i * 0.02, -0.0095, 0.031, 0.0225, PLANK2, { rim: 0 });
      armRod(c, 0.06, 0.106, -0.012, 0, 0.0095, [0.5, 0.17, 0.1]);
      armRod(c, 0.052, 0.062, -0.012, 0, 0.0102, GUN_BRASS);
    },
    move(P, G, S) {
      vecTo(P.pump.frame.p, handPut(G, -plainSlip(), 0, 0));
      if (S.state !== "reload") P.cell.hidden = true;
    },
    reload: {
      time: 0.62,
      hand: [[0, ARM_UNDER], [0.3, { ...ARM_BELT, p: [-0.02, -0.26, -0.12] }], [0.4, { ...ARM_BELT, p: [-0.02, -0.26, -0.12] }], [0.72, armTake(0.075, -0.045)], [0.82, armTake(0.09, -0.012)], [1, armTake(0.06, -0.06)]],
      cell: { mid: [0.08, -0.012, 0], out: 0, grab: 0.36, on: 0.82, by: [0.07, 0.045, 0.03] },
      tilt: [[0, 0.16, 0.1, -0.3], [0.5, 0.18, 0.12, -0.36], [0.82, 0.22, 0.12, -0.36], [1, 0.16, 0.1, -0.3]],
      sounds: [[0.8, "cellIn"]],
    },
  },
  // The Thresher: a shotgun with a drum. It does not aim, it mows
  thresher: {
    name: "Thresher", what: "Automatic shotgun", plain: true, worth: 44, from: "raid captains", who: "people who walk into it",
    say: "Hold the trigger: twelve loads of shot, one after another. Heavy, and wide. Right button: aim.", tale: "Built for one job, in one corridor. The corridor is still shut.",
    fire: 2.3, swap: 0.6, heavy: 1.8, noise: 32, drop: 0, sparks: 1, up: "drumIn", load: 12, gap: 0.215, pellets: 6, hurt: 0.42, spread: 0.115, far: 14, auto: 0.01, quiet: true, climb: 0.007,
    kick: { back: 2.5, up: 2.6, cam: 0.014 }, sound: "thresher", bore: 0.036, muzzle: [0.48, 0.036, 0], ...PLAIN_SIGHT, sight: 0.16,
    hold: { ...LONG_HOLD, ready: [0.145, -0.185, 0.33], aim: [0, -0.102, 0.28] }, right: GUN_HOLDS.grip, left: ARM_UNDER,
    build(part) {
      const m = part("body"), c = part("cell"), Y = [0.5, 0.33, 0.1]; // prettier-ignore
      plainGrip(m, A_BLACK, { w: 0.016, kind: "rubber" });
      gunBox(m, -0.11, 0.2, 0.002, 0.064, 0.024, OILED, { wear: 1 });
      gunBox(m, -0.1, 0.05, 0.02, 0.05, [-0.0252, -0.024], Y, { wear: 1 });
      gunBox(m, -0.1, 0.05, 0.02, 0.05, [0.024, 0.0252], Y, { wear: 1 });
      gunBox(m, 0.07, 0.15, 0.03, 0.052, [0.024, 0.025], A_BLACK, { rim: 0 });
      plainStock(m, -0.27, -0.105, -0.045, 0.05, 0.016, OILED);
      gunBox(m, 0.2, 0.36, 0.002, 0.058, 0.0235, [0.2, 0.2, 0.23], { wear: 1 });
      for (let i = 0; i < 5; i++) gunBox(m, 0.215 + i * 0.028, 0.23 + i * 0.028, 0.036, 0.05, 0.0242, A_BLACK, { rim: 0 });
      gunBox(m, 0.2, 0.35, -0.004, 0.004, 0.017, A_BLACK, { kind: "rubber" });
      plainBarrel(m, 0.35, 0.48, 0.036, 0.0165, OILED);
      gunBox(m, 0.44, 0.476, 0.014, 0.058, 0.021, GUN_WORN, { wear: 1 });
      plainSights(m, -0.09, m, 0.46, 0.064, 0.058, 0.086);
      for (let i = 0; i < 4; i++) gunBox(c, 0.075, 0.165, -0.052, 0.052, [-0.024, 0.024], i % 2 ? [0.2, 0.2, 0.23] : OILED, { turn: [0, 0, (i * Math.PI) / 4], pivot: [0.12, -0.056, 0], wear: 1 });
      gunBox(c, 0.1, 0.14, -0.012, 0.004, 0.016, OILED);
      for (const s of [-1, 1]) gunBox(c, 0.108, 0.132, -0.068, -0.044, [s * 0.024, s * 0.0275], Y, { wear: 1 });
    },
    reload: longLoad(2, 0, [0.12, -0.07, 0]),
  },
  // The Longhand: a rifle with a small glass, for whoever writes slowly and clearly
  longhand: {
    name: "Longhand", what: "Marksman rifle", plain: true, worth: 40, from: "watchers on the high walks", who: "people who take their time",
    say: "Eight good rounds and a glass to look through. Right button: look through it.", tale: "The glass is worth more than the rifle. It came out of a dead ship's bridge, like all good glass.",
    fire: 1.7, swap: 0.52, heavy: 1.4, noise: 30, drop: -1, sparks: 5, up: "drumIn", load: 8, gap: 0.34, hurt: 2.4, spread: 0.03, far: 80, scope: true,
    kick: { back: 2.6, up: 3.6, cam: 0.018 }, sound: "longhand", bore: 0.036, muzzle: [0.63, 0.036, 0], ...PLAIN_SIGHT, sight: 0.62,
    hold: GLASS_HOLD, right: GUN_HOLDS.grip, left: ARM_UNDER,
    build(part) {
      const m = part("body"), c = part("cell"), W = [0.42, 0.29, 0.18]; // prettier-ignore
      plainGrip(m, W, { kind: "rubber" });
      gunBox(m, -0.09, 0.17, 0.004, 0.052, 0.017, BLUED, { wear: 1 });
      gunBox(m, 0.02, 0.085, 0.03, 0.044, [0.017, 0.018], A_BLACK, { rim: 0 });
      plainStock(m, -0.3, -0.085, -0.055, 0.046, 0.0155, W, { kind: "rubber" });
      gunBox(m, -0.24, -0.13, 0.046, 0.062, 0.012, GUN_WRAP, { kind: "cloth", rim: 0 }); // a rag for your cheek
      gunBox(m, 0.17, 0.4, 0.004, 0.046, 0.0185, W, { kind: "rubber", wear: 1 });
      gunBox(m, 0.39, 0.405, 0.002, 0.05, 0.0195, GUN_WORN);
      plainBarrel(m, 0.4, 0.63, 0.036, 0.0095, BLUED);
      armRod(m, 0.59, 0.628, 0.036, 0, 0.013, OILED);
      gunBox(m, 0.575, 0.582, 0.044, 0.068, 0.0025, OILED);
      plainGlass(m, -0.05, 0.13, 0.087, 0.0165);
      plainBox(c, 0.12, -0.07, 0.004, 0.022, 0.0118, OILED);
      gunBox(part("bolt"), 0.03, 0.055, 0.034, 0.044, [0.017, 0.036], GUN_WORN);
    },
    move: boltMove(),
    reload: longLoad(1.55, 0, [0.12, -0.035, 0]),
  },
  // The Widow: long, slow, and heard after it has been felt
  widow: {
    name: "Widow", what: "Sniper rifle", plain: true, worth: 48, from: "one or two on every big ship, never for sale twice", who: "people who take their time",
    say: "One round puts most people down. The bolt takes its time after every shot. Right button: look through the glass.", tale: "Nobody names the one they lost to it. That is where the name comes from.",
    fire: 2.4, swap: 0.62, heavy: 1.6, noise: 36, drop: -1, sparks: 8, up: "needleIn", load: 5, gap: 1.05, hurt: 5.5, spread: 0.06, far: 90, scope: true,
    kick: { back: 4, up: 6.5, cam: 0.034 }, sound: "widow", bore: 0.036, muzzle: [0.8, 0.036, 0], ...PLAIN_SIGHT, sight: 0.82,
    hold: GLASS_HOLD, right: GUN_HOLDS.grip, left: ARM_UNDER,
    build(part) {
      const m = part("body"), c = part("cell"), K = [0.19, 0.2, 0.23]; // prettier-ignore
      plainGrip(m, A_BLACK, { kind: "rubber" });
      armRod(m, -0.1, 0.18, 0.036, 0, 0.0175, OILED);
      gunBox(m, -0.1, 0.2, 0.0, 0.03, 0.0175, K, { wear: 1 });
      gunBox(m, 0.02, 0.1, 0.034, 0.046, [0.0165, 0.018], A_BLACK, { rim: 0 });
      // a stock of plates with holes in it
      gunBox(m, -0.3, -0.09, 0.024, 0.048, 0.0125, K, { wear: 1 });
      gunBox(m, -0.29, -0.13, -0.05, -0.034, 0.0105, K, { wear: 1, turn: [0, 0, -0.12], pivot: [-0.29, -0.04, 0] });
      gunBox(m, -0.31, -0.285, -0.062, 0.05, 0.0155, A_BLACK, { kind: "rubber" });
      gunBox(m, -0.25, -0.14, 0.048, 0.063, 0.014, GUN_WRAP, { kind: "cloth", rim: 0 });
      gunBox(m, 0.2, 0.43, 0.002, 0.036, 0.0185, K, { wear: 1 });
      for (let i = 0; i < 4; i++) gunBox(m, 0.225 + i * 0.05, 0.255 + i * 0.05, 0.012, 0.026, 0.0192, A_BLACK, { rim: 0 });
      plainBarrel(m, 0.18, 0.8, 0.036, 0.0105, OILED);
      gunBox(m, 0.5, 0.66, 0.024, 0.048, 0.0135, CANVAS, { kind: "cloth", rim: 0 }); // rags against the shine
      gunBox(m, 0.745, 0.798, 0.02, 0.052, 0.0165, GUN_WORN, { wear: 1 });
      for (const x of [0.755, 0.773]) gunBox(m, x, x + 0.009, 0.026, 0.046, 0.017, A_BLACK, { rim: 0 });
      for (const s of [-1, 1]) armRod(m, 0.3, 0.44, -0.005, s * 0.012, 0.0045, GUN_WORN); // two legs, folded away
      plainGlass(m, -0.08, 0.2, 0.09, 0.021);
      plainBox(c, 0.122, -0.066, 0.002, 0.03, 0.0125, OILED);
      const b = part("bolt");
      gunBox(b, -0.012, 0.0, 0.03, 0.04, [0.0165, 0.046], GUN_WORN);
      gunBox(b, -0.016, 0.004, 0.024, 0.042, [0.046, 0.06], A_BLACK);
    },
    move: boltMove(true),
    reload: longLoad(1.9, 0, [0.12, -0.03, 0]),
  },
  // The Anvil: made to shoot at boats. Somebody carried one indoors
  anvil: {
    name: "Anvil", what: "Plate-breaking rifle", plain: true, worth: 64, from: "hull hunters; the big ship keeps one", who: "people who stand their ground",
    say: "It goes through plates, shields and whoever stands in a row. Three rounds, and it pushes you back. Right button: look through the glass.", tale: "For boats, not for people. The paper that says so is still glued to the side.",
    fire: 3.4, swap: 0.8, heavy: 2.1, noise: 44, drop: 3, sparks: 10, up: "gateShut", load: 3, gap: 1.3, hurt: 8, through: true, spread: 0.05, far: 90, scope: true,
    kick: { back: 6, up: 8, cam: 0.05 }, push: { air: 5, slide: 3.4, floor: 2.6 }, sound: "anvil", bore: 0.036, muzzle: [0.86, 0.036, 0], ...PLAIN_SIGHT, sight: 0.6,
    hold: { ...GLASS_HOLD, ready: [0.15, -0.195, 0.3] }, right: GUN_HOLDS.grip, left: ARM_UNDER,
    build(part) {
      const m = part("body"), c = part("cell"), O = [0.27, 0.29, 0.2]; // prettier-ignore
      plainGrip(m, PLANK2, { w: 0.017 });
      gunBox(m, -0.13, 0.22, -0.002, 0.066, 0.028, O, { wear: 1 });
      gunBox(m, -0.12, 0.21, 0.066, 0.076, 0.018, OILED, { wear: 1 });
      gunBox(m, -0.02, 0.1, 0.012, 0.05, [-0.0288, -0.028], [0.62, 0.58, 0.48], { rim: 0, wear: 1, kind: "cloth" }); // the paper
      for (let i = 0; i < 4; i++) gunBox(m, -0.012, 0.085 - (i % 2) * 0.03, 0.042 - i * 0.008, 0.0435 - i * 0.008, [-0.0292, -0.0288], [0.25, 0.22, 0.2], { rim: 0, wear: 0 });
      gunBox(m, 0.03, 0.14, 0.034, 0.056, [0.028, 0.029], A_BLACK, { rim: 0 });
      gunBox(m, -0.27, -0.13, 0.004, 0.056, 0.019, O, { wear: 1 });
      gunBox(m, -0.3, -0.27, -0.06, 0.066, 0.026, A_BLACK, { kind: "rubber" });
      for (const s of [-1, 1]) armRod(m, -0.27, -0.13, -0.01, s * 0.01, 0.006, GUN_WORN); // two springs that take what your shoulder can't
      armFore(m, 0.2, 0.33, CANVAS, [0.22, 0.21, 0.15]);
      gunBox(m, 0.22, 0.36, 0.01, 0.062, 0.024, OILED, { wear: 1 });
      plainBarrel(m, 0.34, 0.86, 0.036, 0.0185, OILED);
      for (const x of [0.42, 0.56]) armRod(m, x, x + 0.03, 0.036, 0, 0.023, O);
      gunBox(m, 0.77, 0.855, 0.006, 0.066, 0.031, GUN_WORN, { wear: 1 }); // a brake like a fist
      for (const x of [0.785, 0.815]) gunBox(m, x, x + 0.016, 0.014, 0.058, 0.0316, A_BLACK, { rim: 0 });
      plainGlass(m, -0.06, 0.16, 0.105, 0.021);
      plainBox(c, 0.12, -0.105, 0.0, 0.034, 0.019, OILED);
      const b = part("bolt");
      gunBox(b, 0.0, 0.05, 0.034, 0.052, [0.028, 0.054], GUN_WORN);
    },
    move: boltMove(true),
    reload: longLoad(2.4, 0, [0.12, -0.05, 0]),
  },
}); // prettier-ignore

// ---- what is new in how they work ----
const PLAIN_IDS = Object.keys(GUNS).filter(id => !ARM_IDS.includes(id));
// (their edges are dull: nobody polishes these)
const plainDull = part => name => {
  const m = part(name);
  return { get frame() { return m.frame; }, box: (...a) => (a[7] && a[7].rim === 0.5 && ((a[7].rim = 0.14), (a[7].wear = Math.min(a[7].wear, 0.7))), m.box(...a)) };
}; // prettier-ignore
for (const id of PLAIN_IDS) {
  const build = GUNS[id].build;
  GUNS[id].build = part => build(plainDull(part));
}
for (const id of PLAIN_IDS) (ARM_IDS.push(id), armAsThing(id), (ARM_WHAT[id] = GUNS[id].what), (ARM_TRICK[id] = "Aim"));
ARM_BANNED.push("sparrow", "thresher", "anvil");
// the pump: back and home again after a shot, once the kick is over; and once when the last shell is in
function plainSlip() {
  const g = gunNow(), t = g ? g.gap - GUN.rest : 1; // prettier-ignore
  return GUN.rest > 0 && GUN.state === "ready" ? 0.075 * smooth(clamp(Math.min((t - 0.2) * 7, (0.62 - t) * 7), 0, 1)) : 0;
}
// once a frame: the rest of a burst, a pump's sound
function plainTick(mine) {
  const P = PLAIN, g = gunNow(); // prettier-ignore
  if (P.left > 0 && (P.t -= mine) <= 0) {
    if (!g || !g.burst || GUN.state !== "ready" || FIGHT.down || GUN.load[GUN.id] <= 0) P.left = 0;
    else {
      const rest = GUN.rest;
      P.left--;
      P.t = 0.068;
      P.on = true;
      gunFire(g);
      P.on = false;
      GUN.rest = Math.max(rest, 0.05);
    }
  }
  if (P.pump > 0 && (P.pump -= mine) <= 0 && g && g.slip && GUN.state === "ready") sfx("pumpOut", null, 0.9);
  // the glass before your eye
  const k = g && g.scope && !HUD.menu && !FIGHT.down ? clamp((GUN.aim - 0.55) * 2.6, 0, 1) : 0;
  if (Math.abs(k - P.was) < 0.004 && k > 0 === P.was > 0) return;
  P.was = k;
  P.el ||= $("hud").insertAdjacentElement(
    "afterbegin", // (words lie over it)
    Object.assign(document.createElement("div"), { id: "glass", innerHTML: "<i></i><b></b><b></b><b></b><b></b>" }),
  );
  P.el.style.opacity = k.toFixed(3);
  $("hud").classList.toggle("glass", k > 0.5);
}
// how much slower your look turns while you aim (10, 14d ask)
const aimSlow = few => (gunNow() && gunNow().scope ? 0.78 : few) * GUN.aim;
{
  const fire = gunFire, tick = gunsTick; // prettier-ignore
  gunFire = g => {
    fire(g);
    if (!g.plain) return;
    if (g.burst && !PLAIN.on) ((PLAIN.left = g.burst - 1), (PLAIN.t = 0.068));
    if (g.slip) PLAIN.pump = 0.2;
    if (PLAIN_IDS.includes(GUN.id) && !g.pellets && GUN.id !== "elder")
      brassOut(GUN.muz[0] - AIMD[0] * 0.35, GUN.muz[1], GUN.muz[2] - AIMD[2] * 0.35, [
        -Math.sin(BODY.yaw),
        0,
        Math.cos(BODY.yaw),
      ]);
  };
  gunsTick = (dt, mine) => (tick(dt, mine), plainTick(mine), foesBlink());
}
// ---- who carries them ----
Object.assign(SHAPES, {
  threes: { wind: 0.4, sound: "marcher", shots: roundsOf(3, 0.068, 0.36, 0.008) },
  steps: { wind: 0.45, sound: "marcher", shots: [0, 1].flatMap(k => roundsOf(3, 0.068, 0.34, 0.01).map(s => ({ ...s, t: s.t + k * 0.42 }))) },
  taps: { wind: 0.4, sound: "warrant", shots: roundsOf(3, 0.24, 0.38, 0.01) },
  tap: { wind: 0.34, sound: "warrant", shots: roundsOf(1, 0.1, 0.38, 0.01) },
  spray: { wind: 0.38, sound: "stitch", shots: roundsOf(13, 0.072, 0.2, 0.03) },
  spurt: { wind: 0.3, sound: "stitch", shots: roundsOf(5, 0.072, 0.2, 0.04) },
  pump: { wind: 0.55, sound: "broom", shots: [0, 1].flatMap(k => Array.from({ length: 7 }, () => ({ round: true, t: k * 0.95, a: 0.06, hurt: 0.24, v: 42 }))) },
  blasts: { wind: 0.65, sound: "thresher", shots: [0, 1, 2, 3].flatMap(k => Array.from({ length: 5 }, () => ({ round: true, t: k * 0.3, a: 0.08, hurt: 0.2, v: 40 }))) },
  // one round, and you see it coming: the glass blinks at you as long as they take to be sure
  widow: { wind: 1.9, sound: "widow", shots: [{ round: true, t: 0, a: 0.002, hurt: 1.9, v: 95 }] },
}); // prettier-ignore
{
  const G = FOE_KINDS.gunner, [A, B] = G.looks, H = FOE_KINDS.hauler.looks[0], KNIT = c => ({ hat: "knit", cap: c }); // prettier-ignore
  Object.assign(FOE_KINDS, {
    // a pistol and a long shift
    watchman: { ...G, hp: 3.5, pace: 2, near: 5, far: 10, tool: "warrant", drops: "warrant", hip: "tap", rest: [0.6, 1.3], shapes: ["taps"], looks: [{ ...A, skin: 7, suit: [0.17, 0.2, 0.26], under: [0.24, 0.25, 0.29], style: "buzz", stubble: 0.2 }, { ...B, skin: 4, suit: [0.17, 0.2, 0.26], under: [0.24, 0.25, 0.29] }] },
    // three rounds, a breath, three rounds
    trooper: { ...G, hp: 4, near: 7, far: 14, tool: "marcher", drops: "marcher", hip: "threes", shapes: ["threes", "threes", "steps"], looks: [{ ...A, skin: 10, suit: [0.27, 0.29, 0.21], under: [0.2, 0.19, 0.2], ...KNIT([0.2, 0.22, 0.17]) }, { ...B, skin: 2, suit: [0.27, 0.29, 0.21], hair: [0.4, 0.2, 0.12] }] },
    // never stands still, and hits you by the number of them
    sprayer: { ...G, hp: 3, poise: 1.2, pace: 3, near: 3.5, far: 7.5, tool: "stitch", drops: "stitch", hip: "spurt", rest: [0.5, 1.1], sure: 0.75, shapes: ["spray"], looks: [{ ...B, skin: 6, style: "mohawk", hair: [0.55, 0.24, 0.12], suit: [0.42, 0.22, 0.13] }, { ...A, h: 1.7, fat: -0.4, skin: 11, suit: [0.36, 0.33, 0.27] }] },
    // comes close. Between two of theirs you hear the pump: that is your moment
    sweeper: { ...FOE_KINDS.breacher, tool: "broom", drops: "broom", hip: false, shapes: ["pump"], looks: [{ ...H, h: 1.82, fat: 0.4, belly: 0.5, skin: 8, top: "vest", suit: [0.33, 0.22, 0.15], under: [0.3, 0.29, 0.27], hat: null, tools: false, strap: true }] },
    // far away, with time. Get out of their sight, or break their aim
    marksman: { ...G, hp: 3, near: 12, far: 22, tool: "widow", drops: "widow", hip: false, blink: true, rest: [1.6, 2.8], sure: 2.1, shapes: ["widow"], looks: [{ ...B, skin: 13, suit: [0.3, 0.29, 0.26], under: [0.2, 0.19, 0.2], ...KNIT([0.3, 0.29, 0.26]) }] },
    captain: { ...FOE_KINDS.drummer, hp: 9, near: 3.5, far: 7, tool: "thresher", drops: "thresher", hip: false, rest: [1.1, 1.9], sure: 0.9, shapes: ["blasts"], looks: [{ ...FOE_KINDS.drummer.looks[0], h: 1.9, skin: 12, style: "buzz", hair: [0.13, 0.1, 0.1], suit: [0.36, 0.2, 0.13], under: [0.2, 0.19, 0.2] }] },
  }); // prettier-ignore
}
// somebody with a gun, one of six sorts, by a number from 0 to 1: a place full of people doesn't carry one gun
const foePlain = k =>
  ["gunner", "watchman", "trooper", "sprayer", "gunner", "sweeper", "trooper", "watchman"][Math.floor(clamp(k, 0, 0.999) * 8)];
// the glass of whoever takes aim at you from far blinks
function foesBlink() {
  for (const f of FOES.list)
    if (f.K.blink && f.state === "attack" && !f.dead && !f.off && f.t < f.shape.wind * f.slow && Math.random() < 0.3)
      fxSpark(f.W.p[0] + f.W.x[0] * 0.2, f.W.p[1] + 0.09, f.W.p[2] + f.W.x[2] * 0.2, 0, 0, 0, 0, 0.14); // prettier-ignore
}
// ---- how they sound: small and dry, or a door that slams three rooms away ----
Object.assign(SFX, {
  clerk: k => (sndShot(k, 5200, 300, 0.09, 0.4), k.nz(0.02, 4200, 2200, 0.08, "bandpass", 2, 0.05)),
  warrant: k => (sndShot(k, 4300, 210, 0.2, 0.82), k.nz(0.03, 3600, 1700, 0.12, "bandpass", 2, 0.07)),
  elder: k => (sndShot(k, 3000, 128, 0.5, 1.12), k.nz(0.02, 2400, 1200, 0.16, "bandpass", 3, 0.24), k.tone("triangle", 940, 900, 0.03, 0.05, 0.25)),
  sparrow: k => sndShot(k, 4900 + Math.random() * 600, 250, 0.11, 0.5),
  stitch: k => (sndShot(k, 3500 + Math.random() * 400, 205, 0.12, 0.48), k.nz(0.02, 2100, 1200, 0.14, "bandpass", 2, 0.035)),
  marcher: k => (sndShot(k, 4500 + Math.random() * 300, 165, 0.2, 0.68), k.nz(0.025, 3000, 1500, 0.1, "bandpass", 2, 0.045)),
  dray: k => (sndShot(k, 3000, 112, 0.42, 1.02), k.nz(0.04, 1500, 700, 0.18, "bandpass", 2, 0.09)),
  broom: k => sndShot(k, 2800, 108, 0.46, 1.08),
  pumpOut: k => (k.nz(0.05, 1500, 800, 0.34, "bandpass", 1.6), k.tone("sine", 200, 130, 0.05, 0.2), k.nz(0.05, 2100, 1100, 0.36, "bandpass", 1.6, 0.17), k.tone("sine", 240, 150, 0.05, 0.24, 0.17)),
  thresher: k => (sndShot(k, 2500, 116, 0.3, 0.88), k.nz(0.03, 1300, 700, 0.2, "bandpass", 2, 0.08)),
  longhand: k => (sndShot(k, 4100, 138, 0.5, 0.92), k.nz(0.025, 2700, 1500, 0.1, "bandpass", 2, 0.09)),
  widow: k => {
    sndShot(k, 3600, 92, 0.9, 1.15);
    k.nz(1.3, 900, 120, 0.2, "lowpass", 0.7, 0.12, 0.05);
    k.nz(0.05, 1700, 900, 0.22, "bandpass", 2, 0.34);
    k.nz(0.05, 2300, 1200, 0.26, "bandpass", 2, 0.78);
  },
  anvil: k => {
    sndShot(k, 2200, 74, 1.1, 1.3);
    k.nz(1.6, 700, 90, 0.3, "lowpass", 0.7, 0.1, 0.05);
    k.tone("triangle", 210, 196, 0.7, 0.1, 0.02);
    k.nz(0.07, 1200, 600, 0.28, "bandpass", 2, 0.5);
    k.nz(0.07, 1500, 700, 0.3, "bandpass", 2, 1.05);
  },
}); // prettier-ignore
