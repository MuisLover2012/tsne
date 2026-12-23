// Contact sheets of the takedowns (13z): node tools/takedown.js [takedown-choke|takedown-quick|takedown-heavy|takedown-lose]
// [fp|tpv|front|side] [out.png] [frames]. fp: your own eyes (the default); tpv: the third-person camera; front, side: a
// still camera on your body and theirs. The room is lit up. A frame's label: the game's frame and the step it's in.
const { chromium } = require("playwright"),
  fs = require("fs"),
  path = require("path");
const [name = "takedown-choke", view = "fp", out, frames = "16"] = process.argv.slice(2),
  how = name.replace("takedown-", ""),
  OUT = out || `/tmp/${name}-${view}.png`;
(async () => {
  const b = await chromium.launch(),
    pg = await b.newPage({ viewport: { width: 640, height: 360 } });
  pg.on("pageerror", e => console.log("ERR", e.message));
  await pg.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await pg.goto("file://" + path.resolve(__dirname, "../index.html"));
  await pg.waitForTimeout(800);
  const url = await pg.evaluate(
    ([how, N, view]) => {
      resetRoom(0);
      KC.off = true;
      for (const o of ENEMIES) o.hidden = o !== ENEMIES[0];
      const e = ENEMIES[0],
        heavy = how === "heavy" || how === "lose",
        tick = () => {
          TIME += 1 / 60;
          FDT = 1 / 60;
          updWalk(1 / 60);
          mdx = mdy = 0;
        };
      Object.assign(e, { x: 14, y: 5, fa: 0, hp: heavy ? 230 : 130, heavy, path: null, duties: null });
      Object.assign(P, { x: 13.45, y: 5, a: 0, vx: 0, vy: 0, cr: 0, pitch: 0 });
      S.armed = false;
      P.gun = 0;
      addMod("test", "takedowns", { add: how === "choke" ? 1 : 2 });
      for (let i = 0; i < 40; i++) (tick(), renderWalk());
      Object.assign(e, { x: 14, y: 5, fa: 0 });
      TPV = view !== "fp";
      if (view === "front" || view === "side") {
        const a = view === "front" ? Math.PI : Math.PI * 1.5;
        takedownCam = cam => {
          takedownClock();
          Object.assign(cam, { x: 13.55 - Math.cos(a) * 1.25, y: 5 - Math.sin(a) * 1.25, a, h: 0.62, zm: 1.4, sl: -0.14 });
          return 1;
        };
      }
      if (heavy) struggleStart(e);
      else takedownStart(e);
      const c = document.createElement("canvas");
      c.width = 4 * 644;
      c.height = Math.ceil(N / 4) * 364;
      const g = c.getContext("2d");
      let n = 0,
        dead = -1;
      for (let i = 0; i < 260 && n < N; i++) {
        if (how === "heavy") keys.KeyQ = i % 6 < 3; // mashing wins it; "lose" never presses
        tick();
        if (e.dead && dead < 0) dead = i;
        DARK = -1.6;
        renderWalk();
        present();
        const take =
          how === "quick"
            ? i % 3 === 2
            : how === "lose"
              ? i % 12 === 0
              : dead < 0
                ? i % 40 === 0 || i === 6 || i === 12
                : (i - dead) % 8 === 1;
        if (!take) continue;
        const x = (n % 4) * 644,
          y = ((n / 4) | 0) * 364;
        g.drawImage(cv, x, y, 640, 360);
        g.fillStyle = "#fff";
        g.font = "16px monospace";
        g.fillText(`${i} ${GRAB.on ? GRAB.ph : TD.on ? TD.kind : "-"}`, x + 6, y + 18);
        n++;
      }
      return c.toDataURL();
    },
    [how, +frames, view],
  );
  fs.writeFileSync(OUT, Buffer.from(url.split(",")[1], "base64"));
  console.log(OUT);
  await b.close();
})();
