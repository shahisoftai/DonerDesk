# Importer des soumissions KoboToolbox ou SurveyCTO

Si votre équipe collecte déjà dans KoboToolbox ou SurveyCTO, DonorDesk peut importer ces soumissions dans un formulaire de collecte. Elles arrivent comme des enregistrements en attente de révision, vérifiés par les propres questions du formulaire.

## Connecter

1. Ouvrez le formulaire publié, allez dans **KoboToolbox / SurveyCTO**, et choisissez **Connect KoboToolbox or SurveyCTO**. (L'option n'est proposée que lorsque le serveur est configuré pour cela.)
2. Donnez un nom à la connexion, choisissez l'outil et saisissez l'adresse du serveur (elle doit commencer par https://).
3. Saisissez l'identifiant du formulaire : pour KoboToolbox, le code à la fin de l'adresse du formulaire ; pour SurveyCTO, l'identifiant du formulaire.
4. Saisissez la clé : pour KoboToolbox, votre jeton d'API depuis les paramètres de votre compte ; pour SurveyCTO, un nom d'utilisateur et un mot de passe écrits `user:password`. La clé est conservée chiffrée et n'est plus jamais affichée.
5. Pour chaque question, écrivez le nom du champ de l'enquête qui y répond. Laissez une question vide si rien n'y répond. Les questions marquées * doivent être renseignées.
6. Choisissez **Save the connection**.

## Vérifier, puis importer

- **Check the connection** lit les soumissions et indique combien sont nouvelles, sans rien enregistrer.
- **Bring in new submissions** enregistre les nouvelles comme enregistrements en attente de révision. Une soumission déjà importée n'est pas stockée deux fois.
- Une soumission que le formulaire refuse est listée sous **Not accepted**, avec la raison. Corrigez les noms de champs et importez de nouveau ; ces soumissions sont réessayées.

Les photos et fichiers ne sont pas importés. Un formulaire doit être publié avant que des soumissions puissent être importées.
