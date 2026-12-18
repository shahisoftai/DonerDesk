# Solución de problemas de configuración de proyectos

## Dónde mirar

Abre la página **Settings → Setup** del proyecto. Muestra el estado (Not started, In progress, Ready, Action required), una lista de verificación y una lista de **Blockers** con enlaces **Fix**.

## "New project" está bloqueado

- Solo los administradores pueden crear proyectos.
- Es posible que hayas alcanzado el límite de proyectos activos de tu plan. Archiva un proyecto terminado o mejora tu plan ([Planes y límites](/support/account-billing/plans-and-limits)).

## El proyecto dice "Draft — activate to report"

Los proyectos nuevos empiezan como borradores. Haz clic en **Activate project** en el aviso en la parte superior del proyecto (necesitas permiso para editarlo). Un proyecto en pausa muestra **Resume project** y uno archivado **Restore project**.

## Una solicitud de configuración falla con "Validation failed"

El mensaje ahora nombra el campo y lo que se espera, por ejemplo *acknowledged: Send {"acknowledged": true} to confirm the setup.* Corrige el campo indicado y vuelve a intentarlo.

## "A project with the code … already exists in this workspace"

Los códigos de proyecto son únicos en un espacio de trabajo. El asistente te avisa en cuanto escribes un código ya usado en **Project and team** (y de nuevo en **Review and launch**, donde **Start the project** espera hasta que se cambie). Si aun así ves el mensaje al lanzar, vuelve a **Project and team**, cambia el código del proyecto y vuelve a iniciar el proyecto. No se crea nada dos veces: iniciar es seguro de repetir.

## "Choose which result … measures"

El asistente no colocó un indicador de la biblioteca bajo un resultado porque ninguno de tus resultados encaja con su redacción (por ejemplo, un indicador de educación en un proyecto de agua). Abre **Indicators** y elige un resultado en el cuadro **Measures** de ese indicador. En un proyecto existente, el mismo indicador se omite con "Choose where it goes": elige un resultado al añadirlo.

## "Use the starting answers" no rellenó nada

Solo rellena lo que está vacío, así que no hace nada cuando todo lo que ofrece ya está respondido. Si otro guardado se estaba ejecutando al mismo tiempo, lo intenta de nuevo por sí solo. El botón espera hasta que el borrador esté listo (por ejemplo mientras aún se leen documentos).

## "The request timed out" al leer mis documentos
Cada archivo se guarda en tu Google Drive uno tras otro antes de que el asistente lo lea, así que varios archivos tardan más que uno. El asistente ahora espera hasta unos 100 segundos. Si aun así se agota el tiempo, elige menos archivos (tres hojas de cálculo se leen bien juntas) y luego introduce los lugares y el presupuesto en sus propias diapositivas. Asegúrate de que Google Drive siga conectado en Settings; una conexión caducada da un mensaje distinto y te pide reconectar.

## Mi plan de trabajo se repite cada mes pero solo se creó el primer mes
Pon una columna **Repeats** (Weekly o Monthly) en la hoja del plan de trabajo antes de leerla. La diapositiva Work plan dirá entonces "Repeats every month until the project ends" en esas filas y el lanzamiento planifica cada mes hasta la fecha de fin. Una repetición aún no se define a mano en el asistente; si a una fila le falta, corrige la hoja y léela de nuevo, o añade después los meses siguientes con **Plan → Work plan → Import a sheet** (usa fechas del mes siguiente y Repeats = Monthly; las filas que ya existen se omiten, nunca se duplican). Los responsables nombrados en la hoja no se leen de un documento: elige cada responsable en la diapositiva.

## Setup dice "44 reportable of 55"
Un indicador cuantitativo necesita un valor inicial, una meta, una unidad y una frecuencia para contar como reportable. La línea ahora indica qué falta, por ejemplo "11 need a starting value." Abre los indicadores y completa lo que falta. Las tasas que marcaste como "No starting value" en el asistente se cuentan como sin valor inicial hasta que des uno.

## Perdí mis respuestas del asistente

El avance del asistente se guarda como borrador en tu navegador. Vuelve a abrir **New project** en el mismo dispositivo y navegador.

## La carpeta del espacio de trabajo del proyecto está pendiente o falló

1. Asegúrate de que Google Drive esté conectado (**Settings → Workspace setup**).
2. En la página **Settings → Setup** del proyecto haz clic en **Retry workspace**. Si las carpetas están parcialmente creadas, haz clic en **Repair workspace**.
3. Si sigue fallando, reconecta Drive y reintenta, o escribe a support@donordesk.online.

## Setup sigue en "Action required"

La preparación se calcula a partir de datos vivos. Vuelve atrás si se elimina algo necesario. Corrige los bloqueos enumerados:

- **Plantilla del donante** – necesita al menos una sección obligatoria revisada ([sube y aprueba una](/support/how-to/upload-donor-template)).
- **Indicadores** – al menos uno, y cada indicador cuantitativo necesita línea de base, meta, unidad y frecuencia.
- **Perfil de reporte** – créalo en la página del perfil.

La asignación del equipo es recomendable pero no bloquea.

## No puedo editar fechas ni presupuesto

Usa **Settings → Project settings** del proyecto (administrador o gerente de proyecto). Se rechaza cambiar fechas que invaliden períodos de reporte existentes.

## Proyectos archivados o completados

A los proyectos completados no se les pueden añadir períodos; los proyectos archivados son de solo lectura. Usa **Restore project** en Settings para los archivados.

## Problemas con el proyecto de demostración

El proyecto de demostración no cuenta contra tu plan. Si el recorrido no inicia o no se reanuda, actualiza la página o elimina el proyecto de demostración desde su aviso y empieza de nuevo.
