# Télécharger les lieux et les résultats de la carte

Vous pouvez emporter vos lieux et vos résultats par lieu dans un tableur ou un outil SIG (QGIS, ArcGIS, Google Earth).

## La liste des lieux

Dans **Where we work → Manage places**, à côté de **Your places**, choisissez :

- **CSV (spreadsheet)** : chaque lieu avec son niveau, le lieu dans lequel il se trouve, son code, son repère et ses autres graphies. Les colonnes sont celles que lit l'import des lieux, de sorte que vous pouvez modifier le fichier et le réimporter via **Import places**. L'import ajoute de nouveaux lieux ; il ne modifie pas les lieux déjà existants.
- **GeoJSON (for GIS tools)** : les lieux qui ont un repère. Le fichier indique combien ont été laissés de côté faute d'en avoir un.

## Résultats par lieu

Sous la carte d'un projet, **Download these results** donne l'indicateur que vous regardez, au niveau affiché et pour la période choisie :

- **GeoJSON** pour les outils SIG (lieux avec repère),
- **CSV** pour un tableur.

Un lieu que personne n'a rapporté reste vide, jamais écrit 0, et chaque chiffre indique s'il est vérifié.

## Pour d'autres systèmes

Les mêmes fichiers sont disponibles via l'API publique avec une clé autorisée à lire **Results by place** : `/api/v1/places` (ajoutez `?format=csv` pour le CSV) et `/api/v1/projects/<project>/place-results?format=geojson&indicatorId=<indicator>`. Voir l'article sur les intégrations pour créer une clé.
