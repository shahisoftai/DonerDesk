# Comment importer votre propre tableau et le représenter (Datasets)

Un **dataset** est un tableau que vous importez, par exemple une feuille mensuelle de chiffres de dépistage par district venant du ministère ou de DHIS2. DonorDesk le lit, le vérifie, associe ses lieux et vous permet de le représenter, le cartographier et le filtrer sur un tableau de bord, à côté de vos propres indicateurs. Il est distinct des valeurs d'indicateurs : un dataset ne change jamais un indicateur à moins que vous ne reliez vous-même une colonne à l'un d'eux.

## Ouvrir Datasets

Cliquez sur **Dashboards and infographics** dans le menu de gauche, puis sur l'onglet **Datasets**. Vous voyez les datasets que vous pouvez lire et un bouton **Bring in a table**. Un projet peut aussi avoir ses propres datasets : ils apparaissent sur l'onglet **Data** du projet une fois qu'il en a un (jusque-là, sous **Data → More → Datasets**).

## Importer un tableau

1. Cliquez sur **Bring in a table**. Faites glisser un fichier Excel ou CSV sur la zone, ou cliquez sur **Choose a file** (.xlsx ou .csv, jusqu'à 20 Mo et 200 000 lignes). Sans fichier, téléchargez un **kit template** (Nutrition ou WASH) pour voir les colonnes.
2. Les étapes sont affichées en haut : **Add data → Choose the table → Confirm columns → Fix places → Tidy → Check → Done**.
3. **Choose the table** : si le classeur a plusieurs feuilles, choisissez-en une.
4. **Confirm columns** : DonorDesk devine ce qu'est chaque colonne (un lieu, un mois, un nombre, un taux, une catégorie) et ce qu'elle signifie. Changez tout ce qui est faux. Un taux n'est jamais additionné.
5. **Fix places** : les noms de lieux sont associés à votre liste de lieux par code, puis alias, puis un nom unique. Un nom qui ne correspond à rien, ou à plusieurs lieux, vous est présenté pour que vous choisissiez ; rien n'est deviné. Corrigez-les plus tard sous **Where we work → Manage places** si vous préférez.
6. **Tidy** : les étapes de nettoyage appliquées à votre tableau sont listées en mots simples. Elles sont refaites à chaque actualisation du dataset avec de nouvelles données.
7. **Check** : les problèmes qui empêchent l'enregistrement sont listés (par exemple deux lignes avec la même clé). Les avertissements ne l'empêchent pas.
8. **Done** : le dataset est enregistré. Si ses colonnes correspondent à un kit sectoriel, le **kit** est proposé : il renomme les colonnes, ajoute ses chiffres et contrôles, et peut construire pour vous un ensemble de pages de tableau de bord.

**Les personnes ne sont jamais stockées.** Les colonnes qui ressemblent à des noms, des numéros de téléphone ou d'identité sont repérées et écartées. Si un dataset doit contenir des données personnelles, un administrateur doit le marquer **restricted** (avec une base légale, une finalité, un jour de suppression et les personnes autorisées à le voir) ; un dataset restreint ne va jamais sur un lien de partage, une intégration ni vers Ask DonorDesk.

## La page du dataset

Ouvrez un dataset pour voir ses onglets : **Overview** (colonnes et chiffres, notes sur les données), **Versions** (les dix dernières ; chaque nouveau fichier en ajoute une), **Indicators** (relier une colonne à un indicateur), **Sharing** et **Connector** (extraire de DHIS2 selon un calendrier). Boutons en haut : **Build a chart**, **Add new data** (un nouveau mois ou un fichier corrigé), **Make dashboards from the … kit** et **Delete**.

Relier une colonne à un indicateur n'écrit que des **brouillons**. Une valeur déjà vérifiée n'est jamais écrasée ; on vous le dit à la place.

## L'utiliser sur un tableau de bord

Dans l'éditeur d'un tableau de bord, ouvrez **Add** et choisissez les blocs de données : **Data visual** (un graphique, un tableau, une carte de chiffres ou une carte géographique), **Slicer** (un filtre qui restreint tous les blocs de dataset de la page, mais jamais sa propre colonne), **Data completeness** et **What differs**. Un visuel **map** est l'explorateur de cartes : cliquez sur une zone pour descendre vers ses districts, et **View as a table** liste les mêmes chiffres.

Règles qui gardent les nombres honnêtes :

- Les comptages s'additionnent le long de l'arbre des lieux ; un taux est calculé comme la somme des parties sur la somme des touts pour chaque zone, jamais additionné ni moyenné.
- Une valeur manquante est un trou, jamais zéro. Les lignes dont le lieu ne correspond à rien sont comptées dans une note, pas réparties sur d'autres lieux.
- Sur un lien de partage, les graphiques et cartes sont montrés ; les colonnes de partenaire, bailleur, argent, masquées et restreintes ne le sont jamais.

Voir aussi [Comment créer un tableau de bord](/support/how-to/make-a-dashboard), [Comment utiliser le Visual Studio](/support/how-to/use-the-visual-studio) et [Comment configurer votre liste de lieux](/support/how-to/set-up-your-places-list).
