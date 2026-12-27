// ===== bag: a bag with room in it. Every thing takes so many squares; you shift, turn, stack, split, sort, wear and drop. A box you open (49b) stands beside it =====
// What is yours stays gearData().have (38), so nothing else has to know. Here is only where it lies: gearData().bag = [{ id, hot, n, x, y, r }] (r: turned; x -1: no room for it)
// A grid: { key, name, w, h, items, slot }. Your bag is one, an open box is one, and so is each place on your body (one thing in it)
const BAG = {
  w: 9,
  h: 5,
  on: false,
  box: null,
  at: { g: "bag", x: 0, y: 0 },
  held: null,
  sig: "",
  pics: {},
  bigs: {},
  c: 48,
  over: false,
  t: 0,
  spin: 0,
};
const BAG_SLOTS = [["head", "Head"], ["body", "Body"], ["hands", "Hands"], ["back", "Back"], ["hand", "In hand"]]; // prettier-ignore

// ---------- how big things are ----------
// how a thing lies in a square of the bag: { w, h: squares, stand: it was built standing, side: its long side lies along z, stack: how many go on one another }
function bagShape(id) {
  const T = THINGS[id];
  if (T.shape) return T.shape;
  const lo = [9, 9, 9], hi = [-9, -9, -9], m = new Boxes(); // prettier-ignore
  T.make(m);
  for (const b of m.list)
    if (b.a) for (let i = 0; i < 3; i++) ((lo[i] = Math.min(lo[i], boxTurn(b).lo[i])), (hi[i] = Math.max(hi[i], b.hi[i])));
  const [X, Y, Z] = lo.map((v, i) => hi[i] - v), stand = Y > 0.6 * Math.max(X, Z), side = !stand && Z > X, long = Math.max(X, Z); // prettier-ignore
  const cells = (v, steps) => 1 + steps.filter(s => v > s).length;
  let w = cells(stand ? X : long, [0.17, 0.27, 0.42, 0.6]), h = cells(stand ? Y : Math.min(X, Z), [0.14, 0.27, 0.5]); // prettier-ignore
  if (T.cells) [w, h] = T.cells;
  return (T.shape = { w, h, stand, side, stack: T.stack || (w * h === 1 && !T.slot ? 5 : 1) });
}
const bagW = it => (it.r ? bagShape(it.id).h : bagShape(it.id).w);
const bagH = it => (it.r ? bagShape(it.id).w : bagShape(it.id).h);
// more pockets: what you wear may bring rows of squares (THINGS: rows)
const bagRows = () => BAG.h + Object.values(gearData().worn).reduce((n, id) => n + ((THINGS[id] || {}).rows || 0), 0);

// ---------- grids ----------
function bagGrid(key) {
  const D = gearData();
  if (key === "bag") return { key, name: "Your bag", w: BAG.w, h: bagRows(), items: (D.bag ||= []) };
  if (key === "box") return BAG.box && { key, name: BAG.box.name, w: BAG.box.w, h: BAG.box.h, items: BAG.box.items };
  const id = key === "hand" ? D.hand && D.hand.id : D.worn[key];
  return {
    key,
    slot: true,
    w: 1,
    h: 1,
    items: id ? [{ id, hot: (key === "hand" && D.hand.hot) || "", n: 1, x: 0, y: 0, r: 0 }] : [],
  };
}
const bagHits = (it, x, y, w, h) => it.x >= 0 && x < it.x + bagW(it) && x + w > it.x && y < it.y + bagH(it) && y + h > it.y;
// what lies in the way of a thing at x, y (null: it would stick out)
function bagIn(G, it, x, y) {
  const w = bagW(it), h = bagH(it); // prettier-ignore
  if (x < 0 || y < 0 || x + w > G.w || y + h > G.h) return null;
  return G.items.filter(q => q !== it && bagHits(q, x, y, w, h));
}
const bagSame = (a, b) => a.id === b.id && (a.hot || "") === (b.hot || "");
// the first free place for it: [x, y, r], or null
function bagFree(G, it) {
  for (const r of [it.r || 0, it.r ? 0 : 1]) {
    const q = { ...it, r };
    for (let y = 0; y + bagH(q) <= G.h; y++)
      for (let x = 0; x + bagW(q) <= G.w; x++) if (!bagIn(G, q, x, y).length) return [x, y, r];
    if (bagW(it) === bagH(it)) break;
  }
  return null;
}
// n of a thing into a grid: on others of its kind, then in free squares. What did not fit is given back as a number
function bagPut(G, id, hot, n) {
  const S = bagShape(id);
  for (const q of G.items) {
    if (!n || q.id !== id || (q.hot || "") !== hot || q.n >= S.stack) continue;
    const k = Math.min(n, S.stack - q.n);
    q.n += k;
    n -= k;
  }
  while (n > 0) {
    const it = { id, hot, n: Math.min(n, S.stack), x: 0, y: 0, r: 0 }, at = bagFree(G, it); // prettier-ignore
    if (!at) break;
    [it.x, it.y, it.r] = at;
    G.items.push(it);
    n -= it.n;
  }
  return n;
}
// is there room for one more?
function bagRoom(id, hot = "") {
  bagSync();
  const G = bagGrid("bag"), S = bagShape(id); // prettier-ignore
  return (
    G.items.some(q => q.x >= 0 && q.id === id && (q.hot || "") === hot && q.n < S.stack) || !!bagFree(G, { id, hot, n: 1, r: 0 })
  );
}
// what lies in the bag follows what you have (shops, jobs and guards give and take without asking the bag)
function bagSync() {
  const D = gearData(), G = bagGrid("bag"), L = G.items; // prettier-ignore
  const count = r => L.reduce((n, q) => n + (bagSame(q, r) ? q.n : 0), 0);
  // (less than there was: the smallest pile goes first)
  for (const q of [...L].sort((a, b) => a.n - b.n)) {
    const r = D.have.find(v => bagSame(v, q)), more = THINGS[q.id] ? count(q) - (r ? r.n : 0) : q.n; // prettier-ignore
    if (more > 0) q.n -= Math.min(more, q.n);
    if (!q.n) L.splice(L.indexOf(q), 1);
  }
  // (what found no room before, or fell out of a smaller bag, is tried again)
  for (const q of [...L]) if (q.x < 0 || q.y + bagH(q) > G.h) L.splice(L.indexOf(q), 1);
  for (const r of D.have) {
    const left = THINGS[r.id] ? bagPut(G, r.id, r.hot || "", r.n - count(r)) : 0;
    if (left > 0) L.push({ id: r.id, hot: r.hot || "", n: left, x: -1, y: -1, r: 0 });
  }
  BAG.over = L.some(q => q.x < 0);
}
// everything in rows, big things first; piles made whole
function bagSort(G) {
  const all = new Map(), ORDER = ["tools", "gun", "hot", "relic", "care", "food", "parts", "clothes"]; // prettier-ignore
  for (const q of G.items) {
    const k = q.id + "|" + (q.hot || "");
    all.has(k) ? (all.get(k).n += q.n) : all.set(k, { ...q });
  }
  const size = q => bagShape(q.id).w * bagShape(q.id).h, L = [...all.values()].sort((a, b) => size(b) - size(a) || ORDER.indexOf(THINGS[a.id].kind) - ORDER.indexOf(THINGS[b.id].kind) || (a.id < b.id ? -1 : 1)); // prettier-ignore
  G.items.length = 0;
  for (const q of L) {
    const left = bagPut(G, q.id, q.hot || "", q.n);
    if (left) G.items.push({ ...q, n: left, x: -1, y: -1, r: 0 });
  }
}
const bagUsed = G => G.items.reduce((n, q) => n + (q.x < 0 ? 0 : bagW(q) * bagH(q)), 0);

