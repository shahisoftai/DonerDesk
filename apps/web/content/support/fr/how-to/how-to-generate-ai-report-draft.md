# Comment générer un brouillon de rapport par IA

L'**AI Reporter** de DonorDesk rédige le récit d'un rapport de bailleur à partir des données déjà dans votre projet. Les nombres, tableaux, graphiques et comparaisons sont construits à partir de vos données d'indicateurs **vérifiées**. L'IA n'écrit que la prose autour, et chaque chiffre qu'elle utilise est vérifié par rapport à ces données avant que vous le voyiez.

## Avant de générer

Ouvrez la période de rapport (**Projects → your project → Reports**). La page dit **Ready to write this report** et liste ce à partir de quoi l'IA écrira :

1. **Indicator values** (**Review data** / **Enter data**) – valeurs saisies et vérifiées, avec le nombre de vérifiées, par exemple *24 of 33 verified*. Les chiffres non vérifiés seront marqués dans le rapport.
2. **Story answers** (**Answer now**) – réponses aux questions du récit : ce qui a bien marché, les difficultés, pourquoi les cibles ont été dépassées ou non atteintes, ce qui a changé ou été adapté, et (facultatif) une leçon ou une histoire. Les rapports se lisent mieux quand vous expliquez les difficultés et les changements.
3. **Evidence** (**Add more**) – fichiers téléversés et liés pour la période.

Puis cliquez sur **Generate report**. Une fois le brouillon créé, vous le révisez et le soumettez dans l'éditeur de rapport. Le menu ⋯ (**More actions**) a **Edit data & story**, **Scan for missing items** et **Export center**. Une barre à quatre étapes (**Inputs → Story → Draft → Review and export**) avec un bouton bleu d'étape suivante court en haut ; **Write the draft** en est la troisième étape.

Vous avez aussi besoin de :
- un **modèle de bailleur révisé** épinglé à la période (voir [Comment téléverser un modèle de bailleur](/support/how-to/upload-donor-template)), sinon un plan standard est utilisé et signalé ;
- un rôle qui peut générer des rapports (Admin, Project Manager, M&E Officer ou Grants Officer) ;
- des brouillons d'IA restants sur votre plan (voir [Plans et limites](/support/account-billing/plans-and-limits)), sauf si vous utilisez votre propre fournisseur d'IA.

## Générer le premier brouillon

1. Allez à **Projects → your project → Reports** et ouvrez la période de rapport.
2. Dans l'éditeur de rapport, cliquez sur **Generate report** (le bouton principal unique en haut à droite). Une carte de lancement liste ce qui sera utilisé.
3. Suivez la progression. Un court panneau animé montre l'IA au travail, et les sections apparaissent au fur et à mesure. Plusieurs sections sont écrites en parallèle, et le résumé exécutif et la conclusion sont écrits en dernier, à partir des autres sections.
4. Si vous quittez la page, la génération continue ; revenez et rouvrez la période.

Si une section prend trop de temps ou échoue à nos contrôles factuels, DonorDesk montre un motif en langage simple et utilise une **version basique et déterministe** pour cette section. Le reste du rapport continue, et le repli n'est jamais facturé comme brouillon d'IA.

## Ce que vous obtenez

- Un **plan hiérarchique** qui reflète le modèle du bailleur (sections et sous-sections numérotées).
- Des **tableaux, graphiques et comparaisons** construits à partir de constats vérifiés : valeurs de période, cibles, pourcentage de la cible et variation par rapport à la période précédente.
- **Contrôles des affirmations :** chaque affirmation factuelle est comparée aux preuves et aux données d'indicateurs.
- Des **sources** pour chaque section : fichiers de preuves, activités et mises à jour d'indicateurs.
- Si **AI Writing Style** est activé, les préférences de style approuvées sont appliquées (voir [AI Writing Style](/support/advanced-features/ai-settings)).

## Régénérer une section

1. Sélectionnez la section dans le plan.
2. Cliquez sur le bouton **↻ Regenerate** de la section.
3. Facultatif : saisissez une consigne (« plus court », « focus on the women's groups »).
4. Attendez le nouveau texte. Si le rédacteur se replie ou dépasse le délai, votre texte précédent est conservé.

La régénération d'une section n'utilise pas de crédit de brouillon d'IA mais est limitée à un nombre défini par rapport et par heure. Les sections que vous avez déjà approuvées sont rouvertes lorsque vous les régénérez.

## Demander à l'IA sur une sélection

Sélectionnez du texte dans l'éditeur et utilisez le bouton **Ask AI** (✦) pour réécrire, raccourcir ou changer le ton. Vous choisissez toujours d'accepter ou non le résultat.

## Réviser ce que l'IA a écrit

Parcourez les **flagged statements** (voir [Comment réviser et approuver les rapports](/support/how-to/review-and-approve-reports)) :

- **Matches evidence** – aucune action nécessaire.
- **Needs a decision** – la formulation ne correspond pas aux preuves. Corrigez-la, utilisez la valeur de la preuve, gardez-la avec une note, ou laissez-la de côté.
- **Kept with a note / Left out** – votre décision. Les affirmations laissées de côté sont retirées des exports.

L'IA ne peut pas inventer de nombres : tout chiffre qui n'est pas dans vos données vérifiées est rejeté avant que vous le voyiez.

## Crédits

| Action | Utilise un crédit de brouillon d'IA ? |
|---|---|
| Brouillon complet réussi | Oui, 1 |
| Brouillon de repli (basique) | Non |
| Génération échouée | Non (crédit libéré) |
| Régénérer une section | Non (limité en fréquence) |
| Utiliser votre propre fournisseur d'IA (Growth/Enterprise, configuré par l'équipe DonorDesk) | Non |
| Étiquetage des preuves par IA | Non |

Consultez l'utilisation dans **Settings → Plan and billing**.

## Si la génération ne fonctionne pas

Voir [Dépannage de la génération de rapport par IA](/support/troubleshooting/ai-report-generation).
