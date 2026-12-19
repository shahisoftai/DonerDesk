# Dépannage des problèmes de cadre logique

## L'import du cadre logique n'a rien créé

- « No new items were created. Existing codes are skipped; check the file for parseable rows. » – les lignes dont le code existe déjà sont ignorées. Utilisez la feuille **Logframe** du modèle téléchargé (XLSX, CSV ou TXT).
- Vérifiez les noms d'en-tête et que chaque ligne a un code, un niveau (Goal, Outcome, Output ou Activity) et un titre.
- Les codes parents doivent exister dans le fichier ou dans le projet.

## L'import des indicateurs n'a rien créé

- « No new indicators were created… check that each indicator code matches a logframe item code in this project. » – importez d'abord le cadre logique, puis les indicateurs avec la feuille **Indicators**.
- Les codes d'indicateurs existants sont ignorés.

## Je ne peux pas faire glisser un élément

Le glisser-déposer exige le droit de modification (Admin, Project Manager ou M&E Officer). Utilisez le menu **Move to** (y compris **top level**) comme alternative.

## Deux indicateurs pour un élément du cadre logique ne s'importent pas

Par défaut, le code d'un indicateur doit être égal au code de son élément du cadre logique, de sorte que chaque élément ne peut en porter qu'un. Ajoutez la colonne facultative **Logframe Code** (dernière colonne du modèle) avec le code de l'élément. Voir [Comment corriger, déplacer ou supprimer un indicateur](/support/how-to/fix-or-remove-an-indicator).

## J'ai rattaché un indicateur au mauvais élément

Ouvrez l'indicateur et utilisez **Move indicator**. Pas besoin de rien supprimer.

## Je ne peux pas ajouter d'indicateur

Vous devez d'abord choisir l'élément du cadre logique qu'il mesure. Créez l'élément, puis ajoutez l'indicateur.

## « Not calculable » dans les rapports

Les indicateurs de pourcentage et de ratio exigent un calcul. Ouvrez l'indicateur, choisissez les indicateurs **numerator** et **denominator** et **Save calculation**.

## Les valeurs semblent fausses dans les rapports

- Vérifiez la **Reporting basis** : somme, moyenne, maximum, minimum, cumul ou dernière valeur.
- Vérifiez la **Direction of progress** (Higher is better / Lower is better).
- Utilisez l'**History** de l'indicateur pour voir ce qui a été saisi.

## Le projet n'est pas prêt pour le reporting à cause des indicateurs

Chaque indicateur quantitatif a besoin d'une **valeur de référence, d'une cible, d'une unité et d'une fréquence**. Voir [Dépannage de la configuration du projet](/support/troubleshooting/project-setup).

## La désagrégation ne s'additionne pas

Pour les indicateurs Number et Currency, chaque ventilation doit égaler le total de la période. Corrigez les catégories ou le total.

## « The code of an indicator in an approved framework does not change »

Le cadre a été validé, ses codes d'indicateurs sont donc figés. Archivez l'indicateur et ajoutez-en un nouveau avec le code voulu (voir [Comment corriger, déplacer ou supprimer un indicateur](/support/how-to/fix-or-remove-an-indicator)).

## L'enregistrement d'une cible demande « Why are you changing this? »

Un rapport approuvé a utilisé cet indicateur. Écrivez le motif (au moins dix caractères) et enregistrez de nouveau ; il est conservé avec l'historique du cadre.

## Les niveaux ont les mauvais noms

Les noms de niveaux suivent le **Results framework wording** du projet dans **Settings → Setup → Reporting profile**. Choisissez-y les termes de votre bailleur, ou **My own words**.

## Un cadre logique téléchargé montre un tiret dans une cellule

Un tiret signifie que rien n'a été écrit là (par exemple pas de valeur de référence, ou pas d'hypothèse pour ce résultat). Ce n'est jamais un zéro.
