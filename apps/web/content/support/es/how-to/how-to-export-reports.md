# Cómo exportar informes

Las exportaciones producen los archivos que envías al donante. Proceden del informe aprobado y pasan por el mismo control de calidad que la aprobación.

## Dónde exportar

- Desde el editor de informes, haz clic en el botón principal **Export report** (una vez aprobado el informe), o
- abre el **Export Center** del período (menú ⋯ → Export center) para ver todas las exportaciones y el historial. Se abre con un **Preflight summary** que enumera cada advertencia (cada una con un enlace **Fix this →**) y luego los archivos que puedes seleccionar.

Para compartir un **borrador** antes de la aprobación, usa **⋯ → Download draft**: una copia en Word o PDF, con marca de agua para revisión interna. Nunca es un envío al donante.

## Tipos de exportación

| Tipo | Formato | Notas |
|---|---|---|
| Report | Word (DOCX) y PDF | Sigue la estructura y el formato de la plantilla del donante. Incluye gráficos, tablas y cifras, incluidos los gráficos que añadiste desde el Data Center. La salida de Word con plantilla de donante (rellenada desde el .docx propio del donante) no dibuja gráficos. |
| Indicator table | Excel | Todos los indicadores con valores del período. En los informes **final, anual y semestral** muestra además **This period**, **Life of project to date** y **% of target**, de modo que el archivo coincide con la propia tabla del informe. Un valor que nunca se registró se deja vacío, no se muestra como 0. Una tasa (porcentaje, razón o unidad %) muestra **—** en % de la meta, como en la tabla del informe. |
| Evidence checklist | Excel/documento | Cada elemento de la lista de verificación y su estado. Una copia para el donante enumera solo título, gravedad y estado; las notas de resolución de tu equipo aparecen solo en las copias internas. |
| Evidence pack | ZIP | Informe, tabla de indicadores, lista de verificación y los propios archivos de evidencia seleccionados (carpeta `05_Evidence`) en una estructura numerada. Los archivos que solo están en tu propio Google Drive, o demasiado grandes (150 MB en total), se enumeran en el README como no incluidos. Para los informes finales, anuales y semestrales ofrece **todas las evidencias del proyecto**; para los demás, los archivos del período y de sus actividades. Las marcas del asistente empiezan con los archivos que cita el informe, así que marca los demás que quieras en el ZIP. Los archivos sensibles se dejan fuera salvo que los incluyas. |

Si el donante proporcionó una plantilla de Word, el informe puede representarse en ella (representación nativa del donante); si no, se usa una disposición estándar de DonorDesk.

## ¿Qué copia obtienes?

Una vez que el informe está **Approved** sin problemas abiertos, el primer paso del asistente pregunta **Copy**: **Final copy for the donor** (la predeterminada; sella esta versión y no lleva marca de revisión interna) o **Internal copy** (con marca de agua, nunca para el donante). Un informe con problemas abiertos solo puede descargarse como la copia interna con marca de agua. Si falla el sellado, el asistente muestra el motivo; corrígelo o elige la copia interna.

## Dos tipos de exportación

- **Internal copy** – con marca de agua, para revisión y circulación dentro de tu equipo.
- **Donor submission** – vinculada a una instantánea sellada del informe aprobado. Solo disponible cuando se supera el control.

## El asistente de exportación y el control

El asistente es una **sola pantalla**: el tipo de exportación, la copia, los archivos de evidencia y las advertencias se leen juntos, con **Create export** en la parte inferior. Los archivos de evidencia aparecen como una sola línea (*Evidence files: 12 files included, 3.6 MB. Change*); haz clic para abrir la lista, marcar o desmarcar archivos, o incluir los sensibles.

1. Haz clic en **Export report**. El asistente ejecuta una comprobación **preflight**.
   El asistente muestra **Checked at hh:mm** con un enlace **Re-check**. Las comprobaciones se leen del informe tal como está ahora; si corregiste algo en otra pestaña, haz clic en **Re-check**.
2. Si algo bloquea la exportación ves **Export is blocked** con una lista desplegable. Elementos típicos:
   - Declaraciones materiales sin respaldo
   - Contradicciones numéricas
   - Verificaciones obsoletas
   - Discrepancias de hash de evidencias
   - Violaciones de confidencialidad (fuentes confidenciales/muy sensibles)
   - Requisitos del donante no satisfechos
   - Lagunas de cobertura de aserciones
3. Cada elemento enlaza con el lugar donde lo corriges. También puedes resolver algunos directamente: **Exclude claim**, o **Accept with limitation** con un motivo. Las fuentes confidenciales necesitan la anulación de un administrador o un oficial de subvenciones.
4. Elige el tipo de exportación y confirma. Una notificación te avisa cuando está lista (**Export**).

Las declaraciones que **dejaste fuera** se omiten de los archivos.

## Qué te dice el nombre del archivo

Un archivo de Word o PDF termina en **-final** cuando es la copia sellada para el donante y en **-internal** cuando lleva la marca de agua de revisión interna (por ejemplo `…-v3-internal.docx`). Un informe aprobado exportado para revisión nunca se llama borrador.

## Si la copia del donante no se puede sellar

El mensaje enumera los motivos con palabras, por ejemplo "The donor copy cannot be sealed yet: 2 statements still need a decision." Los requisitos que fija el donante se calculan automáticamente al sellar, así que ya no necesitas hacerlo antes. Corrige los elementos enumerados y vuelve a intentarlo.

## Metas en un informe aprobado

La tabla de indicadores de un informe aprobado (o exportado, o enviado) muestra las líneas de base y las metas del marco tal como estaba **cuando se aprobó el informe**. Si una meta se cambia después, una nueva exportación de ese informe sigue mostrando la antigua, de modo que el archivo siempre coincide con lo que se aprobó. Para exportar con las metas nuevas, reabre el informe y apruébalo de nuevo. También puedes descargar el propio marco como archivo de Word o PDF desde la página Logframe (**Results framework** o **Logframe**, luego **Download Word** o **Download PDF**).

## Descarga e historial

Cada exportación se almacena con su tipo, quién la ejecutó, cuándo, la versión del informe y los archivos incluidos. Encuéntrala en el Export Center y descárgala de nuevo en cualquier momento.

## Consejos

- Verifica primero los datos de los indicadores y las evidencias; eso elimina la mayoría de los bloqueos.
- Si falla la representación con plantilla de donante, comprueba que la plantilla esté **Reviewed** (consulta [Cómo subir una plantilla de donante](/support/how-to/upload-donor-template)).
- Consulta [Solución de problemas de exportación](/support/troubleshooting/export-issues).
