// ===== The end of the first story: the hold at the back of the raiders' ship, and the way to their launch =====
// (the flow is js/18zb-hold.js, the launch js/18zf-launch.js, the way home content/life/launch.js)
// Behind their last shut door are the ones who don't fight. The door opens on all of it at once: the only warm lamp on the ship, on a
// drum in the middle of the floor; Oru, whose ship it is, between you and the lamp with no gun, dark against it; the others round it with
// their faces to you, the man in the cloak on one case, the brown package on another. You talk to anyone you like, and what you answer Oru
// about the man and the box is how it ends (AMBU.fate: both, man or box). Then you take the box in your own hand, or the man gets up, and
// Oru goes ahead to the hatch at the far end (life scene hold-go, made here for each of the three).
// What is in the box is only told, not proven: Oru says a mind that could make a fire without fuel, the man says cargo.
(() => {
  const L = o => 'look "' + JSON.stringify({ belt: 14, ...o }).replace(/"/g, "'") + '"',
    H = AMBUSH_DATA.hold,
    // where everyone is when the door opens; both scenes start from it
    cast = {
      oru: `cast oru = ${L({ suit: 15, dark: 0, acc: 2, coat: true, skin: 12, hair: 7, style: "short", brow: "heavy", collar: "high" })} at 4.3 20.34 face E name "Oru" voice low`,
      man: `cast man = ${AMBUSH_MAN} at 3.215 22.185 face NE pose sit name "Stranger" voice muffled`,
      box: "cast box = item package at 3.02 18.78 0.19",
      ode: `cast ode = ${L({ suit: 14, dark: 15, skin: 3, hair: 7, style: "short", coat: true })} at 1.45 21.35 face E pose sit name "Ode" voice oldwoman`,
      tam: `cast tam = ${L({ suit: 7, dark: 14, skin: 13, hair: 15, style: "short" })} at 1.75 19.75 face E name "Tam" voice high`,
      wen: `cast wen = ${L({ suit: 15, dark: 14, skin: 12, hair: 0, style: "short", strap: 9 })} at 2.15 22.75 face NE name "Wen" voice woman`,
    };
  addLifeScene(`
scene their-hold "The ones who don't fight"
${cast.oru} chat hold-oru
${cast.man} chat hold-man
${cast.box}
${cast.ode} chat hold-ode
${cast.tam} chat hold-tam
${cast.wen}
0     oru feel tense .5
      ode feel afraid .5
      tam feel afraid .7
      wen feel afraid .5
      man feel wary .4
0.4   say oru "That's far enough." for 1.5
0.6   wen react shrug
2.4   say oru "Nobody in here has a gun. Look for yourself." for 2.6
5.4   say oru "Then come and talk." for 1.6
7.2   gate talk
7.3   wait 0.1
`);
  // what follows on your choice: the box in your hand, the man on his feet, Oru ahead of you to the hatch and its wheel; then aboard, the
  // hatch shut behind you. The man straps in on the bench, the package gets its belt from you (gate `strapped`)
  const go = fate => {
    const him = fate !== "box",
      it = fate !== "man";
    return `
scene hold-go-${fate} "To the launch"
${cast.oru}
${cast.man}
${cast.box}
${cast.ode}
${cast.tam}
${cast.wen}
cast you = look "{'suit':14}" at 5.6 20.5 hidden name "You"
0     oru feel tense .4
      ode feel sad .4
      tam feel sad .5
      wen feel afraid .4
      man feel ${him ? "wary .4" : "cold .5"}
0.1   oru look at 3.02 18.78 .25 over .5
${
  him
    ? `0.6   man walk to 3.56 21.84 over .8 face E
0.95  man pose idle over .8`
    : `0.8   man look at you over .5
1.2   say man "You could have asked me what it does, runner. Nobody does." for 2.8`
}
${
  it
    ? `4.2   gate take-box
4.21  box hide`
    : `2.6   man look at 3.02 18.78 .25 over .6
4.2   man look ahead over .5`
}
4.4   oru look at 3.5 30 .6 over .4
4.5   oru walk to 4.4 22.6, 4.3 27.5, 4.42 30.575 over 8.2 face S
4.9   tam walk to 2.55 19.35 over .9 face E
6.1   say tam "Count the lamps for me. The ones in empty rooms." for 2.6
${him ? "6.3   man walk to 3.6 23.6, 3.45 28.4 over 6 face S" : "6.6   man look ahead over .6"}
6.8   tam look at 4.4 29 .5 over .6
7.4   ode look at 4.4 29 .5 over .6
7.6   wen look at 4.4 29 .5 over .6
12.8  oru touch L 4.54 30.8 .56 grip over .4
      oru touch R 4.3 30.8 .42 grip over .4
13.4  gate wheel
13.5  oru lean in .2 over .5
13.6  oru touch L 4.54 30.8 .42 grip over .7
      oru touch R 4.3 30.8 .56 grip over .7
      sfx winch vol .55 at 4.4 31
14    say oru "She pulls left. Everything here does." for 2.2
14.35 oru touch L 4.54 30.8 .56 grip over .25
      oru touch R 4.3 30.8 .42 grip over .25
14.6  oru touch L 4.54 30.8 .42 grip over .6
      oru touch R 4.3 30.8 .56 grip over .6
15    oru lean straight over .4
15.2  door 3 31 open over 1.7
15.2  sfx hiss vol .7 at 3.5 31
15.5  oru release both over .4
16    oru walk to 4.75 30.25 over .9 face W
${
  him
    ? `16.6  man walk to 3.5 30.2, 3.5 32.6, 3.75 34.25 over 5 face N
21.7  man walk to 3.75 34.72 over .7 back
22    man pose sit over 1
23.2  man touch R 3.69 34.61 .25 grip over .5`
    : ""
}
23.4  gate aboard
23.5  oru look at you over .4
23.6  say oru "Ten days, runner. Then nobody has to count anything." for 2.8
25.8  door 3 31 shut over 1.6
27.3  sfx hatch vol .8 at 3.5 31
27.5  wait 0.2
`;
  };
  for (const fate of ["both", "man", "box"]) addLifeScene(go(fate));
  addLife("spacer-deck", [
    { scene: "their-hold", near: H.near },
    ...["both", "man", "box"].map(f => ({ scene: "hold-go-" + f, event: "hold-go-" + f, story: true })),
  ]);

  // what Oru says first: how many of the crew you left lying on the way here
  const met = () => {
    const n = ambDown(),
      w = H.count[Math.min(n, H.count.length - 1)];
    return (n === 0 ? H.none : (ENEMIES.every(e => e.dead) ? H.all : H.some).replace("%", w)) + (CROSS.helped ? H.helped : "");
  };
  addChat("hold-oru", () =>
    AMBU.fate
      ? { text: H.go, opts: [["(Go.)", null]] }
      : {
          text: met(),
          opts: [
            [
              "Who are these people?",
              "The ones who don't fight. Forty-one, with the ones asleep below. The last vote moved our heat to bigger ships. We don't get a vote. This is the only warm room left.",
            ],
            [
              AMBU.gave ? "I cut my drive. You shot anyway." : "You left me to die.",
              AMBU.gave
                ? "You did, and we did. I heard it from up here. I told them one shot, and I'd be ashamed of it. I am. Did he say what the thousand was for?"
                : "Yes. I'd do it again, and I'd be ashamed again. He paid you a thousand, didn't he? Did he say what for?",
            ],
            [
              "What's in the box?",
              "A mind. A made one. Every law in the fleet says it can't exist. They tell me it can build a fire that needs no fuel. If that's true, nobody has to go dark again. If it's a lie, I've buried friends for a box.",
            ],
            [
              "I came for him. And for the box.",
              {
                text: "I can't stop you now. So look at the room first. Then tell me what you take.",
                opts: [
                  ["Both. I said I'd carry them.", H.say.both, () => ambFate("both")],
                  ["Him. The box stays here.", H.say.man, () => ambFate("man")],
                  ["The box. He stays.", H.say.box, () => ambFate("box")],
                  ["Not yet.", null],
                ],
              },
            ],
          ],
        },
  );
  addChat("hold-man", {
    text: "Runner. I told them you were dead. You were very good at it.",
    opts: [
      ["What did I carry?", "Cargo. Yours was to fly, not to ask. That was the best part of you."],
      [
        "They say it's a mind.",
        "They're cold, and they need it to be something. The Concord needs it to be nothing. Think about who pays more.",
      ],
      ["Did they hurt you?", "They gave me water. Theirs. I'd like them better if they hadn't."],
      ["Sit tight.", null],
    ],
  });
  addChat("hold-ode", {
    text: "Mind the lamp, dear. It's the last one.",
    opts: [
      ["How long have you been cold?", "Since before Tam could walk. You stop shaking after a while. That's when you worry."],
      ["(Say nothing.)", null],
    ],
  });
  addChat("hold-tam", {
    text: "Is it true the big ships have lamps in rooms with nobody in them?",
    opts: [
      ["Yes.", "...Oh. I thought Oru made that up."],
      ["I've never seen one.", "Then why does everyone say it?"],
      ["(Go.)", null],
    ],
  });
})();
