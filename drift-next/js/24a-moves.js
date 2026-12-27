// ===== moves: what you become. Ten things a body can do, and each changes by the way you use it. The design: SKILLS.md; the screen: 42-tree =====
// Nothing is bought. Every use of a move that matters leans it one way (`lean("dodge.air")`); lean far enough, and at the next quiet moment it
// changes (`growTick`). A change is a new thing you can do, never a number, and it deepens once more if you go on. `skill(id)` is asked where the
// thing itself lives (20 to 23, 26, 32, 24-skills, 61-changes).
// WAYS: ten moves, each with three ways to use it. A way: lean: what counts, in words; first, then: what it becomes, and what that becomes later.
// great: breaks a rule for a moment, and costs something each time; it comes when two ways of a move have grown together.
// also: what else you get with it (things for one gun, small ones); key: what to press; price: what a great one costs you each time
const WAYS = {
  dodge: {
    name: "Dodge", use: "Out of the way, whenever it counts.",
    ways: {
      air: { lean: "dodge in the air", 
        first: { id: "airstep", name: "A step on nothing", key: "leap2", say: "Dodge in the air, once each time you leave the floor." },
        then: { id: "airtwo", name: "And another", key: "leap2", say: "Dodge in the air twice before you come down." } },
      close: { lean: "dodge past people, close by",
        first: { id: "through", name: "Through them", key: "dodge", say: "Dodge straight through somebody. They stumble round, and you are behind them." },
        then: { id: "passcell", name: "Thanks for the cell", key: "dodge", say: "Whoever you dodge through loses the cell out of their gun. They pull the trigger, and nothing comes." } },
      late: { lean: "dodge at the last instant",
        first: { id: "ghost", name: "Leave yourself behind", say: "Where you dodged from, something of you stays a moment. They shoot at that." },
        then: { id: "steamstep", name: "Steam step", say: "Every dodge leaves a cloud where you were." } },
    },
    great: { id: "storm", name: "Storm", key: "great", say: "The world almost stops, and the air holds you. Dodge as often as you like. Whoever you pass falls when time comes back.", price: "Afterwards you stand there without a breath." },
  },
  leap: {
    name: "Jump", use: "Up, and what you do up there.",
    ways: {
      wall: { lean: "jump beside a wall",
        first: { id: "wallkick", name: "Off the wall", key: "leap2", say: "In the air beside a wall, jump again and you kick off it, as often as there is wall." },
        then: { id: "wallrun", name: "The wall is a floor", say: "Jump at a wall and keep going forward: you run along it." } },
      down: { lean: "come down close to people",
        first: { id: "drop", name: "Hammer", key: "drop", say: "Crouch in the air and you come straight down. Whoever is near falls, and shots go out." },
        then: { id: "bounce", also: ["doorfall"], name: "Down and up again", key: "drop", say: "Hit somebody with the Hammer and it throws you back up, ready for the next. A charge that begins in the air ends like it." } },
      aim: { lean: "hit people while you are in the air",
        first: { id: "hang", also: ["kickoff"], name: "Hang", key: "trick", say: "Aim or hold your breath in the air, and you hang there. With the Maul its pressure shot throws you on, for nothing." },
        then: { id: "aloft", also: ["ride"], name: "They keep you up", say: "Whoever you put down from the air lifts you again: up you go, with your breath back. The Maul carries you as long as you hold jump." } },
    },
    great: { id: "meteor", name: "Meteor", key: "great", say: "You go up to the roof, and come down on what you look at. The floor throws everybody.", price: "Your gun is empty, and for a while your legs only walk." },
  },
  run: {
    name: "Run", use: "Speed, and all the weight behind it.",
    ways: {
      into: { lean: "slide, run or charge into people",
        first: { id: "ram", also: ["door"], name: "Boots first", key: "slide", say: "Slide into somebody and you take their legs away. And nothing comes through the Gate's plate while you charge." },
        then: { id: "freight", also: ["bowl", "plate"], name: "Nothing stops you", key: "run", say: "Run for a moment, and whoever stands in your way flies. The Gate's charge goes on to the next one, and its plate stays where you stop." } },
      heavy: { lean: "shoot heavy guns while you move",
        first: { id: "runload", name: "Hands that know the way", key: "run", say: "While you move, any gun loads in half the time." },
        then: { id: "runbrace", name: "Behind the gun", key: "run", say: "Run at them with a heavy gun, and shots from the front break on it as long as you have breath." } },
      slide: { lean: "slide or cross a room under fire",
        first: { id: "slideload", name: "Load on the hip", key: "slide", say: "Start a slide and your gun is full again." },
        then: { id: "longslide", name: "Never get up", key: "slide", say: "Hold the slide and it does not end, costs no breath, and turns with you." } },
    },
    great: { id: "wall", name: "What wall?", key: "great", say: "You run straight ahead through everything: crates, walls, people. Whoever is on the other side is thrown.", price: "The wall hits back: it costs a mark of health, and both loads of the Gate." },
  },
  crouch: {
    name: "Crouch", use: "Low, slow, and out of the light.",
    ways: {
      behind: { lean: "get close behind people",
        first: { id: "silent", name: "Soft soles", key: "lowrun", say: "Run while you crouch. And nobody hears you, crouched or not." },
        then: { id: "fingers", also: ["unload"], name: "Light fingers", key: "voice", say: "From behind, a pocket is yours without a sound. So is the cell out of their gun." } },
      light: { lean: "stay unseen in the light, close to them",
        first: { id: "still", name: "Part of the wall", key: "low", say: "Crouch and keep still for a moment. Their eyes go over you, even in the light." },
        then: { id: "creep", name: "The wall walks", key: "low", say: "You need not keep still any more. Creep, and still nobody sees you." } },
      cover: { lean: "crouch behind something while they shoot",
        first: { id: "peek", name: "Look round it", key: "low", say: "Crouch behind something and you lean out by yourself: over it, or past its side. What hits you there does half." },
        then: { id: "brace", name: "Stand like a post", key: "low", say: "Crouch and stand still: shots from the front break on you, as long as you have breath." } },
    },
    great: { id: "blind", name: "The ship breathes out", key: "great", say: "Every lamp dies and steam comes out of every plate. You see them all. They see nothing.", price: "When it ends you cough it all out, and everybody hears where." },
  },
  grab: {
    name: "Grab", use: "Your bare hands, and whoever is in them.",
    ways: {
      row: { lean: "take two or more, one soon after another",
        first: { id: "hop", name: "One after another", key: "use", say: "The one you hold is out in a breath. Then you are at the back of the next one." },
        then: { id: "big", name: "Nobody too big", key: "use", say: "You take the big ones too, and anybody who isn't looking at you, awake or not." } },
      open: { lean: "take people while the others see it",
        first: { id: "front", name: "Come here", key: "use", say: "Take hold of anybody who is near enough, from the front, in the middle of it all. They stop the shots that were yours." },
        then: { id: "hostage", name: "A quiet word", say: "While you hold one of them, the others don't dare. Until you shoot." } },
      hide: { lean: "take people and wake nobody",
        first: { id: "gone", name: "Nobody to find", say: "Whoever you take goes into the steam. No body, no alarm." },
        then: { id: "vanish", name: "Nobody was here", say: "Take somebody and for a few seconds nobody sees you, not even those who are looking." } },
    },
    great: { id: "necks", name: "Every neck", key: "great", say: "For a few seconds you go from one neck to the next, however far, however awake. Look at one and grab.", price: "You did not breathe all that time. It is all gone." },
  },
  shoot: {
    name: "Shoot", use: "Any gun. What your eye does with it.",
    ways: {
      far: { lean: "put people down from far off, or with one shot",
        first: { id: "mark", also: ["see"], name: "Marked", say: "Look at somebody for a moment and you go on seeing them, through walls and steam. Hold your breath and you see them all." },
        then: { id: "nowhere", name: "From nowhere", say: "As long as nobody knows you are there, nobody hears you shoot. They see a man fall, and no more." } },
      through: { lean: "hit people behind things, or two at once",
        first: { id: "pierce", also: ["knock", "skittle"], name: "Who's there?", say: "Your shots go through a crate or a thin wall, and find whoever leans on it. The Gate throws them as well, into each other." },
        then: { id: "chain", name: "It finds the next", say: "The shot that puts somebody down turns, and finds the next one." } },
      answer: { lean: "hit people just as they shoot",
        first: { id: "turn", also: ["giveback"], name: "Return to sender", say: "Shoot while they shoot at you, and their shots near your line fly back to who sent them." },
        then: { id: "fuse", also: ["keep"], name: "Light the fuse", say: "Hit somebody just before they shoot, and it all goes off in their hands. Who falls while you aim gives you your breath back." } },
    },
    great: { id: "stop", name: "The world stops", key: "great", say: "Nothing moves but you. Set three marks. When you let go, they all land at once.", price: "Your heart stops as well: it costs a mark of health." },
  },
  throw: {
    name: "Throw", use: "Whatever is in your hand, and your voice.",
    ways: {
      at: { lean: "throw things at people",
        first: { id: "iron", name: "The iron", key: "iron", say: "A hook on a line. Throw it, call it back. It hits on both ways." },
        then: { id: "pull", also: ["swap"], name: "On the line", key: "ironhold", say: "Hold the call: who it sits in comes to you; if it sits in a wall, you go to it. Dodge, and you change places with them." } },
      fool: { lean: "make them look for you where you are not",
        first: { id: "voice", name: "A borrowed voice", key: "voice", say: "Your voice comes from where you look. They go and see who is there." },
        then: { id: "dark", name: "Goodnight", key: "voice", say: "Say it at a lamp. All the lamps round it go out for a while." } },
      steam: { lean: "use steam, fire and light against them",
        first: { id: "cloud", name: "Your own steam", key: "cloud", say: "Burst the bottle on your belt: a cloud to vanish in. Those who fought you must look for you again." },
        then: { id: "ironclock", name: "As long as it flies", say: "While something you threw is in the air, everything but you goes slowly." } },
    },
    great: { id: "mine", name: "The room is mine", key: "great", say: "Every shot in the air and every loose bolt on the floor comes and circles you. Shoot, and it all goes where you look.", price: "You can only walk while it lasts, and your iron is gone for a while." },
  },
  speak: {
    name: "Speak", use: "What you say, and what they think you'll do.",
    ways: {
      kind: { lean: "talk people round, and be good to them",
        first: { id: "face", also: ["again"], name: "Read a face", say: "While you talk you see how somebody feels, and which words would move them. Your first wrong word is forgotten." },
        then: { id: "friend", name: "A good name", say: "Who sees you do wrong keeps it to themselves, short of blood. People would rather like you." } },
      lies: { lean: "haggle, bluff and lie",
        first: { id: "feud", name: "Whose side are you on?", key: "voice", say: "In a fight, call from somebody's mouth. For a moment the others shoot at them." },
        then: { id: "sleeve", name: "Up your sleeve", say: "The first time in a place that you are caught taking, your hands are empty before they look." } },
      threat: { lean: "threaten, and let them put it down",
        first: { id: "fear", name: "They saw that", say: "Put somebody down where the others can see it, and those near them step back and shoot late." },
        then: { id: "bargain", name: "No need to argue", say: "People who sell things have heard of you. Their first price is close to their last." } },
    },
    great: { id: "enough", name: "Enough", key: "great", say: "One word stops a fight. Everybody lowers their weapon; whoever has seen blood lays it down for good.", price: "It works once in a place. Hurt one of them in that quiet, and nobody there believes you again." },
  },
  endure: {
    name: "Endure", use: "Taking it, and still standing.",
    ways: {
      low: { lean: "win when you are nearly gone", fought: true,
        first: { id: "lastbreath", name: "Not yet", say: "Once in every fight, the blow that should end you doesn't." },
        then: { id: "adrenaline", name: "Wide awake", say: "On your last mark of health your breath never runs out and your hands load twice as fast." } },
      close: { lean: "put people down close by, face to face",
        first: { id: "take", name: "Give me that", say: "Whoever falls within your reach gives you a mark of health back." },
        then: { id: "blood", name: "Didn't feel it", say: "And the next thing that hits you after that does nothing." } },
      hide: { lean: "get away from them when it goes wrong",
        first: { id: "bandage", name: "A strip of cloth", key: "low", say: "Crouch where nobody sees you for a few seconds, and you bind up one mark of health." },
        then: { id: "secondwind", name: "Start over", say: "When they lose you, you have it all back: health, breath, and a full gun." } },
    },
    great: { id: "nothing", name: "You don't feel a thing", key: "great", say: "For five seconds nothing hurts you. Nothing at all.", price: "Then you feel all of it, down to your last mark." },
  },
  ship: {
    name: "Your ship", use: "She is your body out there.",
    ways: {
      late: { lean: "dash just before a shot lands", first: { id: "blink", name: "Last instant", say: "Dash just before a shot lands and all but you goes slow." } },
      wreck: { lean: "boost close along wrecks", first: { id: "sling", name: "Slingshot", say: "Boost close along a wreck. Let go, and she is flung out faster than they can aim." } },
      fire: { lean: "fly close past their shots", first: { id: "throw", name: "Give it back", say: "Her coils catch what flies at you, then throw it at whoever sent it." } },
    },
    great: { id: "deadship", name: "Dead in the dark", key: "great", say: "You switch everything off. Their shots stop in the dark round you, wait, and go home.", price: "She drifts, and for a while she has no power left." },
  },
}; // prettier-ignore
// at: how far each of the two steps is; mix: how far both ways of a mix (24b) have to be; great: how far two ways of a move have to go together.
// give: what the three ways you used most in a fight get when it is over, the first one most; rest: what every other way gets at most.
// usual: how often anybody does this in a fight, whatever they are like (measured by tools/habits.js): only what you do more than that is a habit.
// There is no limit to what you can become: only what you do decides
const GROW = {
  at: [5, 14], mix: 8, great: 36, full: 18, fight: 2, place: 5, most: 24, give: [6, 5, 4], rest: 0.25, inPlace: 10,
  usual: { "dodge.late": 4, "dodge.close": 5, "shoot.answer": 4, "run.heavy": 12, "shoot.through": 2.5, "leap.aim": 2, "run.slide": 0.8, "run.into": 0.6, "leap.wall": 0.5, "crouch.cover": 0.6 },
  tally: {}, fights: 0, had: null, again: "", wait: 0, card: null, el: null, here: {}, place0: null,
}; // prettier-ignore
// how far you are: by how many changes you have. most: marks of breath, back: how soon one comes back, slow: how long the slow moment lasts
const STAGES = [
  { at: 0, name: "Nobody", say: "Two dodges and you are out of breath. When it counts, time slips by as fast as for anybody.", most: 2, back: 1.05, slow: 0.6 },
  { at: 4, name: "Known", say: "Your breath holds a third time. The slow moment stays long enough to use it.", most: 3, back: 0.8, slow: 1.15 },
  { at: 10, name: "Feared", say: "Your breath comes back while you move.", most: 3, back: 0.6, slow: 1.3 },
  { at: 20, name: "Unbound", say: "Nobody on this ship moves like you.", most: 4, back: 0.45, slow: 1.5 },
]; // prettier-ignore
// things worth daring, once each: what they lean
const DARES = {
  job: ["endure.low", "Say yes to a job nobody else would take"],
  first: ["crouch.behind", "Take somebody who never knew you were there"],
  clean: ["dodge.close", "End a fight without a scratch"],
  last: ["endure.low", "End a fight on your last mark of health"],
  shield: ["grab.open", "Let one of them stop a shot that was yours"],
  bowls: ["run.into", "Throw one of them into another"],
  blink3: ["dodge.late", "Dodge at the last instant three times in one fight"],
  ghosts: ["grab.hide", "Take three in one place, and nobody ever wakes"],
  words: ["speak.kind", "Talk somebody round"],
  kind: ["speak.kind", "Do somebody a kindness you had no need to"],
  pocket: ["crouch.behind", "A hand in a pocket, and nobody the wiser"],
  taken: ["endure.low", "Live through the night they took him"],
}; // prettier-ignore
// who shows you a move for a favour: which two (you pick one), what they want, and what they say
const TEACHERS = [
  {
    key: "hale", at: "well", id: "hale", name: "Ask how they still move like that", learn: ["airstep", "wallkick"], cells: 2,
    say: ["I ran for thirty years. My knees remember more than I do.", "Two cells, so I eat today, and I show you one thing."],
    ask: { airstep: "How do you step on nothing?", wallkick: "How do you walk up a wall?" }, done: "Again. Again. ...There. Now it's yours, and I can forget it.",
  },
  {
    key: "dock", at: "docks", id: "dock1", name: "Ask how they move those crates", learn: ["ram", "drop"], cells: 2, free: "hauler",
    say: ["It isn't the arms. It's where you put your weight."],
    ask: { ram: "Show me the feet", drop: "Show me the fall" }, done: "See? You were holding back all your life. Everybody does.",
  },
  {
    key: "kesh", at: "bar", id: "kesh", name: "Ask what they look at", learn: ["face", "silent"], cells: 3,
    say: ["You watch the cards. That's why you lose.", "Three cells, and I tell you what I watch."],
    ask: { face: "Teach me faces", silent: "Teach me feet" }, done: "Good. Now never sit down at my table again.",
  },
]; // prettier-ignore
// what your past already changed in you
const FIRST_STEP = { hauler: "ram", fallen: "face", guard: "peek", thief: "silent", choir: "hang", tinker: "iron" };
// ---- the table, turned round: a change by its id, and a way by its name ("dodge.air") ----
// tier 1: a first change, 2: the deeper one (on: the first it grows from), 4: the great one. lean: its way
const SKILL_AT = {}, SKILL_WITH = {}, LEANS = {}; // prettier-ignore
for (const m in WAYS) {
  const W = WAYS[m];
  W.skills = [];
  for (const w in W.ways) {
    const L = W.ways[w], id = m + "." + w; // prettier-ignore
    LEANS[id] = Object.assign(L, { id, move: m });
    W.skills.push(Object.assign(L.first, { way: m, tier: 1, lean: id }));
    if (L.then) Object.assign(L.then, { way: m, tier: 2, lean: id, on: L.first.id });
  }
  for (const w in W.ways) if (W.ways[w].then) W.skills.push(W.ways[w].then);
  W.skills.push(Object.assign(W.great, { way: m, tier: 4 }));
  for (const k of W.skills) {
    SKILL_AT[k.id] = k;
    for (const a of k.also || []) SKILL_WITH[a] = k.id;
  }
}
// what you have. got: the changes; free: those your past or a teacher gave; lean: how far each way is; dares, relics: done; great: which one the
// key does; lent: all of them, to try (test room)
const SKILLED = { got: {}, free: {}, lean: {}, dares: {}, relics: 0, great: "", told: 0, off: {}, lent: false };
// can you do it (or are all of them lent to you, to try)?
const skill = id => ((id = SKILL_WITH[id] || id), (SKILLED.lent && !!SKILL_AT[id]) || SKILLED.got[id] === true);
const skillCount = () => Object.keys(SKILLED.got).length;
// the ways of a move that changed it
const moveHas = m => Object.values(WAYS[m].ways).filter(L => SKILLED.got[L.first.id]);
const leanOf = id => SKILLED.lean[id] || 0;
// how far its way has to be for a change (a weapon's have their own steps: 24c)
const leanTo = k => k.at || GROW.at[k.tier - 1];
// how near a change is: 0 to 1
function skillNear(id) {
  const k = SKILL_AT[id];
  if (SKILLED.got[id]) return 1;
  if (k.tier === 3) return clamp(Math.min(leanOf(k.of[0]), leanOf(k.of[1])) / GROW.mix, 0, 1);
  if (k.tier === 4) return clamp(greatLean(k.way) / GROW.great, 0, 1);
  const to = leanTo(k), from = k.from ?? (k.tier === 2 ? GROW.at[0] : 0); // prettier-ignore
  return clamp((leanOf(k.lean) - from) / (to - from), 0, 1);
}
// how far the two strongest ways that changed a move are together
const greatLean = m =>
  moveHas(m)
    .map(L => leanOf(L.id))
    .sort((a, b) => b - a)
    .slice(0, 2)
    .reduce((a, b) => a + b, 0);
