// The Deep Pledge, played by code: node tools/grand-pledge.js [--only chain,edge,sneak,caught,talk,fight,down,stairs,save,lead,well,cost] [--pics DIR] [--size WxH] [-v] (NODE_PATH=$(npm root -g))
// Every way through and every end, one line each; `save`: from a save in the middle; `well`: down from Tamo's back room and up again, nothing loading.
require("./fast.js");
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
        useLook(bodyCam(1));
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
      if (!words) return !!PLEDGE.busy;
      const u = PLACE.uses.find(u => { if (u.off && u.off()) return; const a = val(u.at), w = second ? u.say2 && u.say2() : u.say && u.say(); return w && w.includes(words) && len3(a[0] - BODY.x, a[1] - BODY.y - 1.4, a[2] - BODY.z) < (u.near || 1.8) + 0.7; });
      if (!u) return false;
      second ? u.go2() : u.go();
      return true;
    },
    // the same with E held till it is done, eyes on it
    hold(words, most = 9) {
      V.s(2, () => V.use(words));
      const q = PLEDGE.busy;
      if (!q) return "nothing like: " + words;
      KEYS.KeyE = true;
      V.s(most, () => PLEDGE.busy !== q, () => { const a = val(q.at), e = USE_CAM.eye; BODY.yaw = Math.atan2(a[2] - e[2], a[0] - e[0]); BODY.pitch = Math.atan2(a[1] - e[1], len2(a[0] - e[0], a[2] - e[2])); });
      KEYS.KeyE = false;
      return PLEDGE.busy === q ? "never done: " + words : "";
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
    const open = (phase, facts = {}, more = {}) => run(([phase, facts, more]) => { V.halt(); V.log.length = 0; for (const k in facts) factSet(k, facts[k]); PLEDGE.how = facts["pledge.how"] || "bought"; for (const k of ["gun", "sethe", "tamo", "fell", "deal", "mirror", "books"]) factSet("pledge." + k, false); factSet("tamo.up", false); PLEDGE.back = ""; playPart("pledge"); if (phase !== "quiet") pledgeSet(phase); Object.assign(PLEDGE, more); V.s(0.2); drawNow(); V.s(0.8); }, [phase, facts, more]); // prettier-ignore
    // down, out along the chain, the mirror, back with it, the gun, and then they break in
    if (want("chain")) for (const how of ["bought", "stolen"]) { // prettier-ignore
      await open("quiet", { "pledge.how": how });
      const r = await run(() => {
        const t0 = V.t, no = [];
        if (!/chain/.test(HUD.line || "")) V.s(1), /chain/.test(HUD.line || "") || no.push("no task: " + HUD.line);
        V.s(3); V.go(3.3, 9, 8, 0.25); BODY.yaw = 0; BODY.pitch = 0.2; V.s(0.3);
        if (!V.use("Take hold of the chain")) return "nothing to take hold of";
        if (!V.s(40, () => PLEDGE.hang.s < PHANG.knot + 0.3, () => { BODY.yaw = 0; KEYS.KeyW = true; })) return "never at the mirror " + PLEDGE.hang.s;
        V.halt();
        const e = V.hold("Pull the mirror loose", 8); if (e) return e;
        if (!V.s(20, () => !PLEDGE.hang)) return "not carried back";
        V.s(1);
        if (BODY.y > 0.1) no.push("hangs in the air");
        if (!V.s(20, () => V.use("Take your gun"))) return "no gun";
        V.s(2);
        if (GUN.id !== "tack" || !GUN.have.includes("tack")) no.push("not in your hand: " + GUN.id);
        const took = V.t - t0;
        V.go(1.2, 9, 8, 0.4); V.go(-0.9, 8.9, 8, 0.4);
        if (!V.s(45, () => PLEDGE.phase === "dark" || (V.use("Pull the chain"), PLEDGE.phase === "dark"))) return "nobody breaks in";
        if (!V.s(60, () => PLEDGE.came)) return "they never come down";
        if (!V.s(20, () => PLEDGE.foes.filter(f => !f.off || f.asMan).length === 3)) no.push("not three of them");
        return no.length ? no.join(" | ") : `ok, gun after ${took.toFixed(0)} s, they are down after ${(V.t - t0).toFixed(0)} s`;
      });
      say(r.startsWith("ok"), `the chain (${how}): ${r}`); await see("10-chain-" + how);
    }
    if (want("edge")) {
      await open("quiet");
      const r = await run(() => { V.s(2); const hp = FIGHT.hp; bodyPlace(6, 9, 0, 0); BODY.y = 0.5; if (!V.s(5, () => /caught you/.test(document.getElementById("tell").innerText))) return "falls for ever " + BODY.y; V.s(0.5); return BODY.y > -0.1 && FIGHT.hp >= hp - 1.01 && !FIGHT.down ? "ok" : "hurt " + [hp, FIGHT.hp, BODY.y]; });
      say(r === "ok", "over the edge: the pipes catch you: " + r);
    }
    const night = async (facts, more) => { await open("dark", facts, more); await run(() => V.s(90, () => PLEDGE.came && PLEDGE.foes.every(f => !f.off || f.asMan))); };
    // along the chain to the top gallery. kick: he may get hold of you
    const climb = () => run(() => {
      bodyPlace(3.3, 9, 0, 0); BODY.pitch = 0.2; V.s(0.4);
      if (!V.s(3, () => V.use("Climb up the chain"))) return "nothing to climb";
      let held = 0;
      const ok = V.s(60, () => PLEDGE.landed || PLEDGE.phase === "run", () => { BODY.yaw = 0; KEYS.KeyW = true; if (PLEDGE.grab) (held++, held % 30 === 0 && moveLeap()); });
      V.halt(); V.held = held;
      return ok ? "" : "never at the top: " + (PLEDGE.hang ? PLEDGE.hang.s : "fell off");
    });
    // the run up. help: whom you stop for
    const up = help => run(help => {
      if (!V.s(30, () => PLEDGE.phase === "run" && !PLEDGE.stride && !PLEDGE.hang)) return "it did not break (" + PLEDGE.phase + ")";
      if (Math.abs(BODY.y - PLEDGE_LV[2]) > 0.3) return "not on the second gallery: " + BODY.y;
      const t0 = V.t; V.fast = true;
      if (help.includes("sethe")) { V.go(18.3, 6.3, 9, 0.4); const e = V.hold("Pull the rack"); if (e) return e; if (!PLEDGE.freed) return "Sethe still lies there"; V.s(2); }
      for (let i = 7; i < PLEDGE_UP.length; i++) {
        const q = PLEDGE_UP[i];
        if (i === 11 && help.includes("tamo") && pledgeWith()) { V.go(1.35, 12.2, 9, 0.4); const e = V.hold("Lift the rack"); if (e) return e; if (!PLEDGE.pinned) return "Tamo still lies there"; V.s(1); V.go(1.75, 10.6, 5, 0.4); }
        if (!V.go(q[0], q[2], 16, 0.6)) return `stuck on the way to ${q} at ${[BODY.x, BODY.y, BODY.z].map(v => v.toFixed(1))}`;
        if (FIGHT.down) return "down on the way up";
        if (Math.abs(BODY.y - q[1]) > 0.8) return `fell before ${q}: ${[BODY.x, BODY.y, BODY.z].map(v => v.toFixed(1))}`;
      }
      V.fast = false; V.took = V.t - t0;
      BODY.yaw = Math.PI; BODY.pitch = 0;
      if (!V.use("Climb")) return "no ladder at " + [BODY.x, BODY.y, BODY.z].map(v => v.toFixed(1));
      KEYS.KeyW = true;
      if (!V.s(150, () => PLACE.id === "well")) return "never up the ladder";
      V.halt(); V.s(0.5);
      const e = V.hold("", 6); if (e) return "the shutter: " + e;
      V.s(1); V.go(11.8, -13.5, 6); V.s(2);
      return "";
    }, help); // prettier-ignore
    const top = async (name, want2, help = "tamo sethe") => {
      const e = await up(help);
      if (!e) await run(() => V.s(150, () => PLACE.id === "well" && !PLEDGE.on));
      const r = await run(() => ({ place: PLACE.id, gun: fact("pledge.gun"), sethe: fact("pledge.sethe"), tamo: fact("pledge.tamo"), deal: fact("pledge.deal"), fell: fact("pledge.fell"), has: gearHas("tack"), took: V.took || 0, over: PLEDGE.over, hand: GUN.id, log: V.log.slice(-12) }));
      const ok = !e && r.place === "well" && r.has && r.over && r.fell && Object.entries(want2).every(([k, v]) => r[k] === v);
      say(ok, `${name}: ${e || `up in ${r.took.toFixed(0)} s; gun ${r.gun}, Sethe ${r.sethe}, Tamo ${r.tamo}${r.deal ? ", deal " + r.deal : ""}`}`);
      if (loud || !ok) console.log(JSON.stringify(r));
    };
    if (want("sneak")) for (const [how, help, sethe, tamo, gun] of [["bought", "tamo sethe", "friend", "helped", "yours"], ["bought", "", "caught", "left", "fled"], ["stolen", "sethe", "friend", "above", "yours"]]) { // prettier-ignore
      await night({ "pledge.how": how });
      // (among the coats they walk past you)
      const hid = await run(() => { bodyPlace(2.6, 6.6, 1, 0); let n = 0; V.s(12, null, () => PLEDGE.foes.some(f => f.awake) && n++); return n; });
      say(!hid, "still among the coats: nobody sees you");
      const e = await climb();
      if (e) { say(false, e); continue; }
      await top(`up the chain (${how}), ${help || "nobody"} helped`, { sethe, tamo, gun }, help);
    }
    // seen on the chain: he runs under you and holds your foot; two kicks and you are off. Who does nothing is pulled down
    if (want("caught")) for (const kick of [true, false]) { // prettier-ignore
      await night({ "pledge.how": "stolen" });
      const r = await run(kick => {
        bodyPlace(3.3, 9, 0, 0); BODY.pitch = 0.2; V.s(0.4);
        if (!V.s(3, () => V.use("Climb up the chain"))) return "nothing to climb";
        V.s(1); pledgeSpotted(pledgeFoe("mott"));
        if (!V.s(20, () => PLEDGE.grab)) return "he never gets there";
        if (!kick) return V.s(8, () => !PLEDGE.hang) ? "ok" : "he only holds on";
        V.s(0.6); moveLeap(); V.s(0.5); moveLeap(); V.s(0.2);
        if (PLEDGE.grab) return "he will not let go";
        KEYS.KeyW = true; const ok = V.s(40, () => PLEDGE.landed, () => (BODY.yaw = 0)); V.halt();
        return ok ? "ok" : "not away: " + (PLEDGE.hang && PLEDGE.hang.s);
      }, kick);
      say(r === "ok", `he has your foot, ${kick ? "you kick" : "you do nothing"}: ${r}`);
    }
    if (want("talk")) for (const [name, facts, pick, want2] of [
      ["her word for the guards", {}, "I'll tell the guards", { deal: "job", sethe: "friend", gun: "shared" }],
      ["a guard beside her", { "you.from": "guard" }, "I was a guard too", { deal: "job", sethe: "friend", gun: "shared" }],
      ["eight cells", {}, "Eight cells", { deal: "cells", sethe: "gone", gun: "shared" }],
    ]) { // prettier-ignore
      await run(() => { QUEST.cells = 12; });
      await night({ "pledge.how": "traded", "you.from": "hauler", ...facts });
      const e = await run(pick => {
        const f = pledgeFoe("sethe");
        for (let i = 0; i < 40 && !V.use("Step out"); i++) { bodyPlace(f.p.x + 2, f.p.z - 1.6 < 14 ? 15 : f.p.z - 1.6, 2, 0); V.s(0.3); }
        if (!PLEDGE.peace) return "she does not listen " + f.p.pos[0] + " " + f.p.pos[2];
        if (!V.s(20, () => TALK.on && TALK.ready)) return "she says nothing";
        if (TALK.opts.length > 4) return TALK.opts.length + " answers";
        const e = V.talk(pick); if (e) return e;
        V.s(20, () => !TALK.on, () => TALK.on && !TALK.ready && Math.random() < 0.02 && talkNext());
        return V.s(20, () => PLEDGE.leave) ? "" : "nobody runs";
      }, pick);
      if (e) { say(false, name + ": " + e); continue; }
      const c = await climb(); if (c) { say(false, name + ": " + c); continue; }
      await top("talk, " + name, want2);
    }
    if (want("fight")) for (const [name, help, want2] of [["and freed", "tamo sethe", { sethe: "beaten", gun: "fought" }], ["and left", "tamo", { sethe: "dead", gun: "fought" }]]) { // prettier-ignore
      await night({ "pledge.how": "force", "you.from": "tinker" });
      const e = await run(() => {
        if (GUN.id !== "tack") return "the gun is not in your hand " + GUN.id;
        let t = 0;
        V.go(1.2, 5.2, 6, 0.5);
        foeWake(PLEDGE.foes[1], true);
        const ok = V.s(70, () => pledgeFoe("sethe").knee, () => {
          const f = PLEDGE.foes.filter(f => !f.dead && !f.off && !f.knee && f.line).sort((a, b) => len2(a.p.x - BODY.x, a.p.z - BODY.z) - len2(b.p.x - BODY.x, b.p.z - BODY.z))[0];
          FIGHT.hp = FIGHT.max; if (f) { BODY.yaw = Math.atan2(f.p.z - BODY.z, f.p.x - BODY.x); BODY.pitch = Math.atan2(f.p.chest.p[1] - BODY.y - 1.62, len2(f.p.x - BODY.x, f.p.z - BODY.z)); }
          if (GUN.load[GUN.id] === 0) gunReload();
          if (f && (t += 1) % 14 === 0) GUN.asked = 0.1;
        });
        if (!ok) return "nobody wins: " + PLEDGE.foes.map(f => [f.post.id, f.hp.toFixed(1), f.dead, f.awake, f.state, f.p.x.toFixed(1), f.p.z.toFixed(1)].join(" ")).join("; ") + " way " + PLEDGE.way + PLEDGE.phase;
        V.s(6);
        return /cut the chain/.test(HUD.line) ? "" : "she gave up, and nothing says what now: " + HUD.line;
      });
      say(!e, "a fight in the dark " + e);
      const c = e ? "" : await climb(); if (c) say(false, c);
      if (!e && !c) await top("fight, " + name, want2, help);
    }
    if (want("down")) {
      await night({ "pledge.how": "bought" });
      const r = await run(() => { foeWake(PLEDGE.foes[1], true); foeHurt(PLEDGE.foes[2], 9, [1, 0, 0], [0, 1, 0]); if (!V.s(60, () => FIGHT.down > 0)) return "never down"; V.s(4); if (FIGHT.down) fightAgain(); V.s(1); const a = [PLACE.id, PLEDGE.phase, FIGHT.hp === FIGHT.max, GUN.id === "tack", BODY.z < 8]; V.s(60, () => PLEDGE.came); a.push(PLEDGE.foes.filter(f => f.asMan || (!f.off && !f.dead)).length); return JSON.stringify(a); });
      say(r === '["pledge","dark",true,true,true,3]', "beaten in the dark: again from the coats " + r);
    }
    // up the stairs on your own feet, behind their backs: it breaks there too
    if (want("stairs")) {
      await night({ "pledge.how": "stolen" });
      const r = await run(() => { PLEDGE.grace = 99; bodyPlace(9.4, 17.1, 3.1, 0); V.fast = true; for (let i = 1; i < 6; i++) if (!V.go(PLEDGE_UP[i][0], PLEDGE_UP[i][2], 14, 0.6)) return "stuck before " + PLEDGE_UP[i]; V.fast = false; return V.s(12, () => PLEDGE.phase === "run") ? "ok" : PLEDGE.phase; });
      say(r === "ok", "by the stairs, unseen: " + r);
    }
    if (want("save")) for (const phase of ["quiet", "river", "dark", "run"]) {
      await open(phase, { "pledge.how": "secret" });
      const r = await run(phase => {
        V.s(3); QUEST.on = true; QUEST.step = "gun"; factSet("tamo.won", "secret");
        if (phase === "run") PLEDGE.best = 30;
        if (phase === "dark") { V.s(3); }
        saveNow(); const s = JSON.stringify(saveRead(SAVE_KEY).parts.pledge);
        LEDGER.facts = {}; placeStart("lane"); V.s(0.5);
        const ok = saveLoad(); PLAYING = true; drawNow(); V.s(2);
        const T = pledgeMan(), out = { ok, s, place: PLACE.id, phase: PLEDGE.phase, how: PLEDGE.how, at: [BODY.x, BODY.y, BODY.z].map(v => +v.toFixed(1)), line: HUD.line, best: PLEDGE.best, whole: PLEDGE.whole, tamo: T && !T.hidden, gun: GUN.id, shut: document.getElementById("tell").innerText };
        QUEST.on = false; return out;
      }, phase);
      say(r.ok && r.place === "pledge" && r.phase === phase && r.how === "secret" && r.line && (phase !== "run" || (r.at[1] > 3 && r.best >= 30)) && (phase !== "dark" || r.gun === "tack") && r.tamo === (phase !== "dark"), `a save in "${phase}" comes back there: ${r.line}`);
      if (loud) console.log(JSON.stringify(r));
    }
    // from his own scene: he comes round his counter, you go after him through the coats, he runs the shutter up
    if (want("lead")) for (const how of ["bought", "traded", "secret", "stolen", "force"]) {
      const r = await run(how => {
        V.halt(); if (TALK.on) ((TALK.done = null), talkShut());
        ledgerIn({}); factSet("you.from", "hauler"); factSet("tamo.shown"); playPart("well"); QUEST.cells = 9; bodyPlace(11.75, -7.75, -1.57, 0); drawNow(); V.s(1);
        const no = [], alone = ["stolen", "force"].includes(how);
        if (!alone) {
          factSet("heist.paid", how === "bought" ? 21 : 0); HEIST.lies = how; heistCarry(false); heistYours(); V.s(1.2);
          for (let i = 0; i < 40 && TALK.on; i++) { V.s(0.5); if (TALK.on) TALK.ready ? talkPick(TALK.opts.length - 1) : talkNext(); }
          if (fact("tamo.won") !== how) return "won: " + fact("tamo.won");
          V.s(6);
          if (!V.path([[14.45, -7.7], [14.45, -9.4], [13.65, -10.3], [13.65, -11.7], [12.9, -12.7]], 12)) return "no way round the counter " + [BODY.x, BODY.z];
        } else { factSet("tamo.won", how); factSet("heist.key"); gearGive("tackshell", 1, { quiet: true }); if (how === "force") factSet("heist.tamo", "robbed"); if (HEIST.p) HEIST.p.hidden = true; bodyPlace(11.75, -13.5, -1.57, 0); V.s(1); if (!V.use("long key")) return "no lock"; }
        const t0 = V.t;
        if (!V.s(60, () => PWELL.on)) return "he never opens it, lead " + TAMO.lead;
        if (!V.s(45, () => PWELL.step === "open" && PWELL.L.shut.up > 0.95)) return "shut: " + PWELL.step;
        const wait = V.t - t0;
        if (!V.go(11.7, -13.6, 8, 0.4) || !V.go(11.7, -15.4, 8, 0.4)) return "no way in " + [BODY.x, BODY.z];
        if (!V.use("Pull the chain")) return "no chain";
        if (!V.s(60, () => PLACE.id === "pledge")) return "never down";
        V.s(8.5);
        if (PLEDGE.how !== how || fact("pledge.how") !== how) no.push("how " + PLEDGE.how);
        const m = pledgeMan(); if (!!(m && !m.hidden) === alone) no.push("Tamo here: " + !!(m && !m.hidden));
        if (!V.go(1.2, 9, 5, 0.5)) no.push("cannot step out");
        return no.length ? no.join(" | ") : `ok, the lift is yours after ${wait.toFixed(0)} s, line "${HUD.line}"`;
      }, how);
      say(r.startsWith("ok"), `his own door (${how}): ${r}`);
    }
    if (want("well")) for (const how of ["bought", "traded", "secret", "stolen", "force"]) {
      const r = await run(how => {
        V.halt(); for (const k of ["gun", "sethe", "tamo", "fell", "deal", "how"]) factSet("pledge." + k, false);
        factSet("tamo.up", false); factSet("tamo.won", how); factSet("story.knows.pawn", true); gearTake("tack"); gearGive("tackshell", 1, { quiet: true });
        playPart("well"); drawNow(); V.s(1); bodyPlace(11.7, -12.4, -1.57, 0); V.s(0.5);
        const T = HEIST.p, no = [];
        if (T) { T.hidden = ["stolen", "force"].includes(how); if (!T.hidden) personPlace(T, 12.42, -13.5, 1.5); }
        TAMO.gone = false; tamoDown();
        if (!PWELL.on) return "no shutter";
        const L = PWELL.L; let went = "";
        if (!V.s(40, () => PWELL.step === "open" && L.shut.up > 0.95)) return "the shutter stays shut " + PWELL.step;
        if (T && !T.hidden) no.push("Tamo stands there still");
        if (!V.go(11.7, -15.4, 8, 0.4)) return "no way into the car " + [BODY.x, BODY.z];
        if (!V.use("Pull the chain")) return "no chain";
        let worst = 0, big = 0; const t0 = V.t;
        if (!V.s(60, () => PLACE.id === "pledge")) return "never down " + PWELL.step + worldReady("pledge");
        const ride = V.t - t0, at = [BODY.x, BODY.y, BODY.z];
        if (roomAt(BODY.x, 1, BODY.z) === undefined || at[0] > -0.3 || at[0] < -1.6) no.push("not in the car: " + at);
        if (PLEDGE.how !== how) no.push("how " + PLEDGE.how);
        drawNow(); V.s(8);
        if (!V.go(1.2, 9, 5, 0.5)) no.push("cannot step out " + [BODY.x, BODY.z]);
        const m = pledgeMan(); if (!!(m && !m.hidden) !== !["stolen", "force"].includes(how)) no.push("Tamo: " + !(m && m.hidden));
        pledgeSet("run"); PLEDGE.best = PLEDGE_UPS[11]; PLEDGE.pinned = pledgeWith(); if (PLEDGE.pinned) factSet("pledge.tamo", "helped"); PLEDGE.freed = true; bodyPlace(1.2, 9.4, 3.1, PLEDGE_LV[3]); V.s(0.5);
        pledgeLeave(); KEYS.KeyW = true;
        if (!V.s(120, () => PLACE.id === "well")) return "never up";
        V.halt(); V.s(0.5);
        { const e = V.hold("", 6); if (e) no.push("the shutter: " + e); }
        V.s(1); V.go(11.8, -13.5, 6); V.s(4);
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
