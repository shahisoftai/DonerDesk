# Comment emporter vos données avec vous

Si vous voulez une copie de tout ce que votre organisation a saisi dans DonorDesk, un Admin peut la télécharger à tout moment depuis **Settings → General → Take your data with you**.

Il y a deux téléchargements :

- **Download records** : tout sauf les fichiers de preuves eux-mêmes.
- **Download records and evidence files** : tout, y compris les fichiers de preuves stockés dans DonorDesk. Celui-ci est plus volumineux et prend plus de temps à préparer.

Les fichiers stockés dans Google Drive restent dans Google Drive. Le téléchargement les liste pour que vous puissiez les retrouver.

## Ce que contient le ZIP

- Un fichier par type d'enregistrement (par exemple projets, valeurs d'indicateurs, activités, rapports, piste d'audit). Chaque ligne d'un fichier est un enregistrement, dans un format qu'un tableur ou un script peut lire.
- Les fichiers de preuves, dans des dossiers nommés d'après leur enregistrement.
- Un fichier appelé `manifest.json` qui indique combien d'enregistrements contient chaque fichier, quels fichiers de preuves ont été inclus, et ceux qui ont été ignorés avec le motif.

## Ce qui n'est jamais inclus

Les mots de passe, leurs empreintes et les liens d'invitation ne figurent jamais dans le téléchargement. Les enregistrements internes utilisés uniquement par le système sont exclus, et le manifeste les nomme.

## Si un téléchargement ne démarre pas

Un seul téléchargement à la fois peut être préparé pour votre organisation. Si vous voyez *"An export is already being prepared,"* attendez quelques minutes et réessayez.
