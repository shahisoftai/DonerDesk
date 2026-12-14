# Video scripts and storyboards: Phases 70-74 (13 topics)

**DonorDesk Version 4.01** · written 2026-12-14. Narrator: en-US-AndrewNeural (male). Each step shows a caption (title + subtitle) on screen while the narration plays, then the screen action runs; the narration is the script. The same data file drives the recording (`Temp/video-tools/session-kit/s15_a.mjs`, `s15_b.mjs`, `s15_p.mjs`).

## Desktop (1707x960)

### C12. Keep your own lists
_Schools, clinics, wells: type each one once_ · file `C12-keep-your-own-lists.mp4` · 7 steps

| # | On screen (caption) | Narration |
|---|---|---|
| 1 | **Lists**: Things you keep once and choose from everywhere. | Some things belong to your whole organisation, not to one form. Schools, clinics, wells, partners. Keep each of them once, in Lists, and every form can choose from them instead of retyping names. |
| 2 | **Make a list**: A name, and the questions you ask about each one. | Choose Make a list and give it a name. Then write the questions you ask about each one. Here, a name and a district. The first question names each entry. |
| 3 | **Add entries**: One entry for each water point. | Now add the entries. Each one is a single record that everything else can point at. |
| 4 | **No repeats**: A repeated name is refused, in plain words. | If someone adds the same name again, even with different spacing or capital letters, DonorDesk refuses it and says why. The check is made by the database, so it holds for forms, imports, shared links and the field app alike. |
| 5 | **Choose from a list in a form**: Pick a name, never type it. | In the form designer, add a question of type Choose from a list, and pick your list. People type a few letters and choose. Whatever they pick points at the one real entry. |
| 6 | **History and retire**: Nothing is deleted. Everything is kept. | Open an entry to see what points at it and every change, question by question. An entry you no longer use is retired, never deleted, so reports and forms that used it keep working. |
| 7 | **Tools**: Import, who can see what, closed periods, automations. | Under Tools you can import a spreadsheet, decide who can see which entries, close a period, and tell someone when an entry changes. Lists are also available to Power BI and Excel, and to AI assistants. |

### C13. Work with a form's records
_Review, save views, add many, merge duplicates, close a period_ · file `C13-work-with-a-forms-records.mp4` · 7 steps

| # | On screen (caption) | Narration |
|---|---|---|
| 1 | **Records**: Everything people sent, in one place. | Every answer people send lands on the form's Records tab. Open your project, Collect, Forms, and then the form. |
| 2 | **Filter and sort**: Waiting, accepted, rejected. Newest first, or by any question. | Filter by waiting, accepted or rejected, and sort by date or by any question. Each record can be opened, accepted, or rejected with a reason the sender can read. |
| 3 | **Open and History**: Who sent, changed, accepted or merged it. | Open a record to see all its answers on one page. History lists who sent it, who changed or accepted it, and when. It shows what happened, never the answers themselves. |
| 4 | **Save a view**: Your columns and your order, kept under a name. | Under Columns and saving, choose the questions you want and the order, and save it as a view. A view only narrows what you may already see. It never gives access to anything. |
| 5 | **Add many records at once**: Paste rows from a spreadsheet. Each row is checked as you go. | For a batch from a paper register, open Add many records at once. Type or paste rows in the order of the columns. Each row is checked as you go, and one bad row stops the whole send, so nothing is half added. |
| 6 | **Find duplicates**: Merge them. Nothing is deleted. | Find duplicates lists records that look the same. Merge into the first record keeps one and sets the others aside. They are never deleted. Each one says merged into, and stays in the history. |
| 7 | **Closed periods**: A record in a closed period is refused, with the reason. | Under Closed periods, add a period by date range. A record whose answers fall in it is refused, whether it comes from the form, a link, a phone or an import, and the person is told why. |

### C15. Make a form smarter
_One record per facility per month, copied answers, exact positions and codes_ · file `C15-smarter-forms.mp4` · 7 steps

| # | On screen (caption) | Narration |
|---|---|---|
| 1 | **A smarter form**: Rules that stop mistakes before they happen. | A good form stops mistakes before they happen. In this video we build a facility visit form with four rules: no repeat visits in the same month, a district copied from the facility, an exact GPS position, and a scanned code. |
| 2 | **The questions**: A facility chosen from a list, a visit day, a position, a kit tag. | Name the form and add the questions. The facility is chosen from your list of facilities. The visit day is a date. Then a position, and a kit tag. |
| 3 | **No repeats**: One record per facility per month. | Add a no repeats rule: the same facility in the same month is refused, with a plain sentence. The database enforces it, so it holds from every way a record can arrive. |
| 4 | **Copy an answer**: The district follows the facility. | The district is not typed. It is copied from the facility that was picked, so it is always the same one, and it can never be mistyped. |
| 5 | **Exact position and codes**: A GPS accuracy limit, and a scanned code. | For the position, set how accurate the GPS fix must be. A weaker fix is refused, never rounded. The kit tag can be scanned from a barcode or QR code, and typing always works as well. |
| 6 | **Fields that fill themselves**: Serial numbers, who added it, a week, a unit. | Other question types fill themselves in: a serial number given when the record is sent, who added it, an epidemiological week, a month, an audio clip, and a unit beside a number. |
| 7 | **Rules written as formulas**: Ask a question only when another answer says so. | Rules can be written as formulas. Ask this only when the number of children is zero, and make it required then. A missing answer is never counted as zero, so a blank never silently passes a rule. |

