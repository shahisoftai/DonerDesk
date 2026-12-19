# Comprendre la préparation du rapport

DonorDesk affiche plusieurs signaux de préparation. Ils répondent à des questions différentes.

## 1. Préparation de la configuration du projet

Sur la page **Settings → Setup** du projet : *Not started, In progress, Ready, Action required*. Elle est calculée à partir des données vivantes du projet (rien n'est stocké), et peut donc revenir à **Action required** si vous retirez plus tard quelque chose d'obligatoire.

Pour être **Ready**, un projet a besoin de :

- son dossier d'espace de travail provisionné (locataires Google Drive) ou non requis (autre stockage) ;
- un modèle de bailleur avec au moins une section obligatoire révisée ;
- au moins un indicateur, et chaque indicateur quantitatif avec une valeur de référence, une cible, une unité et une fréquence ;
- un profil de reporting.

L'affectation de l'équipe est recommandée mais non bloquante. Tant que le projet n'est pas prêt, vous ne pouvez pas créer de période de rapport, mais vous pouvez continuer à travailler sur les preuves, activités, cadre logique, modèles et équipe. Le **détail de préparation** liste chaque blocage avec un lien **Fix**. Cliquez sur **Mark setup complete** une fois prêt. La ligne **Logframe and indicators** dit combien d'indicateurs sont rapportables et pourquoi les autres ne le sont pas, par exemple *44 reportable of 55. 11 need a starting value.* Un indicateur quantitatif a besoin d'une valeur de départ, d'une cible, d'une unité et d'une fréquence.

## 2. Préparation du rapport (dans l'éditeur)

La barre du haut affiche une pastille de pourcentage de préparation, par exemple **72% ready · 3 to do**, avec des flèches précédent/suivant pour sauter entre les éléments restants. Elle combine :

- les affirmations signalées qui demandent une décision ;
- les sections pas encore approuvées ;
- les contrôles bloquants (éléments de liste de contrôle, données d'indicateurs non vérifiées, résumés périmés, confirmations de confidentialité).

Cliquez dessus pour ouvrir le panneau **Report checks**. Les avertissements ne bloquent jamais ; les éléments bloquants reflètent la barrière d'approbation côté serveur, qui reste l'autorité.

## Le score de préparation sur la page du projet

La page **Overview** affiche un pourcentage de préparation pour la période active, précédé d'une étape, par exemple **Drafting · 82%** :

| Étape | Quand | Ce qui est compté |
|---|---|---|
| **Drafting** | Pas encore de brouillon, ou un brouillon pas encore envoyé en révision | Données d'indicateurs vérifiées, preuves, liste de contrôle et sections rédigées sans problème ouvert. L'approbation n'est **pas** encore comptée. |
| **In review** | Le rapport est en révision | Tout, y compris les sections approuvées et l'approbation. |
| **Ready to submit** | Le rapport est approuvé | Tout ; c'est le score complet. |

Un premier brouillon correct n'est donc pas affiché à 0 %. S'il n'y a pas encore de brouillon, la carte dit **Generate a draft to start**. Une contradiction entre le texte du rapport et vos données vérifiées plafonne toujours le score, à toute étape.

Au-dessus du détail, **Top things to do** liste les (jusqu'à trois) plus gros écarts, du plus grand au plus petit, chacun avec le nombre de points qu'il ajouterait et un bouton qui mène directement à l'endroit à corriger, par exemple *Verify indicator values*, *Attach supporting evidence* ou *Clear the checklist*.

## 3. Préparation de la conformité

La [liste de contrôle de conformité](/support/getting-started/understanding-compliance-checklist) suit les documents et annexes requis par projet et période, avec des niveaux de gravité (de Low à Critical).

## Améliorer la préparation

1. Suivez le bouton principal : il pointe toujours vers la prochaine action la plus utile.
2. Vérifiez les données d'indicateurs et les preuves.
3. Résolvez les éléments de preuves manquantes (en masse si besoin).
4. Approuvez chaque section.

## Les noms et codes ne sont pas comptés comme des chiffres
Le contrôle qui compare les nombres de votre texte à vos données approuvées ignore les identifiants : dates, codes d'indicateurs, numéros d'attribution ou d'accord (par exemple `72061526CA00012`) et étiquettes qui commencent par des lettres (par exemple « P25 » dans le titre d'une activité). Si vous voyez toujours « A reported figure doesn't match your approved data », ouvrez la section avec **Review and fix** : le chiffre qu'elle nomme est un vrai nombre qui n'est pas dans vos enregistrements.
