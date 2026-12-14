# How to Make a Form Smarter: No Repeats, Copied Answers, Exact Positions, Codes and Who Sees What

These settings are all off until you turn them on, so a form you already have works exactly as before. Open **Projects → your project → Collect → Forms**, then a draft form (or **New form**).

## Allow only one record per facility per month (no repeats)

1. In the designer open **Assessment settings** and find **No repeats**.
2. Choose **Add a no-repeats rule**, type the key of the question (shown under each question), and optionally pick a date question and **per month** (or day, week, quarter, year).
3. Read the sentence under the rule, for example "Only one record for the same Facility in the same month of Visit day." That is what will be refused.

Every way a record arrives is held to it: the form, a shared link, a sheet, KoboToolbox or SurveyCTO, and the field app. A rejected record gives up its answers; returning it to waiting is refused if another record took them. After a form is published, **Check existing records** lists records that already share the same answers. It only lists them; nothing is changed or deleted.

## Copy an answer from the facility someone picked

Add a **Choose from a list** question (for example Facility), then a question of type **Copied from the chosen entry**. Choose the question to copy from and which answer to copy (for example District). People do not type it: it appears as soon as they pick the entry, and the value is kept as it was on the day of the visit, so changing the facility later does not rewrite old visits. If a person may not see that answer, it stays empty rather than guessed. Choosing from a list also works on the phone with no signal, once the project has been downloaded.

## Ask for an exact position

On a **GPS point** question, set **Least exact position accepted, in metres**. The phone keeps looking until it is accurate enough and shows how close it is. Tick **Accept a typed position or the best reading so far** if the place has no good signal; those positions are kept and marked as typed or best available, and the visit's checks mention them.

## Scan a barcode or QR code

Add a **Scanned code** question. On phones that can scan, a **Scan** button opens the camera; the code can always be typed, and an optional format (0 digit, L letter, A letter or digit) is checked the same way.

## Start from an XLSForm

On the forms page choose **Start from an XLSForm** and pick the `.xlsx` file from KoboToolbox, ODK or SurveyCTO. You see the questions, groups, choices and simple rules that were read, and every row that could not be read with the reason. Nothing is saved until you open it in the designer and save it.

## Decide who sees which records

On a published form, **Who can see which records** lets you add rules such as "Field officers may see the records they sent themselves". With no rule everyone who can open the form sees every record. Administrators are never held to a rule. These rules limit who can look at and export records; the totals that feed indicators still count every accepted record.
