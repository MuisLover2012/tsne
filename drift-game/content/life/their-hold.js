// ===== The end of the first story: the hold at the back of the raiders' ship (the flow is js/18zb-hold.js) =====
// Behind their last shut door are the ones who don't fight: a room of bedrolls round the only warm lamp on the ship. Oru, whose
// ship it is, stands in front of them with no gun; the man in the cloak sits on a case; the brown package lies on another. You
// talk to anyone you like, and what you answer Oru about the man and the box is how it ends (AMBU.fate: both, man or box).
// What is in the box is only told, not proven: Oru says a mind that could make a fire without fuel, the man says cargo.
(() => {
  const L = o => 'look "' + JSON.stringify({ belt: 14, ...o }).replace(/"/g, "'") + '"',
    H = AMBUSH_DATA.hold;
  addLifeScene(`
scene their-hold "The ones who don't fight"
cast oru = ${L({ suit: 15, dark: 0, acc: 2, coat: true, skin: 12, hair: 7, style: "short", brow: "heavy", collar: "high" })} at 3.7 22.7 face NE name "Oru" voice low chat hold-oru
cast man = ${AMBUSH_MAN} at 5.75 25.2 face W pose sit name "Stranger" voice muffled chat hold-man
cast box = item package at 2.75 23.5 0.19
cast ode = ${L({ suit: 14, dark: 15, skin: 3, hair: 7, style: "short", coat: true })} at 1.55 26.6 face E pose sit name "Ode" voice oldwoman chat hold-ode
cast tam = ${L({ suit: 7, dark: 14, skin: 13, hair: 15, style: "short" })} at 2.75 27.1 face N name "Tam" voice high chat hold-tam
cast wen = ${L({ suit: 15, dark: 14, skin: 12, hair: 0, style: "short", strap: 9 })} at 4.35 26.9 face N name "Wen" voice woman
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
  addLife("spacer-deck", [{ scene: "their-hold", near: H.near }]);

  // what Oru says first: how many of the crew you left lying on the way here
  const met = () => {
    const n = ambDown(),
      w = H.count[Math.min(n, H.count.length - 1)];
    return n === 0 ? H.none : (ENEMIES.every(e => e.dead) ? H.all : H.some).replace("%", w);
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
              "You left me to die.",
              "Yes. I'd do it again, and I'd be ashamed again. He paid you a thousand, didn't he? Did he say what for?",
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
    text: "Runner. I'd have bet on the closet being your grave.",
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
