// ===== the ambush's people, acting round you in first person (life scenes, LIFE.md; the flow is js/18z-ambush.js, 18zc-boarding.js) =====
// No cutscenes: you are the one standing there. berth: he comes into the hall behind you, looks at your ship from the balcony, follows
// you down to her hatch and steps in after you. aboard: out of her lock and up to the helm. ride: he stands at your shoulder while you wake
// her, fly her out and burn for the Concord (its gates are opened by what you do: 18z). snare: she is hit for the last time and their big ship
// hauls her in, red light, sparks, he holds on to the glass; yield: you did as they asked, and it takes her as she is. Both end as the gun on their
// bridge fires. blast: from your own bridge you see them take him, down by the hatch (18zd). She is your ship: he asks, he fears, he never gives you orders.
// Everyone keeps to the walkway (y 5.9 to 7.1).
const AMBUSH_MAN = `look "{'suit':14,'dark':0,'cowl':15,'acc':15,'coat':true,'mask':'wrap','maskc':15,'belt':0,'skin':13,'glove':0,'clasp':4}"`;
// the boarders who stay are the guards of content/ambush.js, in the same clothes
const AMBUSH_G = LEVELS["runner-boarded"].setups[0].foes.map(f => `look "${JSON.stringify(f.wear).replace(/"/g, "'")}"`);
// the hall: from its door to the rail of the balcony; down the stair and the gangway behind you (gate `down`: you went ahead); at her
// hatch he waits until it is open and there is room for him in the lock (`hatch`, `in`)
addLifeScene(`
scene board-berth "Berth four"
cast man = ${AMBUSH_MAN} at 3.35 14.3 face E name "Stranger" voice muffled
cast pkg = item package at 3.35 14.3
cast you = look "{'suit':14}" at 3.8 14 hidden name "You"
0     man hold pkg cloak
      man feel wary .5
0.1   man walk to 4.6 15.6, 6.68 16.6 over 2.9 face E
2.9   man touch R 6.96 16.78 .47 grip over .6
3.2   man look at 26 16.5 -2.6 over .8
3.8   say man "That's her?" for 1.2
5.6   say you "That's her. Runner Seven." for 1.7
8     man look ahead over .5
      man release R over .6
8.6   gate down
8.7   man walk to 6.7 14.2, 18.8 13.6 over 9.6 face E
10.2  say man "Patches on patches." for 1.5
12.2  say you "Every one of them holds." for 1.7
18.4  man walk to 21.6 13.5, 28.9 13.5 over 6.6 face E
19.6  say man "And it flies?" for 1.3
21.4  say you "Most days." for 1.1
23    say man "It had better." for 1.3
25.2  man look at 30.4 14.4 .6 over .5
25.6  gate hatch
25.8  man react lookaround for 1.8
26    gate in
26.1  man look ahead over .4
26.2  man walk to 30.3 13.5, 30.62 14.86 over 2.3 face S
28.6  end
`);
// aboard: the lock's inner door opens on her cabin, he goes up it behind you or past you (he waits while you stand in his way)
addLifeScene(`
scene ambush-aboard "Aboard Runner Seven"
cast man = ${AMBUSH_MAN} at 11.62 4.86 face S name "Stranger" voice muffled
cast pkg = item package at 11.62 4.86
cast you = look "{'suit':14}" at 11.5 5.6 hidden name "You"
0     man hold pkg cloak
      man feel wary .5
      door 11 5 open
1.6   man walk to 11.5 5.6, 11.7 6.4, 12.6 6.5 over 3 face E
4.8   man react lookaround for 2.2
5     say man "You live here." for 1.4
7     say you "When the rent's late." for 1.5
7.4   man walk to 14.6 6.55 over 2.2 face E
9.7   man look at 14.6 5.3 .5 over .5
11    man look ahead over .4
11.2  man walk to 16.2 7.45, 20.9 7.5, 21.55 7.1 over 6.4 face E
12    door 11 5 auto
17.4  man look at 24 6.5 1 over .5
17.8  say man "Where do I sit?" for 1.3
19.6  say you "You don't. Hold on to something." for 1.9
20    man look at 22.8 6.5 .62 over .5
22    man look ahead over .5
`);
// the ride: he stands at the glass by your seat; each gate waits for you (you wake her, let go, the door opens, you are out, you
// light the burn, the lamps end, the dark, the drives, they are past you, their lights, what each hit takes). At every gate he stands at ease, looking ahead, so the scene can go
// on from the last one you passed (skip)
addLifeScene(`
scene ambush-ride "The ride"
cast man = ${AMBUSH_MAN} at 21.55 7.1 face E name "Stranger" voice muffled
cast pkg = item package at 21.55 7.1
cast you = look "{'suit':14}" at 22.75 6.5 hidden name "You"
cast radio = look "{'suit':14}" at 22.75 6.5 hidden voice radio name "Radio"
0     man hold pkg cloak
      man feel wary .5
0.1   man walk to 22.8 7.12 over 2 face E
2.6   gate woke
3.2   man look at 23.6 6.6 .45 over .4
4.4   man look at 22.8 6.5 .62 over .4
4.6   say man "Is that sound normal?" for 1.7
6.8   say you "It's when it stops that you worry." for 1.8
8.4   man look ahead over .5
9     gate loose
9.1   man react startle for .8
      man touch R 22.95 7.38 .44 grip over .25
11.6  man release R over .5
12.2  man look ahead over .3
12.6  gate door
12.8  man look at 40 5 1.6 over .5
14    say man "There it is." for 1.2
16    man look ahead over .5
16.6  gate out
17    say you "Six hours to the Concord, if the lanes stay quiet." for 2.6
19.8  man look at 22.8 6.5 .62 over .5
20.2  say man "Then let them stay quiet." for 1.8
22    man look ahead over .5
22.6  gate burn
22.7  man touch R 22.95 7.38 .44 grip over .3
25.6  say you "So what's in the box?" for 1.6
26.6  man look at 22.8 6.5 .62 over .4
27.4  man release R over .5
28    say man "No questions. That was the arrangement." for 2.6
31.4  man look at 22.95 6.95 .35 over .6
32.6  say man "It is lighter than it should be. That is all I know." for 3
36    man look ahead over .6
36.6  gate lamps
37.2  man look at 24 10 .8 over .5
37.8  say man "The lamps have stopped." for 1.6
39.8  say you "Nobody pays for lamps out here." for 1.9
41    man look ahead over .6
42    gate dark
42.1  man look at 40 6 1.6 over .3
      man lean in .5 over .5
42.2  say man "Runner. The Concord just went out." for 2
      man touch R 22.95 7.38 .44 grip over .3
44.5  say you "Something's in front of it. Something big." for 1.9
46.6  man lean straight over .4
47    gate drives
47.1  say man "Two drives. No lane lights." for 1.6
49    say you "They're coming straight at us." for 1.4
50.6  gate pass
50.8  say radio "Runner Seven. Cut your drive. We only want what he carries." off for 3
54.1  man look at 22.8 6.5 .62 over .3
54.3  say man "It's your ship, runner." for 1.4
55.7  man look ahead over .4
56    gate lights
56.2  say man "Their lights. They are looking for us." for 1.7
58    gate hurt
58.1  man touch R 22.95 7.38 .44 grip over .2
58.3  say man "They shoot at the drive. They want her whole." for 2.6
61.2  gate engine
61.4  say you "Engine's gone. She's pulling over." for 1.7
63.4  say man "Can you hold her?" for 1.1
64.8  man look ahead over .4
`);
// she is hit for the last time, and their big ship hauls her in (js/17o-snare.js: over you at 6 s, lines from 5.1, the pulls from 6.8,
// on its deck at 9.5): red light, sparks over the helm, the blow throws him and he grabs the frame of the glass
addLifeScene(`
scene ambush-snare "Caught"
cast man = ${AMBUSH_MAN} at 22.8 7.12 face E name "Stranger" voice muffled
cast pkg = item package at 22.8 7.12
cast you = look "{'suit':14}" at 22.75 6.5 hidden name "You"
cast radio = look "{'suit':14}" at 22.75 6.5 hidden voice radio name "Radio"
0     lights red over .3
      lamp 23.2 6.5 0.95 radius 3.4 power 1.6 red
      sparks 23.2 5.6 1.0
      smoke 21 6.5 .9 haze
      man hold pkg cloak
      man feel afraid .6
      hit 1.2 from S
0.3   say you "That was the drive." for 1.2
0.5   man touch R 22.95 7.38 .44 grip over .35
2.8   man look at 40 6 2.6 over .5
3.1   say man "There. That is what put it out." for 1.8
5     say radio "Lines. All four." off for 1.1
5.8   man look at 22.8 6.5 .62 over .4
6.7   say radio "She's still pulling. Kill her helm." off now for 1.8
7.5   man look at 40 6.4 2.6 over .4
8.6   say you "Down! Get down!" now for .8
8.8   man react startle for .6
`);
// you cut your drive, and nobody shoots: the same ship, the same lines, and he knows what you have just given them
addLifeScene(`
scene ambush-yield "Drive cut"
cast man = ${AMBUSH_MAN} at 22.8 7.12 face E name "Stranger" voice muffled
cast pkg = item package at 22.8 7.12
cast you = look "{'suit':14}" at 22.75 6.5 hidden name "You"
cast radio = look "{'suit':14}" at 22.75 6.5 hidden voice radio name "Radio"
0     man hold pkg cloak
      man feel wary .7
0.2   say radio "Good. Hold still, and you both live." off for 2
4     man look at 22.8 6.5 .62 over .4
4.3   say man "You do not know what you just gave them." for 2.2
5     man touch R 22.95 7.38 .44 grip over .3
6.6   man look at 40 6 2.6 over .5
6.7   say radio "She's down. Now kill her helm." off now for 1.8
8.6   say you "Down! Get down!" now for .8
8.8   man react startle for .6
`);
// the boarding (what has you, and what you may do, is js/18zd-taken.js; every time the game itself needs is in AMBUSH_DATA.blast). You go over with
// your seat and stay on the bridge. The shot throws him back over the rail and down the whole hold; he lies by the hatch and calls for you. They cut it
// open right over him; he drags himself to the box; two haul him off it, hold him down, and he tells them you are dead. A third takes the box and
// goes. One asks about the bridge, and is told why it can wait. Their captain calls, and the two pick him up, under the arms and at the ankles, and
// carry him out. Those who stay are no part of this: they are the level's guards, and come in with it (setups of runner-boarded, content/ambush.js).
addLifeScene(`
scene ambush-blast "Taken"
cast pkg = item package at 22.8 7.12
cast mug = item tin at 21.7 5.9 .02
cast c1 = ${AMBUSH_G[2]} at 11.5 4.4 face S hidden armed name "Spacer" voice muffled
cast c2 = ${AMBUSH_G[1]} at 11.5 4.4 face S hidden name "Spacer" voice muffled
cast c3 = ${AMBUSH_G[0]} at 11.5 4.4 face S hidden armed name "Spacer" voice muffled
# (declared after those who handle him: the checker then leaves their gripping hands to the touch measure)
cast man = ${AMBUSH_MAN} at 22.4 7.05 face E name "Stranger" voice muffled
cast radio = look "{'suit':14}" at 12 6.6 hidden voice radio name "Radio"
# 1. the shot: he goes backwards over the rail and down the hold, and slides to a stop by the hatch; the box ends up a body's length from him
0     door 11 5 shut
      lights red over .5
      air dark .12 over 1.5
      hit 1.5 from E
      blast 23.5 6.55 .5
      sfx blast vol 1.4
      sparks 23.1 6.7 .5
      smoke 22.6 6.6 .8 haze
      lamp 21.8 6.4 1.2 radius 1.6 power .3 red
      lamp 14.6 6.6 1.5 radius 4.4 power 4 warm unseen keep for 14
      man hold pkg cloak
      lamp 18.4 6.7 2.1 radius 5.4 power 2.4 warm unseen keep for 1.9
0.26  man body blown at 16.4 6.6 face E over .86 ease linear up .28
0.44  man drop pkg to 14.82 6.6 over 1.5
1.12  man body landing at 15.5 6.52 face E over .16 ease fall
1.28  man body onside at 14 6.5 face E over 1 ease hit
      sfx thud vol 1.3 at 15.5 6.5
1.6   sfx clatter vol .8 at 16 7
1.7   sfx clank vol .6 at 14.8 6.6
1.9   mug slide to 21.2 7.2 .02 over 1.6 ease out
2.6   sfx plip vol .5 at 15 7
# 2. he moves, and calls up the ship for you
2.9   man body cough at 14 6.5 face E over .18 ease hit
3.1   man body onside at 14 6.5 face E over .3
3.5   man body rising at 14 6.5 face E over .6
4.1   man body propped at 14 6.5 face E over .8
4.3   say man "Runner!" for .8
6.3   man body proppedback at 14 6.5 face E over .5
6.9   man body propped at 14 6.5 face E over .6
7     say man "They are at the hatch. Runner?" for 1.8
5.2   boots 21 6.2 to 11.5 5.4 over 5
# 3. they cut in at the hatch, right beside him
6     breach 11 5 for 3 from N
${[6.1, 6.6, 7.1, 7.6, 8.1, 8.6].map(t => t + "   sfx cutter vol .7 at 11.5 5.4").join("\n")}
9     sfx bang vol 1.1 at 11.5 4.6
9.1   door 11 5 open over .5
      sfx hatch vol 1 at 11.5 4.6
      lamp 11.6 6 1.1 radius 4.6 power 2.2 cold keep
      lamp 12.9 6.6 1.1 radius 4.2 power 2.4 cold keep for 29
      smoke 11.6 6 .7 for 14 haze
9.2   man body rollover at 14.1 6.47 face E over .55
9.75  man body crawlL at 14.23 6.45 face E over .65
10.45 man body crawlR at 14.35 6.45 face E over .65
11.15 man body reach at 14.48 6.43 face E over .7
11.35 man touch R 14.78 6.53 .1 flat over .5
12.1  man body plea at 14.48 6.43 face E over .5
# 4. two are on him; he is hauled off the box, and thrown down
9.5   c1 at 11.5 4.4 face S
      c1 show
      c1 torch sweep
      c1 walk to 11.5 5.9, 12 6.1, 12.6 5.95, 14.65 5.97 over 2.7 face S
10.3  c3 at 11.5 4.4 face S
      c3 show
      c3 torch on
      c3 walk to 11.5 6.2, 11.9 6.85, 12.6 7, 14.67 6.93 over 3 face N
12    say man "I carry cargo for the Concord! You know whose!" for 2.4
13.4  c1 body stoop at 14.63 6.04 face 96 over .55
      c3 body stoop at 14.65 6.83 face 264 over .55
14    c3 torch off
      c1 torch off
      c3 touch L man.shoulderR flat over .3
      c1 touch R man.armL grip over .3
      sfx rustle vol .8 at 14.2 6.5
14.2  say c1 "We know." for .7
      lamp 13.75 6.5 .5 radius 3.6 power 2.4 cold keep for 20.6
# (a short pull, a stop, then up onto his knees, and thrown down)
14.25 man release R over .15
      man body tug at 14.48 6.43 face E over .3 ease hit
14.7  man body hauled at 14.48 6.44 face E over .6 ease inout
      c1 body heave at 14.59 6.07 face 96 over .6
      c3 body heave at 14.61 6.79 face 264 over .6
15.25 c1 release R over .15
      c3 release L over .15
15.4  man body pitched at 14.33 6.45 face E over .25 ease fall
15.65 man body prone at 14.15 6.45 face E over .16 ease linear
15.8  sfx thud vol 1.3 at 14.15 6.45
      c1 stow
      c3 stow
15.9  c1 body kneelby at 14.48 6.05 face 100 over .7
      c3 body kneelon at 14.14 6.61 face 260 over .7
16.2  c3 touch R man.wristR grip over .4
      man body pinned over .45
# (a light held on his face, weak: their torches' own pools would wash the shape out of everyone this near)
16.3  lamp 14.65 6.45 .4 radius 1.1 power .12 cold unseen keep for 12
16.6  say c1 "Where's your runner?" for 1.2
17.8  c1 touch L man.head flat over .4
18    man body pinnedup over .45
18.4  say man "Dead. Your gun did that." for 1.7
20.3  c1 release L over .3
      man body pinned over .25 ease fall
# 5. the box
14.6  c2 at 11.5 4.4 face S
      c2 show
      c2 walk to 11.5 6.2, 12 6.9, 12.8 7.25, 14.9 7.25, 15.2 6.85 over 4.4 face 220
17    c2 torch at 14.2 6.42 .1
20.6  c2 take pkg cradle over 1.6
22    say c2 "It's warm." for .8
23    say c1 "Then don't wake it." for 1.1
      c2 torch on
23.2  c2 walk to 14.9 7.2, 13.1 7.1, 12.2 6.6, 11.5 6.1, 11.5 4.3 over 4.2 face N
27    c2 hide
# 6. why the bridge is left for last
24.4  say c3 "And up front?" for .9
25.6  c1 look at 22 6.5 1.5 over .5
25.9  say c1 "The shot went in there. It's open to the cold. Nobody breathes in that. Do the rest first." for 3.6
28    c1 look ahead over .5
29.2  say radio "We're turning. Bring him up." off for 1.8
# 7. onto his back, picked up by the two of them, and carried out through the hatch, feet first
28.6  c3 release R over .3
      c3 body off over .7
28.9  c1 body off over .7
29.5  man body onside at 14.15 6.46 face N over .5
30.1  man body laid at 14.15 6.46 face W over .55 ease fall
29.8  c1 walk to 14.1 5.98, 13.45 6.1 over 1.1 face S
      c3 walk to 14.75 6.72 over .8 face W
30    c1 torch at 14.15 6.46 .1
31    c1 carry man with c3 over 3.4
34    c3 torch on
34.5  c1 walk to 12.2 6.6, 11.6 6.2, 11.5 5.6, 11.5 3.6 over 5 face N
39.5  man hide
      c1 hide
      c3 hide
40.5  end
`);
addLife("berth-four", [{ scene: "board-berth", event: "board-berth", story: true, skip: true, ear: 40 }]);
addLife("runner-launch", [
  { scene: "ambush-aboard", event: "ambush-aboard", story: true },
  { scene: "ambush-ride", event: "ambush-ride", story: true, skip: true, held: true },
  { scene: "ambush-snare", event: "ambush-snare", story: true, held: true },
  { scene: "ambush-yield", event: "ambush-yield", story: true, held: true },
]);
addLife("runner-boarded", [{ scene: "ambush-blast", event: "ambush-blast", held: true, story: true, acted: true }]);
