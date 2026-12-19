# Comment rédiger les réponses de départ de votre organisation

Lorsque quelqu'un crée un projet et choisit un secteur, l'[assistant de projet](/support/how-to/create-a-project) peut remplir les réponses habituelles de ce secteur. DonorDesk est livré avec des réponses de départ intégrées pour certains secteurs. Vous pouvez écrire les vôtres, et les vôtres sont utilisées en premier.

Ouvrez **Settings → Starting answers**. Il vous faut le rôle **Admin**.

## Ce que remplissent les réponses de départ

La fréquence d'échéance des rapports, la manière dont les valeurs sont vérifiées, quand les valeurs peuvent être saisies, les types de rapports et leurs échéances, les risques habituels et un tableau de bord de départ.

Règles qui les rendent sûres :
- Elles **ne remplissent que ce qui est encore vide**. Elles n'écrasent jamais ce que quelqu'un a saisi.
- Elles n'incluent jamais de personnes ni de bailleur.
- Chaque réponse peut encore être modifiée dans l'assistant.

## Voir ce qui s'applique aujourd'hui

La page liste **Any sector (general)** et chaque secteur principal. Chaque ligne indique **Built in: …** (le défaut de DonorDesk) ou **No starting answers**, et a un bouton **Write our own**.

## Écrire les vôtres pour un secteur

1. À côté du secteur, cliquez sur **Write our own**.
2. Renseignez :
   - **Name of this pack**
   - **Reports are made** : **Monthly** ou **Quarterly**
   - **How values are checked** : **Simple** ou **Full**
   - **Entry opens (days before the period ends)** et **Entry closes (days after the period ends)**
   - **Starting dashboard** : choisissez-en un ou aucun
   - **Reports** : **Add a kind of report** (par exemple `QUARTERLY`) avec **Due (days after the period ends)**. Les rapports utilisent la mise en page standard ; la mise en page propre à un bailleur est téléversée par projet.
   - **Usual risks** : **Add a risk** avec **What might go wrong**, **How serious** (**High**, **Medium**, **Low**) et **What will be done**
3. Cliquez sur **Save**. Cliquez sur **Cancel** pour quitter sans enregistrer.

## Lequel est utilisé

Pour un projet d'un secteur, DonorDesk utilise : votre propre pack pour ce secteur, sinon votre propre pack **général**, sinon le pack intégré. Vous pouvez supprimer votre propre pack à tout moment pour revenir aux réponses intégrées.

Chaque modification est consignée dans la piste d'audit.
