// The bag and what opens: node drift-next/tools/bag.js (NODE_PATH=$(npm root -g)), about half a minute. Real mouse, keys and touch
const { chromium } = require("playwright"), path = require("path"); // prettier-ignore
let bad = 0;
const say = (ok, words, more) => (ok || bad++, console.log(`${ok ? "ok   " : "FAULT"} ${words}`, ok ? "" : JSON.stringify(more)));
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); // prettier-ignore
  p.on("pageerror", e => say(false, "page: " + e.message));
  p.on("console", m => m.type() === "error" && say(false, m.text().slice(0, 300)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  const bag = () => p.evaluate(() => gearData().bag.map(q => [q.id, q.n, q.x, q.y, q.r, q.hot]));
  // (what lies in the bag is what you have, and nothing lies on anything)
  const sound = () =>
    p.evaluate(() => {
      const D = gearData(), sum = L => JSON.stringify(Object.entries(L.reduce((o, q) => ((o[q.id + q.hot] = (o[q.id + q.hot] || 0) + q.n), o), {})).sort()); // prettier-ignore
      const G = bagGrid("bag"), over = G.items.some(q => q.x >= 0 && (bagIn(G, q, q.x, q.y) || [1]).length); // prettier-ignore
      return sum(D.have) === sum(D.bag) && !over;
    });
  const mid = async sel => { const r = await p.locator(sel).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; }; // prettier-ignore
  // (where a square is seen: the trays lie back from you)
  const cell = (g, x, y) => p.evaluate(([g, x, y]) => { const e = document.createElement("i"); e.style.cssText = `position:absolute;width:0;height:0;left:${(x + 0.5) * BAG.c}px;top:${(y + 0.5) * BAG.c}px`; document.querySelector(`#bag [data-g="${g}"]`).append(e); const r = e.getBoundingClientRect(); e.remove(); return [r.x, r.y]; }, [g, x, y]); // prettier-ignore
  const drag = async (from, to, turn) => { await p.mouse.move(...from); await p.mouse.down(); await p.mouse.move(from[0] + 12, from[1] + 4); await p.mouse.move(...to, { steps: 4 }); if (turn) await p.keyboard.press("KeyR"); await p.mouse.up(); }; // prettier-ignore
  const open = (g, x, y) => p.evaluate(([x, z, id]) => { const B = PLACE.boxes.find(b => b.id === id), s = B.spot(0, 0, B.size[2] + 0.62); bodyPlace(s[0], s[2], 0); PLAYTEST.look(...val(PLACE.uses.find(u => u.box === B).at)); PLAYTEST.step(0.1); return [USE && USE.name, USE && USE.say(), USE && USE.say2 && USE.say2()]; }, [0, 0, g]); // prettier-ignore

  await p.evaluate(() => {
    cv.requestPointerLock = null;
    playPart("berth-row");
    gearData().started = true;
    QUEST.on = QUEST.dressed = true;
    HANDS.wear = "day";
    for (const [id, n] of [
      ["ration", 4],
      ["water", 2],
      ["hook", 1],
      ["scrap", 7],
      ["coat", 1],
    ])
      gearGive(id, n, { quiet: true });
    PLAYTEST.step(0.6);
    playStop("items");
  });
  let B = await bag();
  say(
    B.filter(q => q[0] === "scrap")
      .map(q => q[1])
      .join() === "5,2" && (await sound()),
    "things lie in squares, five small ones on a pile",
    B,
  );
  const hook = B.find(q => q[0] === "hook");
  await drag(await cell("bag", hook[2], hook[3]), await cell("bag", 8, 1), true);
  B = (await bag()).find(q => q[0] === "hook");
  say(B[4] === 1 && B[2] === 8 && (await sound()), "pulled over by the mouse and turned on the way (R)", B);
  await drag(await cell("bag", 8, B[3]), await cell("bag", 0, 0));
  say((await bag()).find(q => q[0] === "hook")[2] === 8, "it does not go where something lies", await bag());
  await drag(await mid('#bag .it[data-i="0"]'), await cell("bag", 6, 4));
  await p.keyboard.press("KeyG");
  B = (await bag()).filter(q => q[0] === "ration");
  say(B.length === 2 && B.every(q => q[1] === 2) && (await sound()), "a pile split in two (G)", B);
  await p.keyboard.press("KeyC");
  B = await bag();
  say(
    B.filter(q => q[0] === "ration").length === 1 && B[0][2] === 0 && B[0][3] === 0 && (await sound()),
    "sorted (C): piles whole, big things first",
    B,
  );
  const coat = B.find(q => q[0] === "coat");
  await drag(await cell("bag", coat[2], coat[3]), await mid('#bag [data-g="body"]'));
  let r = await p.evaluate(() => [gearOn("body"), bagRows()]);
  say(r[0] === "coat" && r[1] === 6 && (await sound()), "the coat pulled onto your body: worn, and a row more room", r);
  // by keys: to a thing, lift it, carry it, lay it down
  await p.evaluate(() => (bagSort(bagGrid("bag")), bagPoint(bagGrid("bag"), gearData().bag[0]), bagDraw()));
  const first = (await bag())[0];
  for (const k of ["Space", "ArrowDown", "ArrowDown", "ArrowDown", "ArrowRight", "Space"]) await p.keyboard.press(k);
  B = (await bag()).find(q => q[0] === first[0]);
  say(B[2] === first[2] + 1 && B[3] === first[3] + 3 && (await sound()), "moved by the keys alone (Space, arrows, Space)", [
    first,
    B,
  ]);
  await p.keyboard.press("KeyX");
  r = await p.evaluate(() => [GEAR.fly.length, gearData().lay[PLACE.id].length]);
  say(r[0] === 1 && r[1] === 1 && (await sound()), "dropped (X): it falls to the deck", r);
  (await p.keyboard.press("Escape"), await p.keyboard.press("Escape"));

  // your chest
  await p.evaluate(() => (playGo(), PLAYTEST.step(0.3)));
  r = await open("chest:3");
  say(r[0] === "Your chest" && r[1] === "Open", "you see your chest and can open it", r);
  await p.evaluate(() => (pressUse(), PLAYTEST.step(3)));
  r = await p.evaluate(() => [HUD.menu, BAG.box && BAG.box.name, PLACE.boxes.find(b => b.id === "chest:3").open]);
  say(
    r[0] === "items" && r[1] === "Your chest" && r[2] === 1,
    "your hand opens the lid, and what is in it stands beside your bag",
    r,
  );
  await p.keyboard.press("KeyE");
  r = await p.evaluate(() => [gearHas("satchel"), BAG.box.items.some(q => q.id === "satchel")]);
  say(r[0] === 1 && !r[1] && (await sound()), "one thing taken (E)", r);
  const w = (await bag()).find(q => q[0] === "water");
  await drag(await cell("bag", w[2], w[3]), await cell("box", 6, 2));
  r = await p.evaluate(() => [gearHas("water"), BAG.box.items.filter(q => q.id === "water").length]);
  say(r[0] === 1 && r[1] === 1 && (await sound()), "a bottle put into it by the mouse", r);
  await p.keyboard.press("Escape");
  await p.evaluate(() => PLAYTEST.step(1.5));
  r = await p.evaluate(() => {
    const B = PLACE.boxes.find(b => b.id === "chest:3");
    return [PLAYING, B.open, boxData(B).items.filter(q => q.id === "water").length, boxData(B).cells];
  });
  say(r[0] && r[1] === 0 && r[2] === 1 && r[3] === 6, "closed again: the lid is down and the bottle stays in it", r);
  await p.evaluate(() => { window.C0 = QUEST.cells; const s = JSON.stringify(gearData()); LEDGER.facts.gear = JSON.parse(s); GEAR.data = LEDGER.facts.gear; }); // prettier-ignore
  await open("chest:3");
  await p.evaluate(() => (pressUse(), PLAYTEST.step(3)));
  await p.keyboard.press("KeyQ");
  r = await p.evaluate(() => [boxData(PLACE.boxes.find(b => b.id === "chest:3")).items.length, QUEST.cells - C0, HUD.menu]);
  say(
    r[0] === 0 && r[1] === 6 && !r[2] && (await sound()),
    "saved and read again, then everything taken at once (Q), its cells too",
    r,
  );
  await p.evaluate(() => PLAYTEST.step(1.5));

  // a locked one
  await p.evaluate(() => gearHas("hook") || gearGive("hook", 1, { quiet: true }));
  r = await open("locker:33");
  say(r[1] === "Try it" && r[2] === "Break it open", "a locked locker: your hook iron can break it", r);
  await p.evaluate(() => (gearTake("hook"), gearGive("pick", 1, { quiet: true }), PLAYTEST.step(0.1)));
  r = await open("locker:33");
  await p.evaluate(() => (pressUse(), PLAYTEST.step(6)));
  r = [r[1], ...(await p.evaluate(() => [HUD.menu, BAG.box && BAG.box.name]))];
  say(r[0] === "Pick the lock" && r[1] === "items" && r[2] === "Locker 33", "with picks: picked, and open", r);
  await p.keyboard.press("Escape");

  // full
  r = await p.evaluate(() => {
    PLAYTEST.step(1.2);
    gearGive("dockcoat", 14, { quiet: true });
    PLAYTEST.step(0.7);
    const over = BAG.over,
      room = bagRoom("dockcoat");
    gearTake("dockcoat", 14);
    PLAYTEST.step(0.7);
    return [over, room, BAG.over];
  });
  say(r[0] && !r[1] && !r[2] && (await sound()), "more than fits: too full to run, until you put some away", r);

  // somebody's
  await p.evaluate(() => (placeStart("bar"), playGo(), PLAYTEST.step(0.3)));
  await open("chest:0");
  await p.evaluate(() => (pressUse(), PLAYTEST.step(3)));
  await p.keyboard.press("KeyE");
  r = await p.evaluate(() => [gearData().have.filter(q => q.hot === "keeper").length, HUD.menu, !!BAG.on]);
  say(r[0] === 1 || !r[1], "the keeper's chest: taken things are stolen things, or you are caught", r);
  await p.evaluate(() => (HUD.menu && playGo(), 0));

  // by finger, on a phone
  await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(() => {
    PLAYWITH.now = "touch";
    playStop("items");
  });
  const out = await p.evaluate(() => [...document.querySelectorAll("#bag :is(.grid, .slot, .acts button, footer button), #mback")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight); }).length); // prettier-ignore
  say(!out, "on a phone held upright everything is on the screen", out);
  console.log(bad ? `${bad} faults` : "all good");
  await b.close();
  process.exit(bad ? 1 : 0);
})();
