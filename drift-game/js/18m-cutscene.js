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
const CUT_SPEED = { walk: 0.9, run: 2.5, sneak: 0.55, fly: 6 },
  CUT_STEP = 2.4;
// poses an actor can hold: the standing ones every person has, and the gestures in ARM_POSES (03-people)
const CUT_POSES = ["idle", "aim", "crouch", "crouchAim", "half", "halfAim", "jump", "slide"],
  CUT_LEGS = [...CUT_POSES, "sit", "perch"]; // what the legs can do under an arm pose (LEGS+ARMS: perch+slump)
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
      const r = posWords(w, i + 1, k === "face" || k === "from");
      if (!r) bad(`'${k}' needs a place: X Y, a mark, a market spot or someone in the cast`);
      o[k] = r.p;
      i = r.i - 1;
    } else if (k !== ",") o[k] = true;
  }
  return o;
}
// read a place starting at word i: two numbers, or a name (a mark, a market spot, someone in the cast); for a facing
// also a compass point (N, SE, ...) or degrees (0 east, 90 south). Several places joined by commas make a path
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
    // a thing: a model from PROP_M (04-props), e.g. cast pkg = prop package at 4.4 3.5 0.47; someone can carry it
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
    return sc.says.push({ t0: c.t0, t1: c.t1, who: w[1], text: o.text, ln: c.ln, off: !!o.off, to: o.to }); // off: heard, not seen (a radio); to: who they say it to (they look at them, 18t)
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
    return sc.fire.push({ t: c.t0, sfx: w[1], vol: optsOf(w.slice(2), bad).vol ?? 1 });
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
    o = optsOf(w.slice(2), bad),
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
    const r = posWords(w, 2, true);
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
      poses.push(w[i]);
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
    } else if (c.pts && a.prop) {
      const ke = EASE[c.ease](k);
      s.x = c.pts[0].x + (c.pts[1].x - c.pts[0].x) * ke;
      s.y = c.pts[0].y + (c.pts[1].y - c.pts[0].y) * ke;
      s.z = c.pts[0].z + (c.pts[1].z - c.pts[0].z) * ke;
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
      s.ph = c.len * k * CUT_STEP * (c.back ? -1 : 1);
      s.back = c.back;
      s.dist = c.len * ke; // how far along, of how far, and how fast: for a real walk's steps (18t)
      s.wlen = c.len;
      s.wspd = c.len / (c.t1 - c.t0 || 1);
      s.mv = k < 1;
      s.mode = c.mode;
      s.pose = c.hold || "idle";
      s.hold = c.hold;
      s.from = null;
      s.loop = null;
      if (!s.mv && c.endFa !== null) s.fa = c.endFa;
      if (sc.life && !a.ship) s.fa = walkFacing(c, fa0, i, Math.min(d, L), t);
    } else if (c.d) {
      const to = dirOf(sc, c.d, s, c.t0, () => {});
      s.fa = c.from + angDiff(c.from, to) * (k * k * (3 - 2 * k));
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
  return s;
}
