// ===== the cutscenes themselves: one addScene per scene, in the script format of CUTSCENES.md =====
// Play one with playScene("name") or open index.html#cut=name. Check one without playing it:
//   node drift-game/tools/cutscene.js name        (timeline, warnings and a contact sheet in /tmp)
// The tool calls cutTimeline, cutCheck and cutSeek (18m) in the page; smoke plays this scene through.

// the demo: you come into the market, and Pell hands you a sealed parcel to carry to the Loading Bay
addScene(`
scene parcel "A parcel for the courier"
cast you  = you  at 7.9 20.5 face W name "Courier"
cast pell = pell at 1.95 25.6 face E pose sit
cast dace = dace at 5.6 19.6 face S
cast quay = quay at stall
mark inside 5.3 21.3
mark meet   3.8 23.6
mark out    8.6 20.5
hide guards
ambience market

0     fade in 1.5
0     bars on 0
0     title "Drift" "a parcel for the courier" for 3.4
0     cam at 3.6 23.4 h .68 look you
0.4   you walk to inside, meet speed 1.1
3.6   cam medium dace left over 1
3.7   dace face you over .5
4.4   say dace "Courier. Pell's been waiting since second shift."
>0.1  cam two you pell over 1.2
      dace pose cross
      pell walk to you
>     say pell "You're the one who runs to the Loading Bay?"
>0.1  cam over pell you
      say you "If the fare's right."
>0.2  cam close pell
      pell pose parcel
      say pell "Then take this. It's sealed. Nobody opens it, not even you."
>     cam over you pell dist .8 over .6
      say pell "Not the Unvoted. Not the Council's runners. Nobody."
>0.2  cam close you left push .05
      say you "Sealed costs extra."
>     cam over you pell dist .8
      you pose give
      pell pose shrug for 1.6
      say pell "It's paid. Twice."
>0.1  cam two pell you left zoom 1.4
      you pose parcel
      pell pose idle
+1    dace face E over .6
+0.4  cam medium dace over 1
+0.6  dace pose point for 2.6
      say dace "Back way's clear. Go, before the roll call."
>     cam over pell you left dist 1 over 1.5
      you walk to inside, 7.5 20.5, out speed 1
+0.8  pell pose wave for 2.4
+1.2  fade out 1.6
>     end
`);

// a ship going by: a courier's runner sweeps past the station's hull while a hauler crawls along far off
addScene(`
scene flyby "A ship going by"
place space
cast hauler = ship hauler at 40 125 -60 face E
cast runner = ship runner at 95 10 14 face W
mark eye 23 40 40

0     fade in 2
0     bars on 0
0     hauler fly to 130 105 -70 over 20
0     cam at eye look runner
0     runner fly to 32 50 4, -25 92 -14, -70 130 -40 speed 11
5.6   cam follow runner over 1.4
9.6   cam at eye look runner zoom 1.6 over 1.5
13.5  fade out 1.8
>     end
`);