// ---------- from one place to another ----------
// take `it` (n of it) out of where it is. What is yours goes from `have` too
function bagTakeOut(G, it, n) {
  const D = gearData();
  if (G.key === "hand") return gearFree();
  if (G.slot) return void gearWearOff(it.id);
  if ((it.n -= n) <= 0) G.items.splice(G.items.indexOf(it), 1);
  if (G.key !== "bag") return;
  const r = D.have.find(q => bagSame(q, it));
  if (r && (r.n -= n) <= 0) D.have.splice(D.have.indexOf(r), 1);
}
// is it somebody's, and does he let you? (true: go on). What you take is then stolen goods
function bagMay(G) {
  const own = G.key === "box" && BAG.box.owner;
  if (!own) return true;
  if (gearSteal({ owner: own })) return true;
  playGo();
  return false;
}
// may this go in there at all?
function bagTakes(G, it) {
  const T = THINGS[it.id];
  if (G.key === "hand") return true;
  if (G.slot) return T.slot === G.key;
  return !T.big || !!T.arm || (G.key === "box" && G.w >= bagShape(it.id).w);
}
// put `it` from grid A into B, at x, y (none: wherever there is room), n of it. true: it went
function bagMove(A, it, B, x, y, n = it.n) {
  if (!bagTakes(B, it)) return (hudTell(B.slot ? "That doesn't go there" : "Too big for that"), false);
  if (B.slot) {
    if (A.key === B.key) return false;
    if (A.key === "box" && !bagMay(A)) return false;
    const hot = A.key === "box" ? BAG.box.owner || it.hot || "" : it.hot || "";
    bagTakeOut(A, it, 1);
    if (B.key === "hand") gearHold(it.id, hot);
    else (gearGive(it.id, 1, { hot, quiet: true }), gearWearOn(it.id));
    return (bagSync(), true);
  }
  const free = x === undefined, hot = A.key === "box" && B.key === "bag" ? BAG.box.owner || it.hot || "" : it.hot || "", probe = { ...it, hot, n }, S = bagShape(it.id); // prettier-ignore
  if (free) {
    if (A === B) return false;
    if (!B.items.some(q => q.x >= 0 && bagSame(q, probe) && q.n < S.stack) && !bagFree(B, probe))
      return (hudTell(B.key === "bag" ? "No room in your bag" : "No room in there"), false);
    if (A.key === "box" && !bagMay(A)) return false;
    // (as many as fit)
    const left = bagPut(B, it.id, hot, n), went = n - left; // prettier-ignore
    bagTakeOut(A, it, went);
    if (B.key === "bag") bagOwn(it.id, hot, went);
    return went > 0;
  }
  const hit = bagIn(B, A.key === B.key && n === it.n ? it : probe, x, y).filter(q => q !== it || n < it.n);
  if (!hit) return false;
  if (hit.length === 1 && bagSame(hit[0], probe) && hit[0].n < S.stack) {
    if (A.key === "box" && B.key !== "box" && !bagMay(A)) return false;
    const k = Math.min(n, S.stack - hit[0].n);
    hit[0].n += k;
    bagTakeOut(A, it, k);
    if (B.key === "bag") bagOwn(it.id, hot, k);
    return true;
  }
  if (hit.length) return false;
  if (A.key === B.key && n === it.n) return (Object.assign(it, { x, y }), true);
  if (A.key === "box" && B.key !== "box" && !bagMay(A)) return false;
  bagTakeOut(A, it, n);
  B.items.push({ id: it.id, hot, n, x, y, r: it.r || 0 });
  if (B.key === "bag") bagOwn(it.id, hot, n);
  return true;
}
// it is in the bag already; now it is yours too
function bagOwn(id, hot, n) {
  const D = gearData(), r = D.have.find(q => q.id === id && (q.hot || "") === hot); // prettier-ignore
  r ? (r.n += n) : D.have.push({ id, n, hot });
}
// out of your bag, onto the deck before you
function bagDrop(G, it, n = it.n) {
  if (G.key === "box") return;
  const a = BODY.yaw;
  for (let i = 0; i < n; i++) {
    const at = [BODY.x + Math.cos(a + (i - n / 2) * 0.25) * 0.5, BODY.y + 0.9, BODY.z + Math.sin(a + (i - n / 2) * 0.25) * 0.5], L = gearLeave(it.id, at, a + i, "", it.hot || ""); // prettier-ignore
    if (L) gearFling(L, at, [Math.cos(a) * 0.5, 0.2, Math.sin(a) * 0.5]);
  }
  bagTakeOut(G, it, n);
  sfx("cloth", null, 0.6);
  bagSync();
}
// everything out of the box that fits
function bagAll() {
  const B = bagGrid("box"), G = bagGrid("bag"); // prettier-ignore
  if (!B || !bagMay(B)) return;
  let went = 0, left = 0; // prettier-ignore
  if (BAG.box.cells) ((QUEST.cells += BAG.box.cells), (QUEST.showCells = 4), (BAG.box.cells = 0), sfx("cell", null, 0.6), went++);
  for (const it of [...B.items]) {
    const n = it.n, rest = bagPut(G, it.id, BAG.box.owner || it.hot || "", n); // prettier-ignore
    if (n > rest) (bagOwn(it.id, BAG.box.owner || it.hot || "", n - rest), bagTakeOut(B, it, n - rest), went++);
    left += rest;
  }
  if (went) sfx("cloth", null, 0.8);
  if (left) hudTell("Your bag is full. The rest stays.");
  else if (HUD.menu === "items") playGo();
}

