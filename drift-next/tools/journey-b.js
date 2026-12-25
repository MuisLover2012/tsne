// The second half of the story in one go, on foot, with real keys: from the quay to where the line takes you (step taken). node drift-next/tools/journey-b.js
// (NODE_PATH=$(npm root -g)) [--only friend,wary,home,deal,out,stay,sided,dead,alone,case,ren,again] [--no-saves] [--pics DIR] [--size WxH]
// friend, wary, home: three players from the lock of the docks (with the facts a first half leaves) to the big ship, or home. The save each leaves
// aboard her is where the endings begin (deal ... again); without --only friend first, the last run's save in /tmp is used.
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"), os = require("os"); // prettier-ignore
const args = process.argv.slice(2), arg = k => (args.includes(k) ? args[args.indexOf(k) + 1] : ""), only = arg("--only").split(",").filter(Boolean), pics = arg("--pics"), size = (arg("--size") || "640x360").split("x").map(Number); // prettier-ignore
const HANDS = require("./journey-hands.js"), GO = require("./journey-ways.js"), INDEX = "file://" + path.resolve(__dirname, "../index.html"); // prettier-ignore
let bad = 0;
const say = (ok, words) => (ok || bad++, console.log(`${ok ? "ok  " : "FAIL"} ${words}`)), keep = n => path.join(os.tmpdir(), `journey-b-${n}.json`); // prettier-ignore

