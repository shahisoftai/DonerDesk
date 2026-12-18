# Cómo dibujar gráficos de distribución, flujo y composición

Elígelos en el **Chart Studio** (**Dashboards and infographics → Tools ▾ → Chart Studio**, o **Data → More → Charts** de un proyecto), en **Chart type**. Un tipo que tus datos no pueden mostrar con honestidad aparece atenuado; apunta a él para ver por qué.

| Gráfico | Úsalo para | Necesita |
|---|---|---|
| **Beeswarm** | Ver cada valor registrado como un punto | Recuentos, suficientes valores |
| **Violin** | Ver la forma en que se dispersan los valores | Suficientes valores. La forma es una estimación; los puntos son los valores registrados |
| **Ridgeline** | Comparar dispersiones entre períodos | Recuentos, varios períodos |
| **Marimekko** | Mostrar una división y sus partes juntas | Una división registrada. Los anchos son los totales registrados. No tiene tabla de datos |
| **Alluvial** | Seguir el dinero gastado desde el presupuesto hasta el resultado | Datos de presupuesto. Un resultado que nadie leyó se deja fuera y se cuenta |
| **Chord** | Ver los flujos entre categorías | Datos de presupuesto |
| **Parliament** | Mostrar proporciones como escaños | Recuentos que suman |
| **Proportion bar** | Mostrar proporciones en una sola barra | Recuentos que suman |
| **Small multiples** | Repetir un gráfico por indicador | Indicadores en la misma unidad |
| **Dot density** | Colocar puntos en un mapa, cada uno equivalente a un número indicado | Lugares con ubicación |
| **Hexagon grid map** (hex grid) | Sumar valores en hexágonos | Lugares con ubicación. Un lugar nunca se suma al área que lo contiene |

## Reglas que siguen estos gráficos
- Las tasas (porcentajes, razones) nunca se apilan, se dividen en porciones ni se suman.
- Dos unidades nunca comparten un eje.
- Un hueco es un hueco, nunca cero.
- Cuando se rechaza un gráfico recibes un motivo claro y, cuando es posible, una solución con un clic.

## No se ofrecen
No se ofrecen una pirámide de población, barras de error ni nubes de palabras. Los desgloses se registran de una dimensión en una dimensión, no se registra ningún intervalo para las barras de error, y los archivos no pueden dibujar nubes de palabras.
