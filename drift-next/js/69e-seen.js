// ===== seen: a sign on screen that says whether you are crouched and who sees you, keepers who want you out from behind their counter,
// hands seen on what is not yours, and a threat without a weapon. Loaded after 69d =====

// ---------- the sign, at the top of the picture ----------
// what it says now: { k: how sure they are, 0 to 1, text, hot: they are after you }, or null when there is nothing to say
const SIGN = { t: 0, box: null, eye: null, word: null };
const signLow = () => BODY.low > 0.5;
function signNow() {
  if (TALK.on || BODY.pose || STAGE.on || HELM.on || CARDS.on || HUD.menu || HUD.end) return null;
  if (LAW.mode === "run" || LAW.mode === "come") {
    if (LAW.mode === "run" && !(LAW.blind > 0.6)) return { k: 1, hot: true, text: "They see you" };
    return LAW.men.some(p => !p.hidden && lawSees(p, 12)) ? { k: 1, hot: true, text: "They see you" } : { k: 0.5, hot: true, text: "Guards are looking for you" };
  }
  if (FIGHT.on && !TOWNGUN.on) {
    // (in a fight you know it yourself: only who has not found you yet counts)
    const up = FOES.list.filter(f => !f.dead && !f.off && f.state !== "held");
    if (!up.length || up.some(f => f.awake)) return signLow() ? { k: 0, text: "Crouched" } : null;
    const k = Math.max(...up.map(f => f.seen || 0));
    return k > 0.05 ? { k, text: "Somebody notices you" } : { k: 0, text: signLow() ? "Crouched, not seen" : "Not seen" };
  }
  if (TOWNGUN.foes.some(D => !D.f.dead)) return { k: 1, hot: true, text: "They come at you" };
  if (PLACE.id === "well" && HEIST.crew && ["store", "corner"].includes(heistZone())) {
    const k = Math.max(0, ...STORE_CREW.map(id => HEIST.eyes[id] || 0));
    return k > 0.05 ? { k, text: "Somebody notices you" } : { k: 0, text: heistDressed() ? "You look like one of them" : signLow() ? "Crouched, not seen" : "Not seen" };
  }
  if (COUNTER.t > 0) return { k: clamp(COUNTER.t / COUNTER.most, 0.2, 1), text: "You may not be here" };
  const L = USE && USE.gear;
  if (L && L.owner && !L.ware) {
    if (gearSeen(L.owner)) return { k: 1, text: "They see your hands" };
    return mindWatchers().some(w => w.id !== L.owner) ? { k: 0.6, text: "Somebody else can see it" } : { k: 0, text: "Nobody is looking" };
  }
  return signLow() ? { k: 0, text: "Crouched" } : null;
}
function signTick(dt) {
  if ((SIGN.t -= dt) > 0) return;
  SIGN.t = 0.12;
  if (!SIGN.box) {
    const e = (SIGN.box = document.createElement("div"));
    e.id = "sign";
    e.hidden = true;
    e.innerHTML = '<svg viewBox="0 0 32 18" aria-hidden="true"><path d="M1 9Q16-6 31 9Q16 24 1 9Z"/><circle cx="16" cy="9" r="4.6"/></svg><span></span>';
    el("hud").appendChild(e);
    SIGN.eye = e.querySelector("circle");
    SIGN.word = e.querySelector("span");
  }
  const s = PLAYING ? callSafe("signNow", signNow) : null, e = SIGN.box; // prettier-ignore
  hudShow(e, !!s);
  if (!s) return;
  hudText(SIGN.word, s.text);
  e.classList.toggle("hot", !!s.hot);
  e.classList.toggle("seen", s.k > 0.05);
  e.style.setProperty("--k", s.k.toFixed(2));
}

