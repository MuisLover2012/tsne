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
    hold = `0     man touch R 3.55 34.9 .62 grip over .01
      man feel tired .5`;
  addLifeScene(`${cast("both")}
${hold}
0.8   say man "There is one stick." for 1.3
2.8   say you "There's one drive." for 1.3
4.4   gate loose
5.6   say man "That is your ship. Down there." for 1.7
8     say you "That was my ship." for 1.4
10    gate lamps
10.6  man look at 9 32 .6 over .6
11    say man "They are putting out the lamps." for 1.7
13.4  say you "Saving what's left. This drive was on that list too." for 2.6
16.6  man look ahead over .6
17    gate wreck
17.6  say man "What did they tell you, in there?" for 1.8
20    say you "That it's a mind. That it can make a fire." for 2.2
22.8  say man "And you believed them." for 1.4
24.8  say you "I believed they were cold." for 1.6
27    gate found
27.1  man react flinch
27.6  say radio "${L.patrol.call}" off now for 3.2
31.5  man look at 2.95 34.72 .3 over .5
32    gate quiet
32.6  man look ahead over .4
33.2  say man "Veyr. On--" for .8
34.2  gate dark
34.4  man look at 2.95 34.72 .28 over .9
38.2  gate lit
39    say radio "${L.patrol.dark}" off now for 1.9
42    say you "What did you say to them?" for 1.5
44.2  say man "I did not finish." for 1.4
46.4  gate passed
46.6  man look ahead over .8
47    gate burn
51    say man "You did well, runner." for 1.4
53.2  say you "At what?" for .9
55.6  man look at 2.95 34.72 .28 over .8
58    man look ahead over .8
59    gate near
59.6  say you "Too many to count, Tam." for 1.7
62.5  gate dock
63    say dock "${L.dock.in}" off now for 3
67    wait 0.2
`);
  addLifeScene(`${cast("man")}
${hold}
0.8   say man "There is one stick." for 1.3
2.8   say you "There's one drive." for 1.3
4.4   gate loose
5.6   say man "That is your ship. Down there." for 1.7
8     say you "That was my ship." for 1.4
10    gate lamps
10.6  man look at 9 32 .6 over .6
11    say man "They are putting out the lamps." for 1.7
13.4  say you "Saving what's left." for 1.4
16.6  man look ahead over .6
17    gate wreck
18.4  say man "What did they tell you, in there?" for 1.8
21    say you "Enough to leave it with them." for 1.8
23.6  say man "Then you know what you did." for 1.6
26    say you "Do you?" for .8
27    gate found
27.1  man react flinch
27.6  say radio "${L.patrol.call}" off now for 3.2
32    gate quiet
32.8  say man "Veyr. Ondal. Tesh. Mire." for 2.4
36.4  gate dark
36.6  gate lit
37    say radio "${L.patrol.waved}" off now for 2.2
40    say you "What did you just say to them?" for 1.7
42.4  say man "Good evening." for 1
44.4  gate passed
47    gate burn
51    say man "You did well, runner." for 1.4
53.2  say you "At what?" for .9
59    gate near
59.6  say you "Too many to count, Tam." for 1.7
62.5  gate dock
63    say dock "${L.dock.in}" off now for 3
67    wait 0.2
`);
  addLifeScene(`${cast("box")}
0.8   say you "Just you and me, then." for 1.4
4.4   gate loose
6     say you "Goodbye, Seven." for 1.2
10    gate lamps
11.6  say you "Saving what's left." for 1.4
17    gate wreck
19    say you "...What are you?" for 1.2
27    gate found
27.6  say radio "${L.patrol.call}" off now for 3.2
32    gate quiet
33    say radio "Launch. Your name. Or we--" off now for 1.6
34.8  gate dark
38.4  gate lit
39.2  say radio "${L.patrol.dark}" off now for 1.9
42.4  say you "Was that you?" for 1.1
46.4  gate passed
47    gate burn
59    gate near
59.6  say you "Too many to count, Tam." for 1.7
62.5  gate dock
63    say dock "${L.dock.in}" off now for 3
67    wait 0.2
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
