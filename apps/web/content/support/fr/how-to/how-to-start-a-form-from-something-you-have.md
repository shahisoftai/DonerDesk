# Comment démarrer un formulaire à partir de ce que vous avez déjà

Vous avez rarement besoin de construire un formulaire question par question. Ouvrez **Projects → your project → Collect → Forms** et choisissez le point de départ qui convient.

## Un modèle prêt à l'emploi

Sous **Start from something that exists**, choisissez **Make a draft from this** sur un modèle, comme un dossier de cas, qui-fait-quoi-où, une alerte rapide, dégâts et besoins, un registre de clinique ou une évaluation d'établissement de santé. Vous obtenez un brouillon avec les questions remplies. **Open the draft**, changez ce qu'il faut, puis **Publish**. Les modèles sont marqués « not yet checked by a sector reviewer » : lisez chaque question avant de l'utiliser.

Un brouillon ne peut pas être publié tant qu'il n'indique pas l'indicateur qu'il alimente, sauf s'il s'agit d'une évaluation. On vous dira : « Say which indicator this form feeds before publishing it. »

## Un XLSForm de KoboToolbox, ODK ou SurveyCTO

Choisissez **Start from an XLSForm**, puis **Choose an XLSForm** et sélectionnez le fichier `.xlsx`. Vous voyez les questions, groupes, choix et règles simples qui ont été lus. Les lignes qui n'ont pas pu être lues sont listées avec leur numéro de ligne et la raison, par exemple un type de question inconnu, pour que vous puissiez les corriger. Rien n'est enregistré avant que vous ouvriez la proposition dans le concepteur et l'enregistriez.

## Votre propre outil papier

Choisissez **Make a form from your own tool** et fournissez un document Word ou Excel. Les questions trouvées sont montrées à côté des mots dont elles viennent, avec les lignes qui n'ont pas pu être lues. Il lit les titres, les options à cocher et les blancs. Il ne devine pas.

## Des enregistrements que vous avez déjà

- **Import many answers from a sheet** : téléchargez la feuille du formulaire, remplissez-la, puis **Check the sheet**. Une seule mauvaise ligne arrête tout l'import, et **Download the rows to fix** vous rend votre propre feuille avec une colonne Problems. Les réponses importées attendent comme enregistrements à réviser.
- **Bring in records from another system** : choisissez **Bring in records from another system**, saisissez l'**adresse web (https)** et choisissez comment il se connecte (**No sign-in**, **A key (bearer)** ou **A user name and password**). DonorDesk lit la liste, associe les colonnes aux questions par clé ou libellé et lance l'import ordinaire. L'adresse et les identifiants ne servent que pour cette requête et ne sont jamais stockés. Importer les mêmes enregistrements une seconde fois ne les stocke qu'une fois.

## Un tableau téléversé dans Data

Une colonne d'un tableau téléversé peut être associée aux entrées d'une de vos listes. Les noms sont comparés sans tenir compte de la casse, des accents et des espaces. Seule une correspondance unique compte ; un nom qui ne correspond à rien, ou à plusieurs entrées, reste tel que saisi et est compté comme avertissement. Voir [Comment tenir vos propres listes](/support/how-to/keep-your-own-lists).
