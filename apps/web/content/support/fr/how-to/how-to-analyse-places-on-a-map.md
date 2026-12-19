# Analyser des lieux sur une carte

Le panneau **Analyse** de la carte d'un projet répond à trois questions sur les lieux qui ont un chiffre : ce qui se trouve près d'eux, à quelle distance se trouve la structure de santé la plus proche, et combien de personnes vivent autour.

## Avant de commencer

- Les lieux ont besoin d'un **repère**. Ouvrez **Where we work → Manage places**, trouvez le lieu et choisissez **Pin** (voir [Placer un repère sur la carte](./how-to-pin-a-place-on-the-map.md)).
- Pour voir la structure la plus proche, marquez comme structures les cliniques, hôpitaux ou écoles avec lesquels vous travaillez : dans la même fenêtre **Pin**, cochez **This place is a facility**.

## Lancer une analyse

1. Ouvrez **Dashboards and infographics → Tools ▾ → Maps** et choisissez le projet.
2. Ouvrez le pays et descendez au niveau où se trouvent vos chiffres (cliquez sur un lieu dans **Places in this project**, puis **Open its provinces** ou **Open its districts**). Le panneau **Analyse** n'apparaît que lorsque des lieux qui **ont un chiffre** sont aussi **repérés** ; jusque-là, vous ne le verrez pas.
3. Dans le panneau **Analyse**, saisissez la distance sous **Within … km** (0,1 à 100 km) et choisissez **Draw rings around N places with a figure**.

La carte dessine un anneau autour de chaque lieu, et le panneau liste :

- **People living within the rings**, d'après les chiffres de population de WorldPop, avec la source et l'année. Une personne située dans deux anneaux n'est comptée qu'une fois. Lorsqu'un anneau franchit une frontière, seules sont comptées les personnes du côté dont les chiffres sont détenus, et le panneau le dit.
- **Other places inside the rings**, du plus proche au plus éloigné.
- **The nearest health facility** pour chaque lieu, en distance à vol d'oiseau.

**Clear** supprime les anneaux.

## Bon à savoir

- Les distances sont **à vol d'oiseau**, pas des temps de trajet : aucun réseau routier n'est derrière.
- Seuls les lieux avec repère participent. Un lieu sans repère est écarté, jamais placé au hasard.
- Rien dans le panneau n'est enregistré, et rien n'est envoyé à un rapport.
- Les chiffres de population existent pour les pays où l'organisation travaille. Ailleurs, le panneau indique qu'ils ne sont pas encore disponibles.