// which stage you are in: 0 to 3
function skillStage() {
  if (SKILLED.lent) return 3;
  const n = skillCount();
  let i = 0;
  while (i < 3 && n >= STAGES[i + 1].at) i++;
  return i;
}
const stageNow = () => STAGES[skillStage()];
// where a change stands. "got"; "soon": it comes at the next quiet moment; "leans": on its way; "far": nothing leans there yet; "off": a mix
// you let go: it doesn't come again; "first": what it grows from comes first; "two": a great one, and the move has not changed twice
function skillState(id) {
  const k = SKILL_AT[id], n = skillNear(id); // prettier-ignore
  if (SKILLED.got[id]) return "got";
  if (k.tier === 4) return moveHas(k.way).length < 2 || !moveDeep(k.way) ? "two" : n >= 1 && deedIn(k.way) ? "soon" : "leans";
  if (k.tier === 2 && !SKILLED.got[k.on]) return "first";
  if (SKILLED.off[id]) return "off";
  return n >= 1 ? "soon" : n > 0 ? "leans" : "far";
}
// has one of the ways of this move changed it twice? (your ship's change once each)
const moveDeep = m => moveHas(m).some(L => !L.then || SKILLED.got[L.then.id]);
// did you do something worth telling with this move? No great one without it
const deedIn = m => Object.keys(deedGot()).some(d => (DEED_LEANS[d] || []).some(w => w.startsWith(m + ".")));
// ---- kept in the ledger, so with your save: one game, one body ----
const SKILLS_FACT = "skills.mine"; // (not "you.": a new story begins with a new body)
function skillsKeep() {
  const S = SKILLED;
  LEDGER.facts[SKILLS_FACT] = { got: Object.keys(S.got), free: Object.keys(S.free), lean: { ...S.lean }, dares: Object.keys(S.dares), relics: S.relics, great: S.great, told: S.told, off: Object.keys(S.off) }; // prettier-ignore
}
function skillsRead(d) {
  const S = SKILLED,
    set = L => Object.fromEntries((L || []).map(k => [k, true]));
  d = d && d.deeds ? skillsOld(d) : d || {};
  Object.assign(S, { got: set((d.got || []).map(k => SKILL_WITH[k] || k).filter(k => SKILL_AT[k])), free: set(d.free), lean: { ...d.lean }, dares: set(d.dares), relics: d.relics || 0, great: d.great || "", told: d.told || 0, off: set(d.off) }); // prettier-ignore
  FIGHT.most = stageNow().most;
}
// a save from when skills were bought with points: every skill keeps its place in the new moves, and what you had counted leans them
const OLD_WAYS = { talker: ["speak.kind", 10], steamer: ["crouch.behind", 14], runner: ["dodge.late", 60], rammer: ["run.heavy", 120], breacher: ["run.into", 70], trickster: ["throw.at", 24], slow: ["shoot.far", 24], pilot: ["ship.fire", 200] }; // prettier-ignore
function skillsOld(d) {
  const got = new Set(), lean = {}; // prettier-ignore
  for (const o of d.got || []) {
    const k = SKILL_AT[SKILL_WITH[o] || o];
    if (!k) continue;
    got.add(k.id);
    if (k.on) got.add(k.on);
    if (k.lean) lean[k.lean] = Math.max(lean[k.lean] || 0, GROW.at[k.tier - 1]);
  }
  for (const w in OLD_WAYS) {
    const [id, most] = OLD_WAYS[w];
    lean[id] = Math.max(lean[id] || 0, Math.min(1, (d.deeds[w] || 0) / most) * GROW.at[1] * 0.9);
  }
  return { ...d, got: [...got], lean };
}
skillsRead(null);
// (27 loads after this file: from then on whoever puts other facts in the ledger, a save or a new story, puts your moves in as well)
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
    if (/^who\.took\./.test(key) && v) dare("pocket");
    if (key === "fall.taken" && v) dare("taken");
  });
  skillsRead(F[SKILLS_FACT]);
  if (F["you.from"] && !F[SKILLS_FACT]) firstStep(F["you.from"]);
});
// what your past changed; another past, another change (only while nothing else has)
function firstStep(from) {
  const id = FIRST_STEP[from];
  if (!id || Object.keys(SKILLED.got).some(k => !SKILLED.free[k])) return;
  if (Object.keys(SKILLED.free).length > 1) return;
  SKILLED.got = { [id]: true };
  SKILLED.free = { [id]: true };
  SKILLED.lean = { [SKILL_AT[id].lean]: GROW.at[0] };
  skillsKeep();
}
// ---- leaning ----
// is it for real? Not in the test room, and not with everything lent to you
const growReal = () => !SKILLED.lent && !(typeof TRY !== "undefined" && TRY.on);
// are they after you, or were they a moment ago?
const growFighting = () => USED.awake > 0 || !!USED.was;
// how many ways you used more than this one, in this fight
function growRank(id) {
  const T = GROW.tally;
  let n = 0;
  for (const k in T) if (T[k] > T[id]) n++;
  return n;
}
// you used a move in this way, and it mattered. n: 1 for a use. In a fight it is only counted: what you did most is what grows, when the fight is
// over (leanRest). Outside one (from behind, in talk, out in space) and for a weapon it leans at once, a fight and a place give only so much
function lean(id, n = 1) {
  if (!LEANS[id] || !growReal()) return;
  if (GROW.place0 !== PLACE) ((GROW.place0 = PLACE), (GROW.here = {}));
  const L = LEANS[id], T = GROW.tally, ship = L.move === "ship" ? 2 : 1; // prettier-ignore
  if (!L.arm && ship < 2 && growFighting()) {
    T[id] = (T[id] || 0) + n / (GROW.usual[id] || 1);
    if (T[id] > 0.5 && growRank(id) < 2) growSpark();
    return;
  }
  const H = (GROW.here[id] ||= [0, 0]);
  n = Math.min(n * ship, GROW.fight * ship - H[0], GROW.place * ship - H[1]); // (there are few fights out there: each counts twice)
  if (n <= 0) return;
  H[0] += n;
  H[1] += n;
  leanBy(id, n);
  if (!L.arm) growSpark();
}
// the fight is over: what you did most in it grows, and the next one counts again
function leanRest() {
  const T = GROW.tally,
    done = id => leanOf(id) >= GROW.full,
    L = Object.keys(T).sort((a, b) => done(a) - done(b) || T[b] - T[a]); // (what is grown makes room for your next habit) // prettier-ignore
  GROW.tally = {};
  L.forEach((id, i) => {
    const H = (GROW.here[id] ||= [0, 0]), n = Math.min(GROW.give[i] ?? GROW.rest, T[id] * 2, GROW.inPlace - H[1]); // prettier-ignore
    if (n <= 0) return;
    H[1] += n;
    leanBy(id, n, true);
  });
  for (const id in GROW.here) GROW.here[id][0] = 0;
  if (L.length) growSaid(L[0]);
}
// so much further that way, whatever was before (a deed, a relic, a dare). A way that has to be earned in a fight comes no nearer than nearly, outside one
function leanBy(id, n, fought = growFighting()) {
  if (!LEANS[id] || !growReal()) return;
  const most = LEANS[id].fought && !fought ? Math.max(leanOf(id), GROW.at[0] - 1) : GROW.most;
  SKILLED.lean[id] = +Math.min(most, leanOf(id) + n).toFixed(2);
  skillsKeep();
}
// you dared something for the first time
function dare(id) {
  if (SKILLED.dares[id] || !growReal()) return;
  SKILLED.dares[id] = true;
  skillsKeep();
  leanBy(DARES[id][0], 2);
}
// the n ways you lean to most and have not got all of yet, the nearest first (not what has to be earned in a fight)
function leanTop(n) {
  const out = [];
  for (const id in LEANS) {
    if (LEANS[id].arm) continue;
    const L = LEANS[id], k = !SKILLED.got[L.first.id] ? L.first : L.then && !SKILLED.got[L.then.id] ? L.then : null; // prettier-ignore
    if (!k || L.move === "ship" || (L.fought && !SKILLED.got[L.first.id])) continue;
    const v = skillNear(k.id) + leanOf(id) * 0.01;
    if (v < 1) out.push([v, id]);
  }
  return out
    .sort((a, b) => b[0] - a[0])
    .slice(0, n)
    .map(r => r[1]);
}
// ---- changing ----
// the moves it belongs to, in words: "dodge", or "dodge and grab"
const skillMoves = k =>
  k.arm
    ? (HANDS_ON[k.arm] || KINDS_ON[k.arm]).name
    : [...new Set((k.of || [k.way + "."]).map(w => WAYS[w.split(".")[0]].name.toLowerCase()))].join(" and ");
