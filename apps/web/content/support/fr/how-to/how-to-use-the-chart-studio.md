# Créer et styliser un graphique dans le Chart Studio

Le Chart Studio transforme les chiffres enregistrés d'un projet en un graphique que vous pouvez restyler autant que vous voulez. Ouvrez-le depuis **Dashboards and infographics → Tools ▾ → Chart Studio**, ou depuis l'onglet **Data** d'un projet (le bouton **Chart Studio** au-dessus des onglets du Data Center, ou **More → Charts**). Les cartes de résultats par lieu sont sous **Tools ▾ → Maps** et fonctionnent de la même façon.

Un graphique ne garde que les choix que vous faites, jamais les chiffres. À chaque ouverture, il est redessiné à partir des valeurs enregistrées, il ne peut donc jamais être périmé.

## 1. Choisir les données

À gauche, sous **Data** :

1. **Data shown** : un indicateur dans le temps, plusieurs indicateurs dans le temps, progression de plusieurs indicateurs, valeur de référence, cible et réalisation d'un indicateur, statut de vérification, budget et dépenses, le plan de travail, activités terminées par jour, le flux budgétaire, ou résultats par lieu.
2. Cochez les **indicateurs** à tracer (la liste est consultable).
3. Choisissez une **Measure** (valeur de la période, cumul ou pourcentage de la cible), une **première et dernière période**, et si les valeurs **pas encore vérifiées** sont tracées. Elles sont toujours signalées et comptées dans une note sous le graphique.

## 2. Choisir le type de graphique

À droite, sous **Chart type**, les types sont regroupés selon ce pour quoi ils sont bons : comparer, tendance, parties d'un tout, distribution, relation, flux, progression, calendrier, carte et combinaison. Un type est grisé lorsque les données choisies ne peuvent pas être honnêtement tracées ainsi (pointez-le pour voir pourquoi). Il y a 50 types. Ils comprennent :

- **Barres** (verticales, horizontales, groupées, empilées, empilées à 100 %), sucettes, bullet, nuage de points ordonné, **barres de plage** et **barres radiales**.
- **Lignes et aires**, lignes en escalier, sparklines, graphiques en pente, un calendrier des jours d'activité, une **bande de plage** et un **flux (stream)**.
- **Secteurs, anneau, rose, treemap, sunburst, waffle** et un **arbre** d'indicateurs par niveau du cadre logique.
- **Barres pictographiques**, où chaque icône représente un nombre précis de personnes, de maisons ou de litres, et le chiffre exact est écrit au bout de la ligne.
- **Jauge, jauge de remplissage, anneau de progression, barres de progression** et **anneaux de progression** pour plusieurs indicateurs à la fois.
- Histogramme, boîte à moustaches, nuage de points, bulles, **coordonnées parallèles**, carte thermique, entonnoir, cascade, Sankey, un **réseau** de bailleurs et de catégories, un Gantt du plan de travail, tableaux et cartes (couleur par pays, symboles par lieu).

Certains nouveaux types utilisent deux indicateurs que vous choisissez. Une **bande de plage** ou des **barres de plage** montrent l'écart entre un indicateur inférieur et un supérieur à chaque période ; ils n'inventent jamais d'intervalle.

### Quand un graphique est refusé

DonorDesk ne trace pas un graphique qui induirait en erreur, et dit pourquoi en mots simples, souvent avec une correction en un clic. Par exemple : deux unités différentes sur un même axe (propose de les montrer en pourcentage de la cible), un taux (pourcentage ou ratio) empilé ou découpé, un entonnoir qui grandit, un axe de barres qui ne commence pas à zéro, ou un axe logarithmique avec un zéro. **Une valeur manquante est un trou, jamais un zéro.**

## 3. Apparence

Ouvrez **Look and feel** à droite. Il a deux parties.

**Thème.** Choisissez un thème de départ. Il y en a 40 : ceux de DonorDesk (**DonorDesk**, **DonorDesk Modern**, **DonorDesk Print**, qui ajoute des motifs pour se lire en noir et blanc, et **DonorDesk Quiet**) et les thèmes standard d'Apache ECharts. Un thème définit les couleurs et quelques réglages de lignes. Les couleurs trop pâles ou trop sombres pour être lues sont ajustées pour que chaque thème reste lisible en mode clair comme sombre. Appliquer un thème est une seule modification : **Undo** l'annule, et **Reset all style** revient à l'apparence par défaut de DonorDesk.

