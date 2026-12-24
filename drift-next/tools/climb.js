// Can you get out of a place by jumping? node drift-next/tools/climb.js [arena raid bigship]     NODE_PATH=$(npm root -g)
// from many spots of each fight place: nine seconds of nothing but jumps, wall jumps and dodges. You must stay under its roof and inside its walls (08)
const { chromium } = require("playwright");
const path = require("path");
const places = process.argv.length > 2 ? process.argv.slice(2) : ["arena", "raid", "bigship"];
// runs in the page
function climb(id) {
  let q = 7;
  const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, bad = []; // prettier-ignore
  PLAYING = true;
  SKILLED.lent = false;
  placeStart(id);
  PLAYTEST.step(0.05);
  FOES.noWaves = true;
  for (const f of FOES.list) foeAway(f);
  SKILLED.got = { wallkick: true, wallrun: true, airstep: true, airtwo: true };
  const box = [1e9, -1e9, 1e9, -1e9], spots = []; // prettier-ignore
  for (const cell of SOLID.still.values())
    for (const s of cell) for (let i = 0; i < 4; i++) box[i] = (i % 2 ? Math.max : Math.min)(box[i], s[[0, 3, 2, 5][i]]);
  // (a spot counts if you can stand there upright)
  for (let i = 0; i < 6000 && spots.length < 60; i++) {
    const x = lerp(box[0], box[1], rnd()), z = lerp(box[2], box[3], rnd()); // prettier-ignore
    bodyPlace(x, z, 0);
    const S = solidNear(x, z, 0.8);
    if (navOk(x, z) && useRay([x, 1, z], [0, 1, 0], 40) < 39 && !bodyHits(S, x, z) && bodyHeadroom(S)) spots.push([x, z]);
  }
  let top = 0;
  for (const [x, z] of spots) {
    bodyPlace(x, z, rnd() * 6.28);
    for (let i = 0; i < 1080; i++) {
      Object.assign(INPUT, { f: 1, s: 0, run: true, low: false });
      if (i % 240 === 0) BODY.yaw = rnd() * 6.28;
      FIGHT.breath = 2;
      if (i % 14 === 0) moveLeap();
      bodyStep(1 / 120);
      top = Math.max(top, BODY.y);
      const at = [BODY.x, BODY.y + 1, BODY.z], up = useRay(at, [0, 1, 0], 60), down = useRay(at, [0, -1, 0], 60); // prettier-ignore
      if (up < 59 && down < 59) continue;
      bad.push(`from ${x.toFixed(1)}, ${z.toFixed(1)} to ${at.map(v => v.toFixed(1))}`);
      break;
    }
  }
  return [spots.length > 30 && !bad.length, `${id}: ${spots.length} spots, highest ${top.toFixed(1)} m, got out ${bad.length} times ${bad.slice(0, 3).join("; ")}`]; // prettier-ignore
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  let wrong = 0;
  for (const [ok, words] of await Promise.all(
    places.map(async id => {
      const p = await b.newPage({ viewport: { width: 320, height: 200 } });
      await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
      await p.goto("file://" + path.resolve(__dirname, "../index.html") + "#place-arena");
      return p.evaluate(climb, id);
    }),
  ))
    (ok || wrong++, console.log(ok ? "ok  " : "BAD ", words));
  await b.close();
  process.exit(wrong ? 1 : 0);
})();
