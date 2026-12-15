// ===== editor: drawing the top-down map =====
(() => {
  const E = EDITOR,
    st = E.st;
  const COL = {
    bg: "#0d0e16",
    wall: "#12131d",
    floor: "#313a5c",
    edge: "#94b0c2",
    grid: "148,176,194",
    sel: "#ffffff",
    hot: "#73eff7",
  };
  const SPOT = { console: "#73eff7", watch: "#ffcd75", inspect: "#a7f070", rest: "#b48cff" };
  const NETS = ["#ff6b6b", "#ffcd75", "#a7f070", "#73eff7", "#b48cff", "#ff9ed2", "#f4a261", "#8ecae6"];
  const CAT = {
    cargo: ["crate", "crateM", "stack", "barrel", "spool", "cart", "package", "chest", "barrier"],
    tech: [
      "console",
      "generator",
      "tanks",
      "medpod",
      "gvat",
      "lectern",
      "seat",
      "vending",
      "pipes",
      "pipes2",
      "duct",
      "acunit",
      "jbox",
      "pilaster",
      "closet",
      "closetOpen",
      "closetDoor",
    ],
    furniture: [
      "bench",
      "table",
      "counter",
      "shelf",
      "bunk",
      "stool",
      "lockers",
      "backbar",
      "planter",
      "brazier",
      "pendant",
      "barA",
      "barB",
      "barC",
      "barD",
    ],
  };
  const CATCOL = { cargo: "#c58b4a", tech: "#4f86c6", furniture: "#a89463", other: "#7d8697" };
  E.layers = Object.fromEntries(
    "floor grid doors pillars glass props lamps lights work talks guards routes people containers special zones labels"
      .split(" ")
      .map(k => [k, k !== "zones"]),
  );
  E.view = { x: 0, y: 0, s: 20 };
  E.ui = { cursor: null, box: null, ghost: null };
  let cv, g, W, H;
  const sizes = {};
  // a model's size in cells as the game sees it, and its footprint for a facing (fitProp from the game's own code)
  E.propSize = (m, fa = 0) => {
    const M = PROP_M[m];
    if (!M) return null;
    const p = { m, fa };
    fitProp(p);
    return { M, w: M.X * M.s, d: M.Y * M.s, h: M.Z * M.s, hx: p.hx, hy: p.hy };
  };
  // the model names, with their size in cells, for the palette
  E.propList = () =>
    Object.keys(PROP_M)
      .sort()
      .map(m => ((sizes[m] = sizes[m] || E.propSize(m)), { m, ...sizes[m] }));
  // a model's colour by what it is
  const catOf = m => CATCOL[Object.keys(CAT).find(k => CAT[k].includes(m)) || "other"];
  E.catColor = catOf;
  E.toWorld = (px, py) => [E.view.x + px / E.view.s, E.view.y + py / E.view.s];
  const X = x => (x - E.view.x) * E.view.s,
    Y = y => (y - E.view.y) * E.view.s,
    R = r => r * E.view.s;
  // the net colours: the nets of the open setup in the order they appear
  const netColor = net => {
    if (!net || net === "unvoted") return "#94b0c2";
    const nets = [...new Set((E.setup()?.foes || []).map(f => f.net).filter(n => n && n !== "unvoted"))];
    return NETS[Math.max(0, nets.indexOf(net)) % NETS.length];
  };
  E.netColor = netColor;
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  // text with a dark rim so it reads on any floor
  const label = (s, x, y, color = "#dfe8f0", size = 11, align = "center") => {
    g.font = `${size}px "JetBrains Mono", ui-monospace, Menlo, monospace`;
    g.textAlign = align;
    g.textBaseline = "middle";
    g.lineWidth = 3;
    g.strokeStyle = "rgba(10,11,18,0.9)";
    g.strokeText(s, x, y);
    g.fillStyle = color;
    g.fillText(s, x, y);
  };
  // a line from (x0, y0) to (x1, y1) in cells, with an arrow head in the middle if asked
  const line = (x0, y0, x1, y1, color, w = 1.5, dash = null, arrow = false) => {
    g.save();
    g.strokeStyle = color;
    g.fillStyle = color;
    g.lineWidth = w;
    g.setLineDash(dash || []);
    g.beginPath();
    g.moveTo(X(x0), Y(y0));
    g.lineTo(X(x1), Y(y1));
    g.stroke();
    if (arrow) {
      const a = Math.atan2(y1 - y0, x1 - x0),
        mx = X((x0 + x1) / 2),
        my = Y((y0 + y1) / 2),
        k = 5 + w;
      g.setLineDash([]);
      g.beginPath();
      g.moveTo(mx + Math.cos(a) * k, my + Math.sin(a) * k);
      g.lineTo(mx + Math.cos(a + 2.5) * k, my + Math.sin(a + 2.5) * k);
      g.lineTo(mx + Math.cos(a - 2.5) * k, my + Math.sin(a - 2.5) * k);
      g.fill();
    }
    g.restore();
  };
  // a circle of r cells (screen pixels if px)
  const circle = (x, y, r, fill, stroke, w = 1.5, px = false) => {
    g.beginPath();
    g.arc(X(x), Y(y), px ? r : R(r), 0, 7);
    if (fill) ((g.fillStyle = fill), g.fill());
    if (stroke) ((g.lineWidth = w), (g.strokeStyle = stroke), g.stroke());
  };
  // is the map zoomed in far enough for the long labels
  const detail = () => E.view.s >= 30;
  // a small badge with a letter at a point
  const badge = (x, y, ch, color, size = 9) => {
    const r = Math.max(size, R(0.28));
    circle(x, y, r, color, "rgba(10,11,18,0.9)", 1.5, true);
    g.font = `bold ${Math.round(r * 1.2)}px "JetBrains Mono", monospace`;
    g.fillStyle = "#0d0e16";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(ch, X(x), Y(y) + 1);
  };
  // a facing tick from a point, len cells long
  const tick = (x, y, fa, len, color, w = 2) => line(x, y, x + Math.cos(fa) * len, y + Math.sin(fa) * len, color, w);
  // the four corners of a prop's turned box, front edge first
  const propCorners = (x, y, fa, wd, dp) => {
    const f = [Math.cos(fa), Math.sin(fa)],
      p = [-f[1], f[0]];
    return [
      [dp, wd],
      [dp, -wd],
      [-dp, -wd],
      [-dp, wd],
    ].map(([a, b]) => [x + f[0] * a + p[0] * b, y + f[1] * a + p[1] * b]);
  };
  E.propCorners = propCorners;
  // a closed outline through points in cells
  const poly = (pts, fill, stroke, w = 1.5, dash = null) => {
    g.save();
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
    g.closePath();
    if (fill) ((g.fillStyle = fill), g.fill());
    if (stroke) ((g.lineWidth = w), (g.strokeStyle = stroke), g.setLineDash(dash || []), g.stroke());
    g.restore();
  };
  // a box of cells [x0, y0, x1, y1] (inclusive)
  const cellBox = (b, fill, stroke, w = 1.5, dash = null) =>
    poly(
      [
        [b[0], b[1]],
        [b[2] + 1, b[1]],
        [b[2] + 1, b[3] + 1],
        [b[0], b[3] + 1],
      ],
      fill,
      stroke,
      w,
      dash,
    );

  // ---- the floor, walls and grid ----
  // which cells are open floor
  const floorMask = L => {
    const m = new Uint8Array(L.w * L.h);
    for (const [x0, y0, x1, y1] of L.rects || [])
      for (let y = Math.max(0, y0); y <= Math.min(L.h - 1, y1); y++)
        for (let x = Math.max(0, x0); x <= Math.min(L.w - 1, x1); x++) m[y * L.w + x] = 1;
    return m;
  };
  // walls as a dark block with floor on top, and a lit edge where floor meets wall
  const drawFloor = L => {
    g.fillStyle = COL.bg;
    g.fillRect(0, 0, W, H);
    poly(
      [
        [0, 0],
        [L.w, 0],
        [L.w, L.h],
        [0, L.h],
      ],
      COL.wall,
    );
    if (!E.layers.floor) return;
    const m = floorMask(L),
      s = E.view.s;
    g.fillStyle = COL.floor;
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (m[y * L.w + x]) g.fillRect(X(x), Y(y), s + 0.5, s + 0.5);
    g.strokeStyle = "rgba(148,176,194,0.75)";
    g.lineWidth = 1.5;
    g.beginPath();
    const open = (x, y) => x >= 0 && y >= 0 && x < L.w && y < L.h && m[y * L.w + x];
    for (let y = 0; y < L.h; y++)
      for (let x = 0; x < L.w; x++) {
        if (!m[y * L.w + x]) continue;
        if (!open(x, y - 1)) (g.moveTo(X(x), Y(y)), g.lineTo(X(x + 1), Y(y)));
        if (!open(x, y + 1)) (g.moveTo(X(x), Y(y + 1)), g.lineTo(X(x + 1), Y(y + 1)));
        if (!open(x - 1, y)) (g.moveTo(X(x), Y(y)), g.lineTo(X(x), Y(y + 1)));
        if (!open(x + 1, y)) (g.moveTo(X(x + 1), Y(y)), g.lineTo(X(x + 1), Y(y + 1)));
      }
    g.stroke();
  };
  // the cell grid (every fifth cell a little stronger) and the ruler numbers
  const drawGrid = L => {
    const s = E.view.s;
    if (E.layers.grid && s >= 7) {
      for (let i = 0; i <= Math.max(L.w, L.h); i++) {
        const a = i % 10 === 0 ? 0.3 : i % 5 === 0 ? 0.18 : 0.07;
        g.strokeStyle = `rgba(${COL.grid},${a})`;
        g.lineWidth = 1;
        g.beginPath();
        if (i <= L.w) (g.moveTo(Math.round(X(i)) + 0.5, Y(0)), g.lineTo(Math.round(X(i)) + 0.5, Y(L.h)));
        if (i <= L.h) (g.moveTo(X(0), Math.round(Y(i)) + 0.5), g.lineTo(X(L.w), Math.round(Y(i)) + 0.5));
        g.stroke();
      }
    }
    const step = [1, 2, 5, 10].find(k => k * s >= 30) || 10;
    for (let i = 0; i <= Math.max(L.w, L.h); i += step) {
      if (i <= L.w) label(String(i), X(i), Math.max(10, Y(0) - 9), "rgba(148,176,194,0.85)", 10);
      if (i <= L.h) label(String(i), Math.max(12, X(0) - 12), Y(i), "rgba(148,176,194,0.85)", 10);
    }
  };
  // the sound zones of the level (js/02b-acoustics.js), faint boxes with their names
  const drawZones = L => {
    for (const z of L.acoustics?.zones || []) {
      const hue = [...z.name].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 360;
      cellBox(z.r, `hsla(${hue},60%,60%,0.1)`, `hsla(${hue},60%,70%,0.6)`, 1, [4, 3]);
      label(
        `${z.name}${z.room ? " / " + z.room : ""}${z.floor ? " / " + z.floor : ""}`,
        X(z.r[0]) + 4,
        Y(z.r[1]) + 8,
        `hsl(${hue},70%,75%)`,
        9,
        "left",
      );
    }
  };

  // ---- doors, pillars, glass ----
  // doors, pillars and glass panes on their cells
  const drawCells = L => {
    const m = floorMask(L),
      doors = new Set((L.doors || []).map(c => c[0] + "," + c[1]));
    const open = (x, y) => (x >= 0 && y >= 0 && x < L.w && y < L.h && m[y * L.w + x]) || doors.has(x + "," + y);
    if (E.layers.glass)
      for (const [x, y] of L.glass || []) {
        cellBox([x, y, x, y], "rgba(115,239,247,0.25)", "#73eff7", 1.5);
        for (const k of [0.25, 0.5, 0.75]) line(x + k, y + 0.08, x + k, y + 0.92, "rgba(115,239,247,0.55)", 1);
      }
    if (E.layers.doors)
      for (const [x, y] of L.doors || []) {
        const sideways = open(x - 1, y) && open(x + 1, y);
        cellBox([x, y, x, y], "rgba(255,205,117,0.18)", "rgba(255,205,117,0.5)", 1);
        const [a, b] = sideways
          ? [
              [0.5, 0.1],
              [0.5, 0.9],
            ]
          : [
              [0.1, 0.5],
              [0.9, 0.5],
            ];
        line(x + a[0], y + a[1], x + b[0], y + b[1], "#ffcd75", Math.max(3, R(0.16)));
      }
    if (E.layers.pillars)
      for (const [x, y] of L.pillars || []) {
        circle(x + 0.5, y + 0.5, 0.36, "#59627a", "#c4d0dc", 1.5);
        circle(x + 0.5, y + 0.5, 0.14, "#2a2f42");
      }
  };

  // ---- lights ----
  // the pool of light each lamp throws, in its own colour: reach r, brightness i
  const drawGlows = L => {
    if (!E.layers.lamps && !E.layers.lights) return;
    g.save();
    g.globalCompositeOperation = "screen";
    const pool = (x, y, r, c, i) => {
      const gr = g.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), R(r));
      gr.addColorStop(0, rgba(c, Math.min(0.5, 0.06 + i * 0.26)));
      gr.addColorStop(1, rgba(c, 0));
      g.fillStyle = gr;
      g.beginPath();
      g.arc(X(x), Y(y), R(r), 0, 7);
      g.fill();
    };
    if (E.layers.lamps) for (const l of L.lamps || []) pool(l.x, l.y, l.r, l.c, l.i);
    if (E.layers.lights)
      for (const l of L.lights || []) {
        if (l.k === "sweep") for (const p of [l.a, l.b]) pool(p[0], p[1], l.r, l.c, l.i * 0.7);
        else pool(l.x, l.y, l.r, l.c, l.i * 0.7);
      }
    g.restore();
  };
  // lamp centres with their reach ring
  const drawLamps = L => {
    if (!E.layers.lamps) return;
    for (const l of L.lamps || []) {
      circle(l.x, l.y, l.r, null, rgba(l.c, 0.55), 1, false);
      circle(l.x, l.y, 5 + Math.min(1.5, l.i) * 2.5, rgba(l.c, 1), "rgba(10,11,18,0.9)", 1.5, true);
      if (l.fl) label("~", X(l.x) + 11, Y(l.y) - 8, "#ffcd75", 12);
      if (E.layers.labels && E.view.s >= 16)
        label(`r${l.r} i${l.i}${l.hang ? " hang" : ""}`, X(l.x), Y(l.y) + 15, rgba(l.c, 1), 9);
    }
  };
  // searchlights, power cycles and alarm beacons
  const drawLights = L => {
    if (!E.layers.lights) return;
    for (const l of L.lights || []) {
      const c = rgba(l.c, 1);
      if (l.k === "sweep") {
        g.save();
        g.lineCap = "round";
        g.strokeStyle = rgba(l.c, 0.12);
        g.lineWidth = R(l.r * 2);
        g.beginPath();
        g.moveTo(X(l.a[0]), Y(l.a[1]));
        g.lineTo(X(l.b[0]), Y(l.b[1]));
        g.stroke();
        g.restore();
        line(l.a[0], l.a[1], l.b[0], l.b[1], c, 2, [7, 5], true);
        l.a && badge(l.a[0], l.a[1], "A", c, 8);
        badge(l.b[0], l.b[1], "B", c, 8);
        if (E.layers.labels)
          label(detail() ? `sweep, speed ${l.sp}` : "sweep", X((l.a[0] + l.b[0]) / 2), Y((l.a[1] + l.b[1]) / 2) - 12, c, 10);
      } else {
        circle(l.x, l.y, l.r, null, rgba(l.c, 0.5), 1, false);
        const alarm = l.k === "alarm";
        badge(l.x, l.y, alarm ? "!" : "C", alarm ? "#ff5a4a" : c, 8);
        if (E.layers.labels)
          label(
            alarm ? "alarm" : detail() ? `cycle ${l.on}s on / ${l.off}s off, ph ${l.ph}` : "cycle",
            X(l.x),
            Y(l.y) + 17,
            c,
            9,
          );
      }
    }
  };

  // ---- props ----
  // props as their real boxes, turned to face, with the collision box dashed when it differs
  const drawProps = L => {
    if (!E.layers.props) return;
    for (const [m, x, y, fa] of L.props || []) {
      const z = (sizes[m] = sizes[m] || E.propSize(m)),
        col = catOf(m);
      if (!z) {
        circle(x, y, 0.3, null, "#ff5a4a");
        label("?" + m, X(x), Y(y), "#ff5a4a", 10);
        continue;
      }
      const c = propCorners(x, y, fa || 0, z.w / 2, z.d / 2);
      poly(c, col + "cc", "rgba(10,11,18,0.95)", 1.5);
      line(c[0][0], c[0][1], c[1][0], c[1][1], "#f4f4f4", 2.5);
      const f = E.propSize(m, fa || 0),
        off = Math.abs(Math.sin(2 * (fa || 0))) > 0.02;
      if (off) cellBox([x - f.hx, y - f.hy, x + f.hx - 1, y + f.hy - 1], null, "rgba(255,255,255,0.4)", 1, [3, 3]);
      if (E.layers.labels) {
        const size = Math.min(11, Math.max(8, R(0.28)));
        g.font = `${size}px "JetBrains Mono", monospace`;
        const fits = g.measureText(m).width + 4 < Math.max(z.w, z.d) * E.view.s;
        if (fits) label(m, X(x), Y(y), "#fff", size);
        else if (detail()) label(m, X(x), Y(y) - R(Math.max(z.w, z.d) / 2) - 8, "#dfe8f0", 9);
      }
    }
  };

  // ---- spots, routes, guards ----
  // a spot with a facing tick, a letter and its name
  const spot = (x, y, fa, color, ch, name) => {
    if (fa !== undefined) tick(x, y, fa, 0.65, color, 2.5);
    badge(x, y, ch, color, 8);
    if (name && E.layers.labels && E.view.s >= 12) label(name, X(x), Y(y) + 16, color, 9);
  };
  // the places a guard's duties lead to (a work spot, a point, a talk spot), in order
  E.dutyStops = (L, f) =>
    (f.duties || []).map(d => {
      const pt = E.dutyPoint(d),
        w = L.work?.[d],
        t = /^talk:([^:]+):(\d)$/.exec(d);
      if (pt) return { d, x: pt[0], y: pt[1] };
      if (w) return { d, x: w.x, y: w.y };
      if (t && L.talks?.[t[1]]?.[t[2]]) return { d, x: L.talks[t[1]][t[2]].x, y: L.talks[t[1]][t[2]].y };
      return { d, x: null };
    });
  // a guard's loop of points with arrows; solid for a patrol, dashed for duties
  const route = (pts, color, dash, w) => {
    pts.forEach((p, i) => i && line(pts[i - 1][0], pts[i - 1][1], p[0], p[1], color, w, dash, true));
    if (pts.length > 2) line(pts[pts.length - 1][0], pts[pts.length - 1][1], pts[0][0], pts[0][1], color + "66", 1, [2, 5]);
  };
  // routes of the open setup's guards: patrols, and duties walked out as dashed lines
  const drawRoutes = L => {
    if (!E.layers.routes) return;
    (E.setup()?.foes || []).forEach((f, gi) => {
      const mine = st.sel.some(id => id.startsWith(`setups/${st.setup}/foes/${gi}`)),
        color = netColor(f.net),
        w = mine ? 2.5 : 1.5;
      g.globalAlpha = mine ? 1 : 0.6;
      if (f.patrol) route(f.patrol, color, null, w);
      if (f.duties) {
        const stops = E.dutyStops(L, f).filter(s => s.x !== null);
        route([[f.x, f.y], ...stops.map(s => [s.x, s.y])], color, [6, 5], w);
        stops.forEach((s, i) => {
          circle(s.x, s.y, 4.5, color, "rgba(10,11,18,0.9)", 1, true);
          if (E.layers.labels && E.view.s >= 12 && mine) label(`${i + 1} ${s.d}`, X(s.x), Y(s.y) - 11, color, 9);
        });
      }
      (f.patrol || []).forEach((p, i) => {
        circle(p[0], p[1], 4, color, "rgba(10,11,18,0.9)", 1, true);
        if (mine || E.view.s >= 20) label(String(i + 1), X(p[0]) + 8, Y(p[1]) - 8, color, 9);
      });
      g.globalAlpha = 1;
    });
  };
  // work spots, talk pairs, people's spots and hide corners
  const drawSpots = L => {
    if (E.layers.work)
      for (const [k, w] of Object.entries(L.work || {}))
        spot(
          w.x,
          w.y,
          w.fa,
          SPOT[w.kind] || "#c4d0dc",
          w.kind?.[0]?.toUpperCase() || "W",
          detail() ? `${k} (${w.kind}, ${w.t?.join("-")}s)` : k,
        );
    if (E.layers.talks)
      for (const [k, p] of Object.entries(L.talks || {})) {
        line(p[0].x, p[0].y, p[1].x, p[1].y, "#f4f4f4", 1.2, [3, 4]);
        p.forEach((s, i) => spot(s.x, s.y, s.fa, "#f4f4f4", "T", i ? null : `talk ${k}`));
      }
    if (E.layers.people) {
      const who = {};
      for (const p of L.people || []) for (const t of p.tasks || []) (who[t.at] = who[t.at] || new Set()).add(p.name || p.id);
      for (const [k, s] of Object.entries(L.market || {})) {
        if (Array.isArray(s))
          s.forEach(
            q => (
              badge(q[0], q[1], "x", "#5b8a8f", 6),
              E.layers.labels && E.view.s >= 20 && label("hide", X(q[0]), Y(q[1]) + 12, "#5b8a8f", 8)
            ),
          );
        else if (typeof s?.x === "number")
          spot(s.x, s.y, s.fa, "#4fd1c5", "p", detail() ? `${k}${who[k] ? ": " + [...who[k]].join(", ") : ""}` : null);
      }
    }
    if (E.layers.containers) {
      for (const s of L.stash || []) spot(s.x, s.y, undefined, "#d9a066", "S", s.n);
      for (const c of L.chests || []) spot(c.x, c.y, undefined, "#e0c060", "C", c.n || "chest");
      if (L.wait) spot(L.wait.x, L.wait.y, undefined, "#9ec5a0", "W", L.wait.n || "wait");
    }
    if (E.layers.special) {
      const one = {
        console: ["K", "#73eff7"],
        helm: ["H", "#8ecae6"],
        boardExit: ["X", "#a7f070"],
        strongbox: ["$", "#ffcd75"],
        airlock: ["A", "#ff9ed2"],
      };
      for (const [k, [ch, col]] of Object.entries(one)) if (L[k]) spot(L[k].x, L[k].y, undefined, col, ch, L[k].n || k);
      if (L.airlock?.wall)
        line(L.airlock.x, L.airlock.y, L.airlock.wall[0] + 0.5, L.airlock.wall[1] + 0.5, "#ff9ed2", 1.5, [3, 3]);
      for (const k of ["helm", "bunk", "locker"])
        if (L.cabin?.[k]) spot(L.cabin[k].x, L.cabin[k].y, undefined, "#8ecae6", k[0], "cabin " + k);
      if (L.view?.at) {
        line(
          L.view.at[0],
          L.view.at[1],
          L.view.at[0] + Math.cos(L.view.face) * 1.2,
          L.view.at[1] + Math.sin(L.view.face) * 1.2,
          "#73eff7",
          2,
          [4, 3],
          true,
        );
        if (E.layers.labels) label("window view", X(L.view.at[0]), Y(L.view.at[1]) + 12, "#73eff7", 9);
      }
      if (L.spawn) {
        const [x, y, fa] = L.spawn;
        poly(
          propCorners(x, y, fa || 0, 0.28, 0.4)
            .slice(0, 2)
            .concat([[x - Math.cos(fa || 0) * 0.3, y - Math.sin(fa || 0) * 0.3]]),
          "#a7f070",
          "#0d0e16",
          1.5,
        );
        if (E.layers.labels) label("spawn", X(x), Y(y) + 19, "#a7f070", 10);
      }
    }
  };
  // guards: a body in its net's colour, facing wedge, heavy ring, elite star, name
  const drawGuards = () => {
    if (!E.layers.guards) return;
    for (const f of E.setup()?.foes || []) {
      const col = netColor(f.net),
        fa = f.fa || 0,
        r = f.heavy ? 0.42 : 0.32;
      g.save();
      g.beginPath();
      g.moveTo(X(f.x), Y(f.y));
      g.arc(X(f.x), Y(f.y), R(1.3), fa - 0.5, fa + 0.5);
      g.closePath();
      g.fillStyle = col + "33";
      g.fill();
      g.restore();
      circle(f.x, f.y, r, col, "#0d0e16", 2);
      if (f.heavy) circle(f.x, f.y, r + 0.1, null, "#ffffff", 2.5);
      tick(f.x, f.y, fa, r + 0.35, "#0d0e16", 3);
      tick(f.x, f.y, fa, r + 0.35, "#ffffff", 1.5);
      const tags = [f.heavy && "H", (f.elite || f.boss) && (f.boss ? "B" : "E"), f.thermal && "t"].filter(Boolean).join("");
      if (tags) label(tags, X(f.x) + R(r) + 6, Y(f.y) - R(r) - 2, "#ffcd75", 10, "left");
      if (E.layers.labels) label(f.name || "Guard", X(f.x), Y(f.y) - R(r) - 9, col, 11);
    }
  };

  // ---- selection, handles and tools ----
  // the grips on the selection: a facing handle on a turnable thing, corners on a floor box
  E.handlesFor = () => {
    const sel = E.selected();
    if (sel.length !== 1) return [];
    const t = sel[0];
    if (t.kind === "rect") {
      const r = t.node;
      return [
        [r[0], r[1]],
        [r[2] + 1, r[1]],
        [r[2] + 1, r[3] + 1],
        [r[0], r[3] + 1],
      ].map(([x, y], i) => ({ type: "corner", i, x, y }));
    }
    if (!t.setFa) return [];
    const [x, y] = t.get(),
      fa = t.fa(),
      d = t.kind === "prop" ? (E.propSize(t.node[0], fa)?.d || 0.5) / 2 + 0.6 : 1.1;
    return [{ type: "fa", x: x + Math.cos(fa) * d, y: y + Math.sin(fa) * d, cx: x, cy: y }];
  };
  // an outline around a thing: its box for props and cells, a ring for points
  const outline = (t, color, w) => {
    const [x, y] = t.get();
    if (t.kind === "rect") cellBox(t.node, null, color, w);
    else if (t.snap === "cell") cellBox([x, y, x, y], null, color, w);
    else if (t.kind === "prop" && sizes[t.node[0]])
      poly(propCorners(x, y, t.fa(), sizes[t.node[0]].w / 2 + 0.05, sizes[t.node[0]].d / 2 + 0.05), null, color, w);
    else circle(x, y, 13, null, color, w, true);
  };
  // outlines for the selection and the thing under the mouse, handles, and what the current tool would place
  const drawOverlay = () => {
    const hot = E.byId(E.ui.hover);
    if (hot && !st.sel.includes(hot.id)) outline(hot, COL.hot, 2);
    for (const t of E.selected()) outline(t, COL.sel, 2.5);
    for (const h of E.handlesFor()) {
      if (h.type === "fa") line(h.cx, h.cy, h.x, h.y, COL.hot, 1, [3, 3]);
      circle(h.x, h.y, 5.5, COL.hot, "#0d0e16", 1.5, true);
    }
    const u = E.ui;
    if (u.box) cellBox(u.box.cells, u.box.fill, u.box.stroke, 2, [6, 4]);
    if (u.rubber) {
      const [a, b] = u.rubber;
      g.strokeStyle = COL.hot;
      g.fillStyle = "rgba(115,239,247,0.1)";
      g.lineWidth = 1;
      g.setLineDash([4, 3]);
      g.fillRect(X(a[0]), Y(a[1]), X(b[0]) - X(a[0]), Y(b[1]) - Y(a[1]));
      g.strokeRect(X(a[0]), Y(a[1]), X(b[0]) - X(a[0]), Y(b[1]) - Y(a[1]));
      g.setLineDash([]);
    }
    if (u.ghost) u.ghost(g, { X, Y, R, poly, circle, cellBox, line, tick, propCorners });
  };

  // draw the whole map
  const draw = () => {
    const L = st.level;
    if (!L) return;
    g.setTransform(E.dpr, 0, 0, E.dpr, 0, 0);
    drawFloor(L);
    if (E.layers.zones) drawZones(L);
    drawCells(L);
    drawGlows(L);
    drawProps(L);
    drawGrid(L);
    drawRoutes(L);
    drawSpots(L);
    drawLights(L);
    drawLamps(L);
    drawGuards();
    drawOverlay();
  };
  let queued = false;
  // ask for a redraw on the next frame
  E.redraw = () => {
    if (queued || !cv) return;
    queued = true;
    requestAnimationFrame(() => ((queued = false), draw()));
  };
  // match the canvas to its box on screen
  E.resize = () => {
    E.dpr = window.devicePixelRatio || 1;
    if (W) {
      E.view.x += (W - cv.clientWidth) / 2 / E.view.s;
      E.view.y += (H - cv.clientHeight) / 2 / E.view.s;
    }
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width = Math.round(W * E.dpr);
    cv.height = Math.round(H * E.dpr);
    E.redraw();
  };
  // bring the whole level into view
  E.fitView = () => {
    const L = st.level;
    if (!cv || !L) return;
    const s = Math.max(4, Math.min(60, Math.min((W - 60) / L.w, (H - 60) / L.h)));
    E.view = { s, x: L.w / 2 - W / s / 2, y: L.h / 2 - H / s / 2 };
    E.redraw();
  };
  // set up the canvas
  E.initDraw = canvas => {
    cv = canvas;
    g = cv.getContext("2d");
    new ResizeObserver(E.resize).observe(cv);
    E.resize();
    E.fitView();
  };
})();
