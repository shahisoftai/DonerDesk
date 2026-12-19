# Comment utiliser l'explorateur de cartes (résultats par lieu)

L'**explorateur de cartes** montre les résultats d'un projet sur une carte, lieu par lieu : des zones ombrées pour un chiffre, des symboles pour les lieux et activités, et un contexte facultatif comme la population. Il ne lit que ce qui a été enregistré. Un lieu sans chiffre est montré en gris comme **Not measured**, jamais comme zéro.

Ouvrez **Dashboards and infographics → Tools ▾ → Maps**, choisissez le projet (ou ouvrez-le depuis les pages du projet : **Data → Map**, **Data → More → Maps**, ou le lien **Map** à côté d'un indicateur enregistré par lieu).

## Ce dont vous avez besoin

Les résultats n'apparaissent par lieu que si des valeurs ont été enregistrées **avec une ventilation par lieu** (voir [Comment mettre à jour les valeurs d'indicateurs](/support/how-to/update-indicator-values)) et si les noms de lieux correspondent à votre [liste de lieux](/support/how-to/set-up-your-places-list). Si rien n'a été enregistré par lieu, la carte le dit au lieu de dessiner.

## Le haut de la page

- **Breadcrumb** (par exemple *World › Nepal*) : cliquez sur **World** pour revenir en arrière.
- **Indicator** : choisissez quel indicateur l'ombrage montre.
- **Ground** : ce qui est dessiné sous les données. **Streets and terrain**, **Simple (land, water, borders, names)**, **This country only** ou **None (boundaries only)**. Choisissez **None** pour la carte la plus légère et rapide ou pour une impression nette.
- **Compare the latest periods side by side** dessine plusieurs petites cartes avec une échelle commune.
- **Print this map** l'imprime avec sa légende et ses sources.
- **Play** et le curseur de période parcourent les périodes de rapport du projet (l'étiquette montre la période, par exemple *Nov 2026*). **All periods** montre tout ensemble.

## Descendre dans un pays

À droite, **Places in this project** liste les lieux qui portent des activités ou des chiffres, avec deux nombres : le nombre d'activités et (✓) combien de lieux ont un chiffre.

1. Cliquez sur un lieu, par exemple une province. La carte zoome et un panneau le nomme (par exemple *Karnali › Nepal*).
2. Cliquez sur **Open its districts** (ou *provinces*, *sub-districts*, selon le niveau) pour voir le niveau inférieur et sa liste de lieux.
3. Cliquez sur **Show every place** pour lister chaque lieu, pas seulement ceux qui ont des chiffres.

La ligne sous la carte dit combien de lieux ont un chiffre, combien sont épinglés et combien ne sont pas sur la carte faute de repère. Une note dit quel est le niveau de limite le plus fin disponible pour le pays et si les lieux ont été associés à leur limite **par le nom seulement** ; ajoutez leurs codes sous **Where we work → Manage places** pour une correspondance exacte.

## Couches

Sous **Layers**, cochez ou décochez **Boundaries**, **Place symbols** et **Results fill**. Chacune a un curseur de transparence et des flèches ↑ ↓ pour changer laquelle est dessinée au-dessus.

### Context
Sous **Context**, activez **Where people live (population)**, **Health facilities** et **Settlements and towns**. Elles aident à s'orienter et ne font jamais partie de vos résultats. Leurs sources sont créditées sur la carte. Un administrateur choisit lesquelles sont proposées : voir [Comment utiliser les couches de contexte sur une carte](/support/how-to/use-context-layers-on-a-map).

### Overlays
Sous **Overlays**, vous pouvez regarder un fichier à vous, comme des rivières, des routes ou le contour d'un camp. Cliquez sur **Look at a file** et choisissez un KML, KMZ, GeoJSON ou shapefile (un `.zip` contenant le `.shp`, `.dbf` et `.prj`), jusqu'à 3 Mo. Il est **Showing « your file name »** pour cette visite seulement. Cliquez sur **Keep for everyone** pour l'enregistrer pour l'organisation, ou **Remove from this map** pour l'abandonner. Les superpositions ne sont que du contexte : rien n'est rapporté par rapport à elles.

## Photos sur la carte
**Photos on the map** montre les preuves en image qui ont un lieu écrit, à cet endroit. Si aucune n'a été ajoutée, il le dit.

## Mouvements entre lieux
**Movements between places** enregistre ce qui s'est déplacé d'un lieu à un autre, pour la carte de flux. Voir [Comment enregistrer des mouvements entre lieux](/support/how-to/record-movements-between-places).

## Analyser
Lorsque des lieux ayant un chiffre sont aussi épinglés, un panneau **Analyse** apparaît : voir [Comment analyser des lieux sur une carte](/support/how-to/analyse-places-on-a-map).

## Tableau, graphiques et téléchargements

- **View as a table** montre les mêmes lieux sous forme de tableau. C'est aussi ce que vous obtenez sur un appareil qui ne peut pas dessiner de cartes.
- Sous la carte, **Map charts and saved views** est le Chart Studio des lieux : choisissez **Data shown** (**Results by place**, **Two indicators by place** ou **Flows between places**), le niveau de lieux, les périodes et un type de carte (choroplèthe, densité de points, grille hexagonale, bivariée, flux ou symboles gradués). Téléchargez-la comme image (PNG ou SVG), données (CSV), ou **Places (KML)** / **Places (GeoJSON)**. Voir [Comment télécharger des lieux et des résultats de carte](/support/how-to/download-places-and-map-results).
- **Map sources and licences** ouvre la page qui crédite chaque limite et couche.
