// ===== ties: what the systems make of each other. Weapons in shops and before guards, what people say to somebody who is no longer nobody,
// the first spark, the find in the raid. Loaded last: it wraps functions of other files by name and adds nothing of its own to the save but facts =====
// Facts: ties.said.PLACE (the stage they last spoke of), law.feared (a guard once stepped aside for you), arms.echo (how much of the find you have seen)

// ---------- weapons over the counter ----------
// arms: who sells what, some at a time (they change with your clock). trust: only to somebody the keeper trusts. Guns are sold from the moment
// the first one has done its work in the story: until then finding a gun is what it is about
const SHOP_ARMS = {
  hesk: {
    sells: ["clerk", "steam", "broom", "warrant", "flash", "marcher", "knife", "iron"],
    show: 4,
    say: "Behind her, on the shelf with the lids. She counts these twice.",
    trust: [],
    only: {
      arm: "needle",
      say: "Long and thin, in a blanket behind the lids. She has never said whose it was.",
      asks: "Bring her box down without looking in it, and it is half the price.",
      favour: () => fact("job.box") === "straight",
    },
  },
  tamo: {
    sells: ["elder", "stitch", "baton", "longhand", "torch", "sparrow", "hammer", "dray", "tie"],
    show: 4,
    say: "In the case. Nobody came back for it.",
    trust: ["widow", "limpet", "anvil", "hush", "lob", "thresher", "skip", "arc", "gyre"],
    only: {
      arm: "swap",
      say: "Under three cloths. He doesn't like to touch it.",
      asks: "Open the lane's crate up in the hold, and it is half the price.",
      favour: () => !!fact("raid.crate"),
    },
  },
};
const shopArmsOpen = () => !QUEST.on || !!fact("story.gunShown");
const shopTrusts = id => !isFrom("guard") && !["robbed", "squeezed", "beaten"].includes(fact("heist." + id)) && !["angry", "cold"].includes(mindMood(id)) && (mindOf(id).trust >= 58 || (fact(shopFact(id, "sold")) || 0) >= 3 || !!fact("raid.crate")); // prettier-ignore
// the rows of weapons a keeper has today
function shopArms(id) {
  const S = SHOP_ARMS[id],
    turn = Math.floor((gearData().clock || 0) / 360),
    some = (L, n) =>
      (M => M.map((_, i) => M[(i + turn) % M.length]).slice(0, n))(
        L.filter(a => GUNS[a].slot === "throw" || !gearHas(armThing(a))),
      ),
    row = (a, say, note) => ({ thing: armThing(a), say: `${GUNS[a].say} ${say}`, note, got: () => armGive(a, 1) });
  return [
    ...shopOnly(id),
    ...some(S.sells, S.show).map(a => row(a, S.say, "")),
    ...(shopTrusts(id)
      ? some(S.trust, 2).map(a => row(a, "Forbidden. From under the floor, and he looks at the door first.", "Forbidden"))
      : []),
  ];
}
// the one weapon you find with this keeper and nowhere else: something to save for. What you put down for it comes off the price
function shopOnly(id) {
  const O = SHOP_ARMS[id].only;
  if (!O || gearHas(armThing(O.arm))) return [];
  const thing = armThing(O.arm), half = O.favour(), paid = fact(shopFact(id, "aside")) || 0, ask = Math.round(shopPrice(id, thing) * (half ? 0.5 : 1)); // prettier-ignore
  const full = Math.max(0, ask - paid), least = Math.max(0, Math.round(ask * SHOPS[id].trade.least) - paid); // prettier-ignore
  return [{ thing, full, least, free: least < 1, aside: true, paid, say: `${GUNS[O.arm].say} ${O.say}${half ? "" : " " + O.asks}`, note: paid ? `Yours for the rest: ${paid} paid` : half ? "Half the price, for you" : "Nowhere else", got: () => (factSet(shopFact(id, "aside"), 0), armGive(O.arm, 1)) }]; // prettier-ignore
}
for (const id in SHOP_ARMS) {
  const S = SHOPS[id],
    was = S.extra;
  S.extra = () => [
    ...(was ? was() : []),
    ...(shopArmsOpen() ? shopArms(id) : []),
  ];
}

