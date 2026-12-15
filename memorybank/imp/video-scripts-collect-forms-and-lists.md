# Video scripts and storyboards: C12-C18: lists, form records, smarter forms, access, offline and long assessments, live narration

**DonorDesk Version 4.01** · written 2026-12-15. Narrator: en-US-AndrewNeural (male). **The voice and the screen run at the same time**: every row is one beat, the narration of that row is spoken while the screen does what the "On screen" column says, and the next row starts when both are done. The same data file drives the recording (`Temp/video-tools/session-kit/roles_day.mjs`, engine `live.mjs`, build `build_live.py`).

Rules for every take: sign in as that role's own account on the test tenant; open, hover, select and fill, but stop short of the final button on anything that changes records, so a take can be repeated. Each video shows only what the role can really do (permissions table, role navigation, project stages).

## C12. Keep your own lists
_Schools, clinics, wells: type each one once, choose it everywhere_ · file `C12-keep-your-own-lists.mp4` · account `riverbend.a2m0116@example.org`

### Lists: Things you keep once and choose from everywhere.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 1 | Lists page in the menu. | Some things belong to your whole organisation, not to one form. Schools, health facilities, wells, vehicles, partners. Keep each of them once, in Lists, and every form can choose from them instead of retyping names. It saves typing, and it stops the same school being spelled three ways. Open Lists in the side menu. |
| 2 | Make a list; Use this set; Describe what you track. | You can start in four ways. Make a list from scratch. Start from a spreadsheet. Use a ready made set, which are generic starters that name no sector. Or describe what you track in a few sentences, and DonorDesk proposes lists and questions, each beside the words it came from. Nothing is made until you press Make these lists, and the description feature needs Ask DonorDesk switched on. |

### Make a list: A name, and the questions you ask about each one.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 3 | Name of the list; Question 1, Add a question. | Choose Make a list and give it a name. Then write the questions you ask about each one. Here, a name and a district. The first question names each entry, so choose which question is the name. Each question has a kind of answer, and you can tick that it must be answered. |
| 4 | No two with the same answer. | On a question that must be unique, tick No two with the same answer. For a water point, that is its name. It is checked everywhere an entry can arrive: the form, a spreadsheet, a shared link and the field app. The check is made by the database, so it cannot be bypassed. |
| 5 | Make the list. | Choose Make the list. You land on the list's page, with its entries, which are empty for now. |

### Add entries: Each one is a single record that everything points at.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 6 | Add a Water point: Name, District, Save. | Now add the entries. Choose Add a water point, type the name and the district, and save. Each entry is a single record. Everything else points at it, so a name typed once is the same water point in every form, report and map. |
| 7 | Or import a spreadsheet. | To bring many in at once, choose Import under Tools. Each column is matched to a question by its wording, and a column that chooses from another list is read by the entry's name. Any bad row stops the whole sheet, and is named, so nothing is half added. |

### No repeats: A repeated name is refused, in plain words.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 8 | Same name again: refused. | If someone adds the same name again, even with different spacing or capital letters, DonorDesk refuses it, and says why in plain words, for example: another water point already has the same name. The same holds for forms, imports, shared links and the field app alike. |

### Choose from a list in a form: Pick a name, never type it.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 9 | Form designer: Type, Choose from a list. | In the form designer, add a question of type Choose from a list, or Choose several from a list, and pick your list. People type a few letters and choose. Whatever they pick points at the one real entry, so there are no spelling variants. You can narrow the choices by an earlier answer, for example only the water points in the district they chose. |
| 10 | Copy an answer from the entry. | A form can also copy an answer from the entry someone picked, for example the district, so the district follows the water point and can never be mistyped. The next videos cover it. |

### History, retire and links: Nothing is deleted. Everything is kept.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 11 | Open an entry: what points at it, history. | Open an entry to see what points at it, and every change, question by question. An older version can be put back, as a new version. An entry you no longer use is retired, never deleted, so the reports and forms that used it keep working. Restoring it is refused if a live entry has taken its unique answers meanwhile. |

