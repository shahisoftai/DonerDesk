# How to Connect Power BI, Excel and Other Tools

This page is for **administrators** and the analysts they work with. DonorDesk can be read by other tools through **API keys**. A key only reads: it can never change anything.

## Make a key

Go to **Settings**, then **API keys and webhooks**. Name the key after what will use it, choose what it may read, choose the projects (or all), and choose when it expires. You can also choose to **stop it if it is not used for** 30, 90 or 180 days; the default is never. The key is shown once: copy it then.

What a key may read is a list of choices: the projects, indicator values by period, results by place, the organisation's lists, and **Accepted records of collection forms (figures, choices and dates only)**.

## Power BI and Excel (OData)

1. Choose to get data from an **OData feed** and use the address `https://donordesk.online/api/v1/odata`.
2. When asked how to sign in, choose **Basic**. Type any user name and paste the key as the password.
3. Choose the tables you want. They are: Projects, Indicators, IndicatorValues, Lists, ListEntries, ListAnswers, Forms and FormAnswers. A table needs the matching choice on the key.

A missing figure is empty, never 0. FormAnswers has one row for each answered column of each record, so a question nobody answered has no row. The feed supports `$top`, `$skip`, `$count` and `$select`, and filtering by `ProjectId`; any other option is refused by name so a tool never believes a filter was applied when it was not.

## Tableau

Use Tableau's **OData** connector with the same address and Basic sign-in.

## QGIS and ArcGIS

One indicator's results by place can be read as GeoJSON from `/api/v1/projects/<project id>/place-results` with `format=geojson`, the indicator's id as `indicatorId` and the key as a bearer key (the key needs the **Results by place** choice). GeoJSON opens in both tools. Places with no position are left out, not placed at a guess; a gap is empty, never 0.

## Power Automate and Zapier

Use **webhooks** on the same page: choose the events, give an https address and DonorDesk calls it. A message carries ids and a status only, never text; the receiver reads the details with a key. Each message is signed, and an address that keeps failing is switched off with the reason.

## What a key never sees

For forms, a key sees only what a share link may see: figures, choices, dates and periods. Free text, positions, files, signatures, people, serial numbers and any form that limits who sees which records or questions are not served. A form of a project outside the key's projects does not exist for it. Keys limited to named projects cannot read lists.
