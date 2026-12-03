#!/bin/bash
D=/home/najeeb/Linux-Dev/Humanetarian/DonerDesk/Temp/videos
declare -A N=( [e8]=E8-ask-donordesk [f7]=F7-saved-reports-data-tables [i4]=I4-notifications-reminders-and-alerts [i5]=I5-complete-archive-and-export-your-data [i6]=I6-change-the-language )
for c in e8 f7 i4 i5 i6; do python3 build.py t3 $c v_$c.mp4 && cp v_$c.mp4 $D/${N[$c]}.mp4 && echo "DONE $c"; done
