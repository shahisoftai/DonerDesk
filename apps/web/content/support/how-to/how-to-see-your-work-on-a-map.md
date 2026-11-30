# See your work on a map

Every planned activity with a location can be shown on a map, so you can see at a glance where the work happens and how it is going there.

## The Map view

Open your project and choose **Plan → Work plan**. Next to **List** and **Timeline** there is a **Map** button.

Each dot on the map is one place with planned activities. The colour says how the work there is going — the same words the plan list uses:

| Colour | Meaning |
|---|---|
| Red | Late — the end date has passed, or the start date passed and nothing has been recorded |
| Green | On time |
| Blue | Done |
| Grey | Cancelled |

A place with several activities shows the **worst** of them, and the dot grows when more activities share it. Rest the pointer on a dot to see the activities there and any open risks raised at that site.

Under the map you will find a short summary — for example *5 sites · 1 site late · 2 sites on time · 2 sites done · 1 risk open*.

## Maps of results, not only activities

The plan's **Map** view shows activities. To see **results** by place (shaded areas, periods, layers), use the Maps explorer: see [How to use the Maps explorer](/support/how-to/use-the-maps-explorer).

## "Where we work" on the Overview

Your project's **Overview** page has a **Where we work** section with the same map. It shows the project's country and region, and links to the plan. If no activity sits at a known place, the section stays out of the way.

## "Not placed on the map"

A dot needs a place the map knows. If an activity's location does not match one — a spelling the map has never heard of, or a very local place name — it is listed under the map instead of being guessed:

> Not placed on the map (no matching place known): Farmer survey — somewhere unmapped — Atlantis Valley

To place it, either retype the location using a nearby town the map suggests, or pin it by hand: [Pin a place on the map](./how-to-pin-a-place-on-the-map.md).

## Your own districts and sub-districts

By default the map draws the country and its provinces. An administrator can upload the workspace's own boundaries — districts, sub-districts, project zones — and every map then draws those instead. See [Upload your own map boundaries](./how-to-upload-your-own-map-boundaries.md).

The map works offline once it has loaded, and your locations are never sent anywhere: everything is drawn from data stored inside DonerDesk.


## Since November 2026

- **Every country has a map underneath.** Detailed streets are available for Africa, South Asia, the Middle East, Eastern Europe, the Caribbean, the Andes and Southeast Asia; elsewhere a low-detail world map is shown and the map says so.
- **Open a country down to its districts.** Official boundaries (OCHA, where published) are used, so counties and districts match the codes humanitarian partners use.
- **Groups of activities show their worst state.** When many pins are grouped into one circle, it takes the colour of the latest-running activity in it.
- **Context layers** (population, health facilities, settlements) can be switched on: see [Use context layers on a map](./how-to-use-context-layers-on-a-map.md).
- **Analyse** distances and the people living nearby: see [Analyse places on a map](./how-to-analyse-places-on-a-map.md).
- A device that cannot draw maps shows the same places as a table.

## Since December 2026

- **A map that has nothing to draw tells you what to do.** Instead of an empty ground it shows **Set up your map in three steps**: **Choose where you work**, **Choose which numbers are recorded by place**, **Enter a figure for each place**. Each step reads *Done*, *Next* or *Later*, and the one that is next has its own button (for example **Record every count by place**).
- **Opening a place with no figures below it keeps the map.** If you open a county's districts and nothing has been recorded at district level, the map, its outlines and the way back (the path above the map) stay; the figure line says no place has a figure at that level.
- **An archived project has no map.** The page says *This project is archived, or you no longer have access to it, so there is no map to show.*
- **Share links.** A map on a shared dashboard shows the figures it has; if there are none it says *There are no figures to show on this map yet.* The set-up steps are only for signed-in people.
- **Where we work now has a map too.** The organisation's page (Home → Where we work) shows every project's places on one map: see [How to choose the areas a project works in](/support/how-to/choose-where-you-work).
- **Maps start loading sooner.** The map library and the boundary list are fetched as the page opens, so the first map appears a little faster (about a tenth on a cold start).
