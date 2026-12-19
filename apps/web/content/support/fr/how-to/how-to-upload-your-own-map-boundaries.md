# Téléverser vos propres limites cartographiques

Par défaut, les cartes de DonerDesk tracent le monde intégré : contours des pays et limites des provinces. Si votre programme travaille avec sa propre géographie — districts, sous-districts, chefferies, zones de projet — vous pouvez téléverser vos limites une fois, et chaque carte de l'espace de travail les trace à la place.

## Deux types de téléversement

**Settings** a deux cartes. **Boundaries for a country and level** ajoute un fichier de type officiel pour un pays et un niveau (provinces, districts, sous-districts, ou paroisses, quartiers et communes) ; les cartes l'utilisent pour ce pays et ce niveau et vous pouvez l'ouvrir depuis la carte. **Custom map boundaries** est une couche que chaque carte trace à la place des contours intégrés. Utilisez la première quand vous avez les limites d'un pays ; la seconde pour vos propres zones de projet. Ce guide couvre les deux.

### Limites d'un pays et d'un niveau

1. Allez à **Settings → General → Boundaries for a country and level**.
2. Saisissez le **Country** et son **Country code** à trois lettres (par exemple BTN), choisissez le **Level** et choisissez le **Boundary file** (GeoJSON, jusqu'à 12 Mo).
3. Cliquez sur **Upload boundaries**. La carte liste ensuite *Country · level · file* avec le nombre de limites, si elles portent des codes, et un bouton **Remove**.

Un fichier dont les limites portent un code se rattache exactement à vos lieux ; sans codes, les cartes font la correspondance par nom.

## Ce dont vous avez besoin

- Un accès **Administrator** à l'espace de travail (Settings est l'endroit du téléversement).
- **Un fichier GeoJSON** avec vos limites — une `FeatureCollection` dont chaque entité porte une forme (polygone). La plupart des outils SIG, et des convertisseurs gratuits pour Shapefile ou KML, exportent du GeoJSON. Le fichier peut peser jusqu'à 12 Mo.

## Téléverser les limites

1. Allez à **Settings**.
2. Trouvez la carte **Custom map boundaries**.
3. Choisissez votre fichier `.geojson` (ou `.json`).
4. Cliquez sur **Upload boundaries**.

La carte montre alors le nom de la couche, le nombre de limites qu'elle contient et sa taille. Dès cet instant, chaque carte de l'espace de travail — la vue **Map** du plan et la section **Where we work** de l'Overview de chaque projet — trace vos limites à la place des contours intégrés.

## Remplacer ou supprimer

- **Remplacer** : téléversez un nouveau fichier de la même façon. La nouvelle couche prend le relais aussitôt ; il y a exactement une couche par espace de travail, donc jamais de mélange.
- **Supprimer** : cliquez sur *Remove the uploaded boundaries*. Les cartes reviennent aux contours intégrés des pays et provinces. Les activités épinglées à la main gardent leurs positions.

## Bon à savoir

- **Rien ne quitte votre espace de travail.** Le fichier est stocké dans DonerDesk et tracé à partir de là — aucun fournisseur de cartes ne voit vos lieux.
- **Chaque entité a besoin d'une forme.** Le téléversement est vérifié avant d'être accepté ; si une limite du fichier n'a pas de polygone, le téléversement vous dit laquelle et rien ne change.
- **Les repères de lieux fonctionnent toujours.** Les activités dont le texte de lieu correspond à une ville connue restent où elles étaient ; les activités épinglées à la main restent exactement où elles ont été épinglées. Vos limites changent l'image, pas les données.