### Tools: Who sees what, closed periods, review, automations.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 12 | Tools: Who can see what. | Under Tools, you decide who sees which entries. With no rule, everyone who may use lists sees every entry. Add rules, such as field officers may see the entries they added themselves. Field officers and outside partners see a list only when a rule names them, and an administrator is never held to a rule. A change is previewed first, so entries never become invalid silently. |
| 13 | Closed periods and review. | A list can lock entries by date, so a closed month cannot be changed, and anyone with the review right can still reopen it. It can also require a reviewer to approve entries before they count, with sending back and reopening kept as history. |
| 14 | When ... then ... | And a rule can say, when something happens, then do something. When an entry changes or a date arrives, tell someone, fill in an answer, or add an entry to another list. Every action goes through the same checks, a failing action never fails the change, and a chain stops after three steps. |
| 15 | Shared add links; Power BI, API and AI assistants. | A shared link lets people without an account add entries, but not for a list that holds personal data. Lists can also be read by Power BI and Excel through the OData feed, by an API key with the lists scope, and by AI assistants, always under the same access rules. |

### Copy records into a list: On a form's page.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 16 | See what would be copied; Facilities as a list. | Two more shortcuts. On a form's page, choose See what would be copied, and DonorDesk lists what would be added to a list, leaving out photos, signatures and place answers. And an administrator can copy the facilities from the places list into a list, so forms can choose from them. The places list stays the source for maps. That is keeping your own lists. |

_16 beats, about 821 words, roughly 5.7 minutes of narration._

## C13. Work with a form's records
_Review, save views, add many, merge duplicates, close a period_ · file `C13-work-with-a-forms-records.mp4` · account `amina.hassan.584313@example.org`

### Records: Everything people sent, in one place.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 1 | Form page; Records (7 waiting). | Once people send answers to a form, the records are listed on the form's page. Open your project, Collect, Forms, and then the form. The Records tab says how many are waiting for review. |
| 2 | Filter and sort. | Filter by waiting for review, accepted, rejected or all records, and sort by newest first, oldest first, or by any question, low to high or high to low. Each record can be opened, accepted, or rejected with a reason the sender can read. |

### Open a record: All answers on one page, and its history.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 3 | A record: answers; History. | Open a record to see all its answers on one page. History lists who sent it, who changed, accepted, rejected or merged it, and when. It shows what happened, never the answers themselves. Accept moves it into the totals. Reject needs a reason, and the sender can read it. Return to waiting puts an accepted or rejected record back. |
| 4 | Only accepted records count. | Only accepted records count toward indicators. A record from a link or a connector arrives waiting, and a record you reject keeps its history. |

### Save a view: Your columns and your order, kept under a name.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 5 | Columns and saving: choose questions; Save as a new view. | Under Columns and saving, choose the questions you want to see and the order, and save it as a view with a name. A view is personal to you unless a project editor shares it. It only narrows and orders what you may already see. It never gives access to anything. |

### Add many records at once: Paste rows from a spreadsheet.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 6 | Fill in tab: Add many records at once. | For a batch from a paper register, open Add many records at once on the Fill in tab. Type, or paste rows copied from a spreadsheet, in the order of the columns. Each row is checked as you go with the same rules the form uses. |
| 7 | One bad row stops the whole send. | One bad row stops the whole send, so nothing is half added. Sending the same rows again stores them once. Photos, signatures and tables are filled in on the form itself. Or download the sheet made for the form, fill one row for each record, and import it, getting your own sheet back with a Problems column for any row to fix. |

### Find duplicates: Merge them. Nothing is deleted.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 8 | Find duplicates; choose questions to compare. | Choose Find duplicates, then the questions to compare, such as the village and the visit date. DonorDesk lists records that match. |
| 9 | Merge into the first record. | Merge into the first record keeps the first one and sets the others aside. They are never deleted. Each one says merged into, and stays in the history. It needs the right to verify, and the first record must still be valid. |

### Closed periods: A record in a closed period is refused, with the reason.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 10 | Closed periods: Add a closed period. | Under Closed periods, add a period by date range, up to a day, or by a chosen answer. A record whose answers fall in it is refused, whether it comes from the form, a link, a phone or an import, and the person is told why. Anyone with the review right can still reopen it. |

### Tell someone, values for people: When something happens.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 11 | When something happens, tell someone. | Under When something happens, tell someone, pick the event, or a date, and the person. They are told in the app, or by email if that is their setting. The message never carries the answers themselves. Date rules fire once a day for each record. |
| 12 | Values for people. | Values for people give someone on the project a short name and value, for example partner equals Care. A rule can then show each person only the records carrying their own value. A person with no value sees nothing under that rule. The next video explains who sees which answers. |
| 13 | Close this form; Reopen. | Finally, Close this form stops new answers, and Reopen this form reverses it. A published form's questions cannot change, and totals that feed indicators count every accepted record, whatever the viewing rules. That is working with a form's records. |

