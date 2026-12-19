# Dépannage de la génération de rapport par IA

DonorDesk essaie toujours de vous donner un rapport. Si l'IA ne peut pas écrire correctement une section, elle utilise une **version basique (déterministe)** de cette section et vous dit pourquoi. Le reste du rapport continue.

## Messages que vous pouvez voir et que faire

| Message | Signification | Que faire |
|---|---|---|
| AI writing is switched off for this workspace, so a basic version was used. | L'IA est désactivée. | Un Admin peut activer **AI enabled** dans **Settings → General**. |
| AI writing is not set up for your organisation, so a basic version was used. | Aucun fournisseur d'IA n'est configuré pour votre espace de travail. | Contactez support@donordesk.online. |
| Bannière **Written without AI** sur une section **avec un motif** (par exemple « figures not in your data: 33.3 ») | Le motif est stocké avec la section lors de son écriture, vous pouvez donc le lire à tout moment. La bannière propose l'action adaptée : **Try again** pour un délai dépassé ou une erreur de service, **Try again, quote recorded figures only** lorsque le texte a utilisé un chiffre absent de vos données, **Open AI settings** lorsque l'IA est désactivée ou non configurée. | Appuyez sur le bouton de la bannière. Avant qu'une version basique soit utilisée, le système a déjà réessayé une fois seul (en nommant le chiffre qu'il ne doit pas énoncer, ou avec un brief plus court après un délai dépassé) ; la bannière n'apparaît que si ce nouvel essai a aussi échoué. |
| Bannière **Written without AI** sur une section (aucun motif affiché) | Le rédacteur IA a dépassé le délai, a échoué, ou a utilisé un chiffre absent de vos données vérifiées, donc une version basique a été utilisée. | Ouvrez **Try AI again** et ajoutez une courte consigne comme « quote only recorded figures; do not calculate totals or percentages », ou écrivez la section à la main. Une section qui échoue chaque mois est généralement un échec de validation sur un chiffre dérivé. |
| The AI service took too long for this section… Try again. | Le fournisseur a dépassé le délai. | Régénérez cette section. |
| The AI service returned no text / text we could not use… | Le fournisseur a renvoyé une réponse vide ou inutilisable. | Régénérez la section. |
| The AI service could not be reached… Try again later. | Problème de fournisseur ou de réseau. | Attendez et réessayez. |
| The AI service refused this request because of personal data… | Le contenu comprenait des données personnelles que le fournisseur rejette. | Retirez les données personnelles du récit ou du texte des preuves, puis réessayez. |
| The AI text did not pass our fact checks, so a basic version was used. | Le brouillon contenait des nombres ou affirmations non étayés par vos données. | Vérifiez que les valeurs d'indicateurs sont saisies et vérifiées, puis régénérez. |

Les sections de repli ne sont pas facturées comme brouillons d'IA.

## Ce que l'IA a fait pour chaque section

Un administrateur peut voir les 50 dernières sections sur lesquelles l'IA a travaillé sous **Settings → AI usage** : écrite, écrite après un nouvel essai, ou version basique (avec le motif), combien d'essais et combien de temps. Vous n'avez jamais besoin d'un journal serveur pour savoir pourquoi une section a été écrite sans IA.

## Texte avec un identifiant ou un nom de fichier

Un rapport ne nomme jamais un identifiant de preuve, un identifiant d'enregistrement ou un nom de fichier : le système rejette un tel brouillon et redemande au rédacteur. Si une section en contient encore un après cela, la version basique est utilisée et la bannière dit « the text named an internal id or file name ».

## « Generate report » manque ou est désactivé

- Vous avez besoin d'un rôle qui peut générer des rapports : Admin, Project Manager, M&E Officer ou Grants Officer.
- Un modèle de bailleur **Reviewed** doit être épinglé à la période. Approuvez d'abord le modèle.
- Vous avez peut-être atteint vos brouillons d'IA mensuels. Vérifiez **Settings → Plan and billing**, achetez un pack de recharge (Team/Growth) ou attendez la réinitialisation. Vous pouvez toujours écrire à la main.
- Si une génération est déjà en cours, attendez qu'elle se termine.

## Le brouillon est générique ou maigre

- Saisissez et **vérifiez les valeurs d'indicateurs** de la période.
- Téléversez des preuves et **liez-les** aux indicateurs et aux activités.
- Remplissez les **Story answers**.
- Assurez-vous que les sections du modèle de bailleur ont des instructions et des questions obligatoires.

## Les nombres sont différents de ce que j'attendais

Les tableaux, graphiques et comparaisons viennent de données **vérifiées**, pas de l'IA. Corrigez ou vérifiez la valeur de l'indicateur et régénérez ou revérifiez. Utilisez **Use the evidence value** dans l'onglet Statements pour les affirmations qui divergent.

## Régénérer une section est bloqué

| Message | Solution |
|---|---|
| Sections can only be regenerated while the report is a draft. | Rouvrez ou utilisez le brouillon actuel. |
| This is an older version of the report. | Ouvrez la version actuelle. |
| The report is still being written. | Attendez la fin de la génération. |
| This section is already being rewritten. | Attendez un instant. |
| You can regenerate up to N sections per hour for one report. | Réessayez plus tard, ou modifiez à la main. |

## La génération semble bloquée

La génération s'exécute en arrière-plan ; un rapport complet peut prendre plusieurs minutes. Rechargez la page de la période. Si rien ne change après environ dix minutes, écrivez à support@donordesk.online avec le projet et la période.

## Les suggestions de style n'apparaissent pas

**AI Writing Style** doit être activé pour votre espace de travail et activé dans Settings, et il n'apprend qu'après que votre équipe a modifié des sections rédigées par l'IA. Voir [Paramètres d'IA](/support/advanced-features/ai-settings).
