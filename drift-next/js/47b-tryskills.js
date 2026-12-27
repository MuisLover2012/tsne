// ===== tryskills: "Try the skills" on the start menu. Every skill there is, in a list: switch any of them on, or try one at once, with those round
// you it needs. It is all lent: your own skills and your story stay as they were (tryLend, tryGiveBack). Test: tools/tryskills.js =====
// picks: the ones you switched on; great: the one on the great key; one: the skill you try now; own: what is yours, kept aside; from: where Back goes
const TRYS = { picks: {}, great: "", one: "", own: null, from: "start", group: 0, el: null, was: "", loop: false, t0: 0, id: "" };
// where they stand while you try one skill: close by, on your side of the gap
const TRY_NEAR = [[7.6, 8.2], [9.4, 9.9], [10.2, 6.8]]; // prettier-ignore
const TRY_CROWD = { nobody: 0, one: 1, three: 2, big: 3, plates: 4 }; // (rows of TRY_WHO)
// what a skill wants round it: [who, mood, more]. mood: 0 after you, 1 they don't know you are there, 2 they only stand there.
// more: gun; hp: marks of health you begin with; safe: 0 when you have to fall for it; face: they look your way; place; tip: what to do, where its own words don't say
const TRY_HOW = {
  airstep: ["nobody", 0], airtwo: ["nobody", 0], storm: ["three", 0], steamstep: ["three", 0], passcell: ["three", 0],
  wallkick: ["nobody", 0], wallrun: ["nobody", 0], drop: ["three", 2], bounce: ["three", 2], hang: ["three", 2, { gun: "needle" }], aloft: ["three", 2, { gun: "maul" }], meteor: ["three", 0],
  ram: ["three", 0], freight: ["three", 0], runload: ["nobody", 0, { tip: "Shoot first, then load while you run." }], runbrace: ["three", 0, { gun: "maul" }], slideload: ["nobody", 0, { tip: "Shoot a few times first." }], longslide: ["nobody", 0], wall: ["three", 0],
  silent: ["three", 1], fingers: ["one", 1], still: ["one", 1, { face: 1 }], creep: ["one", 1, { face: 1 }], peek: ["one", 0], brace: ["three", 0], blind: ["three", 0],
  hop: ["three", 1], front: ["three", 0], gone: ["three", 1], big: ["big", 1], hostage: ["three", 0], vanish: ["three", 1], necks: ["three", 0],
  mark: ["three", 0, { gun: "needle" }], nowhere: ["three", 1], chain: ["three", 2], pierce: ["one", 0, { tip: "Wait until somebody is behind a crate." }], stop: ["three", 0],
  iron: ["three", 2], pull: ["three", 2], voice: ["one", 1], dark: ["one", 1], cloud: ["three", 0], ironclock: ["three", 0], mine: ["three", 0],
  face: ["nobody", 0, { place: "well", tip: "Talk to anybody here." }], friend: ["nobody", 0, { place: "well", tip: "Do something wrong where they can see it." }],
  sleeve: ["nobody", 0, { place: "well", tip: "Let them catch you taking something." }], bargain: ["nobody", 0, { place: "well", tip: "Go to somebody who sells things." }],
  feud: ["three", 0], fear: ["three", 0], enough: ["three", 0],
  lastbreath: ["three", 0, { hp: 1, safe: 0, tip: "Let them hit you." }], take: ["three", 0, { hp: 1 }], blood: ["three", 0, { hp: 1 }], adrenaline: ["three", 0, { hp: 1 }],
  bandage: ["nobody", 0, { hp: 1 }], secondwind: ["three", 0, { hp: 1, tip: "Get out of their sight and stay there." }], nothing: ["three", 0],
  rain: ["three", 2, { gun: "limpet" }], spring: ["three", 2], corner: ["three", 0], nofloor: ["nobody", 0], above: ["one", 1], weight: ["three", 2, { gun: "maul" }], takeoff: ["three", 1],
  riposte: ["three", 0], airturn: ["three", 0], under: ["plates", 0], trail: ["three", 0], outofsteam: ["one", 0], headcount: ["three", 1], bowling: ["three", 0], loud: ["three", 0, { gun: "maul" }],
  hush: ["one", 1, { gun: "knife", tip: "Throw the knife at them." }], echoes: ["one", 1], belong: ["one", 1, { face: 1 }], loot: ["one", 1], bang: ["three", 1], rested: ["one", 1, { hp: 1 }],
  nothingleft: ["three", 0, { hp: 1 }], lastround: ["three", 2], playdead: ["three", 0, { hp: 1 }], steamheal: ["nobody", 0, { hp: 1 }], wrongway: ["three", 0],
  samebody: ["nobody", 0, { place: "flight" }], drinks: ["nobody", 0, { place: "flight" }],
  clerkSoft: ["three", 1], hushSoft: ["three", 1], clerkDraw: ["three", 2, { tip: "Take another gun, then this one again." }], tackIn: ["three", 2, { tip: "Empty it, take another gun, then this one again." }],
  sparrowDown: ["three", 0], threshChaff: ["three", 0], torchWind: ["three", 0], echoEar: ["three", 0], echoSlow: ["three", 0], stillThrow: ["three", 0], batonLong: ["three", 0], arcDead: ["three", 0],
  tieGun: ["three", 0], ironGun: ["three", 0], magnetGun: ["three", 0], magnetBack: ["three", 0], limpetStep: ["three", 0], steamScald: ["three", 0], flashGrab: ["three", 0],
  handDraw: ["three", 0, { tip: "Take another gun, then this one again." }], handStep: ["three", 0], fastFree: ["three", 0], fastPick: ["plates", 0], shotBlind: ["three", 0], farGone: ["three", 0], farSee: ["three", 0],
  heavyLight: ["three", 0, { tip: "Take another gun, then dodge." }], heavyLast: ["three", 0], closeSwat: ["three", 0], closeLoad: ["three", 2, { tip: "Empty your gun first, then strike." }],
  rifleBack: ["three", 2, { tip: "Empty it, take your other gun, then this one again." }],
}; // prettier-ignore
// the list, in groups: the ten moves, the mixes, and the weapons by their kind: [name, ids]
const tryGroups = () =>
  (TRYS.groups ||= [
    ...Object.keys(WAYS)
      .filter(m => m !== "arms" && m !== "kinds")
      .map(m => {
        const W = WAYS[m], ways = Object.values(W.ways); // prettier-ignore
        return [W.name, [...ways.flatMap(L => [L.first, L.then]), W.great].filter(Boolean).map(k => k.id), W.use];
      }),
    ["Two habits in one", Object.keys(MIXES), "What two moves make together."],
    ...Object.values(KINDS_ON).map(K => [K.name.replace(/^./, c => c.toUpperCase()), [...K.skills, ...K.guns.flatMap(g => HANDS_ON[g].skills)].map(k => k.id), "What they all share, and what each of them can become."]), // prettier-ignore
    ["Relics and things you throw", Object.keys(HANDS_ON).filter(g => !KIND_OF[g]).flatMap(g => HANDS_ON[g].skills.map(k => k.id)), "What each of them can become."], // prettier-ignore
  ]);
