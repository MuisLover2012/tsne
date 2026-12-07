// ===== inventory data and controls: what you carry, and the keys of the suit menu (drawn by 21-suit.js) =====
let INVO = false,
  ISEL = 0,
  ITAB = 0;
const ITABS = ["EQUIPMENT", "SKILLS", "SHIP LOG", "MAP"];
// the selectable things on the open screen of the suit menu
function invItems() {
  return SUITS[ITAB].items();
}
// everything in your pack: the gun, meds, credits and key items
function packItems() {
  const f = S.f,
    L = [];
  L.push({
    n: "Pistol",
    q: S.mag + " / " + S.res + " cells",
    d: "Guard-issue pulse pistol. Twelve shots a cell pack; the armoury locker aboard your skiff restocks it.",
    use: MODE === "walk" ? (S.armed ? "Holster" : "Draw") : null,
    fn: toggleGun,
  });
  L.push({
    n: "Med patch",
    q: "x " + (S.meds || 0),
    d:
      "Press G (LB on a pad) to inject one: restores " +
      (has("v3") ? 5 : 3) +
      " health over a second. Enemies sometimes drop them. Out of a fight you slowly heal back to half health on your own. The market stall sells them; the med pod aboard heals you fully.",
    use: S.meds > 0 && S.hp < S.maxHp ? "Use" : null,
    fn: () => {
      S.meds--;
      S.hp = Math.min(S.maxHp, S.hp + (has("v3") ? 5 : 3));
      snd("blip");
    },
  });
  if (S.supp || S.hasSupp || S.f.proGun)
    L.push({
      n: "Suppressor",
      q: S.supp ? "fitted" : "in your pack",
      d: "A dark can that screws onto the pistol. Fitted, a shot is a soft cough heard only a few steps away, the flash is small, and body shots hit a little softer. Off, every shot is a crack the whole deck hears.",
      use: S.supp ? "Take off" : "Fit",
      fn: () => {
        S.supp = S.supp ? 0 : 1;
        S.hasSupp = 1;
        GUNM = gunModel(LOOK, S.supp);
        sfx("reload");
      },
    });
  L.push({ n: "Credits", q: S.cr + " cr", d: "Fleet scrip. Spent at the market stall." });
  if (S.tea > 0)
    L.push({ n: "Stim tea", q: Math.ceil(S.tea) + " s left", d: "From your galley. You move faster while it lasts." });
  if (f.inesReward) L.push({ n: "Guard plating", q: "+2 max health", d: "Sewn into your jacket. A thank-you from the Guard." });
  if (f.logs) L.push({ n: "Copied flight log", q: "key item", d: "The courier's last flight log, copied from her console." });
  if (f.seal && !f.sealDone)
    L.push({
      n: "Pressure seal",
      q: "for Dov",
      d: "A heavy rubber seal from Mirela's stall. Dov is waiting for it in the hangar.",
    });
  if (f.pad && !f.padDone)
    L.push({
      n: "Amendment datapad",
      q: f.padRead ? "read" : "sealed",
      d: f.padRead
        ? "AMENDMENT 7 / ARK MERIDIAN: garden ships keep their water share. Across it, in the Speaker's hand: STRIKE."
        : "Tomas's lost amendment, still sealed. Reading it would break the seal.",
      use: f.padRead ? null : "Read",
      fn: () => {
        f.padRead = 1;
        snd("blip");
      },
    });
  if (f.pilDone)
    L.push({
      n: "Pilgrim's pebble",
      q: "+1 max health",
      d: "Grey, smooth and warm from the pilgrim's hand. From Earth, supposedly.",
    });
  for (const id of Object.keys(S.items || {}).sort((a, b) => CI[a].cat.localeCompare(CI[b].cat))) {
    const c = CI[id];
    L.push({
      n: c.n,
      q:
        "x " +
        S.items[id] +
        " · " +
        { food: "food", med: "medicine", valuable: "worth ~" + c.v + " cr", contraband: "contraband", read: "data" }[c.cat],
      d: c.d,
      use: c.cat === "food" || c.cat === "med" ? (c.cat === "food" ? "Eat" : "Use") : c.cat === "read" ? "Read" : null,
      fn: () => useItem(id),
    });
  }
  if (S.job)
    L.push({
      n: "Parcel: " + S.job.what,
      q: "to " + S.job.to,
      d:
        "A courier job. Deliver it to the door of " +
        S.job.to +
        " in " +
        S.job.zone +
        " for " +
        S.job.pay +
        " cr. It's marked on your map.",
    });
  if (f.proNote)
    L.push({
      n: "Vesk's slate",
      q: "key item",
      d: '"Every name on the Turning list is one of ours... We are not stealing votes. We are stealing our lives back." Signed O. Vesk.',
    });
  if (f.core) L.push({ n: "Ballot core", q: "key item", d: "The Quiet Vote's ballot core. The whole fleet's vote is on it." });
  return L;
}
function renderInv() {
  ISEL = clamp(ISEL, 0, invItems().length - 1);
  renderSuit();
}
function invTab(d) {
  ITAB = (ITAB + d + ITABS.length) % ITABS.length;
  ISEL = 0;
  snd("blip");
  renderInv();
}
function useInv() {
  const it = invItems()[ISEL];
  if (it && it.use) {
    it.fn();
    renderInv();
  }
}
// the pause menu: resume, or go back to the title screen (a fresh start: there are no saves yet)
let PAUSEO = false;
function togglePause(open = !PAUSEO) {
  if (open && (MODE === "title" || MODE === "create")) return;
  if (open && INVO) toggleInv(false);
  PAUSEO = open;
  $("pause").style.display = open ? "flex" : "none";
  if (open) {
    freeMouse();
    for (const k in keys) keys[k] = false;
  }
  snd("blip");
}
function toMainMenu() {
  location.reload();
}
$("bResume").onclick = () => togglePause(false);
$("bMain").onclick = () => toMainMenu();
function toggleInv(open = !INVO, tab) {
  if (tab != null) ITAB = tab;
  if (open && (MODE === "title" || MODE === "create" || DLG)) return;
  INVO = open;
  $("inv").style.display = INVO ? "flex" : "none";
  document.body.classList.toggle("menuopen", INVO);
  if (INVO) {
    freeMouse();
    ISEL = 0;
    renderInv();
    suitStart();
    snd("blip");
  }
}
function invStep(d) {
  ISEL += d;
  snd("blip");
  renderInv();
}
