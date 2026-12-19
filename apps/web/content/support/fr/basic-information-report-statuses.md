# Comprendre les statuts des rapports

DonorDesk suit deux choses : le statut de la **période de rapport** et le statut du **brouillon de rapport** qu'elle contient.

## Statut de la période de rapport

| Statut | Signification |
|---|---|
| Not started | La période existe mais aucun travail n'a commencé. |
| In progress | Des données sont en cours de saisie. |
| Evidence collection | Des preuves sont en cours de collecte. |
| Draft generated | Un brouillon de rapport existe. |
| Under review | Le brouillon a été soumis pour révision. |
| Approved | Le rapport a été approuvé. |
| Submitted | Le rapport a été soumis au bailleur. |
| Closed | La période est terminée. |

## Statut du brouillon de rapport

| Statut | Signification | Ce que vous pouvez faire |
|---|---|---|
| **Draft** | En cours de rédaction et de modification. | Modifier, régénérer des sections, décider sur les affirmations signalées, approuver des sections, soumettre pour révision. |
| **Under review** | Soumis à un réviseur. | Les réviseurs ayant les droits d'approbation peuvent **Approve report** ou **Request changes** (avec un commentaire). Les autres voient "Waiting for review". |
| **Approved** | Une version précise a été approuvée. Les sections sont verrouillées. | Exporter. Pour la modifier, un approbateur la **rouvre** (voir ci-dessous). |
| **Exported** | Un export a été produit. | Télécharger depuis l'Export Center ; soumettre au bailleur. |
| **Submitted** | Envoyé au bailleur ; la version est scellée sous forme d'instantané. | Lecture seule. |

Chaque enregistrement crée une nouvelle version, et les anciennes versions sont conservées dans **Version history**. Si un brouillon plus récent remplace un plus ancien, les anciennes versions deviennent en lecture seule.

## Rouvrir un rapport

Un approbateur (Admin ou Project Manager) peut rouvrir un rapport approuvé, exporté ou soumis depuis le menu **⋯**, avec un motif. Il redevient un **Draft**, son approbation est effacée, et une bannière indique quand et pourquoi. Les sections restent approuvées jusqu'à ce qu'elles soient modifiées. Le rapport est ensuite approuvé de nouveau, selon la règle du second approbateur. Les exports antérieurs et la piste d'audit sont conservés. Voir [Comment rouvrir un rapport approuvé](/support/how-to/reopen-an-approved-report).

## Approbation des sections

Dans un brouillon, chaque **section** peut être approuvée séparément. Les sections approuvées sont verrouillées pour cette version. Modifier une section approuvée, ou la régénérer, la rouvre.

## Statuts des affirmations

Les affirmations factuelles d'une section portent leur propre statut : **Matches evidence**, **Needs a decision**, **Kept with a note**, **Left out** et **Not checked (minor)**.
