// ===== searching bodies: what a downed guard carries, and taking it =====
// A guard you drop keeps what it carried: its charge packs (ammo), now and then a stim (14b) or suit sealant (18a), whatever
// its setup says it carries (`carry: [[kind, n], ...]` on the guard in the level: stims, noise-makers, chest armour), and its
// uniform, or the space suit it wears (`suit`: a gear id; taken, it is yours to cross a lock in). E (A) by the body searches it ("search", from the prompt in 13m): the Search screen of the suit menu lists
// what's on it, with the same turning render as the Inventory. Take one thing (Enter / A) or everything (X); what you
// take is gone from the body. A uniform goes into your Apparel (18c) and the body is left in its undersuit: put the
// uniform on there to blend in (wearUniform, 13m). From the same screen you can drag the body away (Y).
// Uniforms you took stay in your bag (BAG, saved); a reset of the room only clears which of them were seen through.
const BODY_LOOT = { cells: 6 }; // the cells every guard carries
const BAG = { uniforms: [] }; // uniforms taken from bodies (uniformOf, 13m)
const SEARCH = { b: null }; // the body being searched
// what can be on a body (or in a chest, 18g): its name, a short line, what it does, its model, what taking n of it
// does (a negative n puts it away) and how many you carry
const LOOT_KINDS = {
  cells: {
    n: "Charge packs",
    d: "What every gun on the deck fires.",
    model: ITEM_MODELS.cells,
    take: n => (S.res += n),
    has: () => S.res,
  },
  stim: {
    n: "Stim",
    d: `Heals ${STIM.heal} over ${STIM.time} s. Goes to your Med pocket.`,
    model: ITEM_MODELS.stim,
    take: n => (S.stims += n),
    has: () => S.stims,
  },
  seal: {
    n: "Suit sealant",
    d: `Mends ${SUIT.seal} integrity of a space suit. Scarce.`,
    model: ITEM_MODELS.seal,
    take: n => (GEAR_ST.seal += n),
    has: () => GEAR_ST.seal,
  },
  decoy: {
    n: "Noise-maker",
    d: "Throw one (G, or LB) and they go to look at the sound.",
    model: ITEM_MODELS.decoy,
    take: n => (S.decoys += n),
    has: () => S.decoys,
  },
};
// chest armour off a body (14-armor): it goes on if it beats what you wear, else you leave it
for (const k of ["wrap", "vest", "plate"])
  LOOT_KINDS[k] = {
    n: ARMORS[k].n,
    d: `Chest armour, rating ${ARMORS[k].ar}. It goes on over your clothes if it beats what you wear.`,
    model: ITEM_MODELS[k],
    take: () =>
      ARMORS[k].ar > armorNow().ar ? (wearArmor(k), P && buildPlayer()) : toast("Yours is better. You leave it.", 1.4),
    has: () => +(S.armor === k),
  };