// the opening, scene 1: a small, smoky club on the runners' deck, a band playing under the lamps on its low stage; a
// runner slumped at the bar takes a hooded stranger's package for the Concord
addScene(`
scene opening1 "Drift: the club on the runners' deck"
level runners-deck
grade cold .4
grade warm .75
then opening1b
hide guards
ambience club
music smoky at 11.8 6.1
cast you  = you at 5 3.62 face N pose perch+slump name "Runner"
cast hood = look "{'suit':15,'dark':0,'cowl':15,'acc':15,'coat':true,'mask':'wrap','maskc':15,'belt':0,'skin':13,'glove':0,'clasp':4}" at 0.4 6.5 face E hidden name "Stranger" voice muffled
cast pkg  = prop package at 0.4 6.5 0.4 hidden
mark stand 4.45 3.7
mark spot 4.57 3.5 .468
mark deal 4.62 3.74
# behind the bar
cast keep = look "{'suit':9,'dark':15,'acc':13,'skin':3,'hair':0,'style':'buzz','belt':14,'hand':'rag'}" at 6.35 2.62 face S name "Barkeep"
# the band, up on the stage under the lamps
cast keyp = look "{'suit':1,'dark':0,'acc':4,'skin':3,'hair':0,'style':'bald','collar':'high'}" at 12.3 4.8 face 190 pose sit up .125
cast horn = look "{'suit':15,'dark':0,'acc':2,'skin':12,'hair':0,'style':'buzz','hand':'horn','coat':true}" at 11.5 6.15 face W up .125
cast bassp = look "{'suit':0,'dark':15,'acc':3,'skin':4,'hair':15,'style':'long'}" at 12.35 7.3 face W up .125
cast drum = look "{'suit':14,'dark':0,'acc':13,'skin':4,'hair':0,'style':'ponytail','hand':'brushes'}" at 12.75 6.3 face W pose sit up .125
# the room: at the bar, at the tables, in the booths, by the stage
cast p1   = look "{'suit':14,'dark':0,'acc':3,'skin':12,'hair':15,'style':'long','coat':true,'hand':'glass'}" at 8.5 3.62 face N pose perch+bar
cast p2   = look "{'suit':7,'dark':15,'acc':13,'skin':4,'hair':0,'style':'bald','collar':'high'}" at 9.45 3.62 face NW pose perch+bar
cast smk  = look "{'suit':2,'dark':0,'acc':13,'skin':12,'hair':0,'style':'bun','hand':'cig'}" at 7.5 5.5 face W pose sit
cast p3   = look "{'suit':15,'dark':14,'acc':2,'skin':13,'hair':14,'style':'buzz','hood':14,'hand':'glass'}" at 3.75 5.65 face E pose sit
cast p4   = look "{'suit':8,'dark':0,'acc':14,'skin':3,'hair':0,'style':'crest','strap':0}" at 9.45 5.8 face W pose sit+table
cast b1   = look "{'suit':3,'dark':0,'acc':15,'skin':4,'hair':0,'style':'long','hand':'cig'}" at 3.45 8.45 face N pose sit
cast b2   = look "{'suit':14,'dark':15,'acc':1,'skin':12,'hair':15,'style':'buzz'}" at 3.95 8.45 face N pose sit+table
cast b3   = look "{'suit':0,'dark':14,'acc':7,'skin':13,'hair':0,'style':'bald','coat':true,'hand':'glass'}" at 8.5 8.45 face N pose sit
cast lean = look "{'suit':15,'dark':0,'acc':3,'skin':4,'hair':0,'style':'buzz','coat':true,'collar':'high'}" at 10.35 7.55 face NE pose cross

# everyone's life, from the start: the band playing, heads going with it, glasses and cigarettes
0     pkg show
0     hood hold pkg cloak
0     keyp loop sit+keysA sit+keysB sit+keysA sit+keysA every .55 bob .015
0     horn loop hornA hornB hornA hornB every .44 bob .045
0     bassp loop bassA bassB every .55 bob .02
0     drum loop sit+drumA sit+drumB every .275 bob .02
0     keep loop polishA polishB every .5
0     p1 loop perch+bar perch+bar perch+drink perch+bar every 1.9
0     p2 loop perch+bar perch+bar every 1.1 bob .02
0     smk loop sit+rest sit+lips sit+rest sit+rest sit+rest every 1.6
0     p3 loop sit+table sit+lips sit+table sit+table every 2.3
0     p4 loop sit+table sit+table every .55 bob .03
0     b1 loop sit+rest sit+rest sit+lips sit+rest every 1.4
0     b2 loop sit+table sit+table every 1.1 bob .02
0     b3 loop sit+table sit+lips sit+table sit+table sit+table every 2
0     lean loop cross cross every .55 bob .025
0     lamp 4.75 4.3 0.95 radius 1.5 power .45 unseen keep
0     lamp 6.3 2.95 0.95 radius 1.3 power .35 unseen keep
0     lamp 5.65 3.95 0.8 radius 1.1 power .32 unseen keep
0     smoke smk
0     smoke b1
0     smoke 11.5 6.1 1.05 haze
0     smoke 6.6 5.4 1.1 haze
0     smoke 6 3.4 1.1 haze
0     smoke 3.8 8.1 0.95 haze

0     you feel bored
0     hood feel wary .6
0     fade in 3
0     bars on 0
0     cam at 3.6 6.8 h .5 look 10 2.6 .7 push .04
0.5   title "Drift" for 4.4
# the band under the lamps
4.8   cam at 8.3 7.2 h .45 look 11.5 5.6 .6 push .05

# panel 1: over the slumped runner, out at the fleet and the Concord
8.4   cam at 5.25 4.4 h .78 look 5.51 1.4 .9 push .03
# smoke curling up off a cigarette at a table, the band beyond
12.8  cam at 6.55 4.7 h .55 look 7.5 5.6 .48 zoom 1.25 push .03

# panel 2: bored at the bar
16    cam at 5.5 2.68 h .74 look 4.7 4.6 .5 zoom 1.2 push .03
16.6  you pose perch+bar
18.2  you pose perch+slump
# the door: a figure stands in it and looks the room over before it moves
19.4  sfx hatch
19.4  hood show
19.4  lamp 0.75 6.5 1 radius 1.3 power .7 unseen keep
19.6  cam at 2.5 6.8 h .22 look 0.7 6.5 .5 zoom 1.5 push .05
20.2  hood react lookaround for 2
22.2  hood walk to 1.9 6.5 speed .4
# heads turn in the booth as it passes
23.6  cam at 4.75 7.35 h .5 look 3.7 8.45 .45 zoom 1.5
23.8  b2 pose sit
23.9  b2 face NW over .7
24.3  b1 pose sit
24.5  b1 face NW over .9
25.2  b1 look at hood
25.2  b2 look at hood
# slow, between the tables, the camera low behind the cloak
26    hood walk to 3.3 4.6, stand speed .42 face N
26    cam at 2.15 7.35 h .3 look hood zoom 1.15
26.6  hood glance at b1 for 1.2
28.6  hood look at you over .8
27.5  b1 look free
27.5  b2 look free
27.5  b1 face N over .8
27.5  b2 face N over .8
27.6  b1 loop sit+rest sit+rest sit+lips sit+rest every 1.4
27.6  b2 loop sit+table sit+table every 1.1 bob .02
# the runner hasn't seen: the cloak comes up behind him, out of the dark
29    cam at 5.45 2.72 h .74 look 4.75 4.4 .52 zoom 1.25 push .03
# it stops at the bar beside him and looks out at the Concord, not at him
32.4  cam at 3.55 3.35 h .7 look 4.75 3.66 .62 zoom 1.5
32    hood look at 6 0.5 .75 over .8
33    you pose perch+bar
33.4  say hood "You're a runner, yeah?" for 2.4
34.4  you feel wary .7 over 1
34.6  you look at hood over .5
34.6  you face hood over .9
36.2  cam over hood you dist .7
36.5  you react nod
37.4  hood look at you over .6
37.6  hood face you over .7
38    cam over you hood dist .75
38.3  say hood "I heard you fly alone. Your own ship. No crew, no questions."
42.3  cam over hood you dist .7
42.3  you lean back .5 over .6
42.5  say you "Depends on the job."

# the package: out from under the cloak as he talks, and onto the bar
44.6  hood face N over .5
44.8  cam at 5.15 4.5 h .74 look 4.68 3.42 .5 zoom 1.05
45    hood hold pkg offer left over .9
46.1  hood put pkg at spot over 1.1
46.2  say hood "I need to get this to the Concord..." for 3.4
47.6  hood face you over .6
# panel 3: the runner doesn't know what to make of it
49.9  cam at 4.5 3.98 h .62 look you zoom 1.3
49.2  you look at pkg over .4
50    you feel curious .8 over .6
50.3  you look at hood over .4
50.2  you tilt for 2.2
53.4  you lean straight over .6
50.6  say you "The Concord? Nobody hires a deck runner for the Concord."
54.6  cam over you hood dist .75
54.8  say hood "It is special cargo. It does not leave my sight. So I travel with it."
59.6  cam over hood you dist .7
59.6  you react scoff
59.8  say you "Passengers cost extra."
62    cam at 5.2 4.1 h .76 look hood zoom 1.5
62.1  hood lean in .6 over .6
62.4  say hood "I'll pay 1000 cells..." for 2.8
65.2  you react startle for .8
65.4  hood lean straight over .8
# a thousand: he looks at the package, and out at the Concord
65.6  cam at 5.25 4.4 h .78 look 5.3 1.4 .9 zoom 1.3 push .04
65.8  you look at pkg over .5
65.8  you face N over .8
66.9  you look at 5.3 0.5 .9 over .7
67.6  you react sigh
68.4  cam at 4.5 3.98 h .62 look you zoom 1.3
68.5  you look at hood over .4
68.6  you face hood over .7
69.2  say you "...We leave now." for 2.2
69.6  you react nod
# the package goes back under the cloak; they go
71.6  cam at 5.55 3.98 h .7 look 4.7 3.6 .55 zoom 1.1
71.7  hood face N over .4
72.1  hood take pkg chest over 1
73.1  hood hold pkg cloak over .7
74    you walk to 4.9 4.35, 3.3 4.9, 2.2 6.5, 0.7 6.5 speed .85
75.4  hood walk to 3.4 4.7, 2.6 6.3 speed .8
# the club goes on playing behind them
75    cam at 4.3 7.5 h .5 look you zoom 1.1
# the empty stool, the fleet, the Concord small and far
78.6  cam at 5.25 4.4 h .78 look 5.51 1.4 .9 push .03
80.6  fade out 3
>     end
`);

