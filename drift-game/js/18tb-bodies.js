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
  // ---- the boarding (ambush-blast) ----
  // blown off their feet: hips first, the back bowed, arms and legs trailing after, chin on the chest
  blown: {
    hip: [0, 0.36],
    up: [0.55, 0, 0.84],
    front: [0.84, 0, -0.55],
    spine: [0.45, 0, 0],
    head: [0.1, 0.6, 0.1],
    arms: [
      [-9.9, 11.6, 44.5],
      [-10.8, 17, 51.2],
      [9.4, 13.3, 42.8],
      [10.7, 19, 49.1],
    ],
    legs: [
      [
        [-5, 10.8, 24.3],
        [-5, 21.1, 22.8],
      ],
      [
        [5.2, 10.5, 26.7],
        [5.8, 20.2, 30.6],
      ],
    ],
    eyes: "shut",
    mouth: "open",
  },
  // hitting the deck on their side, the legs and the loose arm still on their way
  landing: {
    hip: [0, 0.095],
    up: [0, 0.97, 0.24],
    front: [1, 0, 0],
    spine: [0.3, 0, 0],
    head: [0, 0.45, 0.2],
    arms: [
      [-13.5, 8.7, 39.5],
      [-16.9, 15.2, 43.9],
      [8.1, 12.5, 42.1],
      [5.3, 19.7, 38.2],
    ],
    legs: [
      [
        [-8.6, 5.5, 16.8],
        [-14, 3.4, 8.2],
      ],
      [
        [0.1, 3.3, 14.4],
        [-4.4, 2.3, 5.1],
      ],
    ],
    eyes: "shut",
    mouth: "open",
  },
  // blown across the cockpit: limp on their right side, cheek on the deck, one arm flung out toward you
  onside: {
    hip: [0, 0.085],
    up: [0, 1, 0.04],
    front: [1, 0, 0],
    spine: [0.1, 0, 0],
    head: [0, 0.2, -0.3],
    arms: [
      [-2.1, 7.1, 33.6],
      [4.8, 12.3, 33.7],
      [6.8, 9.9, 43.2],
      [6.6, 17.8, 39.7],
    ],
    hands: [null, "flat"],
    legs: [
      [
        [-2, 6.8, 15.9],
        [-0.9, 2.6, 6.4],
      ],
      [
        [2.9, 3.1, 13.9],
        [2.7, 1, 3.8],
      ],
    ],
    eyes: "shut",
    mouth: "open",
  },
  // a cough shaking them: curled round it, the knees coming up
  cough: {
    hip: [0, 0.085],
    up: [0, 0.99, 0.14],
    front: [1, 0, 0],
    spine: [0.5, 0, 0],
    head: [0, 0.55, -0.1],
    arms: [
      [-2.3, 13.5, 32.9],
      [5.8, 15.2, 35.3],
      [7, 15.6, 40.1],
      [5.9, 20, 32.7],
    ],
    hands: [null, "flat"],
    legs: [
      [
        [-2.7, 9.4, 18.9],
        [-2.2, 3.2, 10.6],
      ],
      [
        [2.1, 6.6, 15.7],
        [1, 1.4, 6.8],
      ],
    ],
    eyes: "shut",
    mouth: "open",
  },
  // half way up onto the forearm, the head still hanging
  rising: {
    hip: [0, 0.078],
    up: [0, 0.98, 0.2],
    front: [1, 0, 0],
    spine: [0.35, 0.28, 0],
    head: [-0.1, 0.55, 0.2],
    arms: [
      [-3.4, 10.3, 32.2],
      [3.2, 15.6, 33.6],
      [10, 8, 42.2],
      [9.9, 16.2, 39.6],
    ],
    hands: ["flat", "flat"],
    legs: [
      [
        [-5, 8.2, 17.5],
        [-4.2, 3.1, 8.5],
      ],
      [
        [1.2, 3.3, 14.2],
        [-0.5, 2.1, 4],
      ],
    ],
    eyes: "shut",
    mouth: "open",
    brow: "worried",
  },
  // up on the right forearm, one knee drawn up, a hand pressed to the ribs: hurt, and looking at you
  propped: {
    hip: [0, 0.078],
    up: [0, 0.97, 0.24],
    front: [1, 0, 0],
    spine: [0.1, 0.45, 0],
    head: [0, 0.12, 0.55],
    arms: [
      [-13.5, 0.5, 29],
      [-4.4, 5, 32],
      [8, 1.9, 39.6],
      [8.7, 10, 36.9],
    ],
    hands: ["flat", "flat"],
    legs: [
      [
        [-8.5, 7.7, 18.8],
        [-4.1, 3, 10.7],
      ],
      [
        [0.8, 3.3, 14.2],
        [-1.4, 2.1, 4.1],
      ],
    ],
    brow: "worried",
  },
  // the same, the eyes going up after the boots overhead
  proppedup: {
    hip: [0, 0.078],
    up: [0, 0.97, 0.24],
    front: [1, 0, 0],
    spine: [0.1, 0.45, 0],
    head: [0.35, -0.6, 0.45],
    arms: [
      [-13.5, 0.5, 29],
      [-4.4, 5, 32],
      [8, 1.9, 39.6],
      [8.7, 10, 36.9],
    ],
    hands: ["flat", "flat"],
    legs: [
      [
        [-8.5, 7.7, 18.8],
        [-4.1, 3, 10.7],
      ],
      [
        [0.8, 3.3, 14.2],
        [-1.4, 2.1, 4.1],
      ],
    ],
    brow: "worried",
  },
  // the same, looking back over the shoulder down the ship
  proppedback: {
    hip: [0, 0.078],
    up: [0, 0.97, 0.24],
    front: [1, 0, 0],
    spine: [0.05, 0.45, 0.55],
    head: [1.35, -0.1, 0.25],
    arms: [
      [-13.5, 0.5, 29],
      [-4.4, 5, 32],
      [7.3, 4, 39.2],
      [8, 12.2, 36.5],
    ],
    hands: ["flat", "flat"],
    legs: [
      [
        [-8.5, 7.7, 18.8],
        [-4.1, 3, 10.7],
      ],
      [
        [0.8, 3.3, 14.2],
        [-1.4, 2.1, 4.1],
      ],
    ],
    mouth: "open",
    brow: "worried",
  },
  // turning onto the belly, toward you
  rollover: {
    hip: [0, 0.08],
    up: [0.66, 0.66, 0.36],
    front: [0.55, -0.15, -0.82],
    spine: [-0.12, 0, 0],
    head: [0, -0.4, 0.2],
    arms: [
      [-8.3, 7, 40.6],
      [-9.6, 11.1, 48.1],
      [12.1, 4.6, 40.7],
      [8.1, 9.9, 46.2],
    ],
    hands: ["flat", "flat"],
    legs: [
      [
        [-10.7, -1.7, 16.9],
        [-9.8, -5.3, 7.2],
      ],
      [
        [-0.7, -2, 14.3],
        [-3.7, -4.3, 4.7],
      ],
    ],
    brow: "worried",
  },
  // dragging on the elbows, the left one planted ahead and one leg trailing
  crawlL: {
    hip: [0, 0.07],
    up: [0.97, 0, 0.24],
    front: [0.24, 0, -0.97],
    spine: [-0.1, 0.08, -0.14],
    head: [0, -0.85, 0],
    arms: [
      [-9.3, 6.3, 44.9],
      [-4.9, 8.1, 52.1],
      [10, 3.6, 35.9],
      [9, 6.1, 44],
    ],
    hands: ["flat", "flat"],
    legs: [
      [
        [-11.6, -1.6, 17.9],
        [-8.5, -3.8, 8.2],
      ],
      [
        [4.1, -2.3, 13.8],
        [4.6, -4.6, 3.7],
      ],
    ],
    mouth: "open",
    brow: "worried",
  },
  // the other elbow ahead, the body pulled up to it
  crawlR: {
    hip: [0, 0.07],
    up: [0.97, 0, 0.24],
    front: [0.24, 0, -0.97],
    spine: [-0.1, -0.08, 0.14],
    head: [0, -0.85, 0],
    arms: [
      [-10, 3.6, 35.9],
      [-9, 6.1, 44],
      [9.3, 6.3, 44.9],
      [4.9, 8.1, 52.1],
    ],
    hands: ["flat", "flat"],
    legs: [
      [
        [-7.2, -2.4, 14.6],
        [-6.7, -4.9, 4.5],
      ],
      [
        [4.1, -2.3, 13.8],
        [4.6, -4.6, 3.7],
      ],
    ],
    eyes: "shut",
    brow: "worried",
  },
  // stretched out on the belly, a hand on what they crawled for
  reach: {
    hip: [0, 0.065],
    up: [0.98, 0, 0.19],
    front: [0.19, 0, -0.98],
    spine: [-0.12, 0, 0],
    head: [-0.15, -0.8, 0],
    arms: [
      [-11.4, 4.5, 43.2],
      [-4.6, 5.5, 48.3],
      [8.8, 3.1, 47.1],
      [8.8, 5.5, 55.3],
    ],
    hands: ["flat", "flat"],
    legs: [
      [
        [-7.7, -1.9, 14.7],
        [-7.7, -3.9, 4.5],
      ],
      [
        [4.1, -1.9, 13.7],
        [4.9, -3.6, 3.5],
      ],
    ],
    brow: "worried",
  },
  // looking back at those who come, a hand held up to them
  plea: {
    hip: [0, 0.075],
    up: [0.9, 0, 0.44],
    front: [0.44, 0, -0.9],
    spine: [-0.1, 0.1, 0.45],
    head: [1.25, -0.4, -0.1],
    arms: [
      [-14.8, -7.3, 39.3],
      [-15.7, -15.8, 40.1],
      [6.7, 8.3, 45.2],
      [6.7, 12.8, 52.5],
    ],
    hands: ["flat", "flat"],
    legs: [
      [
        [-7.7, -4.4, 15.5],
        [-7.7, -8.9, 6.2],
      ],
      [
        [4.1, -4.6, 14.6],
        [4.9, -9, 5.2],
      ],
    ],
    mouth: "open",
    brow: "worried",
  },
  // the first pull: the chest off the deck, the hand still on the box
  tug: {
    hip: [0, 0.11],
    up: [0.82, 0, 0.57],
    front: [0.57, 0, -0.82],
    spine: [-0.15, 0, 0],
    head: [0.5, -0.1, 0.1],
    arms: [
      [-10.1, 4.9, 36.1],
      [-11, 13.1, 33.5],
      [8.7, 6.1, 42.6],
      [8.7, 12.3, 48.6],
    ],
    hands: ["flat", "flat"],
    legs: [
      [
        [-6.3, 1.5, 14.1],
        [-6.3, -4, 5.3],
      ],
      [
        [5.2, 0, 13.7],
        [5.7, -5.7, 5.1],
      ],
    ],
    mouth: "open",
    brow: "worried",
  },
  // hauled up and back onto the knees by those two, the head falling back
  hauled: {
    hip: [0, 0.2],
    up: [-0.22, 0, 0.975],
    front: [0.975, 0, 0.22],
    spine: [-0.1, 0, 0],
    head: [0, -0.3, 0],
    arms: [
      [-10.1, -2.7, 32.1],
      [-11.8, -2.4, 23.7],
      [10.1, -2.7, 32.1],
      [11.8, -2.4, 23.7],
    ],
    legs: [
      [
        [-5.2, 1.4, 13.8],
        [-5.7, -8.8, 15.7],
      ],
      [
        [5.2, 2.7, 14.1],
        [5.7, -7.5, 16],
      ],
    ],
    mouth: "open",
  },
  // bent over someone on the deck, both knees soft (the hands go where they are told)
  stoop: {
    hip: [0, 0.315],
    up: [0.66, 0, 0.75],
    front: [0.75, 0, -0.66],
    spine: [0.3, 0, 0],
    head: [0, -0.35, 0],
    arms: [
      [-7.3, 12.7, 36.6],
      [-7.3, 21.3, 36],
      [7.3, 12.7, 36.6],
      [7.3, 21.3, 36],
    ],
    legs: [
      [
        [-5, 10.7, 22.7],
        [-5, 13.3, 12.6],
      ],
      [
        [5.2, 9.3, 19],
        [5.7, 10.7, 8.7],
      ],
    ],
    brow: "angry",
  },
  // coming up with the weight of them
  heave: {
    hip: [0, 0.345],
    up: [0.3, 0, 0.95],
    front: [0.95, 0, -0.3],
    spine: [0.15, 0, 0],
    head: [0, -0.1, 0],
    arms: [
      [-7.4, 7.7, 32.8],
      [-7.4, 15.8, 30],
      [7.4, 7.7, 32.8],
      [7.4, 15.8, 30],
    ],
    legs: [
      [
        [-5, 7.6, 16.8],
        [-5, 7.6, 6.4],
      ],
      [
        [5.2, 3.8, 14.4],
        [5.7, 3.2, 4],
      ],
    ],
    brow: "angry",
  },
  // one knee and one fist on the deck, the trunk almost level: looking right into your eyes
  bendclose: {
    hip: [-0.04, 0.2],
    up: [0.93, 0, 0.37],
    front: [0.37, 0, -0.93],
    spine: [-0.1, 0, 0],
    head: [0, -1.1, 0],
    arms: [
      [-8.7, 6.9, 42.1],
      [-3.1, 9.7, 47.9],
      [7.8, 7, 37.1],
      [7.4, 15.3, 34.9],
    ],
    hands: [null, "fist"],
    legs: [
      [
        [-4.6, 10.6, 22.1],
        [-5.2, 7.2, 12.2],
      ],
      [
        [9.5, 2.7, 32.9],
        [10, 11.7, 27.7],
      ],
    ],
  },
  // ---- end of the boarding ----
  // held there: one arm twisted up their back, the head pressed down and trying to lift
  pinned: {
    hip: [0, 0.062],
    up: [0.99, 0, 0.1],
    front: [0.1, 0, -0.99],
    spine: [-0.08, 0, -0.06],
    head: [0.15, -0.55, 0.1],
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
        [-5, -1.8, 3.2, 0.9],
      ],
      [
        [4.8, 0.8, 14],
        [7.8, -1.6, 4.2, 0.9],
      ],
    ],
    brow: "worried",
  },
  // held there and the face turned up to the light by the one at their head
  pinnedup: {
    as: "pinned",
    up: [0.95, 0, 0.31],
    front: [0.31, 0, -0.95],
    spine: [-0.2, 0, -0.04],
    head: [0.1, -1.05, 0],
    mouth: "open",
    // the chest is up, so the legs lie back to stay on the deck
    legs: [
      [
        [-3.6, -3.4, 13.4],
        [-5, -6.6, 3.8, 0.9],
      ],
      [
        [4.8, -3.2, 14.2],
        [7.8, -6.2, 4.8, 0.9],
      ],
    ],
  },
  // one knee in the small of someone's back, the other foot on the deck, bent over them
  kneelon: {
    hip: [0, 0.265],
    up: [0, 0, 1],
    front: [1, 0, 0],
    spine: [1.32, 0, 0],
    head: [0, -0.6, 0],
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
    spine: [1.05, 0, 0],
    head: [0, -0.2, 0],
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
    hip: [-0.04, 0.225],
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
      [-5, 13, 29],
      [5.5, 6, 33.5],
      [0.3, 12, 39],
    ],
    hands: [null, "flat"],
    brow: "worried",
  },
  // ---- out of the wreck (deck-wreck): he faces back into the ship while they have him from behind ----
  // slumped in the seat under the glass
  seated: {
    hip: [0, 0.44],
    up: [-0.32, 0, 0.95],
    front: [0.95, 0, 0.32],
    spine: [0.15, 0, 0],
    head: [0.3, 0.55, 0.25],
    arms: [
      [-9.6, 2.5, 33],
      [-6, 9, 28],
      [9.6, 2.5, 33],
      [6, 9, 28],
    ],
    legs: [
      [
        [-4.4, 11.7, 24.9],
        [-4.6, 16.0, 16.3],
      ],
      [
        [4.4, 12.6, 25.3],
        [4.6, 17.1, 17.4],
      ],
    ],
    eyes: "shut",
  },
  // heaved up out of the seat, the head rolling back
  onrise: {
    hip: [0, 0.53],
    up: [-0.45, 0, 0.89],
    front: [0.89, 0, 0.45],
    spine: [0.05, 0, 0],
    head: [0.25, 0.25, 0.3],
    arms: [
      [-9.8, 2, 34],
      [-7, 9.5, 30],
      [9.8, 2, 34],
      [7, 9.5, 30],
    ],
    legs: [
      [
        [-4.4, 10.2, 20.8],
        [-4.6, 12.6, 7.5],
      ],
      [
        [4.4, 11.5, 21.7],
        [4.6, 13.8, 8.4],
      ],
    ],
    eyes: "shut",
  },
  // hips on the sill, the legs still inside
  onsill: {
    hip: [0, 0.49],
    up: [-0.66, 0, 0.75],
    front: [0.75, 0, 0.66],
    spine: [0.0, 0, 0],
    head: [0.25, 0.45, 0.2],
    arms: [
      [-9.8, 2, 34],
      [-7, 9.5, 30],
      [9.8, 2, 34],
      [7, 9.5, 30],
    ],
    legs: [
      [
        [-4.4, 12.3, 20.6],
        [-4.6, 11.8, 6.7],
      ],
      [
        [4.4, 13.1, 22.5],
        [4.6, 13.2, 7.2],
      ],
    ],
    eyes: "shut",
    mouth: "open",
  },
  // the legs come over the sill and drop: heels on the deck
  freed: {
    hip: [0, 0.22],
    up: [-0.55, 0, 0.84],
    front: [0.84, 0, 0.55],
    spine: [0.18, 0, 0],
    head: [0.1, 0.62, 0.12],
    arms: [
      [-9.8, 2, 34],
      [-7, 9.5, 30],
      [9.8, 2, 34],
      [7, 9.5, 30],
    ],
    legs: [
      [
        [-4.4, 10.0, 17.8],
        [-4.6, 11.8, 4.6],
      ],
      [
        [4.4, 10.5, 19.9],
        [4.6, 12.5, 4.5],
      ],
    ],
    loose: 0.6,
    mouth: "open",
  },
  // on his back on the deck, one knee up
  laid: {
    hip: [0, 0.064],
    up: [-1.0, 0, 0.04],
    front: [0.04, 0, 1.0],
    spine: [-0.02, 0, 0],
    head: [0.55, -0.1, 0.15],
    arms: [
      [-12.5, -1.5, 34],
      [-13, -1, 25],
      [10.5, 1.5, 34],
      [6, 5, 29],
    ],
    legs: [
      [
        [-4.4, 2.5, 13.3],
        [-4.6, 0.6, 1.7],
      ],
      [
        [4.4, 7.2, 14.8],
        [4.6, 0.4, 6.4],
      ],
    ],
    eyes: "shut",
    mouth: "open",
  },
  // on one knee beside them, the head up to whoever stands there
  kneelup: {
    as: "kneelby",
    spine: [0.6, 0, 0.25],
    head: [0.45, -0.25, 0],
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
// how high the floor under them counts at time t: eased from the floor they came from to the one they come down on
function bodyFloor(sc, S, t) {
  const q = S.now,
    to = q.by ? bodyHeld(sc, q, t) : q,
    k = bodyK(q, t),
    at = fhAt(to.x, to.y);
  if (k >= 1) return at;
  const from = S.was ? bodyFloor(sc, S.was, q.t0) : fhAt(S.from.x, S.from.y);
  return from + (at - from) * k;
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
  const B = actBuild(a, "idle", rows, N.head, rig, true),
    place = lay(B.m);
  if (CUR.fh) place.oz += bodyFloor(sc, s.body, t) - fhAt(place.x, place.y); // (off one floor and onto another: it does not jump at the edge)
  return { ...B, place };
}
