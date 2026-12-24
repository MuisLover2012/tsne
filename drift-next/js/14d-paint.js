// ===== look 4: Hull paint. Slabs of flat paint, stencilled words, one loud red. How it looks is css/ui4.css =====
// What css alone cannot do: the choice you made stays standing while they answer, and menus with nothing to turn get a painted side of their own
const PAINT = { own: [], mine: null, side: null, sel: -1, thing: null, still: matchMedia("(prefers-reduced-motion: reduce)") };
// how many letters a name has, for the style sheet: long names are painted smaller
const paintFit = (e, name) => e.style.setProperty("--letters", Math.max(4, String(name || "").replace(/<[^>]*>/g, "").length));
// a short hard knock, as if the slab was slammed on
function paintSlam(e, from = "scale(0.86)") {
  if (!PAINT.still.matches && e.animate) e.animate([{ transform: from }, { transform: "scale(1.05)", offset: 0.6 }, { transform: "none" }], { duration: 190, easing: "ease-out" }); // prettier-ignore
}
// the look is chosen: its own elements
function paintOn() {
  PAINT.mine = uiMake("div", "", el("low"));
  PAINT.mine.id = "paintmine";
  PAINT.side = uiMake("div", "", el("mbox"));
  PAINT.side.id = "paintside";
  PAINT.mine.hidden = PAINT.side.hidden = true;
  PAINT.side.onclick = e => ((e = e.target.closest("button")), e && paintSet(+e.dataset.v));
  PAINT.own = [PAINT.mine, PAINT.side];
  if (TALK.on) paintFit(el("said"), TALK.person.name);
  if (HUD.menu) (paintMenu(), paintMark());
}
// another look is chosen: nothing of this one stays
function paintOff() {
  for (const e of PAINT.own) e.remove();
  PAINT.own = [];
  PAINT.mine = PAINT.side = PAINT.thing = null;
  el("opts").style.removeProperty("--fit");
  for (const id of ["said", "mhead", "mtext"]) el(id).style.removeProperty("--letters");
}
// a line of a talk: theirs goes on the bone slab; yours stays on its red one until they are done
function paintLine(name, text, mine) {
  if (!mine) return void (paintFit(el("said"), name), paintSlam(el("said"), "translateX(-26px)"));
  hudText(PAINT.mine, `<span>${text}</span>`);
  hudShow(PAINT.mine, true);
}
// the choices stand there: yours from before goes
function paintChoices(opts) {
  hudShow(PAINT.mine, false);
  el("opts").classList.toggle("many", opts.length > 7);
  el("opts").scrollTop = 0;
  PAINT.sel = 0;
  paintFill();
}
// with large words the choices are painted a little smaller, until all of them stand on the screen at once
function paintFill() {
  const e = el("opts");
  let k = 1;
  e.style.setProperty("--fit", k);
  if (el("hud").classList.contains("cards")) return;
  while (e.scrollHeight > e.clientHeight + 2 && k > 0.62) e.style.setProperty("--fit", (k = +(k - 0.06).toFixed(2)));
}
// a menu is drawn: its title as big as it fits
function paintMenu() {
  paintFit(el("mhead"), el("mhead").firstChild ? el("mhead").firstChild.textContent : "");
}
// another row is chosen: its name huge, and for a menu without things a painted side: all ways a setting can be, or a way's skills
function paintMark() {
  if (!PAINT.side) return;
  const html = UI.page || TREE.on ? "" : paintSide();
  hudShow(PAINT.side, !!html);
  hudText(PAINT.side, html);
  const r = UI.page && UI.page.now[HUD.sel];
  if (r) paintFit(el("mtext"), r.name);
  const now = HUD.menu + HUD.sel;
  if (PAINT.thing === now) return;
  PAINT.thing = now;
  paintSlam(html ? PAINT.side : el("mthing"));
}
// the painted side of settings and skills, in words
function paintSide() {
  const i = HUD.sel;
  if (HUD.menu === "set" && SETTINGS[i]) {
    const [name, key, all] = SETTINGS[i];
    return `${paintName(name)}<div class="ways">${all.map(([w, v], j) => `<button data-v="${j}" class="${SET[key] === v ? "on" : ""}">${w}</button>`).join("")}</div>`;
  }
  const w = HUD.menu === "skills" && Object.keys(WAYS)[i];
  if (w) return `${paintName(WAYS[w].name)}<div class="ways">${WAYS[w].skills.map(k => `<div class="${skill(k.id) ? "on" : ""}">${k.name}</div>`).join("")}</div><p>Counts here: ${WAYS[w].deed}.</p>`; // prettier-ignore
  const k = HUD.menu === "way" && WAYS[SKILLED.way].skills[i];
  return k ? `${paintName(k.name)}<p>${k.say}</p>` : "";
}
const paintName = n => `<h2 style="--letters:${Math.max(4, n.length)}">${n}</h2>`;
// a way of a setting is pressed: that one, at once
function paintSet(j) {
  const s = HUD.menu === "set" && SETTINGS[HUD.sel];
  if (!s || !s[2][j]) return;
  sfx("switch", null, 0.25);
  SET[s[1]] = s[2][j][1];
  settingsApply();
  saveSettings();
  menuOpen("set", 1);
}
// every frame of a talk: the chosen slab is in sight when there are more than fit
function paintTick() {
  if (!TALK.ready || PAINT.sel === HUD.sel) return;
  PAINT.sel = HUD.sel;
  const b = el("opts").children[HUD.sel];
  if (b && b.scrollIntoView) b.scrollIntoView({ block: "nearest" });
}
// ---------- the shop: his price and yours are two slabs that close in on each other; his patience is a painted plate that breaks ----------
const paintTouch = () => PLAYWITH.now === "touch";
// a number that is the same each time for the same seed: 0 to 1
const paintRough = n => ((Math.sin(n * 127.1) * 43758.5453) % 1 + 1) % 1; // prettier-ignore
// the ragged line between two pieces of a plate: piece `i` of `n`, from top to bottom, in percent
const paintCrack = (i, n) =>
  [0, 22, 41, 68, 100].map(
    (y, k) => `${i <= 0 ? 0 : i >= n ? 100 : ((i / n + (paintRough(i * 7 + k) - 0.5) * (0.6 / n)) * 100).toFixed(1)}% ${y}%`,
  );
