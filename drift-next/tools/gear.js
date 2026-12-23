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
    window.pick = t => {
      for (let i = 0; i < 60 && !(TALK.on && TALK.ready); i++) S(0.2);
      if (!TALK.on) return "no talk";
      const i = TALK.opts.findIndex(o => new RegExp(t).test(o[0])),
        all = TALK.node.say.join(" ") + " => " + TALK.opts.map(o => o[0]).join(" | ");
      if (i < 0) return "NOT THERE: " + all;
      talkPick(i);
      return all;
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
    mindGlance(mindBody("hesk"), "you", 9);
    at("tape");
    usePress(true);
    S(1.4);
    return { seen: seen / 400, stole, caught: fact("gear.caught.hesk"), mood: mindMood("hesk") };
  });
  say(r.seen > 0.1 && r.seen < 0.8, "she looks at you some of the time", r.seen);
  say(r.stole[0] === 1 && r.stole[1], "stolen while she looks down", r.stole);
  say(r.caught === 1 && r.mood !== "calm", "caught while she looks at you", r);
  r = await p.evaluate(() => (delete MINDS.st.hesk, S(1), at("gloves") || at("fuse"), usePress(), [pick("Talk the price"), pick("next door"), pick("Pay 1"), S(6), gearHeld(), QUEST.cells, !!SCENES.actors.hesk]));
  say(r[4] && r[5] === 7 && r[6], "talked down by her pride, and bought", r);
  await shot("counter");
  // ---- Tamo ----
  r = await p.evaluate(() => {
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
      o = [pick("more"), pick("back and buy"), pick("Sell")];
    S(6);
    return { o, got: QUEST.cells - was, coat: gearHas("coat"), lies: GEAR.laid.some(l => l.id === "coat") };
  });
  say(r.got > 2 && !r.coat && !r.lies, "a stolen coat sold, for more than he first said", r);
  r = await p.evaluate(() => {
    const o = [at("shard"), usePress(), pick("Swap")];
    S(8);
    return { o, held: gearHeld(), ring: gearHas("ring") };
  });
  say(r.held === "shard" && !r.ring, "a ring for a warm shard", r);
  r = await p.evaluate(() => {
    gearPocket(true);
    QUEST.cells = 1;
    const o = [at("coil"), usePress(), pick("pay later")];
    S(4);
    return { o, held: gearHeld(), debt: gearData().debt };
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
  say(r < 5, "ms to find a spot to put it (12 times a second)", r);
  await b.close();
  console.log(bad ? bad + " faults" : "all well");
  process.exit(bad ? 1 : 0);
})();
