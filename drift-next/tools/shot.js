// Pictures of a place, without playing: node drift-next/tools/shot.js OUT "x,z,yaw,pitch[,low]" ... (--open: every unlocked door open; --place ID)
require("./fast.js"); // (draws five times faster here)
const { chromium } = require("playwright");
const path = require("path");
const args = process.argv.slice(2),
  take = k => (args.includes(k) ? args.splice(args.indexOf(k), 2)[1] : null),
  open = args.includes("--open") && !!args.splice(args.indexOf("--open"), 1),
  place = take("--place"),
  size = (take("--size") || "960x540").split("x").map(Number),
  [out, ...spots] = args;
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: size[0], height: size[1] } });
  p.on("pageerror", e => console.log("ERR", e.message));
  p.on("console", m => ["error", "warning"].includes(m.type()) && console.log(m.text().slice(0, 400)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  let i = 0;
  for (const s of spots) {
    const url = await p.evaluate(
      ([v, open, place]) => {
        if (place && PLACE.id !== place) (placeOpen(place), PLACE.ready && PLACE.ready());
        for (const m of PLACE.movers) if (open && m.tick && m.want !== undefined && !m.locked) ((m.want = m.open = 1), m.tick(0));
        bodyPlace(v[0], v[1], v[2]);
        BODY.pitch = v[3] || 0;
        BODY.low = v[4] || 0;
        document.getElementById("start").hidden = true;
        const cam = bodyCam(1);
        useLook(cam);
        drawFrame(cam, 0);
        return cv.toDataURL("image/png");
      },
      [s.split(",").map(Number), open, place],
    );
    require("fs").writeFileSync(`${out}-${i++}.png`, Buffer.from(url.split(",")[1], "base64"));
  }
  await b.close();
})();
