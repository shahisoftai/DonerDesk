# Tutorial video kit

Text sources used to record and build the 60 support videos (scripts, narration, timings, music settings, plan).
Binary parts are NOT in git: raw screen recordings (`raw/*.webm`), narration/music audio (`*.mp3`) and the finished
`*.mp4` files. Full copy: `~/Backups/donordesk-videos/video-kit-20261203.tar.gz` (sha256 beside it; 374 MB;
holds video-tools, the 60 mp4s and send/). Finished videos are also on the host in `/opt/donordesk/shared/videos/`.

Restore: `tar -xzf video-kit-20261203.tar.gz -C <DonerDesk>/Temp`.

Re-recording notes
- Test tenant: "Hope Bridge Relief" on production. Never delete it. Credentials come from the environment, never files.
- Recorder `record2.mjs` (headed Chromium, 75% zoom); narrator edge-tts `en-US-AvaNeural`; mix `mix.py`, music `music2.py` + `music_cfg.json`.
- AI videos (e.g. E8 Ask DonorDesk): the AI service was unreachable on prod when recorded, so the video shows the real
  "AI service did not answer" result. Check AI is reachable and Ask is switched on in Settings (switch it off after), then re-record.
- Mobile videos: record with a phone viewport/user agent so the field app (`/field`) opens for a field officer; see session-kit.
- After re-recording: replace the mp4 in Temp/videos, `scripts/sync-videos.sh`, update `seconds` in
  `apps/web/src/features/support-videos/domain/videos.ts` and the poster JPG.
