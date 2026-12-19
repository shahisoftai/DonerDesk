# Comment utiliser l'éditeur de rapport

L'éditeur de rapport est l'endroit où vous lisez, modifiez, vérifiez et approuvez le rapport. Il fonctionne comme un document ordinaire, avec des contrôles à côté.

Ouvrez-le depuis **Projects → project → Reports →** la période de rapport. C'est la seule page de rapport : l'ancienne « vue classique » d'un rapport n'existe plus, et les anciens liens vers elle ouvrent l'éditeur.

## Les quatre étapes

Au-dessus de l'éditeur (et sur les pages **Report inputs** et **Export center**), une barre montre où en est le rapport : **Inputs → Story → Draft → Review and export**. Une étape est cochée lorsqu'elle est terminée, l'étape en cours est mise en évidence, et vous pouvez cliquer sur n'importe laquelle. Un bouton bleu à droite nomme toujours l'étape suivante : **Enter and verify the values**, **Answer the story questions**, **Write the draft**, ou **Review, approve and export**. Quand chaque étape est terminée, il dit **Every stage is done**.

## Disposition

| Zone | Ce qu'elle fait |
|---|---|
| **Top bar** | Période et projet, statut (Draft / Under review …), version et « All changes saved », la pastille de préparation (**72% ready · 3 to do**) avec flèches précédent/suivant, le menu **⋯**, et le **bouton principal unique**. |
| **Outline** (gauche) | Les sections du rapport avec numérotation et décompte de progression (par exemple 2/7 approuvées). **+ Add** une section, **Reorder** et ouvrir **Report inputs**. |
| **Document** (centre) | Un document continu. Cliquez dans une section pour la modifier. |
| **Inspector** (droite) | Détails de la section sélectionnée : **Statements**, **Sources**, **Chart**, **Comments**, **History**. |

## Le bouton principal

Il montre toujours la prochaine chose à faire : *Generate report → Review n flagged statements → Approve n remaining sections → Finish n remaining checks → Submit for review → Approve report → Export report.* Suivez-le simplement.

## Modifier le texte

- Cliquez dans une section et tapez. La barre d'outils a titres, gras, italique, listes, citations, tableaux, code et liens.
- Les modifications s'enregistrent automatiquement ; la barre du haut le confirme. Chaque enregistrement crée une version.
- Collez depuis Word ou le web : la mise en forme est nettoyée selon l'ensemble que tous les exports prennent en charge.
- **Ask AI** (✦) sur une sélection : **Rewrite**, **Shorten**, **Expand** ou **Make donor-friendly**. Vous voyez le texte suggéré et choisissez de l'accepter ou non. Elle n'ajoute jamais de nombres.
- **Rewrite with AI** sur une section entière a une zone facultative **Specific change**, par exemple « replace *beneficiaries* with *people reached* ». Laissez-la vide pour une réécriture générale. L'ancien texte reste dans History.
- **Déjà approuvée, mais il faut corriger un mot ?** Cliquez sur **Edit (reopens section)** sur la section approuvée, modifiez et enregistrez. La section retourne en révision et vous l'approuvez de nouveau. Pas besoin de régénérer. Une section de synthèse est signalée si d'autres sections ont changé après son écriture.
- **↻ Regenerate** réécrit une section entière (éventuellement avec votre consigne). Si l'IA ne peut pas produire une version valide, votre texte existant est conservé.

## Vérifier les affirmations

Les affirmations du texte qui énoncent des faits sont surlignées. Dans l'onglet **Statements**, chacune est **Matches evidence**, **Needs a decision**, **Kept with a note**, **Left out** ou **Not checked (minor)**. Utilisez le bouton de correction de nombre pour appliquer la valeur vérifiée, modifier le texte, la garder avec un motif, ou la laisser de côté.

## Sources, graphiques et historique

- **Sources** liste les fichiers de preuves, activités et mises à jour d'indicateurs derrière la section ; cliquez pour les ouvrir.
- **Chart** vous permet d'ajouter un graphique en barres, lignes, secteurs, aires, radar ou jauge à une section, et liste les graphiques ajoutés depuis le **Data Center** (mettre à jour, modifier, réordonner, supprimer). Les exports montrent les mêmes graphiques. Voir [Comment ajouter un graphique à un rapport](/support/how-to/add-a-chart-to-a-report).
- **History** montre chaque version : écrite par l'IA, modifiée par une personne, régénérée, réécrite par l'IA, nombre corrigé à partir des preuves, ou restaurée. Vous pouvez restaurer une version antérieure.

## Le menu ⋯

Régénérer tout le brouillon, **Reopen for changes** (approbateurs, sur un rapport approuvé ; voir [Comment rouvrir un rapport approuvé](/support/how-to/reopen-an-approved-report)), **Edit data & story** (la page des données), **Scan for missing items**, **Version history**, **Export center** et **Keyboard shortcuts**. Les éléments pour lesquels vous n'avez pas l'autorisation sont masqués. (L'élément « Switch to classic view » a disparu.)

## Quand les données changent

Si vous modifiez des valeurs d'indicateurs, des preuves ou le récit après la génération, une bannière dit combien de valeurs ont changé et combien de sections sont touchées (par exemple *22 indicator values changed since this draft was written · 5 sections affected*). Elle propose **Re-check statements only** (garde votre texte et revérifie les chiffres), **Rewrite affected sections** (demande confirmation, puis réécrit chaque section touchée) et **Dismiss**. Une section de synthèse est signalée si d'autres sections ont beaucoup changé après son écriture.

## Raccourcis clavier

**j / k** section suivante ou précédente, **n / Shift+N** problème suivant ou précédent, **e** modifier, **a** approuver, **?** aide. Voir [Raccourcis clavier](/support/reference-keyboard-shortcuts).

## Ancien espace de travail

L'ancien espace de rapport, plus encombré, a été retiré dans la Version 4.000. Chaque espace ouvre maintenant cet éditeur ; un lien finissant par `?editor=classic` l'ouvre simplement aussi.
