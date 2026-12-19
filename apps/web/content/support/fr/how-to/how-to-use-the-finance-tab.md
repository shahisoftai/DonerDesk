# Comment suivre l'argent dans l'onglet Finance

L'onglet **Finance** d'un projet est son registre financier : ce qui a été promis, ce qui est arrivé, ce qui a été dépensé et ce qui reste à venir. C'est un **enregistrement de chiffres que vous saisissez**, pas un système comptable. Chaque montant nomme sa devise, et les montants de devises différentes ne sont jamais additionnés.

Ouvrez **Projects → your project → Finance**.

Qui peut faire quoi :
- **Approuver ou rejeter** une écriture : Admin et Project Manager.
- Votre administrateur définit les devises et qui peut approuver dans **Settings → Finance** ([Comment configurer la finance pour votre organisation](/support/how-to/set-up-finance-for-your-organisation)).

## Lire le haut de la page : où en est l'argent

Quatre chiffres, chacun avec une explication simple en dessous :

| Chiffre | Signification |
|---|---|
| **Obligated** | Engagé pour ce projet par **vos propres sources de financement** (le financement que vous saisissez ci-dessous) |
| **Received** | Argent reçu **approuvé** de ces sources de financement |
| **Still to receive** | Engagé moins reçu |
| **Spent** | Seulement les dépenses **approuvées** |

Si rien n'a été saisi, la page dit **None recorded**. Elle n'affiche jamais 0 pour quelque chose que personne n'a enregistré.

## Étape 1 : ajouter le financement

1. Dans **Funding sources**, trouvez **Add funding**.
2. Choisissez la **Source** dans la liste (vos financeurs ; la liste vient de **Settings → Finance**), puis la **Date**, le **Amount**, la **Currency** et une **Note** facultative.
3. Cliquez sur **Add funding**. Utilisez **Remove** sur une ligne pour la retirer.

Une source marquée **Counts in totals** est ajoutée aux chiffres du haut. Une source marquée **Listed only** (par exemple le cofinancement d'un partenaire) est listée mais jamais additionnée.

## Étape 2 : vérifier le budget par rapport aux dépenses

**Budget against spending** liste chaque **budget line** avec son **Budget**, **Spent** et **Remaining**, avec le pourcentage dépensé. Les lignes viennent de la configuration du projet (la diapositive budget de l'assistant). Si la page dit **Set a project budget to compare spending with time**, aucune ligne budgétaire n'existe encore.

## Étape 3 : enregistrer une dépense

1. Sous **Expenses and money received**, trouvez **Add an expense**.
2. Choisissez la **Budget line**, la **Date**, **Paid to**, le **Amount** et **What for**.
3. Facultatif : la **Funding source** qui a payé, et **Proof**, un fichier déjà dans ce projet.
4. Cliquez sur **Add an expense**.

Vous pouvez aussi atteindre ce formulaire depuis **Record → An expense**.

## Étape 4 : enregistrer l'argent reçu

Utilisez **Record money received** dans la même section quand un financeur paie : choisissez la **Source**, la **Date**, le **Amount** et la **Currency**.

## Approbation : rien ne compte avant d'être approuvé

Chaque nouvelle dépense et chaque montant reçu commence **Waiting for approval**. Seules les écritures **Approved** comptent dans **Spent** et **Received**. Une personne ayant le droit d'approuver (Admin ou Project Manager) :

1. Trouve l'écriture dans la liste.
2. Clique sur **Approve**, ou **Reject** (un motif est requis).

Chaque écriture est décidée une fois. Si votre organisation a activé **The person who entered an entry cannot approve it**, une seconde personne doit décider. D'ici là, la page dit combien d'écritures attendent. Vous pouvez modifier une écriture qui attend encore.

## Ajouter de nombreuses écritures d'un coup : import depuis un tableur

1. Cliquez sur **Download the template** et remplissez une ligne par dépense ou montant reçu.
2. Cliquez sur **Choose a file (.csv)**, ou collez les lignes dans **Or paste the rows here**.
3. Cliquez sur **Check the sheet**. Rien n'est encore enregistré.
4. Si une ligne a un problème, **aucune** n'est stockée. Vous récupérez votre propre feuille avec seulement les lignes à corriger et une colonne **Problems**. Corrigez et vérifiez de nouveau.
5. Quand la vérification est propre, confirmez. Les écritures sont ajoutées et attendent l'approbation.

## Avances

Une **avance** est de l'argent donné à quelqu'un pour le dépenser plus tard. Cliquez sur **Record an advance**, remplissez **Held by**, **Given** (la date), **Amount**, **Currency** et une **Note**.

## Jalons de paiement

Un **jalon de paiement** est un paiement que le bailleur fait quand vous livrez quelque chose. Cliquez sur **Add a milestone** : **Milestone** (ce qui doit être livré), **Amount**, **Currency** et **Due**. Un jalon est approuvé à la livraison ; seulement alors il peut être payé.

## Quand un total dit « Rate needed »

Si vous demandez un total dans votre devise de reporting et que certains montants sont dans d'autres devises, DonorDesk ne convertit qu'avec un **taux de change daté du jour du paiement**. Sans taux, le total dit **Rate needed** et nomme ce qui manque. Il ne devine jamais. Demandez à un administrateur d'ajouter le taux dans **Settings → Finance → Exchange rates**.

## Conseils

- Saisissez d'abord le financement. Le haut de la page est vide tant qu'il n'existe pas au moins une source de financement.
- Saisissez les dépenses avec un fichier **Proof** quand vous le pouvez. Cela aide lors d'un audit.
- Seules les écritures approuvées comptent, approuvez donc régulièrement.
