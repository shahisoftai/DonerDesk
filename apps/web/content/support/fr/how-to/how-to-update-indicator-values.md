# Comment mettre à jour les valeurs d'indicateurs

Les valeurs d'indicateurs se saisissent **par période de rapport**, dans un écran de type tableur appelé **Report inputs**, ou une par une avec **Record**.

Qui peut saisir des valeurs : Admin, Project Manager et M&E Officer. Qui peut vérifier : Admin, Project Manager et M&E Officer.

## Moyen rapide : un nombre de n'importe où

Pour un seul chiffre, vous n'avez pas besoin d'ouvrir le rapport. Cliquez sur **+ Record** dans la barre du haut (ou utilisez la page **Data → Enter data** du projet), choisissez **A number** et suivez [Comment enregistrer un nombre, une activité, un fichier ou une dépense](/support/how-to/record-data). Il détermine la période de rapport à partir de la date que vous choisissez.

## Ouvrir l'écran de saisie complet

1. Allez à **Projects → project → Reports** et ouvrez la période de rapport. La barre en haut du rapport montre quatre étapes : **Inputs → Story → Draft → Review and export**, avec un bouton bleu pour l'étape suivante. Cliquez sur **Inputs**, ou, dans **Ready to write this report**, cliquez sur **Review data** à côté de **Indicator values**.
2. La page s'appelle **Report inputs**. Elle a trois onglets : **Indicators** (avec le nombre de vérifiés), **Story** et **Files**. Vous êtes sur **Indicators**.

S'il n'y a pas encore de période de rapport, créez-en une d'abord ([Comment créer une période de rapport](/support/how-to/create-a-reporting-period)).

La ligne **Entry closed on …** (ou **Entry opens/closes …**) montre la fenêtre de saisie. **Change the entry window** l'ajuste (responsables de projet et admins). Les personnes qui peuvent vérifier des valeurs ne sont pas soumises à la fenêtre.

## Deux vues : Sheet et Form

Sous **View**, choisissez votre façon de travailler.

- **Sheet** ressemble à un tableur, idéal pour de nombreuses lignes. Colonnes : **Code**, **Indicator**, mois précédents, **Baseline**, **Target**, **Last period**, **This period**, **Cumulative**, **Notes**, **Data source**, **% of target**, **Status**. Cliquez sur une cellule et saisissez. Les flèches et Tab passent d'une cellule à l'autre. Vous pouvez coller directement un bloc de cellules d'Excel, et utiliser **Fill down**, **Clear**, **Undo** et **Redo**. **Find** et **Go to** sautent à un indicateur, **Show** filtre les lignes (par exemple seulement les chiffres encore vides), et **Columns**, **Row height** et **Zoom** changent l'aspect. Cochez **Save automatically** pour que les brouillons s'enregistrent quelques secondes après votre dernier changement. Les cellules que vous ne pouvez pas changer (vérifiées, calculées ou closes) sont verrouillées.
- **Form** est une ligne par indicateur avec **Period achievement**, **Cumulative**, **Comments**, **Data source**, un bouton **Breakdown (n)** et **Not applicable this period**.

## Par indicateur ou par lieu

Au-dessus des chiffres, **By indicator** montre une ligne par indicateur (les vues Sheet et Form ci-dessus). **By place** montre une ligne par lieu et une colonne par indicateur mesuré par lieu, avec une ligne **Total** en bas. Saisissez dans une cellule, ou collez un bloc copié d'Excel : il se remplit vers la droite et vers le bas et saute les cellules grises. Les cellules grises sont verrouillées ou non mesurées à ce lieu (—). Cliquez sur **Save changes** ; seules les cellules modifiées sont envoyées, et le total de chaque indicateur est additionné à partir des lieux.

**Download Excel** donne la même disposition sous forme de classeur, un onglet par niveau de lieux. Remplissez les cellules grisées et utilisez **Upload Excel**. Le fichier est d'abord vérifié : si une cellule est fausse, rien n'est importé et chaque problème est listé. Sinon vous voyez combien de chiffres vont changer, et rien n'est enregistré avant de cliquer sur **Apply the file**. Une cellule vide laisse le chiffre enregistré tel quel.

Si quelqu'un a changé un chiffre depuis l'ouverture de la page, votre enregistrement est refusé et le nomme ; cliquez sur **Reload** pour voir son chiffre. DonorDesk mémorise sur cet appareil la dernière vue utilisée. Plus de détails dans [Comment enregistrer un chiffre pour chaque lieu](/support/how-to/record-figures-by-place).

## Saisir des valeurs

