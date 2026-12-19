# Comment rendre un formulaire plus intelligent : pas de répétitions, réponses copiées, positions exactes, codes et qui voit quoi

Ces réglages sont tous désactivés tant que vous ne les activez pas, donc un formulaire que vous avez déjà fonctionne exactement comme avant. Ouvrez **Projects → your project → Collect → Forms**, puis un formulaire en brouillon (ou **New form**).

## N'autoriser qu'un enregistrement par établissement et par mois (pas de répétitions)

1. Dans le concepteur, ouvrez **Assessment settings** et trouvez **No repeats**.
2. Choisissez **Add a no-repeats rule**, saisissez la clé de la question (affichée sous chaque question), et choisissez éventuellement une question de date et **per month** (ou jour, semaine, trimestre, année).
3. Lisez la phrase sous la règle, par exemple « Only one record for the same Facility in the same month of Visit day. » C'est ce qui sera refusé.

Chaque façon dont un enregistrement arrive y est soumise : le formulaire, un lien partagé, une feuille, KoboToolbox ou SurveyCTO, et l'application de terrain. Un enregistrement rejeté abandonne ses réponses ; le remettre en attente est refusé si un autre enregistrement les a prises. Après la publication du formulaire, **Check existing records** liste les enregistrements qui partagent déjà les mêmes réponses. Il ne fait que les lister ; rien n'est modifié ni supprimé.

## Copier une réponse depuis l'établissement choisi par quelqu'un

Ajoutez une question **Choose from a list** (par exemple Facility), puis une question de type **Copied from the chosen entry**. Choisissez la question à copier et la réponse à copier (par exemple District). Les gens ne la saisissent pas : elle apparaît dès qu'ils choisissent l'entrée, et la valeur est conservée telle qu'elle était le jour de la visite, donc changer l'établissement plus tard ne réécrit pas les anciennes visites. Si une personne ne peut pas voir cette réponse, elle reste vide plutôt que devinée. Choisir dans une liste fonctionne aussi sur le téléphone sans signal, une fois le projet téléchargé.

## Demander une position exacte

Sur une question **GPS point**, réglez **Least exact position accepted, in metres**. Le téléphone continue de chercher jusqu'à être assez précis et montre à quel point il est proche. Cochez **Accept a typed position or the best reading so far** si le lieu n'a pas un bon signal ; ces positions sont conservées et marquées comme saisies ou meilleure disponible, et les contrôles de la visite les mentionnent.

## Scanner un code-barres ou un code QR

Ajoutez une question **Scanned code**. Sur les téléphones qui peuvent scanner, un bouton **Scan** ouvre l'appareil photo ; le code peut toujours être saisi, et un format facultatif (0 chiffre, L lettre, A lettre ou chiffre) est vérifié de la même façon.

## Partir d'un XLSForm

Sur la page des formulaires, choisissez **Start from an XLSForm** et prenez le fichier `.xlsx` de KoboToolbox, ODK ou SurveyCTO. Vous voyez les questions, groupes, choix et règles simples qui ont été lus, et chaque ligne qui n'a pas pu être lue avec la raison. Rien n'est enregistré avant que vous l'ouvriez dans le concepteur et l'enregistriez.

## Décider qui voit quels enregistrements

Sur un formulaire publié, **Who can see which records** vous permet d'ajouter des règles comme « Field officers may see the records they sent themselves ». Sans règle, tous ceux qui peuvent ouvrir le formulaire voient chaque enregistrement. Les administrateurs ne sont jamais soumis à une règle. Ces règles limitent qui peut consulter et exporter les enregistrements ; les totaux qui alimentent les indicateurs comptent toujours chaque enregistrement accepté.

## Types de questions qui se remplissent d'eux-mêmes

Ajoutez-les dans le concepteur sous **Type** :

- **Serial number (given when the record is sent)** : définissez **Text before the number** (par exemple `VIS-`) et **Digits in the number**. Le numéro est attribué à l'envoi de l'enregistrement, de sorte que deux personnes n'obtiennent jamais le même. Les numéros ne sont jamais réutilisés et peuvent avoir des trous. Un formulaire en a un.
- **Who added or last reviewed it (given by the system)** : choisissez **Which fact**, **Who added the record** ou **Who last reviewed it**. Personne ne le saisit. Un enregistrement envoyé depuis un lien n'a pas de personne, il reste donc vide.
- **Week (epidemiological)**, **Fortnight (two weeks)** et **Month** : la réponse s'écrit d'une façon, par exemple `2026w7`.
- **Recorded clip** : un court enregistrement audio, jusqu'à 10 Mo.
- **A person of the organisation** : choisissez un membre de l'équipe.
- Une question numérique peut avoir **What it counts (optional)**, comme « children » ou « kg ». Il s'affiche à côté de la case et dans les tableaux et n'est jamais converti.

## Règles écrites sous forme de formules

Ouvrez **Rules written as formulas** sur une question. **Ask this only when (formula)** et **Make it required when (formula)** acceptent une expression qui nomme les questions précédentes par leur clé, par exemple `q2 == 0`. Vous pouvez utiliser `+ - * /`, des parenthèses, des comparaisons et des fonctions telles que `IF`, `AND`, `OR`, `NOT`, `ISBLANK`, `ROUND`, `SUM`, `AVERAGE`, `MIN`, `MAX`, `COUNT`, `CONCAT`, `LEN`, `TEXT`, `DAYS` et `ADDDATE`.

Une donnée manquante ne compte jamais comme 0. Une opération arithmétique avec un blanc donne une réponse manquante, une comparaison avec un blanc est inconnue, et un « ask this only when » inconnu pose la question. Une formule trop longue ou trop complexe est refusée, jamais devinée. Les questions calculées utilisent le même langage.
