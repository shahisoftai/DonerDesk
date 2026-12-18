# Analizar lugares en un mapa

El panel **Analyse** del mapa de un proyecto responde tres preguntas sobre los lugares que tienen una cifra: qué hay cerca, a qué distancia está el centro de salud más cercano y cuánta gente vive a su alrededor.

## Antes de empezar

- Los lugares necesitan una **ubicación**. Abre **Where we work → Manage places**, busca el lugar y elige **Pin** (consulta [Fijar un lugar en el mapa](./how-to-pin-a-place-on-the-map.md)).
- Para ver el centro más cercano, marca como centros las clínicas, hospitales o escuelas con los que trabajas: en el mismo cuadro **Pin** marca **This place is a facility**.

## Ejecutar un análisis

1. Abre **Dashboards and infographics → Tools ▾ → Maps** y elige el proyecto.
2. Abre el país y baja al nivel donde están tus cifras (haz clic en un lugar en **Places in this project** y luego en **Open its provinces** o **Open its districts**). El panel **Analyse** aparece solo cuando los lugares que **tienen una cifra** también están **fijados**; hasta entonces no lo verás.
3. En el panel **Analyse**, escribe la distancia en **Within … km** (de 0,1 a 100 km) y elige **Draw rings around N places with a figure**.

El mapa dibuja un anillo alrededor de cada lugar, y el panel enumera:

- **People living within the rings**, a partir de las cifras de población de WorldPop, con la fuente y el año. Una persona dentro de dos anillos se cuenta una vez. Cuando un anillo cruza una frontera, solo se cuenta a las personas del lado del que se tienen cifras, y el panel lo indica.
- **Other places inside the rings**, del más cercano al más lejano.
- **The nearest health facility** para cada lugar, como distancia en línea recta.

**Clear** elimina los anillos.

## Conviene saber

- Las distancias son **líneas rectas**, no tiempo de viaje: no hay una red de carreteras detrás.
- Solo participan los lugares con ubicación. Un lugar sin ella se deja fuera, nunca se coloca a suposición.
- Nada del panel se guarda y nada se envía a un informe.
- Hay cifras de población para los países en los que trabaja la organización. En otros, el panel dice que aún no están disponibles.
