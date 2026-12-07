// ===== state =====
let S,
  P,
  MODE = "title",
  DLG = null,
  HZ = 90,
  DX = 1,
  DY = 0,
  PX = 0,
  PY = 0.66,
  INV = 1;
// view camera (the player's eye, or the dialogue close-up)
const EYE = 0.64;
let CX = 0,
  CY = 0,
  CHt = EYE,
  FV = 180,
  DT = 0,
  DCT = 0,
  TALKN = null,
  FDT = 0,
  FOCUS = null;
const ZB = new Float32Array(W),
  ZBV = new Float32Array(W),
  COLM = new Uint8Array(H);
const keys = {};
let mdx = 0,
  mdy = 0,
  mouseDown = false;
function newState() {
  return {
    cy: {},
    chg: 100,
    cyCap: 8,
    name: "Drifter",
    origin: "concord",
    sk: {},
    armed: false,
    mag: 12,
    res: 48,
    hp: 6,
    maxHp: 6,
    meds: 1,
    shield: 10,
    cr: 50,
    o2: 90,
    f: {},
    track: null,
    seen: {},
    clock: 480,
    rep: {},
  };
}
// People keep their own schedules. att = when they pay attention to you:
//  busy: only when you talk to them · near: if you step close, or you're alone in a room with them
//  shop: when you walk up to the stall · curious: whenever you're nearby (guards)
const PI = Math.PI;
let NPCS = [
  {
    id: "dov",
    name: "Dov Reyes, hangar tech",
    x: 1.7,
    y: 3,
    fa: PI,
    att: "near",
    sp: 0.9,
    look: { skin: 3, hair: 0, suit: 3, dark: 14, acc: 4, style: "bald", pack: 14, mouth: 1 },
    greet: ["Skiff's ready when you are.", "Hatch is right behind me."],
    route: [
      { wait: 8, face: PI, pose: "work", say: ["Come on, you old seal...", "Pressure's holding. Mostly."] },
      { to: [5.3, 1.8] },
      { wait: 6, face: -PI / 2, pose: "work", say: ["Who stacks crates like this?"] },
      { to: [3.5, 4.2] },
      { wait: 4, face: PI / 2 },
      { to: [1.7, 3] },
    ],
  },
  {
    id: "pilgrim",
    name: "A pilgrim at the glass",
    x: 12.5,
    y: 2.35,
    fa: -PI / 2,
    att: "busy",
    sp: 0.45,
    look: { skin: 4, hair: 13, suit: 13, dark: 14, acc: 12, style: "long", coat: 1, mouth: 3 },
    route: [
      { wait: 16, face: -PI / 2, say: ["(hums an old hymn)", "Forty thousand lights. I used to count them."] },
      { to: [9.6, 2.4] },
      { wait: 12, face: -PI / 2, say: ["That one's moving. Or am I?"] },
      { to: [12.5, 2.35] },
    ],
  },
  {
    id: "mirela",
    name: "Mirela, Mirela's Spares",
    x: 15.4,
    y: 4.4,
    fa: PI,
    att: "shop",
    sp: 0.6,
    look: { skin: 4, hair: 3, suit: 7, dark: 15, acc: 4, style: "bun", mouth: 2, belt: 3 },
    greet: ["Spares, patches, fleet tea!", "Credits only, friend.", "Need a patch? You look like you need a patch."],
    route: [
      { wait: 10, face: PI, pose: "work" },
      { wait: 4, face: -PI / 2 },
      { wait: 6, face: PI, pose: "work" },
    ],
  },
  {
    id: "tomas",
    name: "Tomas, council clerk",
    x: 4.5,
    y: 2.5,
    fa: 0,
    att: "busy",
    sp: 1.15,
    excuse: ["Sorry, coming through!", "Ballots to file, ballots to file.", "Pardon me!"],
    look: { skin: 4, hair: 1, suit: 14, dark: 15, acc: 12, mouth: 3 },
    route: [
      { to: [6.6, 3] },
      { to: [16.5, 3] },
      { to: [17.6, 3] },
      { to: [19.2, 2.2] },
      { wait: 5, face: -PI / 2, pose: "work" },
      { to: [17.6, 3] },
      { to: [7.4, 3] },
      { to: [4.5, 2.5] },
      { wait: 6, face: PI, pose: "work" },
    ],
  },
  {
    id: "ona",
    name: "Ona, deckhand",
    x: 10.2,
    y: 4.25,
    fa: 0,
    att: "near",
    sp: 0.7,
    look: { skin: 3, hair: 0, suit: 15, dark: 14, acc: 3, style: "crest", mouth: 2 },
    route: [{ wait: 99, face: "bek", say: ["Did you hear the courier went dark?", "My cousin's ship has no seat. Never had."] }],
  },
  {
    id: "bek",
    name: "Bek, deckhand",
    x: 11.1,
    y: 4.35,
    fa: PI,
    att: "near",
    sp: 0.7,
    look: { skin: 4, hair: 2, suit: 15, dark: 14, acc: 9, mouth: 3, beard: 2 },
    route: [{ wait: 99, face: "ona", say: ["Hale will sort it out.", "Nobody sorts anything out. They vote on it."] }],
  },
  {
    id: "hale",
    name: "Speaker Aurel Hale",
    x: 22.5,
    y: 1.7,
    fa: PI / 2,
    att: "near",
    sp: 0.6,
    look: { skin: 4, hair: 12, suit: 12, dark: 13, acc: 4, belt: 4, coat: 1, mouth: 3 },
    greet: ["Drifter."],
    route: [
      { wait: 12, face: PI / 2, say: ["Six hours. Six.", "Order. We will have order."] },
      { to: [20.6, 1.8] },
      { wait: 6, face: PI / 2 },
      { to: [22.5, 1.7] },
    ],
  },
  {
    id: "sela",
    name: "Sela Orun, Ark Meridian",
    x: 19.3,
    y: 5,
    fa: PI,
    att: "near",
    sp: 0.7,
    look: { skin: 3, hair: 1, suit: 6, dark: 7, acc: 5, style: "bun", mouth: 2 },
    route: [
      { wait: 14, face: PI, pose: "work", say: ["Nine ships of gardens, and they want our water."] },
      { to: [19.3, 3.6] },
      { to: [26, 3.6] },
      { wait: 9, face: 0, say: ["So many lights..."] },
      { to: [19.3, 3.6] },
      { to: [19.3, 5] },
    ],
  },
  {
    id: "kett",
    name: "Kett Varo, Salvage Union",
    x: 25.6,
    y: 5,
    fa: PI,
    att: "busy",
    sp: 0.8,
    look: { skin: 4, hair: 2, suit: 3, dark: 1, acc: 4, style: "crest", pack: 15, mouth: 3 },
    route: [
      { wait: 9, face: PI, say: ["Forty seats. Forty."] },
      { to: [21, 5.4] },
      { wait: 10, face: "sela", say: ["Salvage keeps your gardens lit, Orun.", "Name your price, then."] },
      { to: [25.6, 5] },
    ],
  },
  {
    id: "ines",
    name: "Cmdr Ines Halvard, Concord Guard",
    x: 22.5,
    y: 6.6,
    fa: -PI / 2,
    att: "curious",
    sp: 0.8,
    look: { skin: 3, suit: 9, dark: 8, acc: 10, belt: 8, mouth: 2, hair: 8 },
    greet: ["Keep your weapon holstered in the chamber.", "I'm watching, drifter."],
    route: [
      { wait: 6, face: -PI / 2 },
      { to: [18.6, 6.6] },
      { wait: 3, face: PI },
      { to: [18.6, 2.4] },
      { wait: 3, face: -PI / 2 },
      { to: [26, 2.4] },
      { wait: 3, face: 0 },
      { to: [26, 6.6] },
      { to: [22.5, 6.6] },
    ],
  },
];
for (const n of NPCS) {
  n.vox = {
    idle: voxPerson(n.look, "idle"),
    a: voxPerson(n.look, "a"),
    b: voxPerson(n.look, "b"),
    work: voxPerson(n.look, "work"),
  };
  n.spr = n.vox.idle.por;
  n.pose = "idle";
  n.si = 0;
  n.t = 0;
  n.attnT = 0;
  n.barkT = Math.random() * 4;
  n.phase = 0;
  n.bub = null;
}
