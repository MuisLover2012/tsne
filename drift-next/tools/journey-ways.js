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
  // ---- the new opening: the man's two questions, asking around, the gun, and back to his table ----
  J.sit = (picks, step = "gun") => {
    J.to(4.05, 6.9, { tol: 0.3 });
    J.use("Sit down");
    J.talk(...picks);
    J.until("you up from his table", 15, () => QUEST.step === step && !BODY.pose);
  };
  // you lay the gun down, he looks, he says it; up from the table with him
  J.show = picks => {
    if (QUEST.step !== "show") throw new Error("you have the gun, and the story says " + QUEST.step);
    J.to(4.05, 6.9, { tol: 0.3 });
    J.use("Sit down");
    J.until("the gun on his table, and his words", 40, () => TALK.on);
    J.talk(...picks);
    J.until("both up from the table", 25, () => QUEST.step === "docks" && !BODY.pose && WITH.up);
    if (!storyGun()) J.note("GUN", "is not in your coat after the table");
  };
  // go to somebody and ask, by the row at their face
  J.ask = (who, words, ...picks) => {
    const p = choiceWho(who), was = !!gunWay(), k0 = storyKnown().join(" "); // prettier-ignore
    J.to(p.pos[0], p.pos[2], { tol: 1.75 });
    const u = () => PLACE.uses.find(q => { const a = val(q.at), n = p.neck ? p.neck.p : p.pos; return a && len2(a[0] - n[0], a[2] - n[2]) < 0.15 && String(val(q.say) || "").startsWith(words); }); // prettier-ignore
    if (!J.s(20, u)) throw new Error(`${who} never offers "${words}" (${PLACE.uses.filter(q => len2(val(q.at)[0] - p.pos[0], val(q.at)[2] - p.pos[2]) < 0.6).map(q => val(q.say))})`);
    J.use(words);
    J.talk(...picks);
    J.note("KNOW", `${who}: "${k0}" -> "${storyKnown().join(" ")}", marker ${was} -> ${!!gunWay()}, task "${HUD.line}"`);
  };
  // cards with your own cells until you have so many; plays what is good and lets go of what is not. most: how many hands
  J.cards = (want, most = 14, put = "Put in 8") => {
    J.to(9.4, 6.4, { tol: 1.2 }); // prettier-ignore
    J.use("Talk to Kesh");
    J.until("Kesh", 10, () => TALK.on && TALK.ready);
    let i = TALK.opts.findIndex(o => o[0].startsWith(put));
    if (i < 0) for (let k = TALK.opts.length; k--; ) if (/^Put in/.test(TALK.opts[k][0])) i = k;
    if (i < 0) throw new Error("no way to sit down: " + TALK.opts.map(o => o[0]).join(" / "));
    const c0 = QUEST.cells, lend = /^Lend/.test(TALK.opts[i][0]); // prettier-ignore
    talkPick(i);
    if (lend) J.talk("Give me the ten");
    J.until("the chair", 12, () => CARDS.on);
    let wait = 0;
    J.s(2400, () => {
      const on = CARDS.on;
      if (!on) return true;
      if (!(TALK.on && TALK.ready)) return void (wait = 0);
      if ((wait += 1 / 60) < 0.6) return;
      wait = 0;
      const O = TALK.opts, find = r => O.findIndex(o => r.test(o[0])), you = on.G && on.G.seats[0], deal = find(/^Deal me in/), take = r => (find(r) >= 0 ? (talkPick(find(r)), true) : false); // prettier-ignore
      if (find(/^(Fold|Check|Call)/) >= 0) {
        const q = on.sums, odds = cardsOdds({ won: 0, of: 0 }, q.hole, q.board, q.n, 120), good = odds * (q.n + 1), price = q.due / (q.pot + q.due || 1); // prettier-ignore
        if (good > 1.45) take(/^(Raise|Bet)/) || take(/^(Call|Check|All)/);
        else if (!q.due || odds > price * 1.1) take(/^(Check|Call)/);
        else take(/^Fold/);
        return;
      }
      if (deal >= 0) return void (Math.floor(you.stack / CARDS.per) + QUEST.cells >= want || on.hand >= most ? take(/^Get up/) : talkPick(deal));
      take(/^I'm done/) || take(/^(One more|I'm done|Good night|That's the game|Take it|Get up)/) || talkPick(O.length - 1);
    });
    if (CARDS.on) throw new Error("the evening does not end");
    J.until("up from the cards", 12, () => !BODY.pose);
    J.note("CARDS", `${c0} -> ${QUEST.cells} cells, marker ${!!fact("bar.marker")}`);
  };
  // what Kesh has for you now: the first words of the answer that seats you, "work" when he wants something else, "" for nothing
  J.keshWay = () => {
    J.to(9.4, 6.4, { tol: 1.2 });
    J.use("Talk to Kesh");
    J.until("Kesh", 10, () => TALK.on && TALK.ready);
    const has = r => TALK.opts.some(o => r.test(o[0])), way = has(/^Put in/) ? "Put in" : has(/^Lend me/) ? "Lend me" : has(/work it off|Is there work/) ? "work" : ""; // prettier-ignore
    if (way === "work") J.talk(has(/work it off/) ? "Then let me work it off" : "Is there work", "I'll go and sit");
    else J.talk("");
    J.s(1);
    return way;
  };
  // Kesh's errand: what Dorrel keeps in his boots, and out to the Well
  J.workOff = () => {
    J.to(4.4, 3.4, { tol: 0.35 });
    J.use("Talk to Dorrel");
    J.talk("What have you got");
    J.to(9.4, 6.4, { tol: 1.2 });
    J.use("Talk to Kesh");
    J.talk("About Dorrel", "Four cells");
    if (keshOwed() || !fact("story.knows.paid")) throw new Error(`the errand is done, and you owe ${keshOwed()}, know ${storyKnown()}`);
    J.leave();
  };
  // out of the bar into the Well by yourself, and back in
  J.leave = () => {
    J.to(2.2, 7.9);
    if (!PLACE.doors.street.want) lookUse(at("street"), "Open");
    J.s(1.2);
    J.on_([2.1, 10.5]);
    lookUse(at("stair"), "Open");
    J.until("the Well", 20, () => PLACE.id === "well" && PLACE.doors.stair.open > 0.9);
    J.on_([2.1, 13], [4.8, 12.9], [4.8, 1.8]);
    if (!PLACE.movers.find(m => m.name === "bigA").want) lookUse(() => [5.76, 1.2, 1.78], "Open");
    J.s(2.4);
    J.on_([8, 1.8]);
  };
  J.back = () => {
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
  // Tamo's hatch, and the shop screen by its own buttons
  J.hatch = () => {
    J.to(11.1, -4.9);
    J.to(11.7, -7.75, { tol: 0.3 });
    if (!J.s(60, () => HEIST.mode === "front" && PLACE.uses.some(u => u.name === "Tamo" && val(u.say)))) throw new Error("Tamo never comes to his hatch: " + HEIST.mode);
    J.use("Talk", { who: undefined });
    J.talk("Let me see");
    J.until("the shop", 4, () => TRADE.on);
    tradeDraw();
  };
  const move = n => { tradeDraw(); const i = TRADE.strip.findIndex(r => r.name.startsWith(n)); if (i < 0) throw new Error(`the shop has no "${n}": ${TRADE.strip.map(r => r.name)}`); ((TRADE.z = "moves"), (TRADE.i = i), tradePress()); J.s(0.5); }; // prettier-ignore
  const wantGun = () => { const i = TRADE.his.findIndex(r => r.gun); if (i < 0) throw new Error("the gun is not on his shelf"); if (!TRADE.his[i].on) ((TRADE.z = "his"), (TRADE.i = i), tradePress()); J.s(0.5); }; // prettier-ignore
  // read how he names it, answer that, then lay down what it costs: cells, and things of yours when they do not reach
  J.haggle = () => {
    wantGun();
    const log = [tradeAsk()];
    for (let i = 0; i < 8 && TRADE.on && TRADE.on.pat > 1 && TRADE.on.k > 0.02; i++) {
      const m = TELLS[TRADE.on.tell];
      if (TRADE.on.used[m]) break;
      move(MOVES[m].name);
      if (!TRADE.on || TRADE.wait > 0) break;
      log.push(tradeAsk());
    }
    J.note("SHOP", `asked ${log.join(" > ")}, you have ${QUEST.cells} cells`);
    return log;
  };
  J.pay = () => {
    TRADE.z = "cells";
    tradePress();
    for (let i = 0; i < TRADE.mine.length && dealSum(TRADE.on).gap > 0; i++) if (!TRADE.mine[i].no && !TRADE.mine[i].on) ((TRADE.z = "mine"), (TRADE.i = i), tradePress());
    const s = dealSum(TRADE.on);
    if (s.gap > 0) return (J.note("SHOP", `${s.gap} short`), tradeShut(), J.s(1), false);
    tradeOffer();
    J.until("the gun on the counter", 40, () => HEIST.lies);
    J.s(2);
    J.use("Take it", { then: 1.2 });
    J.below();
    return true;
  };
  // it is empty: hears him out, and comes up again with the whole one. (The Deep Pledge itself is played by tools/grand-pledge.js: here only what it leaves behind)
  J.below = () => {
    J.s(3);
    if (TALK.on) J.talk();
    if (!gearHas("tackshell")) throw new Error("nothing won: " + fact("tamo.won"));
    if (QUEST.step === "show") throw new Error("the story takes an empty gun for a whole one");
    factSet("pledge.tamo", fact("tamo.won") === "stolen" ? "above" : "helped");
    factSet("pledge.sethe", "friend");
    PLEDGE.end = "yours";
    pledgeArrived();
    // the shutter of his back room is yours to push up; then out from behind it
    J.s(1); P.hold("KeyE"); J.until("the shutter up", 20, () => !PWELL.up || PWELL.up.S.up > 0.93); P.hold(); // prettier-ignore
    J.to(11.75, -13.5);
    J.until("the story knows it", 6, () => QUEST.step === "show");
    J.s(3);
    J.note("GUN", `whole, by ${fact("heist.gun")}, he is a ${fact("tamo.end")}`);
    J.to(11.1, -4.9);
  };
  J.know = (pieces, how) => { wantGun(); move("What you know"); for (const q of pieces) move(q); move(how); J.note("SHOP", `"${TRADE.said}" asks ${TRADE.on ? tradeAsk() : "nothing"}`); J.s(2.6); }; // prettier-ignore
  // through his back room while the kettle is on: a knock on the pipe, in low past the bell, the key, the case
  J.steal = () => {
    const mark = w => J.note("HEIST", `${w}: he ${HEIST.mode} ${HEIST.t.toFixed(0)} s, seen ${HEIST.seen.toFixed(2)}, sus ${HEIST.sus.toFixed(2)}`); // prettier-ignore
    J.to(9.6, -4.9, { tol: 0.2 });
    J.use("Knock");
    J.s(4);
    const low = { low: true, tol: 0.16 };
    J.to(11.1, -5.3, low); J.to(11.1, -7.2, low); J.to(13.3, -7.6, low); // prettier-ignore
    P.hold("KeyC");
    J.until("him at his kettle", 20, () => HEIST.mode === "kettle");
    J.to(14.5, -7.9, low); J.to(14.4, -9.4, low); J.to(13.98, -10.3, low); J.to(13.95, -10.9, low); J.to(14.12, -11.95, low); // prettier-ignore
    mark("in the back");
    P.hold("KeyC"); J.use("Take it off", { still: true, then: 1 }); // prettier-ignore
    mark("the key");
    J.to(13.72, -11.0, low); J.to(13.0, -9.98, low); // prettier-ignore
    P.hold("KeyC"); J.use("Open it with", { still: true, then: 2.2 }); P.hold("KeyC"); J.use("Take the gun", { still: true, then: 1.4 }); P.hold("KeyC"); J.use("Shut the lid", { still: true, then: 0.8 }); // prettier-ignore
    mark("the gun");
    J.to(14.45, -9.3, low); J.to(14.45, -7.9, low); J.to(11.1, -7.2, low); if (!TALK.on) J.to(11.1, -4.8, low); // prettier-ignore
    if (TALK.on) throw new Error("Tamo caught the thief on the way out (he heard something; it happens now and then, no fault of the game): run it again");
    P.hold();
    J.note("HEIST", `${fact("heist.gun")}, caught ${fact("heist.caught") || 0} times`);
    J.below();
  };
  // behind his counter with loud feet: he says it once, then he shouts, the gate falls, the guards come
  J.caught = pick => {
    J.to(11.1, -4.9);
    J.to(14.45, -7.9);
    J.to(14.45, -9.2, { until: () => HEIST.mode === "shout" });
    J.to(13.6, -9.6, { until: () => HEIST.mode === "shout" });
    J.until("him to shout", 25, () => HEIST.mode === "shout" || TALK.on);
    J.talk("Say nothing");
    J.until("the guards", 70, () => LAW.mode === "stop" && TALK.on);
    J.talk(pick);
  };
  J.cell = () => {
    J.until("the cell", 15, () => PLACE.id === "cell" && PLAYING && !LAW.fade);
    J.note("CELL", `cells ${QUEST.cells}, step ${QUEST.step}, task "${HUD.line}"`);
    J.s(12);
    J.to(5.6, 1.4, { tol: 0.4 });
    J.use("Lie down");
    J.until("the morning", 20, () => PLACE.doors.gate.open > 0.9);
    J.s(4);
    J.on_([6.3, 2.6], [6.3, 4.8]);
    J.to(11.3, 5, { tol: 0.4 });
    J.use("Take your things");
    J.to(0.9, 6.4, { tol: 0.4 });
    J.use("Go out");
    J.until("the Well again", 15, () => PLACE.id === "well" && !LAW.fade);
    J.s(2);
    J.note("CELL", `out: cells ${QUEST.cells}, step ${QUEST.step}, task "${HUD.line}"`);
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
    if (!J.s(25, () => PLACE.id === "docks" && PLACE.doors.quay.open > 0.9)) {
      const m = MATE.p;
      throw new Error("the lock never opens: " + JSON.stringify({ place: PLACE.id, lock: LOCK.on, ready: worldReady("docks"), door: [PLACE.doors.dock.open, PLACE.doors.dock.want], you: [BODY.x, BODY.z], him: m && [m.pos[0], m.pos[2], m.base], mode: MATE.mode, go: MATE.go }));
    }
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
  J.berth = picks => {
    J.to(-6.6, 10.9, { tol: 0.4 });
    J.until("the berth hand", 14, () => TALK.on);
    J.talk(...picks);
  };
  J.clamps = () => {
    J.to(-1.2, -0.35, { tol: 0.3 });
    J.use("Take the helm");
    J.until("the clamps", 25, () => HELM.away && HELM.away.k !== "berth");
    P.hold("KeyW");
    J.until("the way out", 40, () => HELM.away.k !== "free");
    P.hold();
  };
  J.aboard = () => {
    J.to(-3.3, 9.6);
    J.on_([-3.3, 1], [-2.4, -0.3]);
    J.until("him aboard", 25, () => QUEST.step === "board");
    J.s(3);
    J.on_([-3.2, 0.9]);
    J.use("Close");
    if (!J.s(30, () => PLACE.id === "lane")) throw new Error("the ship never leaves: " + JSON.stringify({ hatch: [PLACE.doors.hatch.open, PLACE.doors.hatch.want, PLACE.doors.hatch.locked], ready: worldReady("lane"), you: [BODY.x, BODY.z], him: MATE.p && [MATE.p.pos[0], MATE.p.pos[2], MATE.p.path] }));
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
    J.until("the end of the lane, and his talk", 120, () => (TALK.on && TALK.ready && talkPick(TALK.opts.length - 1), QUEST.step === "cross" && !TALK.on && fact("cross.talked")));
    // (the days between are played by tools/grand-cross.js: here only their end, the marks on the glass)
    crossTry("marks");
    if (!HELM.on) helmSit();
    J.until("the marks on the glass, then the fight", 40, () => QUEST.step === "raid");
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
  J.grab = (q, words, wait = 1.4, second = false) => { J.look(q); if (!USE || !String(val(second ? USE.say2 : USE.say)).includes(words)) throw new Error(`no "${words}" (${USE ? val(USE.say) : "nothing"}), ${ADR.step}, at ${[BODY.x, BODY.y, BODY.z].map(v => v.toFixed(1))}`); pressUse(second); J.s(wait, () => !ACT); J.s(0.3); }; // prettier-ignore
  J.quietShip = () => J.s(9); // (the big ship finds you at the helm: nothing to do, js/39b-fall.js)
  // the blow, his last words with you, the wall, and what you see through the slit
  // (no talk opens there any more, js/39b-fall.js: who does nothing is freed and pushed into the wall by him)
  J.hook = () => {
    J.until("the blow", 90, () => ADR.step === "hook");
    J.until("the dark", 170, () => ADR.step === "dark");
    J.s(4);
  };
  // the same, but with your own hands: the plate off your legs, into the wall, and your breath held at the slit
  J.hide = () => {
    J.until("the blow", 90, () => ADR.step === "hook");
    J.s(170, () => {
      const a = STAGE.act, words = a ? String(val(a.say)) : ""; // prettier-ignore
      if (a && a.at) { const q = stageSpot(a.at, [0, 0, 0]); q && J.look(q); } // prettier-ignore
      P.hold(/plate|breath/i.test(words) ? "KeyE" : "");
      return ADR.step === "dark";
    });
    P.hold();
    if (ADR.step !== "dark") throw new Error("never dark: " + ADR.step + " " + FALL.s);
    if (!fact("fall.breath")) J.note("SLIT", "nothing was asked of your breath");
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
    J.grab(A.tin.at, isFrom("choir") ? "old words" : "tin", 1.4, isFrom("choir"));
    P.hold("KeyC"); J.s(1.5); P.hold(); J.float(2.3, 0.6, 20.5, 0.5); J.float(1.6, 0.2, 19.7, 0.6); J.float(-0.6, 0.1, 19.7); J.float(-6.9, 0.6, 19.6); J.grab(A.spark.at, "spark"); // prettier-ignore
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
    // (which light: you turn her to it and give her way)
    const after = pick === "Go after him", to = after ? AD_HER : adHome(); // prettier-ignore
    J.s(3);
    for (let i = 0; i < 4 && !ADR.go; i++) {
      J.s(12, () => { const d = turnTo(SPACE.ship.yaw, to); HELM.mx += clamp(d * 0.5, -0.03, 0.03); return Math.abs(d) < 0.1; }); // prettier-ignore
      P.hold("KeyW"); J.s(3, () => !!ADR.go); P.hold(); // prettier-ignore
    }
    if (!ADR.go) throw new Error("she does not go " + pick);
    if (after) {
      // along her side in her shadow, the clamps, the lock (js/39b), and into her (js/44)
      J.until("her shadow", 60, () => STAGE.act && /lamps off/i.test(String(val(STAGE.act.say))));
      P.hold("KeyE"); J.s(3, () => !STAGE.act); P.hold(); // prettier-ignore
      // (under her you steer yourself, js/74: the hands of tools/grand-arrive.js, which keep out of the light)
      J.until("her underside", 60, () => arriveUnder() || FALL.docked);
      const o = [0, 0], sure = (U, z, v) => { let k = 99; for (let q = 0; q < 3.2; q += 0.2) for (let i = 0; i < ARRIVE_LAMPS.length; i++) { arriveSpot(i, ARRIVE.t + q, o); k = Math.min(k, len2(o[0] - U.x - v * q, o[1] - U.z - clamp(z - U.z, -15 * q, 15 * q))); } return k; }; // prettier-ignore
      for (let t = 0; t < 1000 && arriveUnder() && !ARRIVE.u.moor; t++) {
        const U = ARRIVE.u; let best = -99, side = 0, pace = 24; // prettier-ignore
        for (const z of [-13, -7, 0, 7, 13]) for (const v of [3.5, 24, 41]) { const hall = Math.abs(U.x + v * 1.5 - ARRIVE_MOUTH.x) < 48 && Math.abs(z) < 12 ? -30 : 0, k = Math.min(sure(U, z, v), 19) + v * 0.05 - Math.abs(z - U.z) * 0.02 + hall; if (k > best) ((best = k), (side = z), (pace = v)); } // prettier-ignore
        P.hold([Math.abs(side - U.z) > 1.2 ? (side > U.z ? "KeyD" : "KeyA") : "", pace < 10 ? "KeyS" : pace > 30 ? "KeyW" : ""].filter(Boolean).join(" "));
        J.s(0.2);
      }
      P.hold();
      J.until("the clamps", 150, () => FALL.docked); // (nobody at the stick: their winch brings you in)
      J.s(3);
      P.walk(-1.5, 0.1); P.walk(-3.3, 0.2); P.walk(-3.3, 1.45); // prettier-ignore
      J.grab([-2.72, 1.3, 1.3], "inner door"); J.s(3); // prettier-ignore
      J.grab([PLACE.doors.hatch.at[0] - 0.02, 1.12, 2.24], "wheel", 0.4);
      J.until("the inside of the big ship", 20, () => PLACE.id !== "adrift" || !PLAYING);
      return J.note("END", "aboard: " + PLACE.id);
    }
    if (!TALK.on) J.s(14, () => TALK.on || !PLAYING);
    // (home is no end any more: the line comes for you, js/77-taken.js)
    for (let i = 0; i < 6 && PLAYING && QUEST.step !== "taken"; i++) (TALK.on && J.talk(), J.s(30, () => TALK.on || !PLAYING || QUEST.step === "taken"));
    if (QUEST.step === "taken") return J.until("the line", 60, () => PLACE.id === "takenship"), J.s(1), J.note("END", "home, and then the line: " + PLACE.id);
    if (HUD.menu !== "end") throw new Error("no end card: menu " + HUD.menu + ", step " + QUEST.step + ", " + JSON.stringify([fact("fall.choice"), ADR.go, ADR.goT, TALK.on ? String(val(TALK.node && TALK.node.say)) : 0, FALL.shadow]));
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
  ["the lift down", () => J.lift()],
];
const end = (berth, truth) => [
  ["the gate, and his question", a => J.gate(a), truth],
  ["the berth hand", a => J.berth(a), berth],
  ["aboard, hatch shut", () => J.aboard()],
  ["the helm, and out of the docks", () => J.clamps()],
]; // prettier-ignore
module.exports = {
  TOOLS,
  // (from the builder to the ship leaving the docks. What comes after: tools/journey-b.js)
  players: {
    // asks around, wins at cards, haggles, buys
    hauler: [
      ...start("hauler", "debt", "hob", ["I carried", "And what do you get", "You climbed", "Then ten", "I'll go and", "Take them"]),
      ["to the bar", () => J.bar()],
      ["the man at his table", a => J.sit(a), ["You set that box", "I get you out", "I shut it", "No", "Where would", "I'll find"]],
      ["asks at the bar: Brakka", () => J.ask("keeper", "Talk to the keeper", "I need a gun", "It's for", "Nothing")],
      ["asks at the bar: Kesh, who lies", () => J.ask("kesh", "Talk to Kesh", "Where does", "Thanks")],
      ["cards at Kesh's table", () => J.cards(24)],
      ["out to the Well", () => J.leave()],
      ["asks the mender", () => J.ask("oke", "Ask about a gun", "There's only")],
      ["the pawnshop: haggles, buys", () => {
        J.hatch();
        J.haggle();
        if (TRADE.on && J.pay()) return;
        // (short of it: another evening at the table, or on tick from Kesh; when he deals to you no more, what he wants instead)
        for (let i = 0; i < 5 && QUEST.step !== "show"; i++) {
          J.s(2);
          J.back();
          const way = J.keshWay();
          J.note("SHORT", `${QUEST.cells} cells, owes ${fact("card.debt") || 0}: ${way || "nothing at Kesh's table"}, task "${HUD.line}"`);
          if (!way) return (J.leave(), J.steal());
          if (way === "work") { J.workOff(); if (!fact("story.knows.secret")) J.ask("hale", "Ask about a gun", "Did you ever", "What else", "Stand up"); J.hatch(); J.know(["He talks", "What he gave"], "Say it quietly"); if (TRADE.on) J.haggle(); } // prettier-ignore
          else (J.cards(24, 14, way), J.leave(), J.hatch(), J.haggle());
          if (TRADE.on) J.pay();
        }
        if (QUEST.step !== "show") throw new Error("never enough cells");
      }],
      ["back to the bar", () => J.back()],
      ["the gun on his table", a => J.show(a), ["Does it do", "Hob said", "Why not", "Who are", "All right. Then"]],
      ["out with him", () => J.out()],
      ["the lane guards, politely", () => { J.to(26, -3.2); J.talk("Dock crew", "Make one up"); J.lock(); }],
      ...end(["Not me", "Paid by", "Show me", "That's how", "Then we"], "#0"),
    ],
    // hears it from the beggar and the drinker, takes it from the back room
    thief: [
      ...start("thief", "blame", "nobody", ["Feel", "I'll go"]),
      ["to the bar", () => J.bar()],
      ["the man at his table", a => J.sit(a), ["Your cells", "I've never", "I look", "Of course", "And you", "I'll find"]],
      ["listens to the bench", () => { J.to(8.4, 6.9, { tol: 0.4 }); J.until("the two on the bench", 30, () => fact("story.knows.pawn")); J.note("KNOW", `bench: "${storyKnown()}", task "${HUD.line}"`); }],
      ["asks the drinker", () => J.ask("drinker", "Ask him about a gun", "Here. One")],
      ["out to the Well", () => J.leave()],
      ["steals it from the back room", () => J.steal()],
      ["back to the bar", () => J.back()],
      ["the gun on his table", a => J.show(a), ["I'd rather", "What's in", "Then keep", "All right. Then"]],
      ["out with him", () => J.out()],
      ["the lane guards, unseen", () => {
        J.to(24, -1.1); if (TALK.on) J.talk("Turn round"); // prettier-ignore
        J.until("them to look away", 60, () => LANE.away);
        J.to(28.6, -1.25, { low: true }); J.to(31.2, -2.6, { low: true }); // prettier-ignore
        J.s(1);
        if (fact("walk.check") !== "sneak") J.note("LANE", "past them as " + fact("walk.check"));
        J.lock();
      }],
      ...end(["Of course it was", "Then we"], "#1"),
    ],
    // caught behind the counter, sits a night, then says to Tamo what he heard
    guard: [
      ...start("guard", "chosen", "crew", ["I wore", "Nobody would", "I'll go and", "Take them"]),
      ["to the bar", () => J.bar()],
      ["the man at his table", a => J.sit(a), ["Back to the wall", "I ask", "You haven't", "I'm quicker", "Then get"]],
      ["out to the Well", () => J.leave()],
      ["asks the beggar", () => J.ask("hale", "Ask about a gun", "Did you ever", "What else", "Stand up")],
      ["behind the counter, caught", a => J.caught(a), "All right. I'll come"],
      ["the cell, a night", () => J.cell()],
      ["the pawnshop: what he heard", () => { J.hatch(); J.know(["He talks", "You read"], "Say it quietly"); J.pay(); }],
      ["back to the bar", () => J.back()],
      ["sits down again", a => J.show(a), ["You said", "I work alone", "All right. Then"]],
      ["out with him", () => J.out()],
      ["the lane guards, pushed", () => { J.to(26, -3.2); J.talk("Push"); const c0 = QUEST.cells; J.to(31, -3.15, { run: true }); J.note("LANE", `she is ${len2(choiceWho("lane2").pos[0] - BODY.x, choiceWho("lane2").pos[2] - BODY.z).toFixed(1)} m behind at the door`); J.lock(); J.note("LANE", `cells ${c0} -> ${QUEST.cells}`); }],
      ...end(["Then we"], "#2"),
    ],
  },
}; // prettier-ignore
