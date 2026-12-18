# Cómo usar el Data Center

El **Data Center** muestra en un solo lugar cada valor de indicador de un proyecto, en todos sus períodos de reporte. Úsalo para ver todos los meses a la vez, detectar huecos, descargar toda la hoja, rellenar muchos valores en Excel e importarlos de nuevo, y crear gráficos para tus informes.

Abre **Projects → tu proyecto → Data** (la página **Data Center** es la primera de la fila bajo las pestañas). Cualquiera que pueda ver el proyecto puede verlo y descargarlo. Importar necesita el derecho de introducir valores de indicadores (Admin, Project Manager, M&E Officer).

El Data Center tiene estas pestañas: **Indicator data**, **By place**, **Quick chart**, **Finance** (cuando las finanzas están activadas) e **Import / export**. Los botones sobre ellas abren las herramientas hermanas del proyecto: **Chart Studio**, **Map** y **Bring in data**. Las demás páginas de Data están en la fila bajo las pestañas del proyecto: **Enter data**, **Import**, **Forms** y **Datasets** (una vez que el proyecto tiene uno), y en **More**: **Data tables** (el antiguo *Report builder*), **Charts** y **Maps**.

## By place

La pestaña **By place** lee cada resultado en los lugares que eliges. En **Show results for**, elige **Country**, **State or province**, **District or locality**, **Sub-district** o **Community or site**. Las cifras de una localidad cuentan para su estado y su país, y un lugar que no registró nada nunca se muestra como cero.

Los resultados aparecen aquí solo cuando los valores se registraron **con un desglose por ubicación**. Si no, la pestaña dice *No result of this project has been recorded by place yet* y los enumera en **Not recorded by place**: aparecen solo como totales del proyecto. Para rellenarla, introduce un desglose por ubicación al registrar un valor ([Cómo actualizar los valores de los indicadores](/support/how-to/update-indicator-values)). Consulta también [Cómo analizar lugares en un mapa](/support/how-to/analyse-places-on-a-map).

## Indicator data

Dos disposiciones, que se cambian en la parte superior:

- **By period** tiene los indicadores en vertical y una columna por período de reporte. Elige qué mostrar: **Period value**, **Cumulative value**, **% of target** o **Variance from scheduled target**.
- **List** tiene una fila por indicador y período, con el valor del período, el valor acumulado, el % de la meta, el estado de verificación y la fuente de datos.

Acota lo que ves con **Find indicator** (código o nombre), **Level** (objetivo general, efecto, producto, actividad) y, en la lista, **Period**.

Cosas que conviene saber:

- Una celda vacía muestra **—**. Significa que no hay nada registrado. Nunca se cuenta como 0.
- Los indicadores de porcentaje y de razón (tasas) no tienen **% of target**: una tasa es un nivel, no un avance hacia un recuento.
- Para **cambiar** un valor, haz clic en el encabezado de columna del período (o en **Edit** en la lista). Eso abre la cuadrícula del período, donde se introducen, revisan y verifican los valores. El propio Data Center no edita celda por celda.
- Haz clic en un código de indicador para abrir la página y el historial del indicador.

## Finance

La pestaña **Finance** aparece cuando el modo financiero del proyecto está activado. Enumera presupuesto, gasto a la fecha, importes comprometidos, saldo y tasa de consumo de cada período que tiene cifras, y si están verificados. Las finanzas se reportan en informes trimestrales y más largos, así que los períodos mensuales suelen no tener ninguna. Haz clic en **Edit** para abrir las entradas financieras del período.

## Descargar

- **Download CSV** guarda la disposición y los filtros que estás viendo.
- **Download Excel** (también en **Import / export**) guarda todo el proyecto: una hoja **Indicators** (una fila por indicador y período, incluidas las vacías), una cuadrícula para cada uno de valor del período, valor acumulado y % de la meta, y una hoja **Finance** cuando hay cifras.

## Rellenar o corregir muchos valores a la vez (importar)

1. Abre **Import / export** y descarga el archivo de Excel.
2. En la hoja **Indicators**, cambia las columnas sombreadas: **Period value**, **Cumulative value**, **Data source**, **Comments**. Deja las demás como están; identifican la fila.
3. De vuelta en la página, elige el archivo (.xlsx o .csv, de hasta 10 MB y 20 000 filas) y haz clic en **Check file**.
4. Lee la vista previa. Muestra cada cambio como *old → new*. Luego haz clic en **Save n changes**.

Cómo se comporta la importación:

- Las filas se asocian por el **código del indicador** más el **período** (las fechas del período, o su nombre).
- Una **celda vacía deja el valor almacenado como está**. Nunca borra un valor.
- Un valor que no es un número, un código de indicador desconocido, un período desconocido o un período cerrado se rechaza con el motivo junto a la fila. **Mientras alguna fila tenga un problema no se guarda nada**; corrige o elimina esas filas y vuelve a comprobar el archivo.
- Un valor **verificado** nunca se sobrescribe. Esas filas muestran *Verified: left as it is* y no detienen el resto. Para cambiar uno, pide a un revisor que lo devuelva primero para su corrección.
- Los valores nuevos y cambiados llegan como **borradores**. Verifícalos después en la cuadrícula del período.
- Las cifras financieras no se importan aquí; introdúcelas en las entradas financieras del período.

Cada valor guardado se registra en el registro de auditoría como cualquier otra entrada.

## Crear un gráfico

La pestaña **Quick chart** convierte los mismos datos en un gráfico que puedes poner directamente en una sección de un informe o en un panel. Para todos los tipos de gráfico y estilos, pulsa **Chart Studio** sobre las pestañas. Consulta [Crear y dar estilo a un gráfico en el Chart Studio](/support/how-to/use-the-chart-studio) para ver los 50 tipos de gráfico, los temas y las opciones de estilo, y [Cómo añadir un gráfico a un informe](/support/how-to/add-a-chart-to-a-report) para poner un gráfico en una sección de un informe.