**Options.** Sous le thème se trouvent les options, regroupées selon la partie du graphique qu'elles changent (texte, arrière-plan, titre, zone de tracé, axes horizontaux et verticaux, barres, lignes, aires, secteurs et anneaux, icônes, points, étiquettes, légende, boîte de survol, valeurs marquées, effets, jauge, couleurs de chaleur, radar, entonnoir, flux, carte, interaction et animation). Seuls les groupes adaptés au type de graphique choisi sont affichés. Exemples :

- **Barres** : largeur, espace entre les barres, extrémités arrondies, dégradé de couleur, une barre pâle pleine taille derrière, un contour.
- **Axes** : taille et angle des étiquettes, quelles étiquettes afficher, étiquette la plus longue, nombre de graduations, quadrillage (plein, tirets, pointillés ou aucun), bandes alternées, et texte **avant et après chaque valeur** (par exemple un signe monétaire ou une unité).
- **Valeurs marquées** : marquer la valeur la plus haute, la plus basse et la dernière et tracer la moyenne. Elles ne sont pas proposées pour les barres empilées, cascades, histogrammes, bullets et graphiques en pente, où elles induiraient en erreur.
- **Effets** : une ombre douce, l'intensité des marques, ce qu'il faut mettre en évidence au survol, et **Patterns as well as colour**, qui aide les lecteurs qui ne distinguent pas les couleurs et l'impression en noir et blanc.
- **Jauge** : épaisseur et angles du cadran, et jusqu'à cinq **bandes de couleur** (chacune se termine plus haut que la précédente, jusqu'à 100).
- **Icônes** : l'icône d'une barre pictographique ou d'une jauge de remplissage (personne, maison, goutte, cercle ou carré).

Chaque case montre la valeur par défaut comme texte indicatif. **Laissez une case vide pour garder la valeur par défaut.** Un groupe qui a des réglages affiche leur nombre ; **Reset this group** n'efface que ce groupe. Une valeur hors de la plage autorisée est refusée sur la page et le graphique ne peut pas être enregistré tant qu'elle n'est pas corrigée. Si vous changez le type de graphique, les réglages que le nouveau type ne peut pas utiliser sont supprimés pour que le graphique puisse toujours être enregistré.

**Cliquez sur le graphique.** Cliquez sur une barre, une ligne, une tranche, le titre ou un axe et son groupe d'options s'ouvre.

**À l'écran seulement.** Une **barre de zoom**, un **bouton d'enregistrement d'image** et le **délai entre les marques** apparaissent à l'écran. Ils ne sont jamais dans une image téléchargée, un rapport ou un fichier.

Les noms d'options sont affichés en anglais, français, espagnol et arabe.

## 4. Enregistrer, télécharger et partager

- **Save** un graphique pour vous ou partagez-le avec le projet. Chaque enregistrement garde les 10 dernières versions ; vous pouvez en restaurer une.
- **Undo** et **Redo** reculent et avancent dans vos modifications (50 étapes).
- **Download** l'image en **PNG** ou **SVG**, ou les données tracées en **CSV**. L'image est dessinée à partir des mêmes réglages que l'écran, sans barres de zoom.
- Pour montrer un graphique sur un tableau de bord, ouvrez **Use in a dashboard**, choisissez le tableau de bord et ajoutez-le. Il apparaît en bas de ce tableau de bord. Voir [Créer et partager un tableau de bord](/support/how-to/make-a-dashboard).

## Bon à savoir

- Sur un **tableau de bord ou dans un fichier téléchargé**, les chiffres sur un axe avec texte avant ou après chaque valeur sont écrits simplement (sans séparateurs de milliers).
- Un fichier (une infographie ou un tableau de bord imprimé) utilise les couleurs de marque de votre organisation pour la palette par défaut, et **garde les couleurs d'un thème ou d'une palette que vous avez choisis**.
- Dans la **Design check** d'un canevas ou d'une infographie, un graphique de cinq couleurs ou plus sans motifs reçoit une astuce, et une couleur choisie trop pâle pour être vue sur blanc reçoit un avertissement.
- Les mots et phrases que le graphique écrit lui-même (sa description et ses notes) sont en anglais.

Pour les graphiques dans un rapport de bailleur, voir [Comment ajouter un graphique à un rapport](/support/how-to/add-a-chart-to-a-report).
