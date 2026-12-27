// "Try the skills" (js/47b-tryskills.js): node drift-next/tools/tryskills.js [--pics DIR] [--part 1|2|3] (NODE_PATH=$(npm root -g))
require("./fast.js"); // (draws faster here)
const { chromium } = require("playwright"), path = require("path"); // prettier-ignore
const args = process.argv.slice(2), pics = args.includes("--pics") ? args[args.indexOf("--pics") + 1] : null; // prettier-ignore
const part = args.includes("--part") ? +args[args.indexOf("--part") + 1] : 0; // (a third of the skills, to run beside each other)
let bad = 0;
const say = (ok, words, more) => (ok || bad++, console.log(`${ok ? "ok   " : "FAULT"} ${words}`, ok ? "" : JSON.stringify(more)));
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); // prettier-ignore
  p.on("pageerror", e => say(false, "page: " + e.message));
  p.on("console", m => m.type() === "error" && say(false, m.text().slice(0, 400)));
  await p.addInitScript(() => {
    window.FRAMES_DUE = [];
    window.requestAnimationFrame = f => window.FRAMES_DUE.push(f);
  });
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  const shot = async (n, size) => {
    if (!pics) return;
    if (size) await p.setViewportSize(size);
    await p.evaluate(() => { frameDt = 0.001; hudTick(0.02); drawNow(); drawNow(); for (const f of FRAMES_DUE.splice(0)) if (HUD.menu) f(performance.now() + 900); }); // prettier-ignore
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${pics}/${n}.png` });
    if (size) await p.setViewportSize({ width: 1280, height: 720 });
  };
  // a story is waiting in the browser, with two skills of its own
  let r = await p.evaluate(() => {
    cv.requestPointerLock = null;
    window.S = t => PLAYTEST.step(t, 60);
    playFresh();
    S(0.5);
    skillLearn("peek", true);
    skillLearn("airstep", true);
    BODY.pose = null;
    saveNow();
    window.OWN_SAVE = localStorage.getItem(SAVE_KEY);
    window.OWN_SKILLS = Object.keys(SKILLED.got).sort().join();
    playStop("start");
    const all = tryAll();
    menuPick(HUD.rows.findIndex(q => q[0] === "Try the skills"));
    return { story: !!OWN_SAVE, menu: HUD.menu, rows: HUD.rows.length, missing: Object.keys(SKILL_AT).filter(id => !all.includes(id)), twice: all.length - new Set(all).size, n: all.length };
  }); // prettier-ignore
  say(r.story && r.menu === "tryskills" && !r.missing.length && !r.twice, `on the start menu, ${r.n} skills in ${r.rows - 3} groups, none left out`, r);
  await shot("groups");
  await p.evaluate(() => menuTurn(-1));
  await shot("groups-end");
  r = await p.evaluate(() => {
    menuPick(1);
    const on = () => tryAll().filter(tryHas).length, out = []; // prettier-ignore
    trySwitchAll(2);
    out.push(on() === 0);
    trySwitch("airtwo");
    out.push(tryHas("airtwo") && tryHas("airstep") && on() === 2);
    trySwitch("airstep");
    out.push(on() === 0);
    trySwitchAll(1);
    trySwitch("storm");
    out.push(on() === tryAll().length - 1);
    HUD.sel = 1;
    menuMark();
    return { out, own: Object.keys(SKILLED.got).sort().join() === OWN_SKILLS };
  });
  say(r.own && r.out.every(Boolean), "switching: what it needs comes along, what grew from it goes, and yours is not touched", r);
  await shot("dodge");
  await p.evaluate(() => ((TRYS.group = tryGroups().findIndex(g => g[0] === "Shotguns")), menuOpen("trypick"), (HUD.sel = 4), menuMark()));
  await shot("shotguns");
  await shot("phone-list", { width: 844, height: 390 });
  await shot("upright-list", { width: 390, height: 844 });
  await p.evaluate(() => (menuOpen("try"), menuTurn(-1)));
  await shot("fight-menu");
  // each of them, one by one
  const ids = await p.evaluate(part => tryAll().filter((_, i) => !part || i % 3 === part - 1), part);
  const faults = [];
  for (const id of ids) {
    const f = await p.evaluate(id => {
      const out = [], T = () => TRY.how; // prettier-ignore
      menuOpen("tryskills");
      tryOne(id);
      S(0.1);
      if (T().hp && FIGHT.hp !== T().hp) out.push("health " + FIGHT.hp);
      S(0.9);
      const want = T().place || (SKILL_AT[id].way === "ship" ? "flight" : "arena");
      if (PLACE.id !== want) out.push("place " + PLACE.id);
      for (const k of tryNeeds(id)) if (!skill(k)) out.push("not lent: " + k);
      if (SKILL_AT[id].tier === 4 && want === "arena" && greatNow() !== id) out.push("great key: " + greatNow());
      if (want === "arena") {
        const L = FOES.list.filter(f => !f.off), n = TRY_WHO[T().who][1].length; // prettier-ignore
        if (L.length !== n) out.push(`${L.length} of ${n} people`);
        if (T().mood && L.some(f => f.awake)) out.push("they are awake");
        if (!T().mood && L.some(f => !f.awake)) out.push("they are not awake");
        if (T().gun && GUN.id !== T().gun) out.push("in hand: " + GUN.id);
      }
      if (TRYS.el.hidden || !TRYS.el.textContent.includes(SKILL_AT[id].name)) out.push("no card");
      return out;
    }, id);
    if (f.length) faults.push([id, ...f]);
    if (["storm", "wallrun", "shotBlind", "face", "blink"].includes(id)) await shot("try-" + id);
    if (id === "storm") await shot("phone-try", { width: 844, height: 390 });
  }
  say(!faults.length, `each of the ${ids.length} begins: lent with what it needs, the right people, the right weapon, its card`, faults);
  r = await p.evaluate(() => {
    const out = {};
    tryOne("lastbreath");
    S(0.2);
    for (const f of FOES.list) foeAway(f);
    FIGHT.mercy = MOVE.safe = 0;
    fightHurt(1);
    S(0.1);
    out.saved = !FIGHT.down && FIGHT.hp > 0;
    fightKey("KeyN");
    S(0.2);
    out.next = TRYS.one === tryAll()[tryAll().indexOf("lastbreath") + 1];
    tryOne("hop");
    S(0.2);
    for (const f of FOES.list) foeHurt(f, 99, [1, 0, 0], [f.p.x, 1.2, f.p.z], false, true);
    S(4.6);
    out.up = FOES.live === 3 && FOES.list.every(f => !f.awake);
    fightKey("KeyK");
    out.list = HUD.menu === "tryskills";
    menuBack();
    out.back = PLAYING;
    playPart("ship");
    S(0.3);
    out.given = Object.keys(SKILLED.got).sort().join() === OWN_SKILLS && !SKILLED.lent && !TRY.on;
    out.kept = localStorage.getItem(SAVE_KEY) === OWN_SAVE;
    playStory();
    out.story = QUEST.on && !!HUD.line && PLACE.id === "berth-row" && Object.keys(SKILLED.got).sort().join() === OWN_SKILLS;
    // and straight from trying to the story
    tryOne("storm");
    S(0.2);
    playStory();
    S(0.2);
    out.straight = !TRY.on && !TRYS.own && QUEST.on && Object.keys(SKILLED.got).sort().join() === OWN_SKILLS;
    return out;
  });
  say(Object.values(r).every(Boolean), "next with N, they stand up again unaware, K brings the list, and after it your skills and your save are as they were", r);
  await b.close();
  console.log(bad ? bad + " faults" : "all well");
  process.exit(bad ? 1 : 0);
})();
