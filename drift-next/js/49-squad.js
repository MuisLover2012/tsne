// ===== the squad: what they know together, who does what, where they stand, and what they call to each other =====
// 22 moves and shoots one of them; 23 is one of them calm. This says to all who are awake: where you were last seen, a job each, a spot with cover.
// Every call is true: it is said by the one who does it, at the moment he does it. So who listens knows what comes.
// SQ.phase: "calm", "fight" (one of them sees you), "dig" (you went to ground, they know where), then they lose you and search the place together
const SQ = {
  on: true,
  phase: "calm",
  x: 0,
  z: 0,
  seenT: -99,
  shotT: -99,
  t: 0,
  jobT: 0,
  go: false,
  slip: false,
  digT: 0,
  most: 0,
  low: [],
  looked: [],
  flank: null,
  first: null,
  near: 0,
  at: 2, // how many may strike or shoot at once
  gap: 1, // and how long after each other
  beat: "", // "push" or "rest"; beatT: when the next one begins
  beatT: 0,
  rootT: 0,
  loading: false,
};
const SQN = { dig: 1.1, slip: 3.2, alone: 6.5, team: 8.5, gone: 3.2, away: 4, hold: 4.2, stay: 3, tell: 0.7 }; // seconds; stay: how many times he shoots from one cover;
// gone: when you are `away` metres or more from where they last saw you, they give up so much sooner
const SQ_ALONE = { ren: true }; // (who fights by himself)
const SQO = v3(), SQD = v3(); // prettier-ignore

