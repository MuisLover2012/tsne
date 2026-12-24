// ===== skills: what you become. Eight ways, forks in each, a great skill at the end of seven. The design: SKILLS.md; the screen: 42-tree =====
// A skill is a new thing you can do, never a number. `skill(id)` is asked where the thing itself lives (20 to 23, 26, 32 and below).
// WAYS: tier 1 to 3 (two skills in one tier are a fork: taking one shuts the other until you are Unbound), 4: the great skill.
// deed: what counts for a way; at: after how many deeds it gives you a spark. key: what to press; price: what a great skill costs you each time
const WAYS = {
  talker: {
    name: "Talking", use: "Words, lies and picking pockets.", gun: "your mouth and your fingers", idea: "Most doors open from the inside. You only need somebody to want it.", deed: "people you talk round, pockets, and guns put down", at: [1, 3, 6, 10],
    skills: [
      { id: "face", tier: 1, name: "Read a face", say: "While you talk with somebody you see how they feel, and which words would move them." },
      { id: "fingers", tier: 1, name: "Light fingers", say: "From behind, while nobody watches your hands, a pocket is yours without a sound." },
      { id: "again", tier: 2, name: "Never mind that", say: "The first wrong word to anybody is forgotten. They go on listening." },
      { id: "unload", tier: 2, name: "Empty hands", say: "From behind you slip the cell out of their gun. They pull the trigger, and nothing comes.", key: "voice" },
      { id: "friend", tier: 3, name: "A good name", say: "Who sees you do wrong keeps it to themselves, short of blood. People would rather like you." },
      { id: "sleeve", tier: 3, name: "Up your sleeve", say: "The first time in a place that you are caught taking, your hands are empty before they look." },
      { id: "enough", tier: 4, name: "Enough", key: "great", say: "One word stops a fight. Everybody lowers their weapon; whoever has seen blood lays it down for good.", price: "It works once in a place. Hurt one of them in that quiet, and nobody there believes you again." },
    ],
  },
  steamer: {
    name: "Sneaking", use: "Take them from behind, never be seen.", gun: "your bare hands", idea: "Nobody was here. They will say so themselves.", deed: "people taken from behind, thrown, or used as cover", at: [1, 3, 7, 14],
    skills: [
      { id: "silent", tier: 1, name: "Soft soles", say: "Run, and nobody hears you." },
      { id: "cloud", tier: 1, name: "Your own steam", key: "cloud", say: "Burst the bottle on your belt: a cloud to vanish in. Those who fought you must look for you again." },
      { id: "still", tier: 2, name: "Part of the wall", say: "Crouch and keep still for a moment. Their eyes go over you, even in the light." },
      { id: "big", tier: 2, name: "Nobody too big", say: "You take the big ones too, and anybody who isn't looking at you, awake or not." },
      { id: "hop", tier: 3, name: "One after another", say: "The one you hold is out in a breath. Then you are at the back of the next one.", key: "use" },
      { id: "gone", tier: 3, name: "Nobody to find", say: "Whoever you put down goes into the steam. No body, no alarm." },
      { id: "blind", tier: 4, name: "The ship breathes out", key: "great", say: "Every lamp dies and steam comes out of every plate. You see them all. They see nothing.", price: "When it ends you cough it all out, and everybody hears where." },
    ],
  },
  runner: {
    name: "Quick pistol", use: "Dodge, jump, shoot. For the Tack.", gun: "the Tack", idea: "You are never where the shot is.", deed: "hits just after a dodge", at: [6, 16, 32, 60],
    skills: [
      { id: "airstep", tier: 1, name: "A step on nothing", key: "leap2", say: "Dodge in the air, once each time you leave the floor." },
      { id: "wallkick", tier: 1, name: "Off the wall", key: "leap2", say: "In the air beside a wall, leap again and you kick off it, as often as there is wall." },
      { id: "slideload", tier: 2, name: "Load on the hip", say: "Start a slide and your gun is full again." },
      { id: "through", tier: 2, name: "Through them", say: "Dodge straight through somebody. They stumble round, and you are behind them." },
      { id: "ghost", tier: 3, name: "Leave yourself behind", say: "Where you dodged from, something of you stays a moment. They shoot at that." },
      { id: "longslide", tier: 3, name: "Never get up", key: "slide", say: "Hold the slide and it does not end, costs no breath, and turns with you." },
      { id: "storm", tier: 4, name: "Storm", key: "great", say: "The world almost stops, and the air holds you. Dodge as often as you like. Whoever you pass falls when time comes back.", price: "Afterwards you stand there without a breath." },
    ],
  },
  rammer: {
    name: "Heavy gun", use: "Slide and jump into them. For the Maul.", gun: "the Maul", idea: "Your weight is the weapon. The gun is there to throw it.", deed: "hits while you slide or fly, and people you throw off their feet", at: [12, 36, 70, 120],
    skills: [
      { id: "ram", tier: 1, name: "Boots first", key: "slide", say: "Slide into somebody and you take their legs away." },
      { id: "drop", tier: 1, name: "Hammer", key: "drop", say: "Crouch in the air and you come straight down. Whoever is near falls, and shots go out." },
      { id: "brace", tier: 2, name: "Stand like a post", key: "low", say: "Crouch and stand still: shots from the front break on you, as long as you have breath." },
      { id: "kickoff", tier: 2, name: "Push off the air", say: "In the air the Maul's pressure shot is free and ready again, once each time you leave the floor.", key: "trick" },
      { id: "ride", tier: 3, name: "Ride the pressure", key: "leaphold", say: "Hold leap in the air with the Maul, and it carries you as long as it has rivets." },
      { id: "freight", tier: 3, name: "Nothing stops you", key: "run", say: "Run for a moment, and whoever stands in your way flies." },
      { id: "meteor", tier: 4, name: "Meteor", key: "great", say: "You go up to the roof, and come down on what you look at. The floor throws everybody.", price: "Your gun is empty, and for a while your legs only walk." },
    ],
  },
  breacher: {
    name: "Shotgun and shield", use: "Charge in close. For the Gate.", gun: "the Gate", idea: "There is always a way in. You bring it with you.", deed: "shots swept away, and people you run into", at: [6, 18, 40, 70],
    skills: [
      { id: "door", tier: 1, name: "Behind the plate", key: "trick", say: "Nothing comes through the plate while you charge." },
      { id: "skittle", tier: 1, name: "Skittles", say: "Whoever you blast from close by flies, and takes the next one down too." },
      { id: "giveback", tier: 2, name: "Return to sender", say: "Shots the Gate sweeps out of the air fly back to who sent them." },
      { id: "bowl", tier: 2, name: "All of them", key: "trick", say: "Your charge does not stop at the first one. It ends where the row ends." },
      { id: "plate", tier: 3, name: "It stays there", key: "trick", say: "Where your charge ends the plate stays standing without you, for a while. No shot comes past it." },
      { id: "knock", tier: 3, name: "Who's there?", say: "Your blast comes out on the other side of a crate or a thin wall, and so does whoever leaned on it." },
      { id: "wall", tier: 4, name: "What wall?", key: "great", say: "You run straight ahead through everything: crates, walls, people. Whoever is on the other side is thrown.", price: "The wall hits back: it costs a mark of health, and both loads." },
    ],
  },
  pilot: { name: "Flying", use: "What your ship can do in a fight.", gun: "your ship", deed: "", at: [], skills: [] }, // (32-pilot writes it)
  trickster: {
    name: "Tricks", use: "A thrown iron and a false voice.", gun: "a hook iron and a borrowed voice", idea: "You don't fight them. You arrange for it.", deed: "times they looked for you where you were not, and hits with the iron", at: [1, 4, 12, 24],
    skills: [
      { id: "iron", tier: 1, name: "The iron", key: "iron", say: "Throw it, call it back. It hits on both ways." },
      { id: "voice", tier: 1, name: "A borrowed voice", key: "voice", say: "Your voice comes from where you look. They go and see who is there." },
      { id: "pull", tier: 2, name: "On the line", key: "ironhold", needs: "iron", say: "Hold the call: the one it sits in comes to you. If it sits in a wall, you go to it." },
      { id: "feud", tier: 2, name: "Whose side are you on?", key: "voice", say: "In a fight, call from somebody's mouth. For a moment the others shoot at them." },
      { id: "swap", tier: 3, name: "Change places", key: "dodge", needs: "iron", say: "Dodge while your iron sits in somebody: you stand where they stood, and they stand in what was coming at you." },
      { id: "dark", tier: 3, name: "Goodnight", key: "voice", say: "Say it at a lamp. All the lamps round it go out for a while." },
      { id: "mine", tier: 4, name: "The room is mine", key: "great", say: "Every shot in the air and every loose bolt on the floor comes and circles you. Shoot, and it all goes where you look.", price: "You can only walk while it lasts, and your iron is gone for a while." },
    ],
  },
  slow: {
    name: "Sniper", use: "Slow time, one shot. For the Needle.", gun: "the Needle", idea: "One breath, one shot. Time can wait for it.", deed: "hits while you hold your breath", at: [2, 6, 13, 24],
    skills: [
      { id: "see", tier: 1, name: "Hear their hearts", key: "trick", say: "Hold your breath and you see everybody who breathes, through walls and steam." },
      { id: "hang", tier: 1, name: "Hang", key: "trick", say: "Hold your breath in the air and you hang there." },
      { id: "turn", tier: 2, name: "Turned round", say: "Shoot with your breath held, and their shots near your line fly back to who sent them." },
      { id: "keep", tier: 2, name: "Between two heartbeats", say: "When somebody falls while you hold your breath, you have all of it again. The next shot too." },
      { id: "chain", tier: 3, name: "It finds the next", say: "The needle does not stop at a wall behind them. It turns, and finds the next one, and the next." },
      { id: "fuse", tier: 3, name: "Light the fuse", say: "Hit somebody while their weapon glows, and it all goes off in their hands." },
      { id: "stop", tier: 4, name: "The world stops", key: "great", say: "Nothing moves but you. Set three marks. When you let go, they all land at once.", price: "Your heart stops as well: it costs a mark of health." },
    ],
  },
}; // prettier-ignore
// two ways in one body: each needs two skills of both, and nothing else. They cost a spark like all others
const BRIDGES = [
  { id: "steamstep", of: ["steamer", "runner"], name: "Steam step", say: "Every dodge leaves a cloud where you were." },
  { id: "hostage", of: ["talker", "steamer"], name: "A quiet word", say: "While you hold one of them, the others don't dare. Until you shoot." },
  { id: "doorfall", of: ["rammer", "breacher"], name: "Through the roof", say: "Charge out of the air, and where it ends you come down like the Hammer." },
  { id: "ironclock", of: ["slow", "trickster"], name: "As long as it flies", say: "While your iron is in the air, everything but you goes slowly." },
]; // prettier-ignore
// how far you are: by how many skills you have. most: marks of breath, back: how soon one comes back, slow: how long the slow moment lasts
const STAGES = [
  { at: 0, name: "Nobody", say: "Two dodges and you are out of breath. When it counts, time slips by as fast as for anybody.", most: 2, back: 1.05, slow: 0.6 },
  { at: 4, name: "Known", say: "Your breath holds a third time. The slow moment stays long enough to use it.", most: 3, back: 0.8, slow: 1.15 },
  { at: 9, name: "Feared", say: "Your breath comes back while you move. The great skills are open to you.", most: 3, back: 0.6, slow: 1.3 },
  { at: 15, name: "Unbound", say: "What you turned away from is open again. Nothing in you is shut.", most: 4, back: 0.45, slow: 1.5 },
]; // prettier-ignore
// things worth daring, once each: a spark for the first time
const DARES = {
  job: "Say yes to a job nobody else would take",
  first: "Take somebody who never knew you were there",
  clean: "End a fight without a scratch",
  last: "End a fight on your last mark of health",
  shield: "Let one of them stop a shot that was yours",
  bowls: "Throw one of them into another",
  blink3: "Dodge at the last instant three times in one fight",
  ghosts: "Take three in one place, and nobody ever wakes",
  words: "Talk somebody round",
  kind: "Do somebody a kindness you had no need to",
  pocket: "A hand in a pocket, and nobody the wiser",
  taken: "Live through the night they took him",
}; // prettier-ignore
// who shows you a move for a favour: which two (you pick one), what they want, and what they say. A teacher can show you the side you shut, too
const TEACHERS = [
  {
    key: "hale", at: "well", id: "hale", name: "Ask how they still move like that", way: "runner", learn: ["airstep", "wallkick"], cells: 2,
    say: ["I ran for thirty years. My knees remember more than I do.", "Two cells, so I eat today, and I show you one thing."],
    ask: { airstep: "How do you step on nothing?", wallkick: "How do you walk up a wall?" }, done: "Again. Again. ...There. Now it's yours, and I can forget it.",
  },
  {
    key: "dock", at: "docks", id: "dock1", name: "Ask how they move those crates", way: "rammer", learn: ["ram", "drop"], cells: 2, free: "hauler",
    say: ["It isn't the arms. It's where you put your weight."],
    ask: { ram: "Show me the feet", drop: "Show me the fall" }, done: "See? You were holding back all your life. Everybody does.",
  },
  {
    key: "kesh", at: "bar", id: "kesh", name: "Ask what they look at", way: "talker", learn: ["face", "fingers"], cells: 3,
    say: ["You watch the cards. That's why you lose.", "Three cells, and I tell you what I watch."],
    ask: { face: "Teach me faces", fingers: "Teach me hands" }, done: "Good. Now never sit down at my table again.",
  },
]; // prettier-ignore
// the first step your past gives you
const FIRST_STEP = { hauler: "ram", fallen: "face", guard: "door", thief: "fingers", choir: "hang", tinker: "iron" };
// a skill by its id: { id, tier, way, name, ... }; bridges have no way but `of`
const SKILL_AT = {};
function skillsIndex() {
  WAYS.pilot.idea = "She is your body out there.";
  for (const w in WAYS) WAYS[w].skills.forEach((k, i) => (SKILL_AT[k.id] = Object.assign(k, { way: w, tier: k.tier || i + 1 })));
  for (const b of BRIDGES) SKILL_AT[b.id] = Object.assign(b, { bridge: true, tier: 3 });
}
skillsIndex();
// what you have. got: skills; free: those that cost no spark (your past, a teacher); dares, relics: done; lent: all of them, to try (arena)
const SKILLED = { got: {}, free: {}, deeds: {}, dares: {}, relics: 0, great: "", told: 0, lent: false };
const SKILLS_KEY = "drift-next:skills"; // (where they were kept before: with your settings, so a new story began with the old skills)
saveWrite(SKILLS_KEY, null);
// have you learned it (or are all of them lent to you, to try)?
const skill = id => (SKILLED.lent && !!SKILL_AT[id]) || SKILLED.got[id] === true;
const skillCount = () => Object.keys(SKILLED.got).length;
const wayCount = w => WAYS[w].skills.filter(k => SKILLED.got[k.id]).length;
// which stage you are in: 0 to 3
function skillStage() {
  if (SKILLED.lent) return 3;
  const n = skillCount();
  let i = 0;
  while (i < 3 && n >= STAGES[i + 1].at) i++;
  return i;
}
const stageNow = () => STAGES[skillStage()];
// ---- kept in the ledger, so with your save: one game, one body ----
const SKILLS_FACT = "skills.mine"; // (not "you.": a new story begins with a new body)
function skillsKeep() {
  const S = SKILLED;
  LEDGER.facts[SKILLS_FACT] = { got: Object.keys(S.got), free: Object.keys(S.free), deeds: { ...S.deeds }, dares: Object.keys(S.dares), relics: S.relics, great: S.great, told: S.told };
}
function skillsRead(d) {
  const S = SKILLED,
    set = L => Object.fromEntries((L || []).map(k => [k, true]));
  d ||= {};
  Object.assign(S, { got: set((d.got || []).filter(k => SKILL_AT[k])), free: set(d.free), deeds: { ...d.deeds }, dares: set(d.dares), relics: d.relics || 0, great: d.great || "", told: d.told || 0 });
  for (const w in WAYS) S.deeds[w] = Math.max(0, +S.deeds[w] || 0);
  FIGHT.most = stageNow().most;
}
skillsRead(null);
// (27 loads after this file: from then on whoever puts other facts in the ledger, a save or a new story, puts your skills in as well)
addEventListener("DOMContentLoaded", () => {
  let F = LEDGER.facts;
  Object.defineProperty(LEDGER, "facts", {
    get: () => F,
    set: v => {
      const keep = v[SKILLS_FACT];
      F = v;
      skillsRead(keep);
      if (!keep && F["you.from"]) firstStep(F["you.from"]);
    },
  });
  onFact("you.from", v => firstStep(v));
  onFact("*", (v, was, key) => {
    if (/^who\.took\./.test(key) && v) (dare("pocket"), deed("talker"));
    if (key === "fall.taken" && v) dare("taken");
  });
  skillsIndex();
  skillsRead(F[SKILLS_FACT]);
  if (F["you.from"] && !F[SKILLS_FACT]) firstStep(F["you.from"]);
});
// what your past taught you; another past, another first step (only while you have learned nothing else)
function firstStep(from) {
  const id = FIRST_STEP[from];
  if (!id || Object.keys(SKILLED.got).some(k => !SKILLED.free[k])) return;
  if (Object.keys(SKILLED.free).length > 1) return;
  SKILLED.got = { [id]: true };
  SKILLED.free = { [id]: true };
  skillsKeep();
}
// ---- sparks: what you learn with ----
function skillPoints() {
  let n = SKILLED.relics + Object.keys(SKILLED.dares).length;
  for (const w in WAYS) for (const a of WAYS[w].at) if (SKILLED.deeds[w] >= a - 1e-6) n++;
  return n - Object.keys(SKILLED.got).filter(k => !SKILLED.free[k]).length;
}
// a spark is yours: said once, and the first time told what it is
function sparkTell(why) {
  skillsKeep();
  sfx("earned", null, 0.8);
  const how = { keys: "Press K.", pad: padSay(FIGHT.on ? "Press {VIEW}." : "Open the menu: Skills."), touch: "Pause, then Skills." }[PLAYWITH.now];
  if (SKILLED.told < 1) ((SKILLED.told = 1), skillsKeep(), (GREAT.pulse = 1), hudTell(`${why}. You earned a skill point. ${how}`, 9));
  else hudTell(`${why}: a skill point${PLAYWITH.now === "keys" ? ". K" : ""}`, 3.8);
}
// you did n of what counts for the way w
function deed(w, n = 1) {
  const was = SKILLED.deeds[w] || 0,
    now = (SKILLED.deeds[w] = +(was + n).toFixed(2));
  skillsKeep();
  if (WAYS[w].at.some(a => was < a - 1e-6 && now >= a - 1e-6)) sparkTell(WAYS[w].name);
}
// you dared something for the first time
function dare(id) {
  if (SKILLED.dares[id] || SKILLED.lent) return;
  SKILLED.dares[id] = true;
  sparkTell(DARES[id]);
}
// can it be learned now? "got", "yes", "points" (no spark), or why not: "first" (the tier before it), "needs", "shut" (you took the other side), "stage", "bridge"
function skillState(id) {
  const k = SKILL_AT[id];
  if (SKILLED.got[id]) return "got";
  if (k.bridge) {
    if (k.of.some(w => wayCount(w) < 2)) return "bridge";
  } else {
    const L = WAYS[k.way].skills;
    if (k.needs && !SKILLED.got[k.needs]) return "needs";
    if (L.some(q => q.tier === k.tier && q !== k && SKILLED.got[q.id]) && skillStage() < 3) return "shut";
    for (let t = 1; t < k.tier; t++) if (L.some(q => q.tier === t) && !L.some(q => q.tier === t && SKILLED.got[q.id])) return "first";
    if (k.tier === 4 && skillStage() < 2) return "stage";
  }
  return skillPoints() > 0 ? "yes" : "points";
}
// learn it. free: a teacher showed you (no spark, and a shut side is no hindrance)
function skillLearn(id, free) {
  if (!free && skillState(id) !== "yes") return (sfx("noBreath", null, 0.6), false);
  const was = skillStage(),
    k = SKILL_AT[id];
  SKILLED.got[id] = true;
  if (free) SKILLED.free[id] = true;
  if (k.tier === 4 && !SKILLED.great) SKILLED.great = id;
  FIGHT.most = stageNow().most;
  skillsKeep();
  sfx(k.tier === 4 ? "learned4" : "learned", null, 1);
  return skillStage() > was ? "stage" : true;
}
// what it costs to let it go again, in cells; null: something else hangs on it, or it was never bought
function skillUndoCost(id) {
  const k = SKILL_AT[id];
  if (!SKILLED.got[id] || SKILLED.free[id]) return null;
  if (!k.bridge) {
    const L = WAYS[k.way].skills,
      left = L.filter(q => SKILLED.got[q.id] && q !== k);
    if (left.some(q => q.needs === id)) return null;
    if (left.some(q => q.tier > k.tier) && !left.some(q => q.tier === k.tier)) return null;
    if (BRIDGES.some(b => SKILLED.got[b.id] && b.of.includes(k.way) && wayCount(k.way) <= 2)) return null;
  }
  return k.bridge ? 6 : [0, 3, 6, 9, 14][k.tier];
}
function skillUndo(id) {
  const n = skillUndoCost(id);
  if (n === null || QUEST.cells < n) return (sfx("noBreath", null, 0.6), false);
  QUEST.cells -= n;
  delete SKILLED.got[id];
  if (SKILLED.great === id) SKILLED.great = WAYS[Object.keys(WAYS).find(w => WAYS[w].skills.some(k => k.tier === 4 && SKILLED.got[k.id]))]?.skills.at(-1).id || "";
  FIGHT.most = stageNow().most;
  skillsKeep();
  sfx("unlearned", null, 1);
  return true;
}
// what to press, by what you play with
const KEYSAY = {
  cloud: { keys: "G", pad: "D-pad up", touch: "Cloud" },
  iron: { keys: "H", pad: "{RB}", touch: "Iron" },
  ironhold: { keys: "Hold H", pad: "Hold {RB}", touch: "Hold Iron" },
  drop: { keys: "C in the air", pad: "{B} in the air", touch: "Crouch in the air" },
  voice: { keys: "X", pad: "D-pad left", touch: "Voice" },
  great: { keys: "T", pad: "D-pad right", touch: "Great" },
  leap2: { keys: "Space in the air", pad: "{A} in the air", touch: "Leap in the air" },
  leaphold: { keys: "Hold Space", pad: "Hold {A}", touch: "Hold Leap" },
  slide: { keys: "Shift + C", pad: "{B} while you run", touch: "Crouch while you run" },
  low: { keys: "Hold C", pad: "{B}", touch: "Crouch" },
  run: { keys: "Shift", pad: "Click the left stick", touch: "Push far" },
  dodge: { keys: "Q", pad: "{LB}", touch: "Dodge" },
  use: { keys: "E", pad: "{X}", touch: "Grab" },
  trick: { keys: "Right mouse button", pad: "{LT}", touch: "Trick" },
};
const skillKey = k => ((K => (K ? padSay(K[PLAYWITH.now] || K.keys) : ""))(KEYSAY[k.key || k.id]));
// ===== what the skills do that has no home of its own in 20 to 23. They hook on to those files' functions by name, at the end of this one =====
// ---- lines of light over the picture: the ghosts of a dodge, hearts through a wall, marks of the great skills. Big pixels, like the world ----
const LIGHTS = { el: null, g: null, k: 3, was: false };
const LIGHT_HOT = "255 176 96", LIGHT_COLD = "120 206 255", LIGHT_RED = "255 92 56"; // prettier-ignore
const LIGHT_LS = [0, 0, 0];
const lightSpot = p => ((s => (s ? ((LIGHT_LS[0] = s[0] / LIGHTS.k), (LIGHT_LS[1] = s[1] / LIGHTS.k), true) : false))(hudSpot(p)));
function lightLine(a, b, c, o, w = 2) {
  const g = LIGHTS.g;
  if (!lightSpot(a)) return;
  const x = LIGHT_LS[0], y = LIGHT_LS[1]; // prettier-ignore
  if (!lightSpot(b)) return;
  g.strokeStyle = `rgb(${c} / ${o})`;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(LIGHT_LS[0], LIGHT_LS[1]);
  g.stroke();
}
// somebody's bones as light (a person of 12)
function lightBones(p, c, o) {
  if (!p.neck || !lightSpot(p.neck.p)) return;
  const size = innerHeight / LIGHTS.k / Math.max(1.5, SPOT[2]),
    w = Math.max(1, size * 0.045);
  toWorld(HEAD, p.neck, 0, 0.16 * p.k, 0);
  lightLine(p.pelvis.p, p.neck.p, c, o, w * 2.6);
  lightLine(p.neck.p, HEAD, c, o, w * 3.4);
  for (const a of p.arms) (lightLine(a.sh, a.el, c, o, w), lightLine(a.el, a.wr, c, o, w));
  for (const e of p.feet) (lightLine(e.hip, e.knee, c, o, w * 1.4), lightLine(e.knee, e.ankle, c, o, w * 1.2));
}
// a body of light that stands where you were: a runner's shape, always side on to you, leaning the way you left. Pairs of [aside, up], and how thick
const LIGHT_GB = [v3(), v3()];
const LIGHT_YOU = [
  [0, 0.95, 0.09, 1.22, 0.17], [0.09, 1.22, 0.16, 1.42, 0.2], [0.24, 1.62, 0.26, 1.67, 0.19],
  [0.16, 1.42, -0.08, 1.24, 0.075], [-0.08, 1.24, -0.2, 1.42, 0.06], [0.17, 1.42, 0.32, 1.2, 0.075], [0.32, 1.2, 0.5, 1.34, 0.06],
  [0.02, 0.92, 0.3, 0.68, 0.12], [0.3, 0.68, 0.22, 0.26, 0.085], [0.22, 0.26, 0.34, 0.22, 0.07],
  [-0.01, 0.92, -0.14, 0.52, 0.12], [-0.14, 0.52, -0.46, 0.32, 0.085], [-0.46, 0.32, -0.5, 0.2, 0.07],
]; // prettier-ignore
function lightYou(q, c, o) {
  const ex = q.x - USE_CAM.eye[0], ez = q.z - USE_CAM.eye[2], d = Math.max(0.5, len2(ex, ez)), way = -ez * q.lx + ex * q.lz < 0 ? -1 : 1, x = (-ez / d) * way, z = (ex / d) * way; // prettier-ignore
  for (const [u, v, r, s, w] of LIGHT_YOU) {
    vset(LIGHT_GB[0], q.x + x * u, q.y + v, q.z + z * u);
    vset(LIGHT_GB[1], q.x + x * r, q.y + s, q.z + z * r);
    lightLine(LIGHT_GB[0], LIGHT_GB[1], c, o, (w * 0.75 * innerHeight) / LIGHTS.k / Math.max(1.2, d));
  }
}
// a ring on the floor
function lightRing(x, y, z, r, c, o, w = 2) {
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * 6.2832, b = ((i + 1) / 28) * 6.2832; // prettier-ignore
    vset(LIGHT_GB[0], x + Math.cos(a) * r, y, z + Math.sin(a) * r);
    vset(LIGHT_GB[1], x + Math.cos(b) * r, y, z + Math.sin(b) * r);
    lightLine(LIGHT_GB[0], LIGHT_GB[1], c, o, w);
  }
}
function lightsDraw() {
  const L = LIGHTS,
    G = GREAT,
    any = GHOST.t > 0 || (GUN.held && skill("see")) || G.on || G.ring > 0 || G.marks.length || (skill("still") && STILL.k > 0.05) || G.rest > 0 || FEUD.t > 0 || G.pulse > 0 || PLATE.t > 0;
  if (!any && !L.was) return;
  if (!L.el) {
    L.el = document.createElement("canvas");
    L.el.id = "lights";
    L.el.style.cssText = "position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;mix-blend-mode:screen";
    $("hud").prepend(L.el);
    L.g = L.el.getContext("2d");
  }
  L.k = Math.max(1, innerHeight / 360);
  const W = Math.ceil(innerWidth / L.k), H = 360, g = L.g; // prettier-ignore
  if (L.el.width !== W || L.el.height !== H) ((L.el.width = W), (L.el.height = H));
  g.clearRect(0, 0, W, H);
  g.lineCap = "round";
  L.was = any;
  if (!any) return;
  if (GHOST.t > 0) for (const q of GHOST.list) if (q.t > 0) lightYou(q, LIGHT_COLD, 0.75 * Math.min(1, q.t * 1.6));
  if (PLATE.t > 0) plateDraw();
  const seen = (GUN.held && skill("see")) || G.on === "blind" || G.on === "stop";
  if (seen) for (const f of FOES.list) if (!f.dead && !f.off) lightBones(f.p, f === GRAB.next ? LIGHT_HOT : LIGHT_COLD, 0.5 + 0.25 * Math.sin(FIGHT.t * 9 + f.p.x));
  if (FEUD.t > 0 && FEUD.f && !FEUD.f.dead) lightBones(FEUD.f.p, LIGHT_RED, 0.6 * Math.min(1, FEUD.t));
  for (const f of G.passed) if (!f.dead) lightBones(f.p, LIGHT_HOT, 0.85);
  for (const m of G.marks) {
    const at = m.f ? vadd(LIGHT_GB[0], m.f.p.chest.p, m.f.p.chest.z, 0.12) : m.at;
    if (!lightSpot(at)) continue;
    const r = 7 + 2 * Math.sin(FIGHT.t * 14);
    g.strokeStyle = `rgb(${LIGHT_HOT})`;
    g.lineWidth = 1.5;
    g.strokeRect(LIGHT_LS[0] - r / 2, LIGHT_LS[1] - r / 2, r, r);
    g.fillStyle = "#fff";
    g.fillRect(LIGHT_LS[0] - 1, LIGHT_LS[1] - 1, 3, 3);
  }
  if (G.ring > 0) for (const s of [0, 0.35]) lightRing(G.rx, G.ry + 0.05, G.rz, Math.max(0.1, G.ringR - s), LIGHT_HOT, Math.min(1, G.ring * 1.8) * (1 - s), 3);
  if (G.on === "storm" || G.on === "stop") {
    // time stands: streaks at the edge of the picture
    g.strokeStyle = `rgb(${LIGHT_COLD} / .25)`;
    for (let i = 0; i < 26; i++) {
      const a = hash(i * 3.3) * 6.283, r = 170 + hash(i + 7) * 90; // prettier-ignore
      g.lineWidth = 1 + hash(i);
      g.beginPath();
      g.moveTo(W / 2 + Math.cos(a) * r * 1.6, H / 2 + Math.sin(a) * r);
      g.lineTo(W / 2 + Math.cos(a) * (r + 60) * 1.6, H / 2 + Math.sin(a) * (r + 60));
      g.stroke();
    }
  }
  if (skill("still") && STILL.k > 0.05 && !G.on) {
    // you are part of the wall: the edges of the picture close softly
    const v = g.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.6);
    v.addColorStop(0, `rgb(${LIGHT_COLD} / 0)`);
    v.addColorStop(1, `rgb(${LIGHT_COLD} / ${0.22 * STILL.k})`);
    g.fillStyle = v;
    g.fillRect(0, 0, W, H);
  }
  // the great skill: how long it lasts, or how soon it is there again
  if (G.on || G.rest > 0) {
    const u = G.on ? G.t / G.most : 1 - G.rest / GREATS.rest, n = 12; // prettier-ignore
    for (let i = 0; i < n; i++) ((g.fillStyle = i / n < u ? `rgb(${G.on ? LIGHT_HOT : "200 190 170"} / .9)` : "rgb(60 56 52 / .8)"), g.fillRect(W / 2 - n * 4 + i * 8, H - 22, 6, 2));
  }
  if (G.pulse > 0) {
    // the first spark: something lights up in you
    const u = 1 - G.pulse;
    g.strokeStyle = `rgb(${LIGHT_HOT} / ${G.pulse})`;
    g.lineWidth = 3;
    for (const s of [0, 0.25]) (g.beginPath(), g.arc(W / 2, H * 0.95, Math.max(1, (u + s) * 320), 0, 7), g.stroke());
  }
}
// ---- Runner: something of you stays behind (ghost), and dodging through somebody (through) ----
const GHOST = { t: 0, list: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, z: 0, lx: 0, lz: 0, s: 0, c: 1, t: 0 })), i: 0, at: null };
function ghostLeave(life, aimed) {
  const q = GHOST.list[(GHOST.i = (GHOST.i + 1) % GHOST.list.length)];
  Object.assign(q, { x: BODY.x, y: BODY.y, z: BODY.z, lx: MOVE.dx, lz: MOVE.dz, s: Math.sin(BODY.yaw), c: Math.cos(BODY.yaw), t: life });
  GHOST.t = Math.max(GHOST.t, life);
  if (aimed) GHOST.at = q;
}
// called by 20 as a dodge begins, before you have moved
function dodgeBegins() {
  MOVE.passed = [];
  if (skill("ghost") && FIGHT.on) (ghostLeave(1.5, true), sfx("ghost", [BODY.x, 1.2, BODY.z], 0.8));
  if (skill("steamstep") && STEAM.all.length < 9) STEAM.all.push({ at: [BODY.x, BODY.y + 0.1, BODY.z], r: 1.35, thick: 0, life: 3.4, seed: Math.random() * 9, lit: [] }); // prettier-ignore
}
// one step of a dodge: who is in your way is no longer in your way
function dodgeStep() {
  const b = BODY,
    M = MOVE,
    storm = GREAT.on === "storm";
  if (!storm && !skill("through")) return;
  for (const f of FOES.list) {
    if (f.dead || f.off || f.state === "held") continue;
    const x = f.p.x - b.x, z = f.p.z - b.z, d = len2(x, z); // prettier-ignore
    if (d > (storm ? 1.5 : 1.1)) continue;
    f.body.at[0] = f.body.at[2] = -99; // (your shoulders do not meet: 22 puts it back every frame)
    if (storm) {
      if (!GREAT.passed.includes(f)) (GREAT.passed.push(f), sfx("cut", f.p.pos, 1));
      continue;
    }
    if (d > 0.8 || M.passed.includes(f)) continue;
    M.passed.push(f);
    vset(DROPD, M.dz, 0, -M.dx);
    foeStagger(f, DROPD, 0.5);
    f.p.yaw = Math.atan2(-M.dz, -M.dx); // (they turn to where you came from)
    f.see = false;
    f.seeT = 0.7;
    f.wait = 1.3;
    for (let i = 0; i < 6; i++) fxSpark(f.p.x, 1.1, f.p.z, M.dx * 3, 0.6, M.dz * 3, 2.6, 0.3);
    sfx("cut", f.p.pos, 0.7);
    deed("runner");
  }
}
// ---- Rammer: brace, freight ----
const FREIGHT = { t: 0, on: false };
function weightStep(dt) {
  const b = BODY,
    v = len2(b.vx, b.vz);
  if (skill("brace") && b.ground && b.low > 0.6 && v < 0.35 && !MOVE.kind) {
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw); // prettier-ignore
    for (const q of FOES.shots) {
      const x = q.x - b.x, z = q.z - b.z, d = len2(x, z); // prettier-ignore
      if (!q.on || q.mine || d > 0.85 || x * c + z * s < d * 0.4 || FIGHT.breath < 0.34) continue;
      FIGHT.breath -= 0.34;
      FIGHT.calm = 0.5;
      foeShotEnd(q, true);
      for (let i = 0; i < 5; i++) fxSpark(q.x, q.y, q.z, c * 3, 1, s * 3, 3, 0.35);
      GUN.backV += 1.5;
      MOVE.dipV -= 0.35;
      sfx("clank", null, 0.8);
      deed("rammer", 0.34);
    }
  }
  const F = FREIGHT,
    run = skill("freight") && b.ground && !MOVE.kind && INPUT.run && v > 3 && !GRAB.f;
  F.t = run ? F.t + dt : 0;
  if (F.t > 0.7 && !F.on) ((F.on = true), sfx("charge2", null, 0.7));
  if (!run) F.on = false;
  if (!F.on) return;
  for (const f of FOES.list) {
    const x = f.p.x - b.x, z = f.p.z - b.z, d = len2(x, z); // prettier-ignore
    if (f.dead || f.off || d > 1.15 || x * b.vx + z * b.vz < d * v * 0.35) continue;
    vset(DROPD, b.vx / v + (x / d) * 0.4, 0, b.vz / v + (z / d) * 0.4);
    vunit(DROPD);
    vset(IH, f.p.x, 1.1, f.p.z);
    foeStagger(f, DROPD, 3.4);
    foeHurt(f, 2.5, DROPD, IH, false, true);
    foeBall(f, DROPD);
    f.body.at[0] = f.body.at[2] = -99;
    MOVE.dipV -= 0.7;
    GUN.rollV += 1;
    sfx("slam", f.p.pos, 0.6);
    deed("rammer");
  }
}
// ---- Steamer: part of the wall. k: 0 you are seen, 1 you are not ----
const STILL = { k: 0, x: 0, z: 0 };
function stillTick(dt) {
  const b = BODY,
    here = skill("still") && b.low > 0.6 && b.ground && len2(b.vx, b.vz) < 0.15 && !MOVE.kind && GUN.flash < 0.2 && !GRAB.f,
    was = STILL.k;
  STILL.k = clamp(STILL.k + (here ? dt / 0.9 : -dt * 4), 0, 1);
  if (was < 1 && STILL.k === 1) sfx("still", null, 0.8);
}
// ---- the borrowed voice, whose side are you on, goodnight, empty hands: one key, by what you look at ----
const FEUD = { f: null, t: 0, rest: 0 };
const LAMPS_OUT = []; // lamps you put out: { l, on, t }
// ---- Breacher: the plate you leave behind (plate), and the blast that comes out behind a wall (knock) ----
const PLATE = { t: 0, x: 0, y: 0, z: 0, dx: 1, dz: 0, was: false };
const PLATE_LINES = [[-0.6, 0.1, 0.6, 0.1], [-0.6, 1.75, 0.6, 1.75], [-0.6, 0.1, -0.6, 1.75], [0.6, 0.1, 0.6, 1.75], [-0.6, 0.65, 0.6, 0.65], [-0.6, 1.2, 0.6, 1.2]]; // prettier-ignore
function plateTick(dt) {
  const P = PLATE,
    on = MOVE.kind === "charge";
  if (P.was && !on && skill("plate")) (Object.assign(P, { t: 6, x: BODY.x + MOVE.dx * 0.75, y: BODY.y, z: BODY.z + MOVE.dz * 0.75, dx: MOVE.dx, dz: MOVE.dz }), sfx("stick", null, 0.9)); // prettier-ignore
  P.was = on;
  if (P.t <= 0) return;
  P.t -= dt;
  for (const s of FOES.shots) {
    if (!s.on || s.mine) continue;
    const x = s.x - P.x, z = s.z - P.z, a = x * P.dx + z * P.dz, v = s.vx * P.dx + s.vz * P.dz; // prettier-ignore
    if (Math.abs(a) < 0.12 + Math.abs(v) * dt && Math.abs(z * P.dx - x * P.dz) < 0.72 && s.y - P.y < 1.85) (foeShotEnd(s, true), deed("breacher", 0.34));
  }
}
function plateDraw() {
  const P = PLATE, [a, b] = LIGHT_GB; // prettier-ignore
  for (const [u, v, w, q] of PLATE_LINES) lightLine(vset(a, P.x - P.dz * u, P.y + v, P.z + P.dx * u), vset(b, P.x - P.dz * w, P.y + q, P.z + P.dx * w), LIGHT_HOT, 0.8 * Math.min(1, P.t), 3);
}
const KNOCK = v3(), KNOCKB = v3(); // prettier-ignore
function knockThrough() {
  let n = 0;
  for (const f of FOES.list) {
    if (f.dead || f.off) continue;
    const c = f.p.chest.p, d = Math.hypot(c[0] - EYEP[0], c[1] - EYEP[1], c[2] - EYEP[2]); // prettier-ignore
    if (d > 6 || d < 0.5) continue;
    vset(KNOCK, (c[0] - EYEP[0]) / d, (c[1] - EYEP[1]) / d, (c[2] - EYEP[2]) / d);
    if (KNOCK[0] * AIMD[0] + KNOCK[1] * AIMD[1] + KNOCK[2] * AIMD[2] < 0.93) continue;
    const near = useRay(EYEP, KNOCK, d);
    if (near > d - 0.35) continue; // (nothing between: the pellets do that)
    const back = useRay(c, vset(KNOCKB, -KNOCK[0], -KNOCK[1], -KNOCK[2]), d);
    if (d - near - back > 1.6) continue;
    vadd(KNOCKB, c, KNOCK, -back);
    fxSparks(KNOCKB, KNOCK, 12);
    foeHurt(f, 3, KNOCK, c, false, true);
    foeBall(f, KNOCK);
    n++;
  }
  if (n) (sfx("slam", null, 1), deed("breacher", n * 2));
}
const YOU_CALL = ["Over here.", "Who left this open?", "Hey. You.", "Did you hear that?"];
function voiceKey() {
  if (!FIGHT.on || FIGHT.down) return false;
  const can = ["voice", "feud", "dark", "unload"].some(skill);
  if (!can) return false;
  if (FEUD.rest > 0) return (sfx("noBreath", null, 0.5), true);
  gunAim();
  // empty hands: the one in front of you with their back to you
  if (skill("unload"))
    for (const f of FOES.list) {
      const x = f.p.x - BODY.x, z = f.p.z - BODY.z, d = len2(x, z); // prettier-ignore
      if (f.dead || f.off || f.empty || d > 1.7 || f.K.tool === "bar" || Math.abs(turnTo(BODY.yaw, Math.atan2(z, x))) > 0.8 || Math.abs(turnTo(f.p.yaw, Math.atan2(-z, -x))) < 1.5) continue;
      f.empty = true;
      GUN.riseV -= 1;
      sfx("cellOutSoft", null, 0.8);
      hudTell("Their cell is in your pocket.", 2);
      deed("talker");
      return true;
    }
  const wall = useRay(EYEP, AIMD, 24),
    hit = foesRay(EYEP, AIMD, wall);
  let near = hit ? hit.foe : null;
  if (!near) {
    // (you need not point at them exactly)
    let best = 0.13;
    for (const f of FOES.list) {
      const a = f.dead || f.off || !f.line ? 9 : Math.abs(turnTo(BODY.yaw, Math.atan2(f.p.z - BODY.z, f.p.x - BODY.x)));
      if (a < best) ((best = a), (near = f));
    }
  }
  if (near && near.awake && skill("feud")) {
    Object.assign(FEUD, { f: near, t: 7, rest: 11 });
    for (const g of FOES.list) if (g !== near && g.awake && !g.dead) g.wait = Math.min(g.wait, 0.3); // (they answer at once)
    sfx("lure", near.p.pos, 1);
    say(near.p, "He's with the runner!", 1.6);
    deed("trickster");
    return true;
  }
  const d = near ? Math.hypot(near.p.x - BODY.x, near.p.z - BODY.z) - 0.6 : clamp(wall - 0.4, 1, 11),
    at = vadd(v3(), EYEP, AIMD, d);
  if (skill("dark")) {
    let best = 0.2, lamp = null; // prettier-ignore
    for (const r of PLACE.rooms)
      for (const l of r.lamps) {
        if (l.on < 0.05 || l === FOES.tip || l === FOES.glow || l === GUN.light) continue;
        const x = l.at[0] - EYEP[0], y = l.at[1] - EYEP[1], z = l.at[2] - EYEP[2], q = len3(x, y, z), a = Math.acos(clamp((x * AIMD[0] + y * AIMD[1] + z * AIMD[2]) / q, -1, 1)); // prettier-ignore
        if (a < best && q < 26) ((best = a), (lamp = l));
      }
    if (lamp) return (goodnight(lamp.at[0], lamp.at[2], 6.5), (FEUD.rest = 4), true);
  }
  if (!skill("voice")) return (sfx("noBreath", null, 0.5), true);
  FEUD.rest = 5;
  sfx("lure", at, 1);
  say({ name: "You, over there", at: [at[0], at[1] + 0.1, at[2]], voice: fact("you.voice") || "mid", id: "you" }, YOU_CALL[(FEUD.n = ((FEUD.n || 0) + 1) % YOU_CALL.length)], 1.5);
  noiseMake(at[0], at[2], 15, 0.95);
  for (const f of FOES.list) if (!f.dead && f.awake && len2(f.p.x - at[0], f.p.z - at[2]) < 12 && !f.see) ((f.lx = at[0]), (f.lz = at[2]));
  return true;
}
// all lamps within r metres of (x, z) go out for a while
function goodnight(x, z, r) {
  let n = 0;
  for (const m of PLACE.rooms)
    for (const l of m.lamps) {
      if (l === FOES.tip || l === FOES.glow || l === GUN.light || l.on < 0.05 || len2(l.at[0] - x, l.at[2] - z) > r) continue;
      LAMPS_OUT.push({ l, on: l.on, t: 14 + n * 0.12 });
      l.on = 0;
      if (n++ < 6) for (let i = 0; i < 4; i++) fxSpark(l.at[0], l.at[1] - 0.1, l.at[2], 0, -0.5, 0, 2.4, 0.5);
    }
  if (n) (sfx("lampOut", [x, 2.5, z], 1), noiseMake(x, z, 7, 0.4), (SNEAK.t = 0));
  return n;
}
// ---- the great skills: one key, each breaks a rule for a moment, each has its price ----
const GREATS = {
  rest: 22, // seconds before the next one
  storm: { time: 3.6, world: 0.05 },
  stop: { time: 6, world: 0.012 },
  blind: { time: 9 },
  meteor: { time: 3 },
  wall: { time: 1.2, speed: 15, far: 13 },
  mine: { time: 5 },
  enough: { time: 5 },
};
const GREAT = { on: "", t: 0, most: 1, rest: 0, marks: [], passed: [], ring: 0, ringR: 0, rx: 0, ry: 0, rz: 0, lamps: [], x0: 0, z0: 0, heavy: 0, spent: {}, broken: {}, pulse: 0, land: [] };
// which of them the key does: the one you carry
const greatNow = () => (skill(SKILLED.great) ? SKILLED.great : ["storm", "meteor", "blind", "stop", "wall", "mine", "enough"].find(skill) || "");
const mayShoot = () => GREAT.on !== "mine" && GREAT.on !== "stop";
function greatKey() {
  const G = GREAT,
    id = greatNow();
  if (!FIGHT.on || FIGHT.down || !id) return false;
  if (G.on) return (greatEnd(), true); // (a second press: let it go)
  if (G.rest > 0 || BODY.pose) return (sfx("noBreath", null, 0.7), true);
  if (id === "stop" && FIGHT.hp < 2) return (hudTell("Your heart would not start again.", 2), sfx("noBreath", null, 0.7), true);
  if (id === "wall" && FIGHT.hp < 2) return (hudTell("You would not get up on the other side.", 2), sfx("noBreath", null, 0.7), true);
  if (id === "enough" && (G.spent[PLACE.id] || G.broken[PLACE.id])) return (hudTell(G.broken[PLACE.id] ? "Nobody here believes you any more." : "They have heard it once.", 2.4), true);
  if (GRAB.f && id !== "enough" && id !== "blind") grabLoose();
  Object.assign(G, { on: id, t: GREATS[id].time, most: GREATS[id].time, marks: [], passed: [], x0: BODY.x, z0: BODY.z });
  breathHold(false);
  sfx("great", null, 1);
  GREAT_BEGIN[id]();
  return true;
}
const GREAT_BEGIN = {
  storm: () => ((FIGHT.breath = FIGHT.most), (MOVE.airLeft = 1), (MOVE.rest = 0)),
  stop: () => (GUN.firing = false),
  blind() {
    const G = GREAT;
    G.lamps = [];
    for (const r of PLACE.rooms) for (const l of r.lamps) if (l !== FOES.tip && l !== FOES.glow && l !== GUN.light) G.lamps.push([l, l.on]);
    for (const f of FOES.list) if (!f.dead && !f.off) ((f.awake = false), (f.state = "search"), (f.tries = 6), (f.stay = 1), (f.seen = 0.5), (f.see = false), (f.blow = null), (f.charge = 0), (f.ways = 0));
    const N = FOES.list.filter(f => !f.dead && !f.off).slice(0, 6);
    for (const f of N) STEAM.all.push({ at: [f.p.x, 0.1, f.p.z], r: 1.8, thick: 0, life: 9, seed: f.p.x, lit: [] });
    STEAM.all.push({ at: [BODY.x, BODY.y + 0.1, BODY.z], r: 2, thick: 0, life: 6, seed: 3, lit: [] });
    sfx("cloud", null, 1);
  },
  meteor() {
    // where you look, on the floor, is where you come down
    gunAim();
    const G = GREAT,
      far = AIMD[1] < -0.05 ? Math.min(11, -(EYEP[1] - 0.1) / AIMD[1]) : 9,
      d = Math.max(1.5, Math.min(far, useRay(EYEP, AIMD, 12) - 0.5));
    G.land = [BODY.x + AIMD[0] * d, BODY.z + AIMD[2] * d];
    for (let i = 0; i < 12 && !navOk(G.land[0], G.land[1]); i++) G.land = [lerp(G.land[0], BODY.x, 0.15), lerp(G.land[1], BODY.z, 0.15)];
    vset(LIGHT_GB[0], BODY.x, BODY.y + 1.7, BODY.z);
    G.top = BODY.y + Math.max(0.6, Math.min(3.4, stillRay(LIGHT_GB[0], [0, 1, 0], 4) - 0.3));
    G.y0 = BODY.y;
    MOVE.kind = "great";
    MOVE.t = 0;
    MOVE.dipV += 1.2;
    for (let i = 0; i < 14; i++) fxSpark(BODY.x, BODY.y + 0.1, BODY.z, 0, -3, 0, 6, 0.4);
    sfx("blast", null, 0.9);
  },
  wall() {
    const G = GREAT, c = Math.cos(BODY.yaw), s = Math.sin(BODY.yaw); // prettier-ignore
    // you end a few steps behind the first thing that was in your way (nothing in the way: after nine metres)
    G.end = 0;
    let met = false, free = 0; // prettier-ignore
    for (let d = 0.6; d <= GREATS.wall.far && free < (met ? 2.4 : 9); d += 0.2) {
      const x = BODY.x + c * d, z = BODY.z + s * d, ok = navOk(x, z) && navOk(x - c * 0.25, z - s * 0.25); // prettier-ignore
      if (ok) ((G.end = d), (free += 0.2));
      else ((free = met ? 0 : free), !navOk(x, z) && d > 0.8 && ((met = true), (free = 0)));
    }
    if (G.end < 1.5) return ((G.on = ""), sfx("noBreath", null, 0.7));
    Object.assign(G, { dx: c, dz: s, gone: 0, y0: BODY.y, inside: false, met: [] });
    MOVE.kind = "great";
    MOVE.t = 0;
    MOVE.dipV -= 0.8;
    GUN.load.gate = 0;
    sfx("charge2", null, 1);
  },
  mine() {
    // what lies loose on the floor comes up as well
    for (let i = 0; i < 12; i++) {
      const a = i * 0.52, r = 2 + hash(i * 1.7) * 3; // prettier-ignore
      foeShot(BODY.x + Math.cos(a) * r, 0.15, BODY.z + Math.sin(a) * r, 0, 0, null);
      const s = FOES.shots[FOES.si];
      s.mine = s.ring = true;
    }
    Object.assign(IRON, { state: "", foe: null });
  },
  enough() {
    const G = GREAT;
    G.spent[PLACE.id] = true;
    sfx("enough", null, 1);
    say({ name: "You", at: [BODY.x, BODY.y + 1.6, BODY.z], voice: fact("you.voice") || "mid", id: "you" }, "Enough.", 1.6);
    const live = FOES.list.filter(f => !f.dead && !f.off),
      down = FOES.list.filter(f => f.dead && !f.off).length;
    let n = 0;
    for (const f of live) {
      f.blow = null;
      f.charge = 0;
      if (f.hp < f.K.hp || down >= live.length) (foeYield(f), n++);
      else ((f.state = "think"), (f.t = 0), (f.truce = FOES.t + GREATS.enough.time), (f.wait = GREATS.enough.time));
    }
    for (const s of FOES.shots) if (s.on) foeShotEnd(s, true);
    if (n) deed("talker", n);
  },
};
// somebody lays it down: on their knees, hands up, out of the fight for good
function foeYield(f) {
  const p = f.p;
  if (f === GRAB.f) grabEnd();
  Object.assign(f, { dead: true, state: "yield", yield: 0.001, charge: 0, blow: null, found: true, rag: null });
  f.tip.hidden = true;
  f.fallen = { vy: 0.8, vx: Math.cos(p.yaw) * 1.4, vz: Math.sin(p.yaw) * 1.4, spin: 2, still: false };
  p.path = null;
  p.look_ = null;
  for (const i of [0, 1]) {
    const a = armGo(p, i, "world", 0.45, 0.1);
    a.hasF = false;
    a.at = o => {
      const s = p.arms[i].side;
      toWorld(o, p.neck, s * 0.2, 0.16, 0.06);
      vset(a.n, p.chest.z[0], p.chest.z[1], p.chest.z[2]);
    };
  }
  sfx("clank", p.pos, 0.5);
}
function yieldStep(f, dt) {
  const p = f.p;
  f.yield += dt;
  p.v = 0;
  p.path = null;
  p.crouchWant = 0.62;
  p.leanWant = 0.1;
  p.crouch += (0.62 * smooth(Math.min(1, f.yield / 0.7)) - p.crouch) * Math.min(1, 8 * dt);
  stepFeet(p, dt, 0, 0);
  personPose(p, dt);
  toolFall(f, dt);
}
// a wave along the floor from (x, z): whoever it meets is thrown
function greatRing(x, y, z) {
  Object.assign(GREAT, { ring: 0.9, ringR: 0.2, rx: x, ry: y, rz: z, hit: [] });
  for (let i = 0; i < 26; i++) fxSpark(x + Math.cos(i * 0.24) * 0.5, y + 0.06, z + Math.sin(i * 0.24) * 0.5, Math.cos(i * 0.24) * 7, 2, Math.sin(i * 0.24) * 7, 2, 0.6);
  sfx("slam", null, 1);
  sfx("meteor", null, 1);
  foesHear(x, z, 40);
}
function ringTick(dt) {
  const G = GREAT;
  if (G.ring <= 0) return;
  G.ring -= dt;
  G.ringR += dt * 13;
  for (const s of FOES.shots) if (s.on && !s.mine && len2(s.x - G.rx, s.z - G.rz) < G.ringR) foeShotEnd(s, true);
  for (const f of FOES.list) {
    const x = f.p.x - G.rx, z = f.p.z - G.rz, d = len2(x, z) || 1; // prettier-ignore
    if (f.dead || f.off || G.hit.includes(f) || d > G.ringR || d > 8.5) continue;
    G.hit.push(f);
    vset(DROPD, x / d, 0, z / d);
    vset(IH, f.p.x, 1, f.p.z);
    foeStagger(f, DROPD, 3.6);
    foeHurt(f, d < 3.5 ? 8 : 4, DROPD, IH, false, true);
    foeBall(f, DROPD);
  }
}
// one step of your body while the meteor flies or the walls go by; true while it runs
function greatStep(dt) {
  const G = GREAT,
    M = MOVE,
    b = BODY;
  M.safe = Math.max(M.safe, 0.2);
  if (G.on === "meteor") {
    if (M.t < 0.42) {
      // up
      const y = lerp(G.y0, G.top, 1 - (1 - M.t / 0.42) ** 2);
      b.ground = false;
      b.vy = 0;
      b.y = y;
      b.vx *= 0.9;
      b.vz *= 0.9;
      M.fromX = b.x;
      M.fromZ = b.z;
      return true;
    }
    const u = Math.min(1, (M.t - 0.42) / 0.2);
    b.x = lerp(M.fromX, G.land[0], u);
    b.z = lerp(M.fromZ, G.land[1], u);
    b.y = lerp(G.top, 0, u * u);
    b.vx = b.vz = 0;
    b.vy = -1;
    if (u < 1) return true;
    M.dipV -= 2.6;
    greatRing(b.x, 0, b.z);
    for (const id in GUN.load) if (id === GUN.id) GUN.load[id] = 0;
    G.heavy = 3.5;
    greatOver();
    return false;
  }
  if (G.on === "wall") {
    G.gone = Math.min(G.end, G.gone + GREATS.wall.speed * dt);
    b.x = G.x0 + G.dx * G.gone;
    b.z = G.z0 + G.dz * G.gone;
    b.y = G.y0;
    b.vy = 0;
    b.vx = b.vz = 0;
    b.old[0] = b.x; // (nothing to push you out of: you go through)
    const inside = !navOk(b.x, b.z);
    if (inside !== G.inside) {
      G.inside = inside;
      for (let i = 0; i < 16; i++) fxSpark(b.x, b.y + 0.3 + (i % 5) * 0.35, b.z, G.dx * 6, 1.5, G.dz * 6, 5, 0.6);
      M.dipV -= 0.6;
      GUN.cam += 0.05;
      sfx("breach", null, 1);
      if (inside) G.walls = (G.walls || 0) + 1;
      wreckPut(b.x, b.z, G.dx, G.dz);
      foesHear(b.x, b.z, 26);
    }
    for (const f of FOES.list) {
      const x = f.p.x - b.x, z = f.p.z - b.z, d = len2(x, z); // prettier-ignore
      if (f.dead || f.off || G.met.includes(f) || d > 1.6) continue;
      G.met.push(f);
      vset(DROPD, G.dx, 0, G.dz);
      vset(IH, f.p.x, 1.1, f.p.z);
      foeStagger(f, DROPD, 4);
      foeHurt(f, 6, DROPD, IH, false, true);
      foeBall(f, DROPD);
      f.body.at[0] = f.body.at[2] = -99;
      deed("breacher");
    }
    if (G.gone < G.end) return true;
    greatRing(b.x, b.y, b.z);
    G.hit.push(...G.met);
    FIGHT.mercy = 0;
    M.safe = 0;
    if (FIGHT.hp > 1) fightHurt(1, null, true);
    greatOver();
    return false;
  }
  return false;
}
// torn plates that stay where you came through
const WRECK = { list: [], i: 0 };
function wreckReady(P) {
  WRECK.list = [];
  for (let n = 0; n < 6; n++) {
    const m = new Mover("wreck", P.rooms[0], [0, -9, 0]);
    m.box(-0.012, 0.02, -0.42, 0.012, 1.85, 0.42, [0.02, 0.02, 0.03], { solid: false });
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * 6.283, z = Math.cos(a) * 0.5, y = 0.95 + Math.sin(a) * 0.95, s = 0.1 + hash(i + n * 9) * 0.13; // prettier-ignore
      m.box(-0.05, y - s, z - s * 0.8, 0.05, y + s, z + s * 0.8, i % 3 ? [0.3, 0.28, 0.3] : [0.5, 0.3, 0.17], { solid: false, wear: 1, turn: [a, (hash(i) - 0.5) * 1.6, (hash(i * 3) - 0.5) * 1.2], pivot: [0, y, z] });
    }
    Object.assign(m, { fx: true, hidden: true, mat: matMove(0, -9, 0) });
    WRECK.list.push(m);
    P.movers.push(m);
  }
}
function wreckPut(x, z, dx, dz) {
  const m = WRECK.list[WRECK.i++ % (WRECK.list.length || 1)];
  if (!m) return;
  // (flat against the face of what you went through, along the nearer of its two ways)
  const ax = Math.abs(dx) > Math.abs(dz),
    M = m.mat;
  M.fill(0);
  M[0] = ax ? 1 : 0; M[2] = ax ? 0 : 1; M[5] = 1; M[8] = ax ? 0 : -1; M[10] = ax ? 1 : 0; M[15] = 1; // prettier-ignore
  M[12] = m.at[0] = x - dx * 0.02;
  M[13] = m.at[1] = BODY.y;
  M[14] = m.at[2] = z - dz * 0.02;
  m.hidden = false;
}
// it is over: what it costs
function greatOver() {
  const G = GREAT;
  G.on = "";
  G.t = 0;
  G.rest = SKILLED.lent ? 3 : GREATS.rest;
  if (MOVE.kind === "great") MOVE.kind = "";
}
function greatEnd() {
  const G = GREAT,
    id = G.on;
  if (id === "meteor" || id === "wall") return; // (nothing holds those)
  if (id === "storm") {
    // time comes back, and with it all you did
    for (const f of G.passed) {
      if (f.dead) continue;
      vset(DROPD, Math.cos(f.p.yaw + 2), 0, Math.sin(f.p.yaw + 2));
      vset(IH, f.p.x, 1.2, f.p.z);
      foeHurt(f, 9, DROPD, IH, false, true);
      for (let i = 0; i < 6; i++) fxSpark(f.p.x, 1.2, f.p.z, 0, 1, 0, 5, 0.5);
    }
    if (G.passed.length) (sfx("cutAll", null, 1), deed("runner", G.passed.length));
    G.passed = [];
    FIGHT.breath = 0;
    FIGHT.calm = 3;
  }
  if (id === "stop") {
    G.land = G.marks;
    G.landT = 0;
    FIGHT.hp = Math.max(1, FIGHT.hp - 1);
    FIGHT.hurt = 0.7;
    sfx("heart", null, 1);
  }
  if (id === "blind") {
    for (const [l, on] of G.lamps) l.on = on;
    G.lamps = [];
    sfx("cough", null, 1);
    MOVE.dipV -= 0.8;
    for (const f of FOES.list) if (!f.dead && !f.off) ((f.lx = BODY.x), (f.lz = BODY.z), foeWake(f, false));
  }
  if (id === "mine") {
    // all of it goes where you look: to those near that line, the rest straight on
    gunAim();
    const L = FOES.list.filter(f => !f.dead && !f.off && f.state !== "held" && Math.abs(turnTo(BODY.yaw, Math.atan2(f.p.z - BODY.z, f.p.x - BODY.x))) < 0.8);
    let n = 0;
    for (const s of FOES.shots) {
      if (!s.on || !s.ring) continue;
      s.ring = false;
      s.t = 0;
      const f = L.length ? L[n % L.length] : null,
        q = f ? len2(f.p.x - s.x, f.p.z - s.z) / 17 : 0, x = f ? f.p.x + f.vx * q + (hash(n) - 0.5) * 0.3 - s.x : AIMD[0] * 10 + (hash(n) - 0.5) * 3, y = f ? 1.15 - s.y : AIMD[1] * 10, z = f ? f.p.z + f.vz * q - s.z : AIMD[2] * 10 + (hash(n + 3) - 0.5) * 3, d = len3(x, y, z) || 1; // prettier-ignore
      Object.assign(s, { vx: (x / d) * 17, vz: (z / d) * 17, vy: (y / d) * 17, h: -1, mine: true });
      n++;
    }
    GUN.riseV += 3;
    IRON.gone = SKILLED.lent ? 3 : 15;
    sfx("mineGo", null, 1);
    if (n) deed("trickster");
  }
  greatOver();
}
const MARKP = v3();
// every frame of a fight; mine: your own time
function skillsTick(dt, mine) {
  const G = GREAT,
    real = mine;
  GHOST.t = Math.max(0, GHOST.t - real);
  for (const q of GHOST.list) q.t = Math.max(0, q.t - real);
  if (!GHOST.t) GHOST.at = null;
  FEUD.t = Math.max(0, FEUD.t - dt);
  FEUD.rest = Math.max(0, FEUD.rest - mine);
  IRON.gone = Math.max(0, (IRON.gone || 0) - mine);
  G.rest = Math.max(0, G.rest - mine);
  G.heavy = Math.max(0, G.heavy - mine);
  G.pulse = Math.max(0, G.pulse - mine * 0.5);
  stillTick(mine);
  plateTick(dt);
  ringTick(dt);
  for (let i = LAMPS_OUT.length; i--; ) {
    const q = LAMPS_OUT[i];
    if ((q.t -= dt) > 0) q.l.on = 0;
    else (LAMPS_OUT.splice(i, 1), (q.l.on = q.on), sfx("switch", q.l.at, 0.4));
  }
  // Nobody to find: the steam takes them
  for (const f of FOES.list) if (f.vanish > 0 && (f.vanish -= dt) <= 0) f.p.hidden = f.tool.hidden = true;
  // shots that belong to the feud, once they have left the one who fired
  for (const s of FOES.shots) if (s.on && s.feud && s.t > (s.round ? 0.01 : 0.12)) ((s.feud = false), (s.mine = true));
  // three marks land, one after the other but all in a blink
  if (G.landT !== undefined && G.land.length && G.on !== "meteor" && G.land[0].hurt) {
    G.landT -= mine;
    if (G.landT <= 0) {
      const m = G.land.shift();
      G.landT = 0.09;
      if (m.f && !m.f.dead) (vcopy(MARKP, m.f.p.chest.p), vset(DROPD, MARKP[0] - BODY.x, 0, MARKP[2] - BODY.z), vunit(DROPD), foeHurt(m.f, m.hurt, DROPD, MARKP, false, true), deed("slow"));
      else vcopy(MARKP, m.at);
      fxTracer(GUN.muz, MARKP);
      fxSparks(MARKP, DROPD, 6);
      sfx("needle", null, 0.8);
      GUN.riseV += 2;
      G.marks = G.land;
    }
  }
  if (IRON.state === "out" && skill("ironclock")) PACES.slow = Math.max(PACES.slow, 0.06);
  if (GRAB.f && skill("hostage") && FIGHT.t - (G.shotAt ?? -9) > 4) FOES.turn = Math.max(FOES.turn, 0.5);
  if (G.on) {
    G.t -= mine;
    if (G.on === "blind") for (const [l] of G.lamps) l.on = 0.03;
    if (G.on === "mine") {
      let i = 0;
      for (const s of FOES.shots) {
        if (!s.on) continue;
        const d = len2(s.x - BODY.x, s.z - BODY.z);
        if (!s.ring && d < 15) ((s.ring = true), (s.mine = true), sfx("turn", null, 0.3));
        if (!s.ring) continue;
        s.t = 0;
        s.vx = s.vz = s.vy = 0;
        s.h = -1;
        const a = FIGHT.t * 3.2 + i * 2.4, r = 1.35 + (i % 3) * 0.28, k = Math.min(1, dt * 7); // prettier-ignore
        s.x += (BODY.x + Math.cos(a) * r - s.x) * k;
        s.z += (BODY.z + Math.sin(a) * r - s.z) * k;
        s.y += (BODY.y + 0.75 + (i % 5) * 0.22 - s.y) * k;
        i++;
      }
    }
    if (G.t <= 0 && G.on && G.on !== "meteor" && G.on !== "wall") greatEnd();
  }
  // things dared
  const st = FIGHT.stats;
  if (st.slow >= 3) dare("blink3");
  if (FIGHT.won > 0 && !G.toldWon) {
    G.toldWon = true;
    if (FOES.list.filter(f => !f.off).length >= 3 || FOES.wave) {
      if (!st.hits) dare("clean");
      else if (FIGHT.hp <= 1) dare("last");
    }
  } else if (!FIGHT.won) G.toldWon = false;
  lightsDraw();
}
function skillsOpen() {
  PLATE.t = 0;
  Object.assign(GREAT, { on: "", t: 0, rest: 0, marks: [], passed: [], ring: 0, land: [], heavy: 0, lamps: [], hit: [], shotAt: -9 });
  Object.assign(FEUD, { f: null, t: 0, rest: 0 });
  GHOST.t = GHOST.at = 0;
  LAMPS_OUT.length = 0;
  STILL.k = FREIGHT.t = 0;
  FREIGHT.on = false;
  IRON.gone = 0;
  GREAT.quiet = 0;
}
// ---- the hooks: what the fight's own files do, with the skills laid round it ----
{
  const aim0 = foeAim, shot0 = foeShotNew, calm0 = foeCalm, rag0 = ragStep, ball0 = foeBallTick, sweep0 = foesSweep, blast0 = gunBlast, fire0 = gunFire, hurt0 = foeHurt, held0 = heldHit, throw0 = grabThrow, take0 = grabTake, fall0 = foeFall, back0 = foeBack; // prettier-ignore
  // where they aim: at what you left behind, or at each other
  foeAim = (f, dt, quick) => {
    aim0(f, dt, quick);
    const k = 1 - Math.exp(-14 * dt);
    if (FEUD.t > 0 && FEUD.f && !FEUD.f.dead && f !== FEUD.f) ((f.tx += (FEUD.f.p.x - f.tx) * k), (f.tz += (FEUD.f.p.z - f.tz) * k), (f.ty += (1.15 - f.ty) * k));
    else if (GHOST.at && GHOST.at.t > 0) ((f.tx = GHOST.at.x), (f.tz = GHOST.at.z), (f.ty = GHOST.at.y + 1.2));
  };
  foeShotNew = (f, s) => {
    if (f.empty) {
      if (!(f.clickT > FOES.t)) ((f.clickT = FOES.t + 0.5), sfx("click", f.p.pos, 1));
      f.charge = 0;
      return;
    }
    shot0(f, s);
    if (FEUD.t > 0 && FEUD.f && f !== FEUD.f) FOES.shots[FOES.si].feud = true;
  };
  foeCalm = (f, dt, d, to) => {
    if (STILL.k >= 1 && d > 0.9) f.see = false;
    return calm0(f, dt, d, to);
  };
  ragStep = (f, dt) => (f.yield ? yieldStep(f, dt) : rag0(f, dt));
  foeBack = (...a) => ((a[0].yield = 0), (a[0].empty = false), back0(...a));
  foeBallTick = (f, dt) => {
    ball0(f, dt);
    if (f.ball === 0) dare("bowls");
  };
  // Return to sender
  foesSweep = (o, d, far, wide) => {
    if (GUN.id !== "gate" || !skill("giveback")) return sweep0(o, d, far, wide);
    let n = 0;
    for (const s of FOES.shots) {
      const x = s.x - o[0], y = s.y - o[1], z = s.z - o[2], l = len3(x, y, z); // prettier-ignore
      if (s.on && !s.mine && l < far && x * d[0] + y * d[1] + z * d[2] > l * wide && shotReturn(s)) n++;
    }
    if (n) (sfx("turn", null, 1), deed("breacher", Math.min(n, 3)));
    return n;
  };
  // Push off the air: once each time you leave the floor
  gunBlast = g => {
    if (skill("kickoff") && !BODY.ground && !MOVE.pushed) {
      MOVE.pushed = true;
      GUN.blast = 0;
      GUN.state = "ready";
      GUN.load[GUN.id] = Math.min(g.load, GUN.load[GUN.id] + g.blast.cost); // (free, and it fills what it takes)
      GUN.load[GUN.id] = Math.max(GUN.load[GUN.id], g.blast.cost);
    }
    return blast0(g);
  };
  gunFire = g => {
    const G = GREAT;
    if (G.on === "mine") return ((GUN.rest = 0.3), greatEnd());
    if (G.on === "stop") {
      // a mark instead of a shot
      GUN.rest = 0.16;
      gunAim();
      const wall = useRay(EYEP, AIMD, 40), hit = foesRay(EYEP, AIMD, wall); // prettier-ignore
      G.marks.push({ f: hit && hit.foe, at: vadd(v3(), EYEP, AIMD, hit ? hit.d : wall), hurt: hit && hit.head ? 20 : 10 });
      sfx("mark", null, 1);
      if (G.marks.length >= 3) greatEnd();
      return;
    }
    if (G.on === "enough") G.quiet = 1;
    G.shotAt = FIGHT.t;
    const needle = g === GUNS.needle,
      lit = needle && GUN.held && skill("fuse") ? FOES.list.filter(f => !f.dead && f.charge > 0.1) : null;
    fire0(g);
    if (g === GUNS.gate && skill("knock")) knockThrough();
    if (!needle || !THROUGH.length) return;
    const met = THROUGH.slice();
    if (lit) for (const f of lit) if (met.includes(f)) fuseGo(f);
    if (GUN.held && skill("chain")) chainGo(met);
  };
  foeHurt = (f, n, ...r) => {
    if (GREAT.on === "enough" && !f.dead && !GREAT.broken[PLACE.id]) {
      // you broke the quiet
      GREAT.broken[PLACE.id] = true;
      greatOver();
      for (const g of FOES.list) if (!g.dead && !g.off) ((g.wait = 0.2), foeWake(g, false));
      hudTell("You broke your word.", 2.6);
    }
    hurt0(f, n, ...r);
  };
  heldHit = (f, dir, at) => (held0(f, dir, at), dare("shield"));
  grabTake = f => {
    const clean = !f.awake;
    take0(f);
    if (clean) dare("first");
    GREAT.shotAt = -9;
  };
  foeFall = (f, dir, push, head) => {
    const held = f === GRAB.f || (GRAB.f === null && f.state === "held"), quiet = held && !FOES.list.some(g => !g.dead && !g.off && g !== f && g.awake); // prettier-ignore
    fall0(f, dir, push, head);
    if (GUN.held && skill("keep")) ((FIGHT.breath = FIGHT.most), (GUN.load.needle = 1), sfx("heart", null, 0.8));
    if (held && skill("gone")) {
      f.found = true;
      f.vanish = 1.1;
      STEAM.all.push({ at: [f.p.x, 0.05, f.p.z], r: 1.1, thick: 0, life: 3, seed: f.p.x, lit: [] });
      sfx("cloud", f.p.pos, 0.35);
    }
    if (quiet) (GREAT.silent = PLACE === GREAT.silentAt ? GREAT.silent + 1 : 1), (GREAT.silentAt = PLACE), GREAT.silent >= 3 && dare("ghosts");
  };
}
// one of their shots goes back to the nearest of them
function shotReturn(s) {
  let best = null, bd = 1e9; // prettier-ignore
  for (const f of FOES.list) {
    const l = f.dead || f.off || f.state === "held" ? 1e9 : len2(f.p.x - s.x, f.p.z - s.z);
    if (l < bd) ((bd = l), (best = f));
  }
  if (!best) return false;
  Object.assign(s, { mine: true, round: true, t: 0, h: -1, vx: ((best.p.x - s.x) / bd) * 45, vz: ((best.p.z - s.z) / bd) * 45, vy: ((1.2 - s.y) / bd) * 45 });
  fxSpark(s.x, s.y, s.z, 0, 0, 0, 3, 0.25);
  return true;
}
// Light the fuse: what glowed in their hands goes off
function fuseGo(f) {
  const x = f.p.x, z = f.p.z; // prettier-ignore
  for (let i = 0; i < 22; i++) fxSpark(x, 1.2, z, Math.cos(i) * 5, 2, Math.sin(i) * 5, 4, 0.55);
  sfx("fuse", f.p.pos, 1);
  Object.assign(GREAT, { ring: 0.4, ringR: 0.2, rx: x, ry: 0, rz: z, hit: FOES.list.slice() });
  for (const g of FOES.list) {
    const dx = g.p.x - x, dz = g.p.z - z, d = len2(dx, dz); // prettier-ignore
    if (g.dead || g.off || d > 3.6) continue;
    vset(DROPD, d ? dx / d : 1, 0, d ? dz / d : 0);
    vset(IH, g.p.x, 1.1, g.p.z);
    foeStagger(g, DROPD, 3);
    foeHurt(g, 4, DROPD, IH, false, true);
  }
}
// It finds the next: from the last one it met to the next it can reach, twice
function chainGo(met) {
  let at = vcopy(v3(), met[met.length - 1].p.chest.p);
  for (let n = 0; n < 2; n++) {
    let best = null, bd = 11; // prettier-ignore
    for (const f of FOES.list) {
      if (f.dead || f.off || f.state === "held" || met.includes(f)) continue;
      const d = vdist(f.p.chest.p, at);
      if (d > bd) continue;
      vset(DROPD, f.p.chest.p[0] - at[0], f.p.chest.p[1] - at[1], f.p.chest.p[2] - at[2]);
      vunit(DROPD);
      if (stillRay(at, DROPD, d) >= d - 0.1) ((bd = d), (best = f));
    }
    if (!best) return;
    met.push(best);
    const to = vcopy(v3(), best.p.chest.p);
    fxTracer(at, to);
    vset(DROPD, to[0] - at[0], to[1] - at[1], to[2] - at[2]);
    vunit(DROPD);
    foeHurt(best, GUNS.needle.hurt, DROPD, to, false, true);
    fxSparks(to, DROPD, 5);
    sfx("turn", to, 0.8);
    at = to;
  }
}
// Change places: you and the one your iron sits in. True when it did
function ironSwap() {
  const I = IRON, f = I.foe; // prettier-ignore
  if (I.state !== "stuck" || !f || f.dead || !skill("swap") || !navOk(BODY.x, BODY.z)) return false;
  const x = f.p.x, z = f.p.z, bx = BODY.x, bz = BODY.z; // prettier-ignore
  MOVE.dx = (x - bx) / (len2(x - bx, z - bz) || 1);
  MOVE.dz = (z - bz) / (len2(x - bx, z - bz) || 1);
  ghostLeave(0.8, false);
  const yaw = Math.atan2(bz - z, bx - x);
  personPlace(f.p, bx, bz, Math.atan2(z - bz, x - bx) + Math.PI);
  f.body.at[0] = bx;
  f.body.at[2] = bz;
  f.see = false;
  f.wait = 1.4;
  vset(DROPD, -MOVE.dx, 0, -MOVE.dz);
  foeStagger(f, DROPD, 0.2);
  bodyPlace(x, z, yaw);
  MOVE.safe = 0.45;
  // what was coming at you meets them
  for (const s of FOES.shots) if (s.on && !s.mine && len2(s.x - bx, s.z - bz) < 6 && (bx - s.x) * s.vx + (bz - s.z) * s.vz > 0) s.mine = true;
  for (let i = 0; i < 10; i++) (fxSpark(x, 1, z, 0, 1, 0, 5, 0.4), fxSpark(bx, 1, bz, 0, 1, 0, 5, 0.4));
  GUN.cam += 0.04;
  sfx("swap", null, 1);
  deed("trickster");
  ironBack();
  return true;
}
// ---- the iron: a cargo hook on a line. Thrown, called back, or used to pull ----
const IRON = { state: "", m: null, line: null, at: v3(), v: v3(), foe: null, t: 0, down: 0, hit: [], spin: 0 };
function ironReady(P) {
  const m = new Mover("iron", P.rooms[0], [0, -9, 0]),
    l = new Mover("fx", P.rooms[0], [0, -9, 0]);
  gunBox(m, -0.11, 0.04, -0.011, 0.011, 0.011, GUN_WORN, { wear: 1 });
  gunBox(m, -0.15, -0.09, -0.018, 0.018, 0.018, GUN_WRAP, { kind: "cloth", rim: 0 });
  gunBox(m, 0.03, 0.055, -0.05, 0.05, 0.013, GUN_WORN, { wear: 1 });
  for (const s of [-1, 1]) (gunBox(m, 0.04, 0.13, s * 0.043 - 0.01, s * 0.043 + 0.01, 0.01, GUN_STEEL, { wear: 1 }), gunBox(m, 0.12, 0.16, s * 0.035 - 0.007, s * 0.035 + 0.007, 0.007, GUN_WORN, { wear: 1 }));
  gunBox(m, -0.01, 0.01, -0.016, 0.016, 0.016, GUN_PAINT, { wear: 1 });
  l.box(0, -0.005, -0.005, 1, 0.005, 0.005, [1, 0.62, 0.3], { solid: false, noShadow: true, lampless: true, glow: 0.8, rim: 0 });
  m.box(0.135, -0.013, -0.045, 0.165, 0.013, 0.045, [1, 0.62, 0.3], { solid: false, noShadow: true, lampless: true, glow: 1 }); // (hot at the hook, so you find it again)
  for (const q of [m, l]) (Object.assign(q, { fx: true, hidden: true, mat: matMove(0, -9, 0) }), P.movers.push(q));
  Object.assign(IRON, { m, line: l, state: "", foe: null, down: 0 });
}
// the key goes down or up
function ironKey(down) {
  const I = IRON;
  if (!FIGHT.on || FIGHT.down || !skill("iron")) return false;
  if (!down) {
    if (I.down && I.state === "stuck") ironBack();
    I.down = 0;
    return true;
  }
  if (!I.state) {
    if (I.gone > 0) return (sfx("noBreath", null, 0.5), true); // (The room is mine took it along)
    gunAim();
    ironHand(I.at);
    // (from your hand to what you look at)
    const wall = useRay(EYEP, AIMD, 15),
      hit = foesRay(EYEP, AIMD, wall);
    vadd(I.v, EYEP, AIMD, hit ? hit.d + 0.1 : wall);
    vunit(vadd(I.v, I.v, I.at, -1));
    Object.assign(I, { state: "out", t: 0, foe: null });
    I.hit.length = 0;
    GUN.riseV += 0.8;
    sfx("ironOut", null, 1);
  } else if (I.state === "stuck") skill("pull") ? (I.down = 0.001) : ironBack();
  return true;
}
function ironHand(o) {
  const c = Math.cos(BODY.yaw),
    s = Math.sin(BODY.yaw);
  return vset(o, BODY.x + c * 0.35 + s * 0.22, BODY.y + lerp(1.36, 0.8, BODY.low), BODY.z + s * 0.35 - c * 0.22);
}
function ironBack() {
  IRON.state = "back";
  IRON.foe = null;
  IRON.hit.length = 0;
  sfx("ironBack", IRON.at, 1);
}
function ironHurt(f, x, z) {
  vset(DROPD, x, 0, z);
  vunit(DROPD);
  foeHurt(f, 2, DROPD, IRON.at, false);
  if (!f.dead) foeStagger(f, DROPD, 1.2);
  FIGHT.mark = 1;
  IRON.hit.push(f);
  deed("trickster");
}
const IH = v3(),
  ID = v3();