// ---------- what can be done with a thing where it lies ----------
// [[words, fn, key]]: the first is E, the second F
function bagActs(G, it) {
  if (!it) return [];
  const T = THINGS[it.id], again = f => () => (f(), bagSync(), bagDraw()), acts = [], one = "bag"; // prettier-ignore
  if (BAG.box) {
    if (G.key === "box")
      acts.push([
        it.n > 1 ? `Take all ${it.n}` : "Take it",
        again(() => bagMove(G, it, bagGrid(one)) && sfx("pickup", null, 0.5)),
      ]);
    else acts.push(["Put it in", again(() => bagMove(G, it, bagGrid("box")) && sfx("cloth", null, 0.6))]);
    if (it.n > 1)
      acts.push([
        G.key === "box" ? "Take one" : "Put one in",
        again(() => bagMove(G, it, bagGrid(G.key === "box" ? one : "box"), undefined, undefined, 1)),
        "F",
      ]);
  } else if (G.key === "hand") {
    acts.push(["Go on", () => playGo()]);
    if (!T.big || T.arm)
      acts.push(["Put it away", again(() => (bagRoom(it.id, it.hot) ? gearPocket(true) : hudTell("No room in your bag"))), "F"]);
  } else if (G.slot)
    acts.push([
      "Take it off",
      again(() => (bagRoom(it.id) ? (gearWearOff(it.id), gearGive(it.id, 1, { quiet: true })) : hudTell("No room in your bag"))),
    ]);
  else {
    const hold = () => gearShow(it.id, it.hot || "") && playGo();
    if (T.slot) acts.push(["Put it on", again(() => gearWearOn(it.id))]);
    else for (const u of gearUses(it.id)) acts.push([u.say, () => (gearShow(it.id, it.hot || "") && playGo(), (GEAR.next = u))]);
    acts.push(["Hold it", hold]);
    acts.forEach((a, i) => (a[2] = i === 1 ? "F" : ""));
  }
  if (acts[0]) acts[0][2] = "E";
  if (!G.slot && it.x >= 0) {
    if (it.n > 1) acts.push(["Split", again(() => bagSplit(G, it)), "G"]);
    if (bagW(it) !== bagH(it)) acts.push(["Turn", again(() => bagTurn(G, it)), "R"]);
  }
  if (G.key !== "box") acts.push([it.n > 1 ? "Drop one" : "Drop", again(() => bagDrop(G, it, 1)), "X"]);
  return acts;
}
// half of a pile goes to a place of its own
function bagSplit(G, it) {
  const n = Math.floor(it.n / 2), at = bagFree(G, { ...it, n }); // prettier-ignore
  if (!n || !at) return hudTell("No room to split it");
  it.n -= n;
  G.items.push({ ...it, n, x: at[0], y: at[1], r: at[2] });
}
// a quarter turn where it lies, shoved along when it would stick out
function bagTurn(G, it) {
  it.r = it.r ? 0 : 1;
  for (const [dx, dy] of [
    [0, 0],
    [-1, 0],
    [0, -1],
    [-2, 0],
    [0, -2],
    [-3, 0],
    [0, -3],
    [-4, 0],
    [0, -4],
  ]) {
    // prettier-ignore
    const hit = bagIn(G, it, it.x + dx, it.y + dy);
    if (hit && !hit.length) return ((it.x += dx), (it.y += dy), sfx("switch", null, 0.25));
  }
  const at = bagFree(G, it);
  if (at && at[2] === it.r) return void ([it.x, it.y] = at);
  it.r = it.r ? 0 : 1;
  hudTell("No room to turn it");
}

