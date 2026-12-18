# Cómo subir evidencias

Las evidencias son la prueba que respalda tus números: hojas de asistencia, fotos, listas de distribución, informes de seguimiento, etc. Roles que pueden subir: Admin, Project Manager, M&E Officer, Grants Officer, Field Officer y Compliance Officer.

Abre **Projects → tu proyecto → Evidence** (o **Reports → Evidence** en el menú izquierdo para todos los proyectos; un Field Officer tiene **Evidence** en el propio menú izquierdo).

## Dónde van los archivos

Tu espacio de trabajo almacena las evidencias en uno de dos lugares (se elige en **Settings → Setup → Connect Google Drive**):

- **Tu propio Google Drive** (recomendado). Las subidas van a la carpeta **Evidence** del proyecto en tu Drive, y DonorDesk conserva un enlace. Estos archivos no cuentan para tu cuota de almacenamiento de DonorDesk.
- **Almacenamiento de DonorDesk** (opción de pago). DonorDesk almacena los archivos y cuentan para el límite de almacenamiento de tu plan.

## Subir archivos

1. Haz clic en **Upload evidence**.
2. Suelta archivos en el área de subida o haz clic para examinar. En un teléfono, haz clic en **Take a photo** para abrir la cámara; cada foto se nombra con la hora en que se tomó (por ejemplo *photo-20270312-141502.jpg*), de modo que varias fotos nunca chocan. Puedes seleccionar **varios archivos a la vez**; cada uno se sube por separado en la **Upload queue**. Abrir el formulario desde el botón **Add evidence** de una actividad (o desde el propio formulario de la actividad) deja la actividad ya elegida.
3. Para cada archivo define:
   - **Evidence title**
   - **Evidence type** – Attendance sheet, Photo, Distribution list, Training record, Field visit report, Monitoring report, Kobo/ODK export, Procurement document, Approval document, Beneficiary list, Meeting minutes, Case study, Financial document, Supplier document, Donor communication u Other
   - **Reporting period**: normalmente no necesitas definirlo. Cuando eliges una actividad, el archivo toma **el período de esa actividad** y el formulario lo dice ("taken from the activity"). Elige un período tú mismo solo para un archivo que no pertenece a ninguna actividad.
   - **Confidentiality** – Public, Internal, Sensitive o Highly sensitive
   - **Location** (opcional)
   - **Use as proof for** (opcional): elige la **actividad** y/o el **indicador** que respalda el archivo. Para un indicador, elige también el período de reporte. El archivo se adjunta de inmediato, de modo que los informes lo usan como prueba; no necesitas un segundo paso. Si el indicador aún no tiene valor para ese período, el archivo se adjunta automáticamente cuando el valor se guarda por primera vez.
4. Guarda. Se lee el texto de los documentos para que el AI Reporter pueda citarlos.

### Vincular un archivo que ya está en Google Drive

Elige **Or link an existing Google Drive file**, pega un enlace para compartir (por ejemplo `https://drive.google.com/file/d/.../view`) o un ID de archivo, y guarda. No se copia nada.

## Sugerencias de etiquetas de IA

Tras la subida, DonorDesk sugiere etiquetas (tipo de evidencia, actividad o indicador relacionados, período, un resumen breve y advertencias de sensibilidad). Abre la revisión de etiquetas del archivo para aceptar, editar o rechazar cada sugerencia. Las etiquetas solo son definitivas cuando las apruebas. El etiquetado con IA nunca consume créditos de informes con IA.

## Vincular evidencias a actividades e indicadores

Un archivo cuenta como **prueba** en los informes una vez que está **adjunto** a una actividad o a un valor de indicador. Elegir "Use as proof for" al subir lo adjunta de inmediato; los archivos soltados en el formulario de la actividad se adjuntan solo a esa actividad y a su período (tipo "Other", titulados por el nombre del archivo), no a un indicador. Para probar un valor de indicador, sube mediante **Upload evidence** y elige el indicador en "Use as proof for". Un archivo puede vincularse a varios.

Cada página de actividad e indicador tiene un panel **Supporting evidence**. Enumera sus archivos, marca cada uno **Used in reports** (adjunto) o **Tagged only**, y muestra qué declaraciones del informe lo citan. Haz clic en **Suggest links** para ver posibles coincidencias según los títulos y confirma las que quieras (puede que no encuentre ninguna; entonces vincula subiendo de nuevo con el indicador elegido). La evidencia vinculada es lo que respalda las cifras de los informes y lo que cuenta la lista de verificación.

**¿Qué informes usan un archivo?** Un informe mensual o trimestral usa los archivos de su propio período y de sus actividades. Un informe **final, anual o semestral** expone el avance desde que empezó el proyecto, así que usa **todas las evidencias verificadas del proyecto**. El panel de entradas del informe, el asistente de exportación y el borrador de IA usan la misma regla, de modo que los números coinciden. En la propia página del archivo ves **Uploaded** (el día en que se añadió) y, si diste una, **Date of activity**.

La lista de evidencias muestra cuántos archivos coinciden (por ejemplo *21–40 of 133*) y los recorre por páginas.

## Por qué se sugiere un archivo para un vínculo

**Suggest links** ahora dice por qué: "the file name or title mentions 'mentorship visits'", "same activity node in the logframe" o "the activity this file belongs to records this indicator". No se vincula nada hasta que confirmes.

## Vincular o cambiar lo que prueba un archivo

Abre un archivo para ver **Supports**: la actividad a la que pertenece y el valor del indicador (indicador y período de reporte) que prueba. Vincula o elimina cualquiera de ellos allí; se aplica la misma regla que en el formulario de subida.

## Verificar muchos archivos a la vez

En la lista de Evidence, marca archivos (o **Select all awaiting verification on this page**) y pulsa **Verify selected**. Cada archivo recibe su propio resultado, de modo que uno que no puede verificarse se nombra en lugar de esconderse en un total.

## Verificar evidencias

Los revisores (Admin, Project Manager, M&E Officer, Compliance Officer) abren el archivo y cambian su estado. Consulta [Verificación de evidencias](/support/getting-started/evidence-verification).

## Confidencialidad e informes

Los archivos **Sensitive** y **Highly sensitive** se excluyen de la redacción con IA. Si una declaración de un informe cita uno de todos modos, el control de exportación la bloquea hasta que un administrador o un oficial de subvenciones confirme que puede compartirse.

## Importación masiva

Para registrar muchos archivos a la vez usa la plantilla de Excel de evidencias (**Download template** en la página Evidence) e impórtala. También puedes elegir archivos del panel de la carpeta de almacenamiento del proyecto y usar **Link as evidence**.

Consulta también [Solución de problemas de subida de evidencias](/support/troubleshooting/evidence-upload).
