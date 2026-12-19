# Parcours d'un projet : du premier clic au rapport de clôture

Voici toute la vie d'un projet financé par un bailleur dans DonorDesk, dans l'ordre où vous la faites. Chaque étape dit quoi faire, qui le fait, quoi vérifier avant de continuer et où trouver l'article détaillé. Il a été écrit à partir d'un déroulement complet de six mois (un projet de santé avec rapports mensuels et un rapport de clôture) ; il liste donc aussi les endroits où l'on se bloque d'ordinaire.

**Combien de temps cela prend.** Configurer un projet prend environ une demi-journée si vous avez le modèle du bailleur, un cadre logique et une liste d'indicateurs prêts. Ensuite, un mois de reporting est une routine de quelques heures réparties sur le mois. Le rapport de clôture ajoute quelques étapes à la fin.

| Étape | Quand | Qui | Détail |
|---|---|---|---|
| 1. Préparer votre espace de travail | Une fois | Admin | [Configurer une nouvelle organisation](/support/how-to/set-up-new-organisation), [Inviter des membres d'équipe](/support/how-to/invite-team-members) |
| 2. Créer le projet | Une fois par projet | Admin | [Créer un projet](/support/how-to/create-a-project) |
| 3. Construire le cadre logique et les indicateurs | Une fois, puis ajuster | Admin, Project Manager, M&E Officer | [Construire un cadre logique](/support/how-to/build-logframe) |
| 4. Ajouter les modèles de bailleur | Une fois par type de rapport | Admin, Project Manager, Grants Officer | [Téléverser un modèle de bailleur](/support/how-to/upload-donor-template) |
| 5. Terminer la configuration et activer | Une fois | Admin, Project Manager | [Créer un projet](/support/how-to/create-a-project) |
| 6. Créer le calendrier de reporting | Une fois | Project Manager | [Créer une période de rapport](/support/how-to/create-a-reporting-period) |
| 7. Consigner activités et preuves | Tout le mois | Field Officer, M&E Officer | [Consigner des activités](/support/how-to/log-activities), [Téléverser des preuves](/support/how-to/upload-evidence) |
| 8. Réviser activités et preuves | Chaque semaine | Project Manager, M&E Officer | [Réviser et accepter des activités](/support/how-to/review-and-accept-activities) |
| 9. Saisir et vérifier les chiffres du mois | Fin de mois | M&E Officer | [Mettre à jour les valeurs des indicateurs](/support/how-to/update-indicator-values) |
| 10. Raconter l'histoire | Fin de mois | Project Manager | [Raconter l'histoire](/support/how-to/tell-the-story-and-add-inputs) |
| 11. Générer, réviser, approuver, exporter | Fin de mois | Project Manager | [Générer un brouillon IA](/support/how-to/generate-ai-report-draft), [Éditeur de rapport](/support/how-to/use-the-report-editor), [Réviser et approuver](/support/how-to/review-and-approve-reports), [Exporter](/support/how-to/export-reports) |
| 12. Clore le projet | À la fin | Project Manager, M&E Officer | [Créer le rapport de clôture](/support/how-to/create-the-closing-report), [Archiver un projet](/support/how-to/archive-a-project) |

Pour la partie mensuelle répétée sur une seule page, voir [Comment mener un mois de reporting](/support/how-to/run-a-reporting-month).

---

## Étape 1 : préparer votre espace de travail (une fois)

