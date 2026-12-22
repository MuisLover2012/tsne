// ===== The people of the end: the man as the hall comes apart (level `loose`), and Wen, adrift (level `adrift`) =====
// Their clock in `loose` is the break's own (js/18zh-adrift.js, AMBUSH_DATA.loose): the scene starts as your hand is on the hatch. The post is at 20.5 20; you stand
// at its north-west, he hangs on to its foot on the south side, the package jerks at a ring in the floor north of you.
(() => {
  // the man, with one of the raiders' vac suits under his cloak
  const HIM = `look "{'suit':15,'dark':0,'coat':true,'cowl':15,'acc':15,'belt':0,'skin':13,'glove':0,'collar':'high','helmet':0,'visor':20,'pack':0}"`,
    him = at => `cast man = ${HIM} at ${at} name "Stranger" voice muffled`;
  addLifeScene(`
scene loose-man "Hold on"
${him("28.35 16.35 face W")}
0     man feel tense .5
0.9   say man "Quickly, runner." now for 1.2
4.6   man look at 38 14 2 over .4
5     say man "That was one of the big ones." now for 1.6
8.7   man look at 8 14 2 over .35
8.75  man react startle
9.2   say man "That is not out there. That is us." now for 1.8
11.55 man look free
11.6  say man "Leave it. The posts, runner. Now." now for 1.8
11.7  man walk to 26 18.4, 23.4 19.7, 20.95 20.05 over 3.6 face W
12.75 man react stumble
15.35 man pose crouch over .5
15.6  man touch R 20.62 20.04 0.5 grip over .4
15.7  man look at 38 14 1.5 over .5
15.7  say man "The strap. Round you, and shut it." now for 1.9
19.4  man look at you over .5
19.6  say man "The light in the mouth holds the air. Look at it." now for 2.2
23.9  man look free
24.05 man release R over .15
24.1  man pose idle over .2
24.15 man body blown at 20.9 20.85 face E over .3 ease linear up .1
24.45 man body pitched at 20.35 20.8 face E over .35 ease linear up .06
24.8  man body prone at 19.95 20.39 face E over .5 ease hit
25    man touch L 20.36 20.16 0.08 grip over .25
26.4  say man "Runner!" now for 1
28.6  say man "I can't hold it." now for 1.2
33.5  gate hand
33.51 man touch L 20.28 20.16 0.2 grip over .3
33.6  say man "Don't let go." now for 1.2
35.6  gate still
36    man release L over .4
36.2  man body rising at 19.7 20.5 face E over 1.2
37.6  man body off over .4
37.7  man walk to 19.2 20.9 over 1 face W
38.6  man look at 4 14 2 over .8
41    say man "Look at it. It still has its lamps on." now for 2.2
47.5  say man "Forty-one people." now for 1.4
50    wait .2
`);
  addLifeScene(`
scene loose-lost "The hand that let go"
${him("19.95 20.39 face E")}
0     man body prone at 19.95 20.39 face E over .01
0     man touch L 20.36 20.16 0.08 grip over .01
0.2   say man "Runner -" now for .7
0.35  man release L over .1
0.4   man body blown at 17.6 20.1 face E over .4 ease linear up .5
0.8   man body blown at 12.6 18.4 face E over .55 ease linear up 1.7
1.35  man body blown at 6.4 16.4 face E over .5 ease linear up 2.6
1.85  man body blown at 1.2 15 face E over .4 ease linear up 3.2
2.26  man hide
2.4   wait .1
`);
  addLife("loose", [
    { scene: "loose-man", event: "loose-man", story: true, acted: true, ear: 40 },
    { scene: "loose-lost", event: "loose-lost", story: true, acted: true, ear: 40 },
  ]);

  // ---- adrift ----
  // Wen, of their crew: the one who opened the mouth of the hangar for whoever went out. First behind the shut door of the room (what you say through it decides how it goes on:
  // js/18zi-stranded.js adrMet), then in it, in one of three ways
  const WEN = `look "{'suit':15,'dark':14,'belt':14,'skin':12,'hair':0,'style':'short','strap':9,'collar':'high'}"`,
    wen = (at, chat) => `cast wen = ${WEN} at ${at} name "Wen" voice woman chat ${chat}`;
  addLifeScene(`
scene adrift-wen "Behind the door"
${wen("13.6 12.7 face S", "adrift-door")}
0     wen feel afraid .7
0.1   gate answer
0.2   wen walk to 13.5 13.35 over .7 face S
1.2   wait .1
`);
  addLifeScene(`
scene adrift-trust "Half a day of air"
${wen("13.5 13.35 face S", "adrift-talk")}
0     wen feel tired .5
0.6   wen walk to 12.35 12.9 over 1.2 face E
2     wen look at you over .5
2.4   say wen "In. Quick. The old light in that doorway holds a room. It won't hold two." for 2.6
5.4   gate air
5.6   wen react gasp
6.2   say wen "...That's air. That's real air." for 1.8
8.6   wen look at 13.5 10.2 1.5 over .5
9     say wen "Now the lamp. Four turns and it holds. My hands won't do it any more." for 2.8
12.2  gate lamp
12.4  wen feel pleased .4
12.6  wen look at 13.5 10.2 1.5 over .4
13.6  say wen "There. I thought I'd die in the dark, with a comb." for 2.2
16.4  wen look at you over .5
16.6  say wen "Go to the mouth, when you can. Look where they left us." for 2.4
19.4  gate box
19.8  wen look at 14.6 10.8 .5 over .4
20.8  wen react startle
21.4  say wen "It does that. Oru's lamp did it too. We told the little ones it was saying good night." for 3.4
25.2  wait .1
`);
  addLifeScene(`
scene adrift-deal "Half and half"
${wen("13.5 13.35 face S", "adrift-talk")}
0     wen feel wary .5
0.6   wen walk to 12.35 12.9 over 1.2 face E
2     wen look at you over .5
2.4   say wen "Half. That's the wall, that's the middle. Your half has the crank." for 2.6
5.4   gate air
5.7   say wen "Good. That's your half paid." for 1.6
8     say wen "Now the lamp. Four turns." for 1.4
9.8   gate lamp
10.2  wen look at 13.5 10.2 1.5 over .4
11    say wen "It holds. So do you, then." for 1.8
13.4  say wen "Go and look out of the mouth. Then tell me what your half is worth." for 2.6
16.4  gate box
16.8  wen look at 14.6 10.8 .5 over .4
17.6  say wen "That stays on your side." for 1.5
19.4  wait .1
`);
  addLifeScene(`
scene adrift-force "Back to the wall"
${wen("13.5 13.35 face S", "adrift-talk")}
0     wen feel afraid .7
0.3   wen walk to 13.3 12.4, 11.75 12.75 over 1.7 face E
2     wen pose cross over .7
2.3   wen look at you over .4
2.6   say wen "You have the voice for it. All of you did, on the speaker." for 2.4
5.4   gate air
5.8   say wen "I'd have asked you for that. If you'd knocked and waited." for 2.4
8.6   gate lamp
9     wen look at 13.5 10.2 1.5 over .4
9.8   say wen "Four turns. I was at three when my hands gave out." for 2.2
12.6  gate box
13    wen look at 14.6 10.8 .5 over .4
14    say wen "Forty-one people, for that." for 1.7
16    wait .1
`);
  addLifeScene(`
scene adrift-man "Still here"
${him("26.1 21.6 face W")} chat adrift-man
0     man feel tired .5
0.1   man look at you over .5
6.4   say man "You are awake. I had stopped counting on it." for 2
9     gate come
9.2   man look free
9.3   man walk to 24.4 18.6, 19.6 16.6, 15.2 16.7 over 8.6 face N
18.2  gate in
18.3  man walk to 13.55 15.6, 13.5 13.6, 14.95 12.7 over 3.6 face W
22.2  man look at 13.5 10.2 1.5 over .6
22.6  say man "One lamp. I have dined in worse light, and paid for it." for 2.4
25.4  man look free
25.5  wait .1
`);
  addLife("adrift", [
    { scene: "adrift-wen", event: "adrift-wen", story: true },
    ...["trust", "deal", "force"].map(k => ({ scene: "adrift-" + k, event: "adrift-" + k, story: true })),
    { scene: "adrift-man", event: "adrift-man", story: true, ear: 40 },
  ]);

  // ---- what Wen says through the door: it goes by what they heard of you on the ship's speaker ----
  const did = () => AMBU.deeds,
    shot = () => did().shot || 0,
    heard = () =>
      did().pilot
        ? "I know that walk. You're the one who put a hand to the canopy, out on the deck."
        : shot() > 4
          ? `I heard you coming the whole way. ${shot()} times, I heard you.`
          : shot()
            ? `Oru counted, on the speaker. ${shot() === 1 ? "One" : shot()} of ours. I heard you stop.`
            : "Nobody died on your way in. Oru counted, and there was nothing to count.",
    way = how => () => void adrMet(how);
  addChat("adrift-door", () => ({
    through: true,
    text: `Who's that? ${heard()}`,
    opts: [
      ...(ADR.bottle
        ? [["I have a bottle of air. It's for the room, not for me.", null, way("trust")]]
        : [["What do you need in there?", "Air. There's a bottle out in the hall, by the workbench. I can't get to it. I've an hour, sitting still."]]), // prettier-ignore
      ...(did().pilot ? [["Then you know I'm not here to hurt you.", null, way("trust")]] : []),
      ["Let me in. I wind your lamp, we share what air there is.", null, way("deal")],
      ["Open it, or I'll open it for you.", null, way("force")],
      ...(AMBU.got.man ? [["There are two of us. He came with your raid.", "The man in the cloak? Then he owes me a ship. He can stand in the corridor and think about it."]] : []), // prettier-ignore
      ["(Leave the door for now.)", null],
    ],
  }));
  // ---- and in the room, with the lamp to talk by ----
  addChat("adrift-talk", () => {
    const how = did().wen,
      cold = how === "force";
    return {
      text: cold
        ? "{wary} Say what you want. It's your voice in here."
        : ADR.lamp
          ? "{tired} Sit, if you can find where. What is it?"
          : "{tired} Talk while you work. It's four turns.",
      opts: [
        [
          "Where are we?",
          "The Quiet. That's the old name. Dead ships drift in, and nothing pushes them out again. We'd tow a wreck past the edge of it and cut the line. Nobody comes here. Nobody ever had a reason.",
        ],
        [
          "Did anyone else get out?",
          cold
            ? "You'd know better than me who was still standing."
            : did().shot
              ? "Oru had them all aft by the end. All that could still walk. That part had its lamps on when it went. I saw it."
              : "All of them were aft. Forty, with the ones asleep. That part had its lamps on when it went. I saw it.",
        ],
        [
          "What was your work here?",
          "The mouth. I opened it, I shut it. I never held a gun. When the wall went I was on this side of it, that's all. That's the whole reason I'm alive.",
        ],
        ...(cold
          ? [
              [
                "I'm sorry about the door.",
                {
                  text: "Are you? Or are you just warm now?",
                  opts: [
                    ["Both.", "...That's honest, at least. Ask me again tomorrow."],
                    ["I said it. Take it or leave it.", "Leave it, then."],
                  ],
                },
              ],
            ]
          : []),
        ...(did().lostman
          ? [["The man in the cloak. I let him go.", "I saw a hand go past the door. I thought it was one of ours. ...I'm sorry it was somebody's."]] // prettier-ignore
          : []),
        ...(did().lostbox
          ? [["There was a package. It's gone.", "It isn't gone. Look out past the big one, low down. Something there blinks. It's been blinking since we stopped."]] // prettier-ignore
          : []),
        ["(Leave it there.)", null],
      ],
    };
  });
  addChat("adrift-man", () => ({
    text: ADR.lamp ? "It is warmer than I deserve in here. What is it?" : "You held on. I had not put that in the price.",
    opts: [
      [
        "Where is the Concord?",
        "That thread of light, if you can find it. A year away, in something that flies. We have a floor and half a roof.",
      ],
      ["You said six hours of lane.", "I did. I was told so by someone who had never flown it. I shall take it up with them."],
      ...(AMBU.got.box
        ? [["What is in the package?", "I was paid not to know. I have begun to wonder what I would charge to find out."]]
        : [["The package is gone.", "Yes. I keep reaching for it. Four years I have carried that, and my arm has not been told."]]), // prettier-ignore
      ...(did().wen
        ? [
            [
              "Can you live with Wen?",
              "The question is whether Wen can live with me. I hired the ship they chased. We both know the sum.",
            ],
          ]
        : [["Someone is knocking.", "I heard. I thought it better that one of us went, and that it was not me."]]),
      ["Rest.", null],
    ],
  }));
})();