// ---------- a weapon in your hand, where guards can see it ----------
const ARM_TOOLS = ["iron", "hammer"]; // (half the docks walks about with these)
const lawArmed = () => (typeof TOWNGUN === "object" && TOWNGUN.on ? GUN.id || "" : ((T => (T && (T.gun || (T.arm && !ARM_TOOLS.includes(T.arm))) ? T.arm || T.gun : ""))(THINGS[gearHeld()]))); // prettier-ignore
const TIES = { t: 0, open: 0, place: null, hum: 0, first: false, lamp: 0 };
function lawArmedTick() {
  const id = lawArmed();
  if (!id || LAW.mode || LAW.soon || LAW.quiet > 36 || TALK.on || BODY.pose || (FIGHT.on && !TOWNGUN.on) || !lawPlace())
    return void (TIES.open = 0);
  const p = PEOPLE.find(
    q => q.feet && !q.hidden && lawGroup(q.id) === "guard" && Math.abs((q.base || 0) - BODY.y) < 1 && lawSees(q, 9),
  );
  if (!p) return;
  if (!TIES.open)
    say(
      p,
      ARM_BANNED.includes(id)
        ? "What is THAT? Put it down. Put it DOWN."
        : lawStand("guard") === "in" || isFrom("guard")
          ? "Away with that. You know better."
          : "Put that away. Now.",
      2.6,
    );
  mindGlance(p, "you", 3);
  if (++TIES.open < (ARM_BANNED.includes(id) ? 3 : 5)) return;
  TIES.open = 0;
  crimeDone("goods", { of: p.id, seen: true });
}
{
  // stopped with it in your hand: it goes out of sight first, and what nobody may have stays with them
  const stop = lawStop;
  lawStop = (who, o) => {
    if (lawArmed() && GEAR.hand) gearPocket(true);
    const ok = stop(who, o);
    if (!ok || !TALK.on || (o && o.kind ? o.kind : fact("law.last")) !== "goods") return ok;
    const done = TALK.done;
    TALK.done = (...a) => {
      done(...a);
      if (["run", "fight"].includes(LAW.mode)) return;
      const D = gearData(), bad = D.have.filter(r => lawNever(r.id)); // prettier-ignore
      D.have = D.have.filter(r => !bad.includes(r));
      if (bad.length)
        worldAfter(0.8, () =>
          hudTell(`They keep ${bad.map(r => THINGS[r.id].name.replace(/^The /, "the ")).join(" and ")}`, 3.4),
        );
    };
    return ok;
  };
}

// ---------- no longer nobody ----------
// what they say when you have become somebody: place: [who, Known, Feared, Unbound]. Once for each stage in each place
const STAGE_SAYS = {
  "berth-row": ["maret", "You walk different. Who have you been running from?", "The little ones play at being you now. I told them to stop.", "I knew you when you couldn't pay for heat. I'd like you to remember that."],
  well: ["tess", "That's the one. I saw how they moved. I saw it!", "Take it. No, no cells. Just don't stand there so long.", "Make room. Everybody, make some room."],
  bar: ["keeper", "Somebody asked about you. I said I'd never seen you. That was free.", "First cup's on the wood. I like my tables whole.", "Sit where you want. They'll move."],
  docks: ["dock1", "You carry yourself like somebody who gets back up.", "You don't lift anything here any more. The others wouldn't like to see it.", "My brother says you're not real. ...Good evening."],
}; // prettier-ignore
function stageTick() {
  const st = skillStage(),
    row = STAGE_SAYS[PLACE.id],
    key = "ties.said." + PLACE.id;
  if (!st || SKILLED.lent || !row || (fact(key) || 0) >= st || TALK.on || BODY.pose || LAW.mode || lawHeat() > 1) return;
  const p = mindBody(row[0]);
  if (!p || len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z) > 4.5 || !useSees([...p.head()], USE_CAM.eye)) return;
  factSet(key, st);
  mindGlance(p, "you", 4);
  say(p, row[st], 3.8);
  if (st > 1)
    for (const q of PEOPLE)
      if (q !== p && q.feet && !q.hidden && q.id && mindTemper(q.id).nerve < 45 && len2(q.pos[0] - BODY.x, q.pos[2] - BODY.z) < 5)
        mindGlance(q, mindAway(q), 3);
}
{
  // words weigh more from somebody they have heard of, and a threat most of all
  const weigh = mindWeigh,
    after = lawAfter,
    fall = foeFall;
  mindWeigh = (id, way, o) => weigh(id, way, o) + (QUEST.on ? skillStage() * (way === "threat" ? 9 : 3) : 0);
  // a guard who thinks twice: he takes his time to come over
  lawAfter = (men, secs) => {
    const slow = skillStage() >= 2 && LAW.thought !== PLACE && !LAW.mode && men[0];
    after(men, slow ? 2.6 : secs);
    if (slow && LAW.mode === "come") ((LAW.thought = PLACE), say(men[0], "Is that... You go first. No, you.", 2.4));
  };
  // the last one left of a crew that you took apart puts the gun down
  foeFall = (f, ...r) => {
    fall(f, ...r);
    if (!QUEST.on || skillStage() < 2 || PLACE.arms === false || LAW.mode === "fight" || TIES.yield === PLACE) return;
    const up = FOES.list.filter(g => !g.dead && !g.off),
      down = FOES.list.filter(g => g.dead && !g.off && !g.yield).length;
    if (up.length !== 1 || down < 2 || !up[0].K.gun || !up[0].awake) return;
    TIES.yield = PLACE;
    worldAfter(
      0.7,
      () =>
        up[0].dead ||
        up[0].state === "held" ||
        (foeYield(up[0]), say(up[0].p, "No. No! I know who you are. Here. It's down.", 3.4)),
    );
  };
}

