# Comment ajouter un graphique à un rapport

Les graphiques d'un rapport apparaissent normalement d'eux-mêmes, un à côté de chaque tableau. Lorsque vous voulez un graphique à vous, par exemple les réalisations mensuelles d'un indicateur ou le budget par rapport aux dépenses, construisez-le dans le **Data Center** et ajoutez-le à une section du rapport.

Qui peut : toute personne qui peut modifier des rapports (Admin, Project Manager, M&E Officer, Grants Officer). Ajouter un graphique à un rapport qui n'est pas un brouillon exige qu'un approbateur le rouvre d'abord (voir [Comment rouvrir un rapport approuvé](/support/how-to/reopen-an-approved-report)).

> Les graphiques d'un rapport se construisent ici, avec les options ci-dessous. Pour un graphique avec plus de types, de thèmes et d'options de style (pour un tableau de bord ou à télécharger), utilisez le [Chart Studio](/support/how-to/use-the-chart-studio).

## Construire le graphique

1. Ouvrez **Projects → your project → Data** et l'onglet **Quick chart** du Data Center. (Pour tous les types et styles de graphiques, utilisez le bouton **Chart Studio** au-dessus des onglets ; le quick chart est celui qui va dans une section de rapport.)
2. Partez d'un **Quick start** (réalisation mensuelle d'un indicateur, cumul par rapport à la cible, réalisation par rapport à la cible, progression de tous les indicateurs, budget par rapport aux dépenses) ou choisissez vous-même un **Chart** :

| Graphique | Montre |
|---|---|
| One indicator over time | Un indicateur période par période, éventuellement avec sa ligne de cible. |
| One indicator: baseline, target and achievement | La dernière valeur à côté de la valeur de référence et de la cible. |
| Progress of several indicators | Chaque indicateur choisi en pourcentage de sa propre cible. |
| Several indicators over time | Comparer des indicateurs période par période. |
| Verification status of values | Combien de valeurs sont vérifiées, en révision ou en brouillon. |
| Budget vs expenditure | Budget et dépenses à ce jour pour chaque période (finance activée). |
| Burn rate over time | Part du budget dépensée, par période (finance activée). |

3. Choisissez le ou les **indicateurs**, la **measure** (valeur de période, valeur cumulée ou % de la cible), la **plage de périodes** et le **type de graphique** (barres, lignes, aires, secteurs, radar ou jauge, selon le graphique).
4. Choisissez les **couleurs** : un jeu prêt à l'emploi (Standard, Colour-blind safe, Ocean, Forest, Warm, Greys that print well), ou une couleur par série avec les cases de couleur en dessous. Les couleurs sont enregistrées avec le graphique et utilisées dans le rapport et dans les exports Word et PDF.
5. Facultatif : saisissez votre propre **titre**. L'aperçu se met à jour au fur et à mesure.

DonorDesk garde les graphiques honnêtes :

- Une valeur manquante est un **trou**, jamais 0.
- Les indicateurs d'unités différentes ne sont pas tracés sur un même axe : ils sont montrés en % de la cible, et une note le dit.
- Les taux sont écartés des graphiques de progression.
- **Les valeurs en brouillon sont aussi tracées**, avec un avertissement tel que *2 of 4 plotted values are not verified yet*. Vérifiez les valeurs pour l'effacer.

## L'ajouter à un rapport

Sous l'aperçu, **Add this chart to a report** :

1. Choisissez le **Report**. Chaque rapport montre son état (brouillon, approuvé…). Les rapports verrouillés le disent, avec un bouton pour les rouvrir si vous êtes approbateur.
2. Choisissez la **Section** et, si vous voulez, une **Caption**.
3. Cliquez sur **Add to section**.

Le graphique est stocké dans la section **avec les données qu'il montre maintenant**. Il ne change pas de lui-même, de sorte qu'un rapport approuvé ne change jamais discrètement. Les modifications de texte et la régénération de la section conservent le graphique.

Vous pouvez aussi en ajouter un depuis le rapport : ouvrez la section, l'onglet **Chart**, **Charts from the Data Center → Add chart**.

## Gérer les graphiques d'une section

Dans l'éditeur de rapport, ouvrez une section et son onglet **Chart**. Chaque graphique montre :

- **Up to date**, ou **Data has changed** avec un bouton **Update** qui le redessine à partir des dernières données (et **Cannot be redrawn** si, par exemple, son indicateur a été retiré ; modifiez-le ou supprimez-le).
- **n of m not verified**, lorsqu'il trace des valeurs en brouillon. Le rapport montre la même note sous le graphique.

Boutons : **Update**, **Edit** (changer indicateurs, plage, type, couleurs, légende), **↑ ↓** pour réordonner, **Remove**. Ajouter ou modifier un graphique dans une section approuvée rouvre cette section, qui doit être approuvée de nouveau.

## Avant d'exporter

Le contrôle d'export liste, comme avertissements, les graphiques qui ne correspondent plus aux données et ceux qui tracent des valeurs non vérifiées. Ils ne bloquent pas un export, mais corrigez-les avant une soumission au bailleur. Les graphiques apparaissent dans les exports Word et PDF standard. L'export Word à partir du modèle du bailleur ne trace pas de graphiques.
