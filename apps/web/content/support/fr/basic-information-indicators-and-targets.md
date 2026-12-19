# Comprendre les indicateurs et les cibles

Un **indicateur** est la façon de mesurer un résultat. Une **cible** est la valeur que vous prévoyez d'atteindre.

## Champs

| Champ | Notes |
|---|---|
| Nom et code | Des codes courts et stables (OUT-1) sont utilisés pour les imports. |
| Type | Number, Percentage, Yes/No, Text, Ratio, Currency ou Custom. |
| Élément du cadre logique | Le but, l'effet, le produit ou l'activité qu'il mesure. |
| **Baseline** | La valeur de départ. |
| **Target** | La valeur à atteindre à la fin. |
| Unité | Par exemple personnes, %, USD. |
| Fréquence | La fréquence de mesure : Weekly, Monthly, Quarterly, Semi-annual ou Annual, ou lorsque quelque chose se produit (Per survey, Per assessment, Per analysis, Per campaign, Per distribution, Per season, At construction). Un indicateur événementiel n'est pas demandé un mois ordinaire ; il est attendu là où vous enregistrez une valeur et dans la période de clôture. |
| Source de données / moyen de vérification | Facultatif ; d'où vient le chiffre et comment il est prouvé. |
| Record a breakdown | Facultatif. Saisir les résultats ventilés par sexe, tranche d'âge et handicap. Activé par défaut pour les indicateurs qui comptent des personnes. |

La valeur de référence, la cible, l'unité et la fréquence sont obligatoires pour les indicateurs quantitatifs avant qu'un projet soit prêt pour le reporting.

## Choisir dans la bibliothèque sectorielle

Au lieu d'écrire un indicateur vous-même, vous pouvez en choisir un dans la [bibliothèque sectorielle](/support/getting-started/sector-library). Il arrive sans valeur de référence ni cible, peut afficher une norme de référence à côté de votre cible (jamais à sa place), et est placé sous le résultat qu'il mesure ; si aucun résultat ne convient, vous en choisissez un.

## Changer un indicateur plus tard

Un indicateur peut être modifié, déplacé vers un autre élément du cadre logique ou supprimé à tout moment (voir [Comment corriger, déplacer ou supprimer un indicateur](/support/how-to/fix-or-remove-an-indicator)). Son type est verrouillé dès qu'une valeur est enregistrée. Un indicateur avec des valeurs enregistrées est **archivé**, pas effacé (restaurez-le depuis **Archived indicators** sur la page Logframe), de sorte que les rapports précédents gardent leur historique ; un indicateur utilisé dans un rapport approuvé ne peut être ni supprimé ni déplacé tant que le rapport n'est pas renvoyé pour modifications.

Une fois le cadre validé (page Framework history), le **code** d'un indicateur est figé, et changer une **valeur de référence ou une cible** utilisée par un rapport approuvé demande **pourquoi** (conservé avec l'historique du cadre). Un rapport approuvé continue d'afficher les cibles par rapport auxquelles il a été approuvé.

Plusieurs indicateurs peuvent mesurer le même élément du cadre logique.

## Valeurs de période

Pour chaque période de rapport, vous saisissez la **period achievement** dans la grille d'indicateurs. Voir [Comment mettre à jour les valeurs d'indicateurs](/support/how-to/update-indicator-values).

## Comment les valeurs sont combinées

Définissez la **reporting basis** de l'indicateur : dernière valeur, somme des valeurs de période, moyenne, maximum, minimum ou cumul à ce jour. Les pourcentages et ratios utilisent un calcul **numérateur ÷ dénominateur** à partir de deux autres indicateurs. Définissez la **direction of progress** (higher is better, lower is better, neutral).

### Confirmer le calcul

Chaque indicateur montre en mots simples comment les rapports l'utiliseront : par exemple **Counts: summed across periods. Not evaluated against the target. Needs review.** ou **Rate: latest reported value.** Un badge sur la page du cadre logique indique **Calculation needs review** ou **Calculation confirmed**.

DonorDesk suggère un calcul à partir du type, de l'unité et du nom de l'indicateur, mais une suggestion n'est pas une décision. Tant que vous ne l'avez pas confirmé, le rapport ne fait que *décrire* l'indicateur et ne dit pas s'il est en bonne voie. Pour confirmer :

- cliquez sur **Confirm calculation** sur l'indicateur (ou **Confirm all** sur la page du cadre logique) pour accepter la suggestion en un clic, ou
- ouvrez l'indicateur et choisissez un autre calcul, une autre direction et une autre base.

Un pourcentage que votre équipe rapporte directement (par exemple un taux de présence issu de registres) est confirmé comme **latest reported value** ; aucun numérateur ni dénominateur n'est nécessaire. Un taux calculé à partir de deux autres indicateurs exige que les deux soient choisis. Confirmer ne choisit jamais une direction à votre place : sauf si vous choisissez « higher is better » ou « lower is better », l'indicateur reste neutre.

Les indicateurs qui doivent encore être confirmés apparaissent comme un avertissement sur la page **Settings → Setup** du projet et comme éléments de liste de contrôle qui se ferment d'eux-mêmes une fois que vous confirmez.

## Progression

La page de l'indicateur montre la **progress toward target** (part de la distance de la valeur de référence à la cible), la dernière ventilation de période et l'historique des mises à jour.

## Vérification

Chaque mise à jour passe par Draft → Submitted → **Verified** (ou Needs correction / Rejected). Les rapports utilisent des valeurs vérifiées et marquent celles qui ne le sont pas.

## Bonnes pratiques

- Définissez les valeurs de référence et les cibles à partir de l'accord du bailleur.
- Saisissez les valeurs chaque période et liez les preuves.
- Gardez les noms d'indicateurs identiques à la formulation du bailleur.
