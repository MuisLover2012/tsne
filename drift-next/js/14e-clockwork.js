// ===== clockwork (look 8): the inside of a machine. Iron plates with holes in them, and gears of brass, bronze and steel behind =====
// Everything is drawn in big pixels: one of ours is CLKW.S of the screen's. Three things are made here: a gear (clkWheel: its teeth are real,
// clkDrive turns a whole train so that they mesh), a plate (clkPlate: any shape, cut out, with thickness and worn edges), and the skins that
// css/ui8.css lays under words (clkSkins). Then a scene for each screen: clkTalk, clkShop, clkMenu, and the skills (clkTree...).
const CLKW = {
  S: 3, W: 0, H: 0, on: false, t: 0, last: 0, hot: 0, going: 0, sprites: {}, scenes: {}, still: false, stamp: "",
  ramps: {
    iron: ["#05070c", "#0b0f17", "#141a26", "#1e2736", "#33415a", "#61748f"],
    dim: ["#04060a", "#0d131d", "#1b2433", "#2c384b", "#44546f", "#667a9a"],
    brass: ["#1d0e06", "#5a3210", "#96601c", "#cc9130", "#f0c45c", "#fff0b4"],
    old: ["#150b06", "#3c220e", "#6a4318", "#946528", "#bf8e40", "#e8c47a"],
    bronze: ["#140906", "#3d1a0d", "#6e3318", "#9c5227", "#c97c40", "#f3b478"],
    steel: ["#090d13", "#222b37", "#435061", "#6d7e90", "#a2b2bf", "#e0eaec"],
    copper: ["#1f0a07", "#5c1f10", "#9c3a1a", "#d2602f", "#f79660", "#ffd2ae"],
    rust: ["#0c0706", "#21100c", "#371a13", "#4f261b", "#6c3728", "#8a4c39"],
  },
}; // prettier-ignore
for (const k in CLKW.ramps) CLKW.ramps[k] = CLKW.ramps[k].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const clkCol = (metal, i) => `rgb(${CLKW.ramps[metal][i].join()})`;
// an empty canvas
function clkCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  c.g = c.getContext("2d");
  c.g.imageSmoothingEnabled = false;
  return c;
}
// fill a canvas pixel by pixel: f(x, y) gives [r, g, b] or [r, g, b, a] or null
function clkFill(w, h, f) {
  const c = clkCanvas(w, h), im = c.g.createImageData(c.width, c.height), d = im.data; // prettier-ignore
  for (let y = 0, i = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++, i += 4) {
      const q = f(x, y);
      if (q) ((d[i] = q[0]), (d[i + 1] = q[1]), (d[i + 2] = q[2]), (d[i + 3] = q[3] ?? 255));
    }
  c.g.putImageData(im, 0, 0);
  return c;
}
// soft unevenness, 0 to 1: oil, dirt and wear
function clkNoise(x, y, s) {
  const X = Math.floor(x / s), Y = Math.floor(y / s), u = smooth(x / s - X), v = smooth(y / s - Y), h = (a, b) => hash(a * 17.3 + b * 91.7); // prettier-ignore
  return lerp(lerp(h(X, Y), h(X + 1, Y), u), lerp(h(X, Y + 1), h(X + 1, Y + 1), u), v);
}
// ---- gears ----
// where a gear is metal, its first tooth to the right. style: spoke, curve, holes, solid, great
function clkSolid(n, mod, style, k) {
  const rp = (n * mod) / 2, ra = rp + mod * 0.95, rd = rp - mod * 1.05, rim = rd - Math.max(1.7, rp * 0.15), hub = Math.max(2.4, rp * 0.27), sw = Math.max(1, rp * 0.07), mid = rim - Math.max(4, rp * 0.2); // prettier-ignore
  return {
    rp, ra, rd, rim, hub,
    at(x, y) {
      const r = Math.hypot(x, y);
      if (r > ra) return false;
      let t = Math.atan2(y, x);
      if (r > rd) {
        const p = (t * n) / (Math.PI * 2);
        return Math.abs(p - Math.round(p)) < lerp(0.33, 0.16, (r - rd) / (ra - rd));
      }
      if (style === "solid" || r > rim || r < hub) return true;
      if (style === "curve") t += ((r - hub) / (rim - hub)) * 0.75;
      const q = (t * k) / (Math.PI * 2), a = (Math.abs(q - Math.round(q)) * Math.PI * 2) / k; // prettier-ignore
      if (style === "holes") {
        const m = (rim + hub) / 2, R = Math.min((rim - hub) * 0.46, (Math.PI * m) / k - 1.3), b = Math.PI / k - a; // prettier-ignore
        return Math.hypot(r * Math.cos(b) - m, r * Math.sin(b)) > R;
      }
      if (style === "great") {
        if (r > mid) {
          const k2 = k * 3, p = (t * k2) / (Math.PI * 2), b = (Math.abs(p - Math.round(p)) * Math.PI * 2) / k2, m = (rim + mid + 2) / 2; // prettier-ignore
          return Math.hypot(r * Math.cos(b) - m, r * Math.sin(b)) > (rim - mid - 2) * 0.42;
        }
        if (r > mid - 2) return true;
      }
      const end = style === "great" ? mid - 2 : rim, f = Math.min(1, Math.min(r - hub, end - r) / (rp * 0.12 + 1)); // prettier-ignore
      return a * r < sw * (1 + (1 - f) * 1.1);
    },
  }; // prettier-ignore
}
// the pictures a gear is put together from: its face, its lit edge, its dark side, and the light that lies still while it turns
function clkSprite(n, mod, metal, style, k) {
  const key = [n, mod.toFixed(3), metal, style, k].join();
  if (CLKW.sprites[key]) return CLKW.sprites[key];
  const q = clkSolid(n, mod, style, k), R = Math.ceil(q.ra) + 1, D = R * 2, ramp = CLKW.ramps[metal], on = new Uint8Array(D * D); // prettier-ignore
  for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) on[y * D + x] = q.at(x + 0.5 - R, y + 0.5 - R) ? 1 : 0;
  const flat = i => clkFill(D, D, (x, y) => on[y * D + x] && ramp[i]);
  const hot = ramp[5];
  const s = {
    ...q, n, R, metal, k, style,
    face: clkFill(D, D, (x, y) => {
      if (!on[y * D + x]) return null;
      const r = Math.hypot(x + 0.5 - R, y + 0.5 - R), h = hash(x * 3.1 + y * 77.7), w = q.rp > 20 ? clkNoise(x, y, 11) : 1; // prettier-ignore
      if (q.rp > 12 && Math.abs(r - q.rd + 1) < 0.55) return ramp[2];
      return ramp[h < 0.012 || (w < 0.24 && (x + y) & 1) ? 2 : 3];
    }),
    lit: flat(5), side: flat(1), under: flat(0),
    light: clkFill(D, D, (x, y) => {
      const X = x + 0.5 - R, Y = y + 0.5 - R, r = Math.hypot(X, Y), t = Math.atan2(Y, X); // prettier-ignore
      if (r > q.ra) return null;
      const to = -(X * 0.55 + Y * 0.83) / (r || 1), odd = ((x + y) & 1) * 0.09, big = q.rp > 26; // (to: 1 where an edge looks at the lamp)
      let v = Math.cos(2 * (t + 2.2)) * 0.62 + Math.cos(5 * t + 1) * 0.1 + (r > q.rim ? 0.12 : 0);
      if (r < q.hub) v = (to * r * 1.15) / q.hub;
      // grooves turned into the metal
      const cut = (at, w = 0.8) => Math.abs(r - at) < w && (v = r < at ? -to * 1.3 : to * 1.3);
      if (r > q.hub - 1 && q.rp > 9) cut(q.hub);
      if (big) (cut(q.rim + (q.rd - q.rim) * 0.2), cut(q.rd - 3), cut(q.hub * 0.72));
      else if (style === "solid" && q.rp > 9) cut(q.rp * 0.62);
      v = Math.round((v + odd) * 5) / 5;
      return v > 0 ? [...hot, Math.min(190, v * 150)] : v < 0 ? [0, 0, 0, Math.min(170, -v * 150)] : null;
    }),
  }; // prettier-ignore
  return (CLKW.sprites[key] = s);
}
// one gear of a machine. a: how far it is turned; deep: how thick it is
function clkWheel(n, mod, metal, style = "spoke", k = 5, deep = 3) {
  const s = clkSprite(n, mod, metal, style, k), pad = deep + 3; // prettier-ignore
  return { s, n, rp: s.rp, ra: s.ra, x: 0, y: 0, a: 0, deep, pad, c: clkCanvas((s.R + pad) * 2, (s.R + pad) * 2), was: null };
}
// put a gear of the same size, of another metal, in its place
function clkMetal(w, metal) {
  if (w.s.metal === metal) return;
  w.s = clkSprite(w.n, (w.rp * 2) / w.n, metal, w.s.style, w.s.k);
  w.was = null;
}
// a gear drawn as it is turned now: thickness, lit edge, face, bolts. Only when it has moved by half a pixel
function clkPut(g, w) {
  if (w.was === null || Math.abs(w.a - w.was) * w.ra > (w.step || 0.5)) {
    w.was = w.a;
    const q = w.c.g, m = w.s.R + w.pad, s = w.s, R = s.R; // prettier-ignore
    const lay = (c, x, y) => (q.setTransform(1, 0, 0, 1, m + x, m + y), q.rotate(w.a), q.drawImage(c, -R, -R));
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.clearRect(0, 0, m * 2, m * 2);
    q.globalAlpha = 0.5;
    lay(s.under, 1, w.deep + 2);
    q.globalAlpha = 1;
    for (let d = w.deep; d > 0; d--) lay(d === w.deep ? s.under : s.side, 0, d);
    lay(s.lit, 0, 0);
    lay(s.face, 0, 1);
    q.setTransform(1, 0, 0, 1, m, m);
    q.globalCompositeOperation = "source-atop";
    q.drawImage(s.light, -R, -R);
    q.globalCompositeOperation = "source-over";
    if (s.rp > 26) for (let i = 0; i < s.k * 2; i++) { const a = w.a + ((i + 0.5) * Math.PI) / s.k, r = (s.rim + s.rd) / 2; clkRivet(q, Math.cos(a) * r, Math.sin(a) * r, s.rp > 70 ? 2 : 1, s.metal); } // prettier-ignore
    const b = Math.max(1.5, Math.min(7, s.hub * 0.45));
    q.fillStyle = clkCol(s.metal, 0);
    q.fillRect(-Math.round(b) - 1, -Math.round(b), Math.round(b) * 2 + 2, Math.round(b) * 2 + 1);
    clkRivet(q, 0, 0, Math.round(b), "steel", true);
  }
  const m = w.s.R + w.pad;
  g.drawImage(w.c, Math.round(w.x) - m, Math.round(w.y) - m);
}
// the head of a rivet or (slot) a bolt
function clkRivet(g, x, y, r, metal, slot) {
  x = Math.round(x);
  y = Math.round(y);
  const f = (i, X, Y, W, H) => ((g.fillStyle = clkCol(metal, i)), g.fillRect(x + X, y + Y, W, H));
  if (r < 2) return (f(0, -1, 0, 3, 2), f(4, -1, -1, 2, 2), f(5, -1, -1, 1, 1));
  for (let j = -r; j < r; j++) {
    const h = Math.max(1, Math.round(Math.sqrt(r * r - (j + 0.5) ** 2)));
    f(0, -h, j + 1, h * 2 + 1, 1);
    f(j < -r * 0.3 ? 4 : j < r * 0.35 ? 3 : 2, -h, j, h * 2, 1);
  }
  f(5, -Math.ceil(r * 0.5), -r + 1, Math.max(1, r - 1), 1);
  if (slot && r > 2) for (let j = -r + 2; j < r - 1; j++) f(0, -j - 1, j, 2, 1);
}
// gear w stands at angle `phi` from gear `by`, teeth in teeth
function clkMesh(w, by, phi) {
  w.x = by.x + Math.cos(phi) * (by.rp + w.rp);
  w.y = by.y + Math.sin(phi) * (by.rp + w.rp);
  w.by = by;
  w.phi = phi;
  return w;
}
// turn the gears that hang on others (in the order of the train) so that every tooth stands in a gap
function clkDrive(L) {
  for (const w of L) if (w.by) w.a = w.phi + Math.PI + ((((w.phi - w.by.a) * w.by.n) / (Math.PI * 2) - 0.5) * Math.PI * 2) / w.n;
}
// ---- plates ----
// a plate of metal in any shape: paint(g) draws where it is (and with destination-out where it isn't). o: { metal, base, deep, wear, shade }
function clkPlate(w, h, paint, o = {}) {
  const c = clkCanvas(w, h), W = c.width, H = c.height, ramp = CLKW.ramps[o.metal || "iron"], base = o.base ?? 2, wear = o.wear ?? 1, seed = o.seed || 0; // prettier-ignore
  c.g.fillStyle = "#000";
  paint(c.g);
  c.g.globalCompositeOperation = "source-over";
  const src = c.g.getImageData(0, 0, W, H).data, on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && src[(y * W + x) * 4 + 3] > 127; // prettier-ignore
  const in_ = o.open ? (x, y) => on(clamp(x, 0, W - 1), clamp(y, 0, H - 1)) : on; // (open: it goes on past the edge of the picture)
  const dith = [0.12, 0.62, 0.87, 0.37];
  return clkFill(W, H, (x, y) => {
    if (!on(x, y)) return null;
    const h = hash(x * 5.3 + y * 131.1 + seed);
    if (!in_(x, y - 1) || !in_(x - 1, y)) return ramp[h < 0.12 * wear ? 3 : h > 0.7 ? 5 : 4];
    if (!in_(x, y + 1) || !in_(x + 1, y)) return ramp[0];
    if (!in_(x, y - 2) || !in_(x - 2, y)) return ramp[Math.min(5, base + (h > 0.4 ? 1 : 0))];
    if (!in_(x, y + 2) || !in_(x + 2, y)) return ramp[Math.max(0, base - 1)];
    const v = base + (clkNoise(x + seed, y, 23) - 0.5) * 1.3 * wear + (clkNoise(x, y + seed, 5) - 0.5) * 0.7 * wear + (o.shade ? o.shade(x, y) : 0) - 0.02, i = Math.floor(v); // prettier-ignore
    if (o.flat) return ramp[base];
    if (h > 0.997) return ramp[Math.min(5, base + 2)];
    return ramp[clamp(v - i > dith[(x & 1) + (y & 1) * 2] ? i + 1 : i, 0, 5)];
  });
}
// the shadow of a plate on what lies behind it
function clkShadow(c, o = 0.55) {
  const s = clkCanvas(c.width, c.height);
  s.g.drawImage(c, 0, 0);
  s.g.globalCompositeOperation = "source-in";
  s.g.fillStyle = `rgb(0 0 0 / ${o})`;
  s.g.fillRect(0, 0, c.width, c.height);
  return s;
}
// shapes for paint: a rectangle with cut corners, a circle, a slot with round ends
const clkBox = (g, x, y, w, h, c = 3) => { g.beginPath(); g.moveTo(x + c, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h - c); g.lineTo(x + w - c, y + h); g.lineTo(x + c, y + h); g.lineTo(x, y + h - c); g.lineTo(x, y + c); g.fill(); }; // prettier-ignore
const clkDisc = (g, x, y, r) => (g.beginPath(), g.arc(x, y, r, 0, 7), g.fill());
const clkCut = (g, f) => ((g.globalCompositeOperation = "destination-out"), f(), (g.globalCompositeOperation = "source-over"));
// ---- the skins under words: small plates whose corners stay and whose middles repeat ----
function clkUrl(c, k = CLKW.S) {
  const b = clkCanvas(c.width * k, c.height * k);
  b.g.drawImage(c, 0, 0, b.width, b.height);
  return `url(${b.toDataURL()})`;
}
function clkSkins() {
  const S = CLKW.S, st = document.documentElement.style, set = (n, c, k) => st.setProperty("--clk-" + n, clkUrl(c, k)); // prettier-ignore
  const N = 46, box = (g, c = 2) => clkBox(g, 0, 0, N, N, c); // prettier-ignore
  const bolts = (c, metal) => { for (const [x, y] of [[3, 3], [N - 4, 3], [3, N - 5], [N - 4, N - 5]]) clkRivet(c.g, x, y, 1, metal); return c; }; // prettier-ignore
  st.setProperty("--clk-n", 7 * S);
  st.setProperty("--clk-w", 7 * S + "px");
  st.setProperty("--clk-s", S + "px");
  const skin = (n, metal, base, rivets, wear = 0.8) => set(n, bolts(clkPlate(N, N, g => box(g), { metal, base, wear, flat: base > 2 }), rivets));
  skin("iron", "iron", 2, "steel", 0.5);
  skin("lift", "iron", 3, "brass");
  skin("brass", "brass", 3, "old", 0.7);
  skin("bronze", "bronze", 2, "brass");
  skin("copper", "copper", 1, "copper");
  skin("copperon", "copper", 3, "steel", 0.7);
  // a hollow with a rim round it: metal rim, dark inside
  const well = (n, metal, inside, a) =>
    set(n, (c => {
      c.g.drawImage(clkFill(N - 6, N - 6, (x, y) => (y < 2 || x < 1 ? [2, 3, 6, a] : [...CLKW.ramps.iron[clkNoise(x, y, 6) > 0.72 ? inside + 1 : inside], a])), 3, 3);
      return c;
    })(clkPlate(N, N, g => (box(g), clkCut(g, () => clkBox(g, 3, 3, N - 6, N - 6, 1))), { metal, base: metal === "iron" ? 3 : 3 }))); // prettier-ignore
  well("well", "iron", 0, 235);
  well("frame", "old", 0, 240);
  well("frameon", "brass", 1, 245);
  // the small cog a number stands on, and the ring of a key
  const cog = (metal, r = 13) => { const w = clkWheel(12, (r * 2) / 13.9, metal, "solid", 4, 1); w.a = 0.13; w.x = w.y = r + 2; const c = clkCanvas(r * 2 + 4, r * 2 + 5); clkPut(c.g, w); c.g.fillStyle = clkCol(metal, 3); clkDisc(c.g, r + 2, r + 2.5, r * 0.62); return c; }; // prettier-ignore
  set("cog", cog("brass", S > 2 ? 7.5 : 8));
  set("cogon", cog("steel", S > 2 ? 7.5 : 8));
  set("cogdim", cog("dim", S > 2 ? 7.5 : 8));
  const key = metal => clkPlate(22, 21, g => (clkDisc(g, 10, 10, 10), clkBox(g, 14, 5, 8, 10, 0)), { metal, base: 3, wear: 0.5 });
  set("bow", key("copper"));
  set("bit", clkPlate(13, 18, g => (clkBox(g, 0, 5, 13, 5, 0), g.fillRect(3, 9, 3, 8), g.fillRect(8, 9, 4, 6)), { metal: "copper", base: 3 }));
  set("claw", clkClaw());
  // five teeth of a wheel for health, a notch of a ratchet for breath
  const tooth = metal => clkPlate(9, 10, g => (g.beginPath(), g.moveTo(2, 0), g.lineTo(7, 0), g.lineTo(9, 7), g.lineTo(9, 10), g.lineTo(0, 10), g.lineTo(0, 7), g.fill()), { metal, base: 3, wear: 0.4 }); // prettier-ignore
  set("tooth", tooth("brass"), 2);
  set("toothno", tooth("dim"), 2);
  set("toothlow", tooth("copper"), 2);
  const saw = metal => clkPlate(8, 6, g => (g.beginPath(), g.moveTo(0, 6), g.lineTo(7, 0), g.lineTo(8, 0), g.lineTo(8, 6), g.fill()), { metal, base: 3, wear: 0.3 }); // prettier-ignore
  set("saw", saw("steel"), 2);
  set("sawno", saw("dim"), 2);
  set("cell", (c => ((c.g.fillStyle = "#ff9d3c"), c.g.fillRect(2, 3, 4, 5), (c.g.fillStyle = "#ffe2a0"), c.g.fillRect(3, 3, 1, 5), c))(clkPlate(8, 11, g => (g.fillRect(2, 0, 4, 1), g.fillRect(0, 1, 8, 10)), { metal: "old", base: 2 })), 2); // prettier-ignore
}
// the catch: a claw of brass on a steel arm that takes hold of what is chosen
function clkClaw() {
  const c = clkCanvas(30, 26), arm = clkPlate(17, 8, g => clkBox(g, 0, 0, 17, 8, 1), { metal: "steel", base: 2 }); // prettier-ignore
  const jaw = clkPlate(18, 24, g => { g.beginPath(); g.moveTo(3, 4); g.lineTo(8, 0); g.lineTo(18, 0); g.lineTo(18, 4); g.lineTo(11, 6); g.lineTo(9, 9); g.lineTo(9, 15); g.lineTo(11, 18); g.lineTo(18, 20); g.lineTo(18, 24); g.lineTo(8, 24); g.lineTo(3, 20); g.lineTo(0, 14); g.lineTo(0, 10); g.fill(); }, { metal: "brass", base: 3, wear: 0.6 }); // prettier-ignore
  c.g.drawImage(arm, 0, 9);
  c.g.drawImage(jaw, 11, 1);
  clkRivet(c.g, 17, 13, 3, "steel", true);
  return c;
}
// ---- scenes: a canvas under a screen's words, drawn while the screen is there ----
// draw(g, W, H, dt, scene) every time; make(scene, W, H) once for a size
function clkScene(name, host, make, draw) {
  let s = CLKW.scenes[name];
  if (!s) s = CLKW.scenes[name] = { name };
  if (!s.c || !s.c.isConnected) {
    s.c = clkCanvas(1, 1);
    s.c.className = "clkcv " + name;
    host.prepend(s.c);
    s.w = 0;
  }
  Object.assign(s, { make, draw, on: true });
  s.c.hidden = false;
  clkWake();
  return s;
}
function clkSceneOff(name) {
  const s = CLKW.scenes[name];
  if (s) ((s.on = false), s.c && (s.c.hidden = true));
}
// something was chosen: draw every frame for a moment
function clkWake(secs = 0.7) {
  CLKW.hot = Math.max(CLKW.hot, performance.now() + secs * 1000);
  if (!CLKW.going) clkNext();
}
function clkNext() {
  const on = CLKW.on && Object.values(CLKW.scenes).some(s => s.on);
  CLKW.going = on ? requestAnimationFrame(clkLoop) || setTimeout(() => clkLoop(performance.now()), 25) : 0;
}
// the clock of all scenes: 60 times a second while something moves by your hand, else 20
function clkLoop(now) {
  if (now > CLKW.hot && now - CLKW.last < 60) return clkNext();
  const dt = clamp((now - CLKW.last) / 1000, 0, 0.06);
  CLKW.last = now;
  CLKW.t += CLKW.still ? 0 : dt;
  for (const k in CLKW.scenes) if (CLKW.scenes[k].on) clkShow(CLKW.scenes[k], dt);
  clkNext();
}
// draw one scene; if the window has another size, make it again
function clkShow(s, dt) {
  clkSize();
  if (s.w !== CLKW.W || s.h !== CLKW.H || s.stamp !== CLKW.stamp) {
    Object.assign(s, { w: CLKW.W, h: CLKW.H, stamp: CLKW.stamp });
    s.c.width = CLKW.W;
    s.c.height = CLKW.H;
    s.c.style.width = CLKW.W * CLKW.S + "px";
    s.c.style.height = CLKW.H * CLKW.S + "px";
    s.c.g.imageSmoothingEnabled = false;
    s.make(s, CLKW.W, CLKW.H);
  }
  s.c.g.clearRect(0, 0, s.w, s.h);
  s.draw(s.c.g, s.w, s.h, dt, s);
}
// how big our pixels are on this screen
function clkSize() {
  const S = clamp(Math.round(Math.min(innerWidth, innerHeight) / 300), 2, 8), was = CLKW.S; // prettier-ignore
  CLKW.W = Math.ceil(innerWidth / S);
  CLKW.H = Math.ceil(innerHeight / S);
  CLKW.S = S;
  if (was !== S || !CLKW.skinned) ((CLKW.skinned = true), clkSkins());
}
// go towards a number: quick at first
const clkTo = (v, to, dt, k = 16) => (Math.abs(to - v) < 0.0005 ? to : v + (to - v) * (1 - Math.exp(-dt * k)));
// a chain hanging straight from (x, y0) to y1; run: how far it has run
function clkChain(g, x, y0, y1, run) {
  x = Math.round(x);
  const p = 7, from = (((run % p) + p) % p) - p; // prettier-ignore
  g.save();
  g.beginPath();
  g.rect(x - 4, y0, 9, y1 - y0);
  g.clip();
  for (let y = y0 + from, i = 0; y < y1; y += p, i++) {
    const Y = Math.round(y);
    g.fillStyle = clkCol("steel", 0);
    g.fillRect(x - 2, Y, 5, 6);
    g.fillStyle = clkCol("steel", 3);
    g.fillRect(x - 2, Y, 1, 5);
    g.fillRect(x + 1, Y, 1, 5);
    g.fillStyle = clkCol("steel", 5);
    g.fillRect(x - 1, Y, 2, 1);
    g.fillStyle = clkCol("steel", 2);
    g.fillRect(x - 1, Y + 5, 2, 3);
  }
  g.restore();
}
// ---- 1. a talk: a giant cog at your right hand, what you can say on its rim, and a catch for the chosen one ----
const CLKT = { sel: -1, want: 0, a: 0, n: 0, claw: null };
function clkTalkMake(s, W, H) {
  const tall = innerWidth < innerHeight, R = tall ? H * 0.56 : W * 0.5, mod = tall ? 5 : W > 480 ? 6.4 : 5.2, n = Math.round((R * 2) / mod / 6) * 6; // prettier-ignore
  const big = (s.big = clkWheel(n, mod, "bronze", "spoke", 9, 5));
  big.x = tall ? big.rp + W * 0.035 : W * 0.535 + big.rp;
  big.y = tall ? H * 0.8 : H / 2;
  const L = (s.train = [big]);
  const add = (m, metal, style, k, by, phi) => (L.push(clkMesh(clkWheel(m, mod, metal, style, k, 4), by, phi)), L[L.length - 1]);
  if (tall) {
    add(16, "brass", "curve", 5, big, -2.75);
  } else {
    const p = add(18, "brass", "spoke", 5, big, -2.64), q = add(16, "steel", "spoke", 5, big, 2.63); // prettier-ignore
    add(12, "steel", "holes", 5, p, -2.9);
    add(11, "brass", "holes", 5, q, 2.9);
  }
  // inside, behind the big one: a small train of its own
  const m2 = mod * 0.9, a = (s.in = [clkWheel(26, m2, "old", "spoke", 6, 3)]);
  a[0].x = big.x - big.rp * 0.52;
  a[0].y = big.y - big.rp * (tall ? 0.1 : 0.2);
  a.push(clkMesh(clkWheel(15, m2, "steel", "holes", 5, 3), a[0], 2.0));
  a.push(clkMesh(clkWheel(20, m2, "brass", "curve", 6, 3), a[1], 0.7));
  s.back = clkPlate(W, H, g => clkDisc(g, big.x, big.y, big.s.rd - 2), { base: 0, wear: 0.7, open: true });
  s.lip = tall && clkPlate(W, 8, g => g.fillRect(0, 0, W, 8), { base: 3 });
  s.from = Math.round(H * 0.49);
}
function clkTalkDraw(g, W, H, dt, s) {
  CLKT.a = clkTo(CLKT.a, CLKT.want, dt, 14);
  const L = s.train;
  L[0].a = CLKT.a + Math.sin(CLKW.t * 0.9) * 0.0016;
  clkDrive(L);
  s.in[0].a = -CLKT.a * 3 + CLKW.t * 0.12;
  clkDrive(s.in);
  g.save();
  if (s.lip) (g.beginPath(), g.rect(0, s.from, W, H), g.clip(), (g.fillStyle = "rgb(5 8 13 / .94)"), g.fillRect(0, 0, W, H));
  for (let i = L.length; --i > 0; ) clkPut(g, L[i]);
  g.drawImage(s.back, 0, 0);
  for (const w of s.in) clkPut(g, w);
  g.fillStyle = "rgb(5 7 12 / .28)";
  clkDisc(g, L[0].x, L[0].y, L[0].s.rd - 2);
  clkPut(g, L[0]);
  g.restore();
  if (s.lip) g.drawImage(s.lip, 0, s.from);
}
// the choices stand along the rim
function clkTalkChoices() {
  if ($("hud").classList.contains("cards")) return; // (at the card table they are plain plates by your hand)
  const s = clkScene("clktalk", $("hud"), clkTalkMake, clkTalkDraw), B = [...el("opts").children]; // prettier-ignore
  clkShow(s, 0);
  if (!CLKT.claw) CLKT.claw = uiMake("i", "clkclaw", el("talk"));
  const big = s.big, S = CLKW.S, tall = innerWidth < innerHeight; // prettier-ignore
  document.documentElement.style.setProperty("--clk-rim", Math.round((big.x - big.rp) * S) + "px");
  for (let k = 0; k < 2; k++) {
    // (twice: a longer or a shorter place may change how many lines a choice takes)
    const at = B.map(b => (el("opts").offsetTop + b.offsetTop + b.offsetHeight / 2 + el("talk").getBoundingClientRect().top - el("talk").scrollTop) / S);
    B.forEach((b, i) => {
      const d = Math.min(big.rp * 0.8, Math.abs(at[i] - big.y));
      b.style.setProperty("--arc", (tall ? 0 : Math.round(big.rp - Math.sqrt(big.rp ** 2 - d * d)) * S) + "px");
    });
  }
  CLKT.sel = -1;
  clkTalkMark();
}
// the cog turns a notch and the catch goes to the chosen one
function clkTalkMark() {
  const b = el("opts").children[HUD.sel], s = CLKW.scenes.clktalk; // prettier-ignore
  if (!b || !s || !s.big || (HUD.sel === CLKT.sel && b === CLKT.b)) return;
  const notch = (Math.PI * 2) / s.big.n;
  if (CLKT.sel >= 0) ((CLKT.want += (HUD.sel > CLKT.sel ? -1 : 1) * notch), clkWake());
  CLKT.sel = HUD.sel;
  CLKT.b = b;
  const arc = parseFloat(b.style.getPropertyValue("--arc")) || 0;
  CLKT.claw.style.transform = `translate(${arc}px, ${Math.round(el("opts").offsetTop + b.offsetTop + b.offsetHeight / 2)}px)`;
  if (b.scrollIntoView) b.scrollIntoView({ block: "nearest" });
}
// ---- 2. the shop: his patience is a wheel with a spring in it; the price hangs on a great wheel ----
const CLKS = { pat: 6, drop: 0, turn: 0, was: "", kick: 0, off: [] };
function clkShopMake(s, W, H) {
  const tall = innerWidth < innerHeight, S = CLKW.S, low = H < 230, box = q => { const r = TRADE.q(q).getBoundingClientRect(); return { x: r.left / S, y: r.top / S, w: r.width / S, h: r.height / S }; }; // prettier-ignore
  const b = box(".beam"), top = Math.round((tall ? b.y - 3 : box(".his").y) - 5); // prettier-ignore
  s.top = top;
  // the great wheel and its two pans
  const R = Math.round(Math.min(b.h * (low ? 0.4 : 0.42), b.w * 0.27)), mod = low || tall ? 3 : 4, n = Math.floor((R * 2) / mod / 2) * 2; // prettier-ignore
  const w = (s.wheel = clkWheel(n, mod, "brass", "spoke", 6, 5));
  w.x = Math.round(b.x + b.w / 2);
  w.y = Math.round(b.y + w.ra + 1);
  s.reach = w.rp + 3;
  s.amp = b.h * (low ? 0.07 : 0.1);
  s.panY = Math.round(b.y + b.h - (low || tall ? 13 : 17) - s.amp);
  s.panW = Math.round(Math.min(b.w * 0.4, s.reach * 1.5));
  const e = TRADE.q(".beam").style;
  e.setProperty("--reach", s.reach * S + "px");
  e.setProperty("--rest", Math.round((b.y + b.h - s.panY) * S) + "px");
  e.setProperty("--panw", s.panW * S + "px");
  s.pan = clkPlate(s.panW, low || tall ? 12 : 15, g => clkBox(g, 0, 0, s.panW, low || tall ? 12 : 15, 3), { metal: "brass", base: 3, wear: 0.7 });
  for (const x of [4, s.panW - 5]) clkRivet(s.pan.g, x, low ? 4 : 7, 1, "old");
  // his patience: where the free corner is
  const P = low ? { x: 27, y: 33, r: 20 } : tall ? { x: W * 0.16, y: H * 0.1, r: 24 } : { x: W * 0.125, y: top * 0.5 + 2, r: Math.min(H * 0.17, top * 0.33) };
  s.P = P;
  const pm = (P.r * 2) / 30;
  s.barrel = clkWheel(30, pm, "bronze", "solid", 6, 5);
  Object.assign(s.barrel, { x: P.x, y: P.y });
  s.side = [clkMesh(clkWheel(22, pm, "brass", "spoke", 5, 4), s.barrel, -2.35), clkMesh(clkWheel(14, pm, "steel", "holes", 5, 4), s.barrel, low ? 1.9 : 2.2)];
  if (!low) s.side.push(clkMesh(clkWheel(12, pm, "old", "curve", 4, 3), s.barrel, 0.1));
  s.pin = null;
  // behind the iron: two wheels that run off the screen, and small ones by the holes
  const m2 = low ? 4 : 6;
  s.deep = tall ? [clkWheel(30, m2, "bronze", "spoke", 6, 4), clkWheel(24, m2, "old", "spoke", 6, 4)] : [clkWheel(low ? 26 : 34, m2, "bronze", "spoke", 6, 4), clkWheel(low ? 26 : 34, m2, "bronze", "spoke", 6, 4)];
  Object.assign(s.deep[0], { x: 2, y: H * 0.86 });
  Object.assign(s.deep[1], { x: W - 2, y: H * 0.86 });
  const gap = box(".his").x + box(".his").w + 10, far = box(".mine").x - 10; // prettier-ignore
  if (!tall && !low) for (const [x, k] of [[gap, 1], [far, -1]]) { const q = clkWheel(18, 5, "bronze", "spoke", 5, 3); Object.assign(q, { x: x - 6 * k, y: top + 34, own: k }); const u = clkMesh(clkWheel(22, 5, "brass", "curve", 5, 3), q, k > 0 ? 1.35 : 1.79); s.deep.push(q, u, clkMesh(clkWheel(14, 5, "steel", "holes", 5, 3), u, k > 0 ? 1.9 : 1.24)); } // prettier-ignore
  if (low) s.deep.push(clkMesh(clkWheel(16, m2, "brass", "curve", 5, 4), s.deep[0], -0.5), clkMesh(clkWheel(16, m2, "brass", "curve", 5, 4), s.deep[1], Math.PI + 0.5));
  // the iron itself, open round the wheel and at the feet
  const L = box(".his"), M = box(".mine"), mv = box(".moves"); // prettier-ignore
  s.iron = clkPlate(W, H, g => {
    if (tall) g.fillRect(0, top, W, H);
    g.beginPath();
    g.moveTo(-9, top + 5); g.lineTo(L.x + L.w * 0.6, top + 5); g.lineTo(L.x + L.w * 0.6 + 6, top); g.lineTo(w.x - w.ra - 14, top);
    g.lineTo(w.x + w.ra + 14, top); g.lineTo(M.x + M.w * 0.4 - 6, top); g.lineTo(M.x + M.w * 0.4, top + 5); g.lineTo(W + 9, top + 5); g.lineTo(W + 9, H + 9); g.lineTo(-9, H + 9);
    g.fill();
    clkCut(g, () => {
      if (tall) return clkBox(g, b.x + 6, b.y - 4, b.w - 12, b.h + 1, 5);
      clkBox(g, b.x + 4, b.y - 30, b.w - 8, b.h + 28, 8);
      if (!low) for (const [x0, x1] of [[L.x + L.w + 5, b.x - 7], [b.x + b.w + 7, M.x - 5]]) clkBox(g, x0, top + 14, x1 - x0, mv.y - top - 30, 4); // prettier-ignore
    });
  }, { open: true, base: 2 }); // prettier-ignore
  s.shade = clkShadow(s.iron, 0.6);
  for (let x = 8; x < W; x += low ? 30 : 38) if (Math.abs(x - w.x) > b.w / 2 + 4) clkRivet(s.iron.g, x, top + 9, low ? 1 : 2, "steel");
  s.b = b;
}
// the wheel of his patience: six big saw teeth round a drum; those he has lost are broken off
function clkPins(s, left) {
  const r = s.P.r, R = Math.round(r * 1.02), c = clkCanvas(R * 2 + 8, R * 2 + 8), m = R + 4; // prettier-ignore
  const one = (from, to, metal) =>
    clkPlate(m * 2, m * 2, g => {
      for (let i = from; i < to; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 3, P = (q, k) => [m + Math.cos(a + q) * r * k, m + Math.sin(a + q) * r * k]; // prettier-ignore
        g.beginPath();
        g.arc(m, m, r * 0.7, a + 0.04, a + Math.PI / 3 - 0.04);
        if (metal === "dim") (g.lineTo(...P(0.95, 0.76)), g.lineTo(...P(0.7, 0.74)), g.lineTo(...P(0.5, 0.8)), g.lineTo(...P(0.2, 0.75)));
        else (g.lineTo(...P(0.98, 1.0)), g.lineTo(...P(0.8, 0.98)), g.lineTo(...P(0.35, 0.8)));
        g.fill();
      }
      clkCut(g, () => clkDisc(g, m, m, r * 0.6));
    }, { metal, base: 3, wear: 0.6 }); // prettier-ignore
  if (left < 6) c.g.drawImage(one(left, 6, "dim"), 0, 0);
  if (left > 0) c.g.drawImage(one(0, left, left < 2 ? "copper" : "brass"), 0, 0);
  return { c, m, left };
}
function clkShopDraw(g, W, H, dt, s) {
  const D = TRADE.on, K = CLKS, w = s.wheel, S = CLKW.S; // prettier-ignore
  if (D) {
    const q = dealSum(D), all = D.cells + q.mine + D.owe, tilt = q.his || all ? clamp((all - q.his) / Math.max(4, q.his, all), -1, 1) : 0, sig = [q.his, all, D.pat, D.n].join(); // prettier-ignore
    K.want = Math.sign(tilt) * Math.abs(tilt) ** 0.6;
    if (sig !== K.was) {
      K.was = sig;
      K.kick += 0.5;
      hudText(K.his, q.his ? String(q.his) : "");
      hudText(K.mine, all ? String(all) : "");
      TRADE.q(".beam").classList.toggle("even", q.gap <= 0 && D.his.length + D.mine.length > 0);
    }
    if (K.left !== D.pat) {
      if (K.left > D.pat && s.pin) for (let i = Math.ceil(D.pat); i < Math.min(6, K.left); i++) { const a = -Math.PI / 2 + (i + 0.6) * (Math.PI / 3) + K.pin; K.off.push({ x: s.P.x + Math.cos(a) * s.P.r, y: s.P.y + Math.sin(a) * s.P.r, vx: Math.cos(a) * 30, vy: -40, t: 0 }); } // prettier-ignore
      K.left = D.pat;
      clkWake(1.4);
    }
  }
  const left = Math.max(0, Math.min(6, Math.ceil(K.left || 0)));
  K.drop = clkTo(K.drop, K.want || 0, dt, 9);
  K.turn = clkTo(K.turn, K.kick, dt, 7);
  K.pat = clkTo(K.pat, left, dt, 6);
  K.pin = (6 - K.pat) * (Math.PI / 3) * 0 + Math.sin(CLKW.t * 5) * (left < 3 && left ? 0.03 : 0.008);
  // his patience
  s.barrel.a = K.turn + CLKW.t * 0.05;
  clkDrive(s.side);
  for (const q of s.side) clkPut(g, q);
  clkPut(g, s.barrel);
  if (!s.pin || s.pin.left !== left) s.pin = clkPins(s, left);
  const P = s.P, px = Math.round(P.x), py = Math.round(P.y); // prettier-ignore
  g.fillStyle = clkCol("iron", 0);
  clkDisc(g, px, py, P.r * 0.8);
  g.save();
  g.translate(px, py);
  g.rotate(K.pin);
  g.globalAlpha = 0.5;
  g.drawImage(s.pin.c, -s.pin.m + 1, -s.pin.m + 3);
  g.globalAlpha = 1;
  g.drawImage(s.pin.c, -s.pin.m, -s.pin.m);
  g.restore();
  clkSpring(g, px, py, P.r * 0.16, P.r * 0.57, K.pat);
  clkRivet(g, px, py, Math.round(P.r * 0.16), left < 2 ? "copper" : "brass", true);
  for (let i = K.off.length; i--; ) {
    const q = K.off[i];
    q.t += dt;
    q.vy += 260 * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    g.fillStyle = clkCol("brass", 4);
    g.fillRect(Math.round(q.x), Math.round(q.y), 5, 4);
    g.fillStyle = clkCol("brass", 1);
    g.fillRect(Math.round(q.x), Math.round(q.y) + 4, 5, 2);
    if (q.t > 1.2) K.off.splice(i, 1);
  }
  // behind the iron
  g.fillStyle = "rgb(4 6 10 / .93)";
  g.fillRect(0, s.top + 8, W, H);
  W > H ? g.fillRect(s.b.x + 3, s.top + 1, s.b.w - 6, 9) : g.fillRect(8, s.top + 4, W - 16, 9);
  s.deep[0].a = K.turn * 0.6 + CLKW.t * 0.04;
  s.deep[1].a = -s.deep[0].a;
  for (const q of s.deep) if (q.own) q.a = q.own * (K.turn + CLKW.t * 0.08);
  clkDrive(s.deep);
  for (const q of s.deep) clkPut(g, q);
  g.drawImage(s.shade, 1, 3);
  g.drawImage(s.iron, 0, 0);
  // the scale
  const d = K.drop * s.amp;
  w.a = d / w.rp + CLKW.t * 0;
  const yl = s.panY - d, yr = s.panY + d; // prettier-ignore
  clkPut(g, w);
  for (const [x, y] of [[w.x - s.reach, yl], [w.x + s.reach, yr]]) {
    clkChain(g, x, w.y, Math.round(y), y);
    g.drawImage(s.pan, Math.round(x - s.panW / 2), Math.round(y));
  } // prettier-ignore
  const px2 = Math.round(d * S);
  if (K.px !== px2) ((K.px = px2), TRADE.q(".beam").style.setProperty("--d", px2 + "px"));
}
// a spring wound up `n` times between r0 and r1: tight and blue, or loose and red
function clkSpring(g, x, y, r0, r1, n) {
  const turns = 0.7 + n * Math.min(0.8, (r1 - r0) / 18), metal = n < 1.6 ? "copper" : "steel", N = Math.round(turns * r1 * 6); // prettier-ignore
  for (const [dy, c] of [[1, clkCol(metal, 2)], [0, clkCol(metal, 5)]]) {
    g.fillStyle = c;
    for (let i = 0; i <= N; i++) {
      const u = i / N, a = u * turns * Math.PI * 2 - 1, r = lerp(r0, r1, u); // prettier-ignore
      g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r + dy), 1, 1);
    }
  } // prettier-ignore
}
function clkShop() {
  const q = TRADE.q, K = CLKS; // prettier-ignore
  if (!K.his || !K.his.isConnected) {
    K.his = uiMake("b", "clkn l", q(".beam"));
    K.mine = uiMake("b", "clkn r", q(".beam"));
    Object.assign(K, { was: "", left: TRADE.on.pat, pat: TRADE.on.pat, off: [], drop: 0 });
  }
  clkScene("clkshop", TRADE.e, clkShopMake, clkShopDraw);
  if (CLKW.scenes.clkshop.w !== CLKW.W) clkShow(CLKW.scenes.clkshop, 0);
}
// ---- 3. menus: a wheel at the top carries the tabs, an iron housing with windows holds the page ----
const CLKM = { a: 0, want: 0, tab: -1, sel: 0, kind: "", spin: 0, turn: 0 };
// the wheel of the tabs: its rim comes in from the top
function clkTabWheel(W) {
  const mod = W < 300 ? 5 : 7, w = clkWheel(W < 300 ? 72 : 84, mod, "bronze", "great", 14, 5); // prettier-ignore
  w.x = Math.round(W / 2);
  w.y = Math.round((W < 300 ? 19 : CLKW.H < 230 ? 17 : 22) - w.ra);
  return w;
}
// where each tab hangs on the rim
function clkTabs() {
  const T = [...el("mtabs").children], n = T.findIndex(b => b.classList.contains("on")), m = (T.length - 1) / 2, tall = innerWidth < innerHeight; // prettier-ignore
  T.forEach((b, i) => b.style.setProperty("--y", Math.round(-((i - m) ** 2) * (tall ? 1 : innerHeight < 500 ? 1 : 2.2)) + "px"));
  if (n >= 0 && n !== CLKM.tab) {
    if (CLKM.tab >= 0) CLKM.want += (n > CLKM.tab ? -1 : 1) * 0.15;
    CLKM.tab = n;
  }
}
function clkMenuMake(s, W, H) {
  const S = CLKW.S, box = e => { const r = e.getBoundingClientRect(); return { x: r.left / S, y: r.top / S, w: r.width / S, h: r.height / S }; }, low = H < 230, tall = W < H; // prettier-ignore
  s.kind = CLKM.kind;
  s.wheel = s.iron = s.big = null;
  if (s.kind === "start") return clkStartMake(s, W, H, low, tall);
  if (!el("mtabs").hidden) s.wheel = clkTabWheel(W);
  const b = box(el("mbox")), page = s.kind === "page", t = page && box(el("mside")); // prettier-ignore
  // gears round the housing, running off the screen
  const m = low ? 5 : 7, L = (s.train = [clkWheel(low ? 24 : 28, m, "bronze", "spoke", 6, 5)]); // prettier-ignore
  Object.assign(L[0], { x: Math.max(4, b.x - 6), y: b.y + b.h * 0.78 });
  L.push(clkMesh(clkWheel(16, m, "brass", "curve", 5, 4), L[0], -1.35));
  const R = (s.train2 = [clkWheel(low ? 26 : 32, m, "old", "spoke", 7, 5)]);
  Object.assign(R[0], { x: Math.min(W - 4, b.x + b.w + 8), y: b.y + b.h * 0.3 });
  R.push(clkMesh(clkWheel(14, m, "steel", "holes", 5, 4), R[0], 1.75));
  R.push(clkMesh(clkWheel(20, m, "bronze", "curve", 5, 4), R[1], 1.2));
  // what turns inside
  const port = page && box(el("mthing"));
  const I = (s.inside = []);
  if (page && port.w > 5) {
    const c = { x: port.x + port.w / 2, y: port.y + port.h / 2, r: port.w / 2 + (low ? 3 : 7) }; // prettier-ignore
    s.port = c;
    const w = clkWheel(low || tall ? 26 : 40, (c.r * 1.72) / (low || tall ? 26 : 40), "old", "spoke", 6, 3);
    Object.assign(w, { x: c.x, y: c.y });
    I.push(w);
  } else s.port = null;
  if (!page) {
    // no list of things: wheels in a tall window at the right of the housing
    const w = clkWheel(low ? 22 : 30, low ? 5 : 6, "brass", "spoke", 6, 5);
    Object.assign(w, { x: b.x + b.w * (tall ? 0.8 : 0.79), y: b.y + b.h * (tall ? 0.86 : 0.6) });
    I.push(w, clkMesh(clkWheel(14, low ? 5 : 6, "steel", "holes", 5, 4), w, -1.9), clkMesh(clkWheel(17, low ? 5 : 6, "bronze", "curve", 5, 4), w, 0.75));
  }
  const gap = page && !tall ? (box(el("mrows")).x + box(el("mrows")).w + t.x) / 2 : 0;
  s.iron = clkPlate(b.w + 2, b.h + 2, g => {
    clkBox(g, 0, 0, b.w, b.h, low ? 6 : 10);
    clkCut(g, () => {
      if (s.port) clkDisc(g, s.port.x - b.x, s.port.y - b.y, s.port.r);
      if (gap && !low) for (let y = 34; y < b.h - 40; y += 42) clkBox(g, gap - b.x - 4, y, 8, 34, 3);
      if (!page) clkBox(g, b.w * (tall ? 0.08 : 0.6), b.h * (tall ? 0.72 : 0.12), b.w * (tall ? 0.84 : 0.36), b.h * (tall ? 0.24 : 0.78), 8);
    });
  }, { base: 2 }); // prettier-ignore
  s.shade = clkShadow(s.iron, 0.6);
  // a train behind the slots
  if (gap && !low) {
    const f = clkWheel(18, 5, "brass", "spoke", 5, 3);
    Object.assign(f, { x: gap - 6, y: b.y + 58 });
    I.push(f, clkMesh(clkWheel(24, 5, "bronze", "spoke", 6, 3), f, 1.35));
    I.push(clkMesh(clkWheel(16, 5, "steel", "holes", 5, 3), I[I.length - 1], 1.8));
  }
  if (s.port) {
    const r = s.port.r, ring = clkPlate(r * 2 + 14, r * 2 + 14, g => (clkDisc(g, r + 7, r + 7, r + 6), clkCut(g, () => clkDisc(g, r + 7, r + 7, r - 1))), { metal: "brass", base: 3 }); // prettier-ignore
    for (let i = 0; i < 8; i++) clkRivet(ring.g, r + 7 + Math.cos((i + 0.5) * 0.785) * (r + 2.5), r + 6.5 + Math.sin((i + 0.5) * 0.785) * (r + 2.5), 1, "steel");
    s.iron.g.drawImage(ring, Math.round(s.port.x - b.x - r - 7), Math.round(s.port.y - b.y - r - 7));
  }
  const e = low ? 6 : 9;
  for (const [x, y] of [[e, e], [b.w - e, e], [e, b.h - e - 1], [b.w - e, b.h - e - 1]]) clkRivet(s.iron.g, x, y, low ? 2 : 4, "old", true); // prettier-ignore
  if (!low) for (let x = 40; x < b.w - 30; x += 34) for (const y of [6, b.h - 7]) clkRivet(s.iron.g, x, y, 1, "steel");
  s.b = b;
}
function clkMenuDraw(g, W, H, dt, s) {
  CLKM.a = clkTo(CLKM.a, CLKM.want, dt, 13);
  CLKM.turn = clkTo(CLKM.turn, CLKM.spin, dt, 12);
  const t = CLKW.t * 0.16 + CLKM.turn;
  if (s.kind === "start") return clkStartDraw(g, W, H, t, s);
  g.fillStyle = "rgb(4 6 11 / .78)";
  g.fillRect(0, 0, W, H);
  s.train[0].a = t * 0.5;
  s.train2[0].a = -t * 0.4;
  for (const L of [s.train, s.train2]) (clkDrive(L), L.forEach(w => clkPut(g, w)));
  const b = s.b, x = Math.round(b.x), y = Math.round(b.y); // prettier-ignore
  g.fillStyle = clkCol("iron", 0);
  g.fillRect(x + 6, y + 6, b.w - 12, b.h - 12);
  if (s.inside.length) {
    if (s.port) ((s.inside[0].a = t), s.inside[1] && (s.inside[1].a = t * 1.2));
    else s.inside[0].a = t;
    clkDrive(s.inside);
    for (const w of s.inside) clkPut(g, w);
  }
  if (s.port) ((g.fillStyle = "rgb(4 6 11 / .5)"), clkDisc(g, s.port.x, s.port.y, s.port.r));
  g.globalAlpha = 0.9;
  g.drawImage(s.shade, x + 1, y + 3);
  g.globalAlpha = 1;
  g.drawImage(s.iron, x, y);
  if (s.wheel) ((s.wheel.a = Math.PI / 2 + CLKM.a), clkPut(g, s.wheel));
}
// the name, letter by letter, with room between them. how: fillText or strokeText
function clkName(g, how, px) {
  let x = 0;
  for (const c of "DRIFT") (g && g[how](c, x, 0), (x += (g || CLKW.pen).measureText(c).width + px * 0.045));
  return x - px * 0.045;
}
// the first page: DRIFT cut out of a plate, and the machine behind it
function clkStartMake(s, W, H, low, tall) {
  const px = tall ? W * 0.5 : low ? H * 0.5 : Math.min(H * 0.52, W * 0.27), font = `800 ${px}px ClkCut, sans-serif`, X = Math.round(tall ? W * 0.07 : W * 0.05), Y = Math.round(tall ? H * 0.3 : low ? H * 0.5 : H * 0.5); // prettier-ignore
  const pen = clkCanvas(9, 9).g;
  pen.font = font;
  CLKW.pen = pen;
  const wide = clkName(null, "", px), k = (tall ? W * 0.86 : W * (low ? 0.5 : 0.56)) / wide; // prettier-ignore
  s.title = { x: X, y: Y - px * 0.75, w: wide * k, h: px * 0.78 };
  // light behind the letters
  s.fire = clkFill(W, H, (x, y) => {
    const v = 1 - Math.hypot((x - X - (wide * k) / 2) / (W * 0.42), (y - Y + px * 0.3) / (H * 0.42)) + (((x + y) & 1) - 0.5) * 0.05, i = Math.floor(clamp(v, 0, 0.99) * 6); // prettier-ignore
    return [[22, 12, 12], [70, 26, 12], [138, 52, 14], [196, 88, 22], [236, 134, 40], [255, 184, 84]][i];
  }); // prettier-ignore
  const m = low ? 5 : 7, L = (s.train = [clkWheel(low ? 26 : 30, m, "brass", "spoke", 6, 5)]); // prettier-ignore
  if (tall) {
    Object.assign(L[0], { x: W * 0.2, y: H * 0.2 });
    L.push(clkMesh(clkWheel(20, 7, "bronze", "curve", 5, 5), L[0], 0.45));
    s.train2 = [clkWheel(38, 7, "brass", "spoke", 6, 6)];
    Object.assign(s.train2[0], { x: W * 0.86, y: H * 0.72 });
    s.train2.push(clkMesh(clkWheel(16, 7, "steel", "holes", 5, 5), s.train2[0], 2.6));
  } else {
    Object.assign(L[0], { x: X + wide * k * 0.17, y: Y - px * 0.3 });
    L.push(clkMesh(clkWheel(18, m, "steel", "curve", 5, 5), L[0], 0.5));
    L.push(clkMesh(clkWheel(28, m, "bronze", "spoke", 6, 5), L[1], -0.42));
    const m2 = low ? 6 : 9;
    s.train2 = [clkWheel(36, m2, "brass", "spoke", 6, 8)];
    Object.assign(s.train2[0], { x: W * 0.87, y: H * 0.5 });
    s.train2.push(clkMesh(clkWheel(14, m2, "steel", "curve", 5, 6), s.train2[0], 2.35));
    s.train2.push(clkMesh(clkWheel(20, m2, "bronze", "spoke", 5, 6), s.train2[1], 1.1));
    s.train2.push(clkMesh(clkWheel(13, m2, "old", "holes", 5, 6), s.train2[0], -2.2));
  }
  s.iron = clkPlate(W, H, g => {
    g.fillRect(0, 0, W, H);
    clkCut(g, () => {
      g.save();
      g.translate(X, Y);
      g.scale(k, 1);
      g.font = font;
      g.textBaseline = "alphabetic";
      clkName(g, "fillText", px);
      g.restore();
      if (tall) clkBox(g, W * 0.42, H * 0.46, W * 0.7, H * 0.5, 9);
      else {
        g.beginPath();
        const x = W * (low ? 0.64 : 0.67);
        g.moveTo(x + 14, 14); g.lineTo(W + 9, 14); g.lineTo(W + 9, H - 14); g.lineTo(x - (low ? 10 : 112), H - 14); g.lineTo(x - (low ? 20 : 124), H - 26); g.lineTo(x - (low ? 20 : 124), H * 0.68); g.lineTo(x - (low ? 16 : 104), H * 0.6); g.lineTo(x - 12, H * 0.6); g.lineTo(x, H * 0.55); g.lineTo(x, 28);
        g.fill();
      }
    });
  }, { open: true, base: 2, shade: (x, y) => 0.35 - (y / H) * 0.6 }); // prettier-ignore
  // a brass lip round each letter
  const lip = clkPlate(W, H, g => {
    g.translate(X, Y);
    g.scale(k, 1);
    g.font = font;
    g.lineWidth = low || tall ? 5 : 8;
    g.lineJoin = "miter";
    g.miterLimit = 3;
    clkName(g, "strokeText", px);
    clkCut(g, () => clkName(g, "fillText", px));
    g.setTransform(1, 0, 0, 1, 0, 0);
  }, { metal: "brass", base: 3, wear: 0.3 }); // prettier-ignore
  s.iron.g.drawImage(clkShadow(lip, 0.5), 1, 3);
  s.iron.g.globalCompositeOperation = "destination-out";
  s.iron.g.save();
  s.iron.g.translate(X, Y);
  s.iron.g.scale(k, 1);
  s.iron.g.font = font;
  clkName(s.iron.g, "fillText", px);
  s.iron.g.restore();
  s.iron.g.globalCompositeOperation = "source-over";
  s.iron.g.drawImage(lip, 0, 0);
  s.shade = clkShadow(s.iron, 0.55);
  const step = low ? 24 : 32;
  for (let x = 12; x < W * (tall ? 1 : 0.62); x += step) (clkRivet(s.iron.g, x, 8, low ? 1 : 2, "steel"), !low && !tall && clkRivet(s.iron.g, x, H - 9, 2, "steel"));
  // a seam under the name
  const y0 = Y + (low ? 5 : 9);
  s.iron.g.fillStyle = clkCol("iron", 0);
  s.iron.g.fillRect(0, y0, W * (tall ? 1 : low ? 0.6 : 0.62), 1);
  s.iron.g.fillStyle = clkCol("iron", 4);
  s.iron.g.fillRect(0, y0 + 1, W * (tall ? 1 : low ? 0.6 : 0.62), 1);
}
function clkStartDraw(g, W, H, t, s) {
  g.drawImage(s.fire, 0, 0);
  s.train[0].a = t;
  s.train2[0].a = -t * 0.6;
  for (const L of [s.train, s.train2]) (clkDrive(L), [...L].reverse().forEach(w => clkPut(g, w)));
  g.drawImage(s.shade, 2, 4);
  g.drawImage(s.iron, 0, 0);
}
function clkMenu(page) {
  if (HUD.menu === "skills" || (typeof TREE === "object" && TREE.on)) return (clkTabs(), clkSceneOff("clkmenu"));
  const kind = HUD.menu === "start" ? "start" : page ? "page" : "small", key = [kind, HUD.menu, el("mtabs").hidden].join(); // prettier-ignore
  CLKM.kind = kind;
  const m = el("start");
  m.classList.toggle("clksmall", kind === "small");
  const s = clkScene("clkmenu", m, clkMenuMake, clkMenuDraw);
  if (CLKM.key !== key) ((CLKM.key = key), (s.w = 0));
  clkTabs();
  clkShow(s, 0);
}
// ---- 4. the skills: you are the wheel in the middle; eight trains of gears run out from it ----
// lengths are in the tree's own units. All gears have teeth of one size, or they would not mesh
const CLKG = {
  mod: 0.0119, drive: 44, idle: 12, small: 10, great: 20, lat: 0.0844, slip: 0.021, ways: { steamer: 22.5, talker: 67.5, slow: 112.5, trickster: 157.5, pilot: 202.5, breacher: 247.5, rammer: 292.5, runner: 337.5 },
  A: 0, a: 0, speed: 0, eng: {}, w: {}, made: "",
}; // prettier-ignore
CLKG.step = 2 * Math.sqrt((((CLKG.idle + CLKG.small) * CLKG.mod) / 2) ** 2 - CLKG.lat ** 2);
CLKG.first = ((CLKG.drive + CLKG.idle) * CLKG.mod) / 2; // (where the first idle wheel of a train stands)
// put every skill on its place in the trains
function clkTreeLay(T) {
  const G = CLKG;
  for (const w in WAYS) {
    const t = (-G.ways[w] * Math.PI) / 180, ux = Math.cos(t), uy = Math.sin(t), tiers = [...new Set(WAYS[w].skills.map(k => k.tier))].sort(); // prettier-ignore
    tiers.forEach((tier, i) => {
      const L = WAYS[w].skills.filter(k => k.tier === tier), great = tier === 4; // prettier-ignore
      L.forEach((k, j) => {
        const n = T.at[k.id], out = great ? G.first + i * G.step + ((G.idle + G.great) * G.mod) / 2 : G.first + (i + 0.5) * G.step, s = great ? 0 : L.length > 1 ? (j ? 1 : -1) : i % 2 ? 1 : -1; // prettier-ignore
        Object.assign(n, { x: ux * out - uy * s * G.lat, y: uy * out + ux * s * G.lat, r: great ? 0.12 : 0.06, side: s, ux, uy, i, great });
      });
    });
  }
  for (const b of BRIDGES) {
    const [p, q] = b.of.map(w => (G.ways[w] * Math.PI) / 180), a = -Math.atan2(Math.sin(p) + Math.sin(q), Math.cos(p) + Math.cos(q)); // prettier-ignore
    Object.assign(T.at[b.id], { x: Math.cos(a) * 0.8, y: Math.sin(a) * 0.8, r: 0.06, ux: Math.cos(a), uy: Math.sin(a) });
  }
}
// how big the machine is: whole pixels of ours to a unit
function clkTreeSize(T) {
  const tall = innerWidth < innerHeight, top = T.small ? (tall ? 60 : 50) : 72, S = (CLKG.S = T.small ? 1.5 : clamp(Math.floor(T.h / 430), 2, 6)), most = T.small ? 2.1 : 1; // prettier-ignore
  const u = Math.min((T.h * (tall ? 0.56 : 1) - top - 8) / 2.38, T.field[2] / 2.5);
  CLKG.A = Math.floor((u * most) / S);
  T.unit = (CLKG.A * S) / most;
  T.my = top + (T.field[3] - top - 6) / 2;
  T.mx = T.small ? T.field[2] / 2 : T.field[2] * 0.53;
}
// make all gears and the iron under them for this size
function clkTreeMake(T) {
  const G = CLKG, A = G.A, mod = G.mod * A, R = (G.R = Math.ceil(A * 1.32)), W = (G.w = {}); // prettier-ignore
  G.c = clkCanvas(R * 2, R * 2);
  const put = (w, x, y) => ((w.x = R + x * A), (w.y = R + y * A), w);
  W.you = put(clkWheel(G.drive, mod, "brass", "great", 8, 4), 0, 0);
  G.trains = {};
  for (const w in WAYS) {
    const L = (G.trains[w] = []), t = (-G.ways[w] * Math.PI) / 180, last = TREE_WAYS[w].tiers.length; // prettier-ignore
    for (let i = 0; i < last; i++) L.push(put(clkWheel(G.idle, mod, "steel", "holes", 4, 2), Math.cos(t) * (G.first + i * G.step), Math.sin(t) * (G.first + i * G.step)));
    for (const k of WAYS[w].skills) W[k.id] = clkWheel(k.tier === 4 ? G.great : G.small, mod, "dim", k.tier === 4 ? "great" : "solid", 5, k.tier === 4 ? 4 : 3);
  }
  for (const b of BRIDGES) W[b.id] = clkWheel(G.small, mod, "dim", "solid", 5, 3);
  // the iron: a ring, eight arms and a round plate, with holes
  const all = Object.keys(WAYS).map(w => (-G.ways[w] * Math.PI) / 180);
  G.iron = clkPlate(R * 2, R * 2, g => {
    g.translate(R, R);
    clkDisc(g, 0, 0, A * 0.36);
    g.lineWidth = A * 0.085;
    g.strokeStyle = "#000";
    g.beginPath();
    g.arc(0, 0, A * 0.8, 0, 7);
    g.stroke();
    for (const t of all) {
      g.save();
      g.rotate(t);
      clkBox(g, A * 0.3, -A * 0.155, A * 0.6, A * 0.31, A * 0.04);
      if (WAYS[Object.keys(WAYS)[all.indexOf(t)]].skills.some(k => k.tier === 4)) clkDisc(g, A * (G.first + 3 * G.step + 0.19), 0, A * 0.168);
      clkCut(g, () => { for (let i = 0; i < 3; i++) for (const s of [-1, 1]) clkDisc(g, A * (G.first + i * G.step), s * A * 0.112, A * 0.026); }); // prettier-ignore
      g.restore();
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }, { base: 2 }); // prettier-ignore
  for (const t of all) for (const s of [-1, 1]) clkRivet(G.iron.g, R + Math.cos(t + s * 0.2) * A * 0.8, R + Math.sin(t + s * 0.2) * A * 0.8, 2, "old", true);
  G.shade = clkShadow(G.iron, 0.6);
  // what stands behind all of it, in the pixels of the other screens
  const w = CLKW.W, h = CLKW.H, tall = w < h, S = CLKW.S, x0 = tall ? w : Math.round((T.small ? T.field[2] : T.field[2] + 4) / S), y0 = tall ? Math.round(T.field[3] / S) : 0; // prettier-ignore
  G.back = clkCanvas(w, h);
  G.deep = [clkWheel(34, T.small ? 5 : 8, "dim", "spoke", 6, 5), clkWheel(26, T.small ? 5 : 8, "dim", "spoke", 6, 5), clkWheel(30, T.small ? 5 : 8, "dim", "spoke", 6, 5)];
  for (const q of G.deep) q.step = 1.6;
  Object.assign(G.deep[0], { x: w * 0.02, y: h * (tall ? 0.42 : 0.86) });
  Object.assign(G.deep[1], { x: x0 * 0.98, y: h * (tall ? 0.1 : 0.16) });
  Object.assign(G.deep[2], { x: x0 * 1.0, y: h * (tall ? 0.5 : 0.95) });
  G.wall = clkPlate(w, h, g => {
    tall ? g.fillRect(0, y0, w, h) : g.fillRect(x0, 0, w, h);
    if (!T.small) clkCut(g, () => clkBox(g, x0 + 16, h * 0.845, w - x0 - 30, h * 0.115, 5));
  }, { open: true, base: 2 }); // prettier-ignore
  G.foot = T.small ? [] : [clkWheel(20, 5, "bronze", "spoke", 5, 3)];
  if (!T.small) {
    Object.assign(G.foot[0], { x: x0 + 50, y: h * 0.93 });
    G.foot.push(clkMesh(clkWheel(13, 5, "steel", "holes", 5, 3), G.foot[0], -0.25));
    G.foot.push(clkMesh(clkWheel(24, 5, "brass", "curve", 6, 3), G.foot[1], 0.3));
  }
  G.wallShade = clkShadow(G.wall, 0.7);
  for (let i = 10; i < (tall ? w : h); i += 26) tall ? clkRivet(G.wall.g, i, y0 + 5, 1, "steel") : clkRivet(G.wall.g, x0 + 6, i, T.small ? 1 : 2, "steel");
  G.tabs = clkTabWheel(w);
  G.top = clkCanvas(w, 34);
}
const clkGot = id => SKILLED.lent || !!SKILLED.got[id];
// turn everything that turns, and draw it into our own canvas
function clkTreeTurn(T, E, e, dt) {
  const G = CLKG, W = G.w, A = G.A, R = G.R, g = G.c.g, busy = E && e < 0.55; // prettier-ignore
  G.speed = clkTo(G.speed, CLKW.still ? 0 : busy ? 1.5 : 0.22, dt, 6);
  G.a += G.speed * dt;
  W.you.a = G.a;
  g.clearRect(0, 0, R * 2, R * 2);
  g.drawImage(G.shade, 1, 4);
  g.drawImage(G.iron, 0, 0);
  // chains of the bridges, over the ring
  for (const b of BRIDGES) for (const w of b.of) clkBelt(g, G.trains[w][Math.min(2, G.trains[w].length - 1)], R + T.at[b.id].x * A, R + T.at[b.id].y * A, clkGot(b.id) ? G.a * A * 0.12 : 0, clkGot(b.id)); // prettier-ignore
  for (const w in WAYS) {
    const L = G.trains[w], tiers = TREE_WAYS[w].tiers, t = (-G.ways[w] * Math.PI) / 180; // prettier-ignore
    let by = W.you, on = true; // prettier-ignore
    for (let i = 0; i < L.length; i++) {
      const q = L[i], S = WAYS[w].skills.filter(k => k.tier === tiers[i]); // prettier-ignore
      if (on) ((q.by = by), (q.phi = Math.atan2(q.y - by.y, q.x - by.x)), clkDrive([q]));
      clkMetal(q, on ? (i || wayCount(w) || SKILLED.lent ? "bronze" : "steel") : "dim");
      let next = null;
      for (const k of S) {
        const n = T.at[k.id], c = W[k.id], got = clkGot(k.id), now = E && E.id === k.id; // prettier-ignore
        const want = got ? (now ? clamp((e - 0.1) * 6, 0, 1) : 1) : 0;
        G.eng[k.id] = now ? smooth(want) : clkTo(G.eng[k.id] ?? want, want, dt, 8);
        const f = (1 - G.eng[k.id]) * G.slip;
        c.x = R + (n.x + (n.great ? n.ux * f : -n.uy * n.side * f)) * A;
        c.y = R + (n.y + (n.great ? n.uy * f : n.ux * n.side * f)) * A;
        const st = got ? "got" : skillState(k.id);
        clkMetal(c, got && !(now && e < 0.12) ? (SKILLED.lent && !SKILLED.got[k.id] ? "old" : "brass") : st === "yes" ? "steel" : st === "shut" ? "rust" : "dim");
        if (got && on && G.eng[k.id] > 0.5) ((c.by = q), (c.phi = Math.atan2(c.y - q.y, c.x - q.x)), clkDrive([c]), (next ||= c));
      }
      by = next || by;
      on = on && !!next;
    }
    for (const q of L) clkPut(g, q);
    for (const k of WAYS[w].skills) clkPut(g, W[k.id]);
    // the levers of the forks, over the wheels they push
    L.forEach((q, i) => {
      const S = WAYS[w].skills.filter(k => k.tier === tiers[i]);
      if (S.length < 2) return;
      const k = S.find(k => clkGot(k.id)), c = k && W[k.id]; // prettier-ignore
      clkLever(g, q.x, q.y, c ? c.x : q.x + Math.cos(t) * G.step * A * 0.52, c ? c.y : q.y + Math.sin(t) * G.step * A * 0.52, c ? "copper" : S.some(k => skillState(k.id) === "yes") ? "steel" : "dim");
    });
  }
  for (const b of BRIDGES) {
    const c = W[b.id], got = clkGot(b.id); // prettier-ignore
    c.x = R + T.at[b.id].x * A;
    c.y = R + T.at[b.id].y * A;
    if (got) c.a = -G.a * 2;
    clkMetal(c, got ? "copper" : skillState(b.id) === "yes" ? "steel" : "dim");
    clkPut(g, c);
  }
  clkPut(g, W.you);
  clkYou(g, R, R, A * 0.115, T.t);
}
// an arm from an axle to a wheel, with a grip
function clkLever(g, x0, y0, x1, y1, metal) {
  const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0))), dot = (i, s, d) => { g.fillStyle = clkCol(metal, i); for (let j = 0; j <= n; j++) g.fillRect(Math.round(x0 + ((x1 - x0) * j) / n) - s, Math.round(y0 + ((y1 - y0) * j) / n) - s + d, s * 2, s * 2); }; // prettier-ignore
  dot(0, 3, 1);
  dot(3, 2, 0);
  dot(5, 1, -1);
  clkRivet(g, x0, y0, 3, metal, true);
  if (metal !== "copper") clkRivet(g, x1, y1, 3, metal);
}
// a flat chain between two wheels
function clkBelt(g, q, x, y, run, on) {
  const dx = x - q.x, dy = y - q.y, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, m = on ? "copper" : "dim"; // prettier-ignore
  for (const s of [-1, 1])
    for (let d = ((((run * s) % 6) + 6) % 6) - 6; d < l; d += 6) {
      if (d < 0) continue;
      const X = Math.round(q.x + ux * d - uy * s * 4), Y = Math.round(q.y + uy * d + ux * s * 4); // prettier-ignore
      g.fillStyle = clkCol(m, 0);
      g.fillRect(X - 2, Y - 1, 4, 4);
      g.fillStyle = clkCol(m, 4);
      g.fillRect(X - 2, Y - 2, 4, 2);
      g.fillStyle = clkCol(m, 2);
      g.fillRect(X - 1, Y, 2, 2);
    }
}
// you, in the middle of the drive wheel: a small body before a fire that grows with what you are
function clkYou(g, x, y, r, t) {
  const n = skillStage(), k = Math.floor((Math.sin(t * 7) + Math.sin(t * 11.3)) * 0.8); // prettier-ignore
  g.fillStyle = clkCol("iron", 0);
  clkDisc(g, x, y, r + 2);
  ["#3a1409", "#8a2f0c", "#e0701c", "#ffc864"].forEach((c, i) => {
    if (i > n + 1) return;
    g.fillStyle = c;
    clkDisc(g, x, y + 2, r * (1 - i * (0.27 - n * 0.03)) + (i ? k * 0.5 : 0));
  });
  const p = Math.max(1, Math.round(r / 9)), b = (a, c, w, h) => g.fillRect(Math.round(x + a * p), Math.round(y + c * p), w * p, h * p); // prettier-ignore
  g.fillStyle = "#0a0a10";
  b(-1.5, -7, 3, 3);
  b(-3, -3.5, 6, 5);
  b(-4, -3, 1, 5);
  b(3, -3, 1, 5);
  b(-2.5, 1.5, 2, 6);
  b(0.5, 1.5, 2, 6);
}
// all of the skills' picture
function clkTreeDraw(g, U, E, e, now) {
  const T = TREE, G = CLKG, W = CLKW, made = [G.A, W.W, W.H, W.S, T.w, T.h].join(); // prettier-ignore
  if (G.made !== made) ((G.made = made), clkTreeMake(T), (G.last = 0));
  if (now - (G.last || 0) > (E ? 15 : 60)) {
    const dt = clamp((now - (G.last || now)) / 1000, 0, 0.06);
    G.last = now;
    clkTreeTurn(T, E, e, dt);
    CLKM.a = clkTo(CLKM.a, CLKM.want, dt, 13);
    const b = G.back.g;
    b.fillStyle = "#070a11";
    b.fillRect(0, 0, W.W, W.H);
    G.deep.forEach((w, i) => ((w.a = G.a * (i - 1 || 0.5) * 0.3), clkPut(b, w)));
    b.fillStyle = "rgb(7 10 17 / .45)";
    b.fillRect(0, 0, W.W, W.H);
    if (G.foot.length) ((G.foot[0].a = G.a * 0.7), clkDrive(G.foot), (b.fillStyle = "#04060a"), b.fillRect(Math.round(T.field[2] / W.S) + 8, 0, W.W, W.H), G.foot.forEach(w => clkPut(b, w)));
    b.drawImage(G.wallShade, 0, 3);
    if (T.w < T.h) b.drawImage(G.wallShade, 0, -3);
    else b.drawImage(G.wallShade, -3, 0);
    b.drawImage(G.wall, 0, 0);
    G.tabs.a = Math.PI / 2 + CLKM.a;
  }
  const S = W.S, k = U / G.A, bx = treeX(0) - G.R * k, by = treeY(0) - G.R * k; // prettier-ignore
  g.imageSmoothingEnabled = false;
  g.drawImage(G.back, 0, 0, W.W * S, W.H * S);
  g.save();
  g.beginPath();
  g.rect(0, 0, T.field[2], T.field[3]);
  g.clip();
  g.imageSmoothingEnabled = k * T.k < 1.9;
  // a light on the way you look at
  const n = T.at[T.sel];
  g.drawImage(G.c, bx, by, G.R * 2 * k, G.R * 2 * k);
  g.imageSmoothingEnabled = false;
  for (const id of T.order) if (id !== "you") clkIcon(g, id, U, E, e);
  if (n && T.sel !== "you") clkHold(g, treeX(n.x), treeY(n.y), n.r * U * 1.42, T.t);
  if (E) clkTreeEvent(g, U, E, e);
  clkNames(g, U);
  g.restore();
  if (!el("mtabs").hidden) {
    const c = G.tabs, q = G.top; // prettier-ignore
    q.g.clearRect(0, 0, q.width, q.height);
    clkPut(q.g, c);
    g.drawImage(q, 0, 0, q.width * S, q.height * S);
  }
}
// the drawing on a skill's wheel
function clkIcon(g, id, U, E, e) {
  const T = TREE, w = CLKG.w[id], n = T.at[id], K = SKILL_AT[id], st = clkGot(id) ? "got" : skillState(id), k = U / CLKG.A, x = treeX(0) + (w.x - CLKG.R) * k, y = treeY(0) + (w.y - CLKG.R) * k; // prettier-ignore
  if (x < -30 || y < -30 || x > T.w + 30 || y > T.h + 30) return;
  const r = n.r * U * (n.great ? 0.46 : 0.8), s = (r * 1.45) / 24, mine = st === "got"; // prettier-ignore
  g.fillStyle = mine ? "#ffdf8c" : st === "yes" ? "#0f1622" : st === "shut" ? "#1a0d0a" : "#0d121b";
  g.strokeStyle = mine ? "#5a3210" : st === "yes" ? "#ffc65c" : st === "shut" ? "#5b2f22" : "#33415a";
  g.lineWidth = st === "yes" ? 2 : 1.5;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
  g.stroke();
  g.save();
  g.translate(x - 12 * s, y - 12 * s);
  g.scale(s, s);
  g.lineWidth = Math.max(1.9, 1.35 / s);
  g.lineCap = g.lineJoin = "round";
  g.strokeStyle = mine ? "#2a1405" : st === "yes" ? "#fff3d6" : st === "shut" ? "#935343" : "#8494ad";
  g.stroke(iconPath(id));
  g.restore();
  if (st === "shut") ((g.strokeStyle = "#c4532f"), (g.lineWidth = 2.5), g.beginPath(), g.moveTo(x - r, y + r), g.lineTo(x + r, y - r), g.stroke());
  if (K.tier === 4 && mine && SKILLED.great === id) ((g.strokeStyle = "#fff0b4"), (g.lineWidth = 2), g.beginPath(), g.arc(x, y, r * 1.25, 0, 7), g.stroke());
}
// four jaws round the one you look at
function clkHold(g, x, y, r, t) {
  const q = Math.round(r + Math.sin(t * 5) * 1.2), l = Math.max(7, q * 0.42); // prettier-ignore
  x = Math.round(x);
  y = Math.round(y);
  for (const [c, w] of [["#000", 7], ["#fff3d6", 3]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    for (const a of [-1, 1]) for (const b of [-1, 1]) (g.moveTo(x + a * q, y + b * (q - l)), g.lineTo(x + a * q, y + b * q), g.lineTo(x + a * (q - l), y + b * q));
    g.stroke();
  } // prettier-ignore
}
// the names of the ways, on small plates at the ends of the trains
function clkNames(g, U) {
  const T = TREE, focus = T.at[T.sel].way, px = T.small ? 13 : Math.max(17, T.h * 0.021); // prettier-ignore
  g.textBaseline = "middle";
  g.textAlign = "center";
  g.font = `700 ${px}px ClkText, sans-serif`;
  for (const w in WAYS) {
    const a = (-CLKG.ways[w] * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), side = Math.abs(ux) > 0.6, on = w === focus, got = wayCount(w) > 0, name = WAYS[w].name, wide = Math.round(g.measureText(name).width + px * 1.1), h = Math.round(px * 1.55); // prettier-ignore
    let x = treeX(ux * 1.13), y = treeY(uy * 1.13); // prettier-ignore
    if (side) y += (uy < 0 ? -1 : 1) * (U * 0.155 + h / 2);
    else x += Math.sign(ux) * (U * 0.155 + wide / 2);
    if (T.small && T.zoom < 1.4) ((x = clamp(x, wide / 2 + 3, T.field[2] - wide / 2 - 3)), (y = clamp(y, 58, T.field[3] - h / 2 - 2)));
    x = Math.round(x - wide / 2);
    y = Math.round(y - h / 2);
    g.fillStyle = "#04060a";
    g.fillRect(x - 2, y - 2, wide + 4, h + 6);
    g.fillStyle = on ? "#f0c45c" : got ? "#96601c" : "#1e2736";
    g.fillRect(x, y, wide, h);
    g.fillStyle = on ? "#fff0b4" : got ? "#e8b852" : "#4a5c7a";
    g.fillRect(x, y, wide, 2);
    g.fillStyle = on ? "#1d0e06" : got ? "#fff6dc" : "#b9c5d8";
    g.fillText(name, x + wide / 2, y + h / 2 + 1);
  }
}
// learning: the wheel is pushed in, sparks fly where the teeth meet, and the whole machine runs faster for a moment
function clkTreeEvent(g, U, E, e) {
  const T = TREE, n = T.at[E.id], v = clamp((e - 0.2) / 0.5, 0, 1), x = treeX(n.x), y = treeY(n.y); // prettier-ignore
  if (v <= 0 || v >= 1) return;
  const s = Math.max(2, Math.round(U * 0.012));
  g.strokeStyle = `rgb(255 214 120 / ${1 - v})`;
  g.lineWidth = s * 2 * (1 - v);
  g.beginPath();
  g.arc(x, y, U * (0.07 + v * 0.4), 0, 7);
  g.stroke();
  for (let i = 0; i < 44; i++) {
    const a = hash(i) * 6.283, d = U * (0.05 + (1 - (1 - v) ** 2) * (0.12 + hash(i * 3) * 0.4)); // prettier-ignore
    g.fillStyle = i % 3 ? "#ffb23e" : "#fff0b4";
    g.globalAlpha = 1 - v;
    g.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d + v * v * U * 0.2), s, s);
  }
  for (const o of E.lost)
    for (let i = 0; i < 10; i++) {
      const p = T.at[o];
      g.fillStyle = "#c4532f";
      g.fillRect(Math.round(treeX(p.x) + (hash(i * 9) - 0.5) * U * 0.14 * (1 + v)), Math.round(treeY(p.y) + v * v * U * 0.25 + (hash(i * 4) - 0.5) * U * 0.08), s, s);
    }
  g.globalAlpha = 1;
}
// which way a finger means from far off
function clkTreeWay(x, y) {
  const T = TREE, d = Math.hypot(x - treeX(0), y - treeY(0)); // prettier-ignore
  if (d < T.unit * 0.24 || x > T.field[2] || y > T.field[3]) return null;
  const a = Math.atan2(treeY(0) - y, x - treeX(0));
  return Object.keys(WAYS).sort((p, q) => Math.abs(turnTo(a, (CLKG.ways[p] * Math.PI) / 180)) - Math.abs(turnTo(a, (CLKG.ways[q] * Math.PI) / 180)))[0];
}
// ---- the look itself ----
UI_LOOKS[8] = {
  cam: { wide: [0.84, 0.26, 0], tall: [0.92, 0, -0.33] },
  on() {
    CLKW.on = true;
    CLKW.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    clkSize();
    // (the title is cut with these letters: made again when they are here)
    if (!CLKW.font) (CLKW.font = document.fonts.load("800 40px ClkCut", "DRIFT")).then(() => ((CLKW.stamp = "f"), clkWake()));
    if (HUD.menu) (el("start").classList.contains("start"), (CLKM.key = ""), setTimeout(() => CLKW.on && HUD.menu && clkMenu(UI.page), 0));
    if (TALK.on && TALK.ready) clkTalkChoices();
  },
  off() {
    CLKW.on = false;
    for (const k in CLKW.scenes) (CLKW.scenes[k].c && CLKW.scenes[k].c.remove(), (CLKW.scenes[k].on = false));
    if (CLKT.claw) (CLKT.claw.remove(), (CLKT.claw = null));
    if (CLKS.his) (CLKS.his.remove(), CLKS.mine.remove(), (CLKS.his = CLKS.mine = null));
    el("start").classList.remove("clksmall");
    CLKM.key = "";
    CLKM.tab = -1;
  },
  choices: () => clkTalkChoices(),
  line: (name, text, mine) => mine && clkSceneOff("clktalk"),
  talkOff: () => clkSceneOff("clktalk"),
  tick() {
    const s = CLKW.scenes.clktalk;
    if (s && s.on && TALK.on) {
      if (document.documentElement.clientWidth && s.vw !== innerWidth + innerHeight) (s.vw && clkTalkChoices(), (s.vw = innerWidth + innerHeight));
      clkTalkMark();
    }
  },
  menu: page => clkMenu(page),
  mark() {
    if (HUD.sel !== CLKM.sel) ((CLKM.spin += (HUD.sel > CLKM.sel ? 1 : -1) * 0.22), (CLKM.sel = HUD.sel), clkWake());
    // (the round window follows the thing that lies in it)
    const s = CLKW.scenes.clkmenu;
    if (s && s.on && s.kind === "page") {
      const r = el("mthing").getBoundingClientRect(), k = [Math.round(r.left), Math.round(r.top), Math.round(r.width)].join(); // prettier-ignore
      if (k !== CLKM.port) ((CLKM.port = k), (s.w = 0), clkShow(s, 0));
    }
  },
  menuOff: () => (clkSceneOff("clkmenu"), (CLKM.key = "")),
  trade: () => (clkShop(), clkWake()),
  tradeOff: () => (clkSceneOff("clkshop"), (CLKS.was = ""), CLKS.his && (CLKS.his.remove(), CLKS.mine.remove(), (CLKS.his = null))),
  tree: () => (clkSceneOff("clkmenu"), clkTabs()),
  treeLay: clkTreeLay,
  treeSize: clkTreeSize,
  treeDraw: clkTreeDraw,
  treeWayAt: clkTreeWay,
};
