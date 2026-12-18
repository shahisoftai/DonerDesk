# Crear y dar estilo a un gráfico en el Chart Studio

El Chart Studio convierte las cifras registradas de un proyecto en un gráfico que puedes rediseñar tanto como quieras. Ábrelo desde **Dashboards and infographics → Tools ▾ → Chart Studio**, o desde la pestaña **Data** de un proyecto (el botón **Chart Studio** sobre las pestañas del Data Center, o **More → Charts**). Los mapas de resultados por lugar están en **Tools ▾ → Maps** y funcionan igual.

Un gráfico conserva solo las elecciones que haces, nunca las cifras. Cada vez que se abre se vuelve a dibujar a partir de los valores registrados, de modo que no puede quedar desactualizado.

## 1. Elegir los datos

A la izquierda, en **Data**:

1. **Data shown**: un indicador a lo largo del tiempo, varios indicadores a lo largo del tiempo, avance de varios indicadores, línea de base, meta y logro de un indicador, estado de verificación, presupuesto y gasto, el plan de trabajo, actividades completadas por día, el flujo del presupuesto o resultados por lugar.
2. Marca los **indicadores** que dibujar (la lista admite búsqueda).
3. Elige una **Measure** (el valor del período, acumulado o porcentaje de la meta), un **primer y último período**, y si se dibujan los valores **aún no verificados**. Siempre se marcan y se cuentan en una nota bajo el gráfico.

## 2. Elegir el tipo de gráfico

A la derecha, en **Chart type**, los tipos se agrupan según para qué sirven: comparar, tendencia, partes de un todo, distribución, relación, flujo, avance, cronograma, mapa y combinación. Un tipo aparece atenuado cuando los datos que elegiste no pueden dibujarse honestamente así (apunta a él para ver por qué). Hay 50 tipos. Incluyen:

- **Barras** (verticales, horizontales, agrupadas, apiladas, apiladas al 100 %), de piruleta, de bala, de puntos, **barras de rango** y **barras radiales**.
- **Líneas y áreas**, líneas escalonadas, minigráficos, gráficos de pendiente, un calendario de días de actividad, una **banda de rango** y un **flujo (stream)**.
- **Circular, anillo, rosa, mapa de árbol, sunburst, waffle** y un **árbol** de indicadores por nivel del logframe.
- **Barras pictóricas**, donde cada icono representa un número indicado de personas, casas o litros, y la cifra exacta se escribe al final de la fila.
- **Medidor, medidor de relleno, anillo de progreso, barras de progreso** y **anillos de progreso** para varios indicadores a la vez.
- Histograma, diagrama de caja, dispersión, burbujas, **coordenadas paralelas**, mapa de calor, embudo, cascada, Sankey, una **red** de donantes y categorías, un Gantt del plan de trabajo, tablas y mapas (color por país, símbolos por lugar).

Algunos tipos nuevos usan dos indicadores que eliges. Una **banda de rango** o **barras de rango** muestran la amplitud entre un indicador inferior y uno superior en cada período; nunca inventan un intervalo.

### Cuando se rechaza un gráfico

DonorDesk no dibujará un gráfico que induzca a error, y dice por qué con palabras sencillas, a menudo con una solución de un clic. Por ejemplo: dos unidades distintas en un eje (ofrece mostrarlas como porcentaje de la meta), una tasa (un porcentaje o una razón) apilada o dividida en porciones, un embudo que crece, un eje de barras que no empieza en cero o un eje logarítmico con un cero. **Un valor faltante es un hueco, nunca un cero.**

## 3. Aspecto

Abre **Look and feel** a la derecha. Tiene dos partes.

**Theme.** Elige un tema para empezar. Hay 40: los propios de DonorDesk (**DonorDesk**, **DonorDesk Modern**, **DonorDesk Print**, que añade patrones para leerse en blanco y negro, y **DonorDesk Quiet**) y los temas estándar de Apache ECharts. Un tema define los colores y algunos ajustes de línea. Los colores que serían demasiado pálidos o demasiado oscuros para leerse se ajustan para que cada tema siga siendo legible en modo claro y oscuro. Aplicar un tema es una sola edición: **Undo** la revierte, y **Reset all style** vuelve al aspecto predeterminado de DonorDesk.

