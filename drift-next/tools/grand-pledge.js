// The Deep Pledge, played by code: node tools/grand-pledge.js [--only ways,save,well,fight] [--pics DIR] [--size WxH] [-v] (NODE_PATH=$(npm root -g))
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
    if (want("river")) {
      await open("quiet");
      await run(() => { V.s(8); V.path([[1.0, 9.6], [1.0, 11.2]]); V.s(30, () => PLEDGE.lever); V.s(3); V.go(0.7, 12.6); });
      say(await run(() => !V.hold("Throw")), "down, past the shelves, to the lever, " + (await run(() => V.t.toFixed(0))) + " s");
      let i = 0;
      await run(() => { V.path([[0.95, 11.7], [3.3, 10.8]]); BODY.yaw = -0.35; BODY.pitch = 0.25; });
      for (const t of [0.6, 1, 1, 1, 1.6, 2.4, 2]) { await run(t => V.s(t), t); await see("1" + i++ + "-wakes"); } // prettier-ignore
      await run(() => { V.s(3); V.path([[1.3, 10.0]]); BODY.yaw = -0.2; V.s(8); }); await see("20-river");
      say(await run(() => V.s(70, () => PLEDGE.jam === "stuck")), "the rail sticks");
      await run(() => V.s(2)); await see("20a-stuck");
      say(await run(() => (V.go(3.6, 8.8, 9, 0.4), V.use("Take the chain"))), "out along the chain");
      await run(() => { BODY.yaw = 0; BODY.pitch = 0.1; KEYS.KeyW = true; V.s(4, () => PLEDGE.hang.s < 18.4); }); await see("20b-out");
      const h = await run(() => { V.s(40, () => PLEDGE.hang.s < 16.1, () => { BODY.yaw = 0; KEYS.KeyW = !PLEDGE.hang.warn; }); V.halt(); BODY.pitch = 0.15; V.s(0.3); return [PLEDGE.hang.s, PLEDGE.slips]; });
      await see("20c-at-the-mirror");
      say(h[0] < 16.2 && !h[1], "still when it creaks: no slip " + h);
      say(await run(() => !V.hold("Work the hooks")), "hands on the hooks");
      await run(() => { V.s(6, () => PLEDGE.jam === "free"); BODY.yaw = 2.6; BODY.pitch = 0; V.s(1.4); }); await see("20d-riding-in");
      await run(() => V.s(9, () => !PLEDGE.hang)); await run(() => { V.s(20, () => pledgeKnotS() > 22.4); const k = PLACE.L.knot.at; V.go(1.5, k[2], 4, 0.4); BODY.yaw = 0; });
      say(await run(() => (V.s(4, () => V.use("Lift the mirror")), (KEYS.KeyE = true), V.s(12, () => PLEDGE.jam === "down", () => { const a = PLEDGE.busy && val(PLEDGE.busy.at); if (!a) return; BODY.yaw = Math.atan2(a[2] - BODY.z, a[0] - BODY.x); KEYS.KeyW = len2(a[0] - BODY.x, a[2] - BODY.z) > 1; }), V.halt(), (KEYS.KeyE = false), V.s(1), PLEDGE.jam === "down" && fact("pledge.mirror") === "saved" && BODY.y < 0.1)), "the mirror is in the lift " + (await run(() => [PLEDGE.jam, fact("pledge.mirror"), PCARRY.on, PCARRY.k, BODY.x, BODY.y, BODY.z, pledgeKnotS()].join(" "))));
      await run(() => { bodyPlace(1.2, 9.2, 3.1, 0); BODY.pitch = -0.1; V.s(0.2); }); await see("20e-in-the-lift");
      await run(() => { V.s(60, () => pledgeCradle().s > 21.5); const m = pledgeCradle(); V.go(1.5, m.at[2] - 0.6, 3); BODY.yaw = Math.atan2(m.at[2] - BODY.z, m.at[0] - BODY.x); }); await see("21-cradle");
      say(await run(() => V.s(6, () => V.use("Take 2291"))), "2291 off its hook");
      say(await run(() => (V.s(2), !PLACE.L.held.hidden && V.path([[1.3, 6], [1.3, 2.5]]))), "with it in your hand towards the bench"); await see("22-bench");
      say(await run(() => V.s(14, () => PLEDGE.phase === "dark")), "and on the way the lamps go");
      say(await run(() => !V.hold("Lay it")), "fitted by feel before they are down");
      await run(() => V.s(30, () => PLEDGE.came)); await see("23-dark");
      say(await run(() => PLEDGE.came && PLEDGE.foes.filter(f => !f.off).length === 3), "the lamps go, three come down");
    }
    // the other two ways to get the rail loose, and slipping
    if (want("jam")) for (const [how, from] of [["drop", "hauler"], ["teeth", "tinker"], ["slip", "thief"]]) { // prettier-ignore
      await open("river", { "you.from": from, "pledge.mirror": false });
      const r = await run(how => {
        PFLOW.s = 7 * 1.1 + 13.5;
        if (!V.s(12, () => PLEDGE.jam === "stuck")) return "it does not stick";
        if (how === "slip") { V.go(3.6, 8.8, 9, 0.4); if (!V.use("Take the chain")) return "no chain"; KEYS.KeyW = true; V.s(16, () => PLEDGE.slips > 1, () => (BODY.yaw = 0)); V.halt(); return PLEDGE.slips > 1 && PLEDGE.hang ? "ok" : "no slip"; }
        V.path([[1.3, 11.4], [0.7, 11.9], [0.7, 12.6]]);
        if (how === "drop" ? V.hold("Throw it all") : !V.use("Back it off", true)) return "no such lever";
        V.s(14, () => (how === "drop" ? PLEDGE.jam === "gone" && !PLEDGE.drop : pledgeKnotS() > 22));
        if (how === "drop") return fact("pledge.mirror") === "dropped" && PFLOW.v > 0.5 ? "ok" : "it hangs still " + PFLOW.v;
        V.s(60, () => PLEDGE.jam === "gone");
        return fact("pledge.mirror") === "lost" ? "ok" : "it did not go round " + fact("pledge.mirror");
      }, how);
      say(r === "ok", `the stuck rail, ${how}: ${r}`); await see("25-" + how);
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
      if (!V.s(30, () => PLEDGE.phase === "run")) return "it did not break (" + PLEDGE.phase + ")";
      if (help.includes("short")) { PLEDGE.freed = PLEDGE.pinned = true; factSet("pledge.tamo", "helped"); PLEDGE.best = PLEDGE_UPS[11] - 1; bodyPlace(1.2, 10, -1.5, PLEDGE_LV[3]); V.s(0.5); }
      const t0 = V.t, hp = FIGHT.hp; V.fast = true;
      if (BODY.y < 1 && BODY.x < 4.4) { V.go(1.3, 11.4, 9, 0.6); V.go(3.3, 14.9, 9, 0.6); }
      for (let i = 0; i < PLEDGE_UP.length; i++) {
        const q = PLEDGE_UP[i];
        if (q === PLEDGE_UP[0] && BODY.y > 1) continue;
        if (PLEDGE_UPS[i] < PLEDGE.best - 0.5) continue;
        if (i === 7 && !PLEDGE.books) {
          V.go(18.6, 9.7, 9, 0.5); V.s(3, () => PLACE.L.books.k >= 1); V.go(18.6, 9.7, 3, 0.4);
          if (help.includes("books")) for (let n = 0; n < 5 && !PLEDGE.books; n++) {
            if (!V.s(2, () => V.use("ift"))) return "no shelf to lift";
            KEYS.KeyE = true;
            const f = PLACE.L.after, low = () => f.k === 0 && f.warn < 0.9;
            V.s(7, () => !PLEDGE.busy || low(), () => { const a = PLEDGE.busy && val(PLEDGE.busy.at); if (a) ((BODY.yaw = Math.atan2(a[2] - BODY.z, a[0] - BODY.x)), (BODY.pitch = -0.3)); });
            KEYS.KeyE = false;
            if (low()) (V.go(18.2, 8.3, 2), V.s(1.6), V.go(18.6, 9.7, 5, 0.4));
          }
          else V.use("Push it over", true);
          if (!PLEDGE.books) return "the shelf still lies there";
          V.s(1.6);
        }
        if (!V.go(q[0], q[2], 16, 0.6)) return `stuck on the way to ${q} at ${[BODY.x, BODY.y, BODY.z].map(v => v.toFixed(1))}`;
        if (FIGHT.down) return "down on the way up";
        if (Math.abs(BODY.y - q[1]) > 0.8) return `fell before ${q}: ${[BODY.x, BODY.y, BODY.z].map(v => v.toFixed(1))}`;
        if (i === 2 && help.includes("tamo") && pledgeWith()) { V.go(1.5, 4.9, 9, 0.5); { const e = V.hold("Lift the rack"); if (e) return e; } if (!PLEDGE.pinned) return "Tamo still lies there"; V.s(3); }
        if (i === 6 && help.includes("sethe")) { V.go(18.6, 4.2, 9, 0.5); { const e = V.hold("Get the chain"); if (e) return e; } if (!PLEDGE.freed) return "Sethe still hangs there"; V.s(3.5); }
      }
      V.fast = false; V.took = V.t - t0;
      if (!V.use("Climb")) return "no ladder at " + [BODY.x, BODY.y, BODY.z].map(v => v.toFixed(1));
      KEYS.KeyW = true;
      if (!V.s(150, () => PLACE.id === "well")) return "never up the ladder";
      V.halt(); V.s(0.5);
      const e = V.hold("", 6); if (e) return "the shutter: " + e;
      V.s(1); V.go(11.8, -13.5, 6); V.s(2);
      return "";
    }, help); // prettier-ignore
    const top = async (name, want2, help = "tamo sethe books") => {
      const e = await up(help);
      if (!e) await run(() => V.s(150, () => PLACE.id === "well" && !PLEDGE.on));
      const r = await run(() => ({ place: PLACE.id, gun: fact("pledge.gun"), sethe: fact("pledge.sethe"), tamo: fact("pledge.tamo"), books: fact("pledge.books"), deal: fact("pledge.deal"), has: gearHas("tack"), shell: gearHas("tackshell"), over: pledgeOver(), hp: FIGHT.hp, took: V.took, log: V.log.splice(0), at: [BODY.x, BODY.z] })); // prettier-ignore
      const ok = !e && r.place === "well" && r.has && !r.shell && r.over && Object.entries(want2).every(([k, v]) => r[k] === v);
      say(ok, `${name}: ${e || `up in ${r.took.toFixed(0)} s; gun ${r.gun}, Sethe ${r.sethe}, Tamo ${r.tamo}, books ${r.books}${r.deal ? ", deal " + r.deal : ""}`}`);
      if (loud || !ok) console.log(JSON.stringify(r));
    };
    if (want("sneak")) for (const [help, sethe, tamo, gun] of [["tamo sethe books", "friend", "helped", "yours"], ["", "caught", "left", "fled"]]) { // prettier-ignore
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
    if (want("talk")) for (const [name, facts, picks, acts, want2] of [
      ["the plate", {}, ["You came down", "Look at it"], ["Hold the number", "Let her take"], { deal: "gun", sethe: "friend", gun: "shared" }],
      ["stand next to her", { "tamo.sethe": "promised" }, ["Look at it"], ["Hold the number", "F", "I'll stand"], { deal: "job", sethe: "friend" }],
      ["the ninth gate", { "you.from": "guard" }, ["Look at it"], ["Hold the number", "F", "What gate"], { deal: "job", sethe: "friend" }],
      ["eight cells", { "tamo.sethe": "sold" }, ["Eight cells"], [], { deal: "cells", sethe: "gone" }],
      ["let me by", {}, ["Look at it"], ["Hold the number", "F", "Now let me by"], { deal: "gun", sethe: "friend" }],
    ]) { // prettier-ignore
      await run(() => { QUEST.cells = 12; factSet("tamo.sethe", false); });
      await night({ "pledge.how": "traded", "you.from": "hauler", ...facts });
      const e = await run(([picks, acts]) => {
        const f = pledgeFoe("sethe");
        for (let i = 0; i < 40 && !V.use("Step out"); i++) { bodyPlace(f.p.x + 2, f.p.z - 1.6 < 14 ? 15 : f.p.z - 1.6, 2, 0); V.s(0.3); }
        if (!PLEDGE.peace) return "she does not listen " + f.p.pos[0] + " " + f.p.pos[2];
        V.s(4);
        const ask = (...w) => (V.use("Say something", true) ? V.talk(...w) : "she won't be asked");
        let e = ask(...picks);
        for (let i = 0; !e && i < acts.length; i++) { V.s(3, () => !TALK.on); V.s(1); if (acts[i] === "F") (V.s(5), (e = ask(acts[++i]))); else (V.s(acts[i].startsWith("Let") ? 5 : 0.1), (e = V.hold(acts[i]))); }
        return e;
      }, [picks, acts]);
      if (e) { say(false, name + ": " + e); continue; }
      await top("talk, " + name, want2, name === "the plate" ? undefined : "short");
    }
    if (want("fight")) for (const [name, help, want2] of [["and freed", "tamo sethe", { sethe: "beaten", gun: "fought" }], ["and left", "tamo", { sethe: "dead", gun: "fought" }]]) { // prettier-ignore
      await run(() => { QUEST.cells = 12; });
      await night({ "pledge.how": "force", "you.from": "tinker" });
      const e = await run(() => {
        V.go(1.3, 2.4, 8, 0.4);
        if (V.hold("Lay it")) return "nothing to fit";
        V.s(1);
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
      await run(() => { V.s(6, () => PLEDGE.phase === "run"); bodyPlace(9.6, 17.1, 3.1, 0); V.fast = true; V.go(3.4, 17.1, 8, 0.5); V.go(1.5, 16.4, 8, 0.5); BODY.yaw = -0.9; BODY.pitch = 0.05; V.s(0.1); }); await see("70-run");
      await run(() => { V.go(1.5, 7.4, 12, 0.5); BODY.yaw = -1.7; BODY.pitch = -0.25; V.s(0.1); }); await see("71-pinned");
      await run(() => { V.go(1.5, 4.9, 9, 0.5); V.hold("Lift the rack"); V.s(3); }); await see("72-helped");
      await run(() => { V.go(1.5, 1.3, 9, 0.5); V.go(7.6, 1, 12, 0.5); V.go(12.6, 1, 12, 0.5); V.go(18.2, 1.3, 12, 0.5); BODY.yaw = 1.35; BODY.pitch = -0.2; V.s(0.1); }); await see("73-sethe");
      await run(() => { V.go(18.4, 3.9, 9, 0.4); BODY.yaw = 1.1; BODY.pitch = -0.35; V.s(0.3); }); await see("74-arm");
      await run(() => { V.hold("Get the chain"); V.s(4.5); V.go(18.2, 10.8, 12, 0.5); V.go(19.1, 15.9, 12, 0.5); BODY.yaw = -2.3; BODY.pitch = -0.4; V.s(0.1); }); await see("75-down");
      await run(() => { V.go(18.6, 16.8, 9, 0.5); BODY.yaw = Math.PI; V.s(1); BODY.pitch = -0.1; V.s(0.1); }); await see("76-top");
    }
    if (want("pictures")) { // the good ones: --pics DIR --size 960x540
      await open("river", { "you.from": "hauler" });
      await run(() => { document.getElementById("tell").hidden = true; V.s(70, () => PLEDGE.jam === "stuck"); V.go(3.6, 8.8, 9, 0.4); V.use("Take the chain"); V.s(40, () => PLEDGE.hang.s < 16.1, () => { BODY.yaw = 0; KEYS.KeyW = !PLEDGE.hang.warn; }); V.halt(); BODY.pitch = 0.15; V.s(0.3); }); await see("2-out-to-the-mirror");
      await run(() => { pledgeUnjam("hand"); V.s(12, () => !PLEDGE.hang); PLEDGE.jam = "gone"; });
      await run(() => { document.getElementById("tell").hidden = true; const m = pledgeCradle(); PFLOW.s = 9 * 1.1 + 24; V.s(0.8); bodyPlace(m.at[0] - 1.25, m.at[2] - 0.35, 0, 0); BODY.yaw = Math.atan2(m.at[2] - BODY.z, m.at[0] - BODY.x) + 0.15; BODY.pitch = 0.04; V.s(0.05); }); await see("3-number-2291-comes");
      await run(() => { bodyPlace(1.5, 10.2, -0.35, 0); BODY.pitch = 0.16; V.s(0.1); }); await see("1-the-river");
      await open("dark");
      await run(() => { V.s(90, () => PLEDGE.came); V.s(4); bodyPlace(3.4, 14.9, 0.25, 0); BODY.yaw = Math.atan2(PLEDGE.foes[0].p.z - 14.9, PLEDGE.foes[0].p.x - 3.4); V.s(0.1); }); await see("4-three-lamps-in-the-dark");
      await run(() => { for (const f of PLEDGE.foes) f.stay = 99; bodyPlace(10, 2.9, 1.57, 0); V.s(9, () => V.use("Hang on")); V.s(3.6); BODY.yaw = 1.1; BODY.pitch = -0.1; V.s(0.1); }); await see("5-over-the-drop-with-the-coats");
      await run(() => { V.s(30, () => !PLEDGE.ride, () => { KEYS.KeyA = time % 2 < 1; }); V.halt(); }); await open("dark");
      await run(() => { V.s(40, () => PLEDGE.came); V.s(8); for (const f of PLEDGE.foes) f.stay = 99; bodyPlace(9.6, 15.7, -1.5, 0); PLEDGE.way = "quiet"; pledgeBreak(); V.s(5.5); BODY.yaw = -1.5; BODY.pitch = 0.15; V.s(0.1); }); await see("6-the-chain-is-down");
      await run(() => { V.s(12, () => PLEDGE.phase === "run"); bodyPlace(9.6, 17.1, 3.1, 0); V.fast = true; V.go(3.4, 17.1, 8, 0.5); V.go(1.5, 16.4, 8, 0.5); BODY.yaw = -0.8; BODY.pitch = 0.02; V.s(0.1); }); await see("7-up-while-it-falls");
      await open("run"); await run(() => { V.s(1); bodyPlace(18.3, 3.2, 1.5, PLEDGE_LV[2]); V.s(0.6); BODY.yaw = 1.5; BODY.pitch = -0.2; V.s(0.1); }); await see("8-sethe-in-the-chain");
      await run(() => { factSet("pledge.fell", true); factSet("pledge.gun", "yours"); factSet("tamo.won", "bought"); factSet("tamo.up", true); PLEDGE.kept = ["doll"]; factSet("pledge.kept", ["doll"]); factSet("pledge.mirror", "saved"); factSet("pledge.books", "kept"); playPart("well"); drawNow(); V.s(1); bodyPlace(11.6, -5.6, -1.65, 0); BODY.pitch = -0.45; V.s(0.5); }); await see("9-what-came-up");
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
