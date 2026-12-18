# Cómo usar el explorador de Maps (resultados por lugar)

El **explorador de Maps** muestra los resultados de un proyecto en un mapa, lugar por lugar: áreas sombreadas para una cifra, símbolos para lugares y actividades, y contexto opcional como la población. Lee solo lo que se registró. Un lugar sin cifra se muestra en gris como **Not measured**, nunca como cero.

Abre **Dashboards and infographics → Tools ▾ → Maps**, elige el proyecto (o ábrelo desde las propias páginas de un proyecto: **Data → Map**, **Data → More → Maps**, o el enlace **Map** junto a un indicador registrado por lugar).

## Qué necesitas

Los resultados aparecen por lugar solo cuando los valores se registraron **con un desglose por ubicación** (consulta [Cómo actualizar los valores de los indicadores](/support/how-to/update-indicator-values)) y los nombres de lugares coinciden con tu [lista de lugares](/support/how-to/set-up-your-places-list). Si no se registró nada por lugar, el mapa lo dice en lugar de dibujar.

## La parte superior de la página

- **Breadcrumb** (por ejemplo *World › Nepal*): haz clic en **World** para volver atrás.
- **Indicator**: elige qué indicador muestra el sombreado.
- **Ground**: lo que se dibuja bajo los datos. **Streets and terrain**, **Simple (land, water, borders, names)**, **This country only** o **None (boundaries only)**. Elige **None** para el mapa más ligero y rápido o una impresión limpia.
- **Compare the latest periods side by side** dibuja varios mapas pequeños con una escala compartida.
- **Print this map** lo imprime con su leyenda y fuentes.
- **Play** y el control deslizante de períodos recorren los períodos de reporte del proyecto (la etiqueta muestra el período, por ejemplo *Nov 2026*). **All periods** muestra todo junto.

## Bajar a un país

A la derecha, **Places in this project** enumera los lugares que llevan actividades o cifras, con dos números: el número de actividades y (✓) cuántos lugares tienen una cifra.

1. Haz clic en un lugar, por ejemplo una provincia. El mapa se acerca y un panel lo nombra (por ejemplo *Karnali › Nepal*).
2. Haz clic en **Open its districts** (o *provinces*, *sub-districts*, según el nivel) para ver el siguiente nivel y su lista de lugares.
3. Haz clic en **Show every place** para enumerar todos los lugares, no solo los que tienen cifras.

La línea bajo el mapa indica cuántos lugares tienen una cifra, cuántos están fijados y cuántos no están en el mapa por falta de ubicación. Una nota dice cuál es el nivel de límites más fino disponible para el país y si los lugares se asociaron con su límite **solo por nombre**; añade sus códigos en **Where we work → Manage places** para una coincidencia exacta.

## Capas

En **Layers** marca o desmarca **Boundaries**, **Place symbols** y **Results fill**. Cada una tiene un control deslizante de transparencia y flechas ↑ ↓ para cambiar cuál se dibuja encima.

### Context
En **Context** activa **Where people live (population)**, **Health facilities** y **Settlements and towns**. Te ayudan a orientarte y nunca forman parte de tus resultados. Sus fuentes se acreditan en el mapa. Un administrador elige cuáles se ofrecen: consulta [Cómo usar capas de contexto en un mapa](/support/how-to/use-context-layers-on-a-map).

### Overlays
En **Overlays** puedes mirar un archivo propio, como ríos, carreteras o el contorno de un campamento. Haz clic en **Look at a file** y elige un KML, KMZ, GeoJSON o shapefile (un `.zip` que contenga `.shp`, `.dbf` y `.prj`), de hasta 3 MB. Aparece **Showing “your file name”** solo para esta visita. Haz clic en **Keep for everyone** para guardarlo para la organización, o en **Remove from this map** para descartarlo. Las superposiciones son solo contexto: no se reporta nada contra ellas.

## Fotos en el mapa
**Photos on the map** muestra las evidencias de imagen que tienen una ubicación escrita, en ese lugar. Si no se ha añadido ninguna, lo dice.

## Movimientos entre lugares
**Movements between places** registra lo que se movió de un lugar a otro, para el Flow map. Consulta [Cómo registrar movimientos entre lugares para un mapa de flujos](/support/how-to/record-movements-between-places).

## Analyse
Cuando los lugares que tienen una cifra también están fijados, aparece un panel **Analyse**: consulta [Cómo analizar lugares en un mapa](/support/how-to/analyse-places-on-a-map).

## Tabla, gráficos y descargas

- **View as a table** muestra los mismos lugares como tabla. Es también lo que obtienes en un dispositivo que no puede dibujar mapas.
- Bajo el mapa, **Map charts and saved views** es el Chart Studio para lugares: elige **Data shown** (**Results by place**, **Two indicators by place** o **Flows between places**), el nivel de lugares, los períodos y un tipo de mapa (coroplético, densidad de puntos, cuadrícula hexagonal, bivariado, de flujo o de símbolos graduados). Descárgalo como imagen (PNG o SVG), datos (CSV), o **Places (KML)** / **Places (GeoJSON)**. Consulta [Cómo descargar lugares y resultados del mapa](/support/how-to/download-places-and-map-results).
- **Map sources and licences** abre la página que acredita cada límite y capa.
