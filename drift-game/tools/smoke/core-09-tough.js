// smoke checks, section "core", part 9 of 13: run by tools/smoke.js (node drift-game/tools/smoke.js --only core)
// SMK carries smoke.js's helpers and the names earlier parts of this section made; a part gives later parts what they use.
module.exports = async SMK => {
  const { check, ev, shot, zero, one, hid, dn, hard, gun } = SMK;
  const sk = await ev(() => {
    const r = {};
    resetRoom(2);
    resetSkills();
    SK.lv = 1;
    SK.xp = 0;
    // test mode: every stat starts at zero and points never run out
    r.zero = STATS.every(A => rankOf(A.id) === 0) && SK.free && statPtsFree() === Infinity;
    const hp0 = S.maxHp;
    r.body = learnSkill("body") && S.maxHp === Math.round(hp0 * 1.1);
    // a real tree: a perk needs the one above it, and a deeper tier needs the stat; a signature perk needs the top tier
    r.root = learnSkill("lean") && !learnSkill("shield") && !!skillBlock("shield");
    r.tier = !learnSkill("ram"); // tier 1 needs Body 3: refused at 1
    learnSkill("body");
    learnSkill("body");
    r.tier = r.tier && learnSkill("ram");
    for (let i = 0; i < 4; i++) learnSkill("body"); // Body 7: deep enough for tier 3, not for a signature perk
    r.sig = learnSkill("killcam") && learnSkill("intimidate") && !learnSkill("killchain");
    for (let i = 0; i < 3; i++) learnSkill("body");
    r.sig = r.sig && learnSkill("killchain");
    r.giveBack =
      !unlearnSkill("lean") &&
      !!unlearnBlock("lean") &&
      unlearnSkill("killchain") &&
      unlearnSkill("intimidate") &&
      unlearnSkill("killcam") &&
      unlearnSkill("ram") &&
      unlearnSkill("lean");
    wearBuild("none");
    r.trees =
      TREES.every(T => T.k.filter(k => !k.up).length === 1) &&
      STATS.every(A => TREES.filter(T => T.main && T.stats[0] === A.id).length === 1) &&
      TREES.every(T => T.stats.length === 1 || T.ship); // the Pilot tree (flying) sits on two stats
    r.noSmart = !Object.values(PERK_BY).some(k => k.guns && k.guns.includes("smart"));
    // Focus: critical hits now and then; Endurance: less damage and more stamina
    resetSkills();
    for (let i = 0; i < 10; i++) learnSkill("foc");
    for (let i = 0; i < 10; i++) learnSkill("end");
    r.focus = Math.abs(stat("critCh", 0) - 0.3) < 1e-9 && stat("critMul", SHOT.crit) > SHOT.crit;
    const h0 = { dmg: 10, how: "bolt", loc: "legs" },
      suit0 = GEAR_ST.worn.suit;
    GEAR_ST.worn.suit = null; // no suit taking its share first
    emit("youhurt", h0);
    GEAR_ST.worn.suit = suit0;
    r.endurance = Math.abs(h0.dmg - 7) < 1e-6 && stat("stamina", MOVE.sprint) === MOVE.sprint * 2;
    resetSkills();
    emit("kill", { who: ENEMIES[0], how: "shot" });
    r.xp = SK.xp === XP_FOR.shot;
    // counted points (not test mode): one stat and one perk point a level
    SK.free = false;
    gainXp(1000);
    r.levelled = SK.lv > 2 && statPtsFree() === SK.lv - 1 && perkPtsFree() === SK.lv - 1;
    // a level-20 run and gun: SMG spread falls with Hip shooter, killcams stack frenzy damage, Predator time speeds you
    wearBuild("runGun");
    testLevel(20);
    r.plan = rankOf("ref") > 5 && rankOf("bullet") > 0 && rankOf("tag") > 0;
    // a level-20 saboteur talks better (Nerve); a level-20 juggernaut takes less damage
    wearBuild("saboteur");
    testLevel(20);
    r.persuade = stat("persuade", 0) > 0;
    wearBuild("juggernaut");
    testLevel(20);
    const h = { dmg: 10, how: "bolt", loc: "legs" };
    emit("youhurt", h);
    r.tough = h.dmg < 9 && S.maxHp > 100;
    // saves and loads
    const sv = saveData().parts.skills;
    resetSkills();
    SAVERS.skills.load(sv);
    r.saved = rankOf("body") === sv.stat.body && SK.lv === 20 && !SK.free;
    // the screen: one page per stat: its tree drawn in voxels (15d) with a button per perk, and the stat itself as one
    // bar underneath; Q / E turn to the next stat's page
    SKILL_GROUP = "jugg";
    openSuit(2);
    r.screen =
      skillsTab.groups().length === TREES.length &&
      $("menu").querySelectorAll(".sSkTree .tNode").length === TREE_BY.jugg.k.length;
    r.lines = VSCENE.objs.filter(o => o.m === VCAM.m).length === TREE_BY.jugg.k.length; // a voxel tube for each perk
    r.pulse =
      VSCENE.wires.filter(w => w.m === VCAM.m).length === TREE_BY.jugg.k.filter(k => k.up && rankOf(k.up)).length &&
      !!$("menu").querySelector(".tLab.own u.lit");
    r.cam = (c =>
      c.width > 50 &&
      c
        .getContext("2d")
        .getImageData(0, 0, c.width, c.height)
        .data.some((v, j) => j % 4 === 0 && v > 120))($("menu").querySelector(".skVox")); // the voxel scene is drawn
    r.keep = (w0 => (renderSuit(), w0 === $("menu").querySelector(".skWorld")))($("menu").querySelector(".skWorld")); // redraws change only what differs: no flash
    r.step = (() => {
      SUIT_SEL[SUIT_TAB] = "lean";
      renderSuit();
      const up = skillsTab.nav(0, -1),
        dn = skillsTab.nav(0, 1);
      return !!up && /i:(killcam|ram|heavyfast)/.test(up.dataset.k) && !!dn && dn.classList.contains("skStat");
    })(); // the d-pad follows the tree's lines
    r.branches = new Set(VSCENE.objs.map(o => o.m)).size === 5; // the chosen tree, one behind and three ahead on the track
    r.stats =
      $("menu").querySelectorAll(".skStat").length === 1 &&
      $("menu").querySelector(".skStat").dataset.k === "i:body" &&
      $("menu").querySelector(".sTab.on").textContent === "Body · Juggernaut";
    // from the stat's bar, up goes back to the tree; nothing else is reachable from it
    SUIT_SEL[SUIT_TAB] = "body";
    renderSuit();
    r.stats = r.stats && skillsTab.nav(0, -1).dataset.k === "i:lean" && !skillsTab.nav(1, 0) && !skillsTab.nav(0, 1);
    // every perk says how to use it; a perk with keys names the controller's buttons too; the first button (A on a
    // pad) is the picked perk's own, never "learn everything"
    r.how = TREES.every(T => T.k.every(k => k.how && (k.how.auto || (k.how.keys && k.how.pad))));
    SUIT_SEL[SUIT_TAB] = "lean";
    renderSuit();
    r.how =
      r.how &&
      $("menu").querySelector(".sHow").textContent.includes("Hold Z or X") &&
      (pad0 => {
        Object.assign(PAD, { on: true, last: TIME });
        renderSuit();
        const ok = $("menu").querySelector(".sHow").textContent.includes("Aim (LT)");
        [PAD.on, PAD.last] = pad0;
        renderSuit();
        return ok;
      })([PAD.on, PAD.last]) &&
      ["act", undefined].includes(suitActs()[0].dataset.k) &&
      !$("menu").querySelector('[data-k="all"]') &&
      !!$("bAll");
    const rootY = $("menu").querySelector('[data-k="i:lean"]').offsetTop,
      leafY = $("menu").querySelector('[data-k="i:killchain"]').offsetTop;
    r.upward = rootY > leafY;
    // B goes straight back to the wheel; E (RB) turns to the next stat's page, the window keeps its size
    const stageH = $("menu").querySelector(".skStage").offsetHeight;
    suitGroup(1);
    r.flips = SKILL_GROUP === "acro" && $("menu").querySelector(".skStage").offsetHeight === stageH;
    r.fly = VCAM.to.at === VCAM.m * voxLen() && TREES[((VCAM.m % TREES.length) + TREES.length) % TREES.length].id === "acro";
    suitBack();
    r.back = SUIT_TAB === -1;
    showTab(2);
    // a click picks a perk, a second click on it learns a rank; at the top rank the first button stays, greyed out
    SKILL_GROUP = "jugg";
    SK.free = true;
    unlearnSkill("lean");
    SUIT_SEL[2] = "body";
    renderSuit();
    const tap = () => $("menu").querySelector('.tNode[data-k="i:lean"]').click(),
      c0 = rankOf("lean");
    tap();
    tap();
    r.clickLearn = rankOf("lean") === Math.min(c0 + 1, PERK_BY.lean.max);
    while (learnSkill("lean"));
    renderSuit();
    r.clickLearn = r.clickLearn && !!$("menu").querySelector(".skCard .btn[disabled]") && suitActs()[0].dataset.k !== "reset";
    closeSuit();
    SKILL_GROUP = "jugg";
    SK.free = LEVELUP.free;
    resetSkills();
    SK.lv = 1;
    wearBuild("none");
    resetRoom(2);
    return r;
  });
  check(
    "skills: five stats from zero, trees with tiers, crits, endurance, XP and levels, test levels, saved",
    Object.values(sk).every(Boolean),
    sk,
  ); // ---- abilities (15c): what perks let you do
  const ab = await ev(() => {
    const r = {};
    resetRoom(2);
    resetSkills();
    const e = ENEMIES.find(o => !o.dead);
    // a shoulder charge: sprint into a guard and it goes down
    SK.perk.ram = 2;
    applySkills();
    place(e.x - 0.4, e.y, 0);
    P.run = true;
    emit("tick", { dt: 1 / 60 });
    r.charge = e.stag > 2 && Math.hypot(e.kvx, e.kvy) > 3;
    P.run = false;
    // a dodge while reloading finishes the reload
    SK.perk.quickhands = 1;
    applySkills();
    P.rel = 1;
    emit("dodge", {});
    r.reload = P.rel < 0.05;
    // vanish: after a takedown you're very hard to see for a moment
    SK.perk.vanish = 1;
    applySkills();
    const st0 = stat("stealth", 4);
    emit("kill", { who: e, how: "takedown" });
    const hid = stat("stealth", 4) > st0 + 3;
    emit("tick", { dt: 4 });
    r.vanish = hid && stat("stealth", 4) === st0;
    resetSkills();
    wearBuild("none");
    resetRoom(2);
    return r;
  });
  check("abilities: battering ram, dodge reloads, vanish, more killcams", Object.values(ab).every(Boolean), ab);
  // ---- the Tough tree (15i): bandage, sprint on reserve, ignore pain, close kills, adrenaline, last breath
  const tough = await ev(() => {
    const r = {},
      hit = d => {
        const h = { dmg: d, how: "bolt" };
        emit("youhurt", h);
        S.hp = Math.max(0, S.hp - Math.round(h.dmg));
        return h.dmg;
      },
      tick = (n, dt = 1 / 60) => {
        for (let i = 0; i < n; i++) emit("tick", { dt });
      };
    resetRoom(2);
    resetSkills();
    const max = S.maxHp,
      e = ENEMIES.find(o => !o.dead);
    // Patch up: B bandages a little (hands busy, gun down), never past 75%, then not again for half a minute
    SK.perk.patch = 1;
    applySkills();
    S.hp = Math.round(max * 0.3);
    emit("bandage", {});
    tick(1);
    r.busy = P.busy > 1 && !!P.bodyM;
    tick(89);
    r.patch = Math.abs(S.hp - max * 0.5) < 1 && !(P.busy > 0) && !P.bodyM;
    emit("bandage", {});
    r.cooldown = !(TG.patchT > 0);
    AB.cd.patchup = 0;
    S.hp = Math.round(max * 0.7);
    emit("bandage", {});
    tick(90);
    r.cap = Math.abs(S.hp - max * 0.75) < 1;
    // stims work for everyone, also while sprinting
    S.hp = 30;
    S.stims = 1;
    P.healLeft = 0;
    P.run = true;
    useStim();
    r.stimRun = P.healLeft > 0 && S.stims === 0;
    P.healLeft = 0;
    // On reserve: winded, you may still sprint, and it costs health
    SK.perk.reserve = 1;
    applySkills();
    S.hp = max;
    P.winded = true;
    tick(60);
    r.reserve = stat("reserveRun", 0) > 0 && S.hp < max && S.hp > max - 6;
    P.run = false;
    P.winded = false;
    // Long breath: twice the seconds of sprint, so half the drain
    const st0 = stat("stamina", 8);
    SK.perk.longbreath = 1;
    applySkills();
    r.longbreath = Math.abs(stat("stamina", 8) - 2 * st0) < 1e-6;
    // Ignore pain: after a minute unhurt, the first 3 s of hits do half damage
    SK.perk.ignorepain = 1;
    applySkills();
    S.hp = max;
    TG.lastHit = -99;
    const n1 = hit(10);
    tick(60);
    const n2 = hit(10);
    tick(150);
    const n3 = hit(10); // the window is over: full damage, and no new window until a minute unhurt
    // hits in the window (n1, n2) land well under the hit after it (n3); other rules move the numbers a little
    r.ignorepain = n1 < 0.6 * n3 && n2 < 0.8 * n3 && n3 > 1.4 * n1 && HARDY.ignorepain.calm === 60;
    // Take a life and Blood scent: a close kill heals you, and for 3 s hits land softer and you run faster
    SK.perk.takelife = SK.perk.bloodscent = 1;
    applySkills();
    S.hp = 40;
    const run0 = stat("run", 1);
    place(e.x - 1, e.y, 0);
    emit("kill", { who: e, how: "shot" });
    r.takelife = S.hp > 40;
    r.bloodscent = stat("dmgTaken", 1) < 0.8 && stat("run", 1) > run0;
    tick(6, 1);
    r.scentFades = stat("run", 1) === run0;
    // Adrenaline: a hit under half health puts you at 70%, with half damage and quicker moves and reloads for 10 s
    SK.perk.adrenaline = 1;
    applySkills();
    TG.lastHit = TIME;
    const rel0 = stat("reload", 1);
    S.hp = Math.round(max * 0.6);
    hit(30);
    r.adrenaline = S.hp === Math.round(max * 0.7) && stat("dmgTaken", 1) <= 0.5 && stat("reload", 1) < rel0;
    tick(11, 1);
    r.adrenFades = stat("reload", 1) === rel0;
    // Last breath: 0 health keeps you fighting a few seconds; a kill brings you back to half, otherwise you go down
    SK.perk.laststand = 1;
    applySkills();
    TG.lastHit = TIME;
    S.hp = 10;
    hit(80);
    r.lastbreath = S.hp === 1 && TG.dyingT > 0 && document.body.classList.contains("lastbreath") && hit(50) === 0;
    emit("kill", { who: e, how: "shot" });
    r.saved = S.hp >= max / 2 && !document.body.classList.contains("lastbreath");
    S.hp = 10;
    hit(80);
    r.ready = S.hp === 0 && !(TG.dyingT > 0); // not again for 90 seconds: that hit drops you
    AB.cd.laststand = 0;
    S.hp = 10;
    hit(80);
    tick(7, 1);
    r.down = P.down > 0;
    SLOWMO.t = 0;
    timeScale(0);
    resetSkills();
    resetRoom(2);
    return r;
  });
  check(
    "tough: patch up (busy hands, 75% cap, cooldown), stims while running, on reserve, long breath, ignore pain, take a life, blood scent, adrenaline, last breath",
    Object.values(tough).every(Boolean),
    tough,
  );
  Object.assign(SMK, { tough });
};
