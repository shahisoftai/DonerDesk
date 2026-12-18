# Cómo traer tu propia tabla y representarla en gráficos (Datasets)

Un **dataset** es una tabla que traes, por ejemplo una hoja mensual de cifras de cribado por distrito del ministerio o de DHIS2. DonorDesk la lee, la comprueba, asocia sus lugares y te permite representarla en gráficos, mapas y segmentarla en un panel, junto a tus propios indicadores. Es independiente de los valores de los indicadores: un dataset nunca cambia un indicador salvo que tú mismo vincules una columna a uno.

## Abrir Datasets

Haz clic en **Dashboards and infographics** en el menú izquierdo y luego en la pestaña **Datasets**. Ves los datasets que puedes leer y un botón **Bring in a table**. Un proyecto también puede tener sus propios datasets: aparecen en la pestaña **Data** del proyecto una vez que tiene uno (hasta entonces, en **Data → More → Datasets**).

## Traer una tabla

1. Haz clic en **Bring in a table**. Arrastra un archivo de Excel o CSV al cuadro, o haz clic en **Choose a file** (.xlsx o .csv, de hasta 20 MB y 200 000 filas). Sin archivo, descarga una **plantilla de kit** (Nutrition o WASH) para ver las columnas.
2. Los pasos se muestran en la parte superior: **Add data → Choose the table → Confirm columns → Fix places → Tidy → Check → Done**.
3. **Choose the table**: si el libro tiene varias hojas, elige una.
4. **Confirm columns**: DonorDesk adivina qué es cada columna (un lugar, un mes, un número, una tasa, una categoría) y qué significa. Cambia lo que esté mal. Una tasa nunca se suma.
5. **Fix places**: los nombres de lugares se asocian con tu lista de lugares por código, luego por alias y luego por un nombre único. Un nombre que no coincide con nada, o con varios lugares, se muestra para que elijas; no se adivina nada. Puedes corregirlos después en **Where we work → Manage places** si lo prefieres.
6. **Tidy**: los pasos de limpieza aplicados a tu tabla se enumeran con palabras sencillas. Se vuelven a hacer cada vez que el dataset se actualiza con datos nuevos.
7. **Check**: se enumeran los problemas que impiden guardar (por ejemplo dos filas con la misma clave). Las advertencias no lo impiden.
8. **Done**: el dataset se guarda. Si sus columnas encajan con un kit sectorial, se ofrece el **kit**: renombra las columnas, añade sus cifras y comprobaciones, y puede crear un conjunto de páginas de panel por ti.

**Nunca se almacenan personas.** Las columnas que parecen nombres, números de teléfono o números de identificación se detectan y se dejan fuera. Si un dataset debe contener datos personales, un administrador tiene que marcarlo como **restricted** (con una base legal, una finalidad, un día de eliminación y las personas que pueden verlo); un dataset restringido nunca va a un enlace compartido, una incrustación ni a Ask DonorDesk.

## La página del dataset

Abre un dataset para ver sus pestañas: **Overview** (columnas y cifras, las notas de los datos), **Versions** (las últimas diez; cada archivo nuevo añade una), **Indicators** (vincula una columna a un indicador), **Sharing** y **Connector** (extraer de DHIS2 de forma programada). Botones en la parte superior: **Build a chart**, **Add new data** (un mes nuevo o un archivo corregido), **Make dashboards from the … kit** y **Delete**.

Vincular una columna a un indicador escribe solo **borradores**. Un valor que ya está verificado nunca se sobrescribe; se te avisa en su lugar.

## Usarlo en un panel

En el editor de un panel, abre **Add** y elige los bloques de datos: **Data visual** (un gráfico, una tabla, una tarjeta o un mapa), **Slicer** (un filtro que acota cada bloque de dataset de la página, pero nunca su propia columna), **Data completeness** y **What differs**. Una visual de **map** es el explorador de Maps: haz clic en un área para bajar a sus distritos, y **View as a table** enumera las mismas cifras.

Reglas que mantienen honestos los números:

- Los recuentos se suman por el árbol de lugares; una tasa se calcula como la suma de las partes sobre la suma de los todos para cada área, nunca sumada ni promediada.
- Un valor faltante es un hueco, nunca cero. Las filas cuyo lugar no coincidió con nada se cuentan en una nota, no se reparten entre otros lugares.
- En un enlace compartido se muestran los gráficos y los mapas; las columnas de socios, donantes, dinero, ocultas y restringidas nunca.

Consulta también [Cómo crear un panel](/support/how-to/make-a-dashboard), [Cómo usar el Visual Studio](/support/how-to/use-the-visual-studio) y [Cómo configurar tu lista de lugares](/support/how-to/set-up-your-places-list).