// put something on a body, to be found when it's searched
function stowOnBody(b, k, n = 1) {
  const l = (b.loot = b.loot || []),
    x = l.find(i => i.k === k);
  if (x) x.n += n;
  else l.push({ k, n });
}
// a guard's look in a uniform, as raw voxels for the turning render
const uniformModel = u => voxPerson({ ...LOOK, you: true, ...u.look, belt: 15, cy: {} }, "idle").raw;
// the space suit a body still wears (a guard's `suit`: a gear id, 18a), as the thing to take off it in place of a uniform
function bodySuit(b) {
  const g = GEAR[b.suit],
    set = { ...GEAR_ST.worn, suit: b.suit };
  return {
    id: "uniform",
    n: b.name + "'s " + g.n.replace(/^.*?'s /, ""),
    q: "Space suit · holds air",
    d: g.d + " Take it and it is yours: you seal yourself into it at a lock.",
    mkey: "body:" + JSON.stringify(set),
    model: () => personModel(set),
  };
}
// what's on a body, as items for the Search screen: what it carries, and its uniform (or its space suit) while it still wears it
function bodyItems(b) {
  const list = (b.loot || []).map(({ k, n }) => ({
    id: k,
    n: LOOT_KINDS[k].n,
    q: "×" + n,
    d: LOOT_KINDS[k].d,
    model: LOOT_KINDS[k].model,
  }));
  if (canStrip(b) && GEAR[b.suit]) list.unshift(bodySuit(b));
  else if (canStrip(b)) {
    const u = uniformOf(b);
    list.unshift({
      id: "uniform",
      n: b.name + "'s uniform",
      q: (u.heavy ? "Heavy trooper" : "Trooper") + " · disguise",
      d: "Take it and wear it from Apparel to pass for one of them. Those who knew " + b.name + " know the face better.",
      mkey: "uni:" + u.heavy,
      model: () => uniformModel(u),
    });
  }
  return list;
}
// take one thing off the body (its id from bodyItems): a uniform goes to your Apparel, a space suit to your suits (18a)
function takeFromBody(b, id) {
  if (id === "uniform") {
    if (!canStrip(b)) return;
    const u = stripUniform(b);
    if (GEAR[b.suit]) {
      gainGear(b.suit);
      toast("The " + GEAR[b.suit].n.toLowerCase() + " is yours. It holds air.", 2.4);
    } else {
      BAG.uniforms.push(u);
      toast(b.name + "'s uniform is in your Apparel", 1.6);
    }
  } else {
    const i = (b.loot || []).findIndex(x => x.k === id);
    if (i < 0) return;
    const [x] = b.loot.splice(i, 1);
    LOOT_KINDS[x.k].take(x.n);
  }
  sfx("tink");
  emit("took", { who: b, id });
}
// the uniforms you took, as items for the Apparel screen (18c): wear one, or take it off
const uniformItems = () =>
  BAG.uniforms.map(u => {
    const worn = !!P && P.disguise === u;
    return {
      id: "uni:" + u.name,
      n: u.name + "'s uniform",
      q: (u.heavy ? "Heavy trooper" : "Trooper") + " · disguise",
      d:
        "Taken off " +
        u.name +
        ". In it the guards don't see a stranger, only someone acting oddly: keep your distance, don't hang about, don't run or crouch near them." +
        (u.blown ? " Seen through: they know this face now, until the deck resets." : ""),
      mkey: "uni:" + u.heavy,
      model: () => uniformModel(u),
      worn,
      owned: true,
      acts: [worn ? ["Take it off", dropDisguise] : ["Wear it", () => wearUniform(u)]],
    };
  });
// the Search screen: a tab of the suit menu that the wheel doesn't show, opened by searching a body
const SEARCH_TAB =
  SUIT_TABS.push({
    n: "Search",
    modal: true, // back closes the menu instead of going to the wheel
    draw() {
      const b = SEARCH.b;
      if (!b) return `<div class="sCols"><div class="sDet"><p class="sNote">No body to search.</p></div></div>`;
      const items = bodyItems(b),
        it = items.find(x => x.id === pickedOf(items.map(x => x.id)));
      const drag = sBtn("drag", "Drag the body", "btn" + (it ? "" : " alt"));
      if (!it)
        return `<div class="sCols"><div class="sDet"><h3>${b.name}</h3><p class="sNote">Nothing left on the body.</p>${drag}</div></div>`;
      return (
        `<div class="eqWrap"><div class="eqLeft"><h3>${b.name}</h3><div class="eqList">` +
        items
          .map(x => sBtn("i:" + x.id, `<span>${x.n}</span><small>${x.q}</small>`, "sItem" + (x === it ? " on" : "")))
          .join("") +
        `</div></div><div class="eqRight"><canvas id="eqPrev" width="700" height="600"></canvas>` +
        `<div class="eqInfo"><h3>${it.n}</h3><small>${it.q}</small><p>${it.d}</p>` +
        sBtn("take", "Take it", "btn alt") +
        (items.length > 1 ? sBtn("all", "Take everything", "btn") : "") +
        drag +
        `</div></div></div>`
      );
    },
    after() {
      if (!SEARCH.b) return;
      const items = bodyItems(SEARCH.b);
      showPreview(
        $("eqPrev"),
        items.find(x => x.id === pickedOf(items.map(x => x.id))),
      );
    },
    take() {
      const items = bodyItems(SEARCH.b);
      takeFromBody(SEARCH.b, pickedOf(items.map(x => x.id)));
    },
    all() {
      for (const x of bodyItems(SEARCH.b)) takeFromBody(SEARCH.b, x.id);
    },
    drag() {
      closeSuit();
      toggleDrag(SEARCH.b);
    },
  }) - 1;
// search a body: the Search screen opens on it
on("search", ({ who }) => {
  SEARCH.b = who;
  delete SUIT_SEL[SEARCH_TAB];
  openSuit(SEARCH_TAB);
});
// a guard goes down with its cells on it, and with whatever its setup says it carries (`carry`, 06-level mkFoe)
on("kill", d => {
  if (!d.who || !ENEMIES.includes(d.who)) return;
  stowOnBody(d.who, "cells", BODY_LOOT.cells);
  for (const [k, n] of d.who.carry || []) if (LOOT_KINDS[k]) stowOnBody(d.who, k, n);
});
// the room resets: whatever they saw through, they forget
on("reset", () => BAG.uniforms.forEach(u => (u.blown = false)));
saveable(
  "loot",
  () => JSON.parse(JSON.stringify(BAG)),
  d => (BAG.uniforms = d.uniforms || []),
);