// the opening, part two: aboard Runner Seven, up to the helm, and casting off
addScene(`
scene opening1b "Runner Seven"
level runner
grade cold .6
then opening2
hide guards
cast you  = you at 2 6.5 face E name "Runner"
cast hood = look "{'suit':15,'dark':0,'cowl':15,'acc':15,'coat':true,'mask':'wrap','maskc':15,'belt':0,'skin':13,'glove':0,'clasp':4}" at 2 6.5 face E hidden name "Stranger" voice muffled

# in through the lock and up the aft passage
0     fade in 1.5
0     bars on 0
0     door 3 6 open
0     door 8 6 open
0     door 14 6 open
0     door 18 6 open
0     you feel proud .5
0     hood feel wary .6
0     cam at 7.75 7.35 h .5 look 3.5 6.5 .55 zoom 1.2
0.3   sfx hatch
0.8   you walk to 5.6 6.5, 8.5 6.5, 10.86 6.38 speed .85
2.4   hood show
2.4   hood walk to 5.6 6.5, 8.5 6.5, 10 6.62 speed .8
3.2   say you "Runner Seven. She's old, but she's mine."
# the commons: he looks the old ship over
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
# onto the bridge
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
# the helm: hands to the console, the deck lets go of her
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
50.6  fade out 1.6
>     end
`);