### C16. Who sees which answers
_Limit records and questions by role, and give people their own values_ · file `C16-who-sees-which-answers.mp4` · 5 steps

| # | On screen (caption) | Narration |
|---|---|---|
| 1 | **Who sees which answers**: Decided per record and per question. | Sensitive programmes need more than who can open a form. DonorDesk lets you decide who sees which records, and even which questions, and says each rule as a plain sentence. |
| 2 | **Who can see which records**: For example: field officers see only what they sent. | Add a rule such as: field officers may see the records they sent themselves. With no rule, everyone who can open the form sees every record. Administrators are never held to a rule. |
| 3 | **Save the rule**: The rule is kept as a sentence. | Save it. These rules limit who can look at and export records. The totals that feed your indicators still count every accepted record. |
| 4 | **Who can see or change which questions**: A hidden answer is absent, never a blank or a zero. | Go one level deeper with a question rule. A role can be limited to viewing or editing only some questions. A hidden answer is simply absent, never shown as blank or zero, and a calculation built from a hidden question is hidden too. |
| 5 | **Values for people**: A rule can use each person's own value. | Values for people give someone a short name and value, such as partner equals Care. A rule can then show each person only the records that carry their own value. A person with no value sees nothing under that rule. |

### C17. Start a form from something you have
_Starters, an XLSForm, your own tool, a sheet or another system_ · file `C17-start-a-form-from-something-you-have.mp4` · 5 steps

| # | On screen (caption) | Narration |
|---|---|---|
| 1 | **Don't start from a blank page**: Pick the starting point that fits. | You rarely need to build a form question by question. Open Collect, Forms, and pick the starting point that fits what you already have. |
| 2 | **A ready-made starter**: A case file, a rapid alert, a health facility assessment. | Under Start from something that exists you will find starters, such as a case file, a rapid alert, a clinic register and a health facility assessment. Make a draft from one, read it, change what you need, then publish. |
| 3 | **An XLSForm**: From KoboToolbox, ODK or SurveyCTO. | Already have a form in KoboToolbox, ODK or SurveyCTO? Choose Start from an XLSForm and pick the file. You see the questions that were read, and every row that could not be read, with its row number and the reason. Nothing is saved until you open it in the designer. |
| 4 | **Your own tool**: A Word or Excel document you already use. | Or start from your own paper tool. Give a Word or Excel document and DonorDesk shows the questions it found beside the words they came from, with the lines it could not read. It reads headings, tick options and blanks. It does not guess. |
| 5 | **Records you already have**: A sheet, or another system's web address. | Records you already hold can come in too. Import many answers from a sheet, where one bad row stops the whole import and your own sheet comes back with a problems column. Or bring them in from another system's web address. The address and sign-in are used once and never stored. |

### J1. Feedback and complaints
_Log what people say, keep every case to a time limit, tell them the outcome_ · file `J1-feedback-and-complaints.mp4` · 6 steps

| # | On screen (caption) | Narration |
|---|---|---|
| 1 | **Feedback and complaints**: What people say about the project, and who is dealing with it. | Communities, partners and staff tell you things: a question, a suggestion, a complaint. Under Collect, Feedback, every case is kept in one place, with who is dealing with it and a time limit. |
| 2 | **Where things stand**: Open, past their time limit, days to first reply. | At the top you see where things stand: how many cases are open, how many are past their time limit, and the typical days to a first reply. Small numbers about sensitive topics are hidden so nobody can be identified. |
| 3 | **Record a case**: How it arrived, what it is about, what was said. | Under Record feedback you log a case. Say how it arrived, what it is about, and what was said. The person can ask to stay anonymous. Field officers can log feedback too, and see only the ordinary cases they logged. |
| 4 | **Move a case along**: Acknowledge, look into it, refer it, record the outcome. | Each case moves through clear steps: mark it as acknowledged, start looking into it, refer it to someone else, and record the outcome. A step taken late is kept as history, not as a red flag forever. |
| 5 | **Set aside, never delete**: Tests and duplicates leave the counts but stay on record. | A test, a duplicate or something not genuine is set aside with a reason, never deleted. It leaves the open counts, stays on the list under All, and can be reopened. |
| 6 | **A public feedback page**: People without an account can write to you. | You can also make a public feedback page with its own link. The person gets a follow-up code, shown once, to check what happened. We store only a fingerprint of that code, never the code itself. |

