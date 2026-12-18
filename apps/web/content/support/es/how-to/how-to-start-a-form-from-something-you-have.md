# Cómo empezar un formulario a partir de algo que ya tienes

Rara vez necesitas crear un formulario pregunta por pregunta. Abre **Projects → tu proyecto → Collect → Forms** y elige el punto de partida que encaje.

## Un modelo listo para usar

En **Start from something that exists**, elige **Make a draft from this** en un modelo, como una ficha de caso, quién-hace-qué-dónde, una alerta rápida, daños y necesidades, un registro de clínica o una evaluación de centro de salud. Obtienes un borrador con las preguntas rellenadas. **Open the draft**, cambia lo que necesites y luego **Publish**. Los modelos están marcados como "not yet checked by a sector reviewer": lee cada pregunta antes de usarla.

Un borrador no puede publicarse hasta que diga a qué indicador alimenta, salvo que sea una evaluación. Se te avisará: "Say which indicator this form feeds before publishing it."

## Un XLSForm de KoboToolbox, ODK o SurveyCTO

Elige **Start from an XLSForm**, luego **Choose an XLSForm** y selecciona el archivo `.xlsx`. Ves las preguntas, los grupos, las opciones y las reglas sencillas que se leyeron. Las filas que no se pudieron leer se enumeran con su número de fila y el motivo, por ejemplo un tipo de pregunta desconocido, para que puedas corregirlas. No se guarda nada hasta que abras la propuesta en el diseñador y la guardes.

## Tu propia herramienta en papel

Elige **Make a form from your own tool** y da un documento de Word o Excel. Las preguntas que encuentra se muestran junto a las palabras de las que proceden, con las líneas que no pudo leer. Lee encabezados, opciones marcables y espacios en blanco. No adivina.

## Registros que ya tienes

- **Import many answers from a sheet**: descarga la hoja del formulario, rellénala y luego **Check the sheet**. Una fila errónea detiene toda la importación, y **Download the rows to fix** te devuelve tu propia hoja con una columna Problems. Las respuestas importadas esperan como registros para revisar.
- **Bring in records from another system**: elige **Bring in records from another system**, escribe la **Web address (https)** y elige cómo inicia sesión (**No sign-in**, **A key (bearer)** o **A user name and password**). DonorDesk lee la lista, asocia las columnas a las preguntas por clave o etiqueta y ejecuta la importación ordinaria. La dirección y las credenciales se usan solo para esa solicitud y nunca se guardan. Importar los mismos registros de nuevo los almacena una sola vez.

## Una tabla que subiste a Data

Una columna de una tabla subida puede asociarse a las entradas de una de tus listas. Los nombres se comparan sin distinguir mayúsculas, acentos ni espacios. Solo cuenta una coincidencia única; un nombre que no coincide con nada, o con varias entradas, queda como se tecleó y se cuenta como advertencia. Consulta [Cómo llevar tus propias listas](/support/how-to/keep-your-own-lists).
