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
cast mu = ${look.horn} at 11.5 7.15 face W pose sit up .08 name "Musician" voice low
music tired at 11.5 7.15 vol .6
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
cast kp = ${look.keep} at 6.35 2.62 face S name "Barkeep" voice old
0     kp loop polishA polishB every .6
7     say kp "Cells first. Then the cup."
>9    say kp "We're out of the brown."
>6    say kp "We're always out of the brown."
28    wait 0.1
`);
  // a woman asleep on a table, a stub of a lamp by her cheek
  addLifeScene(`
scene sleeper "Asleep on the table"
cast sl = ${look.sleep} at 3.75 6.0 face E pose sit+table name "Runner" voice woman
0     sl feel tired 1
0     sl lean in .9
5     say sl "...not mine. Not mine."
>11   say sl "*snore*"
>9    wait 0.1
`);
  // two muttering over a handful of cells
  addLifeScene(`
scene cells "Two muttering over cells"
cast ma = ${look.mutA} at 6.6 5.6 face E pose sit+table name "Runner" voice low
cast mb = ${look.mutB} at 8.0 5.7 face W pose sit+table name "Runner" voice mid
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
  // one at the bar, looking into the cup
  addLifeScene(`
scene drinker "Alone at the bar"
cast bd = ${look.bar} at 3.4 3.62 face N pose perch+bar name "Runner" voice mid
0     bd loop perch+bar perch+bar perch+drink perch+bar every 2.4
6     say bd "Used to be you could taste it."
>14   wait 0.1
`);
  // a hooded smoker on the bench along the back wall
  addLifeScene(`
scene smoker "On the bench"
cast hd = ${look.hood} at 5.3 8.35 face N pose sit name "Runner" voice high
0     hd loop sit+rest sit+lips sit+rest sit+rest every 1.7
0     hd feel bored .8
9     say hd "Ten months. Not one run."
>14   wait 0.1
`);
  // someone leaning on the barrel table, waiting for nothing
  addLifeScene(`
scene leaner "Leaning on a barrel"
cast ln = ${look.lean} at 9.9 5.75 face S pose cross name "Runner" voice woman
0     ln loop cross cross every 1.3 bob .02
0     ln feel bored .9
12    say ln "Is it Tuesday?"
>10   wait 0.1
`);
  addLife("dry-cell", [
    { scene: "musician", always: true, loop: true },
    { scene: "keep", always: true, loop: true },
    { scene: "sleeper", always: true, loop: true },
    { scene: "cells", always: true, loop: true },
    { scene: "drinker", always: true, loop: true },
    { scene: "smoker", always: true, loop: true },
    { scene: "leaner", always: true, loop: true },
  ]);
})();
