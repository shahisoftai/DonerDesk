# Dépannage des données d'indicateurs

## Je ne peux pas saisir de valeurs

- Vous avez besoin de l'autorisation : Admin, Project Manager ou M&E Officer.
- La période doit exister. Ouvrez la période de rapport, puis cliquez sur **Enter data** (ou **Review data**) à côté de **Indicator values**.
- Si le rapport est déjà approuvé, les valeurs sont verrouillées pour cette version.

## « Could not save indicator data »

Vérifiez chaque ligne pour les champs obligatoires et les nombres valides (un pourcentage doit être un nombre, un indicateur Oui/Non un oui ou un non). Corrigez les lignes signalées et appuyez de nouveau sur **Save all**.

## Le bouton Breakdown manque pour un indicateur

La ventilation est un réglage de l'indicateur. Ouvrez l'indicateur, cochez **Record a breakdown by sex, age group and disability** sous **Edit indicator** et enregistrez. Elle est activée par défaut pour les indicateurs qui comptent des personnes.

## Je ne peux pas changer le type d'un indicateur, le déplacer ou le supprimer

- Le **type** est verrouillé dès qu'une valeur est enregistrée. Archivez l'indicateur et ajoutez-en un nouveau.
- **Move** et **Remove** sont refusés lorsque l'indicateur a été utilisé dans un rapport **approuvé**. Demandez à un réviseur de renvoyer le rapport avec **Request changes**.
- Voir [Comment corriger, déplacer ou supprimer un indicateur](/support/how-to/fix-or-remove-an-indicator).

## Un indicateur a disparu

Il a probablement été retiré et archivé (il avait des valeurs). Ouvrez **Plan → Results framework** et regardez sous **Archived indicators** ; cliquez sur **Restore** pour le ramener. Si la restauration dit qu'un autre indicateur utilise le même code, changez d'abord l'un des codes.

## Erreurs de désagrégation

Pour les indicateurs **Number** et **Currency**, chaque dimension (par exemple Femmes + Hommes) doit s'additionner à la valeur de la période. Corrigez les catégories ou le total. Les indicateurs de pourcentage n'ont pas besoin de s'additionner.

## L'import Google Sheets a échoué

- « Could not read the spreadsheet » – partagez la feuille avec le compte Google connecté et vérifiez l'URL.
- La feuille a besoin d'une ligne d'en-tête avec une colonne **indicator code** et une colonne **period achievement** ; les codes doivent correspondre exactement à ceux de DonorDesk.
- Les valeurs importées ne sont appliquées qu'à la grille. Appuyez sur **Save all** pour les conserver.

## Le rapport ne fait que « décrire » un indicateur et ne dit jamais s'il est en bonne voie

Son calcul n'est pas confirmé. Cherchez **Calculation needs review** sur la page du cadre logique et cliquez sur **Confirm calculation** (ou **Confirm all**). Un taux calculé sans numérateur ni dénominateur ne peut pas être confirmé tel que suggéré : choisissez les deux indicateurs, ou choisissez **latest reported value** si votre équipe rapporte directement le taux.

## « Not calculable » pour un pourcentage ou un ratio

Définissez les indicateurs numérateur et dénominateur sur la page de l'indicateur et **Save calculation**.

## Une valeur vérifiée est redevenue non vérifiée ou « stale »

La vérification est liée à la valeur et aux preuves au moment où elle a été faite. Si l'une ou l'autre a changé, DonorDesk vous demande de vérifier de nouveau. Vérifiez depuis la grille ou depuis le **Verification pipeline** de l'indicateur.

## Ma valeur a été renvoyée (« Needs correction »)

Le réviseur a laissé un motif. Corrigez la valeur ou joignez de meilleures preuves et soumettez de nouveau.

## La progression semble fausse

- Vérifiez que la valeur de référence et la cible sont des nombres (sinon la progression ne peut pas être tracée).
- Vérifiez **Reporting basis** et **Direction of progress**.
- Vérifiez l'**History** pour les saisies antérieures.

## Les rapports montrent des nombres différents de la grille

Les rapports utilisent des données **vérifiées**. Vérifiez les dernières valeurs, puis utilisez **Rewrite affected sections** dans la bannière « Inputs changed ». **Re-check statements only** ne change ni les tableaux ni le texte, donc il ne corrigera pas un tableau construit avant la vérification des valeurs.
