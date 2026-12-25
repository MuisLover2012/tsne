// The big ship, played by three bots: node drift-next/tools/boarding.js [--only sneak,talk,fight,save,time] [--pics DIR] (NODE_PATH=$(npm root -g))
// sneak: crawlway, gallery, loft, listen, down to him, out while the child holds the gate · talk: coat, bowl, a deal, a silent hall ·
// fight: through the red door, the shot nobody wants, Ren in three parts · save: out and in again · time: ms a frame of our own work
require("./fast.js");
const { chromium } = require("playwright");
const args = process.argv.slice(2),
  take = k => (args.includes(k) ? args[args.indexOf(k) + 1] : null),
  pics = take("--pics"),
  only = (take("--only") || "sneak,talk,fight,save,time").split(","),
  size = (take("--size") || "960x540").split("x").map(Number),
  root = take("--root") || require("path").resolve(__dirname, ".."),
  bad = [],
  tell = (ok, words) => (ok || bad.push(words), console.log(`${ok ? "ok  " : "FAIL"} ${words}`));
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const open = async (blind = true) => {
    const p = await b.newPage({ viewport: { width: size[0], height: size[1] } });
    p.on("pageerror", e => tell(false, "error: " + e.message + (e.stack || "").split("\n")[1]));
    p.on("console", m => m.type() === "error" && tell(false, m.text().slice(0, 400)));
    await p.addInitScript(() => ((window.requestAnimationFrame = () => 0), localStorage.clear()));
    if (process.argv.includes("--loud")) p.on("console", m => m.text().startsWith("bot") && console.log(new Date().toISOString().slice(14, 19), m.text())); // where the bot is
    await p.goto("file://" + root + "/index.html");
    await p.exposeFunction("save", (n, d) => pics && require("fs").writeFileSync(`${pics}/${n}.png`, Buffer.from(d.split(",")[1], "base64")));
    await p.evaluate(blind => {
      // a bot that takes no pictures sends nothing to the card: its steps run in one go, and all that would pile up there
      if (blind) for (const k of ["bufferData", "bufferSubData", "drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced", "texSubImage2D", "texSubImage3D", "clear"]) gl[k] = () => {};
      window.T = {
        log: [], frame: [],
        start: facts => { bigForget(); factSet("arrive.seen", true); /* (the filmed first look into the deck: tools/grand-arrive.js) */ for (const k in facts || {}) factSet(k, facts[k]); playPart("bigship"); PLAYING = true; HUD.menu = null; T.st(3); for (let i = 0; i < 900 && !BIG.made; i++) T.st(1 / 30); },
        st: secs => { for (let i = 0; i < secs * 30; i++) { time += 1 / 30; const t = performance.now(); tick(1 / 30); T.frame.push(performance.now() - t); if (T.god) FIGHT.hp = 5; T.eyes(); if (T.again && FIGHT.down > 0.5) (T.again++, (FIGHT.down = 0), bigAgain()); } },
        // who woke, and where you were
        eyes: () => { for (const f of BIG.foes || []) if (f.awake && !f.seenBot) { f.seenBot = true; console.log(`bot ${f.post.id} woke at ${f.p.x.toFixed(1)},${f.p.z.toFixed(1)} (${f.state}, sees ${!!f.see}): you ${BODY.x.toFixed(1)},${BODY.y.toFixed(1)},${BODY.z.toFixed(1)} low ${BODY.low.toFixed(1)} doors ${Object.keys(PLACE.doors).filter(k => PLACE.doors[k].open > 0.1)}`); } },
        // walk there on your own feet; every door on the way is opened by hand
        go: async (pts, o = {}) => {
          for (const [x, z] of pts) {
            await T.rest();
            let n = 0;
            console.log(`bot ${BODY.x.toFixed(1)},${BODY.y.toFixed(1)},${BODY.z.toFixed(1)} -> ${x},${z} shots ${FOES.shots.length} people ${PEOPLE.length} movers ${PLACE.movers.length} ${(performance.memory.usedJSHeapSize / 1e6) | 0} MB`);
            while (Math.hypot(x - BODY.x, z - BODY.z) > 0.3 && n++ < 500) {
              const t = turnTo(BODY.yaw, Math.atan2(z - BODY.z, x - BODY.x));
              BODY.yaw += clamp(t * 6, -4, 4) / 30;
              BODY.pitch = 0;
              KEYS.KeyW = Math.abs(t) < 0.9;
              KEYS.ShiftLeft = !!o.run;
              KEYS.KeyC = !!o.low;
              for (const k in PLACE.doors) { const d = PLACE.doors[k]; if (!d.want && !d.locked && k !== "gate" && k !== "spine" && k !== "hold" && Math.hypot(d.at[0] - BODY.x, d.at[2] - BODY.z) < 1.4 && !(BIG.jam && k === "gate")) doorSet(d, true); }
              if (o.shoot) o.shoot();
              T.st(1 / 30);
              if (FIGHT.down && o.stop) break;
            }
            KEYS.KeyW = KEYS.ShiftLeft = false;
            if (n >= 500) { KEYS.KeyC = false; return T.log.push(`stuck at ${BODY.x.toFixed(2)},${BODY.y.toFixed(2)},${BODY.z.toFixed(2)} on the way to ${x},${z}`), false; }
          }
          KEYS.KeyC = !!o.keep;
          return true;
        },
        rest: () => new Promise(r => setTimeout(r, 5)), // (else all it did piles up in memory)
        until: async (f, secs) => { for (let i = 0; i < secs * 30 && !f(); i++) { T.st(1 / 30); if (i % 90 === 0) await T.rest(); } return f() || (T.log.push("waited in vain: " + f), false); },
        // the use whose words begin with this, from where you stand
        use: (words, near = 3.2) => {
          const second = u => u.say2 && (val(u.say2) || "").startsWith(words), u = PLACE.uses.find(u => ((val(u.say) || "").startsWith(words) || second(u)) && Math.hypot(val(u.at)[0] - BODY.x, val(u.at)[2] - BODY.z) < near);
          if (!u) return T.log.push("no use: " + words), false;
          PLAYTEST.look(...val(u.at));
          const seen = USE === u || USE_CAM === null;
          second(u) ? u.go2() : u.go();
          for (let i = 0; i < 300 && BIG.busy; i++) T.st(1 / 30);
          return true;
        },
        // answer a talk by the beginnings of the choices
        talk: words => {
          for (const w of words) {
            for (let i = 0; i < 12 && TALK.on && !TALK.ready; i++) (talkNext(), T.st(0.1));
            const i = TALK.on ? TALK.opts.findIndex(o => o[0].startsWith(w)) : -1;
            if (i < 0) { T.log.push(`no choice "${w}" in ${TALK.on ? TALK.id + ": " + (TALK.opts || []).map(o => o[0]).join(" | ") : "no talk"}`); return false; }
            HUD.sel = i;
            talkPick(i);
          }
          for (let i = 0; i < 12 && TALK.on && !TALK.ready; i++) (talkNext(), T.st(0.1));
          return true;
        },
        // the long hall back to your ship, as a player runs it: slide under what falls, haul up what has shut you out
        home: async () => {
          let n = 0, slides = 0, hauls = 0;
          while (BODY.x > 10.4 && n++ < 1800 && !FIGHT.down) {
            const c = PLACE.L.cuts[BIG.run ? BIG.run.next : -1], d = c ? BODY.x - c.x : 99, low = d < 2.6 && d > -0.9 && c.k > 0.25;
            BODY.yaw += clamp(turnTo(BODY.yaw, Math.atan2(49.9 - BODY.z, -4)) * 6, -4, 4) / 30;
            KEYS.KeyW = KEYS.ShiftLeft = true;
            if (low && !KEYS.KeyC) (slides++, moveSlide());
            KEYS.KeyC = low;
            if (c && d < 1.4 && d > 0 && c.k > 0.7 && !c.wait) (T.use("Haul the plate up"), hauls++);
            T.st(1 / 30);
            if (n % 60 === 0) await T.rest();
          }
          KEYS.KeyW = KEYS.ShiftLeft = KEYS.KeyC = false;
          return { secs: +(n / 30).toFixed(1), slides, hauls, marks: FIGHT.hp };
        },
        // the bar, your lock, the helm, along her side, until it is quiet
        away: async () => {
          await T.go([[6.4, 47.5]]);
          if (!PLACE.doors.spine.want) (T.use("Lift the bar"), T.st(1.4));
          await T.go([[3.6, 47.5], [-1.9, 46.8]]);
          await T.go([[-1.95, 44.4]]), T.use("Shut the lock");
          for (let i = 0; i < 900 && PLACE.id !== "bigaway"; i++) (T.st(0.1), i % 9 || (await T.rest()));
          if (PLACE.id !== "bigaway") return T.log.push("your ship never came"), null;
          T.st(2), handsPlace(bodyCam(1)), helmSit(true);
          let up = 0;
          for (let i = 0; i < 1600 && !AWAY.over; i++) {
            const S = SPACE.ship.at, b = AWAY_BOOMS.find(b => b[0] > S[0] - 5 && b[0] < S[0] + 130 && b[3] > S[2] - 6);
            up = AWAY.st !== "fly" ? 0 : b ? (S[1] > (b[1] + b[2]) / 2 ? 1 : -1) : Math.sin(AWAY.t * 1.3) > 0 ? 1 : -1;
            KEYS.KeyE = KEYS.KeyW = up > 0, KEYS.KeyQ = KEYS.KeyS = up < 0, KEYS.KeyD = AWAY.st === "go";
            T.st(0.1), i % 9 || (await T.rest());
          }
          for (const k of ["KeyE", "KeyW", "KeyQ", "KeyS", "KeyD"]) KEYS[k] = false;
          return { hits: AWAY.hits, secs: Math.round(AWAY.t), place: PLACE.id, helm: HELM.on, v: Math.round(AWAY.v), card: HUD.menu === "end" };
        },
        shot: async (n, x, y, z) => { if (x !== undefined) PLAYTEST.look(x, y, z); await save(n, PLAYTEST.draw()); },
        facts: () => Object.fromEntries(Object.entries(LEDGER.facts).filter(([k]) => k.startsWith("big."))),
      };
    }, blind);
    return p;
  };
  const report = (o, name) => (o.log.forEach(l => tell(false, `${name}: ${l}`)), console.log("     " + JSON.stringify(o.facts)));
  // any piece of play: --try FILE (its text runs in the page, with T), pictures with --pics
  if (take("--try")) {
    const p = await open(!pics);
    console.log(JSON.stringify(await p.evaluate(new Function("return (async () => {" + require("fs").readFileSync(take("--try"), "utf8") + "})()"))));
    await b.close();
    process.exit(0);
  }
  if (only.includes("sneak")) {
    const p = await open(), o = await p.evaluate(async () => {
      T.start();
      const out = {};
      out.door = PLACE.doors.mine.open > 0.9;
      // the coat and the child, so that the gate is held; then round by the top
      await T.go([[-1.95, 47], [2.6, 47.2], [3, 44.6], [2.6, 42.4]], { low: true, keep: true });
      const w1 = bigFoe("w1").p, w2 = bigFoe("w2").p;
      await T.until(() => w1.z > 32 && Math.abs(w1.x - 3) < 0.6, 40), await T.until(() => w1.z < 31, 40); // (he turns his back and walks off: after him)
      await T.go([[2.6, 28.6]], { low: true, keep: true }), await T.until(() => w1.x > 4.8, 40);
      await T.go([[2.8, 25.4], [4, 23], [4, 20.4], [4.4, 17]], { low: true }), await T.go([[8, 16.6], [14.6, 17.6]]);
      out.awake = bigAwake();
      T.use("Put on the patched coat");
      await T.go([[14.6, 16], [17.6, 15.6], [24, 14.8], [30.8, 13]]);
      out.stare = BIG.stare;
      T.use("Talk", 2.8), T.talk(["Is there a way to the red room", "What would you like", "When there's a next time"]), T.st(1);
      out.kid = BIG.kid;
      await T.go([[24, 14.8], [17.6, 15.6], [14.6, 16], [12.6, 15.4], [12.7, 13.4], [14.5, 13.3], [14.5, 8.6], [14.5, 5.6], [16.6, 5.6], [16.8, 1.2], [40.9, 1.1], [41, 20.3], [41, 32.5]]);
      await T.go([[43, 32.5], [46.4, 32.5], [48.6, 32.4]], { low: true, keep: true });
      out.y = BODY.y;
      await T.until(() => BIG.vada === "out" || bigAwake(), 130);
      if (BIG.vada === "walk") { const v = bigWho("vada"); T.log.push("Vada stands at " + v.pos.map(n => n.toFixed(2)) + " bound for " + JSON.stringify(v.path) + " " + v.id + " in " + PEOPLE.includes(v)); }
      out.heard = BIG.heard, out.vada = BIG.vada;
      await T.go([[48.8, 32.4]], { low: true });
      T.use("Lift the grating"), await T.go([[50, 32]]), T.st(1);
      out.down = BODY.y;
      out.hp = FIGHT.hp;
      await T.go([[50.6, 32.4]]);
      T.use("Talk"), T.talk(["Come. She'll be back"]), T.st(3);
      const r1 = bigFoe("r1").p, r3 = bigFoe("r3").p;
      let there = 9;
      await T.until(() => ((there = r3.x < 54.2 ? 0 : there + 1 / 30), there > 0.3 && there < 6 && r1.z < 33 && Math.abs(r1.x - 45) < 1), 200); // (the doorman has just gone to his corner, the other is up north)
      out.man = BIG.man;
      doorSet(PLACE.doors.hold, true);
      await T.go([[50.5, 35], [50.5, 37], [50, 42], [50, 43.8]], { low: true, keep: true });
      T.use("Turn the wheel"), T.st(1.4), await T.go([[50, 45.8], [48, 48.6]], { low: true }), await T.go([[45, 49.9]]);
      T.st(2);
      await T.until(() => BIG.fight || (BIG.hlast && !STAGE.on), 20), await T.go([[50.4, 48], [46, 49.9]]), await T.until(() => BIG.fight, 5), (out.fight = BIG.fight);
      out.home = await T.home();
      out.mate = Math.hypot(bigWho("man").pos[0] - BODY.x, bigWho("man").pos[2] - BODY.z);
      out.away = await T.away();
      return { ...out, over: BIG.over, sum: bigSum(), log: T.log, facts: T.facts() };
    });
    tell(o.door, "sneak: your door opens by itself"), tell(!o.awake, "sneak: past the watch in the ways"), tell(o.stare < 0.3, `sneak: the coat hides you on the deck (${o.stare})`);
    tell(o.kid === "friend", "sneak: the child shows the way"), tell(Math.abs(o.y - 3) < 0.1, `sneak: in the loft (height ${o.y})`), tell(o.heard && o.vada === "out", `sneak: heard them, she went (${o.vada})`);
    tell(o.down < 0.1 && o.hp > 0, `sneak: down through the roof (${o.down}, ${o.hp} marks left)`), tell(o.man === "with", "sneak: he comes"), tell(o.fight === "jam", `sneak: the child held the gate (${o.fight})`);
    tell(o.mate < 6, `sneak: he kept up (${o.mate.toFixed(1)} m)`), tell(o.home.secs < 40 && o.facts["big.hall"] === "ran", "sneak: the hall, run " + JSON.stringify(o.home)), tell(o.over && o.facts["big.end"] === "out" && o.away.card, "sneak: away, two aboard " + JSON.stringify(o.away));
    report(o, "sneak"), console.log("     " + JSON.stringify(o.sum));
    await p.close();
  }
  if (only.includes("talk")) {
    const p = await open(), o = await p.evaluate(async () => {
      T.start({ "with.view": 1 });
      const out = {};
      bodyPlace(17.6, 15.6, 0), T.st(0.4);
      QUEST.cells = 8;
      await T.go([[25, 14.6], [26, 8.6], [27, 6.75]]);
      T.use("Talk", 2.8), T.talk(["Four cells", "Tove says"]), T.st(0.6);
      out.bowl = BIG.bowl;
      await T.go([[26, 8.6], [27, 14], [29.4, 19], [29.4, 24], [24.8, 28], [24.6, 34], [26, 38.4], [33, 39], [36, 38.5], [43.4, 38.5], [50.5, 37.6]]);
      out.awake = bigAwake(), out.alarm = !!BIG.alarm;
      await T.until(() => BIG.vada === "room" && BIG.gather === "over", 170); // (she is at the gathering: 75)
      doorSet(PLACE.doors.hold, true), T.st(1), await T.go([[50.5, 34.8]]), T.st(0.5);
      out.met = BIG.met;
      T.talk(["What is in that case", "What do you people", "Keep the case", "Say the word"]), T.st(4), await T.until(() => !STAGE.on && !BIG.taking, 40), T.st(1); // (the film of the hearth: you stand in the hall after it)
      out.peace = BIG.peace, out.hearth = BIG.hearth > 0;
      await T.go([[35.8, 27.8], [38.4, 28.2], [39.3, 30.4], [39.4, 37.6], [43.4, 38.5], [49.6, 38.6], [50, 43.6], [50, 45.9], [46, 49.9], [30, 49.9], [12, 49.9]]), T.st(2);
      out.away = await T.away();
      return { ...out, over: BIG.over, sum: bigSum(), log: T.log, facts: T.facts() };
    });
    tell(o.bowl, "talk: Oda gives the bowl"), tell(!o.awake && !o.alarm, "talk: nobody stops you with it"), tell(o.met, "talk: Vada speaks to you"), tell(o.peace && o.hearth, "talk: a deal, and the hearth is lit"), tell(o.facts["big.hall"] === "walked" && o.facts["big.ren"] === "asleep", "talk: between two rows of people"), tell(o.over && o.facts["big.end"] === "deal" && o.facts["big.guns"] === "silent", "talk: away with a word " + JSON.stringify(o.away));
    report(o, "talk"), console.log("     " + JSON.stringify(o.sum));
    await p.close();
  }
  if (only.includes("fight")) {
    const p = await open(), o = await p.evaluate(async () => {
      T.start();
      const out = {};
      T.god = true;
      bodyPlace(50.5, 34.8, -Math.PI / 2), T.st(0.6);
      T.talk(["He's coming with me", "Leave my hand"]), T.st(2);
      out.alarm = !!BIG.alarm, out.man = BIG.man;
      const hit = () => { for (const f of FOES.list) if (!f.dead && !f.off && f.kind !== "ren" && Math.hypot(f.p.x - BODY.x, f.p.z - BODY.z) < 9 && f.awake) foeHurt(f, 0.08, [1, 0, 0], [f.p.x, 1.2, f.p.z], false, true); };
      doorSet(PLACE.doors.hold, true);
      await T.go([[50.5, 37], [50, 43.7]], { shoot: hit }), T.use("Turn the wheel"), T.st(1.4), await T.go([[50, 45.9], [50.4, 48]]), await T.until(() => BIG.fight || (BIG.hlast && !STAGE.on), 20), await T.go([[50.4, 48]]), await T.until(() => BIG.fight === "on" && BIG.phase === 0, 40), T.st(1);
      out.phase = BIG.phase, out.most = 0, out.falls = 0;
      T.god = false, T.again = 1; // (it gets up again when it falls, as you would)
      const f = bigFoe("ren");
      out.sees = f.awake;
      for (let k = 0; k < 3; k++) {
        let n = 0;
        while (BIG.phase === k && BIG.fight === "on" && !BIG.move && n++ < 30 * 70) {
          // a plain bot: it walks round her sideways, dodges what is close, and hits her while she is open
          const a = Math.atan2(f.p.z - BODY.z, f.p.x - BODY.x), d = Math.hypot(f.p.x - BODY.x, f.p.z - BODY.z);
          BODY.yaw = a;
          KEYS.KeyD = Math.floor(n / 45) % 2 === 0, KEYS.KeyA = !KEYS.KeyD, KEYS.KeyS = d < 4, KEYS.KeyW = d > 8;
          if (dangerSoon(0.35, 0.22) && BODY.ground) fightKey("KeyQ");
          if (n % 13 === 0 && f.state !== "stagger") foeHurt(f, 1, [Math.cos(a), 0, Math.sin(a)], [f.p.x, 1.2, f.p.z], false);
          T.st(1 / 30);
          out.most = Math.max(out.most, FOES.shots.filter(s => s.on).length);
        }
        for (const q of ["KeyA", "KeyD", "KeyS", "KeyW"]) KEYS[q] = false;
        out["part" + k] = { secs: n / 30, hits: FIGHT.stats.hits };
        // on to the next part: out of the steam; past the window (nobody takes her hand here); the dark
        if (k < 2) (await T.until(() => BIG.move > 1, 26), BIG.phase === k && (await T.go([[[54, 49.9], [62, 49.9]], [[74, 49.9], [82, 49.9]]][k], { run: true })), T.st(3), (out["next" + k] = BIG.phase));
        console.log(`bot part ${k}: now ${BIG.phase}, move ${BIG.move}, falls ${T.again - 1}, you ${BODY.x.toFixed(1)},${BODY.z.toFixed(1)}, Ren ${f.p.x.toFixed(1)},${f.p.z.toFixed(1)} ${f.state} hp ${f.hp}, plates ${PLACE.L.cuts.map(c => c.k.toFixed(1))}`);
        if (BIG.phase === k && k < 2 && (out.more = (out.more || 0) + 1) < 5) k--; // (it fell on the way: that part again)
      }
      out.falls = T.again - 1;
      T.st(0.5);
      await T.go([[f.p.x + (f.p.x > 88 ? -2 : 2), f.p.z]]), await T.until(() => BIG.kneelT > 0.5, 6), T.use("Speak to her", 4), T.st(0.6), T.talk(["Get up"]);
      for (let i = 0; i < 40 && TALK.on; i++) (talkNext(), T.st(0.2));
      await T.until(() => BIG.run, 14), (out.fight = BIG.fight), (out.ren = fact("big.ren"));
      out.home = await T.home(), (out.away = await T.away());
      return { ...out, over: BIG.over, sum: bigSum(), log: T.log, facts: T.facts() };
    });
    tell(o.alarm && o.man === "with", "fight: she calls, he comes"), tell(o.phase === 0 && o.sees, "fight: Ren stands in the hall"), tell(o.next0 === 1 && o.next1 === 2, `fight: three parts (${o.next0}, ${o.next1})`);
    tell(o.fight === "over", `fight: Ren is beaten; ${o.falls} falls, most shots at once ${o.most}, ${JSON.stringify([o.part0, o.part1, o.part2])}`), tell(o.ren === "spared" && o.home && o.home.secs < 45, "fight: she gets up, and holds the wheel " + JSON.stringify(o.home)), tell(o.over && o.facts["big.guns"] === "held", "fight: the guns are told to stop " + JSON.stringify(o.away));
    report(o, "fight");
    // fall in the first part, and fall again while she goes on to the second: each time she stands there again, and can be beaten
    const again = await p.evaluate(async () => {
      T.log = [], T.start(), T.again = 0;
      bodyPlace(50.5, 34.8, -Math.PI / 2), T.st(0.6), T.talk(["He's coming with me", "Leave my hand"]), T.st(2), doorSet(PLACE.doors.hold, true);
      T.god = true, await T.go([[50.5, 37], [50, 43.7]]), T.use("Turn the wheel"), T.st(1.4), await T.go([[50, 45.9], [50.4, 48]]), await T.until(() => BIG.fight || (BIG.hlast && !STAGE.on), 20), await T.go([[50.4, 48]]), await T.until(() => BIG.fight === "on" && BIG.phase === 0, 40), T.st(1), T.god = false;
      const f = bigFoe("ren"), out = [], see = w => out.push([w, BIG.fight, BIG.phase, +(BIG.move || 0).toFixed(1), Math.round(f.hp), f.state, f.dead, f.off]);
      see("start"), foeHurt(f, 4, [1, 0, 0], [f.p.x, 1.2, f.p.z], false), T.st(0.1), see("hit"), FIGHT.down = 0.6, T.st(1), (FIGHT.down = 0), bigAgain(), T.st(3), see("again");
      for (let i = 0; i < 12 && !BIG.move; i++) foeHurt(f, 1, [1, 0, 0], [f.p.x, 1.2, f.p.z], false), T.st(0.3), (FIGHT.hp = 5);
      see("part done"), T.st(0.6), (FIGHT.down = 0.6), T.st(0.6), (FIGHT.down = 0), bigAgain(), T.st(3), see("again on the way");
      for (let i = 0; i < 16 && !BIG.move; i++) foeHurt(f, 1, [1, 0, 0], [f.p.x, 1.2, f.p.z], false), T.st(0.3), (FIGHT.hp = 5);
      return see("part done twice"), out;
    });
    tell(again[5][3] > 0, "fight: fall, fall again on the way, and go on " + JSON.stringify(again));
    const q = await p.evaluate(async () => { T.log = []; T.start(); bodyPlace(50.5, 34.8, -Math.PI / 2); T.st(0.6); T.talk(["He's coming with me", "Shoot"]); T.st(9); return { man: BIG.man, alarm: BIG.alarm > 0, log: T.log, facts: T.facts() }; });
    tell(q.man === "dead" && q.alarm, "fight: the shot he stands in"), report(q, "shot");
    // every way it can end with Ren, from the start of the part where it is decided; then the hall and the flight
    for (const how of ["saved", "watched", "shot", "beaten", "dead"]) {
      const e = await p.evaluate(async how => {
        T.log = [], (T.again = 0), T.start(), (T.god = true), (BIG.vada = "out"), (BIG.hlast = true), (BIG.man = "with"), bigFact("man", "with"), bigPut(bigWho("man"), 71, 48, 3.14), mateStart(bigWho("man"));
        const f = bigFoe("ren"), out = { how }, hit = () => foeHurt(f, 0.8, [1, 0, 0], [f.p.x, 1.2, f.p.z], false), late = how === "beaten" || how === "dead"; // prettier-ignore
        BIG.fight = "on", (BIG.met2 = BIG.jam = true), (BIG.phase = late ? 2 : 1), bodyPlace(...REN_AT[BIG.phase].you, 3.14), foeBack(f, ...REN_AT[BIG.phase].ren, 0), (f.hp = late ? 9 : 18), renPhase(BIG.phase), T.st(1);
        for (let i = 0; i < 90 && !BIG.win && !BIG.pane && BIG.fight === "on"; i++) hit(), T.st(0.2);
        if (!late) {
          await T.until(() => BIG.win > 1.6, 9);
          if (how === "saved") { bodyPlace(69.1, 51.7, 1.57), handsPlace(bodyCam(1)), T.st(0.2); for (let i = 0; i < 160 && !BIG.save; i++) (PLAYTEST.look(...runHand(f)), (KEYS.KeyE = i % 80 > 2), T.st(1 / 30)); (KEYS.KeyE = false), await T.until(() => BIG.save > 1.7, 4), T.use("Answer her", 4), T.st(0.5), T.talk(["You had a hand"]); for (let i = 0; i < 40 && TALK.on; i++) (talkNext(), T.st(0.2)); } // prettier-ignore
          if (how === "shot") T.st(0.4), hit();
          if (how === "watched") return await T.until(() => BIG.watched, 24), await T.go([[74, 49.9], [83, 49.9]], { run: true }), T.st(2), { ...out, on: BIG.phase === 2, log: T.log, facts: T.facts() }; // prettier-ignore
        } else {
          await T.until(() => BIG.fight === "last", 9), T.st(0.4), await T.until(() => BIG.kneelT > 1, 8); if (how === "dead") hit(), T.st(0.3); else T.use("Speak to her", 6), T.st(0.6), T.talk(["Stay down"]);
          for (let i = 0; i < 40 && TALK.on; i++) (talkNext(), T.st(0.2));
          if (how === "beaten") bodyPlace(89.4, 46.8, -1.57), T.st(0.3), T.use("Turn the wheel");
        }
        await T.until(() => BIG.run, 16);
        out.home = await T.home(), (out.away = await T.away());
        return { ...out, over: BIG.over, sum: bigSum(), log: T.log, facts: T.facts() };
      }, how);
      const ren = { saved: "saved", shot: "dead", beaten: "beaten", dead: "dead" }[how];
      tell(how === "watched" ? e.on : e.over && e.facts["big.ren"] === ren && e.facts["big.guns"] === (how === "saved" ? "held" : "fired"), `ren, ${how}: ${JSON.stringify([e.home, e.away])}`), report(e, how);
    }
    await p.close();
  }
  if (only.includes("save")) {
    const p = await open(), o = await p.evaluate(async () => {
      T.start(), (QUEST.on = true), (QUEST.step = "big"), factSet("fall.choice", "after");
      await T.go([[-1.95, 47], [2.6, 47.2]]), (BIG.coat = true), (BIG.kid = "friend"), (BIG.vada = "out"), bodyPlace(29.4, 22, 1.57), T.st(1), saveNow();
      BIG.coat = false;
      const ok = saveLoad();
      PLAYING = true, (HUD.menu = null), T.st(2);
      const out = { ok, place: PLACE.id, coat: BIG.coat, kid: BIG.kid, vada: Math.hypot(bigWho("vada").pos[0] - 34.6, bigWho("vada").pos[2] - 36.6), at: [BODY.x, BODY.z], step: QUEST.step, zone: BIG.zone };
      fightHurt(9, null, true), T.st(4), (out.up = !FIGHT.down), (out.back = [BODY.x, BODY.z]);
      return { ...out, log: T.log, facts: T.facts() };
    });
    const far = await p.evaluate(async () => {
      // saved in the middle of the way out: in the shut hall, and at your own helm
      const out = {}, back = () => { const ok = saveLoad(); PLAYING = true, (HUD.menu = null), T.st(2); return ok; };
      T.log = [], T.start(), (QUEST.on = true), (QUEST.step = "big"), factSet("fall.choice", "after"), (BIG.hlast = true), (BIG.man = "with"), bigFact("man", "with"), bigFact("ren", "beaten"), (BIG.fight = "over"), (BIG.jam = true), bodyPlace(60, 49.9, 3.14), T.st(1), saveNow();
      out.a = back(), (out.hall = [PLACE.id, BIG.fight, !!BIG.run, Math.round(BODY.x)]), (out.home = await T.home()), (out.away = await T.away()), (out.step = QUEST.step);
      return out;
    });
    tell(far.a && far.hall[2] && far.away && far.step !== "big", "save: in the shut hall, run on from there " + JSON.stringify(far));
    const helm = await p.evaluate(async () => {
      const out = {};
      TAKEN && (TAKEN.k = "over"), T.start(), (QUEST.on = true), (QUEST.step = "big"), factSet("fall.choice", "after"), bigFact("man", "with"), bigFact("out", "fired"), placeStart("bigaway"), T.st(1), saveNow();
      out.ok = saveLoad(), (PLAYING = true), (HUD.menu = null), T.st(2);
      return { ...out, place: PLACE.id, step: QUEST.step, st: AWAY.st, line: HUD.line, him: !!AWAY.man };
    });
    tell(helm.ok && helm.place === "bigaway" && helm.step === "big" && helm.him, "save: aboard your ship beside her " + JSON.stringify(helm));
    tell(o.ok && o.place === "bigship" && o.coat && o.kid === "friend" && o.vada < 1 && o.step === "big", "save: all is as it was " + JSON.stringify(o)), report(o, "save");
    await p.close();
  }
  // the pictures (only when asked for): --only pics --pics DIR --size 1600x900
  if (only.includes("pics") || only.includes("pics2")) {
    const p = await open(false), o = !only.includes("pics") ? [] : await p.evaluate(async () => { // (pics2: only the second half, from Ren on)
      const at = (x, z, y) => (bodyPlace(x, z, BODY.yaw, y), (BODY.low = 0), T.st(0.7));
      T.start();
      bodyPlace(-1.95, 44.5, 1.57), T.st(0.2), await T.shot("arrive", -1.6, 1.35, 49);
      at(1.4, 48.9), await T.shot("collar", -1.9, 1.3, 45.5);
      at(3, 43.4), await T.shot("ways", 4, 1.5, 30);
      at(11.6, 18.6), await T.shot("cold", 3, 2, 6);
      BIG.coat = true;
      at(25.2, 14.6), T.st(3), await T.shot("deck", 33, 1.9, 8);
      at(35, 16.6), T.st(2), await T.shot("school", 41, 1.6, 12.6);
      at(29.2, 7.9), await T.shot("kitchen", 28.2, 1.4, 5);
      at(27.6, 22.2), T.st(1), await T.shot("shrine", 30, 4.6, 33);
      at(41, 27, 3.05), await T.shot("above", 28, 3, 34);
      (GUN.up = 0), (KEYS.KeyC = true), at(48.4, 32.4, 3.05), await T.go([[49.9, 32.9]], { low: true, keep: true }), T.st(3), await T.shot("listen", 50.5, 0.7, 31.9), (KEYS.KeyC = false);
      BIG.vada = "room", (BIG.met = false);
      at(52.4, 33.9), T.st(1.2), await T.shot("him", 50.1, 1.2, 31.4);
      TALK.on && talkShut();
      at(44, 41.6), await T.shot("ring", 52, 1.4, 36);
      return T.log;
    });
    o.forEach(l => tell(false, l));
    // Ren, the hall, the way out, the flight (js/76-bigrun.js)
    const q = await p.evaluate(async () => {
      const f = () => bigFoe("ren"), aim = () => ((BODY.yaw = Math.atan2(f().p.z - BODY.z, f().p.x - BODY.x)), (BODY.pitch = -0.04)), hit = () => foeHurt(f(), 0.7, [1, 0, 0], [f().p.x, 1.2, f().p.z], false); // prettier-ignore
      const come = () => { T.start(), (T.god = true), (BIG.vada = "out"), (BIG.gather = "over"), (BIG.hlast = true), (BIG.man = "with"), bigFact("man", "with"), bigPut(bigWho("man"), 51, 46, 1.57), mateStart(bigWho("man")), doorSet(PLACE.doors.gate, true); }; // prettier-ignore
      come(), bodyPlace(50.4, 48, 2.6), T.st(2.4), await T.shot("ren-1-comes"), T.st(2.1), await T.shot("ren-2-bar"), T.st(3), await T.shot("ren-3-face");
      for (let i = 0; i < 99 && !BIG.move; i++) hit(), T.st(0.15);
      T.st(1.9), aim(), await T.shot("ren-4-steam"), await T.go([[56, 49.4], [62.4, 49.8]], { run: true }), T.st(0.5);
      for (let i = 0; i < 99 && !BIG.win && !BIG.pane; i++) hit(), T.st(0.15);
      await T.until(() => BIG.win > 0.6, 9), await T.shot("ren-5-window"), bodyPlace(67.2, 51.2, 0.9), T.st(0.5), aim(), await T.shot("ren-6-hand"), await T.until(() => BIG.watched, 24), await T.go([[74, 49.9], [83.4, 49.9]], { run: true }), T.st(1);
      for (let i = 0; i < 99 && !BIG.half; i++) hit(), T.st(0.15);
      T.st(4), aim(), await T.shot("ren-7-dark");
      for (let i = 0; i < 99 && BIG.fight === "on"; i++) hit(), T.st(0.15);
      T.st(0.5), await T.shot("ren-8-bar-falls"), T.st(1.6), aim(), await T.shot("ren-9-knees"), T.st(0.3), T.use("Speak to her", 6), T.st(0.6), T.talk(["Get up"]);
      for (let i = 0; i < 40 && TALK.on; i++) (talkNext(), T.st(0.2));
      T.st(2.2), await T.shot("run-1-shutters"), (BODY.yaw = 3.14), T.st(1.4), await T.shot("run-2-plate");
      come(), (BIG.fight = "jam"), bodyPlace(25, 49.9, 3.14), bigPut(bigWho("man"), 26.4, 48.6, 3.14), mateStart(bigWho("man")), runGo("jam"), (BIG.run.t = 1), (KEYS.KeyW = KEYS.ShiftLeft = true);
      for (let i = 0; i < 99 && BODY.x > 16.6; i++) T.st(0.05);
      (KEYS.KeyW = KEYS.ShiftLeft = false), await T.until(() => BIG.heldOn, 5), T.st(0.6), bodyPlace(15.6, 50.6, -2.6), T.st(0.3), await T.shot("run-3-held", 13.1, 1.1, 49.2);
      T.start(), (BIG.hlast = true), (BIG.gather = "over"), (BIG.pack = "them"), (BIG.man = "with"), bigPeace(), (BIG.hearth = 1), (BIG.wave = 60), bodyPlace(41.4, 49.9, 3.14), T.st(2), await T.shot("walk-1", 25, 1.4, 49.9), bodyPlace(14, 50, 3.3), T.st(2), await T.shot("walk-2-ren", 7.4, 1.4, 49);
      return T.log;
    });
    const w = await p.evaluate(async () => {
      const A = AWAY, upto = async (f, n = 90) => { for (let i = 0; i < n * 10 && !f(); i++) (T.st(0.1), i % 9 || (await T.rest())); }; // prettier-ignore
      T.log = [], bigForget();
      for (const [k, v] of [["man", "with"], ["out", "silent"], ["vada", "word"], ["lit", true]]) bigFact(k, v);
      playPart("bigaway"), (PLAYING = true), (HUD.menu = null), T.st(1), PLAYTEST.draw(), helmSit(), T.st(1.2), (KEYS.KeyD = true), T.st(2.4), (KEYS.KeyD = false), await T.shot("away-1-off");
      await upto(() => A.lit), T.st(4), await T.shot("away-2-windows"), T.st(1), await T.shot("away-3-along"), await upto(() => A.st === "clear"), T.st(1.4), await T.shot("away-4-clear"), await upto(() => A.over), await T.shot("away-6-quiet");
      bigFact("out", "fired"), bigFact("lit", false), playPart("bigaway"), (PLAYING = true), (HUD.menu = null), (HUD.end = false), T.st(1), PLAYTEST.draw(), helmSit(), await upto(() => A.x > 250), await T.shot("away-5-guns");
      return T.log;
    });
    w.forEach(l => tell(false, l));
    q.forEach(l => tell(false, l));
    await p.close();
  }
  if (only.includes("time")) {
    const p = await open(false), o = await p.evaluate(async () => {
      T.start(), (T.frame = []);
      const at = {};
      for (const [n, x, z, yaw] of [["ways", 3, 43, -1.57], ["deck", 17.6, 15.6, -0.1], ["shrine", 29.4, 21.6, 1.57], ["ring", 44, 41, -0.5], ["spine", 57, 49.8, 3.14]]) {
        bodyPlace(x, z, yaw), T.st(0.5);
        const a = [];
        for (let i = 0; i < 20; i++) { const t = performance.now(); time += 1 / 60; tick(1 / 60); const c = bodyCam(1); useLook(c), callSafe("hands", handsPlace, c), selfPlace(c); const m = performance.now(); drawNow(); a.push([m - t, performance.now() - m]); } // prettier-ignore
        const med = k => a.map(q => q[k]).sort((p, q) => p - q)[10].toFixed(1);
        at[n] = { play: med(0), draw: med(1) };
      }
      return { at, boxes: PLACE.rooms.map(r => r.name + " " + r.list.length).join(", "), lamps: PLACE.rooms.reduce((n, r) => n + r.lamps.length, 0), people: PEOPLE.length };
    });
    console.log("     " + JSON.stringify(o));
    await p.close();
  }
  await b.close();
  console.log(bad.length ? `${bad.length} wrong` : "all well");
  process.exit(bad.length ? 1 : 0);
})();
