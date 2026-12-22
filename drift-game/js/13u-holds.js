// ===== holding people: the limp body over your shoulder or dragged by the ankles, and the steps and struggle of
// someone you hold =====
// The pictures only: 15f (carry), 13b (drag), 15g (shield) and 13l (choke) say when; nothing here changes the game.
// Every model is built the first time it's needed (or ahead in spare time) and kept, per kind of gear.
const HOLD = { sling: {}, tow: {}, held: {}, ease: new WeakMap() };
// the body over your shoulder: its hips' place from your right shoulder [across, forward, up], the height of its hips in
// its own model, how far its trunk is folded over (radians: PI is straight down), and how much it bounces after a step
// (plan voxels, about 2 cm)
const SLING = { from: [3.5, -2, 7.5], hip: 40, fold: 2.72, bounce: 0.65, ease: 0.35 };
// the swing of the arms, head and shins at each moment: standing, then the four quarters after a footfall
const SLING_SWING = [0, 1, 0.3, -1, -0.3];
// what a body looks like (a guard's gear, a person's clothes), and the key its models are kept by
const gearOf = e => (e.vox || EV).look,
  gearKey = e => JSON.stringify(gearOf(e));
// copy a grid turned: every cell of g looks back to the cell of src it came from (M turns src to g about pivS -> pivO,
// all in grid voxels)
function turnInto(g, src, M, pivS, pivO) {
  for (let z = 0; z < VZ; z++)
    for (let y = -GPY; y < VY + GPY; y++)
      for (let x = -GPX; x < VX + GPX; x++) {
        const d = [x + 0.5 - pivO[0], y + 0.5 - pivO[1], z + 0.5 - pivO[2]],
          sx = Math.floor(pivS[0] + M[0] * d[0] + M[3] * d[1] + M[6] * d[2]),
          sy = Math.floor(pivS[1] + M[1] * d[0] + M[4] * d[1] + M[7] * d[2]),
          sz = Math.floor(pivS[2] + M[2] * d[0] + M[5] * d[1] + M[8] * d[2]);
        if (sx < -GPX || sy < -GPY || sz < 0 || sx >= VX + GPX || sy >= VY + GPY || sz >= VZ) continue;
        const c = src[vi(sx, sy, sz)];
        if (c !== 255) g[vi(x, y, z)] = c;
      }
}
// a limp body folded over a right shoulder, built in the carrier's frame (it faces the way the carrier does): hips at
// SLING.hip over the middle, trunk and head hanging down behind, arms loose past the head, legs over the front with the
// shins hanging. sw: how far arms, head and shins swing (-1 to 1)
function slingModel(o, sw) {
  [GPX, GPY] = [8, 16];
  const size = (VX + 2 * GPX) * (VY + 2 * GPY) * VZ,
    g = new Uint8Array(size).fill(255),
    marks = faceMarks(),
    trunk = new Uint8Array(size).fill(255),
    head = new Uint8Array(size).fill(255),
    BW = [0.88, 1, 1.12][o.build ?? 1],
    H = SLING.hip,
    cx = 11.5,
    cy = 11,
    look = { ...o, coat: false },
    limbs = { arms: [], legs: [], U: 0, BW };
  // the upright trunk and head, then turned over the hips
  const tt = voxTools(trunk),
    tq = { g: trunk, o: look, cx, cy, T: z => z, BW, sit: false, pose: "idle", ...planTools(tt.put, tt.ell, tt.cap, tt.paint) };
  voxTorso(tq);
  if (look.plates) armourShell(tq, look.plates);
  const ht = voxTools(head),
    hx = PCX - cx,
    hy = PCY - cy,
    zc0 = Math.round(42 * PS);
  voxHead({ ...tq, g: head, sk: fleshCode(o.skin), marks, ...headPen(ht, hx, hy, zc0) });
  const M = rigRot(SLING.fold, 0, Math.PI), // turned round to face the carrier's back, folded forward at the hips
    pivS = planGrid([cx, cy, 25]),
    pivO = planGrid([cx, cy, H]),
    at = p => add3(pivO, turn3(M, sub3(planGrid(p), pivS))), // an upright body's plan point, where it went (grid)
    neck = [cx, cy - 1, 42],
    nS = planGrid(neck),
    MN = rigRot(SLING.fold + 0.12 - sw * 0.14, 0.12, Math.PI);
  turnInto(g, trunk, M, pivS, pivO);
  turnInto(g, head, MN, nS, at(neck));
  const out = voxTools(g),
    body = planTools(out.put, out.ell, out.cap, out.paint),
    q = { g, o: look, cx, cy, T: z => z + H - 25, limbs, ck: 0, stride: 0, step: null, side: null, spec: null, sit: false };
  // the arms hang from the shoulders, a little behind the carrier's own back
  for (const side of [-1, 1]) {
    const sh = gridPlan(at([cx + side * 5.5 * BW, cy, 40])),
      a = sw * 0.22 + side * 0.04 - 0.08,
      el = add3(sh, mul3(unit3([side < 0 ? -0.1 : 0.2, Math.sin(a), -Math.cos(a)]), ARM_LEN[0])), // (the inner one clear of your heels)
      b = a + sw * 0.12 + 0.12,
      ha = add3(el, mul3(unit3([side < 0 ? 0.05 : 0.18, Math.sin(b), -Math.cos(b)]), ARM_LEN[1]));
    limbs.arms.push([sh, el, ha]);
    body.cap(sh, el, 2, 1.7, o.suit);
    body.cap(el, ha, 1.7, 1.4, o.suit);
    body.ell(ha[0], ha[1], ha[2], 1.3, 1.4, 1.7, o.glove ?? fleshCode(o.skin));
  }
  // the thighs forward over the top of the shoulder, the shins hanging down the carrier's front
  voxLegs({
    ...q,
    ...body,
    pose: "drape",
    limp: [-1, 1].map(side => {
      const x = side * 2.3,
        lag = sw * (side < 0 ? 1.6 : 1.1);
      return [
        [x, 8.2 + (side < 0 ? 0 : 0.4), H - 7.5 + (side < 0 ? 0 : 0.6)],
        [x, 8.6 + lag + (side < 0 ? 0 : 0.6), H - 17.8],
        -1.15,
      ];
    }),
  });
  pyjamaStripes(g, o);
  wearAndTear(g, o);
  const face = voxMarks(g, head, marks, fleshCode(o.skin), [nS, at(neck), MN]);
  const X = VX + 2 * GPX,
    Y = VY + 2 * GPY,
    raw = { X, Y, Z: VZ, g, px: GPX, py: GPY };
  GPX = GPY = 0;
  return vmodel(g, X, Y, VZ, VS, { raw, limbs }, UP, true, face);
}
// the slung body for this kind of gear at a moment of the swing (SLING_SWING)
function slingPose(e, ph = 0) {
  const k = gearKey(e),
    set = (HOLD.sling[k] = HOLD.sling[k] || []);
  return (set[ph] = set[ph] || slingModel(gearOf(e), SLING_SWING[ph]));
}
// the moment of the swing for this step (P.step counts a footfall at every whole number)
const slingPhase = (step, moving) => (moving ? 1 + Math.floor((((step % 1) + 1) % 1) * 4) : 0),
  // and how far the body has sunk on your shoulder after the footfall (cells)
  slingDrop = (step, moving) => (moving ? Math.max(0, Math.sin(((step % 1) + 1) * 2 * Math.PI)) * SLING.bounce * PS * VS : 0);
