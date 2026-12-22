// ===== a body that others handle: blown over, slumped, hauled up, thrown down, held down, dragged off =====
// While a scene (18m) puts someone through this, their body is not their own: it goes whole from one pose of a table to the next (BODIES), the trunk
// tipped any way in the room, the arms, legs and head with it. The cue, for a person in the cast:
//   ID body POSE [at X Y] [face DIR] [by A B] [over D] [ease fall|hit|inout|linear] [up H]      ID body off [over D]
// at: where on the deck their hips come over (else where they are); face: the way the pose looks, before it is tipped; by: two who hold
// them, who move them from then on (`at` and `face` come from those two: between them, their back to where they are taken); up: how
// high the move goes over the straight line, cells (thrown, lifted). fall: gathering speed, ends hard. hit: at once, then settling.
// off: they have their feet again, standing where they are. Others put their hands on them with `touch` as on anyone (man.collar, man.armL), and
// their own hands reach with `touch` too: the arms do it alone, the trunk stays as the pose has it.
// Poses are data: hip: how far ahead of the spot and how high the hips are (cells); up: the way the trunk points, hips to head, and
// front: the way the chest faces, both [ahead, right, up] of `face`; the rest in the body plan's units, as in 18t: spine [forward,
// side, twist], head [yaw left, pitch down, roll], arms [elbow, wrist] left then right and legs [knee, ankle, toes' pitch] left
// then right, [across, ahead, height] on a standing body with its hips at 26; eyes, mouth, brow: the face; loose: how much it swings with the steps of those who drag it
const BODIES = {
  // blown off their feet: bent back like a bow, arms and legs trailing
  flung: {
    hip: [0, 0.41],
    up: [0.38, 0, 0.92],
    front: [0.92, 0, -0.38],
    spine: [-0.3, 0, 0],
    head: [0.15, -0.35, 0],
    arms: [
      [-8, 5, 41],
      [-9.5, 13, 45],
      [8.5, 3, 42],
      [11, 10.5, 47],
    ],
    legs: [
      [
        [-3.4, -1.5, 14],
        [-4.2, -9, 7],
      ],
      [
        [3, 2.5, 13.6],
        [4, -4.5, 5.2],
      ],
    ],
    eyes: "shut",
    mouth: "open",
  },
  // up against a door they were thrown at: chest and one cheek on it, both hands flat beside the head, the knees going
  splat: {
    hip: [0, 0.365],
    up: [0.07, 0, 1],
    front: [1, 0, -0.07],
    spine: [0.06, 0.05, 0.08],
    head: [0.7, 0.05, 0.12],
    arms: [
      [-10, 3.5, 40],
      [-9, 5.6, 48],
      [10, 3.5, 37],
      [10.5, 5.6, 44],
    ],
    hands: ["press", "press"],
    legs: [
      [
        [-3, 3.4, 14.2],
        [-4.2, -2.4, 3.2],
      ],
      [
        [3, 2, 14],
        [4.4, -4.6, 3.6],
      ],
    ],
    eyes: "shut",
  },
  // slid down to their knees against it, the head sunk
  sunk: {
    hip: [-0.02, 0.2],
    up: [0.16, 0, 0.98],
    front: [0.98, 0, -0.16],
    spine: [0.12, 0.08, 0],
    head: [0.1, 0.5, 0.1],
    arms: [
      [-8.6, 5.5, 36.5],
      [-7.6, 6.6, 44.4],
      [7.4, 3.5, 32.5],
      [4.6, 7.5, 27.6],
    ],
    hands: ["press", null],
    legs: [
      [
        [-3.6, 4.2, 15],
        [-4.6, -5.6, 14.4, 1.2],
      ],
      [
        [3.6, 3.4, 14.8],
        [4.4, -6.6, 14.4, 1.2],
      ],
    ],
  },
  // the same, the head up: looking at what is behind the door
  sunklook: {
    as: "sunk",
    hip: [-0.05, 0.27],
    up: [0.03, 0, 1],
    front: [1, 0, -0.03],
    spine: [-0.02, 0.04, 0],
    head: [0.05, -0.12, 0.1],
    brow: "worried",
  },
  // pulled up by the collar from behind: bent back over the hand that has them, on their heels
  hauled: {
    hip: [0, 0.32],
    up: [-0.3, 0, 0.95],
    front: [0.95, 0, 0.3],
    spine: [0.2, 0, 0],
    head: [0, 0.3, 0],
    arms: [
      [-9, 2.5, 34],
      [-8.4, 7, 29],
      [9, 2.5, 34],
      [8.4, 7, 29],
    ],
    legs: [
      [
        [-3.6, 5.5, 15.4],
        [-4.6, 8.4, 5.4],
      ],
      [
        [3.4, 7.5, 17],
        [4.4, 11, 7.4],
      ],
    ],
    mouth: "open",
  },
  // on the way down, face first, the arms out too late
  pitched: {
    hip: [0, 0.24],
    up: [0.86, 0, 0.5],
    front: [0.5, 0, -0.86],
    spine: [-0.1, 0, 0],
    head: [0.1, -0.3, 0],
    arms: [
      [-8, 6, 41],
      [-7.4, 12.5, 45],
      [8, 6, 40],
      [8.4, 13, 43],
    ],
    legs: [
      [
        [-3.4, 1.6, 13.4],
        [-4.4, -5, 5],
      ],
      [
        [3.4, 0.6, 13],
        [4.4, -2.5, 3.2],
      ],
    ],
    eyes: "shut",
  },
  // face down on the deck, a cheek on it, one arm under the shoulder
  prone: {
    hip: [0, 0.062],
    up: [0.998, 0, 0.05],
    front: [0.05, 0, -0.998],
    spine: [-0.03, 0, 0],
    head: [-0.95, -0.12, 0],
    arms: [
      [-11, 0.5, 42],
      [-9.4, 2.6, 49],
      [10, 0.5, 34],
      [11.6, 2.4, 26.6],
    ],
    hands: ["flat", "flat"],
    legs: [
      [
        [-3.6, 0.6, 13.2],
        [-5, 0.4, 3, 0.9],
      ],
      [
        [4.6, 0.8, 13.6],
        [7.4, 0.6, 3.6, 0.9],
      ],
    ],
  },
  // the head up, one arm stretched out for something ahead
  reach: {
    as: "prone",
    up: [0.985, 0, 0.17],
    front: [0.17, 0, -0.985],
    head: [-0.35, -0.5, 0],
    arms: [
      [-7.5, 3.4, 45],
      [-5.6, 4.2, 55],
      [10, 0.5, 34],
      [11.6, 2.4, 26.6],
    ],
  },
  // held there: one arm twisted up their back, the head pressed down and trying to lift
  pinned: {
    hip: [0, 0.062],
    up: [0.99, 0, 0.1],
    front: [0.1, 0, -0.99],
    spine: [-0.08, 0, -0.06],
    head: [-0.8, -0.3, 0],
    arms: [
      [-7, 0.5, 46],
      [-3.6, 2.6, 53],
      [9.6, -3.4, 34.5],
      [2.6, -5.4, 33.5],
    ],
    hands: ["flat", "relaxed"],
    legs: [
      [
        [-3.6, 0.6, 13.2],
        [-5, 0.4, 3, 0.9],
      ],
      [
        [4.8, 0.8, 14],
        [7.8, 0.6, 4, 0.9],
      ],
    ],
    brow: "worried",
  },
  // held there and the face turned up to the light by the one at their head
  pinnedup: {
    as: "pinned",
    up: [0.97, 0, 0.24],
    front: [0.24, 0, -0.97],
    spine: [-0.2, 0, -0.04],
    head: [-0.3, -0.75, 0],
    mouth: "open",
  },
  // one knee in the small of someone's back, the other foot on the deck, bent over them
  kneelon: {
    hip: [0, 0.265],
    up: [0, 0, 1],
    front: [1, 0, 0],
    spine: [1.05, 0, 0],
    head: [0, -0.35, 0],
    arms: [
      [-7.6, 5, 33],
      [-4, 11, 27],
      [7.6, 5, 33],
      [4, 11, 27],
    ],
    legs: [
      [
        [-8.5, 2.5, 19],
        [-5.6, 1.5, 11.6],
      ],
      [
        [2.6, 8.4, 19],
        [2.8, -0.6, 14.2, 0.8],
      ],
    ],
    brow: "angry",
  },
  // down on one knee beside someone's head, a forearm across the other knee
  kneelby: {
    hip: [0, 0.19],
    up: [0, 0, 1],
    front: [1, 0, 0],
    spine: [0.65, 0, 0],
    head: [0, 0.15, 0],
    arms: [
      [-7.4, 6, 31],
      [-2.4, 10, 29],
      [8, 3, 33],
      [7, 7, 27],
    ],
    legs: [
      [
        [-3.4, 10.5, 25.5],
        [-3.4, 9.6, 15.6],
      ],
      [
        [3, 2.6, 15.3],
        [3.2, -7.6, 15, 0.9],
      ],
    ],
  },
  // held up under the arms by two and dragged off backwards, the heels on the deck, the head hanging
  dragged: {
    hip: [0.05, 0.155],
    up: [-0.55, 0, 0.84],
    front: [0.84, 0, 0.55],
    spine: [0.18, 0, 0],
    head: [0.1, 0.62, 0.12],
    arms: [
      [-5.5, 6, 33.5],
      [-5, 13, 29],
      [5.5, 6, 33.5],
      [5, 13, 29],
    ],
    legs: [
      [
        [-3.2, 5.6, 16.4],
        [-4.4, 11.6, 7.6, -0.5],
      ],
      [
        [3.4, 6, 16.6],
        [5, 11.4, 7.4, -0.5],
      ],
    ],
    loose: 0.6,
  },
  // the same, looking back the way they came
  draggedlook: {
    as: "dragged",
    head: [0, 0.16, 0.04],
    brow: "worried",
  },
  // and one open hand coming up toward them (the upper arms stay where those two hold them)
  draggedreach: {
    as: "dragged",
    head: [0, 0.08, 0.04],
    arms: [
      [-5.5, 6, 33.5],
      [-4.4, 13, 41],
      [5.5, 6, 33.5],
      [5, 13, 29],
    ],
    hands: ["flat", null],
    brow: "worried",
  },
};
const BODY = {
  over: 0.6, // seconds a move takes unless told
  hip: 26, // where the hips are on the body plan
  behind: -0.04, // how far a dragged body hangs back of the line between the two who have it (negative: forward), cells
  head: 0.34, // from the hips to the eyes, cells
  stand: { hip: [0, 0.385], up: [0, 0, 1] }, // on their own feet
  sway: [0.05, 0.035, 0.02], // how far it swings with their steps: the trunk to a side (radians), the head (radians), up and down (cells)
};
const BODY_EASE = {
  fall: k => k * k * (1.6 - 0.6 * k), // gathering speed, stopped by what it meets
  hit: k => 1 - (1 - k) ** 3, // at once, then settling
  inout: smooth01,
  linear: k => k,
};
// a pose of the table, one built on another filled in (`as`)
function bodyRow(name) {
  const B = BODIES[name];
  return B && B.as ? { ...BODIES[B.as], ...B } : B;
}
// the cue `ID body ...` (from actCue, 18t)
function bodyCue(sc, a, c, cue) {
  const w = c.words,
    bad = c.bad,
    A = cue.act,
    by = w.indexOf("by", 3),
    pair = by > 0 ? [w[by + 1], w[by + 2]] : null,
    o = optsOf(
      w.slice(3).filter((_, i) => by < 0 || i < by - 3 || i > by - 1),
      bad,
    ),
    s = actorAt(sc, a.id, c.t0);
  if (w[2] !== "off" && !BODIES[w[2]]) bad(`${a.id} body POSE (poses: ${Object.keys(BODIES).join(" ")}), or body off`);
  if (o.ease && !BODY_EASE[o.ease]) bad(`${a.id} body ... ease ${Object.keys(BODY_EASE).join(", ")}`);
  if (pair && pair.some(id => !sc.actors[id] || !sc.actors[id].cues)) bad(`${a.id} body ... by TWO of the cast`);
  const at = o.at ? placeOf(sc, o.at, c.t0, bad) : { x: s.x, y: s.y };
  Object.assign(A, {
    pose: w[2] === "off" ? null : w[2],
    x: at.x,
    y: at.y,
    fa: o.face ? dirOf(sc, o.face, at, c.t0, bad) : s.fa,
    by: pair,
    d: o.over ?? BODY.over,
    ease: o.ease || "inout",
    arc: o.up || 0,
  });
  cue.t1 = c.t0 + A.d;
}
// where the two who drag someone have them at time t: the spot between them, the way the body faces (its back to where it goes), and their step
function bodyHeld(sc, q, t) {
  const [A, B] = q.by.map(id => actorAt(sc, id, t)),
    fa = Math.atan2(Math.sin(A.fa) + Math.sin(B.fa), Math.cos(A.fa) + Math.cos(B.fa)) + PI;
  return {
    x: (A.x + B.x) / 2 + Math.cos(fa) * BODY.behind,
    y: (A.y + B.y) / 2 + Math.sin(fa) * BODY.behind,
    fa,
    step: A.mv ? A.ph : null,
  };
}
// how far a body cue is at time t (0..1, eased)
const bodyK = (q, t) => (t >= q.t0 + q.d ? 1 : BODY_EASE[q.ease](clamp((t - q.t0) / (q.d || 0.01), 0, 1)));
// the floor spot under someone's hips at time t while others handle them ({ x, y, fa }, stageResolve in 18r): eased from the cue before
function bodySpot(sc, S, t) {
  const q = S.now,
    to = q.by ? bodyHeld(sc, q, t) : q,
    k = bodyK(q, t);
  if (k >= 1) return { x: to.x, y: to.y, fa: to.fa };
  const from = S.was ? bodySpot(sc, S.was, q.t0) : S.from;
  return { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, fa: from.fa + angDiff(from.fa, to.fa) * k };
}
// what the rest of the scene should know of someone others handle: where they are, how high their head is (hz), and that they are down (stageResolve, 18r)
function bodyState(sc, s, t) {
  const q = s.body.now,
    k = bodyK(q, t),
    high = c => (c && c.pose ? BODIES[BODIES[c.pose].as || c.pose] : BODY.stand),
    z = B => B.hip[1] + B.up[2] * BODY.head,
    was = z(high(s.body.was && s.body.was.now)),
    to = z(high(q));
  Object.assign(s, bodySpot(sc, s.body, t), { mv: false, hz: was + (to - was) * k });
  if (!q.pose && k >= 1) s.body = null;
  else s.down = s.hz < 0.3;
}
// the body as numbers at time t: hips (world), up and front (world), spine, head, arms, legs, and the face of the pose it goes to
function bodyNow(sc, a, S, t) {
  const q = S.now,
    k = bodyK(q, t),
    to = q.pose ? bodyIn(q, q.by ? bodyHeld(sc, q, t) : q) : bodyUp(a, q);
  if (k >= 1) return to;
  const from = S.was ? bodyNow(sc, a, S.was, q.t0) : bodyUp(a, S.from),
    m = (A, B) => A.map((v, i) => v + (B[i] - v) * k),
    hip = m(from.hip, to.hip);
  hip[2] += 4 * q.arc * k * (1 - k);
  return {
    ...(k > 0.35 ? to : from),
    hip,
    up: unit3(m(from.up, to.up)),
    front: unit3(m(from.front, to.front)),
    spine: m(from.spine, to.spine),
    head: m(from.head, to.head),
    arms: from.arms.map((p, i) => m(p, to.arms[i])),
    legs: from.legs.map((l, i) => l.map((p, j) => (Array.isArray(p) ? m(p, to.legs[i][j]) : p + (to.legs[i][j] - p) * k))),
  };
}
// a pose of the table standing at a spot: its numbers in the world
function bodyIn(q, at) {
  const B = bodyRow(q.pose),
    f = [Math.cos(at.fa), Math.sin(at.fa), 0],
    r = [-f[1], f[0], 0],
    w = ([a, b, c]) => unit3(add3(add3(mul3(f, a), mul3(r, b)), [0, 0, c])),
    sw = B.loose && at.step != null ? Math.sin(at.step * 2 * PI) * B.loose : 0; // swinging with the steps of those who have it
  return {
    ...B,
    hip: [at.x + f[0] * B.hip[0], at.y + f[1] * B.hip[0], B.hip[1] + BODY.sway[2] * Math.abs(sw)],
    up: w(B.up),
    front: w(B.front),
    spine: [B.spine[0], B.spine[1] + BODY.sway[0] * sw, B.spine[2]],
    head: [B.head[0], B.head[1], B.head[2] - BODY.sway[1] * sw],
    legs: B.legs.map(([kn, an, toe]) => [kn, an, toe ?? 0]),
  };
}
// someone on their own feet at a spot, as the same numbers (a move that starts or ends standing)
function bodyUp(a, at) {
  const z = planPoint({ m: a.set.idle, x: 0, y: 0, fa: 0, oz: 0, lean: [0, 0] }, [0, 0, BODY.hip])[2];
  return {
    hip: [at.x, at.y, z],
    up: [0, 0, 1],
    front: [Math.cos(at.fa), Math.sin(at.fa), 0],
    spine: [0, 0, 0],
    head: [0, 0, 0],
    arms: ARM_POSES.down,
    legs: [-1, 1].map(s => [[s * 3.5, 0.5, 13], [s * 3.8, 0, 2.6], 0]),
  };
}
// the body built and laid in the room at time t (actModel, 18t): { m, oz, act, place }
function bodyBuilt(sc, a, s, t) {
  const N = bodyNow(sc, a, s.body, t),
    shape = h =>
      h === "press" ? { shape: "flat", n: [0, 1, 0], f: [0, 0, 1] } : h ? { shape: h, n: [0, 1, 0], f: [0, 0, 1] } : null,
    rig = {
      spine: N.spine,
      hip: [0, 0],
      shrug: [0, 0],
      squat: 0,
      hands: (N.hands || [null, null]).map(shape),
      face: { eyes: N.eyes, mouth: N.mouth, brow: N.brow },
      legs: N.legs,
      far: true,
    },
    lay = m =>
      fitFrame(
        m,
        planGrid([11.5, 11, BODY.hip]),
        planGrid([11.5, 11, BODY.hip + 1]),
        N.hip,
        add3(N.hip, mul3(N.up, 0.1)),
        [0, 1, 0],
        N.front,
      );
  let rows = N.arms;
  if (s.hands) {
    // their own hands on something: the arms alone reach for it
    const b = lay(a.set.idle),
      BW = [0.88, 1, 1.12][a.look.build ?? 1];
    rows = rows.map(r => [...r]);
    actGoals(sc, a, s, t, rows, b, 0).forEach((g, i) => {
      if (!g) return;
      const r = touchArm(b, 0, BW, i, g.at, g.n, g.f, g.hand, null, rig, N.head);
      rows[i * 2] = r.el;
      rows[i * 2 + 1] = r.ha;
      rig.hands[i] = r.hand;
      rig.touch = true;
      if (g.on >= 1 && r.short > 0.004) (rig.short || (rig.short = [0, 0]))[i] = r.short;
    });
  }
  const q = s.talk ? sc.says.find(r => r.who === a.id && t >= r.t0 && t < r.t1) : null;
  if (q && lipOpen(sc, a, q, t)) rig.face.mouth = "open";
  const B = actBuild(a, "idle", rows, N.head, rig, true);
  return { ...B, place: lay(B.m) };
}
