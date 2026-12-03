#!/bin/bash
# voice-master.sh IN.wav OUT.mp3 [head_ms] : one raw text-to-speech take -> one bundled clip.
# Level: -21 LUFS for the spoken part (mono meter), true peak under -7 dBTP. One static gain per clip, no compression.
# The limiter takes a little loudness off a clip with strong peaks, so the gain is set twice: the second pass adds what the
# first lost (at most 2.5 dB). A cue word is levelled on what is left above 250 Hz, which is what a phone's speaker plays.
set -e
IN="$1"; OUT="$2"; HEAD="${3:-60}"; TARGET=-21; CEIL=-7.5
TRIM="highpass=f=70,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0,areverse,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0,areverse"
TMP=$(mktemp --suffix=.wav); TMP2=$(mktemp --suffix=.wav)
ffmpeg -hide_banner -loglevel error -y -i "$IN" -ac 1 -af "$TRIM" -ar 48000 -c:a pcm_s24le "$TMP"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$TMP")
# Loudness of the speech itself: integrated for a line; for a cue word (too short for the integrated gate) the loudest 400 ms
# above 250 Hz, plus 1 (2 LU under that peak, 3 LU for the low end the measure leaves out).
loud() {
  if awk "BEGIN{exit !($DUR >= 2)}"; then
    ffmpeg -hide_banner -nostats -i "$1" -af ebur128 -f null - 2>&1 | awk '/Integrated loudness/{f=1} f&&/ I:/{print $2; exit}'
  else
    M=$(ffmpeg -hide_banner -nostats -i "$1" -af "highpass=f=250,apad=pad_dur=0.5,ebur128" -f null - 2>&1 | grep -oE " M: *-[0-9]+(\.[0-9]+)?" | sed 's/ M: *//' | sort -n | tail -1); awk "BEGIN{print $M + 1}"
  fi
}
L=$(loud "$TMP")
GAIN=$(awk "BEGIN{printf \"%.2f\", $TARGET - ($L)}")
LIM="alimiter=limit=${CEIL}dB:level=false:attack=3:release=80"
ffmpeg -hide_banner -loglevel error -y -i "$TMP" -af "volume=${GAIN}dB,${LIM}" -ar 48000 -c:a pcm_s24le "$TMP2"
L2=$(loud "$TMP2")
MORE=$(awk "BEGIN{d = $TARGET - ($L2); if (d < 0) d = 0; if (d > 2.5) d = 2.5; printf \"%.2f\", d}")
GAIN2=$(awk "BEGIN{printf \"%.2f\", $GAIN + $MORE}")
FO=$(awk "BEGIN{printf \"%.3f\", $DUR - 0.04}")
ffmpeg -hide_banner -loglevel error -y -i "$TMP" -af "volume=${GAIN2}dB,${LIM},afade=t=in:d=0.008,afade=t=out:st=${FO}:d=0.04,adelay=${HEAD},apad=pad_dur=0.15" \
  -ar 48000 -ac 1 -c:a libmp3lame -b:a 64k -map_metadata -1 -id3v2_version 0 -write_xing 1 "$OUT"
rm -f "$TMP" "$TMP2"
echo "$OUT gain ${GAIN2} dB (was ${L} LUFS, limiter cost ${MORE})"