// ---------- pictures ----------
// a thing as it lies in the bag, w by h pixels, once for each size
function bagPic(id, r, c) {
  const S = bagShape(id), key = id + r + c + UI.look; // prettier-ignore
  if (BAG.pics[key]) return BAG.pics[key];
  const out = document.createElement("canvas"), k = Math.min(2, window.devicePixelRatio || 1), { cut, w: bw, h: bh } = bagBig(id); // prettier-ignore
  const w = S.w * c * k, h = S.h * c * k, s = Math.min((w * 0.8) / bw, (h * 0.8) / bh); // prettier-ignore
  out.width = r ? h : w;
  out.height = r ? w : h;
  const g = out.getContext("2d");
  g.imageSmoothingQuality = "high";
  g.translate(out.width / 2, out.height / 2);
  if (r) g.rotate(-Math.PI / 2);
  g.drawImage(cut, 0, 0, bw, bh, (-bw * s) / 2, (-bh * s) / 2, bw * s, bh * s);
  return (BAG.pics[key] = out.toDataURL());
}
// the same for a page: a picture that is there, or an empty place that is filled in one of the next frames (bagFill), so the bag opens at once
const bagSrc = (id, r, c) =>
  BAG.bigs[id + UI.look] ? `src="${bagPic(id, r, c)}"` : `src="data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=" data-pic="${id},${r},${c}"`;
// fill in one of the places; true if there was one
function bagFill() {
  const e = BAG.on && BAG.el && BAG.el.querySelector("img[data-pic]");
  if (!e) return false;
  const [id, r, c] = e.dataset.pic.split(",");
  e.src = bagPic(id, +r, +c);
  e.removeAttribute("data-pic");
  return true;
}
// the thing drawn large, cut out: the slow part of its picture, made once (what you have already, behind the first menu: 68)
function bagBig(id) {
  const key = id + UI.look, old = BAG.bigs[key], S = bagShape(id); // prettier-ignore
  if (old) return old;
  const big = document.createElement("canvas");
  big.width = big.height = 256;
  uiTurn(big, uiModel(THINGS[id].make), S.stand ? 0.5 : S.side ? Math.PI / 2 : 0.0001, S.stand ? 0.28 : 1.12);
  const W = big.width, d = big.getContext("2d").getImageData(0, 0, W, big.height).data; // prettier-ignore
  let x0 = W, y0 = W, x1 = 0, y1 = 0; // prettier-ignore
  for (let y = 0; y < big.height; y += 2)
    for (let x = 0; x < W; x += 2)
      if (d[(y * W + x) * 4 + 3] > 40)
        ((x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y)));
  const w = x1 - x0 + 2, h = y1 - y0 + 2, cut = document.createElement("canvas"); // prettier-ignore
  ((cut.width = w), (cut.height = h));
  cut.getContext("2d").drawImage(big, x0, y0, w, h, 0, 0, w, h);
  return (BAG.bigs[key] = { cut, w, h });
}

