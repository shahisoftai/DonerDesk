#!/bin/bash
D=/home/najeeb/Linux-Dev/Humanetarian/DonerDesk/Temp/videos
declare -A N=( [g1]=G1-finance-setup-for-your-organisation [g2]=G2-project-finance-tab [g3]=G3-programmes-grants-and-portfolio [a4]=A4-connect-google-drive [a5]=A5-organisation-settings [i1]=I1-plans-billing-and-ai-usage [i2]=I2-sign-in-security-and-audit-log [i3]=I3-connect-other-tools [c10]=C10-data-center [f5]=F5-maps-explorer [e1]=E1-reporting-periods [e7]=E7-management-report [c8]=C8-bring-in-data [c11]=C11-people-reached [d5]=D5-compliance-checklist [e4t]=E4b-donor-templates [b3]=B3-start-a-project-from-documents )
for c in g1 g2 g3 a4 a5 i1 i2 i3 c10 f5 e1 e7 c8 c11 d5 e4t b3; do python3 build.py t1 $c v_$c.mp4 && cp v_$c.mp4 $D/${N[$c]}.mp4 && echo "DONE $c"; done
