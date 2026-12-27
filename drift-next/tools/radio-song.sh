#!/bin/sh
# Makes the song sound as it does out of a small old radio: one small cone, no lows, no highs, a honk in the middle, a little overdrive, a slow
# waver, and a bed of hiss and crackle. It is in the file itself, so it sounds the same however the page plays it.
#   sh drift-next/tools/radio-song.sh      (content/music/kitchen-hum.mp3 -> content/music/kitchen-hum-radio.mp3)
cd "$(dirname "$0")/../content/music" || exit 1
ffmpeg -v error -y -i kitchen-hum.mp3 \
  -f lavfi -i "anoisesrc=color=pink:amplitude=0.05:seed=7:sample_rate=44100" \
  -f lavfi -i "aevalsrc='if(gt(random(1),0.99985),(random(2)-0.5)*0.9,0)':s=44100" \
  -filter_complex "
    [0:a]pan=mono|c0=0.5*c0+0.5*c1,highpass=f=380,highpass=f=380,lowpass=f=2700,lowpass=f=2700,
      equalizer=f=1150:t=q:w=1.1:g=6,acompressor=threshold=0.08:ratio=4:attack=8:release=180:makeup=2,
      volume=2.2,asoftclip=type=tanh,vibrato=f=0.6:d=0.035,highpass=f=300,lowpass=f=3000[song];
    [1:a]highpass=f=600,lowpass=f=3200,tremolo=f=0.23:d=0.5[hiss];
    [2:a]highpass=f=500,lowpass=f=3400[crackle];
    [song][hiss][crackle]amix=inputs=3:duration=first:normalize=0,volume=0.6,alimiter=limit=0.8" \
  -ac 1 -b:a 96k kitchen-hum-radio.mp3