// ---------- the Talker's skills at the shop screen and before the law ----------
{
  const offer = dealOffer,
    crime = crimeDone;
  // Never mind that: the first wrong word is forgotten here as well
  dealOffer = (D, n) => {
    const pat = D.pat,
      r = offer(D, n);
    if (r.ok || r.how === "fixed" || !skill("again") || !D.id || MINDS.keep["again." + D.id]) return r;
    MINDS.keep["again." + D.id] = 1;
    D.pat = pat;
    hudTell("Never mind that. They still listen.", 3);
    return { ...r, gone: false, left: true };
  };
  // Up your sleeve: seen taking, and there is nothing to see: so nothing to tell either
  crimeDone = (kind, o = {}) => {
    if (!["theft", "pocket"].includes(kind) || o.seen === false || !skill("sleeve") || fact("skills.sleeve." + PLACE.id))
      return crime(kind, o);
    const eyes = mindWatchers(o.at || USE_CAM.eye);
    if (o.seen !== true && !eyes.length) return crime(kind, o);
    factSet("skills.sleeve." + PLACE.id);
    hudTell("Your hands are empty before they look.", 3);
    sfx("cloth", null, 0.4);
    return crime(kind, { ...o, seen: false });
  };
}

// ---------- the first spark, and the find in the raid ----------
// you said yes to Hob: the first spark, a few minutes into the story, once he is out of the way
function firstSpark() {
  if (TIES.first || SKILLED.dares.job) return void (TIES.first = true);
  if (!["lift", "car"].includes(QUEST.step) || QUEST.t < 4 || TALK.on || HUD.told > 0 || BODY.pose) return;
  TIES.first = true;
  dare("job");
  // (what your past made of you: the first card, so you know that this is how it goes)
  const id = Object.keys(SKILLED.free)[0];
  if (id) factSet("ties.card", 1);
}
// the first card, so you know that this is how it goes: not at your own door, but when you are sent for a gun and may need it, and in plain words
const FIRST_SAY = { ram: "Slide into somebody and they fall.", iron: "You have a hook on a line. Throw it at people; it comes back to you." };
function firstCard() {
  const id = Object.keys(SKILLED.free)[0];
  if (fact("ties.card") !== 1 || !id || GROW.card || TALK.on || BODY.pose || HUD.told > 0) return;
  if (QUEST.step !== "gun" || QUEST.t < 6 || PLACE.id !== "well") return;
  factSet("ties.card", 2);
  growShow(id, false, `You learned this as a ${BACKGROUNDS[fact("you.from")].name.toLowerCase()}`, FIRST_SAY[id]);
}
// a kindness is worth as much as a pocket: being decent is a way to get somewhere, too
onFact("*", (v, was, key) => key.startsWith("law.kind.") && v >= 1 && !(was >= 1) && dare("kind"));
// the Echo between two crates in the store: it breathes light and hums, and knows when you are near
function echoTick(dt) {
  const e = ARMS.lies.find(q => q.id === "echo" && q.on && PLACE.movers.includes(q.m)),
    l = PLACE.L && PLACE.L.echo;
  if (l) l.on = e ? 0.55 + 0.45 * Math.sin((TIES.lamp += dt * (1.1 + TIES.near * 2.4))) : 0;
  TIES.near = 0;
  if (!e) return;
  const at = e.m.at, d = Math.hypot(at[0] - BODY.x, at[1] - BODY.y, at[2] - BODY.z); // prettier-ignore
  TIES.near = clamp(1 - (d - 1) / 5, 0, 1);
  if (d > 7 || Math.abs(at[1] - BODY.y) > 1.5) return;
  if ((TIES.hum -= dt) < 0) ((TIES.hum = 3.4 - 1.8 * TIES.near), sfx("relicUp", at, 0.25 + 0.4 * TIES.near));
  if (d < 3.4 && !fact("arms.echo") && !FOES.list.some(f => f.awake && !f.dead && !f.off))
    (factSet("arms.echo", 1), hudTell("Something breathes between the crates. It breathes in when you do", 4.5));
}
{
  const give = armGive;
  armGive = (id, n, o) => {
    give(id, n, o);
    if (id !== "echo" || PLACE.arms === false || fact("arms.echo") === 2) return;
    factSet("arms.echo", 2);
    GREAT.pulse = 1;
    sfx("relicTurn", null, 0.9);
    hudTell("It is warm, and older than the ship. What misses you, it keeps for you", 6);
  };
  const tick = sceneTick;
  sceneTick = dt => {
    tick(dt);
    callSafe("ties", tiesTick, dt);
  };
}
function tiesTick(dt) {
  if (PLACE.id === "raid") echoTick(dt);
  if (TIES.place !== PLACE && SCENES.place === PLACE) {
    Object.assign(TIES, { place: PLACE, open: 0, first: false });
    if (!PLACE.fight && ARMS_AT[PLACE.id] && gearData()) armsLay(); // (weapons lie about where nobody fights, too)
  }
  if (!QUEST.on && !LAW.test) return;
  if ((TIES.t -= dt) > 0) return;
  TIES.t = 1;
  if (!TIES.first) firstSpark();
  firstCard();
  lawArmedTick();
  stageTick();
}