_13 beats, about 571 words, roughly 4.0 minutes of narration._

## C14. Collect offline with a link
_People outside your team answer, even with no signal_ · file `C14-collect-offline-with-a-link.mp4` · account `null`

### A link, no account: Anyone with the link can answer.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 1 | Share a link: name, days, Make a link. | You can send a form to someone outside your team as a link. They need no account. Make it on the form's Share a link tab, give it a name that says who it is for, and the number of days it works, and copy it once. It is shown only once, because DonorDesk stores only a fingerprint of it. A link can be withdrawn at any time. |

### Open it once with signal: The phone keeps the page.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 2 | Language choice. | The person opens the link once, while they have a signal. The phone keeps the page, and the questions only, never your mappings or counts. They can choose the language the form is shown in. |

### No signal: The form still opens and works.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 3 | Offline: fill in the form. | Now the signal is gone. The form still opens, and the person fills it in as normal. Questions marked optional can be left blank, and every other question is needed before sending. The same rules run on the phone as on the server. |
| 4 | Send my answers: kept on the phone. | Choose Send my answers. With no signal the answers are kept on the phone, not lost, and not sent twice. Each set is kept under its own number, up to two hundred. |

### The signal returns: Sent by themselves, once.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 5 | Back online: sent one at a time. | When the signal returns, the answers are sent by themselves, one at a time. Sending twice never makes two records. Answers the server refuses, for example because the link was withdrawn or the period is closed, stay on the phone and are counted, never silently dropped. |

### Photos travel too: Pictures taken in the form travel with the answers.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 6 | Photos kept with the answers. | Photos taken while filling the form, in an interview or a visit, are kept on the phone too, up to five megabytes each and a hundred megabytes in all. When the signal returns, each is sent first, and then the answers, to the right record. A public record is marked as coming from a link, never from a person. |
| 7 | Your own staff: the field app. | For your own staff, the field app does the same job with their forms and jobs. And in the form's records, the answers from your link arrive waiting for review, like any other. That is collecting offline with a link. |

_7 beats, about 323 words, roughly 2.2 minutes of narration._

## C15. Make a form smarter
_One record per facility per month, copied answers, exact positions and codes_ · file `C15-make-a-form-smarter.mp4` · account `amina.hassan.584313@example.org`

### A smarter form: Rules that stop mistakes before they happen.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 1 | New form: Form name. | A good form stops mistakes before they happen. These settings are all off until you turn them on, so a form you already have works exactly as before. Open Collect, Forms, New form. We build a facility visit form with four rules: no repeat visits in the same month, a district copied from the facility, an exact GPS position, and a scanned code. |
| 2 | The questions. | Name the form and add the questions. The facility is chosen from your list of facilities. The visit day is a date. Then the copied district, a position, and a kit tag. |

### No repeats: One record per facility per month.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 3 | Assessment settings: Add a no-repeats rule. | Add a no repeats rule. In the designer open Assessment settings, choose Add a no repeats rule, type the key of the question, and pick a date question and per month. You can also choose day, week, quarter or year. |
| 4 | The sentence under the rule. | Read the sentence under the rule: only one record for the same facility in the same month of the visit day. That is exactly what will be refused. Every way a record can arrive is held to it: the form, a shared link, a sheet, KoboToolbox or SurveyCTO, and the field app, and the database enforces it. A rejected record gives up its answers. |

### Copy an answer: The district follows the facility.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 5 | Copied from the chosen entry. | The district is not typed. Add a question of type Copied from the chosen entry, choose the facility question to copy from, and which answer to copy, the district. People do not type it, so it is always the same one and can never be mistyped. A person who may not see that answer gets nothing, never a guess. |

### Exact position and codes: A GPS accuracy limit, and a scanned code.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 6 | Least exact position accepted, in metres. | On a GPS question set the least exact position accepted, in metres. The phone keeps looking until it is accurate enough, and shows how close it is. A weaker fix is refused, never rounded. You can tick Accept a typed position or the best reading so far, and such a record is marked in its quality flags. |
| 7 | Scanned code question. | A scanned code question opens the camera on phones that can scan. The code can always be typed, and an optional format, a zero for a digit, L for a letter, A for a letter or digit, is checked the same way. |

