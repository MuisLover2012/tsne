// The big ship until the first look into her deck, played by code: node tools/grand-arrive.js [--only under,save,facts,aboard,look,time] [--pics DIR] [--size WxH] (NODE_PATH=$(npm root -g))
// facts: what the boarding remembers of the crossing. under: creeping past her lamps, and seen twice · save: from a save under her · aboard: the bars, the bed on the warm pipe, both ways, and what she says after · look: the rope over the deck, pulled by you, or rung while you are below
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const args = process.argv.slice(2), arg = k => (args.includes(k) ? args[args.indexOf(k) + 1] : ""), only = arg("--only").split(",").filter(Boolean), pics = arg("--pics"), size = (arg("--size") || "640x360").split("x").map(Number); // prettier-ignore
let bad = 0;
const say = (ok, words) => (ok || bad++, console.log(`${ok ? "ok   " : "WRONG"} ${words}`)), want = k => !only.length || only.includes(k); // prettier-ignore
if (pics) fs.mkdirSync(pics, { recursive: true });
function HANDS() {
  const T = (window.T = {
    said: [],
    s(secs, until, each) {
      for (let t = 0; t < secs; t += 1 / 60) {
        each && each();
        PLAYTEST.step(1 / 60);
        for (const w of [document.getElementById("ssub")?.innerText, ...HUD.bubbles.map(b => b.text)]) if (w && !T.said.includes(w)) T.said.push(w);
        if (until && until()) return true;
      }
      return !until;
    },
    // the lamps, by hand: put out, or left burning
    answer(a) { T.s(20, () => STAGE.act); if (a === "Lamps off") KEYS.KeyE = true; const ok = T.s(12, () => fact("fall.shadow")); KEYS.KeyE = false; return ok; }, // prettier-ignore
    // to the lock, corner by corner
    moor() {
      const ok = T.s(120, () => FALL.docked, () => { const U = ARRIVE.u, p = U.at, N = arriveAlong(p, { p: [0, 0, 0], way: [0, 0, 0] }), D = ARRIVE_LOCK.ship, left = len3(p[0] - D[0], p[1] - D[1], p[2] - D[2]), Q = left < 22 ? D : ARRIVE_RUN[Math.min(6, Math.floor(N.k + 0.12) + 1)], k = []; for (const [i, a, b] of [[0, "KeyW", "KeyS"], [1, "KeyE", "KeyQ"], [2, "KeyD", "KeyA"]]) { const d = Q[i] - p[i] - U.sp[i] * 0.6; if (Math.abs(d) > (left < 22 ? 0.8 : 3)) k.push(d > 0 ? a : b); } PLAYTEST.hold(k.join(" ")); }); // prettier-ignore
      PLAYTEST.hold();
      return ok;
    },
    heard: w => T.said.some(l => l.includes(w)),
    pick(w) { T.s(20, () => TALK.on && TALK.ready); const i = TALK.on ? TALK.opts.findIndex(o => o[0].includes(w)) : -1; if (i >= 0) talkPick(i); return i >= 0; }, // prettier-ignore
    // up to her, the answer given
    up(answer) {
      QUEST.on = false; T.said = []; LEDGER.facts = {}; HUD.end = false; if (TALK.on) ((TALK.done = null), talkShut()); placeStart("adrift"); menuShut(); PLAYING = true; T.s(0.3); // prettier-ignore
      for (const [f, v] of [["man", "taken"], ["parcel", "gone"], ["fuse", 3], ["pump", 2], ["dead", true], ["seated", true], ["next", "after"]]) adFact(f, v);
      fallFact("choice", "after"), fallFact("taken", true), adGo("where"), T.s(1), helmSit(true), T.s(1);
      adChoose("after");
      T.s(20, () => FALL.shadow);
      return T.answer(answer) && T.s(60, () => arriveUnder());
    },
    // the hands of somebody who keeps out of the light: looks at the lamps ahead, waits for a gap, slips by on the darker side
    creep(each) {
      const U = ARRIVE.u, o = [0, 0];
      let side = 0, slow = false; // prettier-ignore
      const sure = (z, v) => { let k = 99; for (let q = 0; q < 3.2; q += 0.2) for (let i = 0; i < ARRIVE_LAMPS.length; i++) { arriveSpot(i, ARRIVE.t + q, o); const zz = U.z + clamp(z - U.z, -15 * q, 15 * q); k = Math.min(k, len2(o[0] - U.x - v * q, o[1] - zz)); } return k; }; // prettier-ignore
      return T.s(200, () => U.moor || !arriveUnder(), () => {
        let best = -1;
        for (const z of [-13, -7, 0, 7, 13]) for (const v of [3.5, 24, 41]) { const hall = Math.abs(U.x + v * 1.5 - ARRIVE_MOUTH.x) < 48 && Math.abs(z) < 12 ? -30 : 0, k = Math.min(sure(z, v), 19) + v * 0.05 - Math.abs(z - U.z) * 0.02 + hall; if (k > best || best === -1) ((best = k), (side = z), (slow = v)); }
        PLAYTEST.hold([Math.abs(side - U.z) > 1.2 ? (side > U.z ? "KeyD" : "KeyA") : "", slow < 10 ? "KeyS" : slow > 30 ? "KeyW" : ""].filter(Boolean).join(" "));
        each && each(U);
      });
    },
    aboard(facts = {}) {
      T.said = []; QUEST.on = false; HUD.end = false; if (TALK.on) ((TALK.done = null), talkShut()); LEDGER.facts = {}; bigForget(); for (const k in facts) factSet(k, facts[k]); playPart("bigship"); PLAYING = true; HUD.menu = null; T.s(3); return T.s(60, () => BIG.made); // prettier-ignore
    },
    go(x, z, low = false) { const r = T.s(16, () => len2(BODY.x - x, BODY.z - z) < 0.3, () => { BODY.yaw = Math.atan2(z - BODY.z, x - BODY.x); BODY.pitch = 0; KEYS.KeyW = true; KEYS.KeyC = low; }); KEYS.KeyW = KEYS.KeyC = false; T.s(0.2); return r; }, // prettier-ignore
    use(words) { const u = PLACE.uses.find(u => (val(u.say) || "").includes(words) && len2(val(u.at)[0] - BODY.x, val(u.at)[2] - BODY.z) < 2.4); if (!u) return false; PLAYTEST.look(...val(u.at)); u.go(); T.s(2.5); return true; }, // prettier-ignore
    skip() { const was = !!STAGE.on; KEYS.KeyE = true; T.s(1.6, () => !STAGE.on); KEYS.KeyE = false; return was && !STAGE.on; },
    draw() { DRAW.level = 0; useLook(bodyCam(1)); drawNow(); drawNow(); return cv.toDataURL("image/jpeg", 0.9); },
  });
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  try {
    let p; // (every part has its own page: one place after another in the same tab ate its memory)
    const open = async () => {
      if (p) await p.close();
      p = await b.newPage({ viewport: { width: size[0], height: size[1] } });
    p.on("pageerror", e => say(false, e.message + (e.stack || "").split("\n")[1]));
    p.on("console", m => m.type() === "error" && say(false, m.text().slice(0, 400)));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto("file://" + path.resolve(__dirname, "../index.html") + "#place-adrift");
    await p.evaluate(HANDS);
    };
    const part = async k => want(k) && (await open(), console.log("-- " + k), true);
    const run = f => p.evaluate(f), is = async (name, f, wanted = true) => { const r = await run(f).catch(e => e.message.slice(0, 300)); say(JSON.stringify(r) === JSON.stringify(wanted), `${name}: ${JSON.stringify(r)}`); }; // prettier-ignore
    const shot = async name => { if (pics) fs.writeFileSync(path.join(pics, name + ".jpg"), Buffer.from((await run(() => T.draw())).split(",")[1], "base64")); }; // prettier-ignore
    if (await part("under")) {
      await is("lamps off, under her", () => T.up("Lamps off"));
      await is("past every lamp unseen, a wave at the window", () => { const t = T.said.length, a = ARRIVE.t; let waved = false; const ok = T.creep(U => (KEYS.KeyF = U.kid === 1)); KEYS.KeyF = false; PLAYTEST.hold(); console.log(ARRIVE.t - a); return [ok, fact("arrive.swept") || 0, fact("fall.shadow"), fact("arrive.wave")]; }, [true, 0, "dark", true]); // prettier-ignore
      await is("moored by hand, softly", () => [!!STAGE.on, T.moor(), fact("arrive.knock"), HELM.on], [false, true, "soft", false]);
      await is("straight on, hands in your lap: seen", () => { T.up("Lamps off"); T.s(200, () => ARRIVE.u.moor); return [fact("arrive.swept") >= 2, fact("fall.shadow")]; }, [true, "lit"]); // prettier-ignore
      await is("nobody at the stick: their winch, and a hard knock", () => [T.s(120, () => FALL.docked), fact("arrive.knock"), HELM.on, PLACE.kit.lock.door.want], [true, "hard", false, 1]); // prettier-ignore
    }
    if (await part("save")) {
      await is("a save under her comes back", () => { T.up("Lamps off"); QUEST.on = true; QUEST.step = "ad-where"; T.s(12); saveNow(); LEDGER.facts = {}; QUEST.on = false; const ok = saveLoad(); PLAYING = true; T.s(3); if (!HELM.on) helmSit(true); T.s(3); if (!FALL.shadow) adChoose("after"); T.s(20, () => FALL.shadow); T.answer("Lamps off"); const up = T.s(90, () => arriveUnder()); return [ok, PLACE.id, up]; }, [true, "adrift", true]); // prettier-ignore
      await run(() => ((QUEST.on = false), T.s(1)));
    }
    if (await part("aboard")) {
      await is("aboard", () => T.aboard({ "fall.shadow": "dark" }));
      await is("they pass under the bars; you stand still", () => { T.go(-1.95, 47); doorSet(PLACE.doors.in, true); doorSet(PLACE.doors.mine, true); T.s(1.5); T.go(2.4, 47); T.go(3, 45.4); T.go(3.4, 44.7); T.s(20, () => fact("arrive.under")); return [fact("arrive.under"), T.heard("Fatter"), +BODY.x.toFixed(0)]; }, ["quiet", true, 3]); // prettier-ignore
      await is("the bed on the warm pipe, left alone: she was awake", () => { bodyPlace(2.6, 32.6, -1.57); T.s(0.3); T.go(2.5, 30.6); T.s(0.5); T.go(2.6, 26.2); T.s(1); return [fact("arrive.pipe"), T.heard("I'm asleep")]; }, ["warm", true]); // prettier-ignore
      await is("steam: the pipe shut, her bowl eaten", () => { T.aboard({ "fall.shadow": "dark" }); bodyPlace(2.6, 32, -1.57); T.s(0.4); const a = T.use("warm pipe"); T.s(3); const n = STEAM.all.filter(s => s.life > 20).length; bodyPlace(2.6, 29.6, 2); T.s(0.3); const w = T.use("bowl"); return [a, fact("arrive.pipe"), n >= 5, w, ["ate", "gave"].includes(fact("arrive.bowl"))]; }, [true, "cold", true, true, true]); // prettier-ignore
      await is("a tinker finds the drain, a thief runs over the bars", () => { T.aboard({ "fall.shadow": "dark", "you.from": "tinker" }); bodyPlace(2.6, 32, -1.57); T.s(0.4); const a = T.use("Open the drain"), p = fact("arrive.pipe"); factSet("you.from", "thief"); bodyPlace(3, 43.4, 0); T.s(24, () => fact("arrive.under"), () => { BODY.yaw = BODY.x > 9 ? Math.PI : BODY.x < 3 ? 0 : BODY.yaw; KEYS.KeyW = true; }); KEYS.KeyW = false; return [a, p, fact("arrive.under")]; }, [true, "bled", "quiet"]); // prettier-ignore
      await run(() => { T.aboard({ "fall.shadow": "dark" }); bodyPlace(2.6, 32, -1.57); T.s(0.4); T.use("warm pipe"); }); // prettier-ignore
      await is("a save aboard keeps it", () => { QUEST.on = true; QUEST.step = "big"; saveNow(); LEDGER.facts = {}; const ok = saveLoad(); PLAYING = true; T.s(3); T.s(40, () => BIG.made); T.s(0.5); QUEST.on = false; return [ok, PLACE.id, fact("arrive.pipe"), PLACE.L.nook.on < 0.2]; }, [true, "bigship", "cold", true]); // prettier-ignore
      await is("on the way home she stands in the lock", () => { BIG.left = true; BIG.fight = "over"; bodyPlace(9, 48, 3.1); T.s(0.5); bodyPlace(3.6, 47.4, 3.1); T.s(8); return [T.heard("My pipe went cold"), BIG.fight]; }, [true, "over"]); // prettier-ignore
      await open();
      await is("running over the bars is heard", () => { T.aboard({ "fall.shadow": "dark" }); bodyPlace(2.6, 44.5, 0); T.s(1.5); const p = bigWho("arlow1"); T.s(9, () => fact("arrive.under"), () => { const x = p.pos[0] - 0.4; BODY.yaw = Math.abs(BODY.x - x) > 0.3 ? (x > BODY.x ? 0 : Math.PI) : BODY.yaw; if (Math.abs(BODY.z - 43.4) > 0.3) BODY.yaw = BODY.z > 43.4 ? -1.57 : 1.57; KEYS.KeyW = true; }); KEYS.KeyW = false; return fact("arrive.under"); }, "heard"); // prettier-ignore
      await is("seen from outside: somebody comes to look", () => { T.aboard({ "fall.shadow": "lit" }); doorSet(PLACE.doors.mine, true); T.s(2.5); const w = bigFoe("w1"), z = w.p.z; bodyPlace(-2, 48.5, 0); T.s(9); return [fact("arrive.met"), T.heard("Something warm"), w.p.z !== z]; }, [true, true, true]); // prettier-ignore
    }
    if (await part("facts")) {
      for (const [f, a, b2, c] of [[{ "cross.wall": "packed", "cross.seen": 2, "cross.burnt": true }, "counted two", "Solid", true], [{ "cross.wall": "rigged", "cross.seen": 0 }, "dead ship", "by the drive", false], [{}, "Look round.", "Pipes. Nothing.", false]]) // prettier-ignore
        say(JSON.stringify(await p.evaluate(([f, a, b]) => { QUEST.on = false; T.said = []; LEDGER.facts = { ...f }; if (TALK.on) ((TALK.done = null), talkShut()); placeStart("adrift"); menuShut(); PLAYING = true; T.s(60, () => ADR.step === "hook"); T.s(40, () => FALL.panelTo === 1); fallPush(true); T.s(70, () => ADR.step === "dark", () => (KEYS.KeyE = !!STAGE.act && !!FALL.eye)); return [T.heard(a), T.heard(b), T.heard("All bandage"), ADR.step]; }, [f, a, b2])) === JSON.stringify([true, true, c, "dark"]), "what the crossing left: " + JSON.stringify(f)); // prettier-ignore
    }
    if (await part("look")) {
      const deck = f => (T.aboard({ "fall.shadow": "dark", "arrive.wave": true, ...f }), bodyPlace(14.6, 14.2, -1.57), T.s(0.3));
      await p.evaluate(`T.deck = ${deck}`);
      await is("up the dark stair to the rail; the well is dark before the bell", () => { T.deck(); T.go(14.6, 5.5); T.go(20.5, 5.6); T.go(23.4, 5.7); T.s(1); return [+BODY.y.toFixed(1), T.heard("Take the rope"), PLACE.L.well.every(l => l.on < 0.1), !!STAGE.act]; }, [3, true, true, true]); // prettier-ignore
      await is("you pull: deck after deck lights, one is late, and nobody found you", () => { PLAYTEST.look(24.32, 4.3, 5.5); T.s(0.2); KEYS.KeyE = true; T.s(4, () => fact("arrive.bell")); KEYS.KeyE = false; T.s(9.4); const n = PLACE.L.well.filter(l => l.on > 0.5).length; T.s(20); return [fact("arrive.bell"), n > 2 && n < 8, PLACE.L.well.every(l => l.on > 0.9), T.heard("lamp was dry"), T.heard("You pull well"), bigAwake(), BIG.alarm || 0]; }, ["you", true, true, true, true, false, 0]); // prettier-ignore
      await is("the count is over: the world is right", () => { const x = BODY.x; T.go(18.5, 5.5); return [BODY.x < x - 3, !!STAGE.on, fact("arrive.seen"), ARRIVE_AB.bell]; }, [true, false, true, 99]); // prettier-ignore
      await is("in by the door instead: it rings over you", () => { T.deck(); bodyPlace(26, 11, 0); T.s(4); return fact("arrive.bell"); }, "far"); // prettier-ignore
    }
    if (await part("time")) {
      for (const [n, f] of [["under her", () => (T.up("Lamps off"), T.s(20))], ["in the ways", () => (T.aboard(), bodyPlace(3, 44.5, -1.2), T.s(2))], ["under the hole", () => (bodyPlace(26, 11, 0), (BODY.pitch = 1.1), T.s(1))]]) {
        await run(f);
        console.log("     " + n + ": " + (await run(() => { const a = [], b = [], c = []; for (let i = 0; i < 80; i++) { let t = performance.now(); arriveTick(1 / 60); if (adHere() && ARRIVE.u) arriveDraw(time); c.push(performance.now() - t); t = performance.now(); time += 1 / 60; tick(1 / 60); const m = performance.now(); drawNow(); a.push(m - t), b.push(performance.now() - m); } const mid = l => l.sort((x, y) => x - y)[40].toFixed(2); return `mine ${mid(c)} ms, all play ${mid(a)} ms, sending the picture ${mid(b)} ms, ${DRAW.count} boxes`; }))); // prettier-ignore
      }
    }
  } catch (e) {
    say(false, e.message.slice(0, 400));
  } finally {
    await b.close();
  }
  console.log(bad ? bad + " wrong" : "all well");
  process.exit(bad ? 1 : 0);
})();
