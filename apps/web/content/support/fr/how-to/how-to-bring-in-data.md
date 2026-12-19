# Comment importer des données

Vous n'avez pas à tout saisir. La page **Bring in data** d'un projet vous mène au bon écran d'import pour le fichier ou le tableau que vous avez déjà. **Chaque import vérifie chaque ligne avant tout enregistrement**, donc un mauvais fichier ne se charge jamais à moitié.

Ouvrez **Projects → your project → Data → Import** (la page s'appelle **Bring in data**).

## Option A : laissez DonorDesk vous orienter vers le bon import

Si vous ne savez pas quel import convient à votre fichier :

1. Sous **Not sure which one? Show us the top of your file**, cliquez sur **Open a CSV or text file**, ou collez les premières lignes dans **Or paste the first few rows**.
2. DonorDesk lit uniquement les titres de colonnes de la première ligne et suggère l'import correspondant. Il ne devine jamais à partir de rien.
3. Cliquez sur la suggestion pour aller à cet écran.

## Option B : choisissez ce que vous importez

Sous **Or choose what you are bringing in**, cliquez sur la carte qui convient :

| Carte | Ce que c'est | Où elle vous mène |
|---|---|---|
| **Indicator values** | Les chiffres de chaque indicateur et période, depuis une feuille ou une copie du tableau du Data Center | L'onglet **Data** du projet (**Import / export** du Data Center) |
| **Indicator definitions** | Les indicateurs eux-mêmes : code, nom, valeur de référence, cible, unité | **Plan → Results framework → indicator import** |
| **Logframe structure** | Buts, effets, produits et activités sous forme d'arbre | **Plan → Results framework → import** |
| **Completed activities** | Le travail réalisé : date, lieu, participants, ce qui s'est passé | **Plan → Work plan → Completed activities → import** |
| **Planned activities (work plan)** | Le travail prévu avec dates de début et de fin et qui le dirige | **Plan → Work plan → Import a sheet** |
| **Evidence files** | Fichiers ou liens qui prouvent ce qui a été fait | **Evidence → Import** |
| **Records for a collection form** | Lignes remplies selon les questions propres à un formulaire | La page **Data → Forms** du projet |
| **Finance entries** | Dépenses et argent reçu | La section d'import de l'onglet **Finance** |
| **Places** | La liste de lieux de l'organisation, avec parents et repères | **Where we work → Manage places** |

## Ce que fait chaque import

1. **Choisissez un fichier, ou collez** les lignes. Chaque import propose un modèle à télécharger, avec les bons titres de colonnes.
2. DonorDesk **vérifie chaque ligne** et montre ce qu'il a compris.
3. **Toute ligne avec un problème bloque tout l'import** et nomme la ligne. Rien n'est enregistré. Pour les feuilles d'enregistrements, vous récupérez votre propre feuille avec seulement les lignes à corriger et une colonne **Problems**.
4. Corrigez les problèmes et vérifiez de nouveau.
5. Quand la vérification est propre, **confirmez**. Les valeurs arrivent en **brouillon** et passent encore par la révision.

Bon à savoir :
- Une **cellule vide n'efface jamais** une valeur déjà enregistrée.
- Répéter le même import ne crée pas de doublons : les lignes déjà présentes sont ignorées.
- Les valeurs vérifiées ne sont jamais écrasées.

## Guides pas à pas pour chaque import

- Valeurs d'indicateurs : [Comment utiliser le Data Center](/support/how-to/use-the-data-center) et [Comment importer depuis Google Sheets](/support/how-to/import-from-google-sheets)
- Indicateurs et cadre logique : [Comment construire un cadre logique](/support/how-to/build-logframe)
- Activités planifiées : [Comment importer votre plan](/support/how-to/import-your-plan)
- Activités terminées : [Comment enregistrer des activités](/support/how-to/log-activities)
- Preuves : [Comment téléverser des preuves](/support/how-to/upload-evidence)
- Finance : [Comment suivre l'argent dans l'onglet Finance](/support/how-to/use-the-finance-tab)
- Formulaires de collecte : [Comment collecter des réponses avec un formulaire](/support/how-to/collect-answers-with-a-form)
- Lieux : [Comment épingler un lieu sur la carte](/support/how-to/pin-a-place-on-the-map)