// ---- calls ----
const CALLS = {
  contact: ["Runner! Right there!", "There! I see them!", "Eyes on the runner!", "Contact! This way!"],
  coming: ["Coming to you!", "Heard! Moving!", "On my way!", "With you!"],
  crate: ["Behind the crate!", "They're behind that crate!", "Gone to ground, by the crate!"],
  ground: ["They ducked out!", "Lost my line!", "Gone to ground!", "Can't see them from here!"],
  pin: ["Keeping them down!", "I'll hold them there!", "Heads down, runner!", "Covering, go!"],
  flank: ["Going round!", "Round the side!", "I'm going wide!", "Keep them busy, I'm going round!"],
  set: ["I'm round! Now!", "Got their side!", "In place! Go!"],
  push: ["Now! All in!", "Go, go, go!", "On them!", "Moving in!"],
  wait: ["Wait for it...", "On your word.", "Hold. Let them come out."],
  hold: ["I know you're there.", "Come out, then.", "I've got all shift, runner."],
  again: ["There!", "Moving, they're moving!", "Out in the open!", "I see you!"],
  loading: ["They're loading! Now!", "Empty! Push!", "They're dry! Go!"],
  empty: ["Loading! Cover me!", "I'm dry! One second!", "Hold on, loading!", "Out! Loading!"],
  bare: ["Their cover's gone!", "Nothing left to hide behind!"],
  lostcover: ["My cover's gone!", "They shot it to pieces!"],
  keepoff: ["Torch! Keep away from it!", "Back up, they've got a torch!", "Don't let them near you with that!"],
  hit: ["I'm hit!", "Taking hits!", "That one bit."],
  down: ["One down! One of ours!", "They got one!", "We lost one!"],
  last: ["Just me, then.", "All of them? All of them.", "You'll have to come and get me."],
  steam: ["In the steam!", "Can't see through that!"],
  lost: ["Where did they go?", "Gone. They're gone.", "I lost them."],
  spread: ["Spread out. Check the corners.", "Take that side, I take this one.", "Look behind everything."],
  corner: ["Not here.", "Clear.", "Nothing this side."],
  give: ["Gone. Keep your eyes open.", "Back to it. Stay sharp."],
  huh: ["Hm?", "Who's that?", "You hear that?", "Somebody there?"],
  nothing: ["Pipes. Always the pipes.", "Nothing.", "I need more sleep."],
  body: ["Somebody's down here!", "He's cold. They're in here with us!", "Wake up, all of you! Look at this!"],
};
const CHAT = { t: 0, said: {}, last: {} };
// f calls out one of CALLS[key]. Never two at once, never the same again soon. sure: it has to be heard
function squadSay(f, key, sure) {
  if (!SQ.on || !f || f.dead || f.off || f.K.fly || f.state === "held" || SQ_ALONE[f.kind] || FIGHT.down || TALK.on) return false;
  const t = FOES.t;
  if (t < (CHAT.said[key] ?? -1) || (!sure && (t < CHAT.t || t < (f.quiet || 0)))) return false;
  // (what the story lets somebody say is not talked over)
  if (HUD.bubbles.some(b => b.t > 0.4 && !b.loud)) return false;
  const pool = CALLS[key], n = (CHAT.last[key] = ((CHAT.last[key] ?? Math.floor(Math.random() * 9)) + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length); // prettier-ignore
  CHAT.said[key] = t + 6;
  CHAT.t = t + 1.3;
  f.quiet = t + 3;
  say(f.p, pool[n], 1.7, true);
  HUD.bubbles[HUD.bubbles.length - 1].loud = true;
  SQ.log && SQ.log.push([+t.toFixed(1), f.p.id, key]);
  return true;
}

// ---- who is in it ----
const squadIn = f => !f.dead && !f.off && f.awake && !f.K.fly && f.state !== "held" && !SQ_ALONE[f.kind];
const SQF = [];
function squadList() {
  SQF.length = 0;
  for (const f of FOES.list) if (squadIn(f)) SQF.push(f);
  return SQF;
}
const squadGun = f => !!f.K.gun;
// low things to hide behind: chest high, standing on the floor, broad enough
function squadOpen() {
  Object.assign(SQ, {
    phase: "calm",
    seenT: -99,
    shotT: -99,
    t: 0,
    jobT: 0,
    go: false,
    slip: false,
    most: 0,
    looked: [],
    flank: null,
    first: null,
    low: [],
  });
  Object.assign(CHAT, { t: 0, said: {} });
  for (const r of PLACE.rooms)
    for (const b of r.list) {
      if (!b.solid || b.gone || b.turn) continue;
      const w = b.b[0] - b.a[0], d = b.b[2] - b.a[2]; // prettier-ignore
      if (b.b[1] > 0.82 && b.b[1] < 1.5 && b.a[1] < 0.35 && Math.max(w, d) > 0.75 && Math.min(w, d) > 0.25 && Math.max(w, d) < 7)
        SQ.low.push(b);
    }
}
// how far a line from (x, y, z) to where you are (or were last seen) comes short of it; 0: clear
function squadShort(x, y, z, h) {
  const seen = FOES.t - SQ.seenT < 0.5, tx = seen ? BODY.x : SQ.x, tz = seen ? BODY.z : SQ.z; // prettier-ignore
  vset(SQO, x, y, z);
  vset(SQD, tx - x, (seen ? BODY.y : 0) + h - y, tz - z);
  const l = len3(SQD[0], SQD[1], SQD[2]) || 1;
  vunit(SQD);
  return Math.max(0, l - 0.05 - stillRay(SQO, SQD, l));
}

// ---- where a shooter stands ----
// a spot for f, his way to it in f.way; f.cover: the box he ducks behind there, or null. False: he has none, or stands there already
const SPOTB = { s: 0, x: 0, z: 0, b: null };
function squadPlace(f) {
  if (!SQ.on || !squadIn(f)) return false;
  const p = f.p, K = f.K, near = GUN.id === "torch" ? Math.max(8, K.near) : K.near, B = SPOTB, far = f === SQ.first && SQF.length === 1 ? K.far + 2 : Math.max(K.far, near + 3); // prettier-ignore
  B.s = -5;
  B.b = null;
  const pin = SQF.find(g => g !== f && g.job === "pin") || SQF.find(g => g !== f), was = f.cover; // prettier-ignore
  const from = pin ? Math.atan2(pin.p.z - SQ.z, pin.p.x - SQ.x) : 0;
  const weigh = (x, z, b) => {
    const c = navCell(x, z), N = FOES.nav; // prettier-ignore
    if (c < 0) return;
    const u = N.x + ((c % N.w) + 0.5) * NAV_S, v = N.z + (Math.floor(c / N.w) + 0.5) * NAV_S; // prettier-ignore
    if (len2(u - x, v - z) > 0.45) return;
    const d = len2(u - SQ.x, v - SQ.z), go = len2(u - p.x, v - p.z); // prettier-ignore
    let s = -Math.max(0, near - 1 - d) * 1.5 - Math.max(0, d - far) * 1.2 - go * 0.42 + Math.random();
    if (f.job === "flank" && pin) {
      const a = Math.abs(turnTo(from, Math.atan2(v - SQ.z, u - SQ.x)));
      s += a > 1.1 && a < 2.5 ? 5 : a > 0.7 ? 1.5 : -3;
      s += go * 0.25; // (he means to go far)
    }
    for (const g of FOES.list) if (g !== f && !g.dead && !g.off) { const q = g.spot || [g.p.x, g.p.z]; if (len2(q[0] - u, q[1] - v) < 1.9) s -= 4; } // prettier-ignore
    if (b) s += K.near < 4 ? 1.2 : f.hp < K.hp * 0.55 ? 6 : 3.6;
    if (s + 5 < B.s) return; // (no need to look)
    if (squadShort(u, 1.55, v, 0.95) < 1.3) s += 5;
    if (b && squadShort(u, 0.62, v, 1.5) < 0.6) return; // (it would not hide him)
    if (s > B.s) ((B.s = s), (B.x = u), (B.z = v), (B.b = b));
  };
  for (const b of SQ.low) {
    if (b.gone) continue;
    const x = (b.a[0] + b.b[0]) / 2, z = (b.a[2] + b.b[2]) / 2, w = (b.b[0] - b.a[0]) / 2, d = (b.b[2] - b.a[2]) / 2; // prettier-ignore
    if (len2(x - p.x, z - p.z) > 11) continue;
    const ux = x - SQ.x, uz = z - SQ.z; // prettier-ignore
    // the side of it away from you, as near to him as it goes
    if (Math.abs(ux) - w > Math.abs(uz) - d)
      weigh(x + Math.sign(ux) * (w + 0.48), clamp(p.z, z - Math.max(0, d - 0.35), z + Math.max(0, d - 0.35)), b);
    else weigh(clamp(p.x, x - Math.max(0, w - 0.35), x + Math.max(0, w - 0.35)), z + Math.sign(uz) * (d + 0.48), b);
  }
  for (let i = 0; i < 12; i++) {
    const a = f.job === "flank" && pin ? from + (i % 2 ? 1 : -1) * foeRand(1.1, 2.4) : Math.random() * 6.283,
      r = foeRand(near, far);
    weigh(SQ.x + Math.cos(a) * r, SQ.z + Math.sin(a) * r, null);
  }
  if (B.s <= -5) return false;
  f.cover = B.b;
  f.spot = [B.x, B.z];
  if (was !== B.b) f.stays = 0;
  return navWay(f, B.x, B.z);
}
// does the thing he ducks behind still hide him? Asked a few times a second
function squadDucks(f) {
  if (!f.cover || f.state === "go") return false;
  if ((f.coverT = (f.coverT || 0) - 1) < 0) {
    f.coverT = 14;
    const gone = f.cover.gone;
    if (gone || len2(f.p.x - f.spot[0], f.p.z - f.spot[1]) > 0.7 || squadShort(f.p.x, 0.62, f.p.z, 1.5) < 0.5) {
      if (gone) squadSay(f, "lostcover", true);
      f.cover = null;
      f.moved = false;
      f.stays = 0;
      return false;
    }
  }
  return f.state === "think" && f.t > 0.4 && f.wait > 0.12;
}
// may he shoot at the place where you went to ground? (who pins you; his shots eat what you hide behind)
function squadPins(f) {
  return SQ.on && SQ.phase === "dig" && f.job === "pin" && squadIn(f) && squadShort(f.p.x, 1.45, f.p.z, 0.9) < 1.9;
}

// ---- where one with a blade or a bar goes ----
const SQG = [0, 0];
function squadGoal(f) {
  SQG[0] = f.lx;
  SQG[1] = f.lz;
  if (!SQ.on || !squadIn(f)) return SQG;
  const d = len2(f.p.x - f.lx, f.p.z - f.lz);
  // (nobody runs into steam after you)
  if (SQ.slip && d < 4.5) return ((SQG[0] = f.p.x), (SQG[1] = f.p.z), SQG);
  if (SQ.phase === "dig" && f.job === "push" && !SQ.go) {
    // he waits round the corner until the others are ready
    if (d < 5.2) ((SQG[0] = f.p.x), (SQG[1] = f.p.z));
    return SQG;
  }
  // who has knives does not run straight into your line: a few steps to one side, a few to the other
  if (f.K.leap && d > f.K.leap + 0.4 && f.see) {
    const a = Math.atan2(f.lz - f.p.z, f.lx - f.p.x) + (Math.floor(FOES.t * 1.7 + f.p.k * 9) % 2 ? 0.75 : -0.75), x = f.p.x + Math.cos(a) * 2.2, z = f.p.z + Math.sin(a) * 2.2; // prettier-ignore
    if (navOk(x, z) && navLine(f.p.x, f.p.z, x, z)) return ((SQG[0] = x), (SQG[1] = z), SQG);
  }
  // the second one comes from another side than the first
  if (f.job === "wide" && SQ.first && SQ.first !== f && d > 3.6) {
    const a = Math.atan2(SQ.first.p.z - f.lz, SQ.first.p.x - f.lx), k = turnTo(a, Math.atan2(f.p.z - f.lz, f.p.x - f.lx)) < 0 ? -1.9 : 1.9, x = f.lx + Math.cos(a + k) * 2.7, z = f.lz + Math.sin(a + k) * 2.7; // prettier-ignore
    if (navOk(x, z)) ((SQG[0] = x), (SQG[1] = z));
  }
  return SQG;
}

// ---- the plan ----
function squadJobs() {
  const L = SQF, dig = SQ.phase === "dig", guns = L.filter(squadGun), arms = L.filter(f => !squadGun(f)); // prettier-ignore
  const near = f => len2(f.p.x - SQ.x, f.p.z - SQ.z);
  SQ.flank = null;
  arms.sort((a, b) => near(a) - near(b));
  guns.sort((a, b) => b.see - a.see || (b.kind === "drummer") - (a.kind === "drummer") || near(a) - near(b));
  arms.forEach((f, i) => (f.job = dig ? "push" : i === 1 ? "wide" : "rush"));
  guns.forEach((f, i) => {
    const was = f.job;
    f.job = L.length === 1 ? "hold" : i === 0 ? "pin" : i === 1 ? "flank" : "pin";
    if (f.job === "flank") SQ.flank = f;
    if (was !== f.job && f.state !== "attack")
      ((f.moved = false), (f.stays = 0), f.job === "flank" && f.state === "go" && (f.state = "think"));
  });
  SQ.first = arms[0] || guns[0] || null;
  // dug in, and nobody with a gun to go round: the last of the others does
  if (dig && !SQ.flank && arms.length > 1) ((arms.at(-1).job = "wide"), (SQ.first = arms[0]));
  SQ.jobT = FOES.t + (dig ? 99 : 7);
}
// a fight breathes: they push together for a while, then load and get their breath, and that is your moment. Both are called out.
// The more they are, the harder the push: four or more come three at a time. (SQ.at, SQ.gap: 22 asks)
function squadBeat(L, now, seer) {
  const many = L.length > 3 || (SQ.most > 3 && L.length > 2);
  if (now > SQ.beatT && seer) {
    const push = SQ.beat !== "push";
    SQ.beat = push ? "push" : "rest";
    SQ.beatT = now + (push ? foeRand(5, 7) : foeRand(2.4, 3.2));
    if (L.length > 1) {
      let g = null;
      for (let i = 0; i < L.length; i++) {
        const f = L[i];
        if (push) f.state === "think" && (f.wait = Math.min(f.wait, 0.15 + i * 0.2));
        else if (f.K.gun && f.state !== "attack" && f.state !== "stagger") {
          g ||= f;
          f.ff[FF.load] = 0.95;
          f.ff[FF.loadN] = 0;
          f.wait = Math.max(f.wait, 1.1);
        }
      }
      if (push) many && squadSay(SQ.first && SQ.first !== seer ? SQ.first : seer, "push", true);
      else if (g) squadSay(g, "empty", true);
    }
  }
  // you have not left your spot: somebody goes round it, whoever sees you or not
  if (ROUNDS.stood > 3 && now > SQ.rootT && L.length > 1) {
    SQ.rootT = now + 5;
    const f = SQ.flank;
    if (f && f.state !== "attack") ((f.moved = false), (f.stays = 0), (f.beat = 0), squadSay(f, "flank"));
  }
  const rest = SQ.beat === "rest";
  SQ.at = rest || L.length < 2 ? 1 : many ? 3 : 2;
  SQ.gap = rest ? 1.9 : many ? 0.5 : 0.65;
}
const squadThe = job => SQF.find(f => f.job === job);
function squadTick(dt) {
  if (!SQ.on || !FIGHT.on) return;
  const L = squadList();
  if (!L.length || FIGHT.down) return void ((SQ.phase = "calm"), (SQ.most = 0), (SQ.at = 2), (SQ.gap = 1));
  const now = FOES.t, seer = L.find(f => f.see); // prettier-ignore
  if (SQ.phase === "calm") {
    // the first of them is awake
    const f = seer || L[0];
    Object.assign(SQ, { phase: "fight", x: f.lx, z: f.lz, seenT: now, jobT: 0, slip: false, most: L.length, beat: "", beatT: now + 1.2, rootT: 0 });
  }
  if (L.length !== SQ.n) ((SQ.n = L.length), (SQ.most = Math.max(SQ.most, L.length)), (SQ.jobT = Math.min(SQ.jobT, now + 0.2)));
  if (seer) {
    if (SQ.phase === "dig") {
      SQ.phase = "fight";
      SQ.jobT = now + 0.5;
      squadSay(seer, "again");
    }
    ((SQ.x = BODY.x), (SQ.z = BODY.z), (SQ.seenT = now), (SQ.slip = false));
    // who sees you tells the others
    for (let fI = 0, fL = L; fI < fL.length; fI++) {
      const f = fL[fI];
      if (!f.see && (f.lost > SQN.tell || f.job)) ((f.lx = BODY.x), (f.lz = BODY.z), (f.lost = Math.min(f.lost, 1)));
    }
  } else {
    // (in steam, or gone by a trick of yours: they stand before you and don't see you)
    if (!SQ.slip && now - SQ.seenT < 1 && L.some(f => f.line && !(f.blind > 0))) SQ.slip = true;
    if (SQ.phase === "fight" && now - SQ.seenT > SQN.dig) squadDig(L);
  }
  if (now > SQ.jobT) squadJobs();
  squadBeat(L, now, seer);
  if (SQ.phase === "dig") squadDigs(L, now - SQ.digT);
  else {
    // you load: the ones with nothing in their way come at once
    const empty = GUN.state === "reload";
    if (empty && !SQ.loading && seer && L.length > 1) {
      const f = L.find(f => f !== seer && f.see && f.state === "think") || seer;
      if (squadSay(f, "loading")) ((f.wait = Math.min(f.wait, 0.25)), (FOES.turn = Math.min(FOES.turn, 0.15)));
    }
    SQ.loading = empty;
    if (SQ.flank && SQ.flank.state === "go" && SQ.flank.toldGo !== SQ.jobT && SQ.flank.ways > 4)
      ((SQ.flank.toldGo = SQ.jobT), squadSay(SQ.flank, "flank"));
    // in the open fight too they say what they do: at your side, one keeps shooting so that another can walk, somebody runs at you
    const F = SQ.flank, P = squadThe("pin"); // prettier-ignore
    if (F && F.see && F.state === "attack" && F.toldSet !== F.spot) ((F.toldSet = F.spot), squadSay(F, "set"));
    else if (P && L.length > 1 && P.state === "attack" && P.shape && P.shape.shots.length > 6) squadSay(P, "pin");
    for (let fI = 0, fL = L; fI < fL.length; fI++) {
      const f = fL[fI];
      if (!squadGun(f) && f.state === "go" && f.see && len2(f.p.x - BODY.x, f.p.z - BODY.z) < 8 && !(f.toldRun > now))
        ((f.toldRun = now + 14), squadSay(f, "push"));
    }
    if (L.length === 1 && SQ.most > 2 && !L[0].lone) ((L[0].lone = true), squadSay(L[0], "last"));
  }
}
// you went to ground
function squadDig(L) {
  SQ.phase = "dig";
  SQ.digT = FOES.t;
  SQ.go = false;
  SQ.set = false;
  SQ.said = 0;
  if (SQ.slip) return void squadSay(L[0], "steam");
  for (const f of L) ((f.lx = SQ.x), (f.lz = SQ.z));
  squadJobs();
  if (L.length === 1) return void squadSay(L[0], "ground");
  const u = crateAt(SQ.x, 0.5, SQ.z, 1.5);
  squadSay(squadThe("pin") || L[0], u ? "crate" : "ground", true);
}
// digging you out: one shoots at your cover, one goes round, the others wait and come in together
function squadDigs(L, t) {
  if (SQ.slip) return;
  if (L.length === 1) {
    const f = L[0];
    if (t > 1.8 && SQ.said < 1) ((SQ.said = 1), squadSay(f, "hold"));
    // (nobody helps him: after a while he goes round himself)
    if (t > SQN.hold && SQ.said < 2) ((SQ.said = 2), (f.job = "flank"), (f.moved = false), (f.stays = 0), (SQ.go = true));
    return;
  }
  const F = SQ.flank || squadThe("wide"), P = squadThe("push"); // prettier-ignore
  if (t > 1.2 && SQ.said < 1) ((SQ.said = 1), F && squadSay(F, "flank", true));
  if (t > 2.6 && SQ.said < 2) ((SQ.said = 2), squadSay(squadThe("pin") || P, SQ.flank ? "pin" : "wait"));
  if (!SQ.set && F && !F.see && F.state !== "go" && t > 2.5 && squadGun(F) && squadShort(F.p.x, 1.5, F.p.z, 0.9) < 0.6)
    ((SQ.set = true), squadSay(F, "set", true));
  if (!SQ.go && (SQ.set || t > SQN.hold)) {
    SQ.go = true;
    if (P) squadSay(P, "push", true);
  }
}
// f has a clear line to you: does he see you there? While somebody has you in sight they all follow you with their eyes. Once you were gone, he must look
// your way, and it takes him a moment: longer from far, when you are low, and in the dark. So a gap between two crates can be crossed behind their backs
function squadSpots(f, d, to, dt) {
  // (who runs and does not shoot is lost sooner: the darker it is round you, the nearer they must be)
  if (f.awake && SQ.on && FOES.t - SQ.shotT > 2 && d > lerp(6, 17, SNEAK.light) * lerp(1, 0.7, BODY.low) * (SQ_ALONE[f.kind] ? 2 : 1)) return false;
  if (!f.awake || f.see || !SQ.on || SQ_ALONE[f.kind] || FOES.t - SQ.seenT < 0.6 || d < 1.8) return ((f.spies = 0), true);
  const off = Math.abs(turnTo(f.p.yaw + (f.p.headYaw || 0) * 0.6, to));
  if (off > 1.15) return ((f.spies = Math.max(0, (f.spies || 0) - dt)), false);
  const need = (0.22 + d * 0.055) * lerp(1, 1.7, BODY.low) * lerp(1.7, 1, SNEAK.light) * (off > 0.6 ? 1.6 : 1);
  return (f.spies = (f.spies || 0) + dt) > need;
}
// your gun gives you away: they all know where that was
function squadHeard(f, x, z) {
  SQ.shotT = FOES.t;
  if (!SQ.on || f.K.fly || SQ.phase === "calm") return;
  SQ.x = x;
  SQ.z = z;
  SQ.slip = false;
  SQ.seenT = Math.max(SQ.seenT, FOES.t - 1.5);
}
// has he lost you for good? (22 asks, once he has not seen you for 3.6 s)
function squadGives(f) {
  if (!SQ.on || !squadIn(f)) return true;
  const away = len2(BODY.x - SQ.x, BODY.z - SQ.z) > SQN.away;
  return FOES.t - SQ.seenT > (SQ.slip ? SQN.slip : away ? SQN.gone : SQF.length > 1 ? SQN.team : SQN.alone);
}

// ---- searching together: each takes a place nobody has looked at ----
function squadSearch(f) {
  let best = -99, bx = 0, bz = 0; // prettier-ignore
  for (let i = 0; i < 16; i++) {
    const a = Math.random() * 6.283, r = 1.5 + Math.random() * 6.5, x = f.lx + Math.cos(a) * r, z = f.lz + Math.sin(a) * r; // prettier-ignore
    if (!navOk(x, z)) continue;
    let near = 6;
    for (const q of SQ.looked) near = Math.min(near, len2(q[0] - x, q[1] - z));
    for (const g of FOES.list) if (g !== f && !g.dead && !g.off) near = Math.min(near, len2(g.p.x - x, g.p.z - z));
    // (a place you can't see from here is worth the walk)
    const s = near + (squadShort(x, 1, z, 1) > 0.5 ? 2 : 0) - len2(x - f.p.x, z - f.p.z) * 0.12;
    if (s > best) ((best = s), (bx = x), (bz = z));
  }
  if (best < -90) return false;
  SQ.looked.push([bx, bz]);
  if (SQ.looked.length > 24) SQ.looked.shift();
  return navWay(f, bx, bz);
}

{
  const open = foesOpen, tick = foesTick, wake = foeWake, lose = foeLose, next = searchNext, hurt = foeHurt, fall = foeFall, crack = crateBreak; // prettier-ignore
  foesOpen = () => (open(), FIGHT.on && squadOpen());
  foesTick = dt => (squadTick(dt), tick(dt));
  foeWake = (f, call = true) => {
    const was = f.awake, others = call && FOES.list.filter(g => !g.awake); // prettier-ignore
    wake(f, call);
    if (was || !f.awake || !call) return;
    squadSay(f, "contact", true);
    const g = others.find(g => g !== f && g.awake && !g.K.fly);
    if (g) ((g.quiet = FOES.t + 0.9), SQ.later.push({ f: g, key: "coming", t: FOES.t + 1.5 }));
  };
  SQ.later = [];
  const tick2 = foesTick;
  foesTick = dt => {
    tick2(dt);
    for (let i = SQ.later.length; i--; ) if (FOES.t > SQ.later[i].t) { const q = SQ.later.splice(i, 1)[0]; if (FOES.list.includes(q.f)) squadSay(q.f, q.key); } // prettier-ignore
  };
  foeLose = f => {
    const first = squadIn(f) && !FOES.list.some(g => g !== f && g.state === "search" && !g.dead && !g.off);
    ((f.job = f.cover = f.spot = null), (f.stays = 0));
    lose(f);
    if (first) {
      SQ.looked = [[f.lx, f.lz]];
      squadSay(f, "lost", true);
      const g = FOES.list.find(g => g !== f && squadIn(g));
      if (g) SQ.later.push({ f: g, key: "spread", t: FOES.t + 1.6 });
    } else if (SQ.on && !SQ_ALONE[f.kind]) squadSearch(f); // (only the first goes where you were)
  };
  searchNext = f => {
    if (!SQ.on || SQ_ALONE[f.kind]) return next(f);
    squadSay(f, "corner");
    return squadSearch(f) || next(f);
  };
  foeHurt = (f, n, dir, at, head, through) => {
    const hp = f.hp;
    hurt(f, n, dir, at, head, through);
    if (f.dead || f.hp >= hp || !squadIn(f)) return;
    if (f.hp < f.K.hp * 0.6) squadSay(f, "hit");
    // (hit in the open, he wants something in front of him)
    if (f.K.gun && !f.cover && f.state === "think") f.moved = false;
  };
  foeFall = (f, dir, push, head) => {
    fall(f, dir, push, head);
    const g = FOES.list.find(g => g !== f && squadIn(g) && len2(g.p.x - f.p.x, g.p.z - f.p.z) < 12);
    if (g) SQ.later.push({ f: g, key: "down", t: FOES.t + 0.5 });
  };
  crateBreak = (u, dir, hard) => {
    const near = !u.broken && len2(BODY.x - clamp(BODY.x, u.lo[0], u.hi[0]), BODY.z - clamp(BODY.z, u.lo[2], u.hi[2])) < 1.1;
    crack(u, dir, hard);
    if (near && SQ.phase !== "calm") squadSay(squadThe("pin") || SQF[0], "bare");
  };
}
