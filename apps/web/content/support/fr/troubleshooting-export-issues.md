# Dépannage des problèmes d'export

## « Export is blocked »

L'assistant d'export applique le même contrôle que l'approbation. Développez la liste et corrigez chaque élément. Chacun renvoie à l'endroit où vous pouvez le résoudre.

| Problème | Ce que cela signifie | Correction |
|---|---|---|
| Unsupported material claims | Une affirmation n'est pas étayée par une preuve. | Corrigez-la, gardez-la avec une note, ou écartez-la (**Exclude claim**). |
| Numeric contradictions | Un nombre contredit les données vérifiées. | Utilisez la valeur de la preuve ou modifiez le texte. |
| Stale verifications | Des données ou des preuves ont changé après leur vérification. | Vérifiez-les de nouveau, puis revérifiez le rapport. |
| Evidence hash mismatches | Un fichier de preuve a été remplacé après vérification. | Revérifiez le fichier. |
| Confidentiality violations | Le rapport cite un fichier Sensitive ou Highly sensitive. | Retirez l'affirmation, ou demandez à un Admin ou Grants Officer de confirmer qu'elle peut être partagée. |
| Unsatisfied requirements | Une exigence du bailleur n'est pas remplie (par exemple un tableau ou une section exigé). | Ajoutez le contenu manquant ou résolvez l'élément de la liste de contrôle. |
| Assertion coverage gaps | Une partie du rapport n'a pas été vérifiée. | Lancez **Re-check now** depuis Report checks. |

Vous pouvez **Accept with limitation** (avec un motif) lorsque c'est permis. Les éléments à haut risque et confidentiels exigent l'autorité appropriée.

## Je ne trouve pas le bouton Export

- Le rapport doit d'abord être **Approved**.
- Votre rôle doit être autorisé à exporter : Admin, Project Manager, Grants Officer ou Viewer.

## Le rendu Word natif du bailleur ne s'est pas appliqué

- Le modèle doit être **Reviewed**, et l'association **approuvée** avec le .docx d'origine.
- L'association doit être verrouillée sur la période de rapport. Voir [Comment téléverser un modèle de bailleur](/support/how-to/upload-donor-template).

## Les graphiques manquent

Les graphiques apparaissent si vous en avez enregistré un sur la section. Vérifiez l'onglet **Chart** de cette section et réexportez.

## Des affirmations que j'avais écartées apparaissent encore

Les affirmations écartées sont retirées des exports. Relancez l'export après avoir pris la décision, et assurez-vous d'avoir exporté la version actuelle.

## Le fichier ne s'ouvre pas ou est incomplet

Essayez de nouveau l'export depuis l'Export Center. Si cela se répète, écrivez à support@donordesk.online avec l'heure et le type d'export.

## Besoin d'une copie pour révision interne

Utilisez l'export **interne** avec filigrane. L'export de **soumission au bailleur** n'est disponible que lorsque le contrôle est passé.

Voir [Comment exporter les rapports](/support/how-to/export-reports).
