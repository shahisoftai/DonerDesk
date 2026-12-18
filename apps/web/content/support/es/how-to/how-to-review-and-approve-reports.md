# Cómo revisar y aprobar informes

La revisión ocurre en el **editor de informes** con formato de documento. Esta guía cubre los pasos de quien escribe, y luego los del revisor.

## Quién puede hacer qué

| Acción | Roles |
|---|---|
| Generar y editar | Admin, Project Manager, M&E Officer, Grants Officer |
| Decidir sobre declaraciones marcadas | Admin, Project Manager (gestores de informes) |
| Aprobar secciones y aprobar el informe | Admin, Project Manager |
| Exportar | Admin, Project Manager, Grants Officer, Viewer |
| Anular un problema de confidencialidad | Admin, Grants Officer |
| Comentar | Todos excepto Viewer |

> **¿Necesitas cambiar un informe tras su aprobación?** Un aprobador puede reabrirlo con un motivo desde el menú **⋯**. Vuelve a borrador, solo las secciones que cambies necesitan aprobarse de nuevo y el informe se aprueba otra vez. Consulta [Cómo reabrir un informe aprobado](/support/how-to/reopen-an-approved-report).

## Quien escribe: preparar el borrador

1. Abre **Projects → proyecto → Reports → el período**.
2. Sigue el **botón principal** de la parte superior derecha. Siempre muestra el siguiente paso:

| Botón | Qué significa |
|---|---|
| Generate report | Aún no hay borrador. |
| Review *n* flagged statements | La IA escribió algo que la evidencia no respalda. Salta a la primera. |
| Approve *n* remaining sections | Lee cada sección y apruébala. Las secciones aprobadas quedan bloqueadas para esta versión. |
| Finish *n* remaining checks | Abre el panel **Report checks** (datos de indicadores sin verificar, elementos de la lista de verificación, resumen obsoleto, archivos confidenciales por confirmar). |
| Submit for review | Todo está despejado. |

3. Usa **j / k** para moverte entre secciones y **n** para el siguiente problema (pulsa **?** para ver todos los atajos).

### Declaraciones marcadas

Abre una sección y la pestaña **Statements**. Para cada declaración marcada **Needs a decision**, elige:

- **Use the evidence value** (aplica el valor verificado al texto),
- **Edit the wording** tú mismo,
- **Keep with a note** (indica por qué es aceptable), o
- **Leave out** (se elimina de las exportaciones).

Las declaraciones menores se marcan **Not checked (minor)**. Puedes resolver muchas a la vez con la resolución masiva.

El panel de revisión agrupa las declaraciones marcadas según qué tipo de problema son:

- **Needs fixing:** una cifra no concuerda con tus datos verificados o evidencias. Corrige el texto o los datos. Estas siempre bloquean la aprobación.
- **Needs your decision:** algo sobre la evidencia (por ejemplo confidencialidad o un archivo modificado) necesita que una persona decida.
- **We could not confirm:** declaraciones interpretativas que el verificador no pudo vincular a una fuente. No son necesariamente erróneas. Léelas y luego usa **Accept the *n* unconfirmed statements and approve** en esa sección: escribe un motivo breve (al menos 10 caracteres), que queda registrado con cada declaración aceptada, y la sección se aprueba si nada más la bloquea. Los errores de cifras nunca se aceptan de este modo.

Los códigos técnicos de motivo nunca se muestran; cada marca da su motivo con palabras sencillas.

### Corregir una sección aprobada

Una sección aprobada aún puede editarse: haz clic en **Edit (reopens section)**. Guardar reabre esa sección para revisión, lo registra en el registro de auditoría y conserva el texto anterior en History. Apruébala de nuevo cuando estés conforme. Un informe que ya está **Approved** en conjunto está bloqueado: un revisor lo devuelve con **Request changes**.

### Después de las ediciones

Editar texto o cambiar datos puede hacer obsoletas las comprobaciones anteriores. DonorDesk vuelve a comprobar las secciones afectadas; un aviso **Inputs changed** ofrece **Re-check statements only** (reevalúa las declaraciones, nunca el texto ni las tablas) y **Rewrite affected sections** (te pide confirmar y luego reescribe esas secciones a partir de los datos actuales para que las tablas y cifras recojan los valores nuevos; el texto antiguo permanece en History). Generar un primer borrador mientras ningún valor de indicador está verificado te pide confirmar. Una sección de resumen muestra una advertencia si otras secciones cambiaron mucho después de escribirse.

## Enviar a revisión

Haz clic en **Submit for review**. El estado del informe pasa a **Under review** y se avisa a los revisores.

## Revisor: aprobar o pedir cambios

1. Abre el informe desde la **Inbox** o **Reports**.
2. Lee las secciones; añade comentarios en la pestaña **Comments** de la sección.
3. Elige:
   - **Approve report** – confirma la aprobación de esta versión. Si quedan problemas bloqueantes se te avisa y solo puedes aprobar de todos modos si tienes la autoridad.
   - **Request changes** – escribe qué hay que corregir. El informe vuelve a quien lo escribió (notificación **Report returned**).

Los usuarios que no pueden aprobar ven "Waiting for review".

## Segundo aprobador

En **Settings → Setup → Reporting profile → Approval**, "A second person must approve reports" impide que quien escribió un informe lo apruebe; el mensaje nombra qué hacer (asignar un gerente de proyecto o un oficial de M&E en **Team**). Está desactivado por defecto: si trabajas solo puedes aprobar tu propio informe, y el registro de auditoría lo anota como autoaprobación.

## Después de la aprobación

La versión aprobada queda bloqueada. Usa **Export report** para abrir el asistente de exportación. Consulta [Cómo exportar informes](/support/how-to/export-reports). Cada aprobación, decisión y exportación queda registrada en el [registro de auditoría](/support/how-to/use-the-audit-trail).

### Quién puede aprobar

Cuando el proyecto exige un segundo aprobador, quien escribió el informe no ve un botón **Approve report**; una nota dice que está esperando a otro gerente de proyecto u oficial de M&E. Un bloqueo titulado **A confidentiality check is still open** significa que un elemento de la lista de verificación sobre datos sensibles sigue sin resolverse: usa **Open the checklist item** y resuélvelo.