// where a body slung over the right shoulder of a carrier drawn as me lies: { x, y, oz, fa, lean } (also a cutscene's
// carry, 18r); m: the slung model. It is fixed to their shoulder joint, so it goes down, bends and bobs with them
function slungAt(me, m) {
  const L = me.m.limbs,
    s = L.arms[1][0],
    sh = [s[0] - 11.5, s[1] - 11, s[2] - L.U],
    b = { x: me.x, y: me.y, fa: me.fa, oz: me.oz || 0, lean: me.lean }, // what hangs keeps hanging straight down
    want = planPoint(me, add3(sh, SLING.from)),
    have = planPoint({ ...b, m }, [0, 0, SLING.hip]);
  b.x += want[0] - have[0];
  b.y += want[1] - have[1];
  b.oz += want[2] - have[2];
  return b;
}
// the body dragged by the ankles: limp on its back, legs together, arms trailing over its head, the head lolling to one
// side. k (-2 to 2): how far hips, head and arms have swung to a side
function towModel(o, k) {
  const legs = [-1, 1].map(side => [[side * 1.9 + k * 0.4, -0.9, 13.6], [side * 2.7, 0, 3.5], 0.55]),
    arms = (q, arm, sL, sR) => {
      const { cx, cy, T } = q;
      [sL, sR].forEach((sh, i) => {
        const side = i ? 1 : -1,
          x = k * 1.6 + (i ? 1 : 0);
        arm(sh, [cx + side * 11 + x * 0.6, cy - 1, T(45 + i)], [cx + side * 8 + x, cy - 1.6, T(52 + i)], false, true);
      });
    };
  return voxPerson(o, "tow", arms, [0.55 + k * 0.2, -0.22, 0.2 + k * 0.08], { legs, hip: [k * 0.7, 0] });
}
// the dragged body for this kind of gear, swung by k
function towPose(e, k = 0) {
  const key = gearKey(e),
    set = (HOLD.tow[key] = HOLD.tow[key] || []);
  return (set[k + 2] = set[k + 2] || towModel(gearOf(e), k));
}

