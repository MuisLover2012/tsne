// The last night, played by code: node tools/grand-break.js [--only fly,night,save] [--pics DIR] [--size WxH] (NODE_PATH=$(npm root -g))
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const args = process.argv.slice(2), arg = k => (args.includes(k) ? args[args.indexOf(k) + 1] : ""), only = arg("--only").split(",").filter(Boolean), pics = arg("--pics"), size = (arg("--size") || "640x360").split("x").map(Number); // prettier-ignore
let bad = 0;
const say = (ok, words) => (ok || bad++, console.log(`${ok ? "ok  " : "FAIL"} ${words}`)), want = k => !only.length || only.includes(k); // prettier-ignore
if (pics) fs.mkdirSync(pics, { recursive: true });
function HANDS() {
  window.B = {
    s(secs, until, each) {
      for (let t = 0; t < secs; t += 1 / 60) {
        time += 1 / 60;
        USE_CAM = bodyCam(1);
        tick(1 / 60);
        if (each) each();
        if (until && until()) return true;
        if (!PLAYING) return until ? false : true;
      }
      return !until;
    },
    draw() { const c = bodyCam(1); useLook(c); drawNow(); return cv.toDataURL("image/jpeg", 0.9); },
    // --- the night by hand: `want` is a list of words to choose in a talk, best first ---
    said: [], want: [],
    talk(max = 40) {
      for (let n = 0; TALK.on && n < max; n++) {
        this.s(0.4);
        if (!TALK.on) break;
        if (TALK.ready) {
          const o = TALK.opts.map(o => o[0]);
          let i = -1;
          for (const w of this.want) if (i < 0) i = o.findIndex(x => x.includes(w));
          this.said.push(`  [${TALK.id}] ${o.map((x, k) => (k === Math.max(0, i) ? "> " : "") + x).join(" | ")}`);
          talkPick(Math.max(0, i));
        } else talkNext();
      }
    },
    // one of the uses, by its words: stand there, do it, wait it out
    use(words, x, z, yaw = 0) {
      if (x !== undefined) bodyPlace(x, z, yaw);
      const u = PLACE.uses.find(u => (val(u.say) || "").includes(words));
      if (!u) return (this.said.push("  no use: " + words + " / " + PLACE.uses.map(u => val(u.say)).filter(Boolean).join(", ")), false);
      const a = val(u.at), d = len2(a[0] - BODY.x, a[2] - BODY.z);
      if (d > (u.near || 1.8) + 0.3) this.said.push(`  far: ${words} ${d.toFixed(1)}`);
      u.go();
      KEYS.KeyE = !!BREAKN.busy;
      this.s(9, () => !BREAKN.busy);
      KEYS.KeyE = false;
      return true;
    },
    aim(q) { const e = bodyCam(1).eye; BODY.yaw = Math.atan2(q[2] - e[2], q[0] - e[0]); BODY.pitch = Math.atan2(q[1] - e[1], len2(q[0] - e[0], q[2] - e[2])); },
    // look at a thing or somebody for so long
    look(q, secs, until) { return this.s(secs, until, () => this.aim(stageSpot(q))); },
    // one of the things your hands can do now, by its words: eyes on it, the key held until it is done
    do(words, most = 30) {
      const has = () => BREAKN.acts.find(a => val(a.say).includes(words) && (!a.can || a.can()));
      if (!this.s(most, has)) return (this.said.push("  no use: " + words + " / " + BREAKN.acts.map(a => val(a.say)).join(", ")), false);
      const a = has();
      this.s(12, () => !BREAKN.acts.includes(a), () => { if (a.at) this.aim(stageSpot(a.at)); KEYS.KeyE = !!STAGE.act; });
      KEYS.KeyE = false;
      this.s(0.9);
      return true;
    },
    // on your own feet, through points
    walk(points, run = true, secs = 40) {
      for (const [x, z] of points) {
        let t = 0;
        this.s(secs, () => len2(BODY.x - x, BODY.z - z) < 0.6 || !PLAYING || (t += 1) > secs * 60, () => { BODY.yaw = Math.atan2(z - BODY.z, x - BODY.x); KEYS.KeyW = true; KEYS.ShiftLeft = run; });
        if (len2(BODY.x - x, BODY.z - z) > 0.8) this.said.push(`  stuck on the way to ${x},${z} at ${BODY.x.toFixed(1)},${BODY.z.toFixed(1)}`);
      }
      KEYS.KeyW = KEYS.ShiftLeft = false;
    },
    f: () => Object.fromEntries(Object.entries(LEDGER.facts).filter(([k]) => /^break\.(?!said|ask)|^grand.breakout|folk.hadek|^ring\.(on|off|dead)/.test(k))),
    // a pilot who sees the hulls round the way: looks along it a little ahead, shifts to where there is room
    pilot(sharp = 1) {
      const S = SPACE.ship, x = S.at[0], H = HELM, F = BREAKF, look = x + 60, w = Array.from(breakWay(look)); // prettier-ignore
      let best = null;
      const wide = Math.max(8, Math.min(70, breakWide(look) - 6));
      if (x < BREAKX.clear || x > BREAKX.pull - 60) for (let i = 0; i < 25; i++) {
        const r = i ? wide * (i > 12 ? 1 : 0.5) : 0, a = i * 0.5236 + (i > 12 ? 0.26 : 0), y = w[0] + Math.sin(a) * r, z = w[1] + Math.cos(a) * r; // prettier-ignore
        let room = 40;
        for (let d = 25; d < 190; d += 22) {
          const c = breakWay(x + d), k = Math.min(1, d / 70), t = d / 38, px = x + d, py = lerp(S.at[1], c[0] + y - w[0], k), pz = lerp(S.at[2], c[1] + z - w[1], k); // prettier-ignore
          for (const q of F.hulls) { if (Math.abs(q.at[0] - px) > q.reach + 40) continue; const h = q.h, T = q.turn.slice(), A = q.at.slice(); if (h.spin && q.move) for (let j = 0; j < 3; j++) T[j] += h.spin[j] * t; if (h.go) for (let j = 0; j < 3; j++) A[j] += h.go[j] * t; const m = spacePose(B.m ||= new Float32Array(16), ...A, ...T); breakLine((B.l ||= { a: [0, 0, 0], b: [0, 0, 0], r: 0 }), m, h.hit[0], h.hit[1]); B.l.r = h.hit[2]; room = Math.min(room, hullGap(B.l, px, py, pz) + d * 0.02); } // prettier-ignore
        }
        const s = Math.min(room, 22) * 2 - r * 0.12 - len2(y - S.at[1], z - S.at[2]) * 0.1;
        if (!best || s > best.s) best = { s, y, z };
      } else best = { y: w[0], z: w[1] };
      const lead = 0.35, dy = best.y - S.at[1] - S.vel[1] * lead, dz = best.z - S.at[2] - S.vel[2] * lead; // prettier-ignore
      const c = breakWay(x + 90), ty = Math.atan2(c[1] - breakWay(x)[1], 90); // prettier-ignore
      H.mx += spTurn(ty - H.aim[0]) * 0.05 * sharp;
      H.my += (Math.atan2(breakWay(x + 90)[0] - breakWay(x)[0], 90) - H.aim[1]) * 0.05 * sharp;
      const K = KEYS, z1 = 3.5; // prettier-ignore
      Object.assign(K, { KeyW: true, KeyE: dy > z1, KeyQ: dy < -z1, KeyD: dz > z1, KeyA: dz < -z1, ShiftLeft: (x > BREAKX.slit && x < BREAKX.clear) || (x > BREAKX.pull && x < BREAKX.open) || x - F.wave < 70 ? HELM.en > 15 : false });
    },
  };
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  try {
    const p = await b.newPage({ viewport: { width: size[0], height: size[1] } });
    p.on("pageerror", e => say(false, e.message));
    p.on("console", m => m.type() === "error" && say(false, m.text().slice(0, 400)));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    const fresh = async keep => (keep || (await p.evaluate(() => { try { saveNow = saveWrite = () => {}; } catch {} try { localStorage.clear(); } catch {} })), await p.goto("file://" + path.resolve(__dirname, "../index.html"), { timeout: 150000 }), await p.evaluate(HANDS));
    await fresh();
    const shot = async name => pics && fs.writeFileSync(path.join(pics, name + ".jpg"), Buffer.from((await p.evaluate(() => B.draw())).split(",")[1], "base64")); // prettier-ignore
    if (want("look")) {
      // still pictures of the flight at given spots: --at x,x,x
      await p.evaluate(e => breakTry(e), arg("--end") || "all");
      for (const x of (arg("--at") || "0,120,560,900,1400,1700,2200,2700,3300,3800,4100,4400,5100,5500,5900").split(",").map(Number)) {
        await p.evaluate(x => { const F = BREAKF, S = SPACE.ship; if (x > BREAKX.open) { F.over = 21; F.tell = [[99, null, '']]; F.end = 0; F.live = 1; } F.x = x; S.at[0] = x; const w = breakWay(x), v = Array.from(breakWay(x + 60)); w0 = Array.from(breakWay(x)); S.at[1] = w0[0]; S.at[2] = w0[1]; HELM.aim[0] = Math.atan2(v[1] - w0[1], 60); HELM.aim[1] = Math.atan2(v[0] - w0[0], 60); F.wave = x - 180; HELM.dead = 0; HELM.plates = 5; HELM.mercy = 9; helmBreak(0); breakMiddle(true); B.s(x > 4000 && x < 5000 ? +(window.LOOK || 12) : 0.7); }, x); // prettier-ignore
        await shot("at" + String(x).padStart(4, "0"));
      }
    }
    // ---- the night: every way, from several pasts ----
    const PASTS = {
      friend: { with: { oru: 2, lisk: 2, ammet: 2, nell: 2, jory: 2, quill: 2, bett: 2, hadek: 1 }, facts: { "folk.word": true, "folk.secret.ammet": true, "eye.saw": true } },
      stranger: { with: {}, facts: {} },
      deep: { with: { oru: 2, lisk: 2, quill: 2, hadek: 2 }, facts: { "folk.told.sefa": true, "folk.told.dace": true, "folk.hadek": "yours", "folk.night": "kept", "lung.end": "third", "lung.folk": "out", "lung.third": "plant", "lung.saved": 19, "gather.price": "ship", "eye.signal": "rack", "eye.lens": "cracked" } },
      guard: { with: { oru: 1, ammet: 1, quill: 1 }, facts: { "folk.hadek": "told" }, as: "guard" },
      thief: { with: { lisk: 1 }, facts: { "eye.signal": "rack" }, as: "thief" },
    };
    const WAYS = {
      all: ["Three strands", () => {
        if (!B.use("cutter", 63.4, -19.6, -0.8)) return;
        B.use("Pull the grate", 65, -8.9, 1.57);
        B.walk([[65, -8.6]]); KEYS.KeyC = true; B.s(0.5); B.walk([[65, -5.3]], false); KEYS.KeyC = false; B.s(0.5);
        if (BODY.z < -6) B.said.push("  the crawlway doesn't let me through: " + BODY.z.toFixed(2));
        for (let n = 0; n < 4 && breakIs("cuts") !== 3; n++) { B.use("strand", 59.7, 0.1, 0); B.s(16, () => TALK.on || BREAKN.hf || (!BREAKN.held && n > 0) || BREAKN.part === "pic"); if (TALK.on) B.talk(); if (BREAKN.hf && !BREAKN.hf.breakDown) { B.said.push("  he fights"); B.s(1); foeHurt(BREAKN.hf, 30, [1, 0, 0], [60, 1, 0]); B.s(3); if (breakIs("hadek.now") !== "down") B.said.push("  no use: he is not on his knees"); } B.s(2); }
        B.s(4, () => BREAKN.part === "pic");
        bodyPlace(57.4, 0, Math.PI), B.walk([[55.9, 0.1]], false);
      }],
      word: ["whole", () => {
        B.use("Sit down", 49.2, 1.7, 0);
        if (!B.do("Take the bread", 60)) return;
        B.do("Tear"), B.do("Pass it on"), B.do("Hold her to her word", 60);
        B.s(20, () => BREAKN.w.k === "press");
        const yes = breakYesses().filter(id => BREAK_STAND[id]).slice(0, 2);
        for (const id of yes) B.look(breakWho(id).head, 6, () => BREAKN.w.up.includes(id)), B.s(4.2);
        if (yes.length < 2) (B.look([39, 13, 0], 8, () => BREAKN.w.bare), B.s(5));
        if (BREAKN.w.n < 2) (B.do("", 12), B.s(6));
        B.do("Lay her hand", 60), B.s(8, () => BREAKN.part === "pic");
      }],
      chair: ["her chair", KEPT => { if (!B.use(breakIs("key") || fact("folk.give.quill") ? "key" : isFrom("thief") ? "lock" : isFrom("tinker") ? "hinge" : "key", 41.5, 20.9, 1.57)) return; B.use("her chair", 49.2, 27.2, 0.6); B.do(KEPT ? "horn" : "Lay the fork", 60); B.s(KEPT ? 20 : 3, () => BREAKN.part === "dark"); if (!KEPT) (KEYS.KeyW = true, B.s(1.2), (KEYS.KeyW = false), B.walk([[47.6, 26.2], [41, 25], [41, 18.4]], false)); }],
      alone: ["steam", () => { if (!breakIs("pin") && !isFrom("thief")) B.use("pin", 60.4, -18.9, -1.57); if (!B.use("Work the ring", 61.6, -28.2, -1.57)) return; bodyPlace(47, -19.8, 1.57); B.walk([[39, -13], [30, -11.5], [25, -3], [22, -0.4], [14.6, 0.2]], false); if (TALK.on) (B.talk(), B.walk([[22, -0.4], [14.6, 0.2]])); B.s(8, () => BREAKN.part === "pic"); B.look([51, 1.4, 1], 12, () => BREAKN.outNow); }],
    };
    if (want("night")) for (const way of (arg("--ways") || "all,word,chair,alone").split(",")) for (const past of (arg("--pasts") || "friend,stranger").split(",")) { // prettier-ignore
      const words = (arg("--want") || "").split("+").filter(Boolean), kept = args.includes("--kept"); // prettier-ignore
      await fresh();
      await p.evaluate(([P, kept, words]) => {
        for (const k in LEDGER.facts) if (/^(break|folk|ring|eye|grand|lung|gather)\./.test(k)) delete LEDGER.facts[k];
        RING.dead = false;
        factSet("you.from", P.as || "");
        for (const k in P.facts) factSet(k, P.facts[k]);
        for (const k in P.with) factSet("folk.with." + k, P.with[k]);
        B.said.length = 0;
        B.want = [...words, ...(kept ? ["Not yet", "Everybody up"] : []), "with me", "(look at Hadek)", "Take them off", "(wait)", "Is she whole", "nobody aboard", "Read out", "others", "Wait", "nothing missing", "Which one", "Put them all out", "(lay it", "Hand", "ways again", "How does anybody", "Your hands", "Out. And", "Thank you", "Show me", "come with us", "(take the label)", "Then hold"];
        grandTry("breakout");
        B.s(900, () => breakOn() && BREAKN.place === PLACE && BREAKN.sw);
        B.do("Throw the switch", 8);
        B.s(14, () => BREAKN.dimTo === 1);
      }, [PASTS[past], kept, words]); // prettier-ignore
      const go = async (name, f, a) => { const t = Date.now(), r = await p.evaluate(f, a); if (args.includes("-v")) console.log(`  (${name} ${Date.now() - t} ms)`); return r; }; // prettier-ignore
      await go("round", () => { for (const id of ["oru", "ammet", "lisk", "quill", "nell", "bett", "jory", "hadek", "toll"]) { const q = breakWho(id); bodyPlace(q.x + Math.cos(q.yaw) * 1.2, q.z + Math.sin(q.yaw) * 1.2, q.yaw + Math.PI); breakAsk(id); B.talk(); B.s(0.3); } }); // prettier-ignore
      await p.evaluate(() => (B.draw(), 0)); // (one frame at least is drawn: the hands know where your eyes are from that)
      if (pics) await shot(`${way}-${past}-0eve`);
      await go("way", `(${WAYS[way][1]})(${kept})`);
      const shut = way === "chair" && (await p.evaluate(() => !breakIs("key") && !fact("folk.give.quill") && !isFrom("thief") && !isFrom("tinker")));
      if (shut) { say(await p.evaluate(() => PLACE.uses.filter(u => /^(Sit down to supper|Take the long cutter|Work the ring)/.test(val(u.say) || "")).length === 3), `${way}/${past}: no key to her room, as it is meant; the other three ways are open`); continue; } // prettier-ignore
      const at = await go("where", () => BREAKN.part);
      say(at === "pic" || (kept && at === "dark"), `${way}/${past}: the lamps go (${at})`);
      if (at === "pic" || kept) {
        for (const n of [1, 2, 3, 4, 5, 6]) { await p.evaluate(() => B.s(3.4, () => BREAKN.part === "dark")); if (pics) await shot(`${way}-${past}-1pic${n}`); } // prettier-ignore
        await go("rest", () => B.s(40, () => BREAKN.part === "dark"));
        say(await p.evaluate(() => BREAKN.part === "dark" && (breakIs("chair") === "kept" || !ringOn())), `${way}/${past}: it is dark, and nobody listens`);
        if (way !== "alone") {
          await go("toll", () => { B.s(2); const t = breakWho("toll"); if (t && BREAKN.tollReady) (bodyPlace(t.x + Math.cos(t.yaw) * 1.4, t.z + Math.sin(t.yaw) * 1.4, t.yaw + Math.PI), breakTollNow()); }); // prettier-ignore
          if (pics) await shot(`${way}-${past}-2toll`);
          await go("falls", () => { B.talk(); B.do("Take the label", 6); if (BODY.pose) breakRise(), B.s(1.2); B.s(4, () => BREAKN.run); B.s(2); });
          if (pics) await shot(`${way}-${past}-3bridge`);
          await go("run", () => { B.said.push("  from " + BODY.x.toFixed(1) + "," + BODY.z.toFixed(1)); B.walk(BREAKN.way === "chair" || BODY.z > 3 ? [...(BODY.z > 14 ? [[41, 17]] : [[41, 9]]), [34, 12.4], [29, 6], [27.4, -1.4]] : [...(BREAKN.way === "all" ? [[47, -7.8]] : []), [39.4, -10.8], [31, -7.6], [28.4, -4.6]]); }); // prettier-ignore
          if (pics) await shot(`${way}-${past}-4run`);
          await go("lift", ["friend", "deep"].includes(past) ? () => (B.s(20, () => BREAKN.pin === "lies"), B.use("Lift it")) : () => 0);
          await go("gate", () => { B.s(14, () => BREAKN.gateHeld); B.walk([[23.2, -0.6]]); KEYS.KeyC = true; B.s(0.4); });
          if (pics) await shot(`${way}-${past}-5gate`);
          await go("under", () => { B.walk([[18.9, -0.6]], false); KEYS.KeyC = false; B.s(0.4); if (BODY.x > 20) B.said.push("  the gate doesn't let me under"); }); // prettier-ignore
          if (["friend", "deep"].includes(past)) await go("pull", () => B.use("Pull "));
        }
        await go("lock", way => {
          B.walk([[10, 0], [1.4, 0]]);
          if (way === "alone") (doorSet(PLACE.doors.tail, true), B.s(1.2), B.walk([[-1.2, 0]], false), B.use("Shut the lock"));
          else { for (let n = 0; n < 2 && breakOn(); n++) { const id = BREAKN.wait.find(id => !BREAKN.lock.in.includes(id) && breakWho(id).at_); if (!id) { B.s(2); continue; } const q = breakWho(id); B.walk([[q.pos[0] - 0.75, q.pos[2] * 0.3]], false, 6); B.do("Pull " + breakSpeaker(id).name, 3); } if (breakOn()) (B.walk([[-1.2, 0]], false), B.do("Shut the lock")); } // prettier-ignore
          B.s(900, () => PLACE.id === "breakfly"); B.s(4);
        }, way); // prettier-ignore
        const r = await p.evaluate(() => ({ place: PLACE.id, up: STAGE.fadeTo, f: B.f(), helm: HELM.on, x: SPACE.ship && SPACE.ship.at[0] }));
        say(r.place === "breakfly" && r.helm && r.x > 1, `${way}/${past}: at your helm, ${r.place} ${r.helm} ${r.x} ${JSON.stringify(r.f)}`);
        const card = await p.evaluate(() => breakCard().join("\n").replace(/<br>/g, "\n").replace(/<[^>]+>/g, ""));
        if (args.includes("-v")) console.log(card);
      }
      const log = await p.evaluate(() => B.said);
      say(!log.some(l => /^ {2}(no use|far|stuck|the (gate|crawl))/.test(l)), `${way}/${past}: nothing in the way`);
      if (args.includes("-v") || log.some(l => /^ {2}(no use|far|stuck|the)/.test(l))) console.log(log.join("\n"));
    }
    // ---- saved and gone back to, in each part ----
    if (want("save")) {
      const back = async (name, make, check) => {
        await fresh();
        await p.evaluate(make);
        await p.evaluate(() => { B.s(1.5); QUEST.on = true; if (PLACE.id !== "breakfly" || !HUD.end) saveNow(); });
        await fresh(true);
        const ok = await p.evaluate(() => { const ok = saveLoad(); PLAYING = true; HUD.menu = null; return ok; });
        const r = await p.evaluate(check);
        say(ok && r.ok, `save ${name}: ${JSON.stringify(r)}`);
        if (pics) await shot("save-" + name);
      };
      const start = `factSet("folk.with.oru", 2); QUEST.on = true; grandTry("breakout"); B.s(900, () => breakOn() && BREAKN.sw); B.do("Throw the switch", 8); B.s(14, () => BREAKN.dimTo === 1); B.s(1);`, dark = way => `${start} bodyPlace(...BREAK_STARTS["${way}"]); breakSay("end", "${way}"); breakPicture("${way}"); B.s(60, () => BREAKN.part === "dark"); B.s(3);`; // prettier-ignore
      const seen = `B.s(4); const T = breakWho("toll"); ({ ok: breakOn() && BREAKN.part === WANT && STAGE.fadeTo === 1 && !!T, part: BREAKN.part, place: PLACE.id, at: [+BODY.x.toFixed(1), +BODY.z.toFixed(1)], ring: ringOn(), toll: T && [+T.x.toFixed(1), +T.z.toFixed(1), !!T.hidden], line: HUD.line, step: QUEST.step })`;
      await back("eve", start, seen.replace("WANT", '"eve"'));
      for (const way of ["all", "word", "chair", "alone"]) await back("dark-" + way, dark(way), seen.replace("WANT", '"dark"'));
      const fly = `B.s(3); ({ ok: PLACE.id === "breakfly" && HELM.on && BREAKF.gate === 2, gate: BREAKF.gate, x: Math.round(SPACE.ship.at[0]), helm: HELM.on, end: breakIs("end") })`;
      await back("steam", `${start} factSet("folk.give.lisk"); breakSay("pin"); B.use("Work the ring", 61.6, -28.2, -1.57); B.s(2)`, seen.replace("WANT", '"eve"').replace("!!T,", "!!T && !ringOn() && BREAKN.out,"));
      await back("fly", `breakTry("word"); breakSay("part", "fly"); QUEST.on = true; QUEST.step = "breakout"; breakGate(2); factSet("break.gate", 2); B.s(1)`, fly);
      await back("card", `breakTry("word"); breakSay("part", "fly"); QUEST.on = true; QUEST.step = "breakout"; B.s(1); breakGate(6); SPACE.ship.at[0] = BREAKX.open + 5; B.s(90, () => HUD.menu === "end"); `, `B.s(4, () => HUD.menu === "end"); ({ ok: HUD.menu === "end", menu: HUD.menu, done: fact("grand.breakout"), place: PLACE.id })`);
    }
    if (want("fly")) for (const end of (arg("--ends") || "all,alone").split(",")) { // prettier-ignore
      await fresh();
      await p.evaluate(([e, sig, from, rich]) => (sig && factSet("eye.signal", sig), rich && (factSet("gather.price", "ship"), factSet("lung.third", "plant"), factSet("lung.folk", "out"), factSet("folk.told.sefa"), factSet("eye.lens", "cracked")), breakTry(e), from && (B.s(2.5), breakGate(from)), (B.t = 0), (B.log = [])), [end, arg("--signal"), +arg("--from"), args.includes("--deep")]);
      let r;
      for (let n = 0; n < 60; n++) {
        r = await p.evaluate(() => { B.s(SPACE.ship.at[0] > BREAKX.bell - 130 ? 0.8 : 5, () => BREAKF.over > 0 || !PLAYING, () => { B.t += 1 / 60; BREAKF.over ? 0 : B.pilot(); }); return { x: SPACE.ship.at[0], t: B.t, over: BREAKF.over, plates: HELM.plates, hits: BREAKF.hits, miss: +BREAKF.miss.toFixed(2), sub: STAGE.sub, tries: BREAKF.tries || 0, on: PLAYING, gap: BREAKF.x - BREAKF.wave }; }); // prettier-ignore
        if (args.includes("-v")) console.log(JSON.stringify(r));
        if (pics && (n % 2 === 0 || r.x > 5500)) await shot(`fly-${end}-${String(n).padStart(2, "0")}`);
        if (r.over || !r.on) break;
      }
      say(r.over > 0 && r.tries < 3, `${end}: out after ${r.t.toFixed(0)} s, ${r.hits} hits, ${r.plates} plates, ${r.tries} times again`);
      if (pics) await shot(`over-${end}`);
      const last = [];
      for (let n = 0; n < 14; n++) { const q = await p.evaluate(() => (B.s(4, () => !PLAYING), { on: PLAYING, sub: el("ssub") ? el("ssub").innerText : document.getElementById("ssub").innerText })); if (q.sub && !last.includes(q.sub)) last.push(q.sub); if (pics && n % 3 === 0) await shot(`end-${end}-${n}`); if (!q.on) break; } // prettier-ignore
      if (args.includes("-v")) console.log(last.join("\n"));
      const card = await p.evaluate(() => (HUD.menu === "end" ? document.getElementById("start").innerText : ""));
      say(/Free/i.test(card) && /Drift on/.test(card), `${end}: the card`);
      if (args.includes("-v")) console.log(card);
    }
  } finally {
    await b.close();
  }
  process.exit(bad ? 1 : 0);
})();
