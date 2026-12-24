// The gun at Tamo's, every way to it, and the sums of haggling: node drift-next/tools/heist.js [--only sums,buy,secret,steal,crawl,caught,force,fight,phone] [--pics DIR]
const { chromium } = require("playwright");
const path = require("path");
const args = process.argv.slice(2),
  take = k => (args.includes(k) ? args.splice(args.indexOf(k), 2)[1] : null),
  only = (take("--only") || "sums,buy,secret,steal,crawl,caught,force,fight,phone").split(","),
  dir = take("--pics");
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  let bad = 0,
    p;
  const say = (ok, what, more = "") => (ok || bad++, console.log((ok ? "ok    " : "FAULT ") + what, more === "" || (ok && !process.env.ALL) ? "" : JSON.stringify(more)));
  const open = async (w, h, touch) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: touch ? 2 : 1 });
    p = await c.newPage();
    p.on("pageerror", e => say(false, "page: " + e.message));
    p.on("console", m => m.type() === "error" && say(false, m.text().slice(0, 500)));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto("file://" + path.resolve(__dirname, "../index.html"));
    await p.evaluate(() => {
      cv.requestPointerLock = null;
      window.S = (t, f = 30) => PLAYTEST.step(t, f);
      window.fresh = (from = "hauler", cells = 5, know = []) => {
        if (TRADE.on) tradeShut(true);
        if (TALK.on) ((TALK.done = null), talkShut());
        ledgerIn({});
        factSet("you.from", from);
        playPart("well");
        QUEST.cells = cells;
        for (const k of know) factSet(k);
        bodyPlace(11.75, -7.75, -1.57, 0);
        S(1);
      };
      window.pickT = t => {
        for (let i = 0; i < 60 && !(TALK.on && TALK.ready); i++) S(0.2);
        const i = TALK.on ? TALK.opts.findIndex(o => new RegExp(t).test(o[0])) : -1;
        if (i < 0) return "NOT THERE: " + (TALK.on ? TALK.opts.map(o => o[0]).join(" | ") : "no talk");
        return (talkPick(i), "");
      };
      window.at = name => {
        const u = PLACE.uses.find(q => q.name === name),
          a = val(u.at);
        PLAYTEST.look(...a);
        S(0.05);
        return USE === u ? val(USE.say) : "not: " + (USE && USE.name);
      };
      window.moveBtn = n => {
        tradeDraw();
        const i = TRADE.strip.findIndex(r => new RegExp(n).test(r.name));
        ((TRADE.z = "moves"), (TRADE.i = i), tradePress());
        return i;
      };
      // somebody who reads them well: answers how the price is named
      window.haggle = () => {
        const log = [];
        for (let i = 0; i < 8 && TRADE.on.pat > 1 && TRADE.on.k > 0.02; i++) {
          const m = Object.keys(MOVES).includes(TELLS[TRADE.on.tell]) ? TELLS[TRADE.on.tell] : "praise";
          if (TRADE.on.used[m]) break;
          log.push(TRADE.on.tell + ":" + tradeAsk());
          tradeMove(m);
          if (!TRADE.on || TRADE.wait > 0) break;
        }
        return log.join(" ") + " > " + (TRADE.on ? tradeAsk() + " pat " + TRADE.on.pat : "out");
      };
      window.gunL = () => TRADE.his.find(r => r.gun);
      window.wayTo = (pts, keys) => pts.every(q => PLAYTEST.walk(q[0], q[1], keys, 25) === true);
    });
  };
  const shot = async (name, f) => {
    if (!dir) return;
    if (f) await p.evaluate(f);
    await p.evaluate(() => {
      for (let i = 0; i < 14; i++) {
        const c = Object.assign({}, bodyCam(1), { eye: [...bodyCam(1).eye] });
        uiCam(c, 0.1);
      }
      frameDt = 0;
      if (TRADE.on) ((TRADE.sig = ""), tradeDraw());
      hudTick(0.001);
      drawNow();
    });
    await p.waitForTimeout(650);
    await p.screenshot({ path: `${dir}/${name}.png`, timeout: 120000 });
    console.log("pic   " + name);
  };
  let r;
  await open(1600, 900);
  if (only.includes("sums")) {
    r = await p.evaluate(() => {
      const out = {};
      for (const id of ["tamo", "hesk"]) {
        const mk = () => dealNew({ id, trade: SHOPS[id].trade, seed: 3, pat: 6, his: [{ full: 33, least: 20 }] }),
          run = f => {
            const D = mk();
            for (let i = 0; i < 12 && D.pat > 0; i++) if (f(D, i) === false) break;
            return dealSum(D).his;
          };
        out[id] = {
          reads: run(D => (D.used[TELLS[D.tell]] ? false : dealMove(D, TELLS[D.tell]))),
          blind: run((D, i) => dealMove(D, ["other", "fault", "leave", "praise", "quiet"][i % 5])),
          cheeky: run(D => ((D.cells = 6), dealOffer(D).deal ? false : 0)),
          patient: run((D, i) => ((D.cells = 20 + i), dealOffer(D).deal ? false : 0)),
          same: run((D, i) => (dealMove(D, "praise"), 0)),
        };
      }
      return out;
    });
    for (const id in r) say(r[id].reads <= 22 && r[id].blind > r[id].reads + 4 && r[id].cheeky === 33 && r[id].patient >= 20 && r[id].same > r[id].reads, `${id}: who reads them pays less, who does not, does not`, r[id]);
  }
  if (only.includes("buy")) {
    await p.evaluate(() => fresh("hauler", 6));
    await shot("shop", () => (bodyPlace(11.05, -6.9, -1.05, 0), (BODY.pitch = -0.08), S(0.4)));
    r = await p.evaluate(() => {
      bodyPlace(11.75, -7.75, -1.57, 0);
      S(0.3);
      gearGive("tonic");
      gearGive("ring");
      gearGive("wrench");
      gearGive("tin", 2);
      tradeOpen("tamo", { want: "tack" });
      S(0.6);
      return { ask: tradeAsk(), have: QUEST.cells, words: TRADE.said };
    });
    say(r.ask > 26 && r.ask < 45, "far more than you have", r);
    await shot("trade", () => (tradePut(TRADE.mine.find(m => m.thing === "ring")), (TRADE.on.cells = 4), (TRADE.z = "his"), (TRADE.i = 0), tradeDraw()));
    r = await p.evaluate(() => haggle());
    say(/> \d+/.test(r), "haggled", r);
    await shot("haggle", () => ((TRADE.z = "moves"), (TRADE.i = 3), tradeSay(TRADE.said, "talky"), S(0.9), tradeDraw()));
    r = await p.evaluate(() => {
      QUEST.cells = 40;
      if (!TRADE.on) (S(3), tradeOpen("tamo", { want: "tack" }));
      TRADE.wait = 0;
      TRADE.z = "cells";
      tradePress();
      const s = dealSum(TRADE.on);
      tradeOffer();
      S(3);
      const mode = HEIST.mode;
      S(16);
      const use = at("The Tack");
      PLAYTEST.use();
      S(2);
      return { s, mode, use, gun: fact("heist.gun"), has: gearHas("tack"), paid: fact("heist.paid"), left: QUEST.cells, ring: gearHas("ring"), tamo: fact("heist.tamo"), at: HEIST.mode };
    });
    say(r.has === 1 && ["bought", "traded"].includes(r.gun) && r.paid > 0 && r.paid < 30 && r.ring === (r.s.mine ? 0 : 1), "bought: he fetches it, you take it", r);
    r = await p.evaluate(() => {
      fresh("tinker", 6);
      tradeOpen("tamo", {});
      const w = TRADE.his.find(q => q.L);
      ((TRADE.z = "his"), (TRADE.i = TRADE.his.indexOf(w)), tradePress());
      TRADE.z = "cells";
      tradePress();
      tradeOffer();
      S(7);
      const one = [gearHas(w.thing), QUEST.cells];
      gearGive("ring");
      gearGive("tin");
      tradeOpen("tamo", { give: "ring" });
      const pay = dealSum(TRADE.on);
      tradeOffer();
      S(4);
      return { w: w.thing, one, pay, cells: QUEST.cells, ring: gearHas("ring") };
    });
    say(r.one[0] === 1 && r.one[1] < 6 && r.pay.gap < 0 && r.cells > r.one[1] && !r.ring, "a small thing bought, a ring sold", r);
  }
  if (only.includes("secret")) {
    r = await p.evaluate(() => {
      const out = {};
      const go = (name, from, know, pieces, how, cells = 10) => {
        fresh(from, cells, know);
        tradeOpen("tamo", { want: "tack" });
        const was = tradeAsk();
        if (!TRADE.strip.some(q => /know/.test(q.name))) return (out[name] = "nothing to say");
        moveBtn("What you know");
        for (const q of pieces) moveBtn(q);
        moveBtn(how);
        const now = TRADE.on ? tradeAsk() : -1,
          said = TRADE.said;
        S(3);
        let gun = "";
        if (TRADE.on) {
          TRADE.z = "cells";
          tradePress();
          tradeOffer();
          S(19);
          (at("The Tack"), PLAYTEST.use(), S(1.6));
          gun = fact("heist.gun");
          if (TRADE.on) tradeShut(true);
        }
        out[name] = { was, now, said, gun, tamo: fact("heist.tamo"), barred: !!fact("shop.tamo.barred") };
      };
      go("nothing", "hauler", [], [], "");
      go("rumour, quiet", "hauler", ["story.knows.secret"], ["talks"], "quietly");
      go("rumour and price, quiet", "hauler", ["story.knows.secret", "story.knows.paid"], ["talks", "gave"], "quietly");
      go("rumour, loud", "hauler", ["story.knows.secret"], ["talks"], "loud");
      go("book, quiet", "hauler", ["story.knows.secret", "heist.book"], ["talks", "book"], "quietly");
      go("guard, quiet", "guard", ["story.knows.secret"], ["talks", "reports"], "quietly");
      return out;
    });
    say(r.nothing === "nothing to say", "nothing known, nothing to say");
    say(r["rumour, quiet"].now >= 26 && r["rumour, quiet"].tamo === "bluffed" && !r["rumour, quiet"].gun, "one rumour: he bluffs back", r["rumour, quiet"]);
    say(r["rumour and price, quiet"].now <= 9 && r["rumour and price, quiet"].gun === "secret", "two things from talking: cheap", r["rumour and price, quiet"]);
    say(r["rumour, loud"].barred, "shouted without proof: the hatch is shut", r["rumour, loud"]);
    say(r["book, quiet"].now === 0 && r["book, quiet"].gun === "secret", "his book: he gives it", r["book, quiet"]);
    say(r["guard, quiet"].gun === "secret", "a guard knows those reports", r["guard, quiet"]);
  }
  if (only.includes("steal")) {
    r = await p.evaluate(() => {
      fresh("thief", 2, ["story.knows.back"]);
      const out = { log: [] },
        note = w => out.log.push([w, HEIST.mode, +HEIST.seen.toFixed(2), +HEIST.sus.toFixed(2)]);
      // knock on the pipe; he goes; hold the bell or go in low; round the counter; the key behind his back; the case; out
      bodyPlace(9.6, -5.0, -1.57, 0);
      S(0.4);
      out.pipe = at("A pipe into the wall");
      PLAYTEST.use();
      S(1.6);
      note("knocked");
      S(3);
      out.walk = [wayTo([[11.1, -5.2], [11.1, -7.2], [13.3, -7.6]], "KeyC")];
      note("shop");
      for (let i = 0; i < 60 && HEIST.mode !== "kettle"; i++) S(0.2);
      note("he is at the kettle");
      out.walk.push(wayTo([[14.5, -7.9], [14.4, -9.4], [13.98, -10.3]], "KeyC"));
      note("behind");
      out.shotAt = [BODY.x, BODY.z];
      out.walk.push(wayTo([[13.95, -10.9], [14.12, -11.95]], "KeyC"));
      note("in the back");
      out.key = at("A small key");
      PLAYTEST.hold("KeyC");
      PLAYTEST.use();
      S(1.2);
      note("key");
      return out;
    });
    say(/Knock/.test(r.pipe) && r.walk.every(Boolean) && /hook/.test(r.key), "knocked, in, round the counter, into the back room", r);
    await shot("backroom", () => (PLAYTEST.hold("KeyC"), S(0.3), PLAYTEST.look(12.7, 1.05, -13.9), S(0.1)));
    r = await p.evaluate(() => {
      const out = { key: fact("heist.key"), mode: HEIST.mode, t: HEIST.t, seen: HEIST.seen, sus: HEIST.sus };
      out.walk = wayTo([[13.92, -11.0], [13.0, -9.98]], "KeyC");
      out.see = at("The case");
      PLAYTEST.hold("KeyC");
      PLAYTEST.use();
      S(2.4);
      out.lid = HEIST.lid.to;
      return out;
    });
    say(r.key && r.lid === 1, "the key, and the lid", r);
    await shot("steal", () => (at("The case"), S(0.1)));
    r = await p.evaluate(() => {
      const out = { use: at("The case") };
      PLAYTEST.use();
      S(1.5);
      out.has = gearHas("tack");
      out.shut = at("The case");
      PLAYTEST.use();
      S(1);
      out.walk = wayTo([[14.45, -9.3], [14.45, -7.9], [11.1, -7.2], [11.1, -4.8]], "KeyC");
      out.mode = HEIST.mode;
      out.gun = fact("heist.gun");
      out.caught = fact("heist.caught") || 0;
      bodyPlace(17, -3, 0);
      for (let i = 0; i < 60 && HEIST.mode !== "front"; i++) S(1, 20);
      out.miss = HEIST.miss;
      HEIST.miss = 0.5;
      for (let i = 0; i < 20 && !fact("heist.tamo"); i++) S(1, 20);
      out.tamo = fact("heist.tamo");
      out.now = [HEIST.mode, HEIST.t, HEIST.miss, HEIST.stay, HEIST.next];
      return out;
    });
    say(r.has === 1 && r.gun === "stolen" && !r.caught && r.walk, "taken and out, nobody saw", r);
    say(r.tamo === "missing" && r.miss > 100, "later he finds the case empty", r);
  }
  if (only.includes("crawl")) {
    r = await p.evaluate(() => {
      // the crawl way, with a wrench; and loud feet bring him
      fresh("hauler", 2);
      const out = {};
      bodyPlace(7.75, -4.9, -1.57, 0);
      S(0.3);
      out.vent = at("A loose plate");
      PLAYTEST.use();
      S(2);
      out.walk = wayTo([[7.75, -12.6], [11.6, -12.6]], "KeyC");
      out.zone = heistZone();
      HEIST.next = 0;
      HEIST.t = 99;
      out.corner = wayTo([[11.8, -12.95], [13.25, -12.72], [14.17, -12.92], [14.2, -13.5], [14.5, -13.75]], "KeyC");
      PLAYTEST.hold("KeyC");
      for (let i = 0; i < 130 && HEIST.mode !== "kettle"; i++) S(0.2);
      S(3);
      out.hid = [HEIST.mode, +HEIST.seen.toFixed(2)];
      return out;
    });
    say(r.walk && r.zone === "back" && r.hid[0] === "kettle" && r.hid[1] < 0.3, "through the crawl way, hidden in the corner while he drinks", r);
    r = await p.evaluate(() => {
      fresh("choir", 2);
      heistBack(30, "x");
      for (let i = 0; i < 130 && HEIST.mode !== "kettle"; i++) S(0.2);
      const modes = [];
      bodyPlace(14.45, -8.2, -1.57, 0);
      wayTo([[14.4, -9.5], [13.2, -9.6]], "");
      modes.push(HEIST.mode);
      S(1);
      modes.push(HEIST.mode);
      return modes;
    });
    say(r.includes("look") || r.includes("shout"), "loud feet on the loose plate bring him out", r);
  }
  if (only.includes("caught")) {
    r = await p.evaluate(() => {
      fresh("hauler", 7);
      const out = {};
      bodyPlace(14.45, -8.1, -1.57, 0);
      wayTo([[14.45, -9.3], [13.6, -9.6]], "");
      S(1);
      out.warned = [HEIST.warned, HEIST.mode, fact("heist.caught")];
      S(5.5);
      out.mode = HEIST.mode;
      return out;
    });
    say(r.warned[0] === 1 && r.mode === "shout", "warned once, then he shouts", r);
    await p.evaluate(() => {
      fresh("hauler", 7);
      HEIST.lid.to = 1;
      heistTake();
      bodyPlace(14.3, -8.9, Math.PI * 0.95, 0);
      S(2.2);
    });
    await shot("caught", () => (S(0.6), PLAYTEST.look(...HEIST.p.head()), S(0.1)));
    r = await p.evaluate(() => {
      const out = { mode: HEIST.mode, gate: heistMover("shopgate").want };
      out.pick = pickT("Take it back. And six");
      S(6);
      for (let i = 0; i < 20 && TALK.on; i++) S(0.5);
      out.after = [QUEST.cells, gearHas("tack"), fact("heist.gun"), heistMover("shopgate").want, HEIST.mode];
      return out;
    });
    say(r.mode === "shout" && r.gate === 0 && !r.pick && r.after[0] === 1 && !r.after[1] && r.after[3] === 1, "caught with it: gate down; given back and paid: gate up", r);
  }
  if (only.includes("force")) {
    r = await p.evaluate(() => {
      const out = {};
      fresh("hauler", 6);
      gearGive("wrench");
      gearShow("wrench");
      S(0.8);
      gearPocket(true);
      gearShow("wrench");
      S(0.6);
      heistThreat();
      S(1);
      out.yield = HEIST.mode;
      S(24);
      out.held = [HEIST.mode, HEIST.lies];
      gearPocket(true);
      S(0.8);
      out.use = at("The Tack");
      PLAYTEST.use();
      S(1.5);
      out.gun = [fact("heist.gun"), gearHas("tack"), fact("heist.tamo")];
      return out;
    });
    say(r.gun[0] === "force" && r.gun[1] === 1, "with a wrench in your hand he hands it over", r);
  }
  if (only.includes("fight")) {
    r = await p.evaluate(() => {
      const out = {};
      fresh("choir", 6);
      heistThreat();
      out.mode = HEIST.mode;
      bodyPlace(12.6, -7.4, -0.6, 0);
      let hits = 0;
      for (let i = 0; i < 900 && HEIST.mode === "fight"; i++) {
        const q = HEIST.p,
          d = len2(BODY.x - q.x, BODY.z - q.z);
        PLAYTEST.look(q.pos[0], 1.4, q.pos[2]);
        if (HEIST.stage === "back" && d < 1.6) (PLAYTEST.hold("KeyS"), S(0.1));
        else if (HEIST.stage === "open") {
          PLAYTEST.hold(d > 0.9 ? "KeyW" : "");
          S(0.1);
          if (d < 1.4 && USE && USE.go && val(USE.say) === "Hit him" && !ACT) (PLAYTEST.use(), hits++, S(0.3));
        } else (PLAYTEST.hold(""), S(0.1));
      }
      PLAYTEST.hold("");
      out.end = [HEIST.mode, HEIST.hp, HEIST.his, hits, fact("heist.tamo"), fact("heist.key")];
      fresh("choir", 6);
      heistThreat();
      bodyPlace(12.6, -7.4, -0.6, 0);
      S(20);
      out.lost = [fact("shop.tamo.barred"), QUEST.cells, +BODY.x.toFixed(1)];
      return out;
    });
    say(r.mode === "fight" && r.end[0] === "beaten" && r.end[5], "bare hands: he fights; step back, then strike, wins", r);
    say(r.lost[0] === true && r.lost[1] === 3, "standing still loses: on the plaza, half your cells gone", r.lost);
    // beaten in the worst places (in the opening of his counter, by it, behind it): can you still walk in and take the gun?
    for (const [name, x, z, yx, yz, yaw] of [["in the opening", 14.45, -8.6, 14.45, -7.7, -1.57], ["just before it", 14.45, -8.1, 14.3, -7.3, -1.57], ["just behind it", 14.45, -9.2, 14.45, -8.3, -1.57], ["in it, you inside", 14.45, -8.6, 14.4, -9.5, 1.57]]) {
      r = await p.evaluate(([x, z, yx, yz, yaw]) => {
        fresh("choir", 6);
        heistThreat();
        const q = HEIST.p;
        Object.assign(q, { path: null, x, z, ox: 0, oz: 0 });
        bodyPlace(yx, yz, yaw, 0);
        S(0.1);
        Object.assign(HEIST, { his: 1, stage: "open", blow: 0, way: [] });
        heistHit();
        S(0.4);
        const down = HEIST.mode;
        S(1.5);
        const way = wayTo([[14.45, -7.6], [14.45, -9.4], [12.8, -9.95]], 25),
          got = [];
        for (let i = 0; i < 4 && !gearHas("tack"); i++) {
          PLAYTEST.look(GUNCASE.x, GUNCASE.y + 0.1, GUNCASE.z);
          S(0.2);
          got.push(USE && val(USE.say));
          PLAYTEST.use();
          S(1.5);
        }
        const out = wayTo([[14.45, -9.4], [14.45, -7.6], [11.1, -7.2]], 25);
        S(3);
        return { down, way, gun: gearHas("tack"), out, got, you: [BODY.x, BODY.z], him: [q.pos[0], q.pos[2], q.sitting, q.over] };
      }, [x, z, yx, yz, yaw]);
      say(r.down === "beaten" && r.way && r.gun && r.out, `beaten ${name}: you get by him, take the gun and walk out`, r);
    }
  }
  if (only.includes("phone")) {
    await open(844, 390, true);
    await p.evaluate(() => {
      PLAYWITH.now = "touch";
      $("thumbs").hidden = false;
      fresh("tinker", 9, ["story.knows.secret"]);
      for (const id of ["ring", "wrench", "tonic", "tin", "bandage"]) gearGive(id, 1, { quiet: true });
      tradeOpen("tamo", { want: "tack" });
      S(0.6);
    });
    await shot("phone", () => (tradePut(TRADE.mine.find(m => m.thing === "ring")), (TRADE.on.cells = 5), tradeDraw()));
    r = await p.evaluate(() => {
      const small = [...document.querySelectorAll("#trade button")].filter(b => b.offsetWidth && (b.offsetHeight < 40 || b.offsetWidth < 40)).map(b => b.textContent),
        out = [...document.querySelectorAll("#trade > *")].filter(b => b.getBoundingClientRect().bottom > innerHeight + 1 || b.getBoundingClientRect().right > innerWidth + 1).map(b => b.className);
      return { small, out };
    });
    say(!r.small.length && !r.out.length, "thumbs: all big enough, nothing off the screen", r);
  }
  console.log(bad ? bad + " faults" : "all well");
  await b.close();
})();
