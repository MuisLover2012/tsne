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
// the boarding (the flow, the closet hold and the louvres are js/18z-ambush.js; every time the game itself needs is in AMBUSH_DATA.blast).
// Beats: you come to at the helm and are sent aft; he opens the closet and waits in the cabin (the scene waits at gate `hide` for you);
// the cutter at the lock, the charge, he goes down in front of your louvres; three boarders come in, kneel, lift him between two
// (guns slung) and carry him out; two search, one lights the closet; the last two come in and the four who stay go to their posts.
(() => {
  const B = AMBUSH_DATA.blast,
    G = B.gate,
    at = n => +(G + n).toFixed(2); // a time after the gate opens
  addLifeScene(`
scene ambush-blast "Boarded"
cast man = ${AMBUSH_MAN} at 22.36 6.75 face E name "Stranger" voice muffled
cast pkg = item package at 22.36 6.75
cast charge = item charge at 8.9 6.55 hidden
cast c1 = look "{'suit':14,'dark':0,'acc':2,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0,'collar':'high'}" at 2.5 6.5 face E hidden armed name "Spacer"
cast c2 = look "{'suit':14,'dark':15,'acc':2,'belt':15,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':1,'glove':0}" at 2.5 6.5 face E hidden armed name "Spacer"
cast c3 = look "{'suit':14,'dark':0,'acc':2,'belt':14,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0}" at 2.5 6.5 face E hidden armed name "Spacer"
cast g1 = ${AMBUSH_G[0]} at 2.4 6.5 face E hidden armed torch name "Spacer"
cast g2 = ${AMBUSH_G[1]} at 2.4 6.5 face E hidden armed torch name "Spacer"
cast g3 = ${AMBUSH_G[2]} at 2.4 6.5 face E hidden armed name "Spacer"
cast g4 = ${AMBUSH_G[3]} at 2.4 6.5 face E hidden armed name "Spacer"
cast radio = look "{'suit':14}" at 18.5 6.8 hidden voice radio name "Radio"
# 1. coming to at the helm: red emergency light in a few pools, a panel sparking, thin smoke, the alarm running down; he stands at your shoulder
0     door 3 6 shut
      door 8 6 open
      door 14 6 open
      door 18 6 open
      lights red over .1
      sparks 22.5 5.02 1.0
      smoke 21 6.5 .9 haze
      lamp 19.8 6.45 0.9 radius 1.8 power 1.1 red
      lamp 22.15 6.95 0.9 radius 1.7 power 0.6 cold unseen keep for 9
      man hold pkg cloak
      man feel afraid .5
      man face E over .1
      man look at 22.9 6.5 1.1 over .1
      man touch R 22.42 6.8 0.85 grip over .1
0.2   sfx klaxon vol .4
1.6   sfx klaxon vol .3
3     sfx klaxon vol .2
3.1   say man "Runner." for 1.0
4.6   sfx klaxon vol .12
4.8   say man "Runner. Up." for 1.4
${B.clang[0]}   sfx clank vol 1.4
${B.clang[0] + 0.1}   sfx boom vol .8
${B.clang[1]}   sfx clank vol 1.6
${B.clang[1] + 0.1}   sfx boom vol 1
7.7   say man "They are on the hull." for 1.5
8.2   man look at 19.5 6.5 1.3 over .6
# 2. he hides you: you stand; he goes aft with the package and opens the closet
8.3   man release R over .4
9.2   say man "They want what I carry. They will take the ship to have it." for 3.6
13    say man "They do not know your face. Keep it so. Hide." for 3.4
14    man look ahead over .4
14.1  man walk to 20.6 6.5, 18.5 6.5, 15.2 6.5, 13.7 6.6, 13.12 7.3, 13.12 7.72 over 8.0 face E
22    man face E over .3
      man touch R 13.42 7.72 .5 grip over .4
${B.closet.from}  door closet open over .6
22.8  say man "In. Whatever you hear." for 1.6
23.2  man release R over .4
23.4  man walk to 12.9 7.3, 12.3 7.15 over 3.0 face W
26.5  man face W over .5
      man hold pkg front over .6
# the scene waits here for you to hide
${G}   gate hide for ${B.wait}
# 3. the cutter at the lock, far aft; he calls into the dark
${at(0.5)}   breach 3 6 for 3.6 from W
${at(0.6)}   sfx cutter vol .7 at 3.5 6.5
${at(1.1)}   sfx cutter vol .7 at 3.5 6.5
${at(1.6)}   sfx cutter vol .7 at 3.5 6.5
${at(2.1)}   sfx cutter vol .7 at 3.5 6.5
${at(2.6)}   sfx cutter vol .7 at 3.5 6.5
${at(4.1)}   sfx bang vol 1 at 3.5 6.5
${at(4.6)}   sfx hatch vol 1 at 3.5 6.5
${at(5.2)}   say man "I carry cargo for the Concord. You know whose." for 3.6
# 4. something small rolls in from the hold door; the charge; he goes down
${at(9)}   charge show
      charge slide to 11.85 7.15 0 over 1.5 ease out
${at(9.1)}   sfx clatter vol .5 at 9.6 6.6
${at(9.9)}   man look at 11.85 7.15 0.1 over .4
${at(11.2)}   man feel afraid .8
${B.bang}   hit 1.5 from W
      sfx blast vol 1.4
      charge hide
      man knock to 12.7 6.2
      man drop pkg to 11.45 6.85 over .9
${B.bang + 0.2}   smoke 8.8 6.5 .9 haze
# 5. they come: torch beams first, through the smoke; three in with their weapons up; one kneels at his head, one takes the package
${at(13)}   c1 show
      c1 at 3.8 6.5 face E
      c1 torch sweep
      c1 walk to 8.3 6.6, 10.0 6.75, 11.1 6.85 over 7.4 face E
${at(14)}   c3 at 3.8 6.4 face E
      c3 show
      c3 torch on
      c3 walk to 8.5 6.25, 10.4 6.1, 12.35 6.15 over 7.0 face 58
${at(15)}   c2 at 3.8 6.6 face E
      c2 show
      c2 torch on
      c2 walk to 8.5 6.6, 10.3 6.75, 11.15 7.3, 11.65 7.62 over 7.4 face E
${at(21)}   c3 torch off
      c2 torch off
${at(21.2)}   c3 pose crouch
      c3 touch R man.head over .9
${at(22.4)}   say c3 "Breathing." for 1.2
${at(22.6)}   c3 release R over .4
      c1 take pkg over 1.3
${at(24.2)}   say c1 "This is it." for 1.4
${at(26)}   say c1 "Legs." for 1
# 6. the lift, between two: guns slung first
${at(24.6)}   c1 walk to 11.5 7.5, 12.8 7.5, 13.25 6.55 over 3.4 face 168
${at(26.2)}   lamp 12.9 7.2 0.9 radius 3.6 power 0.95 cold unseen keep for 9.6
${at(28.2)}   c1 torch on
${at(26.4)}   c2 stow
      c3 stow
      c3 pose idle
${at(27)}   c2 carry man with c3 over 3.6
${at(30.8)}   c2 walk to 10.9 7.0, 9.7 6.55, 8.6 6.5, 6.0 6.5, 3.4 6.5 over 10.0 face W
${at(33.6)}   c1 walk to 12.2 6.45, 10.5 6.5, 7.0 6.5, 3.6 6.5 over 8.4 face W
${at(41.3)}   c2 hide
      c3 hide
      man hide
${at(42.5)}   c1 hide
# 7. the search
${at(43.1)}   door 3 6 open over .4
      sfx hatch vol 1 at 3.5 6.5
${at(43.5)}   g1 show
      g1 torch sweep
      g1 walk to 3.6 6.5, 8.9 6.5, 12.6 6.4, 15.2 6.5, 20.9 6.8 over 14.6 face E
${at(44.3)}   g2 show
      g2 torch sweep
      g2 walk to 3.6 6.6, 8.9 6.7, 12.45 7.3 over 7.4 face E
${at(51.9)}   g2 face 16 over .4
      g2 torch on
${at(53.5)}   g2 torch sweep
${at(54.1)}   g2 face W over .8
${at(57.9)}   say g1 "Helm's empty." for 1.4
${at(59.9)}   say radio "We have him. Leave the runner. Dead ship." off for 3.2
${at(61.9)}   g1 torch off
      g2 torch off
      g1 walk to 19.0 6.5, 17.3 6.5 over 3.0 face W
${at(62.4)}   g2 walk to 11.2 6.3 over 1.4 face E
${at(63.9)}   g3 show
      g3 walk to 3.6 6.5, 8.9 6.5, 5.6 6.5 over 7 face E
${at(64.7)}   g4 show
      g4 walk to 3.0 6.5, 2.6 6.5 over 2.2 face E
${at(66.9)}   say g3 "Strip it. All of it." for 1.8
${at(68.9)}   door 3 6 auto
      door 8 6 auto
      door 14 6 auto
      door 18 6 auto
# the end: the four are the level's guards now (js/18z-ambush.js ambHoldEnd), on these spots
${at(70.9)}   g1 hide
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
addLife("runner-boarded", [{ scene: "ambush-blast", event: "ambush-blast", held: true, story: true }]);