function ironTick(dt) {
  const I = IRON,
    M = I.m && I.m.mat;
  if (!M) return;
  I.m.hidden = I.line.hidden = !I.state;
  if (!I.state) return;
  I.t += dt;
  ironHand(IH);
  if (I.state === "out") {
    const step = 19 * dt,
      wall = stillRay(I.at, I.v, step + 0.1),
      hit = foesRay(I.at, I.v, step + 0.15);
    vadd(I.at, I.at, I.v, Math.min(step, wall));
    if (hit && hit.d < wall) {
      const f = hit.foe;
      ironHurt(f, I.v[0], I.v[2]);
      Object.assign(I, { state: "stuck", foe: f, t: 0 });
      sfx("clank", I.at, 0.8);
    } else if (wall <= step) (Object.assign(I, { state: "stuck", t: 0 }), sfx("ironHit", I.at, 1), noiseMake(I.at[0], I.at[2], 11, 0.7)); // (a noise over there: they go and look)
    else if (I.t > 0.75) ironBack();
  } else if (I.state === "stuck") {
    const f = I.foe;
    if (f) f.rag ? vset(I.at, f.rag.a[6], f.rag.a[7] - 0.1, f.rag.a[8]) : vadd(I.at, f.p.chest.p, f.p.chest.z, 0.1);
    if (I.down && (I.down += dt) > 0.24) ((I.down = 0), ironPull());
  } else if (I.state === "pull") {
    // you go to it
    vset(ID, I.at[0] - BODY.x, I.at[1] - BODY.y - 0.9, I.at[2] - BODY.z);
    const d = len3(ID[0], ID[1], ID[2]) || 1;
    BODY.vx = (ID[0] / d) * 12;
    BODY.vz = (ID[2] / d) * 12;
    BODY.vy = clamp((ID[1] / d) * 12 + 1.2, -4, 7);
    if (BODY.ground) ((BODY.y += 0.06), (BODY.ground = false), (MOVE.air = 0.2));
    if (d < 1.15 || I.t > 1.1) ((I.state = ""), (BODY.vx *= 0.35), (BODY.vz *= 0.35), (BODY.vy = 3), (MOVE.airLeft = 1), sfx("ironIn", null, 1));
  } else {
    vadd(ID, IH, I.at, -1);
    const d = len3(ID[0], ID[1], ID[2]) || 1,
      step = 23 * dt;
    vunit(ID);
    const hit = foesRay(I.at, ID, Math.min(step + 0.15, d), I.hit);
    if (hit) ironHurt(hit.foe, ID[0], ID[2]);
    vadd(I.at, I.at, ID, Math.min(step, d));
    if (d < step + 0.05) ((I.state = ""), (GUN.riseV -= 0.8), sfx("ironIn", null, 1));
  }
  // where it is, and the line to your hand
  I.spin += I.state === "stuck" ? 0 : dt * 22;
  const w = I.state === "stuck" || I.state === "pull" ? I.v : ID,
    a = Math.atan2(w[2], w[0]),
    c = Math.cos(a),
    s = Math.sin(a),
    p = Math.cos(I.spin),
    q = Math.sin(I.spin);
  M[0] = c; M[1] = 0; M[2] = s; M[4] = -s * q; M[5] = p; M[6] = c * q; M[8] = -s * p; M[9] = -q; M[10] = c * p; // prettier-ignore
  for (let i = 0; i < 3; i++) M[12 + i] = I.m.at[i] = I.at[i];
  vadd(ID, I.at, IH, -1);
  const L = I.line.mat,
    h = len2(ID[0], ID[2]) || 1e-6,
    l = len3(ID[0], ID[1], ID[2]) || 1e-6;
  L[0] = ID[0]; L[1] = ID[1]; L[2] = ID[2]; L[8] = -ID[2] / h; L[9] = 0; L[10] = ID[0] / h; // prettier-ignore
  L[4] = (-ID[0] * ID[1]) / h / l; L[5] = h / l; L[6] = (-ID[2] * ID[1]) / h / l; // prettier-ignore
  for (let i = 0; i < 3; i++) L[12 + i] = I.line.at[i] = IH[i];
}
// hold the call: the light come to you, you go to the heavy and to walls
function ironPull() {
  const I = IRON,
    f = I.foe;
  sfx("ironPull", null, 1);
  if (f && !f.dead && f.kind !== "hauler") {
    vset(DROPD, BODY.x - f.p.x, 0, BODY.z - f.p.z);
    const d = len2(DROPD[0], DROPD[2]) || 1;
    vunit(DROPD);
    foeWake(f, true);
    foeStagger(f, DROPD, 1);
    f.wait = 1.3;
    f.kickX = DROPD[0] * Math.min(40, Math.max(0, d - 1.2) * 9.5);
    f.kickZ = DROPD[2] * Math.min(40, Math.max(0, d - 1.2) * 9.5);
    ironBack();
    I.hit.push(f); // (it comes along with them)
    return;
  }
  if (f && f.dead) return ironBack();
  I.state = "pull";
  I.t = 0;
}
Object.assign(SFX, {
  // a skill becomes yours: something opens in the chest, a fifth, and a long breath of light. The great ones: lower and wider
  learned: k => {
    k.tone("sine", 98, 98, 1.4, 0.3, 0, 0.04);
    [294, 440, 587, 880].forEach((f, i) => k.tone("triangle", f, f, 0.9 - i * 0.12, 0.13, 0.16 + i * 0.09, 0.02));
    k.nz(1.1, 500, 3400, 0.08, "bandpass", 1.2, 0.1, 0.4);
  },
  learned4: k => {
    k.tone("sine", 49, 49, 2.6, 0.5, 0, 0.08);
    k.tone("sine", 73.5, 73.5, 2.4, 0.3, 0.1, 0.1);
    [220, 294, 440, 587, 880, 1175].forEach((f, i) => k.tone("triangle", f, f, 1.6 - i * 0.15, 0.12, 0.3 + i * 0.11, 0.03));
    k.nz(2.2, 300, 5200, 0.12, "bandpass", 0.9, 0.2, 0.9);
  },
  unlearned: k => [587, 440, 294, 196].forEach((f, i) => k.tone("triangle", f, f * 0.97, 0.5, 0.11, i * 0.12, 0.02)),
  ghost: k => {
    k.tone("sine", 880, 1320, 0.3, 0.06, 0, 0.03);
    k.nz(0.34, 3000, 900, 0.07, "bandpass", 3, 0, 0.03);
  },
  cut: k => {
    k.nz(0.13, 2600, 5200, 0.2, "bandpass", 2.4, 0, 0.02);
    k.tone("triangle", 1470, 1390, 0.22, 0.07);
  },
  cutAll: k => {
    k.tone("sine", 70, 34, 0.7, 0.6);
    for (let i = 0; i < 5; i++) (k.nz(0.09, 3800, 900, 0.2, "bandpass", 1.6, i * 0.05), k.tone("triangle", 1470 - i * 160, 1300 - i * 160, 0.3, 0.05, i * 0.05));
  },
  still: k => k.tone("sine", 147, 110, 0.7, 0.12, 0, 0.2),
  lure: k => {
    k.nz(0.2, 900, 2200, 0.12, "bandpass", 3, 0, 0.05);
    k.tone("sine", 330, 262, 0.25, 0.06, 0.04, 0.04);
  },
  click: k => {
    k.nz(0.02, 3200, 1800, 0.4, "bandpass", 2);
    k.nz(0.02, 2200, 1200, 0.3, "bandpass", 2, 0.09);
  },
  cellOutSoft: k => {
    k.nz(0.05, 1400, 700, 0.18, "bandpass", 2);
    k.tone("triangle", 520, 470, 0.08, 0.05, 0.05);
  },
  lampOut: k => {
    k.tone("sawtooth", 100, 40, 0.5, 0.12, 0, 0.01, 700);
    k.nz(0.1, 5200, 2400, 0.2, "bandpass", 2);
    k.nz(0.3, 900, 200, 0.12, "lowpass", 1, 0.06);
  },
  great: k => {
    k.tone("sine", 55, 41, 1.6, 0.6, 0, 0.03);
    k.tone("triangle", 220, 330, 0.7, 0.1, 0.02, 0.2);
    k.nz(0.9, 200, 2600, 0.18, "bandpass", 0.8, 0, 0.35);
  },
  meteor: k => {
    k.tone("sine", 62, 24, 1.3, 0.9);
    k.nz(0.9, 900, 90, 0.6, "lowpass", 0.7);
  },
  breach: k => {
    k.tone("sine", 88, 30, 0.5, 0.7);
    k.nz(0.45, 2400, 200, 0.6, "lowpass", 0.8);
    for (let i = 0; i < 4; i++) k.tone("triangle", 700 + i * 310, 640 + i * 280, 0.25, 0.06, 0.04 + i * 0.05);
  },
  enough: k => {
    k.tone("sine", 130, 98, 1.2, 0.4, 0, 0.06);
    k.nz(1.4, 1800, 120, 0.2, "lowpass", 0.7, 0, 0.02);
  },
  mark: k => (k.tone("sine", 1175, 1175, 0.18, 0.1), k.tone("sine", 65, 55, 0.2, 0.4)),
  heart: k => (k.tone("sine", 62, 44, 0.16, 0.7), k.tone("sine", 56, 40, 0.2, 0.6, 0.2)),
  cough: k => [0, 0.26, 0.6].forEach((t, i) => (k.nz(0.13, 900, 380, 0.4 - i * 0.07, "bandpass", 1, t), k.tone("sawtooth", 170, 110, 0.1, 0.12, t, 0.01, 700))),
  mineGo: k => {
    k.nz(0.5, 700, 4600, 0.4, "bandpass", 0.9, 0, 0.03);
    k.tone("sine", 140, 48, 0.5, 0.5);
    for (let i = 0; i < 5; i++) k.tone("triangle", 1100 + i * 130, 700, 0.14, 0.05, i * 0.04);
  },
  fuse: k => {
    k.tone("sine", 120, 32, 0.6, 0.7);
    k.nz(0.5, 4200, 260, 0.6, "lowpass", 0.8);
  },
  swap: k => {
    k.tone("sine", 260, 780, 0.12, 0.2);
    k.tone("sine", 780, 260, 0.16, 0.2, 0.09);
    k.nz(0.2, 2800, 600, 0.2, "bandpass", 1.6);
  },
  earned: k => {
    k.tone("triangle", 392, 392, 0.3, 0.16, 0, 0.01);
    k.tone("triangle", 588, 588, 0.5, 0.16, 0.12, 0.01);
    k.tone("sine", 196, 196, 0.6, 0.14, 0, 0.02);
  },
  ironOut: k => {
    k.nz(0.26, 500, 2000, 0.3, "bandpass", 1.4, 0, 0.04);
    k.tone("triangle", 980, 940, 0.12, 0.05);
  },
  ironHit: k => {
    k.tone("triangle", 1180, 1130, 0.3, 0.16);
    k.tone("triangle", 1910, 1880, 0.16, 0.08);
    k.nz(0.04, 4200, 1500, 0.34, "bandpass", 1.3);
  },
  ironBack: k => k.nz(0.3, 2400, 700, 0.24, "bandpass", 2, 0, 0.05),
  ironPull: k => {
    k.nz(0.3, 900, 3200, 0.24, "bandpass", 2, 0, 0.1);
    k.tone("sawtooth", 80, 220, 0.3, 0.14, 0, 0.04, 900);
  },
  ironIn: k => {
    k.nz(0.05, 1700, 600, 0.3, "bandpass", 1.4);
    k.tone("triangle", 760, 740, 0.08, 0.07);
  },
});
