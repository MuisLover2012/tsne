// The people of the Gather, as five players: Toll's night at the forty doors. (node tools/lived.js folk)
const night = (x, z, yaw, more = "") => `const f = { "ring.on": true, "grand.gather": true, "grand.lung": true, "lung.end": "took", "grand.quota": true, "gather.whole": 1, "gather.half": true, "folk.met.toll": true }; for (const k in f) factSet(k, f[k]); QUEST.on = false; QUEST.step = "quota"; WORLD.mem = {}; placeStart("gather"); if (SCENES.place !== PLACE) sceneOpen(); playGo(); GATHER.beat = ""; gatherHour(20.5); LIVED.run(1); bodyPlace(${x}, ${z}, ${yaw}); LIVED.run(0.3); folkTollNight(); ${more}`;
module.exports = [
  {
    id: "doors", most: 200, open: night(50, 31.3, "-Math.PI / 2"), at: () => folkWho("toll").head(),
    meant: function* (P) {
      const N = () => FOLKG.night, T = () => folkWho("toll");
      yield* P.until(() => N().i >= 0, 60);
      yield* P.go(() => Math.min(T().x + 1.3, 48.6), 32.0, "", 20, 0.5);
      yield* P.until(() => STAGE.act, 30); yield* P.look(() => N().at); yield* P.hold("KeyE", () => N().lamp === "you", 4, () => N().at);
      for (let i = N().i; i < 4 && N() && N().ph !== "talk"; i = N().i) {
        yield* P.until(() => N().there, 20); yield* P.go(() => folkDoorAt(N())[0] + 1.0, 32.2, "", 14, 0.4); yield* P.look(() => folkDoorAt(N()));
        if (N().ph === "last") break;
        yield* P.until(() => N().i !== i, 14);
      }
      yield* P.go(31.15, 32.95, "", 8, 0.2); yield* P.until(() => N().offer === "out", 30); yield* P.look(() => [30.54, 0.95, 33.7]); yield* P.hold("KeyE", () => N().offer === "done", 5, () => [30.54, 0.95, 33.7]);
      yield* P.until(() => TALK.on, 8); yield* P.pick("how long"); yield* P.pick("sound like"); yield* P.pick("Only tonight");
      yield* P.until(() => !TALK.on, 8); yield* P.go(41, 25); yield* P.go(41, 20);
    },
    ends: () => over(), check: who => good(who) || (who === "meant" && (fact("folk.night") !== "kept" || !fact("folk.nightLamp") || !fact("folk.nightTried")) ? JSON.stringify([fact("folk.night"), fact("folk.nightLamp"), fact("folk.nightTried")]) : ""),
  }, // prettier-ignore
  // you do go to bed: the sound finds you in the rack
  { id: "bed", most: 160, open: night(47, -26, "0"), at: () => folkWho("toll").head(), meant: function* (P) { for (let i = 0; i < 300; i++) { yield* P.talk(); yield* P.wait(0.5); } }, ends: () => over(), check: who => good(who) || (who === "still" && fact("folk.night") !== "left" ? "night " + fact("folk.night") : "") }, // prettier-ignore
];
module.exports.page = () => {
  window.over = () => !FOLKG.night || FOLKG.night.ph === "after";
  window.good = who => (!fact("ring.weak.note") ? "the note is not known" : !fact("folk.night") ? "no end" : STAGE.fade < 0.99 ? "black" : BODY.pose ? "a pose" : "");
};
