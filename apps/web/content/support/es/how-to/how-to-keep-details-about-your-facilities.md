# Cómo guardar detalles sobre tus centros

Un **centro (facility)** es un lugar al que la gente va por un servicio: una clínica, una escuela, un punto de agua, un sitio de distribución. Además de dónde está, la mayoría de las organizaciones quieren saber algunas cosas de cada uno: cuántas camas tiene, si tiene laboratorio, cuándo abrió, si funciona. El **registro de centros** guarda esos detalles en un solo lugar, como números, respuestas sí/no, fechas y opciones, no como texto libre, para poder filtrarlos, completarlos y descargarlos.

Necesitas poder editar proyectos para rellenar los detalles, y el rol de **Admin** para elegir qué detalles se guardan.

## 1. Elegir qué guardar (administrador)

1. Abre **Home → Where we work → Manage places** y desplázate hasta **Facility details to keep**.
2. Haz clic en **Add a detail**. Dale un **Name** y elige su **Kind**: **Text**, **Number**, **Yes / No**, **One of a list** o **Date**.
3. Un detalle **One of a list** necesita sus **Choices, separated by commas** (al menos dos, por ejemplo *Functional, Partly functional, Not functional*). Un **Number** puede tener una **Unit (optional)**.
4. En **Applies to**, deja marcado **Every facility**, o marca solo los tipos de centro a los que corresponde (los tipos proceden de **Facility types**, justo encima en la misma página). Por ejemplo, *Has a laboratory* puede aplicarse solo a hospitales.
5. O elige **Add a starting list…** para añadir un conjunto prediseñado para un sector (salud, nutrición, educación, WASH, protección o seguridad alimentaria) y luego cámbialo.
6. Haz clic en **Save**. Una lista que no puede funcionar se rechaza con una frase (por ejemplo una lista de opciones con una sola opción).

## 2. Indicar de qué tipo es cada centro y rellenar sus detalles

1. Abre la página del centro: haz clic en su nombre en **Where we work → Facilities**, o abre el lugar desde **Where we work**.
2. En **Facility details**, elige su **Kind of facility**. Solo aparecen los detalles que se aplican a ese tipo.
3. Rellénalos. Un cuadro vacío significa *not set*, nunca cero. Haz clic en **Save details**.

Los números se escriben sin separador de miles: teclea *1250*, no *1,250* (DonorDesk no puede saber si eso significa mil doscientos cincuenta o 1,25, así que te pide que lo escribas con claridad). Las fechas se escriben año-mes-día, por ejemplo *2026-03-01*.

## 3. Ver todos los centros a la vez

**Home → Where we work → Facilities** enumera cada centro con su tipo, una columna por cada detalle y lo completo que está su registro (por ejemplo *3/5*: tres de los cinco detalles que se aplican tienen respuesta).

- **Kind of facility** muestra un solo tipo; **Search by name or code** acota la lista; **Only facilities with missing details** muestra lo que aún falta por rellenar.
- Un guion significa que el detalle no se aplica a ese tipo de centro. *Not set* significa que se aplica y nadie ha respondido aún.

## 4. Rellenar muchos a la vez desde una hoja de cálculo

1. En la página **Facilities**, elige **Download as a spreadsheet**. Tiene una columna **Code**, **Name**, **Where** y **Type**, y luego una columna por detalle.
2. Rellena las columnas de detalle. Una fila se asocia por su **Code**; si dejas vacío el código, se usa el **Name** cuando solo un centro lo tiene.
3. En **Send back a filled-in sheet**, elige el archivo y luego **Check the sheet**. Ves cuántos centros cambiarán, o las filas por corregir. **Save the sheet** aparece solo cuando todo está bien.

Si alguna fila tiene un problema (un código desconocido, un nombre que comparten dos centros, un número que no es un número, una opción que no está en la lista), **no se guarda nada** y cada problema nombra su fila. Una celda vacía nunca borra una respuesta; para borrar una, vacía el cuadro en la página del centro. Una columna que no es uno de tus detalles se enumera y se deja fuera.

## Conviene saber

- Estos detalles son para que tú y tus socios los lean y descarguen. No se añaden por sí solos a los informes.
- Si cambias el tipo de un centro, las respuestas que no se aplican al nuevo tipo dejan de mostrarse, y se descartan la próxima vez que guardes sus detalles.
- Cada cambio queda registrado en el registro de auditoría.
- Para poner un centro en el mapa y definir su tipo a la vez, consulta [Cómo fijar un lugar en el mapa](/support/how-to/pin-a-place-on-the-map). Para añadir muchos lugares a la vez, consulta [Cómo configurar tu lista de lugares](/support/how-to/set-up-your-places-list).
