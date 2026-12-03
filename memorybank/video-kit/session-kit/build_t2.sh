#!/bin/bash
D=/home/najeeb/Linux-Dev/Humanetarian/DonerDesk/Temp/videos
declare -A N=( [c5b]=C5b-collect-with-a-published-form [c9]=C9-connect-kobotoolbox-or-surveycto [c3]=C3-record-figures-by-place [c6]=C6-run-a-facility-assessment [b7]=B7-problems-and-changes-of-plan [f8]=F8-datasets-and-kits )
for c in c5b c9 c3 c6 b7 f8; do python3 build.py t2 $c v_$c.mp4 && cp v_$c.mp4 $D/${N[$c]}.mp4 && echo "DONE $c"; done
