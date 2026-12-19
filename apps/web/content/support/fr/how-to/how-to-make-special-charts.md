# Comment dessiner des graphiques de distribution, de flux et de composition

Choisissez-les dans le **Chart Studio** (**Dashboards and infographics → Tools ▾ → Chart Studio**, ou **Data → More → Charts** d'un projet), sous **Chart type**. Un type que vos données ne peuvent pas montrer honnêtement est grisé ; pointez-le pour voir pourquoi.

| Graphique | À utiliser pour | Il faut |
|---|---|---|
| **Beeswarm** | Voir chaque valeur enregistrée comme un point | Des comptages, assez de valeurs |
| **Violin** | Voir la forme de la dispersion des valeurs | Assez de valeurs. La forme est une estimation ; les points sont les valeurs enregistrées |
| **Ridgeline** | Comparer les dispersions entre périodes | Des comptages, plusieurs périodes |
| **Marimekko** | Montrer une répartition et ses parties ensemble | Une répartition enregistrée. Les largeurs sont les totaux enregistrés. Pas de tableau de données |
| **Alluvial** | Suivre l'argent dépensé du budget au résultat | Des données budgétaires. Un résultat que personne n'a lu est écarté et compté |
| **Chord** | Voir les flux entre catégories | Des données budgétaires |
| **Parliament** | Montrer des parts sous forme de sièges | Des comptages qui s'additionnent |
| **Proportion bar** | Montrer des parts dans une seule barre | Des comptages qui s'additionnent |
| **Small multiples** | Répéter un graphique par indicateur | Des indicateurs dans la même unité |
| **Dot density** | Placer des points sur une carte, chacun représentant un nombre donné | Des lieux avec repères |
| **Hexagon grid map** (hex grid) | Additionner des valeurs dans des hexagones | Des lieux avec repères. Un lieu n'est jamais ajouté à la zone qui le contient |

## Règles que suivent ces graphiques
- Les taux (pourcentages, ratios) ne sont jamais empilés, découpés ni additionnés.
- Deux unités ne partagent jamais un même axe.
- Un vide est un vide, jamais zéro.
- Lorsqu'un graphique est refusé, vous obtenez une raison claire et, si possible, une correction en un clic.

## Non proposés
Une pyramide des âges, des barres d'erreur et des nuages de mots ne sont pas proposés. Les ventilations sont enregistrées une dimension à la fois, aucun intervalle n'est enregistré pour les barres d'erreur, et les fichiers ne peuvent pas dessiner de nuages de mots.
