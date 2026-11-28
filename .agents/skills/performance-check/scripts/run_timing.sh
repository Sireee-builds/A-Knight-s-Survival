#!/bin/bash
# Real frame timings per area, in headless Edge (or Chrome). Run from the repository root in Git Bash:
#   bash .agents/skills/performance-check/scripts/run_timing.sh
# Prints the median and 90th-percentile render time (ms) for the village (day and night), three interiors,
# two dungeon rooms with foes, the Thornwood and the Kindling Road. Timings are noisy: run it 2-3 times and compare medians.
ROOT=$(pwd); D=$(dirname "$0")
python "$D/mkperf.py" "$ROOT" || exit 1
for B in "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" "/c/Program Files/Microsoft/Edge/Application/msedge.exe" "/c/Program Files/Google/Chrome/Application/chrome.exe"; do [ -f "$B" ] && break; done
P=$(mktemp -d)
URL="file:///$(cygpath -m "$ROOT" | sed 's/ /%20/g')/_probe_perf.html"
timeout 90 "$B" --headless=new --user-data-dir="$(cygpath -w "$P")" --allow-file-access-from-files --window-size=1600,900 --dump-dom "$URL" 2>/dev/null \
  | grep -o 'data-log="[^"]*"' | sed 's/^data-log="//; s/"$//; s/ | /\n/g'
rm -f "$ROOT/_probe_perf.html"; rm -rf "$P"
