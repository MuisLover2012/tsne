// ===== the ambush's people, acting round you in first person (life scenes, LIFE.md; the flow is js/18z-ambush.js, 18zc-boarding.js) =====
// No cutscenes: you are the one standing there. berth: he comes into the hall behind you, looks at your ship from the balcony, follows
// you down to her hatch and steps in after you. aboard: out of her lock and up to the helm. ride: he stands at your shoulder while you wake
// her, fly her out and burn for the Concord (its gates are opened by what you do: 18z). snare: she is hit for the last time and their big ship
// hauls her in, red light, sparks, he holds on to the glass; yield: you did as they asked, and it takes her as she is. Both end as the gun on their
// bridge fires. blast: thrown across your own bridge, you see them take him (18zd), and four of them stay to strip her, ending on the guards' spots
// of content/ambush.js, which spawns them when this scene ends. She is your ship: he asks, he fears, he never gives you orders.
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
cast man = ${AMBUSH_MAN} at 1.86 6.38 face E name "Stranger" voice muffled
cast pkg = item package at 1.86 6.38
cast you = look "{'suit':14}" at 2.4 6.5 hidden name "You"
0     man hold pkg cloak
      man feel wary .5
      door 8 6 open
      door 14 6 open
      door 18 6 open
0.9   door 3 6 open
3.2   man walk to 3.4 6.5, 6.0 6.5 over 3.2 face E
6.4   man react lookaround for 2.2
6.6   say man "You live here." for 1.4
8.6   say you "When the rent's late." for 1.5
9     man walk to 13.0 6.5 over 5 face E
14.2  man look at 12.6 5.4 1.2 over .5
15.4  man look ahead over .4
15.6  man walk to 19.2 6.5, 20.6 6.45 over 5.4 face E
21.2  say man "Where do I sit?" for 1.3
23    say you "You don't. Hold on to something." for 1.9
23.4  man look at 22.8 6.5 .62 over .5
25.4  man look ahead over .5
26    door 3 6 auto
      door 8 6 auto
      door 14 6 auto
      door 18 6 auto
`);
// the ride: he stands at the glass by your seat; each gate waits for you (you wake her, let go, the door opens, you are out, you
// light the burn, the lamps end, the dark, the drives, they are past you, their lights, what each hit takes). At every gate he stands at ease, looking ahead, so the scene can go
// on from the last one you passed (skip)
addLifeScene(`
scene ambush-ride "The ride"
cast man = ${AMBUSH_MAN} at 20.6 6.45 face E name "Stranger" voice muffled
cast pkg = item package at 20.6 6.45
cast you = look "{'suit':14}" at 22.75 6.5 hidden name "You"
cast radio = look "{'suit':14}" at 22.75 6.5 hidden voice radio name "Radio"
0     man hold pkg cloak
      man feel wary .5
0.1   man walk to 21.5 7.0, 22.8 7.12 over 2.4 face E
2.6   gate woke
3.2   man look at 23.6 6.6 .45 over .4
4.4   man look at 22.8 6.5 .62 over .4
4.6   say man "Is that sound normal?" for 1.7
6.8   say you "It's when it stops that you worry." for 1.8
8.4   man look ahead over .5
9     gate loose
9.1   man react startle for .8
      man touch R 22.99 7.25 .4 grip over .25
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
22.7  man touch R 22.99 7.25 .4 grip over .3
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
      man touch R 22.99 7.25 .4 grip over .3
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
58.1  man touch R 22.99 7.25 .4 grip over .2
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
0.5   man touch R 22.99 7.25 .4 grip over .35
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
5     man touch R 22.99 7.25 .4 grip over .3
6.6   man look at 40 6 2.6 over .5
6.7   say radio "She's down. Now kill her helm." off now for 1.8
8.6   say you "Down! Get down!" now for .8
8.8   man react startle for .6
`);
// the boarding (what has you, and what you may do, is js/18zd-taken.js; every time the game itself needs is in AMBUSH_DATA.blast). The shot throws
// him past you, down onto his side by the door; you lie on the deck in front of him and he sees that you live. They cut in at the lock, far down the
// ship; he drags himself to the box that slid between you; two haul him off it and hold him down. He tells them you are dead. One picks up the box right
// in front of your face; one bends over you to see. Then their captain calls, and the two drag him off backwards, his face to you all the way. The four
// who stay go to their posts.
(() => {
  const B = AMBUSH_DATA.blast,
    [c0, c1] = B.check.at; // he bends over you from c0 to c1
  addLifeScene(`
