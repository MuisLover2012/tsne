// ===== plain hands: what the skills of the twelve plain guns (24c) do. Loaded after 63, in the same way. Test: tools/skills.js =====
// fresh: the Clerk has just come to hand; three: who the Marcher's burst has hit, how often; go: the next burst may come at once; held: time runs slow behind the glass; met: who the shot in hand has hit
const DRILL = { fresh: false, three: null, n: 0, held: false, go: false, met: [], fell: false };
const DRL = v3();
{
  const fire = gunFire, hurt = foeHurt, fall = foeFall, tick = gunsTick, steady = gunSteady, dodge = moveDodge, take = gunTake, open = fightOpen, line = gunLine; // prettier-ignore
  gunSteady = () =>
    steady() || (holds("stitch", "stitchRun") && (MOVE.kind === "slide" || BODY.pace > 1.2)) || (holds("dray", "drayStand") && BODY.low > 0.5 && BODY.ground); // prettier-ignore
  gunTake = id => {
    take(id);
    if (GUN.next === id) DRILL.fresh = id === "clerk";
  };
  moveDodge = () => {
    const ok = dodge();
    if (!ok) return ok;
    if (holds("warrant", "warrantLoad") && GUN.load.warrant < GUNS.warrant.load) roundBack("warrant", 4);
    if (holds("broom", "broomDodge")) ((GUN.rest = 0), (PLAIN.pump = 0));
    return ok;
  };
  // one more in its line: the Dray's round goes on into whoever is next
  gunLine = (g, i) => {
    let n = line(g, i);
    if (g === GUNS.dray && n && skill("drayRow")) {
      THROUGH.push(...DRILL.met);
      const wall = useRay(EYEP, SHOT, g.far), hit = foesRay(EYEP, SHOT, wall, THROUGH); // prettier-ignore
      if (hit) (foeHurt(hit.foe, g.hurt, SHOT, vadd(DRL, EYEP, SHOT, hit.d), hit.head, true), n++);
    }
    return n;
  };
  gunFire = g => {
    const D = DRILL, id = GUN.id, last = GUN.load[id] === 1, noise = g.noise; // prettier-ignore
    if (!PLAIN_IDS.includes(id)) return fire(g);
    D.met = [];
    D.fell = false;
    if (g.burst && !PLAIN.on) ((D.three = null), (D.n = 0));
    if (id === "clerk" && skill("clerkSoft")) g.noise = 3;
    fire(g);
    g.noise = noise;
    const met = [...new Set(D.met)];
    D.fresh = false;
    if (id === "sparrow") {
      if (skill("sparrowFly") && !BODY.ground) GUN.load.sparrow = Math.min(g.load, GUN.load.sparrow + 1);
      if (skill("sparrowDown"))
        for (const f of FOES.list)
          if (deedOut(f) && f.K.gun && armOff(f.p.x, f.p.z) < 0.16 && seesYou(f.p.x, 1.3, f.p.z)) ((f.charge = 0), (f.wait = Math.max(f.wait, 0.9))); // prettier-ignore
    } else if (id === "elder" && last && skill("elderLast") && met.length) {
      for (const f of met) foeStagger(f, AIMD, 4);
      foesRound(
        met[0].p.x,
        met[0].p.z,
        7,
        f => met.includes(f) || ((f.charge = 0), (f.blow = null), (f.wait = Math.max(f.wait, 1.6))),
      );
    } else if (id === "marcher") {
      for (const f of met) f === D.three ? D.n++ : ((D.three = f), (D.n = 1));
      if (D.n >= 3) {
        if (skill("marchThree") && !D.three.dead) (D.three.shield && foeUnshield(D.three, AIMD), foeStagger(D.three, AIMD, 3));
      }
      if (D.n > 1 && !PLAIN.left && skill("marchOn")) D.go = true;
    } else if (id === "thresher") {
      if (skill("threshBack")) for (const f of met) if (!f.dead) (foeStagger(f, AIMD, 1.5), (f.wait = Math.max(f.wait, 0.4)));
      if (skill("threshChaff")) foesSweep(EYEP, AIMD, 5, 0.8);
    } else if (id === "anvil") {
      if (skill("anvilWall")) (gunAim(), knockThrough(60, 0.9985, g.hurt, true));
      if (skill("anvilDeck"))
        for (const f of met) foesRound(f.p.x, f.p.z, 3.2, (q, w) => q !== f && foeStagger(q, [w[0] || 0.01, 0, w[2]], 2.4));
    }
    if (D.fell && id === "widow" && skill("widowNext")) GUN.rest = 0.05;
  };
  foeHurt = (f, n, dir, at, head, through) => {
    if (f.dead || f.off || deedHow() !== "gun" || !PLAIN_IDS.includes(GUN.id)) return hurt(f, n, dir, at, head, through);
    const id = GUN.id, low = at[1] < 0.85; // prettier-ignore
    if (id === "clerk" && DRILL.fresh && skill("clerkDraw")) n *= 4;
    DRILL.met.push(f);
    hurt(f, n, dir, at, head, through);
    if (id === "longhand") {
      if (skill("longMark")) f.marked = Math.max(f.marked || 0, 12);
      if (head && skill("longFull")) (roundBack("longhand"), (GUN.rest = 0.04));
    } else if (id === "warrant" && low && skill("warrantStop") && !f.dead) (foeStagger(f, dir, 0.3), (f.wait = 1.7));
  };
  foeFall = (f, dir, push, head) => {
    const how = deedHow();
    fall(f, dir, push, head);
    if (how !== "gun") return;
    if (GUN.id === "stitch" && skill("stitchBack")) roundBack("stitch", 17);
    if (GUN.id === "widow") DRILL.fell = true;
  };
  gunsTick = (dt, mine) => {
    const load = GUN.load.broom;
    tick(dt, mine);
    if (load !== undefined && GUN.state === "reload" && GUN.load.broom === load + 1 && holds("broom", "broomTwo"))
      GUN.load.broom += ammoDraw("broom", Math.min(GUNS.broom.load, load + 2) - GUN.load.broom);
    if (DRILL.go) ((DRILL.go = false), (GUN.rest = 0.03));
    // the hand on the hammer: the trigger may stay in
    if (GUN.firing && holds("elder", "elderFan")) GUN.asked = 0.1;
    // time slows behind the glass
    const slow = GUN.ads && GUN.aim > 0.7 && FIGHT.breath > 0.05 && GUN.state === "ready" && holds("widow", "widowBreath") && FOES.list.some(deedOut); // prettier-ignore
    if (slow) ((FIGHT.breath = Math.max(0, FIGHT.breath - mine * 0.6)), (FIGHT.calm = MOVE_SET.breath.wait));
    if (slow !== DRILL.held) ((DRILL.held = slow), GUN.held || (PACES.hold = slow));
  };
  fightOpen = () => {
    open();
    Object.assign(DRILL, { fresh: false, three: null, n: 0, held: false, go: false, met: [], fell: false });
    Object.assign(PLAIN, { left: 0, t: 0, pump: 0 });
  };
  // (the fan is as fast as the wheel turns)
  const gap = GUNS.elder.gap;
  Object.defineProperty(GUNS.elder, "gap", { get: () => (GUN.firing && skill("elderFan") ? 0.13 : gap), enumerable: true });
}
