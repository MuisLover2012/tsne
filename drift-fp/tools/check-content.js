// Checks every content file without playing: node drift-fp/tools/check-content.js
// - every file in content/ is loaded by index.html (and nothing listed is missing)
// - every place builds: props exist, spawn, enemies, things and lamps stand inside the map on open floor
// - every quest has an id, a name, steps with text and a done test, and its compass targets point at real places
// Prints OK or each problem. Run it after adding or changing content.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const problems = [];
// 1. files on disk vs script tags
const walk = d =>
  fs
    .readdirSync(d, { withFileTypes: true })
    .flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const onDisk = walk(path.join(ROOT, "content"))
  .filter(f => f.endsWith(".js"))
  .map(f => path.relative(ROOT, f).split(path.sep).join("/"));
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const listed = [...html.matchAll(/<script src="(content\/[^"]+)"/g)].map(m => m[1]);
for (const f of onDisk) if (!listed.includes(f)) problems.push(`${f}: not loaded by index.html (add a script tag)`);
for (const f of listed) if (!onDisk.includes(f)) problems.push(`${f}: listed in index.html but the file is missing`);
// 2. and 3. in the game itself
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage();
  pg.on("pageerror", e => problems.push("page error: " + e.message));
  await pg.goto("file://" + path.join(ROOT, "index.html"));
  await pg.waitForTimeout(500);
  const found = await pg.evaluate(() => {
    const out = [];
    S = newState();
    const known = new Set([
      ...Object.keys(PLACE_DEFS),
      ...Object.keys(LEVELS),
      "bay",
      "core",
      "vigil",
      "skiff",
      ...Object.keys(ARMS),
    ]);
    for (const [id, def] of Object.entries(PLACE_DEFS)) {
      const at = `place ${id}`;
      if (!def.name) out.push(`${at}: no name`);
      for (const p of def.props || []) if (!PROP_M[p[0]]) out.push(`${at}: prop "${p[0]}" does not exist (see PROP_M)`);
      let L;
      try {
        L = buildPlace(def);
      } catch (e) {
        out.push(`${at}: does not build: ${e.message}`);
        continue;
      }
      const open = (x, y, what) => {
        const r = L.MAP[y | 0] && L.MAP[y | 0][x | 0];
        if (r !== "." && r !== "D") out.push(`${at}: ${what} at ${x}, ${y} is not on open floor`);
      };
      if (def.spawn) open(def.spawn[0], def.spawn[1], "spawn");
      for (const e of def.enemies || []) {
        open(e.x, e.y, "enemy");
        for (const [x, y] of e.patrol || []) open(x, y, "patrol point");
      }
      for (const l of def.lamps || [])
        if (l.x < 0 || l.y < 0 || l.x >= def.w || l.y >= def.h) out.push(`${at}: lamp outside the map`);
      for (const t of def.things || []) {
        if (t.x < 0 || t.y < 0 || t.x >= def.w || t.y >= def.h) out.push(`${at}: thing "${t.n}" outside the map`);
        if (typeof t.f !== "function") out.push(`${at}: thing "${t.n}" has no f (what it does)`);
      }
    }
    const ids = new Set();
    for (const q of QUESTS) {
      const at = `quest ${q.id}`;
      if (!q.id || ids.has(q.id)) out.push(`${at}: missing or repeated id`);
      ids.add(q.id);
      if (!q.n) out.push(`${at}: no name`);
      if (typeof q.start !== "function") out.push(`${at}: no start test`);
      (q.steps || []).forEach((s, i) => {
        if (!s.t) out.push(`${at} step ${i + 1}: no text`);
        if (typeof s.done !== "function") out.push(`${at} step ${i + 1}: no done test`);
        if (s.at) {
          let t = s.at;
          try {
            if (typeof t === "function") t = t({});
          } catch (e) {
            t = null;
          }
          if (t && !known.has(t.lvl)) out.push(`${at} step ${i + 1}: points at unknown place "${t.lvl}"`);
        }
      });
    }
    return { out, places: Object.keys(PLACE_DEFS).length, quests: QUESTS.length };
  });
  problems.push(...found.out);
  await b.close();
  console.log(`${onDisk.length} content files · ${found.places} places · ${found.quests} quests`);
  if (problems.length) {
    for (const p of problems) console.log("PROBLEM  " + p);
    process.exitCode = 1;
  } else console.log("OK");
})();