### Fields that fill themselves: Serial numbers, who added it, a week, a clip, a unit.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 8 | Add a question: Type list. | Other question types fill themselves in. A serial number given when the record is sent, with text before the number and how many digits, so two people never get the same one, though numbers may have gaps. Who added it or last reviewed it, given by the system, and empty for a record from a link. |
| 9 | Week, fortnight, month; clip; person; unit. | An epidemiological week, a fortnight or a month, written one way, for example twenty twenty six w seven. A recorded clip, up to ten megabytes. A person of the organisation. And a number can say what it counts, such as children or kilograms, shown beside the box and never converted. |

### Rules written as formulas: Ask a question only when another answer says so.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 10 | Rules written as formulas: Ask this only when; Make it required when. | Rules can be written as formulas. Open Rules written as formulas on a question. Ask this only when, and make it required when, take an expression naming earlier questions by their key, for example q two equals zero. |
| 11 | A missing answer is never 0. | A missing input never counts as zero. Arithmetic with a blank gives a missing answer, a comparison with a blank is unknown, and an unknown ask this only when asks the question. A formula that is too long or too deep is refused, so a form can never freeze a phone. Save the draft, read it, and publish. That is a smarter form. |

_11 beats, about 564 words, roughly 3.9 minutes of narration._

## C16. Who sees which answers
_Limit records and questions by role, and give people their own values_ · file `C16-who-sees-which-answers.mp4` · account `amina.hassan.584313@example.org`

### Who sees which answers: Decided per record and per question.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 1 | Published form: who can see. | Sensitive programmes need more than who can open a form. DonorDesk lets you decide who sees which records, and even which questions, and says each rule as a plain sentence. These rules are on a published form, and they keep working after it is published. |

### Who can see which records: For example: field officers see only what they sent.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 2 | Add a rule. | Add a rule such as: field officers may see the records they sent themselves. A rule names who it covers, and whether they may see or export. With no rule, everyone who can open the form sees every record. Administrators are never held to a rule. And a rule written for field officers does not cover a project manager, so say so in the rule if it should. |
| 3 | Save who sees what. | Save it, and the rule is kept as a sentence. These rules limit who can look at and export records, and a form with record rules is never served row by row on a share link. The totals that feed your indicators still count every accepted record. |

### Who can see or change which questions: A hidden answer is absent, never a blank or a zero.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 4 | Add a question rule. | Go one level deeper with a question rule. A role can be limited to viewing or editing only some questions, or to all questions except some. A hidden answer is simply absent, never shown as blank or zero, and a calculation built from a hidden question is hidden too. |
| 5 | What it applies to. | It applies to every reader of the form's records: the records list, review, scores, comparisons, exports, the form's dataset, the public link and the phone's offline pack. A score or comparison built partly from a hidden question is refused, and an export leaves it out. The public link asks only the questions that role may change. |

### Values for people: A rule can use each person's own value.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 6 | Values for people: short name and value. | Values for people give someone a short name and a value, such as partner equals Care. A rule can then show each person only the records that carry their own value. A person with no value sees nothing under that rule, and a record they add carries their own value whatever they send. These values reach the rules only. They are never part of a formula, a report or the public API. |
| 7 | Everything is audited. | Every change to these rules is audited, and the values are recorded by key only. That is who sees which answers. |

_7 beats, about 358 words, roughly 2.5 minutes of narration._

## C17. Start a form from something you have
_Starters, an XLSForm, your own tool, a sheet or another system_ · file `C17-start-a-form-from-something-you-have.mp4` · account `amina.hassan.584313@example.org`

### Don't start from a blank page: Pick the starting point that fits.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 1 | Collect, Forms: Start from something that exists. | You rarely need to build a form question by question. Open Collect, Forms, and pick the starting point that fits what you already have. There are five. A ready made starter. An XLSForm. Your own Word or Excel tool. A sheet of records. Or another system's web address. |

### A ready-made starter: A case file, a rapid alert, a health facility assessment.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 2 | Starters: Make a draft from this. | Under Start from something that exists you will find starters: a case file, a who does what where, a rapid alert, a damage and needs form, a clinic register, and a health facility assessment. Make a draft from one, read it, change what you need, then publish. Starters name no sector, and the health facility assessment says plainly that no sector reviewer has checked it. |

