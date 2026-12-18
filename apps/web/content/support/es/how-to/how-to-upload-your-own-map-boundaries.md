# Sube tus propios límites de mapa

De forma predeterminada, los mapas de DonerDesk dibujan el mundo integrado: contornos de países y límites de provincias. Si tu programa trabaja con su propia geografía (distritos, subdistritos, jefaturas, zonas de proyecto), puedes subir tus límites una vez y todos los mapas del espacio de trabajo los dibujarán en su lugar.

## Dos tipos de subida

**Settings** tiene dos tarjetas. **Boundaries for a country and level** añade un archivo de estilo oficial para un país y un nivel (provincias, distritos, subdistritos, o parroquias, barrios y comunas); los mapas lo usan para ese país y nivel y puedes abrirlo desde el mapa. **Custom map boundaries** es una capa que todos los mapas dibujan en lugar de los contornos integrados. Usa la primera cuando tengas los límites de un país; usa la segunda para tus propias zonas de proyecto. Esta guía cubre ambas.

### Límites de un país y nivel

1. Ve a **Settings → General → Boundaries for a country and level**.
2. Escribe el **Country** y su **Country code** de tres letras (por ejemplo BTN), elige el **Level** y elige el **Boundary file** (GeoJSON, de hasta 12 MB).
3. Haz clic en **Upload boundaries**. La tarjeta enumera entonces *Country · level · file* con el número de límites y si llevan códigos, y un botón **Remove**.

Un archivo cuyos límites llevan un código se une exactamente a tus lugares; sin códigos, los mapas asocian por nombre.

## Qué necesitas

- Acceso de **administrador** al espacio de trabajo (Settings es donde está la subida).
- **Un archivo GeoJSON** con tus límites: una `FeatureCollection` cuyas entidades llevan cada una una forma (polígono). La mayoría de las herramientas SIG, y los conversores gratuitos de Shapefile o KML, exportan GeoJSON. El archivo puede ser de hasta 12 MB.

## Subir los límites

1. Ve a **Settings**.
2. Busca la tarjeta **Custom map boundaries**.
3. Elige tu archivo `.geojson` (o `.json`).
4. Haz clic en **Upload boundaries**.

La tarjeta muestra entonces el nombre de la capa, cuántos límites contiene y su tamaño. Desde ese momento, todos los mapas del espacio de trabajo (la vista **Map** del plan y la sección **Where we work** del Overview de cada proyecto) dibujan tus límites en lugar de los contornos integrados.

## Reemplazar o eliminar

- **Reemplazar**: sube un archivo nuevo del mismo modo. La nueva capa lo sustituye al instante; hay exactamente una capa por espacio de trabajo, así que nunca hay una mezcla.
- **Eliminar**: haz clic en *Remove the uploaded boundaries*. Los mapas vuelven a los contornos integrados de países y provincias. Las actividades que fijaste a mano conservan sus posiciones.

## Conviene saber

- **Nada sale de tu espacio de trabajo.** El archivo se almacena dentro de DonerDesk y se dibuja desde allí: ningún proveedor de mapas ve tus ubicaciones.
- **Cada entidad necesita una forma.** La subida se comprueba antes de aceptarse; si un límite del archivo no tiene polígono, la subida te dice cuál y no cambia nada.
- **Los lugares fijados siguen funcionando.** Las actividades cuyo texto de ubicación coincide con una población conocida permanecen donde estaban; las actividades fijadas a mano permanecen exactamente donde se fijaron. Tus límites cambian la imagen, no los datos.
