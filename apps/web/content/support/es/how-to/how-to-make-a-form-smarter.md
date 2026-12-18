# Cómo hacer un formulario más inteligente: sin repeticiones, respuestas copiadas, posiciones exactas, códigos y quién ve qué

Todos estos ajustes están desactivados hasta que los actives, así que un formulario que ya tienes funciona exactamente como antes. Abre **Projects → tu proyecto → Collect → Forms** y luego un formulario en borrador (o **New form**).

## Permitir solo un registro por centro y mes (sin repeticiones)

1. En el diseñador abre **Assessment settings** y busca **No repeats**.
2. Elige **Add a no-repeats rule**, escribe la clave de la pregunta (se muestra bajo cada pregunta) y, opcionalmente, elige una pregunta de fecha y **per month** (o día, semana, trimestre, año).
3. Lee la frase bajo la regla, por ejemplo "Only one record for the same Facility in the same month of Visit day." Eso es lo que se rechazará.

Cada forma en que llega un registro está sujeta a ella: el formulario, un enlace compartido, una hoja, KoboToolbox o SurveyCTO y la aplicación de campo. Un registro rechazado cede sus respuestas; devolverlo a espera se rechaza si otro registro las tomó. Tras publicar un formulario, **Check existing records** enumera los registros que ya comparten las mismas respuestas. Solo los enumera; no se cambia ni se elimina nada.

## Copiar una respuesta del centro que alguien eligió

Añade una pregunta **Choose from a list** (por ejemplo Facility) y luego una pregunta de tipo **Copied from the chosen entry**. Elige la pregunta de la que copiar y qué respuesta copiar (por ejemplo District). Las personas no la teclean: aparece en cuanto eligen la entrada, y el valor se conserva tal como era el día de la visita, de modo que cambiar el centro más tarde no reescribe visitas antiguas. Si una persona no puede ver esa respuesta, queda vacía en lugar de adivinarse. Elegir de una lista también funciona en el teléfono sin señal, una vez descargado el proyecto.

## Pedir una posición exacta

En una pregunta de **GPS point**, define **Least exact position accepted, in metres**. El teléfono sigue buscando hasta ser lo bastante preciso y muestra lo cerca que está. Marca **Accept a typed position or the best reading so far** si el lugar no tiene buena señal; esas posiciones se conservan y se marcan como tecleadas o mejor disponible, y las comprobaciones de la visita las mencionan.

## Escanear un código de barras o QR

Añade una pregunta **Scanned code**. En los teléfonos que pueden escanear, un botón **Scan** abre la cámara; el código siempre puede teclearse, y un formato opcional (0 dígito, L letra, A letra o dígito) se comprueba del mismo modo.

## Empezar desde un XLSForm

En la página de formularios elige **Start from an XLSForm** y elige el archivo `.xlsx` de KoboToolbox, ODK o SurveyCTO. Ves las preguntas, los grupos, las opciones y las reglas sencillas que se leyeron, y cada fila que no se pudo leer con el motivo. No se guarda nada hasta que lo abras en el diseñador y lo guardes.

## Decidir quién ve qué registros

En un formulario publicado, **Who can see which records** te permite añadir reglas como "Field officers may see the records they sent themselves". Sin reglas, todos los que pueden abrir el formulario ven todos los registros. A los administradores nunca se les aplica una regla. Estas reglas limitan quién puede mirar y exportar registros; los totales que alimentan indicadores siguen contando todos los registros aceptados.

## Tipos de pregunta que se rellenan solos

Añádelos en el diseñador en **Type**:

- **Serial number (given when the record is sent)**: define **Text before the number** (por ejemplo `VIS-`) y **Digits in the number**. El número se da cuando se envía el registro, de modo que dos personas nunca obtienen el mismo. Los números nunca se reutilizan y pueden tener huecos. Un formulario tiene uno.
- **Who added or last reviewed it (given by the system)**: elige **Which fact**, **Who added the record** o **Who last reviewed it**. Nadie lo teclea. Un registro enviado desde un enlace no tiene persona, así que queda vacío.
- **Week (epidemiological)**, **Fortnight (two weeks)** y **Month**: la respuesta se escribe de una forma, por ejemplo `2026w7`.
- **Recorded clip**: una breve grabación de audio, de hasta 10 MB.
- **A person of the organisation**: elige a un miembro del equipo.
- Una pregunta numérica puede tener **What it counts (optional)**, como "children" o "kg". Se muestra junto al cuadro y en las tablas y nunca se convierte.

## Reglas escritas como fórmulas

Abre **Rules written as formulas** en una pregunta. **Ask this only when (formula)** y **Make it required when (formula)** toman una expresión que nombra preguntas anteriores por su clave, por ejemplo `q2 == 0`. Puedes usar `+ - * /`, paréntesis, comparaciones y funciones como `IF`, `AND`, `OR`, `NOT`, `ISBLANK`, `ROUND`, `SUM`, `AVERAGE`, `MIN`, `MAX`, `COUNT`, `CONCAT`, `LEN`, `TEXT`, `DAYS` y `ADDDATE`.

Una entrada faltante nunca cuenta como 0. La aritmética con un valor en blanco da una respuesta faltante, una comparación con un blanco es desconocida, y un "ask this only when" desconocido formula la pregunta. Una fórmula demasiado larga o compleja se rechaza, nunca se adivina. Las preguntas calculadas usan el mismo lenguaje.
