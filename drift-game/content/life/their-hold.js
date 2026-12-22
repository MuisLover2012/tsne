// ===== the people in the raiders' ship: who is there, what they do, and what you can say to them =====
// (the level: content/levels/their-ship.js; what your choices do: js/18zb-hold.js; how it comes apart: js/18zg-breaking.js)
// The ones who matter: Oru, whose ship it is, by the last warm lamp in the south transept with Ode and Tam, the package on a case; Nesh, who looks after
// the man in the sick bay; Wen in the lobby by the hangar; Kesh, who sees you come in. The guards (Dov and Ila at the sick bay, Harl and Sot at the
// great door, Rill and Pask who walk the hall) are the level's `people`; their talks are here too. Everyone else is running, carrying and helping.
// What is in the box is only told, not proven: Oru says a mind that could make a fire without fuel, the man says cargo.
(() => {
  const L = o => 'look "' + JSON.stringify({ belt: 14, ...o }).replace(/"/g, "'") + '"',
    WHO = {
      oru: L({ suit: 15, dark: 0, acc: 2, coat: true, skin: 12, hair: 7, style: "short", brow: "heavy", collar: "high" }),
      ode: L({ suit: 14, dark: 15, skin: 3, hair: 7, style: "short", coat: true }),
      tam: L({ suit: 7, dark: 14, skin: 13, hair: 15, style: "short" }),
      wen: L({ suit: 15, dark: 14, skin: 12, hair: 0, style: "short", strap: 9 }),
      nesh: L({ suit: 12, dark: 14, skin: 4, hair: 0, style: "bun", acc: 7 }),
      kesh: L({ suit: 3, dark: 15, skin: 3, hair: 13, style: "short", coat: true }),
      a: L({ suit: 13, dark: 15, skin: 13, hair: 0, style: "short", acc: 3 }),
      b: L({ suit: 7, dark: 14, skin: 4, hair: 15, style: "bun", acc: 9 }),
      c: L({ suit: 2, dark: 15, skin: 12, hair: 7, style: "short", acc: 14 }),
      d: L({ suit: 14, dark: 0, skin: 3, hair: 0, style: "short", acc: 4 }),
    },
    cast = (id, who, at, more = "") => `cast ${id} = ${WHO[who]} at ${at} ${more}`;

  // ---- by the last lamp ----
  addLifeScene(`
scene last-lamp "The last lamp"
${cast("oru", "oru", "35.35 36.2 face N", 'name "Oru" voice low chat hold-oru')}
${cast("ode", "ode", "33 36.35 face E pose sit", 'name "Ode" voice oldwoman chat hold-ode')}
${cast("tam", "tam", "33.55 34.7 face SE", 'name "Tam" voice high chat hold-tam')}
cast box = item package at 36.6 37.2 0.19
0     oru feel tense .4
      ode feel tired .5
      tam feel afraid .5
0.5   gate take-box
0.51  box hide
0.6   oru look at you over .4
0.7   tam react startle
0.8   ode look at you over .5
1.2   tam walk to 33.35 35.3 over .8 face E
2.6   oru feel sad .5 over 1
3     oru look ahead over .8
3.4   ode look ahead over .8
4     wait .1
`);

  // ---- the sick bay ----
  const bay = `
${cast("nesh", "nesh", "59.16 3.32 face NE", 'name "Nesh" voice woman chat sick-nesh')}
cast man = ${AMBUSH_MAN} at 59.485 2.965 face SW pose sit name "Stranger" voice muffled chat sick-man`;
  addLifeScene(`
scene sick-bay "The one in the cloak"
${bay}
0     man feel hurt .4
      nesh feel tired .4
0.2   nesh look at man over .4
3     nesh react nod
5     man glance at you for 1.4
8     nesh look free over .5
9     nesh glance at 60.5 2.2 .6 for 1.2
11    nesh look at man over .4
14    wait .1
`);
  addLifeScene(`
scene sick-up "On his feet"
${bay}
0     man feel hurt .4
      nesh feel tired .4
0.1   nesh walk to 58.5 3.1 over .9 face E
0.8   man walk to 59.28 3.17 over .8 face SW
0.95  man pose idle over .9
2.1   man hide
2.11  wait .01
`);

  // ---- who sees you come in: what you overhear tells you where to look ----
  addLifeScene(`
scene entry "In from the deck"
${cast("kesh", "kesh", "4.3 21.4 face E", 'name "Kesh" voice oldwoman chat entry-kesh')}
${cast("b", "b", "4.75 20.75 face S", 'name "A woman with a bundle" voice woman')}
cast roll = item bundle at 4.75 20.6 0
0     kesh feel tired .4
      b feel tense .5
      b hold roll chest
${talkLines(
  1.6,
  [
    ["b", "Is it true? They left the masked one alive?"],
    ["kesh", "In the sick bay. Up here, all the way along the north side. Two on the door."],
    ["b", "And what he carried?"],
    ["kesh", "Oru sits by it. Down at the last lamp, on the south side. Won't let anyone touch it."],
  ],
  0.4,
).replace(/\n[^\n]*wait 0.1$/, "")}
19.4  b react nod
19.8  b walk to 4.4 16.2, 4.4 10.4, 9 9.4, 17 9.6 speed 1.5
30    b hide
      roll hide
30.1  wait .1
`);

  // ---- the lobby ----
  addLifeScene(`
scene lobby "Counting heads"
${cast("wen", "wen", "78.3 26.2 face NW", 'name "Wen" voice woman chat lobby-wen')}
0     wen feel tense .5
2     wen react lookaround
6     wen look at 80 23.5 .8 over .5
9     wen look free over .5
12    wait .1
`);

  // ---- everyone else ----
  addLifeScene(`
scene run-floor "Carrying"
${cast("a", "a", "20.6 25.6 face W", 'name "Someone running"')}
${cast("b", "c", "23.4 28.6 face E", 'name "Someone running"')}
cast roll = item bundle at 20.4 25.6 0
0     a feel tense .6
      b feel afraid .5
0.2   a pose crouch over .5
0.8   a take roll chest over 1.1
2     a pose idle over .6
2.8   a run to 23 29.4, 30 30.6, 44.8 29.4 speed 1.9
3     b walk to 24.6 27.4 over 1.2 face W
6     say b "Not that one! The blankets! Take the blankets!" for 2.6
9     b run to 27.6 30.4, 43.6 28.9 speed 2.1
16.4  a put roll at 45.02 29.5 0 over 1.2
18    a walk to 44.6 28.2 over 1.4 face W
20    say a "That's everything. That's all of it." for 2
23    a run to 34 30.8, 22.4 28.8, 20.6 25.6 speed 2.2
23.6  b run to 32 30.4, 23.4 28.6 speed 2
37.5  roll hide
38    a walk to 20.6 25.6 over .4 face W
38.4  b walk to 23.4 28.6 over .3 face E
39    wait .1
`);
  addLifeScene(`
scene hand-up "A hand up"
${cast("a", "d", "52.4 23.6 face E", 'name "Someone helping" voice low')}
${cast("b", "b", "52.75 23.6 face W pose crouch", 'name "Someone who fell" voice woman')}
0     a feel tense .4
      b feel hurt .5
0.5   say a "Up you come. Anything broken?" for 2
2.4   a lean in .5 over .5
2.8   a touch R b.handL over .6
3     say b "Only the cups." for 1.3
4.2   b pose idle over 1
5.4   a release R over .4
      a lean straight over .5
6     b react nod
7     b walk to 56 22.4, 60 20.4 speed 1
8     a look at b over .4
14    b walk to 56 22.4, 52.75 23.6 speed 1 face W
22    b pose crouch over .8
23    wait .1
`);
  addLifeScene(`
scene rope "Two at a rope"
${cast("a", "a", "45.4 38.3 face W", 'name "A man with a crate" voice low')}
${cast("b", "b", "44.7 38.3 face E", 'name "A woman with a list" voice woman')}
0     a feel tired .4
      b feel tense .4
${talkLines(
  1,
  [
    ["b", "How many have you got on this side?"],
    ["a", "Eleven. Twelve with the little one."],
    ["b", "Then who's the thirteenth on my list?"],
    ["a", "My mother. She says she isn't leaving."],
  ],
  5,
)}
`);
  addLifeScene(`
scene deep "Down by the great door"
${cast("a", "d", "66.4 25.2 face W", 'name "Someone with a lamp" voice low')}
${cast("b", "c", "60.4 22.6 face E", 'name "Someone running" voice high')}
cast roll = item bundle at 60.4 22.6 0
0     a feel tense .5
      b hold roll chest
0.4   say a "This way! Keep off the bridge!" for 2
1     a pose wave over .4
3     a pose idle over .5
2     b run to 65.4 23.8, 69.4 21.6 speed 2
8     b walk to 70 20.4 over 1.4 face N
12    b run to 66 23.2, 60.4 22.6 speed 1.6
20    b walk to 60.4 22.6 over .3 face E
22    wait .1
`);
  addLifeScene(`
scene high-run "Along the north gallery"
${cast("a", "a", "33 9.6 face E", 'name "Someone running" voice low')}
${cast("b", "b", "32.2 10 face E", 'name "Someone running" voice woman')}
cast roll = item bundle at 33 9.6 0
0     a hold roll chest
      a feel tense .5
      b feel afraid .5
0.2   a run to 50.4 9.8 speed 2
0.6   b run to 49.4 10.2 speed 2
2     say b "Which way did the children go?" for 2
4.4   say a "Down! Everyone's going down!" for 1.8
11    b walk to 50.2 10.6 over 1.2 face E
14    a run to 33 9.6 speed 1.9
14.4  b run to 32.2 10 speed 1.9
25    a walk to 33 9.6 over .3 face E
      b walk to 32.2 10 over .3 face E
26    wait .1
`);
  const crowd = { loop: true, always: true, see: 36 };
  addLife("their-ship", [
    { scene: "last-lamp", always: true },
    { scene: "sick-bay", always: true, loop: true },
    { scene: "sick-up", event: "sick-up", held: true },
    { scene: "entry", near: [3.7, 24.5, 5], ear: 14 },
    { scene: "lobby", always: true, loop: true },
    { scene: "run-floor", ...crowd },
    { scene: "hand-up", ...crowd },
    { scene: "rope", ...crowd },
    { scene: "deep", ...crowd },
    { scene: "high-run", ...crowd },
  ]);

  // ---- what they say ----
  const did = k => AMBU.deeds[k],
    shot = () => did("shot") || 0,
    COUNT = ["Nobody", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Too many"],
    count = () => COUNT[Math.min(shot(), COUNT.length - 1)],
    away = ["(Leave it.)", null];

  addChat("entry-kesh", () => ({
    text:
      shot() > 2
        ? "I heard the deck go quiet. That was you, wasn't it? Don't answer."
        : "You're not one of ours. Ours don't stop to look at it.",
    opts: [
      [
        "What is this place?",
        "It was a ship once. Two thousand years ago somebody was proud of it. Now it's where we keep the ones we love. Forty-one of us, and one good lamp.",
      ],
      [
        "I'm looking for a man in a cloak.",
        "Sick bay. North side, up here, past where the bridge comes over. Dov won't let you by. Or there's the pump closet, next door. I never said that.",
        () => void (ARK.know.man = true),
      ],
      [
        "Where's the thing he carried?",
        "With Oru. All the way down, then south. Follow the only warm light. Talk first. Oru likes to be talked to.",
        () => void (ARK.know.box = true),
      ],
      [
        "How does anyone get off this ship?",
        "They don't. There's a launch behind the great door at the far end. One. For forty-one.",
        () => void (ARK.know.way = true),
      ],
      ["(Say nothing.)", null],
    ],
  }));

  // what Oru says first: what you did on the way here
  const met = () => {
    const n = shot(),
      came =
        n === 0
          ? "You walked past my whole crew, and nobody is dead. So you can listen."
          : n < 6
            ? count() + ". I counted them on the speaker. You could have kept going, and you stopped."
            : count() + ". I counted them on the speaker, one by one. I knew all their names.";
    return (
      came +
      " I'm Oru. This is my ship." +
      (did("pilot") ? " And there's a Concord pilot breathing in our sick bay. They say you held the frame." : "") +
      (did("sick") === "force" ? " And two of mine lie outside that same sick bay." : "")
    );
  };
  const give = (how, more) => () => {
      ARK.mine = true;
      ambDid("oru", how);
      Object.assign(ARK, more);
    },
    say = (text, act) => () => (act(), text);
  const boxAsk = () => {
    const with_ = AMBU.got.man,
      T = holdTrust(),
      opts = [];
    if (T >= 2)
      opts.push([
        "You know what I did out there. Trust me with it.",
        "",
        say(
          did("pilot")
            ? "You held a stranger's ship off a stranger. I've done less for my own. Take it. If it wakes up, tell it we were kind."
            : "Seven of mine, and you let every one of them live. All right. Take it, before I count the lamps again.",
          give("trust"),
        ),
      ]);
    opts.push([
      with_ ? "He stays with you. The box goes with me." : "Keep the man. I only want the box.",
      "",
      say(
        with_
          ? "...He'll eat what we eat. He knows what it does, and that's worth something. Take it. And don't look at him like that. You're the one who said it."
          : "He knows what it does. That's worth nearly as much. Done. But he's ours now, runner. Don't go up there and change your mind.",
        give("deal", { traded: true, know: { ...ARK.know } }),
      ),
    ]);
    if (T > -3)
      opts.push([
        "I'll bring the launch back. For the children.",
        "",
        say(
          shot() > 0
            ? "I shouldn't believe you. There's nobody else here to believe. Take the box, and take the launch. And come back."
            : "People say things like that when the floor shakes. ...Tam is nine. Say it to me again when you're standing in that hatch. Take it.",
          () => (give("deal")(), ambDid("promise")),
        ),
      ]);
    opts.push(
      holdCheck(
        "nrv",
        "The Concord has your heading. If it's here when they come, they burn all of this for it.",
        say("...You're not lying. I wish you were. Take it, then. Take it far away from them.", give("trust")),
        "They'd have burned us years ago if we were worth the fuel. No.",
        [["Then I'll think of something else.", null], ["What would you take for it?", "Something that's worth forty-one people. Do you have that?"]], // prettier-ignore
      ),
      holdCheck(
        "body",
        "I'm walking over there and picking it up. Don't stand up.",
        say("(Nobody stands up.) ...Look at them while you do it. All of them.", () => (give("force")(), ambDid("shame"))),
        "I've been cold for eleven years. You don't frighten me. Sit down.",
        [["(Look at the box.)", "It's right there. I can't stop you with my hands. But everyone in here will see you do it."], ["All right.", null]], // prettier-ignore
      ),
      ["Not yet.", null],
    );
    return {
      text: "That's what you came for. I'm not going to fight you for it. I'm going to ask you why it should be you.",
      opts,
    };
  };
  addChat("hold-oru", () =>
    ARK.gone || ARK.mine
      ? {
          text:
            did("oru") === "force"
              ? "You have it. What else do you want from us?"
              : did("promise")
                ? "The great door's at the far end. Tell Harl I said so. And runner? We'll leave the lamp on."
                : "Go. The great door at the far end. Tell Harl I said so.",
          opts: [
            did("oru") !== "force" && ["Come with us.", "And who tells the others why there wasn't room? No. Go on."],
            ["What happens to all of you?", "What always happens. We carry what we can to the next cold room. We're good at it."],
            ["(Go.)", null],
          ].filter(Boolean),
        }
      : {
          text: met(),
          opts: [
            [
              "Who are these people?",
              "The ones who don't fight. Forty-one, with the ones asleep below. The last vote moved our heat to bigger ships. We don't get a vote.",
            ],
            [
              AMBU.gave ? "I cut my drive. You shot anyway." : "You left me to die.",
              AMBU.gave
                ? "You did, and we did. I heard it from up here. I told them one shot, and I'd be ashamed of it. I am."
                : "Yes. I'd do it again, and I'd be ashamed again. He paid you a thousand, didn't he? Did he say what for?",
            ],
            [
              "What's in the box?",
              "A mind. A made one. Every law in the fleet says it can't exist. They tell me it can build a fire that needs no fuel. If that's true, nobody has to go dark again. If it's a lie, I've buried friends for a box.",
            ],
            [
              "Where's the man who carried it?",
              "Upstairs, in the sick bay, getting his arm tied by the only one of us who knows how. North gallery. Ask Dov nicely.",
              () => void (ARK.know.man = true),
            ],
            ["I need the box.", "", boxAsk],
            ["(Go.)", null],
          ],
        },
  );
  addChat("hold-ode", () => ({
    text: ARK.gone ? "It was warm, that box. I had my feet by it." : "Mind the lamp, dear. It's the last one.",
    opts: [
      ["How long have you been cold?", "Since before Tam could walk. You stop shaking after a while. That's when you worry."],
      ["You should all get out of here.", "Out where, dear? This is the good part of the ship."],
      ["(Say nothing.)", null],
    ],
  }));
  addChat("hold-tam", () => ({
    text: did("promise")
      ? "Oru says you're coming back. Are you?"
      : "Is it true the big ships have lamps in rooms with nobody in them?",
    opts: did("promise")
      ? [
          ["Yes.", "Then I'll count. I can count to a really big number."],
          ["I'll try.", "That's what people say."],
        ]
      : [
          ["Yes.", "...Oh. I thought Oru made that up."],
          ["I've never seen one.", "Then why does everyone say it?"],
          ["(Go.)", null],
        ],
  }));

  // ---- the sick bay ----
  addChat("sick-nesh", () => {
    const quiet = !ARK.leave && holdCalm("dov");
    return {
      text: ARK.up
        ? "His arm wants two weeks. Give it two days, at least."
        : HOSTILE || PEOPLE.some(p => ["dov", "ila"].includes(p.id) && p.dead)
          ? "Put it away. Whatever you're holding, put it away. I've got enough to sew."
          : quiet
            ? "You didn't come through the door. ...I'm tying this off. Shout, and it gets worse for all three of us."
            : "Dov let you by? Then hold this lamp. No? Then stand out of the light.",
      opts: [
        !ARK.up && ["(To the man under the lamp.) Get up. We're leaving.", null, () => void holdManUp()],
        ["How is he?", "Arm's out, two ribs. He hasn't made a sound. That worries me more than the ribs."],
        did("pilot") && [
          "The pilot. Did they live?",
          "Asleep in the next room. They asked who pulled them out. I said some runner. Was that you? ...Take what you need off that shelf.",
        ],
        ["Why help him? He's no friend of yours.", "He bleeds. I sew. It's a small ship, runner. You keep it simple."],
        quiet &&
          !ARK.duct && [
            "Is there another way out of here?",
            "Behind you. The low cover. It goes to the pump closet. We don't talk about it, because of the children.",
          ],
        ["Is there anything for the pain?", "Medicine shelf, in the corner. Leave one. Please leave one."],
        away,
      ].filter(Boolean),
    };
  });
  addChat("sick-man", () => ({
    text: "Runner. I told them you were dead. You were very good at it.",
    opts: [
      ["Get up. We're leaving.", null, () => void holdManUp()],
      ["What did I carry?", "Cargo. Yours was to fly, not to ask. That was the best part of you."],
      [
        "They say it's a mind.",
        "They're cold, and they need it to be something. The Concord needs it to be nothing. Think about who pays more.",
      ],
      ["Did they hurt you?", "They gave me water. Theirs. I'd like them better if they hadn't."],
      ["Stay there for now.", null],
    ],
  }));
  // the man on his feet
  addChat("mate", () => {
    const carries = ARK.by === "man",
      box = ARK.by === "you";
    if (ARK.traded)
      return {
        text: "You traded me for a box, runner. I'd have done the same. That's what bothers me.",
        opts: [
          [
            "Get up. I've changed my mind.",
            null,
            () => void Object.assign(ARK, { traded: false }) || (ambDid("broke"), (AMBU.got.man = true), null),
          ],
          ["They'll treat you well.", "They will. That's the worst of it."],
          ["(Go.)", null],
        ],
      };
    return {
      text: ARK.wait
        ? "Still here. It's still falling down."
        : ARK.gone && !AMBU.got.box
          ? "You put it down somewhere. Tell me you know where."
          : !ARK.gone
            ? "Two steps behind you. Where is it, runner? Where did they put it?"
            : "Walk. I can talk and walk.",
      opts: [
        box && [
          "Take the package. I need my hands.",
          "Give it here. ...There. It goes under the cloak. It always did.",
          () => void boxPass("man"),
        ],
        carries && ["Give me the package.", "Both hands. Good.", () => void boxPass("you")],
        !ARK.gone && ["Oru has it, by the lamp.", "Then you talk. They don't like how I say things."],
        ["What is it really?", "Heavy. And listening, some say. So be polite."],
        did("promise") && ["I told them I'd bring the launch back.", "Did you. ...You sounded like you meant it."],
        did("sick") === "force" && ["I had to shoot your guards.", "I heard. They brought me soup, those two."],
        ["Can you walk?", "I can do it as long as you can."],
        ARK.wait
          ? ["Come on.", null, () => void (ARK.wait = false)]
          : ["Wait here.", "Here. All right. Don't be long.", () => void (ARK.wait = true)],
        ["(Keep going.)", null],
      ].filter(Boolean),
    };
  });

  // ---- the guards ----
  const leave = text => () => (holdLeave(), text);
  addChat("sick-guard", () => {
    if (ARK.leave) return { text: ARK.up ? "Go on, then. Before I think about it." : "Door's open. Don't tire him out.", opts: [["Thanks.", null], ["(Go in.)", null]] }; // prettier-ignore
    const oru = ["trust", "deal"].includes(did("oru"));
    return {
      text: ARK.up
        ? "He was in there. Now he's standing behind you. Explain that to me, slowly."
        : shot() > 2
          ? "I know that walk. I watched you on the deck feed. " + count() + ", was it? Give me a reason."
          : "Sick bay. Nobody in but Nesh. You don't look sick.",
      opts: [
        oru && [
          "Oru and I have settled it. He comes with me.",
          "",
          leave("...Yes. It came over the speaker. I didn't want it to be true. Go on."),
        ],
        did("pilot") && [
          "I pulled that pilot out of the wreck. I'm here for the other one.",
          "",
          leave("That was you? They were still warm when they came in. ...Go on. Quietly."),
        ],
        holdCheck(
          "nrv",
          "Oru sent for him. Now. Ask, if you've got the time.",
          leave("In this? No, no. Take him. Mind the arm."),
          "Oru has a speaker, and Oru uses it. Try again.",
          [["Fine.", null], ["This place is coming down. You feel that?", "Every day for eleven years. We're still here. So is he."]], // prettier-ignore
        ),
        holdCheck(
          "body",
          "(Step in close.) You're tired. I'm not. Open it.",
          leave("...It's not worth two of us. Ila, let them. LET them."),
          "Tired people hit hard. Step back.",
          [["(Step back.)", null], ["Easy. I'm going.", null]], // prettier-ignore
        ),
        ["What's in the closet next door?", "Pumps. Nobody's been in there since they stopped. Why?"],
        ["Never mind.", null],
      ].filter(Boolean),
    };
  });
  const open = how => text => () => (holdGateGo(how), text);
  addChat("gate-guard", () => {
    if (ARK.wind) return { text: "It's open. Go, if you're going.", opts: [["You should go too.", "There's one launch. We drew lots. I lost, and I'm fine."], ["(Go.)", null]] }; // prettier-ignore
    const oru = ["trust", "deal"].includes(did("oru"));
    return {
      text:
        shot() > 5
          ? "That's close enough. We've heard about you."
          : "Great door's shut. Behind it is the launch, and the launch stays where it is.",
      opts: [
        oru && [
          "Oru says let me through.",
          "",
          open("oru")(
            did("promise")
              ? "And you're bringing her back? You said that? ...Harl! Wind it up."
              : "Then Oru's given up. ...All right. Wind it up.",
          ),
        ],
        did("pilot") && [
          "I held the frame for that pilot. I'd do it for you.",
          "",
          open("talk")("...My sister was on that frame crew. All right. Quick, before I'm sensible."),
        ],
        holdCheck(
          "nrv",
          "Who are you guarding it from? Everyone you know is on this side.",
          open("talk")("...Nobody ever says it like that. Sot. Sot, help me with the crank."),
          "From people who talk well.",
          [["Fair.", null], ["Is there another way through?", "If there was, I'd be standing at it."]], // prettier-ignore
        ),
        holdCheck(
          "body",
          "That crank needs two of you. I'll do it alone.",
          open("talk")("Show me. ...Mother of ships. All right. All right! It's yours."),
          "With those arms? Go and sit down.",
          [["(Go.)", null], ["When the roof comes down, you'll want it open.", "When the roof comes down, I'll open it."]], // prettier-ignore
        ),
        [
          "What's that slot in the floor over there?",
          "Pump way. Runs under everything. It stinks, and it goes nowhere you need to be.",
        ],
        ["(Go.)", null],
      ].filter(Boolean),
    };
  });
  addChat("walker", () => ({
    text:
      shot() > 2
        ? "Keep walking. I'm asking you. I don't want to find out what I'd do."
        : "You're new. Stay off the bridge if she shakes.",
    opts: [
      ["What happened to this place?", "It got old. It's allowed to."],
      ["Where's Oru?", "South side, on the floor. Look for the warm light.", () => void (ARK.know.box = true)],
      ["Where's the sick bay?", "Top gallery, north. Past the middle.", () => void (ARK.know.man = true)],
      ["(Go.)", null],
    ],
  }));
  addChat("lobby-wen", () => ({
    text: AMBU.got.man
      ? "That's him? The one they were all so angry about? He looks like somebody's uncle."
      : "If you're here for the launch, so was everyone else. She won't light. The battle's too close to the mouth.",
    opts: [
      ["Will she fly?", "She'll fly. Pulls left. The way out's the bad part."],
      did("promise")
        ? ["I'm bringing her back for the others.", "...I'll be standing right here, then. I'll hold you to it."]
        : ["Who are you?", "Wen. I count people. That's the job. Somebody has to know when one's missing."],
      ["You should get further in.", "Everyone tells me that. Then they ask me to count."],
      ["(Go.)", null],
    ],
  }));
})();
