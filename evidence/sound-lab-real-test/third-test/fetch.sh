#!/bin/sh
# Downloads the first 3.2 MB of each new clip from the public NOAA bucket (same as our test).
# Usage: sh fetch.sh all-new-61.tsv clips
mkdir -p "$2"
cut -f2 "$1" | while read p; do
  curl -s -r 0-3199999 -o "$2/$(basename "$p")" "https://storage.googleapis.com/noaa-passive-bioacoustic/$p"
done
