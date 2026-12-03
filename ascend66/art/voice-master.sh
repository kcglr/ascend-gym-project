#!/bin/bash
# master.sh IN.wav OUT.mp3 [head_ms] : one raw text-to-speech take -> one bundled clip.
# Level: -21 LUFS for the spoken part (mono meter), true peak at most -7 dBTP. One static gain per clip, no compression.
set -e
IN="$1"; OUT="$2"; HEAD="${3:-60}"; TARGET=-21; CEIL=-7
TRIM="highpass=f=70,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0,areverse,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0,areverse"
TMP=$(mktemp --suffix=.wav)
ffmpeg -hide_banner -loglevel error -y -i "$IN" -ac 1 -af "$TRIM" -ar 48000 -c:a pcm_s24le "$TMP"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$TMP")
# Loudness of the speech itself: integrated for a line, loudest 400 ms less 2 LU for a cue word (too short for the integrated gate).
if awk "BEGIN{exit !($DUR >= 3)}"; then
  L=$(ffmpeg -hide_banner -nostats -i "$TMP" -af ebur128 -f null - 2>&1 | awk '/Integrated loudness/{f=1} f&&/ I:/{print $2; exit}')
else
  L=$(ffmpeg -hide_banner -nostats -i "$TMP" -af "apad=pad_dur=0.5,ebur128" -f null - 2>&1 | grep -oE " M: *-[0-9]+(\.[0-9]+)?" | sed 's/ M: *//' | sort -n | tail -1); L=$(awk "BEGIN{print $L - 2}")
fi
GAIN=$(awk "BEGIN{printf \"%.2f\", $TARGET - ($L)}")
FO=$(awk "BEGIN{printf \"%.3f\", $DUR - 0.04}")
ffmpeg -hide_banner -loglevel error -y -i "$TMP" -af "volume=${GAIN}dB,alimiter=limit=${CEIL}dB:level=false:attack=3:release=80,afade=t=in:d=0.008,afade=t=out:st=${FO}:d=0.04,adelay=${HEAD},apad=pad_dur=0.15" \
  -ar 48000 -ac 1 -c:a libmp3lame -b:a 64k -map_metadata -1 -id3v2_version 0 -write_xing 1 "$OUT"
rm -f "$TMP"
echo "$OUT gain ${GAIN} dB (was ${L} LUFS)"
