# Comment ajouter des champs, utiliser les rappels automatiques et modifier plusieurs activités à la fois

Trois outils aident un responsable de projet à tenir un plan à jour sans le ressaisir. Ils sont facultatifs. Un projet qui ne les utilise pas fonctionne comme avant.

## Ajouter vos propres champs aux activités planifiées

Un projet peut ajouter jusqu'à 20 champs à lui aux activités planifiées, par exemple « District » ou « Distribution round ».

1. Ouvrez une activité planifiée et développez **Add a field to this project**.
2. Donnez un nom au champ (jusqu'à 80 caractères) et choisissez son type :
   - **Text** : jusqu'à 500 caractères.
   - **Number**.
   - **Date**.
   - **Choice** : une liste d'au plus 30 options.
3. Enregistrez. Le champ apparaît alors sur chaque activité planifiée du projet.

- Seul un responsable de projet peut ajouter un champ. DonorDesk refuse un nom déjà utilisé dans le projet.
- Un champ laissé vide reste vide. Il n'est jamais affiché comme zéro.

## Rappels automatiques

Sous **Settings → Team** dans le projet, la carte **Automatic reminders** liste deux règles. Chacune a une phrase, un interrupteur et les nombres qu'on peut régler.

| Règle | Ce qu'elle fait | Par défaut | Vous pouvez changer |
|---|---|---|---|
| Prévenir le responsable de projet lorsqu'une activité démarre bientôt sans responsable | Envoie un avis au responsable de projet lorsqu'une activité planifiée démarre dans le nombre de jours défini et que personne ne la dirige | Activée, 3 jours avant | 1 à 14 jours |
| Prévenir le responsable lorsqu'une activité terminée a encore besoin de fichiers | Envoie un avis au responsable tant que des fichiers marqués comme encore nécessaires manquent, pendant le nombre de jours défini après la fin de l'activité | Activée, 14 jours après | 1 à 60 jours |

Désactivez une règle avec son interrupteur. Rien n'est envoyé pour une règle désactivée.

## Modifier plusieurs activités à la fois

1. Ouvrez **Plan → Work plan** et passez à la vue **List**.
2. Cochez les activités à modifier.
3. Choisissez ce qu'il faut changer : déplacer les dates, définir le responsable, définir le début, ou annuler.
4. Vérifiez l'aperçu. Il montre chaque activité qui changera avant tout enregistrement.
5. Confirmez.

- Les activités terminées et annulées ne sont pas déplacées.
- Pour voir ou modifier une activité, sélectionnez sa ligne. Les détails s'ouvrent dans un panneau à droite, au-dessus de la liste, pour que vous ne quittiez pas la liste.

## Vérifications nécessaires avant publication

- Le formulaire de champ personnalisé, y compris le message pour un nom en double.
- Qu'un avis arrive pour chaque règle de rappel automatique sur un projet de test (et s'il arrive par e-mail en plus de l'application).
- L'aperçu du changement en masse et l'annulation après un changement en masse (le serveur prend en charge l'annulation ; vérifiez où elle apparaît à l'écran).
- Ne publiez pas « undo » ni le canal exact de livraison des rappels avant de les avoir vus.
