// Look at and measure acting and touching in a cutscene (how to direct it: drift-game/ACTING.md).
//   node drift-game/tools/acting.js NAME --at 4,9.5            frames at those moments: the game's picture, two plain
//                                                              evenly lit views of the people touching, and each touch measured
//   node drift-game/tools/acting.js --file draft.scene --at 3  a scene from a text file
//   (NAME may be a life scene too, content/life/*.js: it is measured in its own level)
//   node drift-game/tools/acting.js NAME --check               the whole scene: for every hand on every thing the worst
//                                                              gap and depth, and everyone cutting into someone or something
//                                                              (ANIMATION.md); exit code 1 if anything is off (over 4 cm)
//   --clips S    how often the clipping is measured in --check, seconds (0.25; 0 leaves it out)
//   --focus ID   which person the plain views centre on (else whoever is touching something)
//   --zoom N     how close the plain views are (pixels a cell, 900)   --size 960x540   --out DIR (/tmp/acting)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const { labRender } = require("./lab.js");
const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf("--" + k);
  return i < 0 ? d : args[i + 1];
};
const has = k => args.includes("--" + k);
const OUT = opt("out", "/tmp/acting");
const [VW, VH] = opt("size", "960x540").split("x").map(Number);
const LIMIT = 4; // centimetres a touch may be off
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: VW, height: VH } });
  const errs = [];
  pg.on("pageerror", e => errs.push(e.message));
  await pg.goto("file://" + path.resolve(__dirname, "../index.html"));
  await pg.waitForTimeout(600);
  await pg.evaluate(`window.labRender = ${labRender}`);
  let name = args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--") && args[i - 1] !== "--check"));
  const file = opt("file");
  try {
    if (file) name = await pg.evaluate(src => addScene(src), fs.readFileSync(file, "utf8"));
    if (!name) throw new Error("name a scene or give --file");
    // a life scene (LIFE.md) is measured in the level it plays in
    await pg.evaluate(n => {
      if (!SCENES[n] && LIFE_SRC[n]) {
        const set = Object.keys(LIFE_SETS).find(k => LIFE_SETS[k].some(e => e.scene === n));
        useLevel(Object.keys(LEVELS).find(k => LEVELS[k].life === set));
        resetRoom(0);
        SCENES[n] = LIFE_SRC[n];
        window.SETUP_LIFE = true;
      }
      compileScene(n);
    }, name);
  } catch (e) {
    console.log("SCENE ERROR: " + e.message.split("\n    at ")[0]);
    await b.close();
    process.exit(1);
  }
  await pg.evaluate(() => window.SETUP_LIFE || resetRoom(SETUP_START));
  if (has("check")) {
    const rows = await pg.evaluate(
      ([n, c]) => {
        playScene(n); // the scene's room, for its props
        cutSeek(0);
        return actCheck(n, 0.1, c);
      },
      [name, +opt("clips", 0.25)],
    );
    let bad = 0;
    console.log(`${name}: ${rows.filter(r => !r.clip).length} touches, ${rows.filter(r => r.clip).length} overlaps`);
    for (const r of rows) {
      const off = r.bad > 0.35;
      bad += off;
      if (r.clip) {
        console.log(
          `  ${off ? "OFF " : "ok  "}${r.touch.padEnd(34)} ${r.from.toFixed(1).padStart(5)}–${r.to.toFixed(1).padEnd(5)} ${String(r.inside).padStart(5)} voxels  deep ${String(r.deep).padStart(4)} cm @${r.deepAt}${r.bad ? `  (off for ${r.bad} s)` : ""}`,
        );
        continue;
      }
      console.log(
        `  ${off ? "OFF " : "ok  "}${r.touch.padEnd(34)} ${r.from.toFixed(1).padStart(5)}–${r.to.toFixed(1).padEnd(5)} gap ${String(r.gap).padStart(4)} cm${r.gap ? " @" + r.gapAt : ""}  deep ${String(r.deep).padStart(4)} cm${r.deep ? " @" + r.deepAt : ""}${r.short ? `  out of reach by ${r.short} cm` : ""}${r.bad ? `  (off for ${r.bad} s)` : ""}`,
      );
    }
    if (errs.length) console.log("page errors:\n  " + errs.join("\n  "));
    await b.close();
    process.exit(bad || errs.length ? 1 : 0);
  }
  await pg.evaluate(n => {
    playScene(n);
    document.querySelectorAll(".ui").forEach(e => (e.style.display = "none"));
  }, name);
  const times = opt("at", "0").split(",").map(Number);
  const cells = [];
  for (const t of times) {
    const info = await pg.evaluate(
      ([t, focus, px]) => {
        cutSeek(t);
        renderWalk();
        present();
        const sc = CUT.sc,
          touches = actTouches(sc, t),
          tq = Math.round(t * ACT.rate) / ACT.rate,
          ids = focus
            ? focus.split(",")
            : [...new Set(touches.flatMap(r => [r.who, r.on.split(/[ .]/)[0]]))].filter(id => sc.actors[id]),
          who = ids.length ? ids : sc.order.filter(id => !sc.actors[id].ship && actorAt(sc, id, tq).vis).slice(0, 2),
          items = who.map(id => {
            const a = sc.actors[id],
              s = actorAt(sc, id, tq);
            return {
              b: a.prop || a.item ? { m: a.look, x: s.x, y: s.y, fa: s.fa, oz: s.z || 0, lean: null } : castBody(sc, id, s, tq),
            };
          }),
          // centre on the hands that touch, else on the people's chests
          pts = items.flatMap(it =>
            it.b.m.limbs && it.b.m.limbs.hands
              ? [0, 1]
                  .map(i => handFrame(it.b, i))
                  .filter(Boolean)
                  .map(h => h.at)
              : [],
          ),
          mid =
            pts.length && touches.length
              ? pts.reduce((p, q) => add3(p, q), [0, 0, 0]).map(v => v / pts.length)
              : [items[0].b.x, items[0].b.y, 0.45],
          fa = items[0].b.fa,
          views = [fa + Math.PI + 0.6, fa + Math.PI / 2, fa - 0.9].map(yaw =>
            labRender(items, { yaw, pitch: 0.25, at: mid, px, w: 380, h: 380 }, true),
          );
        return { touches, views };
      },
      [t, opt("focus"), +opt("zoom", 900)],
    );
    const shot = (await pg.screenshot()).toString("base64");
    console.log(`\n${t.toFixed(2)} s`);
    for (const r of info.touches)
      console.log(`  ${r.who} ${r.hand} on ${r.on}: gap ${r.gap} cm, deep ${r.deep} cm, inside ${r.inside}`);
    cells.push({ t, shot, ...info });
  }
  const sheet = await b.newPage({ viewport: { width: 1160, height: 400 } });
  await sheet.setContent(
    `<body style="margin:0;background:#111;font:12px monospace;color:#ccc;padding:4px">` +
      cells
        .map(
          c =>
            `<div style="margin-bottom:10px"><div style="padding:4px;color:#fff"><b style="color:#e8573a">${c.t.toFixed(2)} s</b> ` +
            c.touches.map(r => `${r.who} ${r.hand} on ${r.on}: gap ${r.gap} cm, deep ${r.deep} cm`).join(" · ") +
            `</div><div style="display:flex;gap:2px"><img src="data:image/png;base64,${c.shot}" style="height:380px">` +
            c.views.map(v => `<img src="${v}" style="height:380px">`).join("") +
            `</div></div>`,
        )
        .join("") +
      `</body>`,
  );
  await sheet.setViewportSize({ width: Math.round((380 * VW) / VH) + 3 * 382 + 12, height: 400 });
  const sp = path.join(OUT, `act-${name}.png`);
  await sheet.screenshot({ path: sp, fullPage: true });
  console.log(`\nsheet: ${sp}`);
  if (errs.length) console.log("\npage errors:\n  " + errs.join("\n  "));
  await b.close();
  if (errs.length) process.exit(1);
})();
