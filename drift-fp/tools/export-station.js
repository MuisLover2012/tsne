// Exports the Concord (the space station seen from outside) as an OBJ + MTL model and reference pictures.
// Usage: node drift-fp/tools/export-station.js [outDir]   (default: drift-fp/reference/concord)
const { chromium } = require("playwright");
const fs = require("fs"),
  path = require("path");
const root = path.resolve(__dirname, ".."),
  out = path.resolve(process.argv[2] || path.join(root, "reference/concord"));
fs.mkdirSync(out, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto("file://" + path.join(root, "index.html"));
  await p.waitForTimeout(1500);
  // stop the title loop and hide the menu, so only the station is drawn
  await p.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    for (const e of document.body.children) if (e.tagName !== "CANVAS" && !e.querySelector("canvas")) e.style.visibility = "hidden";
  });
  await p.waitForTimeout(300);
  // every quad of every station part, in world space, with its palette colour; rings and spokes at rest
  const data = await p.evaluate(() => {
    const parts = ["core", "bay", "swarm", ...C_RINGS.map((_, i) => "ring" + (i + 1))];
    parts.push(...C_SPOKES.map((_, i) => "spoke" + (i + 1)), ...C_STRUTS.map((_, i) => "strut" + (i + 1)));
    const meshes = STN.map((m, i) => ({
      name: parts[i] || "part" + i,
      quads: m.quads.map(q => ({ v: q.v.map(v => toW(m, v)), col: q.col, em: q.em })),
    }));
    return { meshes, pal: PAL };
  });
  // OBJ: one object per part, one material per palette colour (glowing ones marked _lit)
  const used = new Set();
  let obj = "# The Concord: the station hub of the Long Drift fleet\n# units: game units (the rings are 1800 across)\nmtllib concord.mtl\n",
    n = 0;
  for (const m of data.meshes) {
    obj += `o ${m.name}\n`;
    for (const q of m.quads) {
      const mat = "c" + q.col + (q.em ? "_lit" : "");
      used.add(mat);
      for (const v of q.v) obj += `v ${v[0].toFixed(2)} ${v[1].toFixed(2)} ${(-v[2]).toFixed(2)}\n`;
      obj += `usemtl ${mat}\nf ${q.v.map((_, k) => n + k + 1).join(" ")}\n`;
      n += q.v.length;
    }
  }
  const rgb = h => [0, 2, 4].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(" ");
  let mtl = "";
  for (const mat of [...used].sort()) {
    const c = rgb(data.pal[+mat.slice(1).split("_")[0]]);
    mtl += `newmtl ${mat}\nKd ${c}\n${mat.endsWith("_lit") ? `Ke ${c}\n` : ""}\n`;
  }
  fs.writeFileSync(path.join(out, "concord.obj"), obj);
  fs.writeFileSync(path.join(out, "concord.mtl"), mtl);
  // reference pictures, drawn by the game's own renderer from four sides
  const views = { front: [0.15, 0.25, 1], side: [1, 0.2, 0.1], top: [0.02, 1, 0.08], three_quarter: [0.8, 0.55, 0.9] };
  for (const [name, d] of Object.entries(views)) {
    await p.evaluate(d => {
      const T = [-250, -450, 0],
        p = add(T, mul(norm(d), 5000));
      CAM = { p, ...basis(sub(T, p)) };
      FB.fill(0);
      drawMeshes(STN);
      present();
    }, d);
    await p.locator("canvas").first().screenshot({ path: path.join(out, name + ".png") });
  }
  console.log(`wrote ${out}: ${data.meshes.length} parts, ${n / 4 | 0} faces`);
  await b.close();
})();
