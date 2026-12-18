# Cómo hacer seguimiento de dependencias, presupuesto, personas alcanzadas y carga de trabajo

Estas herramientas son opcionales. Un proyecto que no las usa funciona exactamente como antes.

## Comes after (dependencias)

Abre una actividad planificada y elige **Comes after**, luego elige la actividad que debe terminar primero. Cada actividad puede esperar a una o más.

- Mover la actividad anterior **más tarde** mueve las que esperan por ella, el mínimo de días necesario. Moverla **antes** no adelanta a las demás.
- Una actividad que ya está hecha o cancelada no se mueve. DonorDesk te dice que está bloqueada, para que decidas qué hacer.
- Una actividad no puede esperar a sí misma, ni por un vínculo duplicado, ni en un bucle. Los vínculos no pueden cruzar proyectos.
- Las actividades que aún esperan muestran "Waiting for …" en la lista y en el cronograma.

## Presupuesto

En una actividad planificada, añade **líneas de presupuesto**: un código, una categoría de costo, un donante, un importe y una moneda. Luego introduce **gastos** contra una línea, con la fecha y un archivo de evidencia opcional.

- Una línea sin importe muestra **No budget set**, no cero.
- Cuando el gasto supera el importe de una línea, la línea se marca como sobre presupuesto. No se bloquea nada.
- Los totales del proyecto aparecen en la tarjeta de presupuesto del proyecto y en la exportación a hoja de cálculo.

## Personas alcanzadas

En la página **People reached** del proyecto (**Overview → More → People reached**) puedes registrar personas por **código de caso**, con sexo, grupo de edad, lugar y fecha de incorporación. DonorDesk no guarda nombres, números de teléfono ni números de identificación. Debes marcar que se registró el consentimiento antes de guardar.

- Se rechaza un código de caso ya usado en el proyecto.
- Un probable duplicado (mismo sexo, grupo de edad y lugar, y un código parecido) se marca para que decidas. No se fusiona nada por ti.
- Puedes importar una exportación de **Kobo u ODK** como archivo CSV. Guarda la asignación de columnas para el proyecto, de modo que la siguiente importación no necesite configuración. Cada fila se comprueba primero: si alguna fila es errónea o un código choca, se rechaza todo el archivo y se nombra la línea.

## Carga de trabajo

En **Settings → Team** del proyecto puedes ver cuántas actividades planificadas abiertas dirige cada persona, por semana, frente a un límite que tú fijas. Una sobrecarga se muestra con palabras. Es una advertencia, no un bloqueo. El esfuerzo se cuenta en actividades (puedes dar a una actividad un peso de 1 a 5); no se registran horas.

## Recordatorios automáticos

**Settings → Team** también enumera dos reglas de recordatorio, cada una activada o desactivada para el proyecto: una actividad planificada que empieza pronto sin responsable (al gerente de proyecto) y una actividad terminada que aún necesita sus archivos (a su responsable). Cada regla muestra qué envió y cuándo.
