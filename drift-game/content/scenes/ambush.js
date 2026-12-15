// ===== the ambush's cutscenes (the flow is js/18z-ambush.js, the data content/ambush.js; how to write one: CUTSCENES.md) =====
// aboard Runner Seven, up to the helm, and casting off (adapted from opening1b)
addScene(`
scene ambush-aboard "Runner Seven"
level runner
grade cold .6
then ambush-launch
hide guards
cast you  = you at 2 6.5 face E name "Runner"
cast hood = look "{'suit':15,'dark':0,'cowl':15,'acc':15,'coat':true,'mask':'wrap','maskc':15,'belt':0,'skin':13,'glove':0,'clasp':4}" at 2 6.5 face E hidden name "Stranger" voice muffled
cast pkg  = item package at 2 6.5

0     fade in 1.5
0     bars on 0
0     door 3 6 open
0     door 8 6 open
0     door 14 6 open
0     door 18 6 open
0     hood hold pkg cloak
0     you feel proud .5
0     hood feel wary .6
0     cam at 7.75 7.35 h .5 look 3.5 6.5 .55 zoom 1.2
0.3   sfx hatch
0.8   you walk to 5.6 6.5, 8.5 6.5, 10.86 6.38 speed .85
2.4   hood show
2.4   hood walk to 5.6 6.5, 8.5 6.5, 10 6.62 speed .8
3.2   say you "Runner Seven. She's old, but she's mine."
7.6   cam at 12.07 7.16 h .6 look 10.57 6.44 .58 zoom 1.2 push .03
0     lamp 10.71 6.74 .9 radius 2.2 power .5 cold unseen keep
0     lamp 21.9 6.56 .9 radius 2 power .5 cold unseen keep
0     lamp 21.3 6.14 .9 radius 1.2 power .5 warm unseen keep
8.4   hood react lookaround for 2.6
12    you look at hood over .5
13.4  hood face N over 1.2
14    say hood "And it flies?" for 2
16.2  you face hood over .6
16.4  say you "Every day so far." for 2
18.4  door 3 6 shut
18.6  you walk to 14.5 6.5, 16.5 6.5 speed .9
19.4  hood face E over .5
19.6  hood walk to 14.5 6.5, 15.75 6.5 speed .85
21.6  cam at 22.9 7.22 h .66 look 20.2 6.38 .58 zoom 1.1
21.6  you at 18.6 6.5 face E
21.6  hood at 17.7 6.5 face E
21.7  you walk to 21.7 6.5 speed .9
21.7  hood walk to 20.6 6.02 speed .8 face E
25.3  you at 22.75 6.5 face E
25.3  you pose sit
26    cam at 22.2 7.25 h .62 look 22.9 6.1 .55 zoom 1.2
26.4  say you "Sit down. Strap in." for 2
28.2  hood face you over .4
28.6  cam medium hood
28.8  say hood "I will stand." for 1.8
31    cam at 21.55 6.98 h .74 look 23.6 6.32 .6 zoom 1.15 push .03
31.2  you look at 23.4 6.5 .45 over .4
31.2  you touch L 23.02 6.3 .43 flat over .5
31.3  you touch R 23.02 6.7 .43 flat over .5
31.6  say you "Deck control, Runner Seven. Casting off."
34.6  sfx gear
34.8  cam shake .12 for .8
34.8  hood react startle for .7
35.6  you look free
36    cam at 22.2 7.25 h .62 look 22.9 6.1 .55 zoom 1.3
36.4  say hood "How long to the Concord?" off
39    say you "Six hours. If the lanes stay quiet."
42.2  cam close hood
42.4  you look at hood over .5
42.6  say you "So what's in the box?" off for 2.2
44.9  hood look away over .6
45.2  say hood "No questions. That was the arrangement." for 3
48.4  cam at 19.6 6.5 h .8 look 23.6 6.5 .7 push .05
50.2  fade out 1.2
>     end
`);
// out of the dock and up the lane: the calm before
addScene(`
scene ambush-launch "Up the lane"
place space
grade cold .7
fleet seed 3
concord at 26000 900 2400 radius 800
cast home   = ship hauler at 0 30 0 face E
cast runner = ship runner at -4 17 -2 face E name "Runner"
cast hulkA  = ship hulkA at 300 22 74 face 8
cast hulkB  = ship hulkB at 440 -70 36 face 352
cast hulkC  = ship hulkC at 170 95 6 face 4
cast hood   = ship raider at 0 0 -900 hidden name "Stranger" voice muffled

0     fade in 1.5
0     bars on 0
0     cam at 30 -24 1 look runner zoom 1.25
1     runner fly to 14 12 -2, 50 2 3 over 5.4 ease in
6.2   cam at 190 -120 46 look 20 10 0 zoom 1.1
6.4   runner fly to 300 13.8 30 speed 22
>     runner fly to 350 0 24, 400 28 40, 450 6 52, 500 30 46, 560 16 56, 620 24 62 speed 26
9.6   cam follow runner dist 13 up 1.6
10    say runner "Six hours of quiet. You can sit down, you know." off
13.6  cam orbit runner radius 20 from N turn 4 up 1.5
13.9  say hood "I prefer to watch." off for 2.2
17.5  fade out 1.8
>     end
`);
// the blast: inside the dying runner the hit throws everyone apart; you land behind the low wall, the man is thrown aft and
// the boarders take him (the breach and the two-person carry are those of opening3), then four spread out to strip her
addScene(`
scene ambush-blast "Thrown apart"
level runner-boarded
hide guards
then ambush-taken
cast you      = you at 22.75 6.5 face E pose sit name "Runner"
cast stranger = look "{'suit':15,'dark':0,'cowl':15,'acc':15,'coat':true,'mask':'wrap','maskc':15,'belt':0,'skin':13,'glove':0,'clasp':4}" at 20.7 6.02 face E name "Stranger" voice muffled
cast pkg      = item package at 20.7 6.02
cast c1 = look "{'suit':14,'dark':0,'acc':2,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0,'collar':'high'}" at 2.3 6.5 face E armed hidden torch name "Spacer"
cast c2 = look "{'suit':15,'dark':0,'acc':2,'belt':14,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':1,'glove':0}" at 2.3 6.5 face E armed hidden torch name "Spacer"
cast c3 = look "{'suit':14,'dark':0,'acc':2,'belt':14,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0}" at 2.3 6.5 face E armed hidden name "Spacer"
cast g1 = look "{'suit':14,'dark':0,'acc':2,'build':2,'collar':'high','helmet':0,'visor':0,'bulk':false,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'glove':0}" at 2.3 6.5 face E armed hidden torch name "Spacer"
cast g2 = look "{'suit':15,'dark':0,'acc':2,'belt':14,'build':1,'helmet':0,'visor':0,'bulk':false,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'glove':0}" at 2.3 6.5 face E armed hidden torch name "Spacer"
cast g3 = look "{'suit':14,'dark':15,'acc':2,'build':2,'collar':'high','hood':15,'helmet':0,'visor':0,'bulk':false,'mask':'breather','maskc':15,'goggles':0,'goggleGlow':2,'glove':0}" at 2.3 6.5 face E armed hidden name "Spacer"
cast g4 = look "{'suit':15,'dark':0,'acc':2,'belt':0,'build':2,'collar':'high','helmet':0,'visor':0,'bulk':false,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'glove':0}" at 2.3 6.5 face E armed hidden name "Spacer"
cast radio = look "{'suit':14}" at 12.9 7.38 hidden voice radio name "Radio"

# the helm, the alarms, the red light
0     fade in 1
0     bars on 0
0     lights red over .1
0     sparks 20.5 7.34 .7
0     door 8 6 open
0     door 14 6 open
0     door 18 6 open
0     stranger hold pkg
0     lamp 22 6.56 .8 radius 2 power .6 red unseen
0     lamp 12 6.68 .9 radius 3.4 power .8 cold unseen keep
0     lamp 5.5 6.5 .8 radius 3.4 power 1 red unseen
0     lamp 9.5 6.5 .8 radius 3 power .7 cold unseen
0     lamp 15 6.5 .8 radius 3 power .6 red unseen
0     you feel tense
0     stranger feel afraid .6
0     you touch L 23.02 6.3 .43 grip
0     you touch R 23.02 6.7 .43 grip
0     cam at 22.2 7.25 h .62 look 22.9 6.1 .55 zoom 1.2
0.8   say you "Both drives gone. Guns gone." for 2.2
3     stranger face you over .4
3.1   cam medium stranger
3.3   say stranger "They are not here for the ship." for 2.2
5.6   cam at 21.55 6.98 h .74 look 22.8 6.3 .6 zoom 1.2
5.7   you look at stranger over .4
5.8   say you "Brace!" for 1
# the big hit: everyone is thrown, you forward into the corner, him far aft
7     hit 1.5 from W
      sparks 22.3 5.0 .6
      cam at 21.0 7.1 h .6 look 22.4 5.8 .4 zoom 1.1
      stranger drop pkg to 6.6 5.8 over .9
7.1   you release both over .1
      you at 22.1 6.5 face E
      you pose idle
7.2   you walk to 22.15 5.45 speed 2.4 back ease stumble over .7
      stranger walk to 17 6.5, 8 6.3, 5.9 6.3 back ease stumble over 1.2
7.6   breach 3 6 for 2.8 from W
8.2   you pose crouch
      you face W over .4
8.3   stranger face W over .2
8.5   stranger knock
# from behind the wall, down the length of the ship: the man lying aft, the cutters at the lock
8.6   cam at 22.5 6.02 h .45 look 5.5 6.4 .35 zoom 2.4
9.6   cam at 8.06 6.9 h .45 look 3.5 6.5 .55
10.4  sfx knock vol 1.2
      cam shake .3 for .8
      c1 show
      c1 walk to 4.2 6.5, 4.9 6.4 speed 1.5 face E
10.9  c2 show
      c2 walk to 4.2 6.5, 4.5 7.1, 6.7 7.0, 6.8 6.4 speed 1.5 face W
11.1  cam at 22.5 6.02 h .45 look 5.5 6.4 .35 zoom 2.4
11.4  c3 show
      c3 walk to 4.2 6.5, 4.6 5.7, 6.6 5.7 speed 1.4 face E
11.9  g1 show
      g1 walk to 4.2 6.5, 4.5 7.1, 7 7.2, 8.95 6.5, 14.5 6.5, 18.2 6.5 speed 1.5 face E
12.4  g2 show
      g2 walk to 4.2 6.5, 4.5 7.1, 7 7.2, 8.95 6.5, 11.4 6.8, 13 6.9 speed 1.5 face E
12.9  g3 show
      g3 walk to 4.2 6.5, 4.5 7.1, 7.2 7.1 speed 1.3 face N
13.4  g4 show
      g4 walk to 4.2 6.5, 4.5 7.2 speed 1.2 face E
14.2  cam at 7.7 6.2 h .6 look 5.5 6.35 .35 zoom 1.1
14.6  say c1 "That's him. Lift." for 1.8
16.4  c3 take pkg
17    c2 carry stranger with c1 over 1.5
17.8  c3 walk to 4.2 6.5, 2.25 6.5 speed 1.8
18.6  c2 walk to 4.2 6.5, 2.25 6.5 speed 1.4
18.8  cam at 22.5 6.02 h .45 look 4 6.5 .35 zoom 2.4
20.6  say radio "Got him. Strip the rest." off for 2
# the four left aboard spread through the ship
20.8  c3 hide
      pkg hide
22.4  c2 hide
      c1 hide
      stranger hide
22.6  g3 pose work
      cam at 9.2 6.5 h .6 look 6.5 7.0 .5 zoom 1.1
25    g2 face S over .5
      g2 pose work
      say g3 "Nothing in here but rags." for 2
26.4  cam at 22.5 6.02 h .45 look 14.5 6.5 .5 zoom 1.8
28    g1 torch sweep
      say g1 "Check the cockpit." for 1.6
      g1 walk to 18.2 6.4 speed .5 face W
29.8  g1 walk to 17.3 6.2 speed .7 face W
      g2 pose idle
      g2 walk to 11.2 6.3 speed .8 face E
30    g3 walk to 5.6 6.5 speed .8 face E
31    g4 walk to 2.6 6.5 speed .8 face E
31.4  cam at 22.9 5.95 h .42 look 15 6.3 .45 zoom 1.9
36    fade out .8
>     end
`);

// outside: the dead runner drifts, a raider latched on her flank lets go and takes the man to their big ship (opening2's shots)
addScene(`
scene ambush-taken "Taken"
place space
grade cold .7
fleet seed 3
concord at 26000 900 2400 radius 800
cast big     = ship deckship at 560 300 60 face S name "Raider ship" voice radio
cast runner  = ship runner at 712 -44 45 face E name "Runner"
cast raider  = ship raider at 716 -47.6 46.2 face E name "Raider" voice radio
cast hulkA   = ship hulkA at 300 22 74 face 8
cast hulkB   = ship hulkB at 440 -70 36 face 352

0     fade in 1
0     bars on 0
0     runner dead over .1 tumble 1.5
0     runner blast part engine size .6
0     cam at 720 -57 49 look runner zoom 1.25 push .25
2.2   say raider "We have him. Leave the courier. She's dead weight." off for 3
3     sfx hatch vol 1.4
3.2   cam shake .25 for .5
3.4   raider fly to 722 -62 52, 700 0 58, 640 120 60, 590 200 60 over 8 ease in
4.6   cam at 735 -90 55 look raider zoom 1
6.4   cam at 660 40 110 look raider zoom 1.3
11.6  fade out 1.2
>     end
`);
