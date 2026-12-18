# Ver tu trabajo en un mapa

Cada actividad planificada con una ubicación puede mostrarse en un mapa, para que veas de un vistazo dónde ocurre el trabajo y cómo va allí.

## La vista Map

Abre tu proyecto y elige **Plan → Work plan**. Junto a **List** y **Timeline** hay un botón **Map**.

Cada punto del mapa es un lugar con actividades planificadas. El color dice cómo va el trabajo allí, con las mismas palabras que usa la lista del plan:

| Color | Significado |
|---|---|
| Rojo | Late: la fecha de fin ya pasó, o la fecha de inicio pasó y no se ha registrado nada |
| Verde | On time |
| Azul | Done |
| Gris | Cancelled |

Un lugar con varias actividades muestra la **peor** de ellas, y el punto crece cuando más actividades lo comparten. Apoya el puntero en un punto para ver las actividades que hay allí y los riesgos abiertos planteados en ese sitio.

Bajo el mapa encontrarás un breve resumen, por ejemplo *5 sites · 1 site late · 2 sites on time · 2 sites done · 1 risk open*.

## Mapas de resultados, no solo de actividades

La vista **Map** del plan muestra actividades. Para ver **resultados** por lugar (áreas sombreadas, períodos, capas), usa el explorador de Maps: consulta [Cómo usar el explorador de Maps](/support/how-to/use-the-maps-explorer).

## "Where we work" en el Overview

La página **Overview** de tu proyecto tiene una sección **Where we work** con el mismo mapa. Muestra el país y la región del proyecto, y enlaza con el plan. Si ninguna actividad está en un lugar conocido, la sección se mantiene al margen.

## "Not placed on the map"

Un punto necesita un lugar que el mapa conozca. Si la ubicación de una actividad no coincide con ninguno (una grafía que el mapa nunca ha oído, o el nombre de un lugar muy local), se enumera bajo el mapa en lugar de adivinarse:

> Not placed on the map (no matching place known): Farmer survey — somewhere unmapped — Atlantis Valley

Para colocarla, vuelve a teclear la ubicación usando una población cercana que sugiera el mapa, o fíjala a mano: [Fijar un lugar en el mapa](./how-to-pin-a-place-on-the-map.md).

## Tus propios distritos y subdistritos

De forma predeterminada el mapa dibuja el país y sus provincias. Un administrador puede subir los propios límites del espacio de trabajo (distritos, subdistritos, zonas de proyecto) y todos los mapas dibujan entonces esos en su lugar. Consulta [Sube tus propios límites de mapa](./how-to-upload-your-own-map-boundaries.md).

El mapa funciona sin conexión una vez cargado, y tus ubicaciones nunca se envían a ninguna parte: todo se dibuja a partir de datos almacenados dentro de DonerDesk.


## Desde noviembre de 2026

- **Cada país tiene un mapa debajo.** Hay calles detalladas disponibles para África, Asia meridional, Oriente Medio, Europa del Este, el Caribe, los Andes y el sudeste asiático; en otros lugares se muestra un mapa mundial de bajo detalle y el mapa lo dice.
- **Abre un país hasta sus distritos.** Se usan los límites oficiales (OCHA, donde se publican), de modo que los condados y distritos coinciden con los códigos que usan los socios humanitarios.
- **Los grupos de actividades muestran su peor estado.** Cuando muchas ubicaciones se agrupan en un círculo, toma el color de la actividad que va más retrasada en él.
- Se pueden activar las **capas de contexto** (población, centros de salud, asentamientos): consulta [Usar capas de contexto en un mapa](./how-to-use-context-layers-on-a-map.md).
- **Analyse** distancias y las personas que viven cerca: consulta [Analizar lugares en un mapa](./how-to-analyse-places-on-a-map.md).
- Un dispositivo que no puede dibujar mapas muestra los mismos lugares como tabla.

## Desde diciembre de 2026

- **Un mapa que no tiene nada que dibujar te dice qué hacer.** En lugar de un fondo vacío muestra **Set up your map in three steps**: **Choose where you work**, **Choose which numbers are recorded by place**, **Enter a figure for each place**. Cada paso dice *Done*, *Next* o *Later*, y el que viene a continuación tiene su propio botón (por ejemplo **Record every count by place**).
- **Abrir un lugar sin cifras debajo conserva el mapa.** Si abres los distritos de un condado y no se ha registrado nada a nivel de distrito, el mapa, sus contornos y el camino de vuelta (la ruta sobre el mapa) permanecen; la línea de cifras dice que ningún lugar tiene una cifra a ese nivel.
- **Un proyecto archivado no tiene mapa.** La página dice *This project is archived, or you no longer have access to it, so there is no map to show.*
- **Enlaces compartidos.** Un mapa en un panel compartido muestra las cifras que tiene; si no hay ninguna dice *There are no figures to show on this map yet.* Los pasos de configuración son solo para personas con sesión iniciada.
- **Where we work ahora también tiene un mapa.** La página de la organización (Home → Where we work) muestra los lugares de todos los proyectos en un mapa: consulta [Cómo elegir las áreas en las que trabaja un proyecto](/support/how-to/choose-where-you-work).
- **Los mapas empiezan a cargarse antes.** La biblioteca de mapas y la lista de límites se obtienen al abrirse la página, de modo que el primer mapa aparece un poco más rápido (cerca de una décima en un arranque en frío).
