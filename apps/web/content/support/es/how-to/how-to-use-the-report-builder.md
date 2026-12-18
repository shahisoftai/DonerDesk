# Cómo crear una tabla de resultados con Data Tables

**Data tables** (llamado *Report builder* antes de la Versión 4.000) convierte una pregunta sobre los datos de tus indicadores en una tabla. No es lo mismo que los **Reports** del proyecto, que son los informes para el donante. Una tabla guardada es una pregunta, nunca las cifras: qué indicadores, qué períodos, qué medida. Se vuelve a calcular a partir de los datos cada vez.

## Crear una
1. Abre la pestaña **Data** del proyecto y luego **More → Data tables**.
2. Marca los **indicadores**, elige el **primer y el último período**, la **medida** (valor del período, acumulado o porcentaje de la meta) y qué va en las filas (indicadores o períodos).
3. Elige si se incluyen los valores **aún no verificados**. Se cuentan en una nota bajo la tabla.

## Leer la tabla
- Un valor faltante muestra **Not measured**. Un cero real muestra **0**.
- No se suma nada entre indicadores.
- Una tasa no tiene porcentaje de la meta.

## Mostrar un desglose
Con la medida en **period value** y las filas en **indicators**, elige **Breakdown** para mostrar los grupos registrados (por ejemplo sexo o edad) en las columnas del último período de tu rango. El total mostrado es el total registrado, nunca la suma de los grupos.

## Guardar, compartir y descargar
- **Save** como **Mine** o **Project** (mismas reglas que los [gráficos guardados](/support/how-to/save-and-reuse-a-chart)).
- **Download CSV**. Una celda que empiece con = + - o @ se neutraliza para que una hoja de cálculo no la ejecute como fórmula.
- Añade un informe guardado a un panel como bloque de tabla.
