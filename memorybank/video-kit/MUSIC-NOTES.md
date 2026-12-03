# DonorDesk video kit: how the narrated videos are made (saved 2026-12-03)

Everything is reproducible from this folder. Video 1 ("Sign up to first project") is the reference.

## Pipeline
1. **Narration text** `narr.json` (id -> sentence). Voice: edge-tts `en-US-AvaNeural`, `--rate=-4%`. One mp3 per id (`a/<id>.mp3`); `dur.json` holds each length in seconds.
2. **Recording** `record2.mjs` (Playwright, visible Chromium, `recordVideo` 1280x720). `say(id, title, sub, "Step n")` shows the caption, then *holds the page still* for the narration length + 0.7 s; the action then plays silently. It writes `timeline.json` (start second of each narration). Captions = dark pill bottom-centre; orange pointer + ring; title/outro cards. Decline the cookie banner before clicking Create workspace. A failed step aborts (no cascading junk).
3. **Music** `music2.py` -> `music2.wav` (needs numpy + scipy; `cfg: music_cfg.json` gives total length). 
4. **Mix** `mix.py`: freezes the title card for S = 9 s (music intro), cuts the original from X (= intro start + 0.6 s), holds the last frame 6 s for the outro, delays each narration clip to its timeline second, and **ducks the music under the voice** with `sidechaincompress=threshold=0.015:ratio=12:attack=120:release=900`. Music volume 1.0, narration weight 1.15, limiter 0.95. Output H.264 + AAC mp4.
5. **ffmpeg**: the system has none and Playwright's build has no audio/mp4. Use `uv venv .venv && uv pip install imageio-ffmpeg numpy scipy pillow`; the binary path goes in `ffpath`.

## The music (all synthesised in code, no samples, no licences)
- Key **D minor**, 120 bpm (bar = 2 s), chords Dm - Bb - F - A (intro), Dm - Bb - F - C (body loop), Bb - F - C - Dm (outro).
- **Intro 9 s**: riser + cymbal swell, strings/choir building bar by bar, harp arpeggios, timpani on every bar, heroic brass/horn/violin melody (bars 2-4), snare + timpani roll in the last 2 s, **tutti hit at 8.0 s** (full orchestra + kick + timpani + cymbal + bells). Narration starts after it.
- **Body 16 s loop** (tiled under the whole video, reverb-wrapped so it loops without a seam): soft strings (violins/violas/cellos/basses), choir "ah", harp 16th arpeggio, bell sparkle, a slow cello + horn countermelody. No brass or drums so it never fights the voice.
- **Outro 9 s**: tutti chords with harp, snare roll, kick/timpani/cymbal at 6.4 s, final held Dm.
- Instruments are one function each in `music2.py`: `strings`, `brass`, `horn`, `choir`, `harp`, `bell`, `timp`, `kick`, `snare`, `cymbal`, `swell_cym`; stereo placement via `Mix.add(..., pan)`; hall reverb `reverb(rt=2.8, wet=0.3)`.
- Measured result (video 1): narration ~ -22 dB, music-only gaps ~ -27 dB, intro hit ~ -15 dB.

## To make a *different-sounding* score for another video (same structure)
Keep the three sections, the timing (intro hit at 8.0 s, S = 9 s, bed loop 16 s, outro 9 s) and the mix settings. Change only:
- **Key / chords**: edit the `Dm/Bb/F/A/C` dictionaries (`b` = bass MIDI note, `tri` = triad).
- **Instrument family** per series, for example: *Field / Collect* = acoustic guitar-pluck + hand percussion + warm pad; *Dashboards* = electronic arps + soft synth bass + glass bells; *Finance* = piano-like pluck + strings; *Admin / Security* = low drones + marimba. Swap which functions the three `build_*` blocks call, or add new ones (marimba = sine partials 1/4/10 with fast decay; pluck guitar = harp with slower decay + lowpass; synth arp = saw + lowpass envelope).
- **Tempo**: change `BPM` feel by re-spacing the 0.25 s arpeggio steps (keep bars at 2 s so timings still match).
- Keep the body quiet (no drums, nothing in 1-4 kHz that competes with a voice).