scene ambush-blast "Taken"
cast pkg = item package at 22.8 7.12
cast you = look "{'suit':14}" at 21.2 6.55 hidden name "You"
cast c1 = ${AMBUSH_G[2]} at 4.2 6.5 face E hidden armed name "Spacer" voice muffled
cast c2 = ${AMBUSH_G[1]} at 4 6.5 face E hidden name "Spacer" voice muffled
cast c3 = ${AMBUSH_G[0]} at 4 6.5 face E hidden armed name "Spacer" voice muffled
# (declared after those who handle him: the checker then leaves their gripping hands to the touch measure)
cast man = ${AMBUSH_MAN} at 22.4 7.05 face E name "Stranger" voice muffled
cast g1 = ${AMBUSH_G[0]} at 4 6.5 face E hidden armed torch name "Spacer" voice muffled
cast g2 = ${AMBUSH_G[1]} at 4 6.5 face E hidden armed torch name "Spacer" voice muffled
cast g3 = ${AMBUSH_G[2]} at 4 6.5 face E hidden armed name "Spacer" voice muffled
cast g4 = ${AMBUSH_G[3]} at 4 6.5 face E hidden armed name "Spacer" voice muffled
cast radio = look "{'suit':14}" at 19 6.6 hidden voice radio name "Radio"
# 1. the shot: he flies past you and lands on his side by the door; the box comes to a stop between you
0     door 3 6 shut
      door 8 6 open
      door 14 6 open
      door 18 6 open
      lights red over .5
      air dark .5 over 1.5
      hit 1.5 from E
      blast 23.5 6.55 .5
      sfx blast vol 1.4
      sparks 23.1 6.7 .5
      smoke 22.6 6.6 .8 haze
      lamp 21.6 6.6 .95 radius 2 power 1 red
      lamp 19.2 6.7 .95 radius 1.7 power .9 red
# (the console burns behind you: its light on him, for as long as you talk)
      lamp 20.4 7 .5 radius 1.9 power .16 warm unseen keep stutter for 21
      man hold pkg cloak
      man body blown at 20.15 6.95 face E over .3 ease linear up .12
0.1   man drop pkg to 20.27 7.0 over .85
0.3   man body landing at 19.56 6.95 face E over .22 ease fall
0.52  man body onside at 19.45 6.95 face E over .7 ease hit
0.5   sfx thud vol 1.2 at 19.5 6.9
0.82  sfx thud vol 1 at 21.3 6.5
1.1   sfx clatter vol .6 at 21.8 6.5
# 2. he moves, he sees you, he sees that you live
3.2   man body cough at 19.45 6.95 face E over .18 ease hit
3.42  man body onside at 19.45 6.95 face E over .3
3.74  man body cough at 19.45 6.95 face E over .18 ease hit
3.95  man body rising at 19.45 6.95 face E over .6
4.6   man body propped at 19.45 6.95 face E over .8
8.45  man body proppedup at 19.45 6.95 face E over .45
9.15  man body propped at 19.45 6.95 face E over .5
9.95  man body proppedback at 19.45 6.95 face E over .5
10.85 man body propped at 19.45 6.95 face E over .6
4.6   man look at you over .5
4.9   say man "Runner." for .7
5.9   say you "Still here." for .8
7.1   say man "I am sorry about your ship." for 1.7
8.3   boots 23.6 6.7 to 9 6.5 over 7
8.8   boots 23.8 6.2 to 5 6.4 over 8
# 3. they cut in at the lock, far aft
9.6   breach 3 6 for 3.4 from W
      air dark .8 over 3
