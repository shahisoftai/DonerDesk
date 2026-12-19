# Comment configurer la finance pour votre organisation

Avant que les équipes de projet enregistrent de l'argent, un **Admin** définit les listes que la finance de chaque projet utilise : devises, qui peut approuver, financeurs, taux de change et catégories budgétaires. Vous le faites une fois, puis vous ajustez au besoin.

Ouvrez **Settings → Finance**. (Vous avez besoin du rôle **Admin**.) Chaque section s'enregistre toute seule.

## 1. Devises

1. Sous **Currencies**, choisissez la **Reporting currency**, celle dans laquelle vos totaux sont affichés (par exemple USD).
2. Facultatif : choisissez une **Local currency**.
3. Cliquez sur **Save currencies**.

## 2. Qui peut approuver les dépenses

Sous **Who may approve**, il y a un interrupteur : **The person who entered an entry cannot approve it**.

- **Désactivé** (par défaut) : toute personne ayant le droit d'approuver (Admin, Project Manager) peut approuver une écriture, y compris celle qui l'a saisie.
- **Activé** : une seconde personne doit approuver chaque dépense, montant reçu et jalon. Activez-le si votre bailleur ou auditeur attend une séparation des tâches.

## 3. Sources de financement

**Funding sources** est la liste de ceux qui financent votre travail. Les projets y choisissent quand ils ajoutent un financement.

1. Sous **Add funding source**, saisissez le **Name**.
2. Choisissez comment il compte :
   - **Counts in totals** : c'est votre propre financement. Ses montants sont ajoutés aux **Obligated** et **Received** d'un projet.
   - **Listed only** : il est affiché (par exemple le cofinancement d'un partenaire) mais jamais additionné.
3. Cliquez sur **Add funding source**.

Chaque source existante indique si elle **Counts in totals** ou est **Listed only** (vous pouvez le changer) et a un bouton **Retire**, qui la masque des nouveaux choix. Les écritures déjà enregistrées pour elle restent telles quelles.

## 4. Taux de change

Si les projets dépensent dans plus d'une devise, ajoutez des taux pour que les totaux puissent être affichés dans la devise de reporting.

1. Sous **Exchange rates**, cliquez sur **Add rate**.
2. Remplissez **From** et **To** (codes de devise), les **units of the second currency for one of the first** (par exemple `1.0850`), la date où il **Takes effect on**, et une **Source** facultative.
3. Cliquez sur **Add rate**.

Règles à connaître :
- Un taux s'applique à partir de son jour jusqu'à ce qu'un suivant soit saisi.
- **Les taux ne sont jamais modifiés.** Pour en changer un, ajoutez un nouveau taux avec une nouvelle date.
- Un paiement est converti avec le taux en vigueur **le jour du paiement**, jamais un taux ultérieur. Sans taux, le total affiche **Rate needed** au lieu de deviner.

## 5. Catégories budgétaires

DonorDesk a déjà **staff and volunteers, travel, supplies, equipment, services and other**. Sous **Budget categories**, ajoutez les vôtres avec un **Code** et un **Name**, puis cliquez sur **Add category**.

## Après la configuration

Les équipes de projet enregistrent l'argent dans l'onglet **Finance** de chaque projet. Voir [Comment suivre l'argent dans l'onglet Finance](/support/how-to/use-the-finance-tab).