const tryAll = () => tryGroups().flatMap(g => g[1]);
// is it switched on, in what you try?
const tryHas = id => TRY.skills === 1 || (TRY.skills === 2 ? !!TRYS.picks[id] : !!(TRYS.own || SKILLED).got[id]);
// a skill with all it needs: what it grew from, and the first changes of the two habits of a mix
function tryNeeds(id) {
  const out = [id], K = SKILL_AT[id]; // prettier-ignore
  for (let k = K; k.on; k = SKILL_AT[k.on]) out.push(k.on);
  for (const w of K.of || []) out.push(LEANS[w].first.id);
  return out;
}
// ---- lending: SKILLED holds what you try; what is yours waits in TRYS.own ----
function tryLend() {
  const S = SKILLED;
  TRYS.own ||= { got: S.got, free: S.free, lean: S.lean, great: S.great, lent: S.lent };
  const own = TRYS.own;
  S.got = TRY.skills === 2 ? { ...TRYS.picks } : own.got;
  S.lent = TRY.skills === 1 || own.lent;
  S.great = (TRY.skills && TRYS.great) || own.great;
  FIGHT.most = stageNow().most;
}
function tryGiveBack() {
  if (TRYS.own) Object.assign(SKILLED, TRYS.own);
  TRYS.own = null;
  FIGHT.most = stageNow().most;
}
{
  const keep = skillsKeep, read = skillsRead, stage = skillStage, key = fightKey, open = uiOpen, tick = hudTick; // prettier-ignore
  skillsKeep = () => TRYS.own || keep(); // (what is lent is never written down)
  skillsRead = d => ((TRYS.own = null), read(d)); // (a story is loaded: that is yours now)
  skillStage = () => (TRYS.own && TRY.skills ? 3 : stage()); // (breath enough to try them)
  fightKey = code => {
    if (PLAYING && TRY.on && TRY.how && (code === "KeyN" || (code === "KeyB" && TRY.place !== "flight"))) return (tryNext(code === "KeyN" ? 1 : -1), true); // prettier-ignore
    return key(code);
  };
  uiOpen = id => (id === "skills" && TRY.on ? HUD.menu || TALK.on || ((TRYS.from = "play"), open("tryskills")) : open(id));
  hudTick = dt => (tick(dt), tryCard());
}
// ---- trying one ----
function tryOne(id) {
  const K = SKILL_AT[id], [who, mood, more] = TRY_HOW[id] || (K.arm ? ["three", 2] : ["one", 0]), ship = K.way === "ship"; // prettier-ignore
  TRYS.one = id;
  TRY.skills = 2;
  TRYS.picks = Object.fromEntries(tryNeeds(id).map(k => [k, true]));
  if (K.tier === 4) TRYS.great = id;
  const gun = K.arm && (GUNS[K.arm] ? K.arm : KINDS_ON[K.arm].guns[0]),
    how = { who: TRY_CROWD[who], mood, safe: 1, gun, ...more };
  if (HUD.menu) menuShut();
  tryEnter(how.place || (ship ? "flight" : "arena"), how);
}
// the one after it in the list, or before
function tryNext(d) {
  const L = tryAll();
  tryOne(L[(L.indexOf(TRYS.one) + d + L.length) % L.length]);
}
// the fight begins, or begins again: the weapon it is about in your hand, and as hurt as it needs you
function tryReady() {
  const H = TRY.how;
  if (TRY.place === "well") QUEST.cells = Math.max(QUEST.cells || 0, 12); // (something to spend. The story has its own count, in its save)
  if (!FIGHT.on) return;
  GREAT.spent = {};
  GREAT.broken = {};
  if (H.hp) FIGHT.hp = H.hp;
  if (!H.gun || H.gun === "tack") return;
  const g = GUNS[H.gun];
  if (!GUN.have.includes(H.gun)) GUN.have.push(H.gun);
  if (g.slot === "throw") ARMS.stock[H.gun] = g.stock || 3;
  GUN.load[H.gun] = g.load;
  gunTake(H.gun);
}
// what you are trying, at the side while you play
function tryCard() {
  const on = PLAYING && TRY.on && !!TRY.how && !HUD.menu && !TALK.on && !TRADE.on, T = TRYS; // prettier-ignore
  if (!T.el) {
    if (!on) return;
    $("hud").append((T.el = Object.assign(document.createElement("div"), { id: "trying" })));
  }
  hudShow(T.el, on);
  if (!on) return;
  const now = TRYS.one + PLAYWITH.now;
  if (T.was === now) return;
  T.was = now;
  const K = SKILL_AT[T.one], L = tryAll(), key = skillKey(K); // prettier-ignore
  const back = TRY.place === "flight" ? "" : "B before · ";
  const keys = { keys: `N next · ${back}${TRY.place === "flight" ? "Esc" : "K"} all skills`, pad: padSay("{MENU}: the next skill, or all of them"), touch: "Pause: the next skill, or all of them" }[PLAYWITH.now]; // prettier-ignore
  T.el.innerHTML = `<i>${skillMoves(K).replace(/^./, c => c.toUpperCase())} · ${L.indexOf(T.one) + 1} of ${L.length}</i><b>${K.name}</b><p>${K.say}</p>${TRY.how.tip ? `<p class="tip">${TRY.how.tip}</p>` : ""}${key ? `<s>${key}</s>` : ""}<em>${keys}</em>`;
}
// ---- the two pages: the groups, and the skills of one ----
function tryList(from) {
  TRYS.from = from;
  menuOpen("tryskills");
}
// switch one on or off; what it needs comes with it, what grew from it goes
function trySwitch(id) {
  const on = !tryHas(id);
  TRYS.picks = Object.fromEntries(tryAll().filter(tryHas).map(k => [k, true])); // prettier-ignore
  TRY.skills = 2;
  if (on) for (const k of tryNeeds(id)) TRYS.picks[k] = true;
  else for (const k of tryAll()) if (tryNeeds(k).includes(id)) delete TRYS.picks[k];
  if (on && SKILL_AT[id].tier === 4) TRYS.great = id;
  tryChanged();
}
// all of them on (1), or none (2)
function trySwitchAll(way) {
  TRY.skills = way;
  TRYS.picks = {};
  tryChanged();
}
// what you switched counts at once, also in the middle of a fight
function tryChanged() {
  if (TRY.on) tryLend();
  menuOpen(HUD.menu, true);
}
// how a skill stands in the list: what it is among the others
const tryNote = K =>
  K.arm
    ? (HANDS_ON[K.arm] || KINDS_ON[K.arm]).name.replace(/^./, c => c.toUpperCase())
    : K.tier === 4
      ? "The great one"
      : K.tier === 3
        ? skillMoves(K)
        : K.on
          ? `Grows from ${SKILL_AT[K.on].name}`
          : "";
