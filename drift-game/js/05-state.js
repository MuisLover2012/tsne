// ===== state: you (S: health and ammo, P: your body in the room), the camera, input, and what is in the room =====
let S,
  P,
  MODE = "walk",
  HZ = H >> 1,
  DX = 1,
  DY = 0,
  PX = 0,
  PY = 0.66,
  INV = 1,
  TIME = 0,
  FDT = 0;
// view camera (your eye)
const EYE = NECK_Z - 0.01; // your eyes: a little under a standing guard's helmet
let CX = 0,
  CY = 0,
  CHt = EYE,
  FV = H;
const ZB = new Float32Array(W),
  ZBV = new Float32Array(W),
  COLM = new Uint8Array(H),
  COVER = new Uint8Array(W * H); // pixels the walls drew this frame, which the floor pass then skips
// input: keys held (by code), mouse movement this frame, buttons
const keys = {};
let mdx = 0,
  mdy = 0,
  mouseDown = false,
  rDown = false;
// brightness: [ and ] change it, kept between visits
let DARK = 0,
  BRIGHT = 0.35;
try {
  BRIGHT = +(localStorage.getItem("ldBright") ?? 0.35);
} catch (e) {}
// a fresh you: full health, a loaded suppressed pistol, drawn, and the starting armour at full (14-armor)
function newState() {
  return {
    armed: true,
    supp: 1,
    mag: 12,
    res: 60,
    hp: 100,
    maxHp: 100,
    decoys: 3,
    stims: 2,
    cr: 40,
    armor: START_ARMOR,
    ap: ARMORS[START_ARMOR].dur, // the chest armour's durability left (14-armor)
  };
}
// the room's moving parts: guards, their bolts, ammo on the floor, bullet holes, the gun's world position
let ENEMIES = [],
  BOLTS = [],
  LOOT = [],
  DECALS = [],
  GW = null,
  MUZ = 0,
  HOSTILE = false;
const PI = Math.PI;
// rounds in a full magazine, and how long a reload takes
const MAGN = () => Math.round(stat("mag", 12)), // magazine size and reload time: gear and skills can change them (05b)
  relTime = () => stat("reload", 1.25);
