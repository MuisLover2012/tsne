// Space fights played headless by a bot, with numbers: node drift-game/tools/spacefight.js [flight|eva|all|fight ID] [--runs 3] [--idle]
// flight: the ambush flight (#ambush=flight): the bot (tools/spacebot.js) aims at the nearest raider, fires, weaves and dodges;
//   prints each hit on the runner (seconds into the fight, plates left), how long she lasts, how many raiders go down, grazes.
// fight ID: one of the other ship fights (content/space/), flown twice a run: straight at them, and by the bot that weaves
//   (botWeave): plates left, seconds, grazes. Moving should pay: the weaver should last far longer. All Pilot perks on.
// eva: the spacewalk fight (#ambush=eva): the bot turns to the nearest suit and shoots; prints the seconds to the first hit
//   on you, the suit lost, your shots and hits, suits downed, whether you died. --idle: no input at all.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const URL = "file://" + path.resolve(__dirname, "../index.html");
const arg = (n, d) => (process.argv.includes(n) ? +process.argv[process.argv.indexOf(n) + 1] : d);
const IDLE = process.argv.includes("--idle"),
  RUNS = arg("--runs", 3),
  WHAT = process.argv.find(a => ["flight", "eva", "all", "fight"].includes(a)) || "all",
  FIGHT = process.argv[process.argv.indexOf("fight") + 1];
// the game's own frame, whatever mode it is in, for sec seconds at 60 fps; fn(t) first each step, false stops
const runner = () => {
  window.run = (sec, fn) => {
    for (let i = 0; i < sec * 60; i++) {
      TIME += 1 / 60;
      FDT = 1 / 60;
      if (fn && fn(i / 60) === false) return i / 60;
      (MODES[MODE] || MODES.walk).upd(1 / 60);
      mdx = mdy = 0;
    }
    return sec;
  };
};
// a fight by its id, inside the page: straight at them or weaving
const duel = ([id, weave]) => {
  for (const k of ["shipLock", "shipDodge", "shipSeekers", "shipChaff", "shipPerfect"]) addMod("bot", k, { add: 1 });
  SF.try = id;
  startFlight();
  const state = {},
    lost = () => SF.dead > 0 || shipHull() <= 0,
    won = () => SF.came && SF.foes.length && SF.foes.every(e => e.dead);
  run(20, () => (SF.came ? false : undefined));
  const by = {}, // what took the plates: a pattern's colour, a seeker, a ram
    sh0 = shipHit,
    yh0 = slugHitsYou;
  let bolt = null;
  slugHitsYou = (s, d, step) => {
    bolt = s;
    const hit = yh0(s, d, step);
    bolt = null; // a hit without a round is a ram
    return hit;
  };
  shipHit = (a, d, big, from) => {
    const k = big
      ? "seeker"
      : bolt
        ? Object.keys(VOLLEY.rgb).find(k => String(VOLLEY.rgb[k]) === String(bolt.rgb)) || "bolt"
        : "ram";
    const n = platesLeft();
    sh0(a, d, big, from);
    if (platesLeft() < n) by[k] = (by[k] || 0) + n - platesLeft();
  };
  const t = run(180, tt => {
    if (MODE !== "ship" || lost() || won()) return false;
    if (weave) return botWeave(tt, state);
    state.dodgeCd = 1;
    botFlight(tt, state);
    PAD.ship.mx = 0;
  });
  return {
    bot: weave ? "weaves" : "straight",
    t: Math.round(t),
    won: won(),
    plates: platesLeft(),
    grazes: SH.grazes || 0,
    left: SF.foes.filter(e => !e.dead).length,
    by: JSON.stringify(by),
  };
};
// one fight, inside the page
const play = ([what, idle]) => {
  const res = {};
  if (what === "flight") {
    // straight to the end of the long burn, out in the lane; then they come
    run(1);
    BTH.on = BRG.held = false;
    BTH.st = "out";
    SH.x = laneOf().burn.to;
    SH.vx = 26;
    emit("lane", { st: "lamps" });
    LANE.st = "done";
    emit("lane", { st: "done" });
    run(20, () => (SF.came ? false : undefined));
    const log = [],
      sh0 = shipHit,
      state = {};
    shipHit = (a, d, bg) => (sh0(a, d, bg), log.push([+AMBU.t.toFixed(1), platesLeft()])); // [seconds, plates left after it]
    run(300, tt => {
      if (MODE !== "ship" || SF.dead > 0 || shipHull() <= 0) return false;
      if (idle) return void ((keys.KeyW = true), (keys.KeyJ = false), (PAD.ship = { mx: 0, my: 0, lx: 0, ly: 0 }));
      botFlight(tt, state);
    });
    Object.assign(res, {
      hits: JSON.stringify(log),
      lasted: +AMBU.t.toFixed(1),
      dealt: Math.round(SF.foes.reduce((n, e) => n + e.max - Math.max(0, e.hull), 0)), // damage you did, of 260 a cutter
      kills: SF.foes.filter(e => e.dead).length,
      wave: AMBU.wave,
      grazes: SH.grazes || 0,
    });
  } else {
    run(1.5);
    const log = [],
      yh = evaYouHit,
      hf = hitFoe,
      ef = evaFire,
      T0 = TIME,
      ap0 = suitAp(GEAR_ST.worn.suit);
    let shots = 0,
      hitsOn = 0;
    evaYouHit = d => (log.push(+(TIME - T0).toFixed(1)), yh(d));
    hitFoe = (...a) => (hitsOn++, hf(...a));
    evaFire = () => (shots++, ef());
    run(120, tt => {
      if (EF.dead > 0 || MODE !== "eva" || (EF.foes.length && EF.foes.every(e => e.dead))) return false;
      if (idle) return void ((keys.KeyJ = false), (rDown = false));
      botEva(tt);
    });
    Object.assign(res, {
      t: +(TIME - T0).toFixed(1),
      dead: EF.dead > 0,
      firstHit: log[0],
      youHit: log.length,
      suitLost: Math.round(ap0 - suitAp(GEAR_ST.worn.suit)),
      suit0: ap0,
      shots,
      hitsOn,
      killed: EF.foes.filter(e => e.dead).length,
      of: EF.foes.length,
    });
  }
  return res;
};
(async () => {
  const b = await chromium.launch();
  const bots = fs.readFileSync(path.join(__dirname, "spacebot.js"), "utf8");
  for (let run = 0; run < RUNS; run++) {
    for (const what of WHAT === "all" ? ["flight", "eva"] : WHAT === "fight" ? ["straight", "weaves"] : [WHAT]) {
      const c = await b.newContext({ viewport: { width: 960, height: 540 } });
      await c.addInitScript(
        seed => {
          window.requestAnimationFrame = () => 0;
          let a = seed;
          Math.random = () => ((a = (a * 16807) % 2147483647) - 1) / 2147483646;
        },
        777 + run * 31,
      );
      const pg = await c.newPage();
      pg.on("pageerror", e => console.log("PAGE ERROR", e.message));
      await pg.goto(URL + (WHAT === "fight" ? "" : "#ambush=" + what));
      await pg.waitForTimeout(1200);
      await pg.evaluate(runner);
      await pg.addScriptTag({ content: bots });
      const out = await pg.evaluate(
        WHAT === "fight"
          ? `(${duel})(${JSON.stringify([FIGHT, what === "weaves"])})`
          : `(${play})(${JSON.stringify([what, IDLE])})`,
      );
      console.log(what, IDLE ? "idle" : "bot", "run", run, JSON.stringify(out));
      await c.close();
    }
  }
  await b.close();
})();
