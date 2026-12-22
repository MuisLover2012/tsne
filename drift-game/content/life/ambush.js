// ===== the ambush's people, acting round you in first person (life scenes, LIFE.md; the flow is js/18z-ambush.js, 18zc-boarding.js) =====
// No cutscenes: you are the one standing there. berth: he comes into the hall behind you, looks at your ship from the balcony, follows
// you down to her hatch and steps in after you. aboard: out of her lock and up to the helm. ride: he stands at your shoulder while you wake her, fly her out and burn for the Concord (its gates are opened by what you
// do: 18z). snare: she is hit for the last time and their big ship hauls her in, red light, sparks, he holds on to the glass; yield: you did as
// they asked, and it takes her as she is. blast: the ship is crippled and red, the hit throws him down in the lane in front of your hiding place, the boarders cut in, take
// the package and carry him out between two through the doors, one sweeps the helm with a torch, and four stay to strip her (they
// end on the guards' spots of content/ambush.js, which spawns them when this scene ends). Everyone keeps to the walkway (y 5.9 to 7.1).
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
54.3  say man "Don't answer that." for 1.2
55.7  man look ahead over .4
56    gate lights
56.2  say man "Stay out of their lights." for 1.5
58    gate hurt
58.1  man touch R 22.99 7.25 .4 grip over .2
58.3  say man "They shoot at the drive. They want her whole." for 2.6
61.2  gate engine
61.4  say you "Engine's gone. She's pulling over." for 1.7
63.4  say man "Then pull back." for 1.1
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
1.9   man look at 40 6 2.6 over .5
2     say man "There. That is what put it out." for 2
4.5   say radio "Lines. All four." off for 1.1
6.6   man look at 22.8 6.5 .62 over .4
6.8   say man "Let go of the stick. You are only tearing her." for 2.4
9.2   man look ahead over .3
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
2.4   man look at 22.8 6.5 .62 over .4
2.6   say man "You do not know what you just gave them." for 2.2
4.6   man look at 40 6 2.6 over .5
5     man touch R 22.99 7.25 .4 grip over .3
6.4   say you "It's six guns to one." for 1.3
8.2   say man "It always is." for 1
9.3   man look ahead over .3
`);
// the boarding (what has you, and what you may do, is js/18zd-taken.js; every time the game itself needs is in AMBUSH_DATA.blast). You sit at the
// dead helm on their deck, he beside you; their lamps come over the deck, boots land on the hull; he goes aft and opens the gear closet (the scene
// waits at gate `hide` for you). Then, seen through the louvres: they cut in at the lock, he speaks to them, the charge blows him against your door; two
// pull him off it and slam him down, the box skids out of his coat to your feet; he lies for you; one takes the box and looks at the louvres;
// their captain calls, and the two drag him off, his face to you all the way. The four who stay go to their posts.
(() => {
  const B = AMBUSH_DATA.blast,
    at = n => +(B.gate + n).toFixed(2); // a time after the gate
  addLifeScene(`
scene ambush-blast "Boarded"
cast pkg = item package at 22.8 7.12
cast you = look "{'suit':14}" at 22.75 6.5 hidden name "You"
cast charge = item charge at 8.9 6.55 hidden
cast c1 = look "{'suit':14,'dark':0,'acc':2,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0,'collar':'high'}" at 5.2 6.5 face E hidden armed name "Spacer"
cast c2 = look "{'suit':14,'dark':15,'acc':2,'belt':15,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':1,'glove':0}" at 4 6.5 face E hidden name "Spacer"
cast c3 = look "{'suit':14,'dark':0,'acc':2,'belt':14,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0}" at 4 6.5 face E hidden armed name "Spacer"
# (declared after those who handle him: the checker then leaves their gripping hands to the touch measure)
cast man = ${AMBUSH_MAN} at 22.8 7.12 face E name "Stranger" voice muffled
cast g1 = ${AMBUSH_G[0]} at 4 6.5 face E hidden armed torch name "Spacer"
cast g2 = ${AMBUSH_G[1]} at 4 6.5 face E hidden armed torch name "Spacer"
cast g3 = ${AMBUSH_G[2]} at 4 6.5 face E hidden armed name "Spacer"
cast g4 = ${AMBUSH_G[3]} at 4 6.5 face E hidden armed name "Spacer"
cast radio = look "{'suit':14}" at 14 6.8 hidden voice radio name "Radio"
# 1. in your seat, on their deck: the emergency light catches, a panel sparks; he stands at your shoulder and looks out
0     door 3 6 shut
      door 8 6 open
      door 14 6 open
      door 18 6 open
      lights red over .9
      air dark .55 over 1.2
      sparks 22.5 5.02 1.0
      smoke 21 6.5 .9 haze
      lamp 19.8 6.45 0.9 radius 1.8 power 1.1 red
      lamp 22.3 7 0.9 radius 1.6 power 0.5 cold unseen keep for 12
      man hold pkg cloak
      man feel afraid .5
      man touch R 22.99 7.25 .4 grip over .1
