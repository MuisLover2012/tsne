// ===== life on the Concord: factions and reputation, the ship's day and night, street talk and the gladiators of the Pit =====
const FACTIONS = {
  council: { n: "Concord Council", d: "The forty seated ships and their Speaker. They run the Concord from Spire Heights." },
  guard: { n: "Concord Guard", d: "The Guard keeps order in the Loading Bay and the upper city, at a price." },
  union: { n: "Salvage Union", d: "Machinists and traders. They own the Foundry Deck and half the Bright Mile's stock." },
  ark: { n: "Ark Meridian", d: "The garden ships. They grow the Concord's food under grow-lights on the Hydro Decks." },
  unvoted: { n: "The Unvoted", d: "People from the ships with no seat. They live in the Warrens and remember everything." },
  syndicate: { n: "Lantern Syndicate", d: "The black market under the neon of the Gut. Polite, until they aren't." },
  faith: { n: "The Earthbound", d: "Monks and archivists of the Quiet Hall in the Core, keepers of what Earth was." },
  commons: { n: "Ordinary people", d: "Hollow Row's families, the Pit's crowds, everyone who just lives here." },
};
function rep(k) {
  return (S.rep || {})[k] || 0;
}
function addRep(k, d) {
  S.rep = S.rep || {};
  S.rep[k] = (S.rep[k] || 0) + d;
}
const repWord = v => (v <= -4 ? "Hated" : v <= -2 ? "Distrusted" : v < 2 ? "Neutral" : v < 4 ? "Liked" : "Honoured");
const price = (b, k) => Math.max(1, Math.round(b * (1 - clamp(rep(k), -4, 4) * 0.06) * (has("f1") ? 0.9 : 1)));
function factionItems() {
  return Object.entries(FACTIONS).map(([k, f]) => {
    const v = rep(k);
    return {
      n: f.n,
      q: repWord(v) + " (" + (v > 0 ? "+" : "") + v + ")",
      d:
        f.d +
        "\n\n" +
        (v >= 2
          ? "They greet you by name and give you better prices."
          : v <= -2
            ? "They watch you closely, charge you more and some won't deal with you at all."
            : "They don't know you yet. Favours change that.") +
        "\n\nHome: " +
        (STOPS.filter(d => d.fac === k)
          .map(d => d.n)
          .join(", ") || "everywhere"),
    };
  });
}
// the ship's day: one real second is one minute; the ceiling lights dim from seven in the evening to seven in the morning
const clockStr = () => {
  const m = Math.floor(S.clock) % 1440;
  return String((m / 60) | 0).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
};
function nightAmt() {
  const h = (S.clock / 60) % 24;
  return h < 5 || h >= 21 ? 1 : h < 7 ? (7 - h) / 2 : h >= 19 ? (h - 19) / 2 : 0;
}
const isNight = () => nightAmt() > 0.5;
let DARK = 0,
  BRIGHT = +(localStorage.getItem("ldBright") ?? 0.35);
