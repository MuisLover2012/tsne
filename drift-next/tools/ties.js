// Plays what ties the systems together (js/45-ties.js): weapons in shops and before guards, the first spark, stages, the Echo, skills in the real
// places. NODE_PATH=$(npm root -g) node drift-next/tools/ties.js [--pics DIR]. Exit 1 on a fault
const { chromium } = require("playwright"), path = require("path"); // prettier-ignore
const pics = process.argv.includes("--pics") && process.argv[process.argv.indexOf("--pics") + 1];
function tools() {
  const S = (window.S = t => PLAYTEST.step(t));
  cv.requestPointerLock = null;
  window.begin = (place, at, facts = {}, cells = 60) => {
    if (TRADE.on) tradeShut(true);
    if (TALK.on) ((TALK.done = null), talkShut());
    Object.assign(LAW, { mode: "", place: null, clock: 0, quiet: 0, tell: null, soon: null, men: [], fade: null, thought: null });
    PLAYING = true;
    LEDGER.facts = {};
    skillsRead(null);
    mindsNew();
    Object.assign(QUEST, { on: false, dressed: true, cells, beats: [], step: "free", busy: false, seated: false });
    TIES.first = false;
    for (const k in facts) factSet(k, facts[k]);
    placeStart(place);
    HANDS.wear = "day";
    QUEST.on = true;
    if (at) bodyPlace(...at);
    S(0.6);
  };
  window.know = (...ids) => ids.forEach(k => (SKILLED.got[SKILL_WITH[k] || k] = true));
  window.shelf = id => (tradeOpen(id), S(0.1), TRADE.on ? TRADE.his.map(r => r.thing) : []);
  window.pick = t => {
    for (let i = 0; i < 60 && !(TALK.on && TALK.ready); i++) S(0.2);
    const i = TALK.on ? TALK.opts.findIndex(o => o[0].includes(t)) : -1;
    if (i >= 0) (talkPick(i), S(2.5));
    return i >= 0;
  };
}
const TESTS = {
  "before the gun has done its work nobody sells one"() {
    begin("well", [23.6, -10.8, -1.57], { "story.gunWanted": true, "tamo.asked": true });
    const L = shelf("tamo");
    return [L.includes("tack") && !L.some(t => t.startsWith("arm.")), L];
  },
  "afterwards Tamo and Hesk do; forbidden ones only for who he trusts"() {
    begin("well", [23.6, -10.8, -1.57], { "story.gunShown": true, "heist.gun": "bought" });
    const bad = L => L.some(t => ARM_BANNED.includes((THINGS[t] || {}).arm)), a = shelf("tamo"); // prettier-ignore
    begin("well", [23.6, -10.8, -1.57], { "story.gunShown": true, "heist.gun": "bought", "raid.crate": true });
    const b = shelf("tamo");
    begin("well", [49.2, 19.8, 1.57], { "story.gunShown": true });
    const c = shelf("hesk");
    return [a.some(t => t.startsWith("arm.")) && !bad(a) && bad(b) && c.some(t => t.startsWith("arm.")) && !bad(c), a, b, c];
  },
  "a weapon is bought, and is worth less when sold again"() {
    begin("well", [23.6, -10.8, -1.57], { "story.gunShown": true, "heist.gun": "bought" });
    shelf("tamo");
    const r = TRADE.his.find(r => r.thing.startsWith("arm.") && !r.aside), id = r.thing; // prettier-ignore
    tradePut(r);
    TRADE.on.cells = tradeMost();
    tradeOffer();
    S(6);
    const m = tradeMine("tamo").find(q => q.thing === id);
    return [gearHas(id) === 1 && m && !m.no && m.base < r.full, id, r.full, m && m.base, QUEST.cells];
  },
  "each keeper has one gun of their own: put aside for some cells, half the price for a favour"() {
    begin("well", [23.6, -10.8, -1.57], { "story.gunShown": true, "heist.gun": "bought" });
    shelf("tamo");
    const r = TRADE.his.find(r => r.aside), full = r.full; // prettier-ignore
    QUEST.cells = 20;
    tradePut(r);
    QUEST.cells = 12;
    tradeUses().find(r => r.name === "Pay a part now").go();
    S(6);
    const left = QUEST.cells;
    tradeOpen("tamo", {});
    const then = TRADE.his.find(r => r.aside).full;
    tradeShut(true);
    factSet("raid.crate", true);
    tradeOpen("tamo", {});
    const kind = TRADE.his.find(r => r.aside).full;
    return [left === 0 && then === full - 12 && kind < then / 1.8, full, left, then, kind];
  },
  "three buttons: pay, offer less, use something; after three tries the price stands"() {
    begin("well", [23.6, -10.8, -1.57], { "story.gunShown": true, "heist.gun": "bought", "you.from": "hauler" });
    gearGive("ring", 1, { quiet: true });
    shelf("tamo");
    const D = TRADE.on, r = TRADE.his.find(r => r.full > 15 && !r.aside), names = () => TRADE.strip.map(r => r.name + (r.off ? " (off)" : "")).join(); // prettier-ignore
    tradePut(r);
    tradeDraw();
    const three = names(), from = tradeAsk(), least = dealLeast(D), prices = [from]; // prettier-ignore
    for (let i = 0; i < 3; i++) (tradeTry(dealLeast(D) - 1), prices.push(tradeAsk()));
    tradeDraw();
    const shut = names(), said = TRADE.said; // prettier-ignore
    tradeUses().find(r => /Give: House ring/.test(r.name)).go();
    const ring = tradeAsk();
    tradeUses().find(r => /crates/.test(r.name)).go();
    const help = tradeAsk(), again = tradeUses().some(r => /crates/.test(r.name)); // prettier-ignore
    tradePut(TRADE.mine.find(r => r.on));
    tradeShut(true);
    tradeOpen("tamo", { want: r.thing });
    const back = [TRADE.on.pat, tradeAsk()];
    QUEST.cells = 99;
    tradePay();
    S(6);
    return [
      three === "Pay the price,Offer less,Use something" && prices[3] < from && prices[3] >= least && /Offer less \(off\)/.test(shut) && ring < prices[3] && help < ring && !again && back[0] === 0 && back[1] === prices[3] && gearHas(r.thing) === 1 && QUEST.cells === 99 - prices[3],
      three, prices, least, shut, said, ring, help, again, back, QUEST.cells,
    ]; // prettier-ignore
  },
  "a gun the law took before he saw it can be had again"() {
    begin("well", [23.6, -10.8, -1.57], { "story.gunWanted": true, "tamo.asked": true, "heist.gun": "stolen" });
    const n = shelf("tamo").filter(t => t === "tack").length, r = TRADE.his.find(r => r.thing === "tack") || {}; // (once, and as his own ware: not as an ordinary one beside it)
    return [n === 1 && !!r.gun && r.full === 15 && (gearGive("arm.skip"), storyGun()) === "arm.skip", n, r.full, storyGun()];
  },
  "a gun in the hand: a word, then the stop; what is forbidden stays with them"() {
    begin("well", [25, 0, 0], { "story.gunShown": true });
    (armGive("skip"), armGive("lob"), gearShow("arm.skip"), S(1));
    const p = mindBody("lane1"), said = []; // prettier-ignore
    bodyPlace(p.x + Math.cos(p.yaw) * 3, p.z + Math.sin(p.yaw) * 3, p.yaw + Math.PI);
    for (let i = 0; i < 40 && !TALK.on; i++) (S(0.5), HUD.bubbles.forEach(b => b.person === p && b.t > 0 && said.push(b.text)));
    const n = lawFine(), paid = pick("Pay the"); // prettier-ignore
    return [
      said.some(t => /Put that away/.test(t)) && paid && gearHas("arm.skip") === 1 && !gearHas("arm.lob") && lawHeat() === 0,
      [...new Set(said)],
      n,
      gearHas("arm.lob"),
    ];
  },
  "put away in time, nothing happens"() {
    begin("well", [25, 0, 0], { "story.gunShown": true });
    (armGive("skip"), gearShow("arm.skip"), S(1));
    const p = mindBody("lane1");
    bodyPlace(p.x + Math.cos(p.yaw) * 3, p.z + Math.sin(p.yaw) * 3, p.yaw + Math.PI);
    for (let i = 0; i < 20 && !TIES.open; i++) S(0.3);
    const was = TIES.open;
    gearPocket();
    S(9);
    return [was > 0 && !TALK.on && !lawHeat() && gearHas("arm.skip") === 1 && !gearHeld(), was, lawHeat(), gearHeld()];
  },
  "the first card, about what your past made of you, waits until you are sent for a gun and are in the Well"() {
    const mine = { "skills.mine": { got: ["ram"], free: ["ram"] } };
    begin("berth-row", [14, 7, 1]);
    LEDGER.facts = { ...LEDGER.facts, ...mine };
    QUEST.step = "lift";
    QUEST.t = 0;
    S(9);
    const early = !!GROW.card || fact("ties.card") !== 1;
    begin("well");
    LEDGER.facts = { ...LEDGER.facts, ...mine, "ties.card": 1, "you.from": "hauler" };
    QUEST.step = "gun";
    QUEST.t = 0;
    for (let i = 0; i < 120 && !GROW.card; i++) S(0.1);
    return [
      !early && GROW.card && /Slide into somebody/.test(GROW.el.textContent),
      GROW.el && GROW.el.textContent.slice(0, 60),
      [early, !!GROW.card],
    ];
  },
  "people say something when you have become somebody, once"() {
    begin("well");
    know("airstep", "ram", "peek", "iron");
    const m = mindBody("tess"), n = () => HUD.bubbles.some(b => b.person === m && STAGE_SAYS.well.includes(b.text)); // prettier-ignore
    let got = false;
    for (let a = 0; a < 6 && !got; a++)
      (bodyPlace(m.pos[0] + Math.cos(m.yaw + a) * 1.8, m.pos[2] + Math.sin(m.yaw + a) * 1.8, m.yaw + a + 3.14),
        S(1.2),
        (got = n()));
    return [got && fact("ties.said.well") === 1];
  },
  "a feared one: the guard thinks twice, and steps aside once"() {
    begin("well", [25, 0, 0]);
    know("airstep", "ram", "peek", "iron", "face", "fingers", "silent", "cloud", "through", "hop", "mark");
    (lawKnow("theft", 6), lawMark(1.2));
    const p = mindBody("lane1");
    bodyPlace(p.x + Math.cos(p.yaw) * 3, p.z + Math.sin(p.yaw) * 3, p.yaw + Math.PI);
    for (let i = 0; i < 60 && !TALK.on; i++) S(0.4);
    for (let i = 0; i < 40 && !(TALK.on && TALK.ready); i++) S(0.3);
    const face = /class="face"/.test(el("said").innerHTML), ok = pick("You have heard of me"); // prettier-ignore
    return [ok && face && lawHeat() === 0 && fact("law.feared") === true && LAW.thought === PLACE, ok, face, lawHeat()];
  },
  "Read a face and Never mind that work at the shop screen"() {
    begin("well", [49.2, 19.8, 1.57], { "story.gunShown": true });
    know("face", "again");
    shelf("hesk");
    tradePut(TRADE.his[0]);
    tradeDraw();
    const D = TRADE.on, least = (dealFixed(D) && Object.assign(TRADE.his[0], { full: 20, least: 10 }), dealLeast(D)), sees = [tradeFeel(least), tradeFeel(least - 1)], pat = D.pat; // prettier-ignore
    tradeTry(least - 1);
    const once = D.pat;
    tradeTry(dealLeast(D) - 1);
    return [sees[0] === "yes" && sees[1] !== "yes" && once === pat && D.pat < pat, sees, pat, once, D.pat];
  },
  "Up your sleeve: seen with a hand in a pocket, and nobody has anything to tell"() {
    begin("well", [25, 0, 0]);
    know("sleeve");
    const e = crimeDone("pocket", { of: "tess", seen: true, worth: 2 }), again = crimeDone("pocket", { of: "tess", seen: true, worth: 2 }); // prettier-ignore
    return [!e.length && again.includes("tess"), e, again];
  },
  "the Echo breathes in the dark, says so, and is yours"() {
    begin("raid", [2.05, 1.35, -2.8]);
    const on = [];
    for (let i = 0; i < 8; i++) (S(0.4), on.push(+PLACE.L.echo.on.toFixed(2)));
    const near = fact("arms.echo");
    PLAYTEST.look(1.41, 0.05, 1.15);
    S(0.3);
    usePress();
    S(2);
    return [
      near === 1 &&
        Math.max(...on) - Math.min(...on) > 0.4 &&
        gearHas("arm.echo") &&
        fact("arms.echo") === 2 &&
        PLACE.L.echo.on === 0,
      on,
      GUN.id,
    ];
  },
  "the raid: skills on its real guards"() {
    const out = {}, foe = id => RAID.foes.find(f => f.post.id === id), at = (f, d) => bodyPlace(f.p.x - Math.cos(f.p.yaw) * d, f.p.z - Math.sin(f.p.yaw) * d, f.p.yaw); // prettier-ignore
    const go = (...k) => (begin("raid", [4, 15.5, 0]), know(...k), S(1), foe("round"));
    let f = go("unload");
    (at(f, 1), S(0.1), fightKey("KeyX"), S(0.4));
    out.unload = !!f.empty;
    f = go("gone");
    (at(f, 0.8), S(0.1), fightUse(), S(0.4));
    out.grab = GRAB.f === f;
    (fightUse(), S(3.5));
    out.gone = f.dead && f.p.hidden;
    f = go("enough", "face");
    SKILLED.great = "enough";
    (at(f, 3), foeWake(f, false), S(0.2), fightKey("KeyT"), S(0.6));
    out.enough = GREAT.on === "enough" || !!GREAT.spent[PLACE.id] || GREAT.rest > 0;
    f = go("airstep", "ram", "peek", "iron", "face", "silent", "cloud", "through", "voice", "hop");
    for (const g of FOES.list) if (!["round", "intake", "store"].includes(g.post.id)) foeAway(g);
    FOES.list.filter(g => !g.off).forEach(g => foeWake(g, false));
    for (const id of ["intake", "store"]) foeHurt(foe(id), 99, [1, 0, 0], foe(id).p.chest.p, false, true);
    S(1.6);
    out.yields = !!f.yield;
    return [Object.values(out).every(Boolean), out];
  },
  "the big ship: her weapons lie on her floor, and Enough stops her people"() {
    begin("bigship");
    S(1);
    const low = ARMS.lies
      .filter(e => PLACE.movers.includes(e.m))
      .map(e => [e.id, +(useRay([e.m.at[0], e.m.at[1] + 0.6, e.m.at[2]], [0, -1, 0], 3) - 0.6).toFixed(2)]);
    know("enough");
    SKILLED.great = "enough";
    const f = BIG.foes.find(f => f.post.id === "r2");
    (bodyPlace(f.p.x - 3, f.p.z, 0), foeWake(f, false), S(0.2), fightKey("KeyT"), S(0.6));
    return [
      low.length === 5 &&
        low.every(q => q[1] >= 0 && q[1] < 0.06) &&
        (GREAT.on === "enough" || GREAT.rest > 0) &&
        f.kind === "warden",
      low,
      GREAT.on,
      f.kind,
    ];
  },
  "out in the wreck something lies where you can take it"() {
    begin("adrift");
    tiesTick(1); // (she begins at the helm, where nobody walks: this comes with your first step)
    const e = ARMS.lies.find(e => PLACE.movers.includes(e.m));
    return [!!e && PLACE.uses.some(u => u.say && /Limpet/.test(u.say())), e && e.id, e && roomAt(...e.m.at)?.name];
  },
};
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 1000, height: 560 } });
  let bad = 0, n = 0; // prettier-ignore
  const say = (ok, t, more = "") => (
    ok || bad++,
    console.log((ok ? "ok    " : "FAULT ") + t + (more ? " " + JSON.stringify(more) : ""))
  );
  p.on("pageerror", e => say(false, "page: " + e.message));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  await p.evaluate(tools);
  for (const [name, f] of Object.entries(TESTS)) {
    const r = await p
      .evaluate(`({ ${JSON.stringify(name)}${String(f).slice(String(f).indexOf("("))} })[${JSON.stringify(name)}]()`)
      .catch(e => [false, e.message.split("\n")[0]]);
    say(r[0], name, r.slice(1));
    if (pics)
      (await p.evaluate(() => void PLAYTEST.draw()), await p.screenshot({ path: `${pics}/ties${++n}.png`, timeout: 120000 }));
  }
  await b.close();
  console.log(bad ? bad + " faults" : "all well");
  process.exit(bad ? 1 : 0);
})();
