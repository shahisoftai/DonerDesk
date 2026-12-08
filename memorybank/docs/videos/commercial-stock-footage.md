# Stock footage plan (Option 1 human opening and the Listen act)

**Rule:** free-licence footage only, with the licence page saved for every clip we use (`Temp/commercial/licences/`).

## 1. What I found about the sources (2026-12-07)

| Source | Licence | Can I download scripted? | Notes |
|---|---|---|---|
| **Pexels** | Pexels licence: free for commercial use, no attribution required. Its terms say identifiable people must not be shown in a way that implies endorsement or in an offensive or sensitive context, and commercial promotion may need consent for identifiable people | **No.** Page and file requests answer 403. Free API key is the sanctioned route | Best coverage of what we need (aerial villages, wells, classrooms, clinics) |
| **Pixabay** | Pixabay content licence: free for commercial use, no attribution required | **No** (403 on pages). Free API key is the sanctioned route | Larger archive of generic clips |
| **Mixkit** | **Mixed:** "Mixkit Free" clips are commercial-OK; "Mixkit Restricted" clips are personal use only. The two Africa clips I found ("Village in Africa", "Water well in an ancient village") are Restricted | Pages load (200) | Check licence per clip; the two I found are not usable |
| **Coverr** | Free for commercial use | Pages load | Mostly generic and urban; check relevance |

**The identifiable-people caution matters for us.** A software ad that shows recognisable faces can imply that those people endorse the product. We should use shots where people are not identifiable: wide shots, backs, hands, silhouettes, out-of-focus faces, or people seen only from a distance. Faces in close-up are out unless the clip comes with a release that covers promotional use.

## 2. Two ways to get the clips

**Route A (fastest, recommended):** you create free API keys at Pexels (pexels.com/api) and Pixabay (pixabay.com/api/docs). I run a script that searches, downloads HD files, and logs each clip's URL, creator and licence. I then pick from a contact sheet.

**Route B (manual):** you download the clips from the candidate pages below (or others you prefer) into `Temp/commercial/stock/` named by shot ID (S1-01 etc.), and save a screenshot of each licence line into `Temp/commercial/licences/`.

## 3. Shots needed (Act 1 opening, about 20 seconds of footage, plus Act 7 and the close)

| ID | Shot | Duration | Must be |
|---|---|---|---|
| S1-01 | Dawn light over rural landscape or village, aerial | 4 s | Wide, no identifiable people |
| S1-02 | Hand pump or borehole in use, hands and water only | 3 s | No faces |
| S1-03 | Health worker's hands: measuring, writing, or with a phone | 3 s | No faces |
| S1-04 | Classroom or outdoor school from behind or far | 3 s | No faces |
| S1-05 | A notebook, clipboard or paper form being filled (close-up) | 3 s | Hands only; can be any region |
| S7-01 | Community meeting from a distance or from behind | 5 s | No identifiable faces |
| S7-02 | Phone or message being sent, hands only | 3 s | Any region |
| S8-01 | Return to the dawn aerial (reuse S1-01) | 3 s | |

## 4. Candidate pages found by search (all unverified: open each page and read its licence and content before using)

