# Comment corriger, déplacer ou supprimer un indicateur

Vous n'avez plus besoin de reconstruire un projet à cause d'une erreur d'indicateur. Ouvrez l'indicateur et modifiez-le. Qui peut : **Admin**, **Project Manager** et **M&E Officer**.

Ouvrez **Projects → your project → Plan → Results framework**, puis cliquez sur l'indicateur pour ouvrir sa page. Sous les réglages de calcul, vous verrez **Edit indicator**.

## Corriger la formulation ou les nombres

1. Changez le **code**, le **nom**, l'**unité**, la **valeur de référence** ou la **cible**.
2. Cliquez sur **Save changes**.

Chaque changement est enregistré dans la piste d'audit (ce que c'était, ce que c'est maintenant) et dans l'[historique du cadre](/support/how-to/see-framework-history).

### Après la validation du cadre

Une fois que quelqu'un a sélectionné **Sign off the framework as it is now** sur la page Framework history, deux règles s'appliquent :

- **Le code ne change plus.** Enregistrer un nouveau code est refusé avec le message *« The code of an indicator in an approved framework does not change. Archive it and add a new indicator instead. »*
- **Une valeur de référence ou une cible qu'un rapport approuvé a utilisée exige un motif.** Écrivez-le dans **Why are you changing this?** (au moins dix caractères) et enregistrez de nouveau. Le motif est conservé avec l'historique du cadre et la piste d'audit. Un indicateur qu'aucun rapport approuvé n'a utilisé peut toujours être corrigé sans motif.

## Activer ou désactiver la ventilation

Cochez **Record a breakdown by sex, age group and disability** et enregistrez. La grille de valeurs affiche alors un bouton **Breakdown** pour cet indicateur. Les nouveaux indicateurs qui comptent des personnes (personnes, ménages, enfants, participants…) l'ont déjà coché ; vous pouvez le décocher.

## Déplacer un indicateur au bon endroit

Mauvais but, effet, produit ou activité ? Sous **Measures**, choisissez le bon élément du cadre logique et cliquez sur **Move indicator**.

- Il doit rester dans le même projet.
- Ses valeurs, preuves et historique le suivent.
- Si un rapport qui a utilisé cet indicateur est déjà **approuvé**, le déplacement est refusé et le message le dit. Demandez d'abord à un réviseur de renvoyer le rapport avec **Request changes**.

## Changer son type

Vous pouvez changer le type (par exemple Number en Percentage) seulement tant qu'aucune valeur n'a été enregistrée. Ensuite le type est verrouillé, car les anciennes valeurs ont été saisies dans l'ancien type. Archivez l'indicateur et ajoutez-en un nouveau.

## Supprimer un indicateur

Cliquez sur **Remove indicator** et confirmez.

| Si l'indicateur a… | Ce qui se passe |
|---|---|
| Aucune valeur enregistrée | Il est **supprimé**. |
| Des valeurs enregistrées | Il est **archivé** : masqué du cadre logique, des grilles et des nouveaux rapports, mais son historique est conservé. |
| Des valeurs utilisées dans un rapport **approuvé** | Il ne peut pas être supprimé. Demandez d'abord à un réviseur de renvoyer le rapport avec **Request changes**. |

## Ramener un indicateur archivé

Un indicateur archivé est masqué, pas perdu.

1. Ouvrez **Plan → Results framework**. Sous le tableau des indicateurs, **Archived indicators (n)** liste chacun avec la date d'archivage. (La liste n'apparaît que s'il y a quelque chose d'archivé.)
2. Cliquez sur **Restore** à côté de l'indicateur.

Il revient dans le cadre logique, la grille de valeurs et les nouveaux rapports avec toutes ses valeurs et son historique. Si un autre indicateur utilise maintenant le même **code**, la restauration est refusée et vous dit quel code ; changez d'abord l'un des codes, puis restaurez.

## Plusieurs indicateurs sous un même élément du cadre logique

Lorsque vous importez des indicateurs, ajoutez une colonne facultative appelée **Logframe Code** (c'est la dernière colonne du modèle téléchargeable). Mettez-y le code de l'élément du cadre logique que l'indicateur mesure. Sans cette colonne, le code de l'indicateur doit correspondre au code de l'élément, de sorte que chaque élément ne pouvait porter qu'un indicateur. Voir [Comment construire un cadre logique](/support/how-to/build-logframe).

## Voir aussi

- [Comprendre les indicateurs et les cibles](/support/getting-started/indicators-and-targets)
- [Dépannage des données d'indicateurs](/support/troubleshooting/indicator-data)
