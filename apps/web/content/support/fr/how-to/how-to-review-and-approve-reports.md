# Comment réviser et approuver les rapports

La révision se fait dans l'**éditeur de rapport** de type document. Ce guide couvre les étapes de l'auteur, puis celles du réviseur.

## Qui peut faire quoi

| Action | Rôles |
|---|---|
| Générer et modifier | Admin, Project Manager, M&E Officer, Grants Officer |
| Décider sur les affirmations signalées | Admin, Project Manager (responsables de rapport) |
| Approuver les sections et approuver le rapport | Admin, Project Manager |
| Exporter | Admin, Project Manager, Grants Officer, Viewer |
| Déroger à un problème de confidentialité | Admin, Grants Officer |
| Commenter | Tous sauf Viewer |

> **Besoin de modifier un rapport après approbation ?** Un approbateur peut le rouvrir avec un motif depuis le menu **⋯**. Il repasse en brouillon, seules les sections que vous modifiez doivent être approuvées de nouveau, et le rapport est approuvé de nouveau. Voir [Comment rouvrir un rapport approuvé](/support/how-to/reopen-an-approved-report).

## Auteur : préparer le brouillon

1. Ouvrez **Projects → project → Reports → the period**.
2. Suivez le **bouton principal** en haut à droite. Il montre toujours l'étape suivante :

| Bouton | Signification |
|---|---|
| Generate report | Pas encore de brouillon. |
| Review *n* flagged statements | L'IA a écrit quelque chose que les preuves n'étayent pas. Mène à la première. |
| Approve *n* remaining sections | Lisez chaque section et approuvez-la. Les sections approuvées sont verrouillées pour cette version. |
| Finish *n* remaining checks | Ouvrez le panneau **Report checks** (données d'indicateurs non vérifiées, éléments de liste de contrôle, résumé périmé, fichiers confidentiels à confirmer). |
| Submit for review | Tout est clair. |

3. Utilisez **j / k** pour passer d'une section à l'autre et **n** pour le problème suivant (appuyez sur **?** pour voir tous les raccourcis).

### Affirmations signalées

Ouvrez une section et l'onglet **Statements**. Pour chaque affirmation signalée **Needs a decision**, choisissez :

- **Use the evidence value** (applique la valeur vérifiée au texte),
- **Edit the wording** vous-même,
- **Keep with a note** (dites pourquoi c'est acceptable), ou
- **Leave out** (retirée des exports).

Les affirmations mineures sont marquées **Not checked (minor)**. Vous pouvez en résoudre plusieurs d'un coup avec la résolution en masse.

Le panneau de révision regroupe les affirmations signalées selon la nature du problème :

- **Needs fixing :** un chiffre diverge de vos données vérifiées ou de vos preuves. Corrigez le texte ou les données. Ceux-ci bloquent toujours l'approbation.
- **Needs your decision :** quelque chose sur les preuves (par exemple confidentialité ou fichier modifié) demande qu'une personne décide.
- **We could not confirm :** affirmations interprétatives que le vérificateur n'a pas pu rattacher à une source. Elles ne sont pas forcément fausses. Lisez-les, puis utilisez **Accept the *n* unconfirmed statements and approve** sur cette section : écrivez un court motif (au moins 10 caractères), qui est enregistré avec chaque affirmation acceptée, et la section est approuvée si rien d'autre ne la bloque. Les erreurs de chiffres ne sont jamais acceptées ainsi.

Les codes techniques de motif ne sont jamais affichés ; chaque signalement donne sa raison en mots simples.

### Corriger une section approuvée

Une section approuvée peut toujours être modifiée : cliquez sur **Edit (reopens section)**. Enregistrer rouvre cette seule section pour révision, le consigne dans la piste d'audit et garde le texte précédent dans History. Approuvez-la de nouveau quand vous êtes satisfait. Un rapport déjà **Approved** dans son ensemble est verrouillé : un réviseur le renvoie avec **Request changes**.

### Après des modifications

Modifier le texte ou changer les données peut périmer des vérifications précédentes. DonorDesk revérifie les sections concernées ; une bannière **Inputs changed** propose **Re-check statements only** (réévalue les affirmations, jamais le texte ni les tableaux) et **Rewrite affected sections** (demande confirmation, puis réécrit ces sections à partir des données actuelles pour que tableaux et chiffres prennent les nouvelles valeurs ; l'ancien texte reste dans History). Générer un premier brouillon alors qu'aucune valeur d'indicateur n'est vérifiée demande confirmation. Une section de synthèse affiche un avertissement si d'autres sections ont beaucoup changé après son écriture.

## Soumettre pour révision

Cliquez sur **Submit for review**. Le statut du rapport devient **Under review** et les réviseurs sont prévenus.

## Réviseur : approuver ou demander des modifications

1. Ouvrez le rapport depuis l'**Inbox** ou **Reports**.
2. Lisez les sections ; ajoutez des commentaires dans l'onglet **Comments** de la section.
3. Choisissez :
   - **Approve report** – confirmez l'approbation de cette version. S'il reste des problèmes bloquants, vous êtes averti et ne pouvez approuver quand même que si vous en avez l'autorité.
   - **Request changes** – écrivez ce qu'il faut corriger. Le rapport retourne à l'auteur (notification **Report returned**).

Les utilisateurs qui ne peuvent pas approuver voient « Waiting for review ».

## Second approbateur

Dans **Settings → Setup → Reporting profile → Approval**, « A second person must approve reports » empêche la personne qui a rédigé un rapport de l'approuver ; le message dit quoi faire (affecter un project manager ou un M&E officer sous **Team**). C'est désactivé par défaut : si vous travaillez seul, vous pouvez approuver votre propre rapport, et le journal d'audit l'enregistre comme auto-validation.

## Après approbation

La version approuvée est verrouillée. Utilisez **Export report** pour ouvrir l'assistant d'export. Voir [Comment exporter des rapports](/support/how-to/export-reports). Chaque approbation, décision et export est consigné dans la [piste d'audit](/support/how-to/use-the-audit-trail).

### Qui peut approuver

Lorsque le projet exige un second approbateur, la personne qui a rédigé le rapport ne voit pas de bouton **Approve report** ; une note dit qu'il attend un autre project manager ou M&E officer. Un blocage intitulé **A confidentiality check is still open** signifie qu'un élément de liste de contrôle sur des données sensibles n'est pas résolu : utilisez **Open the checklist item** et résolvez-le.
