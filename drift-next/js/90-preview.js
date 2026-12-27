// ===== preview: jumps to every kind of screen, so that the looks can be seen. Not for the game itself =====
// the real shop: Tamo's, with the gun already on the scale and a few things of yours to lay against it
function previewShop() {
  QUEST.cells = 14;
  for (const t of ["tonic", "ring", "wrench", "tin"]) if (!gearHas(t)) gearGive(t, 1, { quiet: true });
  tradeOpen("tamo", { want: "tack" });
  const r = TRADE.on && TRADE.mine.find(r => !r.no);
  if (!r) return;
  tradePut(r);
  TRADE.on.cells = 6;
  tradeDraw();
}
// some moves changed already, others on their way, so that the screen shows where it goes
function previewSkills() {
  if (SKILLED.got.ghost) return;
  for (const id of ["ghost", "wallkick", "silent", "still", "hop", "face"]) skillLearn(id, true);
  Object.assign(SKILLED.lean, {
    "dodge.air": 3,
    "dodge.late": 8,
    "run.slide": 2.5,
    "shoot.far": 3.4,
    "throw.at": 1.5,
    "crouch.behind": 7,
  });
}
// stand at Tamo's hatch and look at him
function previewShopStand() {
  bodyPlace(PAWN.hatch, PAWN.cage + 1.25, -Math.PI / 2, 0); // (the shop is on the lowest floor)
  PLAYTEST.step(0.5, 30);
  const m = mindBody("tamo"),
    h = m ? m.head() : [PAWN.hatch, 1.6, PAWN.cage - 0.6];
  PLAYTEST.look(h[0], h[1] - 0.36, h[2]);
  PLAYTEST.step(0.1, 30);
  PLAYTEST.look(h[0], h[1] - 0.36, h[2]);
}
// the real story, up to Hob at your door with all your choices open (needs the place berth-row)
function previewTalk() {
  playFresh();
  factSet("you.from", "guard");
  BODY.pose = null;
  QUEST.dressed = true;
  HANDS.wear = "day";
  questGo("knock");
  const D = spot("doorCell");
  for (let t = 0; t < 40 && !(TALK.on && TALK.ready); t += 0.25) {
    if (TALK.on) talkPick(0);
    if (t > 7) D.want = 1;
    if (QUEST.step === "knock") {
      const k = spot("knock"),
        dx = D.at[0] - k[0],
        dz = D.at[2] - k[1],
        l = len2(dx, dz) || 1;
      PLAYTEST.at(k[0] + (dx / l) * 1.5, k[1] + (dz / l) * 1.5);
      PLAYTEST.look(k[0], 1.5, k[1]);
    }
    PLAYTEST.step(0.25, 30);
  }
  // stand before him: where the wall is not, on the side he looks to
  const h = hobMan(),
    q = h.head();
  let best = null;
  for (let k = 0; k < 32; k++) {
    const t = (k * Math.PI) / 16,
      x = q[0] + Math.cos(t) * 1.3,
      z = q[2] + Math.sin(t) * 1.3;
    if (
      solidNear(x, z, 0.35).some(
        s => s[0] < x + 0.3 && s[3] > x - 0.3 && s[2] < z + 0.3 && s[5] > z - 0.3 && s[4] > 0.3 && s[1] < 1.7,
      ) ||
      !useSees([x, 1.6, z], q)
    )
      continue;
    const c = h.p && h.p.chest ? h.p.chest.z : h.chest ? h.chest.z : null,
      d = c ? Math.cos(t) * c[0] + Math.sin(t) * c[2] : -len2(x - BODY.x, z - BODY.z);
    if (!best || d > best[2]) best = [x, z, d];
  }
  if (best) PLAYTEST.at(best[0], best[1]);
  PLAYTEST.look(q[0], q[1] - 0.2, q[2]);
  PLAYTEST.step(0.3, 30);
  const w = h.head();
  PLAYTEST.look(w[0], w[1] - 0.2, w[2]);
  return TALK.on ? TALK.id : "no talk";
}
// what the page around the game asks for (looks.html): { look } and { show: "talk" "shop" "skills" "items" "walk" "fight" "set" "start" }
const PREVIEW = {
  busy: false,
  quiet: false,
  // leave whatever is open
  clean() {
    if (TRADE.on) tradeShut(true);
    if (TALK.on) ((TALK.done = null), talkShut());
    if (HUD.menu) menuShut();
  },
  // be in a place, without starting it twice
  place(id) {
    if (PLACE.id !== id || !UI.playing) playPart(id);
    else playGo();
  },
  // somewhere in the Well with a few things in your bag, and a menu open
  menu(id) {
    PREVIEW.place("well");
    QUEST.on = QUEST.dressed = true;
    HANDS.wear = "day";
    questGo("well");
    if (gearData().have.length < 4)
      ["bandage", "guardcap", "ration", "water", "hook", "tape", "scrap", "ring", "singer"].forEach(
        (t, i) => THINGS[t] && gearGive(t, i === 3 ? 3 : 1, { quiet: true }),
      );
    PLAYTEST.step(0.1);
    playStop(id);
  },
  show: {
    talk() {
      previewTalk();
    },
    shop() {
      PREVIEW.place("well");
      QUEST.on = true;
      questGo("well");
      previewShopStand();
      previewShop();
    },
    skills: () => (previewSkills(), PREVIEW.menu("skills")),
    items: () => PREVIEW.menu("items"),
    // before your own chest: your hand opens it
    chest() {
      PREVIEW.place("berth-row");
      gearData().started = QUEST.on = QUEST.dressed = true;
      HANDS.wear = "day";
      if (gearData().have.length < 4)
        ["bandage", "ration", "water", "hook", "tape", "scrap"].forEach(t => gearGive(t, 1, { quiet: true }));
      bodyPlace(13.05, 6.75, Math.PI);
      PLAYTEST.look(12.35, 0.45, 6.8);
      PLAYTEST.step(0.2);
      pressUse();
    },
    set: () => PREVIEW.menu("set"),
    walk() {
      PREVIEW.place("well");
      QUEST.on = true;
      questGo("well");
      QUEST.showCells = 9;
    },
    fight: () => playPart("arena"),
    start() {
      PREVIEW.clean();
      if (PLAYING) playStop("start");
      menuOpen("start");
    },
  },
};
// a lock on the mouse that comes when a menu is open already: let go
document.addEventListener("pointerlockchange", () => document.pointerLockElement && !PLAYING && !(WHO.on && WHO.page === "radio") && document.exitPointerLock()); // (before the glass you look round with it: 36c)
if (window.parent !== window) {
  // (a page inside a page may not be allowed to ask for gamepads: then there are none)
  const pads = navigator.getGamepads && navigator.getGamepads.bind(navigator);
  navigator.getGamepads = () => {
    try {
      return pads ? pads() : [];
    } catch {
      return [];
    }
  };
  addEventListener("message", e => {
    const m = e.data;
    if (e.source !== window.parent || !m || m.drift !== 1) return;
    if (m.look >= 7 && m.look <= 13) {
      SET.ui = +m.look;
      settingsApply();
    }
    if (typeof m.show !== "string" || !Object.hasOwn(PREVIEW.show, m.show)) return;
    window.saveNow = () => {}; // (looking round from that page saves no story. Only then: the game itself may well be played inside a page, and there it must save)
    const loud = SET.vol,
      lock = cv.requestPointerLock;
    cv.requestPointerLock = null; // (the mouse stays free for the bar on top, until you click in the game)
    PREVIEW.clean();
    soundVolume(0);
    try {
      PREVIEW.show[m.show]();
    } finally {
      cv.requestPointerLock = lock;
      SET.vol = loud;
      setTimeout(() => soundVolume(SET.vol), 400);
      e.source.postMessage({ drift: 1, shown: m.show }, "*");
    }
  });
  addEventListener("load", () => window.parent.postMessage({ drift: 1, ready: true }, "*"));
}
