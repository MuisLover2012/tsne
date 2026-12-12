// ===== editor: the prompt Claude gets, and the check that mends its answer (no screen code here: see promptui.js) =====
(() => {
  const E = EDITOR;
  const TEMPERS = ["reckless", "tactical", "timid", "steady"],
    WORK_KINDS = ["console", "watch", "inspect", "rest"],
    MAX_SIZE = 80,
    MIN_SIZE = 8;
  // every top-level key the level format knows; an answer's other keys are dropped
  const KNOWN = (
    "id name w h rects doors pillars props lamps glass view lights work talks setups setupStart market people stash chests wait " +
    "pairLines spawn walls ceil air amb gain seed dress dust console helm boardExit strongbox cabin airlock"
  ).split(" ");

  // ---- the prompt ----
  // a short built-in version of the level format, for when content/README.md cannot be fetched
  const FALLBACK_FORMAT = `Level keys: id, name (text); w, h (cells); rects [[x0,y0,x1,y1],...] open floor boxes of cells, inclusive, all else is wall;
doors [[x,y],...] sliding doors on wall cells between two open areas; pillars [[x,y],...] solid cells inside open floor;
props [[model,x,y,facing],...]; lamps [{x,y,r,i,c:[r,g,b],fl,z,hang}]; work {name:{x,y,fa,kind:console|watch|inspect|rest,t:[min,max]}};
talks {pair:[{x,y,fa},{x,y,fa}]}; setups [{name,foes:[guard]}]; chests [{x,y,n,items}]; stash [{x,y,n}]; spawn [x,y,facing];
walls, ceil, air {fog,dens,fc,hi,lc}, amb, gain, seed, dress, dust. Only id, name, w, h, rects, spawn, air, amb and gain are needed.`;
  // the "The level format" part of content/README.md (its table and the line after it)
  E.formatSection = readme => {
    const at = (readme || "").indexOf("## The level format");
    if (at < 0) return FALLBACK_FORMAT;
    const rest = readme.slice(at),
      end = rest.indexOf("\n## ", 5);
    return (end < 0 ? rest : rest.slice(0, end)).trim();
  };
  // every prop model with its size in cells at facing 0 (x by y; a quarter turn swaps them)
  E.propLines = () =>
    E.propList()
      .map(p => `${p.m} ${p.w.toFixed(1)}x${p.d.toFixed(1)}`)
      .join(", ");
  const json = v => JSON.stringify(v);
  // the example levels: the small runner level whole, and a slice of the training level that shows guards at work
  const examples = () => {
    const out = [];
    if (LEVELS.runner) out.push("Example 1, a small whole level:\n" + json({ ...LEVELS.runner, cabin: undefined }));
    const t = LEVELS.training;
    if (t) {
      const slice = {
        id: t.id,
        w: t.w,
        h: t.h,
        rects: t.rects.slice(0, 3),
        doors: (t.doors || []).slice(0, 2),
        props: (t.props || []).slice(0, 3),
        work: t.work,
        talks: t.talks,
        setups: [t.setups[0], t.setups[1]],
        "...": "other keys as in example 1",
      };
      out.push("Example 2, a slice of a bigger level, to show work spots, talk pairs and guards:\n" + json(slice));
    }
    return out.join("\n\n");
  };
  const GUARDS = `Guard fields: name (short invented name), x, y, fa (facing, radians), patrol [[x,y],...] (walks the loop) or duties [...] (loops
through them): each duty is the name of a spot in "work", or "w:x,y" to walk to a point, or "talk:<pair>:<0 or 1>" (a pair in "talks"; 0 and 1
are the two spots). Optional: temper (${TEMPERS.join(", ")}), rank 0 to 1 (default 0.5), net (radio net name, default "unvoted"), heavy true
for armour, elite or boss true, thermal true or false. A setup is {name, foes:[guards]}; give "setups" at least one setup.`;
  const WORLD = `The world: the game is set aboard a fleet of generation ships drifting between stars, about 2000 years after leaving a dead
Earth. Places are ship decks, holds, corridors, bars, markets, reactor and dynamo halls. Energy is scarce, machinery is old and worn. It is
a distant, slightly dystopian future. NO planets, planet surfaces, skies, weather or outdoor nature. No Western-European or real-world
styling or names: level and guard names are short invented names that fit.`;
  const RULES = `Rules for your answer:
- Output ONLY one JSON object, nothing else: plain data, numbers in radians (write 1.5708, never PI), no code, no comments.
- Every rect lies inside w by h with a 1-cell wall border (x from 1 to w-2, y from 1 to h-2).
- Everything is placed on open floor: spawn, props, lamps, guards, patrol points, work spots, talk spots, chests, stash, console.
- A door is on a wall cell between two open areas (open on both sides, left and right or above and below).
- Use at least a few lamps (about one for every 30 open cells), at least one setup in "setups", ids in lowercase-dashes.
- Give a level a spawn, "air", "amb" and "gain" like the examples. Keep w and h at most ${MAX_SIZE}.`;
  // the whole prompt as one string; mode is "make" (a new level from the request) or "change" (the given level, changed)
  E.promptText = ({ mode, request, level, readme }) => {
    const job =
      mode === "change"
        ? `You change a level for Drift, a first-person stealth game. Below is the current level as JSON and an instruction. Reply with the WHOLE changed level as one JSON object. Keep everything the instruction does not ask about exactly the same, and keep the id "${level.id}".`
        : "You write a level for Drift, a first-person stealth game. Below is the level format, the props, examples and rules. Reply with one new level as one JSON object.";
    return [
      job,
      WORLD,
      "THE LEVEL FORMAT (from content/README.md):\n" + E.formatSection(readme),
      "Prop models, with their size in cells (x by y) at facing 0: " + E.propLines(),
      GUARDS,
      examples(),
      RULES,
      mode === "change"
        ? `The current level:\n${json(level)}\n\nThe instruction: ${request}`
        : `Describe a whole level for this request: ${request}`,
    ].join("\n\n");
  };

  // ---- the check ----
  // a number from a value: a number, or text like "-PI/2" (no code is run); fallback when it is neither
  const numOf = (v, fallback) => {
    if (typeof v === "string" && /^[\d.+\-*/() PIpi]+$/.test(v.trim())) {
      try {
        v = new Function("PI", `return (${v.replace(/pi/g, "PI")})`)(Math.PI);
      } catch (e) {
        return fallback;
      }
    }
    return typeof v === "number" && Number.isFinite(v) ? v : fallback;
  };
  const round = v => Math.round(v * 100) / 100;
  const isObj = v => v !== null && typeof v === "object" && !Array.isArray(v);
  // an id as lowercase-dashes
  const slug = (v, fallback) =>
    String(v ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || fallback;

  // mend a level made by Claude. Returns { level, fixes } where fixes lists what was changed; throws Error if nothing can be made of it.
  // ctx.models: the known prop model names; ctx.defaults: a level to take air, amb and gain from.
  E.checkLevel = (input, ctx) => {
    let def = input;
    if (isObj(def) && isObj(def.level) && !def.rects) def = def.level;
    if (!isObj(def)) throw new Error("not a level");
    def = E.clone(def);
    const counts = new Map(),
      note = msg => counts.set(msg, (counts.get(msg) || 0) + 1);
    const dflt = ctx.defaults;
    // the key set
    for (const k of Object.keys(def)) if (!KNOWN.includes(k)) (delete def[k], note(`dropped the unknown key "${k}"`));
    def.id = slug(def.id, "new-level");
    if (typeof def.name !== "string" || !def.name.trim()) ((def.name = "New level"), note("gave the level a name"));
    for (const k of ["w", "h"]) {
      const v = Math.round(numOf(def[k], 0)),
        c = Math.min(MAX_SIZE, Math.max(MIN_SIZE, v || 24));
      if (c !== def[k]) note(`${k} set to ${c}`);
      def[k] = c;
    }
    for (const k of ["air", "amb", "gain", "walls", "ceil"])
      if (def[k] === undefined) ((def[k] = E.clone(dflt[k])), k !== "walls" && k !== "ceil" && note(`filled in ${k}`));
    if (!isObj(def.air)) ((def.air = E.clone(dflt.air)), note("filled in air"));
    for (const k of ["amb", "gain", "ceil"]) def[k] = numOf(def[k], dflt[k]);
    const { w, h } = def;

    // floor: whole cells, inside the wall border
    const open = new Set(),
      key = (x, y) => y * 1000 + x;
    const rects = [];
    for (const r of Array.isArray(def.rects) ? def.rects : []) {
      const n = Array.isArray(r) ? r.map(v => Math.round(numOf(v, NaN))) : [];
      if (n.length !== 4 || n.some(Number.isNaN)) {
        note("dropped a broken floor rect");
        continue;
      }
      const c = [
        Math.max(1, Math.min(n[0], n[2])),
        Math.max(1, Math.min(n[1], n[3])),
        Math.min(w - 2, Math.max(n[0], n[2])),
        Math.min(h - 2, Math.max(n[1], n[3])),
      ];
      if (c[0] > c[2] || c[1] > c[3]) note("dropped a floor rect outside the map");
      else {
        if (c.some((v, i) => v !== n[i])) note("trimmed a floor rect to the map");
        rects.push(c);
      }
    }
    if (!rects.length) (rects.push([2, 2, w - 3, h - 3]), note("no floor: made one big room"));
    def.rects = rects;
    for (const r of rects) for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) open.add(key(x, y));

    // cells: pillars sit in open floor, doors and glass on wall cells
    const cellList = (list, label, fits) => {
      const out = [],
        seen = new Set();
      for (const c of Array.isArray(list) ? list : []) {
        const x = Math.round(numOf(c?.[0], NaN)),
          y = Math.round(numOf(c?.[1], NaN));
        if (Number.isNaN(x) || Number.isNaN(y) || seen.has(key(x, y))) continue;
        if (x < 0 || y < 0 || x >= w || y >= h || !fits(x, y)) note(`dropped ${label} in a bad place`);
        else (out.push([x, y]), seen.add(key(x, y)));
      }
      return out;
    };
    const isOpen = (x, y) => open.has(key(x, y));
    const between = (x, y) => (isOpen(x - 1, y) && isOpen(x + 1, y)) || (isOpen(x, y - 1) && isOpen(x, y + 1));
    const pillars = cellList(def.pillars, "a pillar", (x, y) => isOpen(x, y));
    const doors = cellList(def.doors, "a door", (x, y) => !isOpen(x, y) && between(x, y));
    const glass = cellList(def.glass, "a window", (x, y) => !isOpen(x, y) && x > 0 && y > 0 && x < w - 1 && y < h - 1);
    for (const [k, v] of [
      ["pillars", pillars],
      ["doors", doors],
      ["glass", glass],
    ])
      v.length ? (def[k] = v) : delete def[k];
    const blocked = new Set([...pillars, ...doors].map(c => key(c[0], c[1])));
    const free = (x, y) => isOpen(x, y) && !blocked.has(key(x, y));

    // the nearest free cell centre to a point, searching outwards
    const nearest = (x, y) => {
      const cx = Math.floor(x),
        cy = Math.floor(y);
      let best = null,
        bd = Infinity;
      for (let r = 0; r < Math.max(w, h) && !best; r++)
        for (let dy = -r; dy <= r; dy++)
          for (let dx = -r; dx <= r; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || !free(cx + dx, cy + dy)) continue;
            const d = (cx + dx + 0.5 - x) ** 2 + (cy + dy + 0.5 - y) ** 2;
            if (d < bd) ((bd = d), (best = [cx + dx + 0.5, cy + dy + 0.5]));
          }
      return best || [rects[0][0] + 0.5, rects[0][1] + 0.5];
    };
    // put a point on open floor: sets o[kx], o[ky] (moved to the nearest open cell if it stood on a wall); false if it has no numbers
    const place = (o, kx, ky, label) => {
      const x = numOf(o[kx], NaN),
        y = numOf(o[ky], NaN);
      if (Number.isNaN(x) || Number.isNaN(y)) return false;
      if (x >= 0 && y >= 0 && x < w && y < h && free(Math.floor(x), Math.floor(y))) [o[kx], o[ky]] = [round(x), round(y)];
      else {
        [o[kx], o[ky]] = nearest(Math.min(w - 0.5, Math.max(0.5, x)), Math.min(h - 0.5, Math.max(0.5, y)));
        note(`moved ${label} off a wall`);
      }
      return true;
    };
    const asObjects = (list, label, each) => {
      const out = [];
      for (const o of Array.isArray(list) ? list : []) {
        if (!isObj(o)) continue;
        place(o, "x", "y", label) ? (each?.(o), out.push(o)) : note(`dropped ${label} with no place`);
      }
      return out;
    };

    // props
    const models = new Set(ctx.models),
      props = [];
    for (const p of Array.isArray(def.props) ? def.props : []) {
      if (!Array.isArray(p) || !models.has(p[0])) {
        note(`dropped a prop with an unknown model${typeof p?.[0] === "string" ? ` (${p[0]})` : ""}`);
        continue;
      }
      const q = [p[0], p[1], p[2]];
      if (!place(q, 1, 2, "a prop")) note("dropped a prop with no place");
      else props.push([q[0], q[1], q[2], round(numOf(p[3], 0))]);
    }
    def.props = props;

    // lamps: on open floor; a few at least
    const lamps = asObjects(def.lamps, "a lamp", l => {
      l.r = Math.max(1, numOf(l.r, 5));
      l.i = Math.max(0.05, numOf(l.i, 0.7));
      if (!Array.isArray(l.c) || l.c.length !== 3) l.c = [255, 190, 120];
      l.c = l.c.map(v => Math.min(255, Math.max(0, Math.round(numOf(v, 200)))));
    });
    const biggest = [...rects].sort((a, b) => (b[2] - b[0]) * (b[3] - b[1]) - (a[2] - a[0]) * (a[3] - a[1]));
    for (let i = 0; lamps.length < 3 && i < 3; i++) {
      const r = biggest[i % biggest.length];
      lamps.push({ x: (r[0] + r[2] + 1) / 2, y: (r[1] + r[3] + 1) / 2 + i * 0.01, r: 5, i: 0.7, c: [255, 190, 120] });
      place(lamps[lamps.length - 1], "x", "y", "an added lamp");
      note("added a lamp (a level needs a few)");
    }
    def.lamps = lamps;

    // work spots and talk pairs
    const work = {};
    for (const [name, s] of Object.entries(isObj(def.work) ? def.work : {})) {
      if (!isObj(s) || !place(s, "x", "y", "a work spot")) {
        note("dropped a work spot with no place");
        continue;
      }
      s.fa = round(numOf(s.fa, 0));
      if (!WORK_KINDS.includes(s.kind)) ((s.kind = "watch"), note("gave a work spot a kind"));
      const t = Array.isArray(s.t) ? s.t.map(v => numOf(v, 0)) : [];
      s.t = t.length === 2 && t[0] > 0 && t[1] >= t[0] ? t : [8, 12];
      work[name] = s;
    }
    const talks = {};
    for (const [name, pair] of Object.entries(isObj(def.talks) ? def.talks : {})) {
      const ok = Array.isArray(pair) && pair.length === 2 && pair.every(s => isObj(s) && place(s, "x", "y", "a talk spot"));
      if (!ok) note(`dropped the talk pair "${name}"`);
      else {
        pair.forEach(s => (s.fa = round(numOf(s.fa, 0))));
        talks[name] = pair;
      }
    }
    Object.keys(work).length ? (def.work = work) : delete def.work;
    Object.keys(talks).length ? (def.talks = talks) : delete def.talks;

    // guards
    const duty = d => {
      if (typeof d !== "string") return null;
      const wp = /^w:(-?[\d.]+),(-?[\d.]+)$/.exec(d);
      if (wp) {
        const o = { x: +wp[1], y: +wp[2] };
        place(o, "x", "y", "a walk-to duty");
        return `w:${round(o.x)},${round(o.y)}`;
      }
      const tk = /^talk:([^:]+):([01])$/.exec(d);
      if (tk) return talks[tk[1]] ? d : null;
      return work[d] ? d : null;
    };
    const setups = [];
    for (const s of Array.isArray(def.setups) ? def.setups : []) {
      if (!isObj(s)) continue;
      const foes = [];
      for (const g of Array.isArray(s.foes) ? s.foes : []) {
        if (!isObj(g) || !place(g, "x", "y", "a guard")) {
          note("dropped a guard with no place");
          continue;
        }
        g.name = typeof g.name === "string" && g.name ? g.name : "Guard";
        g.fa = round(numOf(g.fa, 0));
        if (g.temper !== undefined && !TEMPERS.includes(g.temper)) (delete g.temper, note("dropped an unknown guard temper"));
        if (g.rank !== undefined) g.rank = Math.min(1, Math.max(0, numOf(g.rank, 0.5)));
        if (g.patrol !== undefined) {
          const pts = (Array.isArray(g.patrol) ? g.patrol : [])
            .map(p => ({ x: p?.[0], y: p?.[1] }))
            .filter(p => place(p, "x", "y", "a patrol point"));
          pts.length ? (g.patrol = pts.map(p => [p.x, p.y])) : delete g.patrol;
        }
        if (g.duties !== undefined) {
          const all = Array.isArray(g.duties) ? g.duties : [],
            ok = all.map(d => duty(d)).filter(Boolean);
          if (ok.length < all.length) note("dropped a duty naming a work spot or talk pair that is not there");
          ok.length ? (g.duties = ok) : delete g.duties;
        }
        foes.push(g);
      }
      setups.push({ ...s, name: typeof s.name === "string" && s.name ? s.name : "Setup " + (setups.length + 1), foes });
    }
    if (!setups.length) (setups.push({ name: "Empty", foes: [] }), note("added an empty guard setup"));
    def.setups = setups;

    // the other placed things
    for (const [k, label] of [
      ["chests", "a chest"],
      ["stash", "a stash"],
    ])
      if (def[k] !== undefined) def[k] = asObjects(def[k], label);
    if (isObj(def.wait) && !place(def.wait, "x", "y", "the wait bench")) delete def.wait;
    if (isObj(def.console) && !place(def.console, "x", "y", "the console")) delete def.console;
    const sp = Array.isArray(def.spawn) ? def.spawn : [],
      spo = { x: sp[0], y: sp[1] };
    if (!place(spo, "x", "y", "the spawn")) ((spo.x = w / 2), (spo.y = h / 2), place(spo, "x", "y", "the spawn"));
    def.spawn = [spo.x, spo.y, round(numOf(sp[2], 0))];

    const fixes = [...counts].map(([m, n]) => (n > 1 ? `${m} (${n})` : m));
    return { level: def, fixes };
  };
  // the defaults and model names the check wants, from the game's own data
  E.checkContext = () => ({ models: Object.keys(PROP_M), defaults: E.blankLevel("x") });
})();