function tryRow(id) {
  const K = SKILL_AT[id], key = skillKey(K), arm = HANDS_ON[K.arm] ? K.arm : K.arm && KINDS_ON[K.arm].guns[0], on = tryHas(id); // prettier-ignore
  const T = arm && THINGS[armThing(arm)];
  return {
    id,
    name: K.name,
    tag: on ? "On" : "",
    note: tryNote(K),
    thing: T ? T.make : null,
    text: `${DEMOS[id] ? `<canvas class="trydemo" width="160" height="84"></canvas>` : ""}${K.say}${K.price ? `<br><span class="price">${K.price}</span>` : ""}${key ? `<br><b class="trykey">${key}</b>` : ""}`,
    acts: [["Try it now", () => tryOne(id)], [on ? "Switch it off" : "Switch it on", () => trySwitch(id)]], // prettier-ignore
  };
}
uiPage("tryskills", {
  title: "Try the skills",
  say: "All of them are here to try. Your story, and what you learned in it, stay as they are.",
  rows: () => {
    const all = tryAll(), n = all.filter(tryHas).length; // prettier-ignore
    return [
      { name: TRY.on ? "Go on with these" : "Begin with these", note: n === all.length ? "All of them" : `${n} on`, go: () => (TRY.on ? playGo() : tryBegin()) },
      ...tryGroups().map(([name, ids], i) => ({ name, note: `${ids.filter(tryHas).length} of ${ids.length} on`, go: () => ((TRYS.group = i), menuOpen("trypick")) })),
      { name: "Switch all of them on", go: () => trySwitchAll(1) },
      { name: "Switch all of them off", go: () => trySwitchAll(2) },
    ]; // prettier-ignore
  },
  back: () => (TRYS.from === "play" ? playGo() : menuOpen(TRYS.from)),
});
uiPage("trypick", {
  title: () => tryGroups()[TRYS.group][0],
  say: () => tryGroups()[TRYS.group][2],
  rows: () => tryGroups()[TRYS.group][1].map(tryRow),
  back: () => (menuOpen("tryskills"), (HUD.sel = TRYS.group + 1), menuMark()),
});
// the small scene beside a skill, as long as that page is open
{
  const side = uiSide;
  uiSide = () => {
    side();
    if (HUD.menu !== "trypick" || TRYS.loop) return;
    TRYS.loop = true;
    const go = now => {
      if (HUD.menu !== "trypick") return void (TRYS.loop = false);
      const c = document.querySelector("#mtext .trydemo"), r = UI.page && UI.page.now[HUD.sel]; // prettier-ignore
      if (c && r) {
        if (TRYS.id !== r.id) ((TRYS.id = r.id), (TRYS.t0 = now));
        demoDraw(c, r.id, (now - TRYS.t0) / 1000);
      }
      requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  };
}