// what is about to change, nearest first: ids of those more than half way
const growSoon = () =>
  Object.keys(SKILL_AT)
    .filter(id => ["soon", "leans"].includes(skillState(id)) && skillNear(id) > 0.55)
    .sort((a, b) => skillNear(b) - skillNear(a));
// the change that is ready to come, if there is one: the one you leaned to furthest
function growNext() {
  let best = null, bn = 0; // prettier-ignore
  for (const id in SKILL_AT) {
    if (SKILLED.got[id] || skillNear(id) < 1 || skillState(id) !== "soon") continue;
    const k = SKILL_AT[id], n = k.tier === 4 ? 99 : k.tier === 3 ? leanOf(k.of[0]) + leanOf(k.of[1]) : leanOf(k.lean); // prettier-ignore
    if (n > bn) ((bn = n), (best = id));
  }
  return best;
}
// it is yours. free: a teacher showed you, or your past. Says "stage" when you are somebody else now
function skillLearn(id, free) {
  const k = SKILL_AT[id], was = skillStage(); // prettier-ignore
  if (!k || SKILLED.got[id]) return false;
  for (let q = k; q.on; q = SKILL_AT[q.on]) SKILLED.got[q.on] = true;
  delete SKILLED.off[id];
  SKILLED.got[id] = true;
  if (free) SKILLED.free[id] = true;
  if (k.lean) SKILLED.lean[k.lean] = Math.max(leanOf(k.lean), leanTo(k));
  if (k.tier === 4 && !SKILLED.great) SKILLED.great = id;
  FIGHT.most = stageNow().most;
  skillsKeep();
  sfx(k.tier === 4 ? "learned4" : "learned", null, 1);
  return skillStage() > was ? "stage" : true;
}
// you don't want it: the move is as it was, what grew from it goes too, and it has to begin all over (from below nothing: it was no accident)
function skillDrop(id) {
  const k = SKILL_AT[id];
  if (!SKILLED.got[id]) return false;
  const gone = [id];
  for (const g of gone) for (const q of WAYS[k.way].skills) if (q.on === g) gone.push(q.id);
  if (k.tier === 3) SKILLED.off[id] = true;
  if (k.lean) SKILLED.lean[k.lean] = k.tier === 1 ? -GROW.at[0] : k.from || 0;
  for (const g of gone) (delete SKILLED.got[g], delete SKILLED.free[g]);
  const G = WAYS[k.way].great && WAYS[k.way].great.id;
  if (G && k.tier === 1 && moveHas(k.way).length < 2) delete SKILLED.got[G];
  if (!SKILLED.got[SKILLED.great]) SKILLED.great = Object.keys(SKILLED.got).find(g => SKILL_AT[g].tier === 4) || "";
  FIGHT.most = stageNow().most;
  FIGHT.breath = Math.min(FIGHT.breath, FIGHT.most);
  skillsKeep();
  sfx("unlearned", null, 1);
  return true;
}
// nobody after you, nobody talking, nothing playing: only then something may change
const growQuiet = () =>
  PLAYING &&
  !HUD.menu &&
  !TALK.on &&
  !BODY.pose &&
  !FIGHT.down &&
  !GRAB.f &&
  !(typeof TRADE !== "undefined" && TRADE.on) &&
  !(typeof LAW !== "undefined" && LAW.mode) &&
  !(HELM.on && HELM.raid && !HELM.won) &&
  !FOES.list.some(f => f.awake && !f.dead && !f.off);
