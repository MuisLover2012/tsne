// ===== the player: home ship, look, skills, third-person view, character creator =====
// where in the fleet you grew up: it sets who likes you, what you start with, and a word on your record
const HOMES = {
  concord: {
    n: "Concord-born",
    ship: "The Concord",
    d: "Born under the ceiling lights of the fleet's hub. You know how the Council works, and the Guard knows your face.",
    bon: "+40 cr · Council +1 · Guard +1",
    go: () => {
      S.cr += 40;
      addRep("council", 1);
      addRep("guard", 1);
    },
  },
  meridian: {
    n: "Ark Meridian",
    ship: "Ark Meridian, the garden ark",
    d: "Raised among grow-light trays on the ark that feeds the fleet. Quiet hands, a full stomach, a long memory.",
    bon: "Ark Meridian +2 · 2 med patches · +1 stealth",
    stl: 1,
    go: () => {
      addRep("ark", 2);
      S.meds += 1;
    },
  },
  foundry: {
    n: "Foundry Hulls",
    ship: "The Foundry Hulls",
    d: "Smelter ships welded nose to tail, where the Salvage Union keeps the fleet running. You were swinging a hammer at nine.",
    bon: "Salvage Union +2 · +1 max health",
    go: () => {
      addRep("union", 2);
      S.maxHp += 1;
      S.hp = S.maxHp;
    },
  },
  lantern: {
    n: "Lantern Reach",
    ship: "The Lantern Reach",
    d: "Night-ships strung with neon, where the Syndicate sells what the Council won't. You learned to lie before you learned to read.",
    bon: "Syndicate +2 · Guard -1 · a forged ID · +1 stealth",
    stl: 1,
    go: () => {
      addRep("syndicate", 2);
      addRep("guard", -1);
      addItem("forgedid");
    },
  },
  drift: {
    n: "Outer Drift",
    ship: "The Outer Drift",
    d: "Long-haul freighters on the edge of the fleet, weeks from anywhere. Spacers out there learn everything, because nobody comes to help.",
    bon: "Commons +1 · +1 skill point",
    go: () => {
      addRep("commons", 1);
    },
    sp: 1,
  },
  wreck: {
    n: "Unregistered",
    ship: "The wreck fields",
    d: "Born on a hulk that no register lists. No vote, no ration card, no seat. Everything you have, you took or made.",
    bon: "The Unvoted +2 · Council -1 · +2 skill points · 30 cr less · +2 stealth",
    stl: 2,
    go: () => {
      addRep("unvoted", 2);
      addRep("council", -1);
      S.cr -= 30;
    },
    sp: 2,
  },
  pilgrim: {
    n: "Earthbound",
    ship: "The pilgrim convoy",
    d: "Raised on the slow ships of the Earthbound, who still pray toward a planet that burned. You carry a coin from home.",
    bon: "The Earthbound +2 · an Earth coin · +1 health",
    go: () => {
      addRep("faith", 2);
      addItem("earthcoin");
      S.maxHp += 1;
      S.hp = S.maxHp;
    },
  },
};
const ORIGINS = HOMES;
// five specialist trees; each skill needs the one before it. Points: 4 to start (more from some homes), and one each new day
const SKTREES = [
  {
    id: "gun",
    n: "GUNHAND",
    c: "#ef7d57",
    k: [
      { id: "g1", n: "Steady Hands", c: 1, d: "Recoil climbs a third less." },
      { id: "g2", n: "Quick Hands", c: 1, d: "Reload in under a second." },
      { id: "g3", n: "Extended Cells", c: 2, d: "Sixteen shots a cell pack instead of twelve." },
      { id: "g4", n: "Deadeye", c: 2, d: "Body shots hit forty percent harder." },
    ],
  },
  {
    id: "spc",
    n: "SPACER",
    c: "#73eff7",
    k: [
      { id: "s1", n: "Light Touch", c: 1, d: "Your skiff flies a fifth faster." },
      { id: "s2", n: "Deep Breath", c: 1, d: "Your suit's air lasts half as long again on a spacewalk." },
      { id: "s3", n: "Hull Rat", c: 2, d: "Scraping the hull costs your shields nothing." },
      { id: "s4", n: "Ace", c: 2, d: "Half the shots that hit your skiff glance off." },
    ],
  },
  {
    id: "fix",
    n: "FIXER",
    c: "#ffcd75",
    k: [
      { id: "f1", n: "Silver Tongue", c: 1, d: "Everything costs ten percent less." },
      { id: "f2", n: "Haggler", c: 1, d: "Dealers pay a quarter more for what you sell." },
      { id: "f3", n: "Well Connected", c: 2, d: "+1 reputation with every faction." },
      { id: "f4", n: "Fence's Friend", c: 2, d: "Hot goods sell for half again as much." },
    ],
  },
  {
    id: "shd",
    n: "SHADOW",
    c: "#94b0c2",
    k: [
      { id: "h1", n: "Soft Step", c: 1, d: "+1 stealth. Your running is heard at half the distance." },
      { id: "h2", n: "Low Profile", c: 1, d: "+1 stealth." },
      { id: "h3", n: "One With the Dark", c: 2, d: "+2 stealth." },
      { id: "h4", n: "Clean Kill", c: 2, d: "+2 stealth. Nobody nearby hears your silent takedowns." },
    ],
  },
  {
    id: "srv",
    n: "SURVIVOR",
    c: "#a7f070",
    k: [
      { id: "v1", n: "Tough", c: 1, d: "+2 max health." },
      { id: "v2", n: "Runner", c: 1, d: "You sprint faster." },
      { id: "v3", n: "Field Medic", c: 2, d: "Med patches heal 5 instead of 3, food heals 1 more." },
      { id: "v4", n: "Second Wind", c: 2, d: "Below half health, you slowly heal back up to half." },
    ],
  },
];
const SKN = {};
for (const T of SKTREES)
  T.k.forEach((k, i) => (SKN[k.id] = { ...k, t: T, i, prev: i ? T.k[i - 1].id : null, next: T.k[i + 1] ? T.k[i + 1].id : null }));
