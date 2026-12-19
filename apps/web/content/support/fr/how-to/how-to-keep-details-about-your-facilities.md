# Comment conserver des détails sur vos établissements

Un **établissement** est un lieu où les gens vont chercher un service : une clinique, une école, un point d'eau, un site de distribution. Outre son emplacement, la plupart des organisations veulent connaître quelques éléments sur chacun : combien de lits, s'il a un laboratoire, quand il a ouvert, s'il fonctionne. Le **registre des établissements** garde ces détails au même endroit, sous forme de nombres, de réponses oui/non, de dates et de choix, pas de texte libre, afin qu'on puisse les filtrer, les compléter et les télécharger.

Vous devez pouvoir modifier des projets pour remplir les détails, et avoir le rôle **Admin** pour choisir quels détails sont conservés.

## 1. Choisir ce qu'il faut conserver (administrateur)

1. Ouvrez **Home → Where we work → Manage places** et faites défiler jusqu'à **Facility details to keep**.
2. Cliquez sur **Add a detail**. Donnez-lui un **Name** et choisissez son **Kind** : **Text**, **Number**, **Yes / No**, **One of a list** ou **Date**.
3. Un détail **One of a list** a besoin de ses **Choices, separated by commas** (au moins deux, par exemple *Functional, Partly functional, Not functional*). Un **Number** peut avoir une **Unit (optional)**.
4. Sous **Applies to**, laissez **Every facility** coché, ou cochez seulement les types d'établissements concernés (les types viennent de **Facility types**, juste au-dessus sur la même page). Par exemple *Has a laboratory* peut s'appliquer aux hôpitaux seulement.
5. Ou choisissez **Add a starting list…** pour ajouter un ensemble prêt pour un secteur (santé, nutrition, éducation, WASH, protection ou sécurité alimentaire), puis modifiez-le.
6. Cliquez sur **Save**. Une liste qui ne peut pas fonctionner est refusée par une phrase (par exemple une liste de choix à une seule option).

## 2. Dire de quel type est chaque établissement et remplir ses détails

1. Ouvrez la page de l'établissement : cliquez sur son nom dans **Where we work → Facilities**, ou ouvrez le lieu depuis **Where we work**.
2. Sous **Facility details**, choisissez son **Kind of facility**. Seuls les détails qui s'appliquent à ce type apparaissent.
3. Remplissez-les. Une case vide signifie *not set*, jamais zéro. Cliquez sur **Save details**.

Les nombres s'écrivent sans séparateur de milliers : saisissez *1250*, pas *1,250* (DonorDesk ne peut pas savoir si cela signifie mille deux cent cinquante ou 1,25, il vous demande donc de l'écrire clairement). Les dates s'écrivent année-mois-jour, par exemple *2026-03-01*.

## 3. Voir tous les établissements d'un coup

**Home → Where we work → Facilities** liste chaque établissement avec son type, une colonne par détail et le degré de complétude de sa fiche (par exemple *3/5* : trois des cinq détails qui s'appliquent ont une réponse).

- **Kind of facility** n'affiche qu'un type ; **Search by name or code** restreint la liste ; **Only facilities with missing details** montre ce qui reste à remplir.
- Un tiret signifie que le détail ne s'applique pas à ce type d'établissement. *Not set* signifie qu'il s'applique et que personne n'a encore répondu.

## 4. Remplir plusieurs à la fois depuis un tableur

1. Sur la page **Facilities**, choisissez **Download as a spreadsheet**. Elle a des colonnes **Code**, **Name**, **Where** et **Type**, puis une colonne par détail.
2. Remplissez les colonnes de détails. Associez une ligne par son **Code** ; si vous laissez le code vide, le **Name** est utilisé lorsqu'un seul établissement le porte.
3. Sous **Send back a filled-in sheet**, choisissez le fichier, puis **Check the sheet**. Vous voyez combien d'établissements changeront, ou les lignes à corriger. **Save the sheet** n'apparaît que lorsque tout va bien.

Si une ligne a un problème (un code inconnu, un nom que deux établissements partagent, un nombre qui n'en est pas un, un choix qui n'est pas dans la liste), **rien n'est enregistré** et chaque problème nomme sa ligne. Une cellule vide n'efface jamais une réponse ; pour en effacer une, videz la case sur la page de l'établissement. Une colonne qui n'est pas l'un de vos détails est listée et écartée.

## Bon à savoir

- Ces détails sont destinés à être lus et téléchargés par vous et vos partenaires. Ils ne sont pas ajoutés d'eux-mêmes aux rapports.
- Si vous changez le type d'un établissement, les réponses qui ne s'appliquent pas au nouveau type cessent d'être affichées, et sont supprimées lors du prochain enregistrement de ses détails.
- Chaque changement est consigné dans le journal d'audit.
- Pour placer un établissement sur la carte et définir son type en même temps, voir [Comment épingler un lieu sur la carte](/support/how-to/pin-a-place-on-the-map). Pour ajouter de nombreux lieux d'un coup, voir [Comment configurer votre liste de lieux](/support/how-to/set-up-your-places-list).
