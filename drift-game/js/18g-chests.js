// ===== chests: crates and lockers in a level to take things from and store things in =====
// A level lists its chests (`chests` in the level file: where, a name, and what's in them at first). E (A) by one opens
// the Chest screen of the suit menu: what's in it and what you carry, side by side, with the same turning render as
// the Inventory. Take a thing (Enter / A), store a thing of yours (the same button on your side), or take everything
// (X). Left and right switch sides. What can go in: charge packs, stims, suit sealant (LOOT_KINDS, 18e) and uniforms
// you took (BAG, 18e) while you don't wear them. A chest keeps what's in it through resets of the room, and it's saved.
const CHESTS = {}; // what's in each chest: level id -> one list per chest, of { k, n } or { k: "uniform", u }
const CHEST = { i: -1 }; // the chest that's open (its index in the level's list)
// the chests of the level you're in, filled from the level file the first time
function levelChests() {
  return (CHESTS[LEVEL.id] =
    CHESTS[LEVEL.id] || (LEVEL.chests || []).map(c => Object.entries(c.items || {}).map(([k, n]) => ({ k, n }))));
}
// one thing in a chest or on you, as an item for the screen (side "c" for the chest, "y" for you)
function chestItem(side, x) {
  if (x.k === "uniform")
    return {
      id: side + ":uni:" + x.u.name,
      n: x.u.name + "'s uniform",
      q: (x.u.heavy ? "Heavy trooper" : "Trooper") + " · disguise",
      d: "A uniform taken off " + x.u.name + ". Wear it from Apparel to pass for one of them.",
      mkey: "uni:" + x.u.heavy,
      model: () => uniformModel(x.u),
      x,
    };
  const L = LOOT_KINDS[x.k];
  return { id: side + ":" + x.k, n: L.n, q: "×" + x.n, d: L.d, model: L.model, x };
}
// what you carry that could go in a chest: cells, stims, sealant and the uniforms you don't wear
const carriedForChest = () => [
  ...Object.keys(LOOT_KINDS)
    .filter(k => LOOT_KINDS[k].has() > 0)
    .map(k => chestItem("y", { k, n: LOOT_KINDS[k].has() })),
  ...BAG.uniforms.filter(u => !P || P.disguise !== u).map(u => chestItem("y", { k: "uniform", u })),
];
// the two sides of the open chest: what's in it, and what you carry
function chestSides() {
  const box = levelChests()[CHEST.i] || [];
  return { c: box.map(x => chestItem("c", x)), y: carriedForChest() };
}
// move one thing between the open chest and you (its id from chestSides): a whole stack at a time
function chestMove(id) {
  const box = levelChests()[CHEST.i],
    s = chestSides(),
    it = [...s.c, ...s.y].find(x => x.id === id);
  if (!box || !it) return;
  const { x } = it;
  if (id[0] === "c") {
    box.splice(box.indexOf(x), 1);
    if (x.k === "uniform") BAG.uniforms.push(x.u);
    else LOOT_KINDS[x.k].take(x.n);
  } else if (x.k === "uniform") {
    BAG.uniforms.splice(BAG.uniforms.indexOf(x.u), 1);
    box.push(x);
  } else {
    LOOT_KINDS[x.k].take(-x.n);
    const had = box.find(b => b.k === x.k);
    if (had) had.n += x.n;
    else box.push({ k: x.k, n: x.n });
  }
  sfx("tink");
}
// a list of items for one side of the Chest screen, under its heading
const chestList = (h, items, on, none) =>
  `<h3>${h}</h3><div class="eqList">` +
  (items.length
    ? items.map(x => sBtn("i:" + x.id, `<span>${x.n}</span><small>${x.q}</small>`, "sItem" + (x === on ? " on" : ""))).join("")
    : `<p class="sNote">${none}</p>`) +
  `</div>`;
// the picked item on the Chest screen, and both sides
function chestPicked() {
  const s = chestSides(),
    all = [...s.c, ...s.y];
  return { s, it: all.find(x => x.id === pickedOf(all.map(x => x.id))) };
}
// the Chest screen: a tab of the suit menu that the wheel doesn't show, opened by a chest
const CHEST_TAB =
  SUIT_TABS.push({
    n: "Chest",
    modal: true, // back closes the menu instead of going to the wheel
    draw() {
      const c = (LEVEL.chests || [])[CHEST.i];
      if (!c) return `<div class="sCols"><div class="sDet"><p class="sNote">No chest here.</p></div></div>`;
      const { s, it } = chestPicked(),
        take = it && it.id[0] === "c";
      return (
        `<div class="eqWrap"><div class="eqLeft">` +
        chestList(c.n, s.c, it, "Empty.") +
        chestList("On you", s.y, it, "Nothing to store.") +
        `</div><div class="eqRight"><canvas id="eqPrev" width="760" height="420"></canvas>` +
        (it
          ? `<div class="eqInfo"><h3>${it.n}</h3><small>${it.q}</small><p>${it.d}</p>` +
            sBtn("move", take ? "Take it" : "Store it", "btn alt") +
            (s.c.length ? sBtn("all", "Take everything", "btn") : "") +
            `</div>`
          : "") +
        `</div></div>`
      );
    },
    after() {
      showPreview($("eqPrev"), chestPicked().it);
    },
    // left and right: to the other side's first thing
    side() {
      const { s, it } = chestPicked(),
        to = it && it.id[0] === "c" ? s.y : s.c;
      if (!to.length) return false;
      SUIT_SEL[SUIT_TAB] = to[0].id;
      return true;
    },
    move() {
      const { it } = chestPicked();
      if (it) chestMove(it.id);
    },
    all() {
      for (const x of chestSides().c) chestMove(x.id);
    },
  }) - 1;
// open a chest: the Chest screen opens on it
function openChest(i) {
  CHEST.i = i;
  delete SUIT_SEL[CHEST_TAB];
  openSuit(CHEST_TAB);
}
// the level's chests, as things to use
on("built", () =>
  (LEVEL.chests || []).forEach((c, i) =>
    CUR.things.push({
      x: c.x,
      y: c.y,
      n: c.n,
      a: () => (levelChests()[i].length ? "open" : "open (empty)"),
      f: () => openChest(i),
    }),
  ),
);
saveable(
  "chests",
  () => JSON.parse(JSON.stringify(CHESTS)),
  d => {
    for (const k in CHESTS) delete CHESTS[k]; // a chest first opened after the save is full again
    Object.assign(CHESTS, d);
  },
);
