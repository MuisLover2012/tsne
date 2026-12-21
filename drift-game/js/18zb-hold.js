// ===== how the first story ends: the hold at the back of the raiders' ship, and what you do about the man and the box =====
// Their deck has a shut door you can open once nobody is shooting at you: by clearing the deck or by getting past it unseen.
// Behind it is the life scene `their-hold` (content/life/their-hold.js: who is there and all they say). Your guns stay down in
// there. Oru answers for the ship; what you tell Oru is AMBU.fate (both, man, box), and when that talk is over the picture goes
// black, the ending's lines come and go, and you are back by the airlock, free to walk. Words and places: AMBUSH_DATA.hold.
const holdHere = () => LEVEL.id === AMBUSH_DATA.deck.level;
const holdDoor = () => {
  const [x, y] = AMBUSH_DATA.hold.door;
  return DOORS[y * MW + x];
};
// how many of their crew lie on the deck
const ambDown = () => ENEMIES.filter(e => e.dead).length;
// are you in the hold?
const inHold = () => {
  const [x0, y0, x1, y1] = AMBUSH_DATA.hold.room;
  return holdHere() && P.x > x0 && P.x < x1 && P.y > y0 && P.y < y1;
};
// what you told Oru (called from the talk): kept, and the ending waits for the talk to close
function ambFate(what) {
  AMBU.fate = what;
}
// their deck made afresh: the door is shut (and stays shut once the story has ended)
on("reset", () => {
  AMBU.warned = false;
  if (holdHere() && holdDoor()) holdDoor().hold = 0;
});
// the door: E opens it when no one is after you; after the ending it stays shut
on("built", () => {
  if (!holdHere()) return;
  const H = AMBUSH_DATA.hold,
    [x, y] = H.door;
  CUR.things.push({
    get x() {
      return holdDoor() && holdDoor().hold === 0 && AMBU.stage >= 4 ? x + 0.5 : -99;
    },
    y: y + 0.5,
    n: H.doorName,
    a: () => (AMBU.fate ? "shut" : HOSTILE ? H.busy : "open it"),
    f: () => {
      if (AMBU.fate || HOSTILE) return void sfx("knock", 0.35, { pos: [x + 0.5, y + 0.5] });
      holdDoor().hold = 1;
      if (AMBU.stage < 5) AMBU.stage = 5;
      sfx("hiss");
    },
  });
});
// Oru over the ship's speaker, once, when half the crew is down: there are people back there
function holdWarn() {
  if (AMBU.warned || AMBU.stage !== 4 || !holdHere() || ambDown() < AMBUSH_DATA.hold.warnAt) return;
  AMBU.warned = true;
  toast(`<small>Over the speaker</small><br>${AMBUSH_DATA.hold.warn}`, 6);
}
on("tick", ({ dt }) => {
  holdWarn();
  if (AMBU.endT >= 0) return holdEnd(dt);
  if (!inHold()) return;
  S.armed = false; // guns down in there
  P.gun = P.ads = 0;
  if (AMBU.fate && !TALK.p) AMBU.endT = 0;
});
// the ending: to black, its lines one after another, the card, and back up by the airlock
function holdEnd(dt) {
  const H = AMBUSH_DATA.hold,
    lines = H.end[AMBU.fate],
    all = lines.length * H.line,
    t = (AMBU.endT += dt),
    n = Math.floor((t - H.fade) / H.line),
    el = $("cutTitle");
  P.vx = P.vy = 0;
  if (t < H.fade) return introFade(t / H.fade);
  if (t >= H.fade + all + H.card) {
    // back on their deck by the lock, the hold shut behind you
    const k = (t - H.fade - all - H.card) / H.fade;
    el.style.display = "none";
    if (!AMBU.ended) {
      AMBU.ended = true;
      [P.x, P.y, P.a] = LEVEL.spawn;
      ENEMIES = ENEMIES.filter(e => e.dead); // nobody left who wants a fight
      if (holdDoor()) holdDoor().hold = 0;
      emit("story", { at: "ended" });
    }
    introFade(clamp(1 - k, 0, 1));
    if (k >= 1) AMBU.endT = -1;
    return;
  }
  introFade(1);
  const card = n >= lines.length,
    u = card ? t - H.fade - all : (t - H.fade) % H.line,
    len = card ? H.card : H.line,
    text = card ? `<div><h1>${AMBUSH_DATA.deck.card}</h1></div>` : `<div><p>${lines[n]}</p></div>`;
  if (el.innerHTML !== text) el.innerHTML = text;
  el.style.display = "flex";
  el.style.opacity = clamp(Math.min(u / 0.8, (len - u) / 0.7), 0, 1).toFixed(2);
}
