# Dépannage de la création et de la modification des rapports

## Je ne peux pas créer de période de rapport

La création d'une période est bloquée tant que le projet n'est pas **Ready**. Ouvrez la page **Settings → Setup** du projet et levez chaque blocage :

| Blocage | Solution |
|---|---|
| Espace de travail en attente ou en échec | Attendez la création du dossier, ou utilisez **Retry workspace** / **Repair workspace**. Vérifiez que Google Drive est connecté. |
| Profil de reporting manquant | Créez-le sur **Settings → Setup → Reporting profile**. |
| Le modèle n'a aucune section obligatoire révisée | Ouvrez le modèle, révisez les sections et **Approve template**. |
| Aucun indicateur rapportable / configuration d'indicateur incomplète | Ajoutez un indicateur et définissez valeur de référence, cible, unité et fréquence sur chaque indicateur quantitatif. |

Autres raisons : le projet est **Completed** ou **Archived**, les dates chevauchent une période existante, ou les dates sortent de celles du projet. Le panneau **What you can create** de la page New reporting period vous dit, pour chaque type de rapport, s'il est disponible et sinon pourquoi. Cas typiques : un rapport **Final** clôt déjà votre cycle (utilisez un rapport **Custom** pour un rapport ponctuel), ou un rapport Final a été demandé sur des périodes qui existent déjà (créez-le pour la période de clôture, ou utilisez le [rapport de clôture](/support/how-to/create-the-closing-report) guidé).

## L'éditeur de rapport semble vide

Vous n'avez pas encore généré de brouillon. Utilisez **Generate report** sur la carte de lancement. Si vous ne voyez pas le bouton, votre rôle ne l'autorise peut-être pas (un rédacteur de rapport ou un responsable de programme doit le générer).

## Mes modifications ne sont pas enregistrées

- Regardez la barre du haut : elle affiche « All changes saved » une fois terminé.
- Si on vous dit qu'une version plus récente existe, quelqu'un d'autre a enregistré. Rechargez pour voir ses modifications, puis refaites les vôtres.
- Seuls les brouillons peuvent être modifiés. Les rapports approuvés ou soumis sont verrouillés ; **Request changes** ou rouvrez selon le besoin.

## « Waiting for review » et pas de bouton d'approbation

Seuls les Admins et Project Managers peuvent approuver. Demandez à l'un d'eux.

## Le bouton principal dit « Review n flagged statements »

Ouvrez l'onglet **Statements** et décidez pour chacune : utiliser la valeur de la preuve, modifier, garder avec une note, ou laisser de côté.

## « Finish n remaining checks »

Ouvrez **Report checks**. Éléments typiques : vérifier les données d'indicateurs, résoudre les éléments de la liste de contrôle, réécrire ou revérifier des sections après un changement des données, confirmer les fichiers confidentiels.

## Les sections sont dans le désordre ou manquantes

Utilisez **Reorder** et **+ Add** dans le plan. Les sections suivent le modèle du bailleur ; les sections de simple orientation sont exclues volontairement.

## L'IA a écrit quelque chose d'étrange

Voir [Dépannage de la génération de rapport par IA](/support/troubleshooting/ai-report-generation).

## L'export est bloqué

Voir [Dépannage des problèmes d'export](/support/troubleshooting/export-issues).
