# Cómo actualizar valores de indicadores

Los valores de los indicadores se introducen **por período de reporte**, en una pantalla tipo hoja de cálculo llamada **Report inputs**, o uno a uno con **Record**.

Quién puede introducir valores: Admin, Project Manager y M&E Officer. Quién puede verificar: Admin, Project Manager y M&E Officer.

## Forma rápida: un número desde cualquier parte

Para una sola cifra no necesitas abrir el informe. Haz clic en **+ Record** en la barra superior (o usa la página **Data → Enter data** del proyecto), elige **A number** y sigue [Cómo registrar un número, una actividad, un archivo o un gasto](/support/how-to/record-data). Averigua el período de reporte a partir de la fecha que eliges.

## Abrir la pantalla de entrada completa

1. Ve a **Projects → proyecto → Reports** y abre el período de reporte. La barra superior del informe muestra cuatro etapas: **Inputs → Story → Draft → Review and export**, con un botón azul para el siguiente paso. Haz clic en **Inputs** o, en **Ready to write this report**, haz clic en **Review data** junto a **Indicator values**.
2. La página se llama **Report inputs**. Tiene tres pestañas: **Indicators** (con cuántos están verificados), **Story** y **Files**. Estás en **Indicators**.

Si aún no hay un período de reporte, crea uno primero ([Cómo crear un período de reporte](/support/how-to/create-a-reporting-period)).

La línea **Entry closed on …** (o **Entry opens/closes …**) muestra la ventana de entrada. **Change the entry window** la ajusta (gestores de proyecto y administradores). Quienes pueden verificar valores no están sujetos a la ventana.

## Dos vistas: Sheet y Form

En **View**, elige cómo quieres trabajar.

- **Sheet** es como una hoja de cálculo, ideal para muchas filas. Columnas: **Code**, **Indicator**, meses anteriores, **Baseline**, **Target**, **Last period**, **This period**, **Cumulative**, **Notes**, **Data source**, **% of target**, **Status**. Haz clic en una celda y escribe. Las teclas de flecha y Tab se mueven entre celdas. Puedes pegar directamente un bloque de celdas de Excel y usar **Fill down**, **Clear**, **Undo** y **Redo**. **Find** y **Go to** saltan a un indicador, **Show** filtra filas (por ejemplo solo las cifras aún vacías), y **Columns**, **Row height** y **Zoom** cambian el aspecto. Marca **Save automatically** para que los borradores se guarden un par de segundos después de tu último cambio. Las celdas que no puedes cambiar (verificadas, calculadas o cerradas) están bloqueadas.
- **Form** es una fila por indicador con **Period achievement**, **Cumulative**, **Comments**, **Data source**, un botón **Breakdown (n)** y **Not applicable this period**.

## Por indicador o por lugar

Sobre las cifras, **By indicator** muestra una fila por indicador (las vistas Sheet y Form de arriba). **By place** muestra una fila por lugar y una columna por cada indicador medido por lugar, con una fila **Total** al final. Escribe en una celda o pega un bloque copiado de Excel: se rellena hacia la derecha y hacia abajo y omite las celdas grises. Las celdas grises están bloqueadas o no se miden en ese lugar (—). Haz clic en **Save changes**; solo se envían las celdas que cambiaste y el total de cada indicador se suma a partir de los lugares.

**Download Excel** da el mismo diseño como libro, una pestaña por nivel de lugares. Rellena las celdas sombreadas y usa **Upload Excel**. El archivo se comprueba primero: si alguna celda es incorrecta no se importa nada y se enumera cada problema. Si no, ves cuántas cifras cambiarán, y no se guarda nada hasta que haces clic en **Apply the file**. Una celda vacía deja la cifra almacenada tal como está.

Si otra persona cambió una cifra desde que abriste la página, tu guardado se rechaza y la nombra; haz clic en **Reload** para ver su cifra. DonorDesk recuerda en este dispositivo qué vista usaste por última vez. Más en [Cómo registrar una cifra por cada lugar](/support/how-to/record-figures-by-place).

## Introducir valores