// which part of the ship you're in: a district of an arm, the bay, the Core, or the district a building stands in
const here = () => (CUR.zoneAt ? CUR.zoneAt(P.x, P.y) : CUR.def || ZBAY);
// who is about: residents keep their hours, the streets fill at rush hour and empty at night, night people come out after dark
function refreshCrowd() {
  const L = CUR;
  {
    const day = Math.floor(S.clock / 1440);
    for (const p of L.PROPS || []) if (p.key) p.gone = S.picked && S.picked[p.key] === day ? 1 : 0;
  }
  if (!L.all) {
    L.all = L.NPCS.slice();
    addSpecials(L);
    for (const n of L.all) if (n.rk == null) n.rk = Math.random();
  }
  const h = (S.clock / 60) % 24,
    nt = isNight(),
    dn = DENS[h | 0],
    vis = [];
  for (const n of L.all) {
    if (n.sched) {
      const st = presence(n, h);
      if (st === "away") {
        n.pst = st;
        continue;
      }
      if (st !== n.pst) {
        n.pst = st;
        placePerson(n, st);
      }
      if (n.gone) continue;
      vis.push(n);
      continue;
    }
    if (n.spec || n.ply || n.seatZ) {
      if (n.seatZ && !(BOUT && BOUT.on) && n.rk > 0.45) continue;
      vis.push(n);
      continue;
    }
    if (n.night === 1 && !nt) continue;
    if (n.night === -1 && nt) continue;
    if (!n.night && n.rk > dn) continue;
    vis.push(n);
  }
  NPCS = vis.concat(BOUT && BOUT.on && L.arena ? BOUT.ply : []);
  L.NPCS = NPCS;
}
function freeSpot(x, y) {
  for (const dx of [0, 1, -1, 2, -2, 3, -3, 4, -4])
    for (const dy of [0, 1, -1]) {
      const a = x + dx,
        b = y + dy;
      if (!solid(a, b) && !propAt(a, b, 0.35)) return [a, b];
    }
  return [x, y];
}
function addSpecials(L) {
  const mk = (id, name, x, y, li, extra) => {
    const v = citizenLook(li),
      [px, py] = freeSpot(x, y);
    L.all.push(
      Object.assign(
        {
          id,
          name,
          spec: 1,
          x: px,
          y: py,
          fa: PI / 2,
          att: "near",
          sp: 0.5,
          look: v.look,
          vox: v.vox,
          spr: v.vox.idle.por,
          pose: "idle",
          si: 0,
          t: 0,
          attnT: 0,
          barkT: 3,
          phase: 0,
          bub: null,
          route: [
            { wait: 12, face: PI / 2 },
            { wait: 4, face: PI / 2 + 0.7 },
          ],
        },
        extra,
      ),
    );
  };
  if (L.arena) {
    const a = L.arena;
    mk("bookie", "Fen, bookie", a.cx - 2.5, a.cy - 10.6, 3, {
      greet: ["Bets! Bets on the next bout!", "Who's your money on?", "Twenty gets you forty!"],
    });
    mk("master", "Marshal Kade, arena master", a.cx + 2.5, a.cy - 10.6, 6, {
      greet: ["Fancy your chances on the sand?", "Fighters wanted! Good pay!"],
    });
    // the crowd on the tiers
    seed = 99;
    const seats = a.seats.filter((s, i) => hsh(s.x, s.y, 5) < 0.5);
    for (let i = 0; i < seats.length; i++) {
      const s = seats[i],
        v = citizenLook((i * 5) % 24);
      L.all.push({
        id: "fan" + i,
        name: pick(["Fight fan", "Gambler", "Off-shift welder", "Screaming kid", "Old regular"]),
        cit: 1,
        x: s.x,
        y: s.y,
        fa: s.fa,
        att: "busy",
        sp: 0,
        look: v.look,
        vox: v.vox,
        spr: v.vox.idle.por,
        pose: "idle",
        si: 0,
        t: 0,
        attnT: 0,
        barkT: 4 + Math.random() * 9,
        phase: 0,
        bub: null,
        route: [{ wait: 1e9, face: s.fa }],
        seatZ: s.z,
        rk: Math.random(),
      });
    }
  }
  if (L.plazas && L.plazas.gut) {
    const s = L.plazas.gut;
    mk("fence", "Velvet, Syndicate fence", s.x, s.y, 8, {
      greet: ["Looking for something the Council doesn't sell?", "Psst. Drifter."],
    });
  }
  if (L.plazas && L.plazas.warrens) {
    const s = L.plazas.warrens;
    mk("elder", "Grandmother Ro, Warrens elder", s.x, s.y, 11, {
      greet: ["Mind the live wires, newcomer.", "Who are you with, stranger?"],
    });
  }
  if (L.id === "bay")
    mk("dock", "Dov Reyes, dock chief", L.skiff.ex + 1.5, L.skiff.ey + 2.5, 2, {
      greet: ["Mind the pads, drifter.", "Your skiff's fuelled."],
    });
}
// things people say in the street, by district
const STREET = {
  upper: ["Out of my way.", "Did you see the vote?", "Your pass, please.", "Security!", "Our block never loses power."],
  market: ["Fresh filters! Three for one!", "Best prices on the Mile!", "Mind your purse.", "Who ordered forty kilos of bolts?"],
  res: [
    "Kids, back inside!",
    "Water ration's late again.",
    "Power cut on forty again.",
    "Did you hear the Rennick twins got married?",
  ],
  garden: [
    "Smell that? Real tomatoes. Council only.",
    "Don't touch the trays.",
    "Grow-lights dim at seven.",
    "They say the Last Tree is worth a whole ship.",
  ],
  slum: ["Spare a credit?", "No seat, no say.", "Watch your step down here.", "The Guard never comes this far."],
  night: ["One more drink!", "Nice jacket. Stolen?", "The Gut never closes.", "Lanterns see everything."],
  industry: ["Mind the press!", "Shift change in ten.", "Union rates or no work.", "Who borrowed my spanner?"],
  arena: ["Blood on the sand tonight!", "My money's on Brakka.", "Did you see that last bout?", "Pies! Hot pies!"],
  bay: ["Pad twelve, clear!", "Customs, open it up.", "Mind the exhaust!", "Who parked that hauler?"],
  core: ["Feel the hum? That's the reactor.", "Peace on your voyage.", "Shh, the monks are praying."],
};
const RUMOR = {
  upper: "The Speaker hasn't slept in a week. Something about the Accord vote and a courier that never arrived.",
  market: "Prices are up three times this month. The Union says it's the Council. I say it's the Union.",
  res: "Our block gets power six hours a day. Spire Heights gets it all day. They say it's the reactor. It isn't the reactor.",
  garden: "Ark Meridian says half these trays go dry if the Accord passes. And the Council still waters its tree every morning.",
  slum: "The Guard took the Brennan boy last cycle for tapping a power line. Nobody's seen him since. We remember these things.",
  night: "The Syndicate runs the Gut, and the Pit, and the bookies. And the bookies run everyone else.",
  industry: "Kett Varo bought three reactor cores off a dead ship. Where'd he get the credits, I wonder?",
  arena: "Brakka the Wall hasn't lost in forty bouts. Then again, Sister Nine has never lost at all.",
  bay: "Ten thousand ships through this bay every day, and every one pays the Guard a tithe.",
  core: "The archive keeps every vote since the Departure. Even the ones they burned.",
};
// talking to someone you met out and about
function talkLife(n) {
  const d = here(),
    f = S.f,
    fac = d.fac,
    r = fac ? rep(fac) : 0,
    nt = isNight(),
    name = S.name.split(" ")[0];
  const tone = r >= 3 ? "Hey, it's " + name + "! " : r <= -3 ? "You've got some nerve showing your face here. " : "";
  const where = {
    t: "Where am I?",
    act: () => say(n, d.n + ". " + d.d + (fac ? " This is " + FACTIONS[fac].n + " ground." : ""), [bye("Thanks.")]),
  };
  const news = {
    t: "Heard anything?",
    act: () => say(n, r <= -3 ? "Not to you." : RUMOR[d.kind] || "Nothing worth your credits.", [bye()]),
  };
  const buy = (t, c, fn) => ({
    t: t + " (" + c + " cr)",
    act: () => {
      if (S.cr < c) return say(n, "That's " + c + " credits. Come back when you have it.", [bye()]);
      S.cr -= c;
      snd("blip");
      fn();
    },
  });
  if (n.sleep) return say(n, "Zzz... (They're fast asleep.)", [bye("Let them sleep.")]);
  if (n.ply) return say(n, "Get off the sand! We're fighting here!", [bye()]);
  if (/Sable, wright/.test(n.name)) return clinicTalk(n);
  if (/scrap dealer|^Doctor/.test(n.name) || COOKS[n.name]) return talkTrade(n);
  if (/Guard, (checkpoint|pass control)/.test(n.name)) {
    const rich = /Council/.test(n.name);
    return say(
      n,
      rich
        ? "Residents and staff only past this line. Pass, citizen."
        : "Checkpoint. Hold still for the scan... Clean. Move along.",
      [
        {
          t: "Why the checkpoints?",
          act: () =>
            say(
              n,
              rich
                ? "Security of the Council. Things have been tense since the ration cuts."
                : "Orders. Keeps the Warrens out of the Mile and the Mile out of the Heights.",
              [bye()],
            ),
        },
        {
          t: "Here, for your trouble (10 cr)",
          act: () => {
            if (S.cr < 10) return say(n, "You can't afford me.", [bye()]);
            S.cr -= 10;
            snd("blip");
            say(n, "I never saw you. And if anyone asks about the night cargo at Pad 19, neither did you.", [bye()]);
          },
        },
        bye("Moving on."),
      ],
    );
  }
  if (n.seatZ)
    return say(
      n,
      BOUT && BOUT.on
        ? pick(["Hit him! HIT HIM!", "Come on, come on!", "Did you see that?"])
        : "Next bout soon. Got your bet in?",
      [bye()],
    );
  if (n.id === "bookie") {
    const b = nextBout(),
      o = [];
    if (S.bet)
      o.push({
        t: "How's my bet?",
        act: () => say(n, "Twenty on " + S.bet.who + ", bout at " + hhmm(S.bet.id * 60) + ". Pays forty if they win.", [bye()]),
      });
    else
      for (const g of b.g)
        o.push(
          buy("Bet on " + g.n + " (" + g.w + " wins)", 20, () => {
            S.bet = { id: b.id, who: g.n };
            say(n, "Twenty on " + g.n + ". Win and I pay forty.", [bye("Deal.")]);
          }),
        );
    o.push({
      t: "Who's fighting?",
      act: () => say(n, b.g[0].n + " against " + b.g[1].n + " at " + hhmm(b.id * 60) + ". " + b.g[0].d + " " + b.g[1].d, [bye()]),
    });
    const last = Object.keys(S.bouts || {})
      .map(Number)
      .sort((a, b) => b - a)[0];
    if (last != null)
      o.push({ t: "Last result?", act: () => say(n, S.bouts[last] + " won the " + hhmm(last * 60) + " bout.", [bye()]) });
    o.push(bye());
    return say(
      n,
      tone +
        "A bout every hour on the hour. " +
        (BOUT && BOUT.on ? "This one's already on; bets are for the next. " : "") +
        "Twenty credits on a winner pays forty.",
      o,
    );
  }
  if (n.id === "master") {
    const o = [];
    for (const [k, t] of [
      [1, "One fighter. Prize 50 cr"],
      [2, "Two fighters. Prize 120 cr"],
      [3, "Three fighters. Prize 250 cr"],
    ])
      o.push({
        t: "Fight on the sand: " + t,
        act: () => {
          close();
          arenaFight(k);
        },
      });
    o.push(
      {
        t: "What are the rules?",
        act: () =>
          say(
            n,
            "You walk out on the sand, they come at you, last one standing gets paid. You can yield any time by dropping: we pull you out before you die. Usually.",
            [bye()],
          ),
      },
      bye(),
    );
    return say(n, tone + "The crowd wants fresh blood, and you look fresh. Want to fight? Bring your pistol.", o);
  }
  if (n.id === "fence") {
    if (rep("syndicate") < 0) return say(n, "The Lanterns know who you work for. We have nothing to sell you. Walk on.", [bye()]);
    return say(n, "The Syndicate sells what the Council won't. Discreetly.", [
      { t: "Sell hot goods", act: () => sellMenu(n, true) },
      itemBuy(n, "forgedid", 55),
      itemBuy(n, "synthtabs", 6),
      buy("Pistol cells, 36 rounds", price(12, "syndicate"), () => {
        S.res += 36;
        sfx("reload");
        say(n, "Unmarked. Untraceable.", [bye()]);
      }),
      buy("Two med patches", price(22, "syndicate"), () => {
        S.meds = (S.meds || 0) + 2;
        say(n, "Guard surplus. Officially, they were never made.", [bye()]);
      }),
      ...(!f.lanternFav
        ? [
            buy("Pay your respects to the Lanterns", 25, () => {
              f.lanternFav = 1;
              addRep("syndicate", 2);
              say(n, "Respect is remembered. So is disrespect.", [bye()]);
            }),
          ]
        : []),
      bye(),
    ]);
  }
  if (n.id === "elder")
    return say(n, "Welcome to the Warrens. We are the thirty-nine thousand ships that don't get a vote. We still get hungry.", [
      ...(!f.warrensGift
        ? [
            buy("Give food money for the Warrens", 30, () => {
              f.warrensGift = 1;
              addRep("unvoted", 2);
              addRep("commons", 1);
              say(n, "Thirty credits is three families fed. We remember kindness too.", [bye()]);
            }),
          ]
        : []),
      {
        t: "Why don't you have a vote?",
        act: () =>
          say(
            n,
            "Forty seats were handed out at the Departure, to the ships with the most guns and the most water. Everyone after waits. We have waited four thousand years.",
            [bye()],
          ),
      },
      bye(),
    ]);
  if (n.id === "dock")
    return say(
      n,
      "Dov Reyes, dock chief. Ten thousand ships a day through this bay, and I know every one by her engines. Yours is on pad seven.",
      [
        {
          t: "How do I get into the city?",
          act: () =>
            say(
              n,
              "The Spine Line terminal, back wall of the bay. The tram runs up to the Core and out along both arms. Sunward is where the money lives; Darkward is where the fun is.",
              [bye("Thanks, Dov.")],
            ),
        },
        bye(),
      ],
    );
  if (nt && n.job === "home") return say(n, "It's the middle of the night! What are you doing in here?", [bye("Sorry.")]);
  const o = [];
  if (n.job === "shop") {
    const k = fac || "union";
    o.push(
      buy("Med patch", price(15, k), () => {
        S.meds = (S.meds || 0) + 1;
        say(n, "In your pack.", [bye()]);
      }),
      buy("Pistol cells, 24 rounds", price(10, k), () => {
        S.res += 24;
        sfx("reload");
        say(n, "Fresh stock.", [bye()]);
      }),
    );
  }
  if (n.job === "bar") {
    o.push(
      buy("A drink", price(6, fac), () => {
        S.hp = Math.min(S.maxHp, S.hp + 1);
        say(n, "It burns. You feel better.", [bye()]);
      }),
    );
    if (!f["round_" + CUR.id])
      o.push(
        buy("Buy a round for the room", 30, () => {
          f["round_" + CUR.id] = 1;
          addRep(fac, 1);
          say(n, "A round for the house, on " + name + "! (The room cheers.)", [bye()]);
        }),
      );
  }
  if (n.job === "shed")
    o.push({
      t: "Could I try something you grow?",
      act: () => {
        S.hp = Math.min(S.maxHp, S.hp + 1);
        snd("blip");
        say(n, "Take a tomato. A real one.", [bye()]);
      },
    });
  if (n.job === "archive" && !f.archive)
    o.push({
      t: "What do you keep here?",
      act: () => {
        f.archive = 1;
        addRep("faith", 1);
        say(n, "Every vote since the Departure, every birth, every ship that went dark. We do not judge. We remember.", [
          bye("Thank you."),
        ]);
      },
    });
  if (n.job === "shrine") {
    const day = Math.floor(S.clock / 1440);
    if (f.offer !== day)
      o.push(
        buy("Leave an offering", 10, () => {
          f.offer = day;
          S.hp = S.maxHp;
          addRep("faith", 1);
          say(n, "Earth remembers you. Go in peace, and whole.", [bye()]);
        }),
      );
  }
  if (n.job === "shack" && !f["shack_" + n.id])
    o.push(
      buy("Give them a few credits", 10, () => {
        f["shack_" + n.id] = 1;
        addRep("unvoted", 1);
        say(n, "...Thank you. Most people don't even look at us.", [bye()]);
      }),
    );
  if (n.sched && n.apt)
    o.push({
      t: "What's your day like?",
      act: () =>
        say(
          n,
          {
            day: "Up at seven, out by half past, a shift on the Foundry Deck or the Mile, home by seven if the lift works. Sleep. Again.",
            night: "I work nights. Out at half seven in the evening, back before six. I sleep while you lot are awake.",
            home: "I don't go out much any more. The kids visit. Sometimes.",
          }[n.sched],
          [bye()],
        ),
    });
  o.push(where, news, bye());
  const hi = n.job
    ? {
        home: "Hello? Can I help you?",
        shop: "Welcome! Everything's priced fair. Mostly.",
        bar: "What'll it be?",
        shack: "This is our place. Who are you?",
        shed: "Careful, the beds are wet.",
        archive: "Whisper, please. The records sleep.",
        shrine: "Peace, traveller.",
        desk: "I'm in the middle of something.",
        delegate: "Not now. The session's about to start.",
        speaker: "The Speaker of the Council has no appointments today. Good day.",
        concierge: "Residents and guests only. Lift's behind me.",
        guest: "Pull up a chair.",
        worker: "Shout, I can't hear you over the press!",
      }[n.job] || "Yes?"
    : ["Yes?", "Can I help you?", "Busy, busy.", "Hm?", "Don't see many new faces."][n.id.length % 5];
  return say(n, tone + hi, o);
}
// ===== things you find, buy, eat and sell in the city =====
// cat: food (eat it), med, valuable (sell to Mags or the fence), contraband (only the fence touches it), read (a data shard), key
const CI = {
  noodles: { n: "Noodle cup", cat: "food", hp: 1, v: 4, d: "Salty, hot and mostly synthetic. +1 health." },
  skewer: { n: "Vat-meat skewer", cat: "food", hp: 1, v: 5, d: "Nobody asks which vat. +1 health." },
  dumplings: { n: "Steamed dumplings", cat: "food", hp: 2, v: 8, d: "Four of them, still steaming. +2 health." },
  soup: { n: "Bone broth", cat: "food", hp: 2, v: 6, d: "Thick, hot, and the bones are real. +2 health." },
  kelpchips: { n: "Kelp chips", cat: "food", hp: 1, v: 3, d: "Crunchy, green, grown in the Hydro Decks' tanks. +1 health." },
  protein: {
    n: "Protein brick",
    cat: "food",
    hp: 1,
    v: 2,
    d: "The ration everyone gets. Tastes of cardboard and civic duty. +1 health.",
  },
  tea: { n: "Fleet tea", cat: "food", hp: 1, v: 3, d: "Recycled water, real leaves. +1 health." },
  soda: { n: "Coolant Cola", cat: "food", spd: 25, v: 3, d: "Blue and fizzy. You move faster for 25 seconds." },
  apple: {
    n: "Real apple",
    cat: "food",
    hp: 3,
    v: 30,
    d: "Grown under the lights of the Hydro Decks. Most people in the Warrens have never tasted one. +3 health.",
  },
  synthtabs: {
    n: "Synth-tabs",
    cat: "food",
    spd: 40,
    v: 6,
    d: "Little pink pills from the Gut. Faster for 40 seconds, and a headache after.",
  },
  medpatch: { n: "Med patch", cat: "med", hp: 3, v: 15, d: "A gel patch. Restores 3 health." },
  nanostim: { n: "Nano-stim", cat: "med", hp: 99, v: 45, d: "Medical nanites in an auto-injector. Heals you completely." },
  powercell: { n: "Charged power cell", cat: "valuable", v: 12, d: "In the Warrens, power is worth more than credits." },
  circuit: { n: "Scrap circuit", cat: "valuable", v: 6, d: "Pulled out of something that doesn't work any more." },
  copper: { n: "Copper wire", cat: "valuable", v: 4, d: "A coil of real copper. Mags pays by the gram." },
  plate: { n: "Hull plate offcut", cat: "valuable", v: 5, d: "Heavy, scratched, very sellable." },
  filter: {
    n: "Air filter cartridge",
    cat: "valuable",
    v: 10,
    d: "Breathing costs money in the Concord. This is a month of it.",
  },
  lens: { n: "Old glass lens", cat: "valuable", v: 35, d: "A ground-glass lens from before the Oath. Collectors pay, quietly." },
  neuraltag: { n: "Neural tag", cat: "valuable", v: 25, d: "A memory implant, wiped. Or so the seller said." },
  holopet: { n: "Broken holo-pet", cat: "valuable", v: 15, d: "A flickering cat that still purrs when you hold it." },
  earthcoin: { n: "Old Earth coin", cat: "valuable", v: 20, d: "A real metal coin from Earth. The face on it is worn smooth." },
  musicchip: { n: "Music chip", cat: "valuable", v: 7, d: "Forty hours of Warrens dub. Banned on the Spire." },
  dice: { n: "Loaded dice", cat: "valuable", v: 2, d: "They always roll a seven. Don't use them at the Pit." },
  spray: {
    n: "Spray can",
    cat: "valuable",
    v: 3,
    d: "Half full. NO SEAT NO SAY is written in this colour all over the Warrens.",
  },
  uniontoken: { n: "Union token", cat: "valuable", v: 8, d: "A brass token. The Salvage Union pays a shift's wage on it." },
  pitticket: { n: "Pit ticket stub", cat: "valuable", v: 5, d: "Ringside seat, last week. Someone kept it for luck." },
  voteslip: {
    n: "Blank ballot slip",
    cat: "valuable",
    v: 1,
    d: "A ballot from a ship with no seat. It has never been counted, and never will be.",
  },
  watertoken: { n: "Water token", cat: "valuable", v: 6, d: "One litre at the Pump. In the Warrens it's currency." },
  rationcard: {
    n: "Stolen ration card",
    cat: "contraband",
    v: 15,
    d: "Someone else's food for a month. Using it is a crime. Only the fence will touch it.",
  },
  forgedid: {
    n: "Forged ID chip",
    cat: "contraband",
    v: 40,
    d: "Says you were born on the Spire. Only the fence will touch it.",
  },
  syndchip: {
    n: "Syndicate cred-chip",
    cat: "contraband",
    v: 30,
    d: "Untraceable credits, if you know who to give it to. The fence does.",
  },
  councilpass: {
    n: "Council residence pass",
    cat: "contraband",
    v: 60,
    d: "A pass for Spire Heights with a stranger's face on it.",
  },
  seeds: {
    n: "Seeds of the Last Tree",
    cat: "contraband",
    v: 80,
    d: "Five seeds from the only living tree. Priceless, and very illegal.",
  },
  gyro: {
    n: "Gyro bearing",
    cat: "valuable",
    v: 9,
    d: "A fist-sized bearing from a dead ship's attitude gyro. Still spins true.",
  },
  coupling: {
    n: "Reactor coupling",
    cat: "valuable",
    v: 22,
    d: "Cut out of a cold reactor at the Breakers. Heavy, and the Foundry always needs them.",
  },
  navcore: {
    n: "Dead nav core",
    cat: "valuable",
    v: 18,
    d: "A wrecked ship's navigation core. Somewhere on it is the way back to Earth, if anyone could read it.",
  },
  nameplate: {
    n: "Ship name plate",
    cat: "valuable",
    v: 12,
    d: "Brass, from a hull at the Breakers. The name is ground off. Somebody once called that ship home.",
  },
  implwreck: {
    n: "Dead module",
    cat: "valuable",
    v: 30,
    d: "An old Earth module cut out of a wreck, or out of a frozen Kindled body, in the Breakers. The Guard would space you for carrying it. Behind the Scratched Door, Sable knocks 100 cr off a refitted module for one.",
  },
  shard: { n: "Data shard", cat: "read", v: 9, d: "An old data shard. Use it to read what's on it." },
};
const LORE = [
  'LOG 77: Reactor output up 4%. Distribution to Hollow Row reduced by 9%. Spire Heights unchanged. Reason: "grid stability".',
  "PERSONAL: Mum, the lift's out again. Forty floors. I'm sleeping at Teo's till they fix it. Don't tell the block warden.",
  'COUNCIL MEMO (SEALED): The Unvoted petition is to be "received with thanks" and filed. Do not schedule a reading.',
  "UNION BULLETIN: Shift rates frozen for the 12th cycle. Strike vote at the Union Hall, eight bells.",
  'ARCHIVE FRAGMENT: "...we left Earth with forty-one thousand ships. We now count forty thousand and nine. Nobody records the rest."',
  "PIT LEDGER: Brakka to lose in the third. Payment to V. on delivery. Burn this.",
  "HYDRO DECKS: Tree ration water up 30%. Tray ration water down 12%. Approved: Office of the Speaker.",
  "DIARY: Saw a real apple today. A Council aide ate it in front of the whole tram. Just ate it.",
  "GUARD ORDER 4: Checkpoints between Neon Gut and the Heights to be closed from 22:00. No exceptions for staff.",
  "LOVE LETTER, UNSENT: Meet me under the Last Tree. They can't fence off everything.",
];
const ADS = [
  "HALVARD MEDICAL. New lungs in a day. (Spire Heights residents only.)",
  "COOLANT COLA. Taste the reactor!",
  "Is your block dark again? Report power theft. Rewards paid. CONCORD GUARD.",
  "SKY RESIDENCES at Meridian Tower. Your own air. Your own light. Your own lift.",
  "THE PIT. Every hour, on the hour. Bet responsibly. (The Syndicate thanks you.)",
  "NOTHING THAT THINKS. NOTHING IN THE BODY. BURN ONLY WHAT YOU MUST. (The Plain Oath)",
  "SEEN THE KINDLED? Glowing seams. Strange strength. Lights that dim when they pass. Tell the Guard. Mercy is the airlock.",
  "RATION DAY is Thursday. Be grateful. Be orderly. BE COUNTED.",
  "LOST: holo-cat, answers to Pixel. Reward. Hollow Row, Block C-17.",
];
const NEWS = [
  "Council extends emergency power rationing for a 14th cycle.",
  "Three arrested for tapping the grid in the Warrens.",
  "Bright Mile prices up again; Union blames the Council, Council blames the Union.",
  'Pit champion Brakka "not for sale", says his manager, wearing a new coat.',
  "Hydro Decks yield record harvest; ration levels unchanged.",
  'Speaker calls the Unvoted petition "an important conversation for the future".',
  "Lift 4 at Hollow Row fixed after 61 days. Lift 5 now broken.",
  'Reactor Control: "Output is stable." Lights flicker across the Darkward Arm.',
  "Guard spaces a Kindled courier caught drinking from a Bright Mile vending box.",
  "Reactor Control: the beam to the lower decks will be raised for the next Burn. Use light sparingly; remember the Earth.",
  'Earthbound archivists: "The Kindling began with one helpful machine."',
];
const ZLOOT = {
  upper: ["shard", "earthcoin", "lens", "neuraltag", "councilpass", "apple", "filter"],
  market: ["circuit", "filter", "musicchip", "soda", "powercell", "holopet", "shard"],
  res: ["protein", "rationcard", "voteslip", "watertoken", "musicchip", "copper", "tea"],
  garden: ["apple", "seeds", "protein", "filter", "kelpchips"],
  night: ["syndchip", "synthtabs", "dice", "soda", "pitticket", "forgedid", "musicchip"],
  industry: ["copper", "circuit", "powercell", "plate", "uniontoken", "filter"],
  slum: ["copper", "plate", "voteslip", "watertoken", "powercell", "spray", "protein"],
  arena: ["pitticket", "dice", "plate", "synthtabs", "skewer"],
  bay: ["filter", "powercell", "shard", "circuit", "plate"],
  core: ["shard", "earthcoin", "uniontoken", "tea"],
};
const COOKS = {
  "Noodle cook": ["noodles", "soup", "tea"],
  "Skewer seller": ["skewer", "kelpchips", "soda"],
  "Dumpling cook": ["dumplings", "tea"],
  "Soup vendor": ["soup", "tea", "protein"],
  "Kelp fryer": ["kelpchips", "soda", "noodles"],
};
const STALL = {
  upper: ["apple", "tea", "musicchip", "medpatch"],
  market: ["filter", "musicchip", "soda", "synthtabs", "holopet", "medpatch"],
  res: ["protein", "tea", "filter", "medpatch"],
  garden: ["apple", "protein", "kelpchips"],
  night: ["synthtabs", "soda", "dice", "medpatch"],
  industry: ["protein", "filter", "medpatch"],
  slum: ["protein", "watertoken", "spray"],
  arena: ["skewer", "pitticket", "medpatch"],
  bay: ["filter", "soda", "medpatch"],
  core: ["tea", "protein"],
};
function addItem(id, k = 1) {
  S.items = S.items || {};
  S.items[id] = (S.items[id] || 0) + k;
}
function takeItem(id) {
  if (!S.items || !S.items[id]) return false;
  if (--S.items[id] <= 0) delete S.items[id];
  return true;
}
function useItem(id) {
  const c = CI[id];
  if (!c || !takeItem(id)) return;
  if (c.hp) S.hp = Math.min(S.maxHp, S.hp + c.hp + (has("v3") && c.cat === "food" ? 1 : 0));
  if (c.spd) S.tea = Math.max(S.tea || 0, c.spd);
  if (c.cat === "read") {
    toast("<b>Data shard</b><br><small>" + pick(LORE) + "</small>", 6);
    addItem("circuit");
  }
  snd("blip");
}
const itemBuy = (n, id, base, line) => {
  const c = CI[id],
    cost = price(base || c.v, here().fac);
  return {
    t: c.n + " (" + cost + " cr)",
    act: () => {
      if (S.cr < cost) return say(n, "That's " + cost + " credits.", [bye()]);
      S.cr -= cost;
      addItem(id);
      snd("blip");
      say(n, line || pick(["There you go.", "Enjoy.", "Pleasure doing business.", "Come back hungry."]), [bye()]);
    },
  };
};
function sellMenu(n, fence) {
  const L = Object.keys(S.items || {}).filter(id =>
    fence ? CI[id].cat === "contraband" || CI[id].cat === "valuable" : CI[id].cat === "valuable",
  );
  if (!L.length)
    return say(
      n,
      fence
        ? "You've got nothing I want. Come back with something hot."
        : "Nothing worth my time in that pack. Bring me scrap, wire, cells, anything shiny.",
      [bye()],
    );
  return say(
    n,
    fence ? "Show me. Quietly." : "Let's see what you dragged in.",
    L.map(id => {
      const c = CI[id],
        v = Math.round(
          c.v *
            (fence ? (c.cat === "contraband" ? 1 : 0.7) : 1) *
            (has("f2") ? 1.25 : 1) *
            (c.cat === "contraband" && has("f4") ? 1.5 : 1),
        );
      return {
        t: "Sell " + c.n + (S.items[id] > 1 ? " (x" + S.items[id] + ")" : "") + " for " + v + " cr",
        act: () => {
          takeItem(id);
          S.cr += v;
          snd("blip");
          sellMenu(n, fence);
        },
      };
    }).concat([bye("That's all.")]),
  );
}
// the people who sell things in the street
function talkTrade(n) {
  const d = here(),
    k = d.kind;
  if (/scrap dealer/.test(n.name))
    return say(n, "Mags. I buy anything that isn't nailed down, and some things that are.", [
      { t: "Sell scrap and valuables", act: () => sellMenu(n, false) },
      {
        t: "Where do you find this stuff?",
        act: () =>
          say(
            n,
            "Alleys, yards, the back of every block. People drop things, people die, things fall off ships. Look for the glint.",
            [bye()],
          ),
      },
      bye(),
    ]);
  if (COOKS[n.name])
    return say(
      n,
      pick(["Hungry? Sit, sit.", "Hot food! Real-ish!", "Best in the arm, ask anyone."]),
      COOKS[n.name].map(id => itemBuy(n, id)).concat([bye()]),
    );
  if (/^Doctor|clinic doctor/.test(n.name)) {
    const fee = { upper: 60, res: 15, night: 25, slum: 0 }[k] ?? 20;
    return say(
      n,
      {
        upper: "Welcome to Halvard Medical. Your residence pass? ...Fine. Cash, then.",
        res: "Next! Sit down, what is it?",
        night: "No names, no questions, no refunds.",
        slum: "We treat anyone. We have almost nothing to treat them with.",
      }[k] || "Next.",
      [
        {
          t: fee ? "Patch me up (" + fee + " cr)" : "Patch me up (free)",
          act: () => {
            if (S.cr < fee) return say(n, "That's " + fee + " credits.", [bye()]);
            S.cr -= fee;
            S.hp = S.maxHp;
            snd("blip");
            if (!fee) {
              addRep("unvoted", 1);
            }
            say(n, "Done. Try not to come back.", [bye()]);
          },
        },
        itemBuy(n, "medpatch", k === "slum" ? 10 : 15),
        ...(k !== "slum"
          ? [itemBuy(n, "nanostim", k === "upper" ? 45 : k === "night" ? 35 : 40)]
          : [
              {
                t: "Donate 20 cr to the clinic",
                act: () => {
                  if (S.cr < 20) return say(n, "Keep it. You need it more.", [bye()]);
                  S.cr -= 20;
                  addRep("unvoted", 2);
                  addRep("commons", 1);
                  say(n, "That's a week of bandages. Thank you.", [bye()]);
                },
              },
            ]),
        bye(),
      ],
    );
  }
  return null;
}
// things in the street you can use: what you see, and what it does
const PTAPS = {};
function propUse() {
  let best = null,
    bd = 1.6;
  for (const p of PROPS) {
    if (p.gone) continue;
    const U = USES[p.m];
    if (!U) continue;
    const dx = p.x - P.x,
      dy = p.y - P.y,
      d = Math.hypot(dx, dy) - Math.max(p.hx, p.hy) * 0.6;
    if (d < bd && (dx * Math.cos(P.a) + dy * Math.sin(P.a)) / (Math.hypot(dx, dy) || 1) > 0.35) {
      const u = U(p);
      if (u) {
        bd = d;
        best = u;
      }
    }
  }
  return best;
}
const USES = {
  loot: p => ({
    t: "Pick up: something glinting",
    fn: () => {
      const day = Math.floor(S.clock / 1440),
        k = here().kind,
        tab = ZLOOT[k] || ZLOOT.market,
        id = tab[(hsh((p.x * 7) | 0, (p.y * 7) | 0, day) * tab.length) | 0];
      S.picked = S.picked || {};
      S.picked[p.key] = day;
      p.gone = 1;
      addItem(id);
      snd("blip");
      toast("<b>" + CI[id].n + "</b><br><small>" + CI[id].d + "</small>", 3.5);
    },
  }),
  vending: p => ({
    t: "Vending machine",
    fn: () =>
      say(
        { name: "Vending machine", spr: portraitTram },
        "BEEP. SELECT ITEM. NO REFUNDS.",
        ["soda", "kelpchips", "protein", "noodles"]
          .map(id => itemBuy({ name: "Vending machine", spr: portraitTram }, id, null, "CLUNK. ENJOY."))
          .concat([bye("Walk away.")]),
      ),
  }),
  stall: p => ({
    t: "Market stall",
    fn: () => {
      const v = { name: "Stallholder", spr: portraitTram };
      say(
        v,
        "Look, don't touch. Well, touch a bit.",
        (STALL[here().kind] || STALL.market).map(id => itemBuy(v, id)).concat([bye()]),
      );
    },
  }),
  kiosk: p => ({
    t: "News kiosk",
    fn: () => {
      const v = { name: "News kiosk", spr: portraitTram };
      say(v, "CONCORD NEWS: " + pick(NEWS), [
        itemBuy(v, "shard", 9, "A shard of old news. Mostly lies."),
        itemBuy(v, "musicchip", 8),
        bye(),
      ]);
    },
  }),
  console: p => (p.sim ? { t: "Sparring floor · start a drill", fn: simMenu } : null),
  adboard: p => ({ t: "Read the ad", fn: () => toast("<small>" + pick(ADS) + "</small>", 4) }),
  hologram: p => ({
    t: "Watch the hologram",
    fn: () =>
      toast(
        "<small>" +
          pick([
            "THE COUNCIL KEEPS THE LIGHTS ON.",
            "THE MACHINE ATE THE EARTH. DO NOT FEED IT.",
            "THE CONCORD'S HEART FEEDS EVERY SHIP. BE GRATEFUL FOR THE BEAM.",
            "ONE FLEET. ONE CONCORD. FORTY VOICES.",
            "POWER IS A PRIVILEGE. REPORT WASTE.",
            "THE CORE IS SAFE. THE CORE IS SAFE. THE CORE IS SAFE.",
          ]) +
          "</small>",
        3.5,
      ),
  }),
  well: p => ({
    t: "Draw water at the Pump",
    fn: () => {
      const h = Math.floor(S.clock / 60);
      if (S.f.pump === h) return toast("The meter says: ration used. Next litre in an hour.", 3);
      S.f.pump = h;
      S.hp = Math.min(S.maxHp, S.hp + 1);
      snd("blip");
      toast("Cold, metallic, rationed. +1 health.", 3);
    },
  }),
  greattree: p => ({
    t: "Look at the Last Tree",
    fn: () =>
      toast(
        "The only living tree in the fleet. Its leaves move in the vents' breeze. A sign says: PROPERTY OF THE CONCORD COUNCIL. DO NOT TOUCH.",
        5,
      ),
  }),
  colossus: p => ({ t: "Read the plaque", fn: () => toast("TO THE FOUNDERS, WHO CHOSE WHO WOULD BE SAVED.", 4) }),
  pylon: p => {
    const k = here().kind;
    if (!["slum", "night", "res", "industry"].includes(k)) return null;
    return {
      t: "Tap the power line (crime)",
      fn: () => {
        const key = p.x + ":" + p.y,
          h = Math.floor(S.clock / 60);
        if (PTAPS[key] === h) return toast("Drained. The meter is sparking.", 2.5);
        PTAPS[key] = h;
        addItem("powercell");
        snd("blip");
        const seen = NPCS.some(n => /Guard/.test(n.name) && Math.hypot(n.x - P.x, n.y - P.y) < 9);
        if (seen) {
          addRep("guard", -1);
          toast("<b>Charged power cell</b><br><small>A guard saw you do it.</small>", 3.5);
        } else toast("<b>Charged power cell</b><br><small>Nobody saw. The block behind you flickers.</small>", 3.5);
      },
    };
  },
  jobboard: p => ({ t: "Courier job board", fn: () => openJobs() }),
};
// ===== courier work: every station has a job board. Carry a parcel to a door somewhere else in the Concord and get paid =====
const PARCELS = [
  "a sealed medical case",
  "a crate of air filters",
  "a bouquet of real flowers (Council order)",
  "a box of spare lift parts",
  "a cold-sealed meal tray",
  "a stack of union ballots",
  "a wrapped package that ticks softly",
  "a child's birthday present",
  "a data shard, encrypted",
  "a replacement eye lens",
  "a bag of water tokens",
  "a court summons",
];
function jobOffers() {
  getLevel("sun");
  getLevel("dark");
  const day = Math.floor(S.clock / 60 / 4),
    here0 = here();
  const s0 = seed;
  seed = (day * 977 + CUR.id.length * 31 + (here0.id || "").length) | 0;
  const out = [];
  const lvls = ["sun", "dark"];
  for (let k = 0; k < 3; k++) {
    const lv = k === 2 ? (CUR.id === "sun" ? "dark" : "sun") : lvls.includes(CUR.id) ? CUR.id : lvls[k];
    const L = getLevel(lv);
    const B = L.blds.filter(b => b.ent && b.kind !== "edge" && b.zone !== here0.id);
    if (!B.length) continue;
    const b = B[(rnd() * B.length) | 0],
      Z = ZONEDEF[b.zone];
    const far = lv !== CUR.id,
      pay = far ? 35 + ((rnd() * 20) | 0) : 15 + ((rnd() * 12) | 0) + (Z.kind === "slum" ? 8 : 0);
    out.push({
      lvl: lv,
      bid: b.id,
      to: b.name,
      zone: Z.n,
      zid: Z.id,
      pay,
      what: PARCELS[(rnd() * PARCELS.length) | 0],
      x: b.ent.x + 0.5 + b.ent.dx,
      y: b.ent.y + 0.5 + b.ent.dy,
      fa: Math.atan2(-b.ent.dy, -b.ent.dx),
    });
  }
  seed = s0;
  return out;
}
function openJobs() {
  const v = { name: "Courier job board", spr: portraitTram };
  if (S.job)
    return say(
      v,
      "You are carrying " + S.job.what + " for " + S.job.to + " in " + S.job.zone + ". Pay on delivery: " + S.job.pay + " cr.",
      [
        {
          t: "Drop the job (no pay)",
          act: () => {
            S.job = null;
            close();
            toast("Job dropped.", 2);
          },
        },
        bye("Keep going."),
      ],
    );
  const O = jobOffers();
  if (!O.length) return say(v, "NO WORK POSTED. NOTHING TO DELIVER TO: THE ARMS ARE STILL EMPTY DECK.", [bye("Walk away.")]);
  say(
    v,
    "COURIER WORK. PAY ON DELIVERY. NO QUESTIONS ASKED, NO QUESTIONS ANSWERED.",
    O.map(j => ({
      t: j.what + " to " + j.to + ", " + j.zone + " (" + j.pay + " cr)",
      act: () => {
        S.job = j;
        close();
        snd("blip");
        toast(
          "<b>Courier job</b><br><small>Take " + j.what + " to " + j.to + " in " + j.zone + ". It's marked on your map.</small>",
          4,
        );
      },
    })).concat([bye("Not now.")]),
  );
}
function deliverJob() {
  const j = S.job;
  S.job = null;
  S.cr += j.pay;
  S.f.jobs = (S.f.jobs || 0) + 1;
  addRep("commons", S.f.jobs % 3 === 0 ? 1 : 0);
  snd("blip");
  toast(
    "<b>Delivered</b><br><small>" +
      j.what[0].toUpperCase() +
      j.what.slice(1) +
      " to " +
      j.to +
      ". +" +
      j.pay +
      " cr." +
      (S.f.jobs % 5 === 0 ? " Word is getting round: you're reliable." : "") +
      "</small>",
    4,
  );
}
// ===== the Pit: a gladiator bout every hour on the hour, twenty minutes long =====
const GLADS = [
  { n: "Brakka the Wall", s: 9, d: "Brakka is huge and slow and has never been knocked down.", c: 2 },
  { n: "Sister Nine", s: 10, d: "Sister Nine fights in silence. Nobody knows her real name.", c: 12 },
  { n: "Iron Pell", s: 7, d: "Iron Pell is a Foundry welder with fists like hammers.", c: 3 },
  { n: "Quick Ossa", s: 6, d: "Ossa is fast, clever and a little too cocky.", c: 10 },
  { n: "The Butcher of Deck Nine", s: 8, d: "The Butcher used to be a cook. Used to be.", c: 1 },
  { n: "Vey Halcyon", s: 7, d: "Vey fights for the Syndicate and never for free.", c: 5 },
  { n: "Old Gorran", s: 5, d: "Gorran is fifty and still standing, somehow.", c: 14 },
  { n: "Tamsin Red", s: 8, d: "Tamsin Red came out of the Warrens with nothing and wants everything.", c: 2 },
];
function boutGlads(id) {
  const a = (hsh(id, 1, 2) * GLADS.length) | 0;
  let b = (hsh(id, 3, 4) * GLADS.length) | 0;
  if (b === a) b = (a + 3) % GLADS.length;
  return [GLADS[a], GLADS[b]].map(g => ({ ...g, w: g.s >= 9 ? "favourite" : g.s <= 6 ? "long odds" : "even" }));
}
function nextBout() {
  const id = Math.floor(S.clock / 60) + (S.clock % 60 < 20 ? 1 : 1);
  return { id, g: boutGlads(id) };
}
let BOUT = null;
const GLOOK = {};
function gladVox(g) {
  if (!GLOOK[g.n]) {
    const i = GLADS.indexOf(g),
      o = Object.assign({}, citizenLook(i * 3 + 2).look, {
        suit: g.c,
        dark: 0,
        coat: false,
        helmet: i % 2 ? 14 : 15,
        visor: [4, 11, 2, 12][i % 4],
        gun: 1,
        belt: 15,
      });
    GLOOK[g.n] = { idle: voxPerson(o, "idle"), a: voxPerson(o, "a"), b: voxPerson(o, "b"), work: voxPerson(o, "work") };
  }
  return GLOOK[g.n];
}
function startBout(id) {
  const a = CUR.arena,
    G = boutGlads(id),
    old = BOUT && BOUT.id === id ? BOUT : null;
  const ply = G.map((g, i) => {
    const v = gladVox(GLADS.find(x => x.n === g.n));
    return {
      id: "glad" + i,
      ply: 1,
      g,
      name: g.n,
      x: a.cx + (i ? 3 : -3),
      y: a.cy,
      fa: i ? PI : 0,
      vox: v,
      spr: v.idle.por,
      pose: "idle",
      si: 0,
      t: 0,
      attnT: 0,
      barkT: 99,
      phase: 0,
      bub: null,
      att: "busy",
      route: [{ wait: 1e9 }],
      hp: 6,
      cd: 1 + i * 0.5,
      st: "circle",
      lt: 0,
      flash: 0,
      dir: i ? 1 : -1,
    };
  });
  if (old)
    ply.forEach((p, i) => {
      p.hp = old.ply[i].hp;
    });
  BOUT = { id, on: true, ply, over: old ? old.over : null, left: 0 };
  qNote("THE PIT · " + G[0].n.toUpperCase() + " VS " + G[1].n.toUpperCase() + "<br><small>Bout at " + hhmm(id * 60) + "</small>");
}
function simBout(dt) {
  const B = BOUT,
    a = CUR.arena;
  if (B.over) {
    for (const p of B.ply)
      if (p.hp <= 0) {
        p.lean = p.fallL;
        p.oz = 0.12;
        p.pose = "idle";
      } else {
        p.pose = Math.sin(TIME * 6) > 0 ? "work" : "idle";
        p.oz = 0;
        p.lean = null;
      }
    return;
  }
  for (const p of B.ply) {
    const o = B.ply[0] === p ? B.ply[1] : B.ply[0],
      dx = o.x - p.x,
      dy = o.y - p.y,
      d = Math.hypot(dx, dy) || 1;
    p.cd -= dt;
    p.flash -= dt;
    let vx = 0,
      vy = 0,
      sp = 0;
    if (p.st === "lunge") {
      p.lt -= dt;
      vx = dx / d;
      vy = dy / d;
      sp = 3.4;
      if (d < 0.6 && !p.hit) {
        p.hit = 1;
        if (Math.random() < 0.35 + (0.5 * p.g.s) / (p.g.s + o.g.s)) {
          o.hp--;
          o.flash = 0.18;
          o.kx = (dx / d) * 2.2;
          o.ky = (dy / d) * 2.2;
          snd("hit");
          burst(o.x, o.y, 0.55, 6, [12, 4, 2]);
          for (const n of NPCS) if (n.seatZ && Math.random() < 0.08) bark(n, pick(["OOOH!", "YES!", "Again!", "Get up!"]));
        } else {
          sfx("tink");
        }
      }
      if (p.lt <= 0) {
        p.st = "circle";
        p.cd = 0.8 + Math.random() * 1.4;
      }
    } else {
      const want = 1.6;
      vx = (-dy / d) * p.dir + (dx / d) * (d - want) * 1.2;
      vy = (dx / d) * p.dir + (dy / d) * (d - want) * 1.2;
      sp = 1.1;
      if (Math.random() < dt * 0.3) p.dir = -p.dir;
      if (p.cd <= 0 && d < 2.6) {
        p.st = "lunge";
        p.lt = 0.38;
        p.hit = 0;
      }
    }
    if (p.kx) {
      p.x += p.kx * dt;
      p.y += p.ky * dt;
      p.kx *= Math.exp(-6 * dt);
      p.ky *= Math.exp(-6 * dt);
      if (Math.abs(p.kx) + Math.abs(p.ky) < 0.05) p.kx = p.ky = 0;
    }
    const l = Math.hypot(vx, vy);
    if (l > 0) {
      p.x += (vx / l) * sp * dt;
      p.y += (vy / l) * sp * dt;
      p.phase += dt * sp * 7;
      const c = (((p.phase / PI) % 2) + 2) % 2;
      p.pose = ["a", "idle", "b", "idle"][Math.floor(c * 2) & 3];
    }
    const r = Math.hypot(p.x - a.cx, p.y - a.cy);
    if (r > a.r - 0.6) {
      p.x = a.cx + ((p.x - a.cx) / r) * (a.r - 0.6);
      p.y = a.cy + ((p.y - a.cy) / r) * (a.r - 0.6);
    }
    p.fa = Math.atan2(dy, dx);
    p.lean = p.st === "lunge" ? [(dx / d) * 0.25, (dy / d) * 0.25] : null;
    p.oz = 0;
  }
  const down = B.ply.find(p => p.hp <= 0);
  if (down) {
    const w = B.ply.find(p => p !== down);
    down.fallL = [-Math.cos(down.fa) * 1.4, -Math.sin(down.fa) * 1.4];
    endBout(w.g.n, true);
  }
}
function endBout(winner, ko) {
  const B = BOUT;
  if (B.over) return;
  B.over = winner;
  S.bouts = S.bouts || {};
  S.bouts[B.id] = winner;
  snd("boom");
  qNote((ko ? "KNOCKOUT · " : "ON POINTS · ") + winner.toUpperCase() + " WINS");
  for (const n of NPCS)
    if (n.seatZ && Math.random() < 0.4)
      bark(n, pick(["YEEAAAH!", "Rigged!", "My money!", "PAY UP!", winner.split(" ")[0].toUpperCase() + "!"]));
}
// a bout you didn't watch is still fought; the stronger fighter usually wins
function boutResult(id) {
  S.bouts = S.bouts || {};
  if (!S.bouts[id]) {
    const G = boutGlads(id);
    S.bouts[id] = hsh(id, 9, 9) < G[0].s / (G[0].s + G[1].s) ? G[0].n : G[1].n;
  }
  return S.bouts[id];
}
function settleBet() {
  const b = S.bet,
    id = Math.floor(S.clock / 60),
    min = S.clock - id * 60;
  if (!b || b.id > id || (b.id === id && min < 20 && !(BOUT && BOUT.id === id && BOUT.over))) return;
  const w = boutResult(b.id);
  S.bet = null;
  if (w === b.who) {
    S.cr += 40;
    addRep("commons", 1);
    qNote("BET WON · +40 CR<br><small>" + w + " won</small>");
  } else qNote("BET LOST<br><small>" + w + " won</small>");
  snd("blip");
}
// your own fight: out on the sand against arena fighters
let FIGHT = null;
function mkFoe(x, y) {
  return {
    x,
    y,
    hx: x,
    hy: y,
    hp: 100,
    fl: 0,
    rk: 0,
    fdx: 0,
    fdy: 0,
    vx: 0,
    vy: 0,
    cd: 1.2 + Math.random(),
    dead: false,
    flash: 0,
    rect: null,
    st: "fight",
    t: 2 + Math.random() * 2,
    t2: 0,
    tx: x,
    ty: y,
    burst: 0,
    flank: Math.random() < 0.5,
    kvx: 0,
    kvy: 0,
    stag: 0,
    stuck: 0,
    lost: 0,
    ph: 0,
    mv: false,
    saw: true,
  };
}
function arenaFight(k) {
  if (BOUT && BOUT.on && !BOUT.over) return toast("Wait for this bout to finish.", 2.5);
  const a = CUR.arena;
  if (!S.armed) toggleGun();
  FIGHT = { k, prize: [0, 50, 120, 250][k] };
  P.x = a.cx;
  P.y = a.cy + 6;
  P.a = P.ta = -PI / 2;
  ENEMIES = [];
  for (let i = 0; i < k; i++) {
    const t = -PI / 2 + (i - (k - 1) / 2) * 0.7;
    ENEMIES.push(mkFoe(a.cx + Math.cos(t) * 6, a.cy + Math.sin(t) * 6));
  }
  BOLTS = [];
  HOSTILE = true;
  qNote(
    "ON THE SAND · " + k + " FIGHTER" + (k > 1 ? "S" : "") + "<br><small>Last one standing wins " + FIGHT.prize + " cr</small>",
  );
  snd("boom");
  for (const n of NPCS) if (n.seatZ && Math.random() < 0.4) bark(n, pick(["Fresh meat!", "Who's that?", "Kill 'em!", "Go on!"]));
}
function arenaTick() {
  if (!FIGHT) return;
  if (ENEMIES.length && ENEMIES.every(e => e.dead)) {
    S.cr += FIGHT.prize;
    addRep("commons", 1);
    qNote("VICTORY · +" + FIGHT.prize + " CR<br><small>The crowd is on its feet.</small>");
    snd("blip");
    for (const n of NPCS) if (n.seatZ && Math.random() < 0.5) bark(n, pick(["CHAMPION!", "YEAAH!", "Again! Again!"]));
    FIGHT = null;
    HOSTILE = false;
    setTimeout(() => {
      if (!FIGHT) ENEMIES = [];
    }, 4000);
  }
}
// what happens when you go down: in the Pit you're dragged off the sand; anywhere else you wake up aboard your skiff
function playerDown() {
  if (simDown()) return true;
  if (cyTwin()) return false;
  if (CUR && CUR.onDown) {
    S.hp = S.maxHp;
    BOLTS = [];
    CUR.onDown();
    return true;
  }
  S.hp = S.maxHp;
  BOLTS = [];
  HOSTILE = false;
  ENEMIES = [];
  if (FIGHT && CUR.arena) {
    FIGHT = null;
    const a = CUR.arena;
    goWalk(a.cx, a.cy - 11, PI / 2);
    toast("You go down. The marshals drag you off the sand. The crowd boos.", 4);
    return true;
  }
  FIGHT = null;
  goShip(true, 6.3, 20.4, -PI / 2);
  toast("You black out... and wake up in your bunk aboard the skiff.", 4);
  return true;
}
// interacting with the city: doors into buildings, lifts, your skiff
function cityInteract(t, tx, ty) {
  if (CUR.kind === "inside") {
    {
      const u = propUse();
      if (u) {
        setPrompt(u.t, u.fn);
        return true;
      }
    }
    if (t === "L") {
      setPrompt("Call the lift", openLift);
      return true;
    }
    if (t === "E") {
      setPrompt("Go out to the street", leaveBuilding);
      return true;
    }
    if (t === "W") {
      setPrompt("Look out of the window", () =>
        toast(
          CUR.floor > 0
            ? "Floor " +
                CUR.floor +
                ". Across the street, tower after tower of lit windows, all the way up to the ceiling lights."
            : "The street, busy as ever.",
          3.5,
        ),
      );
      return true;
    }
    return false;
  }
  {
    const u = propUse();
    if (u) {
      setPrompt(u.t, u.fn);
      return true;
    }
  }
  if (CUR.blds && t === "E") {
    const bi = CUR.bix[ty * MW + tx],
      B = CUR.blds[bi];
    if (B) {
      if (S.job && S.job.lvl === CUR.id && S.job.bid === bi) {
        setPrompt("Deliver " + S.job.what + " to " + B.name, deliverJob);
        return true;
      }
      setPrompt("Enter " + B.name, () => enterBuilding(B));
      return true;
    }
  }
  if (CUR.id === "bay") {
    const s = CUR.skiff;
    if (Math.hypot(P.x - s.x, P.y - s.y) < 3.4) {
      setPrompt("Board your skiff", () => {
        goShip(true, 8.5, 22.3, -PI / 2);
        snd("door");
      });
      return true;
    }
    if (t === "M") {
      setPrompt("Look out of the bay", () =>
        toast("Past the force field: thousands of ships waiting their turn to dock, and the whole fleet beyond them.", 3.5),
      );
      return true;
    }
  }
  return false;
}
let CROWDKEY = "",
  REPSEEN = null,
  REPT = 0,
  STREETT = 3,
  GONE = false;