### J2. Evaluations, learning and interviews
_Plan evaluations, answer recommendations, and code what people said_ · file `J2-evaluations-learning-and-interviews.mp4` · 6 steps

| # | On screen (caption) | Narration |
|---|---|---|
| 1 | **Evaluations and learning**: Plan evaluations, answer recommendations, keep a learning log. | Quality and learning is where an evaluation lives. Under Review, Evaluations, plan an evaluation, give the organisation's answer to each recommendation, and keep a short log of what the team has learned. |
| 2 | **One evaluation**: Terms of reference, report received, recommendations. | Each evaluation shows where it stands: the terms of reference, whether the report has been received, and every recommendation with the response you gave. |
| 3 | **Answer each recommendation**: Accept, partly accept or decline, then track the action. | For each recommendation, give the organisation's answer, then start acting on it and mark it done. Nothing is left as a loose email. |
| 4 | **The learning log**: A short note of what the team has learned. | The learning log is a short list of what the team has learned, so the next project starts wiser than this one. |
| 5 | **Interviews and open answers**: Code passages, see the exact words behind each theme. | Under Interviews, add text people agreed to share, and leave names out. Mark the passages that matter and give each a code. Every theme shows the exact words behind it, cut straight from the source. |
| 6 | **Suggest with AI, and accept each one**: Only quotes found word for word in the text are kept. | If Ask DonorDesk is switched on, Suggest with AI proposes codes. A suggestion is kept only if its quote is found word for word in the real text. Nothing is saved until a person accepts it, or says not this one. |

### J3. Data quality, cohorts and sample sizes
_Check reported figures, follow the same people, and plan surveys_ · file `J3-data-quality-and-cohorts.mp4` · 5 steps

| # | On screen (caption) | Narration |
|---|---|---|
| 1 | **Data quality**: Pick a sample and check it against the site's own records. | Data quality checks whether reported figures match the records behind them. Pick a sample of figures, check each one against the site's records, and see which sites need support. Run it again next quarter to see what changed. |
| 2 | **Choose the sample**: A repeatable way to pick which figures to check. | Choose the sample, and the same method can be repeated every quarter, so the comparison is fair. |
| 3 | **Groups followed over time**: The same people, round after round. | A cohort follows the same people from one round to the next. They are known by a code, never by name, and someone who is missed is described as not seen, never lost. |
| 4 | **A cohort is personal data**: Lawful basis, purpose and a retention day first. | Because a cohort is personal data, set its lawful basis, purpose and a retention day before anyone is enrolled. Only the people you name can see it, and after the retention day nothing more can be recorded. |
| 5 | **Sample sizes and confidence**: How many to ask, how sure a figure is, and whether a change is real. | Sample sizes works out how many people to ask, how sure a figure is, and whether a change between two rounds is more than chance. Every answer states its method, and a small group is marked as illustrative. |

### I7. Connect Power BI and Excel
_A key, an OData address, and the data in your own tools_ · file `I7-connect-power-bi-and-excel.mp4` · 5 steps

| # | On screen (caption) | Narration |
|---|---|---|
| 1 | **Let your tools read your results**: Settings, API keys and webhooks. | Power BI, Excel and other tools can read your results, without anyone exporting a file. Open Settings, API keys and webhooks. |
| 2 | **Make a key**: Read-only, with the things you choose, shown once. | A key is read-only. Say what will use it, choose what it may read: projects, indicator values, results by place, lists, accepted records of forms. Choose all projects, or only some. It is shown once, so copy it then. |
| 3 | **Keys that expire**: A date, or after days of not being used. | A key can expire on a date, or stop working after a number of days without use. Finance is never included, and a key can only read; nothing here can change your data. |
| 4 | **The OData address**: Add it as a data source. The key is the password. | In Power BI or Excel, choose OData as the data source and use the DonorDesk address ending in slash api, slash v1, slash odata. Sign in with any user name, and your key as the password. Projects, indicators, indicator values, lists and form answers appear as tables. |
| 5 | **Gaps stay gaps**: A missing value is empty, never zero. | A missing value arrives as empty, never as zero, so a chart in Power BI shows the same honest picture as DonorDesk. Options a tool asks for that we do not support are refused by name, never silently ignored. |

### B8. The sector library
_278 ready-made indicators, with references, adopted as your own_ · file `B8-the-sector-library.mp4` · 4 steps