// once a frame, everywhere
function growTick(dt) {
  if (GROW.card) return growCard(dt);
  if (!growReal() || !growQuiet()) return void (GROW.wait = Math.max(GROW.wait, 2.5));
  if ((GROW.wait -= dt) > 0) return;
  GROW.wait = 1;
  // (one for each quiet moment: the next waits for another place, another fight, or four minutes)
  const H = GROW.had;
  if (H && H.place === PLACE && H.fights === GROW.fights && time - H.at < 240) return;
  const id = growNext();
  if (!id) return;
  GROW.had = { place: PLACE, fights: GROW.fights, at: time };
  GROW.again = id;
  const stage = skillLearn(id);
  growShow(id, stage === "stage");
}
// the card: what changed, and what it does now. It stops nothing
function growShow(id, stage, why, words) {
  const k = SKILL_AT[id], G = GROW, key = skillKey(k), was = stage ? `<u>They would call you ${stageNow().name.toLowerCase()} now</u>` : ""; // prettier-ignore
  G.el ||= Object.assign(document.createElement("div"), { id: "grew" });
  if (!G.el.parentNode) $("hud").append(G.el);
  why ||=
    k.tier === 4
      ? "Nobody else can do this"
      : k.tier === 3
        ? "Two habits have become one"
        : k.tier === 2
          ? "It goes on changing"
          : "Something in you has changed";
  const see = { keys: "K: look at it, or let it go", pad: padSay("{VIEW}: look at it, or let it go"), touch: "Pause, Skills: look at it, or let it go" }[PLAYWITH.now]; // prettier-ignore
  G.el.innerHTML = `<i>${why}${words ? "" : ": " + skillMoves(k)}</i><b>${k.name}</b><p>${words || k.say}</p>${key ? `<s>${key}</s>` : ""}${was}${SKILLED.told < 3 ? `<em>${see}</em>` : ""}`;
  SKILLED.told = Math.min(3, SKILLED.told + 1);
  skillsKeep();
  G.card = { id, t: 0, len: 9 };
  G.last = G.fresh = id;
  GREAT.pulse = 1;
}
function growCard(dt) {
  const C = GROW.card;
  // (cut short by talk or a menu before you can have read it: it comes again after)
  if ((HUD.menu || TALK.on) && C.t < 4) return ((C.t = 0), GROW.el.classList.remove("on"));
  C.t += dt;
  if (!FIGHT.down && C.t < C.len && !HUD.menu && !TALK.on) return GROW.el.classList.toggle("on", C.t > 0.05);
  GROW.el.classList.remove("on");
  if (C.t > C.len + 0.6 || HUD.menu || TALK.on) ((GROW.card = null), (GROW.wait = 25));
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
  slide: { keys: "Shift + C", pad: "{B} while you run", touch: "Crouch while you run" },
  low: { keys: "Hold C", pad: "{B}", touch: "Crouch" },
  lowrun: { keys: "Crouch, then Shift", pad: "{B}, then click the left stick", touch: "Crouch, then push far" },
  run: { keys: "Shift", pad: "Click the left stick", touch: "Push far" },
  dodge: { keys: "Q", pad: "{LB}", touch: "Dodge" },
  use: { keys: "E", pad: "{X}", touch: "Grab" },
  trick: { keys: "Right mouse button", pad: "{LT}", touch: "Trick" },
};
const skillKey = k => (K => (K ? padSay(K[PLAYWITH.now] || K.keys) : ""))(KEYSAY[k.key || k.id]);
