# Comment importer votre plan

Si votre plan est déjà dans un tableur, vous pouvez l'importer plutôt que de le saisir. Ouvrez **Plan → Work plan** et sélectionnez **Import a sheet**.

## L'importer

Vous pouvez téléverser un fichier Excel ou CSV, coller les lignes ou les dicter. Vous pouvez modifier le texte avant de créer quoi que ce soit.

## Les colonnes

La première ligne nomme les colonnes. **Title** et **Start** sont obligatoires.

| Colonne | Quoi mettre |
|---|---|
| Logframe Code | Le code du produit ou de l'activité dans votre cadre logique (facultatif) |
| Title | Ce qui est planifié |
| Start | Une date comme 2026-03-10 |
| End | Une date ; laissez vide pour une activité d'un jour |
| Lead email | L'e-mail d'un membre actif de ce projet |
| Location | Où |
| Sessions | Un nombre entier égal ou supérieur à 1 |
| Repeats | No, Weekly ou Monthly (les répétitions vont jusqu'à la fin du projet) |

La même colonne Repeats fonctionne lorsque vous lisez une feuille de plan de travail dans l'assistant de projet : la diapositive Work plan affiche « Repeats every month until the project ends » et le lancement planifie chaque mois.

## Si une ligne pose problème

Rien n'est importé. Le message nomme chaque ligne à corriger (« Row 3: end is before the start »), pour que vous puissiez corriger le texte et réessayer. Une ligne déjà planifiée aux mêmes dates est ignorée, donc importer deux fois le même fichier ne crée pas de doublons.

## Copier un plan d'un autre projet

Lorsque vous copiez la configuration d'un autre projet dans un projet vide, vous pouvez cocher **Also copy the planned activities**. Les dates suivent le début du nouveau projet ; les responsables et l'avancement ne sont pas copiés.