1. Créez votre compte et votre organisation. Voir [Créer un compte](/support/how-to/create-an-account) et [Configurer une nouvelle organisation](/support/how-to/set-up-new-organisation).
2. Vérifiez le **profil de l'organisation** et le **profil de reporting par défaut** (ton, langue, règles) sous **Settings → Workspace setup**. Voir [Modifier le profil de l'organisation](/support/how-to/change-organisation-profile).
3. Décidez où stocker les preuves : votre propre Google Drive (recommandé) ou le stockage de DonorDesk. Voir [Connecter Google Drive](/support/how-to/connect-google-drive) et [Stockage et gestion des fichiers](/support/getting-started/storage-file-management).
4. Invitez votre équipe et donnez un rôle à chaque personne. Aucun e-mail n'est envoyé : copiez le lien d'invitation et partagez-le vous-même. Voir [Inviter des membres d'équipe](/support/how-to/invite-team-members) et [Rôles et permissions](/support/getting-started/user-roles-and-permissions).

**À vérifier avant de continuer :** chaque personne qui fera la routine mensuelle a accepté son invitation. Prévoyez au moins deux personnes si vous validez les rapports : l'auteur et l'approbateur sont mieux séparés (voir l'étape 11).

## Étape 2 : créer le projet

1. Cliquez sur **New project** (sur **Projects**, ou **+ Record → New project**). L'**assistant de projet** s'ouvre : dix courtes diapositives (**Start**, **Project and team**, **Results framework**, **Indicators**, **Places**, **Work plan**, **Data entry**, **Reporting**, **Budget and finance**, **Review and launch**). Répondez à ce que vous savez maintenant ; vos réponses sont enregistrées comme brouillon, et **rien n'est créé tant que vous n'appuyez pas sur Start the project** sur la dernière diapositive.
2. Sur **Start**, choisissez le bailleur, le pays et le secteur principal, et (facultatif) laissez-le lire votre proposition, votre cadre logique ou votre budget. Sur **Reporting**, choisissez la **fréquence de reporting** que le bailleur exige réellement (mensuelle, trimestrielle, etc.) : elle décide des périodes que DonorDesk proposera ensuite.
3. Cochez **Only what is still needed** pour que **Next** saute les diapositives déjà complètes. L'assistant crée le projet comme un projet **Active** avec ses résultats, indicateurs, lieux et plan ; les étapes 3 et 5 ci-dessous consistent donc surtout à vérifier et terminer ce qu'il a fait.

Détail : [Créer un projet](/support/how-to/create-a-project), [Comprendre les projets](/support/getting-started/understanding-projects).

**Erreur fréquente :** une date de début ou de fin erronée. Vous pouvez modifier les deux sous **Settings → Project settings** du projet, mais faites-le avant de créer les périodes.

## Étape 3 : construire le cadre logique et les indicateurs

Faites d'abord la structure, puis les indicateurs, car un indicateur appartient à un élément du cadre logique.

1. **Cadre logique.** Ouvrez **Plan → Results framework**. Importez un fichier CSV ou Excel (le plus rapide) ou ajoutez les éléments à la main : But → Effets → Produits → Activités. Gardez des codes courts et stables (par exemple `O1`, `1.1`, `A1.1`).
2. **Indicateurs.** Importez-les aussi. Ajoutez la colonne facultative **Logframe Code** pour que plusieurs indicateurs puissent se placer sous un même produit.
3. Pour chaque indicateur, définissez le **type**, la **valeur de départ**, la **cible**, l'**unité** et la **fréquence**. Dans l'assistant de projet, **Use suggested settings for all** remplit le type, le sens de l'amélioration et le responsable pour chaque carte qui a encore une lacune (il ne change jamais un choix que vous avez fait). Un indicateur trimestriel n'est attendu que les mois où il est dû.
4. Cochez **Record a breakdown** pour les indicateurs qui comptent des personnes (sexe, âge, handicap). C'est coché pour vous quand l'unité compte des personnes.
5. Ouvrez les indicateurs en pourcentage et **confirmez le calcul** (pour un taux d'enquête, « Reported directly (latest value) »). Les comptes qui s'additionnent utilisent « Sum of period values ». Utilisez **Confirm all** pour confirmer d'un coup les calculs suggérés.
6. Lisez la ligne **Indicator saved under …** après chaque enregistrement : elle indique où il est allé.

Détail : [Construire un cadre logique](/support/how-to/build-logframe), [Comprendre les cadres logiques](/support/getting-started/understanding-logframes), [Indicateurs et cibles](/support/getting-started/indicators-and-targets). Les erreurs se corrigent : [Corriger, déplacer ou supprimer un indicateur](/support/how-to/fix-or-remove-an-indicator).

**À vérifier avant de continuer :** chaque indicateur affiche **Calculation confirmed**, et les cibles correspondent au plan de performance du bailleur.

## Étape 4 : ajouter les modèles de bailleur

1. Sur **Reports → Donor templates**, téléversez le fichier Word du bailleur pour chaque type de rapport que vous soumettrez (par exemple un rapport **Monthly** et un rapport **Final**). Utilisez le bon **Report type** lors du téléversement.
2. Attendez une à trois minutes pour l'analyse, puis **révisez** chaque section : formulation, imbrication, tableaux requis et limites de mots. Marquez les sections comme révisées et **Approve template**.
3. Les modèles approuvés sont choisis automatiquement : d'abord un modèle écrit exactement pour ce type de rapport, puis celui par défaut du projet, puis la structure intégrée.

Détail : [Téléverser un modèle de bailleur](/support/how-to/upload-donor-template), [Comprendre les modèles de bailleur](/support/getting-started/donor-templates), [Changer le modèle d'un rapport](/support/how-to/change-a-reports-template).

**Erreur fréquente :** laisser un modèle en **Needs review**. Les rapports ne peuvent être générés qu'à partir d'un modèle approuvé.

## Étape 5 : terminer la configuration et activer

1. Ouvrez la page **Settings → Setup** du projet. Chaque ligne doit être verte : modèle de bailleur, cadre logique et indicateurs, profil de reporting.
2. Ouvrez le **Reporting profile** (sur la même page **Settings → Setup**) et définissez le ton, le public, les règles de mise en forme et les exigences particulières (par exemple « ventiler par sexe »). Choisissez comment les chiffres financiers sont saisis si le bailleur veut un résumé financier.
3. Sous **Settings → Team**, attribuez à chaque personne un **rôle de projet**. Une personne a un seul rôle sur un projet.
4. Cliquez sur **Mark setup complete**, puis **Activate project**.

Détail : [Créer un projet](/support/how-to/create-a-project), [Gérer les rôles et permissions de l'équipe](/support/how-to/manage-team-roles-permissions).

## Étape 6 : créer le calendrier de reporting

1. Sur l'onglet **Reports** du projet, utilisez **Create all periods**. Cela crée d'un clic toutes les périodes régulières du projet, chacune avec son échéance de bailleur.
2. **Le dernier bloc du projet est laissé de côté volontairement** : il appartient au rapport de clôture (étape 12).
3. Si une période est erronée, vous pouvez l'annuler ou la convertir avant qu'un rapport soit approuvé. Voir [Créer une période de rapport](/support/how-to/create-a-reporting-period).

Détail : [Comprendre les périodes de rapport](/support/getting-started/understanding-reporting-periods).

## Étape 7 : consigner activités et preuves (tout le mois)

1. Un agent de terrain consigne chaque activité au fur et à mesure : titre, date, lieu, qui y a assisté (total, femmes, hommes), ce qui a été accompli, difficultés et prochaines étapes. Choisissez l'**activité planifiée** qu'elle réalise.
2. Déposez les fichiers de preuve sur le même formulaire. Ils s'attachent automatiquement à l'activité et à sa période.
3. Pour la preuve d'une **valeur d'indicateur** précise (un registre, une feuille de pointage), téléversez via **Upload evidence** et choisissez l'activité et l'indicateur dans **Use as proof for**. Donnez au fichier le bon type et le bon niveau de confidentialité.
4. Marquez correctement les fichiers **sensitive** ou **highly sensitive**. Ils sont tenus à l'écart de la rédaction par l'IA et des exports, sauf si vous les incluez.

Détail : [Consigner des activités](/support/how-to/log-activities), [Téléverser des preuves](/support/how-to/upload-evidence), [Comprendre les preuves](/support/getting-started/understanding-evidence).

**Conseil :** écrivez du concret (chiffres, lieux, ce qui a changé). Le rapport ne peut être plus précis que ces enregistrements.

## Étape 8 : réviser activités et preuves (chaque semaine)

1. Un réviseur ouvre **Plan → Work plan → Completed activities** et utilise **Select all waiting → Accept**, ou **Request revision** avec une note pour un enregistrement à corriger. Un doublon est **withdrawn**.
2. Ouvrez les preuves et **vérifiez** chaque fichier (ou cochez des fichiers dans la liste des preuves : une barre en bas affiche **n files selected → Verify**). Seules les preuves vérifiées appuient des chiffres dans un rapport.

Détail : [Réviser et accepter des activités](/support/how-to/review-and-accept-activities), [Vérification des preuves](/support/getting-started/evidence-verification), [Utiliser les actions groupées](/support/how-to/use-bulk-actions).

## Étape 9 : saisir et vérifier les chiffres du mois

1. Ouvrez la période (onglet **Reports**) et cliquez sur **Review data** (ou **Enter data**) à côté de **Indicator values**, ou cliquez sur **Inputs** dans la barre d'étapes en haut. Saisissez la valeur de chaque indicateur pour **cette période** (et le chiffre cumulé si votre bailleur le veut) dans le **Sheet**, ou utilisez la vue **Form**.
2. Pour les indicateurs ventilés, cliquez sur **Breakdown** et saisissez les femmes et les hommes (ou les catégories requises). Ils doivent s'additionner au total.
3. Laissez un indicateur vide un mois où il n'a pas été mesuré (par exemple une enquête trimestrielle). Il s'affiche comme **not measured**, jamais comme zéro.
4. Cliquez sur **Save all**, puis **Submit for review**. Si vous pouvez vérifier, cliquez sur **Verify all**. Les lignes impossibles à vérifier sont listées avec la raison ; une valeur qui exige un fichier a un bouton **Attach the files** qui téléverse, vérifie et termine en une étape.

Détail : [Mettre à jour les valeurs des indicateurs](/support/how-to/update-indicator-values), [Utiliser le Data Center](/support/how-to/use-the-data-center) (tous les mois dans une feuille, import Excel et graphiques), [Importer depuis Google Sheets](/support/how-to/import-from-google-sheets), [Dépannage des données d'indicateurs](/support/troubleshooting/indicator-data).

## Étape 10 : raconter l'histoire

1. Cliquez sur **Story** dans la barre d'étapes (ou **Answer the story questions**) et répondez aux cinq questions : ce qui a bien marché, les difficultés, pourquoi les cibles ont été dépassées ou non atteintes, ce qui a changé, et une leçon ou une histoire. Soyez concret, et donnez les raisons des écarts.
2. Si le modèle du bailleur a des **sections de conformité** (environnement, marquage et visibilité, genre, coordination, sauvegarde), une zone apparaît pour chacune. **Ce que vous y écrivez est ce que dit le rapport**, indiquez donc ce qui a réellement été fait. Utilisez **Same as last month** ou une **déclaration permanente** pour les textes récurrents.
3. Vérifiez la carte de lancement : chiffres vérifiés, histoire écrite, preuves liées.

Détail : [Raconter l'histoire et ajouter des éléments](/support/how-to/tell-the-story-and-add-inputs), [Fondamentaux de la rédaction de rapports](/support/report-writing-skills/report-writing-fundamentals).

## Étape 11 : générer, réviser, approuver et exporter

1. Cliquez sur **Write the draft** (la troisième étape) ou **Generate report**. Un rapport mensuel prend environ une minute. Si une section est marquée **Written without AI**, elle montre la raison et un bouton **Try again**. Voir [Générer un brouillon IA](/support/how-to/generate-ai-report-draft) et [Dépannage de la génération de rapports IA](/support/troubleshooting/ai-report-generation).
2. Lisez les énoncés signalés. Pour chacun : utilisez la valeur vérifiée, modifiez la formulation, **keep with a note** (dites pourquoi) ou retirez-le. Utilisez **Approve all clean sections** quand plus rien n'est signalé.
3. Ouvrez **Report checks**. Réglez ce qui bloque la soumission. Les éléments qui dépendent de vos données se ferment quand la liste de contrôle se rafraîchit ; lancez **⋯ → Scan for missing items** si l'un reste ouvert. Les attestations (par exemple la validation) exigent une personne. Voir [Utiliser la liste de contrôle de conformité](/support/how-to/use-compliance-checklist).
4. **Submit for review**, puis **Approve report** (une autre personne que l'auteur lorsque votre projet exige un second approbateur). Voir [Réviser et approuver les rapports](/support/how-to/review-and-approve-reports).
5. **Export report** et choisissez **Final copy for the donor** (scellée, sans filigrane) ou **Internal copy** (filigranée, pour votre équipe). Téléchargez le Word, le PDF, le tableur d'indicateurs et la liste de contrôle des preuves dont vous avez besoin. Voir [Exporter des rapports](/support/how-to/export-reports).

Détail : [Éditeur de rapport](/support/how-to/use-the-report-editor), [Préparation du rapport](/support/getting-started/report-readiness), [Statuts des rapports](/support/getting-started/report-statuses).

**Puis répétez les étapes 7 à 11 pour chaque mois.** Corrigez un chiffre erroné en modifiant la valeur et en la vérifiant de nouveau ; le rapport vous dit quelles sections revérifier.

## Étape 12 : clore le projet

1. Quand le dernier rapport régulier est approuvé, ouvrez **Reports → Closing report**. La page liste sept étapes : calculs confirmés, rapports précédents approuvés, chiffres de tout le projet complets, finances, activités acceptées, modèle de bailleur et validations.
2. Cliquez sur **Start the closing report**. Il couvre le dernier bloc du projet et utilise la valeur **sur la durée du projet** de chaque indicateur et **toutes** les preuves vérifiées du projet.
3. Saisissez et **vérifiez les chiffres financiers finaux** (lignes budgétaires, dépensé, solde). Ajoutez le journal des documents d'achat ou de clôture exigés par le bailleur.
4. Générez, révisez, approuvez et exportez exactement comme à l'étape 11. Résolvez la liste de contrôle de clôture (validation, traitement des données sensibles, documents d'achat, règle de soumission au bailleur).
5. Marquez le projet **Completed**, et **archivez-le** quand vous n'en avez plus besoin dans les listes actives.

Détail : [Créer le rapport de clôture](/support/how-to/create-the-closing-report), [Archiver un projet](/support/how-to/archive-a-project), [Se préparer à une visite de bailleur](/support/how-to/prepare-for-donor-visit).

---

## Si quelque chose semble anormal

| Symptôme | Où regarder |
|---|---|
| Une période ou un type de rapport est erroné | [Créer une période de rapport](/support/how-to/create-a-reporting-period) |
| Une section indique « Written without AI » | [Dépannage de la génération de rapports IA](/support/troubleshooting/ai-report-generation) |
| Un blocage ne se lève pas | [Utiliser la liste de contrôle de conformité](/support/how-to/use-compliance-checklist), [Dépannage de la génération de rapports](/support/troubleshooting/report-generation) |
| Un export est bloqué ou marqué interne | [Exporter des rapports](/support/how-to/export-reports), [Dépannage des exports](/support/troubleshooting/export-issues) |
| Un indicateur a le mauvais parent, type ou cible | [Corriger, déplacer ou supprimer un indicateur](/support/how-to/fix-or-remove-an-indicator) |
| Un téléversement échoue | [Dépannage du téléversement de preuves](/support/troubleshooting/evidence-upload) |
| Vous ne pouvez pas faire ce que votre collègue peut faire | [Rôles et permissions](/support/getting-started/user-roles-and-permissions) |

## Essayer d'abord en toute sécurité

Le projet de démonstration de l'Academy est un projet d'exemple complet qui ne compte pas dans vos limites. Voir [Visite de l'Academy](/support/how-to/use-the-academy-tour).
