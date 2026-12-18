# Cómo controlar quién ve qué en un formulario

Esta página es para **gerentes de proyecto y administradores** que diseñan formularios. Un formulario puede limitar qué **registros** ve una persona y qué **preguntas** ve o puede cambiar. Nada de esto cambia lo que suman los totales: los totales aplicados a los indicadores siguen contando todos los registros aceptados. A los administradores nunca se les aplican estas reglas.

Abre el proyecto, luego **Data**, luego **Forms**, y abre el formulario. Los ajustes están al final de la página del formulario.

## Quién puede ver qué registros

**Who can see which records** tiene una frase por regla, como "Field officers may see the records they sent themselves". Sin reglas, todos los que pueden abrir el formulario ven todos los registros. Puedes asociar una pregunta a un valor definido para cada persona (consulta **Values for people** más abajo), de modo que una regla sirva a todos los socios.

## Quién puede ver o cambiar qué preguntas

**Who can see or change which questions** limita las preguntas por rol.

1. Elige **Add a question rule**.
2. Marca los roles. No marcar ninguno significa todos.
3. Elige **May see** o **May change**, luego **Every question except…** o **Only these questions…**, y marca las preguntas.
4. Elige **Save**.

Lo que un rol no puede ver se omite para él en todas partes: la tabla de registros, los archivos, los gráficos, el conjunto de datos del formulario, el teléfono y los mensajes. Una pregunta calculada a partir de una pregunta oculta también se omite. Una pregunta que un rol puede ver pero no cambiar no se le pregunta cuando rellena el formulario. Una puntuación construida en parte con una pregunta oculta no se muestra a ese rol.

Si una regla hiciera imposible rellenar el formulario (una pregunta obligatoria que el rol no puede ver), al guardar se dice. Da a la pregunta una respuesta inicial, o deja que el rol la vea.

## Valores para personas

**Values for people** define un nombre corto y un valor para una persona del proyecto, por ejemplo `partner` = `Care`. Una regla puede entonces mostrar a cada persona solo los registros donde una respuesta coincide con su propio valor, y un registro que añade se archiva bajo su propio valor, escriba lo que escriba. Una persona sin valor no ve nada bajo esa regla.

## Períodos cerrados

**Closed periods** impiden añadir registros durante un mes, un rango de fechas o una respuesta. Un registro que cae en un período cerrado se rechaza, desde un formulario, un enlace, un teléfono o una importación, con el motivo que escribiste. Desactiva **Closed now** para volver a aceptar registros. Los registros ya almacenados no cambian.

## Cuando ocurre algo, avisa a alguien

**When something happens, tell someone** envía un mensaje cuando se envía o revisa un registro, cuando una respuesta pasa a ser algo, o un número de días antes de una fecha del registro. Puedes avisar a la persona que envió el registro, a todos los que tienen un rol en el proyecto o a una persona. Usa `{Question}` en un mensaje para citar una respuesta. Una pregunta que se oculta a algún rol nunca se cita, y nada se cita en un formulario que limita quién ve qué registros.

## Encontrar registros duplicados

**Find duplicate records** enumera los registros que dan las mismas respuestas a las preguntas que elijas, ignorando mayúsculas, acentos y espacios. **Merge into the first record** conserva el primero y aparta los demás con una nota; no se elimina nada. Puede usarlo cualquiera que pueda revisar registros, pero no una persona cuyo rol oculta una pregunta del formulario.

## Historial de un registro

**History** junto a un registro muestra quién lo envió, aceptó, devolvió o fusionó, y cuándo. Nunca muestra respuestas.
