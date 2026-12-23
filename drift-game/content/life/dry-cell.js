// ===== Life in the Dry Cell: the few worn people of the bar (played by js/18v-life.js; how to write one: LIFE.md) =====
// Everyone is already there when you come in (`always`), and every scene loops. The Stranger is a person of the level, not here.
(() => {
  const L = o => 'look "' + JSON.stringify({ belt: 14, ...o }).replace(/"/g, "'") + '"';
  const look = {
    keep: L({ suit: 9, dark: 15, acc: 13, skin: 3, hair: 0, style: "buzz", hand: "rag" }),
    horn: L({ suit: 15, dark: 0, acc: 2, skin: 12, hair: 13, style: "short", hand: "horn", coat: true }),
    sleep: L({ suit: 14, dark: 0, acc: 3, skin: 4, hair: 15, style: "long" }),
    mutA: L({ suit: 8, dark: 15, acc: 13, skin: 3, hair: 0, style: "bald", collar: "high" }),
    mutB: L({ suit: 7, dark: 14, acc: 4, skin: 12, hair: 13, style: "crest", beard: 13, bst: "stubble" }),
    bar: L({ suit: 2, dark: 0, acc: 4, skin: 4, hair: 0, style: "buzz", hand: "glass", coat: true }),
    hood: L({ suit: 15, dark: 14, acc: 2, skin: 13, hair: 14, style: "buzz", hood: 14, hand: "cig" }),
    lean: L({ suit: 13, dark: 15, acc: 11, skin: 12, hair: 15, style: "ponytail", coat: true, collar: "high" }),
  };
  // the tired musician on his crate, one horn, a few notes and a long breath between them (and the tune you hear, `music`)
  addLifeScene(`
scene musician "One man and a horn"
cast mu = ${look.horn} at 12.4 2.5 face SW pose sit up .27 name "Musician" voice low chat dc-horn
music tired at 12.4 2.5 vol .6
0     mu feel tired .9
0     mu loop hornA hornB hornA every .9 bob .02
11    mu loop sit sit every 2.5
16    say mu "...Where was I."
>5    mu loop hornA hornB every .9
24    wait 0.1
`);
  // the bartender wiping the same glass
  addLifeScene(`
scene keep "The bartender"
cast kp = ${look.keep} at 8 5.95 face S name "Barkeep" voice old chat dc-keep
0     kp loop polishA polishB every .6
7     say kp "Cells first. Then the cup."
>9    say kp "We're out of the brown."
>6    say kp "We're always out of the brown."
28    wait 0.1
28.2  part cardsee
28.3  kp look at 10.6 7.3 0.55 over .5
33.0  kp look free over .5
33.6  part
33.6  wait 0.1
`);
  // a woman asleep on a table, a stub of a lamp by her cheek
  addLifeScene(`
scene sleeper "Asleep on the table"
cast sl = ${look.sleep} at 5.16 3.3 face E pose sit+table up .022 name "Runner" voice woman chat dc-sleeper
0     sl feel tired 1
0     sl lean in .4
5     say sl "...not mine. Not mine."
>11   say sl "*snore*"
>9    wait 0.1
`);
  // two muttering over a handful of cells
  addLifeScene(`
scene cells "Two muttering over cells"
cast ma = ${look.mutA} at 5.16 7.5 face E pose sit+table name "Runner" voice low chat dc-ma
cast mb = ${look.mutB} at 5.64 7.5 face W pose sit+table name "Runner" voice mid chat dc-mb
0     ma feel wary .7
0     mb feel tense .6
2     say ma "Forty. That's all I've got."
>1.5  say mb "Forty's nothing. They said sixty."
>1.2  say ma "They say a lot."
>2    mb react sigh
>1    say mb "...Fifty. And you carry."
>1.5  ma react scoff
>0.8  say ma "Fifty and I carry."
>3    wait 0.1
`);
  // one at the bar, looking into the cup (Orrin, content/quests/intro-side.js: his talk is acted by the parts after the loop;
  // what comes of it is in content/life/side-orrin.js)
  addLifeScene(`
scene drinker "Alone at the bar"
cast bd = ${look.bar} at 6.75 5.5 face E pose perch+bar name "Orrin" voice mid chat dc-drinker
0     bd feel drunk .6
0     bd loop perch+bar perch+bar perch+drink perch+bar every 2.4
6     say bd "Used to be you could taste it."
14.1  part hello
14.1  bd pose perch+bar
14.2  bd look at 7.25 5.55 0.45 over .5
16.4  bd look at you over 1.6
17.2  bd lean left .3 over .8
19.0  bd react nod
19.6  bd lean straight over .7
19.6  bd look free over .4
20.4  part taste
20.4  bd pose perch+bar
20.6  bd pose perch+drink
20.6  bd look at 7.1 5.6 0.55 over .6
22.0  bd pose perch+bar
22.6  bd look at 6.75 6.0 0.25 over .7
24.2  bd look free over .7
24.9  part turn
24.9  bd pose perch+bar
25.0  bd look at you over .5
26.4  bd lean in .25 over .8
27.3  bd touch L 7.05 5.28 0.53 point over .35
27.75 bd touch L 7.08 5.33 0.53 point over .2
28.2  bd touch L 7.11 5.38 0.53 point over .2
28.9  bd release L over .5
29.2  bd look at 9.5 3.4 0.9 over .6
30.6  bd look free over .6
31.4  bd lean straight over .5
32.2  bd look at 4.0 5.6 0.7 over .45
33.1  bd look free over .45
33.2  bd lean in .9 over .8
34.0  bd feel wary .8 over .4
34.8  bd react stumble for .7
34.9  bd touch L 7.06 5.3 0.516 flat over .25
34.9  bd lean in .5 over .4
36.0  bd lean straight over .9
36.0  bd feel drunk .6 over .6
36.4  bd release L over .6
37.2  part well
37.2  bd pose perch+bar
37.3  bd look at you over .5
38.2  bd touch L 7.07 5.32 0.53 point over .35
38.9  bd release L over .5
39.0  bd react nod
39.6  bd look free over .4
40.2  part saw
40.2  bd pose perch+bar
40.3  bd lean in .4 over .7
40.3  bd look at you over .5
42.0  bd lean straight over .7
42.0  bd look free over .4
42.9  part after
42.9  bd pose perch+bar
43.0  bd look at you over .8
44.4  bd react nod
45.4  bd look free over .5
46.0  part
46.0  wait 0.05
`);
  // a hooded smoker at the leaner's table, on the chair across it from the wall
  addLifeScene(`
scene smoker "On the bench"
cast hd = ${look.hood} at 11.5 5.14 face N pose sit+rest name "Runner" voice high chat dc-smoker
0     hd loop sit+rest sit+lips sit+rest sit+rest every 1.7
0     hd feel bored .8
9     say hd "Ten months. Not one run."
>14   wait 0.1
26    part cardsee
26.4  hd look at 10.6 7.3 0.55 over .6
30.8  hd look free over .5
31.4  part
31.4  wait 0.1
`);
  // someone leaning on the barrel table, waiting for nothing
  addLifeScene(`
scene leaner "Leaning on a table"
cast ln = ${look.lean} at 11.23 4.9 face E pose leanTable name "Runner" voice woman chat dc-leaner
0     ln lean in .35
0     ln loop leanTable leanTable every 1.3 bob .02
0     ln feel bored .9
12    say ln "Is it rent day?"
>10   wait 0.1
`);
  // what they say when you talk to them (E; js/18w-chat.js): one to three dry lines, the fleet's voice
  if (typeof addChat === "function") {
    // the keeper takes your cells for a cup (the third item of an answer runs when you pick it, js/18w-chat.js)
    const cost = 5,
      grog = () => {
        if (S.cr < cost) return `That's ${S.cr}. Grog's ${cost}. Come back with the rest.`;
        S.cr -= cost;
        sfx("tink", 0.7);
        toast("-" + cost + " cells: a cup of grog", 2.4);
        return null; // the answer's own reply: the cup is poured
      };
    // once Kesh has been cheated, he has heard (content/quests/intro-side.js); the sidearm quest has a question of its own
    addChat("dc-keep", () => ({
      text:
        typeof questOf === "function" && questOf("cards").out === "cheat"
          ? "Kesh says you've quick hands. Keep them on my counter where I can see them. Grog's five."
          : "Grog's five cells. Wet, that's all I promise. Cells first.",
      opts: [
        ["Pour me one.", "There. Don't spill it. It's all there is.", grog],
        ["Who's the man at the counter?", "Cloak, money. I don't ask which first."],
        ...(typeof questOf === "function" && questOf("gun").at && !questOf("gun").out
          ? [
              [
                "Where does a runner find a sidearm?",
                "The pawn counter, in the Well, by the north wall. One old piece on a hook. Dear. Or ask who's selling on the plaza, and don't ask where from.",
              ],
            ]
          : []),
        [
          "What is this place?",
          "The Dry Cell. Bottom of the Well. Runners drink here when they've got cells, and when they haven't.",
        ],
        ["Not now.", null],
      ],
    }));
    addChat("dc-horn", {
      text: "...Mind the low part. Took me a week.",
      opts: [
        ["Play something.", "I am. It's the same one. The pipes only allow the one."],
        ["Sorry.", null],
      ],
    });
    addChat("dc-sleeper", {
      text: "...not mine. Not mine. ...What? I'm resting my eyes.",
      opts: [["Sorry.", "Everyone is. Go away."]],
    });
    addChat("dc-ma", {
      text: "Forty. That's all I've got. Don't look at it.",
      opts: [["Wasn't going to.", "Good. Everyone does."]],
    });
    addChat("dc-mb", {
      text: "He says forty. I say sixty. We'll meet at fifty if he stops lying.",
      opts: [["Good luck.", "We don't have that either."]],
    });
    // Orrin at the bar: his talk is a side quest (content/quests/intro-side.js)
    addChat("dc-smoker", {
      text: "Ten months. Not one run. You?",
      opts: [
        ["Same.", "Then we're a club. Dues are cells, so no."],
        ["I've got a job.", "Then don't tell me. I'll only hate you."],
      ],
    });
    addChat("dc-leaner", {
      text: "Is it rent day?",
      opts: [["I don't know.", "Nobody does. Good. Then nothing's late."]],
    });
  }
  addLife("dry-cell", [
    { scene: "musician", always: true, loop: true },
    { scene: "keep", always: true, loop: true, swing: { kp: [-180, 180] } }, // he turns on his feet to whoever talks to him
    { scene: "sleeper", always: true, loop: true },
    { scene: "cells", always: true, loop: true },
    { scene: "drinker", always: true, loop: true },
    { scene: "smoker", always: true, loop: true },
    { scene: "leaner", always: true, loop: true },
  ]);
})();
