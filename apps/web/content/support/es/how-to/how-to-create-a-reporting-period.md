# Cómo crear un período de reporte

Un **período de reporte** es un ciclo de reporte de un proyecto: por ejemplo "informe de avance del 3.er trimestre de 2026". Contiene los valores de los indicadores, las actividades, las evidencias, el relato, el borrador y las exportaciones del período.

## Antes de empezar

El proyecto debe estar **Ready** en su página **Settings → Setup** (carpeta del espacio de trabajo, plantilla de donante revisada, indicadores con línea de base/meta/unidad/frecuencia y un perfil de reporte). Hasta entonces, crear un período está bloqueado y la página **Settings → Setup** te dice qué falta. A los proyectos completados o archivados no se les pueden añadir períodos.

## Pasos

1. Abre **Projects → proyecto → Reports** y haz clic en **Create reporting period**. La página se llama **New report**; para el informe de cierre usa su botón **Final (closing) report** ([cómo](/support/how-to/create-the-closing-report)).
2. Lee el panel **What you can create** de la parte superior: muestra qué tipos de informe están disponibles ahora y, de los demás, por qué y qué hacer en su lugar. Luego elige el **Report type**: Monthly, Quarterly, Semi-annual, Annual, Final, Activity, Situation o Custom. Los informes Activity, Situation y Custom preguntan qué abarcan: **Activity** — marca las actividades de las que trata el informe; **Situation** — el evento, la fecha "as of", opcionalmente la fecha en que empezó el evento (el informe abarca entonces esa ventana), el lugar, un resumen, cifras de población afectada (quién, cifra, fuente, fecha; una fila a medias se marca, no se descarta) y necesidades principales (una por línea, 200 caracteres cada una); **Custom** — un título y una finalidad opcional. Estos informes pueden estar dentro de un período Monthly o Quarterly.
3. Comprueba la **Donor template**. Ya está elegida por ti: una plantilla aprobada escrita exactamente para este tipo de informe, si no la predeterminada de tu proyecto, si no la estructura integrada. La elección dice **· default for this type**. Cámbiala, o elige **Built-in structure (no template)**; tu elección se conserva. Las plantillas no aprobadas se marcan "not approved yet". La plantilla se fija al período (puedes cambiarla después; consulta [Cómo cambiar la plantilla de un informe](/support/how-to/change-a-reports-template)).
4. **Start date** y **End date** se sugieren a partir del tipo de informe y de las fechas del proyecto. Cada período nuevo se encadena tras el anterior y se recorta a la fecha de fin del proyecto. Ajusta si el donante usa otros cortes.
5. **Donor deadline** se calcula a partir del ajuste de plazo de la plantilla cuando lo tiene. Añade un **Internal review deadline** (opcional) anterior al del donante.
6. Guarda.

Los períodos regulares (de Monthly a Annual y Final) no deben solaparse entre sí y deben quedar dentro de las fechas del proyecto. Un informe **Final** cierra el ciclo: créalo para el período de cierre (por ejemplo el último mes), no sobre períodos que ya existen; el [informe de cierre](/support/how-to/create-the-closing-report) guiado lo hace por ti. Para un informe puntual sobre fechas que ya tienen períodos, usa un informe **Custom**.

## Crear todo el calendario con un clic

En un proyecto que reporta **mensual o trimestralmente**, la página de informes muestra **Set up the whole reporting calendar**, por ejemplo *5 periods: Mar 2026 – Jul 2026. The last one (Aug 2026) is the closing report, created from its own steps.* Haz clic en **Create all 5 periods**, o en **Create just the next one** para añadir solo el siguiente período (por ejemplo el de este mes) y dejar el resto para más tarde. Los períodos se crean uno tras otro con las mismas comprobaciones de arriba, cada uno con su plazo del donante. Si uno se rechaza ves cuál y por qué, y los demás se crean igualmente. Ejecutarlo de nuevo nunca crea duplicados.

El último bloque del proyecto no se crea aquí: pertenece al [informe de cierre](/support/how-to/create-the-closing-report). **Auto-create reporting periods** (un ajuste del perfil de reporte, activado por defecto) sigue la misma regla: crea cada período regular una vez terminado su mes y nunca crea el último bloque, para que el informe de cierre aún pueda iniciarse.

## Después de crearlo

El espacio de trabajo del período se abre en **Ready to write this report**. Enumera tres cosas por comprobar, cada una con un botón: **Indicator values** (**Review data** o **Enter data**), **Story answers** (**Answer now**) y **Evidence** (**Add more**). Cuando estés listo, haz clic en **Generate report**. Cada elemento muestra cuán completo está (por ejemplo *24 of 33 verified*), y puedes generar antes de que todo esté en verde: las cifras sin verificar se marcan en el informe. Consulta [Comprender el flujo de reporte](/support/getting-started/reporting-workflow).

## Cancelar un período, restaurarlo o convertirlo en el informe final

En **Reports**, cada período ofrece lo que puede hacerse, para las personas que pueden editar el proyecto:

- **Cancel period**: saca un período del calendario cuando se creó por error. No se elimina nada: sus datos permanecen, y ya no bloquea las fechas, el informe de cierre ni las comparaciones. Los períodos cancelados se enumeran al final de la página. Un período con un informe aprobado o exportado no puede cancelarse; reabre primero el informe si se aprobó por error.
- **Restore period**: devuelve un período cancelado, salvo que otro período cubra ahora sus fechas.
- **Make this the final report**: se muestra en el último período regular (por ejemplo un mes final que se creó como mes regular). Pasa a ser el informe de cierre del proyecto. Esto funciona solo cuando no existe un período posterior, el proyecto aún no tiene informe final y nada del período se ha aprobado.

Cada una de estas acciones queda registrada en el registro de auditoría.

## Estado del período

Not started → In progress → Evidence collection → Draft generated → Under review → Approved → Submitted → Closed. Consulta [Estados de los informes](/support/getting-started/report-statuses).

**Estructura del informe.** Una plantilla de donante es opcional. Sin ella, el informe usa una estructura prediseñada para su tipo. Los informes Activity y Situation solo pueden usar una plantilla de su propio tipo. Las fechas de Activity proceden de las actividades que marcas, las de Situation continúan desde el informe anterior sobre el mismo evento (los informes se numeran #1, #2…), y sus plazos predeterminados son de 7 y 3 días.
