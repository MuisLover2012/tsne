// ===== The way home in the launch: the talk aboard, one scene for each choice (js/18zf-launch.js opens the gates) =====
// He sits strapped in on the bench behind your right shoulder; the package lies belted down beside him, or alone. Gates: loose (the clamps
// are off), lamps (their first row goes out), wreck (you are among what is left), found (the patrol's light is on you), quiet (you have cut
// your drive, or they have), passed (they let you go), burn (the long drive is lit), near (the Concord is no longer a light), dock.
(() => {
  const cast = fate => `
scene launch-ride-${fate} "Home"
${fate === "box" ? "" : `cast man = ${AMBUSH_MAN.replace("'clasp':4", "'clasp':4,'clean':true").replace("'suit':14", "'suit':15")} at 3.75 34.72 face N pose sit name "Stranger" voice muffled`}
cast you = look "{'suit':14}" at 5.75 33.5 hidden name "You"
cast radio = look "{'suit':14}" at 5.75 33.5 hidden voice radio name "Patrol"
cast dock = look "{'suit':14}" at 5.75 33.5 hidden voice radio name "Concord dock"`,
    L = AMBUSH_DATA.launch,
    // he on the bench, one hand on its edge; then beside you, forward of your right shoulder, leaning in with a hand on the frame of her side
    // pane, in the corner of your eye: the seat, the clamps, their deck going dark; and he goes and sits down again
    off = `0     man touch R 3.69 34.61 .25 grip over .01
      man feel tired .5
0.2   man release R over .3
0.3   man walk to 3.75 34.28 over .75 face N
0.3   man pose idle over .5
0.8   say man "There is one stick." for 1.3
1.25  man walk to 4.6 34.25, 5.5 33.92, 6.2 33.86 over 3 face 285
2.8   say you "There's one drive." for 1.3
4.3   man lean in .42 over .6
4.4   man touch R 6.5 33.97 .6 grip over .5
5     gate loose
5.2   man look at 9 33 .2 over .5
5.3   say man "That is your ship. Down there." for 1.7
7.3   say you "It was." for .8
8.4   gate lamps
8.6   man look at 9 32 .6 over .6
8.8   say man "They are putting out the lamps." for 1.7
11    man release R over .5
      man lean straight over .5
11.4  man walk to 5.5 33.92, 4.6 34.25, 3.75 34.28 over 3 face N
14.5  man walk to 3.75 34.72 over .7 back
14.7  man pose sit over 1
15.8  man touch R 3.69 34.61 .25 grip over .4`,
    // the end of the way: he comes and stands there again; or you are alone with the box
    dock = `55.4  man release R over .3
55.3  man walk to 3.75 34.1 over .9 face N
55.3  man pose idle over .5
56.4  man walk to 4.6 34.25, 5.5 33.92, 6.2 33.86 over 3 face 285
59.4  man lean in .42 over .6
      man look at 9 33.5 .7 over .6
59.5  man touch R 6.5 33.97 .6 grip over .5
60.2  gate near
60.4  say man "All those lamps." for 1.3
62.1  say you "Too many to count, Tam." for 1.7
64.2  gate dock
64.7  say dock "${L.dock.in}" off now for 3
68.7  wait 0.2`,
    alone = `56.4  gate near
57    say you "Too many to count, Tam." for 1.7
60    gate dock
60.5  say dock "${L.dock.in}" off now for 3
64.5  wait 0.2`;
  addLifeScene(`${cast("both")}
${off}
13.4  say you "Saving what's left. This drive was on that list too." for 2.6
16.4  man look ahead over .6
16.8  gate wreck
17.4  say man "What did they tell you, in there?" for 1.8
19.8  say you "That it's a mind. That it can make a fire." for 2.2
22.6  say man "And you believed them." for 1.4
24.6  say you "I believed they were cold." for 1.6
26.8  gate found
26.9  man feel wary 1
27.4  say radio "${L.patrol.call}" off now for 3.2
31.4  man look at 2.95 34.72 .3 over .5
31.8  gate quiet
32.4  man look ahead over .4
33    say man "Veyr. On--" for .8
34    gate dark
34.2  man look at 2.95 34.72 .28 over .9
38    gate lit
38.8  say radio "${L.patrol.dark}" off now for 1.9
41.8  say you "What did you say to them?" for 1.5
44    say man "I did not finish." for 1.4
46.2  gate passed
46.4  man look ahead over .8
46.8  gate burn
50.8  say man "You did well, runner." for 1.4
53    say you "At what?" for .9
${dock}
`);
  addLifeScene(`${cast("man")}
${off}
13.4  say you "Saving what's left." for 1.4
16.4  man look ahead over .6
16.8  gate wreck
18    say man "What did they tell you, in there?" for 1.8
20.4  say you "Enough to leave it with them." for 1.8
22.8  say man "Then you know what you did." for 1.6
25    say you "Do you?" for .8
26.8  gate found
26.9  man feel wary 1
27.4  say radio "${L.patrol.call}" off now for 3.2
31.8  gate quiet
32.6  say man "Veyr. Ondal. Tesh. Mire." for 2.4
36.2  gate dark
36.4  gate lit
36.8  say radio "${L.patrol.waved}" off now for 2.2
39.8  say you "What did you just say to them?" for 1.7
42.2  say man "Good evening." for 1
44.2  gate passed
46.8  gate burn
50.8  say man "You did well, runner." for 1.4
53    say you "At what?" for .9
${dock}
`);
  addLifeScene(`${cast("box")}
0.8   say you "Just you and me, then." for 1.4
4.4   gate loose
5.4   say you "Goodbye, Seven." for 1.2
8.4   gate lamps
9     say you "Saving what's left." for 1.4
14.4  gate wreck
17    say you "...What are you?" for 1.2
24.4  gate found
25    say radio "${L.patrol.call}" off now for 3.2
29.4  gate quiet
30.4  say radio "Launch. Your name. Or we--" off now for 1.6
32.2  gate dark
35.8  gate lit
36.6  say radio "${L.patrol.dark}" off now for 1.9
39.8  say you "Was that you?" for 1.1
43.8  gate passed
44.4  gate burn
${alone}
`);
  addLife(
    "spacer-deck",
    ["both", "man", "box"].map(f => ({
      scene: "launch-ride-" + f,
      event: "launch-ride-" + f,
      story: true,
      skip: true,
      held: true,
    })),
  );
})();
