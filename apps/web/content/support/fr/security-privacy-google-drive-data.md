# Comment vos données sont stockées avec Google Drive

DonorDesk fonctionne mieux lorsque vous connectez le Google Drive de votre organisation. Cette page explique exactement ce qui reste dans votre Drive et ce que DonorDesk conserve.

## Ce qui reste dans votre Google Drive

- Les fichiers de preuves que vous téléversez via DonorDesk ou liez depuis Drive.
- L'arborescence de dossiers de projet que DonorDesk crée pour vous (modèles, cadre logique, preuves, finance, rapports soumis).
- Les fichiers que vous exportez dans votre Drive.

Ces fichiers sont stockés par Google dans le cadre de **votre propre accord avec Google**. Vous contrôlez avec qui ils sont partagés et combien de temps ils sont conservés. Google est votre prestataire de services, pas un sous-traitant ultérieur de DonorDesk pour ces fichiers.

## Ce que DonorDesk conserve sur ses propres serveurs

DonorDesk est hébergé dans un centre de données Contabo. Même avec Drive connecté, DonorDesk conserve :

- Des références à vos fichiers Drive (identifiant de fichier, nom, lien).
- Le texte extrait des fichiers, utilisé pour la recherche et la rédaction par IA.
- Les brouillons de rapports, valeurs d'indicateurs, enregistrements d'activités, commentaires et le journal d'audit.
- Les détails de compte et de facturation.

Lorsque vous utilisez la rédaction par IA, des extraits de ce texte sont envoyés au fournisseur d'IA configuré pour votre espace de travail. Voir [Sous-traitants ultérieurs](/subprocessors).

## Les accès que demande DonorDesk

| Permission | Pourquoi |
|---|---|
| Accès aux fichiers que DonorDesk crée ou que vous ouvrez avec lui (`drive.file`) | Créer des dossiers et enregistrer ou lire les preuves que vous choisissez |
| Lecture des noms de fichiers et dossiers (`drive.metadata.readonly`) | Lister et lier les fichiers que vous choisissez |
| Lecture des feuilles de calcul (`spreadsheets.readonly`) | Importer des données de Google Sheets que vous choisissez |
| Connexion avec Google (`openid`) | Seulement si vous utilisez la connexion Google |

DonorDesk ne demande pas l'accès à l'ensemble de votre Drive ni à votre messagerie.

## Vos responsabilités

- Vous êtes responsable de la sécurité de votre Drive, des paramètres de partage, de la conservation et du coût.
- Si vous supprimez un fichier dans Drive, DonorDesk ne peut plus le lire, mais son enregistrement, le texte extrait et les entrées d'audit demeurent jusqu'à ce que vous les supprimiez dans DonorDesk.
- Si vous déconnectez Drive, les fonctions qui lisent vos fichiers cessent de fonctionner.

## Déconnexion

Retirez DonorDesk à tout moment dans votre compte Google sous **Security → Third-party access**. Demandez à un Admin de supprimer les enregistrements de preuves dans DonorDesk, ou contactez privacy@donordesk.online pour supprimer votre espace de travail.

Voir aussi : [Comment connecter Google Drive](/support/how-to/connect-google-drive), [Traitement des données](/support/security-privacy/data-handling), [Avenant de traitement des données](/dpa).
