// One quick check of the training room (about 15 s): node drift-game/tools/smoke.js
// Loads the page, then runs the game's own update in fast steps (sim) to test moving, colliding, patrols, spotting,
// chasing, hearing, cover and groups of guards. Prints PASS or the failures. Add a check when you add a feature.
// Screenshots: pass --shots to save them in /tmp (core-*.png).
const { chromium } = require("playwright");
const path = require("path");
const { clipOf, heldOverlap, handGaps } = require("./clip.js");
const { feetCheck } = require("./feet.js");
const URL = "file://" + path.resolve(__dirname, "../index.html");
const SHOTS = process.argv.includes("--shots");
// Sections (each in its own browser context, closed when done, so memory is freed): core gpu editor intro lift speed deck.
//   --only intro,lift   run just those sections        --list   print the section names
//   --timing            print the elapsed seconds before each check
//   --until "text"      stop a section right after the first check whose name contains the text (quick tries)
const SECTIONS = ["core", "gpu", "editor", "intro", "lift", "speed", "deck", "battle", "crossing", "stairs"];
const argAfter = f => {
  const i = process.argv.indexOf(f);
  return i > 0 ? process.argv[i + 1] : null;
};
const ONLY = argAfter("--only") ? argAfter("--only").split(",") : null;
const UNTIL = argAfter("--until");
const NOSEED = process.argv.includes("--noseed");
const TIMING = process.argv.includes("--timing"); // a seconds stamp before each check, to see where the time goes
const T0 = Date.now();
if (process.argv.includes("--list") || (ONLY && ONLY.some(o => !SECTIONS.includes(o)))) {
  console.log("sections: " + SECTIONS.join(" "));
  process.exit(ONLY ? 1 : 0);
}
const want = name => !ONLY || ONLY.includes(name);
class Stop extends Error {}
// every page gets the same seeded Math.random (so a check does the same thing every run) and a window.gc to free the heap
const SEED_JS = () => {
  window.__seed = n => {
    let a = (0x9e3779b9 ^ Math.imul(n + 1, 0x85ebca6b)) | 0;
    Math.random = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  window.__seed(0);
};
// a number from a check's name: after each check every page's random numbers start again from it, so what one check draws never
// shifts what the next one gets (adding or changing a check leaves the others' luck alone)
const seedOf = name => [...name].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
(async () => {
  const b = await chromium.launch({ args: ["--js-flags=--expose-gc"] });
  // a fresh context with the seeded random; its pages are the caller's to close
  const opened = [];
  const ctx = async (w = 640, h = 360, init) => {
    const c = await b.newContext({ viewport: { width: w, height: h } });
    opened.push(c);
    if (!NOSEED) await c.addInitScript(SEED_JS);
    if (init) await c.addInitScript(init);
    // on a page with a `sim`: go on until you are through the door to level `to` and free again; true if you are there
    await c.addInitScript(() => {
      window.through = to => {
        sim(20, () => LEVEL.id !== to || EXIT.t >= 0 || !!AIRLOCK.phase);
        return LEVEL.id === to;
      };
    });
    return c;
  };
  const errs = [],
    fails = [];
  const check = (name, ok, info) => {
    console.log(
      (TIMING ? "[" + ((Date.now() - T0) / 1000).toFixed(0) + "s] " : "") +
        (ok ? "ok   " : "FAIL ") +
        name +
        (info !== undefined ? "  " + JSON.stringify(info) : ""),
    );
    if (!ok) fails.push(name);
    if (!NOSEED)
      for (const c of opened)
        for (const p of c.pages()) p.evaluate(n => window.__seed && __seed(n), seedOf(name)).catch(() => {});
    for (const c of opened) for (const p of c.pages()) p.evaluate(() => window.gc && gc()).catch(() => {}); // free garbage between checks
    if (UNTIL && name.includes(UNTIL)) throw new Stop();
  };
  if (TIMING)
    setInterval(async () => {
      // every 20 s: each open page's live JS heap (MB) and the whole browser's memory, to see what grows
      for (const c of opened)
        for (const p of c.pages()) {
          const m = await p.evaluate(() => Math.round(performance.memory.usedJSHeapSize / 1048576)).catch(() => -1);
          console.log("      [heap " + m + " MB, page " + p.url().slice(-12) + "]");
        }
    }, 20000).unref();
  // runs one section if wanted; a Stop (from --until) ends just that section
  const section = async (name, fn) => {
    if (!want(name)) return;
    try {
      await fn();
    } catch (e) {
      if (!(e instanceof Stop)) throw e;
      console.log("(stopped after --until " + JSON.stringify(UNTIL) + " in " + name + ")");
    } finally {
      while (opened.length)
        await opened
          .pop()
          .close()
          .catch(() => {}); // a section leaves no page behind
    }
  };
  // ---- core: the training room and everything that shares its page ----
  await section("core", async () => {
    const cc = await ctx(1280, 720);
    const pg = await cc.newPage();
    pg.on("pageerror", e => errs.push(e.message + " " + (e.stack || "").split("\n")[1]));
    const ev = (f, a) => pg.evaluate(f, a);
    const shot = async n => {
      if (!SHOTS) return;
      await ev(() => {
        renderWalk();
        stealthIcons();
        updHud(0);
        present();
      });
      await pg.screenshot({ path: "/tmp/core-" + n + ".png" });
    };
    await pg.goto(URL);
    await pg.waitForTimeout(800);
    await pg.evaluate(`window.clipOf = ${clipOf}; window.heldOverlap = ${heldOverlap}; window.handGaps = ${handGaps}`);
    // helpers inside the page: sim(seconds, fn) steps the game at 60 fps, calling fn(t) first each step (to hold keys)
    await ev(() => {
      window.sim = (sec, fn) => {
        for (let i = 0; i < sec * 60; i++) {
          // the game makes small canvases as it goes: their memory is native and the garbage collector does not see it grow, so a long
          // run piles up gigabytes. Collect once a second of game time (only in a run of a second or more)
          if (i % 60 === 59 && window.gc) gc();
          TIME += 1 / 60;
          FDT = 1 / 60;
          if (fn && fn(i / 60) === false) break;
          updWalk(1 / 60);
          mdx = mdy = 0;
        }
      };
      window.place = (x, y, a) => {
        P.x = x;
        P.y = y;
        P.a = a;
        P.vx = P.vy = 0;
      };

      wearBuild("none"); // checks use the base numbers; the build has its own check
      KC.off = true; // no killcams slowing other checks down; the killcam has its own check
    });
    check(
      "starts in the training room",
      await ev(() => MODE === "walk" && CUR.id === "training" && ENEMIES.length === 7 && !HOSTILE && S.armed),
    );
    check(
      "what you hold is lit by its own shades, not by what stands behind it (no see-through hands)",
      await ev(() => {
        const keep = [POST.wash, ZBUF[0], ZBUF[1], FB_BOX.slice(), WASHFB[0], WASHFB[1]];
        POST.wash = WASHL;
        FB_BOX[0] = FB_BOX[1] = FB_BOX[3] = 0;
        FB_BOX[2] = 1;
        ZBUF[0] = 1; // (held)
        ZBUF[1] = 0; // (the room beside it)
        WASHFB[0] = WASHFB[1] = FB[0] ^ 1;
        heldOver();
        const ok = WASHFB[0] === FB[0] && WASHFB[1] === (FB[0] ^ 1);
        keep[3].forEach((v, i) => (FB_BOX[i] = v));
        [POST.wash, ZBUF[0], ZBUF[1], , WASHFB[0], WASHFB[1]] = keep;
        return ok;
      }),
    );
    check("footsteps have no low drone: they pass a high-pass", await ev(() => STEP_HP >= 100 && typeof highCut === "function"));
    check(
      "no start card; Start over puts you back at level 1 with unlimited points; Learn everything learns it all",
      await ev(() => {
        SK.lv = 5;
        SK.free = false;
        learnSkill("ref");
        startOver();
        const fresh = !document.getElementById("clickplay") && SK.lv === 1 && SK.free && !Object.keys(SK.stat).length;
        learnAll(); // test mode's "Learn everything": every stat at 10, every perk at its top
        const all = STATS.every(s => SK.stat[s.id] === 10) && TREES.every(T => T.k.every(k => rankOf(k.id) === k.max));
        resetSkills();
        return fresh && all;
      }),
    );
    check("the deck has high ceilings", await ev(() => CUR.ceil > 1.3));
    check(
      "text options: the pause menu's buttons cycle size, glass and look, and the text panes get the glass",
      await ev(() => {
        const keep = { ...TEXT };
        $("bTxtSize").click();
        $("bTxtGlass").click();
        $("bTxtGlass").click();
        const off = !document.body.classList.contains("tGlass") && $("bTxtGlass").textContent === "Backing: Off";
        $("bTxtLook").click();
        const flat =
          !document.body.classList.contains("tHolo") &&
          getComputedStyle(document.body).getPropertyValue("--tS").trim() === "1.45";
        Object.assign(TEXT, keep);
        textApply();
        const glass = getComputedStyle($("toast")).backdropFilter.includes("blur");
        return off && flat && glass && JSON.parse(localStorage.getItem("drift.text")).size === keep.size;
      }),
    );
    check(
      "levels are data: the deck is built from its file in content/levels",
      await ev(() => LEVEL === LEVELS.training && MW === LEVEL.w && MAP.length === LEVEL.h && SETUPS === LEVEL.setups),
    );
    await shot("start");
    // ---- moving ----
    const mv = await ev(() => {
      place(2.5, 5.5, 0);
      const r = {};
      keys.KeyW = true;
      sim(0.1);
      r.early = P.spd; // still speeding up
      sim(0.5);
      r.walk = P.spd;
      keys.ShiftLeft = true;
      sim(0.6);
      r.run = P.spd;
      keys.ShiftLeft = false;
      keys.KeyW = false;
      sim(0.25);
      r.stop = P.spd;
      keys.KeyC = true;
      keys.KeyW = true;
      sim(0.6);
      r.crouch = P.spd;
      r.eye = P.cr;
      keys.KeyC = keys.KeyW = false;
      sim(0.5);
      r.stand = P.cr;
      return r;
    });
    check("accelerates instead of snapping", mv.early > 0.3 && mv.early < 2, mv);
    check("walk speed", Math.abs(mv.walk - 2.1) < 0.15);
    check("sprint is faster", mv.run > 3.3);
    check("stops quickly when you let go", mv.stop < 0.3);
    check("crouch is slower and lower", mv.crouch < 1.2 && mv.eye > 0.9 && mv.stand < 0.1);
    // you start from zero: full health, no dodge, slide, wall jumps or killcams, clumsy hands; perks give them back
    const zero = await ev(() => {
      resetRoom();
      const hp = S.maxHp;
      place(4.5, 5.5, 0);
      sim(0.3);
      P.dodgeReq = [0, 1];
      sim(0.25);
      const noDodge = Math.abs(P.y - 5.5) < 0.05;
      place(1.6, 5.5, 0);
      keys.KeyW = keys.ShiftLeft = true;
      sim(0.7);
      keys.KeyC = true;
      sim(1 / 60);
      const noSlide = !(P.slide > 0);
      keys.KeyW = keys.ShiftLeft = keys.KeyC = false;
      sim(1);
      const locked = stat("wallJumps", MOVE.wallJumps) === 0 && stat("airDodges", 1) === 0 && stat("killcamChance", 0) === 0;
      const clumsy = stat("aimSpeed", 10) < 10 && stat("recoil", 1) > 1 && stat("reload", 1.25) > 1.25;
      learnSkill("ref"); // the root needs a point in its stat
      learnSkill("bullet");
      const dodgeBack = stat("dodges", 1) >= 1;
      resetSkills();
      dropMods("start"); // the checks below try every move: they play a seasoned drifter
      resetRoom();
      return { hp, noDodge, noSlide, locked, clumsy, dodgeBack, hpAfter: S.maxHp };
    });
    check(
      "you start from zero: 100 health, no dodge, slide, wall jumps or killcams, clumsy hands; Dodge gives the dodge",
      zero.hp === 100 && zero.noDodge && zero.noSlide && zero.locked && zero.clumsy && zero.dodgeBack && zero.hpAfter === 100,
      zero,
    );
    const sl = await ev(() => {
      place(1.6, 5.5, 0);
      keys.KeyW = keys.ShiftLeft = true;
      sim(0.7);
      const before = P.spd;
      keys.KeyC = true;
      sim(1 / 60);
      const slide = P.slide > 0,
        boost = P.spd;
      sim(0.3);
      const low = P.cr;
      keys.KeyW = keys.ShiftLeft = keys.KeyC = false;
      sim(1);
      return { before, slide, boost, low, after: P.cr };
    });
    check("crouch while sprinting slides", sl.slide && sl.boost > sl.before && sl.low > 0.8, sl);
    const dg = await ev(() => {
      place(4.5, 5.5, 0);
      sim(0.6);
      P.dodgeReq = [0, 1];
      sim(0.25);
      const y1 = P.y;
      P.dodgeReq = [0, 1];
      sim(1 / 60);
      const again = P.dodgeT > 0 && P.dodgeCd > 0.6;
      return { moved: y1 - 5.5, again };
    });
    check("dodge moves you sideways fast, with a cooldown", dg.moved > 0.7 && !dg.again, dg);
    // ---- jumping ----
    const jp = await ev(() => {
      resetRoom(0);
      ENEMIES = [];
      place(2.2, 5.5, 0);
      keys.KeyW = keys.ShiftLeft = true;
      sim(0.6);
      const x0 = P.x;
      tryJump();
      let top = 0,
        air = 0,
        again = false,
        pressed = false;
      sim(1, () => {
        top = Math.max(top, P.jz);
        if (P.jz > 0) air += 1 / 60;
        if (P.jz > 0.2 && P.jv > 0 && !pressed) {
          pressed = true;
          tryJump(); // no jumping again in mid-air (it's remembered only for a moment, long gone by landing)
          again = P.jv > 2;
        }
        if (P.jz <= 0 && air > 0) return false;
      });
      const dist = P.x - x0,
        dip = P.dip,
        thud = P.landT > 0;
      keys.KeyW = keys.ShiftLeft = false;
      return { top: +top.toFixed(2), air: +air.toFixed(2), dist: +dist.toFixed(2), dip: +dip.toFixed(2), thud, again };
    });
    check(
      "jump: up and down, carrying your run, no double jump",
      jp.top > 0.35 && jp.air > 0.45 && jp.dist > 1.5 && !jp.again,
      jp,
    );
    check("landing dips the view and makes a thud", jp.dip > 0.3 && jp.thud);
    // ---- feel: buffering, camera kicks, gun inertia, hit-stop ----
    const fe = await ev(() => {
      resetRoom(0);
      ENEMIES = [];
      place(3, 5.5, 0);
      sim(0.3);
      tryJump();
      // press jump again just before landing: you go straight back up
      let early = false,
        bounced = false,
        landed = 0;
      sim(1.2, () => {
        if (!early && P.jv < 0 && P.jz < 0.08) {
          early = true;
          tryJump();
        }
        if (early && P.jz === 0) landed++;
        if (early && P.jv > 2 && landed < 3) bounced = true;
      });
      keys.KeyW = keys.ShiftLeft = true;
      sim(0.8);
      const runFov = P.fov;
      keys.KeyW = keys.ShiftLeft = false;
      keys.KeyX = true;
      sim(0.5);
      const leanRoll = P.roll;
      keys.KeyX = false;
      sim(1);
      mdx = 120;
      sim(1 / 60);
      const gunLag = Math.abs(P.gx);
      sim(1);
      return {
        bounced,
        runFov: +runFov.toFixed(2),
        leanRoll: +leanRoll.toFixed(1),
        gunLag: +gunLag.toFixed(4),
        settled: Math.abs(P.gx) < 0.002,
      };
    });
    check("a jump pressed just before landing still happens", fe.bounced, fe);
    check("sprinting widens the view; leaning tilts it", fe.runFov < 0.96 && fe.leanRoll > 3);
    check("the gun lags a fast turn, then settles", fe.gunLag > 0.004 && fe.settled);
    // ---- collision ----
    const col = await ev(() => {
      // straight into the west wall: stop at your radius from it
      let wy = 2.5;
      while (propAt(1.6, wy, 0.45) && wy < 8.5) wy += 0.25; // a stretch of west wall with nothing hung on it
      place(2.5, wy, Math.PI);
      keys.KeyW = true;
      sim(1.5);
      const stopX = P.x;
      // diagonally into the north wall: slide along it, not stick
      place(3.5, 1.6, -Math.PI / 2 + 0.6);
      sim(1);
      const slideX = P.x - 3.5,
        wallY = P.y;
      keys.KeyW = false;
      // run into the corner by the console and the crate: never inside anything
      let inside = 0;
      place(2.5, 2.5, -2.4);
      keys.KeyW = keys.ShiftLeft = true;
      sim(1.5, () => {
        if (solid(P.x, P.y) || propAt(P.x, P.y, 0.15)) inside++;
      });
      keys.KeyW = keys.ShiftLeft = false;
      return { stopX, slideX, wallY, inside };
    });
    check("walls stop you at your radius", Math.abs(col.stopX - 1.22) < 0.03, col);
    check("you slide along walls", col.slideX > 0.6 && col.wallY > 1.2 && col.wallY < 1.25);
    check("never inside walls or props", col.inside === 0);
    // ---- vault and lean ----
    const vt = await ev(() => {
      resetRoom(0);
      ENEMIES = [];
      place(15.2, 8.85, Math.PI / 2); // facing the low crate wall
      sim(0.05);
      const can = !!vaultSpot();
      startVault(vaultSpot());
      let inside = 0;
      sim(0.9, () => {
        if (!P.vault && propAt(P.x, P.y, 0.15)) inside++;
      });
      const over = P.y;
      place(20.5, 3.05, -Math.PI / 2); // facing a head-high stack
      sim(0.05);
      return { can, over, inside, tall: !!vaultSpot() };
    });
    check("vault over low cover", vt.can && vt.over > 10 && vt.inside === 0, vt);
    check("no vaulting over tall cover", !vt.tall);
    // only when it is meant: close, square to it, not backing off, never over small things; a jump that comes down on something goes
    // on off it without a jerk; whoever walks at you steps round you (13aa, 13c steer)
    const meant = await ev(() => {
      resetRoom(0);
      ENEMIES = [];
      const r = {},
        at = (y, a) => (place(15.2, y, a), sim(0.02), !!vaultSpot()),
        S0 = Math.PI / 2;
      r.close = at(8.85, S0);
      r.far = !at(8.4, S0);
      r.aside = !at(8.85, S0 + 0.9);
      place(15.2, 8.85, S0);
      keys.KeyS = true;
      r.back = !vaultSpot();
      keys.KeyS = false;
      r.small = ["bucket", "scrap", "cup", "stool", "package", "rtableA", "bed"].every(m => !PROP_M[m].vault);
      // over it: the eye never nearer the top than a hand, no step bigger than a run's
      const p = PROPS.find(q => q.m === "crate" && Math.abs(q.x - 15.2) < 0.01 && Math.abs(q.y - 9.6) < 0.01);
      place(15.2, 8.85, S0);
      tryJump();
      ((r.eye = 9), (r.step = 0));
      while (P.vault) {
        const y = P.y;
        vaultTick(1 / 60);
        r.step = Math.max(r.step, P.y - y);
        if (Math.abs(P.y - p.y) < p.hy) r.eye = Math.min(r.eye, EYE - 0.2 * P.cr + P.vz - p.h);
      }
      // down on top of it out of the air
      place(15.2, 9.5, S0);
      Object.assign(P, { jz: 0.6, jv: -0.5, vy: 2 });
      r.off = 0;
      for (let i = 0; i < 60; i++) {
        const y = P.y;
        sim(1 / 60);
        r.off = Math.max(r.off, Math.abs(P.y - y));
      }
      r.clear = !propAt(P.x, P.y, 0.15) && P.jz === 0;
      // someone walks to a place behind you
      resetRoom(0);
      const e = ENEMIES[0];
      for (const o of ENEMIES) if (o !== e) Object.assign(o, { dead: true, x: 1, y: 1 });
      Object.assign(e, { x: 14, y: 5, vx: 0, vy: 0, path: null });
      place(17, 5, 0);
      let t = 0;
      while (t < 12 && !steer(e, 20, 5, 0.9, 1 / 60)) t += 1 / 60;
      r.round = t < 9;
      return r;
    });
    check(
      "a vault only when it is meant, your eye clear over the top, no jerk off a thing you land on; a walker steps round you",
      ["close", "far", "aside", "back", "small", "clear", "round"].every(k => meant[k]) &&
        meant.eye > 0.04 &&
        meant.step < 0.08 &&
        meant.off < 0.1,
      meant,
    );
    const ln = await ev(() => {
      place(4.5, 5.5, 0);
      keys.KeyX = true;
      sim(0.5);
      const open = P.leanOff;
      place(8.7, 7.5, -Math.PI / 2); // a wall just to your right
      sim(0.5);
      const wall = P.leanOff,
        eyeIn = solid(P.ex, P.ey);
      keys.KeyX = false;
      sim(0.5);
      return { open: +open.toFixed(2), wall: +wall.toFixed(2), eyeIn, back: +P.leanOff.toFixed(2) };
    });
    check("lean moves your eye out, never into a wall", ln.open > 0.3 && ln.wall < 0.2 && !ln.eyeIn && ln.back < 0.02, ln);
    // ---- the noise-maker and the lamps ----
    const dc = await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      e.pat = null;
      e.x = e.hx = 21.5;
      e.y = e.hy = 6;
      e.fa = e.fa0 = 0; // facing away
      place(15.5, 6, 0);
      P.crT = true; // crouched: guards see further now, and this check is about the noise, not being seen
      P.cr = 1;
      throwDecoy();
      let landed = null;
      sim(1.5, () => {
        if (!landed && e.inv) landed = e.inv.slice();
      });
      return { left: S.decoys, landed, aggro: !!e.aggro, far: landed && Math.hypot(landed[0] - P.x, landed[1] - P.y) };
    });
    check("a thrown noise-maker draws a guard to where it lands", dc.left === 2 && !!dc.landed && !dc.aggro && dc.far > 1, dc);
    const lp = await ev(() => {
      resetRoom(0);
      ENEMIES = [];
      const before = lmAt(16.5, 4.5);
      place(16.5, 5.8, -Math.PI / 2); // a step back from under it: the view tips up to 95 at most
      P.pitch = 95;
      sim(0.05);
      renderWalk();
      P.sp = 0;
      P.cd = 0;
      shootWalk();
      const cracked = LAMPS.filter(l => l.cracked && !l.off).length;
      P.cd = 0;
      shootWalk();
      const off = LAMPS.filter(l => l.off).length,
        after = lmAt(16.5, 4.5);
      // a yard lamp on the power cycle (a room light, 13e): one shot dims it, a second kills it
      const cy = DLIGHTS.find(l => l.k === "cycle");
      shootLamp(cy.x, cy.y);
      const dim = !!cy.cracked && !cy.dead;
      shootLamp(cy.x, cy.y);
      resetRoom(0);
      return {
        cracked,
        off,
        dim,
        dead: !!cy.dead,
        before: +before.toFixed(2),
        after: +after.toFixed(2),
        back: LAMPS.every(l => !l.off && !l.cracked) && DLIGHTS.every(l => !l.dead),
      };
    });
    check(
      "shoot a lamp: the first shot cracks it, the second puts that pool of light out",
      lp.cracked === 1 && lp.off === 1 && lp.after < lp.before - 0.1,
      lp,
    );
    check("room lights break too: one shot dims, two kill", lp.dim && lp.dead, lp);
    check("the console brings the lamps back", lp.back);
    // ---- breaking things (13p-break) ----
    const bk = await ev(() => {
      resetRoom(0);
      ENEMIES = [];
      const c = PROPS.find(p => p.m === "crate" && p.x === 3 && p.y === 3);
      place(3, 4.9, -Math.PI / 2);
      P.pitch = -25;
      sim(0.05);
      let shots = 0;
      while (!c.gone && shots < 8) {
        P.sp = 0;
        P.cd = 0;
        renderWalk();
        shootWalk();
        sim(0.15);
        shots++;
      }
      const holes = c.g ? c.g.filter(v => v === 255).length : 0;
      sim(3);
      const pieces = DEBRIS.length,
        still = DEBRIS.every(d => d.rest),
        free = navFree(3, 3);
      resetRoom(0);
      return { shots, gone: c.gone, holes, pieces, still, free, back: !PROPS.some(p => p.gone) && DEBRIS.length === 0 };
    });
    check(
      "shot cover gets holes, then falls apart into pieces that come to rest; guards can walk there; the console puts it back",
      bk.shots >= 2 && bk.shots <= 4 && bk.gone && bk.holes > 0 && bk.pieces >= 3 && bk.still && bk.free && bk.back,
      bk,
    );
    const hd = await ev(() => {
      resetRoom(0);
      ENEMIES = [];
      const rounds = m => {
        const p = PROPS.find(p => p.m === m && !p.gone);
        let n = 0,
          wear = [];
        while (!p.gone && n < 200) {
          hitProp(p, p.x, p.y - p.hy, p.h * 0.5, 0, 1, SHOT.body, "you");
          n++;
          if (p.wear !== wear[wear.length - 1]) wear.push(p.wear);
        }
        return { n, wear: wear.length };
      };
      const r = {
        crate: rounds("crate").n,
        stack: rounds("stack").n,
        barrier: rounds("barrier"),
        every: PROPS.every(p => !!hardness(p).hp),
      };
      resetRoom(0);
      return r;
    });
    check(
      "every voxel object has a hardness: a crate takes 3 rounds, a stack 7, heavy cover about two magazines and wears in stages",
      hd.crate === 3 && hd.stack === 7 && hd.barrier.n >= 40 && hd.barrier.n <= 50 && hd.barrier.wear === 3 && hd.every,
      hd,
    );
    const pb = await ev(() => {
      let r0;
      resetRoom(0);
      const q = PILLARS.find(q => q.x === 24 && q.y === 21),
        e = ENEMIES[0];
      Object.assign(e, { x: 24.5, y: 22.6 }); // a guard standing right by it, unaware
      ENEMIES = [e];
      // a heavy metal fitting right by it, and heavy cover a little further off
      const box = PROPS.find(p => hardness(p).mat === "metal" && hardness(p).hp >= 600),
        wall = PROPS.find(p => p.m === "barrier");
      Object.assign(box, { x: 23.6, y: 22.6 });
      Object.assign(wall, { x: 25.9, y: 22.4 });
      place(30, 24, 0);
      let shots = 0;
      while (!(q.armed > 0) && shots < 80) {
        hitPillar(24.5, 21.99, SHOT.body, "you", 0.6, 0, -1); // all into one spot on its south face
        shots++;
      }
      const armed = q.armed > 0 && MAP[21][24] === "#";
      r0 = { marks: WEAR[21 * MW + 24].marks.length };
      sim(0.4);
      const standing = MAP[21][24] === "#";
      sim(2.5);
      const r = {
        shots,
        armed,
        standing,
        open: MAP[21][24] === ".",
        pieces: DEBRIS.length,
        guard: e.dead,
        hp: S.hp,
        walk: navFree(24.5, 21.5),
        ...r0,
        after: !WEAR[21 * MW + 24],
        box: box.m + (box.gone ? " gone" : " standing"),
        wall: wall.gone ? "gone" : Math.round(wall.hp ?? hardness(wall).hp),
      };
      resetRoom(0);
      r.back = MAP[21][24] === "#" && PILLARS.every(q => q.hp === PILLAR.hp);
      return r;
    });
    check(
      "a pillar takes more than heavy cover (53 rounds), vents, then blows apart: the guard by it goes down, the floor opens, you're safe out of reach, reset brings it back; its scars go when it does; heavy fittings right by it are torn apart, heavy cover is badly hurt",
      pb.shots === 53 &&
        pb.armed &&
        pb.standing &&
        pb.open &&
        pb.pieces >= 10 &&
        pb.guard &&
        pb.hp === 100 &&
        pb.walk &&
        pb.back &&
        pb.marks === 1 &&
        pb.after &&
        pb.box.endsWith("gone") &&
        pb.wall !== "gone" &&
        pb.wall < 900,
      pb,
    );
    const scar = await ev(() => {
      resetRoom(0);
      const q = PILLARS.find(q => q.x === 24 && q.y === 21),
        wr = () => WEAR[21 * MW + 24],
        leaks = () => {
          fxClear();
          let n = 0;
          for (let i = 0; i < 600; i++) {
            pillarLeak(q, 1 / 60);
            n += FXC;
            fxClear();
          }
          return n;
        };
      // one round low on the left of its south face, as you face it from the south
      hitPillar(24.25, 21.99, SHOT.body, "you", 0.5, 0, -1);
      const m = wr().marks[0],
        base = wallTex(24, 21, 1, -1),
        tex = wornTex(base, wr(), m.face, 0),
        at = (t, u, v) => t.c[v * 64 + u] !== base.c[v * 64 + u] || t.s[v * 64 + u] !== base.s[v * 64 + u],
        one = {
          face: m.face,
          u: m.u,
          v: m.v,
          here: at(tex, m.u, m.v),
          far: at(tex, (m.u + 32) & 63, (m.v + 32) & 63),
          leak: leaks(),
        };
      hitPillar(24.27, 21.99, SHOT.body, "you", 0.52, 0, -1); // a second into the same spot deepens it, but doesn't leak yet
      const two = { n: wr().marks[0].n, leak: leaks() };
      hitPillar(24.27, 21.99, SHOT.body, "you", 0.52, 0, -1); // the third starts a thin leak
      const three = leaks();
      for (let i = 0; i < 3; i++) hitPillar(24.25, 21.99, SHOT.body, "you", 0.5, 0, -1);
      const six = leaks();
      hitPillar(24.75, 21.99, SHOT.body, "you", 1.3, 0, -1); // one high on the right is a mark of its own, a storey up
      const other = wr().marks[1];
      resetRoom(0);
      return { one, two, three, six, marks: other && [other.u, other.v, other.f], gone: !wr() };
    });
    check(
      "a round scars a pillar right where it hits (only there); more rounds there deepen it, the third leaks steam, then it jets; reset clears it",
      scar.one.face === 2 &&
        scar.one.u === 47 &&
        scar.one.v === 32 &&
        scar.one.here &&
        !scar.one.far &&
        scar.one.leak === 0 &&
        scar.two.n === 2 &&
        scar.two.leak === 0 &&
        scar.three > 0 &&
        scar.six > scar.three * 3 &&
        scar.marks &&
        scar.marks[0] === 15 &&
        scar.marks[2] === 1 &&
        scar.gone,
      scar,
    );
    // ---- particles (05c-fx): the runner's exhaust burns longer and brighter on boost than at idle, and shows on screen ----
    const plume = await ev(() => {
      const run = (boost, thrust) => {
        startFlight();
        SF.on = null;
        keys.KeyW = thrust;
        keys.ShiftLeft = boost;
        for (let i = 0; i < 90; i++) updFlight(1 / 60);
        keys.KeyW = keys.ShiftLeft = false;
        let far = 0;
        for (let i = 0; i < FXC; i++) {
          const o = i * 6;
          far = Math.max(far, -((FXP[o] - SH.x) * SH.B.f[0] + (FXP[o + 1] - SH.y) * SH.B.f[1] + (FXP[o + 2] - SH.z) * SH.B.f[2]));
        }
        renderFlight();
        const lit = FXL.n;
        present();
        return { n: FXC, far: +far.toFixed(1), lit };
      };
      const r = { idle: run(false, false), boost: run(true, true) };
      endFlight();
      return r;
    });
    check(
      "ship exhaust: a short dim plume at idle, a long one on boost, drawn soft over the frame",
      plume.idle.n > 0 && plume.boost.n > plume.idle.n * 4 && plume.boost.far > plume.idle.far * 3 && plume.boost.lit > 500,
      plume,
    );
    // a guard shot dead lies flat on the deck, not tipped past flat into it (the killing hit's flinch fades)
    const lie = await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      hurtFoe(e, 9999, 1, 0, 2, 0.4);
      sim(1.5);
      const bd = enemyBody(e),
        lo = voxLowest(bd.m, bd.fa, bd.lean) + bd.oz;
      resetRoom(0);
      return { tip: +Math.hypot(...bd.lean).toFixed(2), lowest: +lo.toFixed(3) };
    });
    check("a guard shot dead lies flat on the deck, not sunk into it", lie.lowest > -0.03 && lie.tip < 1.6, lie);
    // falls (13r): each style keeps its lowest voxel on the deck all the way down, ends flat, and the hips are down before
    // the head; a flinch comes and goes back to nothing
    const falls = await ev(() => {
      resetRoom(0);
      const r = {};
      for (const style of ["buckle", "thrown", "spin", "slump"]) {
        const e = mkFoe({ x: ENEMIES[0].x, y: ENEMIES[0].y, fa: Math.PI * 0.9 });
        const hit = { part: style === "thrown" ? "head" : "chest", side: 1, off: style === "spin" ? 0.06 : 0, dmg: 30, range: 5 };
        Object.assign(e, { dead: true, dieT: 0.001, ddx: 1, ddy: 0, hit, killHow: style === "slump" ? "takedown" : "shot" });
        const frames = [];
        let worst = 0;
        for (let t = 0.01; t < 1.2; t += 0.02) {
          e.dieT = t;
          const b = enemyBody(e);
          worst = Math.max(worst, Math.abs(voxLowest(b.m, b.fa, b.lean) + b.oz));
          frames.push({ t, hip: planPoint(b, [0, 0, 25])[2], head: planPoint(b, [0, 0, 47])[2], tip: Math.hypot(...b.lean) });
        }
        const end = frames[frames.length - 1],
          down = k => frames.find(f => f[k] < end[k] + 0.09).t;
        r[style] = {
          got: e.fall.style,
          cm: +(worst * 225).toFixed(1),
          tip: +end.tip.toFixed(2),
          hip: down("hip"),
          head: down("head"),
        };
      }
      resetRoom(0);
      return r;
    });
    check(
      "falls: buckle, thrown, spin and slump each stay on the deck and end flat, the hips down before the head",
      Object.entries(falls).every(([k, f]) => f.got === k && f.cm < 4 && f.tip > 1.45 && f.hip < f.head),
      falls,
    );
    const flinch = await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      shotHitGuard(e, e.x, e.y, 0.75, 1, 0);
      Object.assign(e, { react: { ...e.react, t: 0.06 }, mv: false, stag: 9, kvx: 0, kvy: 0 });
      const gun = JSON.stringify(guardMuzzle(e)),
        hit = enemyBody(e).m,
        same = JSON.stringify(guardMuzzle(e)) === gun;
      sim(0.5);
      const after = enemyBody(e).m;
      resetRoom(0);
      return { part: after && e.react, posed: hit !== after, same };
    });
    check(
      "a hit guard flinches where it was struck and settles back, its gun unmoved",
      flinch.posed && flinch.same && !flinch.part,
      flinch,
    );
    // haze (05d): a leaking pillar's steam hangs in the air, spreads, thins out again, and hides you from a guard
    const hz = await ev(() => {
      resetRoom(0);
      ENEMIES = [];
      const q = PILLARS.find(q => q.x === 24 && q.y === 21);
      for (let i = 0; i < 6; i++) hitPillar(24.25, 21.99, SHOT.body, "you", 0.5, 0, -1); // a scar torn through: it jets steam
      sim(8);
      const at = d =>
        hazeAt(q.x + 0.5 + d, q.y + 0.5) +
        hazeAt(q.x + 0.5 - d, q.y + 0.5) +
        hazeAt(q.x + 0.5, q.y + 0.5 + d) +
        hazeAt(q.x + 0.5, q.y + 0.5 - d);
      const near = at(1),
        wide = at(3),
        sight = hazeSight(q.x - 2.5, q.y + 0.5, q.x + 3.5, q.y + 0.5);
      WEAR[q.y * MW + q.x].marks.length = 0; // the leak stops
      sim(40);
      const later = at(1);
      resetRoom(0);
      return {
        near: +near.toFixed(2),
        wide: +wide.toFixed(2),
        sight: +sight.toFixed(2),
        later: +later.toFixed(3),
        clear: hazeAt(q.x + 1.5, q.y + 0.5),
      };
    });
    check(
      "a leaking pillar fills the air round it with steam that spreads, hides you, and thins out once it stops",
      hz.near > 0.5 && hz.wide > 0.02 && hz.sight < 0.6 && hz.later < hz.near * 0.3 && hz.clear === 0,
      hz,
    );
    // every effect is on the one engine: your casings, blood and chips, suit jets
    const one = await ev(() => {
      const kinds = () => new Set(Array.from(FXT.slice(0, FXC), t => FXLIST[t].draw + ":" + (FXLIST[t].front ? "front" : "")));
      resetRoom(0);
      fxClear();
      ejectCasing();
      burst(P.x + 1, P.y, 0.5, 6, [2, 1]);
      const deck = [...kinds()];
      fxClear();
      evaPuff(1, 0, 0, false);
      const eva = [...kinds()];
      fxClear();
      return { deck, eva, old: typeof WPARTS + typeof SPARKS + typeof EVA_PARTS };
    });
    check(
      "casings, blood and suit jets are particles on the one engine; the old lists are gone",
      one.deck.includes("solid:front") &&
        one.deck.includes("solid:") &&
        one.eva.includes("smoke:") &&
        one.old === "undefined".repeat(3),
      one,
    );
    const cu = await ev(() => {
      resetRoom(0);
      const q = PILLARS.find(q => q.x === 23 && q.y === 11),
        e = ENEMIES[0];
      Object.assign(e, { x: 19.5, y: 7.6, fa: 0, hazards: 1 }); // a guard that always thinks of it, across the hall
      ENEMIES = [e];
      place(22.6, 12.2, -Math.PI / 2);
      stealthAlert("test", [P.x, P.y]);
      let hurt = 0,
        seed = 7919;
      const luck = Math.random; // the same luck every run: which rounds hit the pillar is chance, and a rare run missed it for 150 s
      Math.random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
      sim(150, () => {
        // (stops once the pillar blows; the limit is long because which rounds hit the pillar is luck)
        if (S.hp < 100) hurt += 100 - S.hp;
        S.hp = 100;
        if (q.hp <= -1e9) return false;
      });
      const r = { blown: q.hp <= -1e9, by: q.by && q.by.name, left: Math.round(q.hp), half: PILLAR.hp / 2, hurt };
      Math.random = luck;
      resetRoom(0);
      return r;
    });
    check("a guard fighting you shoots the pillar you stand by", (cu.blown && cu.by === "Vel") || cu.left <= cu.half, cu);
    // ---- look ----
    const lk = await ev(() => {
      place(4.5, 5.5, 0);
      mdx = 100;
      sim(1 / 60);
      const turned = P.a;
      sim(0.5);
      const after = P.a;
      PAD.yaw = 0;
      return { turned, drift: after - turned };
    });
    check("mouse look is direct and doesn't drift", Math.abs(lk.turned - 0.25) < 0.001 && lk.drift === 0, lk);
    check(
      "stick dead zone and curve",
      await ev(() => {
        const r0 = stick(0.12, 0.05, PAD.dzLook),
          r1 = stick(0.2, 0, PAD.dzLook),
          r2 = stick(1, 0, PAD.dzLook);
        return r0[2] === 0 && r1[2] > 0 && r1[2] < 0.15 && r2[2] === 1 && lookCurve(0.5) < 0.5 * lookCurve(1);
      }),
    );
    // ---- the guard: patrol ----
    const pat = await ev(() => {
      resetRoom(0);
      place(2.5, 7.5, Math.PI); // out of sight in the west room
      const e = ENEMIES[0],
        hit = new Set();
      let maxStuck = 0,
        maxTurn = 0,
        lastFa = e.fa;
      sim(40, () => {
        e.pat.forEach((p, i) => {
          if (Math.hypot(p[0] - e.x, p[1] - e.y) < 0.3) hit.add(i);
        });
        maxStuck = Math.max(maxStuck, e.stuck || 0);
        maxTurn = Math.max(maxTurn, Math.abs(angDiff(lastFa, e.fa)));
        lastFa = e.fa;
      });
      return { visited: hit.size, of: e.pat.length, maxStuck, maxTurn, sus: e.sus, st: e.st };
    });
    check("guard walks its whole patrol route", pat.visited === pat.of && pat.st === "patrol", pat);
    check("guard never gets stuck on the route", pat.maxStuck < 0.5);
    check("guard turns smoothly", pat.maxTurn < 0.2);
    // ---- spotting and the meter ----
    const sp = await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      e.pat = null;
      e.x = e.hx = 20.5;
      e.y = e.hy = 5.5;
      e.fa = e.fa0 = Math.PI;
      place(15.5, 5.5, 0); // five cells in front of it, standing, under a lamp
      let firstSus = -1,
        stare = false;
      sim(4, t => {
        if (firstSus < 0 && e.sus > 0.05) firstSus = t;
        if (e.sus > 0.25 && e.sus < 0.45 && !e.mv) stare = true;
        if (e.aggro) return false;
      });
      return { firstSus, stare, aggro: !!e.aggro, call: e.callT };
    });
    check("the meter fills when a guard sees you", sp.firstSus >= 0 && sp.firstSus < 0.5, sp);
    check("it stops to stare before it's sure", sp.stare);
    check("a full meter means spotted, and it calls it in", sp.aggro && sp.call > 0);
    // shooting the guard who is calling it in knocks the call back
    const kb = await ev(() => {
      const e = ENEMIES[0],
        c0 = e.callT;
      emit("hurt", { who: e });
      return { before: c0, after: e.callT };
    });
    check("hitting a guard mid-call knocks the call back", kb.after > kb.before, kb);
    const dk = await ev(() => {
      // the same five cells, standing, but in a dark patch: it doesn't make you out
      resetRoom(0);
      const e = ENEMIES[0];
      e.pat = null;
      e.x = e.hx = 25.5;
      e.y = e.hy = 8.5;
      e.fa = e.fa0 = Math.PI;
      place(20.5, 8.5, 0);
      sim(3);
      const dark = { sus: +e.sus.toFixed(2), vis: +P.vis.toFixed(2) };
      // fire once from there: the muzzle flash gives you away for a moment
      P.cd = 0;
      shootWalk();
      sim(1 / 60);
      return { ...dark, flashVis: +P.vis.toFixed(2) };
    });
    check("darkness hides you at a range where light gives you away", dk.sus < 0.05 && dk.vis < 0.4, dk);
    check("your muzzle flash lights you up", dk.flashVis > 0.7);
    const hid = await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      e.pat = null;
      e.x = e.hx = 21.5;
      e.y = e.hy = 12;
      e.fa = e.fa0 = -Math.PI / 2;
      // you crouch behind the low crate wall, the guard looks your way from the other side
      place(15, 8.9, Math.PI / 2);
      keys.KeyC = true;
      sim(3);
      keys.KeyC = false;
      return e.sus;
    });
    check("crouching behind low cover hides you", hid < 0.05, hid);
    // ---- fight and chase ----
    const ch = await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      place(17.5, 6.5, 0);
      spotted(e);
      let shots = 0;
      sim(3.5, () => {
        S.hp = S.maxHp; // keep you up: this is about the guard
        shots = Math.max(shots, BOLTS.length);
      });
      const fired = shots > 0 || e.burst !== 0;
      // you slip back through the door into the west room: it runs to where it last saw you
      place(6, 7.5, Math.PI);
      BOLTS = [];
      let reach = 9;
      let chased = false,
        st = new Set();
      sim(7, () => {
        S.hp = S.maxHp;
        st.add(e.st + (e.job ? ":" + e.job : ""));
        if ((e.st === "chase" && e.mv) || e.job === "hold") chased = true;
        if (e.lk) reach = Math.min(reach, Math.hypot(e.x - e.lk[0], e.y - e.lk[1]));
      });
      return { fired, chased, states: [...st], reach: +reach.toFixed(2), hp: S.hp };
    });
    check("a spotted guard shoots", ch.fired, ch);
    check("losing you, it chases or holds the angle on where you went", ch.chased);
    const hunt = await ev(() => {
      // still nowhere in sight: it hunts round there, then a lone guard goes back to searching (the call fails)
      const e = ENEMIES[0];
      place(2.5, 2.5, 0);
      let hunted = false;
      sim(12, () => {
        if (e.st === "hunt") hunted = true;
        if (HOSTILE) return false;
      });
      return { hunted, st: e.st, aggro: !!e.aggro, hostile: HOSTILE };
    });
    check("losing it: hunt, then the alarm or back to searching", hunt.hunted || hunt.hostile, hunt);
    // ---- hearing ----
    const nz = await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      e.pat = null;
      e.x = e.hx = 14.5;
      e.y = e.hy = 5;
      e.fa = e.fa0 = 0; // facing away, east
      S.supp = 0;
      place(6.5, 6.5, 0); // in the west room, behind the closed door
      P.crT = true; // crouched, so this is about hearing, not being seen
      P.cr = 1;
      P.cd = 0;
      shootWalk();
      const d0 = Math.hypot(e.x - 6.5, e.y - 6.5);
      sim(4, () => {
        P.x = 6.5;
        P.y = 6.5;
      });
      return { hostile: HOSTILE, aggro: !!e.aggro, closer: d0 - Math.hypot(e.x - 6.5, e.y - 6.5) };
    });
    check(
      "a loud shot heard through a door raises the alarm at once, and they come",
      nz.hostile && nz.aggro && nz.closer > 2,
      nz,
    );
    // ---- melee: a silent takedown from behind ----
    const td = await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      e.pat = null;
      e.x = e.hx = 21.5;
      e.y = e.hy = 6;
      e.fa = e.fa0 = 0;
      place(20.6, 6, 0);
      sim(0.1);
      addMod("test", "takedowns", { add: 1 }); // Quick takedown (15f): it lands at once
      const t = takedownTarget() === e;
      melee(); // a tap does nothing: takedowns need a hold
      const tap = e.dead;
      keys.KeyQ = true;
      sim(TAKEDOWN_HOLD + 0.1);
      keys.KeyQ = false;
      dropMods("test");
      return { t, tap, dead: e.dead, hostile: HOSTILE };
    });
    check("takedown from behind: a tap does nothing, holding strike does it", td.t && !td.tap && td.dead && !td.hostile, td);
    // ---- stealth counts: walking up behind a guard is heard at low stealth (it turns round), crouching or high stealth gets you in ----
    const sneak = await ev(() => {
      // walk (or crouch) from 3.5 m behind a guard facing away; true if you reach takedown range with it still unaware
      const reach = (st, crouch) => {
        resetRoom(0);
        const e = ENEMIES[0];
        e.pat = null;
        e.x = e.hx = 21.5;
        e.y = e.hy = 6;
        e.fa = e.fa0 = 0;
        place(18, 6, 0);
        addMod("test", "stealth", { add: st - stealthStat() });
        addMod("test", "takedowns", { add: 1 });
        let got = false;
        sim(4, () => {
          keys.KeyW = true;
          keys.KeyC = crouch;
          if (takedownTarget() === e) return !(got = true);
          if (!unaware(e)) return false;
        });
        keys.KeyW = keys.KeyC = false;
        sim(0.4); // stand up
        const sus = +e.sus.toFixed(2);
        dropMods("test");
        return { got, sus };
      };
      return { walk1: reach(1, false), walk9: reach(9, false), crouch4: reach(4, true), crouch1: reach(1, true) };
    });
    check(
      "stealth counts: at stealth 1 a guard hears you walk up and turns; crouched, or at stealth 9, you get behind it",
      !sneak.walk1.got && sneak.walk9.got && sneak.crouch4.got,
      sneak,
    );
    // ---- a heavy is too sturdy for one takedown; armour soaks hits and the stall patches it ----
    const tdh = await ev(() => {
      resetRoom(3);
      const e = ENEMIES.find(o => o.heavy);
      ENEMIES = [e];
      e.duties = null;
      e.pat = null;
      e.x = e.hx = 21.5;
      e.y = e.hy = 6;
      e.fa = e.fa0 = 0;
      place(20.6, 6, 0);
      sim(0.1);
      keys.KeyQ = true;
      sim(TAKEDOWN_HOLD + 0.1);
      keys.KeyQ = false;
      // a plain takedown can't take a heavy at all (only Quick takedown can, 15f)
      const heavy = { dead: e.dead, struggle: !!(GRAB.on && e.held), target: !!takedownTarget() };
      struggleEnd();
      resetRoom(0);
      // armour cuts a hit where it lands by rating / (rating + 100), wears a point, and armour piercing gets past it
      const hit = (loc, pierce) => {
          const h = { dmg: 20, how: "bolt", loc, pierce };
          emit("youhurt", h);
          return +h.dmg.toFixed(2);
        },
        ap0 = S.ap,
        vest = hit("chest"),
        worn = ap0 - S.ap,
        pierced = hit("chest", 0.5),
        bareHead = hit("head");
      S.ap = ap0;
      wearArmor("plate");
      const slow = stat("walk", MOVE.walk) < MOVE.walk,
        plate = hit("chest");
      wearArmor("none");
      const bare = hit("chest"),
        hp0 = S.hp;
      hurtYou(20, "bolt");
      wearArmor(START_ARMOR);
      return { heavy, vest, worn, pierced, bareHead, plate, slow, bare, hurt: hp0 - S.hp };
    });
    check(
      "a plain takedown can't take a heavy; armour cuts hits where they land, piercing gets past, plate slows you",
      !tdh.heavy.dead &&
        !tdh.heavy.struggle &&
        !tdh.heavy.target &&
        Math.abs(tdh.vest - 20 * (100 / 130)) < 0.05 &&
        tdh.worn === 1 &&
        tdh.pierced > tdh.vest &&
        tdh.bareHead === 20 &&
        Math.abs(tdh.plate - 12.5) < 0.05 &&
        tdh.slow &&
        tdh.bare === 20 &&
        tdh.hurt === 20,
      tdh,
    );
    // ---- a fight is heard: a scream draws those nearby, and a fight left going raises the alarm ----
    const fh = await ev(() => {
      resetRoom(1);
      const [vel, rook] = ENEMIES;
      for (const e of ENEMIES) e.duties = e.pat = null;
      vel.x = vel.hx = 21.5;
      vel.y = vel.hy = 6;
      vel.fa = vel.fa0 = 0;
      rook.x = rook.hx = 21.5;
      rook.y = rook.hy = 11;
      rook.fa = rook.fa0 = 0;
      place(20.6, 6, 0);
      sim(0.1);
      hurtFoe(vel, 20, 1, 0, 0, 0.2); // a punch that doesn't drop him
      const heard = (rook.sus || 0) >= 0.8 || rook.aggro;
      resetRoom(0);
      const e = ENEMIES[0];
      e.pat = null;
      e.x = e.hx = 21.5;
      e.y = e.hy = 6;
      spotted(e);
      e.callT = 99; // he never gets the call out
      place(3, 3, 0); // out of his sight
      sim(FIGHT.alarm + 0.5, () => (S.hp = S.maxHp));
      return { heard, alarm: HOSTILE };
    });
    check("a scream draws a guard nearby; a fight left going raises the alarm", fh.heard && fh.alarm, fh);
    // ---- run and gun: wall jumps, one dodge in the air, bolts passing through a dodge ----
    const rg = await ev(() => {
      resetRoom(0);
      ENEMIES = [];
      place(1.35, 5.5, 0); // the west wall just behind you
      P.jv = MOVE.jumpV;
      sim(0.15);
      P.vx = -1; // drifting into the wall
      tryJump();
      const kick = { vx: +P.vx.toFixed(2), jv: +P.jv.toFixed(2), n: P.wallN };
      tryJump(); // the same wall again: no
      const again = P.wallN;
      sim(0.05);
      P.dodgeCd = 0;
      P.dodgeReq = [0, 1];
      sim(0.05);
      const air1 = P.airDodged === 1 && P.ifr > 0;
      P.dodgeCd = 0;
      P.ifr = 0;
      P.dodgeReq = [0, -1];
      sim(0.05);
      const air2 = P.ifr > 0 ? "dodged twice" : "no second dodge";
      P.dodgeReq = null;
      let peak = 0;
      for (let i = 0; i < 4; i++) {
        P.wallLast = null; // wall after wall, as high as it goes
        P.wallN = 0;
        place(1.35, 5.5, 0);
        tryJump();
        sim(0.15, () => void (peak = Math.max(peak, EYE + P.jz)));
      }
      sim(1.5); // land
      const landed = P.jz === 0 && !P.airDodged && P.wallN === 0;
      // a bolt straight at you mid-dodge goes through
      P.ifr = MOVE.dodgeIfr;
      const hp0 = S.hp;
      BOLTS.push({ x: P.x - 0.6, y: P.y, z: EYE - 0.2, vx: 30, vy: 0, vz: 0, sx: P.x - 3, sy: P.y });
      sim(0.1);
      const hurt = hp0 - S.hp;
      // Dodge and Wall jump: more air moves (Perfect dodge's slow motion has its own check, "acrobatics:")
      SK.stat.ref = 4; // deep enough in Reflex for Wall jump
      learnSkill("bullet");
      learnSkill("dancer");
      const build = {
        walls: stat("wallJumps", MOVE.wallJumps),
        air: stat("airDodges", 1),
      };
      resetSkills();
      return { kick, again, air1, air2, landed, hurt, build, peak: +peak.toFixed(2), ceil: CUR.ceil };
    });
    check(
      "wall jump kicks you off a wall, once per wall; one dodge in the air; a dodge lets a bolt through",
      rg.kick.vx > 3 &&
        rg.kick.jv > 2 &&
        rg.kick.n === 1 &&
        rg.again === 1 &&
        rg.air1 &&
        rg.air2 === "no second dodge" &&
        rg.landed &&
        rg.hurt === 0 &&
        rg.peak < rg.ceil - 0.1 &&
        rg.build.walls === 5 &&
        rg.build.air === 2 &&
        rg,
    );
    // ---- builds: every playstyle starts with its own kit and gun ----
    const bds = await ev(() => {
      const out = {};
      for (const k of Object.keys(BUILDS)) {
        pickBuild(k);
        out[k] = [S.maxHp, MAGN(), S.res, S.armor, +stat("fireCd", 0.26).toFixed(2), Math.round(stat("pellets", 1))];
      }
      const btns = document.querySelectorAll("#builds .bld, #bBuild").length,
        guns = new Set(Object.keys(BUILDS).map(k => BUILDS[k].gun || "pistol")).size;
      pickBuild("none");
      return { out, btns, guns };
    });
    check(
      "ten builds plus base, each with its own kit; no build picker on the start screen or pause menu",
      Object.keys(bds.out).length === 11 &&
        bds.btns === 0 &&
        bds.guns === 8 &&
        bds.out.juggernaut[3] === "plate" &&
        bds.out.breacher[5] === 8 &&
        bds.out.rifleman[1] === 30 &&
        bds.out.marksman[1] === 5,
      bds,
    );
    // ---- weapons: five variants of every type, each one fires; features do what they say ----
    const wp = await ev(() => {
      const bt = {
        pistol: "none",
        cannon: "gunslinger",
        smg: "runGun",
        rifle: "rifleman",
        sniper: "marksman",
        scatter: "breacher",
        heavy: "juggernaut",
        smart: "implant",
      };
      let fired = 0;
      const fire = () => {
        P.gun = 1;
        P.low = 0;
        P.rel = 0;
        P.cd = 0;
        P.trig = false;
        mouseDown = true;
        document.pointerLockElement || (keys.KeyJ = true);
      };
      const stop = () => {
        mouseDown = false;
        keys.KeyJ = false;
      };
      for (const [t, b] of Object.entries(bt)) {
        wearBuild(b);
        for (let i = 0; i < 5; i++) {
          pickWeapon(i);
          ENEMIES = [];
          const m0 = S.mag;
          fire();
          sim(0.05);
          stop();
          sim(0.3);
          if (S.mag < m0) fired++;
        }
      }
      // a three-round burst from one pull
      wearBuild("none");
      pickWeapon(2);
      ENEMIES = [];
      const b0 = S.mag;
      fire();
      sim(0.02);
      stop();
      sim(0.4);
      const burst = b0 - S.mag;
      // splash: a round into the wall by a guard hurts him
      wearBuild("gunslinger");
      pickWeapon(3);
      const e = ENEMIES[0];
      ENEMIES = [e];
      e.duties = e.pat = null;
      place(18, 6, 0);
      e.x = 22.2;
      e.y = 6.6;
      const hp0 = e.hp;
      splashAt(22.3, 6.2, 0.5, null);
      const splash = hp0 - e.hp;
      // leech heals, self-loading refills
      wearBuild("implant");
      pickWeapon(2);
      S.hp = 50;
      healLeech(40);
      const leech = S.hp - 50;
      pickWeapon(3);
      ENEMIES = [];
      S.mag = 0;
      sim(2);
      const selfLoad = S.mag;
      wearBuild("none");
      pickWeapon(0);
      return { fired, burst, splash: Math.round(splash), leech, selfLoad };
    });
    check(
      "40 weapons all fire; a burst gun fires three per pull; splash, leech and self-loading work",
      wp.fired === 40 && wp.burst === 3 && wp.splash > 0 && wp.leech === 12 && wp.selfLoad >= 2,
      wp,
    );
    // third person: running, jumping and sliding each show their own body; the walk has eight frames
    const tpp = await ev(() => {
      TPV = true;
      const v = PVOX.armed,
        seen = new Set();
      for (let k = 0; k < 16; k++) seen.add(bodyPose(v, k / 8, true, false, 0).m);
      const run = bodyPose(v, 0, true, false, 0, "run").m,
        out = { walk: seen.size, run: run === v.run0, jump: bodyPose(v, 0, true, false, 0, "jump").m === v.jump };
      const sl = P.slide;
      P.slide = 0.3;
      out.slide = playerBody().m === v.slide;
      P.slide = sl;
      TPV = false;
      return out;
    });
    check("third-person run, jump and slide poses", tpp.walk >= 5 && tpp.run && tpp.jump && tpp.slide, JSON.stringify(tpp));
    // crouch walking steps through its own frames instead of sliding in the kneel pose
    const cw = await ev(() => {
      const v = PVOX.plain,
        seen = new Set();
      for (let k = 0; k < 16; k++) seen.add(bodyPose(v, k / 8, true, false, 1).m);
      return { frames: seen.size, kneel: seen.has(v.crouch), still: bodyPose(v, 0, false, false, 1).m === v.crouch };
    });
    check("crouch walking has its own stepping frames", cw.frames >= 4 && !cw.kneel && cw.still, JSON.stringify(cw));
    // gaits: each foot is planted and then lifted, the two half a cycle apart; a foot lands at every whole footfall,
    // and a runner has both feet off the deck between them
    const gait = await ev(() => {
      const v = PVOX.plain,
        bad = [];
      for (const kind of Object.keys(GAITS)) {
        const G = GAITS[kind],
          up = gaitNames(kind).map(n => poseModel(v, n).limbs.legs.map(l => +(l[2][2] > 3.7)));
        if (![0, 1].every(k => up.some(f => f[k]) && up.some(f => !f[k]))) bad.push(kind + " never lifts or plants");
        if (up.some(f => f[0] && f[1]) !== G.stance < 0.5) bad.push(kind + " flight");
        for (const ph of [0, 1]) {
          const m = poseModel(v, gaitPose(kind, ph, false, kind === "back")),
            z = m.limbs.legs.map(l => l[2][2]);
          if (Math.min(...z) > 4) bad.push(kind + " no foot down at footfall " + ph);
        }
      }
      return { bad };
    });
    check("gaits: a planted stance and a lifted swing for each foot, landing on the footfall", !gait.bad.length, gait);
    // feet that stay put (tools/feet.js): every kind of walker, on the models as drawn
    const feet = await feetCheck(b);
    check(
      "feet: a planted boot never slides more than 13% of a step, starting and stopping too (yours under a fifth)",
      feet.ok,
      feet,
    );
    // a vault carries your body over the cover, never through it; jumping shows push-off, tuck, reach and a landing
    const moves = await ev(() => {
      resetRoom(0);
      for (const e of ENEMIES) e.dead = true;
      const out = { inside: 0, over: false, jump: new Set() };
      TPV = true;
      P.tpd = 1;
      S.armed = false;
      P.gun = 0;
      const p = PROPS.find(q => {
        if (q.h <= 0.2 || q.h > MOVE.vaultH) return false;
        [P.x, P.y, P.a] = [q.x - q.hx - 0.3, q.y, 0];
        return !!(spotFree(P.x, P.y, MOVE.r) && vaultSpot());
      });
      startVault(vaultSpot());
      while (P.vault) {
        const b = playerBody(),
          m = b.m,
          { ax, ay, az, o } = voxAxes(m, b.x, b.y, b.fa, b.oz, b.lean);
        for (const i of m.used || usedOf(m)) {
          const x = i % (m.X + 1),
            r = (i / (m.X + 1)) | 0,
            y = r % (m.Y + 1),
            z = (r / (m.Y + 1)) | 0,
            [wx, wy, wz] = [0, 1, 2].map(k => o[k] + ax[k] * x + ay[k] * y + az[k] * z);
          if (Math.abs(wx - p.x) < p.hx && Math.abs(wy - p.y) < p.hy && wz < p.h - 0.01) out.inside++;
        }
        out.over = out.over || (POSES[vaultPose(P.vault)[0]].up > 8 && m === PVOX.plain[vaultPose(P.vault)[0]]);
        vaultTick(1 / 60);
      }
      sim(0.5);
      tryJump();
      for (let i = 0; i < 50; i++) {
        sim(1 / 60);
        const m = playerBody().m;
        for (const n of ["jumpPush", "jump", "jumpReach", "land"]) if (PVOX.plain[n] === m) out.jump.add(n);
      }
      TPV = false;
      return { ...out, jump: [...out.jump] };
    });
    check(
      "third person: a vault goes over the cover, a jump pushes off, tucks, reaches and lands",
      moves.over && !moves.inside && moves.jump.length === 4,
      moves,
    );
    // third person: empty hands give a centred orbit camera and the body turns to where you walk; a gun gives the
    // shoulder view and a reticle at the screen centre
    const orb = await ev(() => {
      const g0 = P.gun,
        vx = P.vx,
        vy = P.vy;
      TPV = true;
      P.gun = 0;
      P.tps = 0;
      P.vx = -Math.sin(P.a) * 2;
      P.vy = Math.cos(P.a) * 2;
      for (let k = 0; k < 60; k++) shoulderCam();
      const turned = Math.abs(Math.sin(P.bodyA - P.a)) > 0.9,
        side = Math.abs((CX - P.x) * -Math.sin(P.a) + (CY - P.y) * Math.cos(P.a));
      P.gun = 1;
      for (let k = 0; k < 60; k++) shoulderCam();
      const faces = Math.abs(Math.sin(P.bodyA - P.a)) < 0.01;
      FB.fill(5);
      drawCrosshair(P.a, 1);
      const cross = FB[(H / 2) * W + W / 2] === 12;
      Object.assign(P, { gun: g0, vx, vy });
      TPV = false;
      return { turned, centred: side < 0.02, faces, cross };
    });
    check(
      "third person: orbit with empty hands, shoulder and reticle with a gun",
      orb.turned && orb.centred && orb.faces && orb.cross,
      JSON.stringify(orb),
    );
    // all 40 gun models really differ in shape
    const ar = await ev(() => {
      const shapes = new Set();
      for (const t of Object.keys(WVARS))
        for (let i = 0; i < 5; i++) {
          const m = gunModel(LOOK, WVARS[t][i].supp ? 1 : 0, t, WVARS[t][i].glow, gunLook(t, i));
          let n = 0;
          for (const v of m.g) if (v !== 255) n++;
          shapes.add(t + ":" + n);
        }
      return { shapes: shapes.size };
    });
    check("all 40 gun models have their own shape", ar.shapes === 40, ar);
    // a gunshot turns the whole room; armour charges back; stims heal over time; guards can drop stims
    const hl = await ev(() => {
      resetRoom(SETUP_START);
      S.supp = 0;
      const [sx, sy] = [ENEMIES[0].x, ENEMIES[0].y + 0.5], // a shot fired among the seven
        far = ENEMIES.filter(e => Math.hypot(e.x - sx, e.y - sy) < FIGHT.gun);
      for (const e of far) e.fa = Math.atan2(e.y - sy, e.x - sx); // all facing away
      stealthNoise(sx, sy, FIGHT.gun, false);
      const turned = far.filter(e => e.aggro || Math.cos(e.fa - Math.atan2(sy - e.y, sx - e.x)) > 0.9).length;
      resetRoom(0);
      ENEMIES = [];
      // stamina: a long sprint runs it dry and leaves you winded; standing still fills it back
      keys.ShiftLeft = keys.KeyW = true;
      let ran = 0;
      const [x0, y0] = [P.x, P.y];
      for (let i = 0; i < 1200 && !P.winded; i++) {
        [P.x, P.y] = [x0, y0]; // back to the start each step: never reach a wall
        sim(1 / 60);
        if (P.run) ran += 1 / 60;
      }
      sim(0.5);
      const winded = P.winded && !P.run;
      keys.ShiftLeft = keys.KeyW = false;
      sim(6);
      const charged = winded && Math.abs(ran - MOVE.sprint) < 0.3 && P.stam === 1 && !P.winded;
      resetRoom(0);
      ENEMIES = [];
      S.hp = 40;
      const st0 = S.stims;
      useStim();
      const hp1 = S.hp;
      sim(2);
      const e = { x: P.x + 3, y: P.y, dead: true };
      ENEMIES = [e];
      for (let i = 0; i < 40; i++) emit("kill", { who: e, how: "shot" });
      return {
        turned,
        heard: far.length,
        charged,
        used: st0 - S.stims,
        hp1,
        hp2: Math.round(S.hp),
        drops: e.loot.find(l => l.k === "stim").n, // on the body, to search (18e)
      };
    });
    check(
      "an unsilenced shot turns everyone in earshot; sprinting uses stamina; a stim heals over time; guards drop stims",
      hl.turned === hl.heard && hl.heard > 3 && hl.charged && hl.used === 1 && hl.hp1 < 45 && hl.hp2 >= 79 && hl.drops > 3,
      hl,
    );
    // guards pass it on: a shout brings a partner close by, not one far off; a guard sees you from the corner of its eye
    const sh = await ev(() => {
      resetRoom(SETUP_START);
      const hears = (o, a) => Math.hypot(o.x - a.x, o.y - a.y) < (los(o.x, o.y, a.x, a.y) ? SHOUT.r : SHOUT.r * SHOUT.wall),
        a = ENEMIES.reduce((b, e) =>
          ENEMIES.filter(o => o !== e && hears(o, e)).length > ENEMIES.filter(o => o !== b && hears(o, b)).length ? e : b,
        ),
        rest = ENEMIES.filter(o => o !== a),
        near = rest.filter(o => hears(o, a)),
        far = rest.filter(o => Math.hypot(o.x - a.x, o.y - a.y) > SHOUT.r + 1);
      spotted(a);
      const out = {
        near: near.length,
        nearOn: near.filter(o => o.aggro || o.sus >= 0.9).length,
        far: far.length,
        farCalm: far.filter(o => !o.aggro && (o.sus || 0) < 0.5).length,
      };
      resetRoom(0);
      const e = ENEMIES[0];
      ENEMIES = [e];
      e.pat = null;
      e.duties = null;
      place(e.x + 2, e.y, 0);
      e.fa = e.fa0 = Math.atan2(P.y - e.y, P.x - e.x) + 1.7; // you're off to its side, past the cone
      e.sus = 0;
      sim(0.5);
      out.side = +e.sus.toFixed(2);
      return out;
    });
    check(
      "a shout brings guards close by but not far ones; a guard sees you from the corner of its eye",
      sh.near > 0 && sh.nearOn === sh.near && sh.farCalm === sh.far && sh.side > 0,
      sh,
    );
    // each gun kicks its own way; rail rounds go through guards; arc rounds jump to the next guard
    const kk = await ev(() => {
      const bt = { pistol: "none", smg: "runGun", rifle: "rifleman", sniper: "marksman", heavy: "juggernaut" },
        out = {};
      const rnd = Math.random;
      Math.random = () => 0.5; // the same kick every time, so only the pattern counts
      for (const [t, b] of Object.entries(bt)) {
        wearBuild(b);
        pickWeapon(0);
        S.mag = 99;
        P.ads = 0;
        P.cr = 0;
        P.pitch = 0;
        P.rk = 0;
        P.a = 0;
        P.lastShot = -9;
        const ups = [];
        for (let i = 0; i < 8; i++) {
          const p0 = P.pitch;
          P.cd = 0.08;
          fireKick();
          ups.push(P.pitch - p0);
          TIME += 0.08;
        }
        out[t] = { first: +ups[0].toFixed(1), last: +ups[7].toFixed(1), side: +P.a.toFixed(3) };
      }
      Math.random = rnd;
      wearBuild("marksman");
      pickWeapon(2); // Rail lance
      resetRoom(SETUP_START);
      const [a, b2, c] = ENEMIES;
      b2.x = a.x + 1.2;
      b2.y = a.y + 0.05;
      c.x = a.x - 1.2;
      c.y = a.y;
      out.los = [los(a.x, a.y, b2.x, b2.y), los(a.x, a.y, c.x, c.y)];
      const hb = b2.hp;
      emit("shot", { x: a.x - 2, y: a.y, hit: "enemy", who: a, ax: a.x - 2, ay: a.y, bx: a.x, by: a.y });
      out.pierced = b2.hp < hb;
      wearBuild("implant");
      pickWeapon(4); // Arc burst (this resets the room)
      const [a2, , c2] = ENEMIES;
      c2.x = a2.x - 1.2;
      c2.y = a2.y;
      const hc = c2.hp;
      emit("shot", { x: a2.x - 2, y: a2.y, hit: "enemy", who: a2, ax: a2.x - 2, ay: a2.y, bx: a2.x, by: a2.y });
      out.arced = c2.hp < hc;
      wearBuild("none");
      pickWeapon(0);
      return out;
    });
    check(
      "recoil: each gun its own pattern (a rifle climbs, a long rifle jumps, a compact gun stays low); rail rounds pierce; arc rounds jump",
      kk.rifle.last > kk.rifle.first * 1.5 &&
        kk.sniper.first > kk.smg.first * 5 &&
        kk.heavy.last > kk.heavy.first * 1.5 &&
        Math.abs(kk.rifle.side) > 0.01 &&
        kk.pierced &&
        kk.arced,
      kk,
    );
    // guards in a fight step side to side at a walk, stand a moment at each spot, and turn to run for cover
    const gm = await ev(() => {
      resetRoom(0);
      S.hp = S.maxHp = 9999;
      const g = ENEMIES[0];
      ENEMIES = [g];
      g.pat = null;
      g.duties = null;
      place(g.x + 3.5, g.y, Math.PI);
      spotted(g);
      let fast = 0,
        still = 0,
        n = 0,
        dodges = 0;
      sim(6, () => {
        for (const e of ENEMIES) {
          if (e.dead || e.st !== "fight" || !e.saw) continue;
          const v = Math.hypot(e.vx || 0, e.vy || 0);
          n++;
          if (e.dodgeT > 0 && !e.dodging) dodges++;
          e.dodging = e.dodgeT > 0;
          if (v > AI.strafe * 1.15 && !(e.dodgeT > -0.5)) fast++; // a dodge out of your sights is quick on purpose
          if (v < 0.1) still++;
        }
      });
      S.maxHp = 100;
      S.hp = 100;
      return { n, fast, still, dodges };
    });
    check("guards side-step at a walk and stand to fight", gm.n > 50 && gm.fast / gm.n < 0.05 && gm.still / gm.n > 0.08, gm); // keep your aim on a fighting guard and it steps out of the line (every time: you track it, so it can't sit still)
    const sights = await ev(() => {
      resetRoom(SETUP_START);
      const g = ENEMIES[0];
      ENEMIES = [g];
      Object.assign(g, { pat: null, duties: null, dodgeCd: 0 });
      place(g.x + 3.5, g.y, Math.PI);
      spotted(g);
      S.hp = S.maxHp = 9999;
      let dodged = false,
        moved = 0;
      const x0 = g.x,
        y0 = g.y;
      sim(2, () => {
        P.a = Math.atan2(g.y - P.y, g.x - P.x); // your aim stays on it
        if (g.dodgeT > 0) dodged = true;
        moved = Math.max(moved, Math.hypot(g.x - x0, g.y - y0));
      });
      S.maxHp = S.hp = 100;
      return { dodged, moved: +moved.toFixed(2), st: g.st };
    });
    check("a guard you keep in your sights dodges out of the line", sights.dodged && sights.moved > 0.5, sights);

    // a sidearm to swap to, each gun keeping its magazine; the pad moves round a menu and presses buttons
    const sw = await ev(() => {
      wearBuild("rifleman");
      resetRoom(0);
      S.mag = 7;
      const main = weaponNow().t;
      swapWeapon();
      const side = weaponNow().t,
        sideMag = S.mag;
      S.mag = 3;
      swapWeapon();
      const back = [weaponNow().t, S.mag];
      swapWeapon();
      const keep = S.mag;
      swapWeapon(0);
      // the pause menu with a pad
      togglePause(true);
      const btns = [...document.querySelectorAll("#pause button")];
      PAD.pb = [];
      PAD.b = [];
      padMenu(openMenu(), 0, 0, 0.016); // focus the first
      PAD.b[13] = true; // d-pad down (the pause menu is a column)
      padMenu(openMenu(), 0, 0, 0.016);
      const moved = btns.indexOf(document.querySelector(".padfocus"));
      PAD.pb = PAD.b;
      PAD.b = [];
      PAD.b[1] = true; // B: back out
      padMenu(openMenu(), 0, 0, 0.016);
      PAD.b = PAD.pb = [];
      wearBuild("none");
      pickWeapon(0);
      return { main, side, sideMag, back, keep, moved, closed: !PAUSEO };
    });
    check(
      "swap to a sidearm and back, each keeping its magazine; a pad moves round a menu and backs out",
      sw.main === "rifle" && sw.side === "pistol" && sw.back.join() === "rifle,7" && sw.keep === 3 && sw.moved === 1 && sw.closed,
      sw,
    );
    // pad: clicking the left stick switches to third person, View opens the suit menu
    const pv = await ev(() => {
      const real = navigator.getGamepads,
        btn = [],
        ax = [0, 0, 0, 0];
      navigator.getGamepads = () => [
        {
          connected: true,
          mapping: "standard",
          axes: ax,
          buttons: [...Array(17)].map((_, i) => ({ pressed: !!btn[i], value: btn[i] ? 1 : 0 })),
        },
      ];
      const tp0 = TPV;
      pollPad(0.016);
      btn[14] = true; // d-pad left, tapped: third person
      pollPad(0.016);
      btn[14] = false;
      pollPad(0.016);
      const third = TPV !== tp0;
      ax[1] = -0.5; // walking, then a left stick click: sprint, until the stick is let go
      pollPad(0.016);
      btn[10] = true;
      pollPad(0.016);
      btn[10] = false;
      pollPad(0.016);
      const sprint = !!keys.ShiftLeft;
      ax[1] = -1; // the stick pushed all the way no longer sprints by itself
      pollPad(0.016);
      ax[1] = 0;
      pollPad(0.016);
      const stop = !keys.ShiftLeft;
      ax[1] = -1;
      pollPad(0.016);
      const noAuto = !keys.ShiftLeft;
      ax[1] = 0;
      pollPad(0.016);
      btn[8] = true;
      pollPad(0.016);
      const suit = MENUO;
      btn[8] = false;
      pollPad(0.016);
      const rest = $("menu").querySelector(".padfocus")?.classList.contains("mid");
      ax[1] = -1; // stick up: Skills lights, nothing opens yet
      pollPad(0.016);
      const up = $("menu").querySelector(".padfocus")?.classList.contains("up") && SUIT_TAB === -1;
      btn[0] = true; // A opens it
      pollPad(0.016);
      const opened = SUIT_TAB === 2;
      btn[0] = false;
      ax[1] = 0;
      pollPad(0.016);
      const s0 = pickedOf(skillIds()); // on a screen: d-pad down picks the next entry, B goes back to the wheel
      btn[13] = true;
      pollPad(0.016);
      btn[13] = false;
      pollPad(0.016);
      const list = pickedOf(skillIds()) !== s0 && !!$("menu").querySelector(".sHint .pg");
      btn[1] = true;
      pollPad(0.016);
      btn[1] = false;
      const back = MENUO && SUIT_TAB === -1;
      closeSuit();
      // View opens it on a spacewalk and at the helm too
      const space = ["eva", "ship"].every(m => {
        const m0 = MODE;
        MODE = m;
        pollPad(0.016);
        btn[8] = true;
        pollPad(0.016);
        btn[8] = false;
        const ok = MENUO;
        closeSuit();
        pollPad(0.016);
        MODE = m0;
        return ok;
      });
      navigator.getGamepads = real;
      if (TPV !== tp0) toggleView();
      PAD.b = PAD.pb = [];
      return { third, sprint, stop, noAuto, suit, rest, up, opened, list, back, space };
    });
    check(
      "pad: d-pad left is third person, left stick click sprints, View opens the suit menu (walking, spacewalk, helm); the wheel follows the stick, A opens, d-pad walks the list, B back",
      Object.values(pv).every(Boolean),
      pv,
    );
    // ---- bodies, callouts, going down ----
    const bd = await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      e.pat = null;
      e.x = e.hx = 21.5;
      e.y = e.hy = 6;
      e.fa = e.fa0 = 0;
      place(20.6, 6, 0);
      sim(0.05);
      addMod("test", "takedowns", { add: 1 }); // Quick takedown (15f): it lands at once
      keys.KeyQ = true; // takedown from behind
      sim(TAKEDOWN_HOLD + 0.1);
      keys.KeyQ = false;
      dropMods("test");
      sim(1); // the body settles
      place(e.x - 0.7, e.y, 0);
      sim(0.05);
      const x0 = e.x;
      const can = dragTarget() === e;
      toggleDrag(e);
      P.a = Math.PI;
      keys.KeyW = true;
      sim(1.5);
      keys.KeyW = false;
      const moved = x0 - e.x,
        gap = Math.hypot(e.x - P.x, e.y - P.y),
        slow = P.spd < 1.1;
      toggleDrag();
      return { can, moved: +moved.toFixed(2), gap: +gap.toFixed(2), slow, free: !P.drag };
    });
    check("drag a body out of sight, slowly", bd.can && bd.moved > 1 && bd.gap < 1 && bd.slow && bd.free, bd);
    check(
      "guards call out what they're doing",
      await ev(() => {
        resetRoom(0);
        const e = ENEMIES[0];
        place(17.5, 6.5, 0);
        spotted(e);
        return e.bark && e.bark.length > 3;
      }),
    );
    const dn = await ev(() => {
      resetRoom(0);
      ENEMIES = [];
      place(4.5, 5.5, 0);
      S.hp = 1;
      BOLTS.push({ x: 4.5, y: 5.5, z: EYE - 0.2, vx: 0.01, vy: 0, vz: 0, sx: 6, sy: 5.5 });
      sim(0.1);
      const down = P.down > 0;
      let lowest = 9;
      for (let i = 0; i < 60; i++) {
        sim(1 / 60);
        renderWalk();
        lowest = Math.min(lowest, CHt);
      }
      const said = document.body.classList.contains("fell") && $("fell").textContent.includes("shot you");
      tryJump(); // Space: try again now, not when the time is up
      sim(0.1);
      return {
        down,
        said,
        lowest: +lowest.toFixed(2),
        reset: !document.body.classList.contains("fell") && P.down <= 0 && S.hp === S.maxHp,
      };
    });
    check(
      "going down: the view sinks, the screen says what got you, Space starts the room over",
      dn.down && dn.said && dn.lowest < 0.3 && dn.reset,
      dn,
    );
    // ---- dynamic lights ----
    const dl = await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      e.pat = null;
      e.x = e.hx = 25.5;
      e.y = e.hy = 8.5;
      e.fa = e.fa0 = Math.PI;
      place(22.5, 8.5, 0); // three cells into its torch beam, in a dark patch
      sim(0.1);
      const inBeam = P.vis;
      e.fa = e.fa0 = 0; // it turns away
      sim(0.1);
      const outBeam = P.vis;
      // the gallery searchlight moves; the yard lamps black out and come back
      const sw = DLIGHTS.find(l => l.k === "sweep"),
        xs = [];
      const cyc = DLIGHTS.find(l => l.k === "cycle"),
        lv = new Set();
      place(16.5, 24.5, 0);
      sim(12, () => {
        xs.push(sw.x);
        lv.add(cyc.lv > 0.5 ? "on" : "off");
      });
      const alarmOff = DLIGHTS.filter(l => l.k === "alarm").every(l => !l.lv);
      stealthAlert("test");
      sim(0.3);
      const alarmOn = DLIGHTS.some(l => l.k === "alarm" && l.lv > 0.5);
      return {
        inBeam: +inBeam.toFixed(2),
        outBeam: +outBeam.toFixed(2),
        sweep: +(Math.max(...xs) - Math.min(...xs)).toFixed(1),
        cycle: [...lv],
        alarmOff,
        alarmOn,
      };
    });
    check("a guard's torch lights you up", dl.inBeam > dl.outBeam + 0.25, dl);
    check("the searchlight sweeps the gallery", dl.sweep > 8);
    check("the yard lamps black out and come back", dl.cycle.length === 2);
    check("alarm beacons flash only once the alarm is up", dl.alarmOff && dl.alarmOn);
    const big = await ev(() => {
      resetRoom(4);
      let maxStuck = 0,
        inside = 0;
      sim(20, () => {
        for (const e of ENEMIES) {
          if (e.dead) continue;
          maxStuck = Math.max(maxStuck, e.stuck || 0);
          if (solid(e.x, e.y) || propAt(e.x, e.y, 0.1)) inside++;
        }
      });
      return { n: ENEMIES.length, maxStuck: +maxStuck.toFixed(2), inside, name: SETUPS[4].name };
    });
    check("eight guards patrol the whole deck without sticking", big.n === 8 && big.maxStuck < 0.6 && big.inside === 0, big);
    // ---- the ranged stealth build: sneak shots, armour, quiet shots ----
    const sn = await ev(() => {
      WPICK.pistol = 1; // Hush-7, the suppressed sidearm
      wearWeapon();
      resetRoom(1);
      const [vel, rook] = ENEMIES;
      for (const e of ENEMIES) e.duties = e.pat = null;
      vel.x = vel.hx = 14.5;
      vel.y = vel.hy = 5;
      vel.fa = vel.fa0 = Math.PI; // far off, facing away
      rook.x = rook.hx = 26;
      rook.y = rook.hy = 8;
      rook.fa = rook.fa0 = 0;
      place(22, 8, 0);
      P.pitch = -6;
      sim(0.1);
      renderWalk();
      P.sp = 0;
      P.cd = 0;
      shootWalk();
      sim(0.3); // before the hurt guard shoots back (his gunfire carries, 13b FIGHT)
      const farQuiet = +vel.sus.toFixed(2);
      sim(1.7);
      return {
        oneShot: rook.dead,
        hp: Math.round(rook.hp),
        farQuiet,
        awareBody: +shotDamage(rook, false, false).toFixed(0),
        sneakBody: +shotDamage(rook, false, true).toFixed(0),
        restore: ((WPICK.pistol = 0), wearWeapon()),
      };
    });
    check(
      "a silenced sneak shot hits hard (2x) but doesn't kill outright",
      !sn.oneShot && sn.hp < 95 && Math.abs(sn.sneakBody - 2 * sn.awareBody) <= 1,
      sn,
    );
    check("a silenced shot doesn't alert a guard far off", sn.farQuiet < 0.05);
    const hv = await ev(() => {
      resetRoom(3);
      const b = ENEMIES.find(e => e.heavy);
      ENEMIES = [b];
      b.pat = null;
      b.x = b.hx = 22;
      b.y = b.hy = 24;
      b.fa = b.fa0 = 0;
      place(18, 24, 0);
      P.pitch = -6;
      sim(0.1);
      renderWalk();
      P.sp = 0;
      P.cd = 0;
      shootWalk();
      sim(0.1);
      return {
        alive: !b.dead,
        hp: Math.round(b.hp),
        sneakHead: Math.round(shotDamage(b, true, true)),
        searching: !!b.inv || b.aggro,
      };
    });
    check(
      "even a sneak headshot leaves a trooper standing (helmets)",
      await ev(() => {
        resetRoom(0);
        const e = ENEMIES[0];
        return shotDamage(e, true, true) < e.hp && shotDamage(e, true, false) * 3 >= e.hp;
      }),
    );
    check("a heavy's armour holds against a sneak shot", hv.alive && hv.hp < 230 && hv.sneakHead < 230 && hv.searching, hv);
    const qs = await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      e.pat = null;
      e.x = e.hx = 21.5;
      e.y = e.hy = 6;
      e.fa = e.fa0 = 0;
      place(19.6, 6, 0); // two cells behind it, in its plain view if it turned
      stealthNoise(P.x, P.y, 2.2, true);
      return { inv: !!e.inv, aggro: !!e.aggro };
    });
    check("a silenced shot up close: heard, checked out, but you're not spotted", qs.inv && !qs.aggro, qs);
    // ---- duties, focus, the radio ----
    const du = await ev(() => {
      resetRoom(1);
      const seen = new Set(),
        lines = new Set();
      sim(45, () => {
        for (const e of ENEMIES) {
          if (e.task) seen.add(e.name + ":" + e.task);
          if (e.bark && TIME < e.barkT) lines.add(e.bark);
        }
      });
      return { tasks: [...seen], talked: [...lines].some(l => TALK_LINES.some(p => p.includes(l))) };
    });
    check(
      "guards work their duties: console, rest, crates, talk",
      ["Rook:console", "Rook:rest", "Vel:inspect", "Vel:talk", "Rook:talk"].every(t => du.tasks.includes(t)) && du.talked,
      du,
    );
    const fo = await ev(() => {
      const meter = task => {
        resetRoom(0);
        const e = ENEMIES[0];
        e.pat = null;
        e.x = e.hx = 20.5;
        e.y = e.hy = 5.5;
        e.fa = e.fa0 = Math.PI;
        e.task = task;
        place(16.5, 5.5, 0);
        sim(0.5);
        return e.sus;
      };
      return { console: +meter("console").toFixed(2), watch: +meter("watch").toFixed(2) };
    });
    check("a guard busy at a console notices you slower than one on watch", fo.console < fo.watch * 0.7, fo);
    const rc = await ev(() => {
      resetRoom(1);
      const [vel, rook] = ENEMIES;
      sim(1);
      takedown(rook);
      RADIO.t = 0.05;
      let call = null,
        check = null;
      sim(8, () => {
        if (vel.bark && /respond/.test(vel.bark)) call = vel.bark;
        if (vel.bark && /Going to look/.test(vel.bark)) check = vel.inv && vel.inv.slice();
      });
      return { call, check: !!check, alarm: HOSTILE };
    });
    check("roll call: a silent guard is called, then checked on", !!rc.call && rc.check && !rc.alarm, rc);
    // ---- fair fights: warnings, settling aim, roles, reactions, flushing out ----
    const tl = await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      e.pat = null;
      e.x = e.hx = 21.5;
      e.y = e.hy = 6;
      e.fa = e.fa0 = Math.PI;
      place(17.5, 6, 0);
      spotted(e);
      let told = false,
        firstShot = -1;
      sim(4, t => {
        S.hp = S.maxHp;
        if (e.tell > 0) told = true;
        if (firstShot < 0 && BOLTS.length) firstShot = +t.toFixed(2);
      });
      const fresh = { ...e, aimT: 0, role: null },
        settled = { ...e, aimT: 3, role: null };
      P.ex = P.x;
      P.ey = P.y;
      P.a = Math.atan2(e.y - P.y, e.x - P.x); // looking right at it
      const r = { told, firstShot, fresh: +aimAcc(fresh).toFixed(2), settled: +aimAcc(settled).toFixed(2) };
      P.a += Math.PI; // turn your back: it's off-screen now
      r.offscreen = +aimAcc(settled).toFixed(2);
      return r;
    });
    check("a warning flare comes before the first burst", tl.told && tl.firstShot > 0.8, tl);
    check(
      "aim starts off and settles; off-screen guards aim worse",
      tl.fresh <= 0.6 && tl.settled > 0.95 && tl.offscreen <= 0.75,
    );
    const ro = await ev(() => {
      resetRoom(2);
      place(14.5, 13, -0.6);
      stealthAlert("test");
      sim(2, () => (S.hp = S.maxHp));
      const roles = ENEMIES.map(e => e.role).sort();
      // a round of yours that passes close by one makes it duck
      const e = ENEMIES[0];
      nearMiss(P.x, P.y, e.x + 0.3, e.y + 0.4, null);
      return { roles, ducked: e.under > 0 };
    });
    // by temper (13o): Rook (reckless) pushes, Sable (timid) hangs back, Vel (steady) fills the flank
    check("in a fight they take roles by temper: push, flank, hang back", ro.roles.join() === "flank,hang,push", ro);
    check("rounds passing close make a guard duck", ro.ducked);
    const cp = await ev(() => {
      resetRoom(1);
      place(3, 3, 0); // dug in, out of sight in the west room
      stealthAlert("test", [3, 3]); // they saw you go in here
      let rush = null;
      sim(18, () => {
        // (18 s: guards side-step at a walk now, and Rook, reckless, pushes from further off, so it takes a little longer)
        S.hp = S.maxHp;
        P.x = 3;
        P.y = 3;
        // someone comes for you: a rush, the cover plan's push, or a flanker who gets eyes on you
        const r = ENEMIES.find(e => !e.dead && (e.roleHold > TIME || Math.hypot(e.x - P.x, e.y - P.y) < 4));
        if (r && !rush) rush = r.name;
      });
      return { rush };
    });
    check("sit still in hiding during a fight and they come for you", !!cp.rush, cp);
    check(
      "pad aim assist slows the stick over a guard, not elsewhere",
      await ev(() => {
        resetRoom(0);
        const e = ENEMIES[0];
        e.pat = null;
        e.x = e.hx = 21.5;
        e.y = e.hy = 6;
        place(17, 6, 0);
        sim(0.05);
        PAD.on = true;
        PAD.last = TIME;
        const on = aimAssist(0.016);
        P.a = 1.2;
        P.aimT = null;
        const off = aimAssist(0.016);
        PAD.on = false;
        return on < 1 && off === 1;
      }),
    );
    // ---- digging you out of cover ----
    // you hide: behind two crates (the guards to the north see the floor there but not you), or in the walled west room
    const hideAt = (setup, sec, x = 20.9, y = 14.4) =>
      ev(
        ([setup, sec, x, y]) => {
          resetRoom(setup);
          place(x, y, -Math.PI / 2);
          keys.KeyC = true;
          stealthAlert("test", [x, y]);
          const jobs = [];
          let thrown = false;
          sim(sec, () => {
            S.hp = S.maxHp;
            P.x = x;
            P.y = y;
            for (const e of ENEMIES) if (e.job && !jobs.includes(e.name + ":" + e.job)) jobs.push(e.name + ":" + e.job);
            if (CHARGES.length) thrown = true;
          });
          keys.KeyC = false;
          return { jobs, thrown };
        },
        [setup, sec, x, y],
      );
    const tm = await hideAt(1, 9, 5, 2.5); // two guards, you in the west room past the closed door
    check(
      "two guards dig you out of cover: one pins, one flanks",
      tm.jobs.some(j => j.endsWith(":pin")) && tm.jobs.some(j => j.endsWith(":flank")),
      tm,
    );
    check(
      "three guards: pin, flank and push",
      await ev(() => {
        resetRoom(2);
        stealthAlert("test", [20.9, 14.4]);
        Object.assign(GROUND, { on: true, t0: TIME, x: 20.9, y: 14.4, thrown: 0 });
        givePlanJobs(fighters());
        return (
          ENEMIES.map(e => e.job)
            .sort()
            .join() === "flank,pin,push"
        );
      }),
    );
    const solo = await hideAt(0, 12);
    check(
      "alone, a guard holds the angle, then works round",
      solo.jobs[0] === "Vel:hold" && solo.jobs.includes("Vel:flank"),
      solo,
    );
    check("a pulse charge comes to flush you out", solo.thrown);
    const bl = await ev(() => {
      resetRoom(0);
      ENEMIES = [];
      place(10, 5, 0);
      const hit = d => {
        S.hp = S.maxHp;
        blast({ x: P.x + d, y: P.y });
        return S.maxHp - S.hp;
      };
      const near = hit(0.8),
        mid = hit(2),
        far = hit(3);
      place(4.5, 5.5, 0);
      S.hp = S.maxHp;
      blast({ x: 11.5, y: 5 }); // the other side of the door
      return { near, mid, far, wall: S.maxHp - S.hp };
    });
    check(
      "a charge hurts close, less further off, not at all past a wall",
      bl.near > bl.mid && bl.mid > 0 && bl.far === 0 && bl.wall === 0,
      bl,
    );
    // ---- groups ----
    const gr = await ev(() => {
      resetRoom(2);
      const n = ENEMIES.length;
      place(14.5, 13, -0.6);
      stealthAlert("test");
      let minGap = 9,
        maxStuck = 0,
        inside = 0,
        shooting = 0;
      sim(12, () => {
        const L = ENEMIES.filter(e => !e.dead);
        for (let i = 0; i < L.length; i++) {
          for (let j = i + 1; j < L.length; j++) minGap = Math.min(minGap, Math.hypot(L[i].x - L[j].x, L[i].y - L[j].y));
          maxStuck = Math.max(maxStuck, L[i].stuck || 0);
          if (solid(L[i].x, L[i].y) || propAt(L[i].x, L[i].y, 0.1)) inside++;
        }
        shooting = Math.max(shooting, L.filter(e => e.burst > 0).length);
        S.hp = S.maxHp; // keep you up
      });
      const spread = ENEMIES.map(e => Math.atan2(e.y - P.y, e.x - P.x));
      return { n, minGap: +minGap.toFixed(2), maxStuck: +maxStuck.toFixed(2), inside, shooting, spread };
    });
    check("the console's three-guard setup", gr.n === 3, gr);
    check("guards keep apart", gr.minGap > 0.35);
    check("guards don't get stuck or inside things", gr.maxStuck < 1.2 && gr.inside === 0);
    check("at most three fire at once", gr.shooting <= 3);
    await shot("group");
    check(
      "console cycles the setups",
      await ev(() => {
        resetRoom(0);
        place(2.4, 7.5, Math.PI);
        sim(0.05);
        const u = levelThing();
        if (!u) return false;
        u.f();
        return SETUP === 1 && ENEMIES.length === 2 && SETUPS.length === 8;
      }),
    );
    // ---- the market's people (13j, 13k): their day, talking, how they react to you and to each other ----
    const day = await ev(() => {
      resetRoom(0);
      ENEMIES.length = 0; // just the market folk
      place(40, 4, 0);
      const seen = {},
        stuck = {};
      let inside = 0,
        sale = false,
        chat = false;
      sim(90, () => {
        S.hp = S.maxHp;
        for (const p of PEOPLE) {
          (seen[p.id] = seen[p.id] || new Set()).add(p.ti);
          stuck[p.id] = Math.max(stuck[p.id] || 0, p.stuck || 0);
          if (solid(p.x, p.y)) inside++;
          if (p.act === "buy" && p.beat != null) sale = true;
          if (p.act === "chat" && p.beat != null) chat = true;
        }
      });
      return { tasks: PEOPLE.map(p => seen[p.id].size), stuck, inside, sale, chat, states: PEOPLE.map(p => p.state) };
    });
    check(
      "people go through their day: tasks, a sale, a chat",
      day.tasks.every(n => n >= 3) && day.sale && day.chat && day.inside === 0 && day.states.every(s => s === "calm"),
      day,
    );
    await ev(() => {
      resetRoom(0);
      ENEMIES.length = 0;
      place(3.5, 18.5, -Math.PI / 2);
      sim(0.2);
    });
    await shot("market");
    const tk = await ev(() => {
      const q = PEOPLE[0],
        can = talkTarget() === q;
      promptCB && promptCB();
      const r = { can, open: $("dlg").style.display === "flex" && TALK.p === q },
        a0 = P.a,
        y0 = P.y,
        shown = () => $("dlgOpts").style.visibility === "visible";
      // the view and your feet stay yours, there are no film bars, and the others go on with their day
      sim(0.5);
      r.view = P.a === a0 && CX === P.x && CHt === EYE && $("barT").style.display !== "block";
      const were = PEOPLE.slice(1).map(p => [p.x, p.y, p.fa, p.ti]);
      keys.KeyS = true;
      sim(0.25);
      keys.KeyS = false;
      sim(0.3);
      r.walk = P.y - y0 > 0.15 && TALK.p === q;
      r.waits = !shown(); // the answers come when the line is out
      sim(6);
      r.day = PEOPLE.slice(1).some((p, i) => [p.x, p.y, p.fa, p.ti].some((v, j) => v !== were[i][j]));
      r.answers = shown() && TALK.p === q && !q.mv;
      // the wheel picks an answer out; look away and they dim, as E is for what you face
      dispatchEvent(new WheelEvent("wheel", { deltaY: 100 }));
      r.wheel = TALK.sel === 1;
      P.a = a0 + Math.PI;
      sim(0.1);
      r.away = $("dlgOpts").classList.contains("off");
      P.a = Math.atan2(q.y - P.y, q.x - P.x);
      sim(0.5);
      FDT = 1 / 60;
      for (let i = 0; i < 40; i++) talkLean();
      r.back = !$("dlgOpts").classList.contains("off") && talkLean() > 1.03;
      const cr0 = S.cr,
        res0 = S.res;
      talkPick(TALK.opts.findIndex(o => o[0].startsWith("Charge packs")));
      sim(0.1);
      r.mine = $("dlgName").textContent === "You" && $("dlgText").textContent === "Charge packs ×12"; // your own words, for a breath
      sim(2);
      r.theirs = $("dlgName").textContent === q.name;
      return { ...r, paid: cr0 - S.cr, cells: S.res - res0, who: TALK.p && TALK.p.id };
    });
    await shot("talk");
    const leave = await ev(() => {
      const r = {},
        q = TALK.p;
      place(P.x, P.y + 4, -Math.PI / 2); // you walk off in the middle of it
      sim(0.1);
      r.left = !TALK.p && TALK.left.who === q && !!q.bark && $("dlg").style.display === "none";
      place(P.x, P.y - 4, -Math.PI / 2);
      sim(0.2);
      startTalk(q);
      startTalk(PEOPLE[2]); // a second talk ends the first
      r.other = TALK.p === PEOPLE[2] && !document.querySelector("#dlg i") === false;
      PEOPLE[2].state = "flee"; // trouble ends a talk
      sim(0.05);
      r.trouble = !TALK.p;
      return r;
    });
    check(
      "talk: E opens it, your view and feet stay yours, the day goes on, answers wait for the line, the wheel picks, they dim when you look away",
      ["can", "open", "view", "walk", "waits", "day", "answers", "wheel", "away", "back", "mine", "theirs"].every(k => tk[k]),
      tk,
    );
    check(
      "talk: walking off ends it (they say so), so does trouble, or a second talk",
      Object.values(leave).every(Boolean),
      leave,
    );
    check("the vendor sells you charge packs", tk.paid === 10 && tk.cells === 12 && tk.who === "quay");
    const rx = await ev(() => {
      endTalk();
      resetRoom(0);
      ENEMIES.length = 0;
      sim(0.3);
      const [q, d, c] = PEOPLE;
      place(6, 22.5, Math.atan2(q.y - 22.5, q.x - 6));
      peopleEvent("shot", P.x, P.y, null, false); // a loud shot fired in the market
      sim(0.2);
      const after = { c: c.state, q: q.state, d: d.state };
      // a silenced shot far away goes unheard
      resetRoom(0);
      ENEMIES.length = 0;
      sim(0.3);
      peopleEvent("shot", 40, 4, null, true);
      const quiet = PEOPLE.every(p => p.state === "calm");
      // point the gun at the vendor: hands up. Rob her, walk off: she runs to the warden, who comes for you
      const [q2, d2] = PEOPLE;
      place(q2.x + 1.5, q2.y + 1.2, Math.atan2(-1.2, -1.5));
      S.armed = true;
      rDown = true;
      sim(1);
      const hands = q2.state;
      rDown = false;
      sim(0.5);
      startTalk(q2);
      const node = TALK.node;
      talkPick(0);
      const robbed = q2.robbed;
      place(5.5, 29, -Math.PI / 2);
      let reported = false,
        confront = false;
      sim(30, () => {
        S.hp = S.maxHp;
        if (q2.state === "report") reported = true;
        if (TALK.p === d2) return !(confront = true);
      });
      const opts = TALK.opts ? TALK.opts.map(o => o[0]) : [];
      talkPick(opts.indexOf("Make me."));
      return { after, quiet, hands, node, robbed, reported, confront, opts, war: !!d2.enemy && d2.enemy.aggro };
    });
    check(
      "a loud shot: the citizen runs, the vendor ducks, the warden draws and checks",
      rx.after.c === "flee" && rx.after.q === "cower" && rx.after.d === "alarmed" && rx.quiet,
      rx,
    );
    check(
      "gun on the vendor: hands up, and you can rob the till",
      rx.hands === "surrender" && rx.node === "surrender" && rx.robbed > 0,
    );
    check("robbed, she tells the warden, who comes to settle it; refuse and she fights", rx.reported && rx.confront && rx.war);
    const co = await ev(() => {
      resetRoom(0);
      ENEMIES.length = 0;
      sim(0.3);
      const [q, d, c] = PEOPLE;
      place(c.x + 1.2, c.y, Math.PI);
      const d0 = q.disp;
      hurtPerson(c, 34, -1, 0);
      sim(0.1);
      const fight = !!d.enemy,
        hurtDrop = d0 - q.disp,
        fled = c.state;
      let fired = 0;
      sim(5, () => {
        S.hp = S.maxHp;
        fired = Math.max(fired, BOLTS.length);
      });
      // the warden falls: the vendor, who liked her, is shaken more than by a stranger's death
      d.enemy.hp = 1;
      const q0 = q.disp;
      hurtFoe(d.enemy, 50, 1, 0, 0, 0);
      sim(0.2);
      return { fight, hurtDrop, fled, fired, dDead: d.dead, killDrop: q0 - q.disp, qState: q.state };
    });
    check("hurt the citizen: the warden turns on you and fights", co.fight && co.fled === "flee" && co.fired > 0, co);
    check("people feel harm to those close to them", co.hurtDrop >= 20 && co.dDead && co.killDrop > 0);
    const atk = await ev(() => {
      // people take the same attacks as guards: a silent takedown from behind, sneak shots, dragging the body
      resetRoom(0);
      ENEMIES.length = 0;
      sim(0.3);
      const [q, d, c] = PEOPLE;
      c.x = 4.5;
      c.y = 27.5;
      c.fa = 0;
      c.tasks = [{ at: "round2", act: "look", t: [99, 99] }]; // stand still, back to you
      c.ti = 0;
      q.x = d.x = 40;
      q.y = d.y = 4; // the others far off, out of sight
      d.x = 41;
      place(3.6, 27.5, 0);
      sim(0.05);
      const tdOk = takedownTarget() === c;
      promptCB && promptCB(); // E or A talks, even from behind
      const talks = !!TALK.p && !c.dead;
      if (TALK.p) endTalk();
      keys.KeyQ = true;
      sim(TAKEDOWN_HOLD + 0.1);
      keys.KeyQ = false;
      const down = c.dead && talks,
        dDisp = d.disp;
      sim(1);
      place(c.x - 0.7, c.y, 0); // step up to the body
      sim(0.05);
      const drag = dragTarget() === c;
      // the warden walks over and finds the body
      d.x = 4.5;
      d.y = 24;
      d.fa = Math.PI / 2;
      sim(0.1);
      const found = d.state,
        grief = dDisp - d.disp;
      // a sneak shot on the vendor, unaware, back turned
      resetRoom(0);
      ENEMIES.length = 0;
      sim(0.3);
      const q2 = PEOPLE[0];
      for (const o of PEOPLE.slice(1)) [o.x, o.y] = [40 + o.hp / 100, 4];
      q2.x = 3;
      q2.y = 21.8;
      q2.fa = -Math.PI / 2;
      place(3, 24.5, -Math.PI / 2);
      P.pitch = 0;
      sim(1 / 60);
      renderWalk();
      const hp0 = q2.hp;
      P.sp = 0;
      S.mag = 5;
      shootWalk();
      return { tdOk, down, drag, found, grief, sneak: hp0 - q2.hp, plain: SHOT.body * stat("damage", 1), crit: P.crit > 0 };
    });
    check("take a person down from behind, quietly, and drag the body", atk.tdOk && atk.down && atk.drag, atk);
    check("the warden finds the body and mourns a friend", atk.found === "alarmed" && atk.grief > 20);
    check("a sneak shot on someone going about their day hits for double", atk.sneak >= atk.plain * 1.75 && atk.crit);
    // ---- the plumbing for the bigger game: events, stats, saving ----
    const pl = await ev(() => {
      resetRoom(0);
      ENEMIES.length = 0;
      sim(0.2);
      // events: a shot reaches a listener, and the market's people still hear it through the event
      const got = [];
      const off = on("shot", d => got.push(d.quiet));
      place(6, 22.5, Math.PI);
      renderWalk();
      S.mag = 5;
      shootWalk();
      off();
      shootWalk();
      const heard = PEOPLE.some(p => p.state !== "calm");
      // stats: a modifier changes your walking speed, and dropping it puts it back
      const speed = () => {
        resetRoom(0);
        ENEMIES.length = 0;
        place(3, 7.5, 0);
        sim(1.2, () => (keys.KeyW = true));
        keys.KeyW = false;
        return P.spd;
      };
      const w0 = speed();
      addMod("test", "walk", { mul: 1.5 });
      const w1 = speed();
      dropMods("test");
      const w2 = speed();
      // saving: credits, place and how the vendor feels come back after a load
      resetRoom(1);
      S.cr = 77;
      place(5, 9, 1);
      PEOPLE[0].disp = 12;
      saveGame();
      resetRoom(0);
      S.cr = 1;
      place(3, 3, 0);
      loadGame();
      return {
        events: got.length === 1,
        heard,
        w: [w0, w1, w2].map(v => +v.toFixed(2)),
        save: [S.cr, +P.x.toFixed(1), SETUP, PEOPLE[0].disp],
      };
    });
    check("events: listeners hear a shot; the market's people react through it", pl.events && pl.heard, pl);
    check(
      "stats: a modifier speeds you up, dropping it puts it back",
      pl.w[1] > pl.w[0] * 1.4 && Math.abs(pl.w[2] - pl.w[0]) < 0.01,
    );
    check("saving: credits, place, setup and feelings come back", pl.save.join() === "77,5,1,12");
    // ---- the real loop: keys through the page, pause, timing ----
    await ev(() => resetRoom(0));
    await pg.keyboard.down("KeyW");
    // the live loop runs on real frames: on a busy machine wait (up to 8 s) until you have moved, instead of a fixed half second
    await pg.waitForFunction(() => P.x > 2.7, null, { timeout: 8000 }).catch(() => {});
    await pg.keyboard.up("KeyW");
    check("keyboard moves you in the live loop", await ev(() => P.x > 2.7));
    await pg.keyboard.press("KeyP");
    await pg.waitForTimeout(100);
    check("pause opens", await ev(() => PAUSEO));
    const x0 = await ev(() => P.x);
    await pg.waitForTimeout(200);
    check("paused means frozen", (await ev(() => P.x)) === x0);
    await pg.keyboard.press("KeyP");
    // the wheel's light swings the short way round: from Inventory (left) to Skills (up) is a quarter turn
    const wedge = await ev(() => {
      openSuit(-1);
      hubAim("left");
      const a = HUB_AIM;
      hubAim("up");
      const turn = HUB_AIM - a;
      closeSuit();
      return turn;
    });
    check("the wheel's light turns the short way (left to up is +90°)", wedge === 90, wedge);
    // the compass: the quest step's mark sits right of the middle when its target is to your right, and shows how far
    const cmp = await ev(() => {
      const st = trackedStep(),
        to = st && st.where();
      if (!to) return null;
      const oa = P.a;
      P.a = Math.atan2(to.y - P.y, to.x - P.x) - 0.5; // look half a radian left of it: it should sit right of the middle
      compassTick();
      const m = document.querySelector("#compass .cMark.quest"),
        x = m && new DOMMatrix(getComputedStyle(m).transform).m41;
      P.a = oa;
      return { x, text: m && m.textContent, heads: document.querySelectorAll("#compass .cHead").length };
    });
    check(
      "compass: the quest mark is on the right side when the target is to your right, with its distance",
      cmp && cmp.x > 20 && /\d+ m/.test(cmp.text) && cmp.heads === 8,
      cmp,
    );
    // quest cards: new, next, done; a talk makes them wait; after a load nothing is told again but where you were
    const qc = await ev(() => {
      const run = s => {
          for (let i = 0; i < s * 20; i++) emit("ui", { dt: 0.05 });
        },
        card = k => !!QC.on && !QC.on.out && QC.el.className === "ui q-" + k;
      sayHush();
      HOSTILE = false;
      qcRetake(false);
      run(1);
      const r = { silent: !QC.on && !QC.queue.length };
      questSet("orrin", 1);
      run(1);
      r.new = card("new") && QC.el.textContent.includes(QUESTS.orrin.n);
      run(8);
      questSet("orrin", 2);
      run(1);
      r.next = card("next") && !!QC.el.querySelector(".qOld s") && !!QC.el.querySelector(".qStep");
      run(6);
      TALK.p = {};
      questSet("orrin", 0, "straight");
      run(2);
      r.waits = !QC.on && QC.queue.length === 1;
      TALK.p = null;
      run(1);
      r.done = card("done") && QC.el.textContent.includes(QUESTS.orrin.outs.straight);
      run(8);
      emit("load", { data: saveData() });
      run(1);
      r.where = card("where");
      run(8);
      r.once = !QC.on && !QC.queue.length;
      delete QS.orrin;
      questLog();
      const step = INTRO.step;
      INTRO.step = 1;
      introQuest(true); // (a new game: no word of the job until Hob has told you of it)
      qcRetake(false);
      run(1);
      r.untold = !QC.on && !QC.queue.length;
      INTRO.step = 2;
      run(1);
      r.story = card("new") && [QCARD.label.story, INTRO_DATA.quest.n].every(t => QC.el.textContent.includes(t));
      INTRO.step = step;
      introQuest(false);
      qcRetake(false);
      return r;
    });
    check(
      "quest cards: new, next, done, waiting out a talk, one quiet card after a load, and your story once Hob has told you of the job",
      Object.values(qc).every(Boolean),
      qc,
    );
    // the suit menu: opens on I, freezes play, every tab draws, a skill changes a stat, Esc closes
    await pg.waitForTimeout(100);
    await pg.keyboard.press("KeyI");
    const sm = await ev(() => {
      const r = { open: MENUO, x: P.x, tabs: [] };
      for (let i = 0; i < SUIT_TABS.length; i++) {
        SUIT_TAB = i;
        renderSuit();
        r.tabs.push($("menu").querySelectorAll(".sDet, .eqWrap").length > 0);
      }
      // the Equipment screen: every category lists items with models, and carrying another variant changes your gun
      SUIT_TAB = 1;
      r.cats = ITEM_CATS.every(c => {
        EQ_CAT = c.id;
        renderSuit();
        return c.items().length > 0 && c.items().every(it => itemModel(it).g) && !!$("eqPrev");
      });
      // the top of the Inventory holds its four groups (Armory, Apparel, Med, Misc), never the other screens; Armory
      // holds weapons, armour and suits
      equipGroup("armory");
      const g1 = EQ_CAT;
      equipSide(1);
      renderSuit();
      r.groups =
        g1 === "weapons" &&
        EQ_CAT === "armour" &&
        [...$("menu").querySelectorAll('.sTabs [data-k^="g:"]')].map(b => b.textContent).join() === "Armory,Apparel,Med,Misc" &&
        !$("menu").querySelector('.sTabs [data-k^="tab:"]');
      EQ_CAT = "outfit";
      // gear: a suit goes on, takes a share of a hit after the armour, doesn't charge back, and sealant mends it
      const keepGear = JSON.stringify(GEAR_ST);
      wearGear("hullrunner");
      const sh = { dmg: 30, loc: "chest" };
      emit("youhurt", sh);
      const torn = GEAR_ST.ap.hullrunner;
      sim(6);
      const still = GEAR_ST.ap.hullrunner;
      sealSuit();
      r.gear =
        myLook().helmet === GEAR.hullrunner.look.helmet &&
        sh.dmg < 30 &&
        torn < 50 &&
        still === torn &&
        GEAR_ST.ap.hullrunner > torn;
      Object.assign(GEAR_ST, JSON.parse(keepGear));
      applyGear();
      // any outfit is yours to wear, and wearing one changes your body in play
      GEAR_ST.worn.suit = null;
      applyGear();
      const body0 = PVOX.plain.idle;
      wearGear("tithe");
      r.outfit = GEAR_ST.worn.outfit === "tithe" && PVOX.plain.idle !== body0 && myLook().suit === GEAR.tithe.look.suit;
      // helmets, arm and leg plates, chest armour and suits are all yours to wear, and each one changes your body in play
      const shape = () => PVOX.plain.idle,
        seen = new Set([shape()]);
      for (const id of ["shell", "gauntlets", "greaves", "vanguard"]) {
        wearGear(id);
        seen.add(shape());
      }
      wearGear("vanguard");
      const ap0 = S.ap / armorNow().dur,
        arm0 = [S.armor, S.ap];
      swapArmor(S.armor === "plate" ? "wrap" : "plate");
      seen.add(shape());
      r.armour = seen.size === 6 && myLook().helmet === GEAR.shell.look.helmet && Math.abs(S.ap / armorNow().dur - ap0) < 1e-6;
      wearArmor(arm0[0]);
      S.ap = arm0[1];
      Object.assign(GEAR_ST, JSON.parse(keepGear));
      applyGear();
      const [gt] = carriedGunTypes();
      equipVariant(gt, 3);
      r.equip = WPICK[gt] === 3;
      equipVariant(gt, 0);
      EQ_CAT = "weapons";
      SUIT_TAB = 4;
      renderSuit();
      const s0 = stat("critCh", 0);
      learnSkill("foc");
      r.skill = stat("critCh", 0) > s0; // Focus: more crits
      resetSkills();
      r.back = stat("critCh", 0) === s0;
      return r;
    });
    await pg.waitForTimeout(150);
    const smx = await ev(() => P.x);
    await pg.keyboard.press("KeyE"); // the next group on this screen (the log: active, then done); screens change only on the wheel
    const smTab = await ev(() => SUIT_TAB + ":" + LOG_GROUP);
    await ev(() => (LOG_GROUP = "active"));
    await pg.keyboard.press("Escape"); // back to the wheel
    const smHub = await ev(() => MENUO && SUIT_TAB === -1);
    await pg.keyboard.press("Escape"); // out
    check(
      "suit menu: opens on the wheel, freezes play, five tabs draw, skills change stats, Esc goes back then closes",
      sm.open &&
        sm.cats &&
        sm.outfit &&
        sm.armour &&
        sm.groups &&
        sm.gear &&
        sm.equip &&
        smHub &&
        smx === sm.x &&
        sm.tabs.every(Boolean) &&
        sm.tabs.length === 7 && // the five screens, Search (18e) and Chest (18g)
        sm.skill &&
        sm.back &&
        smTab === "4:done" &&
        !(await ev(() => MENUO)),
      { ...sm, smTab, smHub, smx },
    );
    // every gun has a sight line to aim along, a clear view along it, and its muzzle out in front of the grip
    const sg = await ev(() => {
      const bad = [];
      for (const t of Object.keys(WVARS))
        for (let i = 0; i < WVARS[t].length; i++) {
          const v = WVARS[t][i],
            m = gunModel(null, v.supp ? 1 : 0, t, v.glow, gunLook(t, i));
          if (!(m.eye > 22 && m.eye < 40 && m.muzF > 15 && m.args)) bad.push(v.n);
        }
      return bad;
    });
    check("every gun has a sight line and a muzzle in front", sg.length === 0, sg);
    // the spacewalk: out through the airlock, drift on after the jets stop, brake, bounce off the hull, grab and push off
    const ev2 = await ev(() => {
      const lock = CUR.things.find(t => t.n === "Airlock");
      lock.f();
      const out = MODE === "eva",
        run = (sec, k) => {
          for (const c of k) keys[c] = true;
          for (let i = 0; i < sec * 60; i++) updEVA(1 / 60);
          for (const c of k) keys[c] = false;
        };
      ES.yaw = -PI / 2; // facing away from the hull
      ES.pitch = 0;
      run(1, ["KeyW"]);
      const v1 = Math.hypot(ES.vx, ES.vy, ES.vz),
        f1 = ES.fuel;
      run(1, []);
      const v2 = Math.hypot(ES.vx, ES.vy, ES.vz);
      run(2, ["KeyX"]);
      const braked = Math.hypot(ES.vx, ES.vy, ES.vz);
      // fall onto the roof fast: pushed back out, bouncing off slower, and hurt
      const hp0 = S.hp;
      Object.assign(ES, { x: 10, y: 16, z: 3, vx: 0, vy: 0, vz: -6, grab: null });
      run(0.5, []);
      const bounce = { z: ES.z, vz: ES.vz, hurt: hp0 - S.hp };
      // hold on, then push off
      ES.vz = 0;
      ES.z = 2.6;
      evaGrab(evaNearest(ES.x, ES.y, ES.z));
      const held = Math.hypot(ES.vx, ES.vy, ES.vz) === 0;
      ES.pitch = 0.8;
      run(0.05, ["Space"]);
      const shove = Math.hypot(ES.vx, ES.vy, ES.vz);
      endEVA();
      S.hp = 100;
      return { out, v1, v2, fuel: f1 < 100, braked, bounce, held, shove, back: MODE === "walk" };
    });
    check(
      "spacewalk: airlock out, drift keeps going, X brakes, the hull bounces and hurts, grab and push off, back in",
      ev2.out &&
        ev2.v1 > 2 &&
        Math.abs(ev2.v2 - ev2.v1) < 0.01 &&
        ev2.fuel &&
        ev2.braked < 0.05 &&
        ev2.bounce.z >= 2.3 &&
        ev2.bounce.vz > 0 &&
        ev2.bounce.vz < 3 &&
        ev2.bounce.hurt > 0 &&
        ev2.held &&
        ev2.shove > 3 &&
        ev2.back,
      ev2,
    );
    // fighting on a spacewalk: raiders come, a round breaches one, bolts tear your suit (health untouched), sealant
    // holds a breach, and without it you die out there and the deck resets
    const ef = await ev(() => {
      resetRoom();
      GEAR_ST.ap = {};
      GEAR_ST.seal = 1;
      GEAR_ST.worn.suit = null;
      CUR.things.find(t => t.n === "Airlock").f();
      const suited = GEAR_ST.worn.suit === "hullrunner";
      const run = (sec, fn) => {
        for (let i = 0; i < sec * 60 && MODE === "eva"; i++) {
          TIME += 1 / 60;
          FDT = 1 / 60;
          fn && fn();
          updEVA(1 / 60);
        }
      };
      run(EVA_FIGHTS["hull-raid"].delay + 0.2);
      const came = EF.foes.length === 3;
      const e = EF.foes[0];
      Object.assign(e, { x: ES.x, y: ES.y - 3, z: ES.z, vx: 0, vy: 0, vz: 0 });
      let shots = 0;
      while (!e.dead && shots < 20) {
        evaRound([ES.x, ES.y, ES.z], [0, -1, 0], 34);
        shots++;
      }
      const hp0 = S.hp;
      for (let k = 0; k < 3; k++) evaYouHit(EVAF.boltDmg);
      const torn = suitAp("hullrunner") < 50 && S.hp === hp0;
      for (let k = 0; k < 20 && !(EF.breachT > 0); k++) evaYouHit(EVAF.boltDmg);
      const breached = EF.breachT > 0;
      EF.foes.forEach(f => (f.cd = 99));
      run(0.1, () => (keys.KeyF = true));
      keys.KeyF = false;
      run(EVAF.sealT + 0.1);
      const sealed = EF.breachT <= 0 && suitAp("hullrunner") > 0;
      for (let k = 0; k < 20 && !(EF.breachT > 0); k++) evaYouHit(EVAF.boltDmg);
      run(EVAF.breach + 3);
      return {
        suited,
        came,
        killed: e.dead && shots <= 4,
        torn,
        breached,
        sealed,
        died: MODE === "walk",
        fresh: !EF.done["hull-raid"],
      };
    });
    check(
      "spacewalk fight: raiders come, rounds breach them, bolts tear your suit not your health, sealant holds, a breach kills",
      Object.values(ef).every(Boolean),
      ef,
    );
    await ev(() => {
      GEAR_ST.ap = {};
      S.hp = 100;
    });
    // the Pilot tree (15j): with no perks you can't lock, fire seekers or drop chaff, but you can always roll; then the ship checks
    // below fly with every Pilot move (a test source, dropped after them)
    const pilot0 = await ev(() => {
      resetRoom();
      resetSkills();
      CUR.things.find(t => t.n === "Runner's helm").f();
      for (let i = 0; i < 30; i++) updFlight(1 / 60);
      SH.en = STRAIN.en;
      SH.evCd = 0;
      dodgeShip(1);
      const rolls = !!SH.roll && SH.evT === FLY.roll.safe[0] && SH.en === STRAIN.en - STRAIN.dodge;
      SF.foes = [{ x: SH.x + SH.B.f[0] * 50, y: SH.y + SH.B.f[1] * 50, z: SH.z + SH.B.f[2] * 50, B: SH.B, vx: 0, vy: 0, vz: 0 }];
      SH.focus = true;
      for (let i = 0; i < 200; i++) targetTick(1 / 60);
      const noLock = lockedOn() === SF.foes[0] && SH.lock === 0, // (locked on, as anyone can; no missile lock)
        ch = SHIP_ST.chaff;
      dropChaff(SH, true);
      const noChaff = SHIP_ST.chaff === ch,
        inTree = TREE_BY.pilot.k.length >= 6;
      endFlight();
      SHIP_ST.ladder = 0;
      for (const k of ["shipLock", "shipDodge", "shipSeekers", "shipChaff", "shipPerfect"]) addMod("smoke-pilot", k, { add: 1 });
      return { rolls, noLock, noChaff, inTree };
    });
    check(
      "Pilot tree: you can roll from the start; no missile lock or chaff until learned",
      Object.values(pilot0).every(Boolean),
      pilot0,
    );
    // flying the runner: out from the helm, cutters come, your rounds hit one in front, theirs leave breaches that
    // stay through a save, a seeker needs a lock, the dock takes you back; then weld a breach on a spacewalk and pay
    // the crew for the rest
    const fl = await ev(() => {
      resetRoom();
      SHIP_ST.spots = [];
      SHIP_ST.seekers = SHIP.seekers;
      SF.try = "cutter-raid";
      delete SF.done["cutter-raid"];
      CUR.things.find(t => t.n === "Runner's helm").f();
      SF.try = null;
      const out = MODE === "ship";
      const run = (sec, fn) => {
        for (let i = 0; i < sec * 60 && MODE === "ship"; i++) {
          TIME += 1 / 60;
          FDT = 1 / 60;
          fn && fn();
          updFlight(1 / 60);
        }
      };
      run(SHIP_FIGHTS["cutter-raid"].delay + 0.2);
      const came = SF.foes.length === 3;
      const e = SF.foes[0];
      const put = () =>
        Object.assign(e, {
          x: SH.x + SH.B.f[0] * 30,
          y: SH.y + SH.B.f[1] * 30,
          z: SH.z + SH.B.f[2] * 30,
          vx: SH.vx,
          vy: SH.vy,
          vz: SH.vz,
          rollCd: 9,
          evT: 0,
        });
      put();
      SH.tgt = e;
      const h0 = e.hull;
      run(0.5, () => {
        put();
        keys.KeyJ = true;
      });
      keys.KeyJ = false;
      const hit = e.hull < h0;
      const sk0 = SHIP_ST.seekers;
      SH.lock = 0;
      fireSeeker();
      const noLock = SHIP_ST.seekers === sk0;
      SHIP_ST.spots = []; // only these two hits (the fight's own bolts may have landed already)
      shipHit([0.5, 0.5, 0.4], 12);
      shipHit([0.6, 0.5, 0.4], 6);
      const breach = SHIP_ST.spots.length === 1 && shipHull() === SHIP.max - 2 * plateHull(); // a hit is a plate, however hard
      SF.foes.forEach(f => (f.dead = true));
      Object.assign(SH, { x: SHIP.dock[0], y: SHIP.dock[1], z: SHIP.dock[2], vx: 0, vy: 0, vz: 0, holdT: 0 });
      run(0.1, () => (SH.thr = 0));
      const canDock = !!promptCB;
      promptCB && promptCB();
      const docking = DKS.on; // the docking shot plays first (17m)
      run(dockEnd() + 0.2);
      const docked = docking && MODE === "walk";
      saveGame();
      SHIP_ST.spots = [];
      loadGame();
      const kept = SHIP_ST.spots.length === 1;
      // weld it on a spacewalk
      LEVEL.airlock.fight = null;
      CUR.things.find(t => t.n === "Airlock").f();
      const p = spotAt(SHIP_ST.spots[0]);
      Object.assign(ES, { x: p[0], y: p[1] - 0.9, z: p[2] + 0.6, vx: 0, vy: 0, vz: 0 });
      updEVA(1 / 60);
      promptCB();
      for (let i = 0; i < 60 * 4; i++) {
        TIME += 1 / 60;
        updEVA(1 / 60);
      }
      const welded = SHIP_ST.spots.length === 0;
      endEVA();
      LEVEL.airlock.fight = "hull-raid";
      shipHit([0, 0, 0], 40);
      S.cr = 100;
      crewRepair();
      return { out, came, hit, noLock, breach, kept, canDock, docked, welded, crew: SHIP_ST.spots.length === 0 && S.cr === 90 };
    });
    check(
      "flying: launch, cutters come, rounds hit, seekers need a lock, breaches stay through a save, dock, weld one, crew fixes the rest",
      Object.values(fl).every(Boolean),
      fl,
    );
    // boarding: the leader is crippled, not destroyed; alongside and slow, you board it and fight its crew on foot
    // with your own kit; the strongbox pays once; the lock takes you back to the runner with the fight won
    const brd = await ev(() => {
      const run = (sec, fn) => {
        for (let i = 0; i < sec * 60; i++) {
          if (i % 60 === 59 && window.gc) gc(); // native canvas memory grows unseen by the collector: collect each second
          TIME += 1 / 60;
          FDT = 1 / 60;
          fn && fn();
          MODES[MODE].upd(1 / 60);
        }
      };
      resetRoom();
      CUR.things.find(t => t.n === "Runner's helm").f();
      run(SHIP_FIGHTS["cutter-raid"].delay + 0.2);
      const lead = SF.foes.find(e => e.board);
      SF.foes.forEach(e => e !== lead && (e.dead = true));
      lead.wait = 0;
      hurtCutter(lead, 9999, [lead.x, lead.y, lead.z]);
      const hulk = lead.hulk && lead.dead;
      lead.vx = lead.vy = lead.vz = 0; // (drifted to a stop: it is solid, and would shove her along)
      Object.assign(SH, { x: lead.x - 11, y: lead.y, z: lead.z, vx: 0, vy: 0, vz: 0 });
      S.cr = 7;
      run(0.1, () => (SH.thr = 0));
      promptCB && promptCB();
      run(dockEnd() + 0.2); // the runner settles over the hulk and the collar seals (17m)
      const inside = MODE === "walk" && LEVEL.id === "raider-cutter" && ENEMIES.length === 4 && S.cr === 7;
      CUR.things.find(t => t.n === "Strongbox").f();
      CUR.things.find(t => t.n === "Strongbox").f();
      const paid = S.cr === 7 + LEVEL.strongbox.cr;
      CUR.things.find(t => t.n === "The lock").f();
      const back = MODE === "ship" && LEVEL.id === "training" && SF.done["cutter-raid"] && lead.boarded;
      endFlight();
      return { hulk, inside, paid, back };
    });
    check(
      "boarding: a crippled cutter, its crew on foot with your kit, the strongbox once, back to the runner",
      Object.values(brd).every(Boolean),
      brd,
    );
    // twin sticks in space (17u) and ships that fly by the same rules (17v): she goes any way in the view and stops when you let go, the
    // stick turns the view right round in a second, locking on finds a ship behind you and a slide becomes a circle, a flick picks the
    // next; an enemy comes to its distance, keeps its nose on you, comes back into view and rolls out of fire; a missile lock builds, chaff
    // clears the bolts round you
    const fly = await ev(() => {
      resetRoom();
      SF.try = "cutter-raid";
      SF.done = {};
      SHIP_ST.chaff = 6;
      CUR.things.find(t => t.n === "Runner's helm").f();
      const r = {},
        go = (sec, fn) => {
          for (let i = 0; i < sec * 60; i++) ((TIME += 1 / 60), (FDT = 1 / 60), fn && fn(), updFlight(1 / 60));
        },
        pad = (mx, my, lx = 0, ly = 0) => (PAD.ship = { mx, my, lx, ly }),
        along = v => dot3([SH.vx, SH.vy, SH.vz], v),
        off = e => offNose(posOf(SH), SH.B, posOf(e)).off;
      SF.startT = 1e9;
      Object.assign(SH, { x: -400, y: 300, z: 200, vx: 0, vy: 0, vz: 0 });
      SH.B = basis3(0, 0);
      pad(1, 0);
      go(0.5);
      r.side = along(SH.A.r) > SHIP.cruise * 0.9;
      pad(-1, 0);
      go(0.5);
      r.flips = along(SH.A.r) < -SHIP.cruise * 0.85;
      pad(0, 0);
      go(1.4);
      r.stops = Math.hypot(SH.vx, SH.vy, SH.vz) < 2;
      const f0 = SH.B.f.slice();
      pad(0, 0, 1);
      go(1.05);
      r.round = dot3(f0, SH.B.f) < -0.9;
      pad(0, 0);
      go(0.3);
      // one ship behind you, one beside it
      SF.startT = TIME;
      go(0.05);
      const [a, b, c] = SF.foes;
      c.dead = true;
      SH.focus = false;
      const place = (e, f, s) =>
        Object.assign(e, {
          x: SH.x + SH.B.f[0] * f + SH.B.r[0] * s,
          y: SH.y + SH.B.f[1] * f + SH.B.r[1] * s,
          z: SH.z,
          vx: 0,
          vy: 0,
          vz: 0,
          hold: TIME + 99,
        });
      place(a, -40, 0);
      place(b, -30, 30);
      const A = [posOf(a), posOf(b)],
        still = () => [a, b].forEach((e, i) => ([e.x, e.y, e.z] = A[i]));
      go(0.1, still);
      toggleFocus();
      SH.tgt = a;
      go(0.8, still);
      r.finds = off(a) < 0.1;
      pad(1, 0);
      let d0 = Math.hypot(a.x - SH.x, a.y - SH.y, a.z - SH.z);
      const from = SH.B.f.slice();
      go(1.2, still);
      r.circles = off(a) < 0.18 && dot3(from, SH.B.f) < 0.8 && Math.abs(Math.hypot(a.x - SH.x, a.y - SH.y, a.z - SH.z) - d0) < 9;
      pad(0, 0, 1);
      go(0.1, still);
      pad(0, 0);
      r.next = SH.tgt === b;
      go(SHIP.lockT + 0.8, still);
      r.missile = SH.lock >= 1;
      // the enemy: from far behind, it closes to its distance, nose on you, and comes round into view
      b.dead = true;
      SH.tgt = null;
      SH.focus = false;
      Object.assign(a, { srole: "push", stagT: 0, openT: 0 });
      place(a, -140, 0);
      go(7);
      const d = Math.hypot(a.x - SH.x, a.y - SH.y, a.z - SH.z);
      r.closes = d > 15 && d < 50;
      r.faces = offNose(posOf(a), a.B, posOf(SH)).off < 0.35;
      r.inView = offNose(posOf(SH), SH.A, posOf(a)).off < 1.1;
      a.skill = 2; // (sure to see it)
      a.rollCd = 0;
      const to = norm3([a.x - SH.x, a.y - SH.y, a.z - SH.z]);
      yourSlug([a.x - to[0] * 30, a.y - to[1] * 30, a.z - to[2] * 30], to, SHIP.slug);
      go(0.05);
      r.rolls = !!a.roll && a.evT > 0;
      const h = a.hull;
      go(0.3);
      r.through = a.hull === h;
      boltFrom([SH.x + 20, SH.y, SH.z], [0, 0, 1], 1);
      dropChaff(SH, true);
      r.blank = !SLUGS.some(s => !s.mine);
      PAD.ship = null;
      SF.try = null;
      endFlight();
      return r;
    });
    check(
      "flying: any way in the view and quick to stop, right round in a second, lock on behind you, circle, flick; enemies close in, face you, roll through fire",
      Object.values(fly).every(Boolean),
      fly,
    );
    // impact (17w): a round shoves and knocks a ship, a breaker does more and holds the fight still; a hit on you throws you away from it,
    // holds the fight, shows its side and whose it was, and breaks a plate off under her
    const impact = await ev(() => {
      resetRoom();
      SF.try = "cutter-raid";
      SF.done = {};
      SHIP_ST.spots = [];
      CUR.things.find(t => t.n === "Runner's helm").f();
      SF.startT = TIME;
      const r = {},
        go = (sec, fn) => {
          for (let i = 0; i < sec * 60; i++) ((TIME += 1 / 60), (FDT = 1 / 60), fn && fn(), updFlight(1 / 60));
        };
      go(0.05);
      const e = SF.foes[0];
      for (const f of SF.foes) f === e || (f.dead = true);
      Object.assign(SH, { x: -400, y: 300, z: 200, vx: 0, vy: 0, vz: 0, holdT: 0, mercyT: 0, evT: 0 });
      Object.assign(e, { x: -370, y: 300, z: 200, vx: 0, vy: 0, vz: 0, evT: 0, hold: TIME + 99 });
      const strike = heavy => {
        const s = { x: e.x - 6, y: e.y, z: e.z, dmg: heavy ? FLY.breaker.dmg : SHIP.slugDmg, heavy },
          h = e.hull,
          v = e.vx;
        SH.holdT = 0;
        slugHitsCutter(s, [1, 0, 0], 12);
        return { dmg: h - e.hull, push: e.vx - v, hold: SH.holdT, knock: e.knock ? e.knock.k : 0 };
      };
      const a = strike(false),
        b = strike(true);
      r.round = a.dmg > 0 && a.push > 0 && a.knock > 0 && a.hold === 0;
      r.breaker = b.dmg > a.dmg * 3 && b.push > a.push * 3 && b.hold > 0;
      SH.holdT = 0;
      rDown = true;
      SH.en = STRAIN.en;
      go(FLY.breaker.wind + 0.1);
      rDown = false;
      r.fires = SLUGS.some(s => s.heavy) && SH.brkCd > 0;
      SH.vx = SH.vy = SH.vz = 0;
      SH.mercyT = SH.evT = SH.holdT = 0;
      slugHitsYou({ x: SH.x + 4, y: SH.y, z: SH.z, by: e }, [-1, 0, 0], 8);
      r.thrown = SH.vx < -IMPACT.you.push * 0.9;
      r.holds = SH.holdT > 0;
      const x0 = SH.x;
      updFlight(1 / 60);
      r.frozen = SH.x === x0;
      r.side = SH.hurts.length === 1 && SH.hurts[0].d[0] > 0.9;
      r.whose = e.gotT === TIME;
      r.plate = SH.plateT === TIME && platesLeft() === SHIP.plates - 1;
      // the stagger (17x): struck on the side it came from, engines out, thrown over, then level and burning again
      r.struck = SHIP_ST.spots[0].v[0] > 0.4 && !!SH.reel;
      SH.holdT = 0;
      go(0.12);
      r.reels = dot3(bankedBasis().u, SH.B.u) < 0.85 && reelOut() && Math.hypot(...reelLag()) > 0.5; // (head on: least across the view)
      go(1.5);
      r.level = !SH.reel && dot3(bankedBasis().u, SH.B.u) > 0.95 && !reelOut();
      SH.mercyT = 0;
      const wing = {
          x: SH.x + SH.B.r[0] * 2.2,
          y: SH.y + SH.B.r[1] * 2.2,
          z: SH.z + 6,
          vx: 0,
          vy: 0,
          vz: -40,
          life: 3,
          orb: true,
        },
        left = platesLeft();
      for (const x of [0, -0.6, -1.2, -1.8, -2.4]) {
        const w = { ...wing, x: wing.x + SH.B.f[0] * x, y: wing.y + SH.B.f[1] * x };
        slugHitsYou(w, [0, 0, -1], 12);
        r.glances = r.glances || (w.vz !== -40 && !w.orb);
      }
      r.glances = r.glances && platesLeft() === left; // a bolt on the wing flies off, and costs nothing
      SH.holdT = 0;
      r.yours = Math.hypot(SH.vx, SH.vy, SH.vz) < 6; // and she is yours again
      boltFrom([SH.x - SH.A.f[0] * 20, SH.y - SH.A.f[1] * 20, SH.z - SH.A.f[2] * 20], SH.A.f, SHIP.bolt);
      threatTick();
      r.warns = SLUGS.some(s => s.hot) && SH.threats.length === 1;
      endFlight();
      SF.try = null;
      SHIP_ST.spots = [];
      return r;
    });
    check(
      "impact: rounds shove, a breaker holds the fight still; a hit strikes the plate it reaches, throws you, staggers you and lets go, shows its side, its owner and the plate it took; bolts on the wing glance off; bolts from behind warn",
      Object.values(impact).every(Boolean),
      impact,
    );
    // hard fights (17i) and the space round you (17g, 17h): boosting burns energy and running dry chokes it; dodges cost
    // energy; enough hits stagger a cutter, which then takes more damage; a rock between you blocks a lock; a kill
    // breaks the ship into pieces; the planet is gone
    const hard = await ev(() => {
      resetRoom();
      CUR.things.find(t => t.n === "Runner's helm").f();
      SH.en = STRAIN.en;
      for (let i = 0; i < 400; i++) {
        TIME += 1 / 60;
        FDT = 1 / 60;
        keys.ShiftLeft = true;
        updFlight(1 / 60);
      }
      keys.ShiftLeft = false;
      const dry = SH.enOut && !SH.boost;
      SH.evCd = 0;
      const before = SH.vx;
      dodgeShip(1);
      const noDodge = SH.vx === before;
      const e = {
        M: SHIPS.cutter,
        x: SH.x + 30,
        y: SH.y,
        z: SH.z,
        vx: 0,
        vy: 0,
        vz: 0,
        B: basis3(0, 0),
        hull: 500,
        max: 500,
        skill: 0,
        wait: 0,
        mode: "attack",
        flash: 0,
        chaff: 0,
        stagMax: 100,
      };
      SF.foes = [e];
      for (let i = 0; i < 12; i++) hurtCutter(e, 8, [e.x, e.y, e.z]);
      const staggered = e.stagT > 0,
        h = e.hull;
      hurtCutter(e, 10, [e.x, e.y, e.z]);
      const worse = Math.abs(h - e.hull - 10 * STRAIN.mul) < 0.01;
      const rock = FD.rocks.find(r => r.r > 4),
        blocked = !clearLine([rock.p[0] - rock.r - 5, rock.p[1], rock.p[2]], [rock.p[0] + rock.r + 5, rock.p[1], rock.p[2]]);
      e.hull = 1;
      e.stagT = 0;
      hurtCutter(e, 50, [e.x, e.y, e.z]);
      const pieces = WRECKS.length >= SHIPS.cutter.boxes.length;
      const noPlanet = typeof PLANET === "undefined";
      endFlight();
      return { dry, noDodge, staggered, worse, blocked, pieces, noPlanet };
    });
    check(
      "hard fights: boost runs dry, dodges need energy, hits stagger a cutter, rocks block their sight, kills leave pieces, no planet",
      Object.values(hard).every(Boolean),
      hard,
    );
    // dodging at the helm (17c, 17i, 15e, 17k): LB / RB dodge, a left-stick click boosts, a bolt through a dodge is a
    // perfect dodge (EN back), with Perfect dodge time slows and the cannon fires faster until the slow ends; a gunship
    // charges and fires a ring of bolts
    const perfect = await ev(() => {
      resetRoom();
      CUR.things.find(t => t.n === "Runner's helm").f();
      for (let i = 0; i < 30; i++) updFlight(1 / 60);
      SH.en = STRAIN.en;
      SH.evCd = 0;
      const mode = MODE,
        v0 = [SH.vx, SH.vy, SH.vz],
        press = b => {
          PAD.pb = [];
          PAD.b = [];
          PAD.b[b] = 1;
          shipPad(0, 0, 0, 0);
          PAD.b = [];
        };
      press(4);
      for (let i = 0; i < 8; i++) ((TIME += 1 / 60), updFlight(1 / 60)); // (the roll picks up speed over a few frames)
      const r = SH.B.r,
        left = (SH.vx - v0[0]) * r[0] + (SH.vy - v0[1]) * r[1] + (SH.vz - v0[2]) * r[2] < -10;
      SH.boostOn = false;
      press(10);
      const boostOn = SH.boostOn === true;
      SH.boostOn = false;
      SK.perk.counter = 1; // Counter (Pilot tree)
      AB.cd = {};
      SH.en = 50;
      const f = SH.B.f;
      slugHitsYou({ x: SH.x + r[0] * 3, y: SH.y + r[1] * 3, z: SH.z + r[2] * 3 }, [-r[0], -r[1], -r[2]], 6);
      const perfectOne = SH.perfect && SH.en > 50 && SH.evT >= STRAIN.perfectIfr,
        slow = SLOWMO.t > 0 && stat("shipFireCd", 1) < 1;
      SLOWMO.t = 0;
      emit("shiptick", { dt: 1 / 60 });
      const over = stat("shipFireCd", 1) === 1;
      delete SK.perk.counter;
      const e = {
        M: SHIPS.reaver,
        x: SH.x + f[0] * 80,
        y: SH.y + f[1] * 80,
        z: SH.z + f[2] * 80,
        vx: 0,
        vy: 0,
        vz: 0,
        B: basis3(0, 0),
        flash: 0,
        skill: 0.5,
      };
      const m = [e.x, e.y, e.z],
        gun = (t, p) => SHIP_TYPES[t].guns.find(g => g.p === p),
        count = fn => {
          const n0 = SLUGS.length;
          fn();
          return SLUGS.length - n0;
        };
      const rg = gun("reaver", "ring"),
        ring = count(() => PATTERNS.ring.fire(e, rg, m)) === 1 + rg.n[0] + rg.n[1];
      const wg = gun("cutter", "wall"),
        wall = count(() => PATTERNS.wall.fire(e, wg, m)) === wg.n ** 2 - wg.hole ** 2;
      const sg = gun("reaver", "spiral"),
        spiral =
          count(() => {
            for (let u = 0; u <= 1; u += 0.02) PATTERNS.spiral.run(e, sg, m, u, u - 0.02);
          }) > 20;
      endFlight();
      return { mode, left, boostOn, perfectOne: !!perfectOne, slow, over, ring, wall, spiral };
    });
    check(
      "dodging at the helm: LB/RB dodge, stick click boosts, a bolt through a dodge is perfect, Counter slows time, gunship rings and spirals, walls with a hole",
      Object.values(perfect).every(Boolean),
      perfect,
    );
    // moving is the fight: only her middle is hit, a close pass is a graze (energy, then a plate mended), a hit is one plate and
    // the next bolts pass through, she keeps the controls, and the side slide is quick to start and to stop
    const weave = await ev(() => {
      resetRoom();
      SF.try = "none";
      CUR.things.find(t => t.n === "Runner's helm").f();
      const r = {},
        bolt = off => {
          const B = SH.B,
            at = [SH.x, SH.y, SH.z].map((v, k) => v + B.u[k] * off - B.f[k] * 3);
          return slugHitsYou({ x: at[0], y: at[1], z: at[2] }, B.f, 6);
        };
      SHIP_ST.spots = [];
      SH.mercyT = SH.evT = SH.grazes = 0;
      SH.en = 50;
      r.wide = !bolt(SHIP.graze + 0.5) && SH.en === 50 && !SH.grazes;
      r.graze = !bolt(SHIP.core + 0.5) && SH.en === 50 + STRAIN.graze && SH.grazes === 1 && platesLeft() === SHIP.plates;
      r.hit = bolt(0) && platesLeft() === SHIP.plates - 1;
      r.mercy = !bolt(0) && platesLeft() === SHIP.plates - 1 && SH.grazes === 1;
      SH.mercyT = 0;
      SH.grazes = STRAIN.mend - 1;
      bolt(SHIP.core + 0.5);
      r.mend = platesLeft() === SHIP.plates && !SHIP_ST.spots.length;
      const across = () => SH.vx * SH.B.r[0] + SH.vy * SH.B.r[1] + SH.vz * SH.B.r[2],
        go = n => {
          for (let i = 0; i < n; i++) ((TIME += 1 / 60), updFlight(1 / 60));
        };
      Object.assign(SH, { x: SHIP.dock[0] - 400, y: 300, z: 200, vx: 0, vy: 0, vz: 0, holdT: 0, stunT: 0 }); // (clear of the station and the rocks)
      keys.KeyD = true;
      go(24);
      r.slides = across() > SHIP.cruise * 0.8;
      keys.KeyD = false;
      go(50);
      r.stops = Math.abs(across()) < SHIP.cruise * 0.2;
      endFlight();
      SF.try = null;
      SHIP_ST.spots = [];
      return r;
    });
    check(
      "ship fights are about moving: small middle, grazes give energy and mend, a hit is one plate, sharp slides",
      Object.values(weave).every(Boolean),
      weave,
    );
    // the duel (17t): a roll hops her aside and nothing hits her in most of it, a lock turns her to the target,
    // a patch mends plates, a heavy attack winds up first and leaves the ship open after it, taking more
    const duel = await ev(() => {
      resetRoom();
      SF.try = "cutter-raid";
      SF.done = {};
      CUR.things.find(t => t.n === "Runner's helm").f();
      const r = {},
        go = (sec, fn) => {
          for (let i = 0; i < sec * 60; i++) ((TIME += 1 / 60), fn && fn(), updFlight(1 / 60));
        };
      SF.startT = TIME;
      go(0.05);
      const e = SF.foes[0];
      for (const f of SF.foes) if (f !== e) f.dead = true;
      SH.tgt = e;
      const put = () => {
        SLUGS = [];
        Object.assign(e, { x: -300, y: 380, z: 200, vx: 0, vy: 0, vz: 0, mode: "attack" });
      };
      Object.assign(SH, { x: -400, y: 300, z: 200, vx: 0, vy: 0, vz: 0, en: STRAIN.en, evCd: 0, roll: null });
      SH.B = basis3(0, 0);
      go(1, put);
      r.lock = offNose([SH.x, SH.y, SH.z], SH.B, [e.x, e.y, e.z]).off < 0.12;
      SH.focus = false;
      go(0.8, put); // (her turn settles)
      const at = [SH.x, SH.y, SH.z],
        side = SH.B.r.slice();
      SHIP_ST.spots = [];
      SH.mercyT = 0;
      dodgeShip(1);
      go(0.2, put);
      const thru = !slugHitsYou({ x: SH.x - SH.B.f[0], y: SH.y - SH.B.f[1], z: SH.z - SH.B.f[2] }, SH.B.f, 3);
      go(0.3, put);
      r.roll = thru && !SH.roll;
      r.hop = Math.round(dot3([SH.x - at[0], SH.y - at[1], SH.z - at[2]], side));
      r.far = r.hop > 9 && r.hop < 20;
      go(0.5, put);
      r.safeEnds = !(SH.evT > 0);
      shipHit(null, SHIP.hitDmg);
      go(0.3, put);
      patchStart();
      go(DUEL.patch.time + 0.1, put);
      r.patch = platesLeft() === SHIP.plates && SH.patches === DUEL.patch.n - 1;
      const i = e.guns.findIndex(g => g.p === "wall");
      e.gunRun = null;
      e.openT = 0;
      e.gt = e.guns.map((g, k) => (k === i ? 0 : 99));
      const face = () => {
        Object.assign(e, { x: SH.x + 60, y: SH.y, z: SH.z, vx: 0, vy: 0, vz: 0, mode: "attack" });
        e.B = squareUp({ f: [-1, 0, 0], u: [0, 0, 1], r: [0, 0, 0] });
      };
      SLUGS = [];
      go(0.2, face);
      r.winds = !!e.gunRun && e.gunRun.charge > 0 && !SLUGS.length;
      go(0.8, face);
      r.fires = SLUGS.length > 40;
      r.open = e.openT > 0.5 && stagMul(e) === DUEL.open.mul;
      endFlight();
      SF.try = null;
      SHIP_ST.spots = [];
      return r;
    });
    check(
      "the duel: a lock, a safe roll, patches; a heavy attack winds up, fires and leaves an opening",
      Object.values(duel).every(Boolean),
      duel,
    );
    // everything out there is solid (17r): at full boost into rocks, the wreck, a hauler, a buoy, the station, an old hull and a
    // cutter, she never sinks in, slides on, and the camera stays out of them
    const solid = await ev(() => {
      resetRoom();
      SF.try = "none";
      CUR.things.find(t => t.n === "Runner's helm").f();
      fieldSolids();
      const M = SHIPS.runner,
        foe = {
          M: SHIPS.cutter,
          x: -300,
          y: 300,
          z: 200,
          vx: 0,
          vy: 0,
          vz: 0,
          B: basis3(1, 0),
          dead: true,
          hulk: true,
          spin: [0, 0],
          wait: 0,
        },
        deep = () =>
          Math.max(
            0,
            ...solidsNear([SH.x, SH.y, SH.z], 8).flatMap(o =>
              shipBalls(M).map(k => {
                const w = [SH.x, SH.y, SH.z].map((v, i) => v + SH.B.f[i] * k[0] + SH.B.r[i] * k[1] + SH.B.u[i] * k[2] - o.p[i]);
                return (ballIn(o.M.boxes, [dot3(w, o.B.f), dot3(w, o.B.r), dot3(w, o.B.u)], k[3]) || [0])[0];
              }),
            ),
          ),
        things = {
          rock: () => FD.rocks[5].p,
          wreck: () => FD.wreck[1].p,
          hauler: () => lanePos(FD.traffic[0]),
          buoy: () => FD.buoys[2].p,
          station: () => [20, 8, 1],
          hull: () => fleetLayout(spaceWorld()).hulls[0].p,
          cutter: () => [foe.x, foe.y, foe.z],
        },
        r = {};
      SF.foes = [foe];
      for (const n in things) {
        let worst = 0,
          met = false,
          inside = false;
        for (let a = 0; a < 3; a++) {
          const at = things[n](),
            d = norm3([Math.cos(a * 2.1), Math.sin(a * 2.1), 0.2 * (a - 1)]),
            far = n === "hull" ? 170 : 40;
          Object.assign(SH, {
            x: at[0] - d[0] * far,
            y: at[1] - d[1] * far,
            z: at[2] - d[2] * far,
            vx: d[0] * 50,
            vy: d[1] * 50,
            vz: d[2] * 50,
          });
          SH.B = squareUp({ f: d.slice(), u: [0, 0, 1], r: [0, 0, 0] });
          SF.cam = null;
          SH.scrapeT = 0;
          keys.KeyW = keys.ShiftLeft = true;
          for (let i = 0; i < (n === "hull" ? 240 : 100); i++) {
            SH.en = STRAIN.en;
            SHIP_ST.spots = [];
            TIME += 1 / 60;
            updFlight(1 / 60);
            flightCamera();
            worst = Math.max(worst, deep());
            met = met || SH.scrapeT > TIME;
          }
          inside =
            inside ||
            solidsNear([EC.x, EC.y, EC.z], 2).some(o =>
              ballIn(
                o.M.boxes,
                [o.B.f, o.B.r, o.B.u].map(b => dot3([EC.x - o.p[0], EC.y - o.p[1], EC.z - o.p[2]], b)),
                0.05,
              ),
            );
          keys.KeyW = keys.ShiftLeft = false;
        }
        r[n] = met && worst < 0.05 && !inside;
      }
      SF.foes = [];
      endFlight();
      SF.try = null;
      SHIP_ST.spots = [];
      return r;
    });
    check(
      "space is solid: full boost into rocks, wreck, hauler, buoy, station, old hulls and ships never clips",
      Object.values(solid).every(Boolean),
      solid,
    );
    // enemy variety (content/space/ship-types.js, ladder.js, 17k): every type's guns put bolts out, homing orbs turn,
    // flak bursts, mines slow down; the ladder starts at its lowest tier, climbs when you win, and past the top comes round
    // denser
    const variety = await ev(() => {
      resetRoom();
      SHIP_ST.ladder = 0;
      SF.done = {};
      CUR.things.find(t => t.n === "Runner's helm").f();
      const first = SF.on && SF.on.tier === 1;
      const fired = {};
      for (const T of Object.values(SHIP_TYPES)) {
        const e = {
          M: SHIPS[T.model],
          x: SH.x + 60,
          y: SH.y,
          z: SH.z,
          vx: 0,
          vy: 0,
          vz: 0,
          B: basis3(0, 0),
          flash: 0,
          skill: 0.5,
          turA: 0,
        };
        const n0 = SLUGS.length;
        for (const g of T.guns) {
          const P = PATTERNS[g.p];
          if (P.fire) P.fire(e, g, gunMuzzle(e, g));
          else for (let u = 0.02; u <= 1; u += 0.02) P.run(e, g, gunMuzzle(e, g), u, u - 0.02);
        }
        fired[T.id] = SLUGS.length - n0;
      }
      const all = Object.values(fired).every(n => n > 0),
        mine = SLUGS.find(s => s.tick === mineTick),
        flak = SLUGS.find(s => s.tick === flakTick),
        v0 = Math.hypot(mine.vx, mine.vy, mine.vz);
      for (let i = 0; i < 120; i++) updSlugs(1 / 60);
      const slows = !SLUGS.includes(mine) || Math.hypot(mine.vx, mine.vy, mine.vz) < v0 * 0.5,
        bursts = !SLUGS.includes(flak);
      endFlight();
      const L = Object.values(SHIP_FIGHTS).filter(f => f.tier).length;
      SHIP_ST.ladder = 1;
      const second = ladderFight() === "cutter-raid";
      SHIP_ST.ladder = L + 1;
      const top = ladderFight(),
        denser = SF.danger > 1;
      SHIP_ST.ladder = 0;
      SF.danger = 1;
      return { first, all, slows, bursts, second, top: !!SHIP_FIGHTS[top], denser, types: Object.keys(fired).length >= 6, fired };
    });
    check(
      "enemy variety: six ship types each fire their patterns, mines drift, flak bursts; the ladder climbs and comes round denser",
      Object.entries(variety).every(([k, v]) => k === "fired" || v),
      variety,
    );
    await ev(() => dropMods("smoke-pilot"));
    // moving in a suit (17j): a side jet leans the view, a grab brings your hand up, a raider's legs and aim move
    const suitMove = await ev(() => {
      resetRoom();
      startEVA();
      for (let i = 0; i < 60; i++) {
        TIME += 1 / 60;
        FDT = 1 / 60;
        keys.KeyD = true;
        updEVA(1 / 60);
      }
      keys.KeyD = false;
      const leans = Math.abs(ES.rollV) > 0.05;
      const nb = evaNearest(ES.x, ES.y, ES.z);
      evaGrab(nb);
      for (let i = 0; i < 40; i++) {
        TIME += 1 / 60;
        FDT = 1 / 60;
        updEVA(1 / 60);
      }
      const hand = ES.reachV > 0.8;
      renderEVA();
      const e = { look: RAIDER_LOOKS.scav, pitch: 0.3, thr: 1, lean: 0.2, seen: 1, tell: 0, dead: false },
        a = raiderPose(e);
      TIME += 0.2;
      const b = raiderPose(e),
        limbs = a.legL !== b.legL && Math.abs(a.aim) > 0.1;
      endEVA();
      return { leans, hand, limbs };
    });
    check(
      "moving in a suit: side jets lean the view, a grab brings your hand up, raiders' limbs move",
      Object.values(suitMove).every(Boolean),
      suitMove,
    );
    // your runner's deck: out in the open, slow, no fight: stand up and walk it; bunk, lockers, back to the helm
    const cab = await ev(() => {
      const step = (sec, fn) => {
        for (let i = 0; i < sec * 60; i++) {
          if (i % 60 === 59 && window.gc) gc(); // native canvas memory grows unseen by the collector: collect each second
          TIME += 1 / 60;
          FDT = 1 / 60;
          fn && fn();
          MODES[MODE].upd(1 / 60);
        }
      };
      resetRoom();
      SF.try = "none"; // no fight
      CUR.things.find(t => t.n === "Runner's helm").f();
      step(3, () => (keys.KeyW = true));
      keys.KeyW = false;
      step(3); // (let go: she glides to a stop)
      const at = [SH.x, SH.y, SH.z];
      const offered = promptCB === standUp;
      offered && promptCB();
      const onDeck = MODE === "walk" && LEVEL.id === "runner";
      S.hp = 20;
      S.res = 0;
      CUR.things.find(t => t.n === "Bunk").f();
      CUR.things.find(t => t.n === "Lockers").f();
      const kit = S.hp === S.maxHp && S.res === CABIN.res;
      CUR.things.find(t => t.n === "Helm").f();
      const back = MODE === "ship" && LEVEL.id === "training" && Math.hypot(SH.x - at[0], SH.y - at[1], SH.z - at[2]) < 1;
      endFlight();
      SF.try = null;
      return { offered, onDeck, kit, back };
    });
    check(
      "your runner: slow down, stand up, walk the deck, bunk and lockers, sit back down where you were",
      Object.values(cab).every(Boolean),
      cab,
    );
    // Runner Seven (content/levels/runner.js): the bridge's glass looks out; the galley feeds you; the lock takes you out
    // round your own runner where it holds station and back in at the lock; the helm seats you behind the glass (17l)
    const r7 = await ev(() => {
      const step = (sec, fn) => {
        for (let i = 0; i < sec * 60; i++) {
          if (i % 60 === 59 && window.gc) gc(); // native canvas memory grows unseen by the collector: collect each second
          TIME += 1 / 60;
          FDT = 1 / 60;
          fn && fn();
          MODES[MODE].upd(1 / 60);
        }
      };
      resetRoom();
      SF.try = "none";
      CUR.things.find(t => t.n === "Runner's helm").f();
      step(2);
      promptCB === standUp || step(4, () => (keys.KeyS = true));
      keys.KeyS = false;
      standUp();
      const r = {
        glass: !!CUR.out && (renderWalk(), BRG.seen > 2000), // (the true space outside, in a good part of the picture)
        rooms: LEVEL.rects.length >= 5,
        kit: ["cargoRack", "shipBunk", "shipCabinet", "machineYel", "deskScreens", "holoPlant"].every(m =>
          PROPS.some(p => p.m === m),
        ), // 04i-ship
        night: GRADE === LEVEL.grade && GRADE > 0.5, // the deck's own night-blue grade
      };
      S.hp = 40;
      CUR.things.find(t => t.n === "Galley").f();
      r.fed = S.hp === 65;
      const at = [SH.x, SH.y, SH.z];
      CUR.things.find(t => t.n === "Airlock").f();
      r.out = MODE === "eva" && ES.ship && Math.hypot(ES.x - at[0], ES.y - at[1], ES.z - at[2]) < 3;
      r.space = GRADE === 0; // no deck grade out in space
      r.hull = EVA_BOXES.some(b => b.k === "runner" && Math.abs(b.a[0] - at[0]) < 5);
      [ES.x, ES.y, ES.z] = ES.hatch;
      step(0.1);
      promptCB && promptCB();
      r.back =
        MODE === "walk" &&
        LEVEL.id === "runner" &&
        (P.x | 0) === RUNNER_GEO.lock.x &&
        P.y < 5.2 &&
        !EVA_BOXES.some(b => b.k === "runner") &&
        GRADE === LEVEL.grade;
      CUR.things.find(t => t.n === "Helm").f();
      MODES.ship.draw(1 / 60);
      r.cockpit = SH.view === "cockpit" && HV.f !== null;
      SH.view = "chase";
      endFlight();
      SF.try = null;
      return r;
    });
    check(
      "Runner Seven: cramped and night-blue with its ship kit, glass at the helm, galley, spacewalk round her from the lock",
      Object.values(r7).every(Boolean),
      r7,
    );
    // she is one ship: every open cell of her inside, moved by RUNNER_GEO.shift, lies in the hull or the canopy of her outside, the glass and the hatch are
    // where they are outside, and you can walk from the drive room up to the seat and back, in all three of her levels
    const fits = await ev(() => {
      const G = RUNNER_GEO,
        [sx, sy, sz] = G.shift,
        r = {},
        near = NEAR_SHIPS.runner.boxes.map(b => runnerBox(b)),
        leaf = near.filter(b => b[7] === "hatch"),
        glass = near.filter(b => b[6] === 9 && b[5] > 2.5),
        HULL = [15, 28.5, 14.4, 18.6, 1.675, 4.95], // (with the spine on her back)
        CANOPY = [27, 32.3, 15.3, 17.7, 3.9, 5.15],
        inBox = (x, y, z, B) => x >= B[0] && x <= B[1] && y >= B[2] && y <= B[3] && z >= B[4] && z <= B[5];
      r.hatch =
        Math.abs(Math.min(...leaf.map(b => b[0])) - G.lock.x) < 0.05 &&
        Math.abs(Math.min(...leaf.map(b => b[3])) - G.lock.hull) < 0.15;
      r.glass =
        Math.abs(Math.min(...glass.map(b => b[0])) - G.glass.x[0]) < 0.05 &&
        Math.abs(Math.max(...glass.map(b => b[1])) - G.glass.x[1]) < 0.05;
      const keepLife = {};
      for (const id of ["runner", "runner-launch", "runner-boarded"]) {
        keepLife[id] = LEVELS[id].life;
        LEVELS[id].life = null;
        useLevel(id);
        resetRoom(0);
        ENEMIES = [];
        MODE = "walk";
        const out = [];
        for (let y = 0; y < MH; y++)
          for (let x = 0; x < MW; x++) {
            if (MAP[y][x] !== "." && MAP[y][x] !== "D") continue;
            const X = x + 0.5 + sx,
              Y = Math.max(y + 0.5, G.lock.hull + 0.05) + sy,
              Z = CUR.fh[y * MW + x] + sz;
            for (const h of [0.02, 0.75]) if (!inBox(X, Y, Z + h, HULL) && !inBox(X, Y, Z + h, CANOPY)) out.push([x, y, h]);
          }
        r[id + " fits"] = out.length === 0;
        const walk = (a, b) => {
          [P.x, P.y] = a;
          P.vx = P.vy = 0;
          for (let i = 0; i < 60 * 14; i++) {
            const way = navPath(P.x, P.y, ...b) || [b],
              g = way.find(q => Math.hypot(q[0] - P.x, q[1] - P.y) > 0.15) || b;
            P.a = Math.atan2(g[1] - P.y, g[0] - P.x);
            keys.KeyW = true;
            TIME += 1 / 60;
            FDT = 1 / 60;
            updWalk(1 / 60);
            if (Math.hypot(P.x - b[0], P.y - b[1]) < 0.35) return true;
          }
          return false;
        };
        r[id + " walk"] = walk([8.8, 6.5], [22.1, 6.5]) && riseAt(P.x, P.y) === G.up && walk([22.1, 6.5], [11.5, 6.4]);
        keys.KeyW = false;
        LEVELS[id].life = keepLife[id];
      }
      // a frame from the rail, and one from the seat
      useLevel("runner");
      resetRoom(0);
      // the lockers under the bridge's foot are not offered from the rail over them, nor her galley from inside the lock
      const offer = (x, y, a) => (Object.assign(P, { x, y, a }), levelThing()?.n);
      r.offers =
        offer(21.05, 6.3, 3.2) !== "Lockers" &&
        offer(20.4, 6.4, -1.57) !== "Footlocker" &&
        offer(21.6, 6.3, -1.57) === "Footlocker";
      r.ms = [
        [21.9, 6.4, PI, 0],
        [22.75, 6.5, 0, 0.3],
      ].map(([x, y, a, cr]) => {
        Object.assign(P, { x, y, ex: x, ey: y, a, cr, pitch: -20 });
        let best = 99;
        for (let i = 0; i < 60; i++) {
          const t = performance.now();
          renderWalk();
          best = Math.min(best, performance.now() - t);
        }
        return +best.toFixed(1);
      });
      P.cr = 0;
      useLevel("training");
      resetRoom(0);
      return r;
    });
    check(
      "Runner Seven inside is the ship outside: every cell in her hull, the hatch and the glass where they are, a walk from her drive to her helm, quick from the rail and the seat",
      Object.entries(fits).every(([k, v]) => (k === "ms" ? Math.max(...v) < 14 : v)),
      fits,
    );
    // sounds are recipes in a table: every gun sound and footstep has one
    const sr = await ev(() =>
      ["gun", "gunL", "gunH", "gunE", "sgun", "egun", "clankW", "clankR", "clankS", "clankL"].filter(k => !SFX[k]),
    );
    check("every gun sound and footstep has a recipe", sr.length === 0, sr);
    // footsteps vary: each step's pitch is in range and never within 0.06 of the one before
    const fp = await ev(() => {
      const r = Array.from({ length: 200 }, stepPitch);
      return { lo: Math.min(...r), hi: Math.max(...r), near: r.slice(1).filter((v, i) => Math.abs(v - r[i]) < 0.06).length };
    });
    check("footsteps vary in pitch from step to step", fp.lo >= 0.84 && fp.hi <= 1.16 && fp.near === 0, fp);
    // picture detail: the frame is 320x180 times the chosen detail, and the view tips by the same angle at any detail
    const qd = await ev(() => ({ w: W, h: H, q: QUALITY, btn: $("bQual").textContent }));
    check("picture detail sets the render size", qd.w === 320 * qd.q && qd.h === 180 * qd.q && /Detail/.test(qd.btn), qd);
    // cutscenes (18m): the demo reads with no warnings, plays with the HUD hidden and the world still, a key twice skips
    // it, and you end up where the scene left you
    const cs = await ev(() => {
      resetRoom(SETUP_START);
      const warns = cutCheck("parcel").length,
        g = ENEMIES[0],
        gx = g.x;
      let ended = null;
      playScene("parcel", { done: s => (ended = s) });
      const hud = getComputedStyle($("hud")).display;
      sim(3);
      renderWalk();
      const mid = { t: CUT.t, still: g.x === gx, sub: $("cutSub").style.display };
      cutKey("Enter");
      cutKey("Enter");
      const r = { warns, hud, ...mid, ended, on: CUT.on, px: P.x, hudAfter: getComputedStyle($("hud")).display };
      playScene("parcel");
      sim(40);
      r.playedOut = !CUT.on;
      return r;
    });
    check(
      "a cutscene plays, holds the world, skips and ends",
      cs.warns === 0 &&
        cs.hud === "none" &&
        cs.t > 2.9 &&
        cs.still &&
        cs.ended === true &&
        !cs.on &&
        cs.px > 5 &&
        cs.px < 7.8 &&
        cs.hudAfter !== "none" &&
        cs.playedOut,
      cs,
    );
    // space cutscenes (18p): the flyby reads clean, the ship moves along its path, and the frame draws in space
    const fb = await ev(() => {
      resetRoom(SETUP_START);
      const warns = cutCheck("flyby").length;
      playScene("flyby");
      const a = actorAt(CUT.sc, "runner", 2),
        b = actorAt(CUT.sc, "runner", 8);
      CUT.t = 7;
      renderWalk();
      const r = { warns, moved: Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), space: !!CUT.sc.space };
      cutEnd();
      return r;
    });
    check("a space cutscene flies a ship by", fb.warns === 0 && fb.space && fb.moved > 20, fb);
    // the opening's bar (13q, runners-deck): the scene reads clean, the big window shows the fleet and the Concord, the
    // stranger brings the package out from under the cloak, and a level with no glass builds no view
    const ob = await ev(() => {
      resetRoom(SETUP_START);
      const r = { plain: !CUR.view };
      r.warns = cutCheck("opening1").length;
      playScene("opening1");
      CUT.t = 9;
      renderWalk();
      r.view = !!CUR.view && CUR.view.seen > 50;
      r.held = ((actorAt(CUT.sc, "pkg", 45.9).pl || {}).now || {}).by === "hood"; // on his palm, out from under the cloak (18t)
      // the club's life (18m loop, 18r smoke): the horn player steps through his playing poses, smoke rises off a cigarette
      r.plays = new Set([0.1, 0.55, 1, 1.45].map(t => shownPose(actorAt(CUT.sc, "horn", t)))).size > 1;
      cutSeek(14);
      renderWalk();
      r.smoke = [...Array(FXC).keys()].some(i => FXLIST[FXT[i]] === FXK.wisp);
      CUT.stop = true; // end here, not on into opening2
      cutEnd();
      resetRoom(SETUP_START);
      r.after = !CUR.view;
      return r;
    });
    check("the opening bar shows the fleet through its window", ob.warns === 0 && ob.plain && ob.view && ob.held && ob.after, ob);
    // acting (03b-rig, 18t): a posed body bends and has real hands; in a hand-over every hand is on the thing's surface
    // (measured on the voxels: no gap, not sunk in), the thing changes hands, and a mood changes how a body stands; a
    // limp body hangs between two carriers' hands; the opening's touches measure on
    const ac = await ev(() => {
      resetRoom(SETUP_START);
      const r = {},
        m = voxPerson(LOOK, "idle", ARM_POSES.give, [0.5, 0.1, 0], {
          spine: [0.3, 0, 0.2],
          hands: [{ shape: "flat" }, { shape: "grip", wrap: 1.5 }],
        });
      r.hands = m.limbs.hands.length === 2 && m.limbs.hands.every(h => h.cells.length > 8);
      r.plain = !voxPerson(LOOK, "idle").limbs.hands;
      const dg = voxPerson(LOOK, "a+drag"); // a gameplay hold: gripping hands, still in the plain grid the holds are fitted in
      r.hold = dg.limbs.hands.length === 2 && dg.limbs.hands.every(h => h.cells.length > 8) && !dg.raw.px && dg.raw.X === VX;
      const n = addScene(`scene acttest "acting test"
cast you  = you  at 4.2 23.6 face E
cast pell = pell at 4.68 23.6 face W
cast pkg = prop package at 4.5 23.6 0
cast g1 = guard at 6.5 23.3 face W
cast g2 = guard at 7.6 23.9 face W
cast v  = guard at 7 23.6 face E
hide guards
hide people
0     pell hold pkg
0     pell feel sad
0.3   v knock toward W
0.5   pell give pkg to you over 2
3     you hold pkg under over .8
3     g1 carry v with g2 over 1.6
4.5   you put pkg down
6     end
`);
      const rows = actCheck(n);
      r.touches = rows.length;
      r.off = rows.filter(w => w.bad > 0.35).map(w => w.touch);
      const sc = compileScene(n),
        by = t => ((actorAt(sc, "pkg", t).pl || {}).now || {}).by;
      r.passed = by(0.4) === "pell" && by(2.6) === "you" && !by(5.9);
      r.down = (actorAt(sc, "pkg", 5.9).z || 0) < 0.05;
      r.mood =
        moodAt(actorAt(sc, "pell", 2), 2).lean > 0.1 &&
        actPose(sc, sc.actors.pell, actorAt(sc, "pell", 5), 5).act.rig.spine[0] > 0.1;
      const lv = castBody(sc, "v", actorAt(sc, "v", 5.5), 5.5),
        lz = p => frameWorld(rigFrame(lv), planGrid(p))[2];
      r.limp = // (hips, knees and shoulders all off the deck)
        !!lv.m.limbs.warp &&
        [...lv.m.limbs.legs.map(l => l[1]), ...lv.m.limbs.arms.map(l => l[0]), [11.5, 11, 24 + lv.m.limbs.U]].every(
          p => lz(p) > 0.2,
        );
      const o1 = compileScene("opening1"),
        o3 = compileScene("opening3");
      r.opening = [...actTouches(o1, 45.9), ...actTouches(o3, 10), ...actTouches(o3, 47)].map(q => Math.max(q.gap, q.deep));
      return r;
    });
    check(
      "acting: hands measured on what they hold, a hand-over, a put-down, a mood, a limp carry, the opening's touches, gripping hands in gameplay holds",
      ac.hands &&
        ac.plain &&
        ac.hold &&
        ac.touches >= 9 &&
        !ac.off.length &&
        ac.passed &&
        ac.down &&
        ac.mood &&
        ac.limp &&
        ac.opening.length >= 7 &&
        ac.opening.every(v => v <= 4),
      ac,
    );
    // carried between two (18tc): he hangs in a sitting curve between knee and armpit holds, the rear one behind his
    // head facing the front one's back, he fights now and then, and laid down he is flat on the deck again
    const two = await ev(() => {
      const n = addScene(`scene carrytest "two carry one"
cast a = guard at 5.4 23.0 face W
cast b = guard at 3.6 23.0 face E
cast v = guard at 4.7 23.6 face E
hide guards
hide people
0.1   v knock toward W
4     a carry v with b over 2 resist .6
6.4   a walk to 5.7 23.6, 5.9 24.2 speed .55
>0.3  a carry v down over 1.6
12    end
`);
      resetRoom(SETUP_START);
      playScene(n);
      const sc = CUT.sc,
        body = t => castBody(sc, "v", actorAt(sc, "v", t), t),
        z = (B, p) => frameWorld(rigFrame(B), planGrid(p))[2],
        heights = t => {
          const B = body(t),
            L = B.m.limbs;
          return { knee: z(B, L.legs[0][1]), hip: z(B, [11.5, 11, 24 + L.U]), sh: z(B, L.arms[0][0]) };
        },
        up = heights(6.3),
        flat = heights(11.5),
        a = actorAt(sc, "a", 7.2),
        b = actorAt(sc, "b", 7.2),
        poses = new Set([...Array(30)].map((_, i) => (cutSeek(6.5 + i * 0.1), body(6.5 + i * 0.1).m))),
        r = { up, flat, touch: actTouches(sc, 7.2).map(q => Math.max(q.gap, q.deep)) };
      cutSeek(7.2);
      r.curve = up.hip < up.knee && up.knee < up.sh && up.hip > 0.15;
      r.behind = Math.abs(angDiff(a.fa, Math.atan2(a.y - b.y, a.x - b.x))) < 0.2 && Math.hypot(a.x - b.x, a.y - b.y) < 0.55;
      r.fights = poses.size > 4;
      r.down = Math.max(flat.knee, flat.hip, flat.sh) < 0.1;
      CUT.stop = true;
      cutEnd();
      return r;
    });
    check(
      "carried between two: a sagging curve, the rear one behind the head, a struggle, laid down flat",
      two.curve && two.behind && two.fights && two.down && two.touch.length === 4 && two.touch.every(v => v <= 4.5),
      two,
    );
    check("the opening's club plays: a band in a loop, cigarette smoke", ob.plays && ob.smoke, ob);
    // no clipping (ANIMATION.md): at the club's tables, stools, booths and bar, at the helm, and through the boarders'
    // two-person carry (the lift and the walk), nobody cuts more than 4 cm into anyone or anything (actClips, 18t)
    const clip = await ev(() => {
      const bad = [];
      for (const [n, ts] of [
        ["opening1", [5, 20, 34, 46.3, 60]],
        ["opening3", [3, 30, 44.9, 45, 45.1, 45.8, 48]],
      ]) {
        resetRoom(SETUP_START);
        playScene(n);
        const sc = compileScene(n);
        for (const t of ts)
          for (const c of actClips(sc, t))
            if (c.deep > 4) bad.push(`${n} ${t}: ${c.who}'s ${c.part} into ${c.into} ${c.deep} cm`);
        CUT.stop = true;
        cutEnd();
      }
      resetRoom(SETUP_START);
      return { bad };
    });
    check(
      "no clipping: seated people, the bar, the helm and a two-person carry stay out of each other and the furniture",
      !clip.bad.length,
      clip,
    );
    // the opening's second part (opening1b): it reads clean, the runner ends up sitting at the helm, the stranger beside him
    const oh = await ev(() => {
      resetRoom(SETUP_START);
      const r = { warns: cutCheck("opening1b").length };
      playScene("opening1b");
      const you = actorAt(CUT.sc, "you", 40),
        hood = actorAt(CUT.sc, "hood", 40);
      r.helm = you.pose.startsWith("sit") && Math.hypot(you.x - LEVEL.spots.helm[0], you.y - LEVEL.spots.helm[1]) < 0.1;
      r.near = Math.hypot(hood.x - you.x, hood.y - you.y) < 2.6;
      CUT.stop = true;
      cutEnd();
      return r;
    });
    check(
      "the opening goes aboard: the runner sits at the helm, the stranger stands by",
      oh.warns === 0 && oh.helm && oh.near,
      oh,
    );
    // space fights in cutscenes (18s): the opening's ambush reads clean; bolts fly and hit; a blast takes the left drive
    // out (its engine dies, the pod comes loose); the runner goes dead and turns; the fleet and the Concord draw, no sun
    const sf = await ev(() => {
      resetRoom(SETUP_START);
      const warns = cutCheck("opening2").length;
      playScene("opening2");
      const sc = CUT.sc,
        bolts = fightBolts(sc),
        looks = shipLooks(sc, "runner", 35);
      CUT.t = 35;
      renderWalk();
      const r = {
        warns,
        bolts: bolts.length,
        hits: bolts.filter(b => b.mode === "hit").length,
        flak: bolts.filter(b => b.mode === "flak").length,
        before: enginePower(sc, "runner", 1, 34),
        after: enginePower(sc, "runner", 1, 37.2),
        loose: !!looks.skip,
        roll: shipAt(sc, "runner", 48).roll || 0,
        fx: FXC,
        world: !!(sc.fleet && sc.concord),
      };
      cutEnd(true);
      return r;
    });
    check(
      "a space fight in a cutscene: bolts hit, a blast kills a drive and tears it loose, the ship goes dead, the fleet draws",
      sf.warns === 0 &&
        sf.hits > 5 &&
        sf.flak > 5 &&
        sf.before === 1 &&
        sf.after === 0 &&
        sf.loose &&
        sf.roll > 0.2 &&
        sf.fx > 100 &&
        sf.world,
      sf,
    );
    // cutscene staging (18r): the boarding reads clean; the hit turns the light red, the breached door holds shut until
    // it's forced, the stranger lies limp and is then carried between two, the package ends up in a spacer's hands, the
    // louvres cover the closet shot; afterwards the deck's own light is back
    const bo = await ev(() => {
      resetRoom(SETUP_START);
      const warns = cutCheck("opening3").length,
        r = { warns };
      playScene("opening3");
      const sc = CUT.sc,
        at = (id, t) => actorAt(sc, id, t),
        door = DOORS[5 * MW + 11]; // the lock's inner door (content/levels/runner.js)
      cutSeek(2);
      renderWalk();
      r.lamp0 = sc.lamp;
      cutSeek(24.5);
      renderWalk();
      r.red = sc.red;
      cutSeek(25.5);
      renderWalk();
      r.shut = door.open;
      cutSeek(29.5);
      renderWalk();
      r.forced = door.open;
      r.down = !!at("stranger", 29.5).down;
      const lead = at("sp2", 50.3),
        body = at("stranger", 50.3);
      r.carried = Math.hypot(body.x - lead.x, body.y - lead.y) < 1.3 && body.x < 13.6;
      const pk = at("pkg", 46.3),
        sp4 = at("sp4", 46.3);
      r.held = Math.hypot(pk.x - sp4.x, pk.y - sp4.y) < 0.3 && pk.z > 0.3;
      cutSeek(37.3);
      renderWalk();
      let cov = 0;
      for (let y = 0; y < H; y++) cov += FXL.smoke[(y * W + (W >> 1)) * 4 + 3] > 0.9 ? 1 : 0;
      r.slats = cov / H; // the share of the frame's middle column behind a slat
      cutEnd(true);
      r.after = !CUT.lmBack && !DLIGHTS.some(l => l.k === "scene") && LEVEL.id !== "runner";
      return r;
    });
    check(
      "a cutscene stages a hit, a breach, a carry and a hiding place",
      bo.warns === 0 &&
        bo.lamp0 < 0.5 &&
        bo.red > 0.6 &&
        bo.shut === 0 &&
        bo.forced === 1 &&
        bo.down &&
        bo.carried &&
        bo.held &&
        bo.slats > 0.1 &&
        bo.slats < 0.5 &&
        bo.after,
      bo,
    );
    // killcams (18q): the last kill of a big fight plays slow with its own camera, stealth kills only every few times
    const kc = await ev(() => {
      resetRoom(SETUP_START);
      KC.off = false;
      addMod("test", "killcamChance", { add: 1e-9 }); // killcams come with a perk now; this one never rolls one itself
      const a = ENEMIES[0],
        r = {};
      HOSTILE = true;
      for (const o of ENEMIES) o.aggro = true;
      for (const o of ENEMIES) if (o !== a) o.dead = true;
      KC.downs = KILLCAM.group - 1;
      a.hp = 1;
      shotHitGuard(a, a.x, a.y, 0.7, 1, 0);
      r.last = KC.on && KC.how === "shot";
      r.slow = SLOWMO.t > 0 && SLOWMO.k < 0.5;
      const hp0 = S.hp;
      renderWalk(); // the killcam camera runs: you can't be hurt during it
      hurtYou(10, "test");
      r.safe = S.hp === hp0;
      const cam0 = [CX, CY];
      for (let i = 0; i < 30; i++) {
        FDT = 1 / 30;
        renderWalk();
      }
      r.moved = Math.hypot(CX - cam0[0], CY - cam0[1]) > 0.5;
      for (let i = 0; i < 60; i++) renderWalk();
      r.ended = !KC.on && !DLIGHTS.some(l => l.k === "killcam");
      resetRoom(SETUP_START);
      KC.count.quiet = 0;
      KC.next.quiet = 2;
      const b = ENEMIES[1]; // the room was rebuilt: new guards
      b.hp = 1;
      takedown(b);
      r.firstQuiet = KC.on;
      const c = ENEMIES[2];
      c.hp = 1;
      takedown(c);
      r.secondQuiet = KC.on && KC.how === "takedown";
      killCamEnd();
      // kills in a fight earn one every few too, not only the last
      resetRoom(SETUP_START);
      HOSTILE = true;
      for (const o of ENEMIES) o.aggro = true;
      KC.count.loud = 0;
      KC.next.loud = 2;
      const loud = [];
      for (const o of ENEMIES.slice(0, 2)) {
        o.hp = 1;
        shotHitGuard(o, o.x, o.y, 0.7, 1, 0);
        loud.push(KC.on);
        killCamEnd();
      }
      r.loud = loud;
      KC.off = true;
      dropMods("test");
      return r;
    });
    check(
      "a killcam plays the last kill of a fight, and every few stealth kills and fight kills; you can't be hit in it",
      kc.last &&
        kc.safe &&
        kc.moved &&
        kc.slow &&
        kc.ended &&
        !kc.firstQuiet &&
        kc.secondQuiet &&
        kc.loud.join() === "false,true",
      kc,
    );
    // a guard side-stepping while it aims uses the side-step cycle and stays upright, not a forward walk sliding sideways
    const side = await ev(() => {
      resetRoom(SETUP_START);
      const e = ENEMIES[0];
      Object.assign(e, { aggro: true, st: "fight", lost: 0, mv: true, ph: 0.3, fa: 0, vx: 0, vy: 0.85 });
      const b = enemyBody(e),
        v = e.vox || EV;
      return { side: gaitNames("side", SIDE_FRAMES).some(n => v[n] === b.m), lean: Math.hypot(...b.lean) };
    });
    check("a guard aiming while it moves sideways side-steps", side.side && side.lean < 0.01, side);
    // arms in proportion: a hanging hand reaches the middle of the thigh (hips at 24 voxels, knees at 13)
    const reach = await ev(() => {
      const g = voxPerson({ ...EO, rifle: false }, "idle").raw; // (a guard with a rifle holds it up across the chest)
      let low = 99;
      for (let z = 0; z < VZ; z++)
        for (let y = 0; y < VY; y++)
          for (let x = 0; x < VX; x++)
            if (Math.abs(x + 0.5 - PCX) / PSX > 5.6 && g.g[vi(x, y, z)] !== 255) low = Math.min(low, z);
      return { low: +(low / PS).toFixed(1) }; // in the body plan's voxels
    });
    check("arms are the right length: a hanging hand reaches the thigh", reach.low <= 21 && reach.low >= 15, reach);
    // people are sturdy and not too tall: shoulders wide against the height, and the head hit line where the helmet starts
    const build = await ev(() => {
      const g = EV.idle.raw.g;
      let top = 0,
        wide = 0;
      for (let z = 0; z < VZ; z++)
        for (let y = 0; y < VY; y++)
          for (let x = 0; x < VX; x++)
            if (g[vi(x, y, z)] !== 255) {
              top = Math.max(top, z);
              if (z > NECK_Z / VS - 8 && z < NECK_Z / VS - 2) wide = Math.max(wide, Math.abs(x + 0.5 - PCX));
            }
      return { tall: +((top + 1) * VS).toFixed(3), shoulders: +((2 * wide) / (top + 1)).toFixed(2), neck: +NECK_Z.toFixed(3) };
    });
    check("people are sturdy and a touch short", build.tall < 0.8 && build.shoulders > 0.27 && build.neck < 0.64, build);
    // guards aim a shouldered rifle: its barrel reaches out to RIFLE_MUZZLE, where their shots start
    const rifle = await ev(() => {
      const g = EV.aim.raw.g,
        [a, b, h] = RIFLE_MUZZLE,
        x = Math.floor(PCX + a * PSX),
        y = Math.floor(PCY + b * PSY) - 1,
        z = Math.floor(h * PS);
      let tip = 0;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (g[vi(x + dx, y, z + dz)] !== 255) tip++;
      return { tip, out: +(b * VS * PSY).toFixed(3) };
    });
    check("guards aim a shouldered rifle that reaches out to its muzzle", rifle.tip > 0 && rifle.out > 0.2, rifle);
    // your pistol stance pushes the gun out in both hands: the model reaches 13 plan voxels in front of you
    const pist = await ev(() => {
      const r = (PVOX || (myLook(), PVOX)) && PVOX.armed.aim.raw,
        y0 = Math.ceil(PCY + 13 * PSY);
      let n = 0;
      for (let z = 0; z < VZ; z++) for (let y = y0; y < VY; y++) for (let x = 0; x < VX; x++) if (r.g[vi(x, y, z)] !== 255) n++;
      return { out: n };
    });
    check("your pistol stance pushes the gun out in both hands", pist.out > 20, pist);
    // a guard sprinting to cover drops into a slide: drawn in the slide pose, slowing to a stop near the spot
    const gs = await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0];
      Object.assign(e, { aggro: true, st: "cover", pat: null, x: 21.5, y: 6, vx: -AI.run, vy: 0, fa: Math.PI, tx: 20, ty: 6 });
      HOSTILE = true;
      place(4, 4, 0);
      slideStart(e);
      const r = { started: e.slideT > 0, pose: enemyBody(e).m === (e.vox || EV).slideDown, x0: e.x };
      sim(0.9);
      r.gone = +(r.x0 - e.x).toFixed(2);
      r.done = !(e.slideT > 0);
      return r;
    });
    check(
      "a guard sprinting to cover slides in, in the slide pose",
      gs.started && gs.pose && gs.done && gs.gone > 0.6 && gs.gone < 2,
      gs,
    );
    // in a real fight: every shot leaves the muzzle of a raised gun, and no guard's body moves without its feet stepping
    const gun = await ev(() => {
      resetRoom(0);
      const g = ENEMIES[0];
      g.pat = null;
      g.x = g.hx = 21.5;
      g.y = g.hy = 6;
      g.fa = g.fa0 = Math.PI;
      place(17.5, 6, 0);
      spotted(g);
      const r = { shots: 0, down: 0, off: 0, slid: 0 },
        fire = fireBolt;
      fireBolt = (e, ...a) => {
        r.shots++;
        const m = enemyBody(e).m; // (first: it builds the frame if this is its first use)
        if (
          !aimsGun(e) ||
          !(e.up >= AI.raise) ||
          !/aim|^side/i.test(Object.keys(e.vox || EV).find(k => (e.vox || EV)[k] === m) || "")
        )
          r.down++;
        const n = BOLTS.length;
        fire(e, ...a);
        const b = BOLTS[n],
          [mx, my, mz] = guardMuzzle(e);
        if (b && Math.hypot(b.x - mx, b.y - my, b.z - mz) > 0.01) r.off++;
      };
      const last = new Map(ENEMIES.map(e => [e, [e.x, e.y, e.ph]]));
      sim(6, () => {
        S.hp = S.maxHp;
        for (const e of ENEMIES) {
          const [x, y, ph] = last.get(e);
          if (!e.dead && !(e.kvx || e.kvy) && Math.hypot(e.x - x, e.y - y) > 0.002 && e.ph === ph) r.slid++;
          last.set(e, [e.x, e.y, e.ph]);
        }
      });
      fireBolt = fire;
      return r;
    });
    check(
      "guards fire only with the gun up, from its muzzle, and never slide",
      gun.shots > 0 && !gun.down && !gun.off && !gun.slid,
      gun,
    ); // struggles (13l): a takedown on a heavy turns into a struggle; mashing wins it, letting go gets you thrown off
    const st = await ev(() => {
      const run = mash => {
        resetRoom(SETUP_START);
        const e = ENEMIES.find(o => o.heavy);
        place(e.x - Math.cos(e.fa || 0) * 0.8, e.y - Math.sin(e.fa || 0) * 0.8, e.fa || 0);
        takedown(e);
        const started = GRAB.on && e.held && !e.dead;
        sim(0.5);
        // your arm is round their neck at its true length (the hand on their throat), and only that arm presses into
        // them: chest to back they touch, not overlap
        const inYou = heldOverlap(e),
          grip = handGaps(e)[1],
          arm = struggleBody().m.limbs.arms[1],
          len = Math.hypot(...arm[1].map((v, i) => v - arm[0][i])) + Math.hypot(...arm[2].map((v, i) => v - arm[1][i]));
        sim(6, i => {
          keys.KeyQ = mash && Math.floor(i * 30) % 2 === 0;
        });
        keys.KeyQ = false;
        return { started, inYou, grip, len, dead: e.dead, aggro: !!e.aggro, free: !GRAB.on && !e.held };
      };
      return { win: run(true), lose: run(false) };
    });
    check(
      "a heavy fights a takedown: mash to win it, or get thrown off",
      st.win.started &&
        st.win.inYou < 150 &&
        st.win.grip <= 0.02 &&
        Math.abs(st.win.len - 17.8) < 0.1 &&
        st.win.dead &&
        st.win.free &&
        st.lose.started &&
        !st.lose.dead &&
        st.lose.aggro &&
        st.lose.free,
      st,
    );
    // takedowns from your own eyes (13z): the grab, your palms on them, laid down, and your eyes back
    const tdp = await ev(() => {
      const kc = KC.off,
        run = level => {
          resetRoom(0);
          KC.off = true;
          for (const o of ENEMIES) o.hidden = o !== ENEMIES[0];
          const e = ENEMIES[0];
          Object.assign(e, { x: 14, y: 5, fa: 0, hp: 130, heavy: false, path: null, duties: null });
          place(13.45, 5, 0);
          S.armed = false;
          P.gun = 0;
          dropMods("test");
          addMod("test", "takedowns", { add: level - stat("takedowns", 1) }); // 1: the choke, 2: the quick one
          takedownStart(e);
          let gap = 0,
            near = 9,
            shot = 0,
            held = true;
          sim(4, () => {
            renderWalk();
            if (!TD.on) return;
            if (TD.kind === "choke") held = held && !TPV && GRAB.on;
            if (TD.arms && TD.arms.on > 0.99) {
              const p = bodyPoints(takeBody(e));
              for (const q of [TD.arms.A.palm, TD.arms.B.palm]) {
                let m = 9;
                for (let i = 0; i < p.length; i += 3) m = Math.min(m, Math.hypot(p[i] - q[0], p[i + 1] - q[1], p[i + 2] - q[2]));
                gap = Math.max(gap, m * 227); // cm
                near = Math.min(near, Math.hypot(q[0] - CX, q[1] - CY, q[2] - CHt));
              }
              shot++;
            }
          });
          const head = takeWorld(takeBody(e)).head[2];
          dropMods("test");
          return {
            gap: +gap.toFixed(1),
            near: +near.toFixed(2),
            shot,
            held,
            style: e.fall && e.fall.style,
            head: +head.toFixed(2),
            done: e.dead && !TD.on,
          };
        };
      const r = { choke: run(1), quick: run(2) };
      KC.off = kc;
      return r;
    });
    check(
      "takedowns in first person: your palms on them, nothing in your eye, laid down on the deck",
      [tdp.choke, tdp.quick].every(t => t.done && t.shot > 5 && t.gap <= 4 && t.near > 0.1 && t.head < 0.3) &&
        tdp.choke.held &&
        tdp.choke.style === "lowered" &&
        tdp.quick.style === "snapped",
      tdp,
    );

    const sk = await ev(() => {
      const r = {};
      resetRoom(2);
      resetSkills();
      SK.lv = 1;
      SK.xp = 0;
      // test mode: every stat starts at zero and points never run out
      r.zero = STATS.every(A => rankOf(A.id) === 0) && SK.free && statPtsFree() === Infinity;
      const hp0 = S.maxHp;
      r.body = learnSkill("body") && S.maxHp === Math.round(hp0 * 1.1);
      // a real tree: a perk needs the one above it, and a deeper tier needs the stat; a signature perk needs the top tier
      r.root = learnSkill("lean") && !learnSkill("shield") && !!skillBlock("shield");
      r.tier = !learnSkill("ram"); // tier 1 needs Body 3: refused at 1
      learnSkill("body");
      learnSkill("body");
      r.tier = r.tier && learnSkill("ram");
      for (let i = 0; i < 4; i++) learnSkill("body"); // Body 7: deep enough for tier 3, not for a signature perk
      r.sig = learnSkill("killcam") && learnSkill("intimidate") && !learnSkill("killchain");
      for (let i = 0; i < 3; i++) learnSkill("body");
      r.sig = r.sig && learnSkill("killchain");
      r.giveBack =
        !unlearnSkill("lean") &&
        !!unlearnBlock("lean") &&
        unlearnSkill("killchain") &&
        unlearnSkill("intimidate") &&
        unlearnSkill("killcam") &&
        unlearnSkill("ram") &&
        unlearnSkill("lean");
      wearBuild("none");
      r.trees =
        TREES.every(T => T.k.filter(k => !k.up).length === 1) &&
        STATS.every(A => TREES.filter(T => T.main && T.stats[0] === A.id).length === 1) &&
        TREES.every(T => T.stats.length === 1 || T.ship); // the Pilot tree (flying) sits on two stats
      r.noSmart = !Object.values(PERK_BY).some(k => k.guns && k.guns.includes("smart"));
      // Focus: critical hits now and then; Endurance: less damage and more stamina
      resetSkills();
      for (let i = 0; i < 10; i++) learnSkill("foc");
      for (let i = 0; i < 10; i++) learnSkill("end");
      r.focus = Math.abs(stat("critCh", 0) - 0.3) < 1e-9 && stat("critMul", SHOT.crit) > SHOT.crit;
      const h0 = { dmg: 10, how: "bolt", loc: "legs" },
        suit0 = GEAR_ST.worn.suit;
      GEAR_ST.worn.suit = null; // no suit taking its share first
      emit("youhurt", h0);
      GEAR_ST.worn.suit = suit0;
      r.endurance = Math.abs(h0.dmg - 7) < 1e-6 && stat("stamina", MOVE.sprint) === MOVE.sprint * 2;
      resetSkills();
      emit("kill", { who: ENEMIES[0], how: "shot" });
      r.xp = SK.xp === XP_FOR.shot;
      // counted points (not test mode): one stat and one perk point a level
      SK.free = false;
      gainXp(1000);
      r.levelled =
        SK.lv > 2 && statPtsFree() === LEVELUP.statStart + SK.lv - 1 && perkPtsFree() === LEVELUP.perkStart + SK.lv - 1;
      // a level-20 run and gun: SMG spread falls with Hip shooter, killcams stack frenzy damage, Predator time speeds you
      wearBuild("runGun");
      testLevel(20);
      r.plan = rankOf("ref") > 5 && rankOf("bullet") > 0 && rankOf("tag") > 0;
      // a level-20 saboteur talks better (Nerve); a level-20 juggernaut takes less damage
      wearBuild("saboteur");
      testLevel(20);
      r.persuade = stat("persuade", 0) > 0;
      wearBuild("juggernaut");
      testLevel(20);
      const h = { dmg: 10, how: "bolt", loc: "legs" };
      emit("youhurt", h);
      r.tough = h.dmg < 9 && S.maxHp > 100;
      // saves and loads
      const sv = saveData().parts.skills;
      resetSkills();
      SAVERS.skills.load(sv);
      r.saved = rankOf("body") === sv.stat.body && SK.lv === 20 && !SK.free;
      // the screen: one page per stat: its tree drawn in voxels (15d) with a button per perk, and the stat itself as one
      // bar underneath; Q / E turn to the next stat's page
      SKILL_GROUP = "jugg";
      openSuit(2);
      r.screen =
        skillsTab.groups().length === TREES.length &&
        $("menu").querySelectorAll(".sSkTree .tNode").length === TREE_BY.jugg.k.length;
      r.lines = VSCENE.objs.filter(o => o.m === VCAM.m).length === TREE_BY.jugg.k.length; // a voxel tube for each perk
      r.pulse =
        VSCENE.wires.filter(w => w.m === VCAM.m).length === TREE_BY.jugg.k.filter(k => k.up && rankOf(k.up)).length &&
        !!$("menu").querySelector(".tLab.own u.lit");
      r.cam = (c =>
        c.width > 50 &&
        c
          .getContext("2d")
          .getImageData(0, 0, c.width, c.height)
          .data.some((v, j) => j % 4 === 0 && v > 120))($("menu").querySelector(".skVox")); // the voxel scene is drawn
      r.keep = (w0 => (renderSuit(), w0 === $("menu").querySelector(".skWorld")))($("menu").querySelector(".skWorld")); // redraws change only what differs: no flash
      r.step = (() => {
        SUIT_SEL[SUIT_TAB] = "lean";
        renderSuit();
        const up = skillsTab.nav(0, -1),
          dn = skillsTab.nav(0, 1);
        return !!up && /i:(killcam|ram|heavyfast)/.test(up.dataset.k) && !!dn && dn.classList.contains("skStat");
      })(); // the d-pad follows the tree's lines
      r.branches = new Set(VSCENE.objs.map(o => o.m)).size === 5; // the chosen tree, one behind and three ahead on the track
      r.stats =
        $("menu").querySelectorAll(".skStat").length === 1 &&
        $("menu").querySelector(".skStat").dataset.k === "i:body" &&
        $("menu").querySelector(".sTab.on").textContent === "Body · Juggernaut";
      // from the stat's bar, up goes back to the tree; nothing else is reachable from it
      SUIT_SEL[SUIT_TAB] = "body";
      renderSuit();
      r.stats = r.stats && skillsTab.nav(0, -1).dataset.k === "i:lean" && !skillsTab.nav(1, 0) && !skillsTab.nav(0, 1);
      // every perk says how to use it; a perk with keys names the controller's buttons too; the first button (A on a
      // pad) is the picked perk's own, never "learn everything"
      r.how = TREES.every(T => T.k.every(k => k.how && (k.how.auto || (k.how.keys && k.how.pad))));
      SUIT_SEL[SUIT_TAB] = "lean";
      renderSuit();
      r.how =
        r.how &&
        $("menu").querySelector(".sHow").textContent.includes("Hold Z or X") &&
        (pad0 => {
          Object.assign(PAD, { on: true, last: TIME });
          renderSuit();
          const ok = $("menu").querySelector(".sHow").textContent.includes("Aim (LT)");
          [PAD.on, PAD.last] = pad0;
          renderSuit();
          return ok;
        })([PAD.on, PAD.last]) &&
        ["act", undefined].includes(suitActs()[0].dataset.k) &&
        !$("menu").querySelector('[data-k="all"]') &&
        !!$("bAll");
      const rootY = $("menu").querySelector('[data-k="i:lean"]').offsetTop,
        leafY = $("menu").querySelector('[data-k="i:killchain"]').offsetTop;
      r.upward = rootY > leafY;
      // B goes straight back to the wheel; E (RB) turns to the next stat's page, the window keeps its size
      const stageH = $("menu").querySelector(".skStage").offsetHeight;
      suitGroup(1);
      r.flips = SKILL_GROUP === "acro" && $("menu").querySelector(".skStage").offsetHeight === stageH;
      r.fly = VCAM.to.at === VCAM.m * voxLen() && TREES[((VCAM.m % TREES.length) + TREES.length) % TREES.length].id === "acro";
      suitBack();
      r.back = SUIT_TAB === -1;
      showTab(2);
      // a click picks a perk, a second click on it learns a rank; at the top rank the first button stays, greyed out
      SKILL_GROUP = "jugg";
      SK.free = true;
      unlearnSkill("lean");
      SUIT_SEL[2] = "body";
      renderSuit();
      const tap = () => $("menu").querySelector('.tNode[data-k="i:lean"]').click(),
        c0 = rankOf("lean");
      tap();
      tap();
      r.clickLearn = rankOf("lean") === Math.min(c0 + 1, PERK_BY.lean.max);
      while (learnSkill("lean"));
      renderSuit();
      r.clickLearn = r.clickLearn && !!$("menu").querySelector(".skCard .btn[disabled]") && suitActs()[0].dataset.k !== "reset";
      closeSuit();
      SKILL_GROUP = "jugg";
      SK.free = LEVELUP.free;
      resetSkills();
      SK.lv = 1;
      wearBuild("none");
      resetRoom(2);
      return r;
    });
    check(
      "skills: five stats from zero, trees with tiers, crits, endurance, XP and levels, test levels, saved",
      Object.values(sk).every(Boolean),
      sk,
    ); // ---- abilities (15c): what perks let you do
    const ab = await ev(() => {
      const r = {};
      resetRoom(2);
      resetSkills();
      const e = ENEMIES.find(o => !o.dead);
      // a shoulder charge: sprint into a guard and it goes down
      SK.perk.ram = 2;
      applySkills();
      place(e.x - 0.4, e.y, 0);
      P.run = true;
      emit("tick", { dt: 1 / 60 });
      r.charge = e.stag > 2 && Math.hypot(e.kvx, e.kvy) > 3;
      P.run = false;
      // a dodge while reloading finishes the reload
      SK.perk.quickhands = 1;
      applySkills();
      P.rel = 1;
      emit("dodge", {});
      r.reload = P.rel < 0.05;
      // vanish: after a takedown you're very hard to see for a moment
      SK.perk.vanish = 1;
      applySkills();
      const st0 = stat("stealth", 4);
      emit("kill", { who: e, how: "takedown" });
      const hid = stat("stealth", 4) > st0 + 3;
      emit("tick", { dt: 4 });
      r.vanish = hid && stat("stealth", 4) === st0;
      resetSkills();
      wearBuild("none");
      resetRoom(2);
      return r;
    });
    check("abilities: battering ram, dodge reloads, vanish, more killcams", Object.values(ab).every(Boolean), ab);
    // ---- the Tough tree (15i): bandage, sprint on reserve, ignore pain, close kills, adrenaline, last breath
    const tough = await ev(() => {
      const r = {},
        hit = d => {
          const h = { dmg: d, how: "bolt", loc: "legs" }; // always the same place, so armour cuts every hit alike
          emit("youhurt", h);
          S.hp = Math.max(0, S.hp - Math.round(h.dmg));
          return h.dmg;
        },
        tick = (n, dt = 1 / 60) => {
          for (let i = 0; i < n; i++) emit("tick", { dt });
        };
      resetRoom(2);
      resetSkills();
      const max = S.maxHp,
        e = ENEMIES.find(o => !o.dead);
      // Patch up: B bandages a little (hands busy, gun down), never past 75%, then not again for half a minute
      SK.perk.patch = 1;
      applySkills();
      S.hp = Math.round(max * 0.3);
      emit("bandage", {});
      tick(1);
      r.busy = P.busy > 1 && !!P.bodyM;
      tick(89);
      r.patch = Math.abs(S.hp - max * 0.5) < 1 && !(P.busy > 0) && !P.bodyM;
      emit("bandage", {});
      r.cooldown = !(TG.patchT > 0);
      AB.cd.patchup = 0;
      S.hp = Math.round(max * 0.7);
      emit("bandage", {});
      tick(90);
      r.cap = Math.abs(S.hp - max * 0.75) < 1;
      // stims work for everyone, also while sprinting
      S.hp = 30;
      S.stims = 1;
      P.healLeft = 0;
      P.run = true;
      useStim();
      r.stimRun = P.healLeft > 0 && S.stims === 0;
      P.healLeft = 0;
      // On reserve: winded, you may still sprint, and it costs health
      SK.perk.reserve = 1;
      applySkills();
      S.hp = max;
      P.winded = true;
      tick(60);
      r.reserve = stat("reserveRun", 0) > 0 && S.hp < max && S.hp > max - 6;
      P.run = false;
      P.winded = false;
      // Long breath: twice the seconds of sprint, so half the drain
      const st0 = stat("stamina", 8);
      SK.perk.longbreath = 1;
      applySkills();
      r.longbreath = Math.abs(stat("stamina", 8) - 2 * st0) < 1e-6;
      // Ignore pain: after a minute unhurt, the first 3 s of hits do half damage
      SK.perk.ignorepain = 1;
      applySkills();
      S.hp = max;
      TG.lastHit = -99;
      const n1 = hit(10);
      tick(60);
      const n2 = hit(10);
      tick(150);
      const n3 = hit(10); // the window is over: full damage, and no new window until a minute unhurt
      // hits in the window (n1, n2) land well under the hit after it (n3); other rules move the numbers a little
      r.ignorepain = n1 < 0.6 * n3 && n2 < 0.8 * n3 && n3 > 1.4 * n1 && HARDY.ignorepain.calm === 60;
      // Take a life and Blood scent: a close kill heals you, and for 3 s hits land softer and you run faster
      SK.perk.takelife = SK.perk.bloodscent = 1;
      applySkills();
      S.hp = 40;
      const run0 = stat("run", 1);
      place(e.x - 1, e.y, 0);
      emit("kill", { who: e, how: "shot" });
      r.takelife = S.hp > 40;
      r.bloodscent = stat("dmgTaken", 1) < 0.8 && stat("run", 1) > run0;
      tick(6, 1);
      r.scentFades = stat("run", 1) === run0;
      // Adrenaline: a hit under half health puts you at 70%, with half damage and quicker moves and reloads for 10 s
      SK.perk.adrenaline = 1;
      applySkills();
      TG.lastHit = TIME;
      const rel0 = stat("reload", 1);
      S.hp = Math.round(max * 0.6);
      hit(30);
      r.adrenaline = S.hp === Math.round(max * 0.7) && stat("dmgTaken", 1) <= 0.5 && stat("reload", 1) < rel0;
      tick(11, 1);
      r.adrenFades = stat("reload", 1) === rel0;
      // Last breath: 0 health keeps you fighting a few seconds; a kill brings you back to half, otherwise you go down
      SK.perk.laststand = 1;
      applySkills();
      TG.lastHit = TIME;
      S.hp = 10;
      hit(80);
      r.lastbreath = S.hp === 1 && TG.dyingT > 0 && document.body.classList.contains("lastbreath") && hit(50) === 0;
      emit("kill", { who: e, how: "shot" });
      r.saved = S.hp >= max / 2 && !document.body.classList.contains("lastbreath");
      S.hp = 10;
      hit(80);
      r.ready = S.hp === 0 && !(TG.dyingT > 0); // not again for 90 seconds: that hit drops you
      AB.cd.laststand = 0;
      S.hp = 10;
      hit(80);
      tick(7, 1);
      r.down = P.down > 0;
      SLOWMO.t = 0;
      timeScale(0);
      resetSkills();
      resetRoom(2);
      return r;
    });
    check(
      "tough: patch up (busy hands, 75% cap, cooldown), stims while running, on reserve, long breath, ignore pain, take a life, blood scent, adrenaline, last breath",
      Object.values(tough).every(Boolean),
      tough,
    );
    // ---- sharp eye (15h): tag, see bullet drop, tag the room, sight lines, weak spots, shoot through
    const eye = await ev(() => {
      const r = {};
      resetRoom(2);
      resetSkills();
      const live = ENEMIES.filter(o => !o.dead && !o.hidden),
        e = live[0];
      // stand where you can see the guard, looking at it
      for (const [ox, oy] of [
        [-2, 0],
        [2, 0],
        [0, -2],
        [0, 2],
        [-1.2, 0],
        [1.2, 0],
        [0, -1.2],
        [0, 1.2],
      ]) {
        if (solid(e.x + ox, e.y + oy)) continue;
        place(e.x + ox, e.y + oy, Math.atan2(-oy, -ox));
        sim(0.02);
        if (los(P.ex, P.ey, e.x, e.y)) break;
      }
      P.a = Math.atan2(e.y - P.y, e.x - P.x);
      const red = () => {
        renderWalk();
        let n = 0;
        for (let i = 0; i < FB.length; i++) n += FB[i] === 2 || FB[i] === 3 || FB[i] === 4;
        return n;
      };
      // Tag: nothing without the perk; with it the guard you aim at is tagged and glows
      emit("tagkey", {});
      r.needsPerk = !SE.tags.size;
      const n0 = red();
      SK.perk.tag = 1;
      applySkills();
      emit("tagkey", {});
      r.tag = SE.tags.has(e) && red() > n0;
      // See bullet drop: aiming shows where the round lands, and how far
      SK.perk.bulletdrop = 1;
      applySkills();
      Object.assign(P, { ads: 1, gun: 1, rel: 0 });
      S.armed = true;
      SE.mark = null;
      renderWalk();
      r.drop = !!SE.mark && SE.mark.t > 0.2 && SE.mark.t < 14;
      P.ads = 0;
      // Sight lines: a tagged guard's view cone is drawn
      const n1 = red();
      SK.perk.roomtag = 1;
      SK.perk.sightlines = 1;
      applySkills();
      r.sight = red() > n1 + 20 && e.cone > 0;
      // Tag the room: two taps tag everyone in the room; then it recharges; rank 2 reaches the whole place
      SE.tags.clear();
      SE.tapT = -9;
      emit("tagkey", {});
      emit("tagkey", {});
      const cells = roomCells(P.x, P.y),
        inRoom = live.filter(o => cells.has((o.y | 0) * MW + (o.x | 0)));
      r.room = inRoom.length > 0 && inRoom.every(o => SE.tags.has(o)) && !!SE.pulse && AB.cd.roomtag > TIME;
      SE.tapT = -9;
      emit("tagkey", {});
      r.cooldown = !roomPulse();
      SK.perk.roomtag = 2;
      AB.cd.roomtag = 0;
      r.place = roomPulse() && live.every(o => SE.tags.has(o));
      // Weak spots: a head hit is a crit half the time; chances never add up (Focus 30% and a 25% perk: still 30%)
      SK.stat.foc = 10;
      applySkills();
      addMod("test", "critCh", { add: 0.25 });
      r.highest = Math.abs(statBest("critCh", 0) - 0.3) < 1e-9;
      dropMods("test");
      const roll = loc => {
        const R = { who: e, loc, ch: statBest("critCh", 0), mul: 1.5, kill: 0, dmg: 1, crit: false };
        emit("shotroll", R);
        return R;
      };
      r.noWeak = roll("head").ch === 0.3;
      SK.perk.weakspot = 1;
      applySkills();
      r.weak = roll("head").ch === 0.5 && roll("back").ch === 0.5 && roll("chest").ch === 0.3 && roll("head").mul === 1.5;
      SK.perk.deadly = 1;
      applySkills();
      const d = roll("head");
      r.deadly = d.mul === 3 && d.kill > 0 && roll("legs").kill === 0;
      // fair: a tough enemy is never killed outright, and a weak spot only counts on someone you tagged
      e.heavy = true;
      r.noOneShot = roll("head").kill === 0 && roll("head").mul === 3;
      e.heavy = false;
      SE.tags.delete(e);
      r.needsTag = roll("head").ch === 0.3;
      SE.tags.add(e);
      // Shoot through: a round stopped by a wall carries on to a tagged guard behind it, a little weaker
      const thru = () => {
        const h = { kind: "wall", who: null, t: 0.5, zAt: () => 1, dx: 1, dy: 0 };
        h.body = (kind, o) => o === e && 1.2 < h.t && ([h.kind, h.who, h.t] = [kind, o, 1.2]);
        emit("trace", h);
        return h;
      };
      r.noThru = thru().kind === "wall";
      SK.perk.through = 1;
      applySkills();
      r.thru = thru().who === e && roll("chest").dmg === 0.75;
      SE.tags.delete(e);
      r.untagged = thru().kind === "wall";
      SK.stat.foc = 0;
      resetSkills();
      resetRoom(2);
      r.cleared = !SE.tags.size;
      return r;
    });
    check(
      "sharp eye: tag through walls, bullet drop marker, tag the room (cooldown, rank 2), sight lines, weak spots (highest crit wins), deadly, shoot through",
      Object.values(eye).every(Boolean),
      eye,
    );

    // ---- Juggernaut (15g): lean brace, killcam streaks, battering ram, human shield, heavy guns, intimidation, carry
    const jg = await ev(() => {
      const r = {};
      resetRoom(2);
      resetSkills();
      const foes = () => ENEMIES.filter(o => !o.dead && !o.heavy);
      // Lean: leaning out beside a wall braces you (more armour, less damage)
      SK.perk.lean = 1;
      applySkills();
      const free = [P.x, P.y, P.a];
      let wx = 1.5;
      while (!solid(wx - 1, 3.5) && wx < MW - 1) wx++; // stand by a wall
      place(wx - 0.6, 3.5, 0);
      const ar0 = stat("armorRating", 1);
      P.lean = 1;
      emit("tick", { dt: 1 / 60 });
      r.lean = stat("armorRating", 1) > ar0 && stat("dmgTaken", 1) < 1;
      P.lean = 0;
      emit("tick", { dt: 1 / 60 });
      r.leanOff = stat("armorRating", 1) === ar0;
      // with a pad, aiming while pressed up against the edge of tall cover leans you round it by itself; facing a flat
      // wall, or not aiming, you stay put
      const pad0 = [PAD.on, PAD.last, PAD.ads];
      Object.assign(PAD, { on: true, last: TIME, ads: true });
      const flat = autoLean();
      let edge = 0,
        idle = 0;
      for (const p of PROPS.filter(q => !q.gone && q.h > EYE)) {
        if (edge) break;
        for (const sd of [1, -1]) {
          place(p.x - p.hx - 0.3, p.y + sd * (p.hy - 0.03), 0);
          const way = autoLean();
          if (!way) continue;
          PAD.ads = false;
          idle = autoLean();
          PAD.ads = true;
          for (let i = 0; i < 40; i++) leanTick(1 / 60);
          edge = Math.abs(P.lean) > 0.9 && Math.sign(P.lean) === way && way === sd ? way : 0;
          P.lean = 0;
          break;
        }
      }
      [PAD.on, PAD.last, PAD.ads] = pad0;
      r.autoLean = flat === 0 && edge !== 0 && idle === 0;
      place(...free);
      // Battering ram: a charged guard goes over and gets up again; a heavy only staggers
      SK.perk.ram = 1;
      applySkills();
      const e = foes()[0];
      place(e.x - 0.4, e.y, 0);
      P.run = true;
      emit("tick", { dt: 1 / 60 });
      P.run = false;
      emit("tick", { dt: 0.3 });
      r.ramDown = !!e.tip && Math.abs(e.tip[0]) > 1.2;
      for (let i = 0; i < 20; i++) emit("tick", { dt: 0.1 });
      r.ramUp = !e.tip;
      const h = ENEMIES.find(o => o.heavy && !o.dead);
      if (h) {
        AB.cd.charge = 0;
        place(h.x - 0.4, h.y, 0);
        P.run = true;
        emit("tick", { dt: 1 / 60 });
        P.run = false;
        r.heavyStays = !h.tip && h.stag > 0;
      }
      // ... and sprinting it bursts through a crate (never a pillar or anything explosive)
      const c = PROPS.find(p => !p.gone && p.m === "crate");
      place(c.x - c.hx - 0.5, c.y, 0);
      P.run = true;
      P.spd = 3;
      P.vx = 3;
      emit("tick", { dt: 1 / 60 });
      r.ramCrate = c.gone;
      P.run = false;
      P.spd = P.vx = 0;
      // Human shield: E by a guard in a fight grabs it; a bolt hits it, not you; E shoves it onto the deck
      resetRoom(2);
      SK.perk.ram = 1;
      SK.perk.shield = 1;
      applySkills();
      const g = foes()[0];
      goHostile();
      g.aggro = true;
      place(g.x - 0.7, g.y, 0);
      sim(0.05);
      const walk0 = stat("walk", 1); // your pace before (armour may already slow it)
      promptCB && promptCB();
      sim(0.2);
      const me0 = S.hp,
        tpv0 = TPV;
      TPV = true; // your arm is really round them: the hand on their chest
      P.tpd = 1.45;
      sim(0.05);
      r.shieldGrip = handGaps(g)[0] <= 0.02;
      TPV = tpv0;
      BOLTS.push({ x: g.x + 1.5, y: g.y, z: 0.45, vx: -14, vy: 0, vz: 0, sx: g.x + 3, sy: g.y });
      sim(0.25);
      r.shield = g.held && S.hp < me0 && S.hp > me0 - BOLT_DMG && !!P.poseM && stat("walk", 1) < walk0; // half gets through
      // held against you but not through you (only your forearm and their hands on it touch)
      const tpv = TPV;
      TPV = true;
      P.tpd = 1.45;
      sim(0.05);
      r.inYou = heldOverlap(g);
      r.shieldFit = r.inYou < 60;
      r.inYou = String(r.inYou);
      TPV = tpv;
      promptCB && promptCB();
      r.shove = !g.held && !!g.tip && !P.poseM && stat("walk", 1) === walk0;
      // after five rounds the shield bursts into pieces and nothing is left of it
      const g2 = foes()[1],
        bit0 = DEBRIS[DEBRIS.length - 1];
      S.hp = S.maxHp;
      shieldGrab(g2);
      sim(0.2);
      for (let i = 0; i < JUGG.shield.hits; i++)
        emit("shieldhit", { who: g2, bolt: { x: g2.x + 0.2, y: g2.y, z: 0.45, vx: -14, vy: 0 } });
      sim(0.1);
      r.shieldBreak = g2.dead && g2.hidden && !JG.shield && DEBRIS[DEBRIS.length - 1] !== bit0 && S.hp > 0;
      // Killcam: four kills inside a minute earn one, and rounds pass through you after it; Killcam chain: every two
      resetRoom(2);
      resetSkills();
      SK.perk.lean = SK.perk.killcam = 1;
      applySkills();
      KC.off = false;
      const kill = o => (o.dead = true) && emit("kill", { who: o, how: "shot" }) === undefined && (o.dead = false); // counted, then up again
      for (let i = 0; i < 3; i++) kill(ENEMIES[0]);
      const five = KC.on;
      kill(ENEMIES[0]);
      r.killcam = !five && KC.on;
      killCamEnd();
      emit("tick", { dt: 1 / 60 });
      r.untouch = P.ifr > 0.5;
      resetRoom(2);
      SK.perk.intimidate = SK.perk.killchain = 1;
      applySkills();
      kill(ENEMIES[0]);
      const one = KC.on;
      kill(ENEMIES[0]);
      r.chain = !one && KC.on;
      killCamEnd();
      KC.off = true;
      // Intimidation: three quick kills in a fight and the guards near you panic (timid, hanging back, wild shots)
      resetRoom(2);
      goHostile();
      const near = foes().sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
      place(near[0].x - 1, near[0].y, 0);
      for (let i = 0; i < 3; i++) kill(near[0]);
      const left = near.slice(1).filter(o => Math.hypot(o.x - P.x, o.y - P.y) < JUGG.scare.r);
      emit("tick", { dt: 1 / 60 });
      r.scare = left.length > 0 && left.every(o => o.panicT > TIME && o.temper === "timid" && o.aimT === 0);
      // Heavy but quick, Walking reload: a machine gun slows you and your turn, and its reload slows you more
      resetRoom(2);
      resetSkills();
      wearBuild("juggernaut");
      const slow = () => (emit("tick", { dt: 1 / 60 }), [stat("walk", 1), stat("turn", 1)]);
      const [w0, t0] = slow();
      P.rel = 1;
      const [w1] = slow();
      SK.perk.lean = SK.perk.heavyfast = SK.perk.walkload = 1;
      applySkills();
      skillLive();
      const [w2, t2] = slow();
      P.rel = 0;
      r.heavy = w0 < 1 && t0 < 1 && w1 < w0 && w2 >= w0 / JUGG.heavy.walk - 1e-6 && t2 === 1; // the gun's weight is lifted
      // Body's carry: more spare rounds and stims in the kit
      wearBuild("none");
      resetSkills();
      resetRoom(2);
      const res0 = S.res;
      SK.stat.body = 10;
      applySkills();
      resetRoom(2);
      r.carry = S.res > res0 * 1.9;
      resetSkills();
      resetRoom(2);
      return r;
    });
    check(
      "juggernaut: lean brace, battering ram knocks guards over and bursts crates, human shield, killcam streak and chain, intimidation, heavy guns, carry",
      Object.values(jg).every(Boolean),
      jg,
    );
    // ---- infiltration (15f): crouch run, running grab, smoke screen, vanish, smoke bombs
    const inf = await ev(() => {
      const r = {};
      resetRoom(2);
      resetSkills();
      const e = ENEMIES.find(o => !o.dead);
      // Crouch run: sprint while crouched to move fast and low
      r.noCrun = !(stat("crouchRun", 0) > 0);
      SK.perk.takedown = SK.perk.crouchrun = SK.perk.rungrab = SK.perk.smoke = SK.perk.vanish = 1;
      applySkills();
      r.crun = stat("crouchRun", 0) > 0;
      // Running grab: by a body while crouch running, E throws it over your shoulder
      Object.assign(e, { dead: true, dieT: 1 });
      P.crun = true;
      const q = { who: e, n: "", act: null };
      emit("bodyprompt", q);
      r.grab = !!q.act;
      q.act && q.act();
      emit("tick", { dt: 1 / 60 });
      r.carry = P.carry && P.drag === e && e.lift > 0;
      // seen from behind, the body lies across your shoulders, not through your chest (a hand's worth of contact at most)
      const tpv = TPV;
      TPV = true;
      P.tpd = 1.5;
      emit("tick", { dt: 1 / 60 });
      r.inYou = heldOverlap(e);
      r.onShoulders = r.inYou !== null && r.inYou < 30;
      r.armRound = handGaps(e)[1] <= 0.02; // your right hand is on its legs
      keys.KeyC = true; // crouched, the body comes down with your shoulder and the hand stays on it
      sim(0.6);
      r.carryLow = P.cr > 0.9 && handGaps(e)[1] <= 0.02 && heldOverlap(e) < 30;
      keys.KeyC = false;
      sim(0.6);
      // dragging instead: a hand on each ankle, its shoulders on the deck
      carryDrop(e);
      P.crun = false;
      toggleDrag(e);
      sim(0.3);
      const dg = handGaps(e),
        pts = bodyPoints(enemyBody(e));
      let low = 9;
      for (let i = 2; i < pts.length; i += 3) low = Math.min(low, pts[i]);
      r.dragGrip = dg[0] <= 0.02 && dg[1] <= 0.02 && Math.abs(low) < 0.03;
      keys.KeyC = true; // crouched: the same grip, lower
      sim(0.6);
      const dc = handGaps(e);
      r.dragLow = P.cr > 0.9 && dc[0] <= 0.02 && dc[1] <= 0.02;
      keys.KeyC = false;
      sim(0.6);
      toggleDrag(e);
      sim(0.05);
      r.laidDown = !e.drape && !e.lift;
      runGrab(e);
      r.inYou = String(r.inYou);
      TPV = tpv;
      carryDrop(e);
      P.crun = false;
      // Smoke bombs: you carry a couple, and throwing one uses it
      const n0 = S.smokes;
      throwSmoke();
      r.bomb = n0 > 0 && S.smokes === n0 - 1;
      // Vanish: a takedown and you're invisible for a few seconds
      emit("kill", { who: e, how: "takedown" });
      emit("tick", { dt: 1 / 60 });
      r.vanish = P.unseen === 2;
      emit("tick", { dt: INFIL.vanish.len + 0.1 });
      r.back = P.unseen === 0;
      // Untraceable: a long shot's false trail is searched, never shot at, pinned or blown up (13c lkGuess, 13i)
      resetRoom(2);
      SK.perk.unseen = 1;
      ENEMIES.forEach((o, i) => Object.assign(o, { x: P.x + 12 + i, y: P.y, lk: [P.x, P.y], lkT: TIME, lost: 1.2, aggro: true }));
      P.unseen = 2;
      emit("shot", { x: P.x, y: P.y, quiet: true, hit: "wall", ax: P.x, ay: P.y, bx: P.x + 12, by: P.y });
      traceTick();
      const g = ENEMIES[0];
      r.falseTrail = lkGuess(g) && Math.hypot(g.lk[0] - P.x, g.lk[1] - P.y) > 2.5;
      GROUND.on = false;
      PLAN_CLOCK = 0;
      planTick(0.01);
      r.noPin = !GROUND.on && !ENEMIES.some(o => o.job === "pin");
      resetSkills();
      resetRoom(2);
      return r;
    });
    check(
      "infiltration: crouch run, running grab (the body over your shoulder, your arm round its legs), dragging by the ankles, smoke bombs, vanish after a takedown",
      Object.values(inf).every(Boolean),
      inf,
    );
    // ---- holding people (13u): the body folded over your shoulder, a held guard's legs stepping, the dragged body limp
    const held13u = await ev(() => {
      const r = {};
      resetRoom(2);
      resetSkills();
      const [e, g] = ENEMIES.filter(o => !o.dead);
      // over the shoulder: the trunk hanging near upright below the hips, the shins straight down
      const m = slingPose(e, 0),
        { arms, legs } = m.limbs,
        hip = legs[0][0],
        sh = arms[0][0];
      r.trunk = hip[2] - sh[2] > 10 && Math.abs(sh[1] - hip[1]) < 0.6 * (hip[2] - sh[2]); // within 31 degrees of upright
      r.shins = legs.every(l => l[2][2] < l[1][2] - 7 && Math.abs(l[2][1] - l[1][1]) < 2.5);
      // a shield: their legs step as you walk them, and yours
      Object.assign(g, { x: P.x + 0.5, y: P.y, st: "fight" });
      P.a = 0;
      shieldGrab(g);
      sim(0.3);
      const theirs = new Set(),
        yours = new Set();
      keys.KeyS = true;
      for (let i = 0; i < 40; i++) {
        sim(1 / 60);
        theirs.add(JSON.stringify(g.holdM.limbs.legs));
        yours.add(JSON.stringify(P.poseM.limbs.legs));
      }
      keys.KeyS = false;
      r.steps = theirs.size >= 4 && yours.size >= 4;
      shieldDrop(null);
      // dragged: limp (its own pose, arms trailing past the head), over the deck
      Object.assign(e, { x: P.x - 0.4, y: P.y, dead: true, dieT: 1 });
      toggleDrag(e);
      keys.KeyW = true;
      let low = 9;
      for (let i = 0; i < 40; i++) {
        sim(1 / 60);
        const pts = bodyPoints(enemyBody(e));
        for (let j = 2; j < pts.length; j += 3) low = Math.min(low, pts[j]);
      }
      keys.KeyW = false;
      const d = e.drape.m.limbs;
      r.limp = d.arms.every(l => l[2][2] > l[0][2] + 5);
      r.deck = low > -0.02;
      toggleDrag(e);
      sim(0.05);
      r.low = String(+low.toFixed(3));
      return r;
    });
    check(
      "holding people: folded over the shoulder, a held guard's legs step with yours, a dragged body limp and above the deck",
      Object.values(held13u).every(Boolean),
      held13u,
    );
    // ---- limbs never stretch: arms and legs keep one length in every pose ----
    const limb = await ev(() => {
      const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
        poses = [
          ...Object.keys(ARM_POSES),
          ...Object.keys(POSES),
          ...Object.keys(GAITS).flatMap(k => gaitNames(k)),
          ...gaitNames("side", SIDE_FRAMES),
        ],
        more = ["idle", "aim", "crouch", "half", "hang", "sit", "run0+carry", "walk0+drag"],
        bad = [];
      for (const p of [...poses, ...more]) {
        const L = voxPerson(EO, p).limbs;
        for (const a of L.arms)
          if (Math.abs(d(a[0], a[1]) - ARM_LEN[0]) > 0.1 || Math.abs(d(a[1], a[2]) - ARM_LEN[1]) > 0.1) bad.push(p + " arm");
        for (const a of L.legs)
          if (Math.abs(d(a[0], a[1]) - LEG_LEN[0]) > 0.1 || Math.abs(d(a[1], a[2]) - LEG_LEN[1]) > 0.1) bad.push(p + " leg");
      }
      return { poses: poses.length + more.length, bad };
    });
    check("arms and legs keep their length in every pose", limb.poses > 60 && !limb.bad.length, limb);
    // ---- acrobatics (15e): dodge, slide shot, dodge reload, wall jump, wall grab, wall run, perfect dodge, gun swap
    const acro = await ev(() => {
      const r = {};
      resetRoom(0);
      ENEMIES = [];
      resetSkills();
      // a bolt that flies through where you stand
      const bolt = () => BOLTS.push({ x: P.x - 0.5, y: P.y, z: EYE - 0.2, vx: 12, vy: 0, vz: 0, sx: P.x - 3, sy: P.y });
      // Dodge: a hefty cooldown, and a bolt through a normal dodge does not slow time
      SK.perk.bullet = 1;
      applySkills();
      r.dodgeCd = stat("dodgeCd", MOVE.dodgeCd) > 1.3;
      place(5, 5, 0);
      SLOWMO.t = 0;
      P.ifr = 0.3;
      const hp0 = S.hp;
      bolt();
      sim(0.1);
      r.noSlow = SLOWMO.t <= 0 && S.hp === hp0;
      // Slide shot: a slide no longer lowers the gun or spreads your rounds
      const slideSpread = () => {
        place(5, 5, 0);
        P.vx = 4;
        P.slide = 0.6;
        sim(0.15);
        return { sp: P.sp, low: P.low };
      };
      const plain = slideSpread();
      SK.perk.slide = SK.perk.slideshot = 1;
      applySkills();
      const shot = slideSpread();
      r.slideShot = shot.sp < plain.sp * 0.5 && shot.low < 0.35 && plain.low > 0.35;
      // Dodge reload: a slide while reloading finishes it
      SK.perk.quickhands = 1;
      applySkills();
      P.rel = 1;
      emit("slide", {});
      r.slideReload = P.rel < 0.05;
      // Wall jump: two wall jumps and an air dodge
      const walls0 = stat("wallJumps", MOVE.wallJumps),
        air0 = stat("airDodges", 1);
      SK.perk.dancer = 1;
      applySkills();
      r.dancer = stat("wallJumps", MOVE.wallJumps) === walls0 + 2 && stat("airDodges", 1) === air0 + 1;
      // Wall grab: jump at the wall pushing into it, hang, slip down after a while, kick off
      SK.perk.wallgrab = 1;
      applySkills();
      place(1.35, 5.5, Math.PI);
      P.jz = 0.35;
      P.jv = 0;
      sim(0.1, () => void (keys.KeyW = true));
      keys.KeyW = false;
      r.hang = !!P.wall && P.wall.kind === "hang";
      // your body (third person) while you hang: its hands on the wall, nothing through it
      TPV = true;
      P.tpd = 1;
      const hc = clipOf();
      r.hangFits = hc.inWall === 0 && hc.gap < 0.04;
      const z0 = P.jz;
      sim(2);
      r.held = !!P.wall && Math.abs(P.jz - z0) < 0.01;
      sim(0.8);
      r.slipped = !!P.wall && P.jz < z0 - 0.08;
      tryJump();
      sim(1 / 60);
      r.kickOff = !P.wall && P.vx > 2;
      r.hangPose = bodyPose(PVOX.armed, 0, false, false, 0, "hang").m === PVOX.armed.hang;
      sim(1.5);
      // Wall run: sprinting along the wall in mid-air runs on it, the view tipped, for a moment
      SK.perk.wallrun = 1;
      applySkills();
      place(3, 9.65, 0); // along the south wall
      P.vx = 3.7;
      P.jz = 0.2;
      P.jv = 1;
      // the body really runs on the wall: stride frames change, the feet stay on the wall's face, nothing goes
      // through the wall, and it tips out from the wall (not into it)
      const strides = new Set(),
        step0 = P.step;
      let runClip = 0,
        runGap = 0;
      sim(0.3, () => {
        keys.ShiftLeft = keys.KeyW = true;
        if (!P.wall) return;
        P.tpd = 1;
        const c = clipOf();
        strides.add(playerBody().m);
        runClip += c.inWall + c.under;
        runGap = Math.max(runGap, c.gap);
      });
      r.wallRun = !!P.wall && P.wall.kind === "wallrun" && Math.abs(P.wallTilt) > 1 && P.jz > 0.1 && P.x > 3.8;
      const rb = playerBody();
      r.runPose = strides.size >= 3 && P.step - step0 > 1 && runClip === 0 && runGap < 0.07 && rb.lean[1] < -0.2;
      r.runDbg = [strides.size, +(P.step - step0).toFixed(2), runClip, runGap, +rb.lean[1].toFixed(2)];
      sim(1, () => void (keys.ShiftLeft = keys.KeyW = true));
      keys.ShiftLeft = keys.KeyW = false;
      r.runEnds = !P.wall;
      sim(1);
      // a dodge throws the body into it: a lunge frame leaning that way, and a leaning body's feet stay on the deck
      place(5, 5, 0);
      P.dodgeT = MOVE.dodgeT;
      P.vy = 5;
      P.tpd = 1;
      const db = playerBody(),
        dc = clipOf();
      r.dodgePose = [PVOX.plain.dodgeR0, PVOX.armed.dodgeR0].includes(db.m) && dc.under === 0 && dc.sink < 0.004; // (at P.a 0, +y is your right)
      P.dodgeT = 0;
      TPV = false;
      sim(0.5);
      // the Slide perk alone gives a short moment of i-frames; Perfect dodge makes it longer
      SK.perk.slide = 1;
      applySkills();
      P.ifr = 0;
      emit("slide", {});
      r.slideOwn = Math.abs(P.ifr - ACRO.slideIfr) < 1e-6;
      // Perfect dodge: a slide gives i-frames; a bolt inside them slows time, a little less for you, and gives a moment
      // of i-frames to hit back in; then a cooldown
      SK.perk.timeslip = 1;
      applySkills();
      place(5, 5, 0);
      P.ifr = 0;
      P.dodgeCd = 1;
      emit("slide", {});
      r.slideIfr = P.ifr > 0.1;
      // the moves chain: a slide readies the dodge, a dodge readies the slide and the wall run
      P.slideCd = 1;
      ACR.ran = true;
      emit("dodge", {});
      r.chain = P.dodgeCd === 0 && P.slideCd === 0 && !ACR.ran;
      bolt();
      sim(0.1);
      r.ifr = P.ifr;
      r.safe = P.ifr > ACRO.slip.safe - 0.2; // the slow's i-frames, less the time gone since: 0.1 s, which runs up to twice as fast for you in the slow
      r.slow = SLOWMO.t > 0 && SLOWMO.src === "focus" && timeScale(0.3) < 0.6 && youTime() > 1.2;
      SLOWMO.t = 0;
      timeScale(0);
      sim(0.05);
      r.selfBack = stat("focusSelf", 0) === 0;
      P.ifr = 0.3;
      bolt();
      sim(0.1);
      r.cooldown = SLOWMO.t <= 0;
      // Reflex: guns come up quicker
      place(5, 5, 0);
      SK.stat.ref = 10;
      applySkills();
      // Reflex makes a dodge's i-frames longer: 0.4 s at 0, about 0.52 s at 10
      r.dodgeIfr = stat("dodgeIfr", MOVE.dodgeIfr) > 0.5 && MOVE.dodgeIfr === 0.4;
      P.gun = 0.35;
      S.armed = true;
      sim(0.1);
      r.swap = stat("swap", 0.33) < 0.2 && P.gun > 0.85;
      resetSkills();
      resetRoom(0);
      return r;
    });
    // ---- stats scale their own tree's moves (content/skills.js STATS): Reflex the dodge and the wall, Body the shield
    // and the ram, Endurance the bandage and the reserve, Nerve the false trail, Focus the room tag
    const scale = await ev(() => {
      const read = () => ({
        dodge: stat("dodgeCd", 1),
        run: stat("wallRunLen", 1),
        hang: stat("wallHold", 1),
        shield: stat("shieldHold", 1),
        ram: stat("ramDown", 1),
        patch: stat("patchHeal", 1),
        reserve: stat("reserveCost", 1),
        trace: stat("traceLen", 1),
        tag: stat("tagCd", 1),
      });
      resetSkills();
      const a = read();
      for (const st of STATS) while (learnSkill(st.id));
      const b = read(),
        near = (x, y) => Math.abs(x - y) < 1e-6;
      resetSkills();
      return {
        ok:
          near(b.dodge / a.dodge, 0.4) &&
          near(b.run, 1.5) &&
          near(b.hang, 1.5) &&
          near(b.shield, 1.5) &&
          near(b.ram, 1.5) &&
          near(b.patch, 1.5) &&
          near(b.reserve, 0.5) &&
          near(b.trace, 1.8) &&
          near(b.tag, 0.6),
        a,
        b,
      };
    });
    check(
      "stats scale their moves: dodge cooldown 60% shorter at Reflex 10, wall run, shield, bandage, room tag",
      scale.ok,
      scale,
    );
    check(
      "acrobatics: dodge cooldown and no slow, slide shot, slide reload, wall jumps, wall grab, wall run, perfect dodge, quick swap",
      Object.values(acro).every(Boolean),
      acro,
    );

    // ---- chests (18g): open one by E, take what's in it, store what you carry ----
    const chest = await ev(() => {
      const r = {};
      resetRoom(0);
      place(32, 29.4, Math.PI / 2);
      sim(0.05);
      r.prompt = $("prompt").textContent.includes("Supply chest");
      promptCB && promptCB();
      r.open = MENUO && SUIT_TAB === CHEST_TAB && $("menu").textContent.includes("Charge packs");
      const res0 = S.res,
        st0 = S.stims;
      SUIT_TABS[CHEST_TAB].all();
      renderSuit();
      r.took = S.res === res0 + 24 && S.stims === st0 + 1 && !levelChests()[1].length && $("menu").textContent.includes("Empty");
      SUIT_SEL[CHEST_TAB] = "y:stim";
      SUIT_TABS[CHEST_TAB].move();
      r.stored = S.stims === 0 && levelChests()[1].some(x => x.k === "stim" && x.n === st0 + 1);
      closeSuit();
      resetRoom(0);
      r.kept = levelChests()[1].length === 1; // a reset of the room leaves the chest as it was
      r.saved = JSON.parse(JSON.stringify(saveData())).parts.chests[LEVEL.id][1][0].n === st0 + 1;
      return r;
    });
    check(
      "chests: E opens one, take everything, store a stim, it stays through a reset and saves",
      Object.values(chest).every(Boolean),
      chest,
    );

    // ---- disguises (13m): take a uniform, hide a body, get questioned, get seen through ----
    const dz = await ev(() => {
      const r = {},
        byName = n => ENEMIES.find(e => e.name === n),
        hold = (e, x, y, fa) =>
          Object.assign(e, { x, y, hx: x, hy: y, fa, fa0: fa, duties: null, pat: null, task: null, path: null });
      resetRoom(2); // Vel, Rook, Sable
      const vel = byName("Vel"),
        rook = byName("Rook"),
        sable = byName("Sable");
      hold(rook, 26, 3, Math.PI);
      hold(sable, 27, 14, -2.4);
      hold(vel, 15, 6, Math.PI);
      place(16, 6, Math.PI);
      takedown(vel);
      sim(0.6);
      place(vel.x + 0.8, vel.y, Math.PI);
      sim(0.05);
      // E by the body searches it: the Search screen lists its uniform and cells; taking them empties the body
      r.searchPrompt = $("prompt").textContent.includes("Search the body");
      promptCB && promptCB();
      r.search = MENUO && SUIT_TAB === SEARCH_TAB && $("menu").textContent.includes("Vel's uniform");
      const res0 = S.res;
      SUIT_TABS[SEARCH_TAB].all();
      renderSuit();
      r.took = vel.stripped && !bodyItems(vel).length && S.res === res0 + BODY_LOOT.cells && !P.disguise;
      r.empty = $("menu").textContent.includes("Nothing left");
      closeSuit();
      // the uniform waits in Apparel: wearing it from there is the disguise
      const uni = itemCat("outfit")
        .items()
        .find(x => x.id === "uni:Vel");
      uni.acts[0][1]();
      r.uniform = !!P.disguise && myLook().visor === EO.visor;
      // hide the body: drag it to the cargo bin in the corner
      P.drag = vel;
      place(14.9, 1.9, 0);
      vel.x = 15.5;
      vel.y = 1.9;
      sim(0.1);
      r.prompt = $("prompt").textContent.includes("Hide the body");
      promptCB && promptCB();
      r.hidden = vel.hidden && !P.drag;
      // in the uniform: walking past Rook at 6 cells in plain view, in light, doesn't give you away
      place(20, 3, 0);
      sim(3, () => (P.vis = 1));
      r.past = +rook.sus.toFixed(2);
      r.passed = !rook.aggro && rook.sus < 0.3;
      // hanging about in his face: he walks up and asks, and the talk opens
      place(24.6, 3, 0);
      sim(8, () => (P.vis = 1) && !TALK.p);
      r.asked = TALK.p === rook && !rook.aggro;
      const rnd = Math.random;
      Math.random = () => 0.01; // the bluff works
      talkPick(0);
      r.pass = TALK.node === "pass" && rook.cleared > TIME && !rook.aggro;
      endTalk();
      sim(0.1);
      // a second time, the bluff fails: he sees through it and the fight is on
      rook.cleared = 0;
      rook.sus = 0;
      disguiseAsk(rook);
      sim(2, () => !TALK.p);
      Math.random = () => 0.99;
      talkPick(0);
      talkPick(0);
      Math.random = rnd;
      r.blown = rook.aggro && P.disguise.blown && !TALK.p;
      // your own clothes from Apparel take the uniform off
      wearGear(GEAR_ST.worn.outfit);
      r.off = !P.disguise && itemCat("outfit").items()[0].acts[0][0] === "Wear it";
      // without a uniform, the same spot in his face is spotted at once
      resetRoom(2);
      hold(byName("Rook"), 26, 3, Math.PI);
      place(24.6, 3, 0);
      sim(1.5, () => (P.vis = 1));
      r.plain = byName("Rook").aggro;
      r.reset = !P.disguise;
      return r;
    });
    check(
      "looting: E searches a body, take its cells and uniform (gone from the body), wear it from Apparel, hide the body",
      dz.searchPrompt && dz.search && dz.took && dz.empty && dz.uniform && dz.prompt && dz.hidden,
      dz,
    );
    check(
      "disguise: walk past unseen, linger and get questioned, a bluff can pass or blow it",
      dz.passed && dz.asked && dz.pass && dz.blown && dz.off && dz.plain && dz.reset,
      dz,
    );
    // ---- the long alert (13n): a body found alerts the finder's net only, they carry it off, stand down a day later ----
    const na = await ev(() => {
      const r = {},
        byName = n => ENEMIES.find(e => e.name === n);
      resetRoom(4); // the whole deck: hall and yard nets
      const vel = byName("Vel"),
        rook = byName("Rook");
      Object.assign(vel, { dead: true, hp: 0, dieT: 1, x: 22, y: 8 });
      Object.assign(rook, { x: 22, y: 5.5, fa: Math.PI / 2, duties: null, hx: 22, hy: 5.5, fa0: Math.PI / 2, task: null });
      place(3, 3, 0);
      sim(1);
      r.found = !!NETS.hall && !NETS.yard;
      r.hallDrawn = ENEMIES.filter(e => e.net === "hall" && !e.dead).every(e => e.drawn && aimsGun(e));
      r.yardCalm = ENEMIES.filter(e => e.net === "yard").every(e => !e.drawn);
      sim(45, () => (S.hp = S.maxHp));
      r.collected = vel.hidden && vel.collected;
      r.stillOn = !!NETS.hall && NETS.hall.clearAt > CLOCK.m;
      r.hud = $("stealth").textContent.includes("HALL NET ON ALERT");
      CLOCK.m += 24 * 60;
      sim(0.1);
      r.down = !NETS.hall && !rook.drawn;
      r.clock = /DAY \d+ · \d\d:\d\d/.test(clockText());
      resetRoom(SETUP_START);
      return r;
    });
    check(
      "a found body puts the finder's net on a long alert: guns out, the body carried off, stand down after a day",
      na.found && na.hallDrawn && na.yardCalm && na.collected && na.stillOn && na.down && na.clock,
      na,
    );
    // ---- tempers and rank (13o): roles from temper, a rabble shouts, a drilled squad takes orders ----
    const tp = await ev(() => {
      const r = {};
      resetRoom(6); // scavengers
      place(3, 7.5, 0);
      goHostile("test", [20, 8]);
      ROLE_CLOCK = 0;
      roleTick(0.1);
      r.scav = ENEMIES.map(e => e.temper + ":" + e.role);
      r.rabble = squadShooters() > AI.shooters && rankAim(ENEMIES[1]) < 0.9;
      resetRoom(7); // elite
      place(3, 7.5, 0);
      goHostile("test", [20, 8]);
      ROLE_CLOCK = 0;
      roleTick(0.1);
      const lead = ENEMIES.find(e => e.name === "Captain Oru");
      r.elite = ENEMIES.map(e => e.temper + ":" + e.role);
      r.orders = lead.bark;
      r.drilled = squadShooters() === AI.shooters && rankAim(lead) > 1.05;
      resetRoom(SETUP_START);
      return r;
    });
    check(
      "tempers pick roles; a rabble all fire, badly; a drilled squad's leader gives orders",
      tp.scav.every(s => !s.startsWith("reckless") || s.endsWith("push")) &&
        tp.scav.some(s => s === "timid:hang") &&
        tp.rabble &&
        tp.elite.includes("tactical:flank") &&
        /, (flank|cover|push|hold)/.test(tp.orders || "") &&
        tp.drilled,
      tp,
    );
    // ---- AI fixes: a drilled squad answers orders with the alarm up, hunting starts where you were lost, thick smoke
    // hides you from guards already after you (not from a thermal sight), and a guard fighting you skips the roll call ----
    const af = await ev(() => {
      const r = {};
      // whether the squad's jobs change at the first roll call is luck (a squad that keeps its jobs gives no orders to answer): try up
      // to six different rolls; some roll must show the order and the answer
      for (let k = 0; k < 6 && !r.copy; k++) {
        if (window.__seed) __seed(100 + k);
        resetRoom(7); // elite
        place(3, 7.5, 0);
        goHostile("test", [20, 8]);
        ROLE_CLOCK = 0;
        roleTick(0.1);
        sim(6, () => {
          place(3, 7.5, 0);
          r.copy = r.copy || ENEMIES.some(e => e.bark === "Copy.");
          return !r.copy;
        });
      }
      resetRoom(SETUP_START);
      goHostile("test", [10, 6]);
      const e = ENEMIES[0],
        CH = EYE;
      GROUND.on = false;
      Object.assign(e, { st: "chase", chaseTo: [e.x, e.y], tx: e.x + 4, ty: e.y, lost: 3, job: null });
      fightTick(e, 9, false, 1 / 60, CH);
      r.hunt = e.st === "hunt" && e.tx == null;
      // you in plain view, then a thick cloud between you
      place(e.x + 4, e.y, Math.PI);
      [P.ex, P.ey] = [P.x, P.y];
      e.fa = 0;
      e.thermal = false;
      r.seen = aiSees(e, 4, CH);
      for (let x = 1.2; x < 2.9; x += 0.25) for (let y = -0.5; y <= 0.5; y += 0.25) hazeAdd(e.x + x, e.y + y, 3); // a smoke bomb's cloud
      r.smoke = !aiSees(e, 4, CH);
      e.thermal = true;
      r.thermal = aiSees(e, 4, CH);
      resetRoom(SETUP_START);
      return r;
    });
    check(
      "AI: squad orders answered in an alarm, hunt starts where you were lost, smoke hides you in a fight (not from thermal)",
      af.copy && af.hunt && af.seen && af.smoke && af.thermal,
      af,
    );
    // ---- sem's calls on the AI: the alarm is rough and wears off, roll call by net, a shield makes them hold fire, and
    // a bribe in power cells costs more for rank and a bigger team ----
    const sc = await ev(() => {
      const r = {};
      resetRoom(SETUP_START);
      place(4.5, 5.5, 0);
      goHostile("test", [30, 25]); // called in far from you
      r.rough = ENEMIES.filter(e => Math.hypot(e.lk[0] - 30, e.lk[1] - 25) > 0.3).length >= ENEMIES.length - 2;
      sim(ALARM.calm + 3, () => (INF.vanishT = 99)); // nobody sees you all that time
      r.calm = !HOSTILE && ENEMIES.every(e => e.dead || (!e.aggro && e.drawn));
      INF.vanishT = 0;
      resetRoom(SETUP_START);
      RADIO.t = 0;
      const nets = new Set();
      sim(10, () =>
        ENEMIES.forEach(e => e.bark && / Clear| here| report| quiet| still| Bored| moving/.test(e.bark) && nets.add(e.net)),
      );
      r.nets = [...nets];
      resetRoom(SETUP_START);
      const [a, b] = ENEMIES;
      Object.assign(a, { x: 10, y: 5.5, temper: "steady", st: "fight" });
      Object.assign(b, { x: 11.5, y: 5.5, shield: true });
      place(12.2, 5.5, Math.PI);
      let held = 0;
      for (let i = 0; i < 40; i++) held += holdFire(a, 12.2, 5.5, 0.1) ? 1 : 0;
      r.held = held; // about 2.5 s of 4 s
      b.shield = false;
      const t = { rank: 0.2, net: "solo" },
        big = { rank: 0.9, heavy: true, net: "hall" };
      r.cost = [bribeCost(t), bribeCost(big)];
      resetRoom(SETUP_START);
      return r;
    });
    check(
      "alarm: rough guess, stands down when unseen; roll call one net; shield holds fire a while; bribe scales",
      sc.rough && sc.calm && sc.nets.length === 1 && sc.held > 15 && sc.held < 35 && sc.cost[1] > sc.cost[0] * 2,
      sc,
    );
    // ---- hotheads (13o): stand in Grell's face and he swings; Saro draws; the wrong word starts it too ----
    const hh = await ev(() => {
      const r = {};
      resetRoom(0);
      const grell = PEOPLE.find(p => p.id === "grell"),
        saro = PEOPLE.find(p => p.id === "saro");
      place(grell.x - 0.9, grell.y, 0);
      const hp0 = S.hp;
      sim(7, () => place(grell.x - 0.9, grell.y, 0));
      r.brawl = grell.state === "brawl" || S.hp < hp0;
      r.hit = S.hp < hp0;
      r.dace = !PEOPLE.find(p => p.id === "dace").enemy; // a fistfight doesn't turn the warden on you
      S.hp = S.maxHp;
      // beat him down and he gives up
      grell.hp = 40;
      sim(0.2);
      r.gaveUp = grell.state === "calm";
      // the wrong word to Saro, who carries a gun
      place(saro.x + 1.2, saro.y, Math.PI);
      startTalk(saro);
      const i = TALK.opts.findIndex(o => o[0].startsWith("What's your problem"));
      talkPick(i);
      talkPick(1);
      r.saro = !!saro.enemy && !TALK.p;
      resetRoom(SETUP_START);
      return r;
    });
    check(
      "hotheads: too close and Grell swings, Saro draws at the wrong word",
      hh.brawl && hh.hit && hh.dace && hh.gaveUp && hh.saro,
      hh,
    );
    // ---- ship wings (13o): each cutter gets a job by temper, and a distance to keep with it (17v) ----
    const wing = await ev(() => {
      const foes = [
        { temper: "reckless", rank: 0.3 },
        { temper: "steady", rank: 0.5 },
        { temper: "timid", rank: 0.8 },
      ];
      wingRoles(foes);
      return { roles: foes.map(e => e.srole), off: WING.hold.push < WING.hold.hang };
    });
    check("ship wings: push, flank and stand off by temper", wing.roles.join() === "push,flank,hang" && wing.off, wing);

    // ---- mumble speech (02c): a sound per vowel group, punctuation sets the tune, the line types out in step ----
    const mum = await ev(() => {
      const V = voiceFor({ voice: "mid", name: "test" }),
        ask = mumblePlan("Are you lost?", V),
        say = mumblePlan("Are you lost.", V),
        corp = voiceFor({ name: "Vel", temper: "steady" }, "mid", true),
        quay = PEOPLE.find(p => p.id === "quay") || { role: "vendor", name: "Quay" };
      // a crowd: only two are heard at once, chatter further off is silent, and talking to someone hushes the rest
      VOICE_CAP.on = [];
      const near = i => ({ x: P.x + 1 + i, y: P.y, name: "c" + i }),
        heard = [0, 1, 2].map(i => !!liveVoice(near(i), "Anyone seen the shift lead?", V, 1)),
        far = !!liveVoice({ x: P.x + 11, y: P.y, name: "far" }, "Quiet night.", V, 0);
      startTalk(quay);
      const hushed = VOICE_CAP.on.length === 1 && VOICE_CAP.on[0].prio === 2,
        unsaid = () => ($("dlgText").querySelector("i") || { textContent: "" }).textContent.length,
        typed0 = $("dlgText").textContent.length - unsaid();
      talkSkip();
      const full = $("dlgText").textContent.length - unsaid();
      endTalk();
      return {
        syl: mumblePlan("Hold it there", V).syl.length,
        rises: ask.syl.at(-1).f1 > ask.syl.at(-1).f0 && say.syl.at(-1).f1 < say.syl.at(-1).f0,
        comma: mumblePlan("Hold, it", V).len > mumblePlan("Hold it", V).len,
        same: JSON.stringify(mumblePlan("Hold it", V).syl) === JSON.stringify(mumblePlan("Hold it", V).syl),
        corp: corp.accent === "corp" && !!corp.helm,
        market: voiceFor(quay).accent,
        typed0,
        full,
        heard: heard.join(),
        far,
        hushed,
      };
    });
    check(
      "mumble speech: one sound per syllable, questions rise, commas pause, lines repeat, accents, typewriter, two voices at most",
      mum.syl === 3 &&
        mum.rises &&
        mum.comma &&
        mum.same &&
        mum.corp &&
        mum.market === "market" &&
        mum.typed0 < 3 &&
        mum.full > 10 &&
        mum.heard === "true,true,false" &&
        !mum.far &&
        mum.hushed,
      mum,
    );

    // ---- suit menu polish: armour as one rating on the wheel, models turn only with the right stick ----
    const mp = await ev(() => {
      openSuit(-1);
      const hub = $("menu").textContent.includes("Armor rating") && !$("menu").querySelector(".hBar b.ap");
      openSuit(1);
      previewLoop(1000);
      const a0 = PREV_A;
      previewLoop(1500);
      const still = PREV_A === a0;
      PAD.rx = 1;
      previewLoop(1600);
      const turned = PREV_A > a0;
      PAD.rx = 0;
      closeSuit();
      return { hub, still, turned };
    });
    check(
      "suit menu: armor rating number on the wheel; models stay still until the right stick turns them",
      mp.hub && mp.still && mp.turned,
      mp,
    );

    const sv = await ev(() => {
      // the wheel has no groups: Q and E there do nothing (they used to throw)
      openSuit();
      let wheel = true;
      try {
        suitKey({ code: "KeyE" });
        suitKey({ code: "KeyQ" });
      } catch (e) {
        wheel = false;
      }
      closeSuit();
      // a save made in your runner's cabin loads you back into the cabin, not onto another deck at its spot
      startFlight();
      SH.vx = SH.vy = SH.vz = 0;
      standUp();
      const cx = P.x,
        cy = P.y;
      saveGame();
      sitDown();
      endFlight();
      useLevel("training");
      resetRoom(0);
      loadGame();
      const cabin = LEVEL.id === "runner" && Math.abs(P.x - cx) < 0.01 && Math.abs(P.y - cy) < 0.01 && CB.from === "training";
      sitDown();
      endFlight();
      useLevel("training");
      resetRoom(0);
      // a chest first emptied after the save is full again when the save loads; quest flags from after it are gone
      delete CHESTS[LEVEL.id];
      saveGame();
      const had = levelChests()[1].length;
      levelChests()[1].length = 0;
      QF.later = 1;
      loadGame();
      const chest = had > 0 && levelChests()[1].length === had && !QF.later;
      // changing the detail keeps where you are in its own slot, not over your save
      const mine = localStorage.getItem(SAVE_KEY);
      P.x += 0.5;
      localStorage.setItem("drift.resume", JSON.stringify(saveData()));
      const own = localStorage.getItem(SAVE_KEY) === mine;
      localStorage.removeItem("drift.resume");
      return { wheel, cabin, chest, had, own };
    });
    check(
      "saving: the wheel's Q/E, a save in the cabin loads in the cabin, chests and quests as saved, detail keeps your save",
      sv.wheel && sv.cabin && sv.chest && sv.own,
      sv,
    );

    const gc = await ev(() => {
      // your footlocker holds every gun you don't carry: take one and it's your main gun, the old one goes back
      useLevel("training");
      resetRoom(0);
      const fl = LEVEL.chests.findIndex(c => c.guns),
        was = mainGunType();
      openChest(fl);
      const listed = chestSides()
          .c.filter(x => x.gun)
          .map(x => x.gun),
        pick = listed.find(t => t !== "pistol" && t !== "smg") || listed[0];
      chestMove("c:gun:" + pick);
      const now = mainGunType() === pick && gunKind() === pick && S.mag === MAGN(),
        back = chestSides().c.some(x => x.gun === was) && !chestSides().c.some(x => x.gun === pick);
      closeSuit();
      saveGame();
      WMAIN.t = null;
      wearWeapon();
      loadGame();
      const kept = mainGunType() === pick;
      // the old armoury is gone; Start over gives your build's gun back and mends your runner
      SHIP_ST.spots.push({ v: [0, 0, 0], dmg: 10 });
      startOver();
      const fresh = mainGunType() === (BUILDS[BUILD].gun || "pistol") && !SHIP_ST.spots.length;
      // a reset while flying brings you and your runner home: in the dock, the fight over
      startFlight();
      resetRoom();
      const home = MODE === "walk" && !SF.foes.length && !SF.on;
      return {
        types: listed.length,
        now,
        back,
        kept,
        fresh,
        home,
        armoury: !document.getElementById("armoury") && typeof openArmoury === "undefined",
      };
    });
    check(
      "gun chest: every gun in your footlocker, take one as your main gun, saved; no armoury; Start over and resets bring the runner home",
      gc.types && gc.now && gc.back && gc.kept && gc.fresh && gc.home && gc.armoury,
      gc,
    );

    const ms = await ev(() => {
      resetRoom(2);
      place(15, 8, 0);
      const t0 = performance.now();
      for (let i = 0; i < 30; i++) {
        updWalk(1 / 60);
        renderWalk();
        present();
      }
      return (performance.now() - t0) / 30;
    });
    check("frame time", ms < 30, { msPerFrame: +ms.toFixed(1) });
    // the ambush flight starts at the helm inside her with its own small hull, and the raiders' bolts cost more of it (js/18z-ambush.js)
    const ambf = await ev(() => {
      resetRoom(0);
      ambFlight();
      const r = { view: SH.view, hull: shipHull(), max: shipMax(), norm: SHIP.max, plates: shipPlates() };
      shipHit(null, SHIP.hitDmg);
      r.lost = r.hull - shipHull();
      endFlight();
      resetRoom(0);
      r.after = shipMax();
      return r;
    });
    check(
      "ambush flight: from the helm inside her, hull 50 in 5 plates, a bolt takes one, other fights keep their hull",
      ambf.view === "cockpit" &&
        ambf.max === 50 &&
        ambf.hull === 50 &&
        ambf.plates === 5 &&
        ambf.lost === 10 &&
        ambf.after === ambf.norm,
      ambf,
    );
    // the boarding, played round you (js/18zd-taken.js, content/life/ambush.js): one shot into your bridge; you go down with your seat, belted,
    // he goes over the rail and down the hold; from the rail you see them come and take him. The scene starts anew for each way through it
    await ev(() => {
      // a fresh boarding with its clock. step(s), until(test, at most s), to(scene second), the prompt now, E
      window.boarding = free => {
        for (const k in keys) keys[k] = false;
        endFlight();
        resetRoom(0);
        ambBlast();
        const L = lifeOf("ambush-blast"),
          b = {
            L,
            B: AMBUSH_DATA.blast,
            step: sec => {
              for (let i = 0; i < Math.round(sec * 60); i++) {
                TIME += 1 / 60;
                FDT = 1 / 60;
                MODES.walk.upd(1 / 60);
                mdx = mdy = 0;
              }
            },
            until: (f, max) => {
              for (let i = 0; i < max * 60 && !f(); i++) b.step(1 / 60);
              return !!f();
            },
            // (whoever stepped in before that second has done so)
            to: t => ((L.t = t), (AMBU.raid.jolts = b.B.jolts.filter(j => j[0] < t).length), b.step(0.05)),
            phase: () => (AMBU.hold ? AMBU.hold.phase : ""),
            ask: () => (b.step(1 / 60), promptCB && $("prompt").style.display !== "none" ? $("prompt").textContent.slice(2) : ""),
            use: () => (b.ask() ? (promptCB(), true) : false),
          };
        if (free) b.until(() => (b.use(), !AMBU.hold), 9);
        return b;
      };
      // someone who plays the four who stay, from the moment he has been carried out: "hidden" waits behind the plate and takes whoever comes
      // up from behind, "dark" puts the hold's lamps out first, "gun" shoots from the rail with your sidearm, "bare" is "hidden" and never fires
      window.raidBot = (way, max) => {
        ambushTry("ship");
        const r = { way, downs: 0, took: 0, shot: 0 },
          live = () => ENEMIES.filter(e => !e.dead),
          dist = e => Math.hypot(e.x - P.x, e.y - P.y),
          face = e => (P.a = Math.atan2(e.y - P.y, e.x - P.x)),
          use = n => CUR.things.find(t => t.n === n && !(t.off && t.off())).f(),
          kill = d => (d.how === "takedown" ? r.took++ : r.shot++),
          nook = [23.1, 6];
        let mark = null,
          gun = way === "gun",
          dark = way !== "dark",
          still = {},
          held = null,
          hurt = false,
          left = 0,
          stowed = new Set(),
          down = false,
          path = null,
          at = 0;
        // walk there; in and out of the place behind the plate by its gap
        const walk = (x, y, near = 0.15) => {
          const inside = P.x > 22.6 && P.y < 6.4,
            to = x > 22.6 && y < 6.4;
          if (inside && !to) [x, y, near] = [22.45, 5.72, 0.02];
          else if (P.x > 22.1 && P.y < 6.02 && !to && !inside) [x, y, near] = [22.05, 6.2, 0.02];
          else if (to && P.x < 22.3) [x, y, near] = P.y <= 5.8 ? [22.8, 5.72, 0.02] : Math.hypot(P.x - 22.1, P.y - 6) < 0.2 ? [22.2, 5.72, 0.02] : [22.1, 5.95, 0.02]; // prettier-ignore
          const d = Math.hypot(x - P.x, y - P.y);
          if (d < near) return true;
          if (TIME > at) [path, at] = [navPath(P.x, P.y, x, y), TIME + 0.4];
          const q = (d > 0.8 && !(P.x > 22 && P.y < 6.3) && (path || []).find(p => Math.hypot(p[0] - P.x, p[1] - P.y) > 0.3)) || [
            x,
            y,
          ];
          P.a = Math.atan2(q[1] - P.y, q[0] - P.x);
          keys.KeyW = true;
          return false;
        };
        const act = () => {
          if (P.down > 0) return void (down || r.downs++, (down = true));
          down = false;
          for (const k of ["KeyW", "KeyQ", "KeyJ", "KeyR"]) keys[k] = false;
          P.crT = true;
          const near = live().sort((a, b) => dist(a) - dist(b))[0],
            td = takedownTarget();
          if (held && td) return void (face(td), (keys.KeyQ = true));
          held = null;
          if (gun) {
            if (!KIT.gun && !KIT.second) return void (walk(21.7, 6.25) && use("Footlocker"));
            if (live().length === 1 && !near.aggro && near.x < 21 && ++left > 600)
              return void (P.x > 21 && P.y < 7 ? walk(21.6, 7.35, 0.3) : walk(near.x, near.y, 0.9) && (face(near), melee())); // (the last keeps below)
            const e =
              near &&
              live()
                .sort((a, b) => dist(a) - dist(b))
                .find(q => los(P.x, P.y, q.x, q.y));
            hurt = S.hp < (hurt ? 75 : 50); // hit twice: down behind the plate until you have your breath back
            if (hurt || !e || P.rel > 0 || S.mag < 1) {
              keys.KeyR = S.mag < 1;
              if (!hurt || !e || dist(e) > 1.5) return void (hurt ? walk(...nook) : walk(21.75, 6.3));
            }
            P.crT = false;
            const z = riseAt(P.x, P.y) + EYE - 0.2 * P.cr - riseAt(e.x, e.y) - 0.5,
              a = angDiff(P.a, Math.atan2(e.y - P.y, e.x - P.x));
            P.a += a * 0.3;
            P.pitch += ((-z / dist(e)) * (FV / RS) - P.pitch) * 0.3;
            if (Math.abs(a) < 0.04) ((keys.KeyJ = (TIME * 4) % 1 < 0.5), P.cd <= 0 && renderWalk());
            return;
          }
          if (!dark) return void (walk(22, 6.1) && (use("Breaker board"), (dark = true)));
          // somebody up here who has not seen you: once he has stood a while, round behind him
          const c = live().find(e => e.x > 20.9 && !e.aggro);
          if (c) {
            if (still.e !== c || Math.hypot(c.x - still.x, c.y - still.y) > 0.1) still = { e: c, x: c.x, y: c.y, t: TIME };
            if (TIME - still.t < 3 && mark !== c) return void walk(...nook);
            mark = c;
            const ahead = (P.x - c.x) * Math.cos(c.fa) + (P.y - c.y) * Math.sin(c.fa);
            if (ahead < -0.2 * dist(c) || walk(c.x - Math.cos(c.fa) * 0.75, c.y - Math.sin(c.fa) * 0.75, 0.2)) {
              walk(c.x, c.y, 0.5);
              if (dist(c) < 1.15) (face(c), takedownTarget() && (held = c));
            }
            return;
          }
          if (HOSTILE || live().some(e => e.aggro)) {
            if (near && dist(near) < 1.5) return void (face(near), melee());
            if (way !== "bare" && (KIT.gun || KIT.second)) gun = true;
          }
          const lies = ENEMIES.find(e => e.dead && e.x > 20.6 && !stowed.has(e));
          if (lies && dist(lies) < 1.6)
            for (const i of bodyItems(lies).map(q => q.id)) if (i === "sidegun" || i === "cells") takeFromBody(lies, i);
          if (P.drag) {
            if (walk(...nook) || TIME > at + 9) (stowed.add(P.drag), (P.drag = null)); // hauled out of sight
            return;
          }
          if (lies && !HOSTILE && walk(lies.x, lies.y, 0.6)) (face(lies), (P.drag = dragTarget()) || stowed.add(lies));
          else if (!lies || HOSTILE) walk(...nook);
        };
        const stop = on("kill", kill);
        r.t = 0;
        for (; r.t < max * 60 && !AMBU.cleared; r.t++) {
          TIME += 1 / 60;
          FDT = 1 / 60;
          act();
          MODES.walk.upd(1 / 60);
          mdx = mdy = 0;
        }
        stop();
        for (const k of ["KeyW", "KeyQ", "KeyJ", "KeyR"]) keys[k] = false;
        r.t = Math.round(r.t / 60);
        r.clear = AMBU.cleared && AMBU.stage === 3 && live().length === 0;
        return r;
      };
    });
    const thrown = await ev(() => {
      const b = boarding(),
        { B, L } = b,
        [bx, by, bz] = B.belt.at,
        r = {};
      r.start =
        LEVEL.id === "runner-boarded" && b.phase() === "belted" && !ENEMIES.length && BIG.crew.list.length === B.deck.length;
      let far = 0,
        low = 9;
      P.a += 0.4; // (your own look goes with it)
      b.until(() => {
        far = Math.max(far, Math.hypot(P.x - 22.75, P.y - 6.5));
        low = Math.min(low, EYE - 0.2 * P.cr + P.jz);
        return L.t > 1.5;
      }, 4);
      r.stays = far < 0.6 && low > 0.25 && low < 0.45; // you go down with the seat, never off the bridge nor through its floor
      r.lies = Math.hypot(P.x - bx, P.y - by) < 0.03 && Math.abs(EYE - 0.2 * P.cr + P.jz - bz) < 0.04 && P.held;
      const m = [0.3, 0.6, 0.9, 2.3].map(t => actorAt(L.sc, "man", t));
      r.him =
        m[0].x > 21 && m[1].x < m[0].x - 1 && m[2].x < m[1].x - 1 && m[3].x < 14.4 && Math.hypot(m[3].x - 11.5, m[3].y - 5.5) < 3; // over the rail, down the hold, near the hatch
      r.quiet = !HOSTILE && !!HS.hold;
      // the belt: your head yours all the time, a pull gives a little, the third is the last
      const a0 = P.a;
      P.a += 3;
      b.step(0.1);
      r.look = Math.abs(angDiff(a0, P.a)) > 0.8 && Math.abs(angDiff(P.a, Math.PI)) <= B.belt.yaw + 0.02;
      b.until(() => b.ask(), 4);
      r.asks = b.ask() === B.belt.a[0];
      const x0 = P.x;
      let pulls = 0;
      r.first = b.use() && ++pulls && (b.step(0.2), !b.ask());
      b.step(B.belt.over);
      r.gives = P.x < x0 - 0.01;
      r.free = b.until(() => (b.use() && pulls++, !AMBU.hold), 8) && pulls === B.belt.tries;
      r.low =
        !P.held && P.cr > 0.8 && P.spin === 0 && P.jz === 0 && !HS.hold && P.x < 22.2 && Math.abs(angDiff(P.a, Math.PI)) < 1;
      return r;
    });
    check(
      "boarded: you go down belted in your seat and stay on your bridge, he goes over the rail and down to the hatch; three pulls and you are out, low at the rail",
      Object.values(thrown).every(Boolean),
      thrown,
    );
    // what you see from the rail: two seize him, one takes the box, he is lifted by two and carried out; the four who stay step in one by one and
    // are the level's guards when he is gone. Low at the rail nobody sees you
    const taken = await ev(() => {
      const b = boarding(true),
        { B, L } = b,
        who = (id, t) => actorAt(L.sc, id, t),
        apart = (p, q) => Math.hypot(p.x - q.x, p.y - q.y),
        r = {};
      r.held = ["c1", "c3"].every(id => apart(who(id, 17), who("man", 17)) < 0.7);
      r.box = apart(who("pkg", 24.5), who("c2", 24.5)) < 0.5;
      r.lifted = [35, 36.5, 38].every(
        t => who("man", t).carried && ["c1", "c3"].every(id => apart(who(id, t), who("man", t)) < 1),
      );
      r.gone = !who("man", 40).vis && who("c1", 39.4).y < 4;
      r.sees = P.watching && P.x - 21 < 1.1; // at the rail, looking down to him
      const seen = [];
      for (const t of [11.5, 14, 20, 39]) (b.to(t), seen.push(ENEMIES.length));
      r.steps = seen.join() === "1,2,3,3";
      r.closer = b.until(() => P.fovK > B.peek.near - 0.2, 4);
      r.unseen = !HOSTILE && ENEMIES.every(e => e.sus < 0.05 && !e.aggro);
      b.to(B.out);
      r.guards = AMBU.stage === 2 && AMBU.raid.out && ENEMIES.length === 4 && stat("takedowns", 1) > 0; // (the belt)
      b.to(L.dur);
      b.step(0.5);
      r.over = !AMBU.raid && !BIG.crew && SOUND_DIM === 1 && P.fovK === 1 && !P.watching;
      return r;
    });
    check(
      "from your rail you see them take him: held by two, the box taken, lifted by two and carried out; four stay, stepping in one by one; nobody sees you",
      Object.values(taken).every(Boolean),
      taken,
    );
    // no clipping in it (ANIMATION.md): bodies against bodies and the room within 4 cm at its still moments
    const clipB = await ev(() => {
      const { L } = boarding(),
        bad = [];
      for (const t of [2.4, 5, 8, 12.5, 14.5, 17, 19, 22, 24.5, 28, 30.8, 34.3, 36, 38])
        for (const c of actClips(L.sc, t)) if (c.deep > 4) bad.push(`${t}: ${c.who}'s ${c.part} into ${c.into} ${c.deep} cm`);
      return { bad };
    });
    check("no clipping: they stoop, kneel, lift and carry without going into each other or the room", !clipB.bad.length, clipB);
    // seen in the middle of it: they are quicker about it and he is carried out all the same. A save in the middle starts from the shot
    const shown = await ev(() => {
      const b = boarding(true),
        r = {};
      b.to(20);
      HOSTILE = true;
      ENEMIES[0].aggro = true;
      b.step(0.1);
      r.quicker = b.L.pace === b.B.hurry;
      S.hp = 1e6; // (they shoot)
      r.goes = b.until(() => AMBU.raid && AMBU.raid.out, 20) && AMBU.stage === 2;
      boarding(true).to(20);
      applySave(saveData());
      r.saved =
        LEVEL.id === "runner-boarded" && b.phase() === "belted" && lifeOf("ambush-blast").state === "run" && !ENEMIES.length;
      return r;
    });
    check(
      "shown yourself: he is carried out all the same, quicker; a save in the middle starts from the shot",
      Object.values(shown).every(Boolean),
      shown,
    );
    // the cues it is built of (18r, 18tb): the shot, boots on the hull, the hatch cut open, dark air and back, and someone who gets up from others'
    // hands is a body of their own again, on every frame
    const cues = await ev(() => {
      const { L } = boarding(),
        sc = L.sc,
        st = sc.stage,
        r = {};
      r.shot = st.blasts.length === 1 && st.blasts[0].t0 < 0.05;
      r.boots = st.boots.length > 4 && st.boots.every((q, i, a) => !i || q.t0 !== a[i - 1].t || q.t !== a[i - 1].t);
      r.lock = st.breaches.length === 1 && DOORS[5 * MW + 11].open < 0.1;
      stageAir(sc, 14);
      const dark = AMB;
      airBack();
      r.air = dark > LEVEL.amb + 0.2 && Math.abs(AMB - LEVEL.amb) < 0.01;
      // getting up out of others' hands, or off their knees: whole at every step of it
      let ups = 0;
      for (const id of ["man", "c1", "c3"])
        for (const { act: q } of sc.actors[id].cues.filter(c => c.act && c.act.ease && !c.act.pose))
          for (const u of [0.01, 0.5, 0.99, 1.2]) {
            const t = q.t0 + q.d * u,
              m = castBody(sc, id, actorAt(sc, id, t), t);
            if (m && isFinite(m.x + m.y)) ups++;
          }
      r.whole = ups >= 8;
      // out of the pose he lay in and into their arms: no jump as they take hold (his hips, from frame to frame)
      let jump = 0;
      const hips = t => {
        const m = castBody(sc, "man", actorAt(sc, "man", t), t),
          p = planPoint(m, [0, 0, 27]);
        return p;
      };
      for (let t = 30.9; t < 34.6; t += 1 / 30) {
        const [p, q] = [hips(t), hips(t + 1 / 30)];
        jump = Math.max(jump, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]));
      }
      r.lift = jump < 0.09;
      r.jump = +jump.toFixed(3) || true;
      return r;
    });
    check(
      "the boarding's cues: the shot, boots overhead, the hatch cut open, the air dark and back, whole again when they get up, no jump in the lift",
      Object.values(cues).every(Boolean),
      cues,
    );
    // what is on your bridge: the footlocker (as the gun's quest ended), the med box, the wrenches, the breakers, the steam; the plate hides you
    // from the head of the stair and from the rail; low at the rail you are not seen from below
    const bridge = await ev(() => {
      const r = {},
        use = n => CUR.things.find(t => t.n === n && !(t.off && t.off())).f(),
        sees = (x, y, a, b) => los(x, y, a, b) && !coverBetween(x, y, a, b, EYE - 0.18),
        was = QS.gun;
      ambushTry("ship");
      sim(0.2);
      Object.assign(P, { x: 23.1, y: 6, ex: 23.1, ey: 6, crT: true, cr: 1 });
      r.hides = [[21.2, 7.3], [21.5, 7.2], [21.5, 6.6], [22.4, 7.2]].every(([x, y]) => !sees(x, y, 23.1, 6)); // prettier-ignore
      Object.assign(P, { x: 21.9, y: 6.6, ex: 21.9, ey: 6.6 });
      r.rail = !los(15, 6.5, 21.9, 6.6);
      Object.assign(P, { x: 21.3, ex: 21.3, cr: 0 });
      r.stands = los(15, 6.5, 21.3, 6.6);
      r.reach = !sameFloor(21.5, 6.5, 20.5, 6.5) && sameFloor(21.5, 7.3, 20.5, 7.5); // no blow through the edge of the deck
      r.way = !!navPath(17.6, 5.7, 21.5, 6.6) && !!navPath(21.5, 6.6, 23.1, 5.8); // up the stair, and behind the plate
      const s0 = S.stims;
      use("Med box");
      use("Tool roll");
      r.takes = S.stims === s0 + 1 && S.decoys >= 2 && !CUR.things.some(t => t.n === "Med box" && !t.off());
      use("Breaker board");
      const L = lifeOf("ambush-blast"),
        q = AMBUSH_DATA.ship.things.find(t => t.id === "breaker"),
        lit = () => stageLamps(L.sc, L.t).filter(l => l.x > q.dark[0] && l.x < q.dark[1]).length;
      r.dark = lit() === 0 && ENEMIES.filter(e => e.inv).length === 1; // and one of them comes to look
      use("Breaker board");
      r.light = lit() > 0;
      Object.assign(ENEMIES[0], { x: 17, y: 7.5 });
      use("Steam valve");
      r.steam = ENEMIES[0].blind > 2 && ENEMIES.filter(e => e.blind > 0).length === 1 && unaware(ENEMIES[0]);
      // the footlocker: the gun you got, or, if you only said you had one, no gun
      for (const [o, gun] of [
        ["buy", true],
        ["stolen", true],
        ["lie", false],
      ]) {
        QS.gun = { out: o };
        ambushTry("ship");
        const n = S.stims;
        S.armed = false;
        use("Footlocker");
        r[o] = AMBU.gun === gun && S.armed === gun && (gun || S.stims === n + 1);
      }
      was ? (QS.gun = was) : delete QS.gun;
      return r;
    });
    check(
      "your bridge: gun or no gun in the footlocker, med box, wrenches, breakers, steam; the plate and the rail hide you, the deck's edge stops a blow",
      Object.values(bridge).every(Boolean),
      bridge,
    );
    // the four who stay, played through three ways and without a gun at all; and left alone, the first foot is on your stair some 40 s after
    const wonBack = await ev(() => {
      const r = {};
      for (const [w, max] of [["hidden", 420], ["dark", 420], ["gun", 420], ["bare", 420]]) r[w] = raidBot(w, max); // prettier-ignore
      return r;
    });
    check(
      "your ship can be won back from hiding, in the dark, with the gun, and without firing a shot",
      ["hidden", "dark", "gun", "bare"].every(w => wonBack[w].clear) &&
        wonBack.hidden.took > 0 &&
        wonBack.gun.shot > 2 &&
        wonBack.bare.shot === 0,
      wonBack,
    );
    const alone = await ev(() => {
      ambushTry("ship");
      const r = {};
      let t = 0;
      const on = () => ENEMIES.some(e => e.x > 17.3 && e.x < 21 && e.y > 7);
      for (; t < 90 && !on(); t += 1 / 60) sim(1 / 60);
      r.stair = t > 32 && t < 55;
      r.t = Math.round(t);
      r.hidden = !HOSTILE;
      for (let i = 0; i < 1200 && !r.up; i++)
        (sim(1 / 60), (r.up = HOSTILE || P.down > 0 || ENEMIES.some(e => e.x > 21 && e.y < 7.3))); // and up here, where you still sit
      // going down: again as he has just been carried out
      ENEMIES[1].dead = true;
      if (hurtYou(500, "shot", ENEMIES[0])) playerDown();
      for (let i = 0; i < 600 && P.down > 0; i++) sim(1 / 60);
      sim(0.1);
      const [x, y] = AMBUSH_DATA.ship.back;
      r.again = AMBU.stage === 2 && !AMBU.raid && live(4) && Math.hypot(P.x - x, P.y - y) < 0.1 && P.cr > 0.5;
      function live(n) {
        return ENEMIES.filter(e => !e.dead).length === n;
      }
      return r;
    });
    check(
      "left alone, they come up your stair after some 40 s; going down, it starts again with him gone",
      Object.values(alone).every(Boolean),
      alone,
    );
    // the staging cue a scene waits with (18v): a gate holds its clock until the game opens it
    const stg = await ev(() => {
      useLevel("berth-four");
      resetRoom(0);
      lifeStart("board-berth");
      const L = lifeOf("board-berth"),
        g = L.gates[0],
        r = {};
      L.t = g.t0 - 0.01;
      for (let i = 0; i < 30; i++) (lifeGate(L, 1 / 60), (L.t += 1 / 60));
      L.t = g.t0 + 5;
      lifeGate(L, 1 / 60);
      r.held = Math.abs(L.t - g.t0) < 1e-9;
      r.opens = lifeGo("board-berth", g.name) && L.gates[0].open;
      return r;
    });
    check("a gate holds a life scene's clock until it is opened", stg.held && stg.opens, stg);
    // the raiders' ship inside (18zb, 18zg, content/life/their-hold.js): it loads, its three goals can be walked to, and each way works
    const ship = await ev(() => {
      const r = {},
        step = (n, f) => {
          for (let i = 0; i < n; i++) {
            ((TIME += 1 / 60), (FDT = 1 / 60), updWalk(1 / 60));
            if (f && f() === false) break;
          }
        },
        // the cells you can walk to from (x, y), over floors no more than a step apart
        flood = (x, y) => {
          const seen = new Set([y * MW + x]),
            q = [[x, y]];
          while (q.length) {
            const [a, b] = q.pop();
            for (const [u, v] of [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ]) {
              const [m, n] = [a + u, b + v],
                k = n * MW + m,
                t = MAP[n][m];
              if (
                seen.has(k) ||
                !(t === "." || (t === "D" && DOORS[k].hold !== 0)) ||
                (CUR.nowalk && CUR.nowalk[k]) ||
                Math.abs(CUR.fh[k] - CUR.fh[b * MW + a]) > MOVE.stepH
              )
                continue;
              seen.add(k);
              q.push([m, n]);
            }
          }
          return (a, b) => seen.has(b * MW + a);
        },
        // walk there with your own feet, by the ways a person can go; true once you are there
        go = (x, y, sec = 40) => {
          for (let i = 0; i < sec * 60; i++) {
            const d = Math.hypot(x - P.x, y - P.y);
            if (d < 0.35) return ((keys.KeyW = false), true);
            if (i % 30 === 0 || !go.path) go.path = navPath(P.x, P.y, x, y);
            const w = (go.path || []).find(q => Math.hypot(q[0] - P.x, q[1] - P.y) > 0.3) || [x, y];
            P.a = Math.atan2(w[1] - P.y, w[0] - P.x);
            keys.KeyW = true;
            step(1);
          }
          keys.KeyW = false;
          return false;
        },
        pick = re => {
          talkSkip();
          const i = TALK.opts.findIndex(o => re.test(o[0]));
          if (i < 0) return false;
          talkPick(i);
          return true;
        },
        talkTo = id => startTalk(personById(id)),
        chat = (scene, id) => {
          const q = lifeSpot(scene, id);
          if (!q) return console.log(scene, id, lifeOf(scene).hidden);
          Object.assign(P, { x: q.x, y: q.y + (id === "oru" ? -0.9 : 0.9), a: id === "oru" ? 1.57 : -1.57 });
          chatStart({ L: lifeOf(scene), id, q: { ...q, fa: 0 } });
        },
        fresh = (at, deeds = {}) => {
          emit("newgame");
          ambushTry(at || "ship-in");
          Object.assign(AMBU.deeds, deeds);
          step(2);
        };
      fresh();
      r.loads = LEVEL.id === "their-ship" && AMBU.stage === 4 && PEOPLE.length === 6 && holdHigh() === 9;
      r.asks = holdStep() === AMBUSH_DATA.quest.steps.look;
      Object.assign(P, { x: 34.5, y: 31, ex: 34.5, ey: 31 });
      step(3); // (down there the bridge is not in the way)
      const can = flood(3, 24);
      Object.assign(P, { x: 3.7, y: 24.5, ex: 3.7, ey: 24.5 });
      r.reach = [[56, 8], [34, 37], [73, 24], [77, 24], [45, 8]].filter(q => !can(...q)); // prettier-ignore
      r.reach = r.reach.length ? !(r.cut = r.reach) : true;
      r.noLeap = !can(35, 40);
      step(60 * 21);
      r.heard = ARK.know.man && ARK.know.box;
      // the man, talked out of there: he walks with you, down to the great door
      fresh("man", { pilot: true });
      talkTo("dov");
      r.leave = pick(/pilot/) && ARK.leave;
      endTalk();
      step(40);
      r.in = go(58.4, 4.4);
      chat("sick-bay", "man");
      pick(/Get up/);
      step(60 * 4);
      r.with = AMBU.got.man && AMBU.deeds.sick === "talk" && !!ARK.mate;
      let far = 0,
        jump = 0,
        was = null;
      const track = () => {
        const m = ARK.mate || P;
        far = Math.max(far, Math.hypot(m.x - P.x, m.y - P.y));
        if (was) jump = Math.max(jump, Math.hypot(m.x - was[0], m.y - was[1]));
        was = [m.x, m.y];
      };
      const upd = on("tick", track);
      r.down = go(60, 24.5, 120) && go(72, 24.5); // (the bridge gives way once you are down)
      upd();
      step(120);
      r.follows = Math.hypot(ARK.mate.x - P.x, ARK.mate.y - P.y) < 3 && far < 12;
      r.noJump = jump < 0.12;
      r.walked = [+far.toFixed(1), +jump.toFixed(3)];
      talkTo("harl");
      r.gate = pick(/pilot/) && ARK.wind;
      endTalk();
      step(60 * 6);
      r.lobby = go(78, 23.6) && ARK.mate && AMBU.stage === 4;
      let out = 0;
      const had = window.breakLoose;
      window.breakLoose = () => out++;
      r.hangar = go(...hangarAt([18.6, 14]).slice(0, 2), 60);
      P.a = -1.57;
      step(5);
      if (promptCB) promptCB();
      r.out = out === 1;
      window.breakLoose = had;
      return r;
    });
    check("their ship: loads high over the hall, all three goals on foot, the man talked free walks with you to the launch", Object.values(ship).every(Boolean), ship); // prettier-ignore
    const ways = await ev(() => {
      const r = {},
        step = n => {
          for (let i = 0; i < n; i++) ((TIME += 1 / 60), (FDT = 1 / 60), updWalk(1 / 60));
        },
        fresh = (at, deeds = {}) => {
          emit("newgame");
          ambushTry(at || "ship-in");
          Object.assign(AMBU.deeds, deeds);
          step(2);
        },
        use = n => {
          const t = CUR.things.find(q => q.n === n && q.x > 0);
          if (t) t.f();
          return !!t;
        },
        put = (x, y, a = 0) => (Object.assign(P, { x, y, ex: x, ey: y, a }), step(3)),
        pick = re => {
          talkSkip();
          const i = TALK.opts.findIndex(o => re.test(o[0]));
          if (i >= 0) talkPick(i);
          return i >= 0;
        },
        oru = () => {
          put(34.6, 34.9, 1);
          const q = lifeSpot("last-lamp", "oru");
          chatStart({ L: lifeOf("last-lamp"), id: "oru", q: { ...q, fa: 0 } });
          return pick(/I need the box/);
        },
        take = () => lifeGo("last-lamp", "take-box");
      // into the sick bay by the duct
      fresh("man");
      r.closet = use("Pump closet");
      put(50.3, 3.5);
      r.duct = use("Duct cover");
      step(70);
      put(53.4, 3.5);
      holdManUp();
      step(250);
      r.byDuct = AMBU.deeds.sick === "duct" && AMBU.got.man;
      put(56.5, 9.4, 1);
      Object.assign(ARK.mate, { x: 56.5, y: 8.4 });
      step(60 * 5);
      r.seen = !!personById("dov").enemy; // they see him leave, and nobody told them
      // by force
      fresh("man");
      for (const id of ["dov", "ila"]) (turnHostile(personById(id), "x"), (personById(id).enemy.dead = true));
      step(5);
      r.forced = use("Sick bay") && DOORS[7 * MW + 56].hold === 1;
      holdManUp();
      r.byForce = AMBU.deeds.sick === "force";
      // the box: trusted with it, against the man, on your word, taken, stolen
      fresh("oru", { pilot: true });
      r.trust = oru() && pick(/Trust me/) && AMBU.deeds.oru === "trust" && ARK.mine;
      take();
      step(3);
      r.hands = AMBU.got.box && HS.hold && HS.hold.name === "parcel" && !S.armed;
      put(34.6, 25.4, -1.57);
      toggleGun();
      step(3);
      r.dropped = !AMBU.got.box && !!ARK.boxAt && PROPS.includes(ARK.prop);
      fresh("oru");
      r.deal = oru() && pick(/Keep the man/) && AMBU.deeds.oru === "deal" && ARK.traded;
      fresh("oru", { shot: 2 });
      r.word = oru() && !TALK.opts.some(o => /Trust me/.test(o[0])) && pick(/launch back/) && AMBU.deeds.promise === true;
      fresh("oru");
      put(34.6, 34.9, 1);
      step(20);
      take();
      step(4);
      r.taken = AMBU.deeds.oru === "force" && !!personById("rill").enemy;
      fresh("oru");
      put(35.9, 41.3, -1.57);
      r.grate = use("Loose grating");
      step(70);
      keys.KeyC = true;
      P.cr = 1;
      put(36.2, 38.9, -1.4);
      take();
      r.stolen = AMBU.deeds.stolen === true && !personById("rill").enemy;
      keys.KeyC = false;
      // kept in a save, and back again
      const kept = JSON.stringify([SAVERS.hold.save(), SAVERS.breaking.save(), SAVERS.ambush.save()]);
      emit("newgame");
      ambushTry("ship-in");
      const [a, b, c] = JSON.parse(kept);
      SAVERS.ambush.load(c);
      SAVERS.hold.load(a);
      SAVERS.breaking.load(b);
      step(3);
      r.kept = ARK.by === "you" && HS.hold && lifeOf("last-lamp").state === "done" && ARK.grate > 0;
      return r;
    });
    check("their ship: the man by the duct or by force, the box by trust, trade, promise, force or theft; it takes both hands; it is saved", Object.values(ways).every(Boolean), ways); // prettier-ignore
    // it comes apart as you come further, and never takes the last way out
    const apart = await ev(() => {
      const r = {},
        step = n => {
          for (let i = 0; i < n; i++) ((TIME += 1 / 60), (FDT = 1 / 60), updWalk(1 / 60));
        },
        way = (a, b, c, d) => {
          const p = navPath(a, b, c, d);
          return !!p && Math.hypot(p[p.length - 1][0] - c, p[p.length - 1][1] - d) < 0.6;
        },
        put = (x, y) => (Object.assign(P, { x, y, ex: x, ey: y }), step(4));
      emit("newgame");
      ambushTry("ship-in");
      step(4);
      r.starts = WRECK.at === 0 && FLICKER.nave(0, 3) === 1;
      // the street through the camp and round the drum: 2 cells wide, nothing standing in it
      const lane = [[8, 24, 28.6, 24], [28.9, 24, 28.9, 18.5], [28.9, 18.5, 40.9, 18.5], [28.9, 24, 28.9, 29.6], [28.9, 29.6, 40.6, 29.6], [41, 18.5, 41, 24], [41, 24, 73, 24]]; // prettier-ignore
      r.street = lane.every(([x0, y0, x1, y1]) => Array.from({ length: 60 }, (_, i) => [x0 + ((x1 - x0) * i) / 59, y0 + ((y1 - y0) * i) / 59]).every(([x, y]) => !PROPS.some(p => Math.abs(p.x - x) < p.hx + 0.9 && Math.abs(p.y - y) < p.hy + 0.9))); // prettier-ignore
      r.camp =
        PROPS.filter(p => /^(cageBed|cageTall|campStall|washRack|bundles)/.test(p.m)).length > 30 &&
        YARD_KIT.navestave({ r: 4, high: 14, k: 0 }).length > 8;
      r.round = !navFree(35, 24) && way(36.6, 37.2, 54.3, 9.7); // (the way on foot knows the drum is there)
      put(60, 10.2);
      holdBridge();
      r.bridge = ARK.high && way(60, 10.2, 63, 37.5);
      const seen = CUR.fhSeen[20 * MW + 62];
      r.under = seen === 0 && CUR.fh[20 * MW + 62] === 9;
      Object.assign(ARK, { traded: true, gone: true });
      put(44.6, 24.5);
      step(60 * 4);
      r.people = PASSER.list.length >= 12 && PASSER.run && PASSER.list.some(o => o.mv) && lifeOf("camp-pack").turned === true; // (they drop it and run)
      let tip = 0;
      for (let i = 0; i < 100; i++) (step(24), (tip = Math.max(tip, Math.abs(P.tip))));
      // the big blows (18zga): each came though nobody looked, the beam hangs, the floor leaned and stands level again; and they stay so in a save
      r.blows =
        ["jet", "lamps", "beamA", "beamB", "tip"].every(k => WRECK.blows[k] === true) &&
        tip > 3 &&
        !P.tip &&
        Math.abs(YARD.pose.beamA) < 0.2;
      r.burns = FLAMES.list.length >= 3 && FLICKER.burning(TIME, 0) > 0.5 && FLICKER.burning(TIME, 9) > 0.1;
      const kept = JSON.parse(JSON.stringify(SAVERS.breaking.save()));
      WRECK.blows = {};
      breakBlowsPut();
      const up = YARD.pose.beamA > 1.5;
      SAVERS.breaking.load(kept);
      r.keeps = up && YARD.pose.beamA === 0 && WRECK.blows.jet === true;
      r.further = WRECK.at >= 4 && FLICKER.nave(0, 3) === 0;
      r.loose = WRECK.fallen.loose === 1 && CUR.fh[9 * MW + 28] === 4.5;
      put(60, 10.2);
      put(62.4, 8.4);
      step(60 * 3);
      r.fell = WRECK.fallen.bridge === 1 && !ARK.high;
      Object.assign(ARK, { gate: 1, wind: true, duct: 1 });
      step(60 * 2);
      r.shut = WRECK.fallen.bulkhead === 1 && DOORS[41 * MW + 60].hold === 0;
      // from everywhere, to the great door and (the leaf down again) by the slot into the lobby
      const from = [[4, 24.5], [20, 9.5], [56.5, 10], [68, 38], [35, 36], [20, 13], [70, 38], [66, 24]]; // prettier-ignore
      r.out = from.every(p => way(...p, 77, 24.5));
      r.slot = way(68, 24, 74.5, 38.5);
      put(68, 24);
      const t = [];
      for (let i = 0; i < 15; i++) {
        const a = performance.now();
        renderWalk();
        t.push(performance.now() - a);
      }
      r.ms = +Math.min(...t).toFixed(1); // (the quickest: the machine may be busy)
      emit("newgame");
      useLevel("training");
      resetRoom(0);
      return r;
    });
    check("their ship comes apart: lamps, gallery, bridge and bulkhead go as you come further, and a way out always stays", Object.values(apart).every(Boolean) && apart.ms < 30, apart); // prettier-ignore
    // the end of the first story (18zh, 18zi): their hangar comes apart round you and you wake adrift, once for each ending: both, man, box, none. Played
    // from the hatch with your own hands (the strap, a hand, the package), drawn all the way, then on through Wen's room to the mouth
    const loose = await ev(() => {
      const r = {},
        T = [],
        said = [],
        sayWas = say;
      let n = 0;
      say = (who, text, o) => (said.push(who), sayWas(who, text, o));
      const step = (sec, f) => {
          for (let i = 0; i < sec * 60 && !(f && f()); i++) {
            ((TIME += 1 / 60), (FDT = 1 / 60), MODES[MODE].upd(1 / 60));
            if (++n % 30) continue;
            const t = performance.now();
            MODES[MODE].draw(1 / 60);
            T.push(performance.now() - t);
          }
          return f ? !!f() : true;
        },
        press = re => {
          if ($("prompt").style.display === "none" || !re.test($("prompt").textContent) || HANDOVER.on) return false;
          promptCB();
          return true;
        },
        put = (x, y, tx, ty) => Object.assign(P, { x, y, vx: 0, vy: 0, a: Math.atan2(ty - y, tx - x) }),
        use = (k, x, y) => {
          const [tx, ty] = AMBUSH_DATA.adrift[k].at;
          put(x, y, tx, ty);
          step(0.1);
          const ok = press(new RegExp(AMBUSH_DATA.adrift[k].a));
          return (step(2.4), ok); // the hand is back down (1.95 s)
        },
        // one ending: who is with you at the hatch, do you get the strap round you, what you hold on to
        run = (key, had, strap, hold) => {
          ambushTry("loose");
          AMBU.deeds = key === "man" ? { shot: 6 } : key === "box" ? { pilot: true } : {};
          AMBU.got = { ...had };
          const h = CUR.things.find(t => t.n === AMBUSH_DATA.loose.hatch.n);
          h.f();
          let free = 0,
            pulls = 0;
          const over = step(62, () => {
            const [px, py] = loosePost(),
              t = LOOSE.t;
            if (LEVEL.id !== "loose") return true;
            if (!P.held) free++;
            if (strap && t > 15 && t < 23.5) {
              put(px - 0.6, py - 0.35, px, py);
              if (LOOSE.tied < 3 && press(/strap/)) pulls++;
            }
            const next = t > 27 && t < 33.4 ? hold.find(k => !LOOSE.held[k]) : null;
            if (next) {
              const m = lifeWhere(lifeOf("loose-man"), "man", lifeOf("loose-man").t),
                to = next === "man" ? [m.x + 0.4, m.y - 0.27] : [LOOSE.box.x, LOOSE.box.y];
              P.a = Math.atan2(to[1] - P.y, to[0] - P.x);
              press(next === "man" ? /hand/ : /package/);
            }
            return false;
          });
          const { man, box } = AMBU.got;
          r[key + "Got"] =
            over &&
            LEVEL.id === "adrift" &&
            man === hold.includes("man") &&
            box === hold.includes("box") &&
            (!strap || pulls === 3);
          r[key + "Free"] = free > 40 * 60; // your feet are your own for all but the throw and the wind
          r[key + "Trace"] = !!AMBU.deeds.lostman === (had.man && !man) && !!AMBU.deeds.lostbox === (had.box && !box);
          step(9);
          r[key + "Up"] = !P.held && !(INTRO.fade > 0) && P.jz < 0.01;
        },
        // and on: the bottle, the door and what you say, the air, the lamp, the mouth
        live = (key, how, answer) => {
          r[key + "Way"] = [
            [13.5, 15.5],
            [22.4, 26.5],
            [50.4, 17.5],
          ].every(([x, y]) => (navPath(P.x, P.y, x, y) || []).length); // on foot, all of it
          if (how === "trust" && !AMBU.deeds.pilot) use("bottle", 22.4, 26.5);
          put(13.5, 15.5, 13.5, 14);
          step(0.1);
          press(/knock/);
          step(1.5); // (said through a shut door: it goes on)
          talkSkip();
          const i = TALK.opts.findIndex(o => answer.test(o[0]));
          r[key + "Choice"] = TALK.opts.length >= 3 && i >= 0;
          talkPick(i);
          talkSkip();
          r[key + "Wen"] = AMBU.deeds.wen === how && !TALK.p && lifeOf("adrift-" + how).state === "run";
          r[key + "Door"] = step(3, () => ADR.door === 1) && DOORS[14 * MW + 13].hold === 1;
          if (!ADR.bottle) use("bottle", 22.4, 26.5);
          put(12.1, 12.2, 11, 12.2);
          r[key + "Air"] = use("valve", 11.9, 12.2) && ADR.air;
          for (let k = 0; k < 4; k++) use("crank", 13.5, 10.9);
          r[key + "Lamp"] = ADR.lamp && adriftLamp(TIME, 10) > 0.8;
          if (AMBU.got.box) r[key + "Box"] = use("box", 14.6, 11) && ADR.box && !PROPS.find(p => p.m === "package").gone;
          step(12);
          const save = JSON.parse(JSON.stringify({ a: SAVERS.ambush.save(), b: SAVERS.adrift.save() }));
          said.length = 0;
          put(50.4, 17.5, 60, 17.5);
          step(16);
          r[key + "End"] =
            AMBU.ended &&
            trackedStep().t === QUESTS.nobody.steps[0][0] &&
            questOf("nobody").at === 1 &&
            questDone(QUEST_LOG.find(q => q.id === "ambush")) &&
            said.includes("Wen") &&
            said.includes("Stranger") === AMBU.got.man;
          return save;
        },
        both = { man: true, box: true };
      run("both", both, true, ["man", "box"]);
      const save = live("both", "trust", /bottle/);
      const lines = [adrEnding()];
      // the save from Wen's room, loaded into a fresh game
      emit("newgame");
      ambGo("adrift");
      SAVERS.ambush.load(save.a);
      SAVERS.adrift.load(save.b);
      step(1);
      r.load =
        AMBU.stage === 7 &&
        !AMBU.ended &&
        ADR.lamp &&
        AMBU.deeds.wen === "trust" &&
        lifeOf("adrift-trust").t > 12 &&
        !P.held &&
        AMBU.got.man &&
        AMBU.got.box;
      emit("newgame");
      run("man", both, false, ["man"]);
      live("man", "force", /open it for you/);
      lines.push(adrEnding());
      emit("newgame");
      run("box", both, false, ["box"]);
      live("box", "trust", /not here to hurt/);
      lines.push(adrEnding());
      emit("newgame");
      run("none", { man: true, box: false }, false, []);
      live("none", "deal", /wind your lamp/);
      lines.push(adrEnding());
      r.lines = new Set(lines).size === 4;
      // a save made while it comes apart starts at the hatch again, with whoever was there
      emit("newgame");
      ambushTry("loose");
      breakLoose();
      AMBU.got.man = false;
      const mid = SAVERS.ambush.save();
      r.again = mid.stage === 6 && mid.got.man;
      say = sayWas;
      emit("newgame");
      T.sort((a, b) => a - b);
      const ms = [T[T.length >> 1], T[Math.floor(T.length * 0.95)]].map(v => +v.toFixed(1));
      useLevel("training");
      resetRoom(0);
      return { r, ms };
    });
    check("their hangar breaks loose and you wake adrift, four endings, three ways with Wen, saved and loaded", Object.values(loose.r).every(Boolean), Object.entries(loose.r).filter(([, v]) => !v).map(([k]) => k)); // prettier-ignore
    // what comes next (18zi): from the torn edge a rope and a light on the nearest hull. Look at them and the quest goes on, with a mark there
    const hook = await ev(() => {
      const r = {},
        step = n => {
          for (let i = 0; i < n; i++) ((TIME += 1 / 60), (FDT = 1 / 60), updWalk(1 / 60));
        };
      ambushTry("adrift");
      Object.assign(P, { held: false, x: 50.5, y: 17, a: 2.5 });
      ADR.up = 0;
      AMBU.deeds.wen = "trust";
      adrSee();
      step(80);
      const log = () => QUEST_LOG.find(q => q.id === "nobody").steps;
      r.first = questOf("nobody").at === 1 && log()[0].where() === null;
      const m = adrHookMark();
      P.a = Math.atan2(m.y - P.y, m.x - P.x);
      renderWalk();
      step(80);
      r.next = questOf("nobody").at === 2 && log()[0].done() && log()[1].where().x > 58;
      const el = $("bark"); // a line over a head keeps off the message at the top
      toast("Some message", 3);
      el.style.display = "block";
      el.textContent = "Some line";
      el.style.left = "50%";
      el.style.top = $("toast").getBoundingClientRect().top / UIK + 20 + "px";
      barkClear(el, $("toast"));
      r.clear = el.getBoundingClientRect().bottom <= $("toast").getBoundingClientRect().top;
      el.style.display = "none";
      emit("newgame");
      useLevel("training");
      resetRoom(0);
      return r;
    });
    check("adrift: a rope and a light on the nearest hull carry the next quest on; a spoken line keeps off a message", Object.values(hook).every(Boolean), hook); // prettier-ignore
    console.log("     the end, a frame drawn: half under " + loose.ms[0] + " ms, 95 of 100 under " + loose.ms[1]);
    check("the end: a frame is drawn in time", loose.ms[0] < 45, loose.ms);
    // no sun: the sky draws no disc and no halo at it; the flight shows the fleet and the Concord far ahead (18r spaceWorld)
    const sky = await ev(() => {
      resetRoom(0);
      ambFlight();
      BTH.on = false; // out in the lane already, seen from behind her
      SH.view = "chase";
      SF.camBlend = null;
      for (let i = 0; i < 30; i++) {
        TIME += 1 / 60;
        FDT = 1 / 60;
        MODES[MODE].upd(1 / 60);
      }
      MODES[MODE].draw(1 / 60);
      const halos = POST.halos,
        sw = spaceWorld(),
        C = concordAt(sw),
        q = evaProj(C.x, C.y, C.z),
        r = {
          noSunName: typeof SUN === "undefined",
          noWarmDisc: !halos.some(h => h.c[0] === 255 && h.c[1] === 236 && h.c[2] === 200),
          hulls: fleetLayout(sw).hulls.length,
          concordInView: !!q && q[0] > 0 && q[0] < W && q[1] > 0 && q[1] < H,
          concordGlow: halos.some(h => Math.abs(h.x - (q ? q[0] : -9)) < 1 && h.r >= 10),
        };
      endFlight();
      resetRoom(0);
      return r;
    });
    check(
      "no sun: the sky draws no disc and no halo at one; the flight shows the fleet's hulls and the Concord far ahead",
      sky.noSunName && sky.noWarmDisc && sky.hulls > 40 && sky.concordInView && sky.concordGlow,
      sky,
    );
    // the way out (17p, 17q, 17n): you sit in your own bridge in the shut hall, wake her, let go of the clamps, fly her out of the
    // great door; the long burn runs on while you get up and walk her deck; at its end the raiders wait until you sit again
    const cast = await ev(() => {
      resetRoom(0);
      AMBU.flying = false; // (the checks before this one flew)
      ambQuest(true);
      ambAboard();
      const r = {},
        text = () => ($("prompt").style.display === "none" ? "" : $("prompt").textContent),
        until = (f, max) => {
          for (let i = 0; i < max * 60 && !f(); i++) {
            TIME += 1 / 60;
            FDT = 1 / 60;
            MODES[MODE].upd(1 / 60);
          }
          return f();
        },
        press = (re, max) => until(() => re.test(text()), max) && (promptCB(), true),
        helm = () => CUR.things.find(t => t.n === AMBUSH_DATA.aboard.helm.n);
      r.hall = LEVEL.id === "runner-launch" && !!CUR.out && berthShut();
      helm().f();
      r.seated = MODE === "ship" && BRG.on && BRG.held && bridgeView() && bridgePower() === 0;
      r.wake = press(/Wake her up/, 2) && until(() => bridgePower() === 1, 3);
      r.held = SH.vx === 0;
      r.clamps = press(/clamps/, 4) && until(() => !BRG.held && BTH.door >= 1, 12);
      keys.KeyW = true;
      r.out = until(() => BTH.st === "out", 30);
      r.behind = until(() => SH.view === "chase", 3); // the view slides out behind her
      r.lane = until(() => /long burn/.test(text()), 20);
      keys.KeyW = false;
      toggleShipView();
      r.burn = press(/long burn/, 1) && LANE.st === "burn" && BRG.held;
      const quiet = !until(() => /Stand up/.test(text()), 1); // (nothing to press while you look ahead)
      r.up = quiet && until(() => ((P.pitch = -40), /Stand up/.test(text())), 1.5) && (promptCB(), MODE === "walk" && !BRG.on);
      P.pitch = 0;
      const s0 = LANE.s;
      until(() => false, 1.5);
      r.runs = LANE.s > s0 + 150;
      r.over = until(() => LANE.st === "done", 45) && LANE.left === 2;
      until(() => false, 6);
      r.waits = !SF.came && Math.hypot(SH.vx, SH.vy) < 5;
      r.mark = trackedStep().where() === AMBUSH_DATA.aboard.helm; // the compass leads back to the helm
      helm().f();
      r.sits = MODE === "ship" && BRG.on && !BRG.held;
      r.come = until(() => SF.came, AMBUSH_DATA.flight.delay + 0.5) && SF.foes.some(e => Math.abs(e.x - SH.x) < 200);
      r.dark = !(+$("cutFade").style.opacity > 0); // no black anywhere
      endFlight();
      ambQuest(false);
      AMBU.stage = 0;
      AMBU.flying = false;
      useLevel("training");
      resetRoom(0);
      return r;
    });
    check(
      "the way out: wake her, let go, out of the great door by hand, the long burn runs while you walk your deck, the raiders wait for you",
      Object.values(cast).every(Boolean),
      cast,
    );
    // the ambush's fight (js/18z-ambush.js, 17s-bighull.js): their big ship lies dark until the burn is over, slides across your way, then
    // hunts you with its eye awake; two raiders come past you and their captain calls; each hit takes a part of her and they break off
    const amb = await ev(() => {
      const r = {},
        F = AMBUSH_DATA.flight,
        go = (sec, f) => {
          for (let i = 0; i < sec * 60; i++) {
            TIME += 1 / 60;
            FDT = 1 / 60;
            MODES[MODE].upd(1 / 60);
            if (f && f() === true) return true;
          }
          return false;
        },
        start = () => {
          AMBU.flying = false;
          ambQuest(true);
          ambAboard();
          ambFlight();
          if (lifeOf("ambush-aboard").state === "run") lifeOf("ambush-aboard").t = lifeOf("ambush-aboard").dur;
          go(0.1);
          BTH.on = BRG.held = false; // out in the lane already, where the burn ends
          SH.x = F.lane.burn.to;
          LANE.st = "burn";
          emit("lane", { st: "lamps" });
        };
      start();
      const at = bigP(),
        far = Math.hypot(at[0] - SH.x, at[1] - SH.y);
      bigTick(1);
      r.waits =
        BIG.on === F.big &&
        BIG.st === "lie" &&
        bigP().every((v, i) => v === at[i]) &&
        Math.abs(far - Math.hypot(F.big.lie.ahead, F.big.lie.side)) < 8;
      LANE.st = "done";
      emit("lane", { st: "done" });
      go(2);
      r.slides = BIG.st === "lie" && Math.hypot(...bigP().map((v, i) => v - at[i])) > 30 && !BIG.lit.eye;
      r.hunts = go(6, () => BIG.st === "hunt") && BIG.lit.eye > 0;
      SH.vx = SH.vy = SH.vz = 0;
      let passes = 0,
        shots = 0;
      on("raiderpass", () => passes++);
      r.passes = go(12, () => ((shots += SLUGS.filter(q => !q.mine).length), AMBU.asked < Infinity)) && passes > 0 && shots === 0;
      go(1.6); // (the man and you finish your last words first)
      r.calls = lifeOf("ambush-ride").t >= lifeOf("ambush-ride").gates.find(g => g.name === "pass").t0;
      r.quiet = SF.foes.every(e => e.hold > TIME);
      // still, with a cold drive: they take her whole
      const blast = ambBlast;
      let n = 0;
      ambBlast = () => n++;
      r.takesYou = go(5, () => !!SF.snare) && SN.gentle && shipHull() === shipMax();
      // a shot is a no; then a hit takes the gun, the next an engine, and they break off toward their own ship
      start();
      LANE.st = "done";
      emit("lane", { st: "done" });
      go(16, () => AMBU.asked < Infinity);
      SH.cd = 0.1;
      go(0.1);
      r.no = AMBU.no && !SF.snare;
      for (const e of SF.foes) e.pass = null;
      SH.mercyT = SH.evT = 0;
      shipHit(null, SHIP.hitDmg);
      r.gun = SHIP_ST.gone.join() === "gunR" && SF.foes.filter(e => !e.wait).every(e => e.mode === "break" && e.hold > TIME);
      shipHit(null, SHIP.hitDmg);
      r.noEngine = SHIP_ST.gone.join() === "gunR";
      shipHit(null, SHIP.hitDmg);
      r.engine = r.noEngine && SHIP_ST.gone.join() === "gunR,engineR";
      // the end: caught, not gone. The drive dies, the stick still turns her a little, four lines bite, and she ends up on their deck; once
      shipHit(null, 60, true);
      r.caught = !!SF.snare && shipHull() <= 0 && SF.dead === 0;
      shipHit(null, 60, true);
      let turned = 0,
        lines = 0;
      on("snare", d => d.st === "line" && lines++);
      go(1.5);
      const plain = SH.B.f.slice();
      keys.ArrowRight = true;
      go(0.5, () => void (turned = Math.max(turned, 1 - dot3(plain, SH.B.f))));
      keys.ArrowRight = false;
      r.steers = turned > 0.0005;
      r.dead = SN.glow === 0;
      const t0 = SN.t;
      r.handed = go(SNARE.down + SNARE.white[1] + 1 - t0, () => n === 1);
      r.lines = lines === F.big.lines.length;
      const lies = bigIn([SH.x, SH.y, SH.z]);
      r.onDeck = BIG.st === "hold" && F.big.rest.slice(0, 3).every((v, i) => Math.abs(lies[i] - v) < 0.05);
      go(1);
      r.once = n === 1 && !SF.snare;
      ambBlast = blast;
      endFlight();
      ambQuest(false);
      AMBU.stage = 0;
      AMBU.flying = false;
      useLevel("training");
      resetRoom(0);
      go(1);
      r.clear = $("cutFade").style.display === "none"; // the black is gone again
      return r;
    });
    check(
      "the ambush: their big ship waits, slides by, hunts; raiders pass, their captain calls and they hold fire; still means taken whole, " +
        "a shot means no; hits take the gun, then an engine; the end is four lines and their deck, handed over once",
      Object.values(amb).every(Boolean),
      amb,
    );
    // what people aboard say is a caption in the view from outside too, and it goes again
    const saidOut = await ev(() => {
      AMBU.flying = false;
      ambQuest(true);
      ambAboard();
      ambFlight();
      lifeStart("ambush-ride");
      const r = {},
        L = lifeOf("ambush-ride"),
        near = () => (MODES[MODE].draw(1 / 60), CAPS.near && CAPS.near.text);
      L.hidden = true; // (only the line below)
      SH.view = "chase";
      SF.camBlend = null;
      bark(lifeSpeaker(L, "man"), "There it is.", 1);
      r.shown = !bridgeView() && near() === "There it is.";
      TIME += 8;
      r.gone = near() !== "There it is.";
      endFlight();
      ambQuest(false);
      AMBU.stage = 0;
      AMBU.flying = false;
      useLevel("training");
      resetRoom(0);
      return r;
    });
    check("captions in flight, seen from outside: a line shows, and goes again", saidOut.shown && saidOut.gone, saidOut);
    await shot("hall");
    // ---- the controls screen (16a): from the pause menu, a drawn controller with a label for every button, and the keys
    const ctl = await ev(() => {
      const r = {};
      togglePause(true);
      $("bCtl").click();
      CTL.tab = "pad";
      drawControls();
      const n = PAD_SCHEME.left.length + PAD_SCHEME.right.length;
      r.pad =
        n === 16 &&
        $("ctlBox").querySelectorAll(".ctlCol p").length === n &&
        $("ctlBox").querySelectorAll(".lead path").length === n;
      r.list = $("ctlBox").offsetParent !== null && $("bResume").offsetParent === null;
      $("ctlBox").querySelector('[data-tab="keys"]').click();
      r.keys = $("ctlBox").querySelectorAll(".ctlKeys p").length === KEY_SCHEME.length;
      pauseBack(); // back leaves the controls first, then the pause menu
      r.back = PAUSEO && $("ctlBox").offsetParent === null && $("bResume").offsetParent !== null;
      pauseBack();
      r.closed = !PAUSEO;
      return r;
    });
    check(
      "controls screen: every pad button labelled on the drawing, the keys listed, back steps out",
      Object.values(ctl).every(Boolean),
      ctl,
    );
    // ---- first-person hands (13s): the reload keeps its time and shows the left hand on the cell, a stim shows a hand,
    // every gun type has its gun without the left arm and the magazine for the hands to work with
    const hands = await ev(() => {
      const r = { kinds: 0 };
      const begin = () => {
        resetRoom(0);
        for (const e of ENEMIES) e.dead = true;
        Object.assign(S, { armed: true, mag: 1, res: 60, hp: 30, stims: 2 });
        P.gun = 1;
        TPV = false;
      };
      const step = sec => sim(sec, () => void renderWalk());
      begin();
      const len = relTime();
      startReload();
      step(len * 0.3);
      r.onCell = HS.name && HS.name.startsWith("reload") && HS.last.L.item === gunKitOfHands().cell.m;
      step(len * 0.65);
      r.notYet = S.mag === 1;
      step(len * 0.1);
      r.filled = S.mag === MAGN() && P.rel <= 0;
      step(0.4);
      r.rests = HS.last === null;
      useStim();
      step(0.45);
      r.stim = HS.name === "stim" && !!HS.last.L.hand && HS.last.L.item === heldThing("stim");
      step(1);
      // voxels where the left arm comes from (the bottom left of the gun's box), in the gun as held and for the hands
      const low = m => {
        let n = 0;
        for (let z = 0; z < 12; z++)
          for (let y = 0; y < 40; y++) for (let x = 0; x < 20; x++) n += m.g[(z * 146 + y) * 60 + x] !== 255;
        return n;
      };
      for (const t of Object.keys(GUNS)) {
        const g = gunModel(myLook(), 0, t, 27, gunLook(t, 0)),
          k = gunKitOfHands(g);
        if (low(g) > 100 && low(k.one) === 0 && low(k.bare) === 0 && k.cell.m.faces.length) r.kinds++;
      }
      return r;
    });
    check(
      "hands: a reload fills at the same time with the left hand on the cell mid-way, a stim shows a hand, every gun type has its gun without the left arm",
      hands.onCell && hands.notYet && hands.filled && hands.rests && hands.stim && hands.kinds === 8,
      hands,
    );
    // reloads (13v): every gun picks a recipe (the eight default guns eight different ones), finishes on time with each step
    // heard once, ends with the gun whole and every part home; a bolt or a pump is worked inside the fire cooldown
    const reloads = await ev(() => {
      const bad = [],
        defaults = new Set(),
        heard = [],
        real = sfx,
        home = v => v.every(x => Math.abs(x) < 1e-6),
        atHome = a => Object.values(a.parts || {}).every(k => home(k[k.length - 1][1]) && home(k[k.length - 1][2] || [0]));
      sfx = k => k.startsWith("reload_") && heard.push(k);
      for (const t of Object.keys(WVARS))
        for (let i = 0; i < 5; i++) {
          resetRoom(0);
          for (const e of ENEMIES) e.dead = true;
          WMAIN.t = t;
          WPICK[t] = i;
          wearWeapon();
          Object.assign(S, { armed: true, mag: 1, res: 300 });
          P.gun = 1;
          const act = HANDS["reload:" + reloadKind()],
            cyc = cycleKind() && HANDS["cycle:" + cycleKind()],
            len = relTime();
          if (!act || !atHome(act) || (cyc && !atHome(cyc))) bad.push([t, i, "recipe"]);
          if (!i) defaults.add(reloadKind());
          heard.length = 0;
          startReload();
          sim(len - 0.05, () => void renderWalk());
          if (S.mag !== 1) bad.push([t, i, "early"]);
          sim(0.1, () => void renderWalk());
          if (S.mag !== MAGN() || P.rel > 0) bad.push([t, i, "late"]);
          if (heard.length !== act.snd.length) bad.push([t, i, "sounds", heard.length]);
          sim(0.3, () => void renderWalk());
          if (HS.last !== null) bad.push([t, i, "not at rest"]);
          if (cyc) {
            S.mag = 4;
            heard.length = 0;
            shootWalk();
            sim(P.cd + 0.02, () => void renderWalk());
            if (heard.length !== cyc.snd.length || cycling()) bad.push([t, i, "cycle", heard.length]);
          }
        }
      sfx = real;
      WMAIN.t = null;
      for (const t of Object.keys(WPICK)) WPICK[t] = 0;
      wearWeapon();
      return { bad, defaults: defaults.size };
    });
    check(
      "reloads: all forty guns have a recipe (eight defaults, eight different), finish on time, parts home, bolt and pump inside the cooldown",
      !reloads.bad.length && reloads.defaults === 8,
      reloads,
    );
    // weight (15a WHEFT): a small gun is quicker in every way and hits softer than a big one; put away, a gun weighs nothing
    const weight = await ev(() => {
      const of = t => {
        resetRoom(0);
        for (const e of ENEMIES) e.dead = true;
        WMAIN.t = t;
        WPICK[t] = 0;
        wearWeapon();
        Object.assign(S, { armed: true });
        const dash = gun => {
          place(4, 7.5, 0);
          P.vx = P.vy = 0;
          P.gun = gun;
          S.armed = !!gun;
          keys.KeyW = true;
          sim(0.8);
          keys.KeyW = false;
          return Math.hypot(P.vx, P.vy);
        };
        return {
          hit: SHOT.body * stat("damage", 1) * stat("pellets", 1),
          reload: relTime(),
          aim: stat("aimSpeed", 10),
          swap: stat("swap", 0.33),
          out: dash(1),
          away: dash(0),
        };
      };
      const r = Object.fromEntries(["pistol", "smg", "rifle", "scatter", "sniper"].map(t => [t, of(t)]));
      WMAIN.t = null;
      wearWeapon();
      return r;
    });
    const lighter = (a, b) => a.hit < b.hit && a.reload < b.reload && a.aim > b.aim && a.swap < b.swap && a.out > b.out + 0.05;
    check(
      "weight: small guns run, aim, draw and reload faster and hit softer than the rifle, the rifle than shotgun and long rifle; a big one put away slows nobody",
      ["pistol", "smg"].every(t => lighter(weight[t], weight.rifle)) &&
        ["scatter", "sniper"].every(t => lighter(weight.rifle, weight[t])) &&
        ["rifle", "scatter", "sniper"].every(
          t => Math.abs(weight[t].away - weight.rifle.away) < 1e-6 && weight[t].away > weight[t].out,
        ),
      weight,
    );
    // acts (13t): a reload and a call over the radio show on the body, the gun's muzzle and aim untouched
    const acts = await ev(() => {
      resetRoom(0);
      const e = ENEMIES[0],
        v = e.vox || EV,
        show = () => {
          // two frames apart, past the half-way body
          enemyBody(e);
          TIME += 0.3;
          return enemyBody(e).m;
        },
        // (standing 3 cells off, well within the distance acts are shown at)
        near = () => {
          Object.assign(e, { x: P.x + 3, y: P.y, mv: false, vx: 0, vy: 0, crk: 0, tell: 0, burst: 0, lost: 0, st: "fight" });
          e.fa = Math.PI;
          e.tn = e.an = null;
          CX = P.x;
          CY = P.y;
        },
        is = (m, act) => Object.entries(v.acts || {}).some(([id, q]) => q === m && ACTS[act].ids.includes(id));
      // their bodies made here and now (the spare-time warm-up may be held: 18x)
      v.acts = v.acts || Object.create(null);
      for (const a of ["reload", "radio"]) for (const id of ACTS[a].ids) v.acts[id] || makePose(v, id);
      near();
      Object.assign(e, { aggro: true, reload: TAC.reload - 0.6, callT: Infinity });
      const state = () => JSON.stringify([guardMuzzle(e), aimsGun(e), e.tell, e.burst, e.reload, e.fa]),
        was = state(),
        reloading = show(),
        r = { reload: is(reloading, "reload"), same: state() === was };
      e.reload = 0;
      r.armed = enemyBody(e).m === bodyPose(v, e.ph, false, true, 0).m; // the reload over: the gun is up at once
      near();
      Object.assign(e, { callT: 2.5 });
      r.radio = is(show(), "radio");
      e.tell = 0.2;
      r.tell = enemyBody(e).m === bodyPose(v, e.ph, false, true, 0).m; // the warning before a burst: aiming, instantly
      resetRoom(0);
      return r;
    });
    check(
      "acts: a reloading guard shows the reload with its muzzle and aim unchanged, a calling one the radio, and a burst's warning aims at once",
      acts.reload && acts.same && acts.armed && acts.radio && acts.tell,
      acts,
    );
    // the market's people: cowering, eating and sweeping are bodies of their own, not the combat kneel
    const folk = await ev(() => {
      resetRoom(4);
      const r = {};
      for (const [id, act, key] of [
        ["pell", "cower", "cower"],
        ["pell", "eat", "eat"],
        ["quay", "sweep", "sweep"],
      ]) {
        const p = PEOPLE.find(q => q.id === id);
        warmActs(p.vox, [act]);
        warmModels(60000);
        Object.assign(p, { act, mv: false, state: "calm", tn: null, an: null });
        CX = p.x - 2;
        CY = p.y;
        actPerson(p);
        TIME += 0.3;
        const m = actPerson(p).m;
        r[key] = !!m && m !== p.vox.crouch && Object.entries(p.vox.acts).some(([n, q]) => q === m && ACTS[act].ids.includes(n));
      }
      resetRoom(0);
      return r;
    });
    check("acts: cowering, eating and sweeping each have their own body", folk.cower && folk.eat && folk.sweep, folk);
    // pickups and thrown things are voxel models, drawn in the world
    const things = await ev(() => {
      resetRoom(0);
      const made = ["stim", "cells", "decoys", "can", "charge"].every(k =>
        thingPair(k).every(m => m.faces.length > 0 && m.Z > 1),
      );
      place(4, 5, 0);
      sim(0.05);
      const bare = () => (renderWalk(), FB.slice()),
        a = bare();
      THROWN.push({ x: P.x + 0.9, y: P.y, z: 0.03, vx: 0, vy: 0, vz: 0, born: -9, life: 9, can: DECOY });
      P.pitch = -60;
      sim(0.02);
      const without = (THROWN.length = 0) || bare();
      THROWN.push({ x: P.x + 0.9, y: P.y, z: 0.03, vx: 0, vy: 0, vz: 0, born: -9, life: 9, can: DECOY });
      const withIt = bare();
      let n = 0;
      for (let i = 0; i < withIt.length; i++) n += withIt[i] !== without[i];
      resetRoom(0);
      return { made, pixels: n, moved: a.length };
    });
    check("pickups and thrown things are voxel models drawn in the world", things.made && things.pixels > 8, things);
    check("no page errors", errs.length === 0, errs.slice(0, 3));
    await cc.close();
  });
  await section("gpu", async () => {
    // the graphics-card finish (01b-gpu) draws the same picture as the CPU one: one frame of a fight both ways
    {
      const gc = await ctx(480, 270);
      await gc.addInitScript(() => {
        localStorage.setItem("drift.quality", "1.5");
        localStorage.setItem("drift.gpu", "1");
        window.requestAnimationFrame = () => 0;
      });
      const gp = await gc.newPage();
      await gp.goto(URL);
      await gp.waitForTimeout(500);
      // a fight in the training deck (lamp halos, sparks), then the docks (the warm wash, drawn by the shader from its table)
      const frame = setup =>
        gp.evaluate(setup => {
          if (!GPU) return { gpu: false };
          KC.off = true;
          new Function(setup)();
          for (let i = 0; i < 20; i++) updWalk(1 / 60);
          renderWalk();
          const washed = !!POST.wash,
            post = { ...POST, halos: POST.halos.slice() },
            card = GPU,
            c2 = ctx,
            fx = FXL.on,
            R = Math.random,
            gl = GPU.gl,
            px = new Uint8Array(W * H * 4);
          Math.random = () => 0.37; // the same grain both times
          present();
          gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
          Object.assign(POST, post);
          FXL.on = fx;
          GPU = null;
          ctx = { drawImage() {} }; // the CPU pass fills U32; nothing to show it on here
          present();
          Math.random = R;
          let diff = 0;
          for (let y = 0; y < H; y++)
            for (let x = 0; x < W; x++) {
              const o = ((H - 1 - y) * W + x) * 4,
                c = U32[y * W + x];
              if (
                Math.abs(px[o] - (c & 255)) + Math.abs(px[o + 1] - ((c >> 8) & 255)) + Math.abs(px[o + 2] - ((c >> 16) & 255)) >
                3
              )
                diff++;
            }
          GPU = card; // back to the card for the next frame
          ctx = c2;
          return { gpu: true, upk: UPK, differ: diff, of: W * H, washed };
        }, setup);
      const fight = await frame(`resetRoom(4); Object.assign(P, { x: 15, y: 8, a: 0 }); stealthAlert("test", [P.x, P.y]);`),
        docks = await frame(`useLevel("docks"); resetRoom(0); INTRO.on = false;`);
      check(
        "the graphics-card finish draws the same frame as the CPU one (a fight, and the docks' warm wash)",
        [fight, docks].every(g => g.gpu && g.upk === 1 && g.differ < g.of * 0.002) && docks.washed,
        { fight, docks },
      );
      await gc.close();
    }
  });
  await section("editor", async () => {
    // the editor's Play-test (19-main): index.html#play=editor plays the level kept in localStorage, and never touches the real save
    {
      const lc = await ctx();
      await lc.addInitScript(() => {
        if (location.hash !== "#play=editor") return;
        const level = {
          id: "smoke-edit",
          name: "Smoke edit",
          w: 12,
          h: 8,
          rects: [[1, 1, 10, 6]],
          spawn: [2.5, 3.5, 0],
          air: { fog: 0.2, dens: 0.08, fc: [16, 20, 34], hi: 0.3, lc: [255, 196, 140] },
          amb: 2,
          gain: 2,
          props: [["crate", 6.5, 3.5, 0]],
        };
        localStorage.setItem("drift.editor.play", JSON.stringify({ level, setup: 0, slot: "smoke-edit" }));
      });
      const lp = await lc.newPage();
      const lerrs = [];
      lp.on("pageerror", e => lerrs.push(e.message));
      await lp.goto(URL + "#play=editor");
      await lp.waitForTimeout(600);
      const pt = await lp.evaluate(() => {
        const before = localStorage.getItem(SAVE_KEY);
        saveGame();
        return {
          level: CUR.id === "smoke-edit" && LEVEL.id === "smoke-edit",
          spawn: Math.abs(P.x - 2.5) < 0.1 && Math.abs(P.y - 3.5) < 0.1,
          prop: PROPS.length === 1 && ENEMIES.length === 0,
          hint: getComputedStyle($("playtest")).display !== "none",
          saveKept: localStorage.getItem(SAVE_KEY) === before,
        };
      });
      check(
        "play-test: the editor's level is the one in play, you at its spawn, no guards, saving is blocked",
        Object.values(pt).every(Boolean) && !lerrs.length,
        { ...pt, lerrs },
      );
      await lc.close();
    }
  });
  // ---- the playable intro (18u, 18v): the bunk, Hob's knock, the dressed door, the row's life, the lift to the Well ----
  await section("intro", async () => {
    const ic = await ctx(),
      ip = await ic.newPage(),
      ierrs = [];
    ip.on("pageerror", e => ierrs.push(e.message));
    // the intro from its start on a clean page, stepped by hand
    const introFresh = async () => {
      await ip.goto(URL + "#intro");
      await ip.waitForTimeout(700);
      await ip.evaluate(() => {
        window.sim = (sec, fn) => {
          for (let i = 0; i < sec * 60; i++) {
            if (i % 60 === 59 && window.gc) gc(); // native canvas memory grows unseen by the collector: collect each second
            TIME += 1 / 60;
            FDT = 1 / 60;
            if (fn && fn(i / 60) === false) break;
            updWalk(1 / 60);
            mdx = mdy = 0;
          }
        };
      });
    };
    await introFresh();
    const iv = f => ip.evaluate(f);
    const start = await iv(() => ({
      on: INTRO.on && LEVEL.id === "berth-row" && INTRO.lock === "wake",
      black: $("cutFade").style.opacity === "1",
      bare: !S.armed && S.cr === INTRO_DATA.cells.start && GEAR_ST.worn.outfit === "pyjamas",
      quest: QUEST_LOG[0].id === "job" && QUEST_LOG[0].steps.length === 6, // (the last: follow the man to the docks)
      people: !!personById("hob"),
    }));
    check(
      "intro: #intro starts in the bunk of Berth 31, black, in your pyjamas, with its quest",
      Object.values(start).every(Boolean),
      start,
    );
    // a new game from the start screen opens the character builder first (18ua): the knocks wait, rows change your look,
    // Enter wakes you; the look is part of a save
    const build = await iv(() => {
      const r = {},
        L0 = { ...LOOK };
      introHalt();
      introStart(true);
      r.open = LOOKS.on === "build" && INTRO.lock === "build" && $("looks").style.display === "flex";
      sim(4);
      // you stand at the bathroom mirror, your reflection drawn over its glass; the knocks wait
      r.mirror =
        INTRO.lock === "build" && Math.hypot(P.x - LEVEL.intro.mirror.stand[0], P.y - LEVEL.intro.mirror.stand[1]) < 0.01;
      r.glass = $("lkMirror").style.display === "block" && !!MIRROR.shot && $("lkMirror").width > 4;
      looksKey("ArrowRight"); // build
      looksKey("ArrowDown");
      looksKey("ArrowRight"); // skin
      r.changed = LOOK.build !== L0.build && LOOK.skin !== L0.skin && $("lkSide").textContent.includes("Broad");
      r.saved = saveData().parts.look.skin === LOOK.skin;
      // the Training page: the first two stat points and two perk points, counted (not test mode)
      looksKey("KeyE");
      const counted = !SK.free && statPtsFree() === 2 && perkPtsFree() === 2;
      looksKey("ArrowRight"); // Body 1
      for (let i = 0; i < 5; i++) looksKey("ArrowDown");
      looksKey("ArrowRight"); // its root perk, Lean
      r.trained = counted && rankOf("body") === 1 && rankOf("lean") === 1 && statPtsFree() === 1 && perkPtsFree() === 1;
      let knocks = 0;
      const was = window.sfx;
      window.sfx = (k, v, o) => (k === "knock" && !(o && o.pos && o.pos[0] > 15) && knocks++, was(k, v, o)); // (not the far ones of the prelude)
      looksKey("Enter");
      sim(3 + INTRO_DATA.wake.before.len);
      window.sfx = was;
      // no waking on the bunk: the knocks come while you stand at the mirror, then you are free
      r.knocks =
        !LOOKS.on &&
        !INTRO.lock &&
        knocks === 3 &&
        $("lkMirror").style.display === "none" &&
        $("cutFade").style.display === "none";
      r.stays = Math.hypot(P.x - LEVEL.intro.mirror.stand[0], P.y - LEVEL.intro.mirror.stand[1]) < 0.01;
      Object.assign(SK, { free: true });
      resetSkills();
      introHalt();
      introStart(); // back to the plain start (the bunk, the knocks) for the checks after
      Object.assign(LOOK, L0);
      buildPlayer();
      return r;
    });
    check(
      "intro: a new game starts at the bathroom mirror: your look, two stat and two perk points, then the knocks",
      Object.values(build).every(Boolean),
      build,
    );
    const wake = await iv(() => {
      let knocks = 0;
      const was = window.sfx;
      const said = [],
        farKnocks = [];
      window.sfx = (k, v, o) => (
        k === "knock" && (o && o.pos && o.pos[0] > 15 ? farKnocks.push(INTRO.t) : knocks++),
        was(k, v, o)
      );
      const wasSay = window.say;
      window.say = (who, t, o) => (said.push([+INTRO.t.toFixed(1), who + ": " + t]), wasSay(who, t, o));
      sim(6.5 + 6);
      window.sfx = was;
      window.say = wasSay;
      const pre = INTRO_DATA.wake.before;
      return {
        free: !INTRO.lock,
        clear: $("cutFade").style.display === "none",
        knocks,
        prompt: levelThing() === null && true,
        // the prelude: two far knocks, the four lines of it by who they are, all before the first bang (the clock starts at -len)
        far: farKnocks.length === 2,
        lines:
          said
            .slice(0, 3)
            .map(q => q[1])
            .join("|") === "Hob (far): Rent.|Neighbour: Two days, Hob. Two days.|Through the wall: Thirty-one. He's coming.",
        before: said.slice(0, 3).every(q => q[0] < 0),
        then: said[3] && said[3][1].startsWith("Hob: ") && said[3][0] >= 0,
      };
    });
    check(
      "intro: Hob is heard down the row first (far knocks, 'Rent.', a neighbour, the whisper), then three knocks, the picture comes up, you stand and have control",
      wake.free && wake.clear && wake.knocks >= 3 && wake.far && wake.lines && wake.before && wake.then,
      wake,
    );
    // the rent notice on the wall of Berth 31 (the level's `reads`): E reads it, before the door is answered and not in the way of the door
    const notice = await iv(() => {
      const r = {};
      Object.assign(P, { x: 8.7, y: 10.2, a: Math.atan2(10.05 - 10.2, 9.85 - 8.7) });
      const t = readTarget();
      r.read = !!t && t.ask === "Read the notice";
      r.prop = LEVEL.props.some(p => p[0] === "noticeSlip");
      const A = {};
      emit("prompt", A);
      r.offer = A.t === "Read the notice";
      A.cb();
      r.text = $("toast").textContent.includes("BERTH 31 · RENT: 3 WEEKS LATE · SETTLE WITH THE ROW KEEPER · HOB");
      Object.assign(P, { x: 8.5, y: 10.2, a: -Math.PI / 2 });
      const d = levelThing();
      r.doorFirst = !!d && d.n === "Door" && !readTarget(READ.aimed);
      return r;
    });
    check(
      "intro: the rent notice in Berth 31 can be read (E) and leaves the door alone",
      Object.values(notice).every(Boolean),
      notice,
    );
    const door = await iv(() => {
      const r = {},
        L = lifeOf("hobdoor"),
        D = DOORS[9 * MW + 8];
      Object.assign(P, { x: 8.5, y: 10.2, a: -Math.PI / 2 });
      sim(0.3);
      r.prompt = $("prompt").textContent.includes("open it");
      promptCB();
      r.free = !INTRO.lock && !CUT.on; // no cutscene and nothing that holds you, from here to the end
      sim(1.6);
      r.talk = !!TALK.p && TALK.p.id === "hob" && D.open === 1;
      r.early = TALK.shown === false || TALK.say.n >= TALK.say.text.length; // no answers before the line is out
      keys.KeyW = true;
      sim(1.5);
      keys.KeyW = false;
      r.inTheWay = P.y > 9.5 && P.y < 10 && !!TALK.p; // he stands in the doorway, and you can walk up to him
      P.y = 10.2;
      talkSkip();
      r.opener = TALK.say.text === "Rent. You're late again. Same payment as last time." && TALK.opts.length === 1;
      r.acted = !!(L.part || L.next); // his scene has something for him to do with each line
      talkPick(0);
      talkSkip();
      r.hello =
        TALK.opts.length === 1 &&
        TALK.opts[0][0] === "Why are you helping me?" &&
        TALK.say.text.startsWith("Listen, I like you's");
      talkPick(0);
      talkSkip();
      r.why = TALK.node === "why" && TALK.say.text.startsWith("I know it's rough out here, kid.");
      talkPick(0);
      talkSkip();
      r.where = TALK.node === "where" && TALK.say.text.includes("get dressed first");
      const before = S.cr,
        cells = () => actorAt(L.sc, "cells", L.t).vis;
      talkPick(0);
      r.over = !TALK.p;
      sim(4);
      r.held = cells() && S.cr === before && $("prompt").textContent.includes("Take the cells") && INTRO.step === 1;
      r.patient = !personById("hob").warnedHeat; // (no "You're in my space" while he hands you something)
      const a0 = (P.a -= 0.2); // you look a little aside: nothing turns your view back
      promptCB();
      let hands = false,
        both = 0;
      sim(3, () => {
        hands = hands || (HS.timed && HS.timed.name === "take");
        if (cells() === S.cr > before) both++; // the cells are with him or with you, never both, never neither
      });
      r.hands = hands && both === 0 && !HANDOVER.on;
      r.view = P.a === a0;
      r.cells = S.cr === before + 5 && INTRO.step === 2;
      sim(6);
      r.shut = D.open === 0 && P.y > 9.7 && L.state === "done" && personById("hob").hidden;
      r.next = lifeOf("hobround").state === "run";
      r.clean = !cutCheck("hobdoor", undefined, L.sc).filter(w => !/off screen|behind a wall|camera/.test(w.m)).length;
      return r;
    });
    check(
      "intro: you open the door on Hob and stay free: he talks in the doorway, holds five cells out until your own hand takes them (E), and is off",
      Object.values(door).every(Boolean),
      door,
    );
    const dress = await iv(() => {
      const r = {};
      P.x = 8.5;
      P.y = 10.0;
      P.a = -Math.PI / 2;
      sim(1);
      r.shut = DOORS[9 * MW + 8].open < 0.1;
      promptCB();
      r.notLike = $("toast").textContent.startsWith("Not like this.");
      r.undressed = GEAR_ST.worn.outfit === "pyjamas";
      const l0 = JSON.stringify(myLook());
      P.x = 9.1;
      P.y = 10.4;
      P.a = Math.PI;
      sim(0.2);
      r.closet = $("prompt").textContent.includes("Get dressed");
      promptCB();
      sim(0.3);
      // the locker opens (its open model) with the wardrobe panel (18ua); Esc shuts it, E again and Enter wears the first
      r.wardrobe = LOOKS.on === "wardrobe" && INTRO.lock === "closet" && introLocker().mm === PROP_M.lockerOpen;
      looksKey("Escape");
      r.shutAgain = !LOOKS.on && !INTRO.lock && introLocker().mm === PROP_M.locker && !INTRO.dressed;
      sim(0.2);
      promptCB();
      looksKey("Enter");
      sim(2);
      r.ownsRest = INTRO_DATA.wardrobe.clothes.every(id => GEAR_ST.own.includes(id));
      r.dressed = INTRO.dressed && INTRO.step === 3 && GEAR_ST.worn.outfit === "deckhand" && JSON.stringify(myLook()) !== l0;
      P.x = 8.5;
      P.y = 10.0;
      P.a = -Math.PI / 2;
      sim(1);
      r.opens = DOORS[9 * MW + 8].open > 0.9;
      const st = trackedStep();
      r.marked = stepText(st).startsWith("Go down to the bar") && !!st.where();
      return r;
    });
    check(
      "intro: the door will not open until you are dressed (Not like this.); the closet changes your look; then it opens; the compass marks the bar",
      Object.values(dress).every(Boolean),
      dress,
    );
    const life = await iv(() => {
      const r = {};
      const people = new Set(),
        scenes = new Set();
      for (const L of LIFE.list)
        for (const id of L.sc.order) {
          const a = L.sc.actors[id];
          if (!a.prop && !a.item && L.sc.cast[id].opts.hidden === undefined) (people.add(L.id + id), scenes.add(L.id));
        }
      r.people = people.size;
      r.scenes = scenes.size;
      r.rooms = LEVEL.holds.length;
      // the shove: walk up, two runners argue, one shoves the other into his room, follows, the door shuts
      P.x = 13.5;
      P.y = 8.3;
      P.a = 0;
      sim(1);
      r.started = lifeOf("shove").state === "run";
      let touched = 0,
        acted = 0;
      sim(24, () => {
        const L = lifeOf("shove");
        if (L.t > 4.6 && L.t < 5.0 && touched === 0) touched = actorAt(L.sc, "venn", L.t).y < 6.9 ? 1 : 0;
        // the push is acted: Tarn's hands on Venn's chest, Venn thrown back on backward steps still facing him, then his hand on the frame
        if (L.t > 4.28 && L.t < 4.4 && !acted) {
          const v = actorAt(L.sc, "venn", L.t),
            push = actorAt(L.sc, "tarn", 4.08).hands,
            grip = actorAt(L.sc, "venn", 4.9).hands;
          acted =
            push &&
            push.L.now.tgt &&
            push.R.now.tgt &&
            push.R.now.tgt.part === "chest" &&
            v.mv &&
            v.back &&
            Math.abs(angDiff(v.fa, Math.PI / 2)) < 0.3 &&
            grip &&
            grip.R.now.tgt &&
            !!grip.R.now.tgt.n
              ? 1
              : 2;
        }
      });
      r.acted = acted === 1;
      const L = lifeOf("shove"),
        t = actorAt(L.sc, "tarn", L.t),
        v = actorAt(L.sc, "venn", L.t);
      r.inside = t.y < 5 && v.y < 5 && lifeOf("shove").state === "done";
      r.pushed = touched === 1;
      r.doorShut = DOORS[6 * MW + 17].hold === 0 && DOORS[6 * MW + 17].open < 0.05;
      // the lines were barked (and heard) while you were near
      r.spoke = LIFE.speakers.some(s => s.bark);
      // the other scenes run: loops wrap, the steam leak and sparks put particles up
      sim(3);
      r.fx = FXC > 0;
      r.noWarns = LIFE.list.every(
        q => cutCheck(q.sc.name, undefined, q.sc).filter(w => !/off screen|behind a wall|camera/.test(w.m)).length === 0,
      );
      return r;
    });
    check(
      "intro: Berth Row has 8+ people in 6+ scenes; the shove runs (push, stagger into the room, door shuts, shouting)",
      life.people >= 8 &&
        life.scenes >= 6 &&
        life.started &&
        life.inside &&
        life.pushed &&
        life.acted &&
        life.doorShut &&
        life.spoke &&
        life.fx,
      life,
    );
    // a life scene's focus cue (18v-focus): looking away as the shove starts, your view is drawn round to it and held softly
    // (closer in, the rest of the place hushed, its people acted every frame); a hard flick of the mouse breaks free and it
    // stops pulling; left alone it lets go after `focus off` (the door shut)
    const focus = await iv(() => {
      const r = {},
        L = lifeOf("shove"),
        mid = () => Math.atan2((actorAt(L.sc, "tarn", L.t).y + actorAt(L.sc, "venn", L.t).y) / 2 - P.y, 17.5 - P.x);
      P.x = 22.4;
      P.y = 8.6;
      P.a = Math.PI - 0.8;
      lifeStart("shove");
      sim(6, () => L.t < 4.3);
      r.turned = Math.abs(angDiff(P.a, mid())) < 0.35 && ATTN.w > 0.5;
      r.closer = P.fov > 1.1 && L.sc.vip && lifeHush(lifeOf("dice")) < 0.8;
      mdx = 300;
      sim(1 / 60);
      const a0 = P.a;
      sim(0.5);
      r.broke = ATTN.free && Math.abs(P.a - a0) < 0.01;
      lifeStart("shove");
      P.a = Math.PI - 0.8;
      sim(14, () => L.t < 9.6);
      r.letGo = ATTN.w < 0.15 && Math.abs(P.fovK - 1) < 0.03;
      L.t = L.dur;
      sim(0.1);
      return r;
    });
    check(
      "life: a focus cue draws your view to the shove and holds it softly; a hard flick breaks free; it lets go when the door shuts",
      Object.values(focus).every(Boolean),
      focus,
    );
    const bdoors = await iv(() => {
      const r = {},
        berth = [];
      for (const dx of [2, 5, 8, 11, 14, 17, 20, 23, 26]) for (const y of [6, 9]) berth.push(y * MW + dx);
      r.real = berth.every(k => DOORS[k] && MAP[(k / MW) | 0][k % MW] === "D" && CUR.dtex[k]);
      r.shutByDefault = [2, 8, 11, 23].every(dx => LEVEL.holds.some(h => h[0] === dx && h[1] === 6 && h[2] === 0));
      // E on a locked door: Locked.; E on an unlocked one slides it open, and it shuts again when you leave
      P.x = 8.5;
      P.y = 7.5;
      P.a = -Math.PI / 2;
      sim(0.3);
      r.lockedPrompt = $("prompt").textContent.includes("Door");
      promptCB();
      r.locked = $("toast").textContent === "Locked." && DOORS[6 * MW + 8].open < 0.1;
      P.x = 23.5;
      P.y = 7.5;
      P.a = -Math.PI / 2;
      sim(0.3);
      r.freePrompt = $("prompt").textContent.includes("open it");
      promptCB();
      sim(0.9);
      r.opened = DOORS[6 * MW + 23].open > 0.9;
      P.x = 30;
      P.y = 8;
      sim(1.2);
      r.closed = DOORS[6 * MW + 23].open < 0.1;
      // a door that opens by itself: someone looks out of the first berth, then goes back in and it shuts
      P.x = 4.6;
      P.y = 8.0;
      P.a = -Math.PI / 2;
      lifeStart("peek");
      let max = 0;
      sim(23, () => void (max = Math.max(max, DOORS[6 * MW + 2].open)));
      r.lifeOpens = max > 0.9 && DOORS[6 * MW + 2].open < 0.1;
      return r;
    });
    check(
      "intro: every berth door is a real sliding door (shut ones held shut); locked ones say Locked., unlocked ones open with E; life scenes open and shut theirs",
      Object.values(bdoors).every(Boolean),
      bdoors,
    );
    const lift = await iv(() => {
      const r = {};
      const L0 = LEVEL.lift;
      [P.x, P.y, P.a] = L0.arrive;
      sim(0.4);
      r.prompt = $("prompt").textContent.includes("Lift panel");
      promptCB && promptCB();
      sim(1.5);
      r.shut = DOORS[L0.door[1] * MW + L0.door[0]].open < 0.05 && !!INTRO.ride;
      const pit = P.pitch;
      sim(0.5);
      r.sways = Math.abs(P.pitch - pit) > 0.01; // the car rocks the view gently
      r.lamps =
        DLIGHTS.some(l => l.k === "shaft" && l.lv > 0.05) || (sim(0.4), DLIGHTS.some(l => l.k === "shaft" && l.lv > 0.05)); // lamps slide past
      const x = P.x;
      sim(1.5);
      r.still = Math.abs(P.x - x) < 0.01;
      for (let k = 0; k < 9 && INTRO.ride; k++) sim(10, () => !!INTRO.ride); // the next level is built behind the shut doors in 5 ms slices of real time, so a slow machine needs more frames: wait for it
      r.arrived = LEVEL.id === "well" && !INTRO.ride;
      r.keeps = S.cr === 8 && INTRO.dressed;
      sim(3);
      r.open = DOORS[LEVEL.lift.door[1] * MW + LEVEL.lift.door[0]].open > 0.9;
      return r;
    });
    check(
      "intro: the lift: press the panel, doors shut, a heavy ride, doors open on the well (and you keep your things)",
      Object.values(lift).every(Boolean),
      lift,
    );
    const unarmed = await iv(() => ({
      well: LEVEL.id === "well",
      unarmed: S.armed === false,
      wide: LEVEL.lift.doors.length >= 2 && liftDoors().length >= 2,
    }));
    check("intro: you arrive in the Well unarmed, through a wide lift", Object.values(unarmed).every(Boolean), unarmed);
    const save = await iv(() => {
      saveGame();
      INTRO.step = 1;
      INTRO.dressed = false;
      loadGame();
      return { step: INTRO.step === 3 && INTRO.dressed, quest: QUEST_LOG[0].id === "job", level: LEVEL.id === "well" };
    });
    check("intro: your place in the intro is in the save", Object.values(save).every(Boolean), save);
    // ---- the Well (content/levels/well.js, content/life/well.js) and level exits (18u) ----
    const well = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("well");
      const G = WELL_GEO,
        fh = (x, y) => CUR.fh[(y | 0) * MW + (x | 0)];
      r.size = LEVEL.w >= 30 && LEVEL.ceil >= 6;
      r.lift =
        !!DOORS[LEVEL.lift.door[1] * MW + LEVEL.lift.door[0]] &&
        LEVEL.lift.look &&
        LEVEL.doorStyle === "frame" &&
        LEVEL.lift.verb === "go up";
      r.shops = ["hall", "store", "loan", "debt", "clinic"].every(k => G.unit[k]) && Object.keys(G.shops).length >= 10;
      const bd = G.barDoor;
      r.doors = !!DOORS[Math.floor(bd.y) * MW + Math.floor(bd.x)] && Object.keys(DOORS).length >= 4; // the Dry Cell's pair, the lift's pair (the Hiring Hall is an open bay now)
      r.floorh =
        LEVEL.floorh.length === LEVEL.h &&
        Math.max(...LEVEL.floorh.flat()) === 3 &&
        Math.min(...LEVEL.floorh.flat()) === 0 &&
        !!CUR.fh;
      // the plan's pieces: stalls, cases to sit on, the lamp ring, a pier every 4 cells along each gallery, few props
      r.dress =
        G.stalls.length >= 3 && PROPS.filter(p => p.m === "caseSeat").length >= 4 && PROPS.some(p => /^lampRing/.test(p.m));
      r.rhythm =
        G.piers.every(([x, y]) => MAP[y][x][0] === "I" && MAP[y][G.W - 1 - x][0] === "I") &&
        G.piers.filter(q => q[0] === 5).every((q, i, a) => !i || q[1] - a[i - 1][1] === 4) &&
        PROPS.length <= 260;
      r.chats =
        typeof addChat !== "function" ||
        LIFE.list.every(L =>
          L.sc.order.every(id => {
            const a = L.sc.actors[id];
            return L.story || a.item || a.prop || a.hidden || (LIFE_CHAT[L.sc.name] || {})[id]; // (a deal: nothing to add)
          }),
        );
      let people = 0;
      for (const L of LIFE.list)
        if (!L.event)
          for (const id of L.sc.order) {
            const a = L.sc.actors[id];
            if (a && !a.item && !a.prop && !a.hidden) people++;
          } // (not the docks warden's second scene, `dockpass`: the same man)
      r.people = people >= 25 && people <= 55 ? true : people;
      // ONE way down, on the axis from the lift to the bar: every step along it is a step you can walk (0.25 or less), 3 down to 0
      let worst = 0,
        mono = true;
      for (let y = 27; y > 3; y--) {
        const d = fh(16, y) - fh(16, y - 1);
        worst = Math.max(worst, d);
        if (d < 0) mono = false;
      }
      r.stair = mono && worst <= 0.26 && fh(16, 27) === 3 && fh(16, 3) === 0 && fh(16, 16) === 1.5;
      // every edge where the floor drops more than a step has a rail, and stops you; the stair is the only way between floors
      let edges = 0;
      for (let y = 1; y < MH - 1; y++)
        for (let x = 1; x < MW - 1; x++)
          for (const [ax, ay] of [
            [1, 0],
            [0, 1],
          ])
            if (MAP[y][x] === "." && MAP[y + ay][x + ax] === "." && Math.abs(fh(x, y) - fh(x + ax, y + ay)) > MOVE.stepH) edges++;
      const railed = PROPS.reduce((n, p) => n + (/^wellRail[A-Za-z]*\d$/.test(p.m) ? +p.m.slice(-1) : 0), 0); // (worn ones too, 04h)
      r.rails = edges > 60 && railed === edges ? true : [edges, railed];
      Object.assign(P, { x: 10.5, y: 23.6, a: -Math.PI / 2, vx: 0, vy: 0 }); // on the deck, walking at the rail
      keys.KeyW = true;
      sim(1.5);
      keys.KeyW = false;
      r.stops = P.y > 23.1 && fh(P.x, P.y) === 3;
      // built from floors, walls and rails only: no parapet tiles (what drew badly in the old hall)
      r.plain = !MAP.some(row => row.includes("R")) && CUR.step === "S";
      // the arrival: from the top of the stair you see down it, over every step, to the Dry Cell's door
      {
        const sx0 = 16,
          sy0 = 23.5,
          eye = 3.6,
          tx = bd.x,
          ty = bd.y + 0.6,
          tz = 0.5;
        let clear = true;
        for (let q = 0.02; q < 0.98 && clear; q += 0.005) {
          const x = sx0 + (tx - sx0) * q,
            y = sy0 + (ty - sy0) * q,
            z = eye + (tz - eye) * q;
          if (MAP[y | 0][x | 0] !== "." || fh(x, y) > z) clear = false;
        }
        r.arrival = clear && Math.abs(LEVEL.spawn[0] - bd.x) < 0.01; // and the lift stands on the same axis as the door
      }
      // life scenes run near you
      Object.assign(P, { x: 16, y: 17, a: 0 });
      sim(5);
      r.running = LIFE.list.filter(L => L.state === "run").length >= 3;
      // the quest points at the bar door while you are in the Well
      INTRO.on = true;
      INTRO.step = 3;
      INTRO.dressed = true;
      introQuest(true);
      const w = QUEST_LOG.find(q => q.id === "job").steps[2].where();
      r.where = !!w && Math.abs(w.x - bd.x) < 1 && Math.abs(w.y - bd.y) < 1;
      INTRO.on = false;
      introQuest(false);
      return r;
    });
    check(
      "well: a stepped atrium with a lift, five units and the bar on one axis, real doors, floors 3 / 1.5 / 0, one stair of walkable steps, a rail on every drop, piers every 4 cells, stalls, benches, a lamp ring, 25-55 people who talk, the bar seen from the stair's top, life running, the quest marks the bar",
      Object.values(well).every(v => v === true),
      well,
    );
    // ---- the Well's five shops, and no benches (content/levels/shop-*.js, content/life/shops.js, js/18wa-reads.js, js/04k-shopware.js) ----
    const shopsRead = await iv(() => {
      const r = {},
        want = {
          "shop-pawn": ["Look at the suit", "Tag 31. One hull suit, worn. Pawned for rent. Thirty cells to redeem."],
          "shop-debt": [
            "Read the board",
            "OWING. Berth 12: 40. Berth 19: 8, and a kettle. Berth 31: 3 weeks. Berth 44: paid in furniture.",
          ],
          "shop-loan": ["Read the terms", "Terms. One in five, each ten days. No cells, no signature. No signature, no door."],
          "shop-clinic": [
            "Read the slate",
            "Stims: 6. Patching you up: 3. Setting a bone: 9. Air sickness: we can't fix. Pay first.",
          ],
          "shop-store": [
            "Read the board",
            "Today: rattle tins, 3. Sealant, 5. Tins: not for you. Water: none till second bell. Filters: don't ask.",
          ],
        };
      INTRO.on = false;
      INTRO.lock = null;
      for (const [id, [ask, note]] of Object.entries(want)) {
        introGo(id);
        const rd = LEVEL.reads && LEVEL.reads[0];
        r[id] = !!rd && rd.note === note && LEVEL.lamps.length <= 6 && LEVEL.noVault === true;
        if (!rd) continue;
        // stand a step from it, looking at it: E offers it, and doing it shows the words
        Object.assign(P, { x: rd.x, y: rd.y + 0.9, ex: rd.x, ey: rd.y + 0.9, a: -PI / 2 });
        PROMPT_ASK.t = PROMPT_ASK.cb = null;
        emit("prompt", PROMPT_ASK);
        r[id] = r[id] && PROMPT_ASK.t === ask && typeof PROMPT_ASK.cb === "function";
        PROMPT_ASK.cb && PROMPT_ASK.cb();
        r[id] = r[id] && $("toast").textContent === note;
      }
      // no red bench anywhere in the Well or the docks, and every case to sit on has its top at 0.42 m (12/64 of a cell)
      for (const id of ["well", "docks"]) {
        introGo(id);
        r[id + "-nobench"] = !PROPS.some(p => p.m === "bench2") && !PROP_M.bench2;
      }
      r.caseTop = Math.abs(PROP_M.caseSeat.Z * PROP_M.caseSeat.s * 2.24 - 0.42) < 0.02;
      return r;
    });
    check(
      "shops: five shops each with its words to read (the prompt shows, E puts the note up), at most 6 lamps, no vault; no bench2 in the Well or the docks; the cargo case seat top is 0.42 m",
      Object.values(shopsRead).every(Boolean),
      shopsRead,
    );
    // ---- trade in the shops (js/18wc-trade.js, content/trade.js): buy, haggle, sell, a loan the debt collector knows, the ledger card ----
    const trade = await iv(() => {
      const r = {},
        cr = S.cr,
        nrv = SK.stat.nrv,
        stuff = [S.decoys, S.armor, S.hp];
      INTRO.on = false;
      SK.stat.nrv = 0;
      applySkills();
      MINDS.st = {};
      Object.assign(SWAY, { comp: {}, holds: {}, done: {} });
      INTRO.lock = null;
      // talk to a keeper of a shop's life scene, and pick the answer that matches
      const talk = (lvl, scene, id) => {
        introGo(lvl);
        const L = lifeOf(scene),
          q = actorAt(L.sc, id, L.t);
        Object.assign(P, { x: q.x, y: q.y + 1 });
        chatStart({ L, id, q });
        return TALK.opts.map(o => o[0]);
      };
      const pick = re => {
        const i = TALK.opts.findIndex(o => re.test(o[0]));
        if (i < 0) return null;
        talkSkip();
        talkSel(i);
        talkPick(i);
        return TALK.p ? TALK.p.chatLine : "";
      };
      Object.assign(TRADE, { st: {}, debt: null });
      S.cr = 20;
      S.decoys = 0;
      r.offered = talk("shop-store", "storeIn", "hesk")[0] === "Show me what you sell.";
      pick(/^Show me/);
      emit("ui", { dt: 0.016 });
      r.card = $("trade").style.display !== "none" && $("trName").textContent === "Rattle tin";
      swayLearn("Kord", { rattle: 2 }); // (a word overheard: Kord sells tins for 2)
      pick(/^Rattle tin/);
      // no dice: Hesk's floor for a tin is 3 at Nerve 0, so 2 misses and costs patience (twice the same); a rival's price brings her down
      r.read = TALK.opts.some(o => /^\(Haggle\)/.test(o[0]) && o[2] && o[2].k);
      pick(/^\(Haggle\)/);
      r.missed = TRADE.h.ask === 3 && tradePat("store") < 100 && tradePat("store") > 0;
      pick(/^\(Rival\) Kord/);
      emit("ui", { dt: 0.016 });
      r.haggled = TRADE.h.ask === 2 && /<s>3<\/s>/.test($("trPrice").innerHTML);
      pick(/^Buy it/);
      r.bought = S.cr === 18 && S.decoys === 1 && tradeSt("store").stock.rattle === 3;
      pick(/^Suit sealant/); // a lowball far under the floor insults: the rest of her patience goes
      pick(/^\(Lowball\)/);
      r.insulted = tradePat("store") <= 0 && tradeSt("store").mood < 0.5 && !TALK.opts.some(o => /^\(Haggle\)/.test(o[0]));
      pick(/^Something else/);
      pick(/^I've got something/);
      pick(/^Rattle tin/);
      pick(/^Deal/);
      r.sold = S.decoys === 0 && S.cr === 19;
      pick(/^That's all/);
      r.cardGone = (endTalk(), $("trade").style.display === "none");
      talk("shop-loan", "loanIn", "ysa");
      pick(/^Lend me 10/);
      r.loan = S.cr === 29 && tradeDebt() === 12;
      talk("shop-debt", "debtIn", "kord");
      r.kordKnows = /12 cells, to Ysa/.test(TALK.p.chatLine);
      endTalk();
      r.saved = applySave(saveData()) !== false && tradeDebt() === 12;
      Object.assign(TRADE, { st: {}, debt: null, h: null });
      Object.assign(SWAY, { comp: {}, holds: {}, done: {} });
      MINDS.st = {};
      SK.stat.nrv = nrv;
      applySkills();
      S.cr = cr;
      [S.decoys, S.armor, S.hp] = stuff;
      return r;
    });
    check(
      "trade: a keeper's talk opens their stock with a ledger card; a haggle under the floor misses and tires them, a rival's price lowers it (struck through), buying takes cells and stock, a lowball under the floor insults, selling pays, a loan is owed and the debt collector knows it, and it saves",
      Object.values(trade).every(Boolean),
      trade,
    );
    // ---- minds (js/18wd-mind.js, content/minds.js): traits, feelings, memory, reading, snapping ----
    const minds = await iv(() => {
      const r = {},
        foc = SK.stat.foc,
        armed = S.armed;
      MINDS.st = {};
      introGo("shop-debt");
      const L = lifeOf("debtIn"),
        kord = lifeSpeaker(L, "kord"),
        stranger = { id: "nobody.x", name: "Nobody" };
      // the same person every time: written traits stay, unwritten ones come from the name and do not change
      r.written = mindOf(kord).key === "kord" && mindOf(kord).T.greed === 82;
      r.seeded = JSON.stringify(mindOf(stranger).T) === JSON.stringify(mindTraits("nobody.x"));
      // reading: Focus narrows the band, and the truth is inside it
      SK.stat.foc = 0;
      const wide = readOpt(kord, 50, 40, 100, "t");
      SK.stat.foc = 10;
      const tight = readOpt(kord, 50, 40, 100, "t");
      r.band = wide.hi - wide.lo > 0.5 && tight.hi - tight.lo < 0.1 && tight.lo <= 0.5 && tight.hi >= 0.5 && tight.k === "short";
      r.tells = /hot-headed/.test(mindTells(kord)) && /ledgers/.test(mindTells(kord));
      SK.stat.foc = 0;
      r.tellsLow = !/hot-headed/.test(mindTells(kord));
      // memory sets where anger rests; feelings slide back
      mindRemember(kord, "threatened", 2);
      for (let i = 0; i < 200; i++) mindTick(0.1);
      r.grudge = mindOf(kord).s.anger > 10 && mindOf(kord).s.trust < 45;
      // hard to set off: one insult does nothing; a hot one pushed and pushed fights; a skittish one runs instead
      S.armed = false;
      r.calm = mindProvoke(kord, "insult") === null;
      for (let i = 0; i < 8; i++) mindProvoke(kord, "threatFail");
      r.fights = mindOf(kord).s.last === "fight";
      const pawn = { id: "x.pk", name: "Pawn keeper" };
      r.flees = mindProvoke(pawn, "shot") === null && mindProvoke(pawn, "shot") === "flee"; // one shot frightens, the second sends him running
      // the talk box shows their tells, and an answer with a read carries the bar
      SK.stat.foc = 5;
      chatStart({ L, id: "kord", q: actorAt(L.sc, "kord", L.t) });
      r.box = $("dlgRead").textContent.length > 0;
      r.saved = applySave(saveData()) !== false && MINDS.st.kord && MINDS.st.kord.mem.length === 1;
      endTalk();
      SK.stat.foc = foc;
      S.armed = armed;
      MINDS.st = {};
      return r;
    });
    check(
      "minds: written and worked-out traits stay the same, Focus narrows the read band round the truth and shows more tells, memory sets a grudge, an insult alone sets nobody off but a hot one pushed fights and a skittish one runs, the talk box shows tells, and it saves",
      Object.values(minds).every(Boolean),
      minds,
    );
    // ---- sway (js/18we-sway.js, content/sway.js): bribes, appeals, threats, blackmail and holds, all Resist vs Lever ----
    const sway = await iv(() => {
      const r = {},
        was = { nrv: SK.stat.nrv, cr: S.cr, armed: S.armed, debt: TRADE.debt },
        crimes = [],
        off = on("crime", d => crimes.push(d));
      const fresh = () => ((MINDS.st = {}), (MINDS.ev = {}), Object.assign(SWAY, { comp: {}, holds: {}, done: {} }));
      const nerve = n => ((SK.stat.nrv = n), applySkills());
      const talk = (lvl, scene, id) => {
        if (LEVEL.id !== lvl) introGo(lvl);
        const L = lifeOf(scene),
          q = actorAt(L.sc, id, L.t);
        Object.assign(P, { x: q.x, y: q.y + 1 });
        chatStart({ L, id, q });
        return lifeSpeaker(L, id);
      };
      const has = re => TALK.opts.some(o => re.test(o[0]));
      const pick = re => {
        const i = TALK.opts.findIndex(o => re.test(o[0]));
        if (i < 0) return null;
        talkSkip();
        talkSel(i);
        talkPick(i);
        return TALK.p ? TALK.p.chatLine : "";
      };
      INTRO.on = false;
      INTRO.lock = null;
      fresh();
      nerve(0);
      S.armed = false;
      // the Dock warden: 3 cells is not enough for him, 6 is; the gate opens and stays open
      const dg = talk("well", "dockgate", "dg"),
        gate = DOORS[25 * MW + WELL_GEO.dock.gate[0]];
      S.cr = 10;
      r.ask = has(/^\(Ask\)/);
      pick(/^\(Ask\)/);
      r.bars = TALK.opts.filter(o => o[2] && o[2].k).length >= 6 && has(/^\(Gain\)/) && has(/^\(Threaten\)/);
      pick(/^\(Bribe\) 3/);
      r.bribeNo = S.cr === 10 && !has(/^\(Bribe\) 3/) && has(/^\(Bribe\) 6/) && mindOf(dg).s.pat < 100;
      pick(/^\(Bribe\) 6/);
      r.bribeYes = S.cr === 4 && gate.hold === 1 && SWAY.done.dockgate === 1;
      endTalk();
      introGo("well");
      r.stays = DOORS[25 * MW + WELL_GEO.dock.gate[0]].hold === 1;
      // persuasion: the same appeal fails at Nerve 0 and lands at Nerve 2, and again the same way; everyone has an appeal that fits
      fresh();
      r.persuade = !swayPush(dg, "persuade", "greed") && (fresh(), nerve(2), swayPush(dg, "persuade", "greed"));
      fresh();
      r.same =
        swayPush(dg, "persuade", "greed") &&
        JSON.stringify(swayWeigh(dg, "bribe", 3)) === JSON.stringify(swayWeigh(dg, "bribe", 3));
      r.fits = Array.from({ length: 30 }, (_, i) => ({ id: "stranger" + i })).every(
        q => Math.max(...Object.values(swayFit(q))) >= 60,
      );
      // a threat: a drawn gun and Body weigh in
      nerve(0);
      const t0 = swayWeigh(dg, "intimidate").lev;
      S.armed = true;
      r.threat = swayWeigh(dg, "intimidate").lev === t0 + 30;
      S.armed = false;
      // a failed bribe to someone loyal is a crime
      fresh();
      const sef = { id: "Sef", name: "Sef" };
      r.crime = !swayPush(sef, "bribe", 6) && crimes.some(c => c.kind === "bribe" && c.victim === sef);
      // rival prices: Hesk's board and the clinic patient's word
      emit("read", LEVELS["shop-store"].reads[0]);
      r.board = SWAY.comp.seal && SWAY.comp.seal.p === 5 && SWAY.comp.rattle.who === "Hesk";
      talk("shop-clinic", "clinicIn", "pt");
      pick(/^Where's a rattle/);
      r.gossip = SWAY.comp.rattle.p === 2 && SWAY.comp.rattle.who === "Kord";
      endTalk();
      // Kord: no blackmail without proof; with his ledger it fails at Nerve 0 (and he goes for you), lands at Nerve 4 and wins a hold:
      // a free tin, then his book wiped
      fresh();
      let kord = talk("shop-debt", "debtIn", "kord");
      r.noProof = !has(/^\(Blackmail\)/);
      endTalk();
      gainEvidence("kordLedger", 2);
      kord = talk("shop-debt", "debtIn", "kord");
      pick(/^\(Blackmail\)/);
      r.bmFail = !swayHold(kord) && mindOf(kord).s.last === "fight" && mindOf(kord).s.anger > 50;
      endTalk();
      MINDS.st = {};
      nerve(4);
      kord = talk("shop-debt", "debtIn", "kord");
      pick(/^\(Blackmail\)/);
      r.hold = !!swayHold(kord) && mindRemembers(kord, "blackmailed");
      S.cr = 0;
      pick(/^Show me/);
      pick(/^Rattle tin/);
      pick(/^\(Hold\)/);
      r.free = !!TRADE.h && TRADE.h.ask === 0 && (pick(/^Buy it/), tradeSt("debt").stock.rattle === 0);
      endTalk();
      TRADE.debt = { to: "loan", owed: 12, took: 10 };
      kord = talk("shop-debt", "debtIn", "kord");
      pick(/^\(Ask\)/);
      pick(/^\(Hold\)/);
      r.favour = !TRADE.debt && swayHold(kord).n === 2;
      endTalk();
      r.saved = applySave(saveData()) !== false && swayHold(kord) && SWAY.done.kordBook === 1;
      off();
      fresh();
      Object.assign(TRADE, { st: {}, debt: was.debt, h: null });
      nerve(was.nrv);
      S.cr = was.cr;
      S.armed = was.armed;
      return r;
    });
    check(
      "sway: the Dock warden takes 6 cells but not 3 and the gate stays open, appeals land by Nerve and the same way twice, everyone has an appeal that fits, a gun weighs in a threat, a failed bribe to the loyal is a crime, a price board and gossip teach rival prices, blackmailing Kord fails and makes him fight at Nerve 0 but wins a hold at Nerve 4 (a free tin, his book wiped), and it saves",
      Object.values(sway).every(Boolean),
      sway,
    );
    // ---- crime (js/18wf-crime.js, content/factions.js): witnesses, reports, heat, wanted, allies, refusals, fines ----
    const crime = await iv(() => {
      const r = {},
        cr = S.cr,
        armed = S.armed;
      MINDS.st = {};
      crimeClear();
      introGo("shop-debt");
      const L = lifeOf("debtIn"),
        kord = lifeSpeaker(L, "kord");
      // a crime done to Kord: he knows it was you, and (not loyal, not scared enough) goes to tell; it lands in time
      crimeAt({ kind: "hurt", sev: 3, x: P.x, y: P.y, victim: kord });
      r.remembers = mindRemembers(kord, "crime");
      r.going = CRIME.reports.some(q => q.p === kord);
      crimeReportTick(100);
      r.heat = heatOf("krediet") === 30 && wantedOf("krediet") === 1;
      // a shift later the heat reaches the krediet's ally, the wacht, at half
      CLOCK.m += CRIME_CFG.shift + 1;
      crimeReportTick(0.01);
      r.ally = heatOf("wacht") === 15;
      // a paid warden sees a takedown and keeps quiet; a loyal one reports it at once over the radio
      const paid = { id: "t.paid", name: "Warden" },
        loyal = { id: "t.loyal", name: "Warden" },
        td = { kind: "takedown", sev: 4 };
      mindRemember(paid, "paid", 1);
      crimeWitness({ o: { p: paid, x: P.x + 20, y: P.y }, c: 90 }, td);
      r.bribed = heatOf("wacht") === 15;
      crimeWitness({ o: { p: loyal, x: P.x + 20, y: P.y }, c: 90 }, td);
      r.loyal = heatOf("wacht") === 51 && wantedOf("wacht") === 2;
      // wanted 2 with the krediet: Kord won't trade, he wants it squared; paying clears it
      crimeHeat("krediet", 20);
      S.cr = 100;
      chatStart({ L, id: "kord", q: actorAt(L.sc, "kord", L.t) });
      const sq = TALK.opts.findIndex(o => /Square it/.test(o[0]));
      r.refuses = TALK.p === kord && kord.talk === crimeTalk && sq === 0 && !TALK.opts.some(o => /sell/.test(o[0]));
      talkPick(sq);
      r.fine = heatOf("krediet") === 0 && wantedOf("krediet") === 0 && S.cr < 100;
      endTalk();
      r.back = kord.talk !== crimeTalk;
      r.saved = applySave(saveData()) !== false && heatOf("wacht") === 51 && CRIME.lv.wacht === 2;
      // pushed too far, he steps out of his scene as a real person who comes at you
      S.armed = false;
      const L2 = lifeOf("debtIn"), // (loading remade the room's scenes)
        kord2 = lifeSpeaker(L2, "kord");
      mindOf(kord2).s.fear = 0; // (the hurt scared him; let that pass)
      mindOf(kord2).s.last = null;
      for (let i = 0; i < 8; i++) mindProvoke(kord2, "threatFail");
      r.lifted = L2.sc.actors.kord.hidden && PEOPLE.some(p => p.id === "debtIn.kord" && p.state === "brawl");
      S.cr = cr;
      S.armed = armed;
      crimeClear();
      MINDS.st = {};
      return r;
    });
    check(
      "crime: a witness remembers and reports, heat makes you wanted and reaches an ally a shift later, a paid witness keeps quiet, a loyal warden reports at once, a wanted keeper refuses until you pay, it saves, and a cast member who snaps steps out of the scene",
      Object.values(crime).every(Boolean),
      crime,
    );
    // ---- hands (js/18wg-hands.js): pickpocketing, locks with rings, keys, panels ----
    const hands = await iv(() => {
      const r = {},
        ref = SK.stat.ref,
        foc = SK.stat.foc,
        crimes = [];
      on("crime", c => crimes.push(c.kind));
      Object.assign(THIEF, { inv: {}, took: {}, open: {}, fried: {}, codes: [] });
      MINDS.st = {};
      INTRO.on = false;
      introGo("berth-row");
      const L = lifeOf("counter"),
        ketch = lifeSpeaker(L, "ketch");
      // behind Ketch as he counts: he is the one in reach, and the lift runs while E is held
      const behind = () => {
        const w = actorAt(L.sc, "ketch", L.t || 0);
        P.x = w.x - Math.cos(w.fa) * 0.8;
        P.y = w.y - Math.sin(w.fa) * 0.8;
        P.a = w.fa;
        P.cr = 1; // crouched: a stand-up E is for doors and talk
        MINDS.seen = mindsAbout();
        return pocketFind();
      };
      const lift = () => {
        pocketStart();
        let out = null;
        for (let i = 0; i < 400 && THIEF.pp; i++) out = pocketStep(0.05, true);
        return out;
      };
      SK.stat.ref = 0;
      const c0 = S.res;
      r.found = behind() && THIEF.cand.p === ketch;
      r.caught = lift() === "caught" && S.res === c0 && mindRemembers(ketch, "caught") && crimes.includes("pickpocket");
      // the same lift with steadier hands (and Ketch calm again) takes his cells
      MINDS.st = {};
      SK.stat.ref = 2;
      behind();
      r.took = lift() === "took" && S.res === c0 + 14 && THIEF.took.ketch === 1;
      // locks: no picks, no try; the docks gate is past bent picks; a ring per tier, each solved at its fixed spot
      introGo("well");
      const gate = LEVEL.locks[0];
      r.noPicks = /picks/.test(lockCant(gate) || "");
      handsGive("pick1");
      r.tooHard = /past your hands/.test(lockCant(gate) || "");
      introGo("berth-row");
      const L2 = LEVEL.locks.find(l => l.tier === 2),
        D = DOORS[L2.y * MW + L2.x];
      P.x = L2.x + 0.5;
      P.y = L2.y - 0.6;
      P.a = Math.PI / 2;
      lockUse(L2, () => (D.hold = 1), L2.x + 0.5, L2.y + 0.5);
      r.opened = !!THIEF.ui;
      THIEF.ui.at = (lockSpot(L2, 0) + 0.5) % 1; // a miss first: it scrapes and counts
      lockTick(0);
      lockSet();
      r.miss = THIEF.ui && THIEF.ui.miss === 1;
      for (let i = 0; i < 4 && THIEF.ui; i++) {
        THIEF.ui.at = lockSpot(L2, THIEF.ui.ring);
        lockTick(0);
        lockSet();
      }
      r.picked = !THIEF.ui && lockOpen(L2) && D.hold === 1;
      // a key opens at once: the Dry Cell's toilets with the barkeep's key
      introGo("dry-cell");
      handsGive("dryKey");
      const T = LEVEL.locks[0];
      lockUse(T, null, T.x + 0.5, T.y + 0.5);
      r.key = !THIEF.ui && lockOpen(T);
      // a panel by the docks gate opens it: a jack, Focus for the budget, the cheapest route walked
      introGo("well");
      handsGive("jack");
      SK.stat.foc = 10;
      const pn = LEVEL.panels.find(p => /^door/.test(p.does));
      P.x = pn.x;
      P.y = pn.y + 0.5;
      panelUse(pn);
      const g = THIEF.ui && THIEF.ui.g;
      r.panelOpen = !!g;
      for (let k = 1; g && k < g.route.length && THIEF.ui; k++) {
        const a = g.route[k - 1],
          b = g.route[k];
        panelMove((b % g.n) - (a % g.n), ((b / g.n) | 0) - ((a / g.n) | 0));
      }
      const GD = DOORS[25 * MW + gate.x];
      r.panelDoor = !THIEF.ui && GD.hold === 1 && lockOpen(gate);
      r.saved = applySave(saveData()) !== false && THIEF.inv.pick1 === 1 && THIEF.open["dry-cell:11,9"] === 1;
      SK.stat.ref = ref;
      SK.stat.foc = foc;
      P.cr = 0;
      MINDS.st = {};
      Object.assign(THIEF, { inv: {}, took: {}, open: {}, fried: {}, codes: [] });
      return r;
    });
    check(
      "hands: a lift behind Ketch is felt with slow hands and takes his cells with steadier ones, no picks no try, a tier-5 gate past bent picks, a lock's rings solved at their fixed spots (a miss counted), a key opens at once, a panel's cheapest route opens the docks gate, and it saves",
      Object.values(hands).every(Boolean),
      hands,
    );
    // ---- the Well reads as clean architecture (content/levels/well.js, js/04d-berth.js, the far copies in 13-walk) ----
    const clean = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("well");
      // no lettering: no neon or lettered sign anywhere in the Well; the units and the bar are marked by their light
      r.noLetters = !PROPS.some(p => /^neon|^signBox/.test(p.m)) && !WTEX.A.up.c.some(c => c >= 16);
      // lined up: one world-aligned concrete look for every plain wall, and two floor looks (the slab, the stair's treads) besides the lift's
      const fl = new Set();
      for (let y = 0; y < 28; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === ".") fl.add(CFL[y * MW + x]);
      r.lined = WV.well.every(t => t.wa) && WTEX.w.wa && WTEX.uLoanD.up === WTEX.w && fl.size >= 3; // the slab, the treads, the lane to the docks (and the plaza's painted stains)
      // far copies: every texture has 64, 32, 16 and 8; the 16 copy of the Well's concrete keeps its joints whole (a full row and
      // column) and has no lone specks of another colour
      const c3 = WTEX.w.c3;
      let row = true,
        specks = 0;
      for (let i = 0; i < 16; i++) row = row && c3[i] === 15 && c3[i * 16] === 15;
      for (let y = 1; y < 16; y++)
        for (let x = 1; x < 16; x++) {
          const q = y * 16 + x; // (a strip of pipe is a line and stays: a speck is unlike what is on every side of it)
          if ([q - 1, q + 1, q - 16, q + 16].every(o => o % 16 === 0 || o > 255 || c3[o] !== c3[q])) specks++;
        }
      r.far = WTEX.w.mc.length === 4 && FLT[0][0].ms[3].length === 64 && row && specks === 0;
      // a unit's front is the face of the terrace over it (`faces`): from the market terrace, the loan sharks' door is drawn
      // under the top gallery's edge, its lit transom glowing
      Object.assign(P, { x: 7.5, y: 20.5, ex: 7.5, ey: 20.5, a: Math.PI, vx: 0, vy: 0 });
      renderWalk();
      let lit = 0; // the transom's glowing texels in the middle column (a glow keeps its colour 3 at any light)
      for (let y = 0; y < HZ; y++) if (FB[y * W + (W >> 1)] >= XE) lit++;
      r.faces = !!CUR.faces && WTEX[CUR.faces[20 * MW + 4]] === WTEX.uLoanO && lit >= 2;
      // lit by its lamps: a lamp over every bay's door on both floors, pools on a dark ground, lamplight amber
      r.lit = LEVEL.lamps.length >= 60 && LEVEL.amb >= 1.5 && LEVEL.warm > 0 && CUR.litz === CUR.high.from; // (the tall hall over that has its own looks: `high`)
      return r;
    });
    check("well clean: no neon lettering; the units and the bar are marked by their light", clean.noLetters, clean);
    check(
      "well clean: one world-aligned hull plate for every plain wall, one slab and one tread look on the floors",
      clean.lined,
      clean,
    );
    check("far copies: textures have 16 and 8 copies that keep the Well's joints whole and drop lone specks", clean.far, clean);
    check(
      "faces: a terrace's face takes a unit's front (level key `faces`), plain concrete above its first storey",
      clean.faces,
      clean,
    );
    check(
      "well clean: a lamp over every bay, pools of amber light on a dark ground, walls lit up to the old roof (`litz`)",
      clean.lit,
      clean,
    );
    // ---- far floor lines: the lit teal lane from the lift runs on down the docks corridor, not cut off a few cells ahead
    // (floors take a copy along x and along y apart: 04-surfaces ripMaps, 13-walk drawFloors / planeSpan) ----
    const lane = await iv(() => {
      INTRO.on = false;
      introGo("well");
      const far = [];
      for (const x of [17.6, 19.1, 21.3]) {
        Object.assign(P, { x, y: 25.5, ex: x, ey: 25.5, a: 0, pitch: 0, vx: 0, vy: 0 });
        renderWalk();
        let d = 0; // the farthest lit floor pixel in the middle columns, in cells ahead
        for (let y = Math.ceil(HZ) + 1; y < H; y++)
          for (let c = (W >> 1) - 2; c <= (W >> 1) + 2; c++) if (FB[y * W + c] >= XE) d = Math.max(d, (CHt * FV) / (y - HZ));
        far.push(+d.toFixed(1));
      }
      const R = FLOOR_TEX.dockF[0].rip || ripMaps(FLOOR_TEX.dockF[0]);
      return { far, reach: far.every(d => d > 10), keep: R.c[12].includes(27) && !!R.f[15] }; // squeezed along the lane it stays lit; squeezed both ways it dithers in
    });
    check(
      "far floor lines: the Well's lit lane runs on 10+ cells ahead of you wherever you stand on it, and the floor's far copies keep it",
      lane.reach && lane.keep,
      lane,
    );
    // ---- open shop doors show the room behind them, baked from the shop's own data (js/13r-inside.js) ----
    const insd = await iv(() => {
      INTRO.on = false;
      introGo("well");
      const look = (x, y, a) => {
        Object.assign(P, { x, y, ex: x, ey: y, a, pitch: 0, vx: 0, vy: 0 });
        renderWalk();
        const cx = W >> 1,
          seen = new Set(),
          px = [];
        for (let yy = HZ - 28; yy < HZ + 20; yy++)
          for (let xx = cx - 14; xx < cx + 14; xx++) (seen.add(FB[yy * W + xx]), px.push(FB[yy * W + xx]));
        return { n: seen.size, px };
      };
      const hash = () => {
        let h = 0;
        for (let i = 0; i < FB.length; i++) h = (h * 31 + FB[i]) | 0;
        return h;
      };
      const r = {},
        a = look(10.5, 5, -Math.PI / 2),
        b = look(10.0, 5, -Math.PI / 2);
      r.colours = a.n;
      r.parallax = a.px.filter((v, i) => v !== b.px[i]).length;
      r.doors = (LEVEL.insides || []).length;
      Object.assign(P, { x: 20, y: 8, ex: 20, ey: 8, a: 1.5, pitch: 0 });
      renderWalk();
      const on = hash();
      INSIDE.on = false;
      renderWalk();
      r.noDoorSame = on === hash();
      Object.assign(P, { x: 10.5, y: 5, ex: 10.5, ey: 5, a: -Math.PI / 2 });
      renderWalk();
      const off = hash();
      INSIDE.on = true;
      renderWalk();
      r.flagChanges = off !== hash();
      return r;
    });
    check(
      "open shop doors: the opening shows the shop's own room (many colours, not a flat panel), it shifts when you step sideways, a view with no door is the same with the feature off, and the five shops and the bar's stair are listed",
      insd.colours >= 8 && insd.parallax > 20 && insd.noDoorSame && insd.flagChanges && insd.doors === 7,
      insd,
    );
    // ---- every way in shows where it leads (content/views/), and the Well goes on up to its own roof (`high`, js/13wb-hallkit.js) ----
    const ways = await iv(() => {
      INTRO.on = false;
      const r = { lost: [], blind: [] };
      for (const id in LEVELS)
        for (const d of LEVELS[id].insides || []) if (!LEVELS[d.shop] && !VIEWS[d.shop]) r.lost.push(id + ">" + d.shop);
      for (const id of ["dry-cell", ...Object.keys(LEVELS).filter(i => i.startsWith("shop-"))])
        if (!(LEVELS[id].insides || []).length) r.blind.push(id);
      introGo("well");
      const B = insideBox("bar-stair");
      r.down = B.z0 < -1 && B.layers.length > 0;
      // a ray down the stair meets a tread lower than the lobby's floor
      insideStair(B, 0.77, -0.77, 1);
      r.steps = insideStair(B, 0.77, -0.77, 1) > 1.2;
      r.tall =
        CUR.ceil >= 14 &&
        CUR.high.rows.every(row => row.every(k => WTEX[k])) &&
        YARD_KIT.skybridge({ len: 9, gap: [3, 5] }).length > 20;
      // far off, a wall's seams stay: a block with a dark line in it is darker than its main colour, and a rail is a pixel wide at least
      r.thin = [
        [0, 0],
        [90, 0],
        [90, 0.2],
        [0, 0.2],
      ];
      const q = r.thin.map(p => [...p]);
      thinQuad(q);
      const ys = q.map(p => p[1]);
      r.thin = Math.max(...ys) - Math.min(...ys);
      return r;
    });
    check(
      "every way in shows where it leads: each open door has its room or view, the shops and the bar look out on the hall, the bar's stair goes down; the Well's upper storeys have their looks; a far rail is a whole pixel",
      !ways.lost.length && !ways.blind.length && ways.down && ways.steps && ways.tall && ways.thin >= 0.99,
      ways,
    );
    // ---- the look of the places: walls that line up (04-surfaces), lamps that colour what they light (04a-light), glows that stay
    // in front of nothing, a shop's room seen straight through its door (13r-inside) ----
    const lookOf = await iv(() => {
      INTRO.on = false;
      const r = { twins: 0, faces: 0, doors: 0, hung: 0, cut: 0 };
      // a door's leaf is one piece from its middle to its foot, no wall's base strip across it
      r.short = Object.entries({ W: WTEX.W, V: WTEX.V, uShutD: WTEX.uShutD, uLitD: WTEX.uLitD, ...DOOR_LEAF })
        .filter(([k, t]) => k !== "L" && t.c[59 * 64 + 23] !== t.c[32 * 64 + 23])
        .map(e => e[0]);
      for (const id in LEVELS) {
        useLevel(id);
        if (window.gc) gc(); // every level's textures at once would fill the memory
        transitUnwall();
        for (let y = 1; y < MH; y++)
          for (let x = 1; x < MW; x++) {
            if (MAP[y][x] !== "#") continue;
            for (let f = 0; f < 4; f++) {
              const side = f >> 1,
                t = wallTex(x, y, side, f & 1);
              r.faces++;
              if (t !== CUR.pool[0] && t === (side ? wallTex(x - 1, y, 1, f & 1) : wallTex(x, y - 1, 0, f & 1))) r.twins++; // the same fitting next door
              if (HUNG.has((y * MW + x) * 4 + f) && t !== CUR.pool[0]) r.hung++;
              // over the first storey: no fitting a low ceiling cuts off, nothing that belongs at hand height
              if (!CUR.pool.includes(t)) continue;
              const o = wallOver(x, y, side, f & 1),
                [sx, sy, sz] = faceSpot(x, y, side, f & 1, FACE);
              if (o !== CUR.pool[0] && (o.low || ceilAt(sx, sy) - sz < 1.9)) r.cut++;
            }
          }
        for (const [x, y] of LEVEL.doors || [])
          for (let f = 0; f < 4; f++) if (MAP[y][x] === "D" && CUR.pool.indexOf(wallTex(x, y, f >> 1, f & 1)) > 0) r.doors++;
      }
      r.up = WV.club.every(t => t.up === CLUB_UP); // no wooden boards up by the ceiling
      // the room behind an open door: where the ray crosses the door's cell, as the eye ray itself has it, seen from all sides
      introGo("well");
      const real = insidePixel;
      let bend = 0,
        seen = 0;
      insidePixel = (x, y, rx, ry, p, u, z, d) => {
        const lx = CX + rx * p,
          ly = CY + ry * p,
          a = lx * d.rx + ly * d.ry; // how far to the right it crosses the door's plane
        bend = Math.max(bend, Math.abs(((a - Math.floor(a)) % 1) - u));
        seen++;
        return real(x, y, rx, ry, p, u, z, d);
      };
      for (const d of LEVEL.insides) {
        const [cx, cy] = d.cell,
          [dx, dy] = d.dir;
        Object.assign(P, { x: cx + 0.5 - dx * 1.4, y: cy + 0.5 - dy * 1.4, a: Math.atan2(dy, dx) + 0.2, pitch: 0, vx: 0, vy: 0 });
        P.ex = P.x;
        P.ey = P.y;
        renderWalk();
      }
      insidePixel = real;
      r.bend = +bend.toFixed(3);
      r.seen = seen;
      // a wall well in front of a lamp shows none of its glow, one just before it nearly all
      r.glow = [haloBehind(0.4), haloBehind(0.97) > 0.85];
      // lamplight: grey plate takes the lamp's colour, painted orange keeps its own, deep shadow, raw and glowing shades take none
      introGo("berth-row");
      const amber = lampHue({ c: [255, 190, 130] }),
        blue = lampHue({ c: [40, 75, 255] });
      r.hue = amber[0] > 1.2 && amber[2] < 0.7 && blue[2] > 1 && blue[2] / blue[0] < 2;
      r.none =
        LITM[0] === 0 && LITM[15] === 0 && LITM[XE] === 0 && LITM[shade(14, 9, 0, 0)] === 0 && LITM[shade(14, 1, 0, 0)] > 0.2;
      const hues = lampHues();
      r.lit = hues.some((v, i) => i % 4 === 3 && v > 0.6);
      r.patina = PATINA.wall.some(v => v) && PATINA.flat.some(v => v) && PATINA.fine.some(v => v);
      return r;
    });
    check(
      "walls line up: no fitting twice in a row, plain plate round every door and behind what hangs on a wall, no boards by a club's ceiling, no fitting cut off by a low ceiling; every door's leaf reaches the floor; a shop's room is seen straight; glows don't show through walls; lamps colour what they light",
      lookOf.faces > 2000 &&
        !lookOf.twins &&
        !lookOf.doors &&
        !lookOf.hung &&
        !lookOf.cut &&
        !lookOf.short.length &&
        lookOf.up &&
        lookOf.seen > 500 &&
        lookOf.bend < 0.01 &&
        lookOf.glow[0] === 0 &&
        lookOf.glow[1] &&
        lookOf.hue &&
        lookOf.none &&
        lookOf.lit &&
        lookOf.patina,
      lookOf,
    );
    // people: a face at twice the detail (a black eye, a mouth, a plain nose; also in a turned head), skin in its own tones, a
    // spot to face is a spot and not degrees, arms alone in a loop keep a seated body in its seat, and nobody in a life scene
    // cuts more than 4 cm into furniture, a stall or each other
    const folk = await iv(() => {
      const r = {},
        look = { skin: 4, suit: 9, dark: 8, acc: 4, hair: 0, style: "short" },
        shown = m => new Set([...m.faces].filter((v, i) => i % 6 === 5).map(v => v & 63));
      r.skin = shade(fleshCode(4), 0, 0, 0) >= XS && fleshCode(15) === 15 && FLESH.rgb.length * NL + XS === XN && XN <= 2047;
      r.eyes = [undefined, [0.4, 0.2, 0]].every(h => {
        const c = shown(voxPerson(look, "idle", undefined, h, h && {}));
        return c.has(FLESH.line) && c.has(fleshCode(4)) && ![...c].some(v => v >= 32 + FLESH.rgb.length);
      });
      // from in front, line by line: two black eyes, and a nose that is only a bump in plain skin colour (its size in voxels)
      const front = o => {
        const { X, Y, Z, g } = voxPerson({ ...look, hair: 12, ...o }, "idle").raw,
          rows = [];
        for (let z = Z - 1; z > Z * 0.7; z--) {
          const row = [];
          for (let x = 0; x < X; x++)
            for (let y = Y - 1; y >= 0; y--)
              if (g[(z * Y + y) * X + x] !== 255) (row.push([y, g[(z * Y + y) * X + x]]), (y = -1));
          rows.push(row);
        }
        return rows;
      };
      r.black = front({}).some(w => w.filter(q => q[1] === 0).length === 2);
      // the sculpted head (03c-heads): round (narrower at the jaw and the crown than at the cheeks), eyes set back, a nose that is a
      // bump in plain skin, a shape of their own for other people and yours as you made it, whole eyes in a turned head
      const B = HEAD_BOX,
        you = { ...LOOK, ...look, you: true, hair: 12 },
        at = (S, x, v, c) => S.g[((c + B.c) * B.Y + v + B.v) * B.X + x + B.s],
        nearest = (S, x, c) => [2, 1, 0, -1, -2, -3, -4].find(v => at(S, x, v, c) !== 255),
        sk = fleshCode(4),
        S1 = headSculpt(you, {}, sk),
        wide = c => [...Array(B.X)].filter((_, i) => at(S1, i - B.s, -5, c) === sk).length;
      r.round = wide(0) < wide(4) && wide(4) < wide(8) && at(S1, -6, 0, 8) === 255;
      r.nose = [0, 1, 2].every(nose => {
        const S = headSculpt({ ...you, nose }, {}, sk);
        return (
          nearest(S, -1, 8) === nose - 1 && at(S, -1, nose - 1, 8) === sk && nearest(S, 2, 10) === -2 && at(S, 2, -2, 10) === 0
        );
      });
      r.own =
        headSculpt(you, {}, sk) === S1 &&
        new Set([1, 2, 3, 5, 6, 7, 9, 10].map(suit => JSON.stringify(headCut({ ...look, suit })))).size > 5 &&
        headCut({ ...you, suit: 3 }).chin === headCut(you).chin;
      // how much of a model glows as an eye does (in voxel sides, however they are merged)
      const eyes = m => {
          const f = m.faces,
            LX = m.X + 1,
            at3 = i => [i % LX, ((i / LX) | 0) % (m.Y + 1), (i / LX / (m.Y + 1)) | 0],
            len = (a, b) => at3(a).reduce((n, v, k) => n + Math.abs(v - at3(b)[k]), 0);
          let area = 0;
          for (let k = 0; k < f.length; k += 6) if ((f[k + 5] & 63) === 27) area += len(f[k], f[k + 1]) * len(f[k], f[k + 3]);
          return area;
        },
        lit = { ...you, imp: "both" };
      r.turned = [0, 0.4, 0.9].every(yaw => eyes(voxPerson(lit, "idle", undefined, [yaw, 0.2, 0])) >= 6);
      // it shades by the way its surface turns, not by the side of each voxel (softShades): its faces carry a step of softTurn
      r.soft = voxPerson(you, "idle").faces.filter((v, i) => i % 6 === 5 && v >> 6 > 3).length > 300;
      r.styles =
        new Set(
          ["short", "buzz", "fringe", "long", "ponytail", "bun", "crest", "mohawk", "afro", "monk", "bald"].map(style =>
            headSculpt({ ...you, style }, {}, sk).g.join(""),
          ),
        ).size === 11;
      const words = "look 3 4 5".split(" ").slice(1);
      r.spot =
        posWords(words, 0, "face").p.y === 4 &&
        posWords(["36", "pose"], 0, "face").p.deg === 36 &&
        posWords(words, 0, true).p.deg === 3;
      r.bad = [];
      for (const id of ["berth-row", "dry-cell", "shop-clinic", "docks", "well"]) {
        introGo(id);
        if (window.gc) gc(); // every level's textures at once would fill the memory
        for (const L of LIFE.list)
          for (const c of actClips(L.sc, L.sc.dur * 0.4))
            if (c.deep > 4) r.bad.push(`${id} ${L.id}: ${c.who}'s ${c.part} into ${c.into} ${c.deep} cm`);
        if (id !== "dry-cell") continue;
        const sc = lifeOf("musician").sc,
          s = actorAt(sc, "mu", 2),
          B = castBody(sc, "mu", s, 2),
          st = PROPS.find(p => p.m === "stoolHigh"),
          at = { m: st.mm, x: st.x, y: st.y, fa: 0, oz: st.z, lean: null };
        r.seated = s.loop.poses.every(p => p.startsWith("sit+"));
        // someone standing right through a thin seat is deep in it, however thin it is
        r.thin = clipDepths({ ...B, m: voxPerson(look, "idle"), oz: 0.156 }, [at])[0].deep > 10;
      }
      return r;
    });
    check(
      "people: sculpted heads (round, each their own, eleven kinds of hair), black eyes, a plain nose, real skin tones, a face turned to a spot looks at it, seated people stay in their seats, and nobody in a life scene cuts into furniture or each other (4 cm)",
      folk.skin &&
        folk.eyes &&
        folk.black &&
        folk.round &&
        folk.nose &&
        folk.own &&
        folk.turned &&
        folk.soft &&
        folk.styles &&
        folk.spot &&
        folk.seated &&
        folk.thin &&
        !folk.bad.length,
      folk,
    );
    // ---- the Well's market floor: the bar is one front among many (content/levels/well.js, content/life/well.js) ----
    const market = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("well");
      const G = WELL_GEO,
        SH = G.shops,
        ids = Object.keys(SH).filter(k => SH[k].n);
      // ten trades on the plaza besides the bar: wall fronts and bays with their own looks, a galley bay with a counter, four stalls in two rows
      r.trades = ["noodle", "water", "repair", "parts", "suits", "pawn", "board", "broth", "packs", "cloth", "ration"].every(
        k => SH[k],
      )
        ? true
        : ids;
      r.fronts =
        WTEX[CUR.faces[4 * MW + 8]] === WTEX.uWatD &&
        WTEX[CUR.faces[12 * MW + 7]] === WTEX.uRepD &&
        WTEX[CUR.faces[12 * MW + 24]] === WTEX.uPartD &&
        WTEX[CUR.faces[16 * MW + 11]] === WTEX.uFoodW &&
        MAP[2][10] === "O" && // the pawn counter's door, open
        MAP[2][9] === "p";
      r.stalls =
        G.stalls.length === 4 &&
        G.stalls.every(s => PROPS.some(p => /^stall/.test(p.m) && Math.hypot(p.x - s.x, p.y - s.y) < 0.1)) &&
        new Set(PROPS.filter(p => /^stall/.test(p.m)).map(p => p.m)).size >= 4;
      r.goods = ["bayRoof", "potStove", "waterTank", "workbench", "scrapHeap", "barStool", "noticeBoard"].every(m =>
        PROPS.some(p => p.m === m),
      );
      // every trade has a lamp of its own within reach, and the plaza's lamps come in many colours (the bar's amber is one of them)
      const near = (x, y, d) => LEVEL.lamps.filter(l => Math.hypot(l.x - x, l.y - y) < d);
      r.lit = ids.every(k => near(SH[k].x, SH[k].y, 1.6).length > 0);
      r.colours = new Set(LEVEL.lamps.filter(l => l.y < 15 && l.x > 8 && l.x < 24 && l.hang).map(l => l.c.join())).size >= 8;
      // people work them: someone stands within reach of at least nine of the trades, and each has a talk
      const folk = [];
      for (const L of LIFE.list)
        for (const id of L.sc.order) {
          const a = L.sc.actors[id];
          if (a && !a.item && !a.prop && !a.hidden) folk.push(actorAt(L.sc, id, 0.01));
        }
      const manned = ids.filter(k => folk.some(f => Math.hypot(f.x - SH[k].x, f.y - SH[k].y) < 1.7));
      r.manned = manned.length >= 9 ? true : manned;
      // the axis from the stair's foot to the bar stays clear, and the bar's door is still where the quest points
      let clear = true;
      for (let y = 9.5; y > 3.2; y -= 0.25)
        for (const x of [15.2, 16, 16.8])
          if (PROPS.some(p => p.hx > 0 && Math.abs(p.x - x) < p.hx + 0.2 && Math.abs(p.y - y) < p.hy + 0.2)) clear = false;
      r.axis = clear;
      // you can walk the west lane behind the stalls, from the water kiosk to the repair shop
      Object.assign(P, { x: 10.6, y: 5, a: Math.PI / 2, vx: 0, vy: 0 });
      keys.KeyW = true;
      sim(4);
      keys.KeyW = false;
      r.lane = P.y > 10 ? true : [P.x, P.y];
      return r;
    });
    check(
      "well market: ten trades round the plaza besides the bar (noodle counter, water kiosk, repair shop, parts, suit patcher, pawn counter, job boards, four stalls), each with its own front, light, goods and people; the axis to the bar stays clear",
      Object.values(market).every(v => v === true),
      market,
    );
    // ---- round 4: the Well is a ship's hall, not a mall (content/levels/well.js, content/life/well.js, js/04d-berth.js) ----
    const station = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("well");
      const G = WELL_GEO,
        fh = (x, y) => CUR.fh[y * MW + x];
      // no drain (it read as a waste pit) on the plaza
      r.noDrain = !PROPS.some(p => p.m === "drainGrate");
      // every shop with a keeper is a bay: three open cells at the level of the floor before it, a counter at its mouth, a roof
      // of plate (the plaza's, cut into a terrace) or a low ceiling of its own (the top galleries', cut into the outer wall)
      const bays = Object.entries(G.bays);
      r.bays =
        bays.length === 5 &&
        bays.every(([, b]) => b.cells.length === 3 && b.cells.every(([x, y]) => MAP[y][x] === "." && fh(x, y) === b.h));
      r.roofed = bays.every(([, b]) =>
        b.cells.every(([x, y]) =>
          b.ceil ? CUR.ch[y * MW + x] === b.h + b.ceil : PROPS.some(p => p.m === "bayRoof" && (p.x | 0) === x && (p.y | 0) === y),
        ),
      );
      r.counters = bays.every(([, b]) =>
        PROPS.some(p => p.m === "counterShop" && b.cells.some(([x, y]) => Math.hypot(p.x - x - 0.5, p.y - y - 0.5) < 0.75)),
      );
      // the keepers stand inside (the clerk, the store keeper, the cook, the fixer, the parts trader), their customers outside;
      // each stall keeper stands in her booth
      const at = id => {
        for (const L of LIFE.list) if (L.sc.actors[id]) return actorAt(L.sc, id, 0.01);
      };
      const inBay = (b, id) => {
        const f = at(id);
        return !!f && G.bays[b].cells.some(([x, y]) => (f.x | 0) === x && (f.y | 0) === y);
      };
      const keepers = { hall: "clerk", store: "kp", noodle: "ck", repair: "tk", parts: "tr" };
      r.inside = Object.entries(keepers).every(([b, id]) => inBay(b, id))
        ? true
        : Object.entries(keepers)
            .filter(([b, id]) => !inBay(b, id))
            .map(v => v[1]);
      r.outside = [
        ["hall", "q1"],
        ["store", "by"],
        ["noodle", "et"],
        ["parts", "pb"],
      ].every(([b, id]) => at(id) && !inBay(b, id));
      r.booths = ["ka", "kb", "kc", "kr"].every((id, i) => {
        const f = at(id),
          st = G.stalls[[0, 1, 2, 3][i]];
        return f && Math.hypot(f.x - st.x, f.y - st.y) < 0.3;
      });
      // you can walk into a bay through the open end of its mouth (a room, not a picture): the repair shop's
      Object.assign(P, { x: 9.6, y: 12.9, a: Math.PI, vx: 0, vy: 0 });
      keys.KeyW = true;
      sim(1.5);
      keys.KeyW = false;
      r.walkIn = P.x < 8.9 ? true : [P.x, P.y];
      // a ship's structure: the piers are braced steel frames (tile I), a girder crosses the hall on every pair, the walls are
      // hull plate with a rib on each cell edge and a pipe run, no cloth awnings anywhere, hazard strips at the stair heads
      r.frames = G.piers.every(([x, y]) => MAP[y][x][0] === "I" && MAP[y][G.W - 1 - x][0] === "I") && !!WTEX.I.up;
      r.girders =
        PROPS.filter(p => p.m === "girder4" && p.z + fh(p.x | 0, p.y | 0) > 6).length === 5 && // the deck's edge; over the hall the roof's own frames
        LEVEL.yard.models.filter(m => m.kit === "roofframe" && m.at[2] === LEVEL.ceil).length >= 4;
      r.plate = WTEX.w.wa && WV.well.length > 1 && WV.well.every(t => t.wa);
      r.noCloth = !PROPS.some(p => /^awning/.test(p.m)) && !PROP_M.awning2;
      r.hazard = PROPS.filter(p => p.m === "hazardStrip").length >= 8;
      return r;
    });
    check(
      "well, a station: no drain on the plaza; the shops with a keeper are bays (roofed, a counter at the mouth) with the keeper inside and the customers outside, stall keepers in their booths; you can walk into a bay; truss piers, roof girders, hull plate, hazard strips, no awnings",
      Object.values(station).every(v => v === true),
      station,
    );
    // the Dry Cell: nothing loose on the floor that isn't furniture, the hull's pipes run through it
    const barTidy = await iv(() => {
      INTRO.on = false;
      introGo("dry-cell");
      return {
        noScrap: PROPS.filter(p => p.m === "scrap").length <= 1, // one: the broken stool's seat (round 5)
        pipes: PROPS.filter(p => p.m === "pipeRun").length >= 6,
      };
    });
    check(
      "dry cell: no scrap heap on the bar's floor (but the one broken stool); a pipe run along its south wall",
      barTidy.noScrap && barTidy.pipes,
      barTidy,
    );
    // people at a table sit at it: their chair is pulled right in and both hands of the "table" arms land on the table top
    const seated = await iv(() => {
      const bad = [],
        K = PS * VS,
        reach = ARM_POSES.table[1][1] * K;
      let n = 0;
      for (const lv of ["dry-cell", "berth-row"]) {
        INTRO.on = false;
        introGo(lv);
        sim(0.2);
        for (const L of LIFE.list)
          for (const a of L.sc.order) {
            const s = actorAt(L.sc, a, L.t);
            if (!/^sit/.test(s.pose || "")) continue;
            const t = PROPS.find(p => /^(tableR|rtable|desk)/.test(p.m) && Math.hypot(p.x - s.x, p.y - s.y) < 0.8);
            if (!t) continue;
            n++;
            const hx = s.x + Math.cos(s.fa) * reach - t.x,
              hy = s.y + Math.sin(s.fa) * reach - t.y,
              onTop = Math.abs(hx) < t.hx && Math.abs(hy) < t.hy && (!/^(tableR|rtable)/.test(t.m) || Math.hypot(hx, hy) < t.hx),
              chair = PROPS.some(p => /chair/.test(p.m) && Math.hypot(p.x - s.x, p.y - s.y) < 0.06);
            if (!onTop || !chair) bad.push([lv, a, +hx.toFixed(2), +hy.toFixed(2), chair]);
          }
      }
      return { n, bad };
    });
    check(
      "seated at a table (Dry Cell, Berth Row): each sits on a chair pulled in, the forearms reach the table top",
      seated.n >= 7 && !seated.bad.length,
      seated,
    );
    // Berth Row: the hall's west end is a sealed bulkhead (tile F), hazard strips before it and on the lift's sill; the walls keep their looks
    const rowEnd = await iv(() => {
      INTRO.on = false;
      introGo("berth-row");
      const hz = PROPS.filter(p => p.m === "hazardStrip");
      return {
        bulkhead: MAP[7][0] === "F" && MAP[8][0] === "F" && !!WTEX.F,
        strips: hz.filter(p => p.x < 2).length === 2 && hz.filter(p => p.x > 31).length === 2,
      };
    });
    check(
      "berth row: a sealed bulkhead at the hall's west end, hazard strips before it and on the lift's sill",
      rowEnd.bulkhead && rowEnd.strips,
      rowEnd,
    );
    // ---- the way to the docks: a cargo corridor off the deck that ends in the shut docks gate ----
    const docks = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("well");
      const D = WELL_GEO.dock,
        fh = (x, y) => CUR.fh[y * MW + x];
      let open = true;
      for (let x = D.x0; x <= D.x1; x++) for (let y = D.y0; y <= D.y1; y++) if (MAP[y][x] !== "." || fh(x, y) !== 3) open = false;
      r.corridor = open && D.x1 - D.x0 >= 8 && D.y1 - D.y0 === 2; // long, three cells wide (cargo), level with the deck
      // its own lower ceiling (and the lift car's): per-cell ceilings on these cells only, the hall keeps its roof
      r.ceils =
        !!CUR.ch &&
        CUR.ch[25 * MW + 35] === 5 &&
        CUR.ch[25 * MW + 20] === 7 && // the deck, and the tall hall it looks out on
        CUR.ch[12 * MW + 16] === LEVEL.ceil &&
        LEVEL.ceil > 12 &&
        Math.abs(CUR.ch[29 * MW + 15] - 4.2) < 0.01;
      // marked by colour: the banded wall, the lit lane on the floor from the lift, cold lamps; pipes, trolleys and cargo in it
      r.signs =
        MAP[D.y0 - 1][35] === "d" &&
        MAP[D.y1 + 1][35] === "d" &&
        CFL[25 * MW + 35] === FLOOR_TEX.dockF[0] &&
        CFL[25 * MW + 20] === FLOOR_TEX.dockF[0] &&
        LEVEL.lamps.filter(l => l.x > 30 && l.c[2] > l.c[0]).length >= 3;
      r.cargo =
        PROPS.filter(p => p.m === "trolley").length >= 2 &&
        PROPS.filter(p => p.m === "pipeRun").length >= 8 &&
        PROPS.some(p => p.m === "cargoBox" && p.x > 30);
      // the gate at its end is shut: wall cells with the gate's look, and walking at it stops you
      const GD = DOORS[25 * MW + D.x1 + 1];
      r.gate = [D.y0, D.y1].every(y => MAP[y][D.x1 + 1] === "g") && !!WTEX.g.up && !!GD && GD.hold === 0; // leaves either side of a held door
      Object.assign(P, { x: 27.5, y: 25.5, a: 0, vx: 0, vy: 0 });
      keys.KeyW = true;
      sim(2.5);
      r.enter = P.x > 31 ? true : P.x;
      sim(6);
      keys.KeyW = false;
      r.shut = P.x > 38 && P.x < D.x1 + 1.5 && LEVEL.id === "well" ? true : P.x;
      // a warden stands before it and turns you back, with a talk
      const L = LIFE.list.find(l => l.id === "dockgate"),
        w = L && actorAt(L.sc, "dg", 0.01);
      r.warden =
        !!w &&
        Math.hypot(w.x - D.gate[0], w.y - D.gate[1]) < 2 &&
        L.state === "run" &&
        /closed/i.test([CHATS[(LIFE_CHAT.dockgate || {}).dg]].map(c => (typeof c === "function" ? c() : c) || {})[0].text || ""); // (a function since 18we gives him a favour)
      // people come out of it: the dynamo hands start their walk inside the corridor
      const dy = LIFE.list.find(l => l.id === "dynamo"),
        d1 = actorAt(dy.sc, "d1", 0.01),
        d1b = actorAt(dy.sc, "d1", 30);
      r.passing = d1.x > D.x0 && d1b.x < D.x0;
      return r;
    });
    check(
      "well docks: a cargo corridor off the deck under its own low ceiling, marked by its colour (banded walls, a lit lane from the lift), pipes, trolleys and cargo, people coming out of it; at its end the docks gate with a door in it, shut, and a warden who turns you back",
      Object.values(docks).every(v => v === true),
      docks,
    );
    const exit = await iv(() => {
      const r = {};
      if (!LEVELS["dry-cell"])
        addLevel({
          id: "dry-cell",
          name: "Stub",
          w: 8,
          h: 8,
          rects: [[1, 1, 6, 6]],
          spawn: [1.5, 1.5, 0],
          arrive: [4.5, 4.5, 1],
          air: { fog: 0.2, dens: 0.1, fc: [20, 24, 36], hi: 0.3, hr: 0.3, lc: [255, 168, 92] },
          amb: 1,
          gain: 2,
          setups: [{ name: "x", foes: [] }],
        });
      introGo("well");
      const A = LEVELS["dry-cell"].arrive || LEVELS["dry-cell"].spawn;
      const o = WELL_GEO.barDoor.out;
      P.x = WELL_GEO.barDoor.x + (o[0] - WELL_GEO.barDoor.x) * 0.55;
      P.y = WELL_GEO.barDoor.y + (o[1] - WELL_GEO.barDoor.y) * 0.55;
      P.a = o[2] + Math.PI;
      sim(0.3);
      r.prompt = $("prompt").textContent.includes("The Dry Cell");
      promptCB();
      r.loaded = through("dry-cell") && Math.hypot(P.x - A[0], P.y - A[1]) < 0.3;
      r.clear = INTRO.fade < 0.05;
      introGo("well");
      return r;
    });
    // floor heights: your floor falls down the stair, the renderer draws it, people stand on it; other levels stay flat
    const fhs = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("well");
      const hAt = (x, y) => {
        P.x = P.ex = x;
        P.y = P.ey = y;
        renderWalk();
        return [PF, FHV === CUR.fh];
      };
      const a = hAt(16, 24.5),
        b = hAt(16, 16.5),
        c = hAt(16, 6.5);
      r.falls = a[0] === 3 && b[0] === 1.5 && c[0] === 0;
      r.on = a[1] && b[1];
      // walking down the stair the eye moves smoothly (the floor is steps; the eye ramps over them)
      let worst = 0,
        last = null;
      FHV = CUR.fh;
      for (let y = 23.5; y > 9; y -= 0.25) {
        const h = fhAt(16, y);
        if (last !== null) worst = Math.max(worst, Math.abs(h - last));
        last = h;
      }
      r.smooth = worst < 0.1;
      // over the rail the floor below is a storey lower, and a floor is flat right up to a ledge (no ramp into the drop or the wall)
      r.shaft = fhAt(6.5, 16.5) === fhAt(3.5, 16.5) - 1.5;
      r.ledge = fhAt(4.95, 16.5) === 3 && fhAt(5.05, 16.5) === 1.5;
      // a person on the deck is lifted by the difference between the floors
      PF = fhAt(16, 6.5);
      r.lift = FHO(16, 24.5) === 3;
      useLevel("training");
      resetRoom(4);
      renderWalk();
      r.flat = FHV === null && PF === 0 && !CUR.fh && FHO(5, 5) === 0;
      return r;
    });
    check(
      "floor heights: the floor under you falls down the stair, smooth, flat up to each ledge, the floor past a rail a storey lower, anything standing higher is lifted; the training deck stays flat",
      Object.values(fhs).every(Boolean),
      fhs,
    );
    // the Well's wear (round 5): dead and flickering lamps, a leak with a bucket, dumps; the life scenes' people never walk through a prop
    const wellWear = await iv(() => {
      introGo("well");
      const r = {},
        P0 = LEVEL.props.filter(q => ["bucketLeak", "crateDump", "tarp", "trashPile", "barrel", "cable"].includes(q[0]));
      r.lamps = LEVEL.lamps.some(l => l.fl) && LEVEL.fx.some(f => f.k === "drip");
      r.props = P0.length >= 8 && LEVEL.props.some(q => q[0] === "bucketLeak");
      r.clear = true;
      for (const L of LIFE.list)
        for (const id of L.sc.order) {
          const a = L.sc.actors[id];
          if (a.prop || a.ship) continue;
          for (let t = 0; t <= L.dur; t += 0.5) {
            const s = actorAt(L.sc, id, t);
            if (s && s.vis && P0.some(q => Math.hypot(s.x - q[1], s.y - q[2]) < 0.45)) r.clear = false;
          }
        }
      return r;
    });
    check(
      "well wear: lamps flicker, a drip leaks, props lie about, and no life scene walks through them",
      Object.values(wellWear).every(Boolean),
      wellWear,
    );
    // round 7: the wear shows from across the hall
    const wellRot = await iv(() => {
      introGo("well");
      const r = {},
        G = LEVEL.grime,
        on = (x, y) => WEAR[y * MW + x] && (WEAR[y * MW + x].grime || []).length > 0;
      r.heavy = G.length >= 150 && G.filter(g => g.k === "streaks").length >= 40 && G.filter(g => g.k === "walk").length >= 10;
      r.strong = G.filter(g => g.a >= 1).length >= 80; // given a strength of their own, to show from the far side
      r.faces = MAP[10][8] === "." && on(8, 10) && on(23, 4) && on(21, 15); // paint on the galleries' faces (open cells), the burnt unit, the landing's face
      r.piers = on(5, 6) && on(26, 14) && on(12, 2);
      r.rails =
        ["wellRailTape1", "wellRailChain1", "wellRailBent1"].every(m => PROPS.some(p => p.m === m && p.hx > 0)) &&
        PROPS.some(p => /^wellRailRust/.test(p.m));
      r.cables = PROPS.filter(p => p.m === "trussCable").length >= 4;
      r.lamps = LEVEL.lamps.filter(l => l.fl || l.dead).length >= 11;
      r.burnt = CUR.faces[4 * MW + 23] === "uShutD" && !LEVEL.lamps.some(l => Math.hypot(l.x - 22.2, l.y - 4.5) < 0.3);
      r.leak =
        PROPS.some(p => p.m === "pipeRag" && p.y > 10 && p.y < 11) &&
        LEVEL.fx.filter(f => f.k === "drip").length >= 2 &&
        G.some(g => g.k === "puddle" && g.at[1] > 10 && g.at[1] < 11);
      r.screen = PROPS.some(p => p.m === "screenCracked");
      // nothing solid of the new junk on the axis from the stair to the bar or on the lit lane
      r.axis = !PROPS.some(
        p => p.hx > 0 && !/^wellRail|^wellPost|^hazard/.test(p.m) && p.x > 14.7 && p.x < 17.3 && p.y > 3 && p.y < 9.5,
      );
      return r;
    });
    check(
      "well rot: heavy run-off on the walls, gallery faces and piers, walked lines on the floors, broken and worn rails, cables off the trusses, more dead lamps, a burnt unit, a leak with its puddle, a dead screen; the axis stays clear",
      Object.values(wellRot).every(Boolean),
      wellRot,
    );
    check("well: E on the Dry Cell's door goes through it to that level's arrive", Object.values(exit).every(Boolean), exit);
    // the Well's rails: from the lower floor you cannot vault up over a rail onto the higher one (13a vaultSpot); the shops: each open
    // door of the Well goes in and E on the door inside comes out outside the same door
    const shops = await iv(() => {
      const r = { up: 0, refused: 0, shops: [] };
      INTRO.on = false;
      INTRO.lock = null;
      introGo("well");
      const hAt = (x, y) => CUR.fh[(y | 0) * MW + (x | 0)];
      for (const p of PROPS.filter(q => /^wellRail/.test(q.m))) {
        const lx = p.x + Math.cos(p.fa) * 0.4,
          ly = p.y + Math.sin(p.fa) * 0.4; // the lower side: the rail's front looks over the drop
        if (solid(lx, ly) || hAt(p.x - Math.cos(p.fa) * 0.4, p.y - Math.sin(p.fa) * 0.4) - hAt(lx, ly) <= MOVE.stepH + 0.2)
          continue;
        Object.assign(P, { x: lx, y: ly, a: p.fa + Math.PI, vx: 0, vy: 0, slide: 0, vault: null, dodgeT: 0 });
        r.up++;
        if (vaultSpot() === null) r.refused++;
      }
      for (const e of LEVELS.well.exits.filter(x => /^shop-/.test(x.to))) {
        const back = LEVELS.well.arrives[e.to];
        introGo("well");
        const g = Math.atan2(e.y - back[1], e.x - back[0]);
        Object.assign(P, { x: e.x - Math.cos(g) * 0.9, y: e.y - Math.sin(g) * 0.9, a: g, vx: 0, vy: 0 });
        sim(0.2);
        const went = $("prompt").textContent.includes(e.n) && (promptCB(), through(e.to));
        const door = LEVEL.exits && LEVEL.exits[0];
        let out = false;
        if (went && door && door.to === "well") {
          Object.assign(P, { x: door.x, y: door.y - 1.1, a: Math.PI / 2, vx: 0, vy: 0 });
          sim(0.2);
          promptCB();
          out = through("well") && Math.hypot(P.x - back[0], P.y - back[1]) < 0.3;
        }
        r.shops.push([e.to, went, out]);
      }
      introGo("well");
      return r;
    });
    check(
      "well: no vaulting up a rail from a lower floor; each shop door goes in and E on its door inside comes out outside the same door",
      shops.up >= 4 && shops.refused === shops.up && shops.shops.length === 5 && shops.shops.every(([, a, b]) => a && b),
      shops,
    );
    const bar = await iv(() => {
      const r = {};
      INTRO.on = true; // the Well checks above switch the intro and its quest off
      introQuest(true);
      meetForget();
      INTRO.step = 3;
      INTRO.met = false;
      delete QS.gun;
      delete LIFE_DONE["dry-cell"];
      introGo("dry-cell");
      const A = LEVEL.arrive;
      Object.assign(P, { x: A[0], y: A[1], a: A[2] });
      sim(0.5);
      r.loaded = LEVEL.id === "dry-cell" && LEVEL.exits[0].to === "well" && INTRO.step === 5;
      r.exit = !!CUR.things.find(t => t.n === "The Well");
      r.quest =
        QUEST_LOG[0].steps[2].done() &&
        !QUEST_LOG[0].steps[3].done() &&
        stepText(trackedStep()) === INTRO_DATA.meet.step &&
        !!trackedStep().where();
      const st = personById("stranger");
      r.notThere = st.hidden && lifeOf("manin").hidden && !meetActing();
      // the bar says he is to come (you turned the game down and sat at the counter): he talks to you as you sit
      if (typeof BAR !== "undefined") BAR.offer = "no"; // (you turned the game down, so Imre does not come over)
      seatSit("stoolN", true);
      sim(1);
      emit("barman", { how: "wait" });
      let L = lifeOf("manin");
      r.comes = INTRO.come === "wait" && L.state === "run";
      sim(20, () => !INTRO.arrived);
      r.arrived =
        INTRO.arrived && !TALK.p && Math.hypot(st.x - P.x, st.y - P.y) < 1.3 && lifeSpeaker(L, "man").bark === "Thirty-one.";
      r.noWarns = cutCheck(L.sc.name, undefined, L.sc).filter(w => !/off screen|behind a wall|camera/.test(w.m)).length === 0;
      sim(5);
      r.waits = !TALK.p && L.t === L.gates.find(g => g.name === "tuck").t0; // he never starts his talk by himself
      // E on him
      P.a = Math.atan2(st.y - P.y, st.x - P.x);
      sim(0.3);
      r.prompt = /Talk to Stranger/.test($("prompt").textContent);
      promptCB && promptCB();
      sim(0.3);
      r.talk = !!TALK.p && TALK.say.text === INTRO_DATA.meet.open.wait.say && TALK.opts.length === 3 && SEAT.on === "stoolN";
      // walk off and come back: he goes on where you broke off
      talkPick(1);
      sim(0.3);
      const at = TALK.node;
      talkLeave();
      sim(0.3);
      startTalk(st);
      r.again = TALK.node === at && at === "seat";
      // every topic, in any order, and his questions among them; a check you fail is greyed and has its own reply
      const said = [],
        pick = re => {
          const i = TALK.opts.findIndex(o => re.test(o[0]));
          if (i < 0) return false;
          const was = [TALK.node, TALK.opts[i][0]];
          talkPick(i);
          sim(0.2);
          if (!TALK.p) return (console.log("talk ended at " + was), false);
          said.push(TALK.say.text);
          return true;
        };
      SK.stat.nrv = 0;
      r.job = pick(/What do you want/) && /Concord.*thousand cells/.test(TALK.say.text);
      r.grey = TALK.opts.some(o => o.dim);
      for (let i = 0; i < 20 && TALK.p && !/Are you armed/.test(TALK.say.text); i++)
        pick(/Work dried|Once\.|Shut it|Fine\.|Who are you|Why me|in it|Who else|does it pay|the way|last runner/) ||
          pick(/I'll fly it/);
      r.asked = ["rent", "left", "opened"].every(k => INTRO.said[k]) && said.some(t => /^You're paid to fly/.test(t));
      pick(/Always/);
      r.lieNo = TALK.say.text === "No you're not.";
      pick(/Do I need/);
      r.need = /last one didn't/.test(TALK.say.text);
      pick(/^No\./);
      r.no = /get armed/.test(TALK.say.text);
      pick(/find one/);
      r.quest2 = questOf("gun").at === 1 && !INTRO.met && !TALK.p;
      // saved and loaded: he is where he was
      const sv = SAVERS.intro.save();
      r.saved = sv.come === "wait" && sv.said.rent === "work";
      SAVERS.intro.load(sv);
      sim(0.5);
      L = lifeOf("manin");
      r.loadedBack =
        L.state === "run" && !L.hidden && L.t === L.gates.find(g => g.name === "tuck").t0 && personById("stranger").hidden;
      // back with a gun: what you did, how you got it, then he tucks the package under his cloak and you go
      questSet("gun", 0, "buy");
      const m = personById("stranger");
      meetTalk(m);
      r.well = TALK.say.text === INTRO_DATA.meet.well;
      questSet("cards", 0, "won");
      r.remark = /^Kesh says you took him/.test(introMeetTalk(m, "hello").text);
      delete QS.cards;
      talkPick(0);
      sim(0.3);
      r.back = /pawn counter's old one/.test(TALK.say.text);
      talkPick(0);
      r.tucking = INTRO.met && !INTRO.docks;
      sim(14, () => !INTRO.docks);
      r.docks = !INTRO.lock && INTRO.docks === 1 && QUEST_LOG[0].steps[4].done() && trackedStep().t === INTRO_DATA.docks.step;
      sim(1.2);
      r.go = m.bark === INTRO_DATA.docks.go;
      // E on him on the way: he stops, you choose, and on he goes
      P.x = m.x + 1;
      P.y = m.y;
      P.a = PI;
      seatDrop(); // (on your feet)
      sim(0.1);
      r.walkE = /Talk to/.test($("prompt").textContent) && talkTarget() === m;
      startTalk(m);
      r.walkTalk = TALK.opts.length === 5;
      talkPick(3);
      sim(0.3);
      talkPick(0);
      sim(0.3);
      r.slow = INTRO.slow && !TALK.p;
      P.x = m.x + 1;
      P.y = m.y;
      P.a = PI;
      startTalk(m);
      sim(0.8);
      r.walkTurn = TALK.p === m && Math.abs(angDiff(m.fa, Math.atan2(P.y - m.y, P.x - m.x))) < 0.1;
      endTalk();
      // the other ways in: at the counter as you step back, and in the back room's door
      for (const how of ["won", "gun"]) {
        meetForget();
        Object.assign(INTRO, { met: false, docks: 0, step: 5 });
        delete QS.gun;
        introGo("dry-cell");
        Object.assign(P, { x: 10, y: 8.4, a: Math.PI });
        const heard = [];
        const f = () => heard.push(1);
        on("manready", f);
        emit("barman", { how });
        sim(25, () => !INTRO.arrived);
        const q = lifeOf("manin");
        r[how] = INTRO.arrived && !TALK.p && (how !== "gun" || heard.length > 0);
        r[how + "Clean"] =
          cutCheck(q.sc.name, undefined, q.sc).filter(w => !/off screen|behind a wall|camera/.test(w.m)).length === 0;
      }
      questSet("gun", 0, "buy");
      INTRO.docks = 0; // (the checks after this one are of the intro before the walk)
      introGo("well");
      return r;
    });
    check(
      "intro: the man is not in the bar until it sends for him; he comes in, waits for you to speak, answers in any order and asks back, the sidearm lie and quest, coming back with a gun, a talk on the walk, and his other two ways in",
      Object.values(bar).every(v => v),
      bar,
    );
    // the Well: two by the Dry Cell's door talk of the cloak before you meet him, off the door
    const cloak = await iv(() => {
      introGo("well");
      const L = lifeOf("cloaktalk"),
        a = L.sc.actors.wa.init,
        b = L.sc.actors.wb.init,
        e = LEVEL.exits.find(q => q.to === "dry-cell");
      return {
        there: !!L && L.loop,
        lines:
          L.sc.says.map(q => q.text).join("|") ===
          "The cloak's still in the Dry Cell. Third bell now.|Still asking for a runner with no crew?|Still paying too much.|Then it's not a job. It's a hole.",
        offDoor: [a, b].every(q => Math.hypot(q.x - e.x, q.y - e.y) > 2.5),
        chat: !!LIFE_CHAT.cloaktalk.wa && !!LIFE_CHAT.cloaktalk.wb && !!CHATS["wt-cloakA"],
        standing: !a.pose || a.pose === "idle",
      };
    });
    check(
      "intro: the Well has two by the Dry Cell's door talking about the cloak, off the door, with a word if spoken to",
      Object.values(cloak).every(Boolean),
      cloak,
    );
    // the Dry Cell's wear (round 5): the leak's pool, the heap and the empties are there, and the paths and scene marks stay clear
    const dryWear = await iv(() => {
      introGo("dry-cell");
      const ms = LEVEL.props.map(p => p[0]);
      const marks = [
        [2.6, 6.5],
        [4.6, 6.5],
        [6.5, 6.5],
        [9.5, 7.6],
        [10.8, 5.9],
        [8, 3.4],
        [6.6, 4.4],
        [11.6, 6.4],
        [9.2, 8.2],
        [11, 8],
      ];
      return {
        wear:
          ["scrap", "crateStack", "crateDump", "trashPile", "pipeRag", "bucketLeak"].every(m => ms.includes(m)) &&
          LEVEL.grime.length >= 6 &&
          LEVEL.lamps.some(l => l.fl),
        clear: marks.every(([x, y]) => spotFree(x, y, 0.28)),
      };
    });
    check(
      "intro: the Dry Cell is worn (a leak and bucket, stains, a dump, a failing lamp) and its paths and scene marks stay clear",
      Object.values(dryWear).every(Boolean),
      dryWear,
    );
    // ---- the docks (content/levels/docks.js, content/life/docks.js, js/04f-docks.js, js/13v-yard.js) ----
    const dock = await iv(() => {
      const r = {},
        G = DOCKS_GEO,
        fh = (x, y) => CUR.fh[y * MW + x];
      INTRO.on = false;
      introGo("docks");
      // a long hallway that goes down one floor by a stair, under its own ceiling, from a lock like the Well's
      r.hall =
        G.hall.x1 - G.hall.x0 >= 28 &&
        fh(6, 21) === 5.5 &&
        fh(30, 21) === 4 &&
        [17, 18, 19, 20, 21, 22].every((x, i) => Math.abs(fh(x, 21) - (5.25 - i * 0.25)) < 1e-6);
      r.lock =
        !!DOORS[21 * MW + 4] &&
        DOORS[21 * MW + 1].hold === 0 && // (it opens in the Well)
        CUR.ch[21 * MW + 3] < CUR.ch[21 * MW + 8] &&
        LEVEL.exits[0].to === "well" &&
        LEVELS.well.exits.some(e => e.to === "docks" && e.lock);
      // the bay: a quay, a gulf four cells deep you cannot walk into, three bridges over it with girder sides, rails on every drop
      const gulf = (x, y) => fh(x, y) === 0 && CUR.nowalk[y * MW + x];
      r.gulf = gulf(44, 5) && gulf(44, 15) && gulf(44, 28) && gulf(44, 38) && G.gulf.x1 - G.gulf.x0 >= 5;
      r.bridges =
        G.bridges.length === 3 &&
        G.bridges.every(b => fh(44, b.y0) === 4 && !CUR.nowalk[b.y0 * MW + 44] && CUR.faces[b.y0 * MW + 44] === "j");
      r.rails = PROPS.filter(p => /^wellRail/.test(p.m)).length >= 30;
      // the glass wall looks out on the yard (13v): three ships nose in at the berths, real models, bigger hulls painted further out;
      // no planet. A ship slides against the pier behind it as you step aside; a rail or a pier of the wall hides her
      const V = LEVEL.view,
        ships = LEVEL.yard.models.filter(m => m.kit === "hauler");
      r.glass = LEVEL.tiles.f.length >= 25 && LEVEL.tiles.a.length === 7 && !!CUR.view && WTEX.f.mc && WTEX.a.up === WTEX.f.up;
      r.ships = ships.length === 3 && G.bridges.every((b, i) => ships[i].at[1] === b.m) && !V.concord && V.stars > 100;
      const see = (x, y, a) => {
        Object.assign(P, { x, y, a, ex: x, ey: y, pitch: 0, vx: 0, vy: 0 });
        renderWalk();
        const far = []; // how far off what stands on the middle row is, beyond the glass
        for (let i = 0; i < W; i++) far.push(DEP[((H * 0.4) | 0) * W + i]);
        return far;
      };
      const one = see(49.5, 24.5, 0.4),
        two = see(49.5, 25.5, 0.4);
      r.yard =
        Math.max(...one) > 25 &&
        one.filter(d => d > 4 && d < 12).length > 20 &&
        one.filter((d, i) => Math.abs(d - two[i]) > 3).length > 20;
      r.inside = YARD.faces.some(f => f.m.room && f.g.some(v => v > 0.5)) && LEVEL.yard.models.some(m => m.room && m.move); // the crane, lit by the bay's lamps
      r.level = !LEVELS["dry-cell"].yard && YARD.of === CUR;
      // you can walk from the lock down the hall, over the middle bridge to the collar; the rail stops you at the gulf
      Object.assign(P, { x: LEVEL.arrive[0], y: LEVEL.arrive[1], a: 0, vx: 0, vy: 0 });
      keys.KeyW = true;
      sim(30);
      r.walk = P.x > 50 && Math.abs(P.y - 21.5) < 0.6 ? true : [P.x, P.y];
      Object.assign(P, { x: 39.5, y: 28.5, a: 0, vx: 0, vy: 0 });
      sim(3);
      keys.KeyW = false;
      r.railed = P.x < 41 ? true : P.x;
      // life: 8 scenes, 15+ people, all with a talk, the porters cross the bridge with their packs, no hands out of reach
      sim(2);
      const cast = LIFE.list.flatMap(L =>
        L.sc.order.filter(id => !L.sc.actors[id].item && !L.sc.actors[id].prop).map(id => [L.id, id]),
      );
      r.life =
        LIFE.list.length >= 8 && cast.length >= 15 && cast.every(([s, id]) => CHATS[(LIFE_CHAT[s] || {})[id]])
          ? true
          : cast.length;
      const po = LIFE.list.find(L => L.id === "porters"),
        a0 = actorAt(po.sc, "portA", 1),
        a1 = actorAt(po.sc, "portA", 12);
      r.porters = po.state === "run" && a0.x < 41 && a1.x > 44 && Math.abs(a1.y - 20.55) < 0.2;
      r.noWarns = LIFE.list.every(
        q => cutCheck(q.sc.name, undefined, q.sc).filter(w => !/off screen|behind a wall|camera/.test(w.m)).length === 0,
      );
      return r;
    });
    check(
      "docks: a lock and a long hallway down one floor by a stair, a bay with a quay, a railed gulf and three girder bridges to airlock collars, a glass wall onto three moored ships and the fleet (no planet), crews and cargo going aboard with talks",
      Object.values(dock).every(v => v === true),
      dock,
    );
    // the docks have gone to rot (DISARRAY.md): dead and failing lamps leave the hall in pools of light, its walls and floors
    // are dirty, leaks drip and steam, cargo was dumped; nothing of it stands in the hall's middle lane or on the quay's walking line
    const rot = await iv(() => {
      const r = {},
        G = DOCKS_GEO,
        hall = LEVEL.lamps.filter(l => l.y === 21.5 && l.x > 5 && l.x < 33 && l.z === G.hall.ceil && !l.dead),
        lit = x => LMS[((21.5 * LR) | 0) * LMW + (((x + 0.5) * LR) | 0)] + LMF[((21.5 * LR) | 0) * LMW + (((x + 0.5) * LR) | 0)];
      r.lamps = hall.length === 5 && hall.filter(l => l.fl).length === 2 && LEVEL.lamps.filter(l => l.fl).length <= 4;
      r.pools = lit(19) > lit(16) * 1.5 && lit(6) > lit(10) * 1.3 && lit(32) > lit(28) * 1.3; // light, dark, light
      r.walls =
        ["dG", "dX", "dS", "dP", "dGh", "dXh", "dSh", "dPh", "wS", "wP"].every(
          k => WTEX[k] && WTEX[k].wa && LEVEL.tiles[k].length > 0,
        ) &&
        MAP[19][8] === "dSh" &&
        MAP[23][12] === "dPh" &&
        // the teal line runs once, at chest height, in both halves of the hall (none beside the stair)
        [6, 30].every(x => {
          const lines = [0, 1].flatMap(f =>
            [...Array(64).keys()]
              .filter(i => {
                const z = fhAt(x + 0.5, 21.5) + f + (i + 0.5) / 64,
                  t = wallLook(MAP[23][x], x, 23, 1, 1, f, z);
                return t.c[(((1 - (z % 1)) * 64) | 0) * 64 + 8] === 27;
              })
              .map(i => f + i / 64),
          );
          return lines.length > 0 && lines.every(z => z > 0.5 && z < 0.62);
        });
      r.floors =
        ["dockG", "dockO", "dockR", "dockM", "dockL", "dockLh"].every(k => FLOOR_TEX[k] && FLOORS[k]) &&
        floorAt(13.5, 21.5) === "dockL" &&
        floorAt(7.5, 21.5) === "dockF" &&
        floorAt(36.5, 5.5) === "dockO";
      r.broken =
        [
          "dockPostDead",
          "hoodLampDead",
          "dockCables",
          "dockPanel",
          "dockDrum",
          "dockPool",
          "bucket",
          "scrapHeap",
          "pipeRag",
          "lampHang",
          "crateDump",
        ].every(m => PROPS.some(p => p.m === m)) &&
        LEVEL.lamps.some(l => l.dead) &&
        LEVEL.grime.length >= 5;
      r.leaks =
        LEVEL.fx.filter(f => f.k === "drip").length >= 3 &&
        LEVEL.fx.some(f => f.k === "steam") &&
        LEVEL.fx.filter(f => f.k === "sparks").length === 1;
      // the ways stay clear: no standing prop within 0.45 of the hall's axis or the quay's walking line
      const solid = PROPS.filter(p => p.hx > 0 && !/^wellRail/.test(p.m));
      r.clear = !solid.some(
        p => (p.x < 41 && Math.abs(p.y - 21.5) < 0.45 + p.hy) || (Math.abs(p.x - G.quayX) < 0.45 + p.hx && p.y > 3 && p.y < 41),
      );
      return r;
    });
    check(
      "docks rot: of the hall's lamps two are dead and two failing (pools of light with dark between), grimy, streaked and patched walls, stained floors with the lane's line dead in places, dead lamp posts, hanging cables, an open panel, drips and steam, dumped cargo; the hall's lane and the quay's walking line stay clear",
      Object.values(rot).every(v => v === true),
      rot,
    );
    // ---- the walk with the man from the bar to the docks, and the intro's end there (js/18u-intro.js introDocks...) ----
    const walk = await iv(() => {
      const r = {};
      INTRO.on = true;
      introQuest(true);
      INTRO.step = 6;
      INTRO.met = true;
      INTRO.docks = 1;
      INTRO.manLv = 1;
      introGo("well");
      Object.assign(P, { x: LEVEL.arrive[0], y: LEVEL.arrive[1], a: LEVEL.arrive[2] });
      const G = LEVEL.guide,
        gate = DOORS[G.gate[1] * MW + G.gate[0]],
        said = new Set();
      // follow him at a few cells: across the plaza, up the stair, along the deck and the corridor to the gate
      const follow = (secs, stop) =>
        sim(secs, () => {
          const m = INTRO.man;
          if (!m || INTRO.lock || stop()) return (keys.KeyW = false);
          if (m.bark) said.add(m.bark);
          if (TALK.p) (talkSkip(), talkPick(0));
          P.a = Math.atan2(m.y - P.y, m.x - P.x);
          keys.KeyW = Math.hypot(m.x - P.x, m.y - P.y) > 1.8;
        });
      r.starts =
        !!INTRO.man &&
        INTRO.man.state === "lead" &&
        gate.hold === 0 &&
        lifeOf("dockgate").hidden &&
        lifeOf("dockpass").state === "run";
      // he waits when you stay behind, and calls
      sim(9);
      r.waits =
        Math.hypot(INTRO.man.x - G.from[0], INTRO.man.y - G.from[1]) < INTRO_DATA.docks.far + 1.5 &&
        Math.hypot(INTRO.man.vx, INTRO.man.vy) < 0.2
          ? true
          : [INTRO.man.x, INTRO.man.y];
      follow(60, () => INTRO.guide.there);
      keys.KeyW = false;
      r.led = INTRO.guide.there && INTRO.man.x > 42 && gate.hold === 1 ? true : [INTRO.man.x, INTRO.man.y, gate.hold];
      r.talks = G.says.every(q => /^[?@]/.test(q[3]) || said.has(q[3])) ? true : [...said];
      // the save keeps the walk
      const sv = SAVERS.introdocks.save();
      r.saved = sv.on === 1 && sv.lv === 1;
      // through the gate and the lock to the docks: he is ahead in the hallway
      Object.assign(P, { x: 39.5, y: 25.5, a: 0, vx: 0, vy: 0 });
      keys.KeyW = true;
      sim(12, () => LEVEL.id !== "docks");
      r.through = LEVEL.id === "docks" && INTRO.manLv === 2 && !!INTRO.man && INTRO.man.x < 4 && P.x < 4 ? true : LEVEL.id; // both still in the lock
      sim(3); // out into the hallway, clear of the door
      keys.KeyW = false;
      follow(60, () => INTRO.guide.there);
      // on the quay beside him: his last line, then the card, then you are free and the quest is done (the ambush that follows
      // in the game is tools/ambush.js: here the intro ends on its card)
      AMBU.off = true;
      follow(8, () => false);
      r.card = INTRO.lock === "card" && INTRO.docks === 2 ? true : [INTRO.lock, INTRO.docks, INTRO.man && INTRO.man.x, P.x];
      sim(1.2);
      r.title = $("cutTitle").textContent === "To be continued" && $("cutTitle").style.display === "flex";
      sim(5);
      r.free = !INTRO.lock && $("cutTitle").style.display === "none" && QUEST_LOG[0].steps.every(q => q.done());
      r.stays = INTRO.man.talk().text === INTRO_DATA.docks.end.after;
      // back up to the Well: the lock, the gate standing open, the man not there
      const ex = LEVEL.exits.find(e => e.to === "well");
      Object.assign(P, { x: ex.x + 1, y: ex.y, a: Math.PI });
      sim(12, () => LEVEL.id !== "well"); // (stepping in is enough)
      sim(1.5);
      r.back = LEVEL.id === "well" && P.x > 42 && DOORS[25 * MW + 41].hold === 1 && !INTRO.man;
      INTRO.docks = 0;
      INTRO.on = false;
      introQuest(false);
      introGo("well");
      r.shutAgain = DOORS[25 * MW + 41].hold === 0;
      AMBU.off = false;
      return r;
    });
    check(
      "intro: after the meeting the man leads you across the Well (waits for you, says his lines), the docks gate opens for him, through the lock and down the hallway to the dock; there his last line and the To be continued card; the save keeps it; the way back up is open",
      Object.values(walk).every(v => v === true),
      walk,
    );
    check(
      "intro: the Dry Cell loads, the compass moves on to the man, coming close makes him say his line, the card shows and you are free; the door leads back",
      Object.values(bar).every(v => (Array.isArray(v) ? !v.length : v)),
      bar,
    );
    // Two bowls short, played by hand (content/life/side-bowls.js): the deals are in the Well and clean; the cells come out of Pim's
    // fist and onto Tamsa's counter, and the bowl is lifted
    const bowls = await iv(() => {
      const r = {};
      for (const k in QS) delete QS[k];
      questLog();
      introHalt();
      introGo("well");
      emit("newgame");
      S.cr = 8;
      questSet("bowls", 1);
      const ids = ["pimgive", "pimtook", "pimkept", "pimrun", "bowlpay", "bowltook", "bowleat"];
      r.there = ids.every(id => !!lifeOf(id) && !!DEALS[id]);
      r.clean = ids.every(
        id => !cutCheck(id, undefined, lifeOf(id).sc).filter(w => !/off screen|behind a wall|camera/.test(w.m)).length,
      );
      const aim = (x, y, z) => {
        P.a = Math.atan2(y - P.y, x - P.x);
        P.pitch = ((z - CHt) * FV) / (RS * Math.hypot(x - P.x, y - P.y));
      };
      const press = (text, at) => {
        for (let i = 0; i < 300; i++) {
          if (at) aim(...at);
          sim(0.1);
          renderWalk(); // (what you look at is told from the drawn view)
          if (promptCB && PROMPT_ASK.t === text) return (promptCB(), true);
        }
        return false;
      };
      const out = () => {
        for (let i = 0; i < 600 && DEAL.id; i++) sim(0.1);
        return !DEAL.id;
      };
      Object.assign(P, { x: 10.05, y: 9.25 });
      dealPlay("pimgive");
      r.take = press("Take the cells", DEALS.pimgive.asks.choose[0].at);
      sim(2);
      r.got = S.cr === 10 && out();
      Object.assign(P, { x: 11.35, y: 14.4 });
      aim(11.47, 15.2, 0.45);
      dealPlay("bowltook");
      r.eat = press("Eat", DEALS.bowltook.asks.eat[0].at);
      r.paid = S.cr === 8 && questOf("bowls").out === "took";
      r.done = out() && !lifeOf("bowlate").hidden && !lifeOf("noodle").hidden;
      return r;
    });
    check(
      "intro: Two bowls short by hand: the deals are in the Well and clean, you take Pim's cells, pay Tamsa and eat the bowl",
      Object.values(bowls).every(Boolean),
      bowls,
    );
    // ---- seats (js/18wd-seats.js): sit on a stool, the eye comes down and you stay; walking gets you up where you stood
    const seats = await iv(() => {
      const R = {};
      introGo("dry-cell");
      Object.assign(P, { x: 8, y: 3.6, a: Math.PI / 2, vx: 0, vy: 0 });
      sim(0.1);
      renderWalk();
      sim(0.1);
      R.offered = PROMPT_ASK.t === "Sit";
      let heard = 0;
      const off = [on("sit", () => heard++), on("stand", () => heard++)];
      seatSit("stoolN");
      sim(1);
      R.sat = SEAT.on === "stoolN" && Math.hypot(P.x - 8, P.y - 4.22) < 0.01 && P.jz < 0;
      R.upOffered = PROMPT_ASK.t === "Get up";
      sim(4);
      R.upGone = PROMPT_ASK.t !== "Get up";
      P.pitch = -100;
      sim(0.1);
      R.upDown = PROMPT_ASK.t === "Get up";
      const d = saveData();
      seatUp();
      applySave(d);
      R.saved = SEAT.on === "stoolN";
      keys.KeyS = true;
      sim(0.8);
      keys.KeyS = false;
      sim(0.6);
      R.up = !SEAT.on && Math.abs(P.jz) < 0.001 && heard >= 2;
      off.forEach(f => f());
      return R;
    });
    check(
      "intro: seats: E sits you on a free stool, the eye low, saved; walking gets you up",
      Object.values(seats).every(Boolean),
      seats,
    );
    // ---- round 4, Q: a sidearm for the drive; side jobs (content/quests/intro-side.js); talk overheard (content/life/*-talk.js) ----
    await ip.goto("about:blank"); // (what a long page has drawn piles up in the browser's memory: gigabytes by here)
    await introFresh();
    const side = await iv(() => {
      const R = { gun: {}, deals: {}, back: {}, orrin: {}, bowls: {}, cards: {}, talk: {} };
      // run a chat by its answers (js/18w-chat.js chatTalk on a stand-in), as E and the talk panel would
      const talk = (id, picks) => {
        const sp = { chatDef: CHATS[id]() };
        let t = chatTalk(sp, "hello");
        const said = [t.text];
        for (const k of picks) {
          const o = t.opts.find(o => o[0] === k);
          if (!o) return said.concat("missing answer: " + k);
          const n = o[1]();
          if (n === null) break;
          t = chatTalk(sp, n);
          said.push(t.text);
        }
        return said;
      };
      const fresh = () => {
        for (const k in QS) delete QS[k];
        questLog();
        S.cr = 8;
      };
      const W = R.gun;
      fresh();
      introHalt();
      Object.assign(INTRO, { on: true, step: 3, met: false, dressed: true });
      meetForget();
      introQuest(true);
      introGo("dry-cell");
      const st = personById("stranger");
      Object.assign(P, { x: 2.6, y: 6.5 });
      emit("barman", { how: "won" });
      sim(3);
      W.there = INTRO.step === 5 && meetActing() && !questOf("gun").at;
      // you speak to him: the job, then "Are you armed?" and "No.", which starts the quest
      const heard = [];
      for (let n = "hello", i = 0; n && i < 30; i++) {
        const o = introMeetTalk(st, n);
        heard.push(o.text);
        const pick = o.opts.find(q => /^No\.|find one|I'll fly/.test(q[0])) || o.opts[0];
        n = pick[1]();
      }
      W.offer = heard.some(t => /thousand cells/i.test(t)) && /get armed/.test(heard.at(-1));
      W.quest = questOf("gun").at === 1 && QUEST_LOG.some(q => q.side && q.n === "A sidearm for the drive");
      W.mainStep = stepText(trackedStep()).includes("sidearm") && !INTRO.met;
      W.waits = /sidearm/.test(introMeetTalk(st, "hello").text) && !INTRO.met;
      // meanwhile the compass leads there: out of the bar, down the lift from the row, to the shop's door in the Well
      const ledTo = (x, y) => compassPoints().some(p => p.kind === "quest" && Math.hypot(p.x - x, p.y - y) < 0.1);
      W.wayOut = ledTo(LEVEL.exits[0].x, LEVEL.exits[0].y);
      introGo("berth-row");
      W.wayDown = ledTo(...LEVEL.lift.at);
      introGo("well");
      W.wayShop = ledTo(10.5, 3);
      // the pawn counter: no gun at eight cells without Nerve, buy at ten
      S.cr = 9;
      W.short = /Come back/.test(talk("well-pawn", ["Ten cells. Here."]).pop()) && !questOf("gun").out && S.cr === 9;
      SK.stat.nrv = 0;
      W.noNerve = /lost kid/.test(talk("well-pawn", ["(Nerve) The grip's cracked. Eight."]).pop()) && !questOf("gun").out;
      S.cr = 12;
      talk("well-pawn", ["Ten cells. Here."]);
      W.buy = questOf("gun").out === "buy" && S.cr === 2 && !S.armed;
      W.wayBack = ledTo(LEVEL.exits[0].x, LEVEL.exits[0].y); // ...and with it, back to him
      introGo("dry-cell");
      W.wayHim = ledTo(personById("stranger").x, personById("stranger").y);
      // back at the bar: his comment, then the walk to the docks starts
      W.comment = /^The pawn counter's old one/.test(introMeetTalk(st, introMeetTalk(st, "hello").opts[0][1]()).text);
      introMeetTalk(st, "gun").opts[0][1]();
      if (INTRO.docks !== 1) sim(14, () => !INTRO.docks); // (he takes the package under his cloak first)
      W.docks = INTRO.met && INTRO.docks === 1;
      // the other ways: haggle with Nerve (eight), a warden's piece (four, and the man knows)
      introHalt();
      meetForget();
      Object.assign(INTRO, { on: true, step: 5, met: false, docks: 0 });
      fresh();
      questSet("gun", 1);
      SK.stat.nrv = 1;
      S.cr = 8;
      talk("well-pawn", ["(Nerve) The grip's cracked. Eight."]);
      W.haggle = questOf("gun").out === "haggle" && S.cr === 0;
      fresh();
      questSet("gun", 1);
      S.cr = 4;
      talk("well-fence", ["Whose?", "Four cells. Here."]);
      W.stolen = questOf("gun").out === "stolen" && S.cr === 0 && /warden's piece/.test(introMeetTalk(st, "gun").text);
      fresh();
      W.noSale =
        /sell nothing/.test(talk("well-fence", [])[0]) &&
        /Ten cells\. I sell/.test(talk("well-pawn", ["What's in the back?"]).pop());
      // the same three ways acted out (content/life/side-gun.js): in their rooms, clean, and played to the end by hand
      const D = R.deals,
        mark = () => QUESTS.gun.steps[0][1](),
        play = (level, at, id, out, cells) => {
          fresh();
          questSet("gun", 1);
          S.cr = 40;
          introGo(level);
          Object.assign(P, { x: at[0], y: at[1], ex: at[0], ey: at[1], vx: 0, vy: 0 });
          dealPlay(id);
          let pressed = 0;
          sim(45, () => {
            const W = dealGate();
            if (!W || handing()) return;
            const q = (W.D.asks[W.g.name] || [])[0];
            if (!q) return;
            renderWalk(); // (your eye is where it was last drawn)
            const [x, y] = dealAt(W.L, q.at);
            P.a = Math.atan2(y - P.y, x - P.x);
            P.pitch = ((dealAt(W.L, q.at)[2] - CHt) * FV) / (RS * Math.hypot(x - P.x, y - P.y));
            if (PROMPT_ASK.t === q.t && promptCB) ((pressed += 1), promptCB());
          });
          D[id + "-played"] = pressed === 1 && !DEAL.id && questOf("gun").out === out && S.cr === 40 - cells && !S.armed;
          D[id + "-after"] = lifeOf(id).hidden;
        };
      introGo("shop-pawn");
      const clean = id => {
        const L = lifeOf(id);
        return !!L && !cutCheck(id, undefined, L.sc).filter(w => !/off screen|behind a wall|camera/.test(w.m)).length;
      };
      D.shop = ["pawnIn", "pawnSold", "pawnRack", "pawnLook", "pawnKnee", "pawnbuy", "pawnhag", "pawngive"].every(clean);
      questSet("gun", 1);
      resetRoom(0);
      D.hangs = !lifeOf("pawnIn").hidden && lifeOf("pawnSold").hidden && Math.abs(mark().x - 4.55) < 0.1;
      play("shop-pawn", [4.45, 3.45], "pawnbuy", "buy", 10);
      D.bare = lifeOf("pawnIn").hidden && !lifeOf("pawnSold").hidden;
      applySave(saveData());
      D.bareLoaded = lifeOf("pawnIn").hidden && !lifeOf("pawnSold").hidden;
      play("shop-pawn", [4.45, 3.45], "pawnhag", "haggle", 8);
      play("shop-pawn", [4.45, 3.45], "pawngive", "blackmail", 0); // (handed over for nothing, `pawnGive`)
      play("well", [10.2, 7], "fencedeal", "stolen", 4);
      resetRoom(0);
      D.fenceGone = lifeOf("fence").hidden;
      D.well = ["fence", "fencedeal", "wardenpass", "pawnCall"].every(clean);
      fresh();
      questSet("gun", 1);
      D.markDoor = mark().x === 10.5 && mark().y === 3;
      // walked out after saying yes: paid and done, once
      S.cr = 40;
      introGo("shop-pawn");
      dealPlay("pawnbuy");
      introGo("well");
      D.leave = S.cr === 30 && questOf("gun").out === "buy" && !DEAL.id;
      introGo("dry-cell");
      D.markNone = mark() === null;
      // the back room (18we): sneaking in while they sit, the warning, the fist fight won and lost, what is kept
      const BK = R.back,
        room = () => {
          fresh();
          Object.assign(PAWN, { lost: false, won: false, shouted: false });
          questSet("gun", 1);
          introGo("shop-pawn");
          return lifeOf("pawnIn");
        },
        standAt = (x, y, a) => Object.assign(P, { x, y, ex: x, ey: y, a, pitch: 0, vx: 0, vy: 0 }),
        take = () => {
          standAt(8.8, 2.37, 0);
          renderWalk();
          P.pitch = ((PAWN_AT.rack[2] - CHt) * FV) / (RS * (PAWN_AT.rack[0] - P.x));
          sim(0.3);
          const ask = PROMPT_ASK.t === "Take the sidearm";
          if (ask && promptCB) promptCB();
          sim(3);
          return ask;
        };
      let L = room();
      BK.room = LEVEL.w === 11 && !!DOORS[PAWN_AT.door] && !lifeOf("pawnRack").hidden;
      L.t = 26; // sat at their console, their back to you
      P.crT = true;
      standAt(8.8, 2.37, 0);
      sim(0.5);
      BK.unseen = PAWN_H.warn === 0 && !BRAWL.on;
      BK.took = take() && questOf("gun").out === "backroom" && lifeOf("pawnRack").hidden;
      introGo("well");
      standAt(10.5, 11, 0);
      sim(0.3);
      BK.shout = PAWN.shouted;
      L = room();
      standAt(6.6, 2.7, Math.PI);
      sim(0.3);
      BK.warned = PAWN_H.warn > 0;
      standAt(6.6, 3.8, Math.PI);
      sim(0.3);
      BK.backOff = PAWN_H.warn === 0 && !BRAWL.on;
      const fight = () => {
        standAt(6.6, 2.6, Math.PI);
        sim(4);
        return BRAWL.on;
      };
      BK.fight = fight();
      sim(40, () => {
        if (!BRAWL.on) return;
        BRAWL.you = 100;
        P.a = Math.atan2(BRAWL.y - P.y, BRAWL.x - P.x);
        melee();
      });
      BK.won = PAWN.won && !BRAWL.on && !questOf("gun").out && lifeOf("pawnKnee").state !== "wait";
      BK.beat = take() && questOf("gun").out === "beat";
      const q = { to: "shop-pawn", stop: "" };
      emit("leaving", q);
      BK.shut = !!q.stop;
      applySave(saveData());
      BK.saved = PAWN.won && questOf("gun").out === "beat";
      room();
      BK.again = fight();
      sim(20);
      BK.thrown = PAWN.lost && LEVEL.id === "well" && !questOf("gun").out && S.hp > 0;
      BK.lie = !!QUESTS.gun.outs.lie;
      // the two calls another system makes on them
      room();
      BK.call = pawnFight() && BRAWL.on && !pawnGive();
      brawlEnd();
      room();
      standAt(4.45, 3.45, -Math.PI / 2);
      BK.give = pawnGive() && DEAL.id === "pawngive";
      DEAL.id = null;
      Object.assign(PAWN, { lost: false, won: false, shouted: false });
      fresh();
      SK.stat.nrv = 0;
      introHalt();
      Object.assign(INTRO, { on: true, step: 3, met: false, docks: 0 });
      introGo("dry-cell");
      // Orrin: carry his word to Dace, bring Dace's ten back: three ways to end it
      const O = R.orrin;
      // (the deal is in the room: it takes its time, so it is rushed here; "orrin's deals" below plays them by hand)
      const orrin = (id, picks) => {
        const said = talk(id, picks);
        if (DEAL.id) dealRush();
        for (const L of LIFE.list) if (L.event) L.hidden = true;
        return said;
      };
      orrin("dc-drinker", ["What turn?", "I'll tell him."]);
      O.start = questOf("orrin").at === 1 && S.cr === 10;
      O.inLog = QUEST_LOG.some(q => q.side && q.n === "Orrin's thirty");
      introGo("well");
      O.daceMarked = !!lifeSpot("dace", "dc");
      orrin("q-dace", ["Orrin. He wants his thirty.", "I'll take it to him."]);
      O.ten = questOf("orrin").at === 2 && S.cr === 20;
      introGo("dry-cell");
      [P.x, P.y] = [6, 3.5];
      orrin("dc-drinker", ["He sent ten. Here."]);
      O.straight = questOf("orrin").out === "straight" && S.cr === 10 && /Straight runner/.test(talk("dc-drinker", [])[0]);
      fresh();
      orrin("dc-drinker", ["What turn?", "I'll tell him."]);
      orrin("q-dace", ["Orrin. He wants his thirty.", "I'll take it to him."]);
      orrin("dc-drinker", ["He says he's broke. Nothing."]);
      O.pocket = questOf("orrin").out === "pocket" && S.cr === 20;
      fresh();
      orrin("dc-drinker", ["What turn?", "I'll tell him."]);
      orrin("q-dace", ["Pay, he says, or he tells the collectors about the cargo straps.", "Five. I never found you."]);
      O.tipoff = questOf("orrin").out === "tipoff" && S.cr === 15 && /Someone warned him/.test(talk("dc-drinker", [])[0]);
      introGo("well");
      O.daceGone = lifeOf("dace").hidden;
      // Tamsa's two bowls: shake Pim down, pay for him, or let him go (what an answer starts is a deal: hurried to its end here)
      const B = R.bowls;
      fresh();
      talk("well-cook", ["What boy?", "I'll talk to him."]);
      talk("q-pim", ["Give me two cells for the cook."]);
      DEALS.pimgive.asks.choose[0].on(); // take the cells out of his hand
      dealRush();
      talk("well-cook", ["Here. Two, from Pim."]);
      dealRush();
      B.took = questOf("bowls").out === "took" && S.cr === 8 && /nothing left/.test(talk("q-pim", [])[0]);
      fresh();
      talk("well-cook", ["What boy?", "I'll pay his two."]);
      dealRush();
      B.paid = questOf("bowls").out === "paid" && S.cr === 6 && /Thanks, runner/.test(talk("q-pim", [])[0]);
      fresh();
      talk("well-cook", ["What boy?", "I'll talk to him."]);
      talk("q-pim", ["Run. She's coming."]);
      dealRush();
      B.let = questOf("bowls").out === "let" && /gone/.test(talk("well-cook", [])[0]);
      introGo("well");
      B.pimGone = lifeOf("pim").hidden;
      // the empty bar and Kesh's table (content/quests/bar-cards.js): Imre asks, you follow them into the back, five hands of poker, every end
      const C = R.cards,
        until = (f, most = 60) => {
          for (let t = 0; t < most; t += 0.1) {
            if (f()) return true;
            sim(0.1);
          }
          return false;
        },
        say = w => {
          if (!until(() => TALK.p)) return false;
          talkSkip();
          const i = TALK.opts.findIndex(o => o[0] === w);
          if (i < 0) return false;
          talkPick(i);
          return true;
        },
        enter = () => {
          seatDrop();
          SEAT.rise = null;
          emit("newgame");
          fresh();
          Object.assign(INTRO, { on: true, step: 5, met: false, come: null });
          introGo("dry-cell");
          Object.assign(P, { x: 10.6, y: 7.9 });
        },
        toTable = () => {
          enter();
          if (!say("Deal me in.") || !until(() => DEAL.id === "walk_table")) return false;
          until(() => lifeOf("walk_table").t > 5);
          Object.assign(P, { x: 12.3, y: 7.3 });
          until(() => lifeOf("walk_table").gates[0].open);
          Object.assign(P, { x: 15, y: 7.9 });
          until(() => !DEAL.id);
          Object.assign(P, { x: 17, y: 6.9 });
          return seatSit("card") && until(() => TALK.p) && say("Deal me in.") && until(cardsTurn);
        },
        // your choice at the table by its first words, once it is yours
        card = w =>
          until(() => cardsTurn() && !handing()) &&
          ((i = CARDS.on.opts.findIndex(o => w.split("|").some(q => o[0].startsWith(q)))) => i >= 0 && (cardsPick(i), true))(),
        over = () => until(() => CARDS.on && CARDS.on.phase === "between" && CARDS.on.opts, 120),
        // four crowns for you, one of them open already for each who has gone all in with nothing
        rig = (...ids) => {
          const G = CARDS.on;
          cardsYou(G).hole = [
            { r: 12, s: 0 },
            { r: 12, s: 1 },
          ];
          G.board = [];
          G.deck.unshift({ r: 12, s: 2 }, { r: 12, s: 3 }, { r: 2, s: 0 }, { r: 5, s: 1 }, { r: 8, s: 2 });
          for (const id of ids) {
            const p = cardsSeat(id);
            G.todo = [];
            for (const q of G.seats) if (!q.you && !ids.includes(q.id)) q.folded = true; // (the others stay out of it)
            // (they push all in, and you with them: what they have more than you is yours first)
            const more = Math.max(0, p.stack - cardsYou(G).stack);
            p.stack -= more;
            cardsYou(G).stack += more;
            cardsPut(G, cardsYou(G), p.stack);
            cardsYou(G).bet = p.bet;
            Object.assign(p, {
              hole: [
                { r: 1, s: 0 },
                { r: 3, s: 1 },
              ],
              sleeve: null,
              put: p.put + p.stack,
              stack: 0,
              folded: false,
            });
          }
          G.pot = G.seats.reduce((n, p) => n + p.put, 0);
        },
        // to the end of this hand, checking or calling
        ride = () => {
          for (let i = 0; i < 12; i++) {
            until(cardsTurn, 40);
            if (!CARDS.on || CARDS.on.phase === "between") return !!CARDS.on;
            card("C");
          }
          return false;
        };
      const told = [],
        off = on("barman", d => told.push(d.how)),
        cat = l => cardsBest(l.map(([r, s]) => ({ r, s }))).cat;
      C.ranks =
        cat([
          [1, 0],
          [1, 1],
          [3, 2],
          [3, 3],
          [9, 0],
          [5, 1],
          [7, 2],
        ]) === 2 &&
        cat([
          [2, 0],
          [3, 1],
          [4, 2],
          [5, 3],
          [6, 0],
          [12, 1],
          [12, 2],
        ]) === 4 &&
        cat([
          [2, 0],
          [4, 0],
          [6, 0],
          [8, 0],
          [12, 0],
          [12, 1],
          [12, 2],
        ]) === 5 &&
        cat([
          [2, 0],
          [2, 1],
          [2, 2],
          [8, 0],
          [8, 1],
          [8, 2],
          [12, 2],
        ]) === 6 &&
        cat([
          [8, 1],
          [9, 1],
          [10, 1],
          [11, 1],
          [12, 1],
          [12, 2],
          [12, 3],
        ]) === 8;
      // five hands: the markers never change in number, the panel shows your hand; out with less, home with a cell for the lift
      const total = () => CARDS.on.pot + CARDS.on.seats.reduce((n, p) => n + p.stack, 0);
      C.sat = toTable() && S.cr === 4 && total() === 160 && $("cards").querySelectorAll(".mine img").length === 2;
      C.kept = ride() && total() === 160;
      C.lost =
        card("All in") !== undefined &&
        (() => {
          cardsYou(CARDS.on).stack = 0;
          CARDS.on.opts = null;
          CARDS.on.on("end", { last: true });
          return card("Get up");
        })() &&
        questOf("cards").out === "lost";
      until(() => !DEAL.id);
      seatUp();
      sim(1);
      P.x = 12;
      sim(0.2);
      C.back = told.at(-1) === "lost";
      // Imre broke, helped back in; Kesh broke stakes his pistol, and you win it; Vash in the door lets you by; the man sees it
      C.imre = toTable() && (rig("im"), ride()) && BAR.imre === "broke" && card("Push ten") && BAR.imre === "kept";
      C.stake = card("Next hand") && until(cardsTurn) && (rig("ks"), ride()) && CARDS.on.pistol && cardsSeat("ks").stack === 40;
      C.pistol =
        card("Next hand") && until(cardsTurn) && (rig("ks"), ride()) && card("Take Kesh") && until(() => BAR.pistol === "won", 5);
      C.door =
        card("Get up|Cash in") &&
        say("(Let him see the pistol.)") &&
        until(() => !DEAL.id, 30) &&
        questOf("cards").out === "won" &&
        S.cr > 8;
      C.shown = (() => {
        INTRO.come = "won";
        const arm = introMeetTalk(personById("stranger"), "arm").opts;
        return (
          /Kesh's pistol/.test(arm[0][0]) &&
          !arm.some(o => o[0] === "No.") &&
          meetTake("shown") === "shown" &&
          questOf("gun").out === "kesh"
        );
      })();
      HANDOVER.on = null;
      // Kesh's crown: seen, he folds for you; or said out loud, and the gun
      const crown = () => {
        cardsSeat("ks").sleeve = { r: 12, s: 1 };
        cardsSeat("ks").folded = false;
        BAR.saw = true;
        cardsAsk(CARDS.on);
      };
      C.leaned = toTable() && (crown(), card('"Fold, Kesh')) && until(() => cardsSeat("ks").folded, 10) && BAR.leaned;
      seatUp();
      C.out = until(() => !DEAL.id) && questOf("cards").out === "out" && !CARDS.on;
      C.called =
        toTable() && (crown(), card('"There')) && say("Hands up.") && until(() => told.at(-1) === "gun") && !questOf("cards").out; // (the log speaks of the man only once he is in)
      emit("manready");
      C.gun = until(() => !DEAL.id) && !SEAT.on && questOf("cards").out === "called";
      enter();
      seatSit("chairD");
      C.waits = say("I'm waiting for someone.") && until(() => told.at(-1) === "wait", 40);
      enter();
      Object.assign(P, { x: 3, y: 6.5 });
      C.ignored = until(() => told.at(-1) === "wait", 95);
      C.loaded =
        toTable() && (applySave(saveData()), sim(0.5), !BAR.stage && !SEAT.on && !DEAL.id && !CARDS.on && P.x < 13 && S.cr === 8);
      off();
      C.clean = LIFE.list
        .filter(L => /^(k|cup|pour|imre|walk_|back|deal|bc)/.test(L.id))
        .every(L => !cutCheck(L.id, undefined, L.sc).filter(w => !/prop|off screen|behind a wall|camera/.test(w.m)).length);
      seatDrop();
      SEAT.rise = null;
      emit("newgame");
      Object.assign(INTRO, { on: true, step: 5, met: false });
      // overheard talk: the new scenes are in each place, loop, say their lines and pass the cutscene checker
      const T = R.talk;
      for (const [lv, ids] of [
        ["berth-row", ["rentdoor", "convoy"]],
        ["well", ["dark", "berthsold", "rumour"]],
        ["dry-cell", ["badrun"]],
      ]) {
        introGo(lv);
        T[lv] = ids.every(id => {
          const L = lifeOf(id);
          return (
            L &&
            L.loop &&
            L.sc.says.length >= 2 &&
            !cutCheck(id, undefined, L.sc).filter(w => !/off screen|behind a wall|camera/.test(w.m)).length
          );
        });
      }
      fresh();
      return R;
    });
    for (const [k, what] of [
      [
        "gun",
        "the man waits at the counter and asks for a sidearm (quest; the compass leads to the pawn counter from anywhere, then back to him), the pawn counter sells it at ten (or eight with Nerve), a warden's piece costs four, he comments, then the walk to the docks starts",
      ],
      [
        "deals",
        "a sidearm for the drive acted out: the old pistol fetched from the back room till sold (also after a load), bought, haggled or taken off the fence by hand, all clean; walking out settles it; the compass points at the door, then the keeper",
      ],
      [
        "back",
        "the pawn keeper's back room: taken unseen while they sit, warned in the flap and let off if you step back, beaten with your hands (shop shut, saved) or thrown out",
      ],
      [
        "orrin",
        "side job Orrin's thirty: carry the word to Dace, then hand over his ten, pocket it, or sell Orrin out (Dace leaves)",
      ],
      ["bowls", "side job Two bowls short: shake Pim down for Tamsa, pay for him, or let him run (he leaves)"],
      [
        "cards",
        "poker in the back room (18wh): what beats what, markers kept count of, Imre helped back in, Kesh's pistol staked and won and shown to the man, his crown used or called, the door, waiting and ignoring, all told by `barman`",
      ],
      ["talk", "overheard talk: new conversations in Berth Row, the Well and the Dry Cell, looping, checked"],
    ])
      check("intro: " + what, Object.values(side[k]).every(Boolean), side[k]);
    const orrinDeals = await iv(() => {
      const R = {};
      // play one to its end: your hands do each gate when it offers or asks
      const play = (id, x, y) => {
        Object.assign(P, { x, y, vx: 0, vy: 0 });
        dealPlay(id);
        for (let i = 0; i < 400 && DEAL.id; i++)
          sim(0.25, () => {
            const W = dealGate();
            if (!W) return;
            const at = dealAt(W.L, W.D.asks[W.g.name] ? W.D.asks[W.g.name][0].at : W.g.name.split("-")[1]);
            P.a = Math.atan2(at[1] - P.y, at[0] - P.x);
            P.pitch = 0;
            MODES.walk.draw(1 / 60); // (your eye's place, which asks are aimed from, is set as the frame is drawn)
            if (promptCB && /^Take/.test(PROMPT_ASK.t)) promptCB();
          });
        return !DEAL.id;
      };
      introHalt();
      Object.assign(INTRO, { on: true, step: 3, met: false, docks: 0 });
      for (const [lv, ids, x, y] of [
        ["dry-cell", ["orrintwo", "orrinten", "orrinbroke"], 6.4, 6.1],
        ["well", ["daceten", "dacefive"], 20.5, 10.25],
      ]) {
        introGo(lv);
        for (const id of ids) {
          for (const k in QS) delete QS[k];
          S.cr = 20;
          const clean = !cutCheck(id, undefined, lifeOf(id).sc).filter(w => !/off screen|behind a wall|camera/.test(w.m)).length;
          R[id] = { clean, done: play(id, x, y), cr: S.cr, q: questOf("orrin").out || questOf("orrin").at };
        }
      }
      for (const k in QS) delete QS[k];
      questLog();
      return R;
    });
    check(
      "intro: Orrin's thirty is played out: its deals are in their rooms, clean, and end by hand with the right cells and step",
      Object.values(orrinDeals).every(d => d.clean && d.done) &&
        orrinDeals.orrintwo.cr === 22 &&
        orrinDeals.orrintwo.q === 1 &&
        orrinDeals.orrinten.cr === 10 &&
        orrinDeals.orrinten.q === "straight" &&
        orrinDeals.daceten.cr === 30 &&
        orrinDeals.daceten.q === 2 &&
        orrinDeals.dacefive.cr === 25 &&
        orrinDeals.dacefive.q === "tipoff",
      orrinDeals,
    );
    const looks = await iv(() => {
      const r = {},
        w = LEVELS["berth-row"].people.find(p => p.id === "hob").wear;
      r.bald = w.style === "monk" && w.hair !== undefined; // bald on top, a fringe of hair round the sides and back
      r.belly = w.belly > 0 && w.build === 2; // a heavy man
      r.default = !("belly" in LOOK) && !LOOK.belly; // nobody else changes
      r.builds =
        typeof voxPerson === "function" &&
        !!voxPerson({ ...LOOK, ...w }, "stand") &&
        !!voxPerson({ ...LOOK, ...w, belly: 0 }, "stand");
      return r;
    });
    check(
      "hob: bald on top with side hair, a belly (data, default off), his look builds",
      Object.values(looks).every(Boolean),
      looks,
    );
    const tune = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("dry-cell");
      P.x = 11.4;
      P.y = 8.2;
      P.a = -Math.PI / 2;
      sim(1);
      const mu = LIFE.list.find(L => L.id === "musician");
      r.plays = !!mu && !!mu.mus && mu.mus.loops >= 1; // a looping tune is laid ahead
      r.tune = !!TUNES.tired && TUNES.tired.bars.length === 0; // one instrument alone
      const near = mu.mus.vol;
      P.x = 2.6;
      P.y = 6.5;
      sim(1);
      r.louderNear = near > mu.mus.vol * 1.8 && mu.mus.vol > 0;
      introGo("well");
      sim(0.1);
      r.stopped = !mu.mus; // leaving the room stops it
      [P.x, P.y] = LEVEL.arrive; // just outside the bar door, in the Well
      sim(1);
      const leak = LIFE.list.find(L => L.id === "barhorn");
      r.leaks = !!leak && !!leak.mus && leak.sc.music.muffled; // faint and dull outside the door
      return r;
    });
    check(
      "life music: the musician's tune loops from his crate, louder near, stops when you leave; the Well hears it dull through the door",
      Object.values(tune).every(Boolean),
      tune,
    );
    {
      // the interior props (js/04e-interior.js): every agreed name exists, at real scale (1 cell = 2.2 m), wall things have no footprint
      const mp = await ic.newPage(),
        merrs = [];
      mp.on("pageerror", e => merrs.push(e.message));
      await mp.goto(URL);
      await mp.waitForTimeout(400);
      const pr = await mp.evaluate(() => {
        const names =
            "bed desk deskLamp wallShelf chairS armchair rug locker wardrobe toiletT basinT mirrorCab towelRail binS noticeBoard rib ventRound pipeRun doorPlate liftPanel handrail stripLamp barRound barStool backShelf tableR chairB riser stoolHigh micStand stall crateStack caseSeat counterShop shutter signBox parapet column lampRing planterDead drainGrate".split(
              " ",
            ),
          h = n => PROP_M[n].Z * PROP_M[n].s * 2.2, // metres tall
          p = { m: "rug", x: 3, y: 3, fa: 0 },
          q = { m: "bed", x: 3, y: 3, fa: 0 };
        fitProp(p);
        fitProp(q);
        return {
          all: names.filter(n => !PROP_M[n]),
          bed: Math.abs(h("bed") - 0.9) < 0.1 && Math.abs(PROP_M.bed.X * PROP_M.bed.s * 2.2 - 2) < 0.1,
          desk: Math.abs(h("desk") - 0.75) < 0.05,
          locker: Math.abs(h("locker") - 1.9) < 0.1,
          chair: h("chairS") > 0.8 && h("chairS") < 0.9,
          rugFree: p.hx < 0 && q.hx > 0, // a rug blocks no one, a bed does
          oldRiser: PROP_M.riserWide.X > 100 && PROP_M.riser.X === 64,
          sets: !!(
            WV.room &&
            WV.bath &&
            WV.corr &&
            WV.liftcar &&
            WV.well &&
            WV.bar &&
            WTEX.w &&
            WTEX.s &&
            WTEX.l &&
            FLOOR_TEX.corrA &&
            CEIL_SETS.lift
          ),
        };
      });
      check(
        "interior props: every agreed prop exists at real scale, rugs and wall fittings block no one, the material sets are there",
        Object.values(pr).every(v => (Array.isArray(v) ? !v.length : v)) && !merrs.length,
        { pr, merrs },
      );
      await mp.close();
    }
    check(
      "life music: the musician's tune loops from his crate, louder near, stops when you leave; the Well hears it dull through the door",
      Object.values(tune).every(Boolean),
      tune,
    );
    // ---- engine for the intro rework (Opus A): framed doors, double doors, per-area ceilings, life people in your way ----
    const eng = await iv(() => {
      const r = {};
      INTRO.on = false;
      addLevel({
        id: "enginetest",
        name: "Engine test",
        w: 20,
        h: 12,
        rects: [
          [1, 5, 14, 6],
          [3, 1, 5, 3],
          [16, 3, 18, 8],
        ],
        doors: [
          [4, 4],
          [15, 5],
          [15, 6],
        ],
        pairs: [[15, 5, 15, 6]],
        doorStyle: "frame",
        ceil: 1.4,
        ceils: [
          [3, 1, 5, 3, 1.2],
          [16, 3, 18, 8, 1.8],
        ],
        lamps: [
          { x: 4, y: 6, r: 4, i: 1.2, c: [255, 168, 92] },
          { x: 17, y: 5.5, r: 5, i: 1.5, c: [255, 190, 120] },
          { x: 4, y: 2, r: 3, i: 1, c: [255, 190, 120] },
        ],
        setups: [{ name: "Engine test", foes: [] }],
        spawn: [2, 5.5, 0],
        walls: "berth",
        amb: 1.25,
        gain: 3,
        seed: 5,
        dress: 0,
        dust: 0,
      });
      introGo("enginetest");
      INTRO.lock = null;
      P.stop = 0;
      r.free = !CUT.on;
      const D = DOORS[4 * MW + 4],
        A = DOORS[5 * MW + 15],
        B = DOORS[6 * MW + 15];
      r.framed = CUR.dframe && D.ax === 1 && D.ub - D.ua < 0.5 && A.ub === 1 && B.ua === 0 && A.mate === B;
      const look = () => {
        Object.assign(P, { x: 4.5, y: 6.3, ex: 4.5, ey: 6.3, a: -Math.PI / 2, vx: 0, vy: 0 });
        TIME = 100;
        renderWalk();
        return FB.slice();
      };
      D.hold = 0;
      sim(0.1);
      const shut = look();
      D.hold = 1;
      sim(0.1);
      const open = look(),
        row = (H * 0.55) | 0,
        c = row * W + (W >> 1),
        e = row * W + ((W * 0.08) | 0);
      r.leafMoves = shut[c] !== open[c] && shut[e] === open[e]; // the middle changes, the wall beside the door stays
      // only the door moves: the wall over its header stays; the leaf is a door panel of its own, not the wall's look
      const moved = y => shut[y * W + (W >> 1)] !== open[y * W + (W >> 1)];
      let top = row; // up the middle column from the leaf to its top edge: the rows over it (the header, the wall) stay put
      while (top > 0 && (moved(top - 1) || moved(top - 2) || moved(top - 3))) top--;
      r.top = top / H;
      r.headStays = DOOR.h > 0.85 && DOOR.h < 0.95 && top > H * 0.15 && ![4, 5, 6, 7, 8].some(k => moved(top - k));
      r.leafOwn = CUR.dtex[4 * MW + 4] === DOOR_LEAF["*"] && !Object.values(WTEX).includes(DOOR_LEAF.K) && DOOR_LEAF.L !== WTEX.L;
      // walking through: the opening lets you by, a jamb pushes you back into it
      Object.assign(P, { x: 4.5, y: 5.6, a: -Math.PI / 2, vx: 0, vy: 0 });
      keys.KeyW = true;
      sim(1.5);
      keys.KeyW = false;
      r.through = P.y < 3.8;
      Object.assign(P, { x: 4.1, y: 4.5, vx: 0, vy: 0 });
      sim(0.1);
      r.jamb = P.x > 4.25;
      delete D.hold;
      A.hold = 0.7;
      sim(0.1);
      r.pair = B.open === A.open && A.open > 0.6;
      r.ceils = ceilAt(4.5, 2) === 1.2 && ceilAt(17, 5) === 1.8 && ceilAt(8, 5) === 1.4;
      A.hold = 1;
      sim(0.1);
      Object.assign(P, { x: 12, y: 5.5, ex: 12, ey: 5.5, a: 0 }); // the lobby's higher ceiling through the open double door
      renderWalk();
      const withC = FB.slice(),
        ch = CUR.ch;
      CUR.ch = null;
      renderWalk();
      CUR.ch = ch;
      r.ceilDrawn = withC.some((v, i) => v !== FB[i]);
      // a life person stands in your way: you are pushed out of their circle
      introGo("berth-row");
      sim(0.2);
      const L = LIFE.list.find(L => !L.hidden && L.sc.order.some(id => !L.sc.actors[id].prop && !L.sc.actors[id].item));
      const id = L.sc.order.find(id => !L.sc.actors[id].prop && !L.sc.actors[id].item),
        s = actorAt(L.sc, id, L.t);
      Object.assign(P, { x: s.x + 0.05, y: s.y, vx: 0, vy: 0 });
      sim(0.1);
      const s2 = actorAt(L.sc, id, L.t);
      r.blocked = BLOCKERS.length > 0 && Math.hypot(P.x - s2.x, P.y - s2.y) > 0.35;
      return r;
    });
    check(
      "engine: framed doors (only a door-panel leaf slides into its pocket, the wall over the header stays, jambs block), double doors move as one, per-area ceilings drawn, life people block you",
      Object.values(eng).every(Boolean),
      eng,
    );
    // ---- engine, round 2 (Opus A): doors in alcoves with a real frame and a thick leaf, no streaks at pairs, ledges, furniture
    const eng2 = await iv(() => {
      const r = {};
      INTRO.on = false;
      introGo("enginetest");
      INTRO.lock = null;
      const D = DOORS[4 * MW + 4],
        B = DOORS[6 * MW + 15],
        kinds = () => [...DH_K.slice(0, DH_N)];
      D.hold = 0;
      Object.assign(P, { x: 4.5, y: 4.75, vx: 0, vy: 0 });
      sim(0.1);
      r.alcove = P.y > 4.8 && P.y < 4.9; // you stand in the door's alcove, against the shut leaf's wall
      doorHits(D, 0.5, -0.2, 0, 1, 0, 2, true);
      r.shutLeaf = kinds().includes(DHK.leaf) && kinds().includes(DHK.head);
      D.open = 1;
      doorHits(D, 0.5, -0.2, 0, 1, 0, 2, true);
      r.openPasses = !kinds().includes(DHK.leaf) && !kinds().includes(DHK.wall);
      doorHits(D, 0.25, -0.2, 0, 1, 0, 2, true);
      r.slab = kinds().includes(DHK.wall) && kinds().includes(DHK.jamb); // beside the opening: the frame, then the wall
      delete D.hold;
      B.open = 1;
      doorHits(B, 0, 0.3, 0.05, 1, 0, 2, true); // a ray crossing into a pair's half from its mate: no wall at the seam (the old streaks)
      r.noStreak = !kinds().includes(DHK.wall);
      r.dslot = !!WTEX.dslot;
      // a ledge a metre up stops you where floors have heights
      introGo("well");
      INTRO.lock = null;
      const fh = CUR.fh,
        ok = (x, y) => MAP[y][x] === "." && !(CUR.nowalk && CUR.nowalk[y * MW + x]) && spotFree(x + 0.5, y + 0.5, 0.3);
      let x0 = 0,
        y0 = 0;
      for (let y = 1; y < MH - 1 && !x0; y++)
        for (let x = 1; x < MW - 2 && !x0; x++)
          if (ok(x, y) && ok(x + 1, y) && ok(x + 2, y) && Math.abs(fh[y * MW + x] - fh[y * MW + x + 1]) < 0.1)
            ((x0 = x), (y0 = y));
      const i = y0 * MW + x0 + 1,
        keep = fh[i];
      fh[i] = fh[y0 * MW + x0] + 1;
      Object.assign(P, { x: x0 + 0.5, y: y0 + 0.5, a: 0, vx: 0, vy: 0 });
      keys.KeyW = true;
      sim(1);
      keys.KeyW = false;
      r.ledge = P.x < x0 + 1 - MOVE.r + 0.02;
      fh[i] = keep;
      // life people far off use their plain frames (a cheap body), near ones are acted
      const far = LIFE.list.find(L => !L.hidden && L.sc.rate && Math.hypot(L.at[0] - P.x, L.at[1] - P.y) > ACT.near + 3);
      r.lod = !far || far.sc.order.every(id => actModel(far.sc, id, far.t) === null);
      // furniture: no vault over the bar, small seats pushed past
      introGo("dry-cell");
      INTRO.lock = null;
      const bar = PROPS.find(p => p.m === "barRound");
      r.noVault = !PROP_M.barRound.vault && !PROP_M.bed.vault && PROPS.filter(p => p.m === "chairB").every(p => p.hx < 0);
      Object.assign(P, { x: bar.x - bar.hx - 0.3, y: bar.y, a: 0, vx: 0, vy: 0 });
      r.noVaultHere = vaultSpot() === null;
      // someone standing in a doorway doesn't stop you; pressed against someone a second, you squeeze past
      r.doorway = nearDoor(DOORS[Object.keys(DOORS)[0]].x + 0.5, DOORS[Object.keys(DOORS)[0]].y + 0.5);
      for (let k = 0; k < 70; k++) ((TIME += 1 / 60), slipPast());
      const slip = slipPast();
      TIME += 0.5;
      r.slip = slip && !slipPast();
      // per-area ceiling textures, and the hands flat on the table when leaning on it
      const cl = CCL.slice();
      ceilTextures({ ceilTex: [[0, 0, 1, 1, "lift"]], ceils: [[3, 1, 4, 2, 1.2, "room"]] }, cl, MW, MH);
      r.ceilTex = CEIL_SETS.lift.includes(cl[0]) && CEIL_SETS.room.includes(cl[MW + 3]) && cl[5 * MW + 9] === CCL[5 * MW + 9];
      r.leanTable = POSE_HANDS.leanTable[0] === PALM_DOWN && POSE_HANDS.leanTable[1] === PALM_DOWN;
      return r;
    });
    check(
      "engine 2: doors in alcoves with a frame and a thick leaf, no pair streaks, ledges stop you, far life plain, no furniture vaults, doorways never jammed, ceilTex, leanTable",
      Object.values(eng2).every(Boolean),
      eng2,
    );
    // the lift's panels lie flat on their walls, facing in (round 2 fix): thin, flush, at chest height; the rails run along the walls
    const flat = await iv(() => {
      const r = {};
      for (const lv of ["berth-row", "well"]) {
        introGo(lv);
        const [cx, cy] = LEVEL.lift.at,
          q = PROPS.find(q => q.m.startsWith("liftPanel") && Math.hypot(q.x - cx, q.y - cy) < 1.5),
          M = q.mm,
          f = [Math.cos(q.fa), Math.sin(q.fa)], // where its front looks
          wx = q.x - f[0] * 0.2,
          wy = q.y - f[1] * 0.2, // just behind it: the wall
          ex = Math.abs(f[0]) > 0.5,
          face = ex ? Math.round(q.x) : Math.round(q.y),
          gap = Math.abs((ex ? q.x : q.y) - face);
        r[lv + "Faces"] = solid(wx, wy) && !solid(q.x + f[0] * 0.3, q.y + f[1] * 0.3) && Math.abs(f[0] * f[1]) < 1e-6;
        r[lv + "Thin"] = M.Y * M.s <= 0.032 && Math.abs(gap - (M.Y * M.s) / 2) < 0.005; // its back on the wall
        const mid = q.z + (M.Z * M.s) / 2;
        r[lv + "Chest"] = mid > 0.5 && mid < 0.7;
        r[lv + "Rails"] = PROPS.filter(p => p.m === "handrail" && Math.hypot(p.x - cx, p.y - cy) < 1.5).every(p =>
          solid(p.x - Math.cos(p.fa) * 0.1, p.y - Math.sin(p.fa) * 0.1),
        );
      }
      introGo("berth-row");
      const L = PROPS.find(q => q.m === "liftPanel");
      r.lobby =
        !!L && !solid(L.x, L.y) && solid(L.x - Math.cos(L.fa) * 0.05, L.y - Math.sin(L.fa) * 0.05) && L.mm.Y * L.mm.s <= 0.032;
      return r;
    });
    check(
      "lift panels lie flat on the wall facing into the car, thin and at chest height (the lobby's too); rails along the walls",
      Object.values(flat).every(Boolean),
      flat,
    );
    const plan = await iv(() => {
      introGo("dry-cell");
      sim(0.2);
      const r = {},
        L = LEVELS["dry-cell"],
        P2 = m => L.props.filter(p => p[0].startsWith(m));
      const d = (a, b) => Math.hypot(a[1] - b[1], a[2] - b[2]);
      r.ring =
        P2("barRound").length === 4 && P2("barStool").length >= 4 && P2("backShelf").length === 1 && P2("lampRing").length === 1;
      r.tables =
        P2("tableR").length >= 4 &&
        P2("tableR").length <= 5 &&
        P2("chairB").every(c =>
          P2("tableR")
            .concat(P2("tableCard"))
            .some(t => d(c, t) < 0.7),
        );
      r.stage =
        P2("riser").length === 1 &&
        P2("stoolHigh").length === 1 &&
        d(P2("riser")[0], P2("stoolHigh")[0]) < 0.2 &&
        P2("stoolHigh")[0][4] > 0.1;
      r.room = L.ceil === 1.5 && L.doorStyle === "frame" && L.glass.length >= 8 && L.doors.length === 3;
      const seated = ["sleeper", "cells", "kcards"];
      let n = 0;
      for (const q of LIFE.list.filter(q => seated.includes(q.id)))
        for (const a of Object.values(q.sc.cast)) {
          if (!/^sit/.test(a.opts.pose || "")) continue;
          n++;
          const c = P2("chairB").find(c => Math.hypot(c[1] - a.opts.at.x, c[2] - a.opts.at.y) < 0.06);
          const t =
            c &&
            P2("tableR")
              .concat(P2("tableCard"))
              .find(t => d(c, t) < 0.7);
          if (!c || !t || Math.hypot(a.opts.at.x - t[1], a.opts.at.y - t[2]) > 0.55) r["bad " + a.id] = false; // on a chair that is pulled up to a table
        }
      r.seated = n >= 4;
      const st = L.market.stranger;
      r.stranger = Math.hypot(st.x - 8, st.y - 5.5) > 1.0 && Math.hypot(st.x - 8, st.y - 5.5) < 1.5; // standing at the counter's outer edge
      return r;
    });
    check(
      "dry cell: a round counter with stools, round tables with chairs pulled in, seated people on them, a low stage with a high stool, 1.5 ceilings",
      Object.values(plan).every(Boolean),
      plan,
    );
    // ---- Kesh's table acted out (content/life/card-table.js): a scene for every act, one touch told in each, nothing cut into
    const acts = await iv(() => {
      useLevel("dry-cell");
      resetRoom(0);
      const told = LIFE_CARDS.beats.every(n => (LIFE_SRC[n].src.match(/emit cardhit/g) || []).length === 1),
        off = ["backidle", "ct_ks_bet", "ct_im_fold", "ct_vs_rake"].flatMap(n => {
          SCENES[n] = LIFE_SRC[n];
          playScene(n);
          cutSeek(0);
          const rows = actCheck(n, 0.1, 0.25).filter(r => r.bad > 0.35);
          delete SCENES[n];
          return rows.map(r => n + ": " + r.touch);
        });
      return { beats: LIFE_CARDS.beats.length, told, off };
    });
    check(
      "card table: a scene for every act, the touch told once in each, hands on the felt and nobody in the table or a chair",
      acts.beats === 29 && acts.told && !acts.off.length,
      acts,
    );
    // ---- Berth Row's wear (round 5, R): flat puddles, a sick flickering lamp, dumps only in corners; nobody in a life scene walks into a prop ----
    const rowWear = await iv(() => {
      introGo("berth-row");
      sim(0.2);
      const r = {},
        L = LEVELS["berth-row"];
      r.puddles = L.props.filter(p => p[0] === "puddle").length >= 3;
      r.dump = L.props.filter(p => ["scrapHeap", "cargoBox", "crateStack"].includes(p[0])).length >= 3;
      r.sick = L.lamps.some(l => l.fl && l.c && l.c[2] < 160);
      r.lane = (() => {
        for (let x = 2; x <= 31; x += 0.25) if (![7.5, 8, 8.5].some(y => !propAt(x, y, 0.2))) return false; // a free lane at every step down the hall
        return true;
      })();
      let hits = 0;
      for (const q of LIFE.list)
        for (const id of q.sc.order) {
          const a = q.sc.actors[id];
          if (a.prop || a.item || a.ship) continue;
          for (let t = 0; t <= q.dur; t += 0.25) {
            const s = actorAt(q.sc, id, t);
            // (knees belong under a table: seated people are measured by the 4 cm check of the life scenes)
            if (s.vis && !s.down && !/^sit/.test(s.pose) && propAt(s.x, s.y, 0.12)) hits++;
          }
        }
      r.scenesClear = hits === 0;
      return r;
    });
    check(
      "berth row wear: puddles, dumped cargo and scrap, a sick flickering lamp, a free lane all down the hall, no life scene walks into a prop",
      Object.values(rowWear).every(Boolean),
      rowWear,
    );
    const anim = await iv(() => {
      const r = {};
      // life walks turn into their way, round corners and to their end facing: no snap or jump from one frame to the next
      for (const lv of ["berth-row", "dry-cell"]) {
        introGo(lv);
        for (const L of LIFE.list)
          for (const id of L.sc.order) {
            let p = null;
            for (let t = 0; t <= L.dur; t += 1 / 60) {
              const s = actorAt(L.sc, id, t);
              if (p && !s.down && (Math.abs(angDiff(p.fa, s.fa)) > 0.25 || Math.hypot(s.x - p.x, s.y - p.y) > 0.2)) {
                r[`snap ${lv} ${L.id}.${id} at ${t.toFixed(2)}`] = false;
                break;
              }
              p = s;
            }
          }
      }
      // a held broom is shorter than the one holding it
      const br = STAGE_ITEMS.broom;
      r.broom = br.Z * br.s > 0.5 && br.Z * br.s < 0.7;
      // talking to someone perched at the bar: they stay facing the bar and turn head and chest; the barkeep turns his body
      INTRO.lock = null;
      const talkTo = (x, y, a, who) => {
        P.x = x;
        P.y = y;
        P.a = a;
        CHAT.t = -1;
        const f = chatFind();
        if (!f || f.id !== who) return null;
        const L = f.L,
          fa0 = actorAt(L.sc, who, L.t).fa;
        chatStart(f);
        sim(0.8);
        const fa1 = actorAt(L.sc, who, L.t).fa,
          T = ACT.turnTo;
        endTalk();
        sim(2); // (on his feet the barkeep takes a second and a half to turn back)
        return {
          turned: Math.abs(angDiff(fa0, fa1)),
          head: !!(T && T.id === who && T.k > 0.9),
          after: Math.abs(angDiff(fa0, actorAt(L.sc, who, L.t).fa)),
        };
      };
      const bd = talkTo(5.9, 5.6, 0, "bd");
      r.perched = !!bd && bd.turned < 0.01 && bd.head && !ACT.turnTo;
      const kp = talkTo(8, 4.5, Math.PI / 2, "kp");
      r.keeper = !!kp && kp.turned > 1 && kp.after < 0.05; // turns round to you on his feet, and back after
      if (!r.perched) r.bd = bd;
      if (!r.keeper) r.kp = kp;
      return r;
    });
    check(
      "life acting: walks turn without snaps, a held broom at a person's scale, people at a bar or table turn their head to talk",
      Object.values(anim).every(Boolean),
      anim,
    );
    // ---- round 5, W: the wear kit for a ship in disarray (js/04g-grime.js, 04a-light broken lamps, 04e broken props, 05c drip and short) ----
    const wear = await iv(() => {
      const r = {};
      INTRO.on = false;
      useLevel("wear-test");
      resetRoom(0);
      KC.off = true;
      S.armed = false;
      // grime on a wall: the face's texture is a painted copy (its far copies too); on the floor: the cell's tile is a painted copy
      const wr = WEAR[1 * MW + 5],
        base = wallTex(5, 1, 1, 1),
        worn = wr && wornTex(base, wr, 2, 0);
      r.wall =
        !!worn && worn !== base && worn.c.some((c, i) => c !== base.c[i] || worn.s[i] !== base.s[i]) && worn.mc[3] !== base.mc[3];
      const pt = CFL[3 * MW + 5];
      r.floor =
        !Object.values(FLOOR_TEX).flat().includes(pt) && !FLT.flat().includes(pt) && pt.mc[0] === pt.c && pt.c.includes(15); // (the oil: the deck's darkest slate)
      r.kinds = ["stain", "rust", "scorch", "crack", "patch", "stripe", "dirt", "puddle", "oil"].every(k => GRIME_K[k]);
      return r;
    });
    check(
      "wear: grime is painted into copies of the wall and floor textures, far copies included (all nine kinds)",
      Object.values(wear).every(Boolean),
      wear,
    );
    // ---- the wear kit on every surface (js/04g-grime.js faces, risers, ceilings; js/04h-wear.js level `wear`, worn piers and rails) ----
    const wear2 = await iv(() => {
      const r = {};
      GRIME_TEX.clear(); // (a cache shared by all places: start empty, so the count below is this place's own)
      useLevel("wear-test");
      resetRoom(0);
      const g = WEAR[9 * MW + 11]?.grime || [], // a gallery's face (a raised floor cell), its riser at (7, 15), the pier
        st = WEAR[15 * MW + 7]?.grime || [];
      r.face = g.some(m => m.g.k === "stain" && m.face === 1) && wornTex(WTEX.uShutD, WEAR[9 * MW + 11], 1, 0) !== WTEX.uShutD;
      r.riser = st.some(m => m.g.k === "scorch" && m.f === -1); // a riser hangs from its top: keyed as drawWalls keys it
      r.ceil = !Object.values(CEIL_SETS)
        .flat()
        .concat(CEILS)
        .includes(CCL[10 * MW + 5]);
      const auto = wearGrime(LEVEL),
        ks = new Set(auto.map(e => e.k + (e.at ? "F" : e.ceil ? "C" : "W")));
      r.auto = ["dirtW", "cornerW", "stainW", "rustW", "edgeF", "laneF", "edgeC"].every(k => ks.has(k));
      r.pieces =
        ["Ir", "Id", "Ip"].every(k => WTEX[k] && WTEX[k].up) &&
        ["Rust", "Dent", "Chain", "Tape", "Bent"].every(h => PROP_M["wellRail" + h + 3]);
      r.placed = PROPS.some(p => p.m === "wellRailChain1") && PROPS.filter(p => /^wellRail/.test(p.m)).every(p => p.hx > 0);
      r.shared = GRIME_TEX.size < auto.length; // cells that paint alike share one copy
      r.optIn = !LEVELS.training.wear && wearGrime(LEVELS.training).length === 0; // a level without `wear` gets none
      return r;
    });
    check(
      "wear kit: grime on gallery faces, risers and ceilings; a level's `wear` adds base grime from its map; worn piers and rails",
      Object.values(wear2).every(Boolean),
      wear2,
    );
    // ---- the floor's wear (js/04j-ground.js): one soft field, no repeats, no black, dirt where it gathers ----
    const ground = await iv(() => {
      const r = {};
      useLevel("well");
      resetRoom(0);
      const open = [],
        mean = i => CFL[i].s.reduce((a, v) => a + v, 0) / 4096;
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === ".") open.push(y * MW + x);
      r.own = new Set(open.map(i => CFL[i])).size > open.length * 0.9; // (nearly) every cell its own painted copy
      let black = 0;
      for (const i of open) for (const c of CFL[i].c) black += c === 0;
      r.black = black / (open.length * 4096) < 0.004; // (puddles, scorch, weld seams and the lift's sill only; no black blots or shoulders)
      r.corner = mean(4 * MW + 9) > mean(6 * MW + 16) + 4; // the plaza's corner by the pawn counter is dirtier than its middle
      r.far = mean(open[0]) !== 0 && GROUND_Q === null; // all painted at once off a lift ride
      BUILD_NEAR = [16, 26, 2.5]; // a ride: round the car now, the rest a few ms a frame
      useLevel("well");
      resetRoom(0);
      BUILD_NEAR = null;
      r.ride = !!GROUND_Q && GROUND_Q.cells.length > 0;
      while (!buildMore(1e9));
      r.rideDone = GROUND_Q === null;
      useLevel("wear-test"); // (back to the wear room for the checks after this one)
      resetRoom(0);
      return r;
    });
    check(
      "floor wear: every Well floor cell its own soft painted copy, no black blots, corners dirtier than the middle; a lift ride paints the rest later",
      Object.values(ground).every(Boolean),
      ground,
    );
    const lamps = await iv(() => {
      const r = {},
        L = k => LAMPS.find(l => l.fl === k);
      const seen = { buzz: new Set(), flicker: new Set(), dying: new Set() };
      for (let t = 0; t < 30; t += 1 / 30) {
        TIME = 200 + t;
        updLight();
        for (const k in seen) seen[k].add(lampLevel(L(k)) < 0.5 ? "low" : "high");
      }
      r.faults = Object.values(seen).every(s => s.size === 2); // each one dips and comes back
      // a dying lamp is dark most of the time, a buzzing one lit most of the time
      let dark = 0,
        lit = 0;
      for (let t = 0; t < 30; t += 0.1) {
        TIME = 300 + t;
        updLight();
        dark += lampLevel(L("dying")) < 0.5;
        lit += lampLevel(L("buzz")) === 1;
      }
      r.dying = dark > 200;
      r.buzz = lit > 250;
      const dead = LAMPS.find(l => l.dead);
      r.dead = !!dead && !glowLamps().includes(dead) && lmAt(dead.x, dead.y) < lmAt(2.5, 3.5) - 0.3;
      r.oldFlicker = lampLevel({ fl: 1 }) === flick;
      return r;
    });
    check(
      "wear: broken lamps buzz, flicker and die out of step; a dead lamp gives no light or glow",
      Object.values(lamps).every(Boolean),
      lamps,
    );
    const kit = await iv(() => {
      const names =
        "panelOpen cableHang ductDent fanStopped screenCracked pipeRag lampHang crateDump trashPile tarp bucketLeak".split(" ");
      const r = {};
      for (const n of names) {
        const M = PROP_M[n];
        if (!M || !PROPS.some(p => p.m === n) || M.Z * M.s > 0.8 || M.X * M.s > 1.01) r[n] = false;
      }
      r.walls = ["cableHang", "ductDent", "fanStopped", "screenCracked", "pipeRag", "lampHang", "panelOpen"].every(
        n => PROP_M[n].thru,
      );
      return r;
    });
    check("wear: the broken props are there at real scale, wall fittings walk-through", Object.values(kit).every(Boolean), kit);
    const fx = await iv(() => {
      const r = {};
      fxClear();
      const step = n => {
        for (let i = 0; i < n; i++) {
          TIME += 1 / 60;
          FDT = 1 / 60;
          updWalk(1 / 60);
        }
      };
      Object.assign(P, { x: 4, y: 3.5, vx: 0, vy: 0 });
      const d = LIFE.fx.find(f => f.k === "drip"),
        sh = LIFE.fx.find(f => f.k === "short");
      d.t = 0;
      sh.t = 99;
      step(1);
      const drops = () => [...FXT.slice(0, FXC)].filter(i => i === FXK.drop.id).length;
      r.drop = drops() === 1;
      d.t = 99;
      let splashed = false;
      for (let i = 0; i < 60 && !splashed; i++) (step(1), (splashed = [...FXT.slice(0, FXC)].includes(FXK.splash.id)));
      step(2);
      r.splash = splashed && drops() === 0; // and the drop is gone
      fxClear();
      sh.t = 0;
      let most = 0,
        flash = false;
      for (let i = 0; i < 50; i++) (step(1), (most = Math.max(most, FXC)), (flash ||= DLIGHTS.some(l => l.k === "flash")));
      r.short = flash && most >= 3 && sh.pops === 0; // its fit ran: sparks, a flash, every crack done
      return r;
    });
    check(
      "wear: a drip lets a drop fall that splashes on the deck; a shorting panel throws fits of sparks",
      Object.values(fx).every(Boolean),
      fx,
    );
    check("intro: no page errors", ierrs.length === 0, ierrs.slice(0, 3));
    await ic.close();
  });
  await section("lift", async () => {
    // ---- the rework's lift, talk and flow (content/lift-car.js, 18w-chat, 18u, 09-ui) ----
    // the rides draw hundreds of frames and build the Well again and again, which fills a page with gigabytes: the section runs on
    // three fresh pages, one for each group of checks
    let rc, rp;
    const rerrs = [],
      rv = f => rp.evaluate(f),
      openLift = async () => {
        if (rc) await rc.close();
        rc = await ctx();
        rp = await rc.newPage();
        rp.on("pageerror", e => rerrs.push(e.message));
        await rp.goto(URL + "#intro");
        await rp.waitForTimeout(700);
        await rv(() => {
          window.sim = (sec, fn) => {
            for (let i = 0; i < sec * 60; i++) {
              if (i % 60 === 59 && window.gc) gc(); // native canvas memory grows unseen by the collector: collect each second
              TIME += 1 / 60;
              FDT = 1 / 60;
              if (fn && fn(i / 60) === false) break;
              updWalk(1 / 60);
              mdx = mdy = 0;
            }
          };
          sim(6 + INTRO_DATA.wake.before.len); // (Hob is heard down the row first, then the knocks and the waking)
        });
      };
    await openLift();
    const hud = await rv(() => {
      const r = {};
      sim(0.2);
      updHud(1 / 60);
      r.bare = $("hud").textContent === "" && $("ammo").textContent === "" && $("cr").textContent === "";
      S.cr += 5;
      sim(0.2);
      updHud(1 / 60);
      r.cells = $("cr").textContent.includes("8 PC") && $("hud").textContent === "";
      for (let i = 0; i < 300; i++) updHud(1 / 60);
      r.fades = $("cr").textContent === "";
      INTRO.on = false;
      updHud(1 / 60);
      r.normal = $("hud").textContent.includes("HEALTH"); // outside the intro the combat HUD is back
      INTRO.on = true;
      S.armed = true;
      P.gun = 1;
      introGo("berth-row");
      r.noGun = !S.armed && P.gun === 0;
      return r;
    });
    check(
      "intro: no combat HUD (cells show when they change), and a level change leaves you unarmed with the gun down",
      Object.values(hud).every(Boolean),
      hud,
    );
    const esc = await rv(() => {
      const r = {};
      sim(0.1);
      P.x = 8.5;
      P.y = 10.2;
      P.a = -Math.PI / 2;
      sim(0.3);
      promptCB();
      sim(1.4);
      talkKey("Tab");
      sim(0.3);
      r.talkOffer =
        $("prompt").style.display === "block" &&
        $("prompt").textContent.includes("Talk to Hob") &&
        !$("prompt").textContent.includes("open it");
      promptCB();
      sim(0.1);
      r.again = !!TALK.p && TALK.p.id === "hob";
      return r;
    });
    check(
      "intro: breaking off Hob's talk leaves 'Talk to Hob' at the open door, not 'open it'",
      Object.values(esc).every(Boolean),
      esc,
    );
    const open1 = await rv(() => {
      const r = {};
      endTalk();
      sim(0.2);
      INTRO.step = 1;
      INTRO.opened = false;
      INTRO.lock = null;
      INTRO.dressed = false;
      INTRO.hint = true;
      INTRO.calls = 0; // the first call names him
      introCall(true);
      P.x = 8.5;
      P.y = 10.0;
      sim(0.3);
      sayTick(); // (the frame loop's)
      r.voice = $("cap").textContent.includes("It's Hob");
      r.hint = $("introhint").style.display === "block" && $("introhint").textContent.includes("open the door");
      INTRO.opened = true;
      INTRO.hint = false;
      introNote(null);
      sayHush();
      INTRO.step = 2;
      P.x = 9.1;
      P.y = 10.4;
      P.a = Math.PI;
      sim(0.3);
      r.locker = $("prompt").textContent.includes("Get dressed");
      return r;
    });
    check(
      "intro: Hob calls through the door (his name, the rent), a first-time hint says E, and the locker prompt says Get dressed",
      Object.values(open1).every(Boolean),
      open1,
    );
    const empty = await rv(() => {
      const r = {};
      INTRO.on = true;
      openSuit(1);
      // the story's kit (18za): every shelf says Nothing but the clothes on your back, and no quick slot holds anything else
      r.cats = ITEM_CATS.every(c => {
        const l = c.items();
        return l.length === 1 && l[0].id === (c.id === "outfit" ? GEAR_ST.worn.outfit : "none");
      });
      r.slots = wornSlots().every(w => (w[1] === "outfit") === !!w[2]);
      r.text = !/Skitter|Warden|Hush|Vest|Charge packs/.test($("menu").textContent);
      closeSuit();
      return r;
    });
    check(
      "intro: the suit menu holds only the clothes on your back in the intro (no weapons, armour, gear or quick slots)",
      Object.values(empty).every(Boolean),
      empty,
    );
    const grog = await rv(() => {
      const r = {},
        pour = CHATS["dc-keep"]().opts[0][2];
      S.cr = 0;
      r.short = /That's none/.test(pour()) && S.cr === 0;
      S.cr = 8;
      r.paid = pour() === null && S.cr === 7;
      return r;
    });
    check(
      "intro: a chat answer can run an action: the Dry Cell keeper takes a cell for a cup (and says so when you are short)",
      Object.values(grog).every(Boolean),
      grog,
    );
    // ---- bug sweep (round 3, B): fixes found by playing the intro through ----
    const nofight = await rv(() => {
      const r = {},
        key = code =>
          dispatchEvent(new KeyboardEvent("keydown", { code })) || dispatchEvent(new KeyboardEvent("keyup", { code }));
      INTRO.on = true;
      INTRO.lock = null;
      S.armed = false;
      THROWN.length = 0;
      for (const k of ["KeyH", "Tab", "Digit1", "Digit2", "KeyT", "KeyG", "KeyN"]) key(k);
      sim(0.5);
      r.noGun = !S.armed && P.gun === 0 && !/Sidearm|Main|Warden|Skitter/.test($("toast").textContent);
      r.noThrows = THROWN.length === 0;
      r.noFists = melee() === null && takedownTarget() === null;
      return r;
    });
    check(
      "intro: no gun, throws, stims or fists in the intro (H, Tab, 1, 2, T, G, N, Q do nothing)",
      Object.values(nofight).every(Boolean),
      nofight,
    );
    const words = await rv(() => {
      const r = {};
      Object.assign(INTRO, { on: true, step: 3, dressed: true, lock: null, met: false });
      introQuest(true);
      introGo("berth-row");
      r.row = stepText(trackedStep()).includes("end of the row");
      introGo("well");
      r.well = !/end of the row/.test(stepText(trackedStep())) && /Well/.test(stepText(trackedStep()));
      INTRO.step = 3;
      introGo("dry-cell");
      r.bar = stepText(trackedStep()) === INTRO_DATA.meet.step && $("toast").style.display === "none"; // (the step is the card's to tell: 18yb)
      const st = personById(LEVEL.meet.who);
      // he comes in when the bar says so, and never starts the talk himself: E does
      INTRO.come = null;
      emit("barman", { how: "won" });
      sim(4);
      Object.assign(P, { x: st.x + 1.1, y: st.y, a: Math.PI });
      sim(0.5);
      r.waits = !TALK.p && $("prompt").textContent.includes("Talk to Stranger") && /Meet the man/.test(stepText(trackedStep()));
      PROMPT_ASK.cb && PROMPT_ASK.cb();
      sim(0.3);
      r.talk = TALK.p === st && $("prompt").style.display === "none"; // no "Talk to Stranger" under his words
      endTalk();
      return r;
    });
    check(
      "intro: the quest line fits where you are (no 'lift at the end of the row' in the Well), the bar names the next step, no prompt under a talk",
      Object.values(words).every(Boolean),
      words,
    );
    const storey = await rv(() => {
      introGo("well");
      if (!CUR.fh) return { flat: true };
      const at = (x, y) => CUR.fh[(y | 0) * MW + (x | 0)];
      for (const L of LIFE.list)
        for (const id of L.sc.order) {
          const a = L.sc.actors[id],
            q = actorAt(L.sc, id, L.t);
          if (a.prop || a.item || !q.vis) continue;
          for (let k = 0; k < 24; k++) {
            const x = q.x + Math.cos(k / 3.82) * 1.2,
              y = q.y + Math.sin(k / 3.82) * 1.2;
            if (!spotFree(x, y, 0.28) || Math.abs(at(x, y) - at(q.x, q.y)) <= 1) continue;
            P.x = x;
            P.y = y;
            P.a = Math.atan2(q.y - y, q.x - x);
            return { tried: L.id + "/" + id, none: !chatFind() && !personInFront(1.6) };
          }
        }
      return { none: true };
    });
    check("intro: no 'Talk to' a person a storey above or below you in the Well", storey.flat || storey.none, storey);
    const fresh = await rv(() => {
      Object.assign(INTRO, { on: true, step: 1, dressed: false, lock: null, opened: true });
      introGo("berth-row");
      saveGame();
      INTRO.on = false; // as a fresh page: the room is remade before the intro's part of the save is back
      personById("hob").talk = null;
      loadGame();
      const h = personById("hob");
      return { talk: h.talk === introHobTalk, shut: !INTRO.opened, step: INTRO.step === 1 };
    });
    check(
      "intro: a save loaded on a fresh page gives Hob his talk back (not a stranger's line) and your door shut",
      Object.values(fresh).every(Boolean),
      fresh,
    );
    const metAgain = await rv(() => {
      introGo("dry-cell");
      INTRO.met = true;
      const t = introMeetTalk();
      INTRO.met = false;
      return { other: t.text !== introMeetTalk().text && t.opts.length === 1 };
    });
    check("intro: once met, the man at the bar has a line for after (not his first line again)", metAgain.other, metAgain);
    const outDoor = await rv(() => {
      introGo("dry-cell");
      const t = CUR.things.find(t => t.n === "The Well");
      return { out: !!t && t.a() === "go out" };
    });
    check("intro: the Dry Cell's door back to the Well says 'go out', not 'go in'", outDoor.out, outDoor);
    const hobChat = await rv(() => ({ chat: (LIFE_CHAT.hobround || {}).hob === "row-hob" && !!CHATS["row-hob"] }));
    check("intro: Hob on his round after the cells has his own word for you (not a stranger's brush-off)", hobChat.chat, hobChat);
    const unseen = await rv(() => {
      introGo("dry-cell");
      const st = personById(LEVEL.meet.who),
        was = [st.hidden, INTRO.met];
      INTRO.met = true; // (his scene is not his body: 18uc)
      INTRO.come = null;
      Object.assign(P, { x: st.x - 1, y: st.y, a: 0 });
      st.hidden = true;
      const r = { none: personInFront(1.6) !== st };
      st.hidden = false;
      r.seen = personInFront(1.6) === st;
      [st.hidden, INTRO.met] = was;
      return r;
    });
    check(
      "people: someone hidden is never 'in front of you' (no 'Talk to' a person who isn't there)",
      unseen.none && unseen.seen,
      unseen,
    );
    // ---- the walk with the man: he is where you left him, whichever of you goes through a door first ----
    const together = await rv(() => {
      const r = {},
        away = () => Math.hypot(INTRO.man.x - P.x, INTRO.man.y - P.y),
        go = to => {
          introExit(LEVEL.exits.find(e => e.to === to));
          through(to);
        };
      introHalt();
      meetForget();
      Object.assign(INTRO, { on: true, step: 6, met: true, dressed: true, lock: null, docks: 0 });
      introGo("dry-cell");
      Object.assign(P, { x: 2.4, y: 6.5 });
      go("well"); // you leave before he has even set off
      r.behind = LEVEL.id === "well" && INTRO.docks === 1 && INTRO.man.hidden === true;
      P.y += 4;
      sim(6, () => INTRO.man.hidden);
      r.through = !INTRO.man.hidden && Math.hypot(INTRO.man.x - LEVEL.arrive[0], INTRO.man.y - LEVEL.arrive[1]) < 0.4;
      Object.assign(P, { x: WELL_GEO.dock.far - 0.7, y: 25.5, a: 0 });
      Object.assign(INTRO.man, { x: P.x - 0.4, y: 24.8 });
      go("docks"); // through the lock with him at your side
      r.beside = LEVEL.id === "docks" && !INTRO.man.hidden && away() < 1.4;
      introHalt();
      return r;
    });
    check(
      "the walk to the ship: the man never turns up ahead of you: in after you when you go first, at your side through the lock",
      Object.values(together).every(Boolean),
      together,
    );
    // ---- doors between levels (18xb): nothing goes dark, nobody is moved about, and both sides line up ----
    const doorways = await rv(() => {
      const r = { dark: 0, far: 0 },
        go = (from, to, x, y, a) => {
          introGo(from);
          Object.assign(P, { x, y, a, pitch: 0 });
          keys.KeyW = 1; // walk into it, no E
          let jump = 0;
          sim(25, () => {
            if (INTRO.fade > 0) r.dark++;
            const was = go.at;
            go.at = [LEVEL.id, P.x, P.y];
            if (was && was[0] === LEVEL.id) jump = Math.max(jump, Math.hypot(P.x - was[1], P.y - was[2]));
            return LEVEL.id !== to || EXIT.t >= 0 || !!AIRLOCK.phase;
          });
          keys.KeyW = 0;
          go.at = null;
          r.far = Math.max(r.far, jump);
          return LEVEL.id === to;
        };
      introHalt();
      Object.assign(INTRO, { on: true, step: 6, met: true, dressed: true, lock: null, docks: 2, fade: 0 });
      r.bar = go("dry-cell", "well", 2.6, 6.5, Math.PI) && Math.hypot(P.x - LEVEL.arrive[0], P.y - LEVEL.arrive[1]) < 0.3;
      r.shop = go("well", "shop-pawn", 10.5, 4.1, -Math.PI / 2);
      r.lock = go("well", "docks", 40.2, 25.3, 0) && DOORS[21 * MW + 1].open === 0 && P.x > 2 && Math.abs(P.y - 21.3) < 0.15;
      r.back = go("docks", "well", 5.4, 21.5, Math.PI) && DOORS[25 * MW + 44].open === 0;
      sim(3);
      r.stays = LEVEL.id === "well" && !AIRLOCK.phase; // it does not take you back by itself
      introHalt();
      return r;
    });
    check(
      "doors between levels: walk in and you are in the next place, never a dark screen or a jump; the lock's far door stays shut",
      doorways.bar && doorways.shop && doorways.lock && doorways.back && doorways.stays && !doorways.dark && doorways.far < 0.3,
      doorways,
    );
    const ahead = await rv(() => {
      introGo("dry-cell");
      const [light, ground] = ["docks", "well"].map(id => {
        while (!aheadRun(id, 50));
        return id;
      });
      const sig = LIGHT_KEPT.get(light),
        here = LEVEL.id,
        map = MAP;
      introGo("docks");
      return { here: here === "dry-cell" && map !== MAP, light: LIGHT_KEPT.get("docks") === sig, floor: GROUND_KEPT.has(ground) };
    });
    check(
      "the next level is made ready while you are elsewhere, and what was made is what you walk into",
      Object.values(ahead).every(Boolean),
      ahead,
    );
    const cut = await rv(() => {
      const r = {},
        R = { v: 0.5 };
      Object.assign(INTRO, { on: true, step: 1, lock: null });
      introGo("berth-row");
      INTRO.ride = R;
      transitHum(R, true);
      r.hummed = !!(R.hum && R.hum.out);
      loadGame(); // a load in the middle of a ride
      r.hushed = !INTRO.ride && !!R.hum.dead;
      // a load while Hob stands at your open door: he is outside again, the door is shut, and it opens as before
      Object.assign(INTRO, { step: 1, opened: false, lock: null });
      introGo("berth-row");
      Object.assign(P, { x: 8.5, y: 10.2, a: -Math.PI / 2 });
      introOpenDoor();
      sim(1.5);
      applySave(saveData());
      endTalk();
      Object.assign(P, { x: 8.5, y: 10.2, a: -Math.PI / 2 });
      sim(0.3);
      r.again = INTRO.step === 1 && DOORS[9 * MW + 8].open === 0 && $("prompt").textContent.includes("open it");
      promptCB();
      sim(1.6);
      r.talks = !!TALK.p && TALK.p.id === "hob";
      endTalk();
      return r;
    });
    check(
      "intro: a load mid-ride stops the lift's hum; a load while Hob is at your open door puts him behind it again",
      Object.values(cut).every(Boolean),
      cut,
    );
    const car = await rv(() => {
      const r = {},
        key = c =>
          JSON.stringify([
            c.props.map(p => [p[0], p[4] ?? 0]).sort(),
            c.rects.map(q => q[2] - q[0] + 1),
            c.doors.length,
            c.lamps.length,
          ]);
      const cars = ["N", "E", "S", "W"].map(f => liftCar({ x: 4, y: 4, face: f }));
      r.same = cars.every(c => key(c) === key(cars[0]));
      r.pair = cars.every(
        c =>
          c.pairs.length === 1 &&
          c.doors.length === 2 &&
          Math.abs(c.doors[0][0] - c.doors[1][0]) + Math.abs(c.doors[0][1] - c.doors[1][1]) === 1,
      );
      r.arrive = cars.every((c, i) => Math.abs(Math.hypot(c.lift.arrive[0] - 5, c.lift.arrive[1] - 5) - 0.1) < 0.01);
      r.panel = cars.every(c => !!c.lift.panel && c.lift.verb === "go down");
      return r;
    });
    check(
      "lift car: four faces give one identical car (same props, size, lamps, a door pair, the same spot)",
      Object.values(car).every(Boolean),
      car,
    );
    await openLift();
    const ride = await rv(() => {
      const r = {},
        fades = [];
      if (TALK.p) endTalk();
      INTRO.on = true;
      INTRO.step = 3;
      INTRO.dressed = true;
      INTRO.lock = null;
      introFade(0);
      introGo("lift-test");
      const A = LEVEL.lift.arrive;
      P.x = A[0];
      P.y = A[1];
      P.a = A[2] - 0.4; // you have turned a little, toward the panel
      S.cr = 8;
      sim(0.4);
      r.prompt = $("prompt").textContent.includes("go down");
      const a0 = LEVEL.lift.arrive[2],
        rel = [P.x - A[0], P.y - A[1]];
      promptCB();
      let swapped = null,
        before = null,
        diff = -1,
        swapAt = -1;
      const ms = [],
        ups = [], // the update alone (the lift's own work)
        shot = () => Uint32Array.from(U32);
      for (let i = 0; i < 12 * 60 || ((INTRO.ride || INTRO.arrive) && i < 90 * 60); i++) {
        // (12 s at least; on a slow machine the build takes more frames, so it runs until the doors have opened)
        if (i % 60 === 0 && window.gc) gc(); // (outside the timing, like the speed check's)
        const id = LEVEL.id,
          t0 = performance.now();
        sim(1 / 60);
        ups.push(performance.now() - t0);
        renderWalk();
        present();
        ms.push(performance.now() - t0);
        fades.push(INTRO.fade);
        if (LEVEL.id !== id) {
          // the frame that built the next level: the car stood still, so the picture should be the one before
          swapAt = i;
          const now = shot();
          let n = 0;
          for (let k = 0; k < now.length; k += 7)
            for (const sh of [0, 8, 16]) n += Math.abs(((now[k] >> sh) & 255) - ((before[k] >> sh) & 255));
          diff = n / ((now.length / 7) * 3); // the mean difference of a colour channel (two frames in a row differ by about 1)
        }
        if (swapped === null && LEVEL.id === "lift-test-b") swapped = liftDoors().every(d => d.open < 0.1);
        before = shot();
      }
      const med = [...ms].sort((a, b) => a - b)[ms.length >> 1];
      // no frame of the ride is long, the swap's included: the lift's own work is the update (the swap's builds only the map and the
      // light round the car), timed against the median frame so a busy machine does not fail it; one frame may be slow for the
      // machine's own reasons (a garbage collection). The drawing is the renderer's (its spikes are not the ride's)
      const second = a => [...a].sort((p, q) => q - p)[1];
      r.noHitch = second(ups) < Math.max(50, med * 3) && ups[swapAt] < Math.max(50, med * 3);
      r.swapStill = swapAt > 0 && diff < 5; // the swap frame looks like the frame before it
      r.info = [+Math.max(...ms).toFixed(1), +med.toFixed(1), +ups[swapAt].toFixed(1), swapAt, +diff.toFixed(2)];
      const B = LEVEL.lift.arrive;
      r.swapShut = swapped === true;
      r.never = Math.max(...fades) === 0; // no black, no blink
      r.there = LEVEL.id === "lift-test-b" && !INTRO.ride && !INTRO.arrive;
      const dr = Math.hypot(P.x - B[0], P.y - B[1]);
      r.spot = Math.abs(dr - Math.hypot(...rel)) < 0.02 && Math.abs(angDiff(P.a, B[2] - 0.4)) < 0.02; // the same place and eye in the same car
      r.open = liftDoors().every(d => d.open > 0.9);
      r.keeps = S.cr === 8 && !S.armed;
      r.back = $("prompt").textContent.includes("go up");
      return r;
    });
    check(
      "lift: doors shut together, the next level loads behind them, you stand in the same place of the same car, no blink, no long frame (the swap frame looks like the one before it), doors open",
      Object.values(ride).every(Boolean),
      ride,
    );
    // the ride from Berth Row to the next place, drawn frame by frame as a player who has stood in the row a while sees it
    await openLift();
    const heavy = await rv(() => {
      const r = {};
      if (TALK.p) endTalk();
      INTRO.on = true;
      INTRO.step = 3;
      INTRO.dressed = true;
      INTRO.lock = null;
      introFade(0);
      introGo("berth-row");
      S.armed = false;
      while (LAZY.length) warmModels(50); // the row's models are made by now
      const A = LEVEL.lift.arrive,
        to = LEVEL.lift.to;
      [P.x, P.y, P.a] = A;
      sim(0.3);
      promptCB();
      const R0 = INTRO.ride,
        up = [],
        all = [],
        v = [],
        eye = [],
        door = [],
        lamp = [],
        lv = [];
      let swapAt = -1,
        n = 0;
      while ((INTRO.ride || INTRO.arrive) && n++ < 60 * 20) {
        if (n % 60 === 1 && window.gc) gc();
        const id = LEVEL.id,
          t0 = performance.now();
        sim(1 / 60);
        const t1 = performance.now();
        renderWalk();
        present();
        up.push(t1 - t0);
        all.push(performance.now() - t0);
        if (LEVEL.id !== id) swapAt = up.length - 1;
        const R = INTRO.ride;
        v.push(R ? R.v : 0);
        eye.push(P.vz);
        door.push(liftDoors()[0].open);
        lamp.push(R ? R.lamp : null);
        lv.push(Math.max(0, ...DLIGHTS.filter(l => l.k === "shaft").map(l => l.lv)));
      }
      const med = a => [...a].sort((p, q) => p - q)[a.length >> 1];
      r.arrived = LEVEL.id === to && swapAt > 0 && !INTRO.ride && !INTRO.arrive;
      // no stall: the swap builds the map and the light round the car only; the rest of the light, the nav grid and the people's
      // models are made over the next frames, behind the still, shut doors (before: the swap frame's update took 100 to 200 ms)
      // (times against the median frame, so a busy machine does not fail it; one frame may be slow for the machine's own reasons)
      const second = a => [...a].sort((p, q) => q - p)[1];
      r.noStall = second(up) < Math.max(50, med(all) * 3);
      r.swapLight = !BAKE && NAVLATE >= MH; // and all of it was done before the doors opened
      // the swap's own work, timed alone (the best of three): picking up the place made ahead (18xa) is a fraction of making it
      const best = f => Math.min(...[0, 1, 2].map(() => ((f.t0 = performance.now()), f(), performance.now() - f.t0)));
      const near = best(() => {
          BUILD_NEAR = [...LEVELS[to].lift.at, 2.5];
          introGo(to);
          BUILD_NEAR = null;
        }),
        whole = best(() => (LIGHT_KEPT.delete(to), GROUND_KEPT.delete(to), introGo(to)));
      while (!buildMore(1e9));
      r.swapCheap = near < Math.max(25, whole * 0.6);
      r.info = {
        maxUpdate: +Math.max(...up).toFixed(1),
        swapUpdate: +up[swapAt].toFixed(1),
        swapFrame: +all[swapAt].toFixed(1),
        medFrame: +med(all).toFixed(1),
        swapBuild: +near.toFixed(1),
        wholeBuild: +whole.toFixed(1),
      };
      return { r, v, eye, door, lamp, lv, vc: R0.vc, swapAt };
    });
    check(
      "lift: Berth Row to the next place, every frame drawn: no frame's update stalls, not even the swap's (the light and nav grid are finished over the next frames before the doors open)",
      Object.values(heavy.r).every(Boolean),
      heavy.r,
    );
    {
      // eased: the car's speed, your eye and the doors change by small steps each frame; the car sags as the brake lets go and bobs
      // back after the stop; the shaft's lamps pass the gap at the car's speed and are dark when it stops
      const { v, eye, door, lamp, lv, vc, swapAt } = heavy,
        step = a => Math.max(...a.slice(1).map((x, i) => Math.abs(x - a[i]))),
        e = {};
      e.speed = Math.max(...v) > 0.99 && step(v) < 0.025 && v[0] === 0 && v[v.length - 1] === 0;
      e.sagAndBob = Math.min(...v) < -0.01;
      const give = Math.max(...eye.map(Math.abs));
      e.knees = give > 0.004 && give < 0.03 && step(eye) < 0.002;
      e.doors = door[0] > 0.98 && step(door) < 0.03 && door[door.length - 1] > 0.99;
      const rate = [];
      for (let i = 1; i < v.length; i++)
        if (v[i] > 0.3 && lamp[i] !== null && lamp[i - 1] !== null) rate.push(Math.abs(lamp[i] - lamp[i - 1]) / (v[i] * vc));
      e.lampsAtSpeed = rate.length > 30 && rate.every(q => Math.abs(q * 60 - 1) < 0.08);
      e.darkAtStop = lv[swapAt] < 0.01;
      e.info = { maxStep: +step(v).toFixed(4), give: +give.toFixed(4), doorStep: +step(door).toFixed(3) };
      check(
        "lift: eased motion: the car gathers speed and slows on S-curves (no jump), sags and bobs on its ropes, your knees give, the doors ease, the gap's lamps pass at its speed",
        Object.values(e).every(Boolean),
        e,
      );
    }
    await openLift();
    const chat = await rv(() => {
      const r = {};
      introGo("berth-row");
      INTRO.on = false;
      INTRO.lock = null;
      addChat("t-ketch", {
        text: "Rent's up again.",
        opts: [
          ["Up how much?", "Two cells."],
          ["Who owns the row?", { text: "Hob.", opts: [["Right.", null]] }],
        ],
      });
      addLifeScene(`
scene chattest "chat test"
cast ketch = look "{'skin':3,'hair':15}" at 14.5 7 face W name "Ketch" chat t-ketch
cast dara = look "{'skin':4,'hair':0}" at 16.5 7.4 face E name "Dara"
0 wait 1
`);
      addLife("chattest", [{ scene: "chattest", always: true }]);
      const life0 = LEVEL.life;
      LEVEL.life = "chattest";
      lifeInit();
      window.life0 = life0;
      r.parsed = LIFE_CHAT.chattest && LIFE_CHAT.chattest.ketch === "t-ketch" && !!LIFE.list[0].sc.actors.ketch;
      P.x = 15.6;
      P.y = 7;
      P.a = Math.PI;
      P.pitch = 0;
      sim(0.5);
      r.offer = $("prompt").textContent.includes("Talk to Ketch");
      const t0 = LIFE.list[0].t;
      promptCB();
      sim(0.6);
      r.talks = !!TALK.p && TALK.p.name === "Ketch" && $("dlgOpts").style.visibility === "hidden"; // no answers yet
      talkSkip();
      r.answers = $("dlgOpts").style.visibility === "visible" && TALK.opts.length === 2;
      sim(1);
      r.paused = LIFE.list[0].t === t0;
      talkPick(0);
      talkSkip();
      r.reply = TALK.say.text === "Two cells." && TALK.opts.length === 1 && TALK.opts[0][0] === "Who owns the row?"; // the used answer is gone
      talkPick(0);
      talkSkip();
      r.deeper = TALK.say.text === "Hob." && TALK.opts[0][0] === "Right.";
      talkPick(0);
      r.ends = !TALK.p;
      sim(0.5);
      r.goesOn = LIFE.list[0].t > t0;
      P.x = 15.6;
      P.y = 7.4;
      P.a = 0;
      sim(0.5);
      r.busy = $("prompt").textContent.includes("Talk to Dara");
      promptCB();
      sim(0.3);
      r.brush = !TALK.p && LIFE.speakers.some(s => s.name === "Dara" && s.bark);
      LEVEL.life = window.life0;
      return r;
    });
    check(
      "chat: `chat ID` on a cast line, E talks, answers wait for the line, the scene pauses, replies drop used answers, others brush you off",
      Object.values(chat).every(Boolean),
      chat,
    );
    const kept = await rv(() => {
      const r = {};
      INTRO.on = true;
      introGo("berth-row");
      const L = lifeOf("shove");
      lifeStart("shove");
      L.t = L.dur;
      L.state = "done";
      emit("lifedone", { name: "shove" });
      introGo("lift-test");
      introGo("berth-row");
      r.done = lifeOf("shove").state === "done";
      return r;
    });
    check(
      "intro: a life scene that finished stays finished when you come back to its level",
      Object.values(kept).every(Boolean),
      kept,
    );
    // ---- the story's kit (js/18za-kit.js): you own what you woke with, bought, found or took ----
    await openLift();
    const kit = await rv(() => {
      const r = {},
        K = AMBUSH_DATA.kit;
      // from the moment you wake: no rounds, stims, noise-makers, armour or suit, the demo's build put away
      r.woke =
        KIT.on &&
        BUILD === "none" &&
        S.res + S.mag + S.stims + S.decoys + (S.smokes || 0) === 0 &&
        S.armor === "none" &&
        !GEAR_ST.own.includes("hullrunner") &&
        S.cr === INTRO_DATA.cells.start;
      r.noStimRow = !SUIT_TABS[0].draw().includes("<td>Stims</td>"); // a build's stims are no stat of yours here
      for (const f of [toggleGun, swapWeapon, cycleWeapon, throwDecoy, useStim, melee]) f();
      sim(0.2);
      r.keys = !S.armed && !(P.mel > 0);
      // the sidearm is on you from the sale: the warden's piece here, loaded, in the suit menu, and it stays put away in the intro
      questSet("gun", 0, "stolen");
      const w = itemCat("weapons").items();
      r.sale = KIT.gun && w.length === 1 && w[0].n === WVARS.pistol[K.gun.stolen[1]].n && S.mag === MAGN() && S.res === 0;
      toggleGun();
      sim(0.1);
      r.holstered = !S.armed;
      // aboard it goes into the footlocker; out of it again with its spare rounds
      INTRO.on = false;
      emit("story", { at: "aboard" });
      sim(0.1);
      r.stowed = !KIT.gun && itemCat("weapons").items()[0].id === "none" && (toggleGun(), !S.armed);
      emit("story", { at: "gun" });
      r.gun = KIT.gun && S.armed && S.res === K.gun.stolen[2] && weaponNow().v.n === WVARS.pistol[K.gun.stolen[1]].n;
      // the HUD leaves out what you have none of
      updHud(1 / 60);
      r.hud = !/STIMS|NOISE/.test($("hud").textContent + $("ammo").textContent) && $("ammo").textContent.includes(String(S.mag));
      S.stims = 1;
      S.decoys = 2;
      updHud(1 / 60);
      r.hudHas = /STIMS 1/.test($("hud").textContent) && /NOISE-MAKERS 2/.test($("ammo").textContent);
      S.stims = S.decoys = 0;
      // a guard's `carry` is on its body; chest armour goes on only if it beats yours; a body's suit becomes yours
      const e = mkFoe({
        name: "Spacer",
        x: P.x + 1,
        y: P.y,
        suit: K.suit,
        carry: [
          ["sidegun", 1],
          ["decoy", 2],
          ["vest", 1],
        ],
      });
      ENEMIES.push(e);
      Object.assign(e, { hp: 0, dead: true, dieT: 1 });
      emit("kill", { who: e, how: "takedown" });
      const ids = bodyItems(e).map(x => x.id);
      r.body =
        ["uniform", "cells", "sidegun", "decoy", "vest"].every(k => ids.includes(k)) && /soft suit/.test(bodyItems(e)[0].n);
      for (const id of ids) takeFromBody(e, id);
      r.took =
        KIT.second && S.decoys === 2 && S.armor === "vest" && GEAR_ST.own.includes(K.suit) && e.stripped && !BAG.uniforms.length;
      r.listed =
        itemCat("weapons").items().length === 2 &&
        itemCat("suit").items()[0].id === K.suit &&
        itemCat("armour").items()[0].id === "vest";
      // the lock: shut without a suit, or without any gun
      const q1 = { no: null };
      emit("lockout", q1);
      GEAR_ST.own = [];
      const q2 = { no: null };
      emit("lockout", q2);
      r.lock = !q1.no && q2.no === K.noSuit;
      // going down: what you came into the room with, not a build's kit, and your cells stay yours
      S.cr = 9;
      const res0 = S.res,
        stims0 = S.stims; // the body may have had a stim on it
      kitKeep();
      S.stims = 5;
      S.res = 3;
      S.decoys = 0;
      resetRoom();
      r.down = S.res === res0 && S.decoys === 2 && S.cr === 9 && S.armor === "vest" && S.stims === stims0 && stims0 < 2;
      // the kit is part of a save
      const sv = JSON.parse(JSON.stringify(SAVERS.kit.save()));
      r.saved = sv.on && sv.gun && sv.second && sv.have.res === S.res;
      // Start over: the demo's kit again
      startOver();
      r.over =
        !KIT.on &&
        BUILD === "runGun" &&
        S.res >= 60 &&
        S.stims >= 2 &&
        S.armor === "vest" &&
        GEAR_ST.own.includes("hullrunner") &&
        !HUD_BARE &&
        SUIT_TABS[0].draw().includes("<td>Stims</td>");
      SAVERS.kit.load(sv);
      r.loaded = KIT.on && KIT.gun && KIT.second && HUD_BARE;
      SAVERS.kit.load({ on: false });
      return r;
    });
    check(
      "kit: in the story you own what you woke with, bought, found or took (nothing at first, the sidearm from its sale, into and out of the footlocker, a boarder's gun, armour and suit off the body, the lock shut without a suit, going down gives no demo kit, saved; the Character screen leaves out a build's stims; Start over gives the demo's kit back)",
      Object.values(kit).every(Boolean),
      kit,
    );
    check("lift/chat: no page errors", rerrs.length === 0, rerrs.slice(0, 3));
    await rc.close();
  });
  // the speed check has its own fresh page: after the intro's checks the first page holds gigabytes the frames then add to
  await section("speed", async () => {
    const sc = await ctx(),
      sp = await sc.newPage(),
      serrs = [];
    sp.on("pageerror", e => serrs.push(e.message));
    await sp.goto(URL + "#intro");
    await sp.waitForTimeout(700);
    const sv = f => sp.evaluate(f);
    // ---- smoke and speed (builder P): the intro's places cost about what the training deck does ----
    const speed = await sv(() => {
      // a place's frame: the quickest of a few frames at each of 4 ways from where you come in (the quickest is what the
      // place costs, whatever else the machine is busy with), summed
      const cost = id => {
        KC.off = true;
        INTRO.on = id !== "training";
        INTRO.lock = null;
        if (id === "training") (useLevel("training"), resetRoom(0));
        else introGo(id);
        S.armed = false;
        while (LAZY.length) warmModels(50);
        let sum = 0;
        for (let k = 0; k < 4; k++) {
          let best = 1e9;
          for (let i = 0; i < 12; i++) {
            if (i === 0 && window.gc) gc(); // each frame leaves native memory that only a collection frees: do it outside the timing
            TIME += 1 / 60;
            FDT = 1 / 60;
            Object.assign(P, { x: CUR.spawn[0], y: CUR.spawn[1], a: CUR.spawn[2] + (k * Math.PI) / 2, vx: 0, vy: 0 });
            const t0 = performance.now();
            updWalk(1 / 60);
            renderWalk();
            present();
            if (i > 3) best = Math.min(best, performance.now() - t0);
            mdx = mdy = 0;
          }
          sum += best;
        }
        return sum / 4;
      };
      const r = {}; // two rounds, each place keeps its quicker one
      for (let round = 0; round < 2; round++)
        for (const id of ["training", "berth-row", "well", "dry-cell", "docks"]) r[id] = Math.min(r[id] ?? 1e9, cost(id));
      // and the crowd's bodies: walking into the Well builds only the poses its people stand and walk in (their sets are lazy),
      // not some 35 each (before: 1,736 bodies and 1,700 models queued to mesh, a 2 s stall and a minute of slow frames)
      const vp = voxPerson;
      let built = 0;
      voxPerson = (...a) => (built++, vp(...a));
      const lazy0 = LAZY.length;
      introGo("well");
      voxPerson = vp;
      r.wellBodies = built;
      r.wellQueued = LAZY.length - lazy0;
      r.crowd = built < 200 && LAZY.length - lazy0 < 200;
      // and the cheap paths: clear air marches nothing, the warm wash is a table in the finish, not a layer
      introGo("berth-row");
      hazeClear();
      renderWalk();
      r.clearAir = HZBOX[4] === 0;
      washLight(0.4, STAGE.warm.hue);
      r.washTable = GPU ? true : POST.wash === WASHL; // (on the graphics card it still goes through the layer)
      present();
      r.washOff = POST.wash === null;
      introGo("dry-cell");
      r.window = !!CUR.view && CUR.view.sky.pc instanceof Uint16Array && !CUR.view.sky.px; // laid out by columns
      for (const k of ["training", "berth-row", "well", "dry-cell", "docks"]) r[k] = +r[k].toFixed(2);
      return r;
    });
    check(
      "intro speed: Berth Row, the Well, the Dry Cell and the docks each draw within 1.5x the training deck's frame; clear air, the warm wash and the fleet window take their cheap paths; the Well's crowd builds only the bodies it shows",
      ["berth-row", "well", "dry-cell", "docks"].every(k => speed[k] <= speed.training * 1.5) &&
        speed.clearAir &&
        speed.washTable &&
        speed.washOff &&
        speed.window &&
        speed.crowd,
      speed,
    );
    // ---- no holes (engine round, E1): no pixel of a frame is left undrawn or given the wrong ceiling, in any intro place ----
    const holes = await sv(() => {
      // every pixel of a frame must be drawn this frame, and by the surface its ray meets: fill the picture with a value no
      // colour has, draw, and count what survives; and a pixel the row pass gave the level's ceiling must lie under a cell
      // that has that ceiling. Spots: cells spread over the place and cells within 2 of a door; doors shut, then half open
      const MAGIC = 65535,
        r = {};
      for (const id of ["training", "berth-row", "well", "dry-cell", "docks"]) {
        INTRO.on = id !== "training";
        INTRO.lock = null;
        if (id === "training") (useLevel("training"), resetRoom(0));
        else introGo(id);
        INTRO.lock = null;
        const walk = [],
          near = [],
          doors = Object.values(DOORS);
        for (let y = 0; y < MH; y++)
          for (let x = 0; x < MW; x++)
            if ((MAP[y][x] === "." || MAP[y][x] === "D") && !(CUR.nowalk && CUR.nowalk[y * MW + x]))
              (doors.some(d => Math.abs(d.x - x) + Math.abs(d.y - y) <= 2) ? near : walk).push([x, y]);
        const spots = near.filter((_, i) => i % Math.ceil(near.length / 30) === 0); // (up to 30 of them)
        for (let i = 0; i < 12; i++) spots.push(walk[Math.floor(((i + 0.5) / 12) * walk.length)]);
        let undrawn = 0,
          wrongCeil = 0,
          views = 0,
          at = null;
        for (const open of [0, 0.5]) {
          for (const d of doors) d.open = open;
          spots.forEach(([cx, cy], i) => {
            for (let k = 0; k < 4; k++) {
              const x = cx + [0.5, 0.25, 0.75][i % 3],
                y = cy + [0.5, 0.7, 0.3][i % 3];
              Object.assign(P, {
                x,
                y,
                ex: x,
                ey: y,
                a: ((k + (i % 2) / 2) * Math.PI) / 2 + 0.07,
                pitch: [0, -25, 20][(i + k) % 3],
                vx: 0,
                vy: 0,
              });
              FB.fill(MAGIC);
              renderWalk();
              views++;
              let bad = 0;
              const CE = (CUR.ceil || 1) - PF;
              for (let j = 0; j < W * H; j++) {
                if (FB[j] === MAGIC) (undrawn++, bad++);
                else if (CHV && !COVER[j] && j < HZ * W) {
                  // the level's ceiling, drawn by rows: where the ray meets that plane
                  const px = j % W,
                    cam = (2 * px) / W - 1,
                    rd = ((CE - CHt) * FV) / (HZ - ((j / W) | 0)),
                    fx = CX + rd * (DX + PX * cam),
                    fy = CY + rd * (DY + PY * cam);
                  let ok = false;
                  for (const [ox, oy] of [
                    [0, 0],
                    [0.05, 0],
                    [-0.05, 0],
                    [0, 0.05],
                    [0, -0.05],
                  ]) {
                    const mx = Math.floor(fx + ox),
                      my = Math.floor(fy + oy);
                    if (mx >= 0 && my >= 0 && mx < MW && my < MH && Math.abs(CHV[my * MW + mx] - PF - CE) < 0.011) ok = true;
                  }
                  if (!ok) (wrongCeil++, bad++);
                }
              }
              if (bad && !at) at = [x, y, +P.a.toFixed(2), P.pitch, open];
            }
          });
        }
        for (const d of doors) d.open = 0;
        P.pitch = 0;
        r[id] = { views, undrawn, wrongCeil, at };
      }
      return r;
    });
    check(
      "no holes: in the training deck and every intro place, from spots all over and beside every door (shut and half open), each pixel is drawn this frame, and the level's ceiling only shows under cells that have it",
      Object.values(holes).every(h => h.views > 50 && h.undrawn === 0 && h.wrongCeil === 0),
      holes,
    );
    check("speed: no page errors", serrs.length === 0, serrs.slice(0, 3));
  });
  await section("deck", async () => {
    const dc = await ctx(),
      dp = await dc.newPage();
    await dp.goto(URL + "#deck");
    await dp.waitForTimeout(500);
    check(
      "intro: #deck, and a headless start, go to the training deck",
      await dp.evaluate(() => LEVEL.id === "training" && !INTRO.on),
    );
    // Start over in the main game brings the start screen back: Demo room goes to the training deck, Main game to a fresh intro
    const back = await dp.evaluate(() => {
      introStart();
      togglePause(true);
      $("bReset").click();
      const pick = STARTPICK && $("startPick").style.display === "flex";
      $("bDemo").click();
      const demo = LEVEL.id === "training" && !INTRO.on && !STARTPICK;
      togglePause(true);
      $("bReset").click();
      $("bMain").click(); // New game: the prologue's lines first, a key skips them
      const lines = TITLE.line === 0 && LEVEL.id === "docks";
      titleKey("Enter");
      return { pick, demo, lines, main: LEVEL.id === "berth-row" && INTRO.on && INTRO.step === 1 };
    });
    check("Start over brings back the start screen: Main game or Demo room", Object.values(back).every(Boolean), back);
    // the settings change what they say and are kept; an empty gun with the trigger still held reloads by itself; each lit level or
    // room washes its own colour (16c, 13-walk)
    const sets = await dp.evaluate(() => {
      const r = {},
        was = { ...SETI };
      settingStep("mouse", 1);
      r.up = SETI.mouse === was.mouse + 1 && SET.mouse > SETTINGS[0].v[was.mouse];
      settingStep("flip", 1);
      r.flip = SET.flip === -SETTINGS[2].v[was.flip];
      r.kept = JSON.parse(localStorage.getItem("drift.set")).mouse === SETI.mouse;
      settingStep("panes", 2 - SETI.panes);
      r.plain = SET.panes === "off" && document.body.classList.contains("plain");
      Object.assign(SETI, was);
      settingsApply();
      r.back = !document.body.classList.contains("plain");
      startPicked(false);
      togglePause(false);
      LEVEL.tints = [{ r: [P.x - 1, P.y - 1, P.x + 1, P.y + 1], warm: 0.5, hue: [1, 1, 1] }];
      const w0 = TINT.warm;
      FDT = 1 / 60;
      TINT.of = LEVEL.id;
      levelWash();
      r.eases = Math.abs(TINT.warm - w0) < 0.1 && TINT.warm !== w0;
      delete LEVEL.tints;
      return r;
    });
    check(
      "settings: speeds, flip and glass change, are kept and go back; a room's own light eases in",
      Object.values(sets).every(Boolean),
      sets,
    );
    // berth four (content/levels/berth-four.js, js/04l, the hall js/17q): down the stair to her hatch and along the catwalk, no way
    // into the pit, the lamps wake; then walking aboard (js/18zc): him behind you, the hatch, the lock, her cabin
    const berth = await dp.evaluate(() => {
      useLevel("berth-four");
      const go = pts => {
          for (const [x, y] of pts)
            for (let i = 0; i < 2000 && Math.hypot(P.x - x, P.y - y) > 0.15; i++) {
              const d = Math.hypot(x - P.x, y - P.y);
              P.x += ((x - P.x) / d) * 0.05;
              P.y += ((y - P.y) / d) * 0.05;
              pushOut(P, 0.2);
            }
          const [x, y] = pts[pts.length - 1];
          return Math.hypot(P.x - x, P.y - y) < 0.3;
        },
        from = () => ([P.x, P.y] = LEVEL.arrive),
        lit = () => LAMPS.filter(l => l.fl === "b4wake").reduce((n, l) => n + FLICKER.b4wake(TIME, l.seed), 0),
        r = {};
      from();
      r.hatch = go([
        [7, 14],
        [18.5, 14],
        [21, 13.5],
        [30.4, 13.4],
      ]);
      r.shut = !go([[30.5, 15]]);
      from();
      r.catwalk = go([
        [4.5, 9],
        [4.5, 3],
        [72, 3],
      ]);
      r.noFall = [
        [12, 14, 0, -1],
        [12, 14, 0, 1],
        [26, 13.5, 0, -1],
        [26, 13.5, 0, 1],
        [20, 13.5, -0.3, 1],
        [24, 3, 0, 1],
        [5, 18, 1, 0],
      ].every(([x, y, dx, dy]) => {
        Object.assign(P, { x, y });
        for (let i = 0; i < 100; i++) {
          P.x += dx * 0.05;
          P.y += dy * 0.05;
          pushOut(P, 0.2);
        }
        return CUR.fh[(P.y | 0) * MW + (P.x | 0)] > 3;
      });
      const dark = lit();
      emit("exit", { to: "berth-four", from: "docks" });
      TIME += 9;
      r.wakes = B4.woke && dark === 0 && lit() > 8;
      return r;
    });
    check(
      "berth four: down the stair to her shut hatch and along the catwalk, no way into the pit, the lamps wake",
      Object.values(berth).every(Boolean),
      berth,
    );
    const near = await dp.evaluate(() => {
      const was = SHIP_ST.gone;
      SHIP_ST.gone = ["engineR", "gunR"];
      const torn = nearBoxes({ near: "runner", torn: true }),
        whole = nearBoxes({ near: "runner" });
      SHIP_ST.gone = was;
      const stub = b => String(b[7]).startsWith("stub:");
      return {
        few: NEAR_SHIPS.runner.boxes.length <= 1000,
        lost: !torn.some(b => b[7] === "podN" || b[7] === "gunN"),
        stubs: torn.some(stub),
        whole: !whole.some(stub),
      };
    });
    check(
      "her near model: at most 1000 boxes; torn, the lost parts go and their stubs show; whole, no stubs",
      Object.values(near).every(Boolean),
      near,
    );
    const walk = await dp.evaluate(() => {
      const r = {},
        D = AMBUSH_DATA.dock,
        run = (secs, f) => {
          for (let i = 0; i < secs * 60; i++) {
            TIME += 1 / 60;
            FDT = 1 / 60;
            if (f && f()) return true;
            updWalk(1 / 60);
          }
          return !f;
        },
        go = (x, y, secs) =>
          run(secs, () => {
            const d = Math.hypot(x - P.x, y - P.y);
            P.a = Math.atan2(y - P.y, x - P.x);
            keys.KeyW = d > 0.2;
            return d <= 0.2;
          }) && !(keys.KeyW = false),
        use = re => run(1, () => $("prompt").style.display !== "none" && re.test($("prompt").textContent)) && (promptCB(), true);
      // on the docks beside him: his question is out, you answer, he keeps behind you
      Object.assign(INTRO, { on: true, met: true, step: 7, docks: 1, manLv: 2 });
      introQuest(true);
      introGo("docks");
      INTRO.lock = null;
      introFade(0);
      introDocksCast();
      Object.assign(INTRO.man, { x: 40, y: 30 });
      Object.assign(P, { x: 41.4, y: 30, a: 0, vx: 0, vy: 0 });
      const d = { held: false };
      emit("introend", d);
      INTRO.docks = 2;
      r.taken = d.held && BOARDING.st === 1 && trackedStep().t === AMBUSH_DATA.quest.steps.berth;
      const E = LEVEL.exits.find(e => e.to === D.hall),
        at = trackedStep().where();
      r.mark = at.x === E.x && at.y === E.y;
      go(44, 33.8, 8);
      go(49, 34.5, 8);
      run(3);
      r.follows = Math.hypot(INTRO.man.x - P.x, INTRO.man.y - P.y) < 3;
      const him = [INTRO.man.x, INTRO.man.y];
      Object.assign(INTRO.man, { x: 39, y: 24 }); // left behind: the hatch stays shut to you
      Object.assign(P, { x: 49, y: 40.2, a: Math.PI / 2 });
      E.stop = null;
      r.alone = use(/Berth four/) && !run(1.2, () => LEVEL.id === D.hall);
      [INTRO.man.x, INTRO.man.y] = [him[0], 38.6];
      r.in = use(/Berth four/) && run(2, () => LEVEL.id === D.hall);
      const L = lifeOf(D.scene);
      go(6, 14, 3);
      r.comes = run(6, () => L.state === "run") && run(8, () => L.gates[0].t0 <= L.t);
      go(8, 14, 3);
      go(18.6, 13.8, 12);
      go(30.5, 13.4, 14);
      P.a = Math.PI / 2;
      run(4);
      r.opens = use(/open her up/) && run(2, () => YARD.pose.hatch === 1);
      go(30.5, 15.9, 4);
      r.behind =
        run(8, () => BOARDING.st === 3) && Math.hypot(lifeWhere(L, "man", L.t).x - P.x, lifeWhere(L, "man", L.t).y - P.y) < 1.6;
      r.aboard = run(4, () => LEVEL.id === "runner-launch") && (P.x | 0) === RUNNER_GEO.lock.x && P.y < 6.6 && AMBU.stage === 1;
      const up = lifeOf("ambush-aboard"),
        m = lifeWhere(up, "man", up.t);
      r.there = up.state === "run" && m.y < P.y && Math.hypot(m.x - P.x, m.y - P.y) < 1.2; // he is still behind you
      r.light = run(3, () => BOARDING.st === 0) && INTRO.fade === 0;
      keys.KeyW = false;
      ambQuest(false);
      AMBU.stage = 0;
      INTRO.docks = 0;
      BTH.on = false;
      return r;
    });
    check(
      "walking aboard: you answer him, he follows you to the hall and down to her hatch, steps in behind you, and the lock opens on her cabin",
      Object.values(walk).every(Boolean),
      walk,
    );
    await dc.close();
  });
  await section("battle", async () => {
    // ---- the battle over their open deck (17z-skyfight, content/space/deck-battle.js; its light is 17y hullLight) ----
    const bc = await ctx(),
      bp = await bc.newPage(),
      berrs = [];
    bp.on("pageerror", e => berrs.push(e.message));
    await bp.goto(URL + "#deck");
    await bp.waitForTimeout(500);
    const stages = await bp.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      INTRO.on = false;
      ambGo("their-deck");
      MODE = "walk";
      ENEMIES = [];
      window.battleSim = (sec, x, y, a = 0) => {
        for (let i = 0; i < sec * 60; i++) {
          TIME += FDT = 1 / 60;
          if (x !== undefined) Object.assign(P, { x, y, a, vx: 0, vy: 0 });
          updWalk(1 / 60);
          if (i % 40 === 0) renderWalk();
        }
      };
      const r = {},
        up = () => SKYF.guns.filter(g => g.up > 0.8).length;
      S.hp = S.maxHp = 100;
      skyFight("far");
      battleSim(3, 30, 30);
      r.far = SKYF.ships.length === 0 && up() === 0 && SKYF.parked.every(p => !p.gone);
      skyFight("lamps");
      battleSim(7, 57, 31, -0.3);
      r.row = SKYF.line.length === DECK_BATTLE.line.n && SKYF.line.every((l, i) => i > 3 || lineAt(l)[2] > 8);
      r.beams = skyLights().filter(l => l.spot).length;
      r.quiet = SKYF.bolts.length === 0;
      // a searchlight brightens the deck's own plates, which keep no depth
      renderWalk();
      deckDraw(() => {
        const was = FB.slice();
        hullLight([{ spot: [64, 0, 27], to: [64, 30, 1], wide: 0.08, k: 5 }]);
        r.pool = 0;
        for (let i = 0; i < W * H; i++) if (COVER[i] && !(ZBUF[i] > 0) && FB[i] !== was[i]) r.pool++;
      });
      skyFight("near");
      battleSim(9, 62, 31);
      r.near = { ships: SKYF.ships.length, guns: up(), gone: SKYF.parked.every(p => p.gone), rounds: SKYF.bolts.length };
      r.hp = S.hp;
      skyFight("after");
      battleSim(10, 62, 31);
      r.after = up() === 0;
      skyFight("");
      r.clear = !SKYF.ships.length && !SKYF.bolts.length && !SKYF.puffs.length && SKYF.parked.every(p => !p.gone);
      return r;
    });
    check(
      "battle: far off first; a row of lamps rises with three beams on the deck and nothing fires; then guns, raiders and patrol, and none of it hurts you by itself; it can be cleared away",
      stages.far &&
        stages.row &&
        stages.beams === 3 &&
        stages.quiet &&
        stages.pool > 300 &&
        stages.near.ships >= 8 &&
        stages.near.guns === 6 &&
        stages.near.gone &&
        stages.near.rounds > 20 &&
        stages.hp === 100 &&
        stages.after &&
        stages.clear,
      stages,
    );
    const runs = await bp.evaluate(() => {
      const D = DECK_BATTLE.run,
        run = (x, y, a, b, foe) => {
          skyFight("");
          S.hp = 100;
          P.iv = 0;
          const e = foe ? ENEMIES[ENEMIES.push(mkFoe({ x: foe[0], y: foe[1], k: "guard" })) - 1] : null,
            hp = e && e.hp;
          deckStrafe({ a, b, w: 3.4 });
          battleSim(D.warn - 0.05, x, y);
          const early = 100 - S.hp;
          battleSim(2.4, x, y);
          ENEMIES = [];
          const M = SKYF.marks;
          return {
            early,
            hurt: 100 - S.hp,
            foe: e ? hp - Math.max(0, e.hp) : 0,
            marks: M.length,
            walked: M.length ? M[M.length - 1].p[0] - M[0].p[0] : 0,
          };
        };
      return {
        dmg: D.dmg,
        hit: run(70, 31, [60, 31], [84, 31], [76, 31.4]),
        beside: run(70, 33.6, [60, 31], [84, 31]),
        // (behind the big stack of containers, which stands between you and the boat)
        behind: run(78.6, 45, [60, 45], [94, 45]),
      };
    });
    check(
      "battle: a run of fire walks over the deck toward you and leaves its marks; it hurts you once if you stand in its strip, after the warning, and a guard too; not a step beside it, nor behind containers",
      runs.beside.marks > 15 &&
        runs.beside.walked > 12 &&
        runs.hit.early === 0 &&
        runs.hit.foe > 20 &&
        runs.hit.hurt > 10 &&
        runs.hit.hurt <= runs.dmg + 1 &&
        runs.beside.hurt === 0 &&
        runs.behind.hurt === 0,
      runs,
    );
    const low = await bp.evaluate(() => {
      const r = { came: [], dark: 0 };
      let gap = 0;
      skyFight("");
      S.hp = 100;
      for (const x of [60, 91]) {
        skyFight("near");
        const at = {};
        for (let i = 0; i < 70; i++) {
          battleSim(0.1, x, 31);
          for (const s of SKYF.ships) if (s.low && s.p && Math.abs(s.p[1] - 31) < 8 && s.p[0] > x + 8 && !(at[s.k] && at[s.k][1] < s.p[2])) at[s.k] = [s.p[0] - x, s.p[2]].map(v => +v.toFixed(1)); // prettier-ignore
          const l = skyLights().reduce((m, l) => (l.spot ? m : Math.max(m, l.k)), 0); // (the lamps of the two on station aside)
          gap = SKYF.t > 2 && l < 2 ? gap + 0.1 : 0;
          r.dark = Math.max(r.dark, +gap.toFixed(1));
        }
        r.came.push(at);
      }
      r.hp = S.hp;
      skyFight("");
      return r;
    });
    check(
      "battle: on two stretches of the way a raider flees low over the deck before you with a patrol boat behind it, and it does not hurt you; the deck is never long without light",
      low.came.length === 2 &&
        low.came.every(c => ["raider", "patrol"].every(k => c[k] && c[k][0] > 8 && c[k][0] < 30 && c[k][1] < 9)) &&
        low.hp === 100 &&
        low.dark < 2,
      low,
    );
    const wreck = await bp.evaluate(() => {
      skyFight("");
      const fh = CUR.fh.slice(),
        nav = NAV.slice(),
        where = AMBUSH_DATA.cross.crash,
        [wx, wy] = where.rest,
        r = {},
        same = () => fh.every((v, i) => v === CUR.fh[i]) && nav.every((v, i) => v === NAV[i]);
      r.stood = riseAt(84.5, 12.5) > 9 && riseAt(84.5, 23.5) > 9; // (a whole piece of the second wall)
      deckCrash(where);
      battleSim(1, 60, 40);
      r.falling = SKYF.crash.cells === null && same();
      S.hp = 100;
      Object.assign(P, { x: 78, y: 15.5, vx: 0, vy: 0 }); // in its way
      battleSim(DECK_BATTLE.crash.time + where.slide);
      r.hurt = 100 - S.hp;
      r.out = riseAt(P.x, P.y) < DECK_BATTLE.deck + 0.5;
      r.cells = SKYF.crash.cells.length;
      r.high = riseAt(wx, wy);
      r.nav = NAV[((wy * NAVR) | 0) * NW + ((wx * NAVR) | 0)] === 1;
      // it burns, brighter than anything near; its pilot's window can be reached; the stack it went through lies all over; the way past is open
      battleSim(1, 60, 40);
      r.burns = skyLights().filter(l => l.r > 15 && l.k > 1.5).length;
      const by = wreckBy();
      r.by =
        riseAt(by.x, by.y) < DECK_BATTLE.deck + 0.3 &&
        SKYF.crash.cells.some(i => Math.hypot((i % MW) + 0.5 - by.x, ((i / MW) | 0) + 0.5 - by.y) < 2);
      r.torn = SKYF.stack.every(b => b.t === Infinity) && riseAt(86.5, 13.5) < DECK_BATTLE.deck + 0.3 && riseAt(91.6, 20.8) > 2;
      const open = (x, y) => !solid(x + 0.5, y + 0.5) && riseAt(x + 0.5, y + 0.5) < DECK_BATTLE.deck + 0.3,
        seen = new Set(["70 31"]);
      for (const c of seen) {
        const [x, y] = c.split(" ").map(Number);
        for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (open(x + i, y + j)) seen.add(x + i + " " + (y + j)); // prettier-ignore
      }
      r.past = seen.has("109 31") && seen.has("86 13") && seen.has((by.x | 0) + " " + (by.y | 0));
      skyFight("");
      r.gone = same();
      deckCrash({ ...where, done: true });
      r.done = SKYF.crash.cells.length === r.cells && riseAt(wx, wy) === r.high;
      battleSim(0.5, 80, 31);
      ambGo("their-deck");
      r.fresh = !SKYF.crash && riseAt(wx, wy) < DECK_BATTLE.deck + 0.5;
      return r;
    });
    check(
      "battle: the patrol ship that comes down takes you along once and ploughs through a stack of containers; it lies there burning, its window in reach, the way past open: a real thing to hide behind, for the guards' ways too; it goes away with the battle and can be put back at once",
      wreck.stood &&
        wreck.falling &&
        wreck.burns === 2 &&
        wreck.by &&
        wreck.torn &&
        wreck.past &&
        wreck.hurt > 0 &&
        wreck.hurt <= 31 &&
        wreck.out &&
        wreck.cells > 60 &&
        wreck.high > 3 &&
        wreck.nav &&
        wreck.gone &&
        wreck.done &&
        wreck.fresh,
      wreck,
    );
    check("battle: no page errors", berrs.length === 0, berrs.slice(0, 2));
    await bc.close();
  });
  await section("stairs", async () => {
    // ---- real stairs (05e-stairs, 13-walk drawWalls treads, 03-voxels stair gait) ----
    const sc = await ctx(),
      sp = await sc.newPage();
    const serrs = [];
    sp.on("pageerror", e => serrs.push(e.message));
    await sp.goto(URL + "#intro");
    await sp.waitForTimeout(700);
    // a room behind a door is made a piece at a time within a frame's budget (03-voxels FRAME_ROOM), and comes out whole
    const budget = await sp.evaluate(() => {
      const d = { shop: "shop-pawn" },
        r = {};
      INS_BOX.delete(d.shop);
      INS_RUN.delete(d.shop);
      FRAME_ROOM = 0;
      r.waits = insideShown(d) === null && !INS_RUN.has(d.shop);
      for (r.frames = 0; !d.box && r.frames < 2000; r.frames++) ((FRAME_ROOM = 0.01), insideShown(d));
      r.whole = !!d.box && d.box.layers.length > 0 && !INS_RUN.has(d.shop);
      FRAME_ROOM = Infinity;
      return r;
    });
    check(
      "a room behind a door is made over several frames when a frame has no time left",
      budget.waits && budget.whole && budget.frames > 5,
      budget,
    );
    // the Well's stair rails climb with the steps: at both ends of each length its foot is under the step beside it, the cap at a hand's height
    const rails = await sp.evaluate(() => {
      INTRO.lock = null;
      introGo("well");
      const r = { n: 0, gap: -9, cap: [9, 0], flat: 0, rail: !!ARM_POSES.leanRail };
      for (const p of PROPS) {
        if (!/^wellRail/.test(p.m)) continue;
        const side = p.x % 1 > 0.5 ? -0.3 : 0.3; // (the walkable side: towards the cell's middle)
        if (!/^wellRail(Up|Down)/.test(p.m)) {
          if (Math.abs(Math.cos(p.fa)) > 0.5 && Math.abs(fhAt(p.x + side, p.y - 0.4) - fhAt(p.x + side, p.y + 0.4)) > 0.1)
            r.flat++;
          continue;
        }
        r.n++;
        // its lowest and highest voxel near both ends, against the step beside it
        const F = rigFrame({ m: p.mm, x: p.x, y: p.y, fa: p.fa, oz: p.z, lean: null }),
          G = F.G;
        for (const x of [5, 26]) {
          const w = [];
          for (let y = 0; y < G.Y; y++)
            for (let z = 0; z < G.Z; z++)
              if (G.g[(z * G.Y + y) * G.X + x] !== 255) w.push(frameWorld(F, [x - F.px + 0.5, y - F.py + 0.5, z + 0.5]));
          const step = fhAt(p.x + side, w[0][1]) - fhAt(p.x, p.y), // (a prop's height is from the floor it stands on)
            zs = w.map(q => q[2] - step);
          r.gap = Math.max(r.gap, Math.min(...zs));
          r.cap = [Math.min(r.cap[0], ...[Math.max(...zs)]), Math.max(r.cap[1], ...zs)];
        }
      }
      return r;
    });
    check(
      "stairs: the Well's rails climb with the steps, no air under them, no flat rail beside a flight",
      rails.n >= 8 && rails.gap < 0.05 && rails.cap[0] > 0.3 && rails.cap[1] < 0.6 && rails.flat === 0 && rails.rail,
      rails,
    );
    const data = await sp.evaluate(() => {
      INTRO.on = true;
      introQuest(true);
      INTRO.step = 6;
      INTRO.met = true;
      INTRO.docks = 1;
      INTRO.manLv = 1;
      introGo("well");
      INTRO.lock = null;
      introFade(0);
      FHV = CUR.fh;
      // one cell step (0.25) between y 10 and 11 on the axis: 4 treads of 0.0625, the ramp through the middle of each
      const heights = new Set();
      let worst = 0;
      for (let m = 0; m < 4; m++) {
        const y = 10.5 + 0.25 * m - 0.125 + 0.125; // the middle of tread m
        const t = treadAt(16.5, y),
          r = fhAt(16.5, y);
        heights.add(t.toFixed(4));
        worst = Math.max(worst, Math.abs(t - r));
      }
      return { n: heights.size, worst, flat: treadAt(16.5, 5.5) === 0, none: CUR.id === "well" && !!CUR.stairs };
    });
    check(
      "stairs: a 0.25 step is 4 treads and the ramp runs through the middle of each",
      data.n === 4 && data.worst < 1e-4 && data.flat && data.none,
      data,
    );
    const feet = await sp.evaluate(() => {
      Object.assign(P, { x: LEVEL.arrive[0], y: LEVEL.arrive[1], a: LEVEL.arrive[2] });
      INTRO.lock = "test";
      const p = INTRO.man,
        PV = PS * VS,
        res = { n: 0, worst: 0 };
      const run = (y0, y1) => {
        Object.assign(p, { x: 16.5, y: y0, vx: 0, vy: 0, ph: 0, path: null });
        const dir = Math.sign(y1 - y0);
        for (let i = 0; i < 60 * 13; i++) {
          TIME += 1 / 60;
          FDT = 1 / 60;
          const d = Math.abs(y1 - p.y);
          p.vx = 0;
          p.vy = d > 0.05 ? dir * 1.2 * (p.stair ? 0.85 : 1) : 0;
          p.fa = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
          walkStep(p, 1 / 60);
          const f = Math.round(p.ph);
          if (p.stair && Math.abs(p.ph - f) < 0.03 && p.y > 11 && p.y < 14.5 && f !== p.lf) {
            p.lf = f;
            const bp = bodyPose(p.vox, p.ph, true, false, 0, stairMode(p));
            for (const l of bp.m.limbs.legs) {
              const fy = (l[2][1] - 11) * PV,
                sole = (l[2][2] - 2.6) * PV,
                e = Math.abs(fhAt(p.x, p.y) + bp.oz + sole - treadAt(p.x, p.y + Math.sin(p.fa) * fy));
              res.worst = Math.max(res.worst, e);
              res.n++;
            }
          }
        }
      };
      run(8, 17);
      run(17, 8);
      INTRO.lock = null;
      return res;
    });
    check(
      "stairs: at every footfall up and down flight B each foot is on a tread (within 0.02)",
      feet.n > 20 && feet.worst < 0.02,
      feet,
    );
    // the people of a scene (18t stairWalk): the dynamo hands come down flight A in the stair gait, near (acted) and far (plain frames)
    const walkers = await sp.evaluate(() => {
      const sc = lifeOf("dynamo").sc,
        a = sc.actors.d1,
        PV = PS * VS,
        r = { n: 0, worst: 0, jump: 0, on: 0, off: 0, far: false, flat: false, names: 0 };
      a.stw = null;
      let last = null;
      for (let t = 38; t < 54; t += 1 / 30) {
        const s = actorAt(sc, "d1", t),
          W = stairWalk(a, s),
          legs = stairLegs(W),
          u = (((W.ph / 2) % 1) + 1) % 1,
          d = last === null ? 0 : Math.abs(u - last);
        r.jump = Math.max(r.jump, Math.min(d, 1 - d));
        last = u;
        if (W.k > 0 && W.k < 1) {
          r[W.stair ? "on" : "off"]++; // easing in on the flight, and out past it (they turn off it at the foot)
          if (/^st:\d+:-1:4:0\.\d+:(0\.\d+|1(\.\d+)?)$/.test(legs)) r.names++; // (REACH is against the gait's own step: 1 at full)
        }
        if (W.k === 1 && Math.abs(W.ph - Math.round(W.ph)) < 0.034) {
          for (const l of voxPerson(a.look, legs).limbs.legs) {
            const fy = (l[2][1] - 11) * PV,
              sole = (l[2][2] - 2.6) * PV,
              e = Math.abs(
                fhAt(s.x, s.y) - STAIR.rise / 2 + sole - treadAt(s.x + Math.cos(s.fa) * fy, s.y + Math.sin(s.fa) * fy),
              );
            r.worst = Math.max(r.worst, e);
            r.n++;
          }
          if (!r.far) r.far = actorModel(a, s).oz === -STAIR.rise / 2; // the plain frames (far off) take the same gait
        }
      }
      const keep = CUR.stairs,
        s = actorAt(sc, "d1", 45);
      CUR.stairs = null; // a level without steps: nothing of this runs
      r.flat = stairWalk(a, s) === null && actorModel(a, s).oz !== -STAIR.rise / 2;
      CUR.stairs = keep;
      return r;
    });
    check(
      "stairs: a scene's walkers take the stair gait on a flight (each foot on a tread at every footfall, within 0.02), easing in over its first half tread and out past its foot with no jump in the step cycle; the plain far-off frames do the same; a level without steps is left alone",
      walkers.n > 30 &&
        walkers.worst < 0.02 &&
        walkers.jump < 0.12 &&
        walkers.on >= 2 &&
        walkers.off >= 2 &&
        walkers.names === walkers.on + walkers.off &&
        walkers.far &&
        walkers.flat,
      walkers,
    );
    check("stairs: no page errors", serrs.length === 0, serrs.slice(0, 2));
    await sc.close();
  });
  await section("crossing", async () => {
    // ---- the crossing on foot (js/18ze-crossing.js, content/levels/their-deck.js): your lock, their deck, the battle, their airlock ----
    const xc = await ctx(),
      xp = await xc.newPage();
    const xerrs = [];
    xp.on("pageerror", e => xerrs.push(e.message));
    await xp.goto(URL + "#ambush=cross");
    await xp.waitForTimeout(700);
    const cross = await xp.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const C = AMBUSH_DATA.cross,
        r = {},
        W = (window.XW = {
          // the crossing's checks play with the keys: run(seconds, until) steps the game, go(x, y) walks or runs there
          run(s, until, whole = true) {
            for (let i = 0; i < s * 60; i++) {
              TIME += 1 / 60;
              FDT = 1 / 60;
              if (i % 60 === 59 && window.gc) gc(); // native canvas memory grows unseen by the collector: collect each second
              if (whole) S.hp = S.maxHp;
              (MODES[MODE] || MODES.walk).upd(1 / 60);
              if (i % 90 === 0) (MODES[MODE] || MODES.walk).draw(1 / 60);
              if (until && until()) return true;
            }
            return !until;
          },
          step(x, y, fast) {
            P.a += angDiff(P.a, Math.atan2(y - P.y, x - P.x)) * 0.15;
            keys.KeyW = true;
            keys.ShiftLeft = !!fast;
            return Math.hypot(x - P.x, y - P.y) < 0.4;
          },
          halt: () => Object.keys(keys).forEach(k => (keys[k] = false)),
          // there on foot, hurt as it comes: true once you stand there
          go(x, y, s = 12, fast = true) {
            const ok = W.run(s, () => P.down > 0 || W.step(x, y, fast), false) && !(P.down > 0);
            W.halt();
            return ok;
          },
          put: (x, y, a = 0) => (Object.assign(P, { x, y, a, ex: x, ey: y, vx: 0, vy: 0, flo: null, jz: 0 }), W.run(0.1)),
          // a wall as its test start has it, with nothing done yet
          fresh(part, deeds = {}) {
            W.halt();
            endTalk();
            AMBU.deeds = deeds;
            HOSTILE = false;
            for (const k of ["nrv", "body"]) SK.stat[k] = 0;
            wallsTry(part);
            S.hp = S.maxHp;
            W.run(0.2);
          },
          // the answer that starts so
          say(text) {
            for (let i = 0; i < 4 && TALK.p; i++) talkSkip();
            const i = TALK.p ? TALK.opts.findIndex(o => o[0].includes(text)) : -1;
            if (i >= 0) talkPick(i);
            W.run(0.6);
            return i >= 0;
          },
          // to the deck boss, and into the talk
          boss: () => W.go(49.4, 30.2, 9, false) && W.run(1, () => promptCB && $("prompt").textContent.includes("deck boss")) && (promptCB(), W.run(0.6), !!TALK.p), // prettier-ignore
        }),
        { run, put } = W,
        is = (st, s) => run(s, () => CROSS.st === st);
      r.lock = CROSS.st === "lock" && riseAt(P.x, P.y) > HD.on.deck + 3.5 && !S.armed && !!P.disguise && run(0.2);
      put(14.5, 28.6, -Math.PI / 2);
      promptCB();
      r.hatch = is("out", 3);
      keys.KeyW = true;
      const t0 = TIME;
      r.leap = is("ask", 5) && TIME - t0 > 1.2 && riseAt(P.x, P.y) === HD.on.deck;
      keys.KeyW = false;
      r.asked = run(16, () => promptCB && $("prompt").textContent.includes(C.wave.a));
      promptCB();
      r.wave = CROSS.waved && is("walk", 3) && !HOSTILE;
      put(24, 33.4);
      // a sled of crates over the middle way: its crew stops for you, and goes on
      r.sled = run(2, () => CROSS.sled === 1) && lifeOf("sled-over").state === "run" && run(7) && lifeOf("sled-over").t > 5.5;
      // nobody can walk or leap over the first wall while its gate is down, and it has no gap but that and the flank
      const reach = from => {
        const seen = new Set([from + " 30"]);
        for (const c of seen) {
          const [x, y] = c.split(" ").map(Number);
          for (const [i, j] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]) {
            // prettier-ignore
            const [a, b] = [x + i, y + j];
            if (a < 3 || a > 110 || b < 4 || b > 56 || riseAt(a + 0.5, b + 0.5) - riseAt(x + 0.5, y + 0.5) > 3.3) continue;
            seen.add(a + " " + b);
          }
        }
        return x => [...seen].filter(c => +c.split(" ")[0] === x).map(c => +c.split(" ")[1]).sort((a, b) => a - b).join(); // prettier-ignore
      };
      const [one, two] = [reach(40)(53), reach(66)(86)];
      r.walls = one === "44" && two === "27,28,29,30,31,32,33,45" ? true : null;
      r.open = one + " | " + two;
      // hang about before it, and they find your four and come
      put(43, 34);
      r.found = is("found", 90) && CROSS.hit > 0 && P.disguise.blown && S.armed;
      applySave(saveData());
      r.saved = CROSS.st === "found" && Math.hypot(P.x - C.again.found[0], P.y - C.again.found[1]) < 0.1;
      r.alarm = run(6, () => HOSTILE) && run(0.1) && ENEMIES.filter(e => C.run.works.includes(e.name)).every(e => e.meek);
      return r;
    });
    check(
      "the crossing: out of your dark lock and down, a wave, a sled, two walls with no way over or round; two who find your four, the alarm (the workers hide); you start again where you were found",
      Object.values(cross).every(Boolean),
      cross,
    );
    // ---- wall one, the gate: a check for each way through (js/18zea-walls.js, content/walls.js) ----
    const suit = await xp.evaluate(() => {
      const { run, go, say, boss, fresh, halt } = XW,
        r = {};
      fresh("gate");
      r.shut = !go(56, 30.5, 5) && P.x < 53;
      fresh("gate");
      r.talk = boss() && TALK.opts.length > 2;
      r.asked = say("cell") && WALL.gate === 0 && TALK.opts.length > 1;
      r.answer = say("Forty-one") && WALL.let === "suit";
      r.open = run(5, () => WALL.gate === 1) && !HOSTILE;
      if (TALK.p) endTalk();
      r.through = go(59.4, 30.5) && AMBU.deeds.wall1 === "suit" && CROSS.again === "battle";
      r.hail = go(66, 30.5) && run(14, () => CROSS.st === "hail") && run(9, () => CROSS.st === "battle") && !HOSTILE;
      playerDown();
      r.again = run(9, () => !(P.down > 0) && CROSS.st === "battle" && Math.abs(P.x - AMBUSH_DATA.cross.again.battle[0]) < 1);
      // three answers nobody here would give, and they know; before that they are only wary
      fresh("gate");
      r.wary = boss() && say("Just open") && !HOSTILE && WALL.doubt === 1;
      for (let i = 0; i < 2; i++) {
        run(6, () => !TALK.p); // (they have had enough of you for now)
        run(6, () => promptCB && $("prompt").textContent.includes("deck boss"));
        promptCB && promptCB();
        r["again" + i] = run(0.6) && say("Just open");
      }
      r.known = run(8, () => HOSTILE) && WALL.gate === 0;
      halt();
      return r;
    });
    check("the gate, in their suit: it stays shut until you have talked; the right answers open it, three wrong ones raise the alarm; through it the patrol comes, and you start again there", Object.values(suit).every(Boolean), suit); // prettier-ignore
    const turned = await xp.evaluate(() => {
      const { run, go, say, boss, fresh } = XW,
        r = {};
      for (const [stat, a, b] of [
        ["nrv", "(Nerve)", "lamps go"],
        ["body", "(Strong)", "shot to pieces"],
      ]) {
        // prettier-ignore
        fresh("gate");
        const n = wallCrew().length,
          stims = S.stims;
        r[stat + "0"] = boss() && say(a) && WALL.doubt === 1 && !WALL.let; // (without it nobody believes you)
        fresh("gate");
        SK.stat[stat] = 1;
        r[stat] = boss() && say(a) && say(b) && WALL.let === "talk" && WALL.friend && S.stims === stims + 1;
        r[stat + "crew"] = n === 5 && wallCrew().length === 3;
        r[stat + "in"] = run(5, () => WALL.gate === 1) && go(59.4, 30.5) && AMBU.deeds.wall1 === "talk" && !HOSTILE;
      }
      return r;
    });
    check("the gate, with Nerve or Strong: the boss believes you, it opens, a stim for you, and part of the crew goes inside, so fewer hold the barricade", Object.values(turned).every(Boolean), turned); // prettier-ignore
    const flank = await xp.evaluate(() => {
      const { run, go, step, fresh, halt } = XW,
        r = {};
      // into the light and before their eyes: the alarm
      fresh("gate");
      go(44.6, 36.6);
      r.seen = (go(48, 43), run(14, () => CROSS.st === "found" || HOSTILE)); // prettier-ignore
      // wait for the light and the loader's back, then over the container and through the next
      fresh("gate");
      go(44.6, 36.6, 12, false);
      go(45.4, 40.2, 12, false);
      r.wait = run(40, () => { const w = ENEMIES.find(e => e.name === "Loader"); return w.di === 1 && w.task === "inspect" && WALL.beam.x < 46.5; }); // prettier-ignore
      let up = false;
      r.over = run(14, () => {
        if (P.x < 50.2 && !up) step(50.4, 44.5);
        else (step(62, 44.5), up || ((up = true), tryJump()));
        return P.x > 58.6 || P.down > 0;
      }, false); // prettier-ignore
      halt();
      r.side = AMBU.deeds.wall1 === "side" && !HOSTILE && !(P.down > 0) && WALL.gate === 0;
      const c = LEVEL.chests;
      r.cases =
        c.length === 2 && c[0].x < 53 && c[1].x > 88 && c.every(c => c.items.stim === 2 && riseAt(c.x, c.y) < HD.on.deck + 1);
      XW.put(c[0].x - 0.9, c[0].y, 0);
      r.opens = run(1, () => promptCB && $("prompt").textContent.includes("Medic case"));
      return r;
    });
    check("the first wall's dark flank: the searchlight or the loader raise the alarm; timed right you climb over and through unseen; a medic case there, one behind the second wall", Object.values(flank).every(Boolean), flank); // prettier-ignore
    const forced = await xp.evaluate(() => {
      const { run, go, fresh, halt, put } = XW,
        r = {};
      fresh("gate");
      put(51.4, 33.1);
      r.locked = $("prompt").textContent.includes("locked");
      for (const e of ENEMIES) if (e.x < 60) hurtFoe(e, 999, 1, 0, 1, 0.5, "shot");
      put(51.4, 33.1);
      r.winch = run(1, () => promptCB && $("prompt").textContent.includes("wind the gate"));
      promptCB();
      keys.KeyE = true;
      r.half = run(1.5) && WALL.gate > 0.2 && WALL.gate < 0.7 && !!HS.hold && !S.armed;
      r.up = run(4, () => WALL.gate === 1);
      halt();
      r.through = go(52, 30.5) && go(59.4, 30.5) && AMBU.deeds.wall1 === "fight";
      return r;
    });
    check("the gate, by force: with the boss down the winch is yours, two hands and four seconds", Object.values(forced).every(Boolean), forced); // prettier-ignore
    // ---- wall two, the barricade ----
    const theirs = await xp.evaluate(() => {
      const { run, go, say, fresh, halt, put } = XW,
        r = {},
        through = () => go(77, 31.8) && go(84.4, 31.8) && go(86.5, 32) && go(86.6, 29.4) && go(92, 29.4) && AMBU.deeds.wall2;
      // they know you from the gate: not a round of theirs at you
      fresh("barricade", { wall1: "talk" });
      deckStrafe({ a: [100, 40], b: [64, 40] });
      for (let i = 0; i < 40; i++) ((TIME += FDT = 0.05), updWalk(0.05)); // (a slow computer's frames: a run of fire once hung there)
      r.fewer = wallCrew().length === 3 && WALL.friend;
      r.friend = through() === "talk" && CROSS.again === "past";
      r.byThem = !BOLTS.some(b => b.e && b.e.holds);
      playerDown();
      r.again = run(9, () => !(P.down > 0) && Math.abs(P.x - AMBUSH_DATA.cross.again.past[0]) < 1.5);
      // you call out to them from behind the containers
      fresh("barricade");
      put(76.2, 28.6);
      r.ask = run(2, () => promptCB && $("prompt").textContent.includes("Call out"));
      promptCB();
      run(1);
      r.believe = say("dead ship") && WALL.friend;
      halt();
      r.called = through() === "talk";
      // the wrong word, or too many of theirs shot, and they do not listen again
      fresh("barricade", { shot: 4 });
      put(76.2, 28.6);
      promptCB && promptCB();
      run(1);
      r.no = say("dead ship") && !WALL.friend && WALL.called;
      return r;
    });
    check("the barricade, with them: known from the gate or called out to, they let you through untouched; with their dead behind you they do not listen", Object.values(theirs).every(Boolean), theirs); // prettier-ignore
    const pilot = await xp.evaluate(() => {
      const { run, go, fresh, put } = XW,
        r = {},
        W = AMBUSH_DATA.cross.wreck;
      // the one at the wreck: hold E beside them, the pilot comes out, and the barricade has seen it; saved
      fresh("barricade");
      const [wx, wy] = crossWreckAt([W.stand[0] - 0.9, W.stand[1] + 0.5]);
      put(wx, wy, 0);
      r.asks = run(3, () => promptCB && $("prompt").textContent.includes(W.n)) && !CROSS.helped;
      promptCB();
      keys.KeyE = true;
      r.pulls = run(1) && CROSS.pulled > 0.2 && HS.hold !== null && !S.armed;
      // your hands are on two posts of the glass, the inner one higher
      r.posts = Math.abs(crossFrameAt(-1)[2] - crossFrameAt(1)[2]) > 0.1;
      keys.KeyE = false;
      r.lets = run(0.1) && !CROSS.pull && !HS.hold;
      put(wx, wy, 0);
      run(0.2);
      promptCB();
      keys.KeyE = true;
      r.free =
        run(4, () => CROSS.helped) && run(0.3) && lifeOf("deck-wreck").part.name === "free" && saveData().parts.crossing.helped;
      keys.KeyE = false;
      r.deed = AMBU.deeds.pilot === true && WALL.friend;
      // he is hauled out of the glass and laid on the deck, drawn all the way
      const hauled = () => actorAt(lifeOf("deck-wreck").sc, "pilot", lifeOf("deck-wreck").t);
      r.out = [0.6, 0.9, 1, 1.5].every(s => run(s) && (MODES.walk.draw(1 / 60), !!hauled().body)) && hauled().hz < 0.15;
      // a run of fire that finds one of them is not your doing
      hurtFoe(wallCrew()[0], 1, 1, 0, 0, 0, "sky");
      r.notYou = WALL.friend && !AMBU.deeds.shot;
      return r;
    });
    check("the wreck's pilot: you pull with the one who is there, he comes out, and the barricade is with you", Object.values(pilot).every(Boolean), pilot); // prettier-ignore
    const fires = await xp.evaluate(() => {
      const { run, go, fresh, put, halt } = XW,
        r = {},
        calm = i => run(8, () => { const u = (TIME + WALL.fires[i].phase) % AMBUSH_DATA.walls.fires.loop; return u > 1.45 && u < 1.55; }), // prettier-ignore
        far = () => { for (const e of wallCrew()) e.cd = 1e9; }; // prettier-ignore
      // through the ship that lies in the wall: over the deck behind its tail, and past its fires
      fresh("barricade");
      CROSS.next = 1e9; // (the runs of fire have their own checks)
      r.ship = [[66, 24], [67.5, 13], [69.5, 9.2], [73.3, 7.9], [76.6, 5.6], [82.6, 10.5], [82.6, 12.2]].every(q => go(...q)) && calm(1) && go(90.6, 14.4) && AMBU.deeds.wall2 === "side"; // prettier-ignore
      // through the container on fire on the other flank
      fresh("barricade");
      CROSS.next = 1e9;
      far();
      r.box = [[61.6, 34], [61.4, 55], [78.6, 55], [82, 45.5]].every(q => go(...q)) && calm(3) && go(91, 45.5) && AMBU.deeds.wall2 === "side"; // prettier-ignore
      // and it burns whoever stands in it
      put(83.4, 45.5);
      S.hp = S.maxHp;
      run(4, null, false);
      r.burns = S.hp < S.maxHp - 20 || P.down > 0;
      halt();
      return r;
    });
    check("the barricade's flanks: through the patrol's ship and through a container on fire, both by timing the flames", Object.values(fires).every(Boolean), fires); // prettier-ignore
    const forcedTwo = await xp.evaluate(() => {
      const { run, go, fresh } = XW,
        r = {};
      fresh("barricade");
      const crew = wallCrew();
      for (const e of crew.slice(0, 3)) hurtFoe(e, 999, 1, 0, 1, 0.5, "shot");
      r.leave = run(2, () => !wallCrew().length); // (the last two give it up)
      CROSS.next = 1e9;
      r.through =
        go(77, 31.8) && go(84.4, 31.8) && go(86.5, 32) && go(86.6, 29.4) && go(92, 29.4) && AMBU.deeds.wall2 === "fight";
      return r;
    });
    check("the barricade, by force: with three of them down the rest leave it", Object.values(forcedTwo).every(Boolean), forcedTwo); // prettier-ignore
    // a bot that does nothing but run, straight at both walls, in the suit or not: it must fail at each, whatever its luck
    const runner = await xp.evaluate(n => {
      const { run, step, fresh, halt } = XW,
        out = [];
      for (let k = 0; k < n; k++) {
        const gate = k % 4 === 0,
          lane = [30.4, 30.6, 31.8, 32.4][k % 4],
          to = [[84.2, 32.4], [86.5, 32], [86.6, 29.4], [95, 29.4]]; // prettier-ignore
        window.__seed(k);
        fresh(gate ? "gate" : "barricade");
        let far = 0;
        const through = run(18, () => {
          far = Math.max(far, P.x);
          if (gate) (step(60, lane, true), P.x > 50.5 && tryJump()); // (leaping at the gate does not help either)
          else if (P.x < 78) step(80, lane, true);
          else if (to.length > 1 && step(...to[0], true)) to.shift();
          else step(...to[0], true);
          return P.down > 0 || P.x > (gate ? 58 : 92);
        }, false) && !(P.down > 0); // prettier-ignore
        halt();
        out.push([gate ? "gate" : "barricade", through, +far.toFixed(1), P.down > 0]);
      }
      return out;
    }, 4);
    check("a runner who only runs gets past neither wall", runner.every(r => !r[1]) && runner.slice(1).every(r => r[3]), runner); // prettier-ignore
    // ---- their airlock ----
    const inside = await xp.evaluate(() => {
      const { run, put, fresh } = XW,
        C = AMBUSH_DATA.cross,
        r = {},
        is = (st, s) => run(s, () => CROSS.st === st);
      fresh("barricade", { wall1: "talk" });
      WALL.past = 2;
      CROSS.helped = true; // (you helped at the wreck: nobody shuts it on you)
      put(107, 31);
      r.held = run(C.door.shut) && CROSS.st === "battle" && !solid(C.door.cell[0] + 0.5, C.door.cell[1] + 0.5) && lifeOf("deck-held").t > 4; // prettier-ignore
      CROSS.helped = false;
      put(106, 30.5);
      r.shut = is("shut", 9) && run(2) && solid(C.door.cell[0] + 0.5, C.door.cell[1] + 0.5);
      put(...C.door.at);
      promptCB();
      keys.KeyE = true;
      r.wound = run(12, () => {
        if (!CROSS.wound && promptCB) promptCB(); // (a run of fire may have knocked you off it)
        return CROSS.crank >= 1;
      });
      r.hands = CROSS.armed && !S.armed && run(0.1) && !HS.hold;
      keys.KeyE = false;
      put(111.2, 30.5);
      keys.KeyW = true;
      r.in = run(9, () => LEVEL.id === AMBUSH_DATA.deck.level) && AMBU.stage === 4 && !HD.on;
      keys.KeyW = false;
      r.thuds = run(40, () => WRECK.shook > 0 && AMB < LEVEL.amb); // the fight goes on over your head
      return r;
    });
    check("the crossing: their airlock is held for whoever helped, shuts on whoever did not, and is wound open by hand", Object.values(inside).every(Boolean), inside); // prettier-ignore
    check("crossing: no page errors", xerrs.length === 0, xerrs.slice(0, 2));
    await xc.close();
  });
  console.log(fails.length ? "FAILED: " + fails.join(", ") : "PASS");
  await b.close();
  process.exit(fails.length ? 1 : 0);
})();
