# Comment téléverser un modèle de bailleur

Un **modèle de bailleur** dit à DonorDesk comment le bailleur veut que le rapport soit structuré. DonorDesk lit le document du bailleur, en extrait le plan du rapport et les instructions, et vous les fait réviser avant que quoi que ce soit soit écrit.

Qui peut gérer les modèles : Admin, Project Manager et Grants Officer.

## Étape 1 : ajouter le modèle

1. Ouvrez votre projet et allez à **Reports → Donor templates**, puis cliquez pour créer un nouveau modèle.
2. Choisissez **how do you want to add it** :
   - **Upload the template file** – Word (.docx), PDF, texte, Markdown, Excel ou CSV, jusqu'à 20 Mo. Word conserve le mieux les titres et tableaux. Les PDF numérisés ne peuvent pas être lus ; collez plutôt le texte.
   - **Paste the template text** – utile lorsque le bailleur a envoyé les instructions dans un e-mail ou un document numérisé. L'extraction travaille à partir de ce texte et vous pouvez le corriger d'abord.
   - **Build the sections myself** – partez de vide et ajoutez les sections à l'écran suivant.
3. Donnez un **nom** au modèle et définissez la **template language**.
4. Cliquez sur **Extract and review**. Le fichier d'origine est conservé avec le modèle.

## Étape 2 : attendre l'analyse

Un panneau animé montre la progression (« Reading the document's headings and structure… », « Working out the report's outline… », « Finding required tables, questions and word limits… »). Un modèle de bailleur complet prend généralement une à trois minutes. Vous pouvez laisser la page ouverte ; elle se met à jour toute seule.

Fonctionnement : DonorDesk lit d'abord tout le document pour construire la **table des matières** (jusqu'à quatre niveaux), rattache chaque titre au texte source, puis extrait les consignes de chaque section. Tout ce qu'il ne trouve pas dans la source est écarté plutôt qu'inventé. Si l'étape d'IA échoue, un extracteur fondé sur les titres est utilisé, et le résultat est signalé pour une révision attentive.

Si le statut devient **Extraction failed**, vous pouvez réessayer, coller le texte ou construire les sections vous-même.

## Étape 3 : réviser (obligatoire)

Le modèle est marqué **Needs review**. Vérifiez chaque partie :

- **Template sections** – le plan. Renommez, réordonnez, imbriquez ou supprimez des sections. Chaque section peut contenir les **instructions** du bailleur, des **mandatory questions**, **evidence needed**, **required tables**, **page limit** et vos propres **author instructions**. Désactivez **Include in report** pour les sections qui ne sont que des consignes.
- **Report requirements** – règles pour tout le rapport (langue, longueur, mise en forme, annexes et semblables).
- **Source panel** – comparez avec le texte d'origine.
- **AI brief preview** – montre ce qui sera dit à l'AI Reporter pour une section.

Puis cliquez sur **Approve template**. Le statut devient **Reviewed**.

## Étape 4 : l'utiliser

- Les nouvelles périodes de rapport utilisent automatiquement le bon modèle pour leur type : d'abord un modèle approuvé écrit pour exactement ce type, puis le **modèle par défaut** de votre projet (définissez-le ou effacez-le avec **Use this template as the project default**), puis la structure intégrée. Un modèle approuvé de *Final report* est donc utilisé pour le rapport final sans étape supplémentaire. Pour le changer plus tard, voir [Comment changer le modèle d'un rapport](/support/how-to/change-a-reports-template).
- Un brouillon complet exige un modèle **Reviewed**. Il est épinglé à la période de rapport, donc les modifications ultérieures ne changent pas les rapports déjà écrits.
- **Save to template library** vous permet de copier un modèle dans d'autres projets.

## De quel modèle part un rapport

Chaque type de rapport a son propre modèle par défaut. Sur une carte de modèle, **Make default for Monthly** (ou Final, Quarterly...) le définit pour ce type seulement, et l'étiquette **Used for** montre où le modèle s'applique. Téléverser ou approuver un modèle ne change jamais aucun défaut. Modifier les instructions d'un modèle conserve son approbation ; ajouter une section rouvre la révision.

## Versions

Chaque modification crée une nouvelle version. Ouvrez **Version history** pour voir et comparer les versions précédentes. Supprimer un modèle le supprime avec son historique, mais les périodes de rapport gardent la copie avec laquelle elles ont été générées.

## Sortie Word native du bailleur (facultatif)

Si le bailleur a donné un modèle Word qui doit être rempli, ouvrez la page de **mapping** du modèle, téléversez le .docx d'origine, affectez des zones du document à des sections, révisez chaque zone associée et approuvez. L'approbation du mapping peut être verrouillée à une période de rapport pour que les exports tentent le rendu natif du bailleur.

## Conseils

- Partez du fichier Word d'origine du bailleur quand vous en avez un.
- Vérifiez les sections obligatoires et les limites de mots : ils pilotent l'AI Reporter.
- Un modèle doit avoir au moins une **section obligatoire révisée** avant que le projet soit prêt pour le reporting.

Voir aussi [Comprendre les modèles de bailleur](/support/getting-started/donor-templates).