## Session kit (2026-12-03, v2): several topics in one recording, cut into videos later
Folder `session-kit/`. Browser at **75% zoom** = viewport 1707x960 recorded natively (the encoder needs an even width, `build.py` scales to 1706).
- `sess.mjs` helpers (captions scaled for the bigger frame, slow typing with a check that the field holds what was typed, `chapter()` markers, `say()` = caption + hold while narration plays). `DRY=1` attaches to a debug Chromium on port 9341 and skips waits and destructive clicks, for fast selector debugging.
- Chapters are small files (`ch_a2.mjs`, `ch_a3.mjs`, `ch_b1.mjs`); `run_s1.mjs` strings them; `ONLY=a2,b1` picks some. Narration text in `narr_<session>.json`; `python3 gen_audio.py <session>` makes the mp3s and `dur_<session>.json`.
- `python3 build.py <session> <chapter|full> out.mp4 [kit]` cuts one chapter (title card 9 s with the music intro, the chapter, outro card 6 s) and mixes narration + ducked music. Needs `../nar/.venv` (numpy, scipy, pillow, imageio-ffmpeg) and `../nar/ffpath`.
- **Orchestral score v3** (`music3.py` + `instr.py`): the same notes and timing as v2 but played by instruments instead of pads: spiccato/pizzicato strings, harp, marimba, celesta, flute/oboe/clarinet/bassoon, trumpet/horn/trombone/tuba, solo violin, cello line, timpani/kick/snare/cymbal/tubular bell, strings kept very low. `KITS` at the top of `music3.py` swaps instruments per series (`symphonic`, `woodwind_folk`, `bright_modern`); pass the kit name as the 4th argument of `build.py`.
- Tenant prep already done: Growth plan grant (15 seats), six extra users (all share the tenant password), Hassan PM / Samuel compliance / Mary viewer assigned to the project. Dry-run before recording; one-way actions (invite, assign, save) are skipped in DRY.

## Lessons from session 2 (read before the next recording)
- **A step that fails silently is the biggest risk.** Check the database (or the page) after every save you record: `select ... from "Indicator"/"PlannedActivity"/"Place"` on the tenant. In session 2 two saves silently failed (a required field, a repeat needing an end date) and one caption was wrong. Dry-run skips saves, so the first real run is the real test.
- **Facts verified against the product, not the docs:** the indicator form requires a Code (it is not marked optional); `Add child` does NOT assign a code, you type it; a repeating planned activity needs "Until (last repeat)"; the work plan has only **List / Timeline / Map** (no Calendar view, even though the how-to article says so); "Start from my logframe" can be used only once per project; Starter plan = 1 seat (the tenant has a Growth grant); "Add a site" appears on Places > Sites only after an area is ticked.
- **Splicing:** `build2.py spec.json out.mp4` joins ranges from several recordings (`until_clip` + `trim_end` cuts a chapter at a caption), so a fixed step can be re-recorded alone (see `spec_b4.json`, which uses sessions s2, s3, s4).
- Data now on the tenant from sessions 1-2: assumption on OC1.1, output "Hygiene sessions held in 10 villages", activity A1.1.2.1, indicator IND3, target schedule on IND1, monthly series "Hygiene promotion sessions in 10 villages" (8 rows), milestone "Handover of the rehabilitated boreholes", Turkana area, site "Lodwar Town Water Point" (facility).

## Lessons from session 3 (Record, evidence, activity)
- Data-entry screens refuse future days: keep the demo project's periods in the past (start moved to 2026-07-01; periods Jul-Sep and Oct-Dec 2026 exist).
- **Record sheet**: summary "Record" > "What are you recording?" (or press R). "A number": the place box (type "Turkana") turns into a number box (`input[id^=place-figure-]`), shows Total, and the day buttons say which period it counts toward. Save shows "Saved / IND1 saved in Quarterly - Oct 2026 - Dec 2026" with Record another / Done.
- **Evidence**: upload page fields = Evidence type, Confidentiality, Location, Notes, Indicator + For reporting period, files, "Upload N file(s)". Verify evidence uses an INLINE confirm panel (Confirm / Cancel), not a dialog; the library bar "N files selected > Verify" verifies at once. A file linked to an indicator+period attaches to the value when the value is recorded.
- Rebuilt chapters: d2 was re-recorded (s6) after the first take missed the inline Confirm; check the database after every recorded save.
- New sample photos in `session-kit/media/` (generated stand-ins, not real photos).