// what only this half needs
function MORE() {
  const P = PLAYTEST, door = d => PLACE.uses.find(u => u.door === d); // prettier-ignore
  // as the first half leaves you: the quay's lock, he beside you, the gun in your pocket, the package on his back
  J.begin = facts => {
    const all = { "you.from": "hauler", "you.why": "debt", "you.owes": "hob", "row.hob": "take", "row.hobFeels": "warm", "story.answer": "hob", "story.gunWanted": true, "story.gunShown": true, "story.gunHow": "bought", "heist.gun": "bought", "gun.way": "bought", "story.coming": true, "story.packed": true, "bar.way": "his", "bar.man": "trusts", "with.view": 2, "walk.check": "talk", ...facts }; // prettier-ignore
    LEDGER.facts = {};
    placeStart("docks");
    for (const k in all) factSet(k, all[k]);
    questLoad({ step: "docks", dressed: true, cells: 14 });
    gearGive("tack", 1, { quiet: true });
    menuShut();
    PLAYING = true;
    J.s(1);
  };
  J.quay = truth => { J.gate(truth); J.to(-6.4, 11.4, { tol: 0.5 }); J.s(4, () => TALK.on); if (TALK.on) J.talk("Not me", "Paid by", "Show me", "Means", "Then we"); else J.note("BERTH", "the berth hand says nothing"); }; // prettier-ignore
  J.load = () => { J.loading = true; if (!saveLoad()) throw new Error("the save does not open"); menuShut(); PLAYING = true; J.s(20, () => PLACE.id !== "bigship" || BIG.made); J.s(1); J.loading = false; }; // prettier-ignore
  // to a number of spots, one after the other, by hand through every door
  J.go = (pts, o = {}) => {
    const keys = "KeyW" + (o.low ? " KeyC" : "") + (o.run ? " ShiftLeft" : "");
    for (const [x, z] of pts) {
      let n = 0, best = 9e9, since = 0; // prettier-ignore
      while (len2(x - BODY.x, z - BODY.z) > 0.3) {
        if (FIGHT.down) { P.hold(); if (o.fall) return false; J.falls = (J.falls || 0) + 1; J.note("FALL", "fell"); J.s(2.2); fightAgain(); J.s(1); return false; } // prettier-ignore
        if (TALK.on && !o.talking) return (P.hold(), "talk");
        const D = Object.values(PLACE.doors).find(d => door(d) && !d.want && !d.locked && len2(d.at[0] - BODY.x, d.at[2] - BODY.z) < 1.5 && Math.abs(turnTo(BODY.yaw, Math.atan2(d.at[2] - BODY.z, d.at[0] - BODY.x))) < 1.3 && len2(d.at[0] - x, d.at[2] - z) < len2(BODY.x - x, BODY.z - z) + 0.3); // prettier-ignore
        if (D) { P.hold(o.low ? "KeyC" : ""); P.look(...val(door(D).at)); J.s(1 / 60); useLook(bodyCam(1)); if (USE && USE.door === D) { pressUse(); J.s(0.8); } else { P.hold("KeyW"); J.s(0.1); } } // prettier-ignore
        const t = turnTo(BODY.yaw, Math.atan2(z - BODY.z, x - BODY.x));
        BODY.yaw += clamp(t * 7, -5, 5) / 60;
        BODY.pitch *= 0.9;
        P.hold(Math.abs(t) < 0.9 ? keys : o.low ? "KeyC" : "");
        if (o.each) o.each();
        J.s(1 / 60);
        const l = len2(x - BODY.x, z - BODY.z);
        if (l < best - 0.05) ((best = l), (since = 0));
        else if (!stageHolds() && ++since > 240) { if (n++) { P.hold(); throw new Error(`stuck on the way to ${x}, ${z} at ${BODY.x.toFixed(1)}, ${BODY.y.toFixed(1)}, ${BODY.z.toFixed(1)}; near: ${JSON.stringify(PEOPLE.filter(q => !q.hidden && q.pos && len2(q.pos[0] - BODY.x, q.pos[2] - BODY.z) < 1.6).map(q => [q.id, q.pos[0], q.pos[2]]))} ${JSON.stringify([...solidNear(BODY.x, BODY.z, 0.6)].filter(b => b[4] > 0.4 && b[1] < 1.7).map(b => Array.from({ length: 6 }, (_, i) => +(+b[i]).toFixed(2))))} run ${JSON.stringify([BIG.run && BIG.run.next, BIG.jam, BIG.peace, BIG.fight])} yaw ${BODY.yaw}`); } J.note("STUCK", `going to ${x}, ${z}`); BODY.yaw += 1.2; P.hold("KeyW"); J.s(0.5); since = 0; best = 9e9; } // prettier-ignore
      }
    }
    P.hold(o.low && o.keep ? "KeyC" : "");
    return true;
  };
  // home from the gate: the long hall, the bar on the short door, your own lock
  J.homeward = () => {
    // (when the hearth is lit you see it in the hall, and stand there after it)
    if (BODY.x < 42 && BODY.z < 44) J.go([[35.6, 35.2], [36.4, 38.4], [43.4, 38.5]]);
    else if (BODY.z < 35.6) J.go([[50.5, 34.4]]);
    J.go([[50.5, 37.4], [50, 43.6]]);
    if (!PLACE.doors.gate.want) { J.use("wheel"); J.s(3); }
    J.go([[50, 45.9]]);
    J.film();
    J.go([[49.6, 47.9]]);
    if (BIG.fight === "on") J.ren(); // (you were seen: the child's pin is no use then)
    J.last();
  };
  // aboard, the helm, along her side until the drive is dead: there this chapter is over and the line (step "taken") begins. No card in the story
  J.aboardHome = () => {
    J.go([[-1.95, 46.6], [-1.95, 44.4]]);
    J.use("Shut the lock");
    if (!J.s(60, () => PLACE.id === "bigaway")) throw new Error("your ship never came: " + PLACE.id);
    J.s(2);
    helmSit();
    if (!J.s(150, () => {
      const S = SPACE.ship.at, b = AWAY_BOOMS.find(b => b[0] > S[0] - 5 && b[0] < S[0] + 130 && b[3] > S[2] - 6), up = AWAY.st !== "fly" ? 0 : b ? (S[1] > (b[1] + b[2]) / 2 ? 1 : -1) : Math.sin(AWAY.t * 1.3) > 0 ? 1 : -1; // prettier-ignore
      P.hold((up > 0 ? "KeyW" : up < 0 ? "KeyS" : "") + (AWAY.st === "go" ? " KeyD" : ""));
      return BIG.over;
    })) throw new Error("the flight does not end: " + AWAY.st);
    P.hold();
    J.s(1);
    if (QUEST.step === "big" || HUD.menu === "end") throw new Error("the story does not go on: " + QUEST.step);
    J.card = bigSum().map(q => q[0] + ": " + q[1].join(", ")).join(" | ");
    J.end = fact("big.end");
  };
  J.calm = () => J.s(130, () => BIG.vada === "out" || bigAwake());
  // through the dark, over the loft, until she is gone
  J.loft = () => {
    const w1 = bigFoe("w1").p;
    J.go([[-1.95, 47], [2.6, 47.2], [3, 44.6], [2.6, 42.4]], { low: true, keep: true });
    J.s(40, () => w1.z > 32 && Math.abs(w1.x - 3) < 0.6); J.s(40, () => w1.z < 31); // prettier-ignore
    J.go([[2.6, 28.6]], { low: true, keep: true }); J.s(40, () => w1.x > 4.8); // prettier-ignore
    J.go([[2.8, 25.4], [4, 23], [4, 20.4], [4.4, 17]], { low: true });
    J.go([[8, 16.6], [14.6, 17.6]]);
    J.use("Put on the patched coat");
  };
  J.up_ = () => {
    J.go([[12.6, 15.4], [12.7, 13.4], [14.5, 13.3], [14.5, 8.6], [14.5, 5.6], [16.6, 5.6], [16.8, 1.2], [40.9, 1.1], [41, 20.3], [41, 32.5]]);
    J.go([[43, 32.5], [46.4, 32.5], [48.6, 32.4]], { low: true, keep: true });
    J.calm();
    if (BIG.vada !== "out") throw new Error("she never went: " + BIG.vada + " awake " + bigAwake());
    J.go([[48.8, 32.4]], { low: true });
    J.use("Lift the grating", { then: 2 }); J.go([[50, 32]]); J.s(1); // prettier-ignore
    if (BODY.y > 0.2) throw new Error("not down in his room");
    J.go([[50.6, 32.4]]);
  };
  // with Oda's bowl, by the doors
  J.bowl = () => {
    J.go([[14.6, 16], [17.6, 15.6], [25, 14.6], [26, 8.6], [27, 6.75]]);
    J.use("Talk", { name: "Oda" }); J.talk("Four cells", "Tove says"); // prettier-ignore
    if (!BIG.bowl) throw new Error("no bowl");
    J.go([[26, 8.6], [27, 14], [29.4, 19], [29.4, 24], [24.8, 28], [24.6, 34], [26, 38.4], [33, 39], [36, 38.5], [43.4, 38.5], [50.5, 37.6]]);
    J.go([[50.5, 34.8]]);
    J.until("Vada to speak", 120, () => TALK.on);
  };
  // whoever is awake is shot at with the trigger; she too
  J.shootAll = (secs, done) => {
    let t = 0;
    return J.s(secs, () => {
      t += 1 / 60;
      if (done()) return true;
      if (FIGHT.down) { if (FIGHT.down > 1.6) { J.falls = (J.falls || 0) + 1; fightAgain(); } return false; } // prettier-ignore
      const f = FOES.list.filter(f => !f.dead && !f.off && f.awake).sort((a, b) => len2(a.p.x - BODY.x, a.p.z - BODY.z) - len2(b.p.x - BODY.x, b.p.z - BODY.z))[0]; // prettier-ignore
      if (!f) return void P.hold();
      const d = len2(f.p.x - BODY.x, f.p.z - BODY.z), h = f.p.neck.p; // prettier-ignore
      P.look(h[0], h[1] - 0.3, h[2]);
      P.hold((Math.floor(t * 0.7) % 2 ? "KeyA" : "KeyD") + (d < 5 ? " KeyS" : d > 9 ? " KeyW" : ""));
      if (dangerSoon(0.35, 0.22) && BODY.ground) fightKey("KeyQ");
      fightMouse(0, t % 0.35 < 0.18);
      if (GUN.id && !GUN.load[GUN.id] && GUN.state === "ready") gunReload();
      return false;
    });
  };
}
// ---- the players: [name, what, its argument] ----
const front = (facts, truth) => [
  ["the quay, he beside you", f => J.begin(f), facts],
  ["the gate, the truth or not, the berth hand", t => J.quay(t), truth],
  ["aboard, the hatch shut", () => J.aboard()],
  ["the helm, out, his talk", () => J.fly()],
  ["the first fight, by the pilot", () => J.space()],
]; // prettier-ignore
const back = pick => [["the dark: light, air, the suit", () => J.mend()], ["outside, and back", () => J.walkOut()], [pick, a => J.end_(a), pick]]; // prettier-ignore
const PLAYERS = {
  friend: [...front({}, "#0"), ["the big ship, the blow, faces through the slit", () => { J.quietShip(); J.hide(); }], ...back("Go after him")],
  wary: [...front({ "you.from": "guard", "with.view": -3, "bar.man": "wary", "heist.gun": "force", "story.gunHow": "force", "row.hobFeels": "cold", "walk.check": "run", "walk.wanted": true, "walk.named": "man" }, "#1"), ["the big ship, the blow, kept back", () => { J.quietShip(); J.hook(["Lock teams"]); }], ...back("Go after him")],
  home: [...front({ "you.from": "choir", "heist.gun": "secret", "story.gunHow": "blackmail" }, "#0"), ["the big ship, the blow, no word", () => { J.quietShip(); J.hook(); }], ...back("Go home")],
}; // prettier-ignore
const ENDS = {
  deal: ["deal", [["the coat, up from the cold", () => J.loft()], ["Oda's bowl to the red room", () => J.bowl()], ["a word for a word", () => { J.talk("What is in", "What do you", "Keep the case", "Say the word"); J.s(8); }], ["home", () => { J.homeward(); }]]],
  out: ["out", [["the coat", () => J.loft()], ["the child", () => { J.go([[14.6, 16], [17.6, 15.6], [24, 14.8], [30.8, 13]]); J.use("Talk", { name: "Pim" }); J.talk("Is there a way", "What would", "When there"); J.go([[24, 14.8], [17.6, 15.6], [14.6, 16]]); }], ["the loft, and down", () => J.up_()], ["he comes", () => { J.use("Talk"); J.talk("Come."); J.s(3); }], ["past the doorman to the gate", () => { const r1 = bigFoe("r1").p, r3 = bigFoe("r3").p; let t = 9; J.s(200, () => ((t = r3.x < 54.2 ? 0 : t + 1 / 60), t > 0.3 && t < 6 && r1.z < 33 && Math.abs(r1.x - 45) < 1)); J.go([[50.5, 35], [50.5, 37], [50, 42], [50, 43.8]], { low: true, keep: true }); J.use("Turn the wheel", { then: 2.6 }); }], ["home, the gate jammed", () => { J.homeward(); if (BIG.fight !== "jam" && !fact("big.alarm")) throw new Error("the gate: " + BIG.fight); }]]],
  stay: ["stay", [["the coat", () => J.loft()], ["the loft, and down", () => J.up_()], ["he stays, by himself", () => { J.use("Talk"); J.talk("Stay, then"); J.s(9); }], ["home", () => { J.homeward(); }]]],
  sided: ["stay", [["the coat", () => J.loft()], ["the bowl", () => J.bowl()], ["he stays, your word to her", () => { J.talk("What is in", "Then he stays", "Tell them"); J.s(9); }], ["home", () => { J.homeward(); }]]],
  alone: ["alone", [["the coat", () => J.loft()], ["the bowl", () => J.bowl()], ["you leave him", () => { J.talk("I shouldn't"); J.s(4); }], ["back the way you came", () => { J.go([[50.5, 37.6], [43.4, 38.5], [36, 38.5], [33, 39], [26, 38.4], [24.6, 34], [24.8, 28], [29.4, 24], [29.4, 19], [27, 14], [17.6, 15.6], [14.6, 16], [8, 16.6], [4.4, 17], [4, 20.4], [4, 23], [2.8, 25.4], [2.6, 28.6], [2.6, 42.4], [3, 44.6], [2.6, 47.2], [-1.9, 46.8]], {}); J.aboardHome(); }]]],
  case: ["alone", [["the coat", () => J.loft()], ["the loft, and down", () => J.up_()], ["the case, without him", () => { J.use("Talk"); J.talk("Why did", "I'm taking"); J.s(2); }], ["to the gate", () => { J.go([[50.5, 34.4], [50.5, 37], [50, 43.7]]) === true || J.go([[50.5, 37], [50, 43.7]]); J.use("Turn the wheel", { then: 2.6 }); }], ["Ren, with the trigger", () => J.ren()], ["home", () => J.last()]]],
  ren: ["out", [["the coat", () => J.loft()], ["the bowl", () => J.bowl()], ["by force", () => { J.talk("He's coming", "Leave my"); J.s(3); }], ["the gate, under fire", () => { for (let i = 0; i < 9 && BODY.z < 43; i++) { J.shootAll(12, () => !FOES.list.some(f => !f.dead && !f.off && f.awake && f.see)); J.go([[50.5, 34.4], [50.5, 37], [50, 43.7]]); } J.use("Turn the wheel", { then: 2.6 }); }], ["Ren, with the trigger", () => J.ren()], ["home", () => J.last()]]],
  dead: ["dead", [["the coat", () => J.loft()], ["the bowl", () => J.bowl()], ["the shot", () => { J.talk("He's coming", "Shoot"); J.s(9); }], ["the gate, under fire", () => { for (let i = 0; i < 9 && BODY.z < 43; i++) { J.shootAll(12, () => !FOES.list.some(f => !f.dead && !f.off && f.awake && f.see)); J.go([[50.5, 34.4], [50.5, 37], [50, 43.7]]); } J.use("Turn the wheel", { then: 2.6 }); }], ["Ren, with the trigger", () => J.ren()], ["home", () => J.last()]]],
}; // prettier-ignore
function LATER() {
  // out of a film: wait until it is over
  J.film = secs => J.s(secs || 30, () => !stageHolds());
  J.ren = () => {
    // (falling on the way: again, as a player would; the hearth's end is filmed when you pass the gate)
    for (let i = 0; i < 6 && !BIG.fight; i++) {
      if (BODY.z < 44.8 && !PLACE.doors.gate.want) { J.go([[50.5, 37], [50, 43.6]]); J.use("wheel"); J.s(3); } // prettier-ignore
      if (PLACE.doors.gate.want) { J.go([[50, 45.9]]); J.film(); J.go([[50.4, 48]]); J.s(1, () => !!BIG.fight); } // prettier-ignore
    }
    J.s(14, () => BIG.fight === "on" && BIG.phase >= 0);
    if (BIG.fight !== "on") throw new Error("Ren does not come: " + BIG.fight);
    const t0 = J.clock;
    for (let i = 0; i < 40 && BIG.fight === "on"; i++) {
      const part = BIG.phase;
      J.shootAll(120, () => BIG.fight !== "on" || BIG.move || BIG.win || BIG.pane);
      fightMouse(0, false);
      PLAYTEST.hold();
      J.film(6);
      if (BIG.fight !== "on") break;
      if (BIG.win || BIG.pane) J.s(26, () => BIG.watched || BIG.fight !== "on"); // (nobody takes her hand)
      if (BIG.move) { J.s(1.6); if (BIG.phase === part && BIG.fight === "on") J.go(part ? [[74, 49.9], [82, 49.9]] : [[54, 49.9], [62, 49.9]], { run: true }); J.s(3, () => !BIG.move); } // prettier-ignore
    }
    J.s(5, () => BIG.fight !== "last" || BIG.kneelT > 0.3);
    if (BIG.fight === "last") {
      const f = bigFoe("ren").p, a = Math.atan2(BODY.z - f.z, BODY.x - f.x);
      J.go([[f.x + Math.cos(a) * 1.8, f.z + Math.sin(a) * 1.8]]);
      J.use("Give her your hand");
      J.s(5, () => !!BIG.run);
    }
    J.s(8, () => !!BIG.run);
    J.film();
    if (BIG.fight !== "over") throw new Error(`Ren stands: part ${BIG.phase}, hp ${bigFoe("ren").hp}, falls ${J.falls}, ${JSON.stringify([BIG.fight, BIG.move, BIG.win, BIG.pane, GUN.id, GUN.load, ammoHave(), [BODY.x, BODY.z], bigFoe("ren").p.pos, bigFoe("ren").off, bigFoe("ren").see, (f => ({ state: f.state, led: f.led, y: f.p.y, wait: f.wait, t: f.t, awake: f.awake, ways: f.ways, blow: !!f.blow, down: f.down, lx: f.lx, lz: f.lz, col: f.stuck, tick: f.K.pace }))(bigFoe("ren")), BIG.part, BIG.partT, FIGHT.hp, FIGHT.on, PLACE.L.cuts.map(c => [c.x, c.go, +c.k.toFixed(2)]), WORLD.next && WORLD.next.id])}`);
    J.note("REN", `${(J.clock - t0).toFixed(0)} s, ${J.falls || 0} falls, ${fact("big.ren")}`);
  };
  // down the long hall, whatever falls in it, or between the rows of people
  J.hall = () => {
    J.s(5, () => !!BIG.run); // (with the gate jammed the plates begin a little later)
    if (!BIG.run)
      try { return void J.go([[30, 49.9], [12, 49.9]]); } catch (e) { if (!BIG.run) throw e; } // prettier-ignore
    let low = false;
    J.s(70, () => {
      const c = PLACE.L.cuts[BIG.run.next], d = c ? BODY.x - c.x : 99, was = low; // prettier-ignore
      if (BODY.x < 10.4) return true;
      low = d < 2.6 && d > -0.9 && c.k > 0.25;
      BODY.yaw += clamp(turnTo(BODY.yaw, Math.atan2(49.9 - BODY.z, -4)) * 6, -4, 4) / 60;
      if (low && !was) moveSlide();
      PLAYTEST.hold("KeyW ShiftLeft" + (low ? " KeyC" : ""));
      if (c && d < 1.4 && d > 0 && c.k > 0.7 && !c.wait && !BIG.busy) { const u = PLACE.uses.find(u => val(u.say) === "Haul the plate up"); if (u) u.go(); } // prettier-ignore
      return false;
    });
    PLAYTEST.hold();
    if (BODY.x > 10.4) throw new Error(`the hall: stuck at ${BODY.x.toFixed(1)}, plate ${BIG.run.next}`);
  };
  J.last = () => { J.hall(); J.go([[9, 49.9], [6.4, 47.5]]); if (!PLACE.doors.spine.want) J.use("Lift the bar"); J.s(1.4); J.go([[3.6, 47.5], [-1.9, 46.8]]); J.aboardHome(); }; // prettier-ignore
  const end = J.end;
  J.end_ = p => (end(p), p === "Go after him" ? J.until("her inside", 30, () => PLACE.id === "bigship" && BIG.made) && J.s(2) : ((J.card = (el("menu") || document.body).innerText.slice(0, 900)), 0));
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const page = async () => {
    const p = await b.newPage({ viewport: { width: size[0], height: size[1] } }), errors = []; // prettier-ignore
    p.on("pageerror", e => errors.push(e.message + (e.stack || "").split("\n").slice(1, 3).join(" ")));
    p.on("console", m => (m.type() === "error" || m.text().startsWith("could not go back")) && errors.push(m.text().slice(0, 400)));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto(INDEX);
    for (const f of [HANDS, GO.TOOLS, MORE, LATER]) await p.evaluate(f);
    return Object.assign(p, { errors });
  };
  const wants = n => !only.length || only.includes(n);
  const play = async (name, parts, from) => {
    console.log(`\n===== ${name} =====`);
    const p = await page(), saves = [], t0 = Date.now(); // prettier-ignore
// (no save from aboard her, because the way there is being rebuilt: she is opened with what such a save would hold)
    const text = from && fs.existsSync(keep(from)) ? fs.readFileSync(keep(from), "utf8") : "", there = !!text && JSON.parse(text).place === "bigship"; // prettier-ignore
    if (from && !there) await p.evaluate(() => { QUEST.on = true; QUEST.step = "big"; QUEST.cells = 8; for (const [k, v] of Object.entries({ "fall.choice": "after", "fall.gave": "ring", "story.boarded": true })) factSet(k, v); placeStart("bigship"); menuShut(); PLAYING = true; J.s(20, () => BIG.made); J.s(2); }).catch(e => say(false, "open her: " + e.message.slice(0, 300))); // prettier-ignore
    else if (from) await p.evaluate(t => (localStorage.setItem(SAVE_KEY, t), J.load()), fs.readFileSync(keep(from), "utf8")).catch(e => say(false, "load: " + e.message.slice(0, 300)));
    for (const [n, f, a] of parts) {
      const err = await p.evaluate(f, a).then(() => "", e => e.message.split("\n").slice(0, 5).join(" ").replace("page.evaluate: ", "")); // prettier-ignore
      const st = await p.evaluate(() => J.state()).catch(() => ({}));
      say(!err, `${n}: ${err || `${st.place} ${st.at}, ${st.step} "${st.line}"`}`);
      if (pics) fs.writeFileSync(`${pics}/${name}-${n.replace(/\W+/g, "-").slice(0, 30)}.png`, Buffer.from((await p.evaluate(() => (drawNow(), PLAYTEST.draw()))).split(",")[1], "base64")); // prettier-ignore
      if (err) break;
      const s = await p.evaluate(() => PLAYING && J.save().text);
      if (s) (saves.push([n, st, s]), fs.writeFileSync(keep(name), s));
    }
    const o = await p.evaluate(() => ({ log: J.log, card: J.card, end: fact("big.end"), clock: J.clock, falls: J.falls, slow: J.frames.sort((a, b) => b.ms - a.ms).slice(0, 4).map(f => `${f.ms.toFixed(0)} ms ${f.at} ${f.why}`), facts: Object.entries(LEDGER.facts).filter(([k, v]) => /^(fall|big|adrift|after)\./.test(k) && typeof v !== "object").map(([k, v]) => k + "=" + v).join(" ") })); // prettier-ignore
    console.log(`${Math.round(o.clock)} s of game in ${Math.round((Date.now() - t0) / 1000)} s; falls ${o.falls || 0}\n  ${o.facts}`);
    for (const l of o.log) console.log("  " + l);
    for (const l of o.slow) console.log("  " + l);
    if (o.card) console.log("  CARD: " + o.card.replace(/\n+/g, " | "));
    for (const e of [...new Set(p.errors)].slice(0, 6)) say(false, "the page: " + e);
    await p.close();
    if (!args.includes("--no-saves"))
      for (const [n, st, s] of saves) {
        const q = await page(), k = JSON.parse(s); // prettier-ignore
        const r = await q.evaluate(t => { localStorage.setItem(SAVE_KEY, t); J.load(); return { place: PLACE.id, step: QUEST.step, at: [BODY.x, BODY.z], solid: !clearAt(BODY.x, BODY.z, 0.2) && !ADR.float && !HELM.on, line: HUD.line }; }, s).catch(e => ({ err: e.message.slice(0, 300) })); // prettier-ignore
        const w = r.err ? [r.err, ...q.errors] : [r.place !== k.place && !(k.place === "bigaway" && r.place === "takenship") && `place ${r.place}, saved ${k.place}`, r.step !== k.quest.step && k.quest.step !== "raid" && `step ${r.step}, saved ${k.quest.step}`, r.solid && "you stand in something " + r.at, ...q.errors.slice(0, 2)].filter(Boolean);
        say(!w.length, `save after "${n}" (${k.place}, ${k.quest.step}${r.step !== k.quest.step ? " -> " + r.step : ""}, "${r.line}")${w.length ? ": " + w.join("; ") : ""}`);
        await q.close();
      }
    return o;
  };
  for (const n in PLAYERS) if (wants(n)) await play(n, PLAYERS[n]);
  for (const n in ENDS) if (wants(n)) { const o = await play(n, ENDS[n][1], ENDS[n][2] || "friend"); say(o.end === ENDS[n][0], `the ending "${o.end}"`); } // prettier-ignore
  await b.close();
  console.log(bad ? `\n${bad} FAILED` : "\nall well");
  process.exit(bad ? 1 : 0);
})();
