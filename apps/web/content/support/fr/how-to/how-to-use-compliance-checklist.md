# Comment utiliser la liste de contrôle de conformité

La liste de contrôle de conformité liste ce qui manque ou est faible avant qu'un rapport puisse partir : preuves manquantes, indicateurs non vérifiés, affirmations non étayées, annexes manquantes, etc. Ouvrez-la depuis **Reports → Compliance** dans le menu de gauche (tous les projets) ou la page **Reports → Compliance** du projet.

Rôles qui peuvent gérer les éléments de la liste : Admin, Project Manager, M&E Officer, Grants Officer et Compliance Officer.

## Lire la page

- **Reporting period** – choisissez la période sur laquelle vous travaillez.
- **Report readiness** et sa **Readiness explanation** – ce qui fait baisser le score.
- Éléments de **Checklist** avec gravité (Low, Medium, High, Critical), statut et liens vers l'activité, l'indicateur ou la preuve concernés.
- **Indicators** – état de vérification des indicateurs pour la période.
- **Resolved items** – ce qui est déjà fait.

## Deux types d'éléments

| Type | Exemples | Qui le ferme |
|---|---|---|
| **Data items** | « No activity updates submitted », « Beneficiary data disaggregated », « Financial figures entered », valeurs d'indicateurs en attente de vérification, calculs d'indicateurs à confirmer, manque de preuves | **Ils se ferment quand la liste est actualisée** et que vos données les satisfont. Après avoir fini de saisir les données (surtout sur un rapport final), utilisez **⋯ → Scan for missing items** : des éléments comme « No activity updates submitted » ou « Financial figures entered » peuvent rester ouverts jusque-là, et l'analyse les ferme avec la note « Closed automatically ». |
| **Confirmations** | « AI-generated content reviewed », « Sensitive data handling confirmed », validations, dossiers d'achats, exigences du bailleur | **Seulement une personne.** Les données ne les cochent jamais pour vous. |

Sur un rapport correct, vous ne résolvez donc que les confirmations. Une confirmation que vous avez décidée reste décidée : une nouvelle analyse ne la ramène pas. Elle ne reviendrait que comme un élément *différent* si quelque chose de nouveau demande votre attention.

## D'où viennent les éléments

DonorDesk construit la liste à partir des exigences de votre modèle de bailleur, des moyens de vérification de votre cadre logique, des activités et des preuves téléversées. Il la revérifie à mesure que les données changent (une analyse manuelle est le moyen sûr), et la régénérer ne crée pas de doublons et n'écrase pas les décisions déjà enregistrées. Dans l'éditeur de rapport, **⋯ → Scan for missing items** l'actualise à la demande.

## Statuts

| Statut | Signification |
|---|---|
| Open | Demande de l'attention. |
| In progress | Quelqu'un y travaille (une note est facultative). |
| Resolved | Corrigé, avec une **note obligatoire** décrivant comment. |
| Accepted risk | Vous continuez en connaissance de cause. Les éléments de forte gravité demandent de confirmer que vous en avez l'autorité. |
| Not applicable | Ne s'applique pas à ce rapport. |

## Éléments qui se ferment d'eux-mêmes

Un élément qui décrit l'état de vos données (une activité existe, la finance est vérifiée, une ventilation est enregistrée, chaque valeur d'indicateur est vérifiée) se ferme automatiquement à la prochaine ouverture de la liste ou de la préparation du rapport, avec la note « Closed automatically: … ». Vous n'avez jamais à appuyer sur **Scan for missing items** pour cela ; l'analyse reste utile pour trouver de nouvelles lacunes. Les éléments qui demandent une personne (validation, traitement de données sensibles, contenu d'IA révisé) ne sont jamais fermés par les données.

## Résoudre un élément

1. Ouvrez l'élément et utilisez **Start work**, **Resolve**, **Accept risk** ou **Not applicable**.
2. Écrivez la note (obligatoire) et cliquez sur **Confirm**. C'est **une seule étape**. Accepter un risque de forte gravité affiche un rappel pour confirmer que vous en avez l'autorité.
3. Une erreur ? Un message apparaît en bas : **Resolved · Undo**. Cliquez sur **Undo** (il reste environ 12 secondes) et l'élément est de nouveau ouvert avec sa note effacée.

Votre note est enregistrée avec l'élément et consignée dans la piste d'audit.

Par exemple, si l'élément est « missing attendance sheet », téléversez le fichier, liez-le à l'activité puis résolvez l'élément. Certains éléments se résolvent d'eux-mêmes lorsque vous ajoutez la preuve manquante.

## Qui a attesté

Un élément qui demande une personne (validation, données sensibles, dossiers d'achats, contenu d'IA révisé) enregistre la personne qui l'a décidé. Seul un Admin ou un responsable de projet peut attester plusieurs éléments à la fois ; pour tout autre, l'action en masse laisse ces éléments et vous dit combien, et vous les décidez un par un. La résolution en masse a maintenant une étape : choisissez, ajoutez la note, et appuyez sur le bouton qui dit ce qui va se passer.

## En résoudre plusieurs à la fois

Cliquez sur **Bulk actions**, cochez les éléments (ou **Select all**), choisissez l'action et ajoutez une note commune, puis appliquez. Cliquez sur **Exit bulk** pour quitter.

## Effet sur le rapport

Les éléments bloquants de la liste apparaissent dans les **Report checks** du rapport et doivent être levés, ou explicitement acceptés, avant l'approbation et l'export.