| # | On screen (caption) | Narration |
|---|---|---|
| 1 | **The sector library**: Indicators from recognised sources, ready to use. | The sector library holds ready-made indicators for more than thirty sectors, from water and health to education and protection. You adopt what fits, and the project keeps its own copy. |
| 2 | **Review before you rely on it**: Not yet reviewed, being reviewed, reviewed. | Every entry starts as not yet reviewed. A reviewer in your organisation can download a sheet for a sector, check each entry, and send it back. Until then, check each indicator before you rely on it. |
| 3 | **A standard is a reference, not a target**: Shown beside your target, never replacing it. | A standard such as fifteen litres per person per day is shown beside your target as a reference. It never replaces your target and never sets one for you. |
| 4 | **Adopt into your project**: The project owns the copy. | When you adopt an indicator, the project gets its own copy, placed under the result it fits, or left for you to place. If the library later publishes a newer version, you see what changed and apply it field by field. |

### F11. Data alerts
_Be told once when a figure crosses your rule_ · file `F11-data-alerts.mp4` · 4 steps

| # | On screen (caption) | Narration |
|---|---|---|
| 1 | **Data alerts**: An alert watches one figure. | An alert watches one figure and tells you once when it crosses your rule. You are told again only after it has recovered and crossed again, so you are never nagged. |
| 2 | **Choose a project**: Then add an alert. | Choose a project, then Show. Your alerts for that project are listed, and you can add one. |
| 3 | **Add an alert**: An indicator, a rule and a number. | Choose an indicator and a rule: the figure falls below a number, goes above one, is under a percent of its target, is worse than the period before, or has no figure for the latest ended period. Messages carry the indicator name and the figures only. |
| 4 | **What an alert will not do**: A rate is never judged as a percent of target. | An alert reads the figure as you would, under your own access. If you lose access to a project, you stop being told. A rate is never judged as a percentage of target, and a figure marked not applicable is no figure at all. |

## Phone (390x844)

### C14. Collect offline with a link
_People outside your team answer, even with no signal_ · file `C14-collect-offline-with-a-link.mp4` · 6 steps

| # | On screen (caption) | Narration |
|---|---|---|
| 1 | **A link, no account**: Anyone with the link can answer. | You can send a form to someone outside your team as a link. They need no account. Make it on the form's Share a link tab, give it a name and the number of days it works, and copy it once, because it is shown only once. |
| 2 | **Open it once with signal**: The phone keeps the page. | The person opens the link once while they have a signal. The phone keeps the page, in the language they choose. |
| 3 | **No signal**: The form still opens and works. | Now the signal is gone. The form still opens, and the person fills it in as normal. Questions marked optional can be left blank, and every other question is needed before sending. |
| 4 | **Send my answers**: Kept on the phone until there is signal. | Choose Send my answers. With no signal the answers are kept on the phone, not lost, and not sent twice. |
| 5 | **The signal returns**: Sent by themselves, once. | When the signal returns, the answers are sent by themselves, one at a time. Sending twice never makes two records. Answers the server refuses, for example because the link was withdrawn, stay on the phone and are counted, never silently dropped. |
| 6 | **Photos wait too**: The picture is kept on the phone and sent first. | Photos wait too. With no signal, the photo question still takes the picture and keeps it on the phone beside the answers. When the signal returns, each photo is sent first, then the answers, so the photo arrives with the right record. For your own staff, the field app does the same job with their forms and jobs. |

### C18. A long assessment on a phone
_Sections, one-tap answers, progress, and Send on the last section_ · file `C18-a-long-assessment-on-a-phone.mp4` · 6 steps

| # | On screen (caption) | Narration |
|---|---|---|
| 1 | **Start the assessment**: Choose the facility, then Start. | A long assessment is filled in one section at a time. Open the form, choose the facility you are visiting, and tap Start. |
| 2 | **Where you are**: Step 1 of 10, with a progress bar. | The top line tells you where you are, step one of ten, with a progress bar and how many sections are done. Questions marked optional can be left blank. Every other question is needed before you can send. |
| 3 | **One-tap answers**: Large buttons for Yes, No and short choices. | Short choices are large buttons, one tap each, so you are not scrolling through dropdown lists with a thumb. |
| 4 | **Problems show as you leave**: The contents marks a section as 'to fix'. | When you leave a section, its problems are shown, and the contents list marks it with how many are left to fix. A problem never stops you moving on, so a slow answer does not block the rest of the visit. |
| 5 | **Send is on the last section**: With a jump to every section still to fix. | Send appears only on the last section, so nobody sends by mistake on section three. Before you send, a list shows each section that still needs fixing, with a link that jumps straight to it. |
| 6 | **Photos and signatures**: Several photos per question, a signature pad. | A photo question takes several photos. A signature is drawn with a finger and kept only when you choose Use this signature. The sent visit then waits for review, with a score by section. |

