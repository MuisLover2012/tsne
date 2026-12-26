// What you carry, tried out without a screen: take, put down, throw, lift, steal, be caught, haggle, sell, swap, pay later, save. node drift-next/tools/gear.js [DIR: pictures 1600x900]
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const dir = process.argv[2],
    b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  let bad = 0;
  const say = (ok, what, more = "") => (ok || bad++, console.log((ok ? "ok    " : "FAULT ") + what, more === "" ? "" : JSON.stringify(more))),
    shot = async (n, f) => dir && (await p.evaluate(f || (() => void PLAYTEST.draw())), await p.screenshot({ path: `${dir}/${n}.png`, timeout: 120000 }));
  p.on("pageerror", e => say(false, "page: " + e.message));
  p.on("console", m => m.type() === "error" && say(false, m.text().slice(0, 400)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  // helpers in the page
  await p.evaluate(() => {
    window.S = t => PLAYTEST.step(t);
    // (his shop as on any other day: the first time you come in is tried by tools/heist.js)
    const part = playPart;
    playPart = (...a) => {
      const r = part(...a);
      factSet("tamo.shown", true);
      return r;
    };
    window.pick = t => {
      for (let i = 0; i < 60 && !(TALK.on && TALK.ready); i++) S(0.2);
      if (!TALK.on) return "no talk";
      const i = TALK.opts.findIndex(o => new RegExp(t).test(o[0])),
        all = TALK.node.say.join(" ") + " => " + TALK.opts.map(o => o[0]).join(" | ");
      if (i < 0) return "NOT THERE: " + all;
      talkPick(i);
      return all;
    };
    // on the shop screen: offer less until they say yes or have heard enough, put something with it, pay
    cv.requestPointerLock = null; // (a shop opened and shut in one step would leave the pause menu open)
    window.why = () => `${PLAYING ? "playing" : "NOT playing"}, ${ACT ? "hand busy: " + ACT.stage : "hand free"}, ${HUD.menu || "no menu"}`;
    window.deal = (less, o = {}) => {
      if (!TRADE.on) return `no screen (${why()}, ${HEIST.mode}, ${TALK.on ? "in talk: " + TALK.id + " " + (TALK.node ? [].concat(TALK.node.say).join(" ") : "") : "no talk"}, ${USE ? "at something" : "at nothing"}, ${[BODY.x, BODY.z].map(v => v.toFixed(1))})`;
      const from = tradeAsk(), D = TRADE.on;
      if (o.give) tradePut(TRADE.mine.find(r => r.thing === o.give));
      const with_ = tradeAsk();
      let least = dealLeast(D);
      if (o.owe) D.owe = Math.max(0, tradeAsk() - QUEST.cells);
      if (less && least < tradeAsk()) (tradeTry(least - 1), TRADE.after || tradeTry((least = dealLeast(D))));
      if (!TRADE.after) tradePay();
      return { from, with: with_, least, paid: TRADE.last && TRADE.last.cells, said: TRADE.said };
    };
    window.at = (id, up = 0.04) => {
      const L = GEAR.laid.find(l => l.id === id);
      PLAYTEST.look(L.at[0], L.at[1] + up, L.at[2]);
      S(0.05);
      return USE && USE.gear === L;
    };
    window.who = id => {
      const q = mindBody(id);
      PLAYTEST.look(q.pos[0], q.head()[1] - 0.1, q.pos[2]);
      S(0.05);
    };
    playPart("berth-row");
    S(0.3);
    HANDS.wear = "day";
  });
  let r = await p.evaluate(() => {
    const air = GEAR.laid.filter(L => {
      const h = gearRay([L.at[0], L.at[1] + 0.02, L.at[2]], DOWN, 0.1, L.m);
      return !h || Math.abs(h.t - 0.02) > 0.006;
    });
    bodyPlace(13.9, 7.3, 1);
    S(0.3);
    at("water");
    usePress();
    S(1.6);
    return { air: air.map(L => L.id), held: gearHeld() };
  });
  say(!r.air.length, "everything lies on something", r.air);
  say(r.held === "water", "taken off your table", r.held);
  r = await p.evaluate(() => (PLAYTEST.look(14.1, 0.75, 7.85), S(0.2), (window.spot0 = GEAR.spot), usePress(), S(0.36), !!GEAR.spot || !!spot0));
  say(r, "a spot to put it");
  await shot("put-down");
  r = await p.evaluate(() => (S(1), { held: gearHeld(), y: GEAR.laid.find(L => L.id === "water").at[1] }));
  say(!r.held && Math.abs(r.y - 0.74) < 0.01, "it stands on the table", r);
  r = await p.evaluate(() => {
    gearGive("hook");
    gearShow("hook");
    S(0.6);
    BODY.yaw = -1.2;
    BODY.pitch = 0.05;
    gearThrow();
    S(4);
    return { y: GEAR.laid.find(L => L.id === "hook").at[1], air: GEAR.fly.length };
  });
  say(r.y < 0.01 && !r.air, "thrown, it lies on the deck", r);
  r = await p.evaluate(() => {
    const L = GEAR.laid.find(l => l.id === "crate");
    bodyPlace(L.at[0], L.at[2] + 0.95, -Math.PI / 2);
    S(0.2);
    at("crate", 0.15);
    usePress();
    S(2.2);
    const held = gearHeld();
    BODY.pitch = -0.7;
    S(0.1);
    const was = !!GEAR.spot;
    usePress();
    S(1.6);
    return { held, was, now: gearHeld(), y: (GEAR.laid.find(l => l.id === "crate") || { at: [0, -1] }).at[1] };
  });
  say(r.held === "crate" && r.was && !r.now && Math.abs(r.y) < 0.01, "the crate: lifted and set down", r);
  // ---- Hesk ----
  r = await p.evaluate(() => {
    playPart("well");
    S(0.3);
    QUEST.cells = 8;
    HANDS.wear = "day";
    bodyPlace(49.2, 19.8, 1.57);
    S(0.5);
    let n = 0,
      seen = 0;
    for (let i = 0; i < 400; i++) (S(0.05), (seen += gearSeen("hesk")));
    for (let i = 0; i < 900 && !(n === 3 && SHOP.next > 1.6); i++) (S(0.05), (n = gearSeen("hesk") ? 0 : n + 1));
    at("tin");
    usePress(true);
    S(1.6);
    const stole = [gearHas("tin"), gearHot("tin")];
    // (she goes on counting and may look down again: the hand goes out when she does look)
    for (let i = 0; i < 400 && !(gearSeen("hesk") && SCENES.actors.hesk); i++) S(0.05);
    delete SCENES.actors.hesk;
    mindBody("hesk").look_ = "you";
    at("tape");
    usePress(true);
    S(2);
    return { seen: seen / 400, stole, caught: fact("gear.caught.hesk"), mood: mindMood("hesk"), tape: gearHas("tape"), told: el("tell").textContent, back: sceneStart("hesk") };
  });
  say(r.seen > 0.1 && r.seen < 0.8, "she looks at you some of the time", r.seen);
  say(r.stole[0] === 1 && r.stole[1], "stolen while she looks down", r.stole);
  say(r.caught === 1 && r.mood !== "calm", "caught while she looks at you", r);
  r = await p.evaluate(() => (delete MINDS.st.hesk, S(1), at("gloves") || at("fuse"), usePress(), [deal(true), 0, 0, S(6), gearHas("gloves") + gearHas("fuse"), QUEST.cells, !!SCENES.actors.hesk]));
  say(r[4] && r[5] < 9 && r[6], "talked down, and bought", r);
  await shot("counter");
  // ---- Tamo ----
  r = await p.evaluate(() => {
    // (he goes to his kettle now and then: here he stays at his hatch)
    for (let i = 0; i < 300 && HEIST.mode !== "front"; i++) ((HEIST.stay = 0), S(0.2));
    HEIST.next = 1e9;
    gearPocket(true);
    gearGive("ring");
    gearGive("coat", 1, { hot: "hesk" });
    bodyPlace(11.8, -7.75, -1.57, 0);
    S(0.5);
    gearShow("coat");
    S(0.6);
    who("tamo");
    usePress();
    S(1.6);
  });
  await shot("sell");
  r = await p.evaluate(() => {
    const was = QUEST.cells,
      o = [deal(true)];
    S(6);
    return { o, got: QUEST.cells - was, coat: gearHas("coat"), lies: GEAR.laid.some(l => l.id === "coat") };
  });
  say(r.got === 3 && !r.coat && !r.lies, "a stolen coat sold, for a cell more than he said first", r);
  r = await p.evaluate(() => {
    const o = [at("shard"), usePress(), deal(true, { give: "ring" })];
    S(8);
    return { o, held: gearHas("shard") ? "shard" : "", ring: gearHas("ring") };
  });
  say(r.held === "shard" && !r.ring, "a ring for a warm shard", r);
  r = await p.evaluate(() => {
    gearPocket(true);
    QUEST.cells = 1;
    const o = [at("coil"), usePress(), deal(false, { owe: true })];
    S(4);
    return { o, held: gearHas("coil") ? "coil" : "", debt: gearData().debt };
  });
  say(r.held === "coil" && r.debt.tamo > 0, "on credit, and written down", r);
  await shot("in-hand", () => ((BODY.yaw = -1.2), (BODY.pitch = -0.1), gearPocket(true), gearGive("eye"), gearShow("eye"), S(0.6), (KEYS.KeyR = true), S(0.5), void PLAYTEST.draw()));
  await shot("drinking", () => ((KEYS.KeyR = false), S(0.4), gearPocket(true), gearGive("grog"), gearShow("grog"), S(0.6), gearUse(gearUses("grog")[0]), S(0.8), void PLAYTEST.draw()));
  await shot("bag", () => {
    S(2);
    for (const id of ["dockcoat", "cap", "gloves"]) (gearGive(id), gearWearOn(id));
    gearGive("tin", 9);
    bodyPlace(12.6, -7.3, 0, 0);
    S(0.4);
    PLAYTEST.draw();
    const cam = bodyCam(1),
      e = [...cam.eye];
    drawFrame({ ...cam, eye: [e[0] + 0.7, e[1] - 0.1, e[2] - 1.1], yaw: Math.atan2(1.1, -0.7), pitch: -0.4 }, time);
  });
  await shot("items", () => (gearGive("singer"), uiOpen("items"), menuTurn(-2), uiTurn(el("mthing"), UI.model, 2.4)));
  r = await p.evaluate(() => {
    if (HUD.menu) playGo();
    const n = gearData().have.length;
    ledgerIn(JSON.parse(JSON.stringify(ledgerOut())));
    S(0.5);
    return gearData().have.length === n && gearHas("shard") === 1 && !GEAR.laid.some(l => l.id === "shard");
  });
  say(r, "kept in the save");
  r = await p.evaluate(() => {
    gearShow("shard") || gearGive("tin");
    bodyPlace(11.8, -7.75, -1.57, 0);
    BODY.pitch = -0.7;
    S(1);
    const t = performance.now();
    for (let i = 0; i < 200; i++) gearSpot("tin");
    return +((performance.now() - t) / 200).toFixed(3);
  });
  say(r < 1, "ms to find a spot to put it (12 times a second)", r);
  // ---- giving: a small thing, a good thing, their own thing, and somebody who wants one thing only ----
  r = await p.evaluate(() => {
    playPart("berth-row");
    S(0.5);
    HANDS.wear = "day";
    const q = PEOPLE.find(k => k.feet && !k.hidden && mindMood(k.id) !== "angry" && ["ilse", "odd", "tarn"].includes(k.id)) || PEOPLE.find(k => k.feet && !k.hidden),
      id = q.id,
      out = { id },
      give = (thing, hot) => {
        if (GEAR.hand) gearPocket(true);
        gearGive(thing, 1, hot ? { hot } : {});
        const n = gearHas(thing);
        gearShow(thing, hot || "");
        S(0.5);
        bodyPlace(q.pos[0] + Math.cos(q.yaw) * 1.1, q.pos[2] + Math.sin(q.yaw) * 1.1, 0);
        who(id);
        const offered = USE && USE.say2 && USE.say2();
        S(0.1);
        usePress(true);
        S(1.2);
        return [offered, n - gearHas(thing), mindOf(id).mem.map(m => m.k).join(" ")];
      };
    out.tip = give("ration");
    out.helped = give("tin");
    out.back = give("cap", id);
    GEAR.gifts[id] = t => t === "letter";
    out.no = give("dust");
    out.yes = give("letter");
    delete GEAR.gifts[id];
    out.n = fact("gear.gave." + id);
    return out;
  });
  say(r.tip[0] === "Give it" && r.tip[1] === 1 && /tip/.test(r.tip[2]) && /helped/.test(r.helped[2]) && r.back[1] === 1 && /returned/.test(r.back[2]), "given: a small thing, a good one, and their own back", r);
  say(r.no[1] === 0 && r.yes[1] === 1 && r.n === 4, "one who only wants one thing", r);
  // ---- twice caught: out. A fine opens the door again ----
  r = await p.evaluate(() => {
    if (GEAR.hand) gearPocket(true);
    playPart("well");
    S(0.3);
    HANDS.wear = "day";
    delete MINDS.st.hesk;
    factSet("gear.caught.hesk", 0);
    bodyPlace(49.2, 19.8, 1.57);
    S(0.5);
    const out = {};
    for (let i = 0; i < 2; i++) {
      for (let n = 0; n < 300 && !gearSeen("hesk"); n++) (mindGlance(mindBody("hesk"), "you", 3), S(0.05));
      at("tape");
      usePress(true);
      S(1.5);
    }
    out.barred = fact("shop.hesk.barred");
    QUEST.cells = 9;
    at("fuse");
    usePress();
    out.said = pick("trouble");
    S(5);
    out.after = [!!fact("shop.hesk.barred"), QUEST.cells, !!SCENES.actors.hesk];
    at("fuse");
    usePress();
    S(0.3);
    out.open = TRADE.on && TRADE.id;
    if (TRADE.on) tradeShut();
    S(1);
    return out;
  });
  say(r.barred && /Out/.test(r.said) && /Leave$/.test(r.said) && !r.after[0] && r.after[1] === 5 && r.after[2] && r.open === "hesk", "twice caught: out; four cells open it again", r);
  // ---- what you owe ----
  r = await p.evaluate(() => {
    const D = gearData(),
      out = {};
    delete MINDS.st.tamo;
    D.debt.tamo = 4;
    D.since = D.clock;
    QUEST.cells = 6;
    bodyPlace(11.8, -7.75, -1.57, 0);
    S(0.5);
    shopTalk("tamo");
    out.ask = pick("Leave");
    S(1);
    const trust = mindOf("tamo").trust;
    D.clock += 601;
    S(7);
    out.late = [trust, mindOf("tamo").trust, mindOf("tamo").mem.map(m => m.k).join(" ")];
    shopTalk("tamo");
    pick("Pay the 4");
    S(5);
    out.paid = [D.debt.tamo, QUEST.cells];
    return out;
  });
  say(/4 cells you owe/.test(r.ask) && r.late[1] < r.late[0] && /unpaid/.test(r.late[2]) && r.paid[0] === 0 && r.paid[1] === 2, "a debt is asked for, resented when late, and paid", r);
  // ---- what you did is in the price ----
  r = await p.evaluate(() => {
    for (const k of ["tamo", "hesk"]) delete MINDS.st[k];
    const of = (k, v) => {
        const was = fact(k) || false;
        factSet(k, v);
        const n = [shopPrice("hesk", "gloves"), shopPrice("tamo", "singer"), shopPays("tamo", "shard")];
        factSet(k, was);
        return n;
      },
      from = fact("you.from"),
      out = { plain: of("x", 1), straight: of("job.box", "straight"), bolt: of("job.box", "bolt"), wanted: of("walk.wanted", true) };
    for (const b of Object.keys(BACKGROUNDS)) out[b] = of("you.from", b);
    factSet("you.from", from);
    factSet("walk.wanted", true);
    bodyPlace(11.8, -7.75, -1.57, 0);
    S(0.5);
    at("singer");
    usePress();
    out.said = TRADE.said;
    tradeShut(true);
    S(0.5);
    factSet("walk.wanted", false);
    factSet("shop.tamo.sold", 1);
    QUEST.cells = 40;
    tradeOpen("tamo", { want: "guardcoat" });
    out.under = [TRADE.stage, tradeAsk()];
    tradePay();
    S(6);
    out.coat = gearHas("guardcoat");
    return out;
  });
  say(r.straight[0] < r.plain[0] && r.bolt[0] > r.plain[0] && r.wanted[1] > r.plain[1] && r.wanted[2] <= r.plain[2] && /guards are looking/.test(r.said), "prices follow what you did, and they say so", r);
  say(r.coat === 1, "the guard's coat from under Tamo's counter", r.under);
  // ---- relics ----
  r = await p.evaluate(() => {
    const out = {},
      from = fact("you.from"),
      told = [],
      tell = hudTell;
    hudTell = t => (told.push(t), tell(t));
    factSet("gear.singer", false);
    factSet("you.from", "hauler");
    while (gearHas("fuse")) gearTake("fuse");
    while (gearHas("wrench")) gearTake("wrench");
    if (GEAR.hand) gearPocket(true);
    if (!gearHas("singer")) gearGive("singer");
    gearShow("singer");
    S(0.6);
    out.broken = gearUses("singer").map(u => u.say);
    gearGive("fuse");
    out.fuse = gearUses("singer").map(u => u.say);
    gearGive("wrench");
    out.both = gearUses("singer").map(u => u.say);
    BODY.yaw += Math.PI; // (away from the counter: with room for it there you would put it down)
    BODY.pitch = 0.6;
    S(0.2);
    usePress();
    S(0.3);
    out.after = [gearUses("singer").map(u => u.say), gearHas("fuse"), gearHeld()];
    usePress();
    S(0.2);
    factSet("you.from", "tinker");
    gearPocket(true);
    for (const t of ["eye", "shard"]) {
      gearGive(t);
      gearShow(t);
      S(0.6);
      FIGHT.breath = 0;
      BODY.pitch = 0.6;
      S(0.2);
      gearUse(gearUses(t)[0]);
      S(0.1);
      gearPocket(true);
    }
    out.breath = FIGHT.breath;
    hudTell = tell;
    factSet("you.from", from);
    out.told = told;
    return out;
  });
  say(!r.broken.join().includes("Mend") && !r.fuse.join().includes("Mend") && r.both.join().includes("Mend") && r.after[0][0] === "Let it sing" && r.after[1] === 0 && r.after[2] === "singer", "the singer: a fuse and a wrench, and it sings", r);
  say(r.told.some(t => /long note|One long/.test(t)) && r.told.some(t => /It turns|Nobody is near/.test(t)) && r.breath > 0, "the eye and the shard do what they do", r.told);
  // ---- the coat, off the rack of the raid; a mug thrown there ----
  r = await p.evaluate(() => {
    playPart("raid");
    S(0.5);
    HANDS.wear = "day";
    GUN.have.length || (GUN.have = ["pistol"]);
    FIGHT.on = true;
    S(0.5);
    if (GEAR.hand) gearPocket(true);
    gearGive("mug0");
    gearShow("mug0");
    S(0.8);
    const h = GEAR.hand,
      out = { side: h && h.s, arm: h && HANDS.arms[-1].goal === h.goals[-1], fight: FIGHT.on, coat: GEAR.laid.some(L => L.id === "guardcoat") };
    window.near0 = GEAR.laid.length;
    BODY.pitch = 0.1;
    PLAYTEST.draw();
    return out;
  });
  await shot("fight-hold");
  r.thrown = await p.evaluate(() => (PLAYWITH.now === "keys", dispatchEvent(new KeyboardEvent("keydown", { code: "KeyT" })), S(3), [gearHeld(), GEAR.laid.length - near0, GEAR.fly.length]));
  say(r.side === -1 && r.arm && r.coat && r.thrown[0] === "" && r.thrown[1] === 1 && r.thrown[2] === 0, "in a fight: the left hand holds it, and throws it", r);
  // ---- the pad and the thumbs ----
  r = await p.evaluate(() => {
    playPart("berth-row");
    S(0.3);
    FIGHT.on = false;
    HANDS.wear = "day";
    bodyPlace(14, 7, 1);
    gearGive("hook");
    gearShow("hook");
    S(0.6);
    const pad = { connected: true, mapping: "standard", axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
    Object.defineProperty(navigator, "getGamepads", { value: () => [pad], configurable: true });
    PLAYWITH.padSeen = true;
    padRead(0.016);
    pad.buttons[7].pressed = true;
    padRead(0.016);
    S(3);
    const out = [gearHeld()];
    PLAYWITH.padSeen = false;
    PLAYWITH.now = "touch";
    $("thumbs").hidden = false;
    S(0.1);
    out.push(GEAR.button.hidden);
    gearGive("hook");
    gearShow("hook");
    S(0.6);
    out.push(GEAR.button.hidden);
    return out;
  });
  say(r[0] === "" && r[1] && !r[2], "a pad's right trigger throws; the thumb button shows only with something in your hand", r);
  if (dir) await p.setViewportSize({ width: 844, height: 390 });
  await shot("thumbs", () => (PLAYTEST.look(14.4, 0.8, 8.0), S(0.2), void PLAYTEST.draw()));
  r = await p.evaluate(() => {
    const box = [...document.querySelectorAll("#thumbs > button")].filter(b => !b.hidden && b.offsetWidth).map(b => [b.id, b.getBoundingClientRect()]),
      over = [];
    for (const [a, p] of box) for (const [b, q] of box) if (a < b && p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom) over.push(a + "/" + b);
    PLAYWITH.now = "keys";
    return { n: box.length, over };
  });
  say(r.n > 3 && !r.over.length, "no thumb button lies over another", r);
  if (dir) await p.setViewportSize({ width: 1600, height: 900 });
  // ---- a whole save, and back: what you hold, wear, have, laid down, took, what they think ----
  r = await p.evaluate(() => {
    questLoad({ step: "free", dressed: true, cells: 5 });
    S(0.3);
    if (GEAR.hand) gearPocket(true);
    S(0.2);
    PLAYWITH.now = "keys";
    bodyPlace(14, 7, 1);
    const M = GEAR.laid.find(L => L.key === "mug0@S2:0");
    PLAYTEST.look(M.at[0], M.at[1] + 0.04, M.at[2]);
    S(0.05);
    usePress(true);
    S(1.6);
    gearGive("dockcoat");
    gearWearOn("dockcoat");
    gearGive("tin", 1, { hot: "hesk" });
    gearGive("book3");
    gearShow("book3");
    S(0.7);
    BODY.pitch = -0.4;
    bodyPlace(13.9, 7.3, 1);
    for (const [x, z] of [[14.1, 7.85], [14.6, 8.05], [14.3, 7.95], [13.8, 7.9]]) if (!GEAR.spot) (PLAYTEST.look(x, 0.75, z), S(0.2)); // (the hook may lie there)
    usePress();
    S(1);
    gearShow("hook");
    S(0.6);
    S(0.6);
    const see = () => JSON.stringify([gearData().have.map(q => [q.id, q.n, q.hot]), gearHeld(), GEAR.hand && GEAR.hand.id, gearOn("body"), HANDS.wear, GEAR.laid.map(L => L.id + L.at.map(v => v.toFixed(2))).sort(), gearData().debt]);
    const was = see(),
      mug = GEAR.laid.some(L => L.key === "mug0@S2:0"),
      book = GEAR.laid.some(L => L.id === "book3" && !L.key);
    saveNow();
    const kept = JSON.stringify(saveRead(SAVE_KEY));
    // another game in between
    ledgerIn({});
    playPart("well");
    S(0.5);
    saveWrite(SAVE_KEY, JSON.parse(kept));
    const ok = saveLoad();
    S(1);
    const now = see();
    const [x, y] = [JSON.parse(was), JSON.parse(now)];
    return { ok, same: was === now, mug, book, not: x.map((v, i) => (JSON.stringify(v) === JSON.stringify(y[i]) ? 0 : [i, Array.isArray(v) ? v.filter(q => !JSON.stringify(y[i]).includes(JSON.stringify(q))) : v, Array.isArray(y[i]) ? y[i].filter(q => !JSON.stringify(v).includes(JSON.stringify(q))) : y[i]])).filter(Boolean) };
  });
  say(r.ok && r.same && !r.mug && r.book, "saved and loaded again: all of it is where it was", r);
  await b.close();
  console.log(bad ? bad + " faults" : "all well");
  process.exit(bad ? 1 : 0);
})();
