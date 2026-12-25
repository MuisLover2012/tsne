// The gathering, the deck, the red room and the four ends of the hearth, played by code: node drift-next/tools/grand-hearth.js
//   [--only crowd,over,bare,empty,corro,took,faint,stay,never,failed,save,half,time] [--root DIR] [--pics DIR]  (NODE_PATH=$(npm root -g))
require("./fast.js");
const { chromium } = require("playwright"), fs = require("fs"); // prettier-ignore
const args = process.argv.slice(2), take = k => (args.includes(k) ? args[args.indexOf(k) + 1] : null), root = take("--root") || require("path").resolve(__dirname, ".."), only = take("--only"), pics = take("--pics"); // prettier-ignore
const bad = [], tell = (ok, words) => (ok || bad.push(words), console.log(`${ok ? "ok   " : "WRONG"} ${words}`)); // prettier-ignore
// each way: [name, what must be so, what is done in the page (returns [did it go right, what it was])]
const WAYS = {
  crowd: ["in a borrowed coat, in the middle of them: her lamp is held and given back, nobody shouts, Vada is in the red room again", async () => {
    T.start(), (BIG.coat = true), bodyPlace(29.4, 23.2, 1.57), T.st(1);
    const tide = !!STAGE.grip;
    T.st(12), bodyPlace(30.6, 25.9, -1.2), T.st(0.3);
    const lamp = T.use("Hold her lamp");
    T.talk(["For Joren"]), T.st(4), TALK.on && talkShut();
    let ups = 0;
    for (let i = 0; i < 150 && BIG.gather === "on"; i++) { T.st(1); if (BIG.call && !BIG.call.did && BIG.lamp === "you") ups += T.use("Lift the lamp") ? 1 : 0; }
    const back = T.use("Give her the lamp");
    T.st(1);
    return [tide && lamp && ups === 3 && back && !BIG.alarm && BIG.vada === "room" && fact("big.gather") === "crowd" && fact("big.sang"), { tide, lamp, ups, back, eyes: BIG.eyes, vada: BIG.vada, sang: BIG.sang }];
  }],
  over: ["from the gallery among the pipes: seen to the end, nobody sees you", async () => {
    T.start(), bodyPlace(41, 24, 2.4, 3.05), T.st(160);
    return [fact("big.gather") === "over" && BIG.gather === "over" && !BIG.alarm && BIG.vada === "room", { how: fact("big.gather"), now: BIG.gather, alarm: BIG.alarm, y: BODY.y }];
  }],
  bare: ["without a coat among them: somebody asks, somebody shouts, and they run and leave their lamps burning", async () => {
    T.start(), bodyPlace(29.4, 23.2, 1.57), T.st(11), bodyPlace(30.2, 25.6, 1.2), T.st(24);
    const c = PLACE.L.crowd, left = c.filter(q => q.on && q.lit).length;
    return [!!BIG.alarm && BIG.fled && left > 40 && left < 150 && BIG.vada === "room", { alarm: BIG.alarm, eyes: BIG.eyes, left }];
  }],
  empty: ["later, by force: the hall is empty, the lamps still burn, Ferro stayed", async () => {
    T.start(), bodyPlace(20, 15, 0), T.st(0.5), bigShout(), T.st(2), (T.god = true), bodyPlace(29.4, 23.6, 1.57), T.st(3);
    const c = PLACE.L.crowd, lit = c.filter(q => q.on && q.left && q.lit).length, stand = c.filter(q => q.on && !q.left && !q.down).length;
    return [fact("big.gather") === "empty" && lit > 40 && !stand && !bigWho("ferro").hidden, { how: fact("big.gather"), lit, stand }];
  }],
  corro: ["Corro eats, his brother leaves the red door", async () => {
    T.start(), (BIG.coat = true), (QUEST.cells = 5), bodyPlace(28.9, 7.6, -1.5), T.st(0.5);
    const u = PLACE.uses.filter(q => val(q.say) === "Talk" && (val(q.name) || "") === "In the queue")[0];
    if (!u) return [false, "nobody to talk to"];
    u.go(), T.talk(["Why do you let", "Who keeps", "Three cells"]), T.st(4), TALK.on && talkShut();
    const f = bigFoe("r3");
    (BIG.gather = "over"), T.st(0.2), bodyPlace(f.p.x - 2, f.p.z + 0.6, 0), T.st(1);
    const said = T.use("Tell him: Corro ate", 4);
    T.st(8), bodyPlace(30, 10, 0), T.st(2);
    return [said && f.off && QUEST.cells === 2 && fact("big.corro") === "told" && !BIG.alarm, { said, off: f.off, cells: QUEST.cells, alarm: BIG.alarm }];
  }],
  took: ["a deal in the red room: you do nothing: he carries the case there himself, and it takes", async () => {
    T.start({ "with.view": 1 }), T.red();
    T.talk(["What is in that case", "Keep the case", "Say the word"]);
    const lit = await T.wait(() => fact("big.hearth"), 150);
    await T.wait(() => !BIG.taking, 20), T.st(10);
    return [lit && BIG.hearth > 0 && fact("big.hold") === "him" && BIG.man === "with" && BIG.peace && HEARTH.s > 30 && fact("big.hearth") === "took", { lit, man: BIG.man, at: [BODY.x, BODY.z], s: HEARTH.s }];
  }],
  faint: ["the tinker's way: it takes a little", async () => {
    factSet("from", "tinker"), T.start({ "with.view": 1 }), T.red();
    if (!isFrom("tinker")) return [true, "(no tinker here: passed by bigWake with faint)"];
    T.talk(["Your rods are cracked"]);
    const lit = await T.wait(() => fact("big.hearth"), 150);
    T.st(3);
    return [lit && BIG.faint && HEARTH.s < 15 && HEARTH.s > 10 && fact("big.hearth") === "faint", { lit, s: HEARTH.s }];
  }],
  stay: ["he stays, and lights it: you go alone, by the gate", async () => {
    T.start({ "with.view": 1 }), T.red();
    T.talk(["What is in that case", "Then he stays", "Tell them yourself"]);
    const lit = await T.wait(() => fact("big.hearth"), 150), m = bigWho("man");
    await T.wait(() => !BIG.taking, 20);
    return [lit && BIG.man === "stays" && BIG.peace && m.base > 0.7 && len2(m.pos[0] - 30, m.pos[2] - 32.6) < 3.2, { lit, man: BIG.man, base: m.base }];
  }],
  never: ["you take the case: they put their lamps out, one after another", async () => {
    T.start(), Object.assign(BIG, { gather: "over", vada: "out", pack: "you", alone: true, met: true }), bodyPlace(50, 40, 1.57), T.st(0.5);
    const x = BODY.x, z = BODY.z;
    await T.wait(() => BIG.hdone, 60);
    T.st(1);
    return [BIG.hdone && fact("big.sleeve") === "let" && !STAGE.grip && len2(BODY.x - x, BODY.z - z) < 1.5 && PLACE.L.crowd.every(c => !c.lit) && fact("big.hearth") === "never", { sleeve: fact("big.sleeve"), moved: len2(BODY.x - x, BODY.z - z), lit: PLACE.L.crowd.filter(c => c.lit).length, x: BODY.x }];
  }],
  failed: ["you take him by force: they try without his word, it burns for four breaths and dies", async () => {
    T.start(), T.red(), (T.god = true), T.talk(["He's coming with me", "Leave my hand"]), T.st(3), bodyPlace(50, 40, 1.57), T.st(3);
    // (saved while it burns: it is over when you come back)
    await T.wait(() => BIG.gold, 40), T.st(1);
    const gold = PLACE.L.r1.on;
    await T.wait(() => BIG.hdone, 60);
    T.st(4);
    return [gold > 2 && PLACE.L.r2.on < 1 && !BIG.sleeved && !STAGE.grip && HEARTH.s === 0 && !BIG.hearth && BIG.man === "with" && fact("big.hearth") === "failed", { gold, after: PLACE.L.r2.on, s: HEARTH.s, man: BIG.man, x: BODY.x }];
  }],
  save: ["from a save in the middle: the lamp, Corro, the lit hearth are as they were", async () => {
    T.start(), (QUEST.on = true), (QUEST.step = "big"), factSet("fall.choice", "after"), (BIG.coat = true), (BIG.corro = "ate"), (BIG.gather = "over"), (BIG.lamp = "step"), bodyPlace(29.4, 22, 1.57), T.st(1), saveNow(), (BIG.corro = "");
    const ok = saveLoad();
    PLAYING = true, (HUD.menu = null), T.st(3);
    const one = { ok, corro: BIG.corro, lamp: BIG.lamp, gather: BIG.gather };
    Object.assign(BIG, { met: true, vada: "room" }), bigPeace(), bigCome(), (BIG.pack = "them"), bigWake(), T.st(0.3);
    await T.wait(() => fact("big.hearth"), 150), T.st(1), saveNow();
    const ok2 = saveLoad();
    PLAYING = true, (HUD.menu = null), T.st(3);
    const two = { ok2, s: HEARTH.s, vada: BIG.vada, man: BIG.man, grip: !!STAGE.grip, base: bigWho("vada").base };
    return [ok && one.corro === "ate" && one.lamp === "step" && one.gather === "over" && ok2 && two.s > 30 && two.vada === "still" && two.man === "with" && !two.grip && two.base > 0.7, { ...one, ...two }];
  }],
  half: ["from a save while the case is on its way, and one while the ring is gold: neither hangs", async () => {
    const load = () => { const ok = saveLoad(); PLAYING = true, (HUD.menu = null), T.st(3); return ok; };
    T.start({ "with.view": 1 }), (QUEST.on = true), (QUEST.step = "big"), factSet("fall.choice", "after"), T.red();
    T.talk(["What is in that case", "Keep the case", "Say the word"]), T.st(20), saveNow();
    const taking = BIG.taking, ok = load(), lit = await T.wait(() => fact("big.hearth"), 150);
    T.start(), (QUEST.on = true), (QUEST.step = "big"), T.red(), (T.god = true), T.talk(["He's coming with me", "Leave my hand"]), T.st(3), bodyPlace(50, 40, 1.57), T.st(3);
    const gold = await T.wait(() => BIG.gold, 40);
    saveNow();
    const ok2 = load(), done = await T.wait(() => BIG.hdone, 60);
    return [taking && ok && lit && fact("big.hearth") === "failed" && gold && ok2 && done && !STAGE.grip && !BIG.gold, { taking, ok, lit, gold, ok2, done, h: fact("big.hearth") }];
  }],
  time: ["my own work stays under 2 ms a frame in the full hall (this machine, now)", async () => {
    T.start(), (BIG.coat = true), bodyPlace(29.4, 23.2, 1.57), T.st(20);
    const run = f => { const a = []; for (let i = 0; i < 150; i++) { const t = performance.now(); f(); a.push(performance.now() - t); time += 1 / 60; } return a.sort((x, y) => x - y)[75]; };
    const ms = run(() => hearthTick(1 / 60));
    return [ms < 2, { median: +ms.toFixed(2), people: PLACE.L.crowd.filter(c => c.on).length }];
  }],
}; // prettier-ignore
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const k of only ? only.split(",") : Object.keys(WAYS)) {
    const [words, play] = WAYS[k], p = await b.newPage({ viewport: { width: 640, height: 360 } }); // prettier-ignore
    const err = [];
    p.on("pageerror", e => err.push(e.message + (e.stack || "").split("\n")[1]));
    p.on("console", m => (m.type() === "error" || m.text().startsWith("stage:")) && err.push(m.text().slice(0, 300)));
    await p.addInitScript(() => ((window.requestAnimationFrame = () => 0), localStorage.clear()));
    await p.goto("file://" + root + "/index.html");
    await p.exposeFunction("save", (n, d) => pics && fs.writeFileSync(`${pics}/${n}.jpg`, Buffer.from(d.split(",")[1], "base64")));
    await p.evaluate(blind => {
      if (blind) for (const k of ["bufferData", "bufferSubData", "drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced", "texSubImage2D", "texSubImage3D", "clear"]) gl[k] = () => {};
      window.T = {
        log: [],
        start: facts => { bigForget(), factSet("arrive.seen", true); for (const k in facts || {}) factSet(k, facts[k]); playPart("bigship"), (PLAYING = true), (HUD.menu = null), T.st(3); for (let i = 0; i < 900 && !BIG.made; i++) T.st(1 / 30); PLAYTEST.draw(); },
        st: secs => { for (let i = 0; i < secs * 30; i++) { time += 1 / 30; vset(USE_CAM.eye, BODY.x, BODY.y + 1.62 - 0.6 * BODY.low, BODY.z), (USE_CAM.yaw = BODY.yaw), (USE_CAM.pitch = BODY.pitch); if (T.god) FIGHT.hp = 5; tick(1 / 30); } },
        // before her in the red room, the gathering over
        red: () => { (BIG.gather = "over"), (BIG.coat = true), bodyPlace(50.5, 34.8, -Math.PI / 2), T.st(0.6); },
        use: (words, near = 3.2) => { const u = PLACE.uses.find(u => (val(u.say) || "").startsWith(words) && len2(val(u.at)[0] - BODY.x, val(u.at)[2] - BODY.z) < near); return u ? (u.go(), T.st(0.1), true) : (T.log.push("no use: " + words), false); },
        talk: words => {
          for (const w of words) {
            for (let i = 0; i < 12 && TALK.on && !TALK.ready; i++) (talkNext(), T.st(0.1));
            const i = TALK.on ? TALK.opts.findIndex(o => o[0].startsWith(w)) : -1;
            if (i < 0) return T.log.push(`no choice "${w}" in ${TALK.on ? TALK.id + ": " + (TALK.opts || []).map(o => o[0]).join(" | ") : "no talk"}`), false;
            talkPick(i);
          }
          for (let i = 0; i < 12 && TALK.on && !TALK.ready; i++) (talkNext(), T.st(0.1));
          return true;
        },
wait: async (when, secs) => { for (let i = 0; i < secs * 10 && !when(); i++) { T.st(0.1); if (i % 20 === 0) await new Promise(r => setTimeout(r, 1)); } return !!when(); },
      };
    }, !pics);
    let r;
    try { r = await p.evaluate("(async () => { const r = await (" + play + ")(); return [!!r[0], r[1], T.log]; })()"); } catch (e) { r = [false, e.message.slice(0, 300), []]; } // prettier-ignore
    const ok = r[0] && !err.length && !r[2].length;
    tell(ok, `${k}: ${words}${ok ? "" : "  " + JSON.stringify(r.slice(1)) + " " + [...new Set(err)].join(" / ")}`);
    await p.close();
  }
  await b.close();
  console.log(bad.length ? `${bad.length} wrong` : "all right");
  process.exit(bad.length ? 1 : 0);
})();