// the plate in `n` pieces, each cut out of the same painted words
const paintPlate = n => {
  let out = `<div class="under">Patience</div>`;
  for (let i = 0; i < n; i++)
    out += `<div class="bit" style="--turn:${i % 2 ? 24 : -31}deg;clip-path:polygon(${[...paintCrack(i, n), ...paintCrack(i + 1, n).reverse()].join()})">Patience</div>`;
  return out;
};
// is a tag your own past (teal), or something you found out
const paintMine = tag => Object.values(BACKGROUNDS).some(b => b.name === tag);
// all parts of the shop, once; paintShop fills and moves them
function paintShopMake(box, S) {
  const key = k => (paintTouch() ? "" : `<kbd>${k}</kbd>`);
  box.innerHTML = `<div class="pleft"><h2 style="--letters:${Math.max(4, S.name.length)}">${S.name}</h2><p class="mood"></p><div class="plate">${paintPlate(S.full)}</div><div class="goods"></div></div>
<div class="psays"><p></p></div><div class="pwords"></div>
<div class="pband"><div class="pthing"><canvas width="150" height="150"></canvas><div><h3></h3><p></p></div></div>
<div class="pduel"><div class="pslab you" title="Drag to offer more or less"><s>You offer</s><b></b><em></em></div><div class="pslab him"><s>${S.name} wants</s><b></b><em></em></div><div class="apart"></div>
<div class="pdo"><button data-do="offer:-1" class="step" aria-label="Offer less">&minus;</button><button data-do="name" class="name">${key("Enter")}<span></span></button><button data-do="offer:1" class="step" aria-label="Offer more">+</button><button data-do="buy" class="buy">${key("B")}<span></span></button></div></div>
<div class="pside"><div class="have"></div><div class="yours"></div><button data-do="leave" class="leave">${key("Esc")}<span>Leave</span></button></div><div class="psold" hidden></div></div>`;
  const q = s => box.querySelector(s);
  PAINT.shop = { box, mood: q(".mood"), bits: [...box.querySelectorAll(".bit")], plate: q(".plate"), goods: q(".goods"), says: q(".psays p"), words: q(".pwords"), big: q(".pthing canvas"), name: q(".pthing h3"), text: q(".pthing p"), duel: q(".pduel"), you: q(".you"), him: q(".him"), apart: q(".apart"), offer: q(".name span"), buy: q(".buy"), pay: q(".buy span"), have: q(".have"), yours: q(".yours"), sold: q(".psold"), thing: null, ask: 0, all: 0, sel: -1 }; // prettier-ignore
  hudText(PAINT.shop.goods, S.goods.map((g, i) => `<button data-do="pick:${i}" aria-label="${uiEsc(g.name)}"><canvas width="56" height="56"></canvas><b></b><span>${g.name}</span></button>`).join("")); // prettier-ignore
  [...PAINT.shop.goods.children].forEach((b, i) => S.goods[i].thing && uiTurn(b.firstChild, uiModel(S.goods[i].thing), 0.7));
  hudText(PAINT.shop.yours, S.yours.length ? `<s>Put on the counter</s>${S.yours.map((y, i) => `<button data-do="add:${i}" aria-label="${uiEsc(y.name)}"><canvas width="44" height="44"></canvas><span>${y.name}</span><b>+${y.worth}</b></button>`).join("")}` : ""); // prettier-ignore
  [...PAINT.shop.yours.querySelectorAll("canvas")].forEach(
    (c, i) => S.yours[i].thing && uiTurn(c, uiModel(S.yours[i].thing), 0.7),
  );
  paintDrag(box, PAINT.shop.you);
  requestAnimationFrame(paintSpin);
}
// drag your slab toward theirs to offer more; hold - or + to go on
function paintDrag(box, slab) {
  let x = null,
    held = 0;
  const stop = () => ((x = null), clearTimeout(PAINT.hold));
  slab.addEventListener("pointerdown", e => ((x = e.clientX), slab.setPointerCapture(e.pointerId)));
  slab.addEventListener("pointermove", e => {
    const d = x === null ? 0 : Math.trunc((e.clientX - x) / 16);
    if (d) ((x += d * 16), shopOffer1(d));
  });
  box.addEventListener("pointerdown", e => {
    const b = e.target.closest(".step");
    held = 0;
    clearTimeout(PAINT.hold);
    if (!b) return;
    const d = +b.dataset.do.split(":")[1],
      go = () => SHOPPING.on && ((held = 1), shopOffer1(d), (PAINT.hold = setTimeout(go, 90)));
    PAINT.hold = setTimeout(go, 380);
  });
  for (const t of ["pointerup", "pointercancel", "pointerleave"]) (slab.addEventListener(t, stop), box.addEventListener(t, stop));
  box.addEventListener("click", e => held && e.target.closest(".step") && ((held = 0), e.stopPropagation())); // (a hold has done its work: its click is not one more)
}
// the big thing goes on turning while the shop is open
function paintSpin(now) {
  const P = PAINT.shop;
  if (!SHOPPING.on || !P || !P.box.firstChild) return;
  if (P.model && now - (P.t || 0) > 40) ((P.t = now), uiTurn(P.big, P.model, now / 1900, 0.3));
  requestAnimationFrame(paintSpin);
}
// one of your words, as a slab
function paintWord(S, w, i) {
  const used = S.wayUsed[i],
    off = !!w.shut || used || S.over === "enough",
    kind = [w.tag ? (paintMine(w.tag) ? "past" : "known") : "", w.shut ? "shut" : "", used ? "used" : "", off ? "off" : ""].join(
      " ",
    );
  return `<button data-do="way:${i}" class="${kind}"${off ? ' aria-disabled="true"' : ""}><b>${i + 1}</b><div>${w.tag ? `<em class="tag">${w.tag}</em>` : ""}<span>${w.words}</span><small>${w.shut || (used ? "Said" : w.hint)}</small></div>${off ? "" : `<i class="cost">${w.less ? `<u>&minus;${w.less}</u>` : ""}<span aria-label="Costs patience">${"<q></q>".repeat(w.tired || 0)}</span></i>`}</button>`; // prettier-ignore
}
// the shop changed
function paintShop(box, S, what) {
  if (!box.firstChild) paintShopMake(box, S);
  const P = PAINT.shop,
    g = shopGood(),
    added = shopAdded(),
    due = shopDue(),
    all = S.offer + added,
    apart = Math.max(0, g.ask - all),
    can = S.cells >= due,
    laid = S.yours.filter((y, i) => S.added[i]).map(y => y.name);
  box.className = S.over;
  hudText(P.mood, S.over === "enough" ? "Has had enough of you" : S.mood || "");
  P.bits.forEach((b, i) => b.classList.toggle("gone", i >= S.patience));
  P.plate.classList.toggle("thin", S.patience < 3);
  P.plate.setAttribute("aria-label", `Patience: ${Math.max(0, S.patience)} of ${S.full}`);
  [...P.goods.children].forEach((b, i) => {
    b.classList.toggle("on", i === S.sel);
    b.classList.toggle("gone", !!S.goods[i].gone);
    hudText(b.children[1], S.goods[i].gone ? "Sold" : S.goods[i].ask);
  });
  hudText(P.says, S.says);
  hudText(P.words, S.ways.map((w, i) => paintWord(S, w, i)).join(""));
  if (P.thing !== g.thing)
    ((P.thing = g.thing), (P.model = g.thing ? uiModel(g.thing) : null), P.model && uiTurn(P.big, P.model, 0.7, 0.3));
  hudText(P.name, g.name);
  P.name.style.setProperty("--letters", Math.max(4, g.name.length));
  hudText(P.text, g.text || "");
  hudText(P.you.children[1], all);
  hudText(P.you.children[2], laid.length ? `${uiCount(S.offer)} + ${laid.join(" + ")}` : uiCount(S.offer));
  hudText(P.him.children[1], g.ask);
  hudText(P.him.children[2], g.ask < g.first ? `<del>${g.first}</del> at first` : "cells");
  const f = apart ? 0.16 + 0.84 * Math.min(1, apart / (g.first * 0.6)) : 0;
  P.duel.style.setProperty("--gap", f.toFixed(3));
  hudText(P.apart, apart ? `<b>${apart}</b> apart` : "Even");
  hudText(P.offer, `Offer ${all}`);
  hudText(P.pay, can ? `Pay ${due}` : `Pay ${due}<small>You have ${S.cells}</small>`);
  P.buy.classList.toggle("off", !can);
  hudText(P.have, `<i></i>${uiCells(S.cells)}`);
  [...P.yours.querySelectorAll("button")].forEach(
    (b, i) => (b.classList.toggle("on", !!S.added[i]), b.classList.toggle("gone", !!S.yours[i].gone)),
  );
  const sold = !!g.gone;
  hudShow(P.sold, sold);
  if (sold)
    hudText(
      P.sold,
      `<h3>Yours</h3><p>${g.name}${what === "sold" ? (S.paid ? `, for ${uiCount(S.paid)}` : ", for what you laid down") : ""}</p>`,
    );
  paintShopHit(P, what, g, all);
  Object.assign(P, { ask: g.ask, all, sel: S.sel });
}
const uiCount = n => `${n} ${n === 1 ? "cell" : "cells"}`;
// what just changed is hit, hard and short
function paintShopHit(P, what, g, all) {
  if (PAINT.still.matches || what === "size") return;
  const hit = (e, from, ms = 190) =>
    e.animate([{ transform: from }, { transform: "none" }], { duration: ms, easing: "cubic-bezier(.2,1.7,.5,1)" });
  if (P.sel !== SHOPPING.on.sel) (hit(P.big, "scale(.7) rotate(-9deg)"), hit(P.name, "translateX(-40px)"));
  else if (P.ask !== g.ask) hit(P.him.children[1], P.ask > g.ask ? "translateY(-60%) scale(1.3)" : "scale(1.5)", 260);
  if (P.all !== all) hit(P.you.children[1], P.all < all ? "translateY(18%)" : "translateY(-18%)", 120);
  if (what === "way" || what === "enough" || what === "offer") P.says.words !== P.last && hit(P.says, "translateX(-24px)");
  P.last = P.says.words;
  if (what === "sold") (hit(P.sold, "scale(1.5) rotate(5deg)", 260), hit(P.big, "scale(.5)", 260));
  if (what === "no")
    P.duel.animate(
      [0, -9, 8, -5, 0].map(x => ({ transform: `translateX(${x}px)` })),
      { duration: 200 },
    );
}
// ---------- the tree: six stripes of paint, thin and plain at the foot, gigantic at the top. A fork is one slab torn in two ----------
// a sign for each way, cut like a stencil (24 by 24)
const PAINT_SIGNS = {
  runner: "M1 5h8l6 7-6 7H1l6-7zM12 5h5l6 7-6 7h-5l6-7z",
  rammer: "M3 2h18v9H3zM9 12.5h6V23H9z",
  steamer: "M2 17h20v5H2zM4 15V9l3-3-2-4 5 3v4L8 11v4zM13 15v-4l3-3-3-6 7 5v4l-3 2v2z",
  slow: "M10.8 0h2.4v7h-2.4zM10.8 17h2.4v7h-2.4zM0 10.8h7v2.4H0zM17 10.8h7v2.4h-7zM12 8.6l3.4 3.4-3.4 3.4L8.6 12zM3.2 3.2l5-2v2.4L5.6 5.6 3.6 8.2H1.2zM20.8 20.8l-5 2v-2.4l2.6-2 2-2.6h2.4z",
  breacher: "M2 2h9.2v20L2 17zM12.8 2H22v3h-6v4h6v8l-9.2 5z",
  talker: "M1 3h22v5H1zM1 9.5h22V16H11l-6 7v-7H1z",
};
const paintSign = id =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PAINT_SIGNS[id] || "M2 2h20v20H2zM8 8v8h8V8z"}" fill-rule="evenodd"/></svg>`;
// all parts of the tree, once
function paintTreeMake(box, T) {
  const step = (w, s) => `<div class="step s${s}${w.steps[s].length > 1 ? " fork" : ""}${s === w.steps.length - 1 ? " top" : ""}">${w.steps[s].map(k => `<button data-do="look:${k.id}">${s === w.steps.length - 1 ? paintSign(w.id) : ""}<span>${k.name}</span></button>`).join("")}${w.steps[s].length > 1 ? "<i>or</i>" : ""}</div>`; // prettier-ignore
  box.innerHTML = `<div class="twist">${T.ways.map(w => `<button data-do="look:${w.steps[0][0].id}" data-way="${w.id}" aria-label="${w.name}">${paintSign(w.id)}<span>${w.name}</span></button>`).join("")}</div>
<div class="tways">${T.ways.map(w => `<div class="tway" data-way="${w.id}"><div class="stripe"><i></i></div>${w.steps.map((_, s) => step(w, s)).reverse().join("")}<h3>${paintSign(w.id)}<span>${w.name}</span></h3></div>`).join("")}</div>
<div class="tside"><div class="points"><b></b><span></span></div><div class="tsay"></div><button data-do="learn" class="learn">${paintTouch() ? "" : "<kbd>Enter</kbd>"}<span></span></button><p class="why"></p></div>`; // prettier-ignore
}
// why you can or can't learn it, in simple words
function paintWhy(state, f) {
  const other = f.way.steps[f.s].find(k => TREE.got[k.id]);
  return { got: "You know this.", shut: other ? `You took ${other.name}. This one is gone for good.` : "", far: "Learn the one below it first.", poor: "You have no points left. Earn one by doing.", yes: f.way.steps[f.s].length > 1 ? "Take this and the other one is gone for good." : "One point." }[state]; // prettier-ignore
}
// the tree changed
function paintTree(box, T, what) {
  if (!box.firstChild) paintTreeMake(box, T);
  const f = treeFind(T.at),
    state = treeState(T.at),
    side = box.querySelector(".tside");
  for (const b of box.querySelectorAll(".tways button")) {
    const id = b.dataset.do.slice(5);
    b.className = treeState(id) + (id === T.at ? " on" : "");
  }
  T.ways.forEach((w, i) => {
    const e = box.querySelectorAll(".tway")[i],
      high = w.steps.reduce((n, s, k) => (s.some(q => T.got[q.id]) ? k + 1 : n), 0);
    e.style.setProperty("--high", high / w.steps.length);
    e.classList.toggle("on", w === f.way);
    box.querySelectorAll(".twist button")[i].classList.toggle("on", w === f.way);
  });
  hudText(box.querySelector(".points b"), T.points);
  hudText(box.querySelector(".points span"), T.points === 1 ? "thing<br>to learn" : "things<br>to learn");
  hudText(box.querySelector(".tsay"), `${paintSign(f.way.id)}<h2 style="--letters:${Math.max(5, f.skill.name.length)}">${f.skill.name}</h2><p>${f.skill.say}</p><small>${f.way.name}, with ${f.way.gun}</small>`); // prettier-ignore
  const learn = box.querySelector(".learn");
  learn.className = "learn " + state;
  hudText(learn.lastChild, { got: "Yours", shut: "Gone", far: "Not yet", poor: "No points", yes: "Learn" }[state]);
  hudText(box.querySelector(".why"), paintWhy(state, f));
  if (PAINT.still.matches || what === "size") return;
  const hit = (e, from, ms) =>
      e && e.animate([{ transform: from }, { transform: "none" }], { duration: ms, easing: "cubic-bezier(.2,1.7,.5,1)" }),
    b = box.querySelector(".tways button.on");
  if (what === "look") hit(side.querySelector(".tsay"), "translateX(36px)", 170);
  if (what === "learn") (hit(b, "scale(1.7) rotate(-7deg)", 300), hit(learn, "scale(1.25)", 260), hit(box.querySelector(".points b"), "translateY(-50%) scale(1.4)", 260)); // prettier-ignore
  if (what === "no")
    learn.animate(
      [0, -9, 8, -5, 0].map(x => ({ transform: `translateX(${x}px)` })),
      { duration: 200 },
    );
}
UI_LOOKS[4] = {
  cam: { wide: [0.66, 0.3, -0.13], tall: [0.62, 0, -0.3] },
  on: paintOn,
  off: paintOff,
  line: paintLine,
  choices: paintChoices,
  talkOff: () => hudShow(PAINT.mine, false),
  menu: paintMenu,
  mark: paintMark,
  tick: paintTick,
  shop: paintShop,
  tree: paintTree,
};
