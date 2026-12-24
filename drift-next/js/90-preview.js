// ===== preview: sample goods, words and skills for the shop and the tree, so that the looks can be seen. Not for the game itself =====
// (?) a gun as the shop shows it: long, worn, with one amber window
const previewGun = m => {
  const a = [0.2, 0.21, 0.25], b = [0.42, 0.38, 0.33], c = [0.72, 0.31, 0.1]; // prettier-ignore
  m.box(-0.2, 0, -0.028, 0.1, 0.075, 0.028, a);
  m.box(-0.36, 0.028, -0.016, -0.2, 0.062, 0.016, b);
  m.box(-0.39, 0.02, -0.022, -0.35, 0.07, 0.022, a);
  m.box(-0.17, 0.075, -0.012, 0.06, 0.094, 0.012, b);
  m.box(-0.02, -0.02, -0.02, 0.0, 0.0, 0.02, b);
  m.box(0.03, -0.15, -0.022, 0.09, 0.01, 0.022, c, { turn: [0, 0, 0.22] });
  m.box(-0.1, -0.07, -0.02, -0.05, 0.0, 0.02, b);
  m.box(-0.13, 0.022, 0.028, -0.03, 0.052, 0.033, [1, 0.62, 0.2], { glow: 1 });
  m.box(-0.13, 0.022, -0.033, -0.03, 0.052, -0.028, [1, 0.62, 0.2], { glow: 1 });
};
const previewThing = id => (THINGS[id] && THINGS[id].make ? THINGS[id].make : uiCell);
// the pawnshop with a gun you can't pay for yet
function previewShop() {
  shopOpen({
    id: "tamo",
    name: "Tamo",
    mood: "In a hurry",
    patience: 5,
    cells: 14,
    says: "The gun? It has a name on it. That costs extra.",
    goods: [
      { name: "The Tack", note: "Gun", text: "A dock pistol, eight rivets. Somebody filed a name off it.", thing: previewGun, ask: 26, low: 17 },
      { name: "Wrench", note: "Tool", text: "Heavy, honest, and somebody else's.", thing: previewThing("wrench"), ask: 5, low: 3 },
      { name: "Coil", note: "Part", text: "Copper, still good. A ship eats these.", thing: previewThing("coil"), ask: 7, low: 5 },
      { name: "The singer", note: "Relic", text: "It hums one tune. Nobody knows the words.", thing: previewThing("singer"), ask: 18, low: 12 },
      { name: "Dock coat", note: "Clothes", text: "Thick. On the docks nobody looks at it twice.", thing: previewThing("dockcoat"), ask: 9, low: 6 },
      { name: "Lamp stick", note: "Tool", text: "Light for a night, if you shake it.", thing: previewThing("lampstick"), ask: 4, low: 2 },
    ],
    ways: [
      { words: "The grip is cracked", hint: "He sees it too", less: 3, tired: 1, says: "Cracked? Used. ...Three off." },
      { words: "I'll be back, and I'll buy more", hint: "He has heard that before", less: 2, tired: 1, says: "They all come back. In words. Two." },
      { words: "This was on a guard's belt last week. You want that known?", tag: "Heard at the bar", hint: "Big, and he will remember it", less: 7, tired: 2, says: "...Who told you that? Take it cheaper and be quiet." },
      { words: "I wore the coat. I know what is under your counter", tag: "Walked-off guard", hint: "Only you can say this", less: 5, tired: 1, says: "Let's not be difficult, officer." },
      { words: "Sela sent me", tag: "Ask around first", hint: "You don't know her yet", shut: "Somebody in the Well knows her" },
    ],
    yours: [
      { name: "House ring", thing: previewThing("ring"), worth: 5 },
      { name: "Good scrap", thing: previewThing("scrap"), worth: 2 },
      { name: "Hook iron", thing: previewThing("hook"), worth: 3 },
    ],
  }); // prettier-ignore
}
// a tree from weak to wild: a first skill, a fork, a second fork, and the top of the way. What the game has now is in it, with new ones beside
function previewTree() {
  const k = (id, name, say) => ({ id, name, say });
  treeSet(
    [
      { id: "runner", name: "Runner", gun: "the Tack", text: "Never stand still.", steps: [
        [k("wallkick", "Off the wall", "In the air beside a wall, leap again and you kick off it.")],
        [k("slideload", "Load on the hip", "Start a slide and your gun is full again."), k("wallrun", "Along the wall", "Run at a wall and you go on along it, gun free.")],
        [k("shadow", "Left behind", "Dodge, and they go on shooting at where you were."), k("borrowed", "Borrowed time", "A shot that just misses you slows the world for a breath.")],
        [k("storm", "Storm", "In the slow moment the air is yours: dodge again and again, and each dodge keeps time slow.")]] },
      { id: "rammer", name: "Rammer", gun: "the Maul", text: "Go through them.", steps: [
        [k("ram", "Boots first", "Slide into someone and you take their legs away.")],
        [k("drop", "Hammer", "Crouch in the air and you come straight down. Whoever is near falls."), k("throw", "Door for a day", "Pick up a door or a crate and run with it before you.")],
        [k("bowl", "Pass him on", "Throw a fallen man at his friends."), k("quake", "Loose plates", "Land hard and the floor throws their shots back up.")],
        [k("ride", "Ride the pressure", "Hold leap in the air with the Maul and it carries you as long as it has rivets.")]] },
      { id: "steamer", name: "Steamer", gun: "your hands", text: "Be gone before they turn.", steps: [
        [k("silent", "Soft soles", "Run and nobody hears you.")],
        [k("cloud", "Your own steam", "Burst the bottle on your belt: a cloud to vanish in."), k("pipes", "Know the pipes", "Knock on a pipe and steam comes out far away.")],
        [k("coat", "His coat", "Take a man's coat as you take him, and walk on as him."), k("above", "From above", "Hang in the beams and take them up to you.")],
        [k("next", "One after another", "From any side they are not looking, in an instant. Then straight to the back of the next.")]] },
      { id: "slow", name: "Slow hand", gun: "the Needle", text: "One breath, one shot.", steps: [
        [k("breath", "Long breath", "Hold your breath and see where every shot will go.")],
        [k("turn", "Turned round", "Shoot with your breath held, and their shots near your line fly back."), k("through", "Through the plate", "Your shot goes on through thin walls.")],
        [k("hang", "Hang", "Hold your breath in the air and you hang there."), k("mark2", "Two at once", "Mark two, let go once.")],
        [k("still", "Everything stops", "Three shots in one breath, and the world waits for all of them.")]] },
      { id: "breacher", name: "Breacher", gun: "the Gate", text: "You are the cover.", steps: [
        [k("door", "Behind the plate", "Nothing comes through the plate while you charge.")],
        [k("skittle", "Skittles", "Who you blast from close by flies, and takes the next one down too."), k("plant", "Set it down", "Leave the plate standing and shoot from behind it.")],
        [k("catch", "Catch", "Catch their shots in the plate and give them back at once."), k("walk", "Follow me", "Friends behind your plate can't be hit.")],
        [k("ship", "Hull breaker", "Charge through a wall. Not a door. A wall.")]] },
      { id: "talker", name: "Talker", gun: "your words", text: "Win before it starts.", steps: [
        [k("ear", "Good ear", "You hear what people say behind a door.")],
        [k("price", "Shop talk", "You see how much patience a seller has left for each word."), k("lie", "Straight face", "A lie stands until somebody checks it.")],
        [k("debt", "They owe you", "Call in a favour in the middle of a fight."), k("fear", "They know your name", "The weakest of them runs when you walk in.")],
        [k("turncoat", "Change of heart", "Talk one of them round, and he fights for you.")]] },
    ],
    { wallkick: true, slideload: true, silent: true, ear: true },
    3,
  ); // prettier-ignore
}
previewTree();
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
    if (SHOPPING.on) ((SHOPPING.on.end = null), shopLeave());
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
    skills: () => PREVIEW.menu("skills"),
    items: () => PREVIEW.menu("items"),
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
document.addEventListener("pointerlockchange", () => document.pointerLockElement && !PLAYING && document.exitPointerLock());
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
  window.saveNow = () => {}; // (looking round here saves no story)
  addEventListener("message", e => {
    const m = e.data;
    if (e.source !== window.parent || !m || m.drift !== 1) return;
    if (m.look >= 4 && m.look <= 6) {
      SET.ui = +m.look;
      settingsApply();
    }
    if (typeof m.show !== "string" || !Object.hasOwn(PREVIEW.show, m.show)) return;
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