## Lessons from session 4 (Entry Sheet, verify, accept)
- Entry Sheet cells are `#sheet-cell-<row>-<col>`; find the column by the `th` text (a previous-period column shifts the index by one, so "This period" is not always the same number). Click a cell, `keyboard.type`, Enter. Autosave is on (Save all stays off).
- **Reopen verified** needs a typed reason in a panel (Reopen / Cancel). Verify all worked without files on this tenant.
- Activity page: "Link to" select + "Save link", then Accept / Accept with a note / Request revision / Reject.
- Tenant now: Q3 and Q4 2026 values for IND1-3 all VERIFIED; activity ACCEPTED and linked to the monthly hygiene plan.

## Lessons from sessions 5-6 (forms, reports)
- Forms: designer = Form name, "Add a question" (label `Question N`, Type select), "Add an indicator" (Indicator, How: count/add up/..., "The date that decides the period"), "Save the draft", then Publish on the form page (native confirm). Deleting a draft uses a NATIVE browser confirm (sess.mjs now auto-accepts dialogs). Dry-run saves real drafts: delete them (or skip) before the real run.
- Reports: story = 5 textareas (`inputs?tab=story`); "Generate report" writes 11 sections in about 1-2 minutes. **The AI service could not be reached on this tenant, so drafts are the basic fallback ("Written without AI ... Try again later")**. The editor shows "Done editing" to leave edit mode; Statements/Sources/Chart/Comments tabs; "Approve section"; "Approve all clean sections (n)". Export center = preflight (blockers) + "Export report" > "Download draft anyway" (internal review copy).
- A dry run cannot test commits; a chapter that needs a fresh state (unanswered story) must be reset before the real run.

## Lessons from session 7 (dashboards) and a warning
- **Back up the work folder.** The scratchpad lives in /tmp (memory-backed); a disconnect/reboot wiped recordings and intermediate videos on 2026-12-03. Keep finished videos in Temp/videos, and copy scripts, narration, timelines AND the finished .mp4 files out of /tmp as soon as each batch is built. To rebuild the tooling: `uv venv .venv; uv pip install imageio-ffmpeg numpy scipy pillow` in a `nar/` folder, write the ffmpeg path to `nar/ffpath`, copy `session-kit/*` to `s1/`, copy `music_cfg.json` to `nar/`.
- Visual Studio: the editor shows a first-time tour (card with Next / Skip; dismiss with a JS click on the Skip button); the **Layers list contains buttons with the same names as blocks** ("Progress rings", "Text"), so pick the Add-panel button with `.last()`; the Add drawer stays open across visits in the same browser, so check for "Starter sets" before clicking Add. Template flow: Templates > Use this template > map indicators > Create the dashboard (the page stays; "Your dashboard is ready. Open it" appears at the bottom).
- Share and publish (per canvas): Send for review, Keep a PDF/PNG/PowerPoint/SVG copy, Share links (live canvas or one kept copy, lasts N days), Scheduled copies.

## Tour runner (walkthroughs), role days and phone video
- `tour.mjs` + a JSON of chapters (steps: id, title, sub, narr, url, acts [h hover text | b hover button/link | c click text | w wait]) makes read-only walkthroughs with no code; acts are soft (skipped when missing). `run_t1.mjs`/`run_t2.mjs` run them; `build_all.sh`/`build_t2.sh` build and copy finished videos into Temp/videos one by one (so a disconnect cannot lose them). `tours.json` is overwritten per batch: the t1 batch is `tours.json`, the t2 batch `tours_t2.json` (both in session-kit).
- `roles.json` + `run_roles.mjs`: signs in as each test user in turn (clears cookies between chapters, outside the chapter ranges). Test users (all share the tenant password): hassan.warsame (PM), joseph.ekiru (M&E), grace.achieng (grants), samuel.otieno (compliance), peter.lokiru (field officer), mary.wanjiru (viewer), @example.org.
- Phone video: `PHONE=1 DD_EMAIL=peter.lokiru@example.org node run_phone.mjs` (390x844, mobile UA lands in /field); build with `PHONE=1 python3 build.py ph c7 out.mp4`.
- A build can hang (an ffmpeg process at 2% CPU with no output growth for minutes): kill it and rebuild. Do not run many builds at once on 4 cores.
- Raw session recordings are kept in `video-tools/raw/` (webm) so chapters can be re-cut with `build.py`.