// the opening, part two (sem's storyboard panels 6 to 8): the runner leaves the runners' deck and runs for the
// Concord through the fleet; two Unchained raiders dive on it, their big ship slides out of the dark across the way,
// and the runner's drives and guns are shot out. It drifts dead under the big ship. Then the boarding (opening3)
addScene(`
scene opening2 "The run to the Concord"
place space
grade cold .7
fleet seed 3
concord at 26000 900 2400 radius 800
then opening3
cast deck    = ship deckship at 0 0 0 face E
cast runner  = ship runner at -24 0 -4.8 face E name "Runner"
cast hulkA   = ship hulkA at 300 22 74 face 8
cast hulkB   = ship hulkB at 440 -70 36 face 352
cast hulkC   = ship hulkC at 170 95 6 face 4
cast raider  = ship raider at 296 6 52 face E name "Raider" voice radio
cast raider2 = ship raider2 at 304 16 55 face E
cast big     = ship spacer at 760 300 100 face S name "Spacer ship" voice radio
cast hood    = ship raider at 0 0 -900 hidden name "Stranger" voice muffled

# out of the dock mouth
0     fade in 2.5
0     bars on 0
0     cam at 30 -24 1 look runner zoom 1.25
1     runner fly to -2 0 -3.6, 40 1.8 4 over 5.4 ease in
# the whole deck ship, the runner a spark leaving it
6.2   cam at 190 -120 46 look 20 0 0 zoom 1.1
6.4   runner fly to 300 13.8 30 speed 22
>     runner fly to 350 0 24, 400 28 40, 450 6 52, 500 30 46, 560 16 56, 620 24 62 speed 26
# the calm: the fleet's lights sliding past, the Concord a long way ahead
9.6   cam follow runner dist 13 up 1.6
10    say runner "Six hours of quiet. You can sit down, you know." off
13.6  cam orbit runner radius 20 from N turn 4 up 1.5
13.9  say hood "I prefer to watch." off for 2.2
# under an old hull two shapes lie dark, engines cold; the runner goes by beneath them
16.6  cam at 280 2 57.5 look 306 12 46 zoom 1.1
19    raider fly to 340 6 32, 395 26 44, 445 10 55, 495 28 51, 555 18 59, 610 27 66 over 10.6
19.3  raider2 fly to 338 14 36, 392 34 47, 441 18 59, 490 36 55, 549 25 62, 604 16 60 over 10.6
19.6  sfx alert
19.8  say hood "Runner. Behind us." off for 2
# looking back past her tail: two red drives closing
21.2  cam follow runner dist -11 up 2
21.8  say runner "Two of them. No lane lights. Hold on!" off for 2.6
23.6  raider fire at runner for 1.4 miss
24.6  raider2 fire at runner for 1.2 miss
25    cam at 452 -34 66 look runner zoom 1.2
24.8  say raider "Kill her drives. Leave the hull whole." for 2.6
26.2  raider fire at runner for 1.2 miss
# ahead, across the lane, a hull the size of a deck lights up and swings in
27    big fly to 760 46 84 over 9 ease out
27.6  cam follow runner dist 12 up 2.4
27.9  raider2 fire at runner part gun for 1 rate 6
28.6  runner blast part gunL size .7
      cam shake .5 for .4
29    say runner "A big one ahead. They were waiting for us." off for 2.8
29.6  runner fly to 665 2 58, 700 -32 48, 712 -44 45 over 9 ease out
29.8  raider fly to 660 30 74, 700 0 70, 722 -30 60 over 7
29.9  raider2 fly to 650 -10 50, 690 -60 44, 730 -70 52, 740 -40 62 over 9
31.6  cam at 812 -36 118 look big zoom 1.1
32    big fire at runner for 3 rate 6 flak
# the hit: flak bursting all round, drives and guns shot out
33.2  cam follow runner dist -13 up -3.5
      raider fire at runner part engine for 1.2 rate 6
34.2  runner blast part engineL off
      cam shake .8 for .5
34.4  raider2 fire at runner part gun for 1 rate 6
34.7  runner blast part engineR off size 1.2
      cam shake 1 for .6
35.2  runner blast part gunR size .7
      cam shake .6 for .4
35.5  runner dead over 1.4 tumble 1.5
36.2  say runner "Drives are gone. Guns are gone. We're dead in the lane." off for 3.6
# dead in the lane, the big ship sliding over her
36.9  cam at 700 -58 40 look runner zoom 1.05
38.6  big fly to 728 -16 68 over 11 ease out
# a raider comes in slow along her flank and takes hold over the lock
39.4  raider fly to 716 -47.6 46.2, 712.6 -47.4 45.3 over 4.6 ease out
40.2  say raider "She's dead. Latching on." for 2.2
41    cam at 720 -57 49 look runner zoom 1.25 push .25
44.2  sfx hatch vol 1.4
      cam shake .3 for .5
44.6  say big "Bring him to the deck. Leave nothing that talks." for 3.2
45    cam at 770 -82 44 look 722 -30 58 zoom 1
48.2  fade out 2
>     end
`);

