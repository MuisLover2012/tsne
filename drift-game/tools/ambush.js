// The ambush after the intro, played through headless (about a minute): node drift-game/tools/ambush.js [--shots]
// From the dock's end: the walk to berth four and aboard, out of the berth, the long burn and the flight (you lose, whatever happens), the boarding
// from your seat and from the closet, your boarded runner (take the gun, the boarders shot down by the script), the spacewalk to their lock,
// their deck, the card. Prints ok / FAIL
// per step; --shots saves a picture of each part in /tmp (ambush-*.png).
const { chromium } = require("playwright");
const path = require("path");
const URL = "file://" + path.resolve(__dirname, "../index.html");
const SHOTS = process.argv.includes("--shots");
(async () => {
  const b = await chromium.launch({ args: ["--js-flags=--expose-gc"] });
  const c = await b.newContext({ viewport: { width: 960, height: 540 } });
  await c.addInitScript(() => {
    window.requestAnimationFrame = () => 0;
    let a = 12345;
    Math.random = () => ((a = (a * 16807) % 2147483647) - 1) / 2147483646;
  });
  const pg = await c.newPage();
  const errs = [];
  pg.on("pageerror", e => errs.push(e.message));
  let fails = 0;
  const check = (name, ok, info) => {
    console.log((ok ? "ok   " : "FAIL ") + name + (info !== undefined ? "  " + JSON.stringify(info) : ""));
    if (!ok) fails++;
  };
  const ev = (f, a) => pg.evaluate(f, a);
  const shot = async n => {
    if (!SHOTS) return;
    await ev(() => {
      $("hit").style.opacity = 0; // the hurt flash fades in frames this script doesn't draw
      (MODES[MODE] || MODES.walk).draw(1 / 60);
      present();
    });
    await pg.screenshot({ path: "/tmp/ambush-" + n + ".png" });
  };
  await pg.goto(URL);
  await pg.waitForTimeout(800);
  // run the game's own frame (whatever mode it is in) for sec seconds at 60 fps; fn(t) first each step, false stops
  await ev(() => {
    window.run = (sec, fn) => {
      for (let i = 0; i < sec * 60; i++) {
        if (i % 120 === 119 && window.gc) gc();
        TIME += 1 / 60;
        FDT = 1 / 60;
        if (fn && fn(i / 60) === false) return i / 60;
        (MODES[MODE] || MODES.walk).upd(1 / 60);
        mdx = mdy = 0;
      }
      return sec;
    };
  });
  // the intro's end on the dock: you answer him, he follows you to the hall, down to your ship's hatch, and in after you
  await ev(() => {
    window.shown = re => $("prompt").style.display !== "none" && re.test($("prompt").textContent);
    window.press = (re, max = 1) => (run(max, () => !shown(re)), shown(re) && (promptCB(), true));
    // walk to a point with W, looking where you go
    window.go = (x, y, max) => {
      run(max, () => {
        const d = Math.hypot(x - P.x, y - P.y);
        P.a = Math.atan2(y - P.y, x - P.x);
        keys.KeyW = d > 0.2;
        return d > 0.2;
      });
      keys.KeyW = false;
    };
  });
  check(
    "the dock's last line hands over: you tell him which ship, he comes along",
    await ev(() => {
      introStart();
      Object.assign(INTRO, { met: true, step: 7, docks: 1, manLv: 2 });
      introGo("docks");
      INTRO.lock = null;
      introFade(0);
      introDocksCast();
      Object.assign(INTRO.man, { x: 40, y: 30 });
      Object.assign(P, { x: 41.4, y: 30, a: 0, vx: 0, vy: 0 });
      const d = { held: false };
      emit("introend", d);
      INTRO.docks = 2;
      go(44, 33.8, 8);
      go(49, 34.5, 8);
      go(49, 40.2, 10);
      run(1.5);
      return d.held && BOARDING.st === 1 && Math.hypot(INTRO.man.x - P.x, INTRO.man.y - P.y) < 3;
    }),
  );
  check(
    "through the hatch into berth four, he comes in behind you and down to her with you",
    await ev(() => {
      const r = press(/Berth four/);
      run(1.5);
      go(6, 14, 3);
      run(7);
      go(8, 14, 3);
      go(18.6, 13.8, 12);
      go(30.5, 13.4, 14);
      return r && LEVEL.id === "berth-four" && lifeOf("board-berth").state === "run" && P.x > 29;
    }),
  );
  await shot("1-hall");
  check(
    "you open her hatch, he steps in after you, it shuts on both of you, and you are aboard",
    await ev(() => {
      P.a = Math.PI / 2;
      run(4);
      const r = press(/open her up/);
      run(1.6);
      go(30.5, 15.9, 4);
      run(14, () => LEVEL.id !== "runner-launch");
      return r && LEVEL.id === "runner-launch" && AMBU.stage === 1 && lifeOf("ambush-aboard").state === "run" && !CUT.on;
    }),
  );
  await ev(() => run(3));
  await shot("1-aboard");
  // the helm: wake her, let go, out of the door, the long burn, and whoever waits at its end
  await ev(() => {
    CUR.things.find(t => t.n === AMBUSH_DATA.aboard.helm.n).f();
    run(0.2);
  });
  check(
    "at the helm: she lies in her berth, the door shut, dark until you wake her",
    await ev(() => MODE === "ship" && BRG.held && berthShut() && SF.on && SF.on.id === "ambush"),
    await ev(() => [MODE, Math.round(SH.x)]),
  );
  check(
    "you wake her, let go of the clamps and fly her out of the great door",
    await ev(() => {
      const r = press(/Wake her up/) && press(/clamps/, 5);
      run(12, () => BRG.held || BTH.door < 1);
      keys.KeyW = true;
      run(30, () => BTH.st !== "out");
      return r && BTH.st === "out";
    }),
  );
  check(
    "the long burn: four of the six hours stream past",
    await ev(() => {
      run(20, () => !shown(/long burn/));
      keys.KeyW = false;
      const r = press(/long burn/);
      run(50, () => LANE.st !== "done");
      return r && LANE.st === "done" && LANE.left === 2;
    }),
  );
  check(
    "he talks on the way",
    await ev(() => {
      const L = lifeOf("ambush-ride");
      return L.state === "run" && L.t > L.gates.find(g => g.name === "lamps").t0;
    }),
  );
  await ev(() => run(10, () => (SF.came ? false : undefined))); // then they come
  check("they come out of the dark", await ev(() => SF.came && SF.foes.length >= 5));
  await shot("2-fight");
  // kill the first wave by script: a new one comes
  await ev(() => {
    for (const e of SF.foes) e.wait = 0;
    for (const e of SF.foes) hurtCutter(e, 9999, [e.x, e.y, e.z]);
    run(0.5);
  });
  check("a wave down, the next comes", await ev(() => SF.foes.some(e => !e.dead) && AMBU.wave === 1), await ev(() => AMBU.wave));
  await ev(() => on("shiplost", () => (window.lostT = +AMBU.t.toFixed(1)))); // seconds into the fight when the runner goes
  const lostAt = await ev(() => run(160, () => MODE === "ship"));
  check("you lose the fight (the big hull's guns)", await ev(() => window.lostT !== undefined), {
    lostAfter: await ev(() => window.lostT),
  });
  check(
    "in your seat on their deck, the boarding playing round you, your head your own",
    await ev(
      () =>
        !CUT.on &&
        MODE === "walk" &&
        LEVEL.id === "runner-boarded" &&
        !!AMBU.hold &&
        AMBU.hold.phase === "seat" &&
        !P.held &&
        lifeOf("ambush-blast").state === "run" &&
        BIG.st === "hold" &&
        !ENEMIES.length,
    ),
    await ev(() => [MODE, LEVEL.id, AMBU.hold && AMBU.hold.phase, BIG.st]),
  );
  await ev(() => run(5));
  await shot("3-seat");
  // any step gets you up; he goes aft and opens the closet for you, and you hide in it
  await ev(() => {
    keys.KeyW = true;
    run(0.2);
    keys.KeyW = false;
    run(1.2);
  });
  check(
    "you get up out of the seat when you like and walk: not held",
    await ev(() => AMBU.hold.phase === "free" && !P.held && P.cr < 0.05),
    await ev(() => [AMBU.hold.phase, P.cr]),
  );
  check(
    "while they come aboard the footlocker is out of use: no prompt at it",
    await ev(() => {
      const G = AMBUSH_DATA.ship.gun,
        was = [P.x, P.y, P.a];
      [P.x, P.y, P.a] = [G.x - 0.9, G.y, 0];
      run(0.2);
      const none = levelThing() === null && !$("prompt").textContent.includes(G.n);
      [P.x, P.y, P.a] = was;
      return none;
    }),
  );
  await ev(() => run(60, () => (lifeOf("ambush-blast").t >= AMBUSH_DATA.blast.closet.from + 0.3 ? false : undefined)));
  await ev(() => {
    [P.x, P.y, P.a] = [13.15, 7.55, 0];
    run(0.2);
  });
  check(
    "at the closet, E offers to hide",
    await ev(() => promptCB && $("prompt").textContent.includes("ide")),
    await ev(() => $("prompt").textContent),
  );
  await ev(() => {
    promptCB();
    run(1.4);
  });
  check(
    "in the closet: the louvres over the view, your head your own",
    await ev(
      () =>
        Math.hypot(P.x - AMBUSH_DATA.blast.spot[0], P.y - AMBUSH_DATA.blast.spot[1]) < 0.05 &&
        AMBU.hold.phase === "hid" &&
        !P.held &&
        lifeOf("ambush-blast").sc.slats === 1,
    ),
    await ev(() => [P.x, P.y, AMBU.hold.phase, lifeOf("ambush-blast").sc.slats]),
  );
  await ev(() => run(60, () => (lifeOf("ambush-blast").t >= AMBUSH_DATA.blast.bang + 0.3 ? false : undefined)));
  await shot("3-blast");
  await ev(() => run(3.4));
  await shot("3-stay");
  await ev(() => run(9));
  await shot("3-held");
  await ev(() => run(160, () => (AMBU.hold && AMBU.hold.over ? false : undefined)));
  check(
    "they have gone with him: you are still in the closet, unarmed, four boarders about, one with his back to you",
    await ev(
      () =>
        AMBU.stage === 2 &&
        AMBU.hold.phase === "hid" &&
        !S.armed &&
        ENEMIES.filter(e => !e.dead).length === 4 &&
        $("prompt").textContent.includes(AMBUSH_DATA.blast.grab.a),
    ),
    await ev(() => [AMBU.stage, ENEMIES.length, $("prompt").textContent]),
  );
  await shot("3-back");
  // (he walks his round: with nobody at the closet, E lets you out)
  await ev(() => {
    ENEMIES[0].x -= 3;
    run(0.1);
  });
  check(
    '"step out" offered',
    await ev(() => $("prompt").textContent.includes("tep out")),
    await ev(() => $("prompt").textContent),
  );
  await ev(() => {
    promptCB();
    run(1.2);
    ENEMIES[0].x += 3;
  });
  check(
    "you step out: free, in front of the closet",
    await ev(
      () => !AMBU.hold && !P.held && Math.hypot(P.x - AMBUSH_DATA.blast.step.out[0], P.y - AMBUSH_DATA.blast.step.out[1]) < 0.3,
    ),
    await ev(() => [P.x, P.y]),
  );
  await shot("4-ship");
  check(
    "nothing aboard is hopped over: no Vault prompt at the pilot's seat, the dash, the low bulkhead or the things on the floor",
    await ev(() => {
      const was = [P.x, P.y, P.a];
      let n = 0;
      for (let x = 1.1; x < MW; x += 0.2)
        for (let y = 1.1; y < MH; y += 0.2)
          for (let a = 0; a < 4 && !solid(x, y); a++) {
            Object.assign(P, { x, y, a: (a * Math.PI) / 2 });
            if (vaultSpot()) n++;
          }
      [P.x, P.y, P.a] = was;
      return n === 0 && LEVEL.noVault === true;
    }),
  );
  await ev(() => {
    toggleGun();
    run(0.2);
  });
  check("no gun before the footlocker", await ev(() => !S.armed));
  // the story's kit (js/18za-kit.js): nothing on you but your clothes, none of the demo's rounds, stims, noise-makers or armour
  check(
    "nothing on you: no rounds, stims, noise-makers or armour, an empty suit menu but for your clothes",
    await ev(
      () =>
        KIT.on &&
        !KIT.gun &&
        S.res + S.stims + S.decoys === 0 &&
        S.armor === "none" &&
        ITEM_CATS.every(c => c.id === "outfit" || c.items()[0].id === "none") &&
        wornSlots().every(w => w[1] === "outfit" || !w[2]),
    ),
    await ev(() => [S.res, S.stims, S.decoys, S.armor, ITEM_CATS.map(c => c.items()[0].n)]),
  );
  await ev(() => {
    const T = CUR.things.find(t => t.n === AMBUSH_DATA.ship.gun.n);
    T.f();
    run(0.5);
  });
  check(
    "the footlocker gives your sidearm: the one from the Well, loaded, with its spare rounds",
    await ev(() => {
      const [t, i, n] = AMBUSH_DATA.kit.gun.none;
      return AMBU.gun && S.armed && KIT.gun && gunKind() === t && WPICK[t] === i && S.mag === MAGN() && S.res === n;
    }),
    await ev(() => [weaponNow().v.n, S.mag, S.res]),
  );
  // a boarder goes down: its gun, packs and what else it carries are on the body; going down yourself puts you back with what
  // you came in with (not with a build's kit)
  check(
    "a boarder's body carries its gun and packs; taken, the gun is your second one; going down gives no demo kit back",
    await ev(() => {
      const e = ENEMIES[1],
        r = {};
      Object.assign(e, { hp: 0, dead: true, dieT: 1 });
      emit("kill", { who: e, how: "takedown" });
      r.body = bodyItems(e).map(x => x.id);
      const res0 = S.res;
      for (const id of ["sidegun", "cells", "stim"]) takeFromBody(e, id);
      r.got = KIT.second && S.res > res0 && S.stims >= 1;
      swapWeapon();
      run(0.2);
      r.swap = SLOT === 1 && gunKind() === AMBUSH_DATA.kit.second[0] && S.armed;
      resetRoom();
      run(0.2);
      r.back =
        S.res === AMBUSH_DATA.kit.gun.none[2] && S.stims === 0 && S.decoys === 0 && S.armor === "none" && KIT.gun && S.armed;
      const T = CUR.things.find(t => t.n === AMBUSH_DATA.ship.gun.n);
      r.alive = ENEMIES.filter(q => !q.dead).length === 4 && T.a() === "empty";
      return ["uniform", "sidegun", "cells", "stim"].every(k => r.body.includes(k)) && r.got && r.swap && r.back && r.alive
        ? true
        : r;
    }),
  );
  await ev(() => {
    for (const e of ENEMIES) ((e.hp = 0), (e.dead = true));
    run(0.5);
  });
  check("the ship cleared", await ev(() => AMBU.cleared && AMBU.stage === 3 && CB.from === "runner-boarded"));
  // the lock stays shut without a suit: yours hangs in the pawn shop, theirs are on the bodies
  await ev(() => {
    const T = CUR.things.find(t => t.n === "Airlock");
    T.f();
    run(0.2);
  });
  check(
    "no suit: the lock stays shut and says why; the quest marks a body",
    await ev(
      () =>
        MODE === "walk" &&
        /No suit/.test($("toast").textContent) &&
        trackedStep().t === AMBUSH_DATA.quest.steps.suit &&
        !!trackedStep().where(),
    ),
    await ev(() => [MODE, $("toast").textContent, trackedStep().t]),
  );
  await ev(() => {
    const b = ENEMIES.find(e => bodyItems(e).some(x => x.id === "uniform"));
    window.suitItem = bodyItems(b)[0].n;
    takeFromBody(b, "uniform");
    window.stripped = b.stripped;
    run(0.2);
  });
  check(
    "a boarder's suit, taken off the body, is yours: in your Space suits, the body left in its undersuit, the step done",
    await ev(
      () =>
        /soft suit/.test(window.suitItem) &&
        window.stripped &&
        GEAR_ST.own.includes(AMBUSH_DATA.kit.suit) &&
        itemCat("suit").items()[0].id === AMBUSH_DATA.kit.suit &&
        trackedStep().t === AMBUSH_DATA.quest.steps.cross,
    ),
    await ev(() => [window.suitItem, GEAR_ST.own, trackedStep().t]),
  );
  await ev(() => {
    const T = CUR.things.find(t => t.n === "Airlock");
    T.f();
    run(0.2);
  });
  check(
    "out of her lock in their suit, by your runner",
    await ev(
      () => MODE === "eva" && ES.ship && EF.on && EF.on.id === "ambush-crossing" && GEAR_ST.worn.suit === AMBUSH_DATA.kit.suit,
    ),
  );
  await ev(() => run(7));
  check("their suits on the hull", await ev(() => EF.foes.length === 4));
  await shot("5-crossing");
  await ev(() => {
    for (const e of EF.foes) e.dead = true;
    [ES.x, ES.y, ES.z] = EVA.hatch;
    ES.vx = ES.vy = ES.vz = 0;
    run(0.1);
  });
  check(
    "their airlock offers to cut in",
    await ev(() => promptCB && $("prompt").textContent.includes("cut in")),
    await ev(() => $("prompt").textContent),
  );
  await ev(() => {
    promptCB();
    run(0.5);
  });
  check(
    "aboard their ship",
    await ev(() => MODE === "walk" && LEVEL.id === "spacer-deck" && AMBU.stage === 4 && ENEMIES.length === 7),
  );
  check(
    "a raider's stores, not the demo room's market: no bench to wait on, no benches, table, plants or vending machine",
    await ev(() => !CUR.things.some(u => /wait/.test(u.a())) && !PROPS.some(p => /^(bench|table|planter|vending)$/.test(p.m))),
    await ev(() => CUR.things.map(u => u.n)),
  );
  await shot("6-deck");
  await ev(() => {
    for (const e of ENEMIES) ((e.hp = 0), (e.dead = true));
    run(4);
  });
  check("quiet: one door left, marked", await ev(() => AMBU.stage === 5 && !!ambHoldMark() && holdDoor().hold === 0));
  await ev(() => {
    ambFate("both");
    Object.assign(P, { x: 4.4, y: 21.8 });
    run(4);
  });
  check("the choice: the ending's words, then the card", await ev(() => AMBU.endT > 0 && $("cutTitle").style.display === "flex"));
  check("no page errors", !errs.length, errs.slice(0, 3));
  await b.close();
  console.log(fails ? fails + " FAILED" : "PASS");
  process.exit(fails ? 1 : 0);
})();