// ---------- the screen ----------
function bagMake() {
  const e = (BAG.el = uiMake("section", "", null));
  e.id = "bag";
  $("start").prepend(e);
  e.innerHTML = `<div class="left"></div><div class="mid"></div><aside><canvas class="view" width="320" height="320"></canvas><div class="words"></div><div class="acts"></div></aside><div class="keys"></div>`;
  BAG.view = e.querySelector(".view");
  e.addEventListener("pointerdown", bagDown);
  e.addEventListener("pointermove", bagOver);
  e.addEventListener("contextmenu", ev => ev.preventDefault());
  e.addEventListener("dblclick", ev => ev.target.closest(".it") && bagAct(0));
  e.addEventListener("click", ev => {
    const b = ev.target.closest("button[data-a]"), t = ev.target.closest("button[data-do]"); // prettier-ignore
    if (b) bagAct(+b.dataset.a);
    if (t) bagDo(t.dataset.do);
  });
  BAG.view.addEventListener("pointerdown", ev => ((BAG.turning = ev.clientX), BAG.view.setPointerCapture(ev.pointerId)));
  BAG.view.addEventListener(
    "pointermove",
    ev => BAG.turning !== null && ev.buttons && ((BAG.spin -= (ev.clientX - BAG.turning) * 0.012), (BAG.turning = ev.clientX)),
  );
  addEventListener("pointermove", bagDrag);
  addEventListener("pointerup", bagUp);
  addEventListener("pointercancel", () => ((BAG.drag = null), bagDraw()));
  addEventListener("resize", () => BAG.on && ((BAG.sig = ""), bagDraw()));
}
function bagDo(what) {
  if (what === "sort") {
    const G = bagGrid(BAG.at.g === "box" ? "box" : "bag");
    BAG.held = null;
    (bagSort(G), sfx("cloth", null, 0.7));
  } else if (what === "all") return bagAll();
  else if (what === "cells" && bagMay(bagGrid("box")))
    ((QUEST.cells += BAG.box.cells),
      (QUEST.showCells = 4),
      (BAG.box.cells = 0),
      sfx("cell", null, 0.7),
      hudText(el("mhave"), uiHave()));
  bagDraw();
}
const bagSel = () => {
  const G = bagGrid(BAG.at.g);
  return G ? [G, G.items.find(q => (q.x < 0 ? BAG.at.over === q : bagHits(q, BAG.at.x, BAG.at.y, 1, 1)))] : [null, null];
};
function bagAct(i) {
  if (BAG.held) return bagLay();
  const [G, it] = bagSel(), a = bagActs(G, it)[i]; // prettier-ignore
  if (a) (sfx("switch", null, 0.25), a[1]());
}
function bagKey(k) {
  const [G, it] = bagSel(), i = bagActs(G, it).findIndex(a => a[2] === k); // prettier-ignore
  if (i >= 0) bagAct(i);
}
// by keys or pad: lift it, carry it about, lay it down (or change it for what lies there)
function bagLift() {
  if (BAG.held) return bagLay();
  const [G, it] = bagSel();
  if (!it) return;
  BAG.held = { G: G.key, it, r: it.r, x: it.x, y: it.y };
  if (it.x >= 0) Object.assign(BAG.at, { x: it.x, y: it.y });
  sfx("switch", null, 0.25);
  bagDraw();
}
function bagLay() {
  const h = BAG.held, A = bagGrid(h.G), B = bagGrid(BAG.at.g); // prettier-ignore
  BAG.held = null;
  const ok = B.slot ? bagMove(A, h.it, B) : bagMove(A, h.it, B, BAG.at.x, BAG.at.y);
  if (!ok) ((h.it.r = h.r), (BAG.held = h), hudTell("It doesn't fit there"));
  else sfx("cloth", null, 0.5);
  bagSync();
  bagDraw();
}
// arrows: one square on, over a big thing in one step; out at the side into the grid that stands there
function bagGo(dx, dy) {
  const A = BAG.at, G = bagGrid(A.g), [, it] = bagSel(), side = BAG.box ? "box" : "slots"; // prettier-ignore
  if (G.slot) {
    const i = BAG_SLOTS.findIndex(s => s[0] === A.g);
    if (dy) Object.assign(A, { g: BAG_SLOTS[clamp(i + dy, 0, BAG_SLOTS.length - 1)][0] });
    else if (dx > 0) Object.assign(A, { g: "bag", x: 0, y: clamp(i, 0, bagRows() - 1) });
  } else {
    const w = BAG.held ? bagW(BAG.held.it) : 1, h = BAG.held ? bagH(BAG.held.it) : 1; // prettier-ignore
    let x = A.x + dx, y = A.y + dy; // prettier-ignore
    if (!BAG.held && it && it.x >= 0)
      ((x = dx > 0 ? it.x + bagW(it) : dx < 0 ? it.x - 1 : A.x), (y = dy > 0 ? it.y + bagH(it) : dy < 0 ? it.y - 1 : A.y));
    if (x < 0 && G.key === "bag") {
      if (side === "box") Object.assign(A, { g: "box", x: Math.max(0, BAG.box.w - w), y: clamp(A.y, 0, BAG.box.h - h) });
      else Object.assign(A, { g: BAG_SLOTS[clamp(A.y, 0, BAG_SLOTS.length - 1)][0], x: 0, y: 0 });
    } else if (x + w > G.w && G.key === "box" && dx > 0) Object.assign(A, { g: "bag", x: 0, y: clamp(A.y, 0, bagRows() - h) });
    else Object.assign(A, { x: clamp(x, 0, Math.max(0, G.w - w)), y: clamp(y, 0, Math.max(0, G.h - h)) });
  }
  A.over = null;
  sfx("switch", null, 0.1);
  bagDraw();
}
// ---- by hand: a press chooses it, a pull takes it along ----
// The trays lie back from you, so a square further away is smaller: from the four corners of the floor as they are seen now to a place on it (0 to 1, 0 to 1)
function bagFloor(e, X, Y) {
  const [p, q, r, s] = [...e.querySelectorAll(":scope > u")].map(u => u.getBoundingClientRect()), ax = q.x - r.x, ay = q.y - r.y, bx = s.x - r.x, by = s.y - r.y, sx = p.x - q.x + r.x - s.x, sy = p.y - q.y + r.y - s.y; // prettier-ignore
  const n = ax * by - bx * ay || 1, g = (sx * by - bx * sy) / n, h = (ax * sy - sx * ay) / n; // prettier-ignore
  const a = q.x - p.x + g * q.x - g * X, b = s.x - p.x + h * s.x - h * X, c = q.y - p.y + g * q.y - g * Y, d = s.y - p.y + h * s.y - h * Y, m = a * d - b * c || 1; // prettier-ignore
  return [((X - p.x) * d - b * (Y - p.y)) / m, (a * (Y - p.y) - c * (X - p.x)) / m];
}
function bagSpot(x, y) {
  for (const e of BAG.el.querySelectorAll("[data-g]")) {
    const b = e.getBoundingClientRect(), near = 14; // prettier-ignore
    if (e.classList.contains("grid")) {
      const G = bagGrid(e.dataset.g), [u, v] = bagFloor(e, x, y), w = 0.3; // prettier-ignore
      if (u * G.w > -w && u * G.w < G.w + w && v * G.h > -w && v * G.h < G.h + w)
        return { g: e.dataset.g, x: u * G.w, y: v * G.h };
    } else if (x > b.left - near && x < b.right + near && y > b.top - near && y < b.bottom + near)
      return { g: e.dataset.g, x: (x - b.left) / BAG.c, y: (y - b.top) / BAG.c };
  }
  return null;
}
const bagFind = e => {
  const G = bagGrid(e.closest("[data-g]") ? e.closest("[data-g]").dataset.g : "bag");
  return [G, G && G.items[+e.dataset.i]];
};
const bagPoint = (G, it) =>
  Object.assign(BAG.at, { g: G.key, x: Math.max(0, it.x), y: Math.max(0, it.y), over: it.x < 0 ? it : null });
