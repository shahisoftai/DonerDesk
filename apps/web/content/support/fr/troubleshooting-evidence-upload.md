# Dépannage du téléversement de preuves

## Le bouton Upload manque

Le téléversement exige l'un de ces rôles : Admin, Project Manager, M&E Officer, Grants Officer, Field Officer ou Compliance Officer. Les Viewers ne peuvent pas téléverser.

## Un téléversement échoue

- Les fichiers jusqu'à **100 Mo** sont acceptés. Compressez ou découpez les fichiers plus gros, ou liez-les depuis Google Drive.
- Gardez l'onglet ouvert jusqu'à la fin de l'**Upload queue** ; téléversez moins de fichiers à la fois si votre connexion est lente.
- Assurez-vous d'avoir rempli les champs obligatoires (titre et type).
- Si vous utilisez le stockage géré par DonorDesk, vous avez peut-être atteint votre limite. Vérifiez **Settings → Plan and billing**, supprimez les fichiers inutiles, ou liez depuis Drive à la place.

## Problèmes de téléversement ou de lien Google Drive

- « Enter a valid Google Drive share link or file ID. » – collez le lien de partage du fichier (`https://drive.google.com/file/d/…/view`) ou son identifiant.
- Vérifiez que Drive est connecté (**Settings → Workspace setup**) et que le dossier de stockage du projet existe (page **Settings → Setup** du projet ; utilisez **Retry workspace** ou **Repair workspace**).
- Le compte Google que vous avez connecté doit pouvoir ouvrir le fichier.

## Le texte n'a pas été extrait / l'IA ne peut pas le citer

Les images numérisées et les photos n'ont pas de texte. Ajoutez un résumé dans le titre ou les notes de la preuve, ou téléversez une version à base de texte. Les brouillons de rapport par IA ne peuvent citer que des preuves liées dont le texte est lisible.

## Je ne peux pas lier une preuve à un indicateur ou une activité

Ouvrez le fichier et utilisez **Link this file to an activity or indicator** ou **Suggest links**. Vous avez besoin de l'autorisation de téléverser ou de modifier.

## Le fichier ne peut pas être vérifié

La vérification est faite par Admin, Project Manager, M&E Officer ou Compliance Officer. S'il indique *Needs correction*, lisez le motif du réviseur et téléversez de nouveau ou corrigez les métadonnées.

## Une preuve a disparu d'un rapport

- Les fichiers **Sensitive** et **Highly sensitive** sont retenus de la rédaction par IA.
- Un rapport mensuel ou trimestriel utilise les fichiers étiquetés à sa période ou à l'une de ses activités. Liez le fichier à une activité (ouvrez le fichier → **Link this file to an activity or indicator**) et il prend la période de l'activité. Les rapports finals, annuels et semestriels utilisent toutes les preuves vérifiées du projet.
- Vérifiez que le fichier est **Verified** : un fichier simplement étiqueté à une période ou une activité compte une fois vérifié.
- Vérifiez qu'il n'a pas été supprimé (voir le journal d'audit).

## Un rapport indique « 0 evidence files » alors que j'en ai téléversé beaucoup

Les anciens fichiers téléversés pour une activité mais sans période ont été corrigés automatiquement. Pour un nouveau fichier, ouvrez-le et liez-le à l'activité (ou choisissez une période). Rouvrez ensuite la page des données du rapport.

## Les étiquettes semblent fausses

Les suggestions d'étiquettes par IA ne sont que des suggestions. Ouvrez la révision des étiquettes et modifiez-les ou rejetez-les.

## « Saved on this device » ou enregistrements en attente d'envoi
Une nouvelle activité terminée sans connexion est gardée sur votre appareil et envoyée lorsque vous êtes de nouveau en ligne. Une barre en bas montre combien attendent, avec **Send now**. Si l'un indique qu'il **needs your attention**, il montre la raison ; corrigez la cause et cliquez sur **Try again**, ou **Discard**. Les enregistrements sont gardés par personne et par navigateur, et effacer les données du site du navigateur avant leur envoi les supprime. Voir [Comment travailler hors ligne et prendre des photos](/support/how-to/work-offline-and-take-photos).

## Le bouton de la caméra ou du microphone ne fait rien
Autorisez la caméra ou le microphone pour DonorDesk dans les réglages de site du navigateur. Le bouton du microphone nécessite Chrome, Edge ou Safari ; il n'est pas affiché dans les navigateurs sans reconnaissance vocale.
