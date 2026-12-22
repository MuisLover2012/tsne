// ===== The way home in the launch: the talk aboard, one scene for each choice (js/18zf-launch.js opens the gates) =====
// He sits strapped in on the bench behind your right shoulder; the package lies belted down beside him, or alone. Gates: loose (the clamps
// are off), lamps (their first row goes out), wreck (you are among what is left), found (the patrol's light is on you), quiet (you have cut
// your drive, or they have), passed (they let you go), burn (the long drive is lit), near (the Concord is no longer a light), dock.
(() => {
  const cast = (fate, more = "") => `
scene launch-ride-${fate} "Home"
${fate === "box" ? "" : `cast man = ${AMBUSH_MAN} at 3.75 34.72 face N pose sit name "Stranger" voice muffled`}
cast you = look "{'suit':14}" at 5.75 33.5 hidden name "You"
cast radio = look "{'suit':14}" at 5.75 33.5 hidden voice radio name "Patrol"
cast dock = look "{'suit':14}" at 5.75 33.5 hidden voice radio name "Concord dock"
${more}`,
    L = AMBUSH_DATA.launch,
    hold = `0     man touch R 3.62 34.6 .25 grip over .01
      man feel tired .5`;
  addLifeScene(`${cast("both")}
${hold}
0.8   say man "There is one stick." for 1.3
2.8   say you "There's one drive." for 1.3
4.4   gate loose
4.9   say man "That is your ship. Down there." for 1.7
7     say you "It was." for .8
8.4   gate lamps
8.6   man look at 9 32 .6 over .6
8.8   say man "They are putting out the lamps." for 1.7
11    say you "Saving what's left. This drive was on that list too." for 2.6
14    man look ahead over .6
14.4  gate wreck
15    say man "What did they tell you, in there?" for 1.8
17.4  say you "That it's a mind. That it can make a fire." for 2.2
20.2  say man "And you believed them." for 1.4
22.2  say you "I believed they were cold." for 1.6
24.4  gate found
24.5  man react flinch
25    say radio "${L.patrol.call}" off now for 3.2
29    man look at 2.95 34.72 .3 over .5
29.4  gate quiet
30    man look ahead over .4
30.6  say man "Veyr. On--" for .8
31.6  gate dark
31.8  man look at 2.95 34.72 .28 over .9
35.6  gate lit
36.4  say radio "${L.patrol.dark}" off now for 1.9
39.4  say you "What did you say to them?" for 1.5
41.6  say man "I did not finish." for 1.4
43.8  gate passed
44    man look ahead over .8
44.4  gate burn
48.4  say man "You did well, runner." for 1.4
50.6  say you "At what?" for .9
53    man look at 2.95 34.72 .28 over .8
55.4  man look ahead over .8
56.4  gate near
57    say you "Too many to count, Tam." for 1.7
60    gate dock
60.5  say dock "${L.dock.in}" off now for 3
64.5  wait 0.2
`);
  addLifeScene(`${cast("man")}
${hold}
0.8   say man "There is one stick." for 1.3
2.8   say you "There's one drive." for 1.3
4.4   gate loose
4.9   say man "That is your ship. Down there." for 1.7
7     say you "It was." for .8
8.4   gate lamps
8.6   man look at 9 32 .6 over .6
8.8   say man "They are putting out the lamps." for 1.7
11    say you "Saving what's left." for 1.4
14    man look ahead over .6
14.4  gate wreck
15.6  say man "What did they tell you, in there?" for 1.8
18    say you "Enough to leave it with them." for 1.8
20.4  say man "Then you know what you did." for 1.6
22.6  say you "Do you?" for .8
24.4  gate found
24.5  man react flinch
25    say radio "${L.patrol.call}" off now for 3.2
29.4  gate quiet
30.2  say man "Veyr. Ondal. Tesh. Mire." for 2.4
33.8  gate dark
34    gate lit
34.4  say radio "${L.patrol.waved}" off now for 2.2
37.4  say you "What did you just say to them?" for 1.7
39.8  say man "Good evening." for 1
41.8  gate passed
44.4  gate burn
48.4  say man "You did well, runner." for 1.4
50.6  say you "At what?" for .9
56.4  gate near
57    say you "Too many to count, Tam." for 1.7
60    gate dock
60.5  say dock "${L.dock.in}" off now for 3
64.5  wait 0.2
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
56.4  gate near
57    say you "Too many to count, Tam." for 1.7
60    gate dock
60.5  say dock "${L.dock.in}" off now for 3
64.5  wait 0.2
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