// someone you hold on their feet: the legs' pose (a gait frame, "wk:PHASE:REACH", a kick or a sag) with their hands
// pulling at your arm; v: how they strain (0 to 2: which hand hauls, which way the head turns)
function heldModel(e, legs, v = 0) {
  const k = gearKey(e) + legs + v;
  return (HOLD.held[k] =
    HOLD.held[k] ||
    voxPerson(gearOf(e), legs + (v === 2 ? "+clutch2" : "+clutch"), undefined, v ? [v === 1 ? 0.2 : -0.2, 0.05, 0] : null));
}
// their legs as you walk them with a shield: short stumbling steps in time with yours (mode: poseName's "back", "left",
// "right" or null)
function stumbleLegs(step, moving, crouch, mode) {
  const c = ((step % 2) + 2) % 2;
  if (!moving) return crouch > 0.5 ? "crouch0" : "idle";
  if (crouch > 0.5) return gaitPose("crouch", c, false, mode === "back");
  if (mode === "left" || mode === "right") {
    const f = Math.round(c * (SIDE_FRAMES / 2)) % SIDE_FRAMES;
    return "side" + (mode === "left" ? f : (SIDE_FRAMES - f) % SIDE_FRAMES);
  }
  const p = Math.round(c * 4) / 8; // eight moments a cycle
  return `wk:${(mode === "back" ? 1 - p : p) % 1}:0.55`;
}
// their legs in a choke t seconds old with the grip at g: kicking and scrabbling at first, then going slack
const chokeLegs = (t, g) => (g > 0.72 ? "sag" : ["kickA", "idle", "kickB", "idle"][Math.floor(t * (7 - g * 4)) % 4]);

// ease a body from how it was drawn (from) to where it now is, over SLING.ease seconds: picking up and putting down.
// Only the picture: the game has already changed
const holdEase = e => HOLD.ease.set(e, { from: enemyBody(e), t0: TIME });
function holdEased(e, b) {
  const E = HOLD.ease.get(e);
  if (!E) return b;
  const u = (TIME - E.t0) / SLING.ease;
  if (u >= 1 || u < 0) {
    HOLD.ease.delete(e);
    return b;
  }
  const k = u * u * (3 - 2 * u),
    a = E.from;
  return {
    ...b,
    m: k < 0.5 ? a.m : b.m,
    x: a.x + (b.x - a.x) * k,
    y: a.y + (b.y - a.y) * k,
    fa: a.fa + angDiff(a.fa, b.fa) * k,
    oz: a.oz + (b.oz - a.oz) * k + Math.sin(u * Math.PI) * 0.06,
    lean: [a.lean[0] + (b.lean[0] - a.lean[0]) * k, a.lean[1] + (b.lean[1] - a.lean[1]) * k],
  };
}
