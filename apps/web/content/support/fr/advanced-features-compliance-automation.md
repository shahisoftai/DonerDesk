# Automatisation de la conformité

DonorDesk tient la liste de conformité à jour automatiquement, pour que vous passiez du temps à corriger les problèmes plutôt qu'à les chercher.

## Ce qui est automatisé

- **Génération de la liste** – les éléments sont dérivés du modèle de bailleur (sections, tableaux et annexes requis), des moyens de vérification du cadre logique, des activités et des preuves.
- **Projection des lacunes de couverture** – si une section de rapport affirme quelque chose que rien dans vos données n'étaye, un élément de liste est créé. Régénérer est idempotent : les éléments existants et vos décisions sont conservés, et aucun doublon n'apparaît.
- **Contrôles du rapport** – l'éditeur recalcule la préparation chaque fois que les données changent : énoncés signalés, sections non approuvées, indicateurs non vérifiés, résumés périmés et fichiers confidentiels à confirmer.
- **Passe d'assurance** – chaque enregistrement revérifie les énoncés du rapport par rapport aux preuves et aux données d'indicateurs vérifiées. Nombres, dates, unités, périodes et entités sont comparés, et l'intégrité des preuves (empreinte) est contrôlée.
- **Barrière d'export** – approbation, soumission et export partagent une même barrière : un rapport ne peut pas sortir avec des problèmes bloquants non résolus, sauf si une personne ayant l'autorité requise accepte la limite et donne un motif.

- **Éléments de données qui se ferment seuls** – les éléments qui décrivent vos données (activités soumises, finances vérifiées, ventilations saisies, indicateurs vérifiés, calculs confirmés) se ferment quand les données les satisfont et ne sont pas soulevés quand elles les satisfont déjà.

## Ce qui reste aux personnes

- **Confirmations** : « Contenu généré par IA relu », « Traitement des données sensibles confirmé » et validations. Les données ne les ferment jamais, et une fois que vous en décidez une, une nouvelle analyse ne la soulève plus.

- Décider si un énoncé est acceptable.
- Vérifier les indicateurs et les preuves.
- Accepter un risque (les éléments de forte gravité demandent une autorité).
- Confirmer que des fichiers confidentiels peuvent être partagés (Admin ou Responsable des subventions).

## Conseils

- Utilisez **Rechercher les éléments manquants** dans le menu ⋯ de l'éditeur de rapport après avoir téléversé des preuves.
- Résolvez tôt les éléments bloquants ; ils conditionnent l'approbation et l'export.

Voir [Comment utiliser la liste de conformité](/support/how-to/use-compliance-checklist).
