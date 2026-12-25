// The people of the Gather: every talk at every stage, every small job, every overheard scene.
// NODE_PATH=$(npm root -g) node tools/grand-folk.js [--only talks,play,jobs,scenes,night,ear] [--job oru]
// Uses the place "gather"; while that isn't there (or with --bare) an empty floor of the same size
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const args = process.argv.slice(2), arg = k => (args.includes(k) ? args[args.indexOf(k) + 1] : ""), only = arg("--only"), want = k => !only || only.split(",").includes(k); // prettier-ignore
let bad = 0;
const say = (ok, what) => (ok || bad++, console.log((ok ? "ok    " : "WRONG ") + what));
function page(bare) {
  window.requestAnimationFrame = () => 0;
  const P = PLAYTEST, T = (window.FT = {}); // prettier-ignore
  T.errs = [];
  const err = console.error;
  console.error = (...a) => (T.errs.push(a.map(x => (x && x.stack) || String(x)).join(" ").slice(0, 260)), err(...a));
  const flat = {
    id: "gather",
    make() {
      const r = new Room("yard", [-3, -36, 68, 35], [0.16, 0.14, 0.15]);
      r.box(-3, -0.2, -36, 68, 0, 35, [0.3, 0.31, 0.36], { kind: "rubber" });
      for (let x = 5; x < 68; x += 12) for (let z = -30; z < 34; z += 12) r.lamp(x, 5, z, { dir: [0, -1, 0], power: 9, reach: 12, c: [1, 0.75, 0.5], cone: 140, fill: 0.3 }); // prettier-ignore
      const movers = [];
      for (let i = 0; i < 7; i++) { const m = new Mover("bell" + i, r, [26.6, 2.2, 24 + i * 1.3]); m.box(-0.2, -0.5, -0.2, 0.2, 0, 0.2, [0.6, 0.4, 0.2]); m.mat = matMove(26.6, 2.2, 24 + i * 1.3); Object.assign(m, { R: 0.3, swing: 0 }); movers.push(m); } // prettier-ignore
      return { name: "gather", rooms: [r], movers, uses: [], spawn: [30, 0, 0] };
    },
  };
  T.bare = bare || !PLACES.gather;
  FOLKG.flat = T.bare;
  if (T.bare) addPlace("gather", flat.make);
  T.open = (facts = {}, people = true) => {
    if (TALK.on) ((TALK.done = null), talkShut());
    stageClear();
    menuShut();
    WORLD.mem = {};
    ledgerIn({ "ring.on": true, ...facts });
    Object.assign(QUEST, { on: false, step: "quota", dressed: true, beats: [], busy: false, seated: false });
    HUD.end = false;
    placeOpen("gather");
    if (PLACE.ready) PLACE.ready();
    if (!T.bare) (gatherHour(facts.hour ?? 12), P.step(0.1));
    if (SCENES.place !== PLACE) sceneOpen();
    PLAYING = true;
    if (people && !folkWho("toll")) {
      const at = { toll: [36, 28], hadek: [13, 1], oru: [22, 8.6], ammet: [60, -14], lisk: [50, -27], nell: [23, -30], quill: [42, -27], jory: [30, -32], bett: [4, 0], sethe: [44, -6] };
      for (const id in at) if (id !== "sethe" || folkSetheHere()) folkPut(id, ...at[id], 0);
    }
    P.step(0.3);
  };
  // go through a talk by itself: every line at once, choices by `pick(opts)`
  T.talk = (pick, most = 60) => {
    const seen = [];
    for (let i = 0; i < 4000 && TALK.on && most > 0; i++) {
      if (!TALK.ready) { talkNext(); continue; } // prettier-ignore
      if (!TALK.opts.length) return (seen.push("STUCK " + TALK.id), talkShut(), seen);
      seen.push(TALK.id);
      most--;
      talkPick(pick(TALK.opts, TALK.id));
    }
    if (TALK.on) (seen.push("ENDLESS"), talkShut());
    return seen;
  };
  const S = [{}, { "grand.lung": true, "grand.quota": true, "grand.eye": true, "eye.senn": "out", "eye.signal": "fleet", "eye.keeper": "rest" }, { "grand.lung": true, "grand.quota": true, "grand.eye": true, "eye.senn": "out", "eye.signal": "rack" }, { "grand.lung": true, "lung.end": "took", "lung.folk": "lost" }, { "grand.lung": true, "lung.end": "third", "lung.folk": "out", "lung.saved": 19 }, { "grand.lung": true, "lung.end": "left" }, { "grand.lung": true, "grand.quota": true, "lung.end": "took" }, { "grand.lung": true, "grand.quota": true, "grand.eye": true, "eye.end": "took", "eye.saw": true }, { "grand.lung": true, "grand.quota": true, "grand.eye": true, "eye.end": "burnt", "folk.night": "told" }, { "grand.lung": true, "grand.quota": true, "grand.eye": true, "grand.breakout": true, "break.end": "word" }]; // prettier-ignore
  T.states = id => {
    const out = [];
    for (const s of S) for (const w of [0, 1, 2]) for (const job of ["", "asked", "have", "done", "true", "kind", "held", "dropped", "lost", "gave", "lie", "kept"]) for (const h of id === "hadek" ? ["", "told", "lame", "yours"] : [""]) for (const from of ["tinker", "guard", "choir", "thief", "hauler", "fallen"])
      out.push({ "ring.on": true, ...s, ["folk.with." + id]: w, ...(job && { ["folk.job." + id]: job }), ...(h && { "folk.hadek": h }), "you.from": from, "pledge.sethe": "caught", ...(w && { "folk.secret.ammet": true, "folk.secret.nell": true, "folk.said.oru.rings": true, "folk.said.hadek.stay": true, "folk.with.nell": 1, "folk.promise": true, "ring.weak.note": true, "folk.met.toll": true, "folk.job.quill": id === "quill" ? job : "true", "folk.toll": w === 2 ? 2 : -2 }), ...(w === 2 && { "folk.told.dace": true, "ring.debt": 1 }) }); // prettier-ignore
    return out;
  };
  // every node of every tree in every state
  T.walk = () => {
    const wrong = new Set(), all = {}, seen = {}; // prettier-ignore
    const line = (id, k, t) => {
      if (typeof t !== "string" || !t) wrong.add(`${id}.${k}: empty line`);
      else if (/[—–]| - |--/.test(t)) wrong.add(`${id}.${k}: a dash: ${t}`);
      else if (t.length > 330) wrong.add(`${id}.${k}: too long (${t.length})`);
    };
    let n = 0;
    for (const id in FOLK_TALKS) {
      all[id] = new Set();
      seen[id] = new Set();
      for (const st of T.states(id)) {
        ledgerIn(st);
        for (const gun of id === "ammet" ? [false, true] : [false]) {
          const has = gearHas;
          gearHas = q => (q === "firstring" && gun) || q === "tack";
          let tree;
          try { tree = FOLK_TALKS[id](); } catch (e) { wrong.add(id + ": " + e.message); gearHas = has; continue; } // prettier-ignore
          const todo = [tree.start], done = new Set(todo); // prettier-ignore
          Object.keys(tree.nodes).forEach(k => all[id].add(k));
          while (todo.length) {
            const k = todo.pop(), q = tree.nodes[k]; // prettier-ignore
            n++;
            if (!q) { wrong.add(`${id}: no node ${k}`); continue; } // prettier-ignore
            seen[id].add(k);
            q.say.forEach(t => line(id, k, val(t)));
            const go = o => o && !done.has(o) && (done.add(o), todo.push(o));
            if (q.opts) { const may = q.opts.filter(o => !o[3] || !o[3].need || o[3].need()); if (!may.length) wrong.add(`${id}.${k}: nothing to say`); may.forEach(o => (line(id, k, o[0]), go(o[1]))); if (may.length > 13) wrong.add(`${id}.${k}: ${may.length} choices`); } // prettier-ignore
            else go(q.next);
          }
          gearHas = has;
        }
      }
      for (const k of all[id]) if (!seen[id].has(k)) wrong.add(`${id}: nobody ever gets to "${k}"`);
    }
    return { n, wrong: [...wrong], most: T.most };
  };
  // talks really held, with chance as the player
  T.play = times => {
    const wrong = new Set(); let n = 0; // prettier-ignore
    T.open({ "pledge.sethe": "caught" });
    const start = folkStart; folkStart = () => {}; const night = folkTollNight; folkTollNight = () => {}; // prettier-ignore
    for (const id of [...FOLK_RACK, "toll"]) for (const st of T.states(id).filter((_, i) => i % Math.max(1, Math.floor(1000 / times)) === 0)) {
      ledgerIn(st);
      if (!folkWho(id)) { wrong.add(id + " is not there"); break; } // prettier-ignore
      if (!folkTalk(id)) { wrong.add(id + ": the talk doesn't open"); break; } // prettier-ignore
      const r = T.talk(o => (Math.random() < 0.12 ? o.length - 1 : Math.floor(Math.random() * o.length)), 25);
      r.filter(q => /STUCK/.test(q)).forEach(q => wrong.add(id + " " + q));
      n++;
      P.step(0.05);
    }
    (folkStart = start), (folkTollNight = night);
    return { n, wrong: [...wrong] };
  };
  T.until = (fn, secs, each) => { for (let t = 0; t < secs; t += 0.1) { if (fn()) return true; if (each) each(t); P.step(0.1); } return !!fn(); }; // prettier-ignore
  const use = (words, second) => { const D = FOLKG.d, u = D.uses && D.uses.find(q => words.test((second ? q.say2 && q.say2() : q.say()) || "")); if (!u) return false; second ? u.go2() : u.go(); return u; }; // prettier-ignore
  const put = (x, z) => (bodyPlace(x, z, BODY.yaw), P.step(0.1));
  // each small job, done well and done badly
  T.jobs = {
    oru: how => { put(FOLKP.pipe[0] + 0.7, FOLKP.pipe[2]); const D = FOLKG.d; T.until(() => !FOLKG.job, 60, () => { const b = D.list.find(q => q.done && !q.hit && q.h && D.t - q.t > 0.4 && D.t - q.t < 1.5); if (how === "good" ? b : Math.random() < 0.03) use(/Knock/); }); return folkJob("oru") === (how === "good" ? "have" : "asked"); },
    ammet: how => { const D = FOLKG.d; if (D.bells) for (const u of D.uses) (put(D.is ? u.at()[0] + 0.8 : 0, u.at()[2]), u.go(), P.step(1)); if (!D.found) return "no bell answered"; use(/Take it/, true); P.step(0.3); return folkJob("ammet") === "have" && !!gearHas("firstring"); },
    lisk: how => { put(FOLKP.cock[0] - 0.8, FOLKP.cock[2]); const D = FOLKG.d; T.until(() => !FOLKG.job, 90, () => { const w = how === "good" ? D.sings && (D.t + 4.4) % 6.2 < 4.1 : true; if (w !== D.turning) use(/./); }); return folkJob("lisk") === (how === "good" ? "have" : "asked"); },
    hadek: how => { put(FOLKP.post[0] + 0.7, FOLKP.post[2]); const D = FOLKG.d; if (!T.until(() => D.there, 60)) return "he never got there"; use(/Take the brake/); if (!T.until(() => D.under, 12)) return "he never went under"; if (how === "good") { if (!T.until(() => D.out, 40)) return "he never came out"; } else P.step(3); use(/./); T.until(() => !FOLKG.job, 20); return folkJob("hadek") === (how === "good" ? "held" : "dropped"); },
    nell: how => { put(FOLKP.stove[0] + 1, FOLKP.stove[2]); if (!use(/Take it/)) return "no bowl"; P.step(0.5); if (how !== "good") { FOLKG.d.slop = 3; P.step(0.2); return folkJob("nell") === "lost"; } put(FOLKP.dace[0] - 1, FOLKP.dace[1] + 1); if (!folkWho("dace")) return "no Dace"; if (!use(/Give him/)) return "can't give it"; T.until(() => TALK.on, 6); T.talk(o => o.length - 1); return folkJob("nell") === "have"; },
    quill: how => { put(FOLKP.drawer[0], FOLKP.drawer[2] - 0.9); use(/Lift/); P.step(1); use(/Read/); const r = T.talk((o, id) => (id === "a" ? 2 : 0)); P.step(0.3); return folkJob("quill") === "have" && r.join() === "a,back,q"; },
    jory: how => { put(FOLKP.lamp[0], FOLKP.lamp[2] + 0.9); for (let i = 0; i < 3; i++) (use(/Cover/), P.step(how === "good" ? 1.5 : 0.3), use(/Uncover/), P.step(1)); if (how !== "good") { const n = FOLKG.d.n; folkEnd("asked"); return n === 0; } T.until(() => !FOLKG.job, 40); return folkJob("jory") === "have"; },
    sethe: how => { for (const i of how === "good" ? [0, 2, 3, 1] : [0]) (put(...FOLKP.chalk[i]), P.step(5)); if (how !== "good") { const n = FOLKG.d.n; folkEnd("asked"); return n === 1; } T.until(() => !FOLKG.job, 6); return folkJob("sethe") === "have"; },
    bett: how => { put(FOLKP.pin[0] + 0.9, FOLKP.pin[2]); const D = FOLKG.d; T.until(() => !FOLKG.job, 120, () => { const w = how === "good" ? D.counts && D.t % 8.4 < 5.8 : true; if (w !== D.pull) use(/./); }); return folkJob("bett") === (how === "good" ? "have" : "asked"); },
  }; // prettier-ignore
  T.job = (id, how) => {
    T.open({ "pledge.sethe": "caught" });
    folkStart(id);
    P.step(0.6);
    if (FOLKG.job !== id) return "didn't begin";
    const ok = T.jobs[id](how);
    if (TALK.on) talkShut();
    P.step(6);
    return FOLKG.job ? "still running" : ok === true ? true : ok || "ended as " + folkJob(id);
  };
  T.scene = id => {
    T.open({ "pledge.sethe": "caught", "folk.told.dace": id === "found" ? true : undefined });
    const s = FOLK_SCENES.find(q => q.id === id), b = FOLK_ROOMS[s.at]; // prettier-ignore
    s.who.forEach((q, i) => { const p = folkWho(q); if (p) (delete SCENES.actors[q], personStand(p), personPlace(p, (b[0] + b[2]) / 2 + i * 0.9, (b[1] + b[3]) / 2, Math.PI / 2 * (i % 2 ? 2 : 0))); });
    bodyPlace((b[0] + b[2]) / 2, (b[1] + b[3]) / 2 + 3.5, -Math.PI / 2);
    FOLKG.sceneWait = 99;
    if (s.who.some(q => !folkWho(q))) return "somebody isn't there";
    folkScenePlay(id);
    const ok = T.until(() => !FOLKG.scene, 90);
    P.step(0.5);
    return ok && !!fact("folk.heard." + id);
  };
  // how: "told" "kept" (you go along with her and hold her lamp) · "left" (you stay where you are)
  T.night = how => {
    T.open({ "grand.lung": true, "grand.quota": true });
    bodyPlace(how === "left" ? 28 : 48.6, how === "left" ? 24 : 31.8, 2);
    folkTollNight();
    const N = FOLKG.night, no = []; // prettier-ignore
    if (!N) return "she does not get up";
    const film = () => (STAGE.on || STAGE.fade < 0.99) && no.push("a film, or black");
    if (how === "left") T.until(() => N.ph === "after", 160, film);
    else {
      const look = v => { const e = BODY.see; BODY.yaw = Math.atan2(v[2] - e.z, v[0] - e.x); BODY.pitch = Math.atan2(v[1] - e.y - 1.6, len2(v[0] - e.x, v[2] - e.z)); }; // prettier-ignore
      T.until(() => TALK.on || N.ph === "after", 160, () => { // prettier-ignore
        film();
        const last = N.ph === "last", d = N.i >= 0 && N.there ? folkDoorAt(N) : null; // prettier-ignore
        if (d) (len2(BODY.x - d[0], BODY.z - d[2]) > 1.6 && bodyPlace(d[0] + 0.9, last ? 32.95 : 32.4, 2.2), look(N.act && !last ? N.at : last ? [d[0] + 0.24, 0.95, 33.7] : d));
        KEYS.KeyE = !!N.act && !KEYS.KeyE ? true : !!N.act;
      });
      KEYS.KeyE = false;
      if (!TALK.on) return "no talk: " + N.ph;
      T.talk((o, id) => (id === "strike" ? (how === "kept" ? 1 : 0) : o.length - 1));
      if (!fact("folk.nightLamp") || !fact("folk.nightTried")) no.push("your hands did nothing");
      T.until(() => N.ph === "after", 8, film);
    }
    bodyPlace(41, 20, 0);
    if (!T.until(() => !FOLKG.night, 12, film)) no.push("the morning does not come");
    P.step(3);
    if (fact("folk.night") !== how) no.push("folk.night " + fact("folk.night"));
    if (!fact("ring.weak.note")) no.push("the note is not known");
    if (FOLKG.lent || folkItem("lantern").show || BODY.pose) no.push("something is left over");
    return no.length ? [...new Set(no)].join(", ") : true;
  };
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = []; // prettier-ignore
    p.on("pageerror", e => errs.push(e.message));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto("file://" + path.resolve(__dirname, "../index.html"));
    await p.evaluate(page, args.includes("--bare"));
    if (await p.evaluate(() => FT.bare)) console.log("(on an empty floor: the place isn't used)");
    if (want("talks")) { const r = await p.evaluate(() => FT.walk()); say(!r.wrong.length, `talks: ${r.n} nodes looked at in every state`); r.wrong.slice(0, 40).forEach(w => console.log("   " + w)); } // prettier-ignore
    if (want("play")) { const r = await p.evaluate(n => FT.play(n), 40); say(!r.wrong.length, `play: ${r.n} talks held by chance`); r.wrong.slice(0, 20).forEach(w => console.log("   " + w)); } // prettier-ignore
    if (want("jobs")) for (const id of (arg("--job") || "oru,ammet,lisk,hadek,nell,quill,jory,sethe,bett").split(",")) for (const how of ["good", "bad"]) { if (how === "bad" && ["ammet", "quill"].includes(id)) continue; const r = await p.evaluate(a => FT.job(...a), [id, how]); say(r === true, `job ${id}, ${how === "good" ? "done well" : "done badly"}${r === true ? "" : ": " + r}`); } // prettier-ignore
    if (want("scenes")) for (const id of await p.evaluate(() => FOLK_SCENES.map(s => s.id))) { const r = await p.evaluate(i => FT.scene(i), id); say(r === true, `scene ${id}${r === true ? "" : ": " + r}`); } // prettier-ignore
    if (want("night")) for (const how of ["told", "kept", "left"]) { const r = await p.evaluate(h => FT.night(h), how); say(r === true, `the night (${how})${r === true ? "" : ": " + r}`); } // prettier-ignore
    if (want("ear")) { const r = await p.evaluate(() => { FT.open(); return Object.keys(TOLL_SAYS).filter(k => !tollSay(k)); }); say(!r.length, `in your ear: every key speaks ${r.join(" ")}`); } // prettier-ignore
    // from a save in the middle: taken away while a job of Oru's is going on, and in the night with Toll
    if (want("save")) { const r = await p.evaluate(() => {
      const no = [], P = PLAYTEST, facts = { "grand.lung": true, "folk.with.nell": 2, "folk.job.oru": "on", "folk.secret.nell": true };
      FT.open(facts); P.step(2);
      if (fact("folk.job.oru") !== "asked") no.push("a job from the save hangs: " + fact("folk.job.oru"));
      if (!folkWho("dace")) no.push("Dace is gone");
      folkStart("jory"); P.step(1); if (FOLKG.job !== "jory") no.push("no job starts after a load");
      const kept = JSON.parse(JSON.stringify(ledgerOut ? ledgerOut() : {})); FT.open(kept); P.step(2);
      if (FOLKG.job) no.push("the job runs on after the load"); if (fact("folk.job.jory") !== "asked") no.push("jory: " + fact("folk.job.jory"));
      folkTollNight(); P.step(14); FT.open(facts); P.step(2); if (FOLKG.night || FOLKG.lent || TALK.on) no.push("the night hangs on after a load");
      let worst = 0, sum = 0; for (let i = 0; i < 600; i++) { const t = performance.now(); folkTick(1 / 60); const d = performance.now() - t; sum += d; if (i > 60) worst = Math.max(worst, d); }
      return { no, ms: +(sum / 600).toFixed(3), worst: +worst.toFixed(2) };
    }); say(!r.no.length, `from a save in the middle ${r.no.join(" | ")}`), say(r.ms < 0.5, `cost: ${r.ms} ms a frame, worst ${r.worst} ms`); } // prettier-ignore
    const e = await p.evaluate(() => [...new Set(FT.errs)]);
    say(!errs.length && !e.length, "no errors");
    [...new Set([...errs, ...e])].slice(0, 12).forEach(m => console.log("   " + m));
  } finally {
    await b.close();
  }
  process.exit(bad ? 1 : 0);
})();
