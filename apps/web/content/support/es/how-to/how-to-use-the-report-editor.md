# Cómo usar el editor de informes

El editor de informes es donde lees, editas, compruebas y apruebas el informe. Funciona como un documento normal, con controles al lado.

Ábrelo desde **Projects → proyecto → Reports →** el período de reporte. Es la única página de informe: la antigua "vista clásica" de un informe ya no existe, y los enlaces antiguos a ella abren el editor.

## Las cuatro etapas

Sobre el editor (y en las páginas **Report inputs** y **Export center**) una barra muestra en qué punto está el informe: **Inputs → Story → Draft → Review and export**. Una etapa se marca cuando está hecha, la actual está resaltada y puedes hacer clic en cualquiera. Un botón azul a la derecha siempre nombra el siguiente paso: **Enter and verify the values**, **Answer the story questions**, **Write the draft** o **Review, approve and export**. Cuando todas las etapas están hechas dice **Every stage is done**.

## Disposición

| Área | Qué hace |
|---|---|
| **Top bar** | Período y proyecto, estado (Draft / Under review …), versión y "All changes saved", la píldora de preparación (**72% ready · 3 to do**) con flechas anterior/siguiente, el menú **⋯** y el **botón principal único**. |
| **Outline** (izquierda) | Las secciones del informe con numeración y un recuento de avance (por ejemplo 2/7 aprobadas). **+ Add** una sección, **Reorder** las secciones y abre **Report inputs**. |
| **Document** (centro) | Un documento continuo. Haz clic en una sección para editarla. |
| **Inspector** (derecha) | Detalles de la sección seleccionada: **Statements**, **Sources**, **Chart**, **Comments**, **History**. |

## El botón principal

Siempre muestra lo siguiente que hay que hacer: *Generate report → Review n flagged statements → Approve n remaining sections → Finish n remaining checks → Submit for review → Approve report → Export report.* Solo síguelo.

## Editar texto

- Haz clic en una sección y escribe. La barra de herramientas tiene encabezados, negrita, cursiva, listas, citas, tablas, código y enlaces.
- Los cambios se guardan automáticamente; la barra superior lo confirma. Cada guardado crea una versión.
- Pega desde Word o la web: el formato se limpia al conjunto que admiten todas las exportaciones.
- **Ask AI** (✦) sobre una selección: **Rewrite**, **Shorten**, **Expand** o **Make donor-friendly**. Ves el texto sugerido y eliges si lo aceptas. Nunca añade números.
- **Rewrite with AI** en una sección completa tiene un cuadro opcional **Specific change**, por ejemplo "replace *beneficiaries* with *people reached*". Déjalo vacío para una reescritura general. El texto antiguo permanece en History.
- **¿Ya aprobada, pero necesitas corregir una palabra?** Haz clic en **Edit (reopens section)** en la sección aprobada, cámbiala y guarda. La sección vuelve a revisión y la apruebas de nuevo. No necesitas regenerar. Una sección de resumen se marca si otras secciones cambiaron después de escribirse.
- **↻ Regenerate** reescribe una sección completa (opcionalmente con tu instrucción). Si la IA no puede producir una versión válida, se conserva tu texto actual.

## Comprobar declaraciones

Las declaraciones del texto que hacen afirmaciones factuales se resaltan. En la pestaña **Statements**, cada una es **Matches evidence**, **Needs a decision**, **Kept with a note**, **Left out** o **Not checked (minor)**. Usa el botón de corrección de cifras para aplicar el valor verificado, edita el texto, consérvala con un motivo o déjala fuera.

## Fuentes, gráficos e historial

- **Sources** enumera los archivos de evidencia, actividades y actualizaciones de indicadores en que se apoya la sección; haz clic para abrirlos.
- **Chart** te permite añadir a una sección un gráfico de barras, líneas, circular, área, radar o medidor, y enumera los gráficos que añadiste desde el **Data Center** (actualizar, editar, reordenar, eliminar). Las exportaciones muestran los mismos gráficos. Consulta [Cómo añadir un gráfico a un informe](/support/how-to/add-a-chart-to-a-report).
- **History** muestra cada versión: escrita por la IA, editada por una persona, regenerada, reescrita con IA, cifra corregida a partir de la evidencia o restaurada. Puedes restaurar una versión anterior.

## El menú ⋯

Regenerar todo el borrador, **Reopen for changes** (aprobadores, en un informe aprobado; consulta [Cómo reabrir un informe aprobado](/support/how-to/reopen-an-approved-report)), **Edit data & story** (la página de entradas), **Scan for missing items**, **Version history**, **Export center** y **Keyboard shortcuts**. Los elementos para los que no tienes permiso se ocultan. (El elemento "Switch to classic view" ya no existe.)

## Cuando cambian las entradas

Si cambias valores de indicadores, evidencias o el relato después de generar, un aviso te dice cuántos valores cambiaron y cuántas secciones están afectadas (por ejemplo *22 indicator values changed since this draft was written · 5 sections affected*). Ofrece **Re-check statements only** (conserva tu texto y vuelve a comprobar las cifras), **Rewrite affected sections** (te pide confirmar y luego reescribe cada sección afectada) y **Dismiss**. Una sección de resumen se marca si otras secciones cambiaron mucho después de escribirse.

## Atajos de teclado

**j / k** sección siguiente o anterior, **n / Shift+N** problema siguiente o anterior, **e** editar, **a** aprobar, **?** ayuda. Consulta [Atajos de teclado](/support/reference-keyboard-shortcuts).

## Espacio de trabajo anterior

El espacio de trabajo de informes anterior, más recargado, se retiró en la Versión 4.000. Todos los espacios de trabajo abren ahora este editor; un enlace que termina en `?editor=classic` también lo abre.
