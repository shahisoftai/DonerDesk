# How to Keep Your Own Lists (Schools, Facilities, Wells) and Choose From Them in Forms

A list is something you keep once, such as schools, health facilities or wells. Any form can then **choose from it**, so people pick a name instead of typing it, and everything that points at an entry keeps working if the name changes.

## Make a list

1. Open **Lists** in the side menu and choose **Make a list** (or start from a spreadsheet, a ready-made set or your own words).
2. Give it a name, then write its questions. Each question has a **Kind of answer**. Tick **Must be answered** where needed, and choose which question **Names the entry**.
3. Tick **No two … with the same answer** on a question that must be unique. It is checked everywhere an entry can arrive: the form, a spreadsheet, a shared link and the field app.
4. Choose **Make the list**, then **Add a …** to add entries, or bring them in from a spreadsheet. A bad row stops the whole sheet and is named.

## Choose from a list in a form

In the form designer add a question of type **Choose from a list** (or **Choose several from a list**) and pick the list. People type a few letters and choose. You can narrow the choices by an earlier answer (for example, only the facilities in the district already chosen). To copy an answer from the entry picked (its district, for instance), see *How to Make a Form Smarter*.

## Keep it tidy and safe

- **Retire, never delete.** A retired entry still shows wherever it was used; restoring is refused if a live entry took its unique answers meanwhile.
- **History.** Every change is kept question by question; an older version can be put back as a new version.
- **Who sees what.** With no rule everyone who may use lists sees every entry. Add rules such as "Field officers may see the entries they added themselves". Field officers and outside partners see a list only when a rule names them.
- **Closed periods and review.** A list can lock entries by date, and can require a reviewer to approve entries before they count.
- **When … then ….** A rule can tell someone, fill in an answer or add an entry to another list when an entry changes or a date arrives.
- **Shared add links** let people without an account add entries; they are not available for lists that hold personal data.
- **Reading from other tools.** Lists are available to API keys with the lists scope, to Power BI and Excel through the OData feed, and to AI assistants through MCP; the same access rules apply.

## Copy a form's records into a list

On a form's page choose **See what would be copied**. DonorDesk lists what would be added to a list, and which questions are left out (photos, signatures and place questions hold ids that only mean something inside the form). Nothing changes until you confirm, and copying again adds nothing twice. The form stays the source of truth.

## Facilities as a list

An administrator can copy the facilities in your places list into a list so forms can choose from them. The places list stays the source of truth for maps and results by place; the list is a copy that forms can pick from.

## Describe what you track

On **Lists**, **Describe what you track** reads a few sentences and proposes lists and questions, each beside the words it came from. Nothing is made until you press **Make these lists**. It needs Ask DonorDesk to be switched on for your organisation.
