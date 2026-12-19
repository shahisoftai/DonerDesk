# Comment exporter des rapports

Les exports produisent les fichiers que vous envoyez au bailleur. Ils viennent du rapport approuvé et passent par la même barrière de qualité que l'approbation.

## Où exporter

- Depuis l'éditeur de rapport, cliquez sur le bouton principal **Export report** (une fois le rapport approuvé), ou
- ouvrez l'**Export Center** de la période (menu ⋯ → Export center) pour voir tous les exports et l'historique. Il s'ouvre sur un **Preflight summary** listant chaque avertissement (chacun avec un lien **Fix this →**), puis les fichiers que vous pouvez sélectionner.

Pour partager un **brouillon** avant l'approbation, utilisez **⋯ → Download draft** : une copie Word ou PDF, avec filigrane pour la révision interne. Ce n'est jamais une soumission au bailleur.

## Types d'export

| Type | Format | Notes |
|---|---|---|
| Report | Word (DOCX) et PDF | Suit la structure et la mise en forme du modèle du bailleur. Comprend graphiques, tableaux et chiffres, y compris les graphiques ajoutés depuis le Data Center. La sortie Word à partir du modèle du bailleur (remplie à partir du .docx du bailleur) ne trace pas de graphiques. |
| Indicator table | Excel | Tous les indicateurs avec leurs valeurs pour la période. Pour les rapports **finaux, annuels et semestriels**, elle montre aussi **This period**, **Life of project to date** et **% of target**, de sorte que le fichier correspond au tableau du rapport. Une valeur jamais enregistrée est laissée vide, pas affichée comme 0. Un taux (pourcentage, ratio ou unité %) affiche **—** dans % of target, comme dans le tableau du rapport. |
| Evidence checklist | Excel/document | Chaque élément de la liste de contrôle et son statut. Une copie pour le bailleur ne liste que titre, gravité et statut ; les notes de résolution de votre équipe n'apparaissent que dans les copies internes. |
| Evidence pack | ZIP | Rapport, tableau d'indicateurs, liste de contrôle et les fichiers de preuves sélectionnés eux-mêmes (dossier `05_Evidence`) dans une structure numérotée. Les fichiers gardés uniquement dans votre propre Google Drive, ou trop volumineux (150 Mo au total), sont listés dans le README comme non inclus. Pour les rapports finaux, annuels et semestriels, il propose **toutes les preuves du projet** ; pour les autres, les fichiers de la période et de ses activités. Les cases de l'assistant commencent avec les fichiers que le rapport cite, cochez donc les autres que vous voulez dans le ZIP. Les fichiers sensibles sont exclus sauf si vous les incluez. |

Si le bailleur a fourni un modèle Word, le rapport peut être rendu dedans (rendu natif du bailleur) ; sinon une mise en page standard de DonorDesk est utilisée.

## Quelle copie obtenez-vous ?

Une fois le rapport **Approved** sans problème ouvert, la première étape de l'assistant demande **Copy** : **Final copy for the donor** (par défaut ; elle scelle cette version et ne porte pas de marque de révision interne) ou **Internal copy** (avec filigrane, jamais pour le bailleur). Un rapport avec des problèmes ouverts ne peut être téléchargé que comme copie interne avec filigrane. Si le scellement échoue, l'assistant montre la raison ; corrigez-la ou choisissez la copie interne.

## Deux types d'export

- **Internal copy** – avec filigrane, pour la révision et la circulation au sein de votre équipe.
- **Donor submission** – liée à un instantané scellé du rapport approuvé. Disponible seulement lorsque la barrière est franchie.

## L'assistant d'export et la barrière

L'assistant est un **écran unique** : type d'export, copie, fichiers de preuves et avertissements se lisent ensemble, avec **Create export** en bas. Les fichiers de preuves apparaissent sur une ligne (*Evidence files: 12 files included, 3.6 MB. Change*) ; cliquez dessus pour ouvrir la liste, cocher ou décocher des fichiers, ou inclure les sensibles.

1. Cliquez sur **Export report**. L'assistant lance un contrôle **preflight**.
   L'assistant montre **Checked at hh:mm** avec un lien **Re-check**. Les contrôles sont lus à partir du rapport tel qu'il est maintenant ; si vous avez corrigé quelque chose dans un autre onglet, cliquez sur **Re-check**.
2. Si quelque chose bloque l'export, vous voyez **Export is blocked** avec une liste dépliable. Éléments typiques :
   - Affirmations matérielles non étayées
   - Contradictions numériques
   - Vérifications périmées
   - Empreintes de preuves non concordantes
   - Violations de confidentialité (sources confidentielles/très sensibles)
   - Exigences du bailleur non satisfaites
   - Lacunes de couverture des affirmations
3. Chaque élément renvoie à l'endroit où le corriger. Vous pouvez aussi en résoudre certains sur place : **Exclude claim**, ou **Accept with limitation** avec un motif. Les sources confidentielles exigent une dérogation d'un Admin ou d'un Grants Officer.
4. Choisissez le type d'export et confirmez. Une notification vous dit quand il est prêt (**Export**).

Les affirmations que vous avez **laissées de côté** sont omises des fichiers.

## Ce que dit le nom du fichier

Un fichier Word ou PDF se termine par **-final** lorsqu'il s'agit de la copie scellée pour le bailleur et par **-internal** lorsqu'il porte le filigrane de révision interne (par exemple `…-v3-internal.docx`). Un rapport approuvé exporté pour révision n'est jamais appelé brouillon.

## Si la copie pour le bailleur ne peut pas être scellée

Le message liste les raisons en mots, par exemple « The donor copy cannot be sealed yet: 2 statements still need a decision. » Les exigences que fixe le bailleur sont calculées automatiquement au scellement, vous n'avez donc plus besoin de le faire d'abord. Corrigez les éléments listés, puis réessayez.

## Cibles dans un rapport approuvé

Le tableau d'indicateurs d'un rapport approuvé (ou exporté, ou soumis) montre les valeurs de référence et les cibles du cadre telles qu'elles étaient **à l'approbation du rapport**. Si une cible est modifiée plus tard, un nouvel export de ce rapport montre toujours l'ancienne, de sorte que le fichier correspond toujours à ce qui a été approuvé. Pour exporter avec les nouvelles cibles, rouvrez le rapport et approuvez-le de nouveau. Vous pouvez aussi télécharger le cadre lui-même en fichier Word ou PDF depuis la page Logframe (**Results framework** ou **Logframe**, puis **Download Word** ou **Download PDF**).

## Télécharger et historique

Chaque export est conservé avec son type, qui l'a lancé, quand, la version du rapport et les fichiers inclus. Retrouvez-le dans l'Export Center et téléchargez-le de nouveau à tout moment.

## Conseils

- Vérifiez d'abord les données d'indicateurs et les preuves ; cela supprime la plupart des blocages.
- Si le rendu à partir du modèle du bailleur échoue, vérifiez que le modèle est **Reviewed** (voir [Comment téléverser un modèle de bailleur](/support/how-to/upload-donor-template)).
- Voir [Dépannage des problèmes d'export](/support/troubleshooting/export-issues).
