# ADR: a form's dataset shows a chosen list's answers as columns, rather than joining lists as sources (Phase 73.6)

**Status:** accepted 2026-12-12 · plan `memorybank/imp/phase73-form-gaps.md` §6

**Context.** The plan offered (A) a dimension join, registering each list as a catalogue source `list:<id>` joined by a declared key, or (B) a row lookup. The spike showed the visual-data service already joins by copying a joined source's fields onto each main row, but a dataset question refuses a second source ("a dataset is drawn on its own") and canvas dataset blocks read one dataset's rows. A join would therefore not let a chart show "the district of the picked facility" as a column.

**Decision.** Resolve the lookup before shaping, in the dataset's own rows: each "choose from a list" question reads as the entry's name, gets a `<question>__id` column, and one column per answer of the list that a dataset may hold (choices, numbers, dates, places, grouping text; never free text or files). It is read live as the viewer; an entry that is gone or not visible gives null and is counted in the block's note; a share link reads none of it. Uploaded tables can name a list's entries through a column meaning (`LIST_ENTRY`).

**Consequences.** Every reader of the dataset sees the same columns with no engine change. A list cannot yet be queried or joined as its own source, and the plan's `LIST:` join keys and source contract tests do not exist; revisit if people ask to chart a list on its own.
