# Bonnes pratiques de sécurité

Des mesures pratiques pour garder votre espace de travail DonorDesk en sécurité.

## Comptes et mots de passe

- Utilisez un mot de passe long et unique pour DonorDesk (au moins 12 caractères, mêlant lettres, chiffres et symboles) et conservez-le dans un gestionnaire de mots de passe. Cinq mauvais mots de passe d'affilée suspendent la connexion pendant 15 minutes. Changez-le dans **Settings → Sign-in and two-step**.
- Ne partagez jamais un identifiant. Invitez chaque personne avec son propre rôle.
- Déconnectez-vous sur les ordinateurs partagés.
- Activez la connexion en deux étapes dans **Settings → Sign-in and two-step**. Elle demande un code d'une application d'authentification après votre mot de passe. Les partenaires externes ne peuvent pas encore l'utiliser ; protégez donc leurs comptes par des mots de passe robustes et retirez leur accès lorsque le travail se termine.
- Protégez le compte e-mail lié à votre connexion (il sert aux réinitialisations de mot de passe). Si vous utilisez la connexion Google, activez la validation en deux étapes sur votre compte Google.

## Donner l'accès minimal nécessaire

- Utilisez **Viewer** pour les membres du conseil, les bailleurs et les auditeurs ; **Field Officer** pour les personnes qui enregistrent seulement des activités et des preuves.
- Réservez le rôle **Admin** à un petit nombre de personnes de confiance (au moins deux, pour ne jamais être verrouillé dehors).
- Examinez régulièrement la page **Team** et changez les rôles lorsque des personnes changent de poste.
- N'affectez les personnes qu'aux projets sur lesquels elles travaillent.

## Manipuler avec soin les preuves sensibles

- Définissez correctement la **Confidentiality** lors du téléversement : Public, Internal, Sensitive ou Highly sensitive.
- Les listes de bénéficiaires, dossiers individuels, dossiers médicaux ou de protection doivent être **Sensitive** ou **Highly sensitive**. Ils sont tenus à l'écart des brouillons d'IA et exigent une approbation explicite avant l'export.
- Conservez les fichiers sensibles d'origine dans votre propre Google Drive avec un partage restreint.
- Ne collez pas de données personnelles dans le texte d'un rapport ni dans la zone Ask AI.

## Google Drive

- Utilisez un compte Google organisationnel dédié pour connecter Drive, pas un compte personnel.
- Examinez qui a accès à vos dossiers DonorDesk dans Drive.

## Rapports et exports

- Utilisez la **copie interne avec filigrane** pour la circulation interne et l'export de **soumission au bailleur** uniquement après approbation.
- Vérifiez les éléments de confidentialité du contrôle d'export avant d'envoyer quoi que ce soit à l'extérieur.
- Conservez les fichiers exportés en lieu sûr ; les téléchargements sont de votre responsabilité dès qu'ils quittent DonorDesk.

## Surveiller les problèmes

- Utilisez **Settings → Audit log** pour examiner des changements inattendus.
- Si vous pensez qu'un compte a été compromis, changez le mot de passe, prévenez votre Admin et écrivez à support@donordesk.online.
