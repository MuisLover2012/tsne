// ===== the ambush's people, acting round you in first person (life scenes, LIFE.md; the flow is js/18z-ambush.js) =====
// No cutscenes: you are the one standing in the ship. aboard: the Stranger meets you at the lock and walks up ahead of you to
// the helm. blast: the ship is crippled and red, the hit throws him down in the lane in front of your hiding place, the boarders cut in, take
// the package and carry him out between two through the doors, one sweeps the helm with a torch, and four stay to strip her (they
// end on the guards' spots of content/ambush.js, which spawns them when this scene ends). Everyone keeps to the walkway (y 5.9 to 7.1).
const AMBUSH_MAN = `look "{'suit':15,'dark':0,'cowl':15,'acc':15,'coat':true,'mask':'wrap','maskc':15,'belt':0,'skin':13,'glove':0,'clasp':4}"`;
// the boarders who stay are the guards of content/ambush.js, in the same clothes
const AMBUSH_G = LEVELS["runner-boarded"].setups[0].foes.map(f => `look "${JSON.stringify(f.wear).replace(/"/g, "'")}"`);
const AMBUSH_SP = `'helmet':0,'visor':0,'bulk':false,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'glove':0`;
addLifeScene(`
scene ambush-aboard "Aboard Runner Seven"
cast man = ${AMBUSH_MAN} at 4.6 6.1 face W name "Stranger" voice muffled
cast pkg = item package at 4.6 6.1
0     door 3 6 open
0     door 8 6 open
0     door 14 6 open
0     door 18 6 open
0     man hold pkg cloak
0     man feel wary .5
0.2   man look at 2.4 6.5 1.45
0.7   say man "That's her?" for 1.4
2.4   man face E over .6
2.7   man walk to 6.0 6.5, 9.2 6.5 over 3.1 face E
5.8   man react lookaround for 2.2
6.2   say man "You live here." for 1.6
8.2   man walk to 13.0 6.5 over 2.9 face E
11.1  man look at 12.6 5.4 1.2 over .5
11.2  say man "Patches on patches." for 1.9
13.3  man look ahead over .4
13.4  man walk to 17.0 6.5 over 2.7 face E
16.4  say man "And it flies?" for 1.5
16.6  man react lookaround for 1.6
18.2  say man "It had better." for 1.5
19    man walk to 19.2 6.5, 20.6 6.45 over 2.2 face E
21.4  man face E over .5
22    door 3 6 auto
      door 8 6 auto
      door 14 6 auto
      door 18 6 auto
`);
addLifeScene(`
scene ambush-blast "Thrown apart"
cast man = ${AMBUSH_MAN} at 22.36 6.75 face E name "Stranger" voice muffled
cast pkg = item package at 22.36 6.75
cast c1 = look "{'suit':14,'dark':0,'acc':2,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0,'collar':'high'}" at 2.5 6.5 face E hidden armed name "Spacer"
cast c2 = look "{'suit':15,'dark':0,'acc':2,'belt':14,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':1,'glove':0}" at 2.5 6.5 face E hidden armed name "Spacer"
cast c3 = look "{'suit':14,'dark':0,'acc':2,'belt':14,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0}" at 2.5 6.5 face E hidden armed name "Spacer"
cast g1 = ${AMBUSH_G[0]} at 2.4 6.5 face E hidden armed torch name "Spacer"
cast g2 = ${AMBUSH_G[1]} at 2.4 6.5 face E hidden armed torch name "Spacer"
cast g3 = ${AMBUSH_G[2]} at 2.4 6.5 face E hidden armed name "Spacer"
cast g4 = ${AMBUSH_G[3]} at 2.4 6.5 face E hidden armed name "Spacer"
cast radio = look "{'suit':14}" at 18.5 6.8 hidden voice radio name "Radio"
# 1. the helm, already crippled: the lamps die, the red light breathes, a panel sparks, smoke, an alarm running down
0     door 3 6 shut
      door 8 6 open
      door 14 6 open
      door 18 6 open
      lights red over 1.2
      sparks 22.5 5.02 1.0
      smoke 21 6.5 .9 haze
      lamp 19.8 6.45 0.9 radius 1.8 power 1.5 red
      lamp 19.9 6.2 1.3 radius 1.4 power .7 warm unseen keep
      man hold pkg cloak
      man feel afraid .6
      man touch R 22.42 6.8 0.85 grip over .7
0.2   sfx klaxon vol .35
0.4   man look at 23.4 6.5 1.4 over .5
0.8   focus man zoom .1 slow 1 near 24
1     say man "They are not here for the ship." for 2.2
1.8   sfx klaxon vol .28
3     say man "Brace." for .8
      man look at 22.75 6.5 1.2 over .3
3.3   sfx klaxon vol .2
3.4   man release R over .3
3.6   focus off
3.5   man hold pkg front over .4
# 2. the hit: thrown aft through the cockpit door, the package ahead of him; black, and you come to as he goes down
4     hit 1 from E
      sfx blast vol 1.3
      man react stumble
      man walk to 19.65 6.55 back ease stumble over 2.5
      man drop pkg to 17.15 6.6 over 1.1
5.3   sfx knock vol .8 at 17.15 6.6
6.5   man face W over .5
7     sfx boom vol .9
7.1   man knock toward E
7.4   sfx thud vol .8 at 19.8 6.5
# 3. they come: the cutter at the lock, then torch beams up the lane
7.6   breach 3 6 for 2.0 from W
7.6   sfx cutter vol .7 at 3.5 6.5
8.1   sfx cutter vol .7 at 3.5 6.5
8.6   sfx cutter vol .7 at 3.5 6.5
9.1   sfx cutter vol .7 at 3.5 6.5
9.6   sfx bang vol 1 at 3.5 6.5
10.4  sfx hatch vol 1 at 3.5 6.5
10    c1 show
      c1 torch sweep
      c1 walk to 4.5 6.5, 9.0 6.5, 14.8 6.5, 16.8 6.62 over 5.0 face E
11.4  c3 show
      c3 torch on
      c3 walk to 5.0 6.4, 10.0 6.6, 15.6 6.5, 18.6 6.5, 19.1 6.4, 19.8 6.2, 20.65 6.2, 20.55 6.62 over 8.4 face E
12.4  c2 show
      c2 torch on
      c2 walk to 5.0 6.6, 10.5 6.4, 16.0 6.6, 18.6 6.5 over 7.8 face E
# 4. the package, then him
15.2  c1 take pkg over 1.2
      say c1 "Got the box." for 1.4
16.6  c1 walk to 18.6 6.5, 19.3 7.0, 20.3 7.25, 21.0 7.35 over 3.2 face E
19.6  c3 torch off
      c2 torch off
19.9  c3 face W over .5
      c3 touch L man.head over .9
20.7  say c3 "He's breathing." for 1.6
21.6  say c3 "Legs." for .8
21.8  c3 release L over .4
21.5  c2 walk to 19.05 6.5 over .6 face E
22.4  focus man c2 c3 zoom .3 slow 1 near 24
      c2 carry man with c3 over 3.6
# 5. out through the doors to the lock, feet first
26.0  c2 walk to 17.4 6.5, 14.5 6.5, 8.5 6.5, 3.4 6.5 over 7.0 face W
33.1  c2 hide
      c3 hide
      focus off
# 6. the sweep: the one left comes to the helm with his torch, then the radio
27.5  c1 torch sweep
      c1 walk to 20.9 6.9 over 1.2 face E
30    say c1 "Helm's empty." for 1.4
31.4  say radio "We have him. Leave the runner. Dead ship." off for 3.2
32.6  c1 torch off
      c1 walk to 19.5 7.0, 18.5 6.5, 14 6.5, 3.4 6.5 over 5.0 face W
37.8  c1 hide
# four stay: through the lock again, spread out, and end on the guards' spots
37.6  door 3 6 open over .4
      sfx hatch vol 1 at 3.5 6.5
38.2  g1 show
      g1 walk to 3.6 6.5, 8.9 6.5, 16.2 6.5, 17.3 6.5 over 6.5 face W
39.2  g2 show
      g2 walk to 3.6 6.5, 8.9 6.5, 11.2 6.3 over 4.8 face E
40.2  g3 show
      g3 walk to 3.6 6.5, 5.6 6.5 over 2.4 face E
41.2  g4 show
      g4 walk to 2.6 6.5 over 0.8 face E
42.7  say g1 "Strip it. All of it." for 1.8
45.2  door 3 6 auto
      door 8 6 auto
      door 14 6 auto
      door 18 6 auto
`);
addLife("runner-launch", [{ scene: "ambush-aboard", event: "ambush-aboard" }]);
addLife("runner-boarded", [{ scene: "ambush-blast", event: "ambush-blast", held: true }]);
