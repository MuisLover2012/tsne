// ===== cutscenes: short scripted scenes played in the deck, written as plain text (how to write one: CUTSCENES.md) =====
// A scene is a script of timed lines (cues): where people stand and walk, how they pose, what they say, where the camera
// is, fades, letterbox bars, title cards and sounds. The world holds still while one plays, the HUD goes, and any key
// twice (or A / B / Menu twice on a pad) skips it.
// Everything on screen is worked out from the scene's clock alone (actorAt, camAt, overlays), so any moment can be drawn
// on its own: that is what tools/cutscene.js uses to draw contact sheets and check a scene without playing it.
// Scenes are data: addScene(text) in js/18n-scenes.js. playScene(name) plays one; index.html#cut=name starts on it.
const SCENES = {};
const CUT = { on: false, sc: null, t: 0, skipT: 0, opts: null, prevBar: 0 };
// how fast people move in a scene (cells a second), and how far the walk cycle turns per cell (as in 13c)
const CUT_SPEED = { walk: 0.9, run: 2.5, sneak: 0.55, fly: 6 };
// poses an actor can hold: the standing ones every person has, and the gestures in ARM_POSES (03-voxels)
const CUT_POSES = ["idle", "aim", "crouch", "crouchAim", "half", "halfAim", "jump", "slide"],
  CUT_LEGS = [...CUT_POSES, "sit", "perch", "floor", "floorhalf", "floorup"]; // what the legs can do under an arm pose (LEGS+ARMS: perch+slump)
const COMPASS = { E: 0, SE: 45, S: 90, SW: 135, W: 180, NW: 225, N: 270, NE: 315 };

// add a scene from its script text; it is checked when it is first played
function addScene(src) {
  const m = src.match(/^\s*scene\s+([\w-]+)/m);
  if (!m) throw new Error("a scene needs a 'scene NAME' line");
  SCENES[m[1]] = { name: m[1], src };
  return m[1];
}