function lifeTick(dt) {
  if (S.clock == null) S.clock = 480;
  if (!DLG && !INVO && !MAPO && MODE !== "end") S.clock += dt;
  DARK =
    (CUR && CUR.outdoor && MODE === "walk" ? nightAmt() * (CUR.kind === "arm" ? 1.05 : 0.6) - 0.18 : 0) -
    (cyOn("lowlight") ? 0.3 : 0) -
    BRIGHT;
  if (MODE === "walk" && CUR.tick) CUR.tick(dt);
  skillTick(dt);
  cyTick(dt);
  // the bout: fought in front of you when you're in the arm with the Pit, otherwise decided off-screen
  const id = Math.floor(S.clock / 60),
    min = S.clock - id * 60,
    live = min < 20,
    there = MODE === "walk" && !!CUR.arena;
  if (BOUT && (BOUT.id !== id || !live)) {
    if (!BOUT.over) boutResult(BOUT.id);
    BOUT = null;
  }
  if (live && there && !FIGHT && (!BOUT || !BOUT.on) && !(S.bouts && S.bouts[id] && !BOUT)) startBout(id);
  if (BOUT && BOUT.on && !there) {
    BOUT.on = false;
    if (!BOUT.over) BOUT = null;
  }
  if (BOUT && BOUT.on && !DLG && !INVO) {
    simBout(dt);
    if (min > 19.5 && !BOUT.over) {
      const [p, q] = BOUT.ply;
      endBout((p.hp >= q.hp ? p : q).g.n, false);
    }
  }
  settleBet();
  arenaTick();
  if ((MODE === "walk" && CUR.all !== undefined) || (MODE === "walk" && CUR.NPCS)) {
    const key = CUR.id + "|" + Math.floor(S.clock / 15) + "|" + !!(BOUT && BOUT.on);
    if (key !== CROWDKEY) {
      CROWDKEY = key;
      refreshCrowd();
    }
  }
  if (NPCS.some(n => n.gone)) {
    NPCS = NPCS.filter(n => !n.gone);
    CUR.NPCS = NPCS;
  }
  // street chatter from whoever's passing
  if (MODE === "walk" && (STREETT -= dt) <= 0) {
    STREETT = 2.5 + Math.random() * 3;
    const near = NPCS.filter(n => n.cit && !n.bub && !n.sleep && !n.seatZ && Math.hypot(n.x - P.x, n.y - P.y) < 5);
    if (near.length && CUR.kind !== "inside" && CUR.kind !== "skiff") {
      const n = pick(near),
        z = here(),
        r = z.fac ? rep(z.fac) : 0;
      bark(
        n,
        r <= -3 && Math.random() < 0.5
          ? pick(["That's the one.", "Don't trust that drifter.", "Keep walking."])
          : r >= 3 && Math.random() < 0.4
            ? pick(["Hey, " + S.name.split(" ")[0] + "!", "Good to see you!"])
            : pick(STREET[z.kind] || ["Hm."]),
      );
    }
  }
  // tell the player when a faction's opinion of them changes
  if ((REPT -= dt) <= 0) {
    REPT = 0.5;
    const now = {};
    for (const k in FACTIONS) now[k] = rep(k);
    if (REPSEEN) {
      const ch = Object.keys(now).filter(k => now[k] !== REPSEEN[k]);
      if (ch.length && MODE !== "title")
        toast(
          "<b>Reputation</b><br>" +
            ch
              .map(k => FACTIONS[k].n + " " + (now[k] > REPSEEN[k] ? "+" : "") + (now[k] - REPSEEN[k]) + " · " + repWord(now[k]))
              .join("<br>"),
          3.5,
        );
    }
    REPSEEN = now;
  }
}
function skillTick(dt) {
  if (MODE === "title" || MODE === "create" || !S) return;
  if (has("v4") && S.hp > 0 && S.hp < Math.ceil(S.maxHp / 2)) {
    S.f.swT = (S.f.swT || 0) + dt;
    if (S.f.swT > 30) {
      S.f.swT = 0;
      S.hp++;
      toast("Second wind. +1 health.", 2);
    }
  }
  const day = Math.floor((S.clock - 360) / 1440);
  if (S.f.lastDay == null) S.f.lastDay = day;
  if (day > S.f.lastDay) {
    S.f.lastDay = day;
    S.f.dayPts = (S.f.dayPts || 0) + 1;
    toast("<b>A new day: +1 skill point</b><br><small>Spend it in your journal: J, then the SKILLS page.</small>", 4);
  }
}
const hhmm = m => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(Math.floor(m) % 60).padStart(2, "0");
function lifeHud() {
  let h =
    "<br>" +
    clockStr() +
    (isNight() ? " · NIGHT" : " · DAY") +
    (burnOn() ? ' · <span style="color:#ef7d57">THE BURN</span>' : "");
  if (CUR.arena) {
    const id = Math.floor(S.clock / 60),
      min = Math.floor(S.clock - id * 60);
    h += FIGHT
      ? "<br>ON THE SAND · " + ENEMIES.filter(e => !e.dead).length + " LEFT"
      : BOUT && BOUT.on
        ? "<br>" +
          BOUT.ply.map(p => p.g.n.split(" ")[0].toUpperCase() + " " + "♥".repeat(Math.max(0, p.hp))).join(" VS ") +
          " · " +
          min +
          "'"
        : "<br>NEXT BOUT " + hhmm((id + 1) * 60);
  }
  if (S.bet) h += "<br>BET: " + S.bet.who.toUpperCase();
  return h;
}
const pick = a => a[(Math.random() * a.length) | 0];
function bark(n, t) {
  n.bub = { t, life: 3.2 };
  n.barkT = 8 + Math.random() * 8;
}
function updNpcs(dt) {
  const preg = region(P.x | 0, P.y | 0);
  for (const n of NPCS) {
    if (n.ply) continue;
    if (n.sleep) {
      n.pose = "idle";
      n.oz = 0.22;
      n.lean = n.sleep;
      continue;
    }
    n.barkT -= dt;
    n.attnT -= dt;
    if (n.bub && (n.bub.life -= dt) <= 0) n.bub = null;
    const st = n.route[n.si],
      d = Math.hypot(P.x - n.x, P.y - n.y);
    let walking = false,
      faceTo = null;
    if (st.to) {
      const dx = st.to[0] - n.x,
        dy = st.to[1] - n.y,
        dd = Math.hypot(dx, dy);
      if (dd < 0.05) {
        n.si = (n.si + 1) % n.route.length;
        n.t = 0;
      } else {
        const k = Math.min(dd, n.sp * dt),
          nx = n.x + (dx / dd) * k,
          ny = n.y + (dy / dd) * k;
        if (Math.hypot(nx - P.x, ny - P.y) < 0.5 || n.attnT > 0) {
          n.blk = (n.blk || 0) + dt;
          faceTo = Math.atan2(P.y - n.y, P.x - n.x);
          if (n.blk > 0.5 && n.barkT <= 0 && n.excuse) bark(n, pick(n.excuse));
        } else {
          n.x = nx;
          n.y = ny;
          n.blk = 0;
          walking = true;
          faceTo = Math.atan2(dy, dx);
        }
      }
    } else {
      if (st.gone) n.gone = 1;
      n.t += dt;
      if (n.t >= st.wait) {
        n.si = (n.si + 1) % n.route.length;
        n.t = 0;
      }
      faceTo = typeof st.face === "string" ? (o => Math.atan2(o.y - n.y, o.x - n.x))(NPC(st.face)) : st.face;
      if (st.say && n.barkT <= 0 && d < 4.5 && Math.random() < dt * 0.5) bark(n, pick(st.say));
    }
    // attention: depends on who they are, how close you are, and who else is in the room
    let look = n.attnT > 0;
    if (S.armed && d < (n.att === "curious" ? 6 : 2.8) && !walking) {
      look = true;
      if (n.barkT <= 0 && Math.random() < dt * 2)
        bark(
          n,
          pick(
            n.id === "ines"
              ? ["Holster that weapon, drifter.", "Weapons away in the chamber. Now."]
              : n.id === "mirela"
                ? ["Not near the stock, please!"]
                : ["Hey, put that away!", "Is that thing loaded?", "Easy with that."],
          ),
        );
    }
    if (!look && !walking && n.att !== "busy") {
      const here = region(n.x | 0, n.y | 0) === preg,
        alone = here && n.att === "near" && d < 4 && !NPCS.some(o => o !== n && region(o.x | 0, o.y | 0) === preg);
      if (n.att === "near") look = d < 1.4 || (alone && d < 4);
      else if (n.att === "shop") look = d < 2.8;
      else if (n.att === "curious") look = here && d < 3.5;
    }
    if (look) {
      faceTo = Math.atan2(P.y - n.y, P.x - n.x);
      if (!n.looking && n.greet && n.barkT <= 0) bark(n, pick(n.greet));
    }
    n.looking = look;
    if (faceTo !== null) {
      const df = ((faceTo - n.fa + PI * 3) % (PI * 2)) - PI;
      n.fa += clamp(df, -4 * dt, 4 * dt);
    }
    if (walking) n.phase += dt * n.sp * 7;
    if (walking) {
      const c = (((n.phase / Math.PI) % 2) + 2) % 2,
        f = Math.floor(c * 2) & 3;
      n.pose = ["a", "idle", "b", "idle"][f];
      n.oz = 0.02 * Math.sin((c - 0.25) * Math.PI) ** 2;
      n.lean = [Math.cos(n.fa) * 0.05, Math.sin(n.fa) * 0.05];
    } else {
      n.pose = st.pose === "work" && !look ? "work" : "idle";
      n.oz = n.seatZ || 0;
      n.lean = null;
    }
  }
}
function placeBubble() {
  let best = null;
  for (const n of NPCS) if (n.bub && n.rect && n.rect.tY < 6 && (!best || n.rect.tY < best.rect.tY)) best = n;
  const el = $("bark");
  if (!best || MODE !== "walk") {
    el.style.display = "none";
    return;
  }
  const r = CVR;
  el.style.display = "block";
  el.textContent = best.bub.t;
  el.style.left = r.left + clamp(best.rect.scx, 40, W - 40) * SCALE + "px";
  el.style.top = r.top + Math.max(30, best.rect.top - 4) * SCALE + "px";
}
// the Unvoted wear pale, scuffed vacuum gear with red bands and a glowing red visor, so they read against dark decks
const EO = { skin: 15, suit: 13, dark: 14, acc: 2, belt: 15, helmet: 13, visor: 18, gun: 1, pack: 14 },
  EV = personSet(EO);
