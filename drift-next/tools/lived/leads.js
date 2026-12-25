// Your own trail under her orders: each clue is said to you, and points at the next. (node tools/lived.js leads --as meant)
const day = `grandTry("gather"); for (let i = 0; i < 80 && !(PLACE.id === "gather" && GATHER.beat === "walk"); i++) LIVED.run(0.5); gatherBeat("work"); bodyPlace(46, 15, 1.2); LIVED.run(1);`;
const clean = `for (const k in LEDGER.facts) if (/^(lead|folk|quota|ring|break|lung|eye)\\b/.test(k)) delete LEDGER.facts[k];`;
// home in the Gather with these facts, in the chapter of her list
const home = facts => `${clean} { const f = { "ring.on": true, "grand.taken": true, "grand.gather": true, "grand.lung": true, "lung.end": "took", "lung.folk": "thin", "gather.whole": 1, "folk.met.toll": true, "quota.begun": true, ${facts} }; for (const k in f) factSet(k, f[k]); } QUEST.on = true; QUEST.step = "quota"; hudLine(""); WORLD.mem = {}; placeStart("gather"); if (SCENES.place !== PLACE) sceneOpen(); playGo(); GATHER.beat = "home"; GATHER.shown = true; if (typeof gatherHour === "function") gatherHour(9, true); bodyPlace(47, 14, 1.2); LIVED.run(0.5);`;
const no = { still: "nothing runs: a lead waits for you", away: "as still", off: "as still", wild: "as still" };
module.exports = [
  {
    id: "maker", most: 130, open: day, not: no, at: () => gatherWho("hadek").head(),
    meant: function* (P) {
      yield* P.until(() => fact("lead.maker"), 40);
      yield* P.wait(1);
      if (!shows("door 4")) LIVED.faults.push("no word of door 4: " + own());
      bodyPlace(59, -14, 0);
      yield* P.wait(0.5);
      yield* P.until(() => len2(gatherWho("ammet").x - 61.6, gatherWho("ammet").z + 18.7) < 1, 70); // (she comes from breakfast)
      yield* talkTo(P, "ammet", 61.2, -17.4);
      yield* P.pick("How is it made");
      yield* P.wait(1);
      yield* P.pick("fold it twice");
      yield* P.wait(1.2);
    },
    ends: () => !!fact("folk.said.ammet.how") && shows("where Oru goes"),
  },
  {
    // in the steam, where Toll can't hear: what the rings listen to, and where you could see it from
    id: "sefa", most: 40, not: no,
    open: `${clean} placeStart("lung"); LUNG.away = null; factSet("ring.on", true); factSet("grand.taken", true); factSet("grand.gather", true); factSet("folk.said.ammet.how", true); grandTry("lung"); LIVED.run(0.5); Object.assign(LUNG.s, { hall: true, home: true, strip: "warned", dogs: 0, told: { start: 1, valve: 1, sefa: 1 } }); bodyPlace(14, 0, Math.PI); LIVED.run(1);`,
    meant: function* (P) {
      yield* P.wait(1);
      if (!shows("Sefa was here")) LIVED.faults.push("not sent to Sefa: " + own());
      const p = lungWho("sefa");
      talkOpen(p, lungWashTalk());
      yield* P.pick("What does it listen to");
      yield* P.wait(1);
      yield* P.pick("think about it");
      yield* P.wait(1);
    },
    ends: () => !!fact("lead.look") && !TALK.on,
  },
  {
    id: "longline", most: 60, open: home(`"lead.look": true, "folk.said.ammet.how": true, "ring.weak.steam": true`), not: no,
    meant: function* (P) { yield* P.until(() => fact("lead.told.longline"), 50); yield* P.wait(1); },
    ends: () => !!fact("lead.told.ribs") && !!fact("lead.told.longline") && shows("Her list first"),
  }, // prettier-ignore
  {
    id: "door5", most: 60, open: home(`"folk.said.ammet.how": true, "ring.weak.steam": true, "lead.told.ribs": true`), not: no,
    meant: function* (P) { yield* P.wait(1); if (!shows("Ask him")) LIVED.faults.push("not sent to Oru: " + own()); const o = gatherWho("oru"); folkTalk("oru"); yield* P.wait(1); void o; yield* P.pick("behind door 5"); yield* P.wait(1); yield* P.pick("leave you to it"); yield* P.wait(1.2); },
    ends: () => !!fact("lead.look") && shows("Her list first"),
  }, // prettier-ignore
  {
    id: "note", most: 120, open: home(`"lead.look": true, "folk.said.ammet.how": true, "ring.weak.steam": true, "quota.done": true, "quota.after": true, "gather.half": true`), not: no,
    meant: function* (P) {
      yield* P.until(() => fact("lead.told.glass"), 20);
      yield* P.wait(1);
      if (!shows("Ammet wants a word")) LIVED.faults.push("not sent to Ammet: " + own());
      folkTalk("ammet"); yield* P.wait(1); yield* P.pick("listens for one note"); yield* P.wait(1); yield* P.pick("fold it twice"); yield* P.wait(1.2);
      if (!shows("little door handle")) LIVED.faults.push("not sent to Toll: " + own());
      folkTalk("toll"); yield* P.wait(1); yield* P.pick("little door handle"); yield* P.wait(1); yield* P.pick("go to bed"); yield* P.wait(2);
    },
    ends: () => !!FOLKG.night,
  }, // prettier-ignore
  {
    id: "page", most: 20, open: home(`"lead.look": true, "folk.said.ammet.how": true, "ring.weak.steam": true, "quota.done": true, "ring.weak.note": true, "grand.quota": true, "ring.weak.mast": true, "grand.eye": true`), not: no,
    meant: [["wait", 2]],
    ends: () => { const j = JOURNAL.lines().find(l => l.id === "leads"); return !!j && j.text.length === 7 && !shows("Ammet"); },
  }, // prettier-ignore
];
module.exports.page = () => {
  // the words of your own under the task, and going up to somebody to talk
  window.own = () => (document.querySelector("#todo em") ? document.querySelector("#todo em").textContent : "");
  window.shows = words => own().includes(words);
  window.talkTo = function* (P, id, x, z) {
    yield* P.go(x, z, "", 25, 0.4);
    const head = () => gatherWho(id).head(); // prettier-ignore
    for (let i = 0; i < 4 && !TALK.on; i++) { yield* P.look(head); yield* P.wait(0.3); yield* P.press("KeyE"); yield* P.wait(0.5); } // prettier-ignore
  };
};
