// The Deep Pledge, played by code: node tools/grand-pledge.js [--only ways,save,well,fight] [--pics DIR] [--size WxH] [-v] (NODE_PATH=$(npm root -g))
// Every way through and every end, one line each; `save`: from a save in the middle; `well`: down from Tamo's back room and up again, nothing loading.
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const args = process.argv.slice(2), arg = k => (args.includes(k) ? args[args.indexOf(k) + 1] : ""), only = arg("--only").split(",").filter(Boolean), pics = arg("--pics"), size = (arg("--size") || "640x360").split("x").map(Number), loud = args.includes("-v"); // prettier-ignore
let bad = 0;
const say = (ok, words) => (ok || bad++, console.log(`${ok ? "ok   " : "WRONG"} ${words}`)), want = k => !only.length || only.includes(k); // prettier-ignore
if (pics) fs.mkdirSync(pics, { recursive: true });
function HANDS() {
  window.V = {
    log: [], t: 0, worst: 0, sum: 0, n: 0,
    s(secs, until, each) {
      for (let t = 0; t < secs; t += 1 / 60) {
        time += 1 / 60; V.t += 1 / 60;
        tick(1 / 60);
        const l = (STAGE.on ? "~" : "") + (document.getElementById("ssub").innerText || HUD.bubbles.filter(b => b.t > 0).map(b => (b.person.id || "") + ": " + b.text).join("|") || "");
        if (l.length > 1 && l !== V.last) (V.last = l), V.log.push(`${V.t.toFixed(1)} ${PLEDGE.phase} ${l}`);
        if (each) each();
        if (until && until()) return true;
      }
      return !until;
    },
    draw() { const c = bodyCam(1); useLook(c); drawNow(); return cv.toDataURL("image/jpeg", 0.92); },
    // walk there on your own feet
    go(x, z, secs = 14, near = 0.35) {
      let still = 0, ox = BODY.x, oz = BODY.z;
      return V.s(secs, () => len2(BODY.x - x, BODY.z - z) < near, () => {
        if (STAGE.on || BODY.pose) return;
        BODY.yaw = Math.atan2(z - BODY.z, x - BODY.x); BODY.pitch = 0; KEYS.KeyW = true; KEYS.KeyA = KEYS.KeyD = false; KEYS.ShiftLeft = !!V.fast;
        if (len2(BODY.x - ox, BODY.z - oz) < 0.004) still += 1 / 60; else still = 0;
        ox = BODY.x; oz = BODY.z;
        if (still > 0.25) KEYS[still % 1.2 > 0.6 ? "KeyD" : "KeyA"] = true;
      }) ? V.halt() : (V.halt(), false);
    },
    path(list, secs) { for (const p of list) if (!V.go(p[0], p[1], secs)) return false; return true; },
    halt() { for (const k of ["KeyW", "KeyA", "KeyD", "ShiftLeft"]) KEYS[k] = false; return true; },
    // the use with such words, if you could reach it from here
    use(words, second) {
      const u = PLACE.uses.find(u => { if (u.off && u.off()) return; const a = val(u.at), w = second ? u.say2 && u.say2() : u.say && u.say(); return w && w.includes(words) && len3(a[0] - BODY.x, a[1] - BODY.y - 1.4, a[2] - BODY.z) < (u.near || 1.8) + 0.7; });
      if (!u) return false;
      second ? u.go2() : u.go();
      return true;
    },
    talk(...picks) { // (the words you pick begin with)
      for (const w of picks) {
        if (!V.s(40, () => TALK.on && TALK.ready)) return "no talk for " + w;
        const i = TALK.opts.findIndex(o => o[0].startsWith(w)); // prettier-ignore
        if (i < 0) return "no such words: " + w + " / " + TALK.opts.map(o => o[0]).join(" / ");
        talkPick(i);
        V.s(0.3);
      }
      return "";
    },
  };
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  try {
    const p = await b.newPage({ viewport: { width: size[0], height: size[1] } });
    p.on("pageerror", e => say(false, e.message + (e.stack || "").split("\n")[1]));
    p.on("console", m => m.type() === "error" && say(false, m.text().slice(0, 500)));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto("file://" + path.resolve(__dirname, "../index.html"));
    await p.evaluate(HANDS);
    const run = (f, a) => p.evaluate(f, a), shot = async name => pics && fs.writeFileSync(path.join(pics, name + ".jpg"), Buffer.from((await run(() => V.draw())).split(",")[1], "base64")); // prettier-ignore
    const see = async n => { if (pics && (!arg("--see") || n.startsWith(arg("--see")))) await shot(n); if (loud) console.log(n, JSON.stringify(await run(() => ({ t: +V.t.toFixed(1), ph: PLEDGE.phase, at: [BODY.x, BODY.y, BODY.z].map(v => +v.toFixed(2)), s: +PFLOW.s.toFixed(1), line: HUD.line, hp: FIGHT.hp, log: V.log.splice(0) })))); }; // prettier-ignore
    const open = (phase, facts = {}, more = {}) => run(([phase, facts, more]) => { V.halt(); V.log.length = 0; for (const k in facts) factSet(k, facts[k]); PLEDGE.how = facts["pledge.how"] || "bought"; for (const k of ["gun", "sethe", "tamo", "fell", "deal"]) factSet("pledge." + k, false); factSet("tamo.up", false); PLEDGE.back = ""; playPart("pledge"); if (phase !== "quiet") pledgeSet(phase); Object.assign(PLEDGE, more); V.s(0.2); drawNow(); V.s(0.8); }, [phase, facts, more]); // prettier-ignore
    if (want("river")) {
      await open("quiet");
      await run(() => { V.s(8); V.path([[1.0, 9.6], [1.0, 11.2]]); V.s(30, () => PLEDGE.lever); V.s(3); V.go(0.7, 12.6); });
      say(await run(() => V.use("Throw")), "down, past the shelves, to the lever, " + (await run(() => V.t.toFixed(0))) + " s");
      let i = 0;
      for (const t of [2.6, 1, 1.6, 2.2, 1.6, 2.4, 2]) { await run(t => V.s(t), t); await see("1" + i++ + "-film"); } // prettier-ignore
      await run(() => { V.s(3); V.path([[0.75, 11.8], [1.3, 10.0]]); BODY.yaw = -0.2; V.s(8); }); await see("20-river");
      await run(() => { V.s(40, () => pledgeCradle().s > 17.5); const m = pledgeCradle(); V.go(1.5, m.at[2] - 0.6, 3); BODY.yaw = Math.atan2(m.at[2] - BODY.z, m.at[0] - BODY.x); }); await see("21-cradle");
      say(await run(() => V.s(6, () => V.use("Take 2291"))), "2291 off its hook");
      await run(() => { V.path([[1.3, 6], [1.3, 2.1]]); V.s(3); BODY.yaw = -1.6; BODY.pitch = -0.4; V.s(1); }); await see("22-bench");
      say(await run(() => V.use("Lay both")), "both parts on the bench");
      await run(() => V.s(30, () => PLEDGE.phase === "dark" && !STAGE.on && PLEDGE.came)); await see("23-dark");
      say(await run(() => PLEDGE.came && PLEDGE.foes.filter(f => !f.off).length === 3), "the lamps go, three come down");
    }
    if (want("lamps")) {
      await open("bench");
      await run(() => { V.go(1.3, 2.1); pledgeLights(); V.s(1.2); }); await see("30-lamps");
      for (const i of [1, 2, 3, 4]) { await run(() => V.s(2)); await see("3" + i + "-lamps"); } // prettier-ignore
      await run(() => V.s(12, () => PLEDGE.came)); await run(() => { V.s(2); BODY.yaw = 0.95; BODY.pitch = 0; V.s(0.3); }); await see("36-dark");
    }
    // from the moment they step off the stair
    const night = async (facts, more) => { await open("dark", facts, more); await run(() => V.s(90, () => PLEDGE.came && PLEDGE.foes.every(f => !f.off))); };
    // the film, and up. help: who you stop for
    const up = help => run(help => {
      if (!V.s(25, () => PLEDGE.phase === "run" && !STAGE.on)) return "it did not break (" + PLEDGE.phase + ")";
      if (help.includes("short")) { PLEDGE.freed = PLEDGE.pinned = true; factSet("pledge.tamo", "helped"); PLEDGE.best = PLEDGE_UPS[11] - 1; bodyPlace(1.2, 10, -1.5, PLEDGE_LV[3]); V.s(0.5); }
      const t0 = V.t, hp = FIGHT.hp; V.fast = true;
      if (BODY.y < 1 && BODY.x < 4.4) { V.go(1.3, 11.4, 9, 0.6); V.go(3.3, 14.9, 9, 0.6); }
      for (let i = 0; i < PLEDGE_UP.length; i++) {
        const q = PLEDGE_UP[i];
        if (q === PLEDGE_UP[0] && BODY.y > 1) continue;
        if (PLEDGE_UPS[i] < PLEDGE.best - 0.5) continue;
        if (!V.go(q[0], q[2], 16, 0.6)) return `stuck on the way to ${q} at ${[BODY.x, BODY.y, BODY.z].map(v => v.toFixed(1))}`;
        if (FIGHT.down) return "down on the way up";
        if (Math.abs(BODY.y - q[1]) > 0.8) return `fell before ${q}: ${[BODY.x, BODY.y, BODY.z].map(v => v.toFixed(1))}`;
        if (i === 2 && help.includes("tamo") && pledgeWith()) { V.go(1.5, 4.9, 9, 0.5); if (!V.use("Lift the rack")) return "no rack to lift"; V.s(3.5, () => PLEDGE.pinned); if (!PLEDGE.pinned) return "Tamo still lies there"; V.s(3); }
        if (i === 6 && help.includes("sethe")) { V.go(18.6, 4.2, 9, 0.5); if (!V.use("Get the chain")) return "no chain to take off her"; V.s(3.5, () => PLEDGE.freed); if (!PLEDGE.freed) return "Sethe still hangs there"; V.s(3.5); }
      }
      V.fast = false; V.took = V.t - t0;
      if (!V.use("Climb")) return "no ladder at " + [BODY.x, BODY.y, BODY.z].map(v => v.toFixed(1));
      return "";
    }, help); // prettier-ignore
    const top = async (name, want2, help = "tamo sethe") => {
      const e = await up(help);
      if (!e) await run(() => V.s(150, () => PLACE.id === "well" && !PLEDGE.on));
      const r = await run(() => ({ place: PLACE.id, gun: fact("pledge.gun"), sethe: fact("pledge.sethe"), tamo: fact("pledge.tamo"), deal: fact("pledge.deal"), has: gearHas("tack"), shell: gearHas("tackshell"), over: pledgeOver(), hp: FIGHT.hp, took: V.took, log: V.log.splice(0), at: [BODY.x, BODY.z] })); // prettier-ignore
      const ok = !e && r.place === "well" && r.has && !r.shell && r.over && Object.entries(want2).every(([k, v]) => r[k] === v);
      say(ok, `${name}: ${e || `up in ${r.took.toFixed(0)} s; gun ${r.gun}, Sethe ${r.sethe}, Tamo ${r.tamo}${r.deal ? ", deal " + r.deal : ""}`}`);
      if (loud || !ok) console.log(JSON.stringify(r));
    };
    if (want("sneak")) for (const [help, sethe, tamo, gun] of [["tamo sethe", "friend", "helped", "yours"], ["", "caught", "left", "fled"]]) { // prettier-ignore
      await night({ "pledge.how": "bought" });
      const e = await run(() => {
        V.go(1.5, 2.4, 6);
        if (!V.s(8, () => V.use("Hang on"))) return "nothing to hang on to";
        let seen = 0;
        V.s(60, () => !PLEDGE.ride || (BODY.z > 14.6 && !pledgeOverVoid()), () => { if (PLEDGE.foes.some(f => f.awake)) seen++; });
        if (!PLEDGE.ride) return "fell off at " + [BODY.x, BODY.z];
        const by = PLEDGE.foes.some(f => f.awake);
        if (!V.use("Let go")) return "cannot let go";
        KEYS.ShiftLeft = false;
        V.go(9.4, 17.1, 10); V.s(10, () => PLEDGE.phase !== "dark", () => { BODY.yaw = Math.PI; KEYS.KeyW = true; }); V.halt(); if (!["break", "run"].includes(PLEDGE.phase)) return "not up the stair " + [BODY.x, BODY.y, BODY.z];
        return by ? "seen while riding" : "";
      });
      say(!e, "over with the coats, unseen " + e);
      await top(help ? "quiet, both helped" : "quiet, nobody helped", { sethe, tamo, gun }, help);
    }
    if (want("talk")) for (const [name, facts, picks, want2] of [
      ["the plate", {}, ["You came down", "Then read", "Take the plate"], { deal: "gun", sethe: "friend", gun: "shared" }],
      ["stand next to her", { "tamo.sethe": "promised" }, ["Then read", "I'll stand"], { deal: "job", sethe: "friend" }],
      ["the ninth gate", { "you.from": "guard" }, ["Then read", "What gate"], { deal: "job", sethe: "friend" }],
      ["eight cells", { "tamo.sethe": "sold" }, ["Eight cells"], { deal: "cells", sethe: "gone" }],
      ["let me by", {}, ["Then read", "Good. Now"], { deal: "gun", sethe: "friend" }],
    ]) { // prettier-ignore
      await run(() => { QUEST.cells = 12; factSet("tamo.sethe", false); });
      await night({ "pledge.how": "traded", "you.from": "hauler", ...facts });
      const e = await run(picks => {
        const f = pledgeFoe("sethe");
        for (let i = 0; i < 40 && !V.use("talk"); i++) { bodyPlace(f.p.x + 2, f.p.z - 1.6 < 14 ? 15 : f.p.z - 1.6, 2, 0); V.s(0.3); }
        if (!PLEDGE.peace) return "she does not listen " + f.p.pos[0] + " " + f.p.pos[2];
        return V.talk(...picks);
      }, picks);
      if (e) { say(false, name + ": " + e); continue; }
      await top("talk, " + name, want2, name === "the plate" ? undefined : "short");
    }
    if (want("fight")) for (const [name, help, want2] of [["and freed", "tamo sethe", { sethe: "beaten", gun: "fought" }], ["and left", "tamo", { sethe: "dead", gun: "fought" }]]) { // prettier-ignore
      await run(() => { QUEST.cells = 12; });
      await night({ "pledge.how": "force", "you.from": "tinker" });
      const e = await run(() => {
        V.go(1.3, 2.4, 8, 0.4);
        if (!V.use("Fit the hammer")) return "nothing to fit";
        V.s(6, () => PLEDGE.whole); V.s(1);
        if (!PLEDGE.whole || GUN.id !== "tack") return "the gun is not in your hand " + GUN.id;
        let t = 0;
        V.go(1.2, 5.2, 6, 0.5);
        foeWake(PLEDGE.foes[1], true);
        const ok = V.s(70, () => PLEDGE.phase === "break", () => {
          const f = PLEDGE.foes.filter(f => !f.dead && !f.off && !f.knee && f.line).sort((a, b) => len2(a.p.x - BODY.x, a.p.z - BODY.z) - len2(b.p.x - BODY.x, b.p.z - BODY.z))[0];
          FIGHT.hp = FIGHT.max; if (f) { BODY.yaw = Math.atan2(f.p.z - BODY.z, f.p.x - BODY.x); BODY.pitch = Math.atan2(f.p.chest.p[1] - BODY.y - 1.62, len2(f.p.x - BODY.x, f.p.z - BODY.z)); }
          if (GUN.load[GUN.id] === 0) gunReload();
          if (f && (t += 1) % 14 === 0) GUN.asked = 0.1;
        });
        return ok ? "" : "nobody wins: " + PLEDGE.foes.map(f => [f.post.id, f.hp.toFixed(1), f.dead, f.awake, f.state, f.p.x.toFixed(1), f.p.z.toFixed(1)].join(" ")).join("; ") + " way " + PLEDGE.way + PLEDGE.phase;
      });
      say(!e, "a fight with the Tack fitted in the dark " + e);
      if (!e) await top("fight, " + name, want2, help);
    }
    if (want("down")) {
      await night({ "pledge.how": "bought" });
      const r = await run(() => { PLEDGE.whole = true; pledgeLend(); V.s(1); foeWake(PLEDGE.foes[1], true); foeHurt(PLEDGE.foes[2], 9, [1, 0, 0], [0, 1, 0]); if (!V.s(60, () => FIGHT.down > 0)) return "never down"; V.s(4); if (FIGHT.down) fightAgain(); V.s(1); const a = [PLACE.id, PLEDGE.phase, FIGHT.hp === FIGHT.max, GUN.have.includes("tack")]; V.s(30, () => PLEDGE.came); V.s(2); return JSON.stringify([...a, PLEDGE.came, PLEDGE.foes.filter(f => !f.dead && !f.off && FOES.list.includes(f)).length]); }); // prettier-ignore
      say(r === '["pledge","dark",true,true,true,3]', "beaten in the dark: again from the bench " + r);
    }
    if (want("break")) {
      await open("dark");
      await run(() => { V.s(90, () => PLEDGE.came); bodyPlace(5.4, 17.1, 3.1, 1.6); V.s(0.6); }); await see("60-snap");
      let i = 1;
      for (const t of [1.2, 0.9, 1, 1, 1.2, 1.4]) { await run(t => V.s(t), t); await see("6" + i++ + "-break"); } // prettier-ignore
      await run(() => { V.s(6, () => !STAGE.on); bodyPlace(9.6, 17.1, 3.1, 0); V.fast = true; V.go(3.4, 17.1, 8, 0.5); V.go(1.5, 16.4, 8, 0.5); BODY.yaw = -0.9; BODY.pitch = 0.05; V.s(0.1); }); await see("70-run");
      await run(() => { V.go(1.5, 7.4, 12, 0.5); BODY.yaw = -1.7; BODY.pitch = -0.25; V.s(0.1); }); await see("71-pinned");
      await run(() => { V.go(1.5, 4.9, 9, 0.5); V.use("Lift the rack"); V.s(3); }); await see("72-helped");
      await run(() => { V.go(1.5, 1.3, 9, 0.5); V.go(7.6, 1, 12, 0.5); V.go(12.6, 1, 12, 0.5); V.go(18.2, 1.3, 12, 0.5); BODY.yaw = 1.35; BODY.pitch = -0.2; V.s(0.1); }); await see("73-sethe");
      await run(() => { V.go(18.4, 3.9, 9, 0.4); BODY.yaw = 1.1; BODY.pitch = -0.35; V.s(0.3); }); await see("74-arm");
      await run(() => { V.use("Get the chain"); V.s(4.5); V.go(18.2, 10.8, 12, 0.5); V.go(19.1, 15.9, 12, 0.5); BODY.yaw = -2.3; BODY.pitch = -0.4; V.s(0.1); }); await see("75-down");
      await run(() => { V.go(18.6, 16.8, 9, 0.5); BODY.yaw = Math.PI; V.s(1); BODY.pitch = -0.1; V.s(0.1); }); await see("76-top");
    }
    if (want("pictures")) { // the good ones: --pics DIR --size 960x540
      await open("quiet");
      await run(() => { V.s(6.2); BODY.yaw = 0.05; V.s(0.1); }); await see("1-the-lift-opens");
      await open("river");
      await run(() => { document.getElementById("tell").hidden = true; const m = pledgeCradle(); PFLOW.s = 9 * 1.1 + 24; V.s(0.8); bodyPlace(m.at[0] - 1.25, m.at[2] - 0.35, 0, 0); BODY.yaw = Math.atan2(m.at[2] - BODY.z, m.at[0] - BODY.x) + 0.15; BODY.pitch = 0.04; V.s(0.05); }); await see("3-number-2291-comes");
      await run(() => { bodyPlace(1.5, 10.2, -0.35, 0); BODY.pitch = 0.16; V.s(0.1); }); await see("2-the-river");
      await open("dark");
      await run(() => { V.s(90, () => PLEDGE.came); V.s(4); bodyPlace(3.4, 14.9, 0.25, 0); BODY.yaw = Math.atan2(PLEDGE.foes[0].p.z - 14.9, PLEDGE.foes[0].p.x - 3.4); V.s(0.1); }); await see("4-three-lamps-in-the-dark");
      await run(() => { for (const f of PLEDGE.foes) f.stay = 99; bodyPlace(10, 2.9, 1.57, 0); V.s(9, () => V.use("Hang on")); V.s(3.6); BODY.yaw = 1.1; BODY.pitch = -0.1; V.s(0.1); }); await see("5-over-the-drop-with-the-coats");
      await run(() => { pledgeLet(); bodyPlace(5.4, 17.1, 3.1, 0); PLEDGE.way = "quiet"; pledgeBreak(); V.s(5.3); }); await see("6-the-chain-is-down");
      await run(() => { V.s(9, () => !STAGE.on); bodyPlace(9.6, 17.1, 3.1, 0); V.fast = true; V.go(3.4, 17.1, 8, 0.5); V.go(1.5, 16.4, 8, 0.5); BODY.yaw = -0.8; BODY.pitch = 0.02; V.s(0.1); }); await see("7-up-while-it-falls");
      await run(() => { V.go(1.5, 7.2, 12, 0.5); bodyPlace(1.75, 2.0, 2.15, PLEDGE_LV[1]); BODY.pitch = -0.35; V.s(0.1); }); await see("8-tamo-under-the-rack");
      await run(() => { V.go(1.5, 1.3, 9, 0.5); V.go(7.6, 1, 12, 0.5); V.go(12.6, 1, 12, 0.5); V.go(18.2, 2.6, 12, 0.5); BODY.yaw = 1.25; BODY.pitch = -0.28; V.s(0.1); }); await see("9-sethe-in-the-chain");
      await run(() => { factSet("pledge.fell", true); factSet("pledge.gun", "yours"); factSet("tamo.won", "bought"); factSet("tamo.up", true); PLEDGE.kept = ["doll"]; factSet("pledge.kept", ["doll"]); playPart("well"); drawNow(); V.s(1); bodyPlace(10.8, -5.9, -1.6, 0); BODY.pitch = -0.6; V.s(0.5); }); await see("10-what-came-up");
    }
    if (want("save")) for (const phase of ["quiet", "river", "bench", "dark", "run"]) {
      await open(phase, { "pledge.how": "secret" });
      const r = await run(phase => {
        V.s(3); QUEST.on = true; QUEST.step = "gun"; factSet("tamo.won", "secret");
        if (phase === "run") PLEDGE.best = 30;
        if (phase === "dark") { V.s(3); PLEDGE.whole = true; }
        saveNow(); const s = JSON.stringify(saveRead(SAVE_KEY).parts.pledge);
        LEDGER.facts = {}; placeStart("lane"); V.s(0.5);
        const ok = saveLoad(); PLAYING = true; drawNow(); V.s(2);
        const T = pledgeMan(), out = { ok, s, place: PLACE.id, phase: PLEDGE.phase, how: PLEDGE.how, at: [BODY.x, BODY.y, BODY.z].map(v => +v.toFixed(1)), line: HUD.line, best: PLEDGE.best, whole: PLEDGE.whole, tamo: T && !T.hidden, gun: GUN.id, shut: document.getElementById("tell").innerText };
        QUEST.on = false; return out;
      }, phase);
      say(r.ok && r.place === "pledge" && r.phase === phase && r.how === "secret" && r.line && (phase !== "run" || (r.at[1] > 3 && r.best >= 30)) && (phase !== "dark" || r.gun === "tack") && r.tamo === (phase !== "dark"), `a save in "${phase}" comes back there: ${r.line}`);
      if (loud) console.log(JSON.stringify(r));
    }
    if (want("well")) for (const how of ["bought", "stolen"]) {
      const r = await run(how => {
        V.halt(); for (const k of ["gun", "sethe", "tamo", "fell", "deal", "how"]) factSet("pledge." + k, false);
        factSet("tamo.up", false); factSet("tamo.won", how); factSet("story.knows.pawn", true); gearTake("tack"); gearGive("tackshell", 1, { quiet: true });
        playPart("well"); drawNow(); V.s(1); bodyPlace(11.7, -12.4, -1.57, 0); V.s(0.5);
        const T = HEIST.p, no = [];
        if (T) { T.hidden = how === "stolen"; if (how === "bought") personPlace(T, 12.42, -13.5, 1.5); }
        TAMO.gone = false; tamoDown();
        if (!PWELL.on) return "no shutter";
        const L = PWELL.L; let went = "";
        if (!V.s(40, () => PWELL.step === "open" && L.shut.up > 0.95)) return "the shutter stays shut " + PWELL.step;
        if (how === "bought" && !T.hidden) no.push("Tamo stands there still");
        if (!V.go(11.7, -15.4, 8, 0.4)) return "no way into the car " + [BODY.x, BODY.z];
        if (!V.use("Pull the chain")) return "no chain";
        let worst = 0, big = 0; const t0 = V.t;
        if (!V.s(60, () => PLACE.id === "pledge")) return "never down " + PWELL.step + worldReady("pledge");
        const ride = V.t - t0, at = [BODY.x, BODY.y, BODY.z];
        if (roomAt(BODY.x, 1, BODY.z) === undefined || at[0] > -0.3 || at[0] < -1.6) no.push("not in the car: " + at);
        if (PLEDGE.how !== how) no.push("how " + PLEDGE.how);
        drawNow(); V.s(8);
        if (!V.go(1.2, 9, 5, 0.5)) no.push("cannot step out " + [BODY.x, BODY.z]);
        const m = pledgeMan(); if (!!(m && !m.hidden) !== (how === "bought")) no.push("Tamo: " + !(m && m.hidden));
        pledgeSet("run"); PLEDGE.best = PLEDGE_UPS[11]; PLEDGE.pinned = how === "bought"; if (PLEDGE.pinned) factSet("pledge.tamo", "helped"); PLEDGE.freed = true; bodyPlace(1.2, 9.4, 3.1, PLEDGE_LV[3]); V.s(0.5);
        pledgeLeave();
        if (!V.s(120, () => PLACE.id === "well")) return "never up";
        V.s(4);
        if (!gearHas("tack") || gearHas("tackshell")) no.push("the gun");
        if (!fact("tamo.up")) no.push("tamoUp did not run");
        if (Math.abs(BODY.x - 11.85) > 1.5 || Math.abs(BODY.z + 13.75) > 1.5 || BODY.y) no.push("you stand at " + [BODY.x, BODY.y, BODY.z]);
        return no.length ? no.join(" | ") : `ok ride ${ride.toFixed(1)} s, end ${fact("tamo.end")}, change-over ${WORLD.swap.toFixed(0)} ms`;
      }, how);
      say(r.startsWith("ok"), `down from his back room and up again (${how}): ${r}`); await see("50-well-" + how);
    }
    if (want("cost")) {
      const r = await run(() => { playPart("pledge"); pledgeSet("dark"); V.s(20, () => PLEDGE.came); V.s(2); const o = {}, go = (n, f) => { let s = 0, w = 0; for (let i = 0; i < 300; i++) { time += 1 / 60; const t = performance.now(); pledgeTick(1 / 60); const d = performance.now() - t; s += d; } o[n] = +(s / 300).toFixed(2); }; go("dark"); pledgeSet("run"); go("run"); pledgeSet("river"); go("river"); return o; }); // prettier-ignore
      say(Object.values(r).every(v => v < 2), "its own work a frame, ms: " + JSON.stringify(r));
    }
  } finally { await b.close(); }
  process.exit(bad ? 1 : 0);
})(); // prettier-ignore
