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

// the opening, part two (sem's storyboard panels 6 to 8): the runner leaves the runners' deck and runs for the
// Concord through the fleet; two Unchained raiders dive on it, their big ship slides out of the dark across the way,
// and the runner's drives and guns are shot out. It drifts dead under the big ship. Then the boarding (opening3)
addScene(`
scene opening2 "The run to the Concord"
place space
grade cold .7
fleet seed 3
concord at 6500 300 650 radius 520
then opening3
cast deck    = ship deckship at 0 0 0 face E
cast runner  = ship runner at -24 0 -4.8 face E
cast hulkA   = ship hulkA at 300 22 74 face 8
cast hulkB   = ship hulkB at 440 -70 36 face 352
cast hulkC   = ship hulkC at 170 95 6 face 4
cast raider  = ship raider at 390 -135 168 face W name "Raider" voice radio hidden
cast raider2 = ship raider2 at 398 -141 174 face W hidden
cast big     = ship spacer at 750 330 94 face N
mark pend 726 30 80

# out of the dock mouth, then the calm: the fleet's lights sliding past, the Concord ahead
0     fade in 2.5
0     bars on 0
0     cam at 30 -24 1 look runner zoom 1.25
1     runner fly to -2 0 -3.6, 40 1.8 4 over 5.4 ease in
6.2   cam follow runner dist 13 up 1.6
6.4   runner fly to 300 13.8 30, 440 20.2 44, 520 28 50, 600 22 60 speed 24
11.5  cam orbit runner radius 20 from N turn 4 up 1.5
17    cam at 335 8 24 look runner zoom 1.15
# two raiders dive out of the dark (panel 8)
20.2  raider show
      raider2 show
20.3  raider fly to 451 19 45 over 4.2
20.5  raider2 fly to 447 27 49 over 4.2
22.4  cam at 449 -26 77 look raider zoom 1.2
24.5  raider fly to 654 19 71 over 8.5
24.6  raider2 fly to 652 35 66 over 8.4
      cam follow runner dist -10 up 1.6 zoom 1.05
25    raider fire at runner for 1.4 miss
25.4  say raider "Kill her drives. Leave the hull whole." for 2.8
26.5  big fly to 750 32 94 over 8 ease out
26.6  raider2 fire at runner for 1.2 miss
# the big ship slides out of the dark across the way (panel 7)
29.8  cam at 700 -24 124 look big
29.9  runner fly to 700 28 72, 720 29 73 over 10 ease out
31.2  cam at 712 -14 116 look big zoom 1.15 over 1.2 ease out
31.5  big fire at runner for 3 rate 6 flak
# the hit (panel 6): looking up at its nose, flak bursting all round, drives and guns shot out
32.4  cam follow runner dist -13 up -3.5
      raider fire at runner part engine for 1.2 rate 6
33.2  raider fly to 700 -10 95, 740 0 105, 760 50 95 over 10
33.4  runner blast part engineL off
      cam shake .8 for .5
      raider2 fly to 700 70 70, 740 60 60, 770 10 80 over 10
33.6  raider2 fire at runner part gun for 1 rate 6
33.9  runner blast part engineR off size 1.2
      cam shake 1 for .6
34.4  runner blast part gunL size .7
34.7  runner blast part gunR size .7
      cam shake .6 for .4
34.9  runner dead over 1.4 tumble 9
# dead in the water, the big ship over it, the Concord beyond
36.4  cam at 702 2 63 look pend zoom 1.05
38    cam at 706 6 64 look pend zoom 1.15 over 6
42.5  fade out 2
>     end
`);
