# Sécurité des données

Comment DonorDesk protège les données de votre organisation. La page publique [Security & trust](/security) contient le résumé actuel.

## Isolation des locataires

Chaque organisation est un **tenant** distinct. Chaque ligne de données du tenant porte l'identifiant de votre organisation, et **la base de données elle-même applique la sécurité au niveau des lignes** : une session limitée à une organisation ne peut ni lire ni modifier les lignes d'une autre, même si le code de l'application avait un défaut. Le rôle de base de données de l'application n'a aucun contournement.

## Contrôle d'accès

- Les **rôles** contrôlent ce que chaque personne peut voir et faire (voir [Rôles et permissions des utilisateurs](/support/getting-started/user-roles-and-permissions)).
- Les **affectations de projet** limitent les projets sur lesquels un membre travaille.
- Les sessions utilisent des cookies sécurisés httpOnly que les scripts de la page ne peuvent pas lire.
- Les mots de passe sont stockés hachés, jamais en clair.
- Connexion par e-mail et mot de passe ou avec Google. DonorDesk ne propose actuellement pas d'authentification à deux facteurs.

## Chiffrement

Les données sont chiffrées en transit (TLS). Les données au repos sont chiffrées là où l'infrastructure de stockage le permet.

## Vos fichiers

- **Google Drive (axé sur le lien) :** les preuves restent dans votre propre Drive. DonorDesk garde des références et des accès, pas une copie du fichier.
- **Stockage DonorDesk (facultatif) :** stockage d'objets géré pour les organisations qui le choisissent.

## Preuves confidentielles

Les fichiers marqués **Sensitive** ou **Highly sensitive** :
- sont retirés de la rédaction par IA ;
- déclenchent un blocage d'export si un rapport les cite, jusqu'à ce qu'un Admin ou un Grants Officer confirme ;
- sont signalés dans la liste de contrôle de conformité.

## L'IA et vos données

Les fournisseurs d'IA ne reçoivent que ce qui est nécessaire pour rédiger la section que vous demandez, et sont tenus de ne le traiter que dans ce but. Les brouillons sont vérifiés par rapport à vos données vérifiées, et les prompts et versions de modèles sont enregistrés. Vous pouvez désactiver entièrement l'IA dans **Settings**, et les espaces Growth/Enterprise peuvent utiliser leur propre fournisseur d'IA. AI Writing Style n'apprend que la formulation, jamais les faits ni les nombres.

## Piste d'audit

Les actions sont consignées dans un journal d'audit (Admin, Project Manager et Compliance Officer peuvent le consulter). Les enregistrements ne peuvent pas être modifiés.

## Résidence des données

Choisissez un paramètre de résidence des données lors de l'inscription ou dans **Settings** (par défaut de la plateforme, UE, États-Unis, Afrique, Asie). Il restreint où les données de votre organisation peuvent être écrites. La résidence des données personnalisée fait partie du plan Enterprise ; contactez-nous si vous avez une exigence précise.

## Sous-traitants ultérieurs

Creem (paiements), Google Drive (stockage facultatif), Cloudflare R2 (stockage géré facultatif) et les fournisseurs d'IA configurés pour votre espace de travail. Aucun sous-traitant ultérieur n'est utilisé pour votre contenu à moins que votre configuration ne le sélectionne. Une liste complète est disponible auprès de legal@donordesk.online.

## Signaler une préoccupation

Écrivez à privacy@donordesk.online. Pour demander un Data Processing Agreement (Growth/Enterprise), écrivez à la même adresse ou utilisez le [formulaire de contact commercial](/contact-sales).
