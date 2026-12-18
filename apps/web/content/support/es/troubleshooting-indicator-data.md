# Solución de problemas de datos de indicadores

## No puedo introducir valores

- Necesitas permiso: administrador, gerente de proyecto u oficial de M&E.
- El período debe existir. Abre el período de reporte y haz clic en **Enter data** (o **Review data**) junto a **Indicator values**.
- Si el informe ya está aprobado, los valores están bloqueados para esa versión.

## "Could not save indicator data"

Revisa en cada fila los campos obligatorios y que los números sean válidos (un porcentaje debe ser un número, un indicador Yes/No debe ser sí o no). Corrige las filas marcadas y pulsa **Save all** de nuevo.

## Falta el botón Breakdown de un indicador

El desglose es un ajuste del indicador. Abre el indicador, marca **Record a breakdown by sex, age group and disability** en **Edit indicator** y guarda. Está activado por defecto en los indicadores que cuentan personas.

## No puedo cambiar el tipo de un indicador, moverlo ni eliminarlo

- El **tipo** queda bloqueado una vez que se registra un valor. Archiva el indicador y añade uno nuevo.
- **Move** y **Remove** se rechazan cuando el indicador se usó en un informe **aprobado**. Pide a un revisor que devuelva el informe con **Request changes**.
- Consulta [Cómo corregir, mover o eliminar un indicador](/support/how-to/fix-or-remove-an-indicator).

## Un indicador desapareció

Probablemente se eliminó y se archivó (tenía valores). Abre **Plan → Results framework** y busca en **Archived indicators**; haz clic en **Restore** para recuperarlo. Si la restauración dice que otro indicador usa el mismo código, cambia primero uno de los códigos.

## Errores de desglose

En los indicadores **Number** y **Currency**, cada dimensión (por ejemplo mujeres + hombres) debe sumar el valor del período. Corrige las categorías o el total. Los indicadores de porcentaje no necesitan sumar.

## Falló la importación desde Google Sheets

- "Could not read the spreadsheet" – comparte la hoja con la cuenta de Google conectada y comprueba la URL.
- La hoja necesita una fila de encabezado con una columna de **código del indicador** y otra de **logro del período**; los códigos deben coincidir exactamente con DonorDesk.
- Los valores importados solo se aplican a la cuadrícula. Pulsa **Save all** para conservarlos.

## El informe solo "describe" un indicador y nunca dice si va por buen camino

Su cálculo no está confirmado. Busca **Calculation needs review** en la página del logframe y haz clic en **Confirm calculation** (o **Confirm all**). Una tasa calculada sin numerador ni denominador no puede confirmarse como se sugiere: elige ambos indicadores, o elige **latest reported value** si tu equipo reporta la tasa directamente.

## "Not calculable" para un porcentaje o una razón

Define los indicadores numerador y denominador en la página del indicador y usa **Save calculation**.

## Un valor verificado volvió a no verificado o "stale"

La verificación está ligada al valor y a la evidencia del momento. Si cambió alguno de los dos, DonorDesk te pide que verifiques de nuevo. Verifica desde la cuadrícula o desde la **Verification pipeline** del indicador.

## Mi valor fue devuelto ("Needs correction")

El revisor dejó un motivo. Corrige el valor o adjunta una evidencia mejor y vuelve a enviarlo.

## El avance parece incorrecto

- Comprueba que la línea de base y la meta sean números (si no, no se puede dibujar el avance).
- Comprueba **Reporting basis** y **Direction of progress**.
- Revisa **History** para ver entradas anteriores.

## Los informes muestran cifras distintas de las de la cuadrícula

Los informes usan datos **verificados**. Verifica los últimos valores y luego usa **Rewrite affected sections** en el aviso "Inputs changed". **Re-check statements only** no cambia tablas ni texto, así que no corregirá una tabla construida antes de verificar los valores.
