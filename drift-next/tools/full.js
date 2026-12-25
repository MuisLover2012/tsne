// Full screen, with a real click and real keys: node drift-next/tools/full.js [PICTURE.png]     NODE_PATH=$(npm root -g)
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  let bad = 0;
  const say = (ok, w, more) => (
    ok || bad++,
    console.log(ok ? "ok   " : "FAULT", w, ok || more === undefined ? "" : JSON.stringify(more))
  );
  const open = async url => {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on("pageerror", e => say(false, e.message));
    // (the clock of the page stands still: this is about the menu)
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto(url);
    return p;
  };
  const url = "file://" + path.resolve(__dirname, "../index.html");
  const p = await open(url),
    now = () => p.evaluate(() => ({ full: fullOn(), want: SET.full, menu: HUD.menu, row: [...document.querySelectorAll("#mrows button")].map(e => e.textContent).find(t => /Full/.test(t)), play: PLAYING })); // prettier-ignore
  await p.waitForFunction(() => HUD.menu === "start");
  let r = await now();
  say(!r.full && r.row === "Full screenOff", "the first menu has a row for it, and it is off", r);
  await p.click("#mrows button:has-text('Full screen')");
  await p.waitForFunction(() => fullOn(), null, { timeout: 4000 }).catch(() => {});
  r = await now();
  say(r.full && r.want && r.row === "Full screenOn", "a click on it fills the screen", r);
  if (process.argv[2]) await p.screenshot({ path: process.argv[2] });
  await p.keyboard.press("o");
  await p.waitForTimeout(300);
  r = await now();
  say(!r.full && !r.want && r.row === "Full screenOff", "O ends it", r);
  await p.evaluate(() => playPart("arena"));
  await p.waitForTimeout(700);
  await p.keyboard.press("o");
  await p.waitForTimeout(400);
  r = await now();
  say(r.full && r.play, "O fills it while you play, and the game goes on", r);
  // (Escape as a browser does it: the full screen shuts, the mouse is let go, the game pauses)
  await p.evaluate(() => (playStop(), document.exitFullscreen()));
  await p.waitForTimeout(300);
  r = await now();
  say(!r.full && r.want && r.menu === "pause", "Escape in the middle of it pauses, and it is not forgotten", r);
  await p.click("#mrows button:has-text('Go on')");
  await p.waitForTimeout(400);
  r = await now();
  say(r.full && r.play, "go on, and the screen is full again", r);
  await p.evaluate(() => playStop());
  await p.waitForTimeout(800);
  await p.evaluate(() => document.exitFullscreen());
  await p.waitForTimeout(300);
  r = await now();
  say(!r.full && !r.want, "shut in the menu itself: it stays shut", r);
  await p.close();
  // where the page is shown in a frame that does not allow it
  const s = await b.newPage();
  await s.addInitScript(
    () => (
      (window.requestAnimationFrame = () => 0),
      ["fullscreenEnabled", "webkitFullscreenEnabled"].forEach(k => Object.defineProperty(document, k, { get: () => false }))
    ),
  );
  await s.goto(url);
  await s.waitForFunction(() => HUD.menu === "start");
  await s.click("#mrows button:has-text('Full screen')");
  await s.waitForTimeout(200);
  const t = await s.evaluate(() => [document.getElementById("mfoot").textContent, SET.full]);
  say(/tab of its own/.test(t[0]) && !t[1], "where it is not allowed, the menu says what to do", t);
  await b.close();
  console.log(bad ? `${bad} faults` : "all well");
  process.exit(bad ? 1 : 0);
})();
