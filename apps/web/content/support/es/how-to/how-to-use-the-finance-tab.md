# Cómo seguir el dinero en la pestaña Finance

La pestaña **Finance** de un proyecto es su registro financiero: lo que se prometió, lo que ha llegado, lo que se gastó y lo que falta por venir. Es un **registro de cifras que introduces**, no un sistema contable. Cada importe nombra su moneda, y los importes en monedas distintas nunca se suman.

Abre **Projects → tu proyecto → Finance**.

Quién puede hacer qué:
- **Aprobar o rechazar** una entrada: administrador y gerente de proyecto.
- Tu administrador define las monedas y quién puede aprobar en **Settings → Finance** ([Cómo configurar las finanzas de tu organización](/support/how-to/set-up-finance-for-your-organisation)).

## Leer la parte superior de la página: Where the money stands

Cuatro cifras, cada una con una explicación sencilla debajo:

| Cifra | Significa |
|---|---|
| **Obligated** | Comprometido con este proyecto por **tus propias fuentes de financiación** (la financiación que introdujiste abajo) |
| **Received** | Dinero **aprobado** recibido de esas fuentes de financiación |
| **Still to receive** | Comprometido menos recibido |
| **Spent** | Solo gastos **aprobados** |

Si no se ha introducido nada, la página dice **None recorded**. Nunca muestra 0 para algo que nadie ha registrado.

## Paso 1: Añadir la financiación

1. En **Funding sources**, busca **Add funding**.
2. Elige la **Source** de la lista (tus financiadores; la lista procede de **Settings → Finance**), luego la **Date**, el **Amount**, la **Currency** y una **Note** opcional.
3. Haz clic en **Add funding**. Usa **Remove** en una fila para quitarla.

Una fuente marcada **Counts in totals** se suma a las cifras de la parte superior. Una fuente marcada **Listed only** (por ejemplo la cofinanciación de un socio) se enumera pero nunca se suma.

## Paso 2: Comprobar el presupuesto frente al gasto

**Budget against spending** enumera cada **línea de presupuesto** con su **Budget**, **Spent** y **Remaining**, con el porcentaje gastado. Las líneas proceden de la configuración del proyecto (la diapositiva de presupuesto del asistente). Si la página dice **Set a project budget to compare spending with time**, aún no existen líneas de presupuesto.

## Paso 3: Registrar un gasto

1. En **Expenses and money received**, busca **Add an expense**.
2. Elige la **Budget line**, la **Date**, **Paid to**, el **Amount** y **What for**.
3. Opcional: la **Funding source** que pagó, y **Proof**, un archivo que ya está en este proyecto.
4. Haz clic en **Add an expense**.

También puedes llegar a este formulario desde **Record → An expense**.

## Paso 4: Registrar dinero recibido

Usa **Record money received** en la misma sección cuando un financiador paga: elige la **Source**, la **Date**, el **Amount** y la **Currency**.

## Aprobación: nada cuenta hasta que se aprueba

Cada gasto nuevo y cada importe recibido empieza como **Waiting for approval**. Solo las entradas **Approved** cuentan en **Spent** y **Received**. Alguien con derechos de aprobación (administrador o gerente de proyecto):

1. Encuentra la entrada en la lista.
2. Hace clic en **Approve**, o en **Reject** (se requiere un motivo).

Cada entrada se decide una sola vez. Si tu organización activó **The person who entered an entry cannot approve it**, debe decidir una segunda persona. Hasta entonces la página dice cuántas entradas esperan. Puedes editar una entrada que aún está en espera.

## Añadir muchas entradas a la vez: importar desde una hoja de cálculo

1. Haz clic en **Download the template** y rellena una fila por gasto o importe recibido.
2. Haz clic en **Choose a file (.csv)**, o pega las filas en **Or paste the rows here**.
3. Haz clic en **Check the sheet**. Todavía no se guarda nada.
4. Si alguna fila tiene un problema, **no se almacena ninguna**. Recibes tu propia hoja con solo las filas por corregir y una columna **Problems**. Corrige y vuelve a comprobar.
5. Cuando la comprobación esté limpia, confirma. Las entradas se añaden y esperan aprobación.

## Anticipos

Un **anticipo (advance)** es dinero entregado a alguien para gastar más adelante. Haz clic en **Record an advance** y rellena **Held by**, **Given** (la fecha), **Amount**, **Currency** y una **Note**.

## Hitos de pago

Un **hito de pago** es un pago que hace el donante cuando entregas algo. Haz clic en **Add a milestone**: **Milestone** (lo que debe entregarse), **Amount**, **Currency** y **Due**. Un hito se aprueba cuando se entrega; solo entonces puede pagarse.

## Cuando un total dice "Rate needed"

Si pides un total en tu moneda de reporte y algunos importes están en otras monedas, DonorDesk convierte solo con un **tipo de cambio fechado el día del pago**. Sin tipo, el total dice **Rate needed** y nombra lo que falta. Nunca adivina. Pide a un administrador que añada el tipo en **Settings → Finance → Exchange rates**.

## Consejos

- Introduce primero la financiación. La parte superior de la página está vacía hasta que existe al menos una fuente de financiación.
- Introduce los gastos con un archivo de **Proof** siempre que puedas. Ayuda en una auditoría.
- Solo cuentan las entradas aprobadas, así que aprueba con regularidad.