0.4   sfx clank vol 1.4
0.5   sfx boom vol .8
1.5   say man "Still. Be still." for 1.2
1.3   man release R over .3
1.6   man touch R 22.94 6.88 .5 flat over .4
2.4   man touch R 22.94 6.89 .5 flat over .25
3     man release R over .3
3.4   man touch L 23.12 6.98 .57 flat over .4
      man look at 30.4 13.5 -.8 over .4
4.7   man release L over .4
2     man look at 40 5 3 over .5
2.2   sfx clank vol 1.6
3.5   say man "There." for .7
5     say you "I count seven." for 1.1
6.5   say man "They know one face here. Mine." for 1.9
6.5   man look at you over .5
      man face 280 over .6
7.1   man touch R 22.82 7.03 .5 flat palm S over .4
# 2. boots on the hull over your heads, going aft; he sends you to hide and goes ahead of you
7.6   boots 23.6 6.7 to 9 6.5 over 9.5
7.7   man look at 23.4 6.6 1.6 over .3
      man release R over .3
      man lean back .3 over .3
8.1   boots 23.8 6.2 to 5 6.4 over 12
8.8   man look at 20.5 6.5 1.5 over 1
9.4   say man "They do not know yours. Keep it so." for 2
9.2   man face 272 over .4
      man look at you over .4
      man lean in .8 over .5
9.9   man look ahead over .4
      man lean straight over .4
10.2  man walk to 21.4 7, 20.6 6.6, 18.5 6.5, 15.2 6.5, 13.9 6.6, 13.2 7.2, 13.12 7.72 over 7.8 face E
11.8  say man "The gear closet. Go." for 1.4
11.8  man pose point
      man glance at you for .9
13    man pose idle
18    man touch R 13.42 7.72 .5 grip over .35
18.3  door closet open over .5
      lamp 13.3 7.3 .95 radius 3.2 power 1.6 cold keep for ${(at(11.42) - 18.3).toFixed(2)}
18.6  say man "In. Whatever you hear." for 1.6
18.9  man release R over .3
      man pose explain
      man look at 13.88 7.72 .6 over .3
19.9  man pose idle
      man look at 8 6.5 .6 over .4
19    man walk to 12.95 7.4, 12.62 7.1 over 1.2 back ease inout
# the scene waits here for you to hide
${B.gate}   gate hide for ${B.wait}
# 3. they cut in at the lock, far aft; he calls into the dark, and somebody answers
${at(0.2)}   breach 3 6 for 3.4 from W
      air dark 1 over 3
${[0.3, 0.75, 1.2, 1.65, 2.1, 2.55, 3].map(n => at(n) + "   sfx cutter vol .7 at 3.5 6.5").join("\n")}
${at(0.4)}   man face W over .6
${at(1.4)}   man walk to 12.3 6.88 over .8 face W
${at(2.3)}   man hold pkg chest over 1.0
${at(3.6)}   sfx bang vol 1 at 3.5 6.5
${at(4.1)}   sfx hatch vol 1 at 3.5 6.5
${at(4.7)}   say man "I carry cargo for the Concord. You know whose." for 3.2
${at(4.7)}   man hold pkg under left over .5
      man touch R 12.08 6.74 .63 flat palm W over .5
      man lean back .5 over .6
${at(7.6)}   man release R over .5
      man lean straight over .5
      man hold pkg chest over .6
${at(8.3)}   say c1 "We know." for .8
# 4. a charge rolls in; he turns his back on it, arms round the box, and looks at your door; it goes, and he hits the door
${at(9)}   charge show
      charge slide to 11.7 6.95 0 over 1.2 ease out
      sfx clatter vol .5 at 9.6 6.6
${at(9.4)}   man look at 11.7 6.95 0.1 over .3
${at(9.9)}   man face 29 over .45
      man look at 13.88 7.72 .6 over .35
      man feel afraid 1 over .5
