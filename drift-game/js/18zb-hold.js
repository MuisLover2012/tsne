// ===== how the first story ends: the hold at the back of the raiders' ship, and what you do about the man and the box =====
// Their deck has a shut door you can open once nobody is shooting at you: by clearing the deck or by getting past it unseen.
// Behind it is the life scene `their-hold` (content/life/their-hold.js: who is there and all they say). Your guns stay down in
// there. Oru answers for the ship; what you tell Oru is AMBU.fate (both, man, box), and when that talk is over you go on to their
// launch, with whoever and whatever you chose (18zf-launch). Words and places: AMBUSH_DATA.hold.
const holdHere = () => LEVEL.id === AMBUSH_DATA.deck.level;
const holdDoor = () => {
  const [x, y] = AMBUSH_DATA.hold.door;
  return DOORS[y * MW + x];
};
// is its door open, and you at it or inside?
const holdOpen = () => {
  const [x, y] = AMBUSH_DATA.hold.door;
  return inHold() || (holdHere() && holdDoor() && holdDoor().hold === 1 && Math.hypot(P.x - x, P.y - y) < 3);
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
on("tick", d => {
  holdWarn();
  if (holdHere() && !LIFE.stage) AMB += (LEVEL.amb + (holdOpen() ? AMBUSH_DATA.hold.dark : 0) - AMB) * (1 - Math.exp(-d.dt * 4));
  if (!holdOpen()) return;
  S.armed = false; // guns down in there, from the moment the door slides open
  P.gun = P.ads = 0;
  if (AMBU.fate && !AMBU.ended && !LAU.st && !TALK.p) launchCall(); // you have told Oru: to the launch (18zf)
});
