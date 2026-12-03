#!/bin/bash
D=/home/najeeb/Linux-Dev/Humanetarian/DonerDesk/Temp/videos
declare -A N=( [h1]=H1-a-day-as-an-admin [h2]=H2-a-day-as-a-project-manager [h3]=H3-a-day-as-an-me-officer [h4]=H4-a-day-as-a-grants-officer [h5]=H5-a-day-as-a-compliance-officer [h6]=H6-a-day-as-a-field-officer [h7]=H7-a-day-as-a-viewer )
for c in h1 h2 h3 h4 h5 h6 h7; do python3 build.py rl $c v_$c.mp4 && cp v_$c.mp4 $D/${N[$c]}.mp4 && echo "DONE $c"; done
