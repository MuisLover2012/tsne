// Bring voxel models over from the first game: node drift-next/tools/bring.js [name ...] (NODE_PATH=$(npm root -g)). It opens
// drift-game headless, merges each model's voxels into as few boxes as it can, and writes them between the two marks in js/11-models.js.
// Without names it brings the list below. `--list` prints every model there is with its size in metres.
const { chromium } = require("playwright"),
  fs = require("fs"),
  path = require("path");
const LIST = (
  "chest potStove jugs scrapHeap scrap trashPile crateStack cargoBox package bedroll cup binS bucketLeak wallShelf jacket framePic " +
  "fanStopped packCrate toolTray broom cells brick pack ventRound crateDump tarp tableR rattleBin"
).split(" ");
const FILE = path.resolve(__dirname, "../js/11-models.js"),
  MARKS = ["// <brought from the first game by tools/bring.js>", "// </brought>"];
// runs in the old game's page: a model's voxels as boxes [x0, y0, z0, x1, y1, z1, colour] in voxels; x to the right seen from the
// front, y up, z out of its back. Colours from 16 glow. Voxels nobody can see may take any colour, so boxes grow through them
function mergeModel(name) {
  const { g, X, Y, Z, s } = PROP_M[name].grid,
    E = 255,
    at = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= X || y >= Y || z >= Z ? E : g[(z * Y + y) * X + x]),
    hid = (x, y, z) => at(x - 1, y, z) !== E && at(x + 1, y, z) !== E && at(x, y - 1, z) !== E && at(x, y + 1, z) !== E && at(x, y, z - 1) !== E && at(x, y, z + 1) !== E, // prettier-ignore
    done = new Uint8Array(g.length),
    out = [];
  const fits = (x0, x1, y0, y1, z0, z1, c) => {
    for (let z = z0; z <= z1; z++)
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const v = at(x, y, z);
          if (v === E || done[(z * Y + y) * X + x] || (v !== c && !hid(x, y, z))) return false;
        }
    return true;
  };
  for (let z = 0; z < Z; z++)
    for (let y = 0; y < Y; y++)
      for (let x = 0; x < X; x++) {
        const c = at(x, y, z);
        if (c === E || done[(z * Y + y) * X + x] || hid(x, y, z)) continue;
        let best = null;
        for (const order of ["xyz", "xzy", "yxz", "yzx", "zxy", "zyx"]) {
          const b = { x: [x, x], y: [y, y], z: [z, z] };
          for (const k of order)
            for (const [i, d] of [[1, 1], [0, -1]]) // prettier-ignore
              for (;;) {
                b[k][i] += d;
                const t = { x: [...b.x], y: [...b.y], z: [...b.z] };
                t[k] = i ? [b[k][1], b[k][1]] : [b[k][0], b[k][0]];
                if (!fits(...t.x, ...t.y, ...t.z, c)) {
                  b[k][i] -= d;
                  break;
                }
              }
          const v = (b.x[1] - b.x[0] + 1) * (b.y[1] - b.y[0] + 1) * (b.z[1] - b.z[0] + 1);
          if (!best || v > best.v) best = { ...b, v };
        }
        const [a, b, d] = [best.x, best.y, best.z];
        for (let k = d[0]; k <= d[1]; k++)
          for (let j = b[0]; j <= b[1]; j++) done.fill(1, (k * Y + j) * X + a[0], (k * Y + j) * X + a[1] + 1);
        out.push([X - 1 - a[1], d[0], b[0], X - a[0], d[1] + 1, b[1] + 1, c]);
      }
  const lo = [0, 1, 2].map(k => Math.min(...out.map(b => b[k]))),
    hi = [0, 1, 2].map(k => Math.max(...out.map(b => b[k + 3])));
  return { s: +(s * 2.2).toFixed(5), size: hi.map((v, k) => v - lo[k]), boxes: out.map(b => b.map((v, i) => (i < 6 ? v - lo[i % 3] : v))) }; // prettier-ignore
}
(async () => {
  const names = process.argv.slice(2),
    b = await chromium.launch(),
    p = await b.newPage();
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../../drift-game/index.html") + "#intro");
  await p.waitForFunction(() => typeof PROP_M !== "undefined" && PROP_M.bed);
  if (names[0] === "--list") {
    console.log(await p.evaluate(() => Object.keys(PROP_M).filter(k => PROP_M[k].grid).map(k => k + " " + ["X", "Z", "Y"].map(a => (PROP_M[k].grid[a] * PROP_M[k].grid.s * 2.2).toFixed(2)).join(" x ")).join("\n"))); // prettier-ignore
    return b.close();
  }
  const rows = [];
  for (const n of names.length ? names : LIST) {
    const m = await p.evaluate(`(${mergeModel})(${JSON.stringify(n)})`);
    console.log(n, m.boxes.length, "boxes", m.size.map(v => (v * m.s).toFixed(2)).join(" x "));
    rows.push(
      `BROUGHT.${n} = { s: ${m.s}, size: [${m.size}], b: "${m.boxes.map(q => q.map(v => v.toString(36)).join(".")).join(" ")}" };`,
    );
  }
  await b.close();
  const src = fs.readFileSync(FILE, "utf8"),
    [i, j] = MARKS.map(m => src.indexOf(m));
  if (i < 0 || j < 0) throw new Error("no marks in " + FILE);
  fs.writeFileSync(
    FILE,
    src.slice(0, i + MARKS[0].length) + "\n// prettier-ignore\n{\n" + rows.join("\n") + "\n}\n" + src.slice(j),
  );
})();
