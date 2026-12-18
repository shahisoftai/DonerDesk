# Cómo añadir un gráfico a un informe

Los gráficos de un informe suelen aparecer por sí solos, uno junto a cada tabla. Cuando quieres un gráfico propio, por ejemplo logros mensuales de un indicador o presupuesto frente a gasto, créalo en el **Data Center** y añádelo a una sección del informe.

Quién puede: cualquiera que pueda editar informes (Admin, Project Manager, M&E Officer, Grants Officer). Añadir un gráfico a un informe que no es un borrador necesita que un aprobador lo reabra primero (consulta [Cómo reabrir un informe aprobado](/support/how-to/reopen-an-approved-report)).

> Los gráficos de un informe se crean aquí, con las opciones siguientes. Para un gráfico con más tipos, temas y opciones de estilo (para un panel o para descargar), usa el [Chart Studio](/support/how-to/use-the-chart-studio).

## Crear el gráfico

1. Abre **Projects → tu proyecto → Data** y la pestaña **Quick chart** del Data Center. (Para todos los tipos de gráfico y estilos usa el botón **Chart Studio** sobre las pestañas; el gráfico rápido es el que va a una sección del informe.)
2. Empieza desde un **Quick start** (logro mensual de un indicador, acumulado frente a meta, logro frente a meta, avance de todos los indicadores, presupuesto frente a gasto) o elige tú mismo un **Chart**:

| Gráfico | Muestra |
|---|---|
| One indicator over time | Un indicador período a período, opcionalmente con su línea de meta. |
| One indicator: baseline, target and achievement | El último valor junto a la línea de base y la meta. |
| Progress of several indicators | Cada indicador elegido como porcentaje de su propia meta. |
| Several indicators over time | Compara indicadores período a período. |
| Verification status of values | Cuántos valores están verificados, en revisión o en borrador. |
| Budget vs expenditure | Presupuesto y gasto a la fecha de cada período (con finanzas activadas). |
| Burn rate over time | Porcentaje del presupuesto gastado, por período (con finanzas activadas). |

3. Elige el o los **indicadores**, la **medida** (valor del período, valor acumulado o % de la meta), el **rango de períodos** y el **tipo de gráfico** (barras, líneas, área, circular, radar o medidor, según el gráfico).
4. Elige los **colores**: un conjunto prediseñado (Standard, Colour-blind safe, Ocean, Forest, Warm, Greys que se imprimen bien), o un color por serie con los cuadros de color de abajo. Los colores se guardan con el gráfico y se usan en el informe y en las exportaciones a Word y PDF.
5. Opcionalmente teclea tu propio **título**. La vista previa se actualiza sobre la marcha.

DonorDesk mantiene los gráficos honestos:

- Un valor faltante es un **hueco**, nunca 0.
- Los indicadores con unidades distintas no se dibujan en un mismo eje: se muestran como % de la meta, y una nota lo dice.
- Las tasas se dejan fuera de los gráficos de avance.
- **También se dibujan los valores en borrador**, con una advertencia como *2 of 4 plotted values are not verified yet*. Verifica los valores para quitarla.

## Añadirlo a un informe

Bajo la vista previa, **Add this chart to a report**:

1. Elige el **Report**. Cada informe muestra su estado (borrador, aprobado…). Los informes que están bloqueados lo dicen, con un botón para reabrirlos si eres aprobador.
2. Elige la **Section** y, si quieres, un **Caption**.
3. Haz clic en **Add to section**.

El gráfico se guarda en la sección **con los datos que muestra ahora**. No cambia por sí solo, de modo que un informe aprobado nunca cambia en silencio. Las ediciones de texto y la regeneración de la sección conservan el gráfico.

También puedes añadir uno desde el informe: abre la sección, la pestaña **Chart**, **Charts from the Data Center → Add chart**.

## Gestionar los gráficos de una sección

En el editor de informes, abre una sección y su pestaña **Chart**. Cada gráfico muestra:

- **Up to date**, o **Data has changed** con un botón **Update** que lo vuelve a dibujar con los últimos datos (y **Cannot be redrawn** si, por ejemplo, su indicador se retiró; edítalo o elimínalo).
- **n of m not verified**, cuando dibuja valores en borrador. El informe muestra la misma nota bajo el gráfico.

Botones: **Update**, **Edit** (cambiar indicadores, rango, tipo, colores, leyenda), **↑ ↓** para reordenar, **Remove**. Añadir o cambiar un gráfico en una sección aprobada reabre esa sección, y necesita aprobarse de nuevo.

## Antes de exportar

El control de exportación enumera, como advertencias, los gráficos que ya no coinciden con los datos y los gráficos que dibujan valores sin verificar. No bloquean una exportación, pero corrígelos antes de un envío al donante. Los gráficos aparecen en las exportaciones estándar a Word y PDF. La exportación a Word con plantilla de donante no dibuja gráficos.
