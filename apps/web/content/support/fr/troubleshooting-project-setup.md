# Dépannage de la configuration du projet

## Où regarder

Ouvrez la page **Settings → Setup** du projet. Elle montre le statut (Not started, In progress, Ready, Action required), une liste de contrôle et une liste de **Blockers** avec des liens **Fix**.

## « New project » est bloqué

- Seuls les Admins peuvent créer des projets.
- Vous avez peut-être atteint la limite de projets actifs de votre plan. Archivez un projet terminé ou passez à un plan supérieur ([Plans et limites](/support/account-billing/plans-and-limits)).

## Le projet dit « Draft — activate to report »

Les nouveaux projets commencent en brouillon. Cliquez sur **Activate project** dans la bannière en haut du projet (vous avez besoin de l'autorisation de modifier le projet). Un projet en pause affiche **Resume project** et un projet archivé **Restore project**.

## Une demande de configuration échoue avec « Validation failed »

Le message nomme désormais le champ et ce qui est attendu, par exemple *acknowledged: Send {"acknowledged": true} to confirm the setup.* Corrigez le champ nommé et réessayez.

## « A project with the code … already exists in this workspace »

Les codes de projet sont uniques dans un espace de travail. L'assistant vous le dit dès que vous saisissez un code déjà pris sur **Project and team** (et de nouveau sur **Review and launch**, où **Start the project** attend qu'il soit changé). Si vous voyez encore le message au lancement, retournez à **Project and team**, changez le code du projet et relancez le projet. Rien n'est créé deux fois : le démarrage peut être répété sans risque.

## « Choose which result … measures »

L'assistant n'a pas placé un indicateur de la bibliothèque sous un résultat parce qu'aucun de vos résultats ne correspond à sa formulation (par exemple un indicateur d'éducation dans un projet d'eau). Ouvrez **Indicators** et choisissez un résultat dans la zone **Measures** de cet indicateur. Sur un projet existant, le même indicateur est ignoré avec « Choose where it goes » : choisissez un résultat lorsque vous l'ajoutez.

## « Use the starting answers » n'a rien rempli

Il ne remplit que ce qui est vide, il ne fait donc rien lorsque tout ce qu'il propose a déjà une réponse. Si un autre enregistrement était en cours au même moment, il réessaie tout seul. Le bouton attend que le brouillon soit prêt (par exemple pendant que des documents sont encore en cours de lecture).

## « The request timed out » lorsque je lis mes documents
Chaque fichier est stocké dans votre Google Drive l'un après l'autre avant que l'assistant le lise, plusieurs fichiers prennent donc plus de temps qu'un seul. L'assistant attend désormais jusqu'à environ 100 secondes. S'il dépasse encore le délai, choisissez moins de fichiers (trois tableurs se lisent bien ensemble), puis saisissez les lieux et le budget sur leurs propres diapositives. Assurez-vous que Google Drive est toujours connecté sous Settings ; une connexion expirée donne un autre message et vous demande de vous reconnecter.

## Mon plan de travail se répète chaque mois mais seul le premier mois a été créé
Mettez une colonne **Repeats** (Weekly ou Monthly) dans la feuille du plan de travail avant de la lire. La diapositive Work plan indique alors « Repeats every month until the project ends » sur ces lignes et le lancement planifie chaque mois jusqu'à la date de fin. Une répétition ne se définit pas encore à la main dans l'assistant ; si une ligne ne l'a pas, corrigez la feuille et relisez-la, ou ajoutez les mois suivants ensuite avec **Plan → Work plan → Import a sheet** (utilisez des dates du mois suivant et Repeats = Monthly ; les lignes qui existent déjà sont ignorées, jamais doublées). Les responsables nommés dans la feuille ne sont pas lus à partir d'un document : choisissez chaque responsable sur la diapositive.

## Setup dit « 44 reportable of 55 »
Un indicateur quantitatif a besoin d'une valeur de départ, d'une cible, d'une unité et d'une fréquence avant d'être considéré comme rapportable. La ligne dit maintenant ce qui manque, par exemple « 11 need a starting value. » Ouvrez les indicateurs et comblez le manque. Les taux que vous avez marqués « No starting value » dans l'assistant sont comptés comme sans valeur de départ jusqu'à ce que vous en donniez une.

## J'ai perdu mes réponses de l'assistant

La progression de l'assistant est enregistrée comme brouillon dans votre navigateur. Rouvrez **New project** sur le même appareil et le même navigateur.

## Le dossier d'espace de travail du projet est en attente ou a échoué

1. Assurez-vous que Google Drive est connecté (**Settings → Workspace setup**).
2. Sur la page **Settings → Setup** du projet, cliquez sur **Retry workspace**. Si des dossiers sont partiellement là, cliquez sur **Repair workspace**.
3. Si cela échoue encore, reconnectez Drive et réessayez, ou écrivez à support@donordesk.online.

## Setup reste « Action required »

La préparation est calculée à partir de données vivantes. Elle redevient telle si quelque chose d'obligatoire est retiré. Corrigez les blocages listés :

- **Donor template** – a besoin d'au moins une section obligatoire révisée ([téléversez et approuvez-en un](/support/how-to/upload-donor-template)).
- **Indicators** – au moins un, et chaque indicateur quantitatif a besoin d'une valeur de référence, d'une cible, d'une unité et d'une fréquence.
- **Reporting profile** – créez-le sur la page du profil.

L'affectation de l'équipe est recommandée mais ne bloque pas.

## Je ne peux pas modifier les dates ou le budget

Utilisez **Settings → Project settings** du projet (Admin ou Project Manager). Modifier des dates qui invalideraient des périodes de rapport existantes est refusé.

## Projets archivés ou terminés

Les projets terminés ne peuvent pas recevoir de nouvelles périodes ; les projets archivés sont en lecture seule. **Restore project** dans Settings pour les projets archivés.

## Problèmes avec le projet de démonstration

Le projet de démonstration ne peut pas être compté dans votre plan. Si la visite ne démarre pas ou ne reprend pas, actualisez, ou supprimez le projet de démonstration depuis sa bannière et recommencez.
