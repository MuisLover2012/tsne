// ===== editor: the panels (toolbar, palette, inspector, lists, level settings) =====
(() => {
  const E = EDITOR,
    st = E.st;
  // make an element: h("div", { class: "x", onclick: fn }, child, ...)
  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === false || v == null) continue;
      if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "class") e.className = v;
      else if (["value", "checked", "disabled", "selected"].includes(k)) e[k] = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    e.append(...kids.flat().filter(c => c !== false && c != null));
    return e;
  };
  E.h = h;
  const $ = id => document.getElementById(id);
  // a short message at the bottom of the map
  E.toast = msg => {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(E.toast.timer);
    E.toast.timer = setTimeout(() => t.classList.remove("on"), 2200);
  };

  // ---- tools ----
  const TOOLS = [
    ["select", "Select", "V", "Click to select, drag to move, drag on empty floor to box-select. Shift adds."],
    ["floor", "Floor", "F", "Drag a box to open floor."],
    ["carve", "Wall", "X", "Drag a box to carve floor back to wall."],
    ["door", "Door", "D", "Click or drag over cells to place doors (again on one to remove)."],
    ["pillar", "Pillar", "P", "Click or drag over cells to place pillars."],
    ["glass", "Glass", "G", "Click or drag over wall cells to place window panes."],
    ["prop", "Prop", "B", "Pick a model in the palette, click to place. R turns it."],
    ["lamp", "Lamp", "L", "Click to place a lamp."],
    ["light", "Moving light", "M", "Click to place a searchlight, power cycle or alarm beacon."],
    ["work", "Work spot", "K", "Click to place a spot where guards work."],
    ["talk", "Talk pair", "T", "Click to place two spots where guards meet and talk."],
    ["guard", "Guard", "U", "Click to place a guard in the open setup."],
    ["patrol", "Patrol", "J", "Pick a guard, then click points for its route. Enter or Esc to finish."],
    ["chest", "Chest", "C", "Click to place a chest."],
    ["stash", "Stash", "H", "Click to place a body stash."],
    ["special", "Other", "N", "Spawn, console, helm, bench, airlock, and the rest."],
  ];
  E.TOOLS = TOOLS;
  // switch tool
  E.setTool = id => {
    st.tool = id;
    E.ui.ghost = null;
    E.ui.box = null;
    E.refreshUi();
    E.redraw();
  };
  // the tool buttons
  const buildTools = () => {
    $("tools").replaceChildren(
      ...TOOLS.map(([id, name, key, tip]) =>
        h(
          "button",
          { class: "tool" + (st.tool === id ? " on" : ""), title: tip, onclick: () => E.setTool(id) },
          h("span", {}, name),
          h("kbd", {}, key),
        ),
      ),
    );
  };
  // the line above the map: options for the tool in use
  const buildOptions = () => {
    const [, name, , tip] = TOOLS.find(t => t[0] === st.tool),
      bar = $("optbar");
    const kids = [h("b", {}, name), h("span", { class: "hint" }, tip)];
    if (st.tool === "prop") kids.push(h("span", { class: "chip" }, `${E.propMode.model}  ${E.sizeText(E.propMode.model)}`));
    if (st.tool === "light") kids.push(select(["sweep", "cycle", "alarm"], E.lightMode.kind, v => (E.lightMode.kind = v)));
    if (st.tool === "special") kids.push(select(E.SPECIALS, E.specialMode.kind, v => (E.specialMode.kind = v)));
    bar.replaceChildren(...kids);
  };
  E.propMode = { model: "crate", fa: 0 };
  E.lightMode = { kind: "sweep" };
  E.specialMode = { kind: "wait" };
  // a model's size as w x d x h in cells
  E.sizeText = m => {
    const z = E.propSize(m);
    return z ? `${z.w.toFixed(2)} x ${z.d.toFixed(2)} x ${z.h.toFixed(2)}` : "?";
  };
  // a dropdown of plain values
  const select = (opts, value, on, labels = {}) =>
    h(
      "select",
      { onchange: e => on(e.target.value) },
      ...opts.map(o => h("option", { value: o, selected: o === value }, labels[o] ?? o)),
    );

  // ---- prop palette ----
  let palSig = "";
  const buildPalette = () => {
    const q = $("palFilter").value.toLowerCase();
    if (palSig === q + E.propMode.model + st.tool) return;
    palSig = q + E.propMode.model + st.tool;
    $("palette").replaceChildren(
      ...E.propList()
        .filter(p => p.m.toLowerCase().includes(q))
        .map(p =>
          h(
            "button",
            {
              class: "pal" + (E.propMode.model === p.m ? " on" : ""),
              title: `${p.m}: ${E.sizeText(p.m)} cells (width x depth x height)`,
              onclick: () => ((E.propMode.model = p.m), E.setTool("prop")),
            },
            h("i", {
              style: `width:${Math.max(4, Math.min(34, p.w * 24))}px;height:${Math.max(4, Math.min(24, p.d * 24))}px;background:${E.catColor(p.m)}`,
            }),
            h("span", {}, p.m),
            h("small", {}, `${p.w.toFixed(1)} x ${p.d.toFixed(1)}`),
          ),
        ),
    );
  };

  // ---- form fields bound to the data ----
  const hexOf = c =>
    "#" +
    c
      .map(v =>
        Math.max(0, Math.min(255, v | 0))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");
  const rgbOf = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const pathOf = k => (Array.isArray(k) ? k : [k]);
  const readAt = (node, k) => pathOf(k).reduce((n, p) => n?.[p], node);
  // set a value on a node at a key path; undefined removes the key
  const writeAt = (node, k, v) => {
    const p = pathOf(k),
      parent = readAt(node, p.slice(0, -1)),
      last = p[p.length - 1];
    if (v === undefined && !Array.isArray(parent)) delete parent[last];
    else parent[last] = v;
  };
  // degrees as the exact angle where it is a multiple of 22.5
  const angleFromDeg = d => {
    const k = Math.round(d / 22.5);
    return Math.abs(k * 22.5 - d) < 1e-9 ? E.turn(0, k) : Math.round(((d * Math.PI) / 180) * 100) / 100;
  };
  // the form row for one field: label and an input that edits node at f.k when changed
  const field = (node, f, syncs, after) => {
    const get = () => readAt(node, f.k);
    const put = v => {
      E.edit(() => writeAt(node, f.k, v));
      after?.();
    };
    let input, sync;
    if (f.t === "bool" || f.t === "flag") {
      input = h("input", { type: "checkbox", onchange: e => put(e.target.checked ? (f.t === "flag" ? 1 : true) : undefined) });
      sync = () => (input.checked = !!get());
    } else if (f.t === "tri") {
      input = select(["default", "true", "false"], "default", v => put(v === "default" ? undefined : v === "true"));
      sync = () => (input.value = get() === undefined ? "default" : String(get()));
    } else if (f.t === "select") {
      const opts = ["", ...f.opts];
      input = h(
        "select",
        { onchange: e => e.target.value !== "__custom" && put(e.target.value === "" ? undefined : e.target.value) },
        ...opts.map(o => h("option", { value: o }, o === "" ? (f.opt ? "(default)" : "") : o)),
        h("option", { value: "__custom", hidden: true }, "(custom)"),
      );
      sync = () => {
        const v = get();
        input.value = v === undefined ? "" : opts.includes(v) ? v : "__custom";
      };
    } else if (f.t === "color") {
      input = h("input", { type: "color", onchange: e => put(rgbOf(e.target.value)) });
      sync = () => (input.value = hexOf(get() || [128, 128, 128]));
    } else if (f.t === "angle") {
      const hint = h("small", {});
      input = h("input", { type: "number", step: 22.5, onchange: e => put(angleFromDeg(+e.target.value)) });
      sync = () => {
        const v = get() || 0,
          k = v === 0 ? 0 : E.eighths(v);
        input.value = Math.round(((v * 180) / Math.PI) * 10) / 10;
        hint.textContent = k === null ? "" : k === 0 ? "0" : E.angleOf(k).text;
      };
      return row(f, [input, hint], sync, syncs);
    } else {
      const num = f.t === "num" || f.t === "int";
      input = h("input", {
        type: num ? "number" : "text",
        step: f.step || (f.t === "int" ? 1 : 0.1),
        min: f.min,
        max: f.max,
        list: f.list,
        onchange: e => {
          const v = e.target.value;
          if (v === "") return f.opt ? put(undefined) : sync();
          if (!num) return put(v);
          put(f.t === "int" ? Math.round(+v) : Math.round(+v * 1000) / 1000);
        },
      });
      sync = () => (input.value = get() ?? "");
    }
    return row(f, [input], sync, syncs);
  };
  // lay out one labelled row and register how to refresh it
  const row = (f, inputs, sync, syncs) => {
    sync();
    syncs.push(sync);
    return h("label", { class: "row" }, h("span", {}, f.label), ...inputs);
  };
  const N = (k, label, extra = {}) => ({ k, label, t: "num", ...extra });
  const XY = (a = "x", b = "y") => [N(a, "x"), N(b, "y")];
  const FA = { k: "fa", label: "facing", t: "angle" };
  const LIGHT = [N("r", "reach", { min: 0 }), N("i", "bright", { min: 0 }), { k: "c", label: "colour", t: "color" }];
  // which form fields a thing has
  const fieldsFor = t => {
    const n = t.node;
    const spots = [...XY(), FA];
    switch (t.kind) {
      case "prop":
        return [
          { k: 0, label: "model", t: "select", opts: Object.keys(PROP_M).sort() },
          N(1, "x"),
          N(2, "y"),
          { k: 3, label: "facing", t: "angle" },
        ];
      case "rect":
        return ["x0", "y0", "x1", "y1"].map((l, i) => ({ k: i, label: l, t: "int" }));
      case "door":
      case "pillar":
      case "glass":
        return [
          { k: 0, label: "cell x", t: "int" },
          { k: 1, label: "cell y", t: "int" },
        ];
      case "lamp":
        return [
          ...XY(),
          ...LIGHT,
          N("z", "height", { opt: true }),
          { k: "fl", label: "flicker", t: "flag" },
          { k: "hang", label: "hung", t: "bool" },
        ];
      case "light":
        return [
          { k: "k", label: "kind", t: "select", opts: ["sweep", "cycle", "alarm"] },
          ...(n.k === "sweep"
            ? [N(["a", 0], "from x"), N(["a", 1], "from y"), N(["b", 0], "to x"), N(["b", 1], "to y"), N("sp", "speed")]
            : XY()),
          ...(n.k === "cycle" ? [N("on", "on (s)"), N("off", "off (s)")] : []),
          ...(n.k !== "sweep" ? [N("ph", "phase (s)")] : []),
          ...LIGHT,
        ];
      case "work":
        return [
          ...spots,
          { k: "kind", label: "kind", t: "select", opts: ["console", "watch", "inspect", "rest"] },
          N(["t", 0], "min (s)"),
          N(["t", 1], "max (s)"),
        ];
      case "talk":
      case "spot":
        return spots;
      case "guard":
        return [
          { k: "name", label: "name", t: "text" },
          ...spots,
          { k: "temper", label: "temper", t: "select", opts: ["reckless", "tactical", "timid", "steady"], opt: true },
          N("rank", "rank 0-1", { min: 0, max: 1, step: 0.05, opt: true }),
          { k: "net", label: "net", t: "text", list: "nets", opt: true },
          { k: "voice", label: "voice", t: "select", opts: Object.keys(VOICES), opt: true },
          { k: "heavy", label: "heavy", t: "bool" },
          { k: "elite", label: "elite", t: "bool" },
          { k: "boss", label: "boss", t: "bool" },
          { k: "thermal", label: "thermal", t: "tri" },
        ];
      case "stash":
      case "wait":
      case "console":
        return [
          ...XY(),
          { k: "n", label: "name", t: "text", opt: true },
          ...(t.kind === "console" ? [{ k: "hint", label: "hint", t: "text", opt: true }] : []),
        ];
      case "chest":
        return [...XY(), { k: "n", label: "name", t: "text", opt: true }, { k: "guns", label: "all guns", t: "bool" }];
      case "helm":
        return [...XY(), { k: "fight", label: "fight", t: "text", opt: true }];
      case "airlock":
        return [
          ...XY(),
          N(["wall", 0], "wall cell x", { step: 1 }),
          N(["wall", 1], "wall cell y", { step: 1 }),
          { k: "fight", label: "fight", t: "text", opt: true },
        ];
      case "strongbox":
        return [...XY(), N("cr", "credits"), N("seekers", "seekers"), N("seal", "seals")];
      case "spawn":
        return [N(0, "x"), N(1, "y"), { k: 2, label: "facing", t: "angle" }];
      case "patrol":
      case "hide":
        return [N(0, "x"), N(1, "y")];
      default:
        return XY();
    }
  };

  // ---- inspector ----
  let inspKey = "",
    syncs = [];
  // lines of small editors under a guard: its duties (work spots to visit, in order) and its patrol
  const guardExtras = t => {
    const f = t.node,
      L = st.level,
      names = [...Object.keys(L.work || {}), ...Object.entries(L.talks || {}).flatMap(([k]) => [`talk:${k}:0`, `talk:${k}:1`])];
    const redo = () => ((inspKey = ""), E.refreshUi());
    const duty = (d, i) =>
      h(
        "div",
        { class: "duty" },
        h("input", { value: d, list: "duties", onchange: e => (E.edit(() => (f.duties[i] = e.target.value)), redo()) }),
        h(
          "button",
          { title: "Up", onclick: () => i && (E.edit(() => f.duties.splice(i - 1, 0, ...f.duties.splice(i, 1))), redo()) },
          "up",
        ),
        h("button", { title: "Remove", onclick: () => (E.edit(() => f.duties.splice(i, 1)), redo()) }, "x"),
      );
    const adder = h(
      "select",
      {
        onchange: e =>
          e.target.value &&
          (E.edit(() => (f.duties = [...(f.duties || []), e.target.value === "w:" ? `w:${f.x},${f.y}` : e.target.value])),
          redo()),
      },
      h("option", { value: "" }, "+ add a duty"),
      h("option", { value: "w:" }, "a point (w:x,y)"),
      ...names.map(n => h("option", { value: n }, n)),
    );
    return [
      h("datalist", { id: "duties" }, ...names.map(n => h("option", { value: n }))),
      h("h4", {}, "Duties ", h("small", {}, "visited in a loop, in order")),
      ...(f.duties || []).map(duty),
      adder,
      h("h4", {}, "Patrol ", h("small", {}, f.patrol ? `${f.patrol.length} points` : "none")),
      h(
        "div",
        { class: "btns" },
        h("button", { onclick: () => E.setTool("patrol") }, "Draw route"),
        h("button", { onclick: () => (E.edit(() => delete f.patrol), redo()) }, "Clear route"),
      ),
    ];
  };
  // rows of item name and count for a chest
  const chestExtras = t => {
    const c = t.node,
      redo = () => ((inspKey = ""), E.refreshUi());
    return [
      h("h4", {}, "Items"),
      ...Object.entries(c.items || {}).map(([k, v]) =>
        h(
          "div",
          { class: "duty" },
          h("input", {
            value: k,
            onchange: e => (
              E.edit(
                () => (c.items = Object.fromEntries(Object.entries(c.items).map(([a, b]) => [a === k ? e.target.value : a, b]))),
              ),
              redo()
            ),
          }),
          h("input", { type: "number", value: v, onchange: e => E.edit(() => (c.items[k] = +e.target.value)) }),
          h("button", { onclick: () => (E.edit(() => delete c.items[k]), redo()) }, "x"),
        ),
      ),
      h(
        "button",
        {
          onclick: () => (
            E.edit(() => ((c.items = c.items || {}), (c.items[`item${Object.keys(c.items).length + 1}`] = 1))),
            redo()
          ),
        },
        "+ item",
      ),
    ];
  };
  // a work spot's name is its key; renaming it keeps the guards' duties that point at it
  const renameWork = t => {
    const old = t.path[1];
    return h(
      "label",
      { class: "row" },
      h("span", {}, "name"),
      h("input", {
        value: old,
        onchange: e => {
          const nw = e.target.value.trim();
          if (!nw || nw === old || st.level.work[nw]) return (e.target.value = old);
          E.edit(L => {
            L.work = Object.fromEntries(Object.entries(L.work).map(([k, v]) => [k === old ? nw : k, v]));
            for (const s of L.setups || []) for (const f of s.foes) f.duties = f.duties?.map(d => (d === old ? nw : d));
          });
          st.sel = ["work/" + nw];
          inspKey = "";
          E.refreshUi();
        },
      }),
    );
  };
  // the inspector: a form for the selected thing
  const buildInspector = () => {
    const sel = E.selected(),
      box = $("inspector");
    const key = st.sel.join("|") + "#" + sel.map(t => t.node.k || "").join();
    if (key === inspKey) return syncs.forEach(s => s());
    inspKey = key;
    syncs = [];
    if (!sel.length)
      return box.replaceChildren(
        h("p", { class: "empty" }, "Nothing selected. Click something on the map, or pick a tool on the left."),
      );
    const ids = st.sel,
      acts = h(
        "div",
        { class: "btns" },
        ...(sel.some(t => t.setFa)
          ? [
              h("button", { onclick: () => E.rotateIds(ids, -4), title: "Q/E turn by 1/8, R by 1/4" }, "Turn left"),
              h("button", { onclick: () => E.rotateIds(ids, 4) }, "Turn right"),
            ]
          : []),
        h("button", { onclick: () => E.duplicateIds(ids), title: "Ctrl/Cmd+D" }, "Duplicate"),
        h("button", { class: "danger", onclick: () => E.deleteIds(ids), title: "Delete" }, "Delete"),
      );
    if (sel.length > 1)
      return box.replaceChildren(
        h("h3", {}, `${sel.length} things selected`),
        h("p", { class: "empty" }, [...new Set(sel.map(t => t.kind))].join(", ")),
        acts,
      );
    const t = sel[0],
      redo = () => ((inspKey = ""), E.refreshUi());
    box.replaceChildren(
      ...[
        h("h3", {}, `${t.kind}: `, h("span", {}, t.label)),
        t.kind === "work" && renameWork(t),
        ...fieldsFor(t).map(f => field(t.node, f, syncs, ["light", "guard"].includes(t.kind) ? redo : null)),
        t.kind === "guard" && guardExtras(t),
        t.kind === "chest" && chestExtras(t),
        acts,
      ]
        .flat()
        .filter(Boolean),
    );
  };

  // ---- the list of things ----
  let listSig = "";
  // every thing in the level, grouped by what it is; a click selects and shows it
  const buildThings = () => {
    const q = $("thingFilter").value.toLowerCase(),
      all = E.things().filter(t => t.id === t.owner.join("/") || t.kind === "light"),
      sig = all.map(t => t.id + t.label).join() + q + st.sel.join() + st.setup;
    if (sig === listSig) return;
    listSig = sig;
    const groups = {};
    for (const t of all)
      if (!q || (t.kind + " " + t.label).toLowerCase().includes(q)) (groups[t.layer] = groups[t.layer] || []).push(t);
    $("things").replaceChildren(
      ...Object.entries(groups).map(([layer, list]) =>
        h(
          "details",
          { open: layer !== "floor" || list.length < 12 },
          h("summary", {}, `${layer} `, h("small", {}, String(list.length))),
          ...list.map(t => {
            const [x, y] = t.get();
            return h(
              "div",
              {
                class: "item" + (st.sel.includes(t.id) ? " on" : ""),
                onclick: e => E.selectIds([t.id], e.shiftKey),
                onmouseenter: () => ((E.ui.hover = t.id), E.redraw()),
                onmouseleave: () => ((E.ui.hover = null), E.redraw()),
                ondblclick: () => E.centerOn(t),
              },
              h("span", {}, t.label),
              h("small", {}, `${(+x).toFixed(1)}, ${(+y).toFixed(1)}`),
            );
          }),
        ),
      ),
      ...(st.level.people
        ? [
            h(
              "details",
              {},
              h("summary", {}, "people ", h("small", {}, String(st.level.people.length))),
              ...st.level.people.map(p =>
                h(
                  "div",
                  { class: "item static" },
                  h("span", {}, p.name || p.id),
                  h("small", {}, `${p.role || ""} ${p.tasks?.length || 0} tasks`),
                ),
              ),
            ),
          ]
        : []),
    );
  };

  // ---- level settings ----
  const SCALARS = [
    { k: "name", label: "name", t: "text" },
    { k: "id", label: "id", t: "text" },
    { k: "w", label: "width", t: "int", min: 4 },
    { k: "h", label: "height", t: "int", min: 4 },
    { k: "walls", label: "walls", t: "select", opts: Object.keys(WV), opt: true },
    N("ceil", "ceiling", { opt: true }),
    N("amb", "ambient"),
    N("gain", "gain"),
    N("seed", "seed", { step: 1, opt: true }),
    N("dress", "dressing", { opt: true }),
    N("dust", "dust", { step: 1, opt: true }),
  ];
  const AIR = [
    N(["air", "fog"], "fog", { step: 0.01 }),
    N(["air", "dens"], "density", { step: 0.01 }),
    N(["air", "hi"], "haze lift", { step: 0.01, opt: true }),
    N(["air", "hr"], "haze reach", { step: 0.01, opt: true }),
    { k: ["air", "fc"], label: "fog colour", t: "color" },
    { k: ["air", "lc"], label: "light colour", t: "color" },
  ];
  const HANDLED = new Set([
    "id",
    "name",
    "w",
    "h",
    "rects",
    "doors",
    "pillars",
    "glass",
    "props",
    "lamps",
    "lights",
    "work",
    "talks",
    "setups",
    "stash",
    "chests",
    "wait",
    "console",
    "helm",
    "boardExit",
    "strongbox",
    "airlock",
    "cabin",
    "spawn",
    "walls",
    "ceil",
    "air",
    "amb",
    "gain",
    "seed",
    "dress",
    "dust",
  ]);
  let levelKey = "";
  // the level tab: scalar settings, air, setup helpers, and a JSON box for the keys with no form
  const buildLevel = () => {
    const key = st.slot + JSON.stringify(Object.keys(st.level));
    if (key === levelKey) return syncs2.forEach(s => s());
    levelKey = key;
    syncs2 = [];
    const L = st.level,
      onId = () => (E.saveDraft(), buildTop()),
      jsonKeys = Object.keys(L).filter(k => !HANDLED.has(k)),
      area = h("textarea", { rows: 10, spellcheck: false }),
      pick = select(jsonKeys.length ? jsonKeys : [""], jsonKeys[0] || "", v => (area.value = JSON.stringify(L[v], null, 1)));
    area.value = jsonKeys.length ? JSON.stringify(L[jsonKeys[0]], null, 1) : "";
    $("level").replaceChildren(
      ...SCALARS.map(f => field(L, f, syncs2, f.k === "name" || f.k === "id" ? onId : null)),
      h(
        "div",
        { class: "btns" },
        h(
          "button",
          {
            onclick: () =>
              E.edit(l => {
                const b = E.bounds();
                l.w = b.w;
                l.h = b.h;
              }),
          },
          "Fit size to floor",
        ),
      ),
      h("h4", {}, "Air"),
      ...(L.air ? AIR.map(f => field(L, f, syncs2)) : [h("p", { class: "empty" }, "No air settings.")]),
      h("h4", {}, "Other data ", h("small", {}, "kept as it is; edit as JSON")),
      pick,
      area,
      h(
        "div",
        { class: "btns" },
        h(
          "button",
          {
            onclick: () => {
              try {
                const v = JSON.parse(area.value);
                E.edit(l => (l[pick.value] = v));
              } catch (e) {
                E.toast("That JSON does not parse: " + e.message);
              }
            },
          },
          "Apply",
        ),
      ),
    );
  };
  let syncs2 = [];
  // the size that holds all floor, doors and glass with a wall round it
  E.bounds = () => {
    const L = st.level,
      pts = [...(L.rects || []).flatMap(r => [[r[2], r[3]]]), ...(L.doors || []), ...(L.glass || []), ...(L.pillars || [])];
    return { w: Math.max(4, ...pts.map(p => p[0] + 2)), h: Math.max(4, ...pts.map(p => p[1] + 2)) };
  };

  // ---- layers ----
  const LAYER_NAMES = {
    floor: "floor",
    grid: "grid",
    doors: "doors",
    pillars: "pillars",
    glass: "glass",
    props: "props",
    lamps: "lamps",
    lights: "moving lights",
    work: "work spots",
    talks: "talk pairs",
    guards: "guards",
    routes: "patrols and duty routes",
    people: "people spots",
    containers: "chests, stash, bench",
    special: "spawn, console, helm...",
    zones: "sound zones",
    labels: "labels",
  };
  // the checkboxes that show or hide each group
  const buildLayers = () => {
    $("layers").replaceChildren(
      ...Object.entries(LAYER_NAMES).map(([k, name]) =>
        h(
          "label",
          { class: "row check" },
          h("input", {
            type: "checkbox",
            checked: E.layers[k],
            onchange: e => ((E.layers[k] = e.target.checked), E.store.set("layers", JSON.stringify(E.layers)), E.redraw()),
          }),
          h("span", {}, name),
        ),
      ),
      h(
        "div",
        { class: "btns" },
        h(
          "button",
          { onclick: () => Object.keys(E.layers).forEach(k => (E.layers[k] = true)) || buildLayers() || E.redraw() },
          "All on",
        ),
      ),
    );
  };

  // ---- top bar ----
  // the level and setup pickers and the buttons that depend on them
  const buildTop = () => {
    const slots = $("slot");
    slots.replaceChildren(
      ...st.slots.map(s =>
        h(
          "option",
          { value: s, selected: s === st.slot },
          `${s === st.slot ? st.level.id : (st.files[s] || {}).id}  ${E.hasDraft(s) ? "*" : ""}`,
        ),
      ),
    );
    const setups = st.level.setups || [];
    $("setup").replaceChildren(
      ...(setups.length ? setups : [{ name: "(no guards yet)" }]).map((s, i) =>
        h("option", { value: i, selected: i === st.setup }, `${i + 1}. ${s.name} (${s.foes?.length || 0})`),
      ),
    );
    $("revert").disabled = !E.hasDraft(st.slot);
    $("delLevel").hidden = !st.custom.includes(st.slot);
    $("undo").disabled = !st.undo[st.slot]?.length;
    $("redo").disabled = !st.redo[st.slot]?.length;
    $("draftTag").textContent = E.hasDraft(st.slot) ? "draft saved" : "same as file";
    $("draftTag").className = E.hasDraft(st.slot) ? "tag on" : "tag";
    $("nets").replaceChildren(
      ...[...new Set((st.level.setups || []).flatMap(s => s.foes.map(f => f.net)).filter(Boolean))].map(n =>
        h("option", { value: n }),
      ),
    );
  };

  // refresh every panel after the data or the selection changed
  E.refreshUi = () => {
    if (!st.level) return;
    buildTop();
    buildTools();
    buildOptions();
    buildPalette();
    buildInspector();
    buildThings();
    buildLevel();
    $("thingCount").textContent = String(E.things().length);
    E.updateStatus?.();
    $("tip").hidden = true;
  };
  // the selection changed (add: shift-click toggles)
  E.selectIds = (ids, add) => {
    st.sel = add ? [...new Set([...st.sel, ...ids])].filter(id => !(st.sel.includes(id) && ids.includes(id))) : ids;
    E.refreshUi();
    E.redraw();
  };
  // pan so a thing sits in the middle
  E.centerOn = t => {
    const [x, y] = t.get();
    E.view.x = x - $("map").clientWidth / E.view.s / 2;
    E.view.y = y - $("map").clientHeight / E.view.s / 2;
    E.redraw();
  };
  // build the parts that do not change with the data
  E.initUi = () => {
    buildLayers();
    $("palFilter").oninput = buildPalette;
    $("thingFilter").oninput = () => ((listSig = ""), buildThings());
    document.querySelectorAll(".tabs button").forEach(b =>
      b.addEventListener("click", () => {
        document.querySelectorAll(".tabs button").forEach(x => x.classList.toggle("on", x === b));
        document.querySelectorAll(".tab").forEach(x => x.classList.toggle("on", x.id === b.dataset.tab));
      }),
    );
  };
})();
