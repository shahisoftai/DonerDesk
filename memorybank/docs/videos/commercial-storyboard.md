# DonorDesk commercial: Stage 1 storyboard

Companion to `commercial-4min-production.md` (script, claims, specs). Each frame is a still the animatic (Stage 2) is built from. **Plate** = a clean 3840x2160 dark-mode capture from `Temp/commercial/capture/plates.mjs`; **MG** = motion graphic built in the edit; **PHONE** = real-device capture still to be shot; **GEN** = recorded interaction (not a still).

Frame IDs are `S<scene>.<n>`. Duration is the on-screen hold; moves are 2.5D camera moves on the plate. The thread value is **Hygiene sessions held**.

## Scene 1. The promise and the scatter (0:00–0:22)
| Frame | Time | Picture | Source | Move |
|---|---|---|---|---|
| S1.1 | 0:00–0:04 | Black; one cobalt light streak crosses | MG | light sweep L→R |
| S1.2 | 0:04–0:10 | Words *Targets. Communities. Results.* appear one by one, depth blur | MG type | slow push-in |
| S1.3 | 0:10–0:17 | Words break into drifting fragments: spreadsheet, photo grid, Word page, logframe table | MG props (generic, no real names) | pull-back, parallax |
| S1.4 | 0:17–0:22 | Caption *The proof is scattered.*; fragments pulled to one cobalt point | MG | accelerating converge |

## Scene 2. One place (0:22–0:40)
| S2.1 | 0:22–0:27 | Point blooms into the **logo** (vector), soft glow | Logo master | scale 92→100% |
| S2.2 | 0:27–0:34 | Home screen rises behind the logo as a floating panel | Plate `s2-home` | rise + 5° perspective |
| S2.3 | 0:34–0:40 | Four icons line up: Plan, Collect, Verify, Report; tagline | MG | stagger 4 frames |

## Scene 3. Plan (0:40–1:10)
| S3.1 | 0:40–0:48 | Wizard: proposal file dropped, suggestions appear | GEN (re-record) + plate `s3-wizard` | push-in on drop zone |
| S3.2 | 0:48–0:54 | "Show in the document" opens the source passage | GEN | cut on click |
| S3.3 | 0:54–1:01 | Results framework, toggle to logframe wording | Plate `s3-framework` x2 states | cross-dissolve through the table |
| S3.4 | 1:01–1:10 | Lines link result → indicator → activity; **Hygiene sessions held** highlights | Plates `s3-framework`, `s3-workplan` + MG connectors | camera glides along the line |

## Scene 4. Collect, even offline (1:10–1:42)
| S4.1 | 1:10–1:16 | Phone in dark space, airplane-mode icon on | PHONE | slow orbit 6° |
| S4.2 | 1:16–1:27 | Form filled, photo taken, GPS locks | PHONE (real capture, device frame) | macro on the screen |
| S4.3 | 1:27–1:33 | *Waiting to send*, then airplane mode off, sent | PHONE | cut on the toggle |
| S4.4 | 1:33–1:42 | The data point flies from the phone to the review queue, *Waiting for review* | MG + Plate `s5-review` | arc across, lands on a card |

## Scene 5. Verify and keep the proof (1:42–2:10)
| S5.1 | 1:42–1:50 | Reviewer accepts the record; figure lands as draft | GEN + Plate `s5-review` | push-in |
| S5.2 | 1:50–1:58 | Value turns **Verified**, lock icon ticks | GEN | hold on the badge |
| S5.3 | 1:58–2:04 | Evidence photo attaches; trail opens | Plate `s5-evidence` | drift right |
| S5.4 | 2:04–2:10 | Audit log scrolls, one second | Plate `s5-audit` | fast scroll, defocus out |

## Scene 6. See results (2:10–2:45)
| S6.1 | 2:10–2:17 | Chart line draws itself against baseline and target; stoplight | Plate `s6-entry-sheet` / `s6-data-center` + MG draw-on | line draw 24 frames |
| S6.2 | 2:17–2:25 | Results map; districts shade; drill into a facility | GEN + Plate `s6-map` | push-in on a district |
| S6.3 | 2:25–2:29 | Finance cutaway, spending against time | Plate `s6-finance` | quick cut |
| S6.4 | 2:29–2:38 | Sector dashboard from a template | Plate `s6-dashboard`, `s6-templates` | parallax across tiles |
| S6.5 | 2:38–2:45 | Share dialog; PDF and slide icons peel out | GEN + MG | peel and settle |

## Scene 7. The report, hero (2:45–3:30)
| S7.1 | 2:45–2:52 | Period chosen, donor template uploaded | Plate `s7-donor-template` | push-in |
| S7.2 | 2:52–3:02 | **Generate**; sections assemble as stacked panels; tables and charts snap in | GEN (no fallback text) + Plate `s7-report` | pull-back as panels stack |
| S7.3 | 3:02–3:14 | Zoom on a sentence with the thread value; checks panel opens, source and evidence light up | GEN | macro push to text |
| S7.4 | 3:14–3:20 | A flagged statement, "needs a decision" | GEN | hold |
| S7.5 | 3:20–3:30 | Approve, export; document slides to camera, elements dissolve into the network | Plate `s7-export` + MG | document to camera |

## Scene 8. Close (3:30–4:00)
| S8.1 | 3:30–3:36 | Six surfaces float together, converge to cobalt point | Plates (S3 framework, S4 phone, S5 evidence, S6 map, S6 dashboard, S7 report) + MG | converge, hit at 3:36 |
| S8.2 | 3:36–3:42 | Logo resolves, glow, long tail | Logo master | scale + bloom |
| S8.3 | 3:42–4:00 | End card: tagline, `donordesk.online`, **Start free.** | MG type | hold 12 s, room-tone tail |

## Visual references (mood, not to copy)
- Layout, depth and edge light: premium SaaS launch films (Linear, Stripe, Notion launch videos).
- Palette: the product's own dark tokens, #0B1220 to #121A2B, Cobalt #93B2FB, Teal #2DD4BF; the logo's green and orange is the only warm colour.
- Rule: if a frame is not a real capture of the product, it is a graphic that does not pretend to be one.

## Stage 2 inputs (animatic)
All frames above as stills at 1920x1080, scratch VO from `Temp/videos/voice-samples/commercial_en-US-GuyNeural/` regenerated for the new script, temp score from `Temp/video-tools/music3.py`. Cut to the section-3 timings in the production document; reject any frame that cannot hold its time.
