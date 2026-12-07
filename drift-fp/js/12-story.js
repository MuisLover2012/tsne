// ===== dialogue =====
function portrait(spr) {
  const c = $("dport"),
    x = c.getContext("2d"),
    im = x.createImageData(12, 12),
    u = new Uint32Array(im.data.buffer);
  for (let i = 0; i < 144; i++) {
    const v = spr.d[i];
    u[i] = v === 255 ? RGBA[15] : RGBA[v >= 16 ? v - 16 : v];
  }
  x.putImageData(im, 0, 0);
}
function say(who, text, opts) {
  DLG = { who, text, opts };
  freeMouse();
  $("dlg").style.display = "flex";
  $("dname").textContent = who.name;
  $("dtext").textContent = text;
  portrait(who.spr);
  PAD.dsel = 0;
  const o = $("dopts");
  o.innerHTML = "";
  opts.forEach((op, i) => {
    const b = document.createElement("button");
    b.className = "opt";
    b.textContent = i + 1 + ". " + op.t;
    b.onclick = () => {
      snd("blip");
      op.act();
    };
    o.appendChild(b);
  });
}
function close() {
  DLG = null;
  $("dlg").style.display = "none";
}
const bye = t => ({ t: t || "Leave.", act: close });
const NPC = id => NPCS.find(n => n.id === id);
function talk(id) {
  const f = S.f,
    n = id === "ash" ? ASH : NPC(id);
  if (n && n.route) {
    n.attnT = 4;
    n.bub = null;
  }
  if (MODE === "walk") {
    if (n && n.route) TALKN = n;
    else if (id === "ash") {
      let bd = 1e9;
      for (const e of ENEMIES)
        if (!e.dead) {
          const d = Math.hypot(e.x - P.x, e.y - P.y);
          if (d < bd) {
            bd = d;
            TALKN = e;
          }
        }
    } else TALKN = null;
  }
  if (n && n.onTalk) return n.onTalk(n);
  if (n && (n.cit || n.ply || n.spec)) return talkLife(n);
  if (id === "dov")
    return say(
      n,
      "Morning, " +
        S.name.split(" ")[0] +
        ". Skiff's fuelled and the cockpit's warm. The hatch is the round one on the west wall: walk up and press E. Out there it's black all the way down. Every light you see is a ship.",
      [
        {
          t: "How many ships are out there?",
          act: () =>
            say(
              n,
              "Nobody's counted since the Census Riots. Forty thousand hulls, give or take, and three billion people. Forty of those ships get a seat in the council chamber. The rest get told how the vote went.",
              [bye("Thanks, Dov.")],
            ),
        },
        ...(!f.dovAsk
          ? [
              {
                t: "Need a hand with anything?",
                act: () => {
                  f.dovAsk = 1;
                  say(
                    n,
                    "Now you mention it. Mirela's holding a pressure seal for me, paid for already. I can't leave the hangar with the valve open. Fetch it?",
                    [bye("On my way.")],
                  );
                },
              },
            ]
          : []),
        ...(f.seal && !f.sealDone
          ? [
              {
                t: "Here's your pressure seal.",
                act: () => {
                  f.sealDone = 1;
                  S.cr += 40;
                  snd("blip");
                  say(n, "That's the one. Forty credits for your trouble, and the hangar stays airtight another month.", [bye()]);
                },
              },
            ]
          : []),
        bye(),
      ],
    );
  if (id === "mirela")
    return say(n, "Mirela's Spares. Air filters, med patches, fleet tea. Credits only, no ration chits.", [
      {
        t: "Med patch for your pack, restores 3 health (15 cr)",
        act: () => {
          if (S.cr < 15) return say(n, "Fifteen credits, friend. I don't do charity.", [bye()]);
          S.cr -= 15;
          S.meds = (S.meds || 0) + 1;
          snd("blip");
          say(n, "In your pack it goes. Slap it on the neck when you need it.", [bye("Thanks.")]);
        },
      },
      {
        t: "Cup of fleet tea (5 cr)",
        act: () => {
          if (S.cr < 5) return say(n, "Five credits.", [bye()]);
          S.cr -= 5;
          S.hp = Math.min(S.maxHp, S.hp + 1);
          say(n, "It tastes like recycled everything. You feel better anyway.", [bye()]);
        },
      },
      {
        t: "Pistol cells, 24 rounds (10 cr)",
        act: () => {
          if (S.cr < 10) return say(n, "Ten credits.", [bye()]);
          S.cr -= 10;
          S.res += 24;
          sfx("reload");
          say(n, "Fresh from the Guard armoury. Don't ask how.", [bye()]);
        },
      },
      ...(f.dovAsk && !f.seal
        ? [
            {
              t: "Dov sent me for his pressure seal.",
              act: () => {
                f.seal = 1;
                snd("blip");
                say(n, "Finally. Here, mind the gasket. Tell him the next one costs double.", [bye("Will do.")]);
              },
            },
          ]
        : []),
      {
        t: "Heard any news?",
        act: () =>
          say(
            n,
            "They say the vote's rigged either way. The Speaker's people bought up every air filter on the Spire this week, like they know something we don't.",
            [bye()],
          ),
      },
      bye(),
    ]);
  if (id === "tomas") {
    if (f.pad && !f.padDone)
      return say(n, "Is that... my amendment! Where was it?", [
        {
          t: "On the observation walk. Here.",
          act: () => {
            f.padDone = 1;
            S.cr += f.padRead ? 15 : 30;
            snd("blip");
            say(
              n,
              f.padRead
                ? "The seal's broken. You read it, then. Well. Now you know what the Speaker thinks of the gardens. Fifteen credits, and you never saw it."
                : "Still sealed. Bless you. Thirty credits, and my eternal gratitude, which is worth less.",
              [bye()],
            );
          },
        },
        bye("In a moment."),
      ]);
    if (!f.tomAsk)
      return say(
        n,
        "Can't stop, can't stop. Forty delegates, forty stacks of amendments, and one of me. And I've lost Amendment Seven somewhere on the walk.",
        [
          {
            t: "I'll keep an eye out for it.",
            act: () => {
              f.tomAsk = 1;
              say(n, "A datapad, sealed, Ark Meridian's mark on it. You're a saint.", [bye()]);
            },
          },
          bye("Go on, then."),
        ],
      );
    return say(
      n,
      f.padDone
        ? "Ballots, ballots, ballots."
        : "Any sign of my datapad? The observation walk, I swear it was the observation walk.",
      [bye()],
    );
  }
  if (id === "ona" || id === "bek") {
    const o = [];
    if (!f.betAsk)
      o.push({
        t: "What are you two arguing about?",
        act: () => {
          f.betAsk = 1;
          say(
            n,
            id === "ona"
              ? "Bek says the Accord passes. I say it fails. Loser cleans the recyclers for a month. Come tell us when it's decided."
              : "Ona thinks the Accord fails. It won't. Loser scrubs the recyclers. Tell us how it goes, drifter.",
            [bye("Deal.")],
          );
        },
      });
    if (f.betAsk && f.ended && !f.betDone)
      o.push({
        t: "The Accord is decided.",
        act: () => {
          f.betDone = 1;
          S.cr += 20;
          snd("blip");
          say(
            n,
            passes()
              ? id === "bek"
                ? "Passed! Hear that, Ona? Recyclers. A month. Here, twenty credits, you brought good news."
                : "It passed? ...Fine. Bek gets his month. Here's twenty for telling us straight."
              : id === "ona"
                ? "It failed! Bek, grab a scrubber. Twenty credits for the messenger."
                : "Failed? ...Ona will never let me forget this. Twenty credits. Go away.",
            [bye()],
          );
        },
      });
    if (id === "bek" && !o.length)
      o.push({ t: "You're not orbiting anything.", act: () => say(n, "...Figure of speech.", [bye()]) });
    o.push(bye());
    return say(
      n,
      id === "ona"
        ? 'You\'re the drifter, right? Bek thinks the council will fix the rations. Bek also thinks recycled water tastes "fine".'
        : "Don't listen to Ona. Somebody has to believe in the council, or what are we even orbiting?",
      o,
    );
  }
  if (id === "pilgrim") {
    if (f.shipName && !f.pilDone)
      return say(n, "You found her name?", [
        {
          t: "The Lantern of Calyx. A hospital ark.",
          act: () => {
            f.pilDone = 1;
            S.maxHp += 1;
            S.hp = Math.min(S.maxHp, S.hp + 1);
            snd("blip");
            say(
              n,
              "A hospital. Of course she is. Here, take this: a pebble from Earth, or so my grandmother swore. It has kept me alive this long. (+1 max health)",
              [bye("Thank you.")],
            );
          },
        },
        bye(),
      ]);
    return say(
      n,
      "Three billion of us, and not one sun. My grandmother said Earth's sky was blue in the daytime. I can't even picture a daytime.",
      [
        ...(!f.pilAsk
          ? [
              {
                t: "Which ship are you watching?",
                act: () => {
                  f.pilAsk = 1;
                  say(
                    n,
                    "That bright one, low on the left. I've watched her a whole year and never learned her name. Your skiff has a star chart, doesn't it?",
                    [bye("I'll look her up.")],
                  );
                },
              },
            ]
          : []),
        bye("..."),
      ],
    );
  }
  if (id === "hale") {
    if (!f.job)
      return say(
        n,
        "You're the drifter Dov vouched for. Good. In six hours forty delegates vote on the Ration Accord: who gets water, air and parts for the next ten years.",
        [
          {
            t: "Go on.",
            act: () =>
              say(
                n,
                "The courier Quiet Vote was carrying sealed ballots from eleven ships that have no delegate of their own. It went dark two hours out. Bring me its ballot core. Unopened.",
                [
                  { t: "I'll get it.", act: takeJob },
                  {
                    t: "Why not send the Guard?",
                    act: () =>
                      say(
                        n,
                        "Because the Guard has a delegate in this room. So do the Union and the Ark. You don't, which makes you the only honest courier left on the Spire.",
                        [{ t: "I'll get it.", act: takeJob }, bye("I'll think about it.")],
                      ),
                  },
                ],
              ),
          },
          bye(),
        ],
      );
    if (!f.core)
      return say(n, "The Quiet Vote is out past the ring. Your skiff will mark her for you. Six hours, drifter.", [bye()]);
    if (f.ended) return say(n, "We have nothing more to discuss.", [bye()]);
    const o = [{ t: "Hand over the core.", act: () => end("hale") }];
    if (f.logs)
      o.push({
        t: "The maintenance log says your office switched off the courier's beacon.",
        act: () =>
          say(n, "...Keep your voice down. Do you know what the Accord would cost us without those eleven votes? Name a price.", [
            { t: "No. I'll open it in front of the council.", act: () => end("expose") },
            { t: "Six hundred credits, and the log disappears.", act: () => end("bribe") },
          ]),
      });
    o.push(bye("Not yet."));
    return say(n, "You have the core. Give it to me, and the Accord passes as written.", o);
  }
  if (id === "sela") {
    const o = [
      {
        t: "What do you know about the courier?",
        act: () => {
          f.hint = 1;
          say(
            n,
            "The night it left, Hale's aides were down in south maintenance, by the old beacon relay. There's a log terminal on the west wall down there. The Unvoted squat in that bay now; you may have to talk your way past them, or not.",
            [bye("Thanks.")],
          );
        },
      },
    ];
    if (f.core && !f.ended) o.unshift({ t: "Give the core to Sela, to be opened in front of everyone.", act: () => end("sela") });
    o.push(bye());
    return say(
      n,
      "The Ark Meridian grows food for nine ships, and the Accord cuts our water by a third. Funny how the Speaker's own ship loses nothing.",
      o,
    );
  }
  if (id === "kett") {
    const o = [];
    if (f.core && !f.ended) o.push({ t: "Sell the core to the Union. (+400 cr)", act: () => end("kett") });
    o.push(bye());
    return say(
      n,
      "Salvage Union. We cut dead ships open so the living ones keep breathing. Whoever holds that ballot core decides the Accord, and the Union would like that to be us. Four hundred credits says it is.",
      o,
    );
  }
  if (id === "ines") {
    f.metInes = 1;
    if (f.truce && !f.maintClear && !f.truceTold)
      return say(
        n,
        "Word is you walked into that bay and walked out again without a shot. ...Fine. Quiet is better than funerals. The Guard won't forget it, one way or the other.",
        [
          {
            t: "They're just angry, Commander.",
            act: () => {
              f.truceTold = 1;
              close();
            },
          },
        ],
      );
    if (f.maintClear && !f.inesReward)
      return say(n, "You cleared the south bay. The Guard pays its debts: take this plating.", [
        {
          t: "Thanks. (+2 max health)",
          act: () => {
            f.inesReward = 1;
            S.maxHp += 2;
            S.hp = S.maxHp;
            toast("Max health +2");
            close();
          },
        },
      ]);
    return say(
      n,
      "The Unvoted, people from ships with no seat here, have dug into south maintenance. They shot one of my guards yesterday. Clear the bay and the Guard owes you.",
      [
        {
          t: "Who are the Unvoted, really?",
          act: () =>
            say(
              n,
              "Thirty-nine thousand ships with no say in what we decide in this room. I'd be angry too. That doesn't make shooting my people legal.",
              [bye()],
            ),
        },
        bye(),
      ],
    );
  }
  if (id === "ash") {
    if (f.truce) return say(n, "Read your log, Spire-dweller. Then remember who the council really serves.", [bye()]);
    return say(n, "That's far enough. This bay belongs to the ships that don't get a vote. Who sent you, the Guard?", [
      {
        t: "Nobody. I need the log terminal by the west wall.",
        act: () => {
          f.truce = 1;
          HOSTILE = false;
          say(n, "...The log. Ha. Go on, read it. Maybe you'll see what the council does with our ballots. Touch nothing else.", [
            bye("Understood."),
          ]);
        },
      },
      {
        t: "Leave the Spire, or the Guard will make you.",
        act: () => {
          close();
          goHostile();
        },
      },
    ]);
  }
  if (id === "term") {
    f.logs = 1;
    return say(
      { name: "Maintenance terminal", spr: portraitTerm },
      "MAINTENANCE LOG / CYCLE 412.88\n> Beacon relay access: SPEAKER'S OFFICE (aide override)\n> Courier QUIET VOTE nav beacon: DISABLED REMOTELY\n> Burst transmission on raider band 7: COURIER COURSE",
      [bye("Copy the log and step back.")],
    );
  }
}
const portraitTerm = grid(
  [
    "kkkkkkkkkkkk",
    "k3333333333k",
    "k3bb3b3bb33k",
    "k3333333333k",
    "k3b3bbb3b33k",
    "k3333333333k",
    "k3bbb3b3bb3k",
    "k3333333333k",
    "kkkkkkkkkkkk",
    "....k99k....",
    "..kkk99kkk..",
    "..k999999k..",
  ],
  { k: 0, 3: 7, b: 11, 9: 14 },
);
function takeJob() {
  S.f.job = 1;
  close();
  toast("New job: recover the ballot core from the courier Quiet Vote");
  snd("blip");
}
const ENDS = {
  hale: [
    "The Accord passes",
    "You hand the core to Speaker Hale. The seals are never broken. The Ration Accord passes 31 to 9, and eleven ships that trusted the courier lose a third of their water. Hale thanks you in front of the whole council. Nobody else does.",
  ],
  expose: [
    "The Speaker falls",
    'You break the seals in front of forty delegates and read the maintenance log aloud. All eleven ballots were a "no". The Accord fails, Hale loses the chair, and somewhere in the dark eleven ships keep their water. You have made one powerful enemy and eleven friends you will never meet.',
  ],
  bribe: [
    "Quietly paid",
    "The Speaker's credit chit is very generous (+600 cr). The Accord passes, and the log is quietly deleted. You are now the kind of person Aurel Hale calls again.",
  ],
  sela: [
    "The gardens remember",
    "Sela Orun opens the core before the council. The Accord fails by two votes. The Ark Meridian names you a friend of the gardens, and the Speaker never forgets your face.",
  ],
  kett: [
    "Sold to the Union",
    "Kett pays in full (+400 cr) and the core vanishes into a Union hold. Three days later the Accord is rewritten with the Union's name on every salvage clause. Nobody asks where the ballots went.",
  ],
};
function end(k) {
  close();
  S.f.ended = k;
  if (k === "bribe") S.cr += 600;
  if (k === "kett") S.cr += 400;
  $("endT").textContent = ENDS[k][0];
  $("endB").textContent = ENDS[k][1];
  $("end").style.display = "flex";
  freeMouse();
}
$("bAgain").onclick = () => location.reload();
$("bKeep").onclick = () => {
  $("end").style.display = "none";
};
// ===== quests: the story as data =====
// A quest is a list of steps. Each step is done when its test on the save flags (S.f) passes; the first open step is the
// current one. 'at' says where the marker points: an NPC id, a place id or [x, y] on the deck. 'ends' names the ways a
// quest can finish and 'out' says which one happened. To add a quest, add an entry here and set its flags in dialogue.
const PLACES = Object.assign(
  {
    skiff: { n: "Your skiff", d: "Engine room, cabin, galley and cockpit. Home." },
    lane: { n: "Open space", d: "The void around the Concord, busy with ships." },
    hollows: {
      n: "The Hollows",
      d: "A dark stretch of dead hulls on the long way in to the Concord. The beam stopped feeding them a hundred years ago. The Unchained hunt there.",
    },
    yard: {
      n: "The Breakers",
      d: "The ship graveyard out past the Concord. Crews from every part of the fleet cut the wrecks up for scrap; the Union tender buys it.",
    },
  },
  Object.fromEntries(STOPS.map(z => [z.id, { n: z.n, d: z.d }])),
);
const QUESTS = [
  {
    id: "tally",
    n: "The Sealed Tally",
    main: true,
    giver: "The Courier Office of the Concord",
    d: "You were flying the Sealed Tally, the outer ships' votes on the Turning, to the Council at the Concord, with Overseer Roe's Vigil as escort. In the Long Dark the Unchained cut your runner in half, took the vault, boarded the Vigil and left you for dead.",
    start: f => f.pro >= 1,
    steps: [
      {
        t: "Wake up. Find your sidearm and a vacuum suit before the air runs out.",
        done: f => f.pro >= 2,
        at: f =>
          !f.proGun
            ? { lvl: "wreck", x: 8, y: 1.9 }
            : !f.proSuit
              ? { lvl: "wreck", x: 10.2, y: 1.9 }
              : { lvl: "wreck", x: 0.6, y: 3.5 },
      },
      { t: "Cross the dark to the Vigil and slip in through the maintenance lock under her stern.", done: f => f.pro >= 3 },
      {
        t: "Reach the Vigil's bridge and save Overseer Roe, then take the Red Tithe from the port airlock.",
        done: f => f.pro >= 4,
        at: f => (f.proRoe ? { lvl: "vigil", x: 28.5, y: 14.5 } : { lvl: "vigil", x: 42.6, y: 9.4 }),
      },
      { t: "Fly to the Concord and dock in the Loading Bay.", done: f => f.pro >= 5 },
      { t: "Tell Commander Halvard of the Guard what happened.", done: f => f.pro >= 6 },
    ],
    out: () => "told",
    ends: { told: "The Guard knows the Tally is gone. Somewhere past the Warren, Oda Vesk is selling the fleet's votes." },
  },
];
const passes = () => ["hale", "bribe", "kett"].includes(S.f.ended);
const QI = Object.fromEntries(QUESTS.map(q => [q.id, q]));
// a quest's state: 'off' (not started), 'on' with its current step, or 'done' with an outcome
function qState(q) {
  const f = S.f;
  if (!q.start(f)) return { s: "off" };
  const i = q.steps.findIndex(st => !st.done(f));
  if (i < 0) {
    const o = q.out(f);
    return { s: "done", o: (o && q.ends[o]) || "" };
  }
  return { s: "on", i, step: q.steps[i] };
}
// items that lie somewhere on the deck until a quest needs them
const ITEMS = [];
// where a quest marker points from where you are now: [x, y] on the deck, or null
function qTarget(at) {
  if (typeof at === "function") at = at(S.f);
  return at && at.lvl === CUR.id ? [at.x, at.y] : null;
}
// tell the player when a quest starts, moves on or ends
let QSEEN = null,
  QT = 0;
