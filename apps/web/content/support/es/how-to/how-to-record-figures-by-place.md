# Cómo registrar una cifra para cada lugar (y obtener un mapa)

Un mapa muestra los resultados **por lugar**, así que cada cifra debe registrarse para un lugar. Lo haces una vez por indicador activando **record by place**. Después, el panel Record y las pantallas de entrada piden un número por lugar, suman el total por ti y el mapa tiene algo que dibujar.

## Activarlo para un indicador

1. Abre **Projects → tu proyecto → Plan → Results framework** y edita el indicador (su enlace **Edit**).
2. Marca **Record one figure for each place. The total is added up for you, and the map shows each place.**
3. Guarda. DonorDesk sugiere el nivel en el que registrar (por ejemplo distritos) a partir de los lugares que el proyecto ya usa; puedes cambiarlo. Los indicadores que se suman (recuentos) son los que sugiere activar. Un indicador **calculado** no puede registrarse por lugar, porque su valor se calcula, no se teclea. Una **tasa** puede registrarse por lugar, pero las tasas nunca se suman (ver abajo).

Si tu proyecto se configuró con el asistente y marcaste lugares, el asistente ya registra por lugar todos los recuentos por ti.

## Introducir las cifras

1. Haz clic en **+ Record**, elige **A number** y escoge el indicador ([Cómo registrar datos](/support/how-to/record-data)). Debajo ves un cuadro por cada lugar que usa el proyecto (los lugares de su plan o las cifras que ya tiene).
2. Teclea una cifra en cada lugar que la tenga. Un **cuadro vacío se deja fuera**; nunca se cuenta como 0.
3. Para añadir un lugar que no está en la lista, teclea su nombre; DonorDesk lo asocia con tu lista de lugares y nunca adivina.
4. En un recuento, el **total** es la suma de lo que tecleaste. En una tasa, teclea tú mismo la cifra global: DonorDesk nunca suma ni promedia tasas entre lugares. Guarda como de costumbre.

Las mismas filas están en la pantalla de indicadores del informe (**Breakdown**, por ubicación) y en el paquete sin conexión de la aplicación de campo.

## Empezar desde un lugar

Cuando has estado en un lugar y tienes varias cosas que introducir, empieza desde el lugar:

1. Haz clic en **+ Record** y elige **Everything at a place**.
2. Elige el lugar (el que usaste por última vez está arriba; escribe para buscar). Elige el día: **Today**, **Yesterday** o **Pick a day**. El período se deduce del día.
3. Ves **Planned here** (tus actividades planificadas en ese lugar, o en un lugar dentro de él, en ese período: toca una y responde **What happened?**) y **Figures for this place** (cada indicador medido allí, con lo que ya está registrado).
4. Teclea las cifras y pulsa **Save**. Solo se envían los cuadros que cambiaste. Cada cifra se añade solo a ese lugar: alguien que introduce otro lugar al mismo tiempo no te sobrescribe, y el total del indicador se suma a partir de todos los lugares. Si alguien cambió el mismo cuadro desde que lo abriste, no se guarda nada y se te dice que recargues.
5. **Split this figure** (bajo un cuadro) te permite dividir la cifra del lugar por sexo, grupo de edad, discapacidad u otro grupo. Los grupos deben sumar la cifra del lugar. Cuando todos los lugares tienen la misma división, la división de todo el proyecto se suma por ti.

**Change place** conserva el día, para que puedas ir de lugar en lugar. También funciona sin conexión, para los períodos que están abiertos ahora, una vez que hayas descargado de nuevo el proyecto en la aplicación de campo.

## Introducir todos los lugares a la vez (By place)

En la pantalla **Inputs → Indicators** de un informe, cambia **By indicator** a **By place**. Las filas son lugares, las columnas son los indicadores medidos por lugar y la fila inferior es el total. Teclea o pega un bloque directamente desde Excel; las celdas grises están bloqueadas o no se miden en ese lugar (—). **Save changes** envía solo las celdas cambiadas.

**Download Excel** da la misma disposición como libro (una hoja por nivel de lugares). Rellena las celdas sombreadas y luego **Upload Excel**: el archivo se comprueba primero. Si alguna celda es errónea, no se importa nada y se enumera cada problema. Si todo está bien ves cuántas cifras cambiarán; no se guarda nada hasta que pulses **Apply the file**. Una celda vacía deja la cifra almacenada como está.

## Ver el mapa

Junto a un indicador registrado por lugar, el marco de resultados muestra un enlace **Map**. Abre el mapa de ese indicador, en gris con los nombres de lugares, las cifras y una leyenda. Consulta [Cómo ver tu trabajo en un mapa](/support/how-to/use-the-maps-explorer).

Un **mapa vacío dice por qué** y ofrece un botón: por ejemplo *no places yet* (**Where we work**), *no indicator is recorded by place* (**Record every count by place**, que lo activa para cada indicador de recuento que puede registrarse por lugar), *no figures yet* o *places to confirm*. Para conservar un mapa, **Add to a dashboard** lo pone en un panel de un solo mapa.

## Lo que no hace

- Registrar por lugar no cambia el valor del indicador para el período: el total es lo registrado, como antes.
- Una tasa se muestra para el lugar que la reportó, nunca combinada en un total; un área superior no muestra ninguna cuando varios lugares reportaron.
- Un lugar sobre el que nadie reportó se muestra como **not recorded**, nunca como cero.
- Una cifra verificada, un indicador calculado y un período cerrado tampoco pueden cambiarse desde un lugar; el motivo se muestra junto a la cifra.

Consulta también [Cómo elegir las áreas en las que trabaja un proyecto](/support/how-to/choose-where-you-work) y [Cómo configurar tu lista de lugares](/support/how-to/set-up-your-places-list).