${[9.7, 10.2, 10.7, 11.2, 11.7, 12.2, 12.7].map(t => t + "   sfx cutter vol .7 at 3.5 6.5").join("\n")}
11.1  say man "They came for me. Not for you." for 1.8
13.1  sfx bang vol 1 at 3.5 6.5
13.6  sfx hatch vol 1 at 3.5 6.5
13.35 man body rollover at 19.55 6.92 face E over .55
13.9  man body crawlL at 19.68 6.9 face E over .65
14.65 man body crawlR at 19.8 6.9 face E over .65
15.4  man body crawlL at 19.88 6.89 face E over .6
16.1  man body reach at 19.93 6.88 face E over .7
16.3  man touch R 20.23 6.98 .1 flat over .5
17.15 man body plea at 19.93 6.88 face E over .55
# 4. two come up the ship at a run, and are on him; he is hauled back off the box, and thrown down
13.6  c1 at 4.2 6.5 face E
      c1 show
      c1 torch sweep
      c1 walk to 8.4 6.55, 14.5 6.55, 18.4 6.5, 19.1 6.36, 20.1 6.42 over 6 face S
14    c3 at 4 6.35 face E
      c3 show
      c3 torch on
      c3 walk to 8.4 6.45, 14.5 6.45, 18.5 6.55, 19.02 7.1, 19.5 7.36, 20.12 7.38 over 6.2 face N
17.2  say man "I carry cargo for the Concord! You know whose!" for 2.4
19.9  say c1 "We know." for .7
19.6  c1 body stoop at 20.08 6.49 face 96 over .55
      c3 body stoop at 20.1 7.28 face 264 over .55
20.2  c3 torch off
      c1 torch off
      c3 touch L man.shoulderR flat over .3
      c1 touch R man.armL grip over .3
      sfx rustle vol .8 at 19.6 6.9
# (a short pull, a stop, then up onto his knees, and thrown down)
20.45 man release R over .15
      man body tug at 19.93 6.88 face E over .3 ease hit
20.9  man body hauled at 19.93 6.89 face E over .6 ease inout
      c1 body heave at 20.04 6.52 face 96 over .6
      c3 body heave at 20.06 7.24 face 264 over .6
21.45 c1 release R over .15
      c3 release L over .15
21.6  man body pitched at 19.78 6.9 face E over .25 ease fall
21.85 man body prone at 19.6 6.9 face E over .16 ease linear
22    sfx thud vol 1.3 at 19.6 6.9
      c1 stow
      c3 stow
22.1  c1 body kneelby at 19.93 6.5 face 100 over .7
      c3 body kneelon at 19.59 7.06 face 260 over .7
22.4  c3 touch R man.wristR grip over .4
      man body pinned over .45
# (a light held on his face, weak: their torches' own pools would wash the shape out of everyone this near)
22.5  lamp 20.1 6.9 .4 radius 1.1 power .12 cold unseen keep for 15.8
22.8  say c1 "Where's your runner?" for 1.2
24    c1 touch L man.head flat over .4
24.2  man body pinnedup over .45
24.6  say man "Dead. Your gun did that." for 1.7
26.5  c1 release L over .3
      man body pinned over .25 ease fall
# 5. the box, right in front of you
20.6  c2 at 4 6.5 face E
      c2 show
      c2 walk to 8.4 6.5, 14.5 6.5, 18.4 6.45, 19.1 6.24, 20 6.22, 20.4 6.64 over 6.4 face S