### An XLSForm: From KoboToolbox, ODK or SurveyCTO.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 3 | Start from an XLSForm: choose the file. | Already have a form in KoboToolbox, ODK or SurveyCTO? Choose Start from an XLSForm and pick the file. You see the questions, groups, choices and simple rules that were read, and every row that could not be read, with its row number and the reason. Nothing is saved until you open it in the designer, and what cannot be read is listed, never guessed. |

### Your own tool: A Word or Excel document you already use.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 4 | Make a form from your own tool. | Or start from your own paper tool. Give a Word or Excel document and DonorDesk shows the questions it found beside the words they came from, with the lines it could not read. It reads headings, tick options and blanks, and a table arrives as columns. It is not a guess by a model. It is a proposal, and you decide what to keep. |

### Records you already have: A sheet, or another system's web address.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 5 | Import many answers from a sheet. | Records you already hold can come in too. Import many answers from a sheet, where one bad row stops the whole import and your own sheet comes back with a Problems column. Each row is stored under a number made from the sheet itself, so the same sheet twice stores once. |
| 6 | Bring in records from another system. | Or bring them in from another system's web address. The address and sign in are used once for that request and never stored, audited or shown again. DonorDesk makes one request to a public address only, follows no redirects, and matches the columns to your questions by name, never guessing further. A repeat stores once. That is starting a form from something you have. |

_6 beats, about 356 words, roughly 2.5 minutes of narration._

## C18. A long assessment on a phone
_Sections, one-tap answers, progress, and Send on the last section_ · file `C18-a-long-assessment-on-a-phone.mp4` · account `amina.hassan.584313@example.org`

### Start the assessment: Choose the facility, then Start.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 1 | Form: Fill in; choose the facility; Start. | A long assessment is filled in one section at a time, with one record for each facility visit. Open the form, from Given to you on your Home, choose the facility you are visiting, and tap Start. An assessor who has facilities given sees only those. |

### Where you are: Step 1 of 10, with a progress bar.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 2 | Step 1 of 10; progress. | The top line tells you where you are, step one of ten, with a progress bar and how many sections are done. Each section title has its own colour, so you can find your place. Questions marked optional can be left blank, and every other question is needed before you can send. |
| 3 | Facts offered from the last visit. | Facts that rarely change are offered from the last visit and marked From the last visit. Check them. They are shown, never sent without you confirming. |

### One-tap answers: Large buttons for Yes, No and short choices.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 4 | Next section; large buttons. | Short choices are large buttons, one tap each, so you are not scrolling through dropdown lists with a thumb. A section that does not apply, for example a laboratory the facility does not have, is skipped, and the facility is not marked down for it. |

### Problems show as you leave: The contents marks a section as 'to fix'.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 5 | Contents: to fix counts. | When you leave a section, its problems are shown, and the contents list marks it with how many are left to fix. A problem never stops you moving on, so a slow answer does not block the rest of the visit. Tap the section pull down at the top to jump to any section. |
| 6 | Draft saved as you go. | A draft is saved while you fill, on the server when you are online and on the phone when you are not. Come back later and choose Continue. A draft that nobody touches for sixty days is removed. |

### Photos, position and signature: Several photos per question, a signature pad.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 7 | Photo question; GPS; signature. | A photo question takes several photos, up to ten. A GPS question keeps looking until the position is accurate enough. A signature is drawn with a finger, and is kept only when you choose Use this signature, until then it says Not saved yet. |
| 8 | Not visited. | If a facility cannot be visited, choose Not visited and say why. Your manager sees it, and the facility is marked in the coverage by district. |

### Send is on the last section: With a jump to every section still to fix.

| # | On screen | Narration (spoken at the same time) |
|---|---|---|
| 9 | Sign-off section: Before you send. | Send appears only on the last section, so nobody sends by mistake on section three. Before you send, a list shows each section that still needs fixing, with a link that jumps straight to it. With no signal, the button reads Save on this phone, and the visit is sent by itself later. |
| 10 | After sending: score and review. | The sent visit then waits for review, with a score by section, and any quick visit or far away position flagged for the reviewer. A missing answer is never counted as zero, and the score says how many items it stands on. That is a long assessment on a phone. |

_10 beats, about 434 words, roughly 3.0 minutes of narration._

