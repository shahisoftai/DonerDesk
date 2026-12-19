# Comment construire un tableau de résultats avec Data Tables

**Data tables** (appelé *Report builder* avant la Version 4.000) transforme une question sur vos données d'indicateurs en tableau. Ce n'est pas la même chose que les **Reports** du projet, qui sont les rapports aux bailleurs. Un tableau enregistré est une question, jamais les chiffres : quels indicateurs, quelles périodes, quelle mesure. Il est recalculé à partir des données à chaque fois.

## En construire un
1. Ouvrez l'onglet **Data** du projet, puis **More → Data tables**.
2. Cochez les **indicateurs**, choisissez la **première et la dernière période**, la **mesure** (valeur de la période, cumul ou pourcentage de la cible) et ce qui va dans les lignes (indicateurs ou périodes).
3. Choisissez si les valeurs **pas encore vérifiées** sont incluses. Elles sont comptées dans une note sous le tableau.

## Lire le tableau
- Une valeur manquante affiche **Not measured**. Un vrai zéro affiche **0**.
- Rien n'est additionné entre indicateurs.
- Un taux n'a pas de pourcentage de la cible.

## Afficher une ventilation
Avec la mesure sur **period value** et les lignes sur **indicators**, choisissez **Breakdown** pour afficher les groupes enregistrés (par exemple sexe ou âge) en colonnes pour la dernière période de votre plage. Le total affiché est le total enregistré, jamais la somme des groupes.

## Enregistrer, partager et télécharger
- **Save** en **Mine** ou **Project** (mêmes règles que les [graphiques enregistrés](/support/how-to/save-and-reuse-a-chart)).
- **Download CSV**. Une cellule qui commence par = + - ou @ est neutralisée pour qu'un tableur ne l'exécute pas comme une formule.
- Ajoutez un rapport enregistré à un tableau de bord comme bloc de tableau.
