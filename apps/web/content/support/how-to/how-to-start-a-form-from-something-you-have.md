# How to Start a Form From Something You Already Have

You rarely need to build a form question by question. Open **Projects → your project → Collect → Forms** and pick the starting point that fits.

## A ready-made starter

Under **Start from something that exists** choose **Make a draft from this** on a starter, such as a case file, who-does-what-where, a rapid alert, damage and needs, a clinic register, or a health facility assessment. You get a draft with the questions filled in. **Open the draft**, change what you need, then **Publish**. Starters are marked "not yet checked by a sector reviewer": read each question before you use it.

A draft cannot be published until it says which indicator it feeds, unless it is an assessment. You will be told: "Say which indicator this form feeds before publishing it."

## An XLSForm from KoboToolbox, ODK or SurveyCTO

Choose **Start from an XLSForm**, then **Choose an XLSForm** and pick the `.xlsx` file. You see the questions, groups, choices and simple rules that were read. Rows that could not be read are listed with their row number and the reason, for example an unknown question type, so you can fix them. Nothing is saved until you open the proposal in the designer and save it.

## Your own paper tool

Choose **Make a form from your own tool** and give a Word or Excel document. The questions it finds are shown beside the words they came from, with the lines it could not read. It reads headings, tick options and blanks. It does not guess.

## Records you already have

- **Import many answers from a sheet**: download the sheet for the form, fill it in, then **Check the sheet**. One bad row stops the whole import, and **Download the rows to fix** gives you your own sheet back with a Problems column. Imported answers wait as records to review.
- **Bring in records from another system**: choose **Bring in records from another system**, type the **Web address (https)**, and choose how it signs in (**No sign-in**, **A key (bearer)** or **A user name and password**). DonorDesk reads the list, matches columns to questions by key or label, and runs the ordinary import. The address and credentials are used for that request only and are never stored. Importing the same records again stores them once.

## A table you uploaded to Data

A column of an uploaded table can be matched to the entries of one of your lists. Names are matched ignoring case, accents and spacing. Only a single match counts; a name that matches nothing, or several entries, stays as typed and is counted as a warning. See [How to keep your own lists](/support/how-to/keep-your-own-lists).
