# Comment suivre les dépendances, le budget, les personnes atteintes et la charge de travail

Ces outils sont facultatifs. Un projet qui ne les utilise pas fonctionne exactement comme avant.

## Vient après (dépendances)

Ouvrez une activité planifiée et choisissez **Comes after**, puis sélectionnez l'activité qui doit se terminer d'abord. Chaque activité peut attendre une ou plusieurs autres.

- Déplacer l'activité précédente **plus tard** déplace celles qui l'attendent, du plus petit nombre de jours nécessaire. La déplacer **plus tôt** ne ramène pas les autres en avant.
- Une activité déjà terminée ou annulée n'est pas déplacée. DonorDesk vous dit qu'elle est bloquée, pour que vous décidiez quoi faire.
- Une activité ne peut pas s'attendre elle-même, ni via un lien en double, ni en boucle. Les liens ne peuvent pas traverser les projets.
- Les activités encore en attente affichent « Waiting for … » dans la liste et sur la chronologie.

## Budget

Sur une activité planifiée, ajoutez des **lignes budgétaires** : un code, une catégorie de coût, un bailleur, un montant et une devise. Saisissez ensuite des **dépenses** sur une ligne, avec la date et un fichier de preuve facultatif.

- Une ligne sans montant affiche **No budget set**, pas zéro.
- Quand les dépenses dépassent le montant d'une ligne, la ligne est signalée en dépassement. Rien n'est bloqué.
- Les totaux du projet apparaissent sur la carte budget du projet et dans l'export tableur.

## Personnes atteintes

Sur la page **People reached** du projet (**Overview → More → People reached**), vous pouvez enregistrer des personnes par **code de cas**, avec sexe, tranche d'âge, lieu et date d'entrée. DonorDesk ne stocke ni noms, ni numéros de téléphone, ni numéros d'identité. Vous devez cocher que le consentement a été recueilli avant d'enregistrer.

- Un code de cas déjà utilisé dans le projet est refusé.
- Un doublon probable (même sexe, tranche d'âge et lieu, et un code similaire) est signalé pour que vous décidiez. Rien n'est fusionné à votre place.
- Vous pouvez importer un export **Kobo ou ODK** en fichier CSV. Enregistrez la correspondance des colonnes pour le projet afin que l'import suivant ne demande aucune configuration. Chaque ligne est d'abord vérifiée : si une ligne est erronée ou si un code est en conflit, tout le fichier est refusé et la ligne est nommée.

## Charge de travail

Sous **Settings → Team** du projet, vous voyez combien d'activités planifiées ouvertes chaque personne dirige, par semaine, par rapport à une limite que vous définissez. Une surcharge est indiquée par des mots. C'est un avertissement, pas un blocage. L'effort est compté en activités (vous pouvez donner à une activité un poids de 1 à 5) ; les heures ne sont pas enregistrées.

## Rappels automatiques

**Settings → Team** liste aussi deux règles de rappel, chacune activée ou non pour le projet : une activité planifiée qui démarre bientôt sans responsable (au Project Manager), et une activité terminée qui attend encore ses fichiers (à son responsable). Chaque règle montre ce qu'elle a envoyé et quand.