1. Cada fila es un indicador. Escribe el valor de **este período** y, cuando corresponda, la **data source** y una nota.
2. Si el indicador tiene un **desglose** (el botón **Breakdown** aparece en su fila), introduce los valores por categoría (por ejemplo Female / Male); en los indicadores Number y Currency cada dimensión debe sumar el total.
3. Si un indicador no se aplica este período, elige **Not applicable** y da un motivo. No se cuenta como un vacío ni como 0.
4. Deja un valor **vacío** si no se midió. Un valor vacío nunca se guarda como 0.
5. Haz clic en **Save all**. Los valores se guardan como borradores. Cada indicador tiene un valor por período, así que guardar de nuevo lo actualiza.
   - **Same as last period (n)** aparece bajo un valor vacío cuando el indicador tuvo un valor el período pasado; haz clic para repetir esa cifra.
   - En los indicadores cuyos valores **se suman** (cálculo *Sum of period values*), la casilla **Cumulative** se rellena sola: el total acumulado del período pasado más lo que escribiste. Si escribes tu propia cifra acumulada, nunca se reemplaza.
   - La **data source** se arrastra del último período, así que solo la cambias cuando cambia.
6. Haz clic en **Submit for review (n)** para entregar los valores que tienen una cifra. Si tu proyecto usa **simple review**, la entrega y la verificación se hacen por ti al guardar y cuando hay un archivo adjunto.
7. Si puedes verificar valores, haz clic en **Verify all (n)** (o **Verify selected**). Las filas que no pueden verificarse se enumeran con el código del indicador y el motivo; las demás se verifican igualmente. Si el motivo es que un valor necesita un archivo detrás, el mensaje tiene un botón **Attach the files**: abre un panel donde eliges un archivo para cada valor; cada archivo se sube para este período e indicador, se verifica (si puedes verificar archivos) y el valor se verifica en el mismo paso. Un verificador también puede **devolver valores** con un motivo, o usar **Reopen verified (n)** para devolver valores verificados a "needs correction" (el informe aún no debe estar aprobado).

Bajo cada indicador, la insignia muestra si su **cálculo está confirmado**. Consulta [Comprender indicadores y metas](/support/getting-started/indicators-and-targets).

Si bajo una fila aparece una nota como *Linked activities record 412 participants; the indicator says 380*, es solo un aviso para comprobar: las personas pueden asistir a más de una actividad, de modo que las cifras pueden diferir legítimamente.

## Ver todos los meses a la vez

El **Data Center** (**Projects → proyecto → Data**) muestra todos los períodos en una hoja, permite descargarla como Excel o CSV y puede importar valores de vuelta desde un archivo. Consulta [Cómo usar el Data Center](/support/how-to/use-the-data-center).

## Importar en lugar de escribir

- **Google Sheets:** haz clic en **Import from Google Sheet** y pega la URL de la hoja. La hoja debe estar compartida con la cuenta de Google conectada y tener una fila de encabezado con el código del indicador y el logro del período (las columnas de acumulado, comentarios y fuente de datos son opcionales). Los valores se aplican a la cuadrícula; revísalos y pulsa **Save all** para conservarlos. **Download Excel** e **Import Excel** hacen lo mismo con un libro: el libro tiene comprobaciones desplegables y una celda vacía sigue vacía. Consulta [Cómo importar desde Google Sheets](/support/how-to/import-from-google-sheets).
- **Excel o CSV de todos los períodos:** descarga la hoja de datos desde el **Data Center**, rellena las columnas sombreadas e impórtala; una vista previa muestra primero cada cambio. Los valores verificados nunca se sobrescriben.
- **Otro archivo:** abre **Projects → proyecto → Data → Import**, elige **Indicator values** y sigue la pantalla. Toda importación comprueba cada fila antes de guardar nada. Consulta [Cómo incorporar datos](/support/how-to/bring-in-data).

## Verificar

Cada actualización pasa por una **verification pipeline**:

| Estado | Significado |
|---|---|
| Draft | Introducido pero no entregado. |
| Submitted | Listo para un revisor. |
| Verified | Comprobado frente a la evidencia. Solo los valores verificados se tratan como hallazgos verificados en los informes. |
| Needs correction | El revisor pidió una corrección (con un motivo). |
| Rejected | No aceptado. |

Verifica un valor, o usa **Verify all**, desde la cuadrícula; solicita una corrección desde la cuadrícula o la página del indicador. El informe usa datos verificados para construir tablas, gráficos y comparaciones, y las cifras sin verificar se marcan en el informe.

## Vincular evidencias

Adjunta evidencias al valor para que los revisores y el AI Reporter puedan citarlas. Consulta [Cómo subir evidencias](/support/how-to/upload-evidence).

## Historial

Abre un indicador para ver el **history** de cada actualización: valor, quién lo introdujo, las decisiones de verificación y los comentarios.

## Consejos

- Introduce solo el valor de **este período**; el ajuste de cálculo se encarga de los totales acumulados o sumados.
- Los datos verificados que cambian después pasan a ser **stale**, y se te pide verificarlos de nuevo.
