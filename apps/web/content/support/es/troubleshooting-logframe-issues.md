# Solución de problemas del logframe

## La importación del logframe no creó nada

- "No new items were created. Existing codes are skipped; check the file for parseable rows." – las filas cuyo código ya existe se omiten. Usa la hoja **Logframe** de la plantilla descargada (XLSX, CSV o TXT).
- Comprueba los nombres de los encabezados y que cada fila tenga un código, un nivel (Goal, Outcome, Output o Activity) y un título.
- Los códigos padre deben existir en el archivo o en el proyecto.

## La importación de indicadores no creó nada

- "No new indicators were created… check that each indicator code matches a logframe item code in this project." – importa primero el logframe y luego los indicadores con la hoja **Indicators**.
- Los códigos de indicador existentes se omiten.

## No puedo arrastrar un elemento

Arrastrar y soltar requiere permiso de edición (administrador, gerente de proyecto u oficial de M&E). Usa como alternativa el menú **Move to** (que incluye **top level**).

## No se importan dos indicadores para un mismo elemento del logframe

Por defecto el código de un indicador debe ser igual al de su elemento del logframe, por lo que cada elemento puede llevar uno. Añade la columna opcional **Logframe Code** (última columna de la plantilla) con el código del elemento. Consulta [Cómo corregir, mover o eliminar un indicador](/support/how-to/fix-or-remove-an-indicator).

## Vinculé un indicador al elemento equivocado

Abre el indicador y usa **Move indicator**. No hace falta eliminar nada.

## No puedo añadir un indicador

Primero debes elegir el elemento del logframe que mide. Crea el elemento y luego añade el indicador.

## "Not calculable" en los informes

Los indicadores de porcentaje y de razón necesitan un cálculo. Abre el indicador, elige los indicadores **numerador** y **denominador** y usa **Save calculation**.

## Los valores parecen incorrectos en los informes

- Revisa la **Reporting basis**: suma, promedio, máximo, mínimo, acumulado o último valor.
- Revisa **Direction of progress** (Higher is better / Lower is better).
- Usa el **History** del indicador para ver qué se introdujo.

## El proyecto no está listo para reportar por los indicadores

Cada indicador cuantitativo necesita **línea de base, meta, unidad y frecuencia**. Consulta [Solución de problemas de configuración de proyectos](/support/troubleshooting/project-setup).

## El desglose no suma

En los indicadores Number y Currency, cada desglose debe ser igual al total del período. Corrige las categorías o el total.

## "The code of an indicator in an approved framework does not change"

El marco ha sido aprobado, por lo que los códigos de sus indicadores están fijados. Archiva el indicador y añade uno nuevo con el código que quieras (consulta [Cómo corregir, mover o eliminar un indicador](/support/how-to/fix-or-remove-an-indicator)).

## Al guardar una meta se pregunta "Why are you changing this?"

Un informe que se ha aprobado usó este indicador. Escribe el motivo (al menos diez caracteres) y guarda de nuevo; se conserva en el historial del marco.

## Los niveles tienen los nombres equivocados

Los nombres de los niveles siguen la **Results framework wording** del proyecto, en **Settings → Setup → Reporting profile**. Elige allí los términos de tu donante, o **My own words**.

## Un logframe descargado muestra un guion en una celda

Un guion significa que no se escribió nada allí (por ejemplo, sin línea de base o sin supuesto para ese resultado). Nunca es un cero.
