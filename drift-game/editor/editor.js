// ===== editor: mouse and keyboard on the map, the top bar, and start-up =====
// The play-test step reads the level from here: the current level's plain data, as the game's addLevel would get it
function editorLevelData() {
  return EDITOR.editorLevelData();
}
(() => {
  const E = EDITOR,
    st = E.st,
    $ = id => document.getElementById(id);
  let cv,
    drag = null,
    space = false;

  // the mouse in cells
  const mouseW = e => {
    const r = cv.getBoundingClientRect();
    return E.toWorld(e.clientX - r.left, e.clientY - r.top);
  };
  // a point as the tool would put it: a tenth of a cell, or free with Alt
  const snapPt = ([x, y], alt) => [E.snap(x, alt), E.snap(y, alt)];
  // where a thing sits on the map (the middle of its cell or box)
  const centre = t => {
    const [x, y] = t.get();
    if (t.kind === "rect") return [(t.node[0] + t.node[2] + 1) / 2, (t.node[1] + t.node[3] + 1) / 2];
    return t.snap === "cell" ? [x + 0.5, y + 0.5] : [x, y];
  };
  const PRIORITY = { guard: 1000, patrol: 900, duty: 900, prop: 500, door: 400, pillar: 400, glass: 400, rect: 100 };
  // the thing under a point: points first, then props, cells, and floor last
  E.hitTest = ([wx, wy], filter) => {
    const tol = 11 / E.view.s;
    let best = null,
      top = -1e9;
    for (const t of E.things()) {
      if (!E.layers[t.layer] || (filter && !filter(t))) continue;
      const [cx, cy] = centre(t);
      let score = null;
      if (t.kind === "rect") {
        if (wx >= t.node[0] && wx <= t.node[2] + 1 && wy >= t.node[1] && wy <= t.node[3] + 1)
          score = PRIORITY.rect - (t.node[2] - t.node[0] + 1) * (t.node[3] - t.node[1] + 1) * 1e-3;
      } else if (t.snap === "cell") {
        if (Math.abs(wx - cx) <= 0.5 && Math.abs(wy - cy) <= 0.5) score = PRIORITY[t.kind];
      } else if (t.kind === "prop") {
        const z = E.propSize(t.node[0]),
          fa = t.fa(),
          dx = wx - cx,
          dy = wy - cy,
          a = dx * Math.cos(fa) + dy * Math.sin(fa),
          b = -dx * Math.sin(fa) + dy * Math.cos(fa);
        const [hd, hw] = z ? [z.d / 2, z.w / 2] : [0.3, 0.3];
        if (Math.abs(a) <= hd + tol / 3 && Math.abs(b) <= hw + tol / 3) score = PRIORITY.prop - Math.hypot(dx, dy);
      } else {
        const d = Math.hypot(wx - cx, wy - cy);
        if (d <= Math.max(t.kind === "guard" ? 0.4 : 0, tol)) score = (PRIORITY[t.kind] || 800) - d * 10;
      }
      if (score !== null && score > top) ((top = score), (best = t));
    }
    return best;
  };
  // is the pointer over a grip of the selection (a screen distance check)
  const handleAt = ([wx, wy]) => E.handlesFor().find(h => Math.hypot(h.x - wx, h.y - wy) * E.view.s < 10);
  // the guard a patrol is being drawn for: the selected guard (or one of its points)
  const targetGuard = () => {
    const m = /^setups\/(\d+)\/foes\/(\d+)/.exec(st.sel[0] || "");
    return m && +m[1] === st.setup ? +m[2] : null;
  };

  // ---- the ghost: what the tool would put down under the pointer ----
  const GHOST_CELL = ["floor", "carve", "door", "pillar", "glass"];
  // set what is drawn under the pointer for the current tool
  const updateGhost = (w, alt) => {
    const tool = st.tool,
      [x, y] = snapPt(w, alt),
      c = [Math.floor(w[0]), Math.floor(w[1])];
    if (GHOST_CELL.includes(tool))
      E.ui.ghost = (g, a) => a.cellBox([c[0], c[1], c[0], c[1]], "rgba(115,239,247,0.2)", "#73eff7", 1.5);
    else if (tool === "prop") {
      const z = E.propSize(E.propMode.model, E.propMode.fa);
      E.ui.ghost = (g, a) => {
        a.poly(a.propCorners(x, y, E.propMode.fa, z.w / 2, z.d / 2), "rgba(115,239,247,0.25)", "#73eff7", 2);
        a.tick(x, y, E.propMode.fa, z.d / 2 + 0.3, "#73eff7");
      };
    } else if (tool === "patrol") {
      const f = targetGuard() !== null && E.foes()[targetGuard()],
        last = f && (f.patrol?.[f.patrol.length - 1] || [f.x, f.y]);
      E.ui.ghost = (g, a) =>
        last ? a.line(last[0], last[1], x, y, "#73eff7", 1.5, [4, 4]) : a.circle(x, y, 8, null, "#73eff7", 1.5, true);
    } else if (tool === "lamp") E.ui.ghost = (g, a) => a.circle(x, y, 3, "rgba(255,190,120,0.12)", "#ffbe78", 1.5);
    else if (tool !== "select") E.ui.ghost = (g, a) => a.circle(x, y, 9, null, "#73eff7", 1.5, true);
    else E.ui.ghost = null;
  };

  // ---- tooltip ----
  const short = v => {
    if (typeof v === "number" && E.eighths(v)) return `${E.angleOf(E.eighths(v)).text}`;
    return (typeof v === "object" ? JSON.stringify(v) : String(v)).slice(0, 70);
  };
  // the lines of a thing's tooltip
  const describe = t => {
    const lines = [`${t.kind}: ${t.label}`],
      n = t.node;
    if (t.kind === "prop") {
      const z = E.propSize(n[0], n[3] || 0);
      lines.push(
        ...(z ? [`size ${E.sizeText(n[0])} cells`, `footprint +-${z.hx.toFixed(2)} x +-${z.hy.toFixed(2)}`] : ["unknown model"]),
      );
      lines.push(`at ${n[1]}, ${n[2]}  facing ${n[3]}`);
    } else if (Array.isArray(n)) lines.push(short(n));
    else for (const [k, v] of Object.entries(n)) if (k !== "wear") lines.push(`${k}: ${short(v)}`);
    return lines.join("\n");
  };
  // show the tooltip next to the pointer
  const showTip = (e, t) => {
    const tip = $("tip");
    tip.hidden = !t;
    if (!t) return;
    tip.textContent = describe(t);
    const r = $("stage").getBoundingClientRect();
    tip.style.left = Math.min(e.clientX - r.left + 16, r.width - tip.offsetWidth - 8) + "px";
    tip.style.top = Math.min(e.clientY - r.top + 16, r.height - tip.offsetHeight - 8) + "px";
  };

  // ---- pointer ----
  // finish the drag in progress
  const endDrag = () => {
    if (!drag) return;
    const d = drag;
    drag = null;
    E.ui.box = E.ui.rubber = null;
    if (d.type === "box") {
      const box = E.orderBox(d.a, d.b);
      d.tool === "floor" ? E.paintFloor(box) : E.carveFloor(box);
    } else if (d.type === "rubber") {
      const [x0, x1] = [Math.min(d.a[0], d.b[0]), Math.max(d.a[0], d.b[0])],
        [y0, y1] = [Math.min(d.a[1], d.b[1]), Math.max(d.a[1], d.b[1])];
      if (Math.hypot(x1 - x0, y1 - y0) * E.view.s > 4) {
        const ids = E.things()
          .filter(
            t =>
              t.kind !== "rect" &&
              E.layers[t.layer] &&
              ((c = centre(t)) => c[0] >= x0 && c[0] <= x1 && c[1] >= y0 && c[1] <= y1)(),
          )
          .map(t => t.id);
        E.selectIds(ids, d.add);
      }
    } else if (d.pre) E.end(d.pre);
    E.redraw();
  };
  // move the dragged things to follow the pointer
  const dragMove = (w, alt) => {
    const dx = w[0] - drag.a[0],
      dy = w[1] - drag.a[1];
    for (const it of drag.items) {
      const t = E.byId(it.id);
      if (!t) continue;
      const x = it.start[0] + dx,
        y = it.start[1] + dy;
      t.snap === "cell" ? t.set(Math.round(x), Math.round(y)) : t.set(E.snap(x, alt), E.snap(y, alt));
    }
    E.touch();
  };
  // pull a corner of a floor box to the pointer
  const dragCorner = w => {
    const t = E.byId(drag.id),
      r = t.node,
      o = [
        [r[2] + 1, r[3] + 1],
        [r[0], r[3] + 1],
        [r[0], r[1]],
        [r[2] + 1, r[1]],
      ][drag.i],
      c = [Math.round(w[0]), Math.round(w[1])];
    [r[0], r[1], r[2], r[3]] = [
      Math.min(c[0], o[0]),
      Math.min(c[1], o[1]),
      Math.max(Math.max(c[0], o[0]) - 1, Math.min(c[0], o[0])),
      Math.max(Math.max(c[1], o[1]) - 1, Math.min(c[1], o[1])),
    ];
    E.touch();
  };
  const CELLKEY = { door: "doors", pillar: "pillars", glass: "glass" };
  const PLACE = ["prop", "lamp", "light", "work", "talk", "guard", "chest", "stash", "special"];
  // a click in the map with the main button
  const press = (e, w) => {
    const tool = st.tool,
      alt = e.altKey,
      cell = [Math.floor(w[0]), Math.floor(w[1])];
    if (tool === "select") {
      const hd = handleAt(w);
      if (hd)
        return (drag =
          hd.type === "fa"
            ? { type: "fa", pre: E.begin(), id: st.sel[0], c: [hd.cx, hd.cy] }
            : { type: "corner", pre: E.begin(), id: st.sel[0], i: hd.i });
      const t = E.hitTest(w);
      if (!t) {
        if (!e.shiftKey) E.selectIds([]);
        return (drag = { type: "rubber", a: w, b: w, add: e.shiftKey });
      }
      if (e.shiftKey) return E.selectIds([t.id], true);
      if (!st.sel.includes(t.id)) E.selectIds([t.id]);
      drag = {
        type: "move",
        pre: E.begin(),
        a: w,
        still: true,
        sx: e.clientX,
        sy: e.clientY,
        items: E.selected().map(s => ({ id: s.id, start: s.get() })),
      };
    } else if (tool === "floor" || tool === "carve") drag = { type: "box", tool, a: cell, b: cell };
    else if (CELLKEY[tool]) {
      const on = !E.cellHas(CELLKEY[tool], cell[0], cell[1]);
      drag = { type: "cells", pre: E.begin(), key: CELLKEY[tool], on, last: cell.join() };
      E.setCell(CELLKEY[tool], cell[0], cell[1], on);
    } else if (tool === "patrol") {
      const g = e.shiftKey ? null : targetGuard();
      if (g === null) {
        const t = E.hitTest(w, t => t.kind === "guard");
        if (t) E.selectIds([t.id]);
      } else E.addPatrolPoint(g, ...snapPt(w, alt));
    } else if (PLACE.includes(tool)) {
      const [x, y] = snapPt(w, alt);
      E.place(tool, x, y, { model: E.propMode.model, fa: E.propMode.fa, light: E.lightMode.kind, special: E.specialMode.kind });
    }
    if (drag?.type === "box")
      E.ui.box = {
        cells: [...cell, ...cell],
        fill: tool === "floor" ? "rgba(115,239,247,0.2)" : "rgba(255,90,74,0.2)",
        stroke: tool === "floor" ? "#73eff7" : "#ff5a4a",
      };
  };
  // pointer moved while a drag is going
  const moveDrag = (e, w) => {
    const alt = e.altKey;
    if (drag.type === "pan") {
      E.view.x = drag.vx - (e.clientX - drag.sx) / E.view.s;
      E.view.y = drag.vy - (e.clientY - drag.sy) / E.view.s;
      return E.redraw();
    }
    if (drag.type === "move") {
      if (drag.still && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 4) return;
      drag.still = false;
      dragMove(w, alt);
    } else if (drag.type === "fa") {
      const t = E.byId(drag.id);
      t?.setFa(E.aim(drag.c[0], drag.c[1], w[0], w[1], alt));
      E.touch();
    } else if (drag.type === "corner") dragCorner(w);
    else if (drag.type === "box") {
      drag.b = [Math.floor(w[0]), Math.floor(w[1])];
      E.ui.box.cells = E.orderBox(drag.a, drag.b);
    } else if (drag.type === "rubber") {
      drag.b = w;
      E.ui.rubber = [drag.a, w];
    } else if (drag.type === "cells") {
      const c = [Math.floor(w[0]), Math.floor(w[1])];
      if (c.join() !== drag.last) ((drag.last = c.join()), E.setCell(drag.key, c[0], c[1], drag.on));
    }
    E.redraw();
  };
  // zoom about the pointer
  const zoom = (f, px, py) => {
    const v = E.view,
      s = Math.max(3, Math.min(120, v.s * f)),
      wx = v.x + px / v.s,
      wy = v.y + py / v.s;
    E.view = { s, x: wx - px / s, y: wy - py / s };
    E.redraw();
    updateStatus();
  };
  // the line along the bottom
  const updateStatus = (E.updateStatus = () => {
    const c = E.ui.cursor;
    $("status").textContent =
      `${c ? `x ${c[0].toFixed(2)}  y ${c[1].toFixed(2)}  cell ${Math.floor(c[0])}, ${Math.floor(c[1])}` : ""}   zoom ${E.view.s.toFixed(0)} px per cell   ${st.level.w} x ${st.level.h} cells   ${E.things().length} things`;
  });
  // wire the canvas
  const bindMap = () => {
    cv.addEventListener("contextmenu", e => e.preventDefault());
    cv.addEventListener("pointerdown", e => {
      cv.setPointerCapture(e.pointerId);
      showTip(e, null);
      if (e.button === 1 || e.button === 2 || (e.button === 0 && space)) {
        drag = { type: "pan", sx: e.clientX, sy: e.clientY, vx: E.view.x, vy: E.view.y };
        cv.style.cursor = "grabbing";
      } else if (e.button === 0) press(e, mouseW(e));
      E.redraw();
    });
    cv.addEventListener("pointermove", e => {
      const w = mouseW(e);
      E.ui.cursor = w;
      updateStatus();
      if (drag) return moveDrag(e, w);
      const hot = st.tool === "select" || st.tool === "patrol" ? E.hitTest(w) : null;
      E.ui.hover = hot?.id || null;
      showTip(e, hot);
      cv.style.cursor = space
        ? "grab"
        : st.tool === "select"
          ? handleAt(w)
            ? "pointer"
            : hot
              ? "move"
              : "default"
          : "crosshair";
      updateGhost(w, e.altKey);
      E.redraw();
    });
    cv.addEventListener("pointerup", () => {
      cv.style.cursor = space ? "grab" : "";
      endDrag();
    });
    cv.addEventListener("pointerleave", () => {
      E.ui.ghost = E.ui.hover = E.ui.cursor = null;
      showTip(null, null);
      E.redraw();
    });
    cv.addEventListener("dblclick", () => st.tool === "patrol" && E.setTool("select"));
    cv.addEventListener(
      "wheel",
      e => {
        e.preventDefault();
        const r = cv.getBoundingClientRect();
        zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX - r.left, e.clientY - r.top);
      },
      { passive: false },
    );
  };

  // ---- keyboard ----
  // rotate the selection (and the next prop to place) by k eighths of a half turn
  const turnKey = k => {
    if (st.sel.length) E.rotateIds(st.sel, k);
    if (st.tool === "prop") E.propMode.fa = E.turn(E.propMode.fa, k);
    E.redraw();
  };
  // a key press outside the form fields
  const onKey = e => {
    if (e.target.matches("input, textarea, select") && e.key !== "Escape") return;
    if (document.querySelector("dialog[open]")) return;
    const mod = e.metaKey || e.ctrlKey,
      k = e.key.toLowerCase();
    if (mod) {
      if (k === "z") e.shiftKey ? E.redo() : E.undo();
      else if (k === "y") E.redo();
      else if (k === "d") E.duplicateIds(st.sel);
      else if (k === "a")
        E.selectIds(
          E.things()
            .filter(t => t.kind !== "rect" && E.layers[t.layer])
            .map(t => t.id),
        );
      else if (k === "s") E.toast("Drafts save by themselves. Use Export to get the file.");
      else return;
      return e.preventDefault();
    }
    if (e.key === " ") ((space = true), (cv.style.cursor = "grab"), e.preventDefault());
    else if (e.key === "Delete" || e.key === "Backspace") (E.deleteIds(st.sel), e.preventDefault());
    else if (e.key === "Escape" || e.key === "Enter") st.tool === "select" ? E.selectIds([]) : E.setTool("select");
    else if (k === "r") turnKey(e.shiftKey ? -4 : 4);
    else if (k === "q") turnKey(-1);
    else if (k === "e") turnKey(1);
    else if (e.key.startsWith("Arrow")) {
      const d = e.shiftKey ? 1 : 0.1;
      E.nudgeIds(st.sel, { ArrowLeft: -d, ArrowRight: d }[e.key] || 0, { ArrowUp: -d, ArrowDown: d }[e.key] || 0);
      e.preventDefault();
    } else if (k === "0") E.fitView();
    else if (k === "+" || k === "=" || k === "-") zoom(k === "-" ? 1 / 1.25 : 1.25, cv.clientWidth / 2, cv.clientHeight / 2);
    else if (E.TOOLS.some(t => t[2].toLowerCase() === k)) E.setTool(E.TOOLS.find(t => t[2].toLowerCase() === k)[0]);
    else return;
  };

  // ---- top bar and export ----
  // the artifact's "downloads" capability (a promise, or null where there is none)
  const downloads = Promise.resolve(window.claude?.use?.("downloads")).catch(() => null);
  // save text as a file: with the artifact's downloads capability when there is one, else a download link
  const download = async (name, text) => {
    try {
      const d = await downloads;
      if (d) return void (await d.save({ filename: name, data: text }));
    } catch (err) {
      if (err?.code === "cancelled") return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  // show the export box with some text and a file name
  const showExport = (title, text, file) => {
    $("exportTitle").textContent = title;
    $("exportText").value = text;
    $("exportDownload").textContent = "Download " + file;
    $("exportDownload").onclick = () => download(file, text);
    $("exportCopy").onclick = async () => {
      try {
        await navigator.clipboard.writeText(text);
      } catch (err) {
        $("exportText").select();
        document.execCommand("copy");
      }
      E.toast("Copied to the clipboard");
    };
    $("exportDlg").showModal();
  };
  // the text of every level that has a draft
  const draftTexts = () =>
    st.slots
      .filter(s => E.hasDraft(s))
      .map(s => E.exportText(JSON.parse(E.store.get("draft." + s))))
      .join("\n");
  // wire the buttons in the top bar and the export box
  const bindTop = () => {
    const on = (id, fn) => $(id).addEventListener("click", fn);
    $("slot").onchange = e => E.openSlot(e.target.value);
    $("setup").onchange = e => ((st.setup = +e.target.value), (st.sel = []), E.touch());
    on("setupAdd", () => {
      const n = prompt("Name of the new guard setup", "Setup " + ((st.level.setups || []).length + 1));
      n && E.setupOp("add", n);
    });
    on("setupCopy", () => E.setupOp("copy", (E.setup()?.name || "Setup") + " copy"));
    on("setupRename", () => {
      const n = E.setup() && prompt("Setup name", E.setup().name);
      n && E.setupOp("rename", n);
    });
    on("setupDelete", () => E.setup() && confirm("Delete this setup and its guards?") && E.setupOp("delete"));
    on("playtest", () => {
      // the game reads this on index.html#play=editor (js/19-main.js); same window, as popups can be blocked in a frame
      E.store.set("last", st.slot);
      const page = location.pathname.split("/").pop(),
        back = /^[\w.-]+\.html$/.test(page) ? page : "editor.html"; // the page the game returns to
      localStorage.setItem(
        "drift.editor.play",
        JSON.stringify({ level: editorLevelData(), setup: st.setup, slot: st.slot, back }),
      );
      location.href = (document.querySelector('meta[name="drift-game"]')?.content || "index.html") + "#play=editor";
    });
    on("undo", E.undo);
    on("redo", E.redo);
    on("fit", E.fitView);
    on("newLevel", E.newLevel);
    on("delLevel", () => confirm("Delete this new level and its draft?") && E.deleteCustom(st.slot));
    on("revert", () => {
      if (!confirm("Drop the draft of this level and go back to the file? (You can still undo.)")) return;
      const pre = E.begin();
      st.level = E.clone(st.files[st.slot]);
      E.end(pre);
    });
    on("export", () => showExport(`Level file: ${st.level.id}.js`, E.currentText(), st.level.id + ".js"));
    on("exportAll", () => {
      const text = draftTexts();
      text
        ? showExport("All drafts, one block per level", text, "drift-level-drafts.js")
        : E.toast("No drafts yet: nothing differs from the files.");
    });
    on("exportClose", () => $("exportDlg").close());
  };

  // start
  document.addEventListener("DOMContentLoaded", () => {
    cv = $("map");
    try {
      Object.assign(E.layers, JSON.parse(E.store.get("layers") || "{}"));
    } catch (e) {}
    E.initUi();
    E.initDraw(cv);
    bindMap();
    bindTop();
    E.init();
    document.addEventListener("keydown", onKey);
    document.addEventListener("keyup", e => e.key === " " && ((space = false), (cv.style.cursor = "")));
    window.addEventListener("blur", () => (space = false));
    updateStatus();
    E.fitView();
  });
})();
