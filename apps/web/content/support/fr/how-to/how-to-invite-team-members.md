# Comment inviter des membres de l'équipe

Seuls les **Admins** peuvent inviter des personnes et changer les rôles.

## Inviter depuis la page Team

1. Cliquez sur **Team** dans le menu de gauche (sous **ADMIN**).
2. Cliquez sur **Invite member**.
3. Saisissez l'**Email** de la personne et choisissez un **Role** (voir [Rôles et permissions](/support/getting-started/user-roles-and-permissions)). Sous **Add them to projects (optional)**, cochez les projets qu'elle doit rejoindre tout de suite ; quand elle accepte, elle y est ajoutée.
4. Cliquez sur **Send invite**. Pour faire venir quelqu'un d'une autre organisation, choisissez **Outside partner** ; voir [Comment inviter un partenaire externe](/support/how-to/invite-an-outside-partner).

Un panneau **Invitation created** affiche le lien d'acceptation (`/invite/accept?token=…`). **DonorDesk n'envoie pas d'e-mails d'invitation pour le moment**, copiez donc le lien, ajoutez l'adresse de votre espace de travail devant, et envoyez-le vous-même à la personne (e-mail, messagerie, etc.).

## Une adresse e-mail, une organisation

La connexion ne prend qu'un e-mail et un mot de passe, donc une adresse doit appartenir à **une seule organisation**. Si la même adresse a déjà un compte dans une autre organisation, se connecter ouvre ce compte, pas celui que vous avez invité. Invitez la personne avec une autre adresse, ou demandez-lui d'utiliser l'adresse de l'autre organisation pour ce travail.

## Qui n'a pas encore rejoint

Sous le tableau des membres, **Invited, not joined yet (n)** liste toutes les personnes invitées qui n'ont pas accepté. Chaque ligne montre l'e-mail, le rôle et la durée de validité du lien (ou **Expired**), avec un bouton **Copy link**, pour que vous puissiez renvoyer le lien sans inviter deux fois. Seuls les Admins voient cette liste, car le lien permet à celui qui l'a de rejoindre avec ce rôle.

## Ce que fait l'invité

1. Ouvre le lien (**Join your workspace**).
2. Saisit son nom et un mot de passe (au moins 12 caractères sans espaces, avec trois parmi : minuscule, majuscule, chiffre, symbole).
3. Coche **I have read and accept the Terms of Service and the Privacy Policy** (enregistré dans la piste d'audit) et clique sur **Accept invitation**, ce qui le connecte.

Il rejoint avec le rôle que vous avez choisi. Les liens expirent ; s'il ne fonctionne plus, invitez de nouveau la personne.

## Sièges

Les sièges complets (tous sauf les Viewers) comptent dans votre plan : Starter 1, Team 5, Growth 15. Les **Viewers** en lecture seule sont comptés séparément (Starter 2, les autres illimité). Si vous êtes à la limite, vous devez libérer un siège ou passer à un plan supérieur. Voir [Plans et limites](/support/account-billing/plans-and-limits).

## Affecter des personnes aux projets

Si vous n'avez pas coché de projets en les invitant, les membres invités n'apparaissent sur aucun projet. Ouvrez le projet → **Settings → Team** → **Assign member**, choisissez le membre et un **project role**. Vous pouvez **Remove member** pour clore l'affectation.

## Désactiver ou supprimer quelqu'un

Sur **Team**, la ligne de chaque membre a **Change role**, **Deactivate** et **Delete** (vous ne pouvez pas les utiliser sur votre propre compte).

- **Deactivate** empêche la personne de se connecter. Si elle est connectée, sa session se termine à son prochain clic. Rien de ce qu'elle a fait ne change, et elle garde son siège. La ligne affiche **SUSPENDED** et le bouton devient **Reactivate**, qui lui permet de se reconnecter avec son mot de passe et son rôle existants.
- **Delete** est définitif. La personne quitte tous les projets, son nom et son e-mail sont effacés de la liste d'équipe et le siège est libéré, de sorte que l'adresse peut être invitée de nouveau. Tout ce qu'elle a enregistré (activités, valeurs, preuves) reste, affiché comme **Removed user**, et le journal d'audit enregistre que cela s'est produit.

Les deux demandent confirmation dans une boîte qui dit exactement ce qui va se passer. L'organisation garde toujours au moins un **Admin** actif : vous ne pouvez pas désactiver ni supprimer le dernier.

Une invitation en attente dont vous ne voulez plus peut être retirée : dans **Invited, not joined yet**, cliquez sur **Cancel invite** sur sa ligne et confirmez. Le lien cesse de fonctionner aussitôt et le siège qu'il occupait est libéré ; vous pouvez inviter la personne de nouveau plus tard. (Quelqu'un qui a déjà rejoint est plutôt désactivé ou supprimé, comme ci-dessus.)

## Vous pouvez aussi inviter pendant la configuration

La liste **Get started** (**Settings → Workspace setup**) a une étape **Invite your team** qui ouvre le même formulaire.
