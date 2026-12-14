# How to Control Who Sees What on a Form

This page is for **project managers and administrators** who design forms. A form can limit which **records** a person sees and which **questions** they see or change. Nothing here changes what the totals add up: totals applied to indicators still count every accepted record. Administrators are never held to these rules.

Open the project, then **Data**, then **Forms**, and open the form. The settings are at the bottom of the form page.

## Who can see which records

**Who can see which records** has one sentence per rule, such as "Field officers may see the records they sent themselves". With no rule, everyone who can open the form sees every record. You can match a question to a value set for each person (see **Values for people** below), so one rule serves every partner.

## Who can see or change which questions

**Who can see or change which questions** limits questions by role.

1. Choose **Add a question rule**.
2. Tick the roles. Ticking none means everyone.
3. Choose **May see** or **May change**, then **Every question except…** or **Only these questions…**, and tick the questions.
4. Choose **Save**.

What a role may not see is left out for them everywhere: the records table, files, charts, the dataset of the form, the phone and messages. A calculated question built from a hidden question is left out too. A question a role may see but not change is not asked of them when they fill the form. A score built partly from a hidden question is not shown to that role.

If a rule would make the form impossible to fill (a required question the role cannot see), saving says so. Give the question a starting answer, or let the role see it.

## Values for people

**Values for people** sets a short name and a value for a person on the project, for example `partner` = `Care`. A rule can then show each person only the records where an answer matches their own value, and a record they add is filed under their own value whatever they type. A person with no value sees nothing under such a rule.

## Closed periods

**Closed periods** stop records from being added for a month, a date range or an answer. A record that falls in a closed period is refused, from a form, a link, a phone or an import, with the reason you wrote. Turn **Closed now** off to accept records again. Records already stored are not changed.

## When something happens, tell someone

**When something happens, tell someone** sends a message when a record is sent or reviewed, when an answer becomes something, or a number of days before a date on the record. You can tell the person who sent the record, everyone with a role on the project, or one person. Use `{Question}` in a message to quote an answer. A question that any role is kept from seeing is never quoted, and nothing is quoted on a form that limits who sees which records.

## Find duplicate records

**Find duplicate records** lists records that give the same answers to the questions you choose, ignoring capitals, accents and spacing. **Merge into the first record** keeps the first and sets the others aside with a note; nothing is deleted. Anyone who may review records can use it, but not a person whose role hides a question of the form.

## History of a record

**History** beside a record shows who sent it, accepted it, returned it or merged it, and when. It never shows answers.