// ---------- behind a counter ----------
// who keeps one, by place: stand close behind them and they say so once; stay, and it is trespass
const COUNTERS = { well: ["tamo", "veya"], bar: ["keeper"] };
const COUNTER = { t: 0, most: 5, who: null, rest: 0 };
const COUNTER_SAYS = ["Hey. Customers stand on the other side.", "Out from behind here. Now.", "This side is mine. Out."];
function counterTick(dt) {
  const C = COUNTER, ids = COUNTERS[PLACE.id]; // prettier-ignore
  C.rest = Math.max(0, C.rest - dt);
  if (!ids || !lawIs() || TALK.on || BODY.pose || STAGE.on || LAW.mode || LAW.soon || TOWNGUN.on || C.rest > 0) return void (C.t = 0);
  const p = ids.map(mindBody).find(q => {
    if (!q || q.lies || q.path || Math.abs((q.base || 0) - BODY.y) > 0.6) return false;
    if (q.id === "tamo" && (HEIST.apron || HEIST.mode !== "front")) return false;
    const x = BODY.x - q.x, z = BODY.z - q.z, d = len2(x, z); // prettier-ignore
    return d < 1.6 && x * Math.cos(q.yaw) + z * Math.sin(q.yaw) < -0.25 * d;
  });
  if (!p) return void (C.t = Math.max(0, C.t - dt * 2));
  if (C.t === 0) (mindGlance(p, "you", 4), say(p, townPick(COUNTER_SAYS, p.id), 2.6, true));
  if ((C.t += dt) < C.most) return;
  Object.assign(C, { t: 0, rest: 30 });
  crimeDone("trespass", { of: p.id, seen: true });
  personReact(p, "saw", { not: ["fight", "freeze", "flee"] });
}

// ---------- your hand on what is not yours ----------
const THEFT_SEEN = ["Hey! That isn't yours.", "I saw that. Put it back.", "Did you just take that?"];
{
  const steal = gearSteal;
  gearSteal = L => {
    const eyes = mindWatchers().filter(w => w.id !== L.owner && mindMood(w.id) !== "warm" && !SILENT.includes(w.id)).sort((a, b) => b.sure - a.sure), got = steal(L); // prettier-ignore
    if (!got) {
      // (told once already to leave it: now it is theft)
      if (fact("gear.caught." + L.owner) > 1 && lawPlace()) crimeDone("theft", { of: L.owner, seen: true });
      return false;
    }
    const p = eyes.length && mindBody(eyes[0].id);
    if (p) (mindGlance(p, "you", 4), worldAfter(0.5, () => !p.lies && !p.hidden && say(p, townPick(THEFT_SEEN, p.id), 2.4, true)));
    return true;
  };
}

// ---------- a threat with nothing in your hands ----------
// F at somebody you could talk to. It works on who is afraid enough: they give what cells they have, once. On the others it does not
const FIST_YES = ["Take it! Just take it.", "Here. Don't hurt me.", "All right! All right. Here."];
const fistRow = p => !!p && p.id !== "man" && p.k > 0.78 && lawIs() && !!lawPlace() && !LAW.mode && !TOWNGUN.on && !FIGHT.on && !GEAR.hand && lawGroup(p.id) !== "guard" && folkFalls(p) && !TOWN.held[p.id];
function fistThreat(p) {
  mindGlance(p, "you", 6);
  sfx("cloth", null, 0.8);
  if (!mindPush(p.id, "threat", { hard: 34 })) return void personReact(p, "threat");
  townHold(p, "hands", 7);
  const n = fact("fist." + p.id) ? 0 : 1 + Math.round(2 * mindNumber(p.id, "purse"));
  if (!n) return void say(p, "You took it already. I have nothing!", 2.6, true);
  factSet("fist." + p.id, n);
  say(p, townPick(FIST_YES, p.id), 2.4, true);
  worldAfter(1, () => ((QUEST.cells += n), (QUEST.showCells = 4), sfx("cell", null, 0.6)));
  crimeDone("robbery", { of: p.id, seen: true });
}
{
  const look = useLook, tick = sceneTick, row = { say2: () => "Threaten" }; // prettier-ignore
  useLook = cam => {
    look(cam);
    if (!USE || USE.say2 || USE.gear || ACT || TALK.on || !PLAYING) return;
    const at = USE.at && val(USE.at), p = at && PEOPLE.find(q => q.useAt === at); // prettier-ignore
    if (!p || USE !== USE_WAS(p) || !fistRow(p) || !val(USE.say)) return;
    USE = { ...USE, ...row, go2: () => fistThreat(p) };
    hudAsk(USE);
  };
  sceneTick = dt => (tick(dt), callSafe("counterTick", counterTick, dt), signTick(dt));
}
