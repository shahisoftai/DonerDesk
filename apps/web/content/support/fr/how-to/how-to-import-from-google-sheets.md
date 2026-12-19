# Comment importer des données d'indicateurs depuis Google Sheets

Si vous suivez vos données d'indicateurs dans Google Sheets, vous pouvez les importer dans une période de rapport plutôt que de les ressaisir.

## Avant de commencer

- Le **compte Google de votre espace de travail est connecté** (voir [Comment connecter Google Drive](/support/how-to/connect-google-drive)).
- Les indicateurs existent déjà dans DonorDesk avec des codes tels que OUT-1.
- La période de rapport existe.
- La feuille est **partagée avec le compte Google connecté**.
- La feuille comporte une **ligne d'en-tête** avec une colonne **code d'indicateur** et une colonne **period achievement**. Colonnes facultatives : cumulative, comments, data source.

Vous avez besoin de la permission de saisir des données d'indicateurs (Admin, Project Manager ou M&E Officer).

## Étapes

1. Allez dans **Projects → projet → Reports** et ouvrez la période de rapport.
2. Cliquez sur **Enter data** (ou **Review data**) à côté de **Indicator values** pour ouvrir la page **Report inputs**.
3. Cliquez sur **Import from Google Sheets**.
4. Collez l'URL de la feuille (`https://docs.google.com/spreadsheets/d/...`) et lisez-la.
5. Les valeurs sont appliquées à la grille ("Spreadsheet applied to the grid"). **Vérifiez les valeurs**, corrigez ce qu'il faut et appuyez sur **Save all**.

Rien n'est enregistré avant que vous n'appuyiez sur Save all.

## Si l'import échoue

- **"Could not read the spreadsheet"** – partagez la feuille avec le compte Google connecté et vérifiez l'URL.
- **Les lignes n'apparaissent pas** – vérifiez que la ligne d'en-tête existe et que les codes d'indicateurs correspondent exactement aux codes de DonorDesk.

Vous pouvez aussi importer depuis Excel : pour les indicateurs, utilisez **Import indicators from Excel** dans **Plan → Results framework**, et pour les valeurs de période, utilisez **Import Excel** sur la page **Report inputs** du rapport (onglet **Indicators**), ou **Import / export** du Data Center. Voir [Import et export de données](/support/advanced-features/data-import-export).
