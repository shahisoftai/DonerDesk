# Solución de problemas de creación y edición de informes

## No puedo crear un período de reporte

La creación de un período está bloqueada hasta que el proyecto esté **Ready**. Abre la página **Settings → Setup** del proyecto y despeja cada bloqueo:

| Bloqueo | Solución |
|---|---|
| Espacio de trabajo pendiente o fallido | Espera a que se cree la carpeta, o usa **Retry workspace** / **Repair workspace**. Comprueba que Google Drive esté conectado. |
| Falta el perfil de reporte | Créalo en **Settings → Setup → Reporting profile**. |
| La plantilla no tiene secciones obligatorias revisadas | Abre la plantilla, revisa las secciones y usa **Approve template**. |
| No hay indicadores reportables / configuración de indicadores incompleta | Añade un indicador y define línea de base, meta, unidad y frecuencia en cada uno de los cuantitativos. |

Otros motivos: el proyecto está **Completed** o **Archived**, las fechas se solapan con un período existente, o las fechas quedan fuera de las del proyecto. El panel **What you can create** de la página New reporting period te dice, para cada tipo de informe, si está disponible y por qué no. Casos típicos: un informe **Final** ya cierra tu ciclo (usa un informe **Custom** para uno puntual), o se pidió un informe Final sobre períodos que ya existen (créalo para el período de cierre, o usa el [informe de cierre](/support/how-to/create-the-closing-report) guiado).

## El editor de informes parece vacío

Aún no has generado un borrador. Usa **Generate report** en la tarjeta de lanzamiento. Si no ves el botón, es posible que tu rol no lo permita (debe generarlo un redactor de informes o un gerente de programa).

## Mis cambios no se guardan

- Mira la barra superior: muestra "All changes saved" cuando termina.
- Si se te indica que existe una versión más reciente, otra persona guardó. Recarga para ver sus cambios y rehaz los tuyos.
- Solo se pueden editar borradores. Los informes aprobados o enviados están bloqueados; usa **Request changes** o reábrelos según corresponda.

## "Waiting for review" y no hay botón para aprobar

Solo los administradores y los gerentes de proyecto pueden aprobar. Pídeselo a uno de ellos.

## El botón principal dice "Review n flagged statements"

Abre la pestaña **Statements** y decide sobre cada una: usar el valor de la evidencia, editar, conservar con una nota o dejar fuera.

## "Finish n remaining checks"

Abre **Report checks**. Elementos típicos: verificar datos de indicadores, resolver elementos de la lista de verificación, reescribir o volver a comprobar secciones tras cambiar los datos de entrada, confirmar archivos confidenciales.

## Las secciones están desordenadas o faltan

Usa **Reorder** y **+ Add** en el esquema. Las secciones siguen la plantilla del donante; las secciones de solo orientación se excluyen intencionadamente.

## La IA escribió algo extraño

Consulta [Solución de problemas de generación de informes con IA](/support/troubleshooting/ai-report-generation).

## La exportación está bloqueada

Consulta [Solución de problemas de exportación](/support/troubleshooting/export-issues).
