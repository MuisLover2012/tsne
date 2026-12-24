// ===== bargain and tree: a shop you haggle in, and the skill tree. The rules and keys are here; each look draws them itself =====
// A look draws them with UI_LOOKS[n].shop(box, S, what) and .tree(box, T, what): `box` is an empty element that stays, `what` says what just changed
// ("open" first, then "pick" "offer" "way" "add" "sold" "enough" "learn" "look" "no" "size"). An element with data-do="verb:number" is a button by itself.
// The verbs of the shop: pick:i offer:±n name buy way:i add:i leave. Of the tree: look:id learn leave
const SHOPPING = { on: null },
  TREE = { on: false, at: "", got: {}, points: 0, ways: [] };
const uiCanShop = () => !!(UI_LOOKS[UI.look] && UI_LOOKS[UI.look].shop);
const shopTell = what => SHOPPING.on && UI_LOOKS[UI.look].shop(el("shop"), SHOPPING.on, what);
const treeTell = what => TREE.on && UI_LOOKS[UI.look].tree(el("tree"), TREE, what);
// ---- the shop ----
// deal: { id, name, mood (words), patience, cells (yours), says, goods, ways, yours, buy(good, price), end() }
// goods: [{ name, note, text, thing, ask, low }] (ask: what they want; low: the least they would take, never shown)
// ways: [{ words, tag, hint, less, tired, says, shut }] (tag: why you can say it; hint: what it may do; less: cells off; tired: patience it costs; shut: why you can't yet)
// yours: [{ name, thing, worth }]: what you may lay down beside your cells
function shopOpen(deal) {
  const S = (SHOPPING.on = { sel: 0, wayUsed: {}, added: {}, offer: 0, full: deal.patience, over: "", ...deal });
  for (const g of S.goods) g.first = g.ask;
  if (!el("shop")) uiMake("section", "", document.body).id = "shop";
  ELS.shop = document.getElementById("shop");
  el("shop").hidden = false;
  el("shop").innerHTML = "";
  if (PLAYING) playStop("pause");
  menuShut();
  document.documentElement.classList.add("shopping");
  shopPick(0, "open");
}
const shopGood = () => SHOPPING.on.goods[SHOPPING.on.sel];
// what the things you laid down count for
const shopAdded = () => SHOPPING.on.yours.reduce((n, y, i) => n + (SHOPPING.on.added[i] ? y.worth : 0), 0);
// the cells you must still lay down to pay the price they ask
const shopDue = () => Math.max(0, shopGood().ask - shopAdded());
function shopPick(i, what = "pick") {
  const S = SHOPPING.on;
  S.sel = clamp(i, 0, S.goods.length - 1);
  S.offer = Math.min(S.cells, Math.ceil(shopDue() * 0.7));
  shopTell(what);
}
// change what you offer, in cells
function shopOffer1(d) {
  const S = SHOPPING.on;
  if (S.over === "enough" || shopGood().gone) return shopTell("no");
  S.offer = clamp(S.offer + d, 0, Math.min(S.cells, shopDue()));
  shopTell("offer");
}
// the thing is yours, for n cells and what you laid down
function shopSold(n) {
  const S = SHOPPING.on,
    g = shopGood();
  S.cells -= n;
  S.paid = n;
  S.over = "sold";
  g.gone = true;
  S.yours.forEach((y, i) => S.added[i] && (y.gone = true));
  S.added = {};
  S.says = "Done. It's yours.";
  sfx("earned", null, 0.6);
  if (S.buy) S.buy(g, n);
  shopTell("sold");
}
// they have had enough: the first price again, and no more talk of it
function shopEnough(words) {
  const S = SHOPPING.on;
  S.patience = 0;
  S.over = "enough";
  for (const g of S.goods) g.ask = g.first;
  S.says = words || "Enough. The price is the price.";
  sfx("noBreath", null, 0.6);
  shopTell("enough");
}
// say your offer out loud: they take it, meet you half way, or lose patience
function shopName() {
  const S = SHOPPING.on,
    g = shopGood(),
    all = S.offer + shopAdded();
  if (g.gone || S.over === "enough") return shopTell("no");
  if (all >= g.ask) return shopSold(shopDue());
  const low = all < g.low;
  S.patience -= low ? 2 : 1;
  if (S.patience <= 0) return shopEnough();
  if (!low && g.ask - all <= 1) return shopSold(S.offer);
  if (low) S.says = `${all}? You insult me and the thing.`;
  else ((g.ask = Math.ceil((g.ask + all) / 2)), (S.says = `Not ${all}. ${g.ask}.`));
  sfx("switch", null, 0.3);
  shopTell("offer");
}
// use something you can say
function shopWay(i) {
  const S = SHOPPING.on,
    w = S.ways[i],
    g = shopGood();
  if (!w || w.shut || S.wayUsed[i] || g.gone || S.over === "enough") return shopTell("no");
  S.wayUsed[i] = true;
  S.patience -= w.tired || 0;
  if (S.patience <= 0) return shopEnough();
  g.ask = Math.max(g.low, g.ask - (w.less || 0));
  S.offer = Math.min(S.offer, shopDue());
  S.says = w.says;
  S.last = i;
  sfx("switch", null, 0.3);
  shopTell("way");
}
function shopAdd(i) {
  const S = SHOPPING.on;
  if (!S.yours[i] || S.yours[i].gone || shopGood().gone) return;
  S.added[i] = !S.added[i];
  S.offer = Math.min(S.offer, shopDue());
  shopTell("add");
}
function shopLeave() {
  const S = SHOPPING.on;
  if (!S) return;
  SHOPPING.on = null;
  el("shop").hidden = true;
  el("shop").innerHTML = "";
  document.documentElement.classList.remove("shopping");
  playGo();
  if (S.end) S.end(S);
}
const SHOP_DO = {
  pick: i => ((SHOPPING.on.over = SHOPPING.on.over === "sold" ? "" : SHOPPING.on.over), shopPick(i)),
  offer: d => shopOffer1(d),
  name: () => shopName(),
  buy: () => (SHOPPING.on.cells >= shopDue() && !shopGood().gone ? shopSold(shopDue()) : shopTell("no")),
  way: i => shopWay(i),
  add: i => shopAdd(i),
  leave: () => shopLeave(),
};
// ---- the tree ----
// ways: [{ id, name, gun, text, steps: [[skill], [skill, skill], ...] }]: two skills in one step is a fork: learn one and the other shuts for good.
// skill: { id, name, say }. The last step is the top of the way. TREE.got[id], TREE.points
function treeSet(ways, got, points) {
  Object.assign(TREE, { ways, got, points, at: ways[0].steps[0][0].id });
}
// where a skill stands: { w: way, s: step, k: which of the step, way, skill }
function treeFind(id) {
  for (let w = 0; w < TREE.ways.length; w++)
    for (let s = 0; s < TREE.ways[w].steps.length; s++)
      for (let k = 0; k < TREE.ways[w].steps[s].length; k++)
        if (TREE.ways[w].steps[s][k].id === id) return { w, s, k, way: TREE.ways[w], skill: TREE.ways[w].steps[s][k] };
  return null;
}
// "got", "shut" (you took the other one), "far" (the step before comes first), "poor" (no point) or "yes"
function treeState(id) {
  const f = treeFind(id),
    has = s => f.way.steps[s].some(k => TREE.got[k.id]);
  if (TREE.got[id]) return "got";
  if (has(f.s)) return "shut";
  if (f.s && !has(f.s - 1)) return "far";
  return TREE.points > 0 ? "yes" : "poor";
}
function treeLearn() {
  if (treeState(TREE.at) !== "yes") return (sfx("noBreath", null, 0.6), treeTell("no"));
  TREE.got[TREE.at] = true;
  TREE.points--;
  sfx("earned", null, 1);
  treeTell("learn");
}
function treeLook(id) {
  if (id === TREE.at || !treeFind(id)) return;
  TREE.at = id;
  treeTell("look");
}
// go on by keys: dx to the skill beside it or the next way, dy a step up (1) or down (-1)
function treeStep(dx, dy) {
  const f = treeFind(TREE.at);
  let { w, s, k } = f;
  if (dy) s = clamp(s + dy, 0, f.way.steps.length - 1);
  else if (f.way.steps[s][k + dx]) k += dx;
  else ((w = (w + dx + TREE.ways.length) % TREE.ways.length), (k = dx > 0 ? 0 : 9));
  const step = TREE.ways[w].steps[Math.min(s, TREE.ways[w].steps.length - 1)];
  treeLook(step[Math.min(k, step.length - 1)].id);
}
// the page "skills" is open (or no longer): the tree stands in it, in place of its rows
function treeShow() {
  const on = HUD.menu === "skills" && TREE.ways.length > 0 && !!(UI_LOOKS[UI.look] && UI_LOOKS[UI.look].tree);
  if (on === TREE.on && !on) return;
  if (!document.getElementById("tree")) uiMake("div", "", el("mbox")).id = "tree";
  TREE.on = on;
  hudShow(el("tree"), on);
  el("tree").innerHTML = "";
  document.documentElement.classList.toggle("treeing", on);
  if (on) treeTell("open");
}
const TREE_DO = { look: id => treeLook(id), learn: () => treeLearn(), leave: () => menuBack() };
// another look is chosen while one of them is open: that look draws it from the start
function uiAgain() {
  if (SHOPPING.on && el("shop")) {
    el("shop").innerHTML = "";
    el("shop").className = "";
    if (uiCanShop()) shopTell("open");
  }
  if (HUD.menu) ((TREE.on = false), treeShow());
}
// ---- mouse, fingers and keys for both ----
addEventListener("click", e => {
  const b = (SHOPPING.on || TREE.on) && e.target.closest && e.target.closest("[data-do]");
  if (!b) return;
  const [verb, v] = b.dataset.do.split(":"),
    list = b.closest("#shop") ? SHOP_DO : b.closest("#tree") ? TREE_DO : null;
  if (list && list[verb]) list[verb](list === SHOP_DO ? +v : v);
});
addEventListener(
  "keydown",
  e => {
    if (e.metaKey || e.ctrlKey || e.altKey || !(SHOPPING.on || TREE.on)) return;
    const c = e.code,
      x = { ArrowRight: 1, KeyD: 1, ArrowLeft: -1, KeyA: -1 }[c] || 0,
      y = { ArrowUp: 1, KeyW: 1, ArrowDown: -1, KeyS: -1 }[c] || 0,
      go = ["Enter", "Space", "KeyE"].includes(c);
    if (SHOPPING.on) {
      e.preventDefault();
      e.stopImmediatePropagation();
      PLAYWITH.now = "keys";
      if (x) shopOffer1(x * (e.shiftKey ? 5 : 1));
      else if (y) SHOP_DO.pick(SHOPPING.on.sel - y);
      else if (e.repeat) return;
      else if (go) SHOP_DO.name();
      else if (c === "KeyB") SHOP_DO.buy();
      else if (/^Digit[1-9]$/.test(c)) SHOP_DO.way(+c[5] - 1);
      else if (c === "Escape") shopLeave();
    } else if (x || y || go) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (go) e.repeat || treeLearn();
      else treeStep(x, y);
    }
  },
  true,
);
addEventListener("resize", () => (shopTell("size"), treeTell("size")));