const has = id => !!(S && S.sk && S.sk[id]);
const spTotal = () => 4 + (HOMES[S.origin].sp || 0) + (S.f.dayPts || 0) + (cyOn("cortex") ? 1 : 0),
  spUsed = () => Object.keys(S.sk || {}).reduce((a, k) => a + SKN[k].c, 0),
  spFree = () => spTotal() - spUsed();
const MAGN = () => (has("g3") ? 16 : 12);
// what a skill does to you the moment you take it (or give it back, in the creator)
function skillFx(id, on) {
  const d = on ? 1 : -1;
  if (id === "v1") {
    S.maxHp += 2 * d;
    S.hp = clamp(S.hp + 2 * d, 1, S.maxHp);
  }
  if (id === "f3") for (const k in FACTIONS) addRep(k, d);
  if (id === "g3" && on) S.mag = Math.max(S.mag, 16);
  if (id === "g3" && !on) S.mag = Math.min(S.mag, 12);
}
function skillTake(id, creating) {
  const k = SKN[id];
  S.sk = S.sk || {};
  if (has(id)) {
    if (!creating || (k.next && has(k.next))) return false;
    delete S.sk[id];
    skillFx(id, false);
    return true;
  }
  if ((k.prev && !has(k.prev)) || spFree() < k.c) return false;
  S.sk[id] = 1;
  skillFx(id, true);
  return true;
}
let LOOK = {
    skin: 4,
    hs: 1,
    hh: 0,
    fw: 0,
    chin: "round",
    eh: 0,
    ew: 0,
    eye: 0,
    imp: "none",
    nose: 1,
    mw: 0,
    ears: 1,
    brow: "thin",
    mark: "none",
    hair: 8,
    style: "short",
    beard: null,
    bst: "full",
    build: 1,
    suit: 9,
    acc: 4,
    dark: 8,
    coat: false,
    pack: null,
  },
  PVOX = null,
  TPV = false,
  VIEWO = null;
const CRE = { x: 9.4, y: 20.95, rot: 0, drag: false };
function buildPlayer() {
  const cy = (S && S.cy) || {},
    o = { ...LOOK, belt: 15, cy, imp: cy.eyes ? "amber" : LOOK.imp };
  PVOX = { plain: personSet(o), armed: personSet({ ...o, gun: 1 }) };
  GUNM = gunModel(LOOK, S.supp);
}
const relTime = () => (CYA.over > 0 ? 0.12 : has("g2") ? 0.8 : 1.25) * (cyOn("gyro") ? 0.6 : 1);