**Options.** Debajo del tema están las opciones, agrupadas por la parte del gráfico que cambian (texto, fondo, título, área de trazado, ejes horizontal y vertical, barras, líneas, áreas, circular y anillo, iconos, puntos, etiquetas, leyenda, cuadro emergente, valores marcados, efectos, medidor, colores de calor, radar, embudo, flujo, mapa, interacción y animación). Solo se muestran los grupos que encajan con el tipo de gráfico elegido. Ejemplos:

- **Bars**: ancho, espacio entre barras, extremos redondeados, un degradado de color, una barra tenue del tamaño completo detrás, un contorno.
- **Axes**: tamaño y ángulo de las etiquetas, qué etiquetas mostrar, etiqueta más larga, número de pasos, líneas de cuadrícula (continuas, discontinuas, punteadas o ninguna), bandas alternas y texto **antes y después de cada valor** (por ejemplo un signo de moneda o una unidad).
- **Marked values**: marca el valor más alto, el más bajo y el último, y dibuja el promedio. No se ofrecen para barras apiladas, cascadas, histogramas, balas y gráficos de pendiente, donde inducirían a error.
- **Effects**: una sombra suave, intensidad de las marcas, qué resaltar al pasar el cursor y **Patterns as well as colour**, que ayuda a lectores que no distinguen los colores y a la impresión en blanco y negro.
- **Gauge**: grosor y ángulos del dial, y hasta cinco **bandas de color** (cada una termina más alto que la anterior, hasta 100).
- **Icons**: el icono de una barra pictórica o de un medidor de relleno (persona, casa, gota, círculo o cuadrado).

Cada cuadro muestra el valor predeterminado como marcador de posición. **Deja un cuadro vacío para conservar el valor predeterminado.** Un grupo que tiene ajustes muestra cuántos; **Reset this group** borra solo ese grupo. Un valor fuera del rango permitido se rechaza en la página y el gráfico no se puede guardar hasta corregirlo. Si cambias el tipo de gráfico, los ajustes que el nuevo tipo no puede usar se eliminan para que el gráfico aún pueda guardarse.

**Haz clic en el gráfico.** Haz clic en una barra, una línea, una porción circular, el título o un eje y se abre su grupo de opciones.

**Solo en pantalla.** Una **barra de zoom**, un **botón de guardar como imagen** y el **retardo entre marcas** aparecen en pantalla. Nunca están en una imagen descargada, un informe ni un archivo.

Los nombres de las opciones se muestran en inglés, francés, español y árabe.

## 4. Guardar, descargar y compartir

- **Save** un gráfico para ti o compártelo con el proyecto. Cada guardado conserva las últimas 10 versiones; puedes restaurar una.
- **Undo** y **Redo** retroceden y avanzan por tus ediciones (50 pasos).
- **Download** la imagen como **PNG** o **SVG**, o los datos dibujados como **CSV**. La imagen se dibuja con los mismos ajustes que la pantalla, sin barras de zoom.
- Para mostrar un gráfico en un panel, abre **Use in a dashboard**, elige el panel y añádelo. Aparece al final de ese panel. Consulta [Crear y compartir un panel](/support/how-to/make-a-dashboard).

## Conviene saber

- En un **panel o en un archivo descargado**, las cifras de un eje con texto antes o después de cada valor se escriben sin adornos (sin separadores de miles).
- Un archivo (una infografía o un panel impreso) usa los colores de marca de tu organización para la paleta predeterminada, y **conserva los colores de un tema o paleta que elegiste**.
- En el **Design check** de un lienzo o infografía, un gráfico con cinco o más colores y sin patrones recibe un consejo, y un color elegido demasiado pálido para verse sobre blanco recibe una advertencia.
- Las palabras y frases que el gráfico escribe por sí mismo (su descripción y notas) están en inglés.

Para los gráficos dentro de un informe para donantes, consulta [Cómo añadir un gráfico a un informe](/support/how-to/add-a-chart-to-a-report).
