// ===== a battle in the sky over the deck you walk on (levels with `hull`, 17u): the Concord's patrol comes for the big ship =====
// The flow of the crossing (18ze) says what stage it is in and where a run of fire or a ship comes down; this file flies it, draws it
// and makes its light and its noise. Everything here is in the level's own cells (x east, y south, z up), drawn by the space drawers
// through deckDraw (17u). Numbers, ships and paths: content/space/deck-battle.js.
const SKYF = {
  stage: "", // "" none; "far" flashes among the stars; "lamps" their patrol is close, its lights in a row; "near" over your head; "after" it moves off
  t: 0, // seconds into the stage
};
// what the battle does from now on (a stage's name, "" for nothing)
function skyFight(stage) {
  SKYF.stage = stage;
  SKYF.t = 0;
}
// a run of fire over the deck from a to b ([x, y] each), w cells wide: `warn` seconds of warning on the plates, then the rounds walk along
// it, and whoever stands in it is hit: { a, b, w, warn }
function deckStrafe(o) {}
// a ship of the patrol's comes down: it meets the deck at `at`, slides to `rest` and lies there burning, something to hide behind:
// { at: [x, y], rest: [x, y], fa }
function deckCrash(o) {}
// what flies over the deck, from your eye, once the deck itself stands in the picture (13-walkview)
function skyFightDraw() {}
on("built", () => skyFight(""));
on("tick", d => {
  if (HD.on && SKYF.stage) SKYF.t += d.dt;
});
