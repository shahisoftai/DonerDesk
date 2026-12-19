# Comment réaliser une évaluation d'établissement (ou n'importe quelle longue liste de contrôle)

Utilisez un **formulaire sur un établissement** lorsqu'une équipe visite des lieux et remplit un long outil : une évaluation d'établissement de santé, une liste de contrôle d'école ou d'abri, une visite de suivi. Chaque visite est un enregistrement. Le formulaire peut avoir des sections, des tableaux, des lignes qui se répètent (blocs, services, personnel), un score et des textes dans d'autres langues. Les évaluateurs peuvent le remplir sans connexion et le terminer sur plusieurs jours.

## Créer le formulaire

1. Ouvrez **Projects → your project → Data → Forms** et choisissez **New form**.
2. Partez de quelque chose d'existant, si vous le pouvez :
   - **Make a draft from this** utilise un formulaire prêt à l'emploi. L'évaluation d'établissement de santé est construite à partir de l'outil de la Khyber Pakhtunkhwa Health Foundation. Elle n'a **pas encore été vérifiée par un réviseur sectoriel**, et ses pondérations et tranches sont indicatives. Lisez-la et modifiez-la avant de l'utiliser.
   - **Make a form from your own tool** : choisissez un fichier Word ou Excel. DonorDesk lit ses titres, questions et tableaux et propose un formulaire, en montrant les lignes qu'il n'a pas pu lire. Rien n'est enregistré avant que vous ouvriez la proposition dans le concepteur et l'enregistriez.
3. Dans le concepteur, **Add a section**, **Add a table** (lignes contre colonnes, pour une grille à cocher ou un décompte par pièce) ou **Add a repeating group** (les mêmes questions pour chaque bloc, service ou personne). Une question peut être **not applicable**, peut proposer la réponse de la dernière visite, et peut s'afficher **only when** une réponse précédente le dit.
4. Sous **Assessment settings**, choisissez **A facility** pour « What one record is about ». Vous pouvez ajouter des règles entre réponses (lits fonctionnels non supérieurs aux lits autorisés) et un score.
5. **Save the draft**, relisez-le, puis **Publish**. Après publication, les questions ne peuvent plus changer ; fermez le formulaire et créez-en un nouveau si elles doivent changer.

Un lieu ne compte comme établissement qu'une fois marqué comme tel sur la page **Where we work** du projet.

## Donner des établissements aux évaluateurs

Ouvrez le formulaire et choisissez l'onglet **Facilities**. Cochez des établissements, choisissez l'évaluateur (un membre actif du projet qui peut soumettre des formulaires) et un jour d'échéance, puis **Give**. Ils sont prévenus dans l'application. Le tableau au-dessus montre où en est chaque district. Les onglets **Facilities**, **Assessments** et totaux sont pour les personnes qui gèrent ou révisent le formulaire ; un évaluateur ne voit que **Fill in**.

## Le remplir

Les évaluateurs ouvrent le formulaire depuis **Given to you** sur leur Home (ou **Work offline** sur un téléphone). Un évaluateur à qui des établissements sont donnés ne voit **que ceux-là**, pas chaque établissement, et un toucher sur l'un l'ouvre. Un responsable ou réviseur, et un formulaire que personne n'a affecté, choisit parmi tous les établissements. Quand tout ce qui est donné est fait, la page le dit. Choisissez **Start** :

- Un long formulaire montre une section à la fois. La ligne du haut dit où vous en êtes (par exemple « Step 2 of 10 ») avec une barre de progression et le nombre de sections terminées. Une ligne sous le titre explique que les questions marquées (optional) peuvent rester vides et que toutes les autres sont nécessaires avant l'envoi.
- Oui/Non et autres choix courts sont de grands boutons, un toucher chacun. Les choix plus longs restent une liste.
- Quitter une section montre ses problèmes, et la liste du contenu la marque « to fix » avec un décompte. Un problème ne vous empêche jamais d'avancer.
- **Send** n'apparaît que sur la dernière section, avec « Before you send » et un lien vers chaque section à corriger. Chaque titre de section a sa propre couleur pour vous repérer.
- Une question qui prend des photos en accepte plusieurs (jusqu'à 10) ; une signature affiche « Not saved yet » jusqu'à ce que vous choisissiez **Use this signature**.
- Les problèmes sont nommés en mots à côté de la question.
- Les faits qui changent rarement sont proposés depuis la dernière visite et marqués **From the last visit**. Vérifiez-les.
- Un **brouillon est enregistré pendant que vous remplissez** : sur le serveur lorsque vous êtes en ligne, sur le téléphone sinon. Revenez plus tard et **Continue**. Un brouillon que personne ne touche pendant 60 jours est supprimé.
- Signez du doigt sur la question **Signature**. Une photo de cachet peut être jointe à une question photo.
- Si un établissement ne peut pas être visité, choisissez **Not visited** et dites pourquoi.
- **Send** (ou **Save on this phone** hors ligne). L'enregistrement attend la révision.

## Réviser et assurer le suivi

L'onglet **Assessments** liste chaque visite avec son score et ce qui mérite un regard (une visite très rapide, un point GPS loin de l'établissement, deux visites dans un mois). Ouvrez-en une pour voir le score par section, les éléments les plus mal notés, la comparaison avec la visite précédente et les réponses. **Ask for a fix** crée une demande pour une personne, **Raise a problem** l'ajoute au projet. Téléchargez l'évaluation en PDF, Word ou Excel (une langue écrite de droite à gauche exige Word ou Excel).

## Bon à savoir

- Une réponse manquante n'est jamais comptée comme 0. Un score dit sur combien d'éléments il repose et n'affiche aucune tranche tant que pas assez ont été répondus.
- Les totaux peuvent alimenter des indicateurs : compter les évaluations, la part notée **Ready**, ou le score moyen, un enregistrement courant par établissement.
- L'ourdou est disponible dans toute l'application.
