# Descargar lugares y resultados del mapa

Puedes llevar tus lugares y tus resultados por lugar a una hoja de cálculo o a una herramienta SIG (QGIS, ArcGIS, Google Earth).

## La lista de lugares

En **Where we work → Manage places**, junto a **Your places**, elige:

- **CSV (spreadsheet)**: cada lugar con su nivel, el lugar en el que se encuentra, su código, su ubicación y sus otras grafías. Las columnas son las que lee la importación de lugares, así que puedes editar el archivo y volver a traerlo con **Import places**. Importar añade lugares nuevos; no cambia los lugares que ya existen.
- **GeoJSON (for GIS tools)**: los lugares que tienen ubicación. El archivo indica cuántos se dejaron fuera por no tenerla.

## Resultados por lugar

Bajo el mapa de un proyecto, **Download these results** da el indicador que estás viendo, al nivel mostrado y para el período elegido:

- **GeoJSON** para herramientas SIG (lugares con ubicación),
- **CSV** para una hoja de cálculo.

Un lugar sobre el que nadie reportó queda vacío, nunca se escribe como 0, y cada cifra indica si está verificada.

## Para otros sistemas

Los mismos archivos están disponibles mediante la API pública con una clave que pueda leer **Results by place**: `/api/v1/places` (añade `?format=csv` para CSV) y `/api/v1/projects/<project>/place-results?format=geojson&indicatorId=<indicator>`. Consulta el artículo de integraciones para ver cómo crear una clave.
