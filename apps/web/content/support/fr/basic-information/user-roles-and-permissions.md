# Rôles et permissions des utilisateurs

Chaque personne d'un espace de travail a un **rôle**. Le rôle décide de ce qu'elle peut voir et faire. DonorDesk a sept rôles.

| Rôle | Personne typique | Résumé |
|---|---|---|
| **Admin** | Responsable des programmes, responsable des opérations | Tout, y compris équipe, facturation, paramètres et journal d'audit. |
| **Project Manager** | Responsable de programme | Dirige les projets : cadre logique, modèles, preuves, rapports, approbation et export. |
| **M&E Officer** | Suivi et évaluation | Cadre logique, indicateurs (saisir et vérifier), preuves, activités, rédaction et modification des rapports. |
| **Grants Officer** | Reporting aux bailleurs / subventions | Modèles, téléversement de preuves, génération, modification et export des rapports, dérogations de confidentialité. |
| **Field Officer** | Personnel de terrain | Remplir les formulaires qui leur sont donnés, enregistrer des activités, prendre des photos et téléverser des preuves. Ne voit que son propre travail (voir ci-dessous). |
| **Compliance Officer** | Conformité / risques | Vérifier les preuves, gérer la liste de contrôle de conformité, consulter le journal d'audit. |
| **Viewer** | Conseil, liaison avec les bailleurs, auditeur | Lecture seule : parcourir les projets et exporter des rapports. |

## Ce que chaque rôle peut faire

| Capacité | Admin | Project Manager | M&E | Grants | Field | Compliance | Viewer |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Gérer l'organisation et l'équipe | ✓ | | | | | | |
| Créer des projets | ✓ | | | | | | |
| Modifier un projet | ✓ | ✓ | | | | | |
| Supprimer un projet | ✓ | | | | | | |
| Voir les projets | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Gérer les modèles de bailleur | ✓ | ✓ | | ✓ | | | |
| Gérer le cadre logique | ✓ | ✓ | ✓ | | | | |
| Saisir des valeurs d'indicateurs | ✓ | ✓ | ✓ | | | | |
| Vérifier les indicateurs | ✓ | ✓ | ✓ | | | | |
| Téléverser des preuves | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Vérifier les preuves | ✓ | ✓ | ✓ | | | ✓ | |
| Supprimer des preuves | ✓ | | | | | | |
| Enregistrer des activités | ✓ | ✓ | ✓ | | ✓ | | |
| Approuver des activités | ✓ | ✓ | | | | | |
| Générer des rapports | ✓ | ✓ | ✓ | ✓ | | | |
| Modifier des rapports | ✓ | ✓ | ✓ | ✓ | | | |
| Décider sur les affirmations signalées | ✓ | ✓ | | | | | |
| Approuver des rapports | ✓ | ✓ | | | | | |
| Rouvrir un rapport approuvé pour modification | ✓ | ✓ | | | | | |
| Exporter des rapports | ✓ | ✓ | | ✓ | | | ✓ |
| Déroger à la confidentialité à l'export | ✓ | | | ✓ | | | |
| Gérer AI Writing Style | ✓ | ✓ | | | | | |
| Gérer la liste de contrôle de conformité | ✓ | ✓ | ✓ | ✓ | | ✓ | |
| Commenter | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Voir le journal d'audit | ✓ | ✓ | | | | ✓ | |
| Gérer la facturation | ✓ | | | | | | |
| Planifier le travail (créer et déplacer des activités planifiées) | ✓ | ✓ | ✓ | | | | |
| Mettre à jour le travail planifié que vous dirigez | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Demander du travail à des personnes (affecter des tâches) | ✓ | ✓ | ✓ | ✓ | | ✓ | |
| Voir le travail de l'équipe | ✓ | ✓ | ✓ | | | | |
| Soulever un problème ou un risque | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Gérer les problèmes et risques | ✓ | ✓ | ✓ | ✓ | | ✓ | |
| Approuver ou rejeter des écritures financières | ✓ | ✓ | | | | | |
| Voir l'argent du projet (finance, budget, financement, résumé de facturation) | ✓ | ✓ | ✓ | ✓ | | ✓ | ✓ |
| Voir l'analyse de tous les enregistrements (feuille de données, rapport de gestion, portefeuille, historique du cadre, changements de plan) | ✓ | ✓ | ✓ | ✓ | | ✓ | ✓ |
| Remplir des formulaires | ✓ | ✓ | ✓ | | ✓ | | |

## Ce que voit un Field Officer

Un Field Officer ne se voit montrer que ce dont le travail de terrain a besoin, sur chaque écran et dans les données que sert l'application :

- **Menu :** Home, Inbox et Projects.
- **Home :** **Given to you** (les structures ou lieux qui lui sont assignés, un toucher pour ouvrir le formulaire) et **My week**.
- **Un projet :** s'ouvre sur ses **Forms** ; les onglets sont **Plan** (le plan de travail, la liste et la carte de ses activités) et **Data** (les formulaires). Les photos passent par **Record → A photo or file**.
- **Un formulaire :** l'onglet **Fill in**, avec seulement les structures qui lui sont données.
- **People reached :** il voit et modifie uniquement les personnes qu'il a lui-même enregistrées.
- **Fichiers :** il ouvre les fichiers ordinaires et ceux qu'il a téléversés, jamais les fichiers **Sensitive** ou **Highly sensitive** des autres.
- **Son téléphone :** le téléchargement hors ligne ne contient que ses propres lieux (ses structures, les lieux du plan du projet et les zones au-dessus), pas toute la liste de l'organisation.
- **Le serveur est d'accord avec les écrans :** tout ce qui sort de son travail est refusé ("This is not part of your work."), même si quelqu'un essaie directement l'adresse.
- Tout le reste (finance, rapports, paramètres, équipe, analyse des résultats, bibliothèque de preuves, tableaux de bord) affiche **Page not found**.

Deux autres choses sortent du tableau. **Record** n'affiche que les types de saisie que permet le rôle d'une personne (un nombre exige le droit de saisir des valeurs d'indicateurs ; une activité exige le droit d'enregistrer des activités). Et un **partenaire externe** n'est pas un rôle : c'est un Field Officer ou un Viewer qui ne voit que les projets que vous choisissez et seulement une courte liste d'écrans (voir [Comment inviter un partenaire externe](/support/how-to/invite-an-outside-partner)).

Les plans limitent les sièges : les **Viewers** sont comptés séparément et à bas coût par rapport aux sièges complets (voir [Plans et limites](/support/account-billing/plans-and-limits)).

## Affectations de projet

Sur **Settings → Team** de chaque projet, vous affectez des membres de l'espace de travail à ce projet avec un **project role**. L'accès aux données d'un projet suit ces affectations en plus du rôle de l'espace de travail.

Voir [Comment inviter des membres de l'équipe](/support/how-to/invite-team-members) et [Comment changer le rôle d'un membre](/support/how-to/manage-team-roles-permissions).
