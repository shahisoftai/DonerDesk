# Comprendre les plans de facturation et les limites

Votre plan DonorDesk fixe des limites sur les projets, les sièges d'équipe, le stockage et les brouillons de rapport par IA. Cette page explique ce que compte chaque limite et ce qui se passe quand vous en atteignez une. Les prix et fonctions actuels sont aussi sur la [page des tarifs](/pricing) publique.

## Les limites des plans en un coup d'œil

| Ressource | Starter (gratuit) | Team | Growth | Enterprise |
|---|---|---|---|---|
| Prix (mensuel) | $0 | $79 | $149 | Sur mesure, convenu avec les ventes |
| Prix (annuel) | $0 | $790 | $1,490 | Contractuel |
| Projets actifs | 1 | 5 | 20 | Contractuel |
| Projets archivés | Illimité | Illimité | Illimité | Illimité |
| Sièges complets d'équipe (dont l'Admin propriétaire de l'espace) | 1 | 5 | 15 | Contractuel |
| Sièges Viewer en lecture seule | 2 | Illimité | Illimité | Illimité |
| Stockage géré par DonorDesk | 1 Go | 25 Go | 100 Go | Contractuel |
| Brouillons de rapport par IA par mois | 5 | 20 | 100 | Enveloppe contractuelle |
| Packs de recharge de crédits d'IA | – | Oui | Oui | Contractuel |
| Apportez votre propre fournisseur d'IA | – | – | Oui | Oui |
| Poser des questions sur vos projets (assistant flottant) | – (recherche d'aide seulement) | Oui | Oui | Oui |
| SSO / SCIM, résidence des données personnalisée | – | – | – | Oui |
| Assistance | Communauté | E-mail | E-mail prioritaire + appel d'intégration | SLA + contact dédié |

Les organisations à but non lucratif vérifiées bénéficient de **25 % de remise** sur Team et Growth pour leur première année (voir [Remise pour organisation à but non lucratif](#nonprofit-discount)).

## Ce que compte chaque limite

### Projets
Seuls les projets **actifs** comptent. Les projets archivés sont en lecture seule et ne comptent jamais dans votre limite. Le **projet de démonstration** de l'Academy ne compte pas non plus.

Si vous êtes à la limite et essayez de créer un autre projet, vous verrez un message. Archivez un projet terminé ou passez à un plan supérieur.

### Sièges
- Les **sièges complets** sont tous les membres de l'équipe qui ne sont pas Viewer, vous compris, plus les membres invités et suspendus.
- Les **sièges Viewer** sont comptés séparément. Les Viewers peuvent voir les projets et exporter des rapports, mais pas modifier.

Retirez un membre ou passez à un plan supérieur si vous avez besoin d'un siège complet de plus.

### Stockage géré
Seuls les fichiers téléversés directement dans DonorDesk comptent. Les preuves qui restent dans votre propre **Google Drive** (axé sur le lien) ne sont **pas** facturées. Si vous manquez d'espace, supprimez les fichiers inutiles ou liez-les depuis Drive à la place.

### Brouillons de rapport par IA
- Un brouillon d'IA réussi consomme un crédit. Une génération qui se replie sur la sortie déterministe intégrée (sans IA) n'est **pas** facturée, et une exécution échouée libère son crédit.
- Régénérer une **seule section** dans l'éditeur de rapport n'utilise pas de crédit, mais est limité à un nombre défini de régénérations par rapport et par heure.
- Les crédits se réinitialisent chaque mois (la page Billing montre la date exacte de réinitialisation).
- Si vous utilisez **votre propre fournisseur d'IA** (Growth et Enterprise), les brouillons n'utilisent pas de crédits d'IA DonorDesk.
- Des crédits supplémentaires peuvent être achetés en **packs de recharge** (voir ci-dessous).

## Ce qui se passe quand vous dépassez une limite

Lire, exporter et supprimer continuent toujours de fonctionner. Seules les actions qui ajouteraient à une ressource en dépassement sont bloquées jusqu'à ce que vous libériez de la capacité ou passiez à un plan supérieur. Vos données ne sont jamais supprimées à cause d'une limite.

## Recharges de crédits d'IA (Team et Growth)

Dans **Settings → Plan and billing**, vous pouvez acheter des brouillons d'IA supplémentaires sans changer de plan :

| Pack | Disponible sur | Prix |
|---|---|---|
| +50 brouillons | Team | $79 |
| +100 brouillons | Growth | $149 |

Les packs sont utilisés **après** l'épuisement de l'allocation mensuelle de votre plan, et les crédits non utilisés n'expirent pas en cours de cycle.

**Growth seulement :** un *solde permanent prépayé* (+100 brouillons) sert de dépassement souple. Il est utilisé après l'allocation de votre plan et les éventuels packs de recharge. Vous pouvez détenir un nombre limité de soldes actifs. Notez que résilier ou rétrograder Growth empêche les soldes permanents d'être consommés.

## Remise pour organisation à but non lucratif

Les organisations à but non lucratif vérifiées paient **25 % de moins** sur les plans payants pendant leur première année (Team $59.25/mois ou $592.50/an, Growth $111.75/mois ou $1,117.50/an).

Le tarif de bienvenue dure un an à compter du début de votre abonnement. Nous écrivons aux administrateurs de votre organisation 30 jours avant sa fin, et à partir du renouvellement à la date anniversaire ou après, votre plan se renouvelle au tarif standard (Team $79/mois ou $790/an, Growth $149/mois ou $1,490/an). Vous n'avez rien à faire, et vous pouvez résilier ou changer de plan avant cette date dans **Settings → Plan and billing**.

1. Allez à **Settings → Plan and billing** et soumettez le formulaire de vérification d'organisation à but non lucratif (numéro d'enregistrement et lien vers votre certificat d'enregistrement).
2. L'équipe DonorDesk l'examine et vous écrit lorsqu'il est approuvé.
3. Les espaces de travail approuvés passent au tarif remisé. Si une soumission est rejetée, l'indicateur de remise est retiré.

## Passer à un plan supérieur, rétrograder et résilier

- **Passer à un plan supérieur :** choisissez Team ou Growth (mensuel ou annuel) dans **Settings → Plan and billing** et terminez le paiement sécurisé. Les nouvelles limites s'appliquent dès que l'abonnement est confirmé. La facturation annuelle offre deux mois gratuits.
- **Rétrograder ou résilier :** utilisez **Manage subscription** pour ouvrir le portail de facturation. Le changement prend effet à la fin de la période de facturation, puis l'espace de travail revient aux limites Starter. Les données sont conservées ; tout ce qui dépasse les limites Starter devient en lecture seule jusqu'à ce que vous passiez à un plan supérieur ou réduisiez l'usage.
- **Essais gratuits :** DonorDesk ne propose actuellement pas d'essai standard ; chaque nouvel espace de travail démarre sur le plan gratuit Starter.

## Enterprise

Les limites Enterprise sont fixées par contrat. Contactez-nous via la [page de contact commercial](/contact-sales) pour discuter des volumes de projets et de sièges, de la capacité d'IA, de la résidence des données et des conditions d'assistance.
