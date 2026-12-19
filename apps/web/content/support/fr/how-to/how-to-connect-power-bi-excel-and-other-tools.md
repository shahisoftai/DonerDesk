# Comment connecter Power BI, Excel et d'autres outils

Cette page s'adresse aux **administrateurs** et aux analystes avec qui ils travaillent. DonorDesk peut être lu par d'autres outils via des **clés d'API**. Une clé ne fait que lire : elle ne peut jamais rien modifier.

## Créer une clé

Allez à **Settings**, puis **API keys and webhooks**. Nommez la clé d'après ce qui l'utilisera, choisissez ce qu'elle peut lire, choisissez les projets (ou tous) et choisissez quand elle expire. Vous pouvez aussi choisir de **la désactiver si elle n'est pas utilisée pendant** 30, 90 ou 180 jours ; par défaut, jamais. La clé n'est affichée qu'une fois : copiez-la alors.

Ce qu'une clé peut lire est une liste de choix : les projets, les valeurs d'indicateurs par période, les résultats par lieu, les listes de l'organisation et les **Accepted records of collection forms (figures, choices and dates only)**.

## Power BI et Excel (OData)

1. Choisissez d'obtenir des données depuis un **flux OData** et utilisez l'adresse `https://donordesk.online/api/v1/odata`.
2. Lorsqu'on vous demande comment vous connecter, choisissez **Basic**. Saisissez n'importe quel nom d'utilisateur et collez la clé comme mot de passe.
3. Choisissez les tables voulues. Ce sont : Projects, Indicators, IndicatorValues, Lists, ListEntries, ListAnswers, Forms et FormAnswers. Une table exige le choix correspondant sur la clé.

Un chiffre manquant est vide, jamais 0. FormAnswers a une ligne pour chaque colonne répondue de chaque enregistrement, donc une question à laquelle personne n'a répondu n'a pas de ligne. Le flux prend en charge `$top`, `$skip`, `$count` et `$select`, et le filtrage par `ProjectId` ; toute autre option est refusée par son nom afin qu'un outil ne croie jamais qu'un filtre a été appliqué alors qu'il ne l'a pas été.

## Tableau

Utilisez le connecteur **OData** de Tableau avec la même adresse et la connexion Basic.

## QGIS et ArcGIS

Les résultats par lieu d'un indicateur peuvent être lus en GeoJSON depuis `/api/v1/projects/<project id>/place-results` avec `format=geojson`, l'identifiant de l'indicateur comme `indicatorId` et la clé comme clé bearer (la clé a besoin du choix **Results by place**). Le GeoJSON s'ouvre dans les deux outils. Les lieux sans position sont omis, pas placés au hasard ; une lacune est vide, jamais 0.

## Power Automate et Zapier

Utilisez les **webhooks** sur la même page : choisissez les événements, donnez une adresse https et DonorDesk l'appelle. Un message ne contient que des identifiants et un statut, jamais de texte ; le destinataire lit les détails avec une clé. Chaque message est signé, et une adresse qui échoue sans cesse est désactivée avec la raison.

## Ce qu'une clé ne voit jamais

Pour les formulaires, une clé ne voit que ce qu'un lien de partage peut voir : chiffres, choix, dates et périodes. Le texte libre, les positions, les fichiers, les signatures, les personnes, les numéros de série et tout formulaire qui limite qui voit quels enregistrements ou questions ne sont pas servis. Un formulaire d'un projet extérieur aux projets de la clé n'existe pas pour elle. Les clés limitées à des projets nommés ne peuvent pas lire les listes.