// ---- reading the script ----
// split a line into words, keeping "quoted text" whole and commas apart; # starts a comment
function cutWords(line) {
  const out = [];
  for (const m of line.matchAll(/"([^"]*)"|,|[^\s,"]+/g)) {
    if (m[1] === undefined && m[0][0] === "#") break;
    out.push(m[1] !== undefined ? { q: m[1] } : m[0]);
  }
  return out;
}
// the script as header (cast, marks, what to hide) and cues with their times worked out
function parseScene(src) {
  const sc = { name: "", title: "", cast: {}, order: [], marks: {}, hide: {}, cues: [] };
  let prev = { t0: 0, t1: 0 };
  src.split("\n").forEach((raw, li) => {
    const w = cutWords(raw),
      ln = li + 1;
    if (!w.length) return;
    const bad = msg => {
      throw new Error(`scene ${sc.name || "?"} line ${ln}: ${msg}\n    ${raw.trim()}`);
    };
    const k = w[0];
    if (k === "scene") {
      sc.name = w[1];
      sc.title = (w[2] && w[2].q) || w[1];
      return;
    }
    if (k === "cast") {
      if (w[2] !== "=") bad('write it as: cast NAME = WHO [at PLACE] [face DIR] [name "Shown name"]');
      const ship = w[3] === "ship" || w[3] === "prop" || w[3] === "item", // a ship (18p), a thing from PROP_M or a thing to hold (18r): its kind follows
        a = { id: w[1], src: w[3], ln, opts: optsOf(w.slice(ship ? 5 : 4), bad) };
      if (ship) a.opts.kind = w[4];
      if (typeof a.src === "object") bad("WHO is you, guard, heavy, a person's id (pell, quay, dace) or look");
      if (a.src === "look") {
        try {
          a.wear = JSON.parse(w[4].q.replace(/'/g, '"'));
        } catch (e) {
          bad("look takes its wear as JSON in quotes, with single quotes inside: look \"{'suit':7}\"");
        }
      }
      sc.cast[a.id] = a;
      sc.order.push(a.id);
      return;
    }
    if (k === "mark") {
      if (isNaN(+w[2]) || isNaN(+w[3])) bad("write it as: mark NAME X Y");
      sc.marks[w[1]] = { x: +w[2], y: +w[3], ...(isNaN(+w[4]) || w[4] === undefined ? {} : { z: +w[4] }) }; // a height too, in space
      return;
    }
    if (k === "place") {
      sc.space = w[1] === "space"; // out in space (18p): drawn like the spacewalk, with ships
      return;
    }
    if (k === "level") {
      sc.level = w[1]; // played on another deck (content/levels): it is built before the scene starts
      return;
    }
    if (k === "fleet" || k === "concord") {
      sc[k] = optsOf(w.slice(1), bad); // the fleet round a scene in space, the Concord far off (18r)
      return;
    }
    if (k === "grade") {
      // the cold grade while it plays: grade cold K (0..1; 01-core GRADE); grade warm K: lit things take the room's warm
      // lamplight (18r washLight), the shadows and what the window shows stay cold
      if (w[1] === "warm") sc.warm = +w[2] || 1;
      else sc.grade = +w[2] || 1;
      return;
    }
    if (k === "then") {
      sc.then = w[1]; // the scene that plays straight after this one (a sequence of scenes, one story)
      return;
    }
    if (k === "music") {
      // music TUNE at X Y [vol V] [muffled]: a band playing a tune (18o TUNES) from there; in a life scene it loops, quiet (vol), or dull as if through a wall (muffled)
      const o = optsOf(w.slice(2), bad);
      if (!o.at || o.at.x === undefined) bad("write it as: music TUNE at X Y");
      if (!TUNES[w[1]]) bad(`no tune '${w[1]}' (tunes: ${Object.keys(TUNES).join(", ")})`);
      sc.music = { tune: w[1], x: o.at.x, y: o.at.y, vol: o.vol ?? 1, muffled: !!o.muffled };
      return;
    }
    if (k === "ambience") {
      sc.ambience = w[1]; // deck, market or none (18o)
      return;
    }
    if (k === "hide") {
      for (const h of w.slice(1)) h !== "," && (sc.hide[h] = true);
      return;
    }
    // a cue: an optional time (12.5 at that second, +1 a second after the line above starts, > when it ends, >0.5
    // half a second after), then what happens. A line with no time starts with the line above
    let i = 0,
      t0 = prev.t0;
    if (typeof k === "string" && /^([\d.]+|\+[\d.]+|>[\d.]*)$/.test(k)) {
      t0 = k[0] === "+" ? prev.t0 + +k.slice(1) : k[0] === ">" ? prev.t1 + (+k.slice(1) || 0) : +k;
      i = 1;
    }
    const c = { ln, t0, tk: i ? k : null, words: w.slice(i), raw: raw.trim(), bad };
    if (!c.words.length) bad("a time with nothing after it");
    sc.cues.push(c);
    prev = c;
    c.t1 = t0; // filled in for real when compiled; a rough end for now so ">" chains work while reading
    c.t1 = t0 + roughDur(c);
  });
  if (!sc.name) throw new Error("a scene needs a 'scene NAME' line");
  return sc;
}
// options after a command: "over 2", "for 3", "h .7", "left", ... as { over: 2, h: 0.7, left: true }
function optsOf(w, bad) {
  const o = {};
  const NUM = [
    "over",
    "for",
    "speed",
    "h",
    "zoom",
    "dist",
    "radius",
    "turn",
    "push",
    "vol",
    "shake",
    "up",
    "size",
    "rate",
    "tumble",
    "power",
    "every",
    "bob",
    "resist",
  ];
  for (let i = 0; i < w.length; i++) {
    const k = w[i];
    if (typeof k === "object")
      o.text === undefined ? (o.text = k.q) : (o.sub = k.q); // the first quoted text, then a second
    else if (NUM.includes(k)) {
      if (isNaN(+w[i + 1])) bad(`'${k}' needs a number after it`);
      o[k] = +w[++i];
    } else if (k === "name") o.name = w[++i].q;
    else if (k === "ease" || k === "pose" || k === "voice" || k === "hold") o[k] = w[++i];
    else if (k === "at" || k === "look" || k === "face" || k === "from" || k === "to") {
      const r = posWords(w, i + 1, k === "face" ? "face" : k === "from");
      if (!r) bad(`'${k}' needs a place: X Y, a mark, a market spot or someone in the cast`);
      o[k] = r.p;
      i = r.i - 1;
    } else if (k !== ",") o[k] = true;
  }
  return o;
}
// read a place starting at word i: two numbers, or a name (a mark, a market spot, someone in the cast); for a facing
// also a compass point (N, SE, ...) or degrees (0 east, 90 south), one number, where two are a spot to face. Several places joined by commas make a path
function posWords(w, i, dir) {
  const one = j => {
    const a = w[j],
      b = w[j + 1];
    if (typeof a !== "string") return null;
    if (dir && COMPASS[a] !== undefined) return { p: { deg: COMPASS[a] }, i: j + 1 };
    const c = w[j + 2];
    if (!isNaN(+a) && typeof b === "string" && !isNaN(+b) && !dir)
      return typeof c === "string" && c !== "" && !isNaN(+c)
        ? { p: { x: +a, y: +b, z: +c }, i: j + 3 }
        : { p: { x: +a, y: +b }, i: j + 2 };
    if (dir === "face" && !isNaN(+a) && typeof b === "string" && b !== "" && !isNaN(+b)) return { p: { x: +a, y: +b }, i: j + 2 }; // a spot to look at
    if (dir && !isNaN(+a)) return { p: { deg: +a }, i: j + 1 };
    if (/^[A-Za-z][\w-]*$/.test(a)) return { p: { name: a }, i: j + 1 };
    return null;
  };
  let r = one(i);
  if (!r) return null;
  const path = [r.p];
  while (w[r.i] === ",") {
    const n = one(r.i + 1);
    if (!n) break;
    path.push(n.p);
    r = n;
  }
  return { p: path.length > 1 ? { path } : path[0], i: r.i };
}
// a cue's length before places are known (walks are measured when compiled)
function roughDur(c) {
  const w = c.words,
    num = k => {
      const i = w.indexOf(k);
      return i > 0 && !isNaN(+w[i + 1]) ? +w[i + 1] : undefined;
    },
    k = w[0],
    q = w.find(x => typeof x === "object");
  if (k === "say") return num("for") ?? sayDur(q ? q.q : "");
  if (k === "fade" || k === "bars") return num("for") ?? (isNaN(+w[2]) ? (k === "fade" ? 1 : 0.6) : +w[2]);
  if (k === "title") return num("for") ?? 3;
  if (k === "wait") return +w[1] || 0;
  return num("over") ?? num("for") ?? 0;
}
// how long a line of speech stays up: about three words a second, never under 1.6 s
const sayDur = s => Math.max(1.6, 0.9 + s.split(/\s+/).length * 0.32);

// ---- compiling: places resolved, walks measured, everything sorted onto tracks ----
// def: a script of its own ({ src }) instead of one in SCENES: the life scenes (18v) compile theirs this way
function compileScene(name, def = SCENES[name]) {
  if (!def) throw new Error("no scene called " + name + " (scenes: " + Object.keys(SCENES).join(", ") + ")");
  const sc = parseScene(def.src);
  if (sc.level) cutDeck(sc.level);
  sc.actors = {};
  sc.cam = [];
  sc.says = [];
  sc.fades = [];
  sc.bars = [];
  sc.titles = [];
  sc.fire = [];
  sc.focus = []; // life scenes: spans that draw your eye (18v-focus)
  sc.shakes = [];
  sc.fight = [];
  sc.end = null;
  stageInit(sc);
  if (def.life && !sc.cast.you) Object.assign(sc.marks, YOU_MARKS); // in the live game "you" is a place to look at (18v)
  for (const id of sc.order) sc.actors[id] = castActor(sc, sc.cast[id]);
  let prev = null;
  for (const c of sc.cues) {
    if (prev) c.t0 = cueStart(c, prev); // now the line above's real end is known (a walk's, measured)
    compileCue(sc, c);
    prev = c;
  }
  const last = Math.max(0, ...sc.cues.map(c => c.t1));
  sc.dur = sc.end ?? last + 0.5;
  for (const a of Object.values(sc.actors)) a.cues.sort((p, q) => p.t0 - q.t0);
  return sc;
}
// when a cue starts, from its time word and the line above (compiled): 12.5, +1.5, >, >0.3 or none
function cueStart(c, prev) {
  const k = c.tk;
  if (k === null) return prev.t0;
  if (k[0] === "+") return prev.t0 + +k.slice(1);
  if (k[0] === ">") return prev.t1 + (+k.slice(1) || 0);
  return +k;
}
// one person in the scene: who they look like, where they start, and their poses
function castActor(sc, c) {
  const o = c.opts,
    bad = m => {
      throw new Error(`scene ${sc.name} line ${c.ln}: ${m}`);
    };
  let look, set, x, y, fa, name, person;
  if (c.src === "you") {
    look = { ...myLook(), belt: 15, cy: {}, ...(o.armed ? { gun: 1 } : {}) };
    set = o.armed ? PVOX.armed : PVOX.plain;
    x = P.x;
    y = P.y;
    fa = P.a;
    name = "You";
  } else if (c.src === "guard" || c.src === "heavy") {
    look = c.src === "guard" ? EO : { ...EO, suit: 15, dark: 0, acc: 3, belt: 14, helmet: 14, visor: 19, pack: 15, build: 2 };
    set = c.src === "guard" ? EV : EVH;
    name = "Guard";
  } else if (c.src === "ship") {
    // a ship (18p): its model by name, e.g. cast runner = ship runner at 10 -20 6
    look = SHIPS[c.opts.kind || ""] || null;
    if (!look) bad(`ship needs a kind: cast ${c.id} = ship KIND (kinds: ${Object.keys(SHIPS).join(", ")})`);
    name = look.name;
  } else if (c.src === "prop") {
    // a thing: a model from PROP_M (04-surfaces), e.g. cast pkg = prop package at 4.4 3.5 0.47; someone can carry it
    look = PROP_M[c.opts.kind || ""] || null;
    if (!look) bad(`prop needs a kind from PROP_M: cast ${c.id} = prop KIND (e.g. package, crate, chest)`);
    name = c.id;
  } else if (c.src === "item") {
    // a thing someone can hold, drop and pick up (18r STAGE_ITEMS)
    look = STAGE_ITEMS[c.opts.kind || ""] || null;
    if (!look) bad(`item needs a kind: cast ${c.id} = item KIND (kinds: ${Object.keys(STAGE_ITEMS).join(", ")})`);
    name = c.opts.kind;
  } else if (c.src === "look") {
    look = { ...LOOK, belt: 15, cy: {}, ...c.wear, ...(o.armed ? { gun: 1 } : {}) };
    set = null;
    name = c.id;
  } else {
    const d = (LEVEL.people || []).find(p => p.id === c.src);
    if (!d) bad(`'${c.src}' is not you, guard, heavy, look or a person (${(LEVEL.people || []).map(p => p.id).join(", ")})`);
    look = { ...LOOK, belt: 15, cy: {}, ...d.wear };
    set = PEOPLE_VOX[d.id] || (PEOPLE_VOX[d.id] = peopleSet(d.wear));
    person = d.id;
    const live = PEOPLE.find(p => p.id === d.id),
      s0 = LEVEL.market[d.tasks[0].at];
    x = live ? live.x : s0.x;
    y = live ? live.y : s0.y;
    fa = live ? live.fa : s0.fa;
    name = d.name;
  }
  const voice = o.voice || VOICE_OF[person || c.src] || "mid";
  if (!VOICES[voice]) bad(`no voice '${voice}' (voices: ${Object.keys(VOICES).join(" ")})`);
  const a = {
    id: c.id,
    look,
    set,
    poses: {},
    person,
    voice,
    name: o.name || name,
    cues: [],
    init: null,
    ship: c.src === "ship",
    prop: c.src === "prop",
    item: c.src === "item",
  };
  if (o.at) {
    const p = placeOf(sc, o.at, 0, bad);
    x = p.x;
    y = p.y;
    fa = p.fa ?? fa;
  }
  if (x === undefined) bad(`say where ${c.id} starts: cast ${c.id} = ${c.src} at X Y`);
  if (o.face) fa = dirOf(sc, o.face, { x, y }, 0, bad);
  a.init = { x, y, fa: fa || 0, pose: o.pose || "idle", vis: !o.hidden, ph: 0, mv: false, mode: null, ck: 0, talk: 0 };
  if (!(a.ship || a.prop || a.item) && a.look.size) a.init.size = a.look.size; // a child (03 voxPerson)
  if (a.ship || a.prop || a.item) a.init.z = (o.at && placeOf(sc, o.at, 0, bad).z) || 0;
  else if (o.up) a.init.up = o.up; // standing up on something (a stage): raised this far
  if (o.torch) a.init.torch = "on"; // a torch on the gun (18r)
  return a;
}
// where a place is at time t: { x, y } plus a facing for market spots
function placeOf(sc, p, t, bad) {
  if (p.x !== undefined) return p;
  if (p.path) bad("one place here, not a path");
  const n = p.name;
  if (sc.marks[n]) return sc.marks[n];
  if (sc.actors && sc.actors[n]) return actorAt(sc, n, t);
  if (LEVEL.market[n] && LEVEL.market[n].x !== undefined) return LEVEL.market[n];
  bad(
    `'${n}' is not a mark, a market spot (${Object.keys(LEVEL.market || {})
      .filter(k => LEVEL.market[k].x !== undefined)
      .join(", ")}) or in the cast`,
  );
}
// a facing in radians: a compass point, degrees, or toward a place
function dirOf(sc, d, from, t, bad) {
  if (d.deg !== undefined) return (d.deg * PI) / 180;
  const p = placeOf(sc, d, t, bad);
  return Math.atan2(p.y - from.y, p.x - from.x);
}
// put one cue on its track
function compileCue(sc, c) {
  const w = c.words,
    k = w[0],
    bad = c.bad;
  if (k === "cam") return camCue(sc, c);
  if (k === "say") {
    const a = sc.actors[w[1]];
    if (!a) bad(`'${w[1]}' is not in the cast`);
    const o = optsOf(w.slice(2), bad);
    if (o.text === undefined) bad('say needs the words in quotes: say pell "Hello."');
    c.t1 = c.t0 + (o.for ?? sayDur(o.text));
    // off: heard, not seen (a radio); now: it cuts in on the caption before it (18v); to: who they say it to (they look at them, 18t)
    return sc.says.push({ t0: c.t0, t1: c.t1, who: w[1], text: o.text, ln: c.ln, off: !!o.off, now: !!o.now, to: o.to });
  }
  if (k === "fade" || k === "bars") {
    const on = k === "fade" ? w[1] === "out" : w[1] === "on";
    if (!["in", "out", "on", "off"].includes(w[1])) bad(k === "fade" ? "fade in or fade out" : "bars on or bars off");
    const o = optsOf(w.slice(2), bad),
      d = o.for ?? (isNaN(+w[2]) ? (k === "fade" ? 1 : 0.6) : +w[2]);
    c.t1 = c.t0 + d;
    return (k === "fade" ? sc.fades : sc.bars).push({ t0: c.t0, d, to: on ? 1 : 0, white: !!o.white });
  }
  if (k === "title") {
    const o = optsOf(w.slice(1), bad);
    c.t1 = c.t0 + (o.for ?? 3);
    return sc.titles.push({ t0: c.t0, t1: c.t1, text: o.text || "", sub: o.sub || "" });
  }
  if (k === "sfx") {
    if (!SFX[w[1]] && !SND[w[1]]) bad(`no sound '${w[1]}' (sounds: ${[...Object.keys(SFX), ...Object.keys(SND)].join(" ")})`);
    const o = optsOf(w.slice(2), bad);
    return sc.fire.push({ t: c.t0, sfx: w[1], vol: o.vol ?? 1, at: o.at && [o.at.x, o.at.y] }); // at X Y: a life scene plays it from there
  }
  if (k === "emit") return sc.fire.push({ t: c.t0, emit: w[1] });
  if (k === "focus") return focusCue(sc, c); // a life scene draws your eye (18v-focus); a cutscene has its own camera
  if (k === "wait") return void (c.t1 = c.t0 + (+w[1] || 0));
  if (k === "end") return void (sc.end = c.t0);
  if (STAGE_CUES.includes(k)) return stageCue(sc, c); // what happens to the deck: hits, lights, sparks, breaches, doors (18r)
  const a = sc.actors[k];
  if (!a) bad(`'${k}' is not a command (cam, say, fade, bars, title, sfx, emit, wait, end) or in the cast`);
  actorCue(sc, a, c);
}
// a cue for one person: at, walk / run / sneak to, face, pose, hide, show
function actorCue(sc, a, c) {
  const w = c.words,
    v = w[1],
    bad = c.bad,
    t0 = c.t0,
    o = ACT_VERBS.includes(v) ? {} : optsOf(w.slice(2), bad), // (an acting cue reads its own: react shake, palm up)
    s = actorAt(sc, a.id, t0),
    cue = { t0, t1: t0, v, ln: c.ln };
  if (a.prop && !["at", "show", "hide", "with", "down", "slide"].includes(v))
    bad(`${a.id} is a thing: at, with SOMEONE (carried in their hands), down (let go where it is), slide to X Y Z, show, hide`);
  if (a.ship && SHIP_CUES.includes(v)) return shipCue(sc, a, c, o); // firing, blasts, going dead (18s)
  if (ACT_VERBS.includes(v))
    actCue(sc, a, c, cue); // looking, moods, reactions, touching, holding and handing over (18t)
  else if (v === "with") {
    if (!sc.actors[w[2]] || sc.actors[w[2]].prop || sc.actors[w[2]].ship) bad(`${a.id} with needs someone from the cast`);
    return void actWith(sc, a, w[2], t0); // in their hands (18t)
  } else if (v === "down") {
    if (!s.pl || !s.pl.now.by) bad(`${a.id} isn't being carried`);
    Object.assign(cue, { x: s.x, y: s.y, z: s.z, fa: s.fa, v: "at" });
    actLetGo(sc, a, t0);
  } else if (v === "slide") {
    if (!o.to || o.to.path) bad(`${a.id} slide to X Y Z [over D]`);
    const p = placeOf(sc, o.to, t0, bad);
    cue.pts = [
      { x: s.x, y: s.y, z: s.z },
      { x: p.x, y: p.y, z: p.z ?? s.z },
    ];
    cue.len = segLen(cue.pts[0], cue.pts[1]);
    cue.ease = o.ease || "out";
    cue.t1 = t0 + (o.over ?? 0.6);
  } else if (v === "nod" || v === "tilt") {
    // a nod (two dips of the head and shoulders) or a tilt of the head to one side, held, as a lean (drawCast)
    cue.t1 = t0 + (o.for ?? (v === "nod" ? 0.9 : 1.6));
    cue.side = o.right ? -1 : 1;
  } else if (v === "at") {
    const r = posWords(w, 2);
    if (!r) bad("at needs a place");
    const p = placeOf(sc, r.p, t0, bad),
      oo = optsOf(w.slice(r.i), bad);
    cue.x = p.x;
    cue.y = p.y;
    cue.z = p.z;
    cue.fa = oo.face ? dirOf(sc, oo.face, p, t0, bad) : (p.fa ?? s.fa);
  } else if (v === "walk" || v === "run" || v === "sneak" || v === "fly") {
    if (!o.to) bad(`${v} needs a place: ${a.id} ${v} to X Y${v === "fly" ? " Z" : ""}`);
    if ((v === "fly") !== !!a.ship) bad(a.ship ? `a ship flies: ${a.id} fly to X Y Z` : `only ships fly`);
    if (o.ease && !EASE[o.ease]) bad("ease is linear, in, out or inout");
    if (o.hold && !ARM_POSES[o.hold]) bad(`hold takes an arm pose (${Object.keys(ARM_POSES).join(" ")})`);
    cue.hold = o.hold; // arms held in a pose the whole way (carrying something)
    const pts = [{ x: s.x, y: s.y, z: s.z }];
    for (const q of o.to.path || [o.to]) {
      const p = placeOf(sc, q, t0, bad);
      pts.push({ x: p.x, y: p.y, z: a.ship ? (p.z ?? s.z) : undefined });
      if (q.name && sc.actors[q.name]) {
        // walking up to someone stops at talking distance
        const b = pts[pts.length - 2],
          L = Math.hypot(p.x - b.x, p.y - b.y) || 1,
          k = Math.max(0, (L - (o.dist ?? 0.75)) / L);
        pts[pts.length - 1] = { x: b.x + (p.x - b.x) * k, y: b.y + (p.y - b.y) * k };
      }
    }
    let L = 0;
    for (let i = 1; i < pts.length; i++) L += segLen(pts[i - 1], pts[i]);
    cue.pts = pts;
    cue.len = L;
    cue.mode = v;
    cue.ease = o.ease;
    cue.back = !!o.back; // stepping backward, still facing the way they faced (thrown back, backing away)
    cue.t1 = t0 + (o.over ?? L / (o.speed ?? CUT_SPEED[v]));
    const e = pts[pts.length - 1];
    cue.endFa = o.face ? dirOf(sc, o.face, e, cue.t1, bad) : null;
  } else if (v === "face" || v === "turn") {
    const r = posWords(w, 2, "face");
    if (!r) bad("face needs a direction: N, E, SE, degrees, or someone or somewhere to face");
    cue.d = r.p;
    cue.t1 = t0 + (optsOf(w.slice(r.i), bad).over ?? 0.35);
    cue.from = s.fa;
  } else if (v === "pose") {
    const [legs, arms] = w[2].split("+");
    if (arms ? !CUT_LEGS.includes(legs) || !ARM_POSES[arms] : !CUT_LEGS.includes(w[2]) && !ARM_POSES[w[2]])
      bad(`no pose '${w[2]}' (poses: ${[...CUT_LEGS, ...Object.keys(ARM_POSES)].join(" ")}, or LEGS+ARMS like perch+slump)`);
    cue.pose = w[2];
    cue.t1 = t0 + (optsOf(w.slice(3), bad).for || 0);
    cue.back = optsOf(w.slice(3), bad).for ? s.pose : null;
  } else if (v === "loop") {
    // loop POSE POSE [...] [every S] [bob B]: round and round the poses, a step every S seconds (playing an
    // instrument, a glass lifted now and then), the head bobbing B to the beat; any pose or walk ends it
    const poses = [];
    for (let i = 2; typeof w[i] === "string" && w[i] !== "every" && w[i] !== "bob"; i++) {
      const [legs, arms] = w[i].split("+");
      if (arms ? !CUT_LEGS.includes(legs) || !ARM_POSES[arms] : !ARM_POSES[w[i]]) bad(`no pose '${w[i]}' to loop`);
      const seat = (s.pose || "").match(/^(sit|perch)\b/);
      poses.push(!arms && seat && legs !== seat[1] ? seat[1] + "+" + legs : w[i]); // arms alone keep a seated body in its seat
    }
    if (poses.length < 2) bad("loop needs two poses or more: loop POSE POSE [every S] [bob B]");
    const oo = optsOf(w.slice(2 + poses.length), bad);
    cue.loop = { poses, every: oo.every ?? 0.6, bob: oo.bob || 0, from: s.pose, t0 };
  } else if (v === "hide" || v === "show") cue.vis = v === "show";
  else if (STAGE_VERBS.includes(v))
    stageActorCue(sc, a, c, cue); // knocked out, carrying, holding, torches (18r)
  else
    bad(
      `${a.id} can: at, walk, run, sneak, fly, ${SHIP_CUES.join(", ")} (ships), face, pose, loop, nod, tilt, hide, show, ${STAGE_VERBS.join(", ")}, ${ACT_VERBS.join(", ")}`,
    );
  c.t1 = cue.t1;
  if (cue.act === null) return; // a cue that only made others (give, take, put: 18t)
  a.cues.push(cue);
  a.cues.sort((p, q) => p.t0 - q.t0);
}
// the length of one stretch of a path (in 3D for ships)
const segLen = (p, q) => Math.hypot(q.x - p.x, q.y - p.y, (q.z ?? 0) - (p.z ?? 0));
// a person at time t: place, facing, pose, walk phase, whether they're talking
function actorAt(sc, id, t) {
  const a = sc.actors[id],
    s = { ...a.init };
  for (const c of a.cues) {
    if (c.t0 > t) break;
    const k = c.t1 > c.t0 ? clamp((t - c.t0) / (c.t1 - c.t0), 0, 1) : 1;
    // a thing's own cues (put somewhere, slid, dropped) take it out of whoever's hands it was in (18t)
    if (s.pl && !c.act && (c.v === "at" || c.pts || c.stage === "fall"))
      s.pl = { now: { free: true, t0: c.t0, d: 0 }, was: s.pl.now };
    if (s.body && (c.v === "at" || c.pts)) s.body = null; // on their own feet again (18tb)
    if (c.act !== undefined) actState(s, c, t);
    else if (c.stage) stageState(sc, s, c, t, k);
    else if (c.v === "at") {
      s.x = c.x;
      s.y = c.y;
      if (c.z !== undefined) s.z = c.z;
      s.fa = c.fa;
    } else if (c.side) {
      // nod: two dips, the second smaller; tilt: eases over, holds, eases back
      if (c.v === "nod") s.nod = 0.075 * Math.sin(k * Math.PI * 2) ** 2 * (1 - k * 0.45);
      else s.tilt = 0.07 * c.side * Math.min(1, (k * (c.t1 - c.t0)) / 0.35, ((1 - k) * (c.t1 - c.t0)) / 0.35);
    } else if (c.pts && (a.prop || (c.v === "slide" && !a.ship))) {
      // (slid: a thing along a table, or someone on their seat: in the pose they are in, not a step taken)
      const ke = EASE[c.ease](k);
      s.x = c.pts[0].x + (c.pts[1].x - c.pts[0].x) * ke;
      s.y = c.pts[0].y + (c.pts[1].y - c.pts[0].y) * ke;
      if (c.pts[0].z !== undefined) s.z = c.pts[0].z + (c.pts[1].z - c.pts[0].z) * ke;
    } else if (c.pts) {
      // along the path at an even pace (or eased, for ships), facing where they go; the walk cycle turns with the
      // distance covered
      const fa0 = s.fa,
        lag = sc.life && !a.ship ? walkTurn(c, fa0).lag : 0, // a life walk turns first (18t): its steps start a beat later
        kw = lag ? clamp((t - c.t0 - lag) / (c.t1 - c.t0 - lag), 0, 1) : k,
        ke = c.ease ? EASE[c.ease](kw) : kw;
      let d = c.len * ke,
        i = 1;
      for (; i < c.pts.length - 1; i++) {
        const L = segLen(c.pts[i - 1], c.pts[i]);
        if (d <= L) break;
        d -= L;
      }
      const p = c.pts[i - 1],
        q = c.pts[i],
        L = segLen(p, q) || 1,
        f = Math.min(d, L) / L;
      s.x = p.x + (q.x - p.x) * f;
      s.y = p.y + (q.y - p.y) * f;
      if (p.z !== undefined) {
        s.z = p.z + (q.z - p.z) * f;
        s.pitch = Math.atan2(q.z - p.z, Math.hypot(q.x - p.x, q.y - p.y));
      }
      if (Math.hypot(q.x - p.x, q.y - p.y) > 0.01) s.fa = Math.atan2(q.y - p.y, q.x - p.x) + (c.back ? PI : 0);
      // the step cycle by the ground covered (03d cueGait): a whole number of steps, feet together at both ends
      const G = cueGait(c, s.size || 1, cueLoad(a, c));
      s.gait = G;
      s.ph = G.rest + (c.len * ke * (c.back ? -1 : 1)) / G.len;
      s.settle = undefined;
      s.back = c.back;
      s.mv = k < 1;
      s.mode = c.mode;
      s.pose = c.hold || "idle";
      s.hold = c.hold;
      s.from = null;
      s.loop = null;
      if (!s.mv && c.endFa !== null) s.fa = c.endFa;
      if (!s.mv && !a.ship && G.kind !== "crouch") {
        // arrived: the feet are drawn together, a small step each
        const k2 = Math.floor((t - c.t1) / SETTLE);
        if (k2 === 0 || k2 === 1) s.settle = `gs:${G.kind}:${Math.round(walkFrame(s.ph) * GAIT_FRAMES)}:${k2}`;
      }
      s.tread = undefined;
      if (sc.life && !a.ship) {
        s.fa = walkFacing(c, fa0, i, Math.min(d, L), t);
        // turning into the walk before it sets off, or to the way they were told to face at its end: stepping round
        const T = walkTurn(c, fa0);
        if (t < c.t0 + T.lag) turnTread(s, angDiff(fa0, walkHeading(c, 1)), (t - c.t0) / T.tt);
        else if (!s.mv && c.endFa !== null) {
          const e = angDiff(walkHeading(c, c.pts.length - 1), c.endFa);
          turnTread(s, e, (t - c.t1) / (0.2 + (0.45 * Math.abs(e)) / PI));
        }
      }
    } else if (c.d) {
      const to = dirOf(sc, c.d, s, c.t0, () => {});
      s.fa = c.from + angDiff(c.from, to) * (k * k * (3 - 2 * k));
      if (!a.ship && !a.prop && !a.item) turnTread(s, angDiff(c.from, to), k);
    } else if (c.pose) {
      // a pose change eases over a moment (from: the pose before, pt: how long since it changed)
      const back = k >= 1 && c.back,
        was = s.pose;
      s.pose = back ? c.back : c.pose;
      s.from = back ? c.pose : was;
      s.pt = back ? t - c.t1 : t - c.t0;
      s.loop = null;
    } else if (c.loop) s.loop = c.loop;
    else if (c.vis !== undefined) s.vis = c.vis;
  }
  if (s.loop) {
    s.lt = t - s.loop.t0; // how long the loop has run, for shownPose
    if (s.loop.bob) s.nod = (s.nod || 0) + s.loop.bob * Math.sin((s.lt / s.loop.every) * PI) ** 2; // the head dips on each step
  }
  for (const q of sc.says)
    if (q.who === id && t >= q.t0 && t < q.t1) {
      s.talk = t - q.t0;
      s.left = q.t1 - t;
      s.seed = q.ln;
    }
  stageResolve(sc, id, s, t);
  if (s.pl) Object.assign(s, thingPose(sc, a, s, t)); // a thing in someone's hands, or set down by them (18t)
  if (a.hidden) s.vis = false; // taken out of the scene (18wf lifts someone who snaps into a person of the level)
  return s;
}

// ---- the camera: each cam line is a rig (a way to frame someone) that the camera holds or eases into ----
const EASE = {
  linear: k => k,
  in: k => k * k,
  out: k => 1 - (1 - k) * (1 - k),
  inout: k => k * k * (3 - 2 * k),
  stumble: k => 1 - (1 - k ** 1.6) ** 3, // thrown: a beat to get going, fast, then slowing to a stop
};
// read a camera cue: a shot, a move, a shake
function camCue(sc, c) {
  const w = c.words,
    bad = c.bad,
    rig = w[1];
  if (rig === "shake") {
    const o = optsOf(w.slice(2), bad),
      amt = isNaN(+w[2]) ? 1 : +w[2];
    c.t1 = c.t0 + (o.for ?? 0.5);
    return sc.shakes.push({ t0: c.t0, t1: c.t1, amt });
  }
  const RIGS = ["at", "close", "medium", "wide", "over", "two", "follow", "orbit", "pov"];
  if (!RIGS.includes(rig)) bad(`no camera '${rig}' (cameras: ${RIGS.join(" ")}, and shake)`);
  let i = 2,
    who = [];
  if (rig === "at") {
    const r = posWords(w, 2);
    if (!r) bad("cam at needs a place: cam at X Y look pell");
    who.push(r.p);
    i = r.i;
  } else
    for (let n = rig === "over" || rig === "two" ? 2 : 1; n > 0; n--) {
      if (!sc.actors[w[i]]) bad(`cam ${rig} needs ${rig === "over" || rig === "two" ? "two people" : "someone"} from the cast`);
      who.push(w[i++]);
    }
  const o = optsOf(w.slice(i), bad);
  if (o.ease && !EASE[o.ease]) bad("ease is linear, in, out or inout");
  const q = { t0: c.t0, rig, who, o, ln: c.ln, fa0: who[0] && sc.actors[who[0]] ? actorAt(sc, who[0], c.t0).fa : 0 };
  c.t1 = c.t0 + (o.over || 0);
  sc.cam.push(q);
  sc.cam.sort((p, r) => p.t0 - r.t0);
}
// eye height of someone (lower when they sit or crouch)
const headZ = s =>
  s.z !== undefined || s.hz !== undefined
    ? (s.hz ?? s.z)
    : (s.up || 0) +
      (NECK_Z +
        0.06 -
        (s.pose.startsWith("sit") || s.pose.startsWith("crouch") || s.mode === "sneak" ? 0.13 : 0) -
        (s.pose.startsWith("perch") ? PERCH_DROP * PS * VS : 0) -
        (s.pose.startsWith("floor") ? FLOOR_DROP * PS * VS : 0)) *
        (s.size || 1);
// the camera at time t: { x, y, h, a, sl (how far it looks up or down, as a slope), zm }
function camAt(sc, t) {
  let i = -1;
  for (let k = 0; k < sc.cam.length; k++) if (sc.cam[k].t0 <= t) i = k;
  let c = i < 0 ? { x: P.x, y: P.y, h: EYE, a: P.a, sl: 0, zm: 1 } : rigAt(sc, i, t);
  // shakes: a quick deterministic wobble that dies away
  for (const s of sc.shakes)
    if (t >= s.t0 && t < s.t1) {
      const k = (1 - (t - s.t0) / (s.t1 - s.t0)) * s.amt;
      c = {
        ...c,
        a: c.a + Math.sin(t * 53) * 0.012 * k,
        sl: c.sl + Math.sin(t * 41 + 1) * 0.02 * k,
        h: c.h + Math.sin(t * 67 + 2) * 0.006 * k,
      };
    }
  return c;
}
// rig i at time t, eased in from the rig before it over its "over" seconds
function rigAt(sc, i, t) {
  const q = sc.cam[i],
    o = q.o,
    me = rigPose(sc, q, t);
  if (!o.over || i === 0 || t >= q.t0 + o.over) return me;
  const was = rigAt(sc, i - 1, t),
    k = (EASE[o.ease] || EASE.inout)(clamp((t - q.t0) / o.over, 0, 1));
  return {
    x: was.x + (me.x - was.x) * k,
    y: was.y + (me.y - was.y) * k,
    h: was.h + (me.h - was.h) * k,
    a: was.a + angDiff(was.a, me.a) * k,
    sl: was.sl + (me.sl - was.sl) * k,
    zm: was.zm + (me.zm - was.zm) * k,
  };
}
// where one rig puts the camera at time t
function rigPose(sc, q, t) {
  const o = q.o,
    A = q.who[0] && sc.actors[q.who[0]] ? actorAt(sc, q.who[0], t) : null,
    B = q.who[1] ? actorAt(sc, q.who[1], t) : null,
    side = o.left ? -1 : 1,
    head = s => ({ x: s.x, y: s.y, z: headZ(s) });
  let x,
    y,
    h,
    look,
    zm = 1;
  const from = (s, ang, d) => [s.x + Math.cos(ang) * d, s.y + Math.sin(ang) * d];
  if (q.rig === "at") {
    const p = placeOf(sc, q.who[0], t, () => {});
    x = p.x;
    y = p.y;
    h = o.h ?? p.z ?? 0.62;
    if (o.look) {
      const L = placeOf(sc, o.look, t, () => {}),
        s = sc.actors[o.look.name] ? L : null;
      look = { x: L.x, y: L.y, z: s ? headZ(s) - (s.z !== undefined ? 0 : 0.05) : (L.z ?? 0.45) };
    } else {
      const a = o.face ? dirOf(sc, o.face, p, t, () => {}) : 0;
      look = { x: x + Math.cos(a) * 4, y: y + Math.sin(a) * 4, z: h };
    }
  } else if (q.rig === "close" || q.rig === "medium" || q.rig === "wide") {
    // in front of them (as they faced when the shot began), a little to one side
    const D = o.dist ?? { close: 0.95, medium: 1.6, wide: 3 }[q.rig],
      off = { close: 0.35, medium: 0.3, wide: 0.2 }[q.rig] * side;
    [x, y] = from(A, q.fa0 + off, D);
    h = o.h ?? headZ(A) + { close: -0.03, medium: -0.08, wide: 0.2 }[q.rig];
    look = { ...head(A), z: headZ(A) - { close: 0.03, medium: 0.12, wide: 0.3 }[q.rig] };
    zm = { close: 1.25, medium: 1.05, wide: 1 }[q.rig];
  } else if (q.rig === "over") {
    // just behind A's shoulder, looking at B's face
    const ux = B.x - A.x,
      uy = B.y - A.y,
      L = Math.hypot(ux, uy) || 1,
      nx = ux / L,
      ny = uy / L,
      D = o.dist ?? 0.55;
    x = A.x - nx * D - ny * 0.28 * side;
    y = A.y - ny * D + nx * 0.28 * side;
    h = o.h ?? headZ(A) + 0.02;
    look = { ...head(B), z: headZ(B) - 0.04 };
    zm = 1.15;
  } else if (q.rig === "two") {
    // side on to both, far enough back to frame them
    const mx = (A.x + B.x) / 2,
      my = (A.y + B.y) / 2,
      ang = Math.atan2(B.y - A.y, B.x - A.x) + (PI / 2) * side,
      D = o.dist ?? Math.max(1.5, Math.hypot(B.x - A.x, B.y - A.y) * 1.1 + 0.7);
    [x, y] = from({ x: mx, y: my }, ang, D);
    h = o.h ?? 0.6;
    look = { x: mx, y: my, z: 0.55 };
  } else if (q.rig === "follow") {
    const sh = A.z !== undefined; // a ship: further back and above
    [x, y] = from(A, A.fa + PI, o.dist ?? (sh ? 9 : 1.6));
    h = o.h ?? (sh ? A.z + (o.up ?? 2) : 0.85);
    look = { ...head(A), z: sh ? A.z : 0.55 };
  } else if (q.rig === "orbit") {
    const a0 = o.from ? dirOf(sc, o.from, A, q.t0, () => {}) : q.fa0;
    [x, y] = from(A, a0 + (((o.turn ?? 20) * PI) / 180) * (t - q.t0), o.radius ?? 1.8);
    h = o.h ?? (A.z !== undefined ? A.z + (o.up ?? 0) : 0.75); // round a ship: level with it (up N above)
    look = { ...head(A), z: headZ(A) - 0.15 };
  } else if (q.rig === "pov") {
    x = A.x;
    y = A.y;
    h = headZ(A) - 0.05;
    const L = o.look ? placeOf(sc, o.look, t, () => {}) : { x: A.x + Math.cos(A.fa) * 4, y: A.y + Math.sin(A.fa) * 4 },
      s = o.look && sc.actors[o.look.name] ? L : null;
    look = { x: L.x, y: L.y, z: s ? headZ(s) - 0.05 : h };
  }
  // push in: slide toward what it looks at
  if (o.push) {
    const dx = look.x - x,
      dy = look.y - y,
      L = Math.hypot(dx, dy) || 1,
      k = Math.min(o.push * (t - q.t0), Math.max(0, L - 0.5)) / L;
    x += dx * k;
    y += dy * k;
  }
  // hidden behind a closet's louvres (18r): the camera breathes with whoever hides there
  if (o.slats) h += Math.sin(t * 1.6) * 0.004;
  // never inside a wall or a prop (unless hidden in one; over a low prop, a stool, is clear): come in toward the subject
  for (let n = 0; n < 20 && !sc.space && (solid(x, y) || (!o.slats && propHit(x, y, h + 0.05))); n++) {
    x += (look.x - x) * 0.1;
    y += (look.y - y) * 0.1;
  }
  const d = Math.hypot(look.x - x, look.y - y) || 1;
  return { x, y, h, a: Math.atan2(look.y - y, look.x - x), sl: (look.z - h) / d, zm: o.zoom ?? zm, look };
}
// the camera hook for walkCamera (13-walkview): fill in this frame's camera from the scene
function cutCam(cam) {
  cutDoors(CUT.sc, CUT.t);
  cutStage(CUT.sc, CUT.t); // the room's light, sparks and smoke at this moment (18r)
  const c = camAt(CUT.sc, CUT.t);
  cam.x = c.x;
  cam.y = c.y;
  cam.a = c.a;
  cam.h = c.h;
  cam.zm = c.zm;
  cam.sl = c.sl;
  return 1;
}

// what weighs on someone through a walk cue c: what it has them hold, a body they carry between two, or a hand still on
// someone as they go (hauling them along)
function cueLoad(a, c) {
  if (c.hold) return c.hold;
  let held = null;
  for (const q of a.cues) {
    if (q.t0 > c.t0) continue;
    if (q.stage === "carry") held = q.down ? null : "lift";
    if (q.v === "touch" || q.v === "release") held = q.v === "touch" ? "drag" : null;
  }
  return held;
}
// someone standing turns by stepping round (about a step every half radian), not spinning on the spot: by (how far round
// they are turning), k of the way there
function turnTread(s, by, k) {
  s.tread = Math.abs(by) > 0.5 && k < 1 ? Math.abs(by) * smooth01(clamp(k, 0, 1)) : undefined;
}

// doors stand open while someone in the scene is near them (worked out from the clock, like everything else)
function cutDoors(sc, t) {
  if (sc.space) return;
  const at = sc.order.map(id => actorAt(sc, id, t)).filter(s => s.vis);
  for (const k in DOORS) {
    const d = DOORS[k],
      near = Math.min(9, ...at.map(s => Math.hypot(s.x - d.x - 0.5, s.y - d.y - 0.5)));
    d.open = clamp((1.9 - near) / 0.5, 0, 1);
  }
  stageDoors(sc, t); // doors the script holds shut or forces (18r)
}
// a wall for the scene's people: doors don't count, they open for them
const cutWall = (x, y) => solid(x, y) && MAP[y | 0] && MAP[y | 0][x | 0] !== "D";
// a prop in a scene person's way: a closet (one with a door, 18r) doesn't count, someone can step into it
const cutProp = (x, y) =>
  PROPS.some(p => !p.gone && !PROP_M[p.m + "Door"] && Math.abs(x - p.x) < p.hx + 0.12 && Math.abs(y - p.y) < p.hy + 0.12);

// stopped in the middle of a walk (18v): the feet draw together, a step each (s.halt: 0..1 of the way there)
const haltName = (s, kind) =>
  s.halt < 1 ? `gs:${kind}:${Math.round(walkFrame(s.ph) * GAIT_FRAMES)}:${s.halt < 0.5 ? 0 : 1}` : "idle";
const cutCounter = (x, y) =>
  PROPS.some(p => /^bar(Round|Stool)/.test(p.m) && Math.abs(x - p.x) < p.hx + 0.12 && Math.abs(y - p.y) < p.hy + 0.12);

// ---- drawing the cast ----
// the model for a person this frame
function actorModel(a, s) {
  if (s.mv && !(s.halt > 0.02)) {
    const W = stairWalk(a, s), // on a flight of steps (18t): the stair gait, as for everyone who walks there
      up = W && W.stair;
    const G = s.gait,
      pace = G && (G.kind === "run" || G.kind === "brisk") ? G.kind : null;
    // a walk fitted to its length (03d cueGait) in steps longer or shorter than the gait's: frames of just that reach, so
    // the feet still keep to the floor
    if (G && !up && s.mode === "walk" && G.kind !== "run" && Math.abs(G.reach - 1) > 0.02) {
      const name = `wk:${walkFrame(s.ph)}:${Math.round(G.reach * 20) / 20}:${G.kind}`;
      return { m: poseModel(a.set, s.hold ? name + "+" + s.hold : name), oz: 0 };
    }
    return bodyPose(a.set, up ? W.ph : s.ph, true, false, s.mode === "sneak" ? 1 : 0, up ? stairMode(W) : pace, s.hold);
  }
  const step =
    (s.pose || "idle") === "idle" &&
    (s.mv ? haltName(s, s.gait ? s.gait.kind : "walk") : s.settle || (s.tread !== undefined && treadName(s.tread)));
  if (step && step !== "idle") return { m: poseModel(a.set, s.hold ? step + "+" + s.hold : step), oz: 0 };
  // holding something or someone (18r), stooping to lift it
  if (s.hold || s.stoop > 0.3 || s.lift < 0.6)
    return bodyPose(a.set, 0, false, false, s.stoop > 0.3 || s.lift < 0.6 ? 0.5 : 0, null, s.hold);
  const pose = shownPose(s);
  if (a.set && a.set[pose] && !ARM_POSES[pose]) return { m: a.set[pose], oz: 0 };
  return { m: (a.poses[pose] = a.poses[pose] || voxPerson(a.look, pose)), oz: 0 };
}
// a pose as [legs, arms]: "perch+slump", "sit" and "perch" (legs and their own resting arms), a standing gesture,
// or a pose that moves the legs only (crouch...: arms null, so it doesn't ease)
function poseParts(p) {
  if (p.includes("+")) return p.split("+");
  if (p === "sit" || p === "perch") return [p, p];
  if (p.startsWith("floor")) return [p, "lap"];
  return ["idle", ARM_POSES[p] ? p : null];
}
const armName = p => (p === "idle" ? "down" : p);
// a pose partway from a to b, in thirds (each third is its own model): the name voxPerson understands. Only the arms
// ease, so both must have the same legs (sitting down or getting up just changes)
function blendPose(a, b, k) {
  const [la, A] = poseParts(a),
    [lb, B] = poseParts(b);
  if (k >= 1 || a === b || la !== lb || !A || !B) return b;
  const arms = `${A}~${B}~${k < 0.34 ? 0.33 : 0.67}`;
  return la === "idle" ? arms : `${la}+${arms}`;
}
// the hand movements while talking: a new one about every 0.9 s, easing in, and back to rest at the end of the line
const TALK_MOVES = ["talkA", "talkB", "talkC", "talkD"];
function talkMove(s) {
  const B = 0.9,
    i = Math.floor(s.talk / B),
    f = s.talk - i * B,
    g = j => (j <= 0 || j % 4 === 3 ? "down" : TALK_MOVES[(s.seed + j * 3) % 4]);
  if (s.left < 0.3) return blendPose(g(i), "down", 1 - s.left / 0.3);
  return blendPose(g(i - 1), g(i), f / 0.25);
}
// the pose shown now: easing from the last pose, waving to and fro, or talking with the hands
function shownPose(s) {
  let p = s.pose === "wave" && Math.floor(CUT.t * 5) % 2 ? "wave2" : s.pose;
  if (s.from && s.pt < 0.3) return blendPose(armName(s.from), armName(p), s.pt / 0.3).replace(/^down$/, "idle");
  if (s.talk && p === "idle") return talkMove(s);
  if (s.loop) return loopMove(s);
  return p;
}
// the pose a loop shows now: each step eases in from the one before over a moment (the first from the pose it began in)
function loopMove(s) {
  const L = s.loop,
    n = L.poses.length,
    i = Math.floor(s.lt / L.every),
    f = s.lt - i * L.every;
  return blendPose(i ? L.poses[(i - 1) % n] : L.from, L.poses[i % n], f / Math.min(0.3, L.every * 0.5));
}
// draw everyone in the scene (called from drawBodies in 13-walkview), leaning a little into a walk
function drawCast() {
  const sc = CUT.sc;
  for (const id of sc.order) {
    const a = sc.actors[id],
      s = actorAt(sc, id, CUT.t);
    if (!s.vis || a.ship) continue;
    if (a.prop) {
      drawVox(a.look, s.x, s.y, s.fa, false, s.z);
      continue;
    }
    if (!voxSeen(s.x, s.y, 0.8)) continue; // out of the picture: not worked out at all
    const b = castBody(sc, id, s, CUT.t);
    if (!s.down) floorShadow(b.x, b.y, 0.2 * (s.size || 1));
    VMARK = 2; // marked as the cast's pixels, for the rim light (18r)
    drawVox(b.m, b.x, b.y, b.fa, false, b.oz, b.lean);
    VMARK = true;
  }
  stageDraw(sc); // closet doors swinging (18r)
}
// how someone in the scene is drawn at time t (s: actorAt then): model, place, facing, lift and lean
function castBody(sc, id, s, t) {
  const a = sc.actors[id];
  stageArms(a, s.stowed); // a gun put away (18r)
  if (!a.set && !a.item) a.set = personSet(a.look, true);
  const bp = a.item ? { m: a.look, oz: 0 } : actModel(sc, id, t) || actorModel(a, s); // acted (18t), or the plain frames
  if (bp.place) return bp.place; // a body carried between two: placed whole by its carriers (18t)
  const [ox, oy] = castSnap(s, bp.m);
  return stageBody(
    sc,
    a,
    s,
    { m: bp.m, x: s.x + ox, y: s.y + oy, fa: s.fa, oz: bp.oz + (s.up || 0), lean: castLean(s, bp.act) },
    t,
  );
}
// a walker drawn where the frame they're in has its feet, not creeping on past it (03d gaitOffset): m, the model shown
function castSnap(s, m) {
  const ph = m && m.limbs && m.limbs.ph;
  if (!s.mv || !s.gait || ph === undefined || s.hands || s.hold) return NO_OFFSET; // (hands on someone: they stay with them)
  const d = ((((s.ph - 2 * ph + 1) % 2) + 2) % 2) - 1; // footfalls the cycle has gone on past the frame's
  return snapBy(clamp(d, -0.2, 0.2), s.gait.len, Math.cos(s.fa), Math.sin(s.fa));
}
// how far someone leans this moment, as drawVox's tilt: into a walk, forward in a nod, to their left (or right) in a
// tilt. An acted body (18t) does all that with its spine and neck, and stands upright
function castLean(s, acted) {
  if (acted) return [0, 0];
  const f = (s.mv ? 0.035 * (s.mode === "run" ? 1.6 : 1) : 0) + (s.nod || 0),
    sd = s.tilt || 0,
    c = Math.cos(s.fa),
    sn = Math.sin(s.fa);
  return [c * f + sn * sd, sn * f - c * sd];
}
// where someone's hands are in the world at time t (left, right), from the pose they're drawn in
function castHands(sc, id, t) {
  const B = sc.actors[id],
    s = actorAt(sc, id, t);
  stageArms(B, s.stowed);
  if (!B.set) B.set = personSet(B.look, true);
  const bp = actModel(sc, id, t) || actorModel(B, s),
    m = bp.m,
    L = m.limbs || { arms: [], U: 0 },
    h = L.arms.length >= 2 ? L.arms.slice(-2).map(r => r[2]) : [0, 1].map(() => [11.5, 19, 33 + L.U]),
    b = { m, x: s.x, y: s.y, fa: s.fa, oz: bp.oz + (s.up || 0), lean: castLean(s, bp.act) };
  return h.map(q => {
    const p = planPoint(b, [q[0] - 11.5, q[1] - 11, q[2] - L.U]);
    return { x: p[0], y: p[1], z: p[2] };
  });
}
// people and guards that stay out of the picture while a scene plays: anyone in the cast, plus whoever "hide" names
const cutHides = p =>
  CUT.on && (CUT.sc.hide.people || CUT.sc.hide.all || CUT.sc.order.some(id => CUT.sc.actors[id].person === p.id));
const cutHidesGuards = () => CUT.on && (CUT.sc.hide.guards || CUT.sc.hide.all);

// ---- what goes over the picture: fade, bars, subtitle, title card, the skip hint ----
// a level (0..1) at time t from a list of ramps; starts dark if the first fade is a fade in at the very start
function rampAt(list, t, start) {
  let v = start;
  for (const f of list) {
    if (t < f.t0) break;
    const k = f.d > 0 ? clamp((t - f.t0) / f.d, 0, 1) : 1;
    v = v + (f.to - v) * k;
  }
  return v;
}
// what lies over a cutscene's frame: bars, subtitles, fades and cards
function cutOverlay() {
  const sc = CUT.sc,
    t = CUT.t,
    f0 = sc.fades[0],
    fade = rampAt(sc.fades, t, f0 && f0.t0 === 0 && f0.to === 0 ? 1 : 0),
    b0 = sc.bars[0],
    bars = rampAt(sc.bars, t, b0 && b0.t0 === 0 && b0.to === 0 ? 1 : 0);
  filmBars(bars);
  const fd = $("cutFade").style,
    lastFade = sc.fades.filter(f => f.t0 <= t).pop();
  fd.display = fade > 0.001 ? "block" : "none";
  fd.opacity = fade.toFixed(3);
  fd.background = lastFade && lastFade.white ? "#ece8e1" : "#000";
  const say = sc.says.find(q => t >= q.t0 && t < q.t1);
  put("cutSub", say ? `<b>${sc.actors[say.who].name}</b>${say.text}` : "", 1);
  $("cutSub").style.display = say ? "block" : "none";
  $("cutSub").style.opacity = say ? Math.min(1, (t - say.t0) / 0.15, (say.t1 - t) / 0.15).toFixed(2) : 0;
  const ti = sc.titles.find(q => t >= q.t0 && t < q.t1);
  $("cutTitle").style.display = ti ? "flex" : "none";
  if (ti) {
    put("cutTitle", `<div><h1>${ti.text}</h1>${ti.sub ? `<small>${ti.sub}</small>` : ""}</div>`, 1);
    $("cutTitle").style.opacity = Math.min(1, (t - ti.t0) / 0.6, (ti.t1 - t) / 0.6).toFixed(2);
  }
  $("cutSkip").style.display = CUT.skipT > 0 ? "block" : "none";
}

// build the deck a scene plays on (its walls are needed to place people and check shots); your state is kept
function cutDeck(id) {
  if (!LEVELS[id]) throw new Error("no level called " + id + " (levels: " + Object.keys(LEVELS).join(", ") + ")");
  if (LEVEL.id === id) return;
  const keep = { ...S };
  if (!CUT.home) CUT.home = LEVEL.id;
  useLevel(id);
  resetRoom(0);
  Object.assign(S, keep);
}

// ---- playing ----
// play a scene: the world holds still, the HUD goes, and it ends by itself or when skipped.
// opts: { at: start time, done: called at the end with true if skipped }
function playScene(name, opts = {}) {
  if (CUT.on) {
    CUT.stop = true; // a new scene cuts in: the old one's sequence stops
    cutEnd(true);
  }
  if (TALK.p) endTalk();
  const sc = compileScene(name);
  CUT.sc = sc;
  CUT.t = opts.at || 0;
  CUT.opts = opts;
  CUT.skipT = 0;
  CUT.on = true;
  cutSeek(CUT.t);
  sceneWarm(sc);
  P.vx = P.vy = P.spd = 0;
  mouseDown = rDown = false;
  setPrompt(null);
  document.body.classList.add("cut");
  cutSoundStart();
  emit("cutscene", { name });
}
// build every pose a scene needs now, so nothing stalls mid-scene (also for the life scenes, 18v)
function sceneWarm(sc) {
  for (const id of sc.order) {
    const a = sc.actors[id];
    if (a.ship || a.prop || a.item) continue;
    if (!a.set) a.set = personSet(a.look, !!sc.life); // a life scene's people build their poses as they need them
    if (!sc.life) for (const n of PERSON_POSES) a.set[n]; // a cutscene's: all of them now, so nothing stalls mid-scene
    for (const c of a.cues) if (c.pose && (ARM_POSES[c.pose] || !a.set[c.pose])) actorModel(a, { pose: c.pose });
    actorModel(a, a.init); // (as they first stand: built now, not in the first frame that shows them)
    if (a.cues.some(c => c.pose === "wave")) actorModel(a, { pose: "wave2" });
  }
}
// a frame of a playing scene: the clock runs, sounds and events fire as their time passes
function cutTick(dt) {
  const was = CUT.t;
  CUT.t += dt;
  CUT.skipT = Math.max(0, CUT.skipT - dt);
  for (const f of CUT.sc.fire)
    if (f.t > was && f.t <= CUT.t) {
      if (f.sfx && !SFX[f.sfx])
        snd(f.sfx); // SFX sounds are laid out with the rest of the scene's sound (18o)
      else if (f.emit) emit(f.emit, { scene: CUT.sc.name });
    }
  updLight();
  if (CUT.t >= CUT.sc.dur) cutEnd(false);
}
// jump to time t without playing the sounds on the way (for the tools, and to start part way in)
function cutSeek(t) {
  CUT.t = t;
  GRADE = CUT.sc.grade || 0;
  cutOverlay();
}
// end the scene: you and the market's people stay where the scene left them
function cutEnd(skipped) {
  if (!CUT.on) return;
  const sc = CUT.sc,
    t = sc.dur;
  for (const id of sc.order) {
    const a = sc.actors[id],
      s = actorAt(sc, id, t);
    if (sc.cast[id].src === "you") {
      P.x = s.x;
      P.y = s.y;
      P.a = s.fa;
      P.vx = P.vy = 0;
    } else if (a.person) {
      const p = personById(a.person);
      if (p) Object.assign(p, { x: s.x, y: s.y, fa: s.fa, path: null, mv: false });
    }
  }
  CUT.on = false;
  GRADE = LEVEL.grade || 0; // the room's own grade back (06-level)
  stageEnd(); // the deck's own light back, the scene's lights and particles gone (18r)
  cutSoundStop();
  document.body.classList.remove("cut");
  for (const id of ["cutFade", "cutSub", "cutTitle", "cutSkip"]) $(id).style.display = "none";
  filmBars(0);
  mouseDown = rDown = false;
  emit("cutend", { name: sc.name, skipped });
  // a sequence goes on to its next scene (a skip skips just this one); at its end you're put back on your own deck
  if (sc.then && SCENES[sc.then] && !CUT.stop) return playScene(sc.then, { done: CUT.opts && CUT.opts.done });
  if (CUT.home) {
    cutDeck(CUT.home);
    CUT.home = null;
  }
  CUT.stop = false;
  CUT.opts && CUT.opts.done && CUT.opts.done(skipped);
}
// any key while a scene plays: the first press shows the skip hint, a second press within two seconds skips
function cutKey(code) {
  if (!CUT.on) return false;
  if (!["Escape", "Enter", "Space", "KeyE", "KeyP"].includes(code)) return true;
  if (CUT.skipT > 0) cutEnd(true);
  else CUT.skipT = 2;
  return true;
}
// the pad while a scene plays: A, B or Menu, twice, skips
function cutPad() {
  if (pressed(0) || pressed(1) || pressed(9)) cutKey("Enter");
}

// ---- checks, for tools/cutscene.js and smoke: what would look wrong, without watching it ----
// returns a list of warnings (people walking through walls, the camera in a wall, the speaker off screen, lines
// too fast to read, people standing inside each other)
function cutCheck(name, touches, sc0) {
  const sc = sc0 || compileScene(name),
    out = [],
    warn = (ln, m) => out.length < 40 && !out.some(o => o.m === m) && out.push({ ln, m: `line ${ln}: ${m}` });
  for (const id of sc.order)
    for (const c of sc.actors[id].cues)
      if (c.pts && !sc.space && !sc.actors[id].prop)
        for (let i = 1; i < c.pts.length; i++) {
          const p = c.pts[i - 1],
            q = c.pts[i],
            L = Math.hypot(q.x - p.x, q.y - p.y);
          for (let d = 0; d <= L; d += 0.1) {
            const x = p.x + ((q.x - p.x) * d) / (L || 1),
              y = p.y + ((q.y - p.y) * d) / (L || 1);
            if (i === 1 && d < 0.35 && cutProp(p.x, p.y)) continue; // getting up out of a seat
            if ((i === 1 && d < 0.7 && cutCounter(p.x, p.y)) || (i === c.pts.length - 1 && L - d < 0.7 && cutCounter(q.x, q.y)))
              continue; // stepping up to a round counter or a stool of it, or away (their square footprints reach past them)
            if (cutWall(x, y) || cutProp(x, y)) {
              warn(c.ln, `${id} walks through a ${cutWall(x, y) ? "wall" : "prop"} near ${x.toFixed(1)} ${y.toFixed(1)}`);
              break;
            }
          }
        }
  for (let t = 0; t <= sc.dur; t += 0.25) {
    const c = camAt(sc, t),
      q = [...sc.cam].reverse().find(r => r.t0 <= t);
    if (!sc.space && solid(c.x, c.y)) warn(q ? q.ln : 0, `the camera is inside a wall at ${t.toFixed(2)} s`);
    const vis = sc.order.filter(id => !sc.actors[id].prop && actorAt(sc, id, t).vis && !actorAt(sc, id, t).down); // not things, nor those lying or carried
    for (let i = 0; i < vis.length; i++)
      for (let j = i + 1; j < vis.length; j++) {
        const a = actorAt(sc, vis[i], t),
          b = actorAt(sc, vis[j], t);
        if (Math.hypot(a.x - b.x, a.y - b.y) < 0.3)
          warn(0, `${vis[i]} and ${vis[j]} stand inside each other at ${t.toFixed(2)} s`);
      }
  }
  for (const s of sc.says) {
    if (s.text.length / (s.t1 - s.t0) > 18) warn(s.ln, `"${s.text.slice(0, 24)}…" is too fast to read; give it more time`);
    const t = (s.t0 + s.t1) / 2,
      c = camAt(sc, t),
      a = actorAt(sc, s.who, t),
      off = Math.abs(angDiff(c.a, Math.atan2(a.y - c.y, a.x - c.x))),
      half = Math.atan(0.66 / c.zm);
    if (s.off) continue; // a voice over a radio: heard, not seen
    cutDoors(sc, t); // the doors as they stand then
    if (!a.vis || off > half * 0.95) warn(s.ln, `${s.who} speaks off screen at ${t.toFixed(2)} s`);
    else if (!sc.space && wallBetween(c.x, c.y, a.x, a.y)) warn(s.ln, `${s.who} speaks behind a wall at ${t.toFixed(2)} s`);
  }
  // touches (18t): a hand that never gets onto what it holds, sits in it, or can't reach (slow: only when asked)
  if (touches)
    for (const w of actCheck(name))
      if (w.bad > 0.35)
        warn(
          0,
          `${w.touch}: off for ${w.bad} s (gap ${w.gap} cm, sunk ${w.deep} cm${w.short ? `, ${w.short} cm out of reach: stand them closer` : ""})`,
        );
  return out;
}
// is there a wall on the straight line between two points
function wallBetween(ax, ay, bx, by) {
  const L = Math.hypot(bx - ax, by - ay);
  for (let d = 0.1; d < L - 0.1; d += 0.1) if (solid(ax + ((bx - ax) * d) / L, ay + ((by - ay) * d) / L)) return true;
  return false;
}
// the scene as a readable list: every cue with its start and end, for checking timing by eye
function cutTimeline(name) {
  const sc = compileScene(name),
    rows = parseScene(SCENES[name].src).cues.map(c => {
      const real = sc.cues.find(q => q.ln === c.ln);
      return `${real.t0.toFixed(2).padStart(6)} ${real.t1 > real.t0 ? "– " + real.t1.toFixed(2).padStart(5) : "       "}  ${c.raw}`;
    });
  return `${sc.name}: "${sc.title}", ${sc.dur.toFixed(1)} s, cast ${sc.order.join(", ")}\n` + rows.join("\n");
}
