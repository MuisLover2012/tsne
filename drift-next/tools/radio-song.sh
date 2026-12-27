#!/bin/sh
# Makes the song sound as it does out of a small old radio: one small cone, no lows, no highs, a honk in the middle, a little overdrive, a slow
# waver, and a bed of hiss and crackle. It is in the file itself, so it sounds the same however the page plays it.
#   sh drift-next/tools/radio-song.sh      (content/music/kitchen-hum.mp3 -> content/music/kitchen-hum-radio.mp3)
# The song goes round without a join. One lap is LAP samples (32 bars at 84 beats a minute) and starts SKIP samples into the file: an MP3 has a
# little silence before it. Three laps are made and the middle one is kept, so every filter is in the same state at both ends; the waver, the hiss
# and the crackle fit a whole number of times. A second of the lap before and after stays round it, and js/36b-radio.js loops one exact lap inside
# that, wherever a browser lets the file begin (RADIO_LAP there). Another song: change SKIP, LAP and RADIO_LAP.
SKIP=1105
LAP=4032000
cd "$(dirname "$0")/../content/music" || exit 1
ffmpeg -v error -y -i kitchen-hum.mp3 \
  -f lavfi -i "anoisesrc=color=pink:amplitude=0.05:seed=7:sample_rate=44100" \
  -f lavfi -i "aevalsrc='if(gt(random(1),0.99985),(random(2)-0.5)*0.9,0)':s=44100" \
  -filter_complex "
    [0:a]atrim=start_sample=$SKIP:end_sample=$((SKIP + LAP)),asetpts=N/SR/TB,aloop=loop=2:size=$LAP,
      pan=mono|c0=0.5*c0+0.5*c1,volume=0.69,highpass=f=380,highpass=f=380,lowpass=f=2700,lowpass=f=2700,
      equalizer=f=1150:t=q:w=1.1:g=6,acompressor=threshold=0.08:ratio=4:attack=8:release=180:makeup=2,
      volume=2.2,asoftclip=type=tanh,vibrato=f=55/91.4285714286:d=0.035,highpass=f=300,lowpass=f=3000[song];
    [1:a]atrim=end_sample=$LAP,aloop=loop=2:size=$LAP,highpass=f=600,lowpass=f=3200,tremolo=f=21/91.4285714286:d=0.5[hiss];
    [2:a]atrim=end_sample=$LAP,aloop=loop=2:size=$LAP,highpass=f=500,lowpass=f=3400[crackle];
    [song][hiss][crackle]amix=inputs=3:duration=first:normalize=0,volume=0.93,alimiter=limit=0.8:level=0,
      atrim=start_sample=$((LAP - 44100)):end_sample=$((LAP * 2 + 44100)),asetpts=N/SR/TB" \
  -ac 1 -ar 44100 -b:a 96k kitchen-hum-radio.mp3