1. Chaque ligne est un indicateur. Saisissez la valeur pour **cette période** et, le cas échéant, la **source de données** et une note.
2. Si l'indicateur a une **ventilation** (le bouton **Breakdown** s'affiche sur sa ligne), saisissez les valeurs par catégorie (par exemple Female / Male) ; pour les indicateurs Number et Currency, chaque dimension doit s'additionner au total.
3. Si un indicateur ne s'applique pas cette période, choisissez **Not applicable** et donnez un motif. Il n'est compté ni comme une lacune ni comme 0.
4. Laissez une valeur **vide** si elle n'a pas été mesurée. Une valeur vide n'est jamais enregistrée comme 0.
5. Cliquez sur **Save all**. Les valeurs sont enregistrées en brouillon. Chaque indicateur a une valeur par période, donc enregistrer de nouveau la met à jour.
   - **Same as last period (n)** apparaît sous une valeur vide lorsque l'indicateur avait une valeur la période précédente ; cliquez dessus pour répéter ce chiffre.
   - Pour les indicateurs dont les valeurs **s'additionnent** (calcul *Sum of period values*), la case **Cumulative** se remplit toute seule : le cumul de la période précédente plus ce que vous avez saisi. Si vous saisissez votre propre chiffre cumulé, il n'est jamais remplacé.
   - La **source de données** est reportée de la période précédente, vous ne la changez donc que lorsqu'elle change.
6. Cliquez sur **Submit for review (n)** pour transmettre les valeurs qui ont un chiffre. Si votre projet utilise la **révision simple**, la transmission et la vérification se font pour vous à l'enregistrement lorsqu'un fichier est joint.
7. Si vous pouvez vérifier des valeurs, cliquez sur **Verify all (n)** (ou **Verify selected**). Les lignes qui ne peuvent pas être vérifiées sont listées avec le code de l'indicateur et la raison ; les autres sont quand même vérifiées. Si la raison est qu'une valeur a besoin d'un fichier derrière elle, le message a un bouton **Attach the files** : il ouvre un panneau où vous choisissez un fichier pour chaque valeur ; chaque fichier est téléversé pour cette période et cet indicateur, vérifié (si vous pouvez vérifier des fichiers) et la valeur est vérifiée dans la même étape. Un vérificateur peut aussi **renvoyer des valeurs** avec un motif, ou utiliser **Reopen verified (n)** pour remettre des valeurs vérifiées en « needs correction » (le rapport ne doit pas encore être approuvé).

Sous chaque indicateur, le badge montre si son **calcul est confirmé**. Voir [Comprendre les indicateurs et les cibles](/support/getting-started/indicators-and-targets).

Si une note apparaît sous une ligne comme *Linked activities record 412 participants; the indicator says 380*, ce n'est qu'une invite à vérifier : des personnes peuvent assister à plusieurs activités, donc les chiffres peuvent légitimement différer.

## Voir tous les mois d'un coup

Le **Data Center** (**Projects → project → Data**) montre toutes les périodes dans une seule feuille, vous permet de la télécharger en Excel ou CSV, et peut réimporter des valeurs depuis un fichier. Voir [Comment utiliser le Data Center](/support/how-to/use-the-data-center).

## Importer au lieu de saisir

- **Google Sheets :** cliquez sur **Import from Google Sheet**, collez l'URL de la feuille. La feuille doit être partagée avec le compte Google connecté et avoir une ligne d'en-tête avec le code de l'indicateur et la réalisation de la période (les colonnes cumul, commentaires et source de données sont facultatives). Les valeurs sont appliquées à la grille ; révisez-les et appuyez sur **Save all** pour les garder. **Download Excel** et **Import Excel** font de même avec un classeur : le classeur a des contrôles par liste déroulante, et une cellule vide reste vide. Voir [Comment importer depuis Google Sheets](/support/how-to/import-from-google-sheets).
- **Excel ou CSV de toutes les périodes :** téléchargez la feuille de données depuis le **Data Center**, remplissez les colonnes grisées et importez-la ; un aperçu montre d'abord chaque changement. Les valeurs vérifiées ne sont jamais écrasées.
- **Un autre fichier :** ouvrez **Projects → project → Data → Import**, choisissez **Indicator values**, et suivez l'écran. Chaque import vérifie chaque ligne avant tout enregistrement. Voir [Comment importer des données](/support/how-to/bring-in-data).

## Vérifier

Chaque mise à jour passe par un **pipeline de vérification** :

| Statut | Signification |
|---|---|
| Draft | Saisi mais non soumis. |
| Submitted | Prêt pour un réviseur. |
| Verified | Contrôlé par rapport aux preuves. Seules les valeurs vérifiées sont traitées comme des constats vérifiés dans les rapports. |
| Needs correction | Le réviseur a demandé une correction (avec un motif). |
| Rejected | Non accepté. |

Vérifiez une valeur, ou utilisez **Verify all**, depuis la grille ; demandez une correction depuis la grille ou la page de l'indicateur. Le rapport utilise des données vérifiées pour construire tableaux, graphiques et comparaisons, et les chiffres non vérifiés sont marqués dans le rapport.

## Lier des preuves

Joignez des preuves à la valeur pour que les réviseurs et l'AI Reporter puissent les citer. Voir [Comment téléverser des preuves](/support/how-to/upload-evidence).

## Historique

Ouvrez un indicateur pour voir l'**historique** de chaque mise à jour : valeur, qui l'a saisie, les décisions de vérification et les commentaires.

## Conseils

- Saisissez la valeur de **cette période** seulement ; le réglage de calcul gère les totaux cumulés ou additionnés.
- Les données vérifiées qui changent ensuite deviennent **périmées**, et on vous demande de les revérifier.
