# Dépannage du chargement du tableau de bord et de Home

## Home affiche des cartes « Could not load »

Des cartes individuelles peuvent échouer sans casser la page (par exemple **Updates unavailable**, **Deadlines unavailable**, **Projects unavailable**). Rechargez au bout d'une minute. Si l'une reste en panne, écrivez à support@donordesk.online avec le nom de la carte et l'heure.

## Home est vide

- Pas encore de projets : utilisez **Create your first project** (Admin) ou demandez à un Admin de vous affecter.
- Pas d'échéances : créez des périodes de rapport avec des échéances de bailleur.
- « No urgent work items right now » signifie que rien ne demande votre attention.

## Les chiffres diffèrent de la page d'un projet

La préparation et les comptages sur Home sont des synthèses entre les projets que vous pouvez voir. Ouvrez le projet pour le statut qui fait foi.

## L'Inbox n'affiche rien

L'onglet **To do** n'inclut que les éléments sur lesquels vous pouvez agir. Choisissez **All projects** au-dessus de la liste pour effacer le filtre de projet.

## Updates manquants

Les notifications n'apparaissent que dans DonorDesk (l'e-mail n'est pas actif). Utilisez la cloche, **Inbox → Updates** et **Inbox → To do**.

## Chargement lent

Voir [Dépannage des performances du navigateur](/support/troubleshooting/browser-performance).

## Un graphique indique « This chart cannot be drawn »

DonorDesk refuse un graphique qui induirait en erreur, et dit pourquoi. Raisons courantes et ce qu'il faut faire :

- **Unités différentes** (par exemple enfants et salles de classe) : montrez-les en pourcentage de la cible, ou mettez-en une sur un second axe.
- **Un taux dans un graphique empilé, circulaire, en rose ou en flux** : ceux-ci additionnent des valeurs, choisissez donc un graphique qui montre les taux un par un (une courbe ou des barres).
- **Une bande ou des barres de plage avec un nombre d'indicateurs différent de deux** : choisissez exactement deux indicateurs du même type.
- **Des anneaux ou une jauge pleine** : ils ont besoin d'une cible supérieure à zéro et d'une valeur enregistrée ; utilisez le cumul ou le pourcentage de la cible.
- **Un graphique que vous avez stylisé ne s'enregistre pas** : une valeur dans **Look and feel** est hors de sa plage (la page indique laquelle). Changez la valeur, ou utilisez **Reset this group**. Les réglages que le type de graphique ne peut pas utiliser sont retirés lorsque vous changez de type.
- **Un graphique ajouté depuis le Studio manque dans un tableau de bord** qui avait été ouvert dans la vue Dashboards and infographics avant le 9 novembre 2026 : ajoutez-le de nouveau.