27.1  c2 take pkg cradle over 1.6
28.7  say c2 "It's warm." for .8
29.6  say c1 "Then don't wake it." for 1.1
30    c2 walk to 20 6.22, 19.1 6.24, 18.4 6.45, 14.5 6.5, 8.4 6.4, 3.6 6.5 over 12 face W
# 6. one comes to look at you
21.5  g1 at 4 6.5 face E
      g1 show
      g1 torch sweep
      g1 walk to 8.4 6.5, 14.5 6.5, 17.2 6.5 over 6.5 face E
31.2  say c1 "Look." for .4
31.6  g1 walk to 18.4 6.45, 19.1 6.24, 20 6.22, 20.4 6.52 over 1.9 face E
33.4  g1 stow
      g1 body bendclose at 20.4 6.52 face E over .7
${c0}  lamp 20.85 6.55 .3 radius .9 power .16 cold unseen keep for ${c1 - c0 + 0.3}
${c0 + 1}  g1 touch R 20.76 6.65 .12 flat over .3
${c0 + 1.3}  sfx rustle vol .8 at 21.2 6.55
${c0 + 1.6}  g1 release R over .4
${c1 + 0.2}  say g1 "Not breathing." for 1
${c1 + 0.3}  g1 body off over .7
37.8  say radio "Leave it. We're turning. Bring him up." off for 2.2
${c1 + 1.1}  g1 walk to 20.35 6.24 over .8 face 160
# 7. dragged off
38.4  c3 release both over .35
      c3 body off over .8
38.7  c1 body off over .8
39.4  c3 walk to 19.6 7.12 over .5 face W
39.6  c1 walk to 19.62 6.68 over .6 face W
40.3  c1 touch L man.armL flat over .5
      c3 touch R man.armR flat over .5
# (up onto his knees between them first, then back onto his heels)
40.55 man body hauled at 19.6 6.9 face E over .75
41.35 man body dragged by c1 c3 over .9
# (his pose changes only while they stand: a new pose taken up on the move would hang back)
# (the one with the box is through the lock by now)
42.2  c2 hide
42.3  man body draggedlook by c1 c3 over .5
42.9  man body draggedreach by c1 c3 over .7
43.9  c1 walk to 19.1 6.44, 18.4 6.3, 14.5 6.3, 10.6 6.46, 9.2 6.46, 8.4 6.3, 3.4 6.3 over 8.7 face W
      c3 walk to 19.0 6.92, 18.4 6.7, 14.5 6.7, 10.6 6.88, 9.2 6.88, 8.4 6.7, 3.4 6.7 over 8.7 face W
52.7  man hide
      c1 hide
      c3 hide
# 8. the four who stay
24    g2 at 4 6.6 face E
      g2 show
      g2 torch sweep
      g2 walk to 8.4 6.5, 9.7 6.3 over 4.2 face N
26    g3 at 4 6.5 face E
      g3 show
      g3 walk to 5.5 6.1 over 1.4 face N
28    g4 at 4 6.5 face E
      g4 show
      g4 walk to 4.5 5.95 over .8 face W
46.2  g1 stow off
46.5  g1 torch sweep
      g1 walk to 19.4 6.3, 18.4 6.45, 16.6 6.5 over 3.6 face W
49.8  say g3 "Strip it. All of it." for 1.7
53  end
`);
})();
addLife("berth-four", [{ scene: "board-berth", event: "board-berth", story: true, skip: true, ear: 40 }]);
addLife("runner-launch", [
  { scene: "ambush-aboard", event: "ambush-aboard", story: true },
  { scene: "ambush-ride", event: "ambush-ride", story: true, skip: true, held: true },
  { scene: "ambush-snare", event: "ambush-snare", story: true, held: true },
  { scene: "ambush-yield", event: "ambush-yield", story: true, held: true },
]);
addLife("runner-boarded", [{ scene: "ambush-blast", event: "ambush-blast", held: true, story: true, acted: true }]);