// the opening, part three: inside your runner the hit lands, the lights die to red, the stranger is knocked cold; you
// hide in the gear closet and watch through its louvres as the Unchained cut in, carry him and the package off, search,
// and leave the ship sealed to drift. The end of the opening (the bar is opening1, the ambush in space opening2)
addScene(`
scene opening3 "Boarded"
level runner
grade cold .7
hide guards
cast you      = you at 22.75 6.5 face E pose sit name "Runner"
cast stranger = look "{'suit':15,'dark':0,'cowl':15,'acc':15,'coat':true,'mask':'wrap','maskc':15,'belt':0,'skin':13,'glove':0,'clasp':4}" at 20.7 6.02 face E name "Stranger" voice muffled
cast pkg      = item package at 20.7 6.02
cast sp1 = look "{'suit':14,'dark':0,'acc':2,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0,'collar':'high'}" at 2.75 6.5 face E armed hidden torch name "Spacer"
cast sp2 = look "{'suit':15,'dark':0,'acc':2,'belt':14,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':1,'glove':0}" at 2.3 6.72 face E armed hidden torch name "Spacer"
cast sp3 = look "{'suit':14,'dark':15,'acc':2,'mask':'breather','maskc':15,'goggles':0,'goggleGlow':2,'build':2,'glove':0,'collar':'high','hood':15}" at 1.7 6.3 face E armed hidden name "Spacer"
cast sp4 = look "{'suit':15,'dark':0,'acc':2,'belt':0,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':1,'glove':0,'collar':'high'}" at 1.45 6.72 face E armed hidden name "Spacer"
cast sp5 = look "{'suit':14,'dark':0,'acc':2,'belt':14,'mask':'breather','maskc':0,'goggles':0,'goggleGlow':2,'build':2,'glove':0}" at 2.3 6.28 face E armed hidden torch name "Spacer"
cast radio = look "{'suit':14}" at 12.9 7.38 hidden voice radio name "Radio"

# the bridge, dead: red light, the console dark under his hands
0     fade in 1.2
0     bars on 0
0     lights red over .1
0     sparks 20.5 7.34 .7
0     door 8 6 open
0     door 14 6 open
0     door 18 6 open
0     stranger hold pkg
0     lamp 22 6.56 .8 radius 2 power .6 red unseen
0     lamp 11.14 6.62 .8 radius 2.4 power .5 cold unseen
0     lamp 12 6.68 .9 radius 3.4 power .8 cold unseen keep
0     lamp 12.43 7.04 .5 radius 2.6 power .7 red unseen
0     lamp 11.36 5.84 .8 radius 1.8 power .35 warm unseen
0     you feel tense
0     stranger feel afraid .7
0     you touch L 23.02 6.3 .43 grip
0     you touch R 23.02 6.7 .43 grip
0     cam at 22.2 7.25 h .62 look 22.9 6.1 .55 zoom 1.2
0.9   say you "Nothing. She's dead." for 2
3.2   stranger face you over .4
3.3   cam medium stranger
3.5   say stranger "Who are they?" for 1.8
5.5   cam at 21.55 6.98 h .74 look 22.8 6.3 .6 zoom 1.2
5.6   you release both over .4
5.6   you look at stranger over .4
5.7   say you "Unchained. They want her whole. So they're coming aboard." for 3.8
9.7   cam at 19.4 6.74 h .6 look 21.8 6.38 .6
9.8   you at 22.1 6.5 face W
9.9   say you "Aft. Move!" for 1.4
10.2  you run to 20.6 6.56, 18.5 6.5, 14.5 6.5, 11.86 6.38, 10.71 6.14 speed 2.8 face E
11.1  stranger run to 18.5 6.5, 14.5 6.5, 11.64 6.14 speed 2.4 face W
12.2  cam at 15.45 6.65 h .5 look 18.5 6.5 .55
14.4  cam at 11.14 7.04 h .68 look 11.14 6.14 push .04
16.8  sfx knock vol .6
      cam shake .15 for .5
      stranger react startle for .8
      you react flinch for .6
17.2  stranger face NW over .7
17.5  you face N over .6
18.1  cam at 12.5 6.98 h .6 look 10.86 6.14 push .03
18.3  say you "Brace!" for 1.1
19.5  hit 1.4 from W
      sparks 9.34 5.62 .62
      stranger knock toward E
      stranger drop pkg to 12.78 7.0 over .7
20.8  cam at 12.86 6.8 h .32 look 11.64 6.2
21.9  cam at 10.97 5.62 h .5 look you
21.5  you run to 12.21 6.44 speed 1.6
>     you face stranger over .3
>     you pose crouch
23.1  sfx knock vol 1.6
      cam shake .7 for 1
23.4  you face W over .5
23.5  cam at 8.06 6.41 h .45 look 4.18 6.52
      breach 3 6 for 4.4
25.1  cam at 12.21 6.56 h .55 look 13.5 7.82 .5
25.4  you run to 13.1 7.72 speed 1.6 face E
>     you touch R 13.42 7.72 .5 grip over .25
>0.3  door closet open over .45
      you release R over .3
>0.5  you walk to 13.8 7.72 speed .8
>     you face W over .4
>     you feel afraid over .5
      door closet shut over .7
>0.7  you hide
29.5  cam at 13.88 7.72 h .6 look 9.03 6.5 slats
29.7  sp1 show
      sp2 show
      sp3 show
      sp4 show
      sp5 show
      door 8 6 shut
30.1  sp1 walk to 5.14 6.5, 7.52 6.5 speed .9
30.2  cam at 8.06 6.41 h .45 look 4.18 6.52
30.4  sp5 walk to 3.5 6.5, 4.41 6.5, 6.88 6.05 speed .95
30.7  sp2 walk to 4.96 6.5, 6.24 6.95 speed .9
31.1  sp3 walk to 3.5 6.5, 4.78 6.5, 5.6 6.1 speed .9
31.6  sp4 walk to 2.5 6.5, 3.5 6.5, 4.8 6.8 speed .9
35    cam at 13.88 7.72 h .6 look 11.53 6.01 slats push .05
35.2  door 8 6 auto
      sp1 walk to 8.95 6.48, 11.21 6.36, 13.14 6.01 speed 1.3 face S
35.8  sp2 walk to 8.95 6.5, 12.29 6.53 speed 1.3 face W
36.2  sp3 walk to 8.95 6.5, 10.71 6.5, 11.07 6.62, 11 5.96 speed 1.4 face E
36.6  sp4 walk to 8.95 6.5, 11.79 6.56, 12.5 7.25 speed 1.3 face pkg
35.5  sp5 walk to 8.95 6.5, 9.76 6.13 speed 1.4
40.8  sp1 pose crouch
42.6  sp1 pose idle
42.8  say sp1 "That's him. Lift." for 1.8
43.4  sp4 take pkg
42.6  cam at 14.4 5.35 h .9 look 11.86 6.38
44.2  sp2 carry stranger with sp3 over 1
45.3  sp2 walk to 10.97 6.5, 8.95 6.5, 6.15 6.5, 4.32 6.5, 2.25 6.5
47.6  cam at 13.88 7.72 h .6 look 10.25 6.5 slats push .04
48.6  sp4 walk to 11.79 6.5, 8.95 6.5, 6.15 6.5, 4.32 6.5, 3 6.5
47.7  sp1 torch sweep
      sp1 walk to 14.5 6.5, 18.4 6.5, 20.4 5.78 speed .5
48.1  sp5 torch sweep
52.4  sp5 walk to 10.14 5.96, 12.21 6.08, 13.14 6.98, 13.1 7.72 speed 1.1 face E
54.2  cam at 13.88 7.72 h .6 look 11.21 6.79 slats
55.6  cam at 11.99 6.75 h .5 look 13.62 7.72
55.8  sp2 hide
      sp3 hide
      stranger hide
56.6  sp5 torch on
      lamp 13.3 7.72 .5 radius .9 power .9 cold unseen
57.2  say radio "We have him. Pull back." off
>0.4  say sp5 "Nothing here." for 1.6
>0.2  say radio "Then seal it. Let it drift." off
>     sp4 hide
      pkg hide
>0.5  cam at 13.88 7.72 h .6 look 10.49 6.4 slats
      sp5 walk to 12.57 6.5, 8.95 6.5, 6.24 6.48 speed 1.1
+0.5  sp1 walk to 18.4 6.5, 8.95 6.5, 6.97 6.52 speed 1.1
+2.4  sfx hatch vol 1.4
+1.0  cam shake .45 for 1.4
      sfx knock vol 1.4
+1.2  sfx breath vol 1
+1.2  fade out 2.2
      sp5 hide
      sp1 hide
>0.2  title "Drift" "to be continued" for 3.4
>     end
`);
