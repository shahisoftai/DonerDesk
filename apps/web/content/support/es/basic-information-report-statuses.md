# Comprender los estados de los informes

DonorDesk registra dos cosas: el estado del **período de reporte** y el estado del **borrador del informe** que contiene.

## Estado del período de reporte

| Estado | Significado |
|---|---|
| Not started | El período existe pero no ha comenzado el trabajo. |
| In progress | Se están introduciendo datos. |
| Evidence collection | Se están reuniendo evidencias. |
| Draft generated | Existe un borrador del informe. |
| Under review | El borrador se envió a revisión. |
| Approved | El informe fue aprobado. |
| Submitted | El informe se envió al donante. |
| Closed | El período ha terminado. |

## Estado del borrador del informe

| Estado | Significado | Qué puedes hacer |
|---|---|---|
| **Draft** | Se está redactando y editando. | Editar, regenerar secciones, decidir sobre declaraciones marcadas, aprobar secciones, enviar a revisión. |
| **Under review** | Enviado a un revisor. | Los revisores con derechos de aprobación pueden **Approve report** o **Request changes** (con un comentario). Los demás ven "Waiting for review". |
| **Approved** | Se aprobó una versión concreta. Las secciones quedan bloqueadas. | Exportar. Para cambiarlo, un aprobador lo **reabre** (ver abajo). |
| **Exported** | Se generó una exportación. | Descargar desde el Export Center; enviar al donante. |
| **Submitted** | Enviado al donante; la versión se sella como instantánea. | Solo lectura. |

Cada guardado crea una versión nueva y las anteriores se conservan en **Version history**. Si un borrador más reciente sustituye a uno anterior, las versiones antiguas pasan a ser de solo lectura.

## Reabrir un informe

Un aprobador (administrador o gerente de proyecto) puede reabrir un informe aprobado, exportado o enviado desde el menú **⋯**, indicando un motivo. Vuelve a ser un **Draft**, se borra su aprobación y un aviso muestra cuándo y por qué. Las secciones siguen aprobadas hasta que se editan. Después el informe se aprueba de nuevo, bajo la regla del segundo aprobador. Se conservan las exportaciones anteriores y el registro de auditoría. Consulta [Cómo reabrir un informe aprobado](/support/how-to/reopen-an-approved-report).

## Aprobación de secciones

Dentro de un borrador, cada **sección** puede aprobarse por separado. Las secciones aprobadas quedan bloqueadas para esa versión. Editar o regenerar una sección aprobada la reabre.

## Estados de las declaraciones

Las declaraciones factuales de una sección tienen su propio estado: **Matches evidence**, **Needs a decision**, **Kept with a note**, **Left out** y **Not checked (minor)**.
