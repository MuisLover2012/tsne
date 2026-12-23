// ===== the long alert: a station clock, guards' radio nets, and bodies found =====
// The station keeps time (CLOCK): one real second is one station minute, so a day is 24 real minutes. Guards are on a
// radio net (net in the level file: guards with the same net hear each other; the market's warden is on none).
// A body found puts the finder's whole net on alert, at once and over the radio: every guard on it draws its gun, looks
// harder (wary) and breaks off its duties now and then to sweep the area round the body or its own post. A while later
// one of them walks over and carries the body off. They only stand down a full station day after the last body is
// gone (carried off by them, or hidden by you). Other nets don't hear of it. A body you hide before it's found never
// starts any of this. Waiting (a bench, `wait` in the level file) moves the clock on.
const CLOCK = { m: 6 * 60, rate: 1 }; // station minutes since day 1 began; minutes a real second
const NET_ALERT = { collect: 25, bag: 4, calm: 24 * 60, sweep: [8, 16], wait: 4 * 60 };
const NETS = {}; // net name → { bodies, t (when found), clearAt (when it stands down) }
// the alarm (HOSTILE): a guard that only heard the call knows where you are within blur cells (the further from the
// spot, the rougher; exact if it is within exact cells and can see it). With nobody seeing or hearing you for calm
// seconds the alarm stands down: they go back to their rounds, wary, guns out for wary seconds more.
const ALARM = { exact: 3, blur: 5, rough: 0.3, calm: 45, wary: 120 };
// where a guard that only heard the alarm thinks you are: near the spot it was called from, not on it
function alarmGuess(e, at) {
  const d = Math.hypot(at[0] - e.x, at[1] - e.y);
  let g = at;
  if (d > ALARM.exact || !los(e.x, e.y, at[0], at[1]))
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * 6.283,
        r = Math.random() * Math.min(ALARM.blur, d * ALARM.rough),
        x = at[0] + Math.cos(a) * r,
        y = at[1] + Math.sin(a) * r;
      if (navFree(x, y)) {
        g = [x, y];
        break;
      }
    }
  e.lk = g.slice();
  e.lkv = [0, 0];
  e.lkT = TIME;
  e.lost = Math.max(e.lost || 0, 1); // it hasn't seen you itself
}
// once a frame while the alarm is up: nobody has seen or heard you for a while, so it stands down
function alarmTick() {
  if (!HOSTILE || !ALERT || TIME - ALERT.t < ALARM.calm || GRAB.on) return;
  if (ENEMIES.some(e => !e.dead && !e.held && e.lost < ALARM.calm)) return;
  alarmOff();
}
// the alarm is over: every guard goes back to its rounds, wary and with its gun out for a while
function alarmOff() {
  HOSTILE = false;
  ALERT = null;
  GROUND.on = false;
  FIGHT.t = 0;
  const live = ENEMIES.filter(e => !e.dead);
  for (const e of live)
    Object.assign(
      e,
      { aggro: false, st: "patrol", role: null, flank: null, job: null, tx: null, ty: null, path: null },
      {
        inv: null,
        lk: null,
        sus: 0.4,
        wary: true,
        drawn: true,
        burst: 0,
        tell: 0,
        waryT: TIME + ALARM.wary,
      },
    );
  if (live[0]) bark(live[0], "All units, stand down. Stay sharp: they're still in here somewhere.", 1);
  if (live[0]) coach("The alarm is over. They're wary, guns out, for a while yet.", 2.4);
}
// guns away again once the wary spell after an alarm is over (unless their net is on a body alert)
function warySettle() {
  for (const e of ENEMIES)
    if (e.waryT && TIME > e.waryT && !e.aggro) {
      e.waryT = 0;
      if (!NETS[e.net]) e.drawn = e.wary = false;
    }
}
// day and time on the station clock, "DAY 1 · 06:00"
function clockText(m = CLOCK.m) {
  const d = Math.floor(m / 1440) + 1,
    h = Math.floor((m % 1440) / 60),
    mi = Math.floor(m % 60);
  return "DAY " + d + " · " + String(h).padStart(2, "0") + ":" + String(mi).padStart(2, "0");
}
// two guards on the same radio net
const sameNet = (a, b) => !!a.net && a.net === b.net;
// guards still standing on a net
const netGuards = net => ENEMIES.filter(o => !o.dead && o.net === net);
// a body found by e: its net goes on alert (or adds the body to an alert already on)
function netAlert(e, body) {
  const net = e.net;
  if (!net) return;
  const A = NETS[net];
  if (A) {
    if (!A.bodies.includes(body)) A.bodies.push(body);
    A.clearAt = null;
  } else NETS[net] = { bodies: [body], t: CLOCK.m, clearAt: null };
  for (const o of netGuards(net)) {
    o.drawn = true;
    o.wary = true;
    o.searchT = 2 + Math.random() * 4;
  }
  RADIO.q.push({ t: 1.4, f: () => !e.dead && bark(e, "All units: " + body.name + "'s down. Weapons out. Sweep the area.", 1) });
  coach("Body found. Every guard on their net is on alert, guns out, until the body is gone and a day has passed.", 3.2);
  emit("netalert", { net, body });
}
// once a frame: the clock runs; alerted nets sweep, send someone for the body, and stand down in time
function alertTick(dt) {
  CLOCK.m += dt * CLOCK.rate;
  alarmTick();
  warySettle();
  for (const net in NETS) {
    const A = NETS[net],
      left = A.bodies.filter(b => !b.hidden),
      live = netGuards(net);
    if (!live.length) continue;
    if (left.length) {
      A.clearAt = null;
      // someone goes for a body once the first search has had its time
      if (CLOCK.m - A.t >= NET_ALERT.collect && !live.some(o => o.collect)) {
        const b = left[0],
          who = live
            .filter(o => !o.aggro && !o.ask)
            .sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y))[0];
        if (who) {
          who.collect = { b, t: 0 };
          who.inv = null;
          who.path = null;
          bark(who, "I'll bag " + b.name + ". Cover me.", 1);
        }
      }
    } else if (A.clearAt == null) A.clearAt = CLOCK.m + NET_ALERT.calm;
    else if (CLOCK.m >= A.clearAt) {
      standDown(net);
      continue;
    }
    // sweeps: now and then each one breaks off to search round the body or its post
    for (const o of live) {
      if (o.aggro || o.ask || o.collect || o.inv) continue;
      if ((o.searchT = (o.searchT ?? 4) - dt) > 0) continue;
      o.searchT = NET_ALERT.sweep[0] + Math.random() * (NET_ALERT.sweep[1] - NET_ALERT.sweep[0]);
      const [cx, cy] = left.length && Math.random() < 0.6 ? [left[0].x, left[0].y] : postOf(o),
        sp = nearSpot(cx, cy, 4);
      if (sp) {
        o.inv = sp;
        o.invT = 1.5;
        o.path = null;
      }
    }
  }
}
// the net stands down: guns away, back to the usual rounds
function standDown(net) {
  delete NETS[net];
  const live = netGuards(net);
  for (const o of live) o.drawn = o.wary = false;
  if (live[0]) bark(live[0], "All units, stand down. Back to normal rotation.", 1);
  coach("The guards stand down. It's been a day.", 2.4);
}
// a guard carrying off a body: walk over, kneel and bag it, then it's gone. True while it's busy
function collectTick(e, dt) {
  const C = e.collect,
    b = C.b;
  if (b.hidden || !b.dead) return void (e.collect = null);
  if (!steer(e, b.x, b.y, AI.walk, dt) && Math.hypot(b.x - e.x, b.y - e.y) > 0.75) return true;
  brake(e, dt);
  e.task = "rest"; // kneel by it
  turnTo(e, Math.atan2(b.y - e.y, b.x - e.x), 3, dt);
  if ((C.t += dt) < NET_ALERT.bag) return true;
  b.hidden = b.collected = true;
  if (P.drag === b) P.drag = null;
  e.collect = null;
  e.task = null;
  bark(e, b.name + "'s bagged. Taking it to the lock.", 1);
  return true;
}
// wait a few hours (on a bench): the clock moves on, and any body waiting to be carried off is gone by then
function waitHours(m = NET_ALERT.wait) {
  if (HOSTILE || ENEMIES.some(e => !e.dead && e.aggro)) return toast("Not with them after you.", 1.6);
  CLOCK.m += m;
  for (const net in NETS) for (const b of NETS[net].bodies) b.hidden = b.collected = true;
  for (const o of ENEMIES) o.collect = null;
  alertTick(0);
  toast("You wait " + m / 60 + " hours. " + clockText() + ".", 2.4);
}
// the bench to wait on (level data: wait: { x, y, n })
on("built", () => {
  const w = LEVEL.wait;
  if (w)
    CUR.things.push({
      x: w.x,
      y: w.y,
      n: w.n,
      a: () => "wait " + NET_ALERT.wait / 60 + " hours (" + clockText() + ")",
      f: () => waitHours(),
    });
});
on("tick", ({ dt }) => alertTick(dt));
on("reset", () => {
  for (const k in NETS) delete NETS[k];
});
// the clock is saved (registered once the game has loaded: saving is a later file)
const offClockSave = on("built", () => {
  offClockSave();
  saveable(
    "clock",
    () => ({ m: CLOCK.m }),
    d => (CLOCK.m = d.m ?? CLOCK.m),
  );
});
// the extra lines under the stealth meter: your disguise, any net on alert, and the time
function alertHud() {
  const D = P.disguise,
    bits = [];
  if (D) bits.push(D.blown ? '<b style="color:#ef7d57">DISGUISE BLOWN</b>' : "IN " + D.name.toUpperCase() + "'S UNIFORM");
  for (const net in NETS) {
    const A = NETS[net];
    bits.push(
      '<b style="color:#ffcd75">' +
        net.toUpperCase() +
        " NET ON ALERT · " +
        (A.clearAt == null ? "SEARCHING" : "STAND DOWN IN " + Math.ceil((A.clearAt - CLOCK.m) / 60) + " H") +
        "</b>",
    );
  }
  emit("hudbits", bits); // systems add their own words (18wf: how wanted you are)
  bits.push(clockText());
  return "<small>" + bits.join(" · ") + "</small>";
}
