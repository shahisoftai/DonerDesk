# Cómo llevar tus propias listas (escuelas, centros, pozos) y elegir de ellas en formularios

Una lista es algo que llevas una sola vez, como escuelas, centros de salud o pozos. Cualquier formulario puede entonces **elegir de ella**, de modo que las personas escogen un nombre en lugar de teclearlo, y todo lo que apunta a una entrada sigue funcionando si el nombre cambia.

## Crear una lista

1. Abre **Lists** en el menú lateral y elige **Make a list** (o empieza desde una hoja de cálculo, un conjunto prediseñado o tus propias palabras).
2. Ponle un nombre y luego escribe sus preguntas. Cada pregunta tiene un **Kind of answer**. Marca **Must be answered** donde haga falta y elige qué pregunta **Names the entry**.
3. Marca **No two … with the same answer** en una pregunta que debe ser única. Se comprueba en todos los lugares por los que puede llegar una entrada: el formulario, una hoja de cálculo, un enlace compartido y la aplicación de campo.
4. Elige **Make the list** y luego **Add a …** para añadir entradas, o tráelas desde una hoja de cálculo. Una fila errónea detiene toda la hoja y se nombra.

## Elegir de una lista en un formulario

En el diseñador de formularios añade una pregunta de tipo **Choose from a list** (o **Choose several from a list**) y elige la lista. Las personas escriben unas letras y eligen. Puedes acotar las opciones según una respuesta anterior (por ejemplo, solo los centros del distrito ya elegido). Para copiar una respuesta de la entrada elegida (su distrito, por ejemplo), consulta *How to Make a Form Smarter*.

## Mantenerla ordenada y segura

- **Retirar, nunca eliminar.** Una entrada retirada sigue mostrándose donde se usó; la restauración se rechaza si una entrada activa tomó entretanto sus respuestas únicas.
- **Historial.** Cada cambio se conserva pregunta por pregunta; una versión anterior puede restaurarse como versión nueva.
- **Quién ve qué.** Sin reglas, todos los que pueden usar listas ven todas las entradas. Añade reglas como "Field officers may see the entries they added themselves". Los Field Officers y los socios externos ven una lista solo cuando una regla los nombra.
- **Períodos cerrados y revisión.** Una lista puede bloquear entradas por fecha, y puede exigir que un revisor apruebe las entradas antes de que cuenten.
- **When … then ….** Una regla puede avisar a alguien, rellenar una respuesta o añadir una entrada a otra lista cuando cambia una entrada o llega una fecha.
- **Los enlaces compartidos para añadir** permiten a personas sin cuenta añadir entradas; no están disponibles para listas que contienen datos personales.
- **Lectura desde otras herramientas.** Las listas están disponibles para claves de API con el alcance de listas, para Power BI y Excel mediante el canal OData, y para asistentes de IA mediante MCP; se aplican las mismas reglas de acceso.

## Copiar los registros de un formulario a una lista

En la página de un formulario elige **See what would be copied**. DonorDesk enumera lo que se añadiría a una lista y qué preguntas se dejan fuera (las fotos, las firmas y las preguntas de lugar contienen ids que solo significan algo dentro del formulario). No cambia nada hasta que confirmes, y copiar de nuevo no añade nada dos veces. El formulario sigue siendo la fuente de verdad.

## Centros como lista

Un administrador puede copiar los centros de tu lista de lugares a una lista para que los formularios puedan elegir de ellos. La lista de lugares sigue siendo la fuente de verdad para los mapas y los resultados por lugar; la lista es una copia de la que pueden elegir los formularios.

## Describe lo que sigues

En **Lists**, **Describe what you track** lee unas frases y propone listas y preguntas, cada una junto a las palabras de las que procede. No se crea nada hasta que pulses **Make these lists**. Necesita que Ask DonorDesk esté activado para tu organización.
