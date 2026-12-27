// ===== testroom: "Test the fighting" on the start menu. The wrecked hold (content/arena.js), with who you want in it, as often as you want =====
// (place: where you try; how: what one skill wants round it, instead of the rows of the menu: 47b)
const TRY = { on: false, who: 1, mood: 0, safe: 1, skills: 0, t: 0, place: "arena", how: null };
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
  ["Skills", "skills", [["What you have learned", 0], ["All of them", 1], ["The ones you picked", 2]]],
]; // prettier-ignore
// where they stand at first
const TRY_AT = [[15.6, 10], [11, 4], [19.6, 9.6], [21, 4], [18, 11.4], [25, 5], [18, 14]]; // prettier-ignore

// who, mood, safe: what the skill you try asks for, or else what the menu says
const tryWant = k => (TRY.how && k in TRY.how ? TRY.how[k] : TRY[k]);
// begin with what the menu says
function tryBegin() {
  tryEnter("arena", null);
  hudTell(
    PLAYWITH.now === "touch"
      ? "All 35 weapons hang on the wall to your left. Pause to change the fight."
      : PLAYWITH.now === "pad"
        ? padSay("All 35 weapons hang on the wall to your left. {MENU} to change the fight.")
        : "All 35 weapons hang on the wall to your left. Esc to change the fight.",
    6,
  );
}
// into a place to try things in, with the skills you want
function tryEnter(place, how) {
  Object.assign(TRY, { on: true, place, how });
  tryLend();
  playPart(place);
  hudLine(""); // (what the story asks of you is not asked here)
}
// away from it: what was lent goes back
function tryEnd() {
  tryGiveBack();
  Object.assign(TRY, { on: false, how: null });
}
function tryTick(dt) {
  const mood = tryWant("mood"), who = TRY_WHO[tryWant("who")][1]; // prettier-ignore
  if (mood === 2) for (const f of FOES.list) if (!f.dead && !f.off && f.state !== "held" && f.state !== "stagger") Object.assign(f, { awake: false, seen: 0, wary: false, alarm: 0, ways: 0, way0: null, state: "idle" }); // prettier-ignore
  // all down: a breath, and they stand there again
  if (!who || !FOES.list.length || FOES.live || FIGHT.down) return void (TRY.t = 0);
  if ((TRY.t += dt) < 3.5) return;
  TRY.t = 0;
  FIGHT.won = 0;
  GREAT.spent = {}; // (they have not heard your word yet)
  GREAT.broken = {};
  const far = (TRY.how ? TRY_NEAR : TRY_AT).slice().sort((a, b) => len2(b[0] - BODY.x, b[1] - BODY.z) - len2(a[0] - BODY.x, a[1] - BODY.z));
  FOES.list.forEach((f, i) => {
    const [x, z] = far[i % far.length], yaw = Math.atan2(BODY.z - z, BODY.x - x) + (TRY.how && mood === 1 && !TRY.how.face ? Math.PI : 0); // prettier-ignore
    foeAway(f);
    foeBack(f, x, z, yaw);
    f.home = [x, z, yaw];
    f.way0 = null;
    if (mood) Object.assign(f, { awake: false, seen: 0, wary: false, state: "idle" });
  });
  sfx("lightsOn", null, 0.7);
}
MENUS.try = () => [
  ["Test the fighting", "One room, every weapon. Your story is kept."],
  [
    [TRY.on && FIGHT.on ? "Begin again" : "Begin", tryBegin],
    ...TRY_SET.map(([n, k, c]) => [`${n}<em>${c[TRY[k]][0]}</em>`, d => ((TRY[k] = (TRY[k] + (d || 1) + c.length) % c.length), menuOpen("try", 1)), true]),
    ["Choose the skills one by one", () => tryList("try")],
    ["The space fight instead", () => (tryEnd(), playPart("flight"))],
    ["Back", () => MENUS.try.back()],
  ],
  PLAYWITH.now === "touch" ? "" : "Mouse shoot · right mouse the weapon's trick · Q dodge · Space leap · Shift + C slide · E grab from behind · 1 to 4 weapons · K skills, one by one",
]; // prettier-ignore
MENUS.try.back = () => menuOpen(TRY.on && FIGHT.on ? "pause" : "start");

{
  const open = foesOpen, tick = foesTick, hurt = fightHurt, struck = foeHurt, begin = fightOpen; // prettier-ignore
  foesOpen = () => {
    if (PLACE.id !== TRY.place) tryEnd();
    if (!TRY.on || PLACE.id !== "arena") return open();
    const who = TRY_WHO[tryWant("who")][1], mood = tryWant("mood"), at = TRY.how ? TRY_NEAR : TRY_AT; // prettier-ignore
    if (who) {
      PLACE.waves = null;
      PLACE.foes = who.map((kind, i) => ({
        kind,
        x: at[i][0],
        z: at[i][1],
        yaw: mood !== 1 ? Math.PI : TRY.how ? (TRY.how.face ? Math.PI : 0) : (i % 2) * Math.PI,
      }));
    }
    open();
    TRY.t = 0;
    if (who && !mood) for (const f of FOES.list) foeWake(f, false);
  };
  foesTick = dt => (TRY.on && tryTick(dt), tick(dt));
  // (those who only stand there take what an awake one takes, so that you see what a weapon really does)
  foeHurt = (f, ...hit) => (TRY.on && tryWant("mood") === 2 && !f.dead && (f.awake = true), struck(f, ...hit));
  // you feel it, and see what it would have cost; then your marks are back
  fightHurt = (n, at, sure) => {
    if (TRY.on && tryWant("safe") && !FIGHT.down && FIGHT.hp - n < 1) FIGHT.hp = (tryWant("hp") || FIGHT.max) + n;
    return hurt(n, at, sure);
  };
  fightOpen = () => (begin(), TRY.on && TRY.how && PLACE.id === TRY.place && tryReady());
  const part = playPart;
  playPart = id => (id !== TRY.place && tryEnd(), part(id));
}
addEventListener("DOMContentLoaded", () => {
  const start = MENUS.start, pause = MENUS.pause; // prettier-ignore
  MENUS.start = () => {
    const m = start();
    m[1].splice(
      m[1].findIndex(r => r[0] === "Try a part"),
      0,
      ["Try the skills", () => tryList("start")],
      ["Test the fighting", () => menuOpen("try")],
    );
    return m;
  };
  MENUS.pause = () => {
    const m = pause();
    if (!TRY.on || QUEST.on) return m;
    m[1] = m[1].filter(r => r[0] !== "Skills"); // (yours: here it is all of them)
    const next = TRY.how ? [["The next skill", () => tryNext(1)]] : [];
    m[1].splice(1, 0, ...next, ["Try the skills", () => tryList("pause")], ...(TRY.place === "arena" ? [["Change the fight", () => menuOpen("try")]] : []));
    return m;
  };
});
