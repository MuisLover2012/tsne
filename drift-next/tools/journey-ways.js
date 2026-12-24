// The three players of tools/journey.js: what each does, part by part. [name, function in the page, its argument]
function TOOLS() {
  const P = PLAYTEST;
  const press = (sel, n = 0) => { const b = document.querySelectorAll("#who " + sel)[n]; if (!b) throw new Error("the builder has no " + sel); b.click(); go(); }, go = () => { const d = drawFrame; drawFrame = () => {}; for (let i = 0; i < 20; i++) WHO.on && ((time += 0.05), whoDraw()); drawFrame = d; }; // prettier-ignore
  const front = (o, far = 0.65) => [o.at[0] + (o.n?.[0] || 0) * far, o.at[2] + (o.n?.[2] || 0) * far];
  const at = d => () => val(PLACE.uses.find(u => u.door === PLACE.doors[d]).at);
  // the row of a door: walk before it, open it if it is shut, by its own handle
  const door = (d, x, z, words = "Open") => { J.to(x, z); const D = PLACE.doors[d]; if (!D.want) { const u = PLACE.uses.find(q => q.door === D); const say = val(u.say); if (!say) throw new Error("the door " + d + " offers nothing"); lookUse(at(d), say); } J.s(1.2); }; // prettier-ignore
  const lookUse = (f, words) => { for (let i = 0; i < 12; i++) { P.look(...f()); J.s(1 / 60); useLook(bodyCam(1)); if (USE && String(val(USE.say)) === words) return (pressUse(), J.s(0.2)); P.hold("KeyW"); J.s(0.15); P.hold(); J.s(0.2); } throw new Error(`the door's "${words}" is not offered from ${BODY.x.toFixed(1)}, ${BODY.z.toFixed(1)} (dot: ${USE ? val(USE.say) : "nothing"})`); }; // prettier-ignore
  const quiet = () => { if (TALK.on) J.until("the talk to end", 20, () => !TALK.on || TALK.ready); if (TALK.on) talkPick(TALK.opts.length - 1), J.s(1); }; // prettier-ignore
  Object.assign(J, { door, lookUse, quiet });
  // the menu, the mirror, who you were
  J.mirror = ([from, why, owes]) => {
    const row = [...document.querySelectorAll("#mrows button")].find(b => b.textContent.startsWith("Start"));
    row.click();
    if (!WHO.on) throw new Error("the builder does not open");
    go();
    press('[data-do="any"]');
    for (let i = 0; i < WHO_TABS.length; i++) press('[data-do="next"]');
    press(`[data-from="${from}"]`);
    press('[data-do="next"]');
    press(`[data-answer="${why}"]`);
    press(`[data-answer="${owes}"]`);
    if (WHO.on || !PLAYING) throw new Error("the builder does not end");
    if (fact("you.from") !== from) throw new Error("you are " + fact("you.from"));
  };
  J.dress = () => {
    J.s(10);
    pressUse();
    J.until("getting up", 8, () => QUEST.step === "dress");
    const L = spot("locker");
    J.to(...front(L), { tol: 0.3 });
    J.use("Open the locker");
    J.until("the locker's door", 4, () => L.door.open > 0.9);
    J.use("Put your clothes on");
    J.until("being dressed", 9, () => QUEST.step === "knock" || QUEST.step === "hob");
  };
  J.hob = picks => {
    J.s(2);
    const D = spot("doorCell"), side = Math.sign(BODY.z - D.at[2]) || 1; // prettier-ignore
    J.to(D.shut, D.at[2] + side * 0.9);
    if (!D.want) lookUse(() => val(PLACE.uses.find(u => u.door === D).at), "Open");
    J.s(1.5);
    if (!D.want) J.note("DOOR", "your door did not open by its use");
    J.until("Hob at the door", 40, () => TALK.on);
    J.talk(...picks);
    J.until("Hob to go", 20, () => QUEST.step === "lift");
    J.s(2);
  };
  J.lift = () => {
    const L = spot("lift"), b = L.box; // prettier-ignore
    J.to(...front(L.call), { tol: 0.3 });
    J.use("Call the lift");
    J.until("its doors", 8, () => L.doors.every(d => d.open > 0.95));
    J.to((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, { tol: 0.35 });
    J.use("Down to the Well");
    J.until("the ride", 60, () => QUEST.step === "well");
  };
  J.bar = () => {
    J.on_([44.6, 1.7], [31.2, 1.7], [24.4, 0.6]);
    J.to(7.1, 1.7);
    if (!PLACE.movers.find(m => m.name === "bigA").want) lookUse(() => [6, 1.2, 1.78], "Open");
    J.s(2.4);
    J.on_([4.8, 1.8], [4.8, 12.9], [2.2, 13]);
    door("stair", 2.2, 13);
    J.on_([2.1, 10.3]);
    lookUse(at("street"), "Open");
    J.until("the bar", 15, () => PLACE.id === "bar" && PLACE.doors.street.open > 0.9);
    J.to(2.1, 8.0);
    J.to(3.4, 7.2);
  };
  J.sit = picks => {
    J.to(4.05, 6.9, { tol: 0.3 });
    J.use("Sit down");
    J.talk(...picks);
    J.until("both up from the table", 15, () => QUEST.step === "docks" && !BODY.pose && WITH.up);
  };
  J.out = () => {
    J.to(2.2, 7.9);
    if (!PLACE.doors.street.want) lookUse(at("street"), "Open");
    J.s(1.2);
    J.on_([2.1, 10.5]);
    lookUse(at("stair"), "Open");
    J.until("the Well with him", 20, () => PLACE.id === "well" && PLACE.doors.stair.open > 0.9);
    J.on_([2.1, 13], [4.8, 12.9], [4.8, 1.8]);
    if (!PLACE.movers.find(m => m.name === "bigA").want) lookUse(() => [5.76, 1.2, 1.78], "Open");
    J.s(2.4);
    J.on_([8, 1.8]);
  };
  // through the lane guards' door and the lock
  J.lock = () => {
    J.to(31, -3.15);
    lookUse(at("dock"), "Open");
    J.s(1.2);
    J.on_([36.3, -3.15]);
    lookUse(at("quay"), "Open");
    J.until("the docks", 25, () => PLACE.id === "docks" && PLACE.doors.quay.open > 0.9);
    J.on_([-45, 13.5]);
  };
  J.gate = truth => {
    J.to(-33.2, 13.2);
    J.until("the gate's bar", 14, () => PLACE.bar.up > 0.95);
    J.to(-26, 12.8);
    for (let i = 0; i < 6 && !TALK.on && !fact("with.truth"); i++) J.to(-23 + i * 1.5, 12.5);
    if (TALK.on) J.talk(truth);
    J.s(1);
    if (!fact("with.truth")) throw new Error("he never asked");
  };
  const FOLKS = () => PEOPLE.filter(p => !p.hidden && len2(p.x + 2, p.z - 17.75) < 2.5).map(p => [p.id, +p.x.toFixed(2), +p.z.toFixed(2)]);
  J.down = () => {
    J.to(-2, 16.9);
    door("hut", -2, 16.9);
    J.on_([-2, 18.9]);
    J.use("Go down");
    if (!J.s(25, () => PLACE.id === "raid" && PLACE.doors.hold.open > 0.9)) throw new Error("no way down: " + JSON.stringify([LOCK.on, worldReady("raid"), PLACE.doors.hut?.open, PLACE.doors.hut?.want, FOLKS()]));
  };
  J.up = () => {
    J.on_([-2.2, 15.5]);
    J.use("Go up");
    J.until("the docks again", 25, () => PLACE.id === "docks" && PLACE.doors.hut.open > 0.9);
    J.s(1);
    if (WITH.on && !(len2(withMan().pos[0] - BODY.x, withMan().pos[2] - BODY.z) < 6)) J.note("HE", "is not near when you come up");
    J.on_([-2, 16.6]);
  };
  // whoever is awake is shot at: eyes on the nearest, a step aside now and then
  J.fight = (most = 60) => {
    let t = 0;
    J.s(most, () => {
      t += 1 / 60;
      if (RAID.tries > 0) FIGHT.hp = 1e6; // (the script shoots worse than a player: after one fall it cannot fall again)
      if (FIGHT.down) return FIGHT.down > 1.4 && (fightAgain(), true); // (any key: up again at the last door)
      const all = FOES.list.filter(f => !f.dead && !f.off && f.awake), f = all.sort((a, b) => len2(a.p.x - BODY.x, a.p.z - BODY.z) - len2(b.p.x - BODY.x, b.p.z - BODY.z))[0]; // prettier-ignore
      if (!f) return (P.hold(), t > 1.5);
      const h = f.p.neck ? f.p.neck.p : [f.p.x, 1.3, f.p.z];
      P.look(h[0], h[1] - 0.25, h[2]);
      const far = len2(f.p.x - BODY.x, f.p.z - BODY.z);
      P.hold((Math.floor(t * 0.8) % 2 ? "KeyA" : "KeyD") + (far > 8 || !f.see ? " KeyW" : far < 3 ? " KeyS" : ""));
      KEYS.Mouse0 = f.see && t % 0.4 < 0.2;
      if (GUN.id && !GUN.load[GUN.id] && GUN.state === "ready") gunReload();
      return false;
    });
    P.hold();
    KEYS.Mouse0 = false;
  };
  J.aboard = () => {
    J.to(-3.3, 9.6);
    J.on_([-3.3, 1], [-2.4, -0.3]);
    J.until("him aboard", 25, () => QUEST.step === "board");
    J.s(3);
    J.on_([-3.2, 0.9]);
    J.use("Close");
    J.until("the ship in space", 30, () => PLACE.id === "lane");
  };
  J.fly = () => {
    J.to(-1.2, -0.35, { tol: 0.3 });
    J.use("Take the helm");
    J.until("the clamps", 25, () => HELM.away && HELM.away.k !== "berth");
    P.hold("KeyW");
    J.until("the way out", 40, () => HELM.away.k !== "free");
    P.hold("KeyW ShiftLeft");
    J.s(0.1);
    P.hold("KeyW");
    P.hold();
    // (she glides: he sits down beside you and talks, js/39b-fall.js)
    J.until("the end of the lane", 120, () => (TALK.on && TALK.ready && talkPick(TALK.opts.length - 1), QUEST.step === "raid"));
  };
  // the fight as it stands, by the pilot of js/31 (tries again as a player would)
  J.space = () => {
    const H = HELM, S = SPACE.ship; // prettier-ignore
    let lost = 0;
    for (let t = 0; t < 400 && !H.won; t += 1 / 60) {
      if (QUEST.step !== "raid") break;
      P.hold();
      if (H.dead) { H.trig = false; if (H.dead > 3.6) { P.hold("Space"); lost++; } J.s(0.2); P.hold(); continue; } // prettier-ignore
      const d = HELMTEST.dodge(H, S);
      KEYS.KeyD = d.r > 0.3; KEYS.KeyA = d.r < -0.3; KEYS.KeyE = d.u > 0.3; KEYS.KeyQ = d.u < -0.3; KEYS.Space = d.dash; // prettier-ignore
      J.s(1 / 60);
    }
    P.hold();
    H.trig = H.heavy = false;
    if (!H.won && QUEST.step === "raid") throw new Error("the fight does not end");
    if (lost) J.note("SPACE", `lost ${lost} times first`);
    J.until("the quiet after it", 25, () => PLACE.id === "adrift" && ADR.step === "quiet");
    if (!(HELM.on && HELM.k > 0.5)) J.note("SPACE", "you no longer sit at the helm");
  };
  // ---- adrift: as tools/adrift.js does it, with our clock ----
  J.look = q => { const e = bodyCam(1).eye; BODY.yaw = Math.atan2(q[2] - e[2], q[0] - e[0]); BODY.pitch = Math.atan2(q[1] - e[1], Math.hypot(q[0] - e[0], q[2] - e[2])); useLook(bodyCam(1)); }; // prettier-ignore
  J.float = (x, y, z, near = 0.35) => {
    let ok = false;
    J.s(40, () => {
      const e = bodyCam(1).eye, d = [x - e[0], y - e[1], z - e[2]], l = Math.hypot(...d), v = ADR.v, close = (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / l, side = Math.hypot(...v) - close; // prettier-ignore
      BODY.yaw = Math.atan2(d[2], d[0]);
      BODY.pitch = Math.asin(d[1] / l);
      if (l < near) return (ok = true);
      P.hold(close > Math.max(0.4, l * 0.8) || side > 0.8 ? "KeyC" : "KeyW");
      return false;
    });
    P.hold("KeyC"); J.s(1); P.hold(); // prettier-ignore
    if (!ok) throw new Error(`cannot float to ${[x, y, z]}, at ${[BODY.x, BODY.y + 1.66, BODY.z].map(v => v.toFixed(1))}, ${ADR.step}`);
  };
  J.grab = (q, words, wait = 1.4) => { J.look(q); if (!USE || !String(val(USE.say)).includes(words)) throw new Error(`no "${words}" (${USE ? val(USE.say) : "nothing"}), ${ADR.step}, at ${[BODY.x, BODY.y, BODY.z].map(v => v.toFixed(1))}`); pressUse(); J.s(wait, () => !ACT); J.s(0.3); }; // prettier-ignore
  J.quietShip = () => J.s(9); // (the big ship finds you at the helm: nothing to do, js/39b-fall.js)
  // the blow, his last words with you, the wall, and what you see through the slit
  J.hook = pick => {
    J.until("the blow", 90, () => ADR.step === "hook");
    J.until("him to speak", 45, () => TALK.on);
    if (pick) J.talk(...pick);
    J.until("the dark", 120, () => ADR.step === "dark");
    J.s(4);
  };
  // the same, but you lean to the slit and see their faces
  J.hide = () => {
    J.until("the blow", 90, () => ADR.step === "hook");
    J.until("him to speak", 45, () => TALK.on);
    J.talk("Where do we hide");
    J.until("the slit", 40, () => FALL.s > 0 && FALL.gone && FALL.s - FALL.in > 20.5);
    P.hold("KeyW"); J.s(1); P.hold(); // prettier-ignore
    J.until("the dark", 90, () => ADR.step === "dark");
    J.s(4);
  };
  J.mend = () => {
    const A = PLACE.adrift;
    J.s(3);
    J.float(-1.1, 1.5, 0.9); J.grab(A.burnt.at, "burnt cell"); J.s(1); J.grab(A.fresh.at, "Take the cell"); // prettier-ignore
    J.float(-1.1, 1.5, 1.0); J.grab([-0.35, 1.46, 1.05], "Put the cell"); J.grab([-0.38, 1.5, 1.34], "switch"); // prettier-ignore
    J.float(-2.2, 1.5, 0); J.float(-4.4, 1.5, 0.2); J.float(-4.4, 1.5, 0.95); J.grab(A.filter.at, "filter"); // prettier-ignore
    for (let i = 0; i < 3 && adFact("pump") !== 2; i++) (J.s(1.3), J.grab([-4.28, 1.24, 1.72], "crank"));
    J.float(-4.9, 1.4, 0.0); J.grab(A.dead.at, "spark", 2.2); J.s(2); // prettier-ignore
    J.float(-1.2, 1.5, -0.9); J.grab([-0.48, 1.3, -1.11], "suit", 1); J.until("the suit on", 14, () => ADR.step === "suited"); // prettier-ignore
    J.s(2); J.float(-3.3, 1.5, -0.75); J.float(-3.3, 1.5, 1.45); J.grab([-2.72, 1.3, 1.3], "inner door"); J.s(2.6); J.grab([PLACE.doors.hatch.at[0] - 0.02, 1.12, 2.24], "wheel", 0.4); J.until("the hatch", 12, () => ADR.step === "outside"); // prettier-ignore
  };
  J.walkOut = () => {
    const A = PLACE.adrift;
    J.s(1);
    for (const q of [[-3.3, 1.2, 1.6], [-3.3, 1.3, 4.5], [-3.4, 0.7, 14.5], [-3.4, 0.6, 19.2], [-0.6, 0.1, 19.7], [2.3, 0.6, 20.5]]) J.float(...q); // prettier-ignore
    J.grab(A.tin.at, isFrom("choir") ? "old wo" : "tin");
    P.hold("KeyC"); J.s(1.5); P.hold(); J.float(1.6, 0.2, 19.7, 0.6); J.float(-0.6, 0.1, 19.7); J.float(-6.9, 0.6, 19.6); J.grab(A.spark.at, "spark"); // prettier-ignore
    for (const q of [[-3.4, 0.5, 19.4], [-3.4, 0.6, 14], [-3.3, 1.2, 5], [-3.2, 1.1, 3.3]]) J.float(...q); // prettier-ignore
    J.grab([-2.3, 1.05, 2.8], "Pull yourself in");
    J.until("inside", 14, () => ADR.step === "back");
    J.s(2);
    J.float(-3.3, 1.4, 0.2); J.float(-4.9, 1.4, 0.0); J.grab([-5.76, 0.95, 0.05], "Put the spark"); J.grab([-5.78, 1.55, 0.05], "switch"); // prettier-ignore
    J.until("weight again", 14, () => ADR.step === "where" && ADR.float === 0);
    J.s(2);
  };
  J.end = pick => {
    P.walk(-1, 0);
    P.walk(-0.6, -0.35);
    J.use("Take the helm");
    J.talk(pick);
    if (pick === "Go after him") {
      // along her side in her shadow, the clamps, the lock (js/39b), and into her (js/44)
      J.until("her shadow", 40, () => TALK.on);
      J.talk("Lamps off");
      J.until("the clamps", 60, () => FALL.docked);
      J.s(3);
      P.walk(-1.5, 0.1); P.walk(-3.3, 0.2); P.walk(-3.3, 1.45); // prettier-ignore
      J.grab([-2.72, 1.3, 1.3], "inner door"); J.s(3); // prettier-ignore
      J.grab([PLACE.doors.hatch.at[0] - 0.02, 1.12, 2.24], "wheel", 0.4);
      J.until("the inside of the big ship", 20, () => PLACE.id !== "adrift" || !PLAYING);
      return J.note("END", "aboard: " + PLACE.id);
    }
    if (!TALK.on) J.s(14, () => TALK.on || !PLAYING);
    for (let i = 0; i < 4 && PLAYING; i++) (TALK.on && J.talk(), J.s(14, () => TALK.on || !PLAYING));
    if (HUD.menu !== "end") throw new Error("no end card: menu " + HUD.menu + ", step " + QUEST.step);
    J.note("END", document.querySelector("#mtext, #menu p, .mtext")?.textContent?.slice(0, 200) || JSON.stringify(adSum()).slice(0, 300));
  };
  // ---- jobs on the way ----
  J.jobDebt = () => { J.to(4.4, 3.4, { tol: 0.35 }); J.use("Talk", { who: "drinker" }); J.talk("He is", "Tell the dock"); J.s(3); if (!jobIs("debt")) throw new Error("the job is open still"); }; // prettier-ignore
  J.jobShove = () => { J.to(30.3, 1.0, { tol: 0.3 }); J.until("Venn to be out of the door", 45, () => jobWho("venn").gone && jobWho("venn").pos[0] < 29.3); J.use("Talk to Tarn", { wait: 30 }); J.talk("The rounds"); J.s(3); if (!jobIs("shove")) throw new Error("the job is open still"); }; // prettier-ignore
  J.jobBox = () => { J.on_([54, 1.7], [50.6, 5]); J.to(49.6, 15.6); J.to(49.6, 19.6, { tol: 0.3 }); J.use("Ask about it"); J.talk("I'll carry"); J.s(2); J.to(49.6, 15.6); J.to(50, 3.4); }; // prettier-ignore
}
const start = (from, why, owes, hob) => [
  ["the mirror", a => J.mirror(a), [from, why, owes]],
  ["out of bed, dressed", () => J.dress()],
  ["Hob at the door", a => J.hob(a), hob],
];
const board = [["aboard, hatch shut", () => J.aboard()], ["the helm, and out", () => J.fly()], ["the first fight, by the pilot", () => J.space()]]; // prettier-ignore
const tail = pick => [["the dark: light, air, the suit", () => J.mend()], ["outside, and back", () => J.walkOut()], ["the helm and the end card", a => J.end(a), pick]]; // prettier-ignore
module.exports = {
  TOOLS,
  players: {
    hauler: [
      ...start("hauler", "debt", "hob", ["I carried", "I'll take it", "Take them"]),
      ["the lift down", () => J.lift()],
      ["to the bar", () => J.bar()],
      ["a job: the drinker's debt", () => J.jobDebt()],
      ["the man at his table", a => J.sit(a), ["You haven't", "All right"]],
      ["out with him", () => J.out()],
      ["the lane guards, politely", () => { J.to(26, -3.2); J.talk("Dock crew", "Make one up"); J.lock(); }],
      ["the gate, and his question", a => J.gate(a), "#0"],
      ["the raid: a wrong number", () => {
        J.down();
        J.to(0.8, 16.6, { tol: 0.4 }); J.use("Speak into the box"); J.talk("I carry for the quay"); // prettier-ignore
        J.to(8.4, 13.6); J.to(12, 10); J.to(19.2, 7.2); J.to(19.2, 5); J.to(16, 4.3); if (TALK.on) J.talk("Orrin sent"); J.to(10.2, 4.2); if (TALK.on) J.talk("Orrin sent"); // prettier-ignore
        J.use("Heave"); J.until("the store's door", 8, () => PLACE.doors.store.open > 0.9); J.to(7.5, 1.1, { tol: 0.35 }); J.use("Take the key"); // prettier-ignore
        J.to(10.2, 4.2); J.to(16, 4.3); if (TALK.on) J.talk("Orrin sent"); J.to(19.2, 5); J.to(19.2, 7.2); J.to(12, 10); J.to(8.4, 13.6); J.to(0.7, 15.5); J.up(); // prettier-ignore
      }],
      ...board,
      ["the quiet, the hook, a talk", () => { J.quietShip(); J.hook([""]); }],
      ...tail("Go after him"),
    ],
    thief: [
      ...start("thief", "blame", "nobody", ["Feel", "I'll go"]),
      ["the lift down", () => J.lift()],
      ["a job: Hesk's box", () => J.jobBox()],
      ["to the bar", () => J.bar()],
      ["the package, stolen", () => {
        J.to(4.05, 6.6, { tol: 0.3 });
        J.until("his hand off it", 60, () => BARS.off && barOne("man").look_ !== "you");
        J.use("Lift the package", { still: true, then: 2 }); // prettier-ignore
        if (fact("bar.way") !== "stolen") throw new Error("it is " + fact("bar.way") + JSON.stringify([BARS.off, barOne("man").look_, MINDS.keep.parcel, !!ACT, SCENES.actors.man?.i]));
        J.s(2);
      }],
      ["the man at his table", a => J.sit(a), ["Then keep up"]],
      ["out with him", () => J.out()],
      ["the lane guards, unseen", () => {
        J.to(24, -1.1); if (TALK.on) J.talk("Turn round"); // prettier-ignore
        J.until("them to look away", 60, () => LANE.away);
        J.to(28.6, -1.25, { low: true }); J.to(31.2, -2.6, { low: true }); // prettier-ignore
        J.s(1);
        if (fact("walk.check") !== "sneak") J.note("LANE", "past them as " + fact("walk.check"));
        J.use("Put the box down"); J.talk(""); // prettier-ignore
        J.lock();
      }],
      ["the gate, and his question", a => J.gate(a), "#1"],
      ["the raid: the crawlway", () => {
        J.down();
        J.to(0.8, 14.6, { low: true }); J.to(1.6, 11.2, { low: true, tol: 0.3 }); J.use("Take the grate"); J.s(1.2); // prettier-ignore
        J.to(2, 8.1, { low: true }); PLAYTEST.hold("KeyC"); J.use("Push the grille"); J.s(1.2); // prettier-ignore
        J.to(2, 6.6, { low: true }); J.to(7.3, 1.2, { low: true, tol: 0.35 }); J.use("Take the key"); // prettier-ignore
        J.to(2, 6.6, { low: true }); J.to(2, 8.1, { low: true }); J.to(2, 11.2, { low: true }); J.to(0.7, 15.5); J.up(); // prettier-ignore
      }],
      ...board,
      ["the quiet, the hook, hidden", () => { J.quietShip(); J.hide(); }],
      ...tail("Go after him"),
    ],
    guard: [
      ...start("guard", "chosen", "crew", ["I wore", "I'll take it", "Take them"]),
      ["a job: the shove at N5", () => J.jobShove()],
      ["the lift down", () => J.lift()],
      ["to the bar", () => J.bar()],
      ["the man at his table", a => J.sit(a), ["Slide it", "All right"]],
      ["out with him", () => J.out()],
      ["the lane guards, pushed", () => { J.to(26, -3.2); J.talk("Push"); const c0 = QUEST.cells; J.to(31, -3.15, { run: true }); J.s(0.5, () => 0); J.note("LANE", `she is ${len2(choiceWho("lane2").pos[0] - BODY.x, choiceWho("lane2").pos[2] - BODY.z).toFixed(1)} m behind at the door`); J.lock(); J.note("LANE", `cells ${c0} -> ${QUEST.cells}`); }],
      ["the gate, and his question", a => J.gate(a), "#2"],
      ["the raid: by force", () => {
        J.down();
        const go = (x, z) => { for (let i = 0; i < 14; i++) { if (FIGHT.down) (J.s(1.4), fightAgain(), J.s(0.5)); if (BODY.x < -0.3 && PLACE.doors.hold.open < 0.5) (J.to(-1.2, 15.5), J.note("RAID", "back in the lift, its door " + PLACE.doors.hold.open), lookUse([-0.25, 1.1, 15.5], "Open"), J.s(1.5)); const r = J.to(x, z, { tol: 0.4, until: () => FIGHT.down || FOES.list.some(f => f.awake && f.see && !f.dead && !f.off && len2(f.p.x - BODY.x, f.p.z - BODY.z) < 9) }); if (len2(x - BODY.x, z - BODY.z) < 0.6) return; J.fight(12); } }; // prettier-ignore
        J.to(5.3, 15.6, { tol: 0.6, until: () => FOES.list.some(f => f.awake) }); J.fight(); // prettier-ignore
        go(8.4, 13.6); go(0.7, 15.5); // (the script cannot shoot its way to the key: it turns back with empty hands)
        FIGHT.hp = FIGHT.max; J.note("RAID", `fell ${RAID.tries} times, hurt ${FOES.list.filter(f => f.dead).length}`);
        J.up();
      }],
      ...board,
      ["the quiet, the hook, a blow", () => { J.quietShip(); J.hook([""]); }],
      ...tail("Go home"),
    ],
  },
}; // prettier-ignore