${at(10.1)}   man hold pkg under left over .35
      man pose hush
${at(10.3)}   say man "Not a sound." for .9
${at(11.4)}   hit 1.5 from W
      blast 11.7 6.95 .1
      sfx blast vol 1.4
      charge hide
      man hold pkg cloak
      man pose idle
      man body flung at 13.08 7.44 face E over .32 ease linear up .05
${at(11.5)}   smoke 9.6 6.5 .9 haze
${at(11.72)}   man body splat at 13.36 7.66 face E over .08 ease hit
${at(11.78)}   sfx thud vol 1.2 at 13.4 7.6
      sfx clank vol .8 at 13.4 7.6
${at(11.8)}   lamp 13.35 7.5 .85 radius 1.7 power 1.3 cold unseen keep stutter
${at(12.4)}   man body sunk at 13.3 7.66 face E over 1.3
${at(14.3)}   man body sunklook over .5
${at(14.7)}   say man "Stay." for .6
${at(15.8)}   man body sunk over .5
# 5. three come in through the smoke, fast; two take him by the collar and the arm, off the door, and down
${at(13)}   c1 at 4.2 6.5 face E
      c1 show
      c1 torch sweep
      c1 walk to 8.4 6.6, 11.2 6.9, 12.3 7.5, 12.86 7.7 over 4.1 face E
${at(13.4)}   c3 at 4 6.35 face E
      c3 show
      c3 torch on
      c3 walk to 8.4 6.4, 11.6 6.35, 12.6 6.7, 12.96 7.12 over 4 face 58
${at(14.6)}   c2 at 4 6.6 face E
      c2 show
      c2 walk to 8.4 6.5, 10.6 6.4 over 4 face E
${at(17.2)}   c3 torch off
      c1 torch off
      c1 walk to 13.05 7.62 over .3 face E
      c3 walk to 13.1 7.21 over .3 face 60
      c1 touch R man.shoulderR flat over .3
      c3 touch R man.armL grip over .35
      sfx rustle vol .8 at 13.2 7.6
${at(17.6)}   man body hauled at 12.95 7.42 face E over .4 ease inout
      c1 walk to 12.62 7.55 back over .4 ease inout face E
      c3 walk to 12.74 6.94 back over .4 ease inout face 60
${at(18)}   man body hauled at 12.35 7.15 face E over .35 ease linear
      c1 walk to 12.02 7.34 back over .38 ease linear face E
      c3 walk to 12.12 6.66 back over .38 ease linear face 60
${at(18.35)}   man body pitched at 12.05 7.08 face E over .22 ease fall
      c1 release R over .25
      c3 release R over .25
      c1 pose reachBar
      c3 pose reachBar
      c1 lean in .9 over .2
      c3 lean in .9 over .2
${at(18.4)}   c1 walk to 12.55 7.1, 12.4 6.9 over .75 face S
      c3 walk to 12.0 6.66 over .5 face S
${at(18.57)}   man body prone at 11.95 7.05 face E over .13 ease linear
${at(18.67)}   sfx thud vol 1.3 at 12 7
${at(18.68)}   man drop pkg to 12.92 7.22 over .62
${at(18.8)}   sfx clatter vol .6 at 12.8 7.2
# 6. held down: his hand goes for the box, a knee comes down on his back
${at(18.9)}   c1 stow
      c3 stow
      c1 pose idle
      c3 pose idle
      c1 lean straight over .5
      c3 lean straight over .5
${at(19.2)}   man body reach over .7
${at(19.3)}   c1 body kneelby at 12.36 6.86 face 100 over .7
      c3 body kneelon at 11.96 6.89 face 80 over .7
${at(19.8)}   c3 touch R man.wristR grip over .4
      c3 touch L man.back flat over .5
      man body pinned over .45
${at(19.9)}   c1 torch at 12.42 7.05 .1
${at(20.3)}   say c1 "Where's your runner?" for 1.2
${at(21.8)}   say man "There was only me." for 1.3
${at(22.9)}   c1 touch L man.head flat over .4
${at(23.3)}   man body pinnedup over .45
${at(23.4)}   say c1 "Somebody flew her." for 1.2
${at(24.9)}   say man "I flew her. Badly." for 1.5
${at(26.6)}   say c1 "That I believe." for 1
${at(27.2)}   c1 release L over .3
      man body pinned over .25 ease fall
