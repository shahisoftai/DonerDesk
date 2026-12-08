# Option 3: The Intelligence Behind Every Programme (production document)

**Status:** alternative. Futuristic product showcase with the most visual spectacle and the least human storytelling.
**Runtime:** 3:30 (a 4:00 version adds one act). 4K UHD, 16:9.
**Core message:** One connected platform for programme operations, data, evidence and reporting.
**Audience:** funders' digital teams, technology-minded programme managers, conference and event screens. Strong for launches; weaker for NGOs who want to see themselves in the film.
**Tone:** high-energy, precise, premium technology. Fast cuts, 3D, big numbers, minimal narration.

---

## 1. Rules and a warning about "intelligence"

1. Same claim rules as Option 1.
2. **"Intelligence" and "AI" language needs care.** We may say: *drafts from your own records, figures checked, statements traced, a person approves*. We may not say: the platform "understands" your programme, "automates M&E", "predicts", "forecasts", or "decides". The title phrase must be softened in on-screen text to **"The platform behind every programme"** unless we can state precisely what is intelligent (the AI drafting and the figure checking).
3. Visual spectacle must never fabricate functionality: any 3D scene is built from real data and real screens (a map built from the real district list, a chart built from the real indicator values).

## 2. Structure and timing (3:30)

| # | Act | Time | Dur | VO words | Spectacle |
|---|---|---|---|---|---|
| 1 | The data universe | 0:00–0:25 | 25 s | ~35 | Particle field forms a sphere, becomes the interface |
| 2 | Build | 0:25–0:55 | 30 s | ~30 | Fast wizard, library, framework, Gantt |
| 3 | Capture | 0:55–1:25 | 30 s | ~30 | Phone, GPS, offline, data streams to centre |
| 4 | Control | 1:25–1:55 | 30 s | ~30 | Review queue, lock, audit chain |
| 5 | Visualise | 1:55–2:30 | 35 s | ~30 | Charts rise in 3D, map assembles, portfolio |
| 6 | Report | 2:30–3:05 | 35 s | ~45 | Report assembles from streams; figures verify |
| 7 | Connected impact | 3:05–3:20 | 15 s | ~25 | All modules converge |
| 8 | Brand | 3:20–3:30 | 10 s | ~20 | Logo, end card |
| | | | 3:30 | ~245 | |

Narration is thin; music and sound design carry more weight than in the other options.

## 3. Script

### Act 1. The data universe (0:00–0:25)
**Picture:** thousands of points of light drift in darkness; clusters become labelled nodes (activities, indicators, places, files); they pull together into a sphere that unfolds into the project home panel.
**VO (~35):** "Thousands of activities. Hundreds of indicators. Dozens of locations. Countless records. Managing development programmes demands more than disconnected tools."
**On-screen:** *A programme is a system.*

### Act 2. Build (0:25–0:55)
**Picture:** wizard slides snapping into place; the sector library as a column of indicator cards; Results framework to Logframe flip; the Gantt timeline sliding; the Map view.
**VO (~30):** "Build with a guided setup, sector indicators, results frameworks and work plans that stay connected."

### Act 3. Capture (0:55–1:25)
**Picture:** phone in the dark, offline icon, form filled, GPS pin; data streams as light lines to the centre; the by-place entry sheet filling.
**VO (~30):** "Capture from the field. Online or offline. Record activities, results, locations and evidence. One environment."

### Act 4. Control (1:25–1:55)
**Picture:** review queue; Verified lock animation; the audit log as a chain of blocks (real hash-chain concept shown as an abstraction, labelled "tamper-evident log", never as a blockchain).
**VO (~30):** "Keep control. Review submissions. Verify evidence. Protect approved figures. Keep an auditable record of every decision."

### Act 5. Visualise (1:55–2:30)
**Picture:** real indicator values become 3D bars rising from a ground plane; the Turkana map extrudes; dashboards transition into a portfolio grid; the share link beams out.
**VO (~30):** "Turn data into insight. Dashboards. Maps by district. Infographics. Live links. Across one project or all of them."

### Act 6. Report (2:30–3:05)
**Picture:** four streams of light (indicators, activities, evidence, finance) flow into a page; sections write in; each figure glows as it is checked; a flagged figure pulses amber and a person resolves it; sources lines connect to evidence; PDF seal.
**VO (~45):** "Then reporting. DonorDesk drafts from your own records. Figures are checked. Anything not in the records is flagged. Statements trace to their sources. A person reviews and approves. Then export, in the donor's format."
**On-screen:** *Drafted from your records. Approved by your team.*

### Act 7. Connected impact (3:05–3:20)
**Picture:** all six surfaces float and converge; the feedback screens join (community feedback and complaints) as a seventh panel.
**VO (~25):** "From design to community feedback. From field records to verified results. From delivery to donor reporting. One platform."

### Act 8. Brand (3:20–3:30)
**VO (~20):** "DonorDesk. Programme management, monitoring, evaluation, accountability and learning. Every Programme. Every Result. One Platform."
**End card:** logo, donordesk.online, Create your free workspace; footer: *Screens show demonstration data.*

## 4. Production requirements specific to this option

| Need | Plan | Cost |
|---|---|---|
| 3D scenes (sphere, rising bars, map extrusion) | three.js inside the existing headless-browser stage (WebGL through software rendering) or Blender installed from a portable tarball | CPU render is slow: budget 3–5 s per frame for 3D shots, about 15–20 minutes per 25 s of 3D at 1080p, several hours at 4K |
| Data-driven geometry | Read real indicator values and district shapes from the tenant API for the 3D scenes | 1 day |
| Particle systems | three.js points or canvas-drawn particles in `film.js` | 1 day |
| Fast-cut editing | Rewrite `film.js` act functions; shorter holds, speed ramps by easing | 2 days |
| Sound design | Heavier: risers, impacts, UI cascades, data-stream whooshes | 1.5 days |
| Score | Sample-based, more rhythmic (pulse strings, timpani ostinato), tempo around 100 bpm | 1 day |

The existing stage can do 2.5D transforms but not real 3D; true 3D scenes are new work and the machine has no usable GPU.

## 5. Asset status
All product captures as in Option 1 §4, plus: real indicator and district data export for the 3D scenes; feedback screens (**CAPTURE**) for Act 7. No stock footage needed.

## 6. Risks
| Risk | Mitigation |
|---|---|
| Reads as generic AI-tech hype | Keep every spectacle moment tied to a real screen and real figure; use fewer, longer hero shots rather than constant effects |
| Overclaiming "intelligence" | Rule 2 above; the VO never says the platform "knows" or "predicts" |
| 3D render time | Limit 3D to Acts 1, 5 and 7; keep everything else in the 2.5D stage |
| Fatigue from motion | Hold the report act steady; use fewer cuts there |
| Weakest emotional link | Add a short human close (10 s stock) if we later decide it is needed, which would turn this into a hybrid |

## 7. Deliverables and effort
Same set as Option 1, plus a 15-second "data universe" sting for events. Effort about 3 extra days over Option 1 for 3D and fast-cut motion; 4K master render time rises to roughly 4–6 hours because of the 3D shots.
