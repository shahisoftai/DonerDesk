# Comment tenir vos propres listes (écoles, établissements, puits) et les utiliser dans les formulaires

Une liste est quelque chose que vous tenez une fois, comme des écoles, des établissements de santé ou des puits. N'importe quel formulaire peut alors **y choisir**, de sorte que les gens sélectionnent un nom au lieu de le saisir, et tout ce qui pointe vers une entrée continue de fonctionner si le nom change.

## Créer une liste

1. Ouvrez **Lists** dans le menu latéral et choisissez **Make a list** (ou partez d'un tableur, d'un ensemble prêt à l'emploi ou de vos propres mots).
2. Donnez-lui un nom, puis rédigez ses questions. Chaque question a un **Kind of answer**. Cochez **Must be answered** là où c'est nécessaire, et choisissez quelle question **Names the entry**.
3. Cochez **No two … with the same answer** sur une question qui doit être unique. Cela est vérifié partout où une entrée peut arriver : le formulaire, un tableur, un lien partagé et l'application de terrain.
4. Choisissez **Make the list**, puis **Add a …** pour ajouter des entrées, ou importez-les depuis un tableur. Une mauvaise ligne arrête toute la feuille et est nommée.

## Choisir dans une liste dans un formulaire

Dans le concepteur de formulaire, ajoutez une question de type **Choose from a list** (ou **Choose several from a list**) et choisissez la liste. Les gens saisissent quelques lettres et choisissent. Vous pouvez restreindre les choix par une réponse précédente (par exemple, seulement les établissements du district déjà choisi). Pour copier une réponse depuis l'entrée choisie (son district, par exemple), voir *Comment rendre un formulaire plus intelligent*.

## Garder propre et sûr

- **Retirer, jamais supprimer.** Une entrée retirée s'affiche toujours partout où elle a été utilisée ; la restauration est refusée si une entrée active a pris entre-temps ses réponses uniques.
- **Historique.** Chaque changement est conservé question par question ; une version plus ancienne peut être remise comme nouvelle version.
- **Qui voit quoi.** Sans règle, tous ceux qui peuvent utiliser les listes voient chaque entrée. Ajoutez des règles comme « Field officers may see the entries they added themselves ». Les Field Officers et partenaires externes ne voient une liste que lorsqu'une règle les nomme.
- **Périodes closes et révision.** Une liste peut verrouiller des entrées par date, et peut exiger qu'un réviseur approuve les entrées avant qu'elles comptent.
- **When … then ….** Une règle peut prévenir quelqu'un, remplir une réponse ou ajouter une entrée à une autre liste lorsqu'une entrée change ou qu'une date arrive.
- **Les liens d'ajout partagés** permettent à des personnes sans compte d'ajouter des entrées ; ils ne sont pas disponibles pour les listes qui contiennent des données personnelles.
- **Lecture depuis d'autres outils.** Les listes sont disponibles pour les clés d'API avec la portée lists, pour Power BI et Excel via le flux OData, et pour les assistants d'IA via MCP ; les mêmes règles d'accès s'appliquent.

## Copier les enregistrements d'un formulaire dans une liste

Sur la page d'un formulaire, choisissez **See what would be copied**. DonorDesk liste ce qui serait ajouté à une liste, et quelles questions sont laissées de côté (photos, signatures et questions de lieu contiennent des identifiants qui n'ont de sens qu'à l'intérieur du formulaire). Rien ne change avant votre confirmation, et copier de nouveau n'ajoute rien deux fois. Le formulaire reste la source de vérité.

## Les établissements comme liste

Un administrateur peut copier les établissements de votre liste de lieux dans une liste pour que les formulaires puissent les choisir. La liste de lieux reste la source de vérité pour les cartes et les résultats par lieu ; la liste est une copie dans laquelle les formulaires peuvent choisir.

## Décrire ce que vous suivez

Sur **Lists**, **Describe what you track** lit quelques phrases et propose des listes et des questions, chacune à côté des mots dont elle vient. Rien n'est créé avant que vous appuyiez sur **Make these lists**. Cela exige qu'Ask DonorDesk soit activé pour votre organisation.