| Shot | Candidate | Pexels page |
|---|---|---|
| S1-01 | Aerial View of Rural African Village Landscape | https://www.pexels.com/video/aerial-view-of-rural-african-village-landscape-31634525/ |
| S1-01 | Aerial View of Rural African Village Landscape (second clip) | https://www.pexels.com/video/aerial-view-of-rural-african-village-landscape-30177890/ |
| S1-01 | Aerial View of Rural Road in Open Fields at Sunrise | https://www.pexels.com/video/aerial-view-of-rural-road-in-open-fields-at-sunrise-29969740/ |
| S1-01 | Drone Footage of a Vast Farmland | https://www.pexels.com/video/drone-footage-of-a-vast-farmland-5271663/ |
| S1-01 | Aerial View of Scenic Mountain Village at Sunrise | https://www.pexels.com/video/aerial-view-of-scenic-mountain-village-at-sunrise-38670832/ |
| S1-02 | Clean Water from Water Well in Nigeria | https://www.pexels.com/video/clean-water-from-water-well-in-nigeria-26736852/ |
| S1-02 | Water from Hand Pump | https://www.pexels.com/video/water-from-hand-pump-11263371/ (tagged an Indian village) |
| S1-03 | Healthcare Workers Talking (check for identifiable faces) | https://www.pexels.com/video/healthcare-workers-talking-6130025/ |
| S1-03 | Healthcare Worker Taking Care of Sick Patient (likely identifiable: probably not usable) | https://www.pexels.com/video/healthcare-worker-taking-care-of-sick-patient-6130024/ |
| S1-04 | Teacher and Kids in Classroom (children visible: probably not usable) | https://www.pexels.com/video/teacher-and-kids-in-classroom-13029951/ |
| Search pages | African school, African teacher, African patient in hospital | https://www.pexels.com/search/videos/african%20school/ , https://www.pexels.com/search/videos/african%20teacher/ , https://www.pexels.com/search/videos/african%20patient%20in%20hospital/ |

Gaps: no suitable video of a **community health worker in a rural setting**, an **African classroom with a blackboard**, or a **borehole being repaired** was found by search; those need your eyes on the Pexels video search pages, or a wider search on Pixabay.

## 5. Selection checklist (for each clip)
1. Licence line read and screenshotted.
2. No identifiable faces in close-up; no children's faces; no logos or brand names; no text or signs I cannot clear.
3. No suffering, no dependency framing; people shown competent and in charge of their work.
4. 4K or at least 1080p, 24/25/30 fps, at least 8 s long (we use 3–5 s).
5. Colour that grades toward teal-navy without looking false.
6. Recorded in the licence log: URL, creator, licence, date retrieved, shot ID.

## 6. End credits line
*Stock footage for illustration only. Screens show demonstration data.*

## 7. Result of the Pixabay search (2026-12-07)

Pixabay's catalogue is generic, mostly Western or Asian stock. Nothing suitable was found for an African village aerial at dawn, a community meeting, a rural health worker, or a school. What it does have, and fits our dignity rules, is **hands-only footage**. Downloaded to `Temp/commercial/stock/clips/` with licence records in `licences/pixabay-licence-log.json`:

| Clip | Shot | What it shows | Notes |
|---|---|---|---|
| `S1-01-18390` | S1-01 | Sun above a sea of clouds at dawn (aerial), 4K, 11 s | Mood opener; not Africa-specific |
| `S1-02-34818` | S1-02 | Soapy hands washed at a tap, 4K, 25 s | Hygiene theme, no face |
| `S1-02-43629` | S1-02 | A valve on a water pipe outdoors, 1080p, 10 s | Industrial; low priority |
| `S1-03-49813` | S1-03 | A nurse's gloved hand writing on a chart, 1080p, 12 s | Hands only; blurred patient behind |
| `S1-03-49812` | S1-03 | Hands on a tablet showing an X-ray, 1080p, 18 s | Weak fit; backup |
| `S1-05-12040` | S1-05 | A hand writing in a notebook, close, 1080p, 10 s | Good |
| `S7-02-134872` | S7-02 | Two pairs of hands with phones, 1080p, 11 s | Good |
| `S7-02-3176` | S7-02 | A finger on a smartphone, 1080p, 11 s | Backup |
| `S1-01-284568` | | Namibian desert aerial | **Portrait (2160x3840): not usable for 16:9**; vertical social cut only |

**Not found on Pixabay:** S1-04 (school), S7-01 (community meeting), a rural dawn aerial of a village, a borehole or hand pump in use. Options: (a) a Pexels API key for those; (b) you download them from Pexels pages manually; (c) an all-hands opening with no community scenes, and Act 7 uses the product only.
