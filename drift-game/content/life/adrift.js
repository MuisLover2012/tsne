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
11.7  man walk to 26 18.4, 23.4 19.7, 21.55 20.05 over 3.6 face W
12.75 man react stumble
15.35 man pose crouch over .5
15.6  man touch R 20.62 20.04 1.5 grip over .4
15.7  man look at 38 14 1.5 over .5
15.7  say man "The strap. Round you, and shut it." now for 1.9
19.4  man look at you over .5
19.6  say man "The light in the mouth holds the air. Look at it." now for 2.2
23.9  man look free
24.05 man release R over .15
24.1  man pose idle over .2
24.15 man body blown at 20.9 20.85 face E over .3 ease linear up .1
24.45 man body pitched at 20.2 20.85 face E over .35 ease linear up .06
24.8  man body prone at 19.55 20.6 face E over .5 ease hit
25    man touch L 20.36 20.16 1.08 grip over .25
26.4  say man "Runner!" now for 1
28.6  say man "I can't hold it." now for 1.2
33.5  gate hand
33.51 man touch L 20.28 20.16 1.2 grip over .3
33.6  say man "Don't let go." now for 1.2
35.6  gate still
36    man release L over .4
36.2  man body rising at 19.5 20.6 face E over 1.2
37.6  man body off over .4
37.7  man walk to 19.2 20.9 over 1 face W
38.6  man look at 4 14 2 over .8
41    say man "Look at it. It still has its lamps on." now for 2.2
47.5  say man "Forty-one people." now for 1.4
50    wait .2
`);
  addLifeScene(`
scene loose-lost "The hand that let go"
${him("19.55 20.6 face E")}
0     man body prone at 19.55 20.6 face E over .01
0     man touch L 20.36 20.16 1.08 grip over .01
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
})();