# others go through to search her
${at(15.8)}   g1 at 4 6.5 face E
      g1 show
      g1 torch sweep
      g1 walk to 8.4 6.5, 10.7 6.3 over 4 face E
${at(20)}   g1 walk to 11.6 6.1, 12.6 6.4, 14.5 6.5, 18.5 6.5, 20.9 6.8 over 7.6 face E
${at(19.5)}   g2 at 4 6.6 face E
      g2 show
      g2 torch sweep
      g2 walk to 8.4 6.5, 9.7 6.3 over 4.2 face N
${at(21)}   g3 at 4 6.5 face E
      g3 show
      g3 walk to 5.4 6, 6.4 5.9 over 2.4 face E
${at(23)}   g4 at 4 6.5 face E
      g4 show
      g4 walk to 4.5 5.95 over .8 face W
# 7. the box: the second one picks it up in front of your louvres, and looks up at them
${at(23)}   c2 walk to 11.6 6.15, 12.6 6.45, 12.98 6.86 over 2 face S
${at(25.2)}   c2 take pkg cradle over 1.6
${at(27.0)}   c2 look at pkg over .6
${at(27.8)}   say c2 "It's warm." for .9
${at(28.4)}   c2 hold pkg chest over .6
${at(29)}   say c1 "Then don't wake it." for 1.3
${at(30.2)}   c2 walk to 13.1 7.2 over .7 face 65
${at(30.5)}   c2 look at 13.88 7.72 .6 over 1.1
      c2 lean in .7 over 1.4
${at(30.6)}   c1 face 5 over .5
${at(31.2)}   say g1 "Helm's empty." for 1
${at(32.8)}   say radio "Leave it. We're turning. Bring him up." off for 2.2
${at(33.4)}   c2 look ahead over .4
      c2 lean straight over .4
${at(33.7)}   c2 walk to 12.75 6.35, 10.8 6.2, 8.4 6.4, 3.6 6.5 over 10 face W
# 8. hauled up by the arms and dragged off backwards: he looks at your door until the dark has him
${at(33.8)}   c1 torch off
      c3 release both over .35
      c3 body off over .8
${at(34.1)}   c1 body off over .8
${at(34.6)}   c3 walk to 12.0 6.83 over .5 face W
${at(34.9)}   c1 walk to 12.6 6.9, 12.5 7.3, 11.97 7.31 over .7 face W
${at(35.4)}   c1 touch R man.armR flat over .5
      c3 touch L man.armL flat over .5
${at(35.7)}   man body dragged by c1 c3 over 1.6
${at(37)}   c1 walk to 10.9 7.01, 9.6 6.79, 8.4 6.74, 6 6.74, 3.4 6.74 over 8 face W
      c3 walk to 10.9 6.47, 9.6 6.25, 8.4 6.21, 6 6.21, 3.4 6.21 over 8 face W
${at(37.4)}   man body draggedlook by c1 c3 over .6
${at(38.2)}   man body draggedreach by c1 c3 over .7
${at(39.7)}   man body draggedlook by c1 c3 over .9
${at(41.5)}   man body dragged by c1 c3 over 1
${at(45)}   man hide
      c1 hide
      c2 hide
      c3 hide
# 9. the four who stay: to their posts, one with his back to your closet
# (the first comes back from the helm and holds his light on them till the door shuts on them, then turns his back on your closet)
${at(30.4)}   g1 walk to 18.5 6.5, 15.2 6.45, 13.3 6.2 over 5.6 face W
${at(34)}   g1 torch at man .5
${at(43.4)}   g1 torch on
      g1 walk to 12.95 6.6, 12.62 7.2 over 1.6 face W
${at(33)}   g2 walk to 8.4 6.5, 7.2 5.68 over 2.4 face E
      g2 torch at man .5
${at(44)}   g2 torch on
${at(45.4)}   g2 walk to 7.9 6.4, 9 6.4, 9.7 6.3 over 2 face N
${at(43.2)}   door 8 6 auto
      door 3 6 auto
${at(43.6)}   air dark 0 over 3.6
${at(45)}   say g3 "Strip it. All of it." for 1.7
${at(45.2)}   g3 walk to 5.5 6.1 over .8 face N
      g4 walk to 2.6 6.5 over 1.6 face W
${at(45.7)}   door 8 6 open
${at(47.3)}   door 8 6 auto
# the end: the four are the level's guards now (ambHoldOver), on these spots
${at(47.4)}   g1 hide
      g2 hide
      g3 hide
      g4 hide
      end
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
