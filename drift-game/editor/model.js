// ===== editor: the open level, its drafts, undo, and the list of things drawn from its data =====
(() => {
  const E = EDITOR,
    PREFIX = "drift.editor.";
  const st = (E.st = {
    slots: [],
    files: {},
    custom: [],
    slot: null,
    level: null,
    setup: 0,
    sel: [],
    undo: {},
    redo: {},
    ver: 0,
    tool: "select",
  });
  E.redraw = () => {};
  E.refreshUi = () => {};
  const store = {
    get: k => {
      try {
        return localStorage.getItem(PREFIX + k);
      } catch (e) {
        return null;
      }
    },
    set: (k, v) => {
      try {
        localStorage.setItem(PREFIX + k, v);
      } catch (e) {}
    },
    del: k => {
      try {
        localStorage.removeItem(PREFIX + k);
      } catch (e) {}
    },
  };
  E.store = store;

  // a small empty level to start a new one from
  E.blankLevel = id => ({
    id,
    name: "New level",
    w: 24,
    h: 16,
    rects: [[2, 2, 21, 13]],
    lamps: [{ x: 11.5, y: 7.5, r: 6, i: 0.8, c: [255, 190, 120] }],
    spawn: [3.5, 7.5, 0],
    walls: "ship",
    ceil: 1.05,
    air: { fog: 0.2, dens: 0.08, fc: [16, 20, 34], hi: 0.3, lc: [255, 196, 140] },
    amb: 2,
    gain: 2,
    seed: 1,
    dress: 0.3,
    dust: 200,
  });

  // read every level the level files registered, and the new levels kept in this browser
  E.init = () => {
    for (const id of Object.keys(LEVELS)) {
      st.slots.push(id);
      st.files[id] = E.clone(LEVELS[id]);
    }
    st.custom = JSON.parse(store.get("custom") || "[]");
    for (const id of st.custom) {
      st.slots.push(id);
      st.files[id] = E.blankLevel(id);
    }
    const last = store.get("last"),
      want = decodeURIComponent((/level=([^&]+)/.exec(location.hash) || [])[1] || ""); // editor.html#level=ID: back from a play-test
    E.openSlot(st.slots.includes(want) ? want : st.slots.includes(last) ? last : st.slots[0]);
  };

  // open a level: its draft if there is one, else the file's data
  E.openSlot = slot => {
    const draft = store.get("draft." + slot);
    st.slot = slot;
    st.level = draft ? JSON.parse(draft) : E.clone(st.files[slot]);
    st.undo[slot] = st.undo[slot] || [];
    st.redo[slot] = st.redo[slot] || [];
    st.setup = 0;
    st.sel = [];
    store.set("last", slot);
    E.touch();
    E.fitView?.();
  };
  // has this level got a saved draft that differs from its file
  E.hasDraft = slot => store.get("draft." + slot) !== null;
  // keep the open level as a draft in this browser, unless it is the same as its file
  E.saveDraft = () => {
    const json = JSON.stringify(st.level);
    if (json === JSON.stringify(st.files[st.slot])) store.del("draft." + st.slot);
    else store.set("draft." + st.slot, json);
  };
  // add a new empty level
  E.newLevel = () => {
    let n = 1;
    while (st.slots.includes("new-" + n)) n++;
    const id = "new-" + n;
    st.slots.push(id);
    st.custom.push(id);
    st.files[id] = E.blankLevel(id);
    store.set("custom", JSON.stringify(st.custom));
    E.openSlot(id);
  };
  // add a level made from data (a prompt's answer) as a new draft level with a unique id, and open it
  E.addLevelFromData = def => {
    let id = def.id,
      n = 1;
    while (st.slots.includes(id)) id = def.id + "-" + ++n;
    st.slots.push(id);
    st.custom.push(id);
    st.files[id] = E.blankLevel(id);
    store.set("custom", JSON.stringify(st.custom));
    store.set("draft." + id, JSON.stringify({ ...def, id }));
    E.openSlot(id);
  };
  // swap the open level's whole data for another (a prompt's change) in one undoable step; the id stays
  E.replaceLevel = def => {
    const id = st.level.id;
    E.edit(l => {
      for (const k of Object.keys(l)) delete l[k];
      Object.assign(l, E.clone(def), { id });
    });
    st.setup = 0;
    st.sel = [];
    E.touch();
    E.fitView?.();
  };
  // drop a level made here (the ones from files can only be reverted)
  E.deleteCustom = slot => {
    st.custom = st.custom.filter(s => s !== slot);
    st.slots = st.slots.filter(s => s !== slot);
    store.set("custom", JSON.stringify(st.custom));
    store.del("draft." + slot);
    E.openSlot(st.slots[0]);
  };

  // data changed (or a different level opened): rebuild the lists and redraw
  E.touch = () => {
    st.ver++;
    st.sel = st.sel.filter(id => E.byId(id));
    E.refreshUi();
    E.redraw();
  };
  // the open level's data as a plain object (the play-test takes the level from here)
  E.editorLevelData = () => E.clone(st.level);
  // the level text as it would be saved to a file
  E.currentText = () => E.exportText(st.level);

  // ---- undo: the whole level as text before each change (levels are small) ----
  E.begin = () => JSON.stringify(st.level);
  // finish a change started with begin: keeps it for undo if the level changed
  E.end = pre => {
    if (JSON.stringify(st.level) === pre) return false;
    st.undo[st.slot].push(pre);
    if (st.undo[st.slot].length > 200) st.undo[st.slot].shift();
    st.redo[st.slot] = [];
    E.saveDraft();
    E.touch();
    return true;
  };
  // change the level in one undoable step
  E.edit = fn => {
    const pre = E.begin();
    fn(st.level);
    return E.end(pre);
  };
  // step back (from === undo) or forward (from === redo) through the changes
  const step = (from, to) => {
    const s = st[from][st.slot].pop();
    if (s === undefined) return;
    st[to][st.slot].push(JSON.stringify(st.level));
    st.level = JSON.parse(s);
    E.saveDraft();
    E.touch();
  };
  E.undo = () => step("undo", "redo");
  E.redo = () => step("redo", "undo");

  // ---- numbers ----
  // a value snapped to a tenth of a cell (or a hundredth when free), as a clean number
  E.snap = (v, free) => (free ? Math.round(v * 100) / 100 : Math.round(v * 10) / 10);
  // an angle turned by k eighths of a half turn: exact PI fractions stay exact
  E.turn = (fa, k) => {
    fa = fa || 0;
    const e = fa === 0 ? 0 : E.eighths(fa);
    if (e === null) return Math.round((fa + (k * Math.PI) / 8) * 100) / 100;
    let m = (((e + k) % 16) + 16) % 16;
    if (m > 8) m -= 16;
    return m === 0 ? 0 : E.angleOf(m).value;
  };
  // an angle looking from (x, y) towards (tx, ty), to the nearest eighth of a half turn unless free
  E.aim = (x, y, tx, ty, free) => {
    const a = Math.atan2(ty - y, tx - x);
    if (free) return Math.round(a * 100) / 100;
    return E.turn(0, Math.round(a / (Math.PI / 8)));
  };

  // ---- the things of the open level ----
  const LAYER = {
    rect: "floor",
    door: "doors",
    pillar: "pillars",
    glass: "glass",
    prop: "props",
    lamp: "lamps",
    light: "lights",
    work: "work",
    talk: "talks",
    guard: "guards",
    patrol: "routes",
    duty: "routes",
    spot: "people",
    hide: "people",
    stash: "containers",
    chest: "containers",
    wait: "containers",
    console: "special",
    helm: "special",
    boardExit: "special",
    strongbox: "special",
    airlock: "special",
    cabin: "special",
    spawn: "special",
  };
  E.LAYER = LAYER;
  // how a thing reads and moves: object with x, y (and fa), a cell, a bare point, a prop, and so on
  const objA = (n, fa) => ({
    get: () => [n.x, n.y, n.fa],
    set: (x, y) => ((n.x = x), (n.y = y)),
    ...(fa ? { setFa: a => (n.fa = a), fa: () => n.fa || 0 } : {}),
  });
  const ptA = n => ({ get: () => [n[0], n[1]], set: (x, y) => ((n[0] = x), (n[1] = y)) });
  const cellA = n => ({ ...ptA(n), snap: "cell" });
  const propA = n => ({
    get: () => [n[1], n[2], n[3]],
    set: (x, y) => ((n[1] = x), (n[2] = y)),
    setFa: a => (n[3] = a),
    fa: () => n[3] || 0,
  });
  const rectA = n => ({
    get: () => [n[0], n[1]],
    set: (x, y) => ([n[0], n[1], n[2], n[3]] = [x, y, x + n[2] - n[0], y + n[3] - n[1]]),
    snap: "cell",
  });
  const spawnA = n => ({
    get: () => [n[0], n[1], n[2]],
    set: (x, y) => ((n[0] = x), (n[1] = y)),
    setFa: a => (n[2] = a),
    fa: () => n[2] || 0,
  });
  // where a duty written "w:x,y" points, or null for a named duty
  E.dutyPoint = s => {
    const m = /^w:(-?[\d.]+),(-?[\d.]+)$/.exec(s);
    return m ? [+m[1], +m[2]] : null;
  };
  const dutyA = (foe, i) => ({
    get: () => E.dutyPoint(foe.duties[i]),
    set: (x, y) => (foe.duties[i] = `w:${x},${y}`),
  });

  let cache = { ver: -1, list: [], map: {} };
  // every thing in the open level (with the open setup's guards), each with how to read, move and turn it
  E.things = () => {
    if (cache.ver === st.ver) return cache.list;
    const L = st.level,
      out = [];
    const add = (kind, path, node, o) =>
      out.push({ kind, path, id: path.join("/"), owner: path, node, layer: LAYER[kind], snap: "free", ...o });
    (L.rects || []).forEach((n, i) => add("rect", ["rects", i], n, { ...rectA(n), label: `floor ${n.join(",")}` }));
    for (const [key, kind] of [
      ["doors", "door"],
      ["pillars", "pillar"],
      ["glass", "glass"],
    ])
      (L[key] || []).forEach((n, i) => add(kind, [key, i], n, { ...cellA(n), label: kind }));
    (L.props || []).forEach((n, i) => add("prop", ["props", i], n, { ...propA(n), label: n[0] }));
    (L.lamps || []).forEach((n, i) => add("lamp", ["lamps", i], n, { ...objA(n), label: "lamp" }));
    (L.lights || []).forEach((n, i) => {
      if (n.k !== "sweep") return add("light", ["lights", i], n, { ...objA(n), label: n.k });
      for (const e of ["a", "b"])
        add("light", ["lights", i, e], n, { ...ptA(n[e]), id: `lights/${i}#${e}`, owner: ["lights", i], label: `sweep ${e}` });
    });
    for (const [k, n] of Object.entries(L.work || {})) add("work", ["work", k], n, { ...objA(n, 1), label: k });
    for (const [k, pair] of Object.entries(L.talks || {}))
      pair.forEach((n, i) => add("talk", ["talks", k, i], n, { ...objA(n, 1), label: `${k}:${i}` }));
    const foes = (L.setups?.[st.setup] || {}).foes || [];
    foes.forEach((f, g) => {
      const p = ["setups", st.setup, "foes", g];
      add("guard", p, f, { ...objA(f, 1), label: f.name || "Guard", guard: g });
      (f.patrol || []).forEach((q, i) =>
        add("patrol", [...p, "patrol", i], q, { ...ptA(q), label: `${f.name} route ${i + 1}`, guard: g }),
      );
      (f.duties || []).forEach(
        (d, i) => E.dutyPoint(d) && add("duty", [...p, "duties", i], d, { ...dutyA(f, i), label: `${f.name}: ${d}`, guard: g }),
      );
    });
    for (const [k, n] of Object.entries(L.market || {})) {
      if (Array.isArray(n)) n.forEach((q, i) => add("hide", ["market", k, i], q, { ...ptA(q), label: "hide corner" }));
      else if (n && typeof n.x === "number") add("spot", ["market", k], n, { ...objA(n, 1), label: k });
    }
    (L.stash || []).forEach((n, i) => add("stash", ["stash", i], n, { ...objA(n), label: n.n || "stash" }));
    (L.chests || []).forEach((n, i) => add("chest", ["chests", i], n, { ...objA(n), label: n.n || "chest" }));
    for (const k of ["wait", "console", "helm", "boardExit", "strongbox", "airlock"])
      if (L[k]) add(k, [k], L[k], { ...objA(L[k]), label: k });
    for (const k of ["helm", "bunk", "locker"])
      if (L.cabin?.[k]) add("cabin", ["cabin", k], L.cabin[k], { ...objA(L.cabin[k]), label: `cabin ${k}` });
    if (L.spawn) add("spawn", ["spawn"], L.spawn, { ...spawnA(L.spawn), label: "spawn" });
    cache = { ver: st.ver, list: out, map: Object.fromEntries(out.map(t => [t.id, t])) };
    return out;
  };
  // a thing by its id (null if it is gone)
  E.byId = id => (E.things(), cache.map[id] || null);
  // the things now selected
  E.selected = () => st.sel.map(E.byId).filter(Boolean);
  // the setup now open (its guards are the ones drawn)
  E.setup = () => st.level.setups?.[st.setup] || null;

  // ---- editing things ----
  // follow a path of keys and indexes down from the level
  const walk = (path, up = 0) => path.slice(0, path.length - up).reduce((n, k) => n?.[k], st.level);
  // take the thing at a path out of its list (or object)
  const removeAt = path => {
    const parent = walk(path, 1),
      key = path[path.length - 1];
    if (Array.isArray(parent)) parent.splice(key, 1);
    else delete parent[key];
  };
  // delete things by id (guard their routes go with them; the spawn stays)
  E.deleteIds = ids => {
    const paths = ids
      .map(E.byId)
      .filter(t => t && t.kind !== "spawn")
      .map(t => t.owner);
    const key = p => p.map(k => String(k).padStart(6, "0")).join("/");
    const seen = new Set();
    E.edit(() => {
      for (const p of paths.sort((a, b) => (key(a) < key(b) ? 1 : -1))) {
        if (seen.has(key(p))) continue;
        seen.add(key(p));
        removeAt(p);
      }
    });
    st.sel = [];
    E.touch();
  };
  // a name not yet used as a key of obj
  const freshKey = (obj, base) => {
    let n = 1;
    while (obj[base + n]) n++;
    return base + n;
  };
  // copy things by id (nudged by one cell); returns the ids of the copies
  E.duplicateIds = ids => {
    const made = [],
      done = new Set();
    E.edit(L => {
      for (const t of ids.map(E.byId).filter(Boolean)) {
        const parent = walk(t.owner, 1),
          copy = E.clone(walk(t.owner)),
          at = t.owner.join("/");
        if (["spawn", "patrol", "duty", "talk", "hide"].includes(t.kind) || !copy || done.has(at)) continue;
        done.add(at);
        const o = t.snap === "cell" ? 1 : 0.5;
        if (t.kind === "rect") for (let i = 0; i < 4; i++) copy[i] += 1;
        else if (t.kind === "prop") ((copy[1] += o), (copy[2] += o));
        else if (Array.isArray(copy)) ((copy[0] += o), (copy[1] += o));
        else if (copy.k === "sweep") for (const e of [copy.a, copy.b]) ((e[0] += o), (e[1] += o));
        else ((copy.x += o), (copy.y += o));
        if (Array.isArray(parent)) {
          parent.push(copy);
          made.push([...t.owner.slice(0, -1), parent.length - 1].join("/"));
        } else if (parent === L.work || parent === L.market) {
          const k = freshKey(parent, t.owner[t.owner.length - 1].replace(/\d+$/, ""));
          parent[k] = copy;
          made.push([...t.owner.slice(0, -1), k].join("/"));
        }
      }
    });
    st.sel = made;
    E.touch();
  };
  // turn things by k eighths of a half turn
  E.rotateIds = (ids, k) =>
    E.edit(() => {
      for (const t of ids.map(E.byId).filter(t => t?.setFa)) t.setFa(E.turn(t.fa(), k));
    });
  // move things by dx, dy (cells snap to whole cells)
  E.nudgeIds = (ids, dx, dy) =>
    E.edit(() => {
      for (const t of ids.map(E.byId).filter(Boolean)) {
        const [x, y] = t.get();
        t.set(...(t.snap === "cell" ? [x + Math.sign(dx), y + Math.sign(dy)] : [E.snap(x + dx), E.snap(y + dy)]));
      }
    });

  // ---- floor and cells ----
  const inBox = (b, x, y) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];
  // the open floor boxes, with the cells of box b taken out of them
  const carveBox = (rects, b) =>
    rects.flatMap(r => {
      if (r[0] > b[2] || r[2] < b[0] || r[1] > b[3] || r[3] < b[1]) return [r];
      const mid = [Math.max(r[0], b[0]), Math.min(r[2], b[2])];
      return [
        r[0] < b[0] && [r[0], r[1], b[0] - 1, r[3]],
        r[2] > b[2] && [b[2] + 1, r[1], r[2], r[3]],
        r[1] < b[1] && [mid[0], r[1], mid[1], b[1] - 1],
        r[3] > b[3] && [mid[0], b[3] + 1, mid[1], r[3]],
      ].filter(Boolean);
    });
  // a drag box [x0, y0, x1, y1] with its corners in order and inside the level
  const orderBox = (a, b) => {
    const L = st.level;
    return [
      Math.max(0, Math.min(a[0], b[0])),
      Math.max(0, Math.min(a[1], b[1])),
      Math.min(L.w - 1, Math.max(a[0], b[0])),
      Math.min(L.h - 1, Math.max(a[1], b[1])),
    ];
  };
  E.orderBox = orderBox;
  // paint a box of open floor
  E.paintFloor = box => {
    const b = box;
    E.edit(L => {
      L.rects = [...(L.rects || []), b];
      L.glass = (L.glass || []).filter(c => !inBox(b, c[0], c[1]));
    });
    st.sel = ["rects/" + (st.level.rects.length - 1)];
    E.touch();
  };
  // turn a box of floor back into wall (pillars in it go too)
  E.carveFloor = box =>
    E.edit(L => {
      L.rects = carveBox(L.rects || [], box);
      if (L.pillars) L.pillars = L.pillars.filter(c => !inBox(box, c[0], c[1]));
    });
  // is the cell holding a door, pillar or glass pane (key: doors, pillars or glass)
  E.cellHas = (key, x, y) => (st.level[key] || []).some(c => c[0] === x && c[1] === y);
  // put a door, pillar or pane on a cell (or take it off): one of the three per cell
  E.setCell = (key, x, y, on) => {
    const L = st.level;
    if (x < 0 || y < 0 || x >= L.w || y >= L.h) return;
    for (const k of ["doors", "pillars", "glass"])
      if (L[k]) L[k] = L[k].filter(c => !(c[0] === x && c[1] === y && (k === key || on)));
    if (on) (L[key] = L[key] || []).push([x, y]);
    E.touch();
  };

  // ---- adding things ----
  // a name not yet used by a guard in this setup
  const guardName = foes => {
    let n = foes.length + 1;
    while (foes.some(f => f.name === "Guard " + n)) n++;
    return "Guard " + n;
  };
  // the open setup's guard list (made if the level has no setups yet)
  E.foes = () => {
    const L = st.level;
    L.setups = L.setups || [{ name: L.name, foes: [] }];
    return (L.setups[st.setup] = L.setups[st.setup] || { name: "Setup " + (st.setup + 1), foes: [] }).foes;
  };
  const SPECIAL = {
    wait: { n: "Bench" },
    console: { n: "Console", hint: "" },
    helm: {},
    boardExit: {},
    strongbox: { cr: 60, seekers: 2, seal: 1 },
    airlock: { fight: "hull-raid" },
  };
  E.SPECIALS = [...Object.keys(SPECIAL), "cabin helm", "cabin bunk", "cabin locker", "spawn"];
  // put a new thing of this kind at (x, y); opt: the prop model and facing, the light kind, the special's name
  E.place = (kind, x, y, opt = {}) => {
    let id = null;
    E.edit(L => {
      const push = (key, v) => ((L[key] = L[key] || []).push(v), `${key}/${L[key].length - 1}`);
      if (kind === "prop") id = push("props", [opt.model, x, y, opt.fa || 0]);
      else if (kind === "lamp") id = push("lamps", { x, y, r: 3, i: 0.6, c: [255, 190, 120] });
      else if (kind === "light") {
        const base = { r: 3, i: 0.8, c: opt.light === "alarm" ? [255, 60, 50] : [150, 190, 255] };
        const l = {
          sweep: { k: "sweep", a: [x, y], b: [x + 4, y], sp: 0.45, ...base },
          cycle: { k: "cycle", x, y, on: 7, off: 4, ph: 0, ...base },
          alarm: { k: "alarm", x, y, ph: 0, ...base },
        }[opt.light];
        id = push("lights", l) + (opt.light === "sweep" ? "#a" : "");
      } else if (kind === "work") {
        L.work = L.work || {};
        const k = freshKey(L.work, "spot");
        L.work[k] = { x, y, fa: 0, kind: "watch", t: [8, 12] };
        id = "work/" + k;
      } else if (kind === "talk") {
        L.talks = L.talks || {};
        const k = freshKey(L.talks, "pair");
        L.talks[k] = [
          { x, y, fa: 0 },
          { x: E.snap(x + 1), y, fa: Math.PI },
        ];
        id = `talks/${k}/0`;
      } else if (kind === "guard") {
        const foes = E.foes();
        foes.push({ name: guardName(foes), x, y, fa: 0 });
        id = `setups/${st.setup}/foes/${foes.length - 1}`;
      } else if (kind === "chest") id = push("chests", { x, y, n: "Supply chest", items: {} });
      else if (kind === "stash") id = push("stash", { x, y, n: "cargo bin" });
      else if (kind === "special") {
        const [a, b] = opt.special.split(" ");
        if (a === "spawn") L.spawn = [x, y, L.spawn?.[2] || 0];
        else if (a === "cabin") (L.cabin = L.cabin || {})[b] = { x, y };
        else L[a] = { x, y, ...SPECIAL[a] };
        id = b ? `cabin/${b}` : a;
      }
    });
    st.sel = id ? [id] : [];
    E.touch();
    return id;
  };
  // add a point to a guard's patrol route (the route starts at the guard's own spot)
  E.addPatrolPoint = (g, x, y) => {
    E.edit(() => {
      const f = E.foes()[g];
      f.patrol = f.patrol || [[f.x, f.y]];
      f.patrol.push([x, y]);
      st.sel = [`setups/${st.setup}/foes/${g}/patrol/${f.patrol.length - 1}`];
    });
    E.touch();
  };
  // add, rename, copy or delete a guard setup
  E.setupOp = (op, name) => {
    E.edit(L => {
      L.setups = L.setups || [{ name: L.name, foes: [] }];
      if (op === "add") L.setups.push({ name, foes: [] });
      if (op === "copy") L.setups.push({ ...E.clone(L.setups[st.setup]), name });
      if (op === "rename") L.setups[st.setup].name = name;
      if (op === "delete") L.setups.splice(st.setup, 1);
    });
    st.setup =
      op === "add" || op === "copy"
        ? st.level.setups.length - 1
        : Math.max(0, Math.min(st.setup, (st.level.setups || []).length - 1));
    st.sel = [];
    E.touch();
  };
})();