function bagDown(e) {
  if (e.target.closest("button[data-a], button[data-do], .view")) return;
  if (e.button === 2 && BAG.drag) return bagTurnHeld();
  const s = bagSpot(e.clientX, e.clientY), t = e.target.closest(".it"); // prettier-ignore
  if (BAG.held && s) return (Object.assign(BAG.at, { g: s.g, x: Math.floor(s.x), y: Math.floor(s.y) }), bagLay());
  if (!t)
    return void (
      s &&
      (Object.assign(BAG.at, { g: s.g, x: clamp(Math.floor(s.x), 0, 99), y: clamp(Math.floor(s.y), 0, 99), over: null }),
      bagDraw())
    );
  e.preventDefault();
  const [G, it] = bagFind(t);
  if (!it) return;
  bagPoint(G, it);
  const b = t.getBoundingClientRect(), in_ = s && !G.slot && it.x >= 0; // prettier-ignore
  BAG.drag = { G: G.key, it, r: it.r, x0: e.clientX, y0: e.clientY, fx: in_ ? clamp((s.x - it.x) / bagW(it), 0, 1) : (e.clientX - b.left) / b.width, fy: in_ ? clamp((s.y - it.y) / bagH(it), 0, 1) : (e.clientY - b.top) / b.height, on: false, id: e.pointerId, all: !(e.button === 2 || e.ctrlKey) }; // prettier-ignore
  sfx("switch", null, 0.15);
  bagDraw();
}
function bagOver(e) {
  // (the mouse passing over a thing shows what it is)
  if (e.pointerType === "touch" || BAG.drag || BAG.held || !BAG.on) return;
  const t = e.target.closest(".it");
  if (!t || t.classList.contains("on")) return;
  const [G, it] = bagFind(t);
  if (it) (bagPoint(G, it), bagDraw());
}
function bagTurnHeld() {
  const h = BAG.drag || BAG.held;
  h.it.r = h.it.r ? 0 : 1;
  if (BAG.drag) [h.fx, h.fy] = [h.fy, h.fx];
  sfx("switch", null, 0.25);
  if (BAG.held) return (bagGo(0, 0), 0);
  h.ghost && (h.ghost.remove(), (h.ghost = null));
  bagDrag({ pointerId: h.id, clientX: h.x, clientY: h.y });
}
function bagDrag(e) {
  const d = BAG.drag;
  if (!d || e.pointerId !== d.id) return;
  d.x = e.clientX;
  d.y = e.clientY;
  if (!d.on && Math.hypot(d.x - d.x0, d.y - d.y0) < 6) return;
  d.t0 ||= performance.now();
  if (!d.on) ((d.on = true), bagDraw());
  const S = bagShape(d.it.id), w = bagW(d.it), h = bagH(d.it), c = BAG.c; // prettier-ignore
  if (!d.ghost) {
    d.ghost = uiMake("div", "ghost", BAG.el, `<img src="${bagPic(d.it.id, d.it.r, c)}">`);
    d.ghost.style.cssText = `width:${w * c}px;height:${h * c}px`;
  }
  const left = d.x - d.fx * w * c, top = d.y - d.fy * h * c; // prettier-ignore
  d.ghost.style.transform = `translate(${left}px, ${top}px) scale(1.06)`;
  const s = bagSpot(d.x, d.y);
  let ok = false;
  d.to = null;
  if (s) {
    const B = bagGrid(s.g);
    if (B.slot) ((ok = B.key !== d.G && bagTakes(B, d.it) && !(B.items.length && B.key === "hand")), (d.to = { g: s.g }));
    else {
      const x = clamp(Math.round(s.x - d.fx * w), 0, Math.max(0, B.w - w)), y = clamp(Math.round(s.y - d.fy * h), 0, Math.max(0, B.h - h)), hit = bagIn(B, d.it, x, y); // prettier-ignore
      ok = !!hit && bagTakes(B, d.it) && (!hit.length || (hit.length === 1 && bagSame(hit[0], d.it) && hit[0].n < S.stack));
      d.to = { g: s.g, x, y, w, h };
    }
  }
  d.ok = ok;
  bagMark(d.to, ok);
  d.ghost.classList.toggle("out", !s && d.G !== "box");
}
// the squares it would lie on
function bagMark(to, ok) {
  BAG.mark ||= uiMake("i", "mark", null);
  const G = to && BAG.el.querySelector(`[data-g="${to.g}"]`), c = BAG.c; // prettier-ignore
  if (!G || to.x === undefined) BAG.mark.remove();
  else {
    if (BAG.mark.parentNode !== G) G.append(BAG.mark);
    BAG.mark.className = "mark" + (ok ? "" : " no");
    BAG.mark.style.cssText = `left:${to.x * c}px;top:${to.y * c}px;width:${to.w * c}px;height:${to.h * c}px`;
  }
  for (const e of BAG.el.querySelectorAll(".slot")) e.classList.toggle("to", !!to && ok && to.g === e.dataset.g);
}
function bagUp(e) {
  const d = BAG.drag;
  if (!d || e.pointerId !== d.id) return;
  BAG.drag = null;
  if (BAG.mark) BAG.mark.remove();
  if (d.ghost) d.ghost.remove();
  if (!d.on) return bagDraw();
  const A = bagGrid(d.G), half = d.all ? d.it.n : Math.ceil(d.it.n / 2); // prettier-ignore
  let ok = false;
  if (d.to) ok = d.ok && bagMove(A, d.it, bagGrid(d.to.g), d.to.x, d.to.y, half);
  // (out of the bag is out of your hands: only when you really carried it there, not when a click slipped)
  else if (d.G !== "box" && performance.now() - d.t0 > 180) ok = (bagDrop(A, d.it), true);
  if (!ok) ((d.it.r = d.r), sfx("switch", null, 0.15));
  else
    (d.to && sfx("cloth", null, 0.5), d.to && Object.assign(BAG.at, { g: d.to.g, x: d.to.x || 0, y: d.to.y || 0, over: null }));
  bagSync();
  bagDraw();
}
// ---- drawn again when something changed ----
const bagThing = (G, it, i, on) => {
  const c = BAG.c, out = it.x < 0, pos = G.slot || out ? "" : `left:${it.x * c}px;top:${it.y * c}px;`, w = out || G.slot ? 1 : bagW(it), h = out || G.slot ? 1 : bagH(it), hide = (BAG.drag && BAG.drag.on && BAG.drag.it === it) || (BAG.held && BAG.held.it === it); // prettier-ignore
  return `<div class="it${on ? " on" : ""}${hide ? " gone" : ""}${it.hot ? " hot" : ""}" data-i="${i}" style="${pos}width:${w * c}px;height:${h * c}px"><img draggable="false" alt="" ${bagSrc(it.id, G.slot || out ? 0 : it.r || 0, c)}>${it.n > 1 ? `<b>${it.n}</b>` : ""}</div>`;
};
const BAG_LIE = 0.82; // (how high a tray that lies back is on the screen)
function bagGridHtml(G, sel) {
  const c = BAG.c, h = BAG.held, A = BAG.at; // prettier-ignore
  let more = "";
  if (h && A.g === G.key) {
    const w = bagW(h.it), k = bagH(h.it), hit = bagIn(G, h.it, A.x, A.y), ok = hit && (!hit.length || (hit.length === 1 && bagSame(hit[0], h.it))); // prettier-ignore
    more = `<div class="it carry${ok ? "" : " no"}" style="left:${A.x * c}px;top:${A.y * c}px;width:${w * c}px;height:${k * c}px"><img alt="" src="${bagPic(h.it.id, h.it.r || 0, c)}"></div>`;
  } else if (A.g === G.key && !sel && PLAYWITH.now !== "touch")
    more = `<i class="cur" style="left:${A.x * c}px;top:${A.y * c}px;width:${c}px;height:${c}px"></i>`;
  // a tray that lies back from you: its floor with the things on it, its sides, and (u) its corners, to find a finger's place on it
  return `<div class="tray" style="width:${G.w * c}px;height:${G.h * c * BAG_LIE}px"><div class="grid" data-g="${G.key}" style="width:${G.w * c}px;height:${G.h * c}px;--c:${c}px"><u></u><u></u><u></u><u></u><s></s><s></s><s></s><s></s><s></s>${G.items.map((q, i) => (q.x < 0 ? "" : bagThing(G, q, i, q === sel))).join("")}${more}</div></div>`;
}
function bagDraw() {
  if (!BAG.on) return;
  const e = BAG.el, W = innerWidth, H = innerHeight, tall = W < H, low = H <= 500, B = bagGrid("box"), G = bagGrid("bag"), side = B ? B.w : 2.2; // prettier-ignore
  // as large as fits: both grids side by side (on a phone held upright: one under the other)
  const m = parseFloat(getComputedStyle(e).paddingLeft) || 40, wide = tall ? W - 2 * m : (W - 2 * m) * (low ? 0.68 : 0.7) - 40; // prettier-ignore
  BAG.c = Math.floor(
    clamp(
      tall
        ? Math.min(wide / 9, (H * 0.5) / (G.h * BAG_LIE + (B ? B.h * BAG_LIE + 3.4 : 1.9)))
        : Math.min(wide / (G.w + side), B ? 99 : (W - 2 * m - 448) / (G.w + 1), (H - (low ? 128 : 270)) / (Math.max(G.h, B ? B.h : 5) * BAG_LIE + (B ? 1.62 : 0.45))),
      22,
      78,
    ),
  );
  let [g, sel] = bagSel();
  const c = BAG.c, over = G.items.filter(q => q.x < 0), used = bagUsed(G), all = G.w * G.h, touch = PLAYWITH.now === "touch"; // prettier-ignore
  e.classList.toggle("box", !!B);
  e.style.setProperty("--c", c + "px");
  const head = (name, right) => `<header><h2>${name}</h2>${right}</header>`;
  hudText(
    e.children[0],
    B
      ? head(uiEsc(BAG.box.name), BAG.box.owner ? `<em class="own">Not yours</em>` : "") +
          bagGridHtml(B, g === undefined ? null : g && g.key === "box" ? sel : null) +
          `<footer>${BAG.box.cells ? `<button data-do="cells" class="cells"><i></i><b>${BAG.box.cells}</b> ${BAG.box.cells === 1 ? "cell" : "cells"}</button>` : ""}<button data-do="all"${B.items.length || BAG.box.cells ? "" : " disabled"}>${touch ? "" : "<b>Q</b>"}Take everything</button></footer>`
      : `<div class="slots">${BAG_SLOTS.map(([k, name]) => { const S = bagGrid(k), it = S.items[0]; return `<div class="slot${BAG.at.g === k ? " on" : ""}" data-g="${k}"><div class="well">${it ? bagThing(S, it, 0, BAG.at.g === k) : ""}</div><span>${name}<small>${it ? THINGS[it.id].name : "Nothing"}</small></span></div>`; }).join("")}</div>`, // prettier-ignore
  );
  hudText(
    e.children[1],
    head("Your bag", `<em><b>${used}</b> of ${all}</em>`) +
      `<div class="fill" style="--v:${used / all}"></div>` +
      bagGridHtml(G, g && g.key === "bag" && sel && sel.x >= 0 ? sel : null) +
      (over.length
        ? `<div class="over"><em>No room for these. You can't run with them.</em><div>${over.map(q => bagThing(G, q, G.items.indexOf(q), q === sel)).join("")}</div></div>`
        : "") +
      `<footer><button data-do="sort">${touch ? "" : "<b>C</b>"}Sort</button>${QUEST.on ? `<span>Key to Berth 31</span>` : ""}</footer>`,
  );
  // the thing you look at
  const it = BAG.held ? BAG.held.it : sel, T = it && THINGS[it.id]; // prettier-ignore
  if (BAG.seen !== (it && it.id)) {
    BAG.seen = it && it.id;
    BAG.model = T && uiModel(T.make);
    BAG.spin = 0;
    BAG.t0 = performance.now();
    e.children[2].classList.remove("swap");
    void e.offsetWidth;
    e.children[2].classList.add("swap");
  }
  e.children[2].classList.toggle("none", !T);
  const S = T && bagShape(it.id), box = BAG.box && BAG.box.owner && g && g.key === "box"; // prettier-ignore
  hudText(
    e.querySelector(".words"),
    T
      ? `<h2>${T.name}${it.n > 1 ? `<i>${it.n}</i>` : ""}</h2><small>${[it.hot || box ? "Stolen" : GEAR_KINDS[T.kind] || "", T.worth ? `worth ${relicCold(it.id) && !T.arm ? 1 : T.worth}` : "", `${S.w} by ${S.h}`].filter(Boolean).join(" &middot; ")}</small><p>${T.say}${T.kind === "relic" && !T.arm && !fact("skills.relic." + it.id) ? " Used up, it is cold, and nobody pays for it." : ""}</p>${T.rows ? `<p class="more">${T.rows === 1 ? "One more row" : T.rows + " more rows"} in your bag while you wear it.</p>` : ""}`
      : `<p class="none">${G.items.length ? "Choose a thing to see it." : "Your bag is empty."}</p>`,
  );
  const acts = BAG.held
    ? [
        ["Lay it down", null, "E"],
        ["Turn", null, "R"],
      ]
    : bagActs(g, sel);
  hudText(
    e.querySelector(".acts"),
    acts
      .map(
        (a, i) =>
          `<button data-a="${i}"${i ? "" : ' class="main"'}>${!touch && a[2] && PLAYWITH.now !== "pad" ? `<b>${a[2]}</b>` : ""}${a[0]}</button>`,
      )
      .join(""),
  );
  const pad = PLAYWITH.now === "pad", K = pad ? [padName("Y"), padName("B"), `${padName("LB")} ${padName("RB")}`] : ["Space", "Esc", "Tab"]; // prettier-ignore
  hudText(
    e.querySelector(".keys"),
    touch
      ? ""
      : `<span><b>${K[0]}</b>${BAG.held ? "Lay it down" : "Move it"}</span>${pad ? "" : "<span><b>Mouse</b>Drag, right button turns</span>"}${BAG.box ? "" : `<span><b>${K[2]}</b>Next page</span>`}<span><b>${K[1]}</b>${BAG.box ? "Close it" : "Back"}</span>`,
  );
}
function bagShow() {
  if (!BAG.el) bagMake();
  bagSync();
  Object.assign(BAG, { on: true, held: null, drag: null, seen: null });
  if (bagGrid(BAG.at.g) === null || !bagSel()[1]) {
    const G = bagGrid(BAG.box ? "box" : "bag"), it = G.items.find(q => q.x >= 0); // prettier-ignore
    Object.assign(BAG.at, { g: G.key, x: it ? it.x : 0, y: it ? it.y : 0, over: null });
  }
  $("start").classList.add("bagged");
  BAG.el.hidden = false;
  bagDraw();
  if (BAG.going) return;
  BAG.going = true;
  const go = now => {
    if (!BAG.on) return void (BAG.going = false);
    requestAnimationFrame(go);
    if (BAG.model) uiTurn(BAG.view, BAG.model, 0.6 + (now - (BAG.t0 || 0)) / 4200 + BAG.spin, 0.56);
  };
  requestAnimationFrame(go);
}
function bagHide() {
  if (!BAG.on) return;
  BAG.on = false;
  BAG.held = BAG.drag = null;
  BAG.el.hidden = true;
  $("start").classList.remove("bagged");
}
// what presses on the page `items` do here
MENUS.items = () => [["", ""], [["", () => bagAct(0)]], ""];
MENUS.items.back = () => playGo();
addEventListener("DOMContentLoaded", () => {
  const open = menuOpen, shut = menuShut, turn = menuTurn, side = menuSide, pick = menuPick; // prettier-ignore
  menuOpen = (id, keep) => {
    if (id !== "items") (bagHide(), (BAG.box = null));
    open(id, keep);
    if (id === "items") ((UI.page = null), bagShow());
  };
  menuShut = () => (bagHide(), typeof boxShut === "function" && boxShut(), (BAG.box = null), shut());
  menuTurn = d => (BAG.on ? bagGo(0, d) : turn(d));
  menuSide = d => (BAG.on ? bagGo(d, 0) : side(d));
  menuPick = (i, d) => (BAG.on ? bagAct(0) : pick(i, d));
});
// its own keys, before the menu's
addEventListener(
  "keydown",
  e => {
    if (!BAG.on || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const c = e.code, f = { Space: bagLift, KeyF: () => bagKey("F"), KeyG: () => bagKey("G"), KeyX: () => bagKey("X"), KeyR: () => (BAG.drag || BAG.held ? bagTurnHeld() : bagKey("R")), KeyC: () => bagDo("sort"), KeyQ: () => BAG.box && bagAll(), KeyI: () => playGo() }[c]; // prettier-ignore
    if (c === "Escape" && BAG.held)
      return (e.stopImmediatePropagation(), (BAG.held.it.r = BAG.held.r), (BAG.held = null), bagDraw());
    if (c === "Tab" && BAG.box) return (e.preventDefault(), e.stopImmediatePropagation());
    if (!f) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    PLAYWITH.now = "keys";
    f();
  },
  true,
);
// while you play: now and then see whether all still fits. Called by gearTick (38)
function bagTick(dt) {
  if ((BAG.t -= dt) > 0) return;
  BAG.t = 0.5;
  const was = BAG.over;
  bagSync();
  if (BAG.over && !was) hudTell("Your bag is too full. You can't run like this.", 4);
}