function qNote(t) {
  const e = $("qnote");
  e.innerHTML = t;
  e.style.display = "block";
  QT = 4;
}
function qTick(dt) {
  if (QT > 0 && (QT -= dt) <= 0) $("qnote").style.display = "none";
  const now = {};
  for (const q of QUESTS) {
    const s = qState(q);
    now[q.id] = s.s === "on" ? "on" + s.i : s.s;
  }
  if (!QSEEN) {
    QSEEN = now;
    return;
  }
  for (const q of QUESTS) {
    const a = QSEEN[q.id],
      b = now[q.id];
    if (a === b) continue;
    const s = qState(q);
    if (s.s === "done") {
      qNote(`QUEST COMPLETE · ${q.n}${s.o ? "<br><small>" + s.o + "</small>" : ""}`);
      snd("blip");
      if (S.track === q.id) S.track = nextTrack();
    } else if (a === "off") {
      qNote(`NEW QUEST · ${q.n}<br><small>${s.step.t}</small>`);
      snd("blip");
      if (!S.track || !QI[S.track] || qState(QI[S.track]).s !== "on") S.track = q.id;
    } else qNote(`QUEST UPDATED · ${q.n}<br><small>${s.step.t}</small>`);
  }
  QSEEN = now;
  const p = MODE !== "walk" || !P ? null : onSkiff() ? "skiff" : CUR.id === "spire" ? null : here().id,
    pm = MODE === "fly" || MODE === "eva" ? (nearYard(CAM.p) ? "yard" : nearHollows(CAM.p) ? "hollows" : "lane") : p;
  if (pm && PLACES[pm] && !S.seen[pm]) {
    S.seen[pm] = 1;
    if (Object.keys(S.seen).length > 1) qNote(`DISCOVERED · ${PLACES[pm].n}`);
  }
}
function nextTrack() {
  const q = QUESTS.find(q => qState(q).s === "on");
  return q ? q.id : null;
}
// the marker over the world in the walking view: a diamond over the target, or an arrow at the screen edge
function placeMarker() {
  const el = $("qmark"),
    q = S.track && QI[S.track],
    s = q && qState(q);
  const tg = MODE === "walk" && !DLG && s && s.s === "on" ? qTarget(s.step.at) : null;
  if (!tg || DT > 0.3) {
    el.style.display = "none";
    return;
  }
  const dx = tg[0] - P.x,
    dy = tg[1] - P.y,
    d = Math.hypot(dx, dy);
  if (d < 1.2) {
    el.style.display = "none";
    return;
  }
  let da = Math.atan2(dy, dx) - P.a;
  da = ((da + PI * 3) % (PI * 2)) - PI;
  const r = CVR;
  const inView = Math.abs(da) < 0.55,
    sx = inView ? W / 2 + Math.tan(da) * FV : da > 0 ? W - 14 : 14;
  el.style.display = "block";
  el.textContent = (inView ? "◆ " : da > 0 ? "▶ " : "◀ ") + Math.round(d) + " m";
  el.style.left = r.left + clamp(sx, 24, W - 24) * SCALE + "px";
  el.style.top = r.top + 28 * SCALE + "px";
}
// the journal pages of the inventory: quests and places
function questItems() {
  const L = [];
  const on = [],
    done = [];
  for (const q of QUESTS) {
    const s = qState(q);
    if (s.s === "on") on.push([q, s]);
    else if (s.s === "done") done.push([q, s]);
  }
  for (const [q, s] of on)
    L.push({
      n: (q.main ? "★ " : "") + q.n,
      q: S.track === q.id ? "tracked" : "",
      d:
        q.d +
        "\n\n" +
        q.steps
          .map((st, i) => (i < s.i ? "✓ " : i === s.i ? "▸ " : "· ") + st.t)
          .filter((x, i) => i <= s.i)
          .join("\n") +
        "\n\nFrom: " +
        q.giver,
      use: S.track === q.id ? null : "Track",
      fn: () => {
        S.track = q.id;
      },
    });
  for (const [q, s] of done)
    L.push({ n: "✓ " + q.n, q: "done", d: q.d + "\n\nOutcome: " + (s.o || "done") + "\nFrom: " + q.giver });
  if (!L.length)
    L.push({
      n: "No quests yet",
      q: "",
      d: "There is no story yet. Explore the Concord: the bay, the Core, both arms and their towers.",
    });
  return L;
}
function placeItems() {
  return Object.entries(PLACES).map(([k, p]) =>
    S.seen[k] ? { n: p.n, q: "visited", d: p.d } : { n: "???", q: "", d: "Somewhere you haven't been yet." },
  );
}
