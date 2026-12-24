// ===== testroom: "Test the fighting" on the start menu. The wrecked hold (content/arena.js), with who you want in it, as often as you want =====
const TRY = { on: false, who: 1, mood: 0, safe: 1, skills: 0, t: 0, lent: false };
// [name, who]. null: the whole fight as it is, in waves
const TRY_WHO = [
  ["Nobody", []],
  ["One shooter", ["gunner"]],
  ["Three shooters", ["gunner", "gunner", "gunner"]],
  ["The big one with the bar", ["hauler"]],
  ["Two behind plates", ["warden", "warden"]],
  ["Two with knives", ["flay", "flay"]],
  ["Three drones", ["drone", "drone", "drone"]],
  ["The drum gun", ["drummer"]],
  ["The scatter gun", ["breacher"]],
  ["Bursts of three", ["trooper"]],
  ["Two who spray and run", ["sprayer", "sprayer"]],
  ["The pump gun", ["sweeper"]],
  ["The sniper", ["marksman"]],
  ["A captain and two of the watch", ["captain", "watchman", "watchman"]],
  ["A mixed group", ["gunner", "warden", "flay", "drone"]],
  ["A team with a plan", ["trooper", "gunner", "drummer", "sprayer", "marksman"]],
  ["One of every kind", ["gunner", "hauler", "warden", "flay", "drone", "drummer", "breacher"]],
  ["The full fight, in waves", null],
];
const TRY_SET = [
  ["Against", "who", TRY_WHO.map((w, i) => [w[0], i])],
  ["They", "mood", [["Know you are there", 0], ["Have not seen you yet", 1], ["Only stand there", 2]]],
  ["You", "safe", [["Can be beaten", 0], ["Can't be beaten", 1]]],
  ["Skills", "skills", [["What you have learned", 0], ["All of them", 1]]],
]; // prettier-ignore
// where they stand at first
const TRY_AT = [[15.6, 10], [11, 4], [19.6, 9.6], [21, 4], [18, 11.4], [25, 5], [18, 14]]; // prettier-ignore

function tryBegin() {
  const own = SKILLED.lent && !TRY.lent;
  TRY.on = true;
  SKILLED.lent = !!TRY.skills || own;
  TRY.lent = !!TRY.skills;
  playPart("arena");
  TRY.on = true;
  hudTell(
    PLAYWITH.now === "touch"
      ? "All 35 weapons hang on the wall to your left. Pause to change the fight."
      : PLAYWITH.now === "pad"
        ? padSay("All 35 weapons hang on the wall to your left. {MENU} to change the fight.")
        : "All 35 weapons hang on the wall to your left. Esc to change the fight.",
    6,
  );
}
// away from it: what was lent goes back
function tryEnd() {
  if (TRY.lent) SKILLED.lent = TRY.lent = false;
  TRY.on = false;
}
function tryTick(dt) {
  if (TRY.mood === 2) for (const f of FOES.list) if (!f.dead && !f.off && f.state !== "held" && f.state !== "stagger") Object.assign(f, { awake: false, seen: 0, wary: false, alarm: 0, ways: 0, way0: null, state: "idle" }); // prettier-ignore
  // all down: a breath, and they stand there again
  if (!TRY_WHO[TRY.who][1] || !FOES.list.length || FOES.live || FIGHT.down) return void (TRY.t = 0);
  if ((TRY.t += dt) < 3.5) return;
  TRY.t = 0;
  FIGHT.won = 0;
  const far = TRY_AT.slice().sort((a, b) => len2(b[0] - BODY.x, b[1] - BODY.z) - len2(a[0] - BODY.x, a[1] - BODY.z));
  FOES.list.forEach((f, i) => {
    const [x, z] = far[i % far.length], yaw = Math.atan2(BODY.z - z, BODY.x - x); // prettier-ignore
    foeAway(f);
    foeBack(f, x, z, yaw);
    f.home = [x, z, yaw];
    f.way0 = null;
    if (TRY.mood) Object.assign(f, { awake: false, seen: 0, wary: false, state: "idle" });
  });
  sfx("lightsOn", null, 0.7);
}
MENUS.try = () => [
  ["Test the fighting", "One room, every weapon. Your story is kept."],
  [
    [TRY.on && FIGHT.on ? "Begin again" : "Begin", tryBegin],
    ...TRY_SET.map(([n, k, c]) => [`${n}<em>${c[TRY[k]][0]}</em>`, d => ((TRY[k] = (TRY[k] + (d || 1) + c.length) % c.length), menuOpen("try", 1)), true]),
    ["The space fight instead", () => (tryEnd(), playPart("flight"))],
    ["Back", () => MENUS.try.back()],
  ],
  PLAYWITH.now === "touch" ? "" : "Mouse shoot · right mouse the weapon's trick · Q dodge · Space leap · Shift + C slide · E grab from behind · 1 to 4 weapons · K skills",
]; // prettier-ignore
MENUS.try.back = () => menuOpen(TRY.on && FIGHT.on ? "pause" : "start");

{
  const open = foesOpen, tick = foesTick, hurt = fightHurt, struck = foeHurt; // prettier-ignore
  foesOpen = () => {
    if (PLACE.id !== "arena") tryEnd();
    if (!TRY.on) return open();
    const who = TRY_WHO[TRY.who][1];
    if (who) {
      PLACE.waves = null;
      PLACE.foes = who.map((kind, i) => ({
        kind,
        x: TRY_AT[i][0],
        z: TRY_AT[i][1],
        yaw: TRY.mood === 1 ? (i % 2) * Math.PI : Math.PI,
      }));
    }
    open();
    TRY.t = 0;
    if (who && !TRY.mood) for (const f of FOES.list) foeWake(f, false);
  };
  foesTick = dt => (TRY.on && tryTick(dt), tick(dt));
  // (those who only stand there take what an awake one takes, so that you see what a weapon really does)
  foeHurt = (f, ...hit) => (TRY.on && TRY.mood === 2 && !f.dead && (f.awake = true), struck(f, ...hit));
  // you feel it, and see what it would have cost; then your marks are back
  fightHurt = (n, at, sure) => {
    if (TRY.on && TRY.safe && !FIGHT.down && FIGHT.hp - n < 1) FIGHT.hp = FIGHT.max + n;
    return hurt(n, at, sure);
  };
  const part = playPart;
  playPart = id => (id !== "arena" && tryEnd(), part(id));
}
addEventListener("DOMContentLoaded", () => {
  const start = MENUS.start, pause = MENUS.pause; // prettier-ignore
  MENUS.start = () => {
    const m = start();
    m[1].splice(
      m[1].findIndex(r => r[0] === "Try a part"),
      0,
      ["Test the fighting", () => menuOpen("try")],
    );
    return m;
  };
  MENUS.pause = () => {
    const m = pause();
    if (TRY.on && !QUEST.on) m[1].splice(1, 0, ["Change the fight", () => menuOpen("try")]);
    return m;
  };
});
