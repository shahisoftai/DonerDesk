# Comment utiliser le Data Center

Le **Data Center** montre chaque valeur d'indicateur d'un projet, sur toutes ses périodes de rapport, au même endroit. Utilisez-le pour voir tous les mois d'un coup, repérer les lacunes, télécharger toute la feuille, remplir de nombreuses valeurs dans Excel et les réimporter, et construire des graphiques pour vos rapports.

Ouvrez **Projects → your project → Data** (la page **Data Center** est la première de la rangée sous les onglets). Toute personne qui peut voir le projet peut consulter et télécharger. L'import exige le droit de saisir des valeurs d'indicateurs (Admin, Project Manager, M&E Officer).

Le Data Center a ces onglets : **Indicator data**, **By place**, **Quick chart**, **Finance** (lorsque la finance est activée) et **Import / export**. Des boutons au-dessus ouvrent les outils frères du projet : **Chart Studio**, **Map** et **Bring in data**. Les autres pages Data sont dans la rangée sous les onglets du projet : **Enter data**, **Import**, **Forms** et **Datasets** (une fois que le projet en a un), et sous **More** : **Data tables** (l'ancien *Report builder*), **Charts** et **Maps**.

## By place

L'onglet **By place** lit chaque résultat aux lieux que vous choisissez. Sous **Show results for**, choisissez **Country**, **State or province**, **District or locality**, **Sub-district** ou **Community or site**. Les chiffres d'une localité comptent pour son État et son pays, et un lieu qui n'a rien enregistré n'est jamais montré comme zéro.

Les résultats n'apparaissent ici que lorsque des valeurs ont été enregistrées **avec une ventilation par lieu**. Sinon l'onglet dit *No result of this project has been recorded by place yet* et les liste sous **Not recorded by place** : ils n'apparaissent que comme totaux du projet. Pour le remplir, saisissez une ventilation par lieu lorsque vous enregistrez une valeur ([Comment mettre à jour les valeurs d'indicateurs](/support/how-to/update-indicator-values)). Voir aussi [Comment analyser des lieux sur une carte](/support/how-to/analyse-places-on-a-map).

## Indicator data

Deux dispositions, à basculer en haut :

- **By period** a les indicateurs sur le côté et une colonne par période de rapport. Choisissez quoi afficher : **Period value**, **Cumulative value**, **% of target** ou **Variance from scheduled target**.
- **List** a une ligne par indicateur et par période, avec la valeur de période, la valeur cumulée, le % de la cible, le statut de vérification et la source de données.

Restreignez ce que vous voyez avec **Find indicator** (code ou nom), **Level** (but, effet, produit, activité) et, dans la liste, **Period**.

À savoir :

- Une cellule vide affiche **—**. Cela signifie que rien n'est enregistré. Elle n'est jamais comptée comme 0.
- Les indicateurs de pourcentage et de ratio (taux) n'ont pas de **% of target** : un taux est un niveau, pas une progression vers un décompte.
- Pour **modifier** une valeur, cliquez sur le titre de colonne de la période (ou **Edit** dans la liste). Cela ouvre la grille de la période, où les valeurs sont saisies, révisées et vérifiées. Le Data Center lui-même ne modifie pas cellule par cellule.
- Cliquez sur un code d'indicateur pour ouvrir la page de l'indicateur et son historique.

## Finance

L'onglet **Finance** apparaît lorsque le mode finance du projet est activé. Il liste budget, dépenses à ce jour, montants engagés, solde et taux de consommation pour chaque période qui a des chiffres, et s'ils sont vérifiés. La finance est rapportée sur les rapports trimestriels et plus longs, les périodes mensuelles n'en ont donc généralement pas. Cliquez sur **Edit** pour ouvrir les données financières de la période.

## Télécharger

- **Download CSV** enregistre la disposition et les filtres que vous regardez.
- **Download Excel** (aussi sous **Import / export**) enregistre tout le projet : une feuille **Indicators** (une ligne par indicateur et par période, y compris les vides), une grille chacune pour la valeur de période, la valeur cumulée et le % de la cible, et une feuille **Finance** lorsqu'il y a des chiffres.

## Remplir ou corriger de nombreuses valeurs d'un coup (import)

1. Ouvrez **Import / export** et téléchargez le fichier Excel.
2. Dans la feuille **Indicators**, modifiez les colonnes grisées : **Period value**, **Cumulative value**, **Data source**, **Comments**. Laissez les autres telles quelles ; elles identifient la ligne.
3. De retour sur la page, choisissez le fichier (.xlsx ou .csv, jusqu'à 10 Mo et 20 000 lignes) et cliquez sur **Check file**.
4. Lisez l'aperçu. Il montre chaque changement sous la forme *ancien → nouveau*. Puis cliquez sur **Save n changes**.

Comportement de l'import :

- Les lignes sont associées par le **code d'indicateur** plus la **période** (les dates de la période, ou son nom).
- Une **cellule vide laisse la valeur enregistrée telle quelle**. Elle n'efface jamais une valeur.
- Une valeur qui n'est pas un nombre, un code d'indicateur inconnu, une période inconnue ou une période close est refusée avec la raison à côté de la ligne. **Tant qu'une ligne a un problème, rien n'est enregistré** ; corrigez ou supprimez ces lignes et vérifiez de nouveau le fichier.
- Une valeur **vérifiée** n'est jamais écrasée. Ces lignes affichent *Verified: left as it is* et n'arrêtent pas le reste. Pour en changer une, demandez d'abord à un réviseur de la renvoyer pour correction.
- Les valeurs nouvelles et modifiées arrivent en **brouillon**. Vérifiez-les ensuite dans la grille de la période.
- Les chiffres financiers ne sont pas importés ici ; saisissez-les dans les données financières de la période.

Chaque valeur enregistrée est consignée dans la piste d'audit comme toute autre saisie.

## Construire un graphique

L'onglet **Quick chart** transforme les mêmes données en un graphique que vous pouvez mettre directement dans une section de rapport ou un tableau de bord. Pour tous les types et styles de graphiques, appuyez sur **Chart Studio** au-dessus des onglets. Voir [Créer et styliser un graphique dans le Chart Studio](/support/how-to/use-the-chart-studio) pour les 50 types de graphiques, les thèmes et les options de style, et [Comment ajouter un graphique à un rapport](/support/how-to/add-a-chart-to-a-report) pour mettre un graphique dans une section de rapport.
