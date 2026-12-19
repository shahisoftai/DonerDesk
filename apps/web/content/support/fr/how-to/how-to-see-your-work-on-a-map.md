# Voir votre travail sur une carte

Chaque activité planifiée ayant un lieu peut être montrée sur une carte, pour voir d'un coup d'œil où le travail se fait et comment il se passe là-bas.

## La vue Map

Ouvrez votre projet et choisissez **Plan → Work plan**. À côté de **List** et **Timeline**, il y a un bouton **Map**.

Chaque point de la carte est un lieu avec des activités planifiées. La couleur dit comment le travail s'y passe — avec les mêmes mots que la liste du plan :

| Couleur | Signification |
|---|---|
| Rouge | En retard — la date de fin est passée, ou la date de début est passée et rien n'a été enregistré |
| Vert | Dans les temps |
| Bleu | Terminé |
| Gris | Annulé |

Un lieu avec plusieurs activités montre la **pire** d'entre elles, et le point grossit quand davantage d'activités le partagent. Posez le pointeur sur un point pour voir les activités qui s'y trouvent et les risques ouverts soulevés sur ce site.

Sous la carte, vous trouverez un court résumé — par exemple *5 sites · 1 site late · 2 sites on time · 2 sites done · 1 risk open*.

## Des cartes de résultats, pas seulement d'activités

La vue **Map** du plan montre les activités. Pour voir les **résultats** par lieu (zones ombrées, périodes, couches), utilisez l'explorateur de cartes : voir [Comment utiliser l'explorateur de cartes](/support/how-to/use-the-maps-explorer).

## « Where we work » sur l'Overview

La page **Overview** de votre projet a une section **Where we work** avec la même carte. Elle montre le pays et la région du projet, et renvoie au plan. Si aucune activité ne se trouve à un lieu connu, la section reste discrète.

## « Not placed on the map »

Un point a besoin d'un lieu que la carte connaît. Si le lieu d'une activité n'en correspond à aucun — une orthographe que la carte n'a jamais rencontrée, ou un nom de lieu très local — elle est listée sous la carte au lieu d'être devinée :

> Not placed on the map (no matching place known): Farmer survey — somewhere unmapped — Atlantis Valley

Pour la placer, ressaisissez le lieu avec une ville voisine que la carte suggère, ou épinglez-la à la main : [Épingler un lieu sur la carte](./how-to-pin-a-place-on-the-map.md).

## Vos propres districts et sous-districts

Par défaut, la carte dessine le pays et ses provinces. Un administrateur peut téléverser les limites propres à l'espace de travail — districts, sous-districts, zones de projet — et chaque carte dessine alors celles-ci à la place. Voir [Téléverser vos propres limites cartographiques](./how-to-upload-your-own-map-boundaries.md).

La carte fonctionne hors ligne une fois chargée, et vos lieux ne sont jamais envoyés ailleurs : tout est dessiné à partir de données stockées dans DonerDesk.


## Depuis novembre 2026

- **Chaque pays a une carte en dessous.** Des rues détaillées sont disponibles pour l'Afrique, l'Asie du Sud, le Moyen-Orient, l'Europe de l'Est, les Caraïbes, les Andes et l'Asie du Sud-Est ; ailleurs une carte du monde peu détaillée est affichée et la carte le dit.
- **Ouvrir un pays jusqu'à ses districts.** Les limites officielles (OCHA, lorsqu'elles sont publiées) sont utilisées, de sorte que comtés et districts correspondent aux codes utilisés par les partenaires humanitaires.
- **Les groupes d'activités montrent leur pire état.** Lorsque de nombreux repères sont regroupés en un cercle, il prend la couleur de l'activité en cours la plus récente.
- Les **couches de contexte** (population, établissements de santé, localités) peuvent être activées : voir [Utiliser les couches de contexte sur une carte](./how-to-use-context-layers-on-a-map.md).
- **Analyser** les distances et les personnes vivant à proximité : voir [Analyser des lieux sur une carte](./how-to-analyse-places-on-a-map.md).
- Un appareil qui ne peut pas dessiner de cartes montre les mêmes lieux sous forme de tableau.

## Depuis décembre 2026

- **Une carte qui n'a rien à dessiner vous dit quoi faire.** Au lieu d'un fond vide, elle montre **Set up your map in three steps** : **Choose where you work**, **Choose which numbers are recorded by place**, **Enter a figure for each place**. Chaque étape indique *Done*, *Next* ou *Later*, et celle qui est la prochaine a son propre bouton (par exemple **Record every count by place**).
- **Ouvrir un lieu sans chiffres en dessous conserve la carte.** Si vous ouvrez les districts d'un comté et que rien n'a été enregistré au niveau district, la carte, ses contours et le chemin de retour (le chemin au-dessus de la carte) restent ; la ligne des chiffres dit qu'aucun lieu n'a de chiffre à ce niveau.
- **Un projet archivé n'a pas de carte.** La page dit *This project is archived, or you no longer have access to it, so there is no map to show.*
- **Liens de partage.** Une carte sur un tableau de bord partagé montre les chiffres qu'elle a ; s'il n'y en a pas, elle dit *There are no figures to show on this map yet.* Les étapes de configuration ne sont que pour les personnes connectées.
- **Where we work a maintenant aussi une carte.** La page de l'organisation (Home → Where we work) montre les lieux de chaque projet sur une carte : voir [Comment choisir les zones où travaille un projet](/support/how-to/choose-where-you-work).
- **Les cartes commencent à se charger plus tôt.** La bibliothèque de cartes et la liste des limites sont récupérées à l'ouverture de la page, de sorte que la première carte apparaît un peu plus vite (environ un dixième à froid).