const ASH = { id: "ash", name: "Ash, Unvoted cell", spr: EV.idle.por };
let ENEMIES = [],
  BOLTS = [],
  LOOT = [],
  DECALS = [],
  WPARTS = [],
  GW = null,
  MUZ = 0,
  rDown = false,
  touchAds = false,
  HOSTILE = false,
  warnT = 0,
  warned = false;
function resetEnemies() {
  ENEMIES = [
    [6.5, 9.5],
    [10.5, 12.5],
    [14.5, 10.5],
    [3.5, 14.5],
    [8.5, 7.5],
  ].map(([x, y]) => ({
    x,
    y,
    hx: x,
    hy: y,
    hp: 100,
    fl: 0,
    rk: 0,
    fdx: 0,
    fdy: 0,
    vx: 0,
    vy: 0,
    cd: 0.5 + Math.random(),
    dead: false,
    flash: 0,
    rect: null,
    st: "fight",
    t: 2 + Math.random() * 2,
    t2: 0,
    tx: x,
    ty: y,
    burst: 0,
    flank: Math.random() < 0.5,
    kvx: 0,
    kvy: 0,
    stag: 0,
    stuck: 0,
    lost: 0,
    ph: 0,
    mv: false,
  }));
  BOLTS = [];
  LOOT = [];
  DECALS = [];
  HOSTILE = false;
  warnT = 0;
}
