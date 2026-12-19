# Messages courants et que faire

DonorDesk explique les problèmes en langage simple sur la page. Ce guide liste les messages que vous êtes le plus susceptible de voir.

## Connexion et accès

| Message | Que faire |
|---|---|
| Invalid credentials | Vérifiez l'e-mail et le mot de passe ou utilisez **Forgot your password?**. |
| Google Sign-In failed. Please try again… | Réessayez ou utilisez l'e-mail et le mot de passe. |
| The sign-in link expired. | Recommencez la connexion. |
| This reset link is invalid or has expired | Demandez un nouveau lien de réinitialisation (il dure 60 minutes). |
| Invitation expired / invalid | Demandez une nouvelle invitation à votre Admin. |
| Role … lacks permission … / You do not have permission… | Demandez à un Admin le bon rôle ([rôles](/support/getting-started/user-roles-and-permissions)). |

## Limites du plan

| Message | Que faire |
|---|---|
| You are over one or more plan limits. Reading, exporting, and deleting still work… | Libérez de la capacité ou passez à un plan supérieur ([plans](/support/account-billing/plans-and-limits)). |

## Blocages de configuration du projet

Affichés sur la page **Settings → Setup** du projet avec un lien **Fix**.

| Code | Signification |
|---|---|
| WORKSPACE_PENDING | Les dossiers Google Drive sont encore en cours de création. Réessayez ou réparez l'espace de travail. |
| REPORTING_PROFILE_MISSING | Créez le profil de reporting. |
| TEMPLATE_HAS_NO_REVIEWED_REQUIRED_SECTIONS | Approuvez le modèle du bailleur. |
| NO_REPORTABLE_INDICATORS | Ajoutez au moins un indicateur. |
| INDICATOR_CONFIGURATION_INCOMPLETE | Ajoutez valeur de référence, cible, unité et fréquence. |

## Rédaction par IA

Voir le tableau dans [Dépannage de la génération de rapport par IA](/support/troubleshooting/ai-report-generation) (« a basic version was used… »).

## Vérifications des affirmations dans les rapports

| Raison affichée | Signification |
|---|---|
| The number does not match the evidence | Utilisez la valeur de la preuve ou modifiez. |
| The evidence file changed after it was checked | Vérifiez de nouveau le fichier. |
| The evidence has not been verified yet | Vérifiez la preuve. |
| The evidence is confidential | Confirmez le partage ou retirez l'affirmation. |
| The figure is from a different period | Vérifiez la période de rapport. |
| The evidence only partly supports this statement | Modifiez ou gardez avec une note. |
| It claims a cause and effect that needs a human check | Révisez-la vous-même. |

## Blocages d'export

Voir [Dépannage des problèmes d'export](/support/troubleshooting/export-issues).

## Data Center et graphiques de rapport

| Message | Que faire |
|---|---|
| *n* of *m* plotted values are not verified yet | Le graphique trace des valeurs en brouillon. Vérifiez-les dans la grille de période pour effacer la note ([mettre à jour les valeurs d'indicateurs](/support/how-to/update-indicator-values)). |
| Data has changed (on a chart) | Les données ont bougé après l'ajout du graphique. Appuyez sur **Update** sur le graphique dans l'onglet **Chart** de la section. |
| Cannot be redrawn | L'indicateur du graphique a été retiré ou ses valeurs supprimées. Modifiez le graphique, ou supprimez-le. |
| This report is approved, so its content, charts included, is locked | Un approbateur le rouvre depuis le menu **⋯** ([rouvrir un rapport](/support/how-to/reopen-an-approved-report)), ou vous ajoutez le graphique à un rapport en brouillon. |
| This report has no draft yet | Ouvrez le rapport et générez-le d'abord. |
| No reporting period of this project matches the period in this row | Dans une feuille de données importée, les dates ou le nom de la période ne correspondent pas. Utilisez le fichier Excel téléchargé comme point de départ. |
| "…" is not a number | Une cellule de valeur du fichier importé contient du texte. Utilisez des nombres simples (1,200 et 45 % conviennent). |
| This value is verified, so it is left as it is | Les valeurs vérifiées ne sont jamais écrasées par un import. Demandez d'abord à un réviseur de renvoyer la valeur pour correction. |
| The file is missing: Indicator code… | Le fichier importé a perdu sa ligne d'en-tête. Partez de la feuille de données téléchargée. |
| Say why the report is being reopened | Rouvrir exige un motif de quelques mots. Il est conservé dans la piste d'audit. |
| Only an approved, exported or submitted report can be reopened | Le rapport est déjà un brouillon. Modifiez-le simplement. |

## Téléversements

| Message | Que faire |
|---|---|
| Enter a valid Google Drive share link or file ID | Collez le lien de partage ou l'identifiant du fichier. |
| Failed to parse file (imports) | Utilisez le modèle téléchargé et vérifiez le type de fichier (XLSX, CSV ou TXT). |
| Could not read the spreadsheet | Partagez la feuille Google Sheet avec le compte Google connecté. |

Si une page affiche un identifiant **Reference**, incluez-le lorsque vous contactez l'[assistance](/support/contact).

| Message | Cause | Que faire |
|---|---|---|
| Too many failed sign-in attempts. Try again in N minutes | La connexion est suspendue après cinq mots de passe erronés | Attendez, ou utilisez Forgot password |
| The words in this file were not read | Le fichier n'a pas pu être lu (scan, endommagé ou non pris en charge) | Collez le texte, ou téléversez une copie récente |
| This report's figures are locked | Le rapport est approuvé, soumis ou clos | Rouvrez le rapport pour les corriger |
