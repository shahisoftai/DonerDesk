# Cómo configurar las finanzas de tu organización

Antes de que los equipos de los proyectos registren dinero, un **Admin** define las listas que usan las finanzas de todos los proyectos: monedas, quién puede aprobar, financiadores, tipos de cambio y categorías de presupuesto. Lo haces una vez y luego lo ajustas según haga falta.

Abre **Settings → Finance**. (Necesitas el rol de **Admin**.) Cada sección se guarda por sí sola.

## 1. Monedas

1. En **Currencies**, elige la **Reporting currency**, aquella en la que se muestran tus totales (por ejemplo USD).
2. Opcional: elige una **Local currency**.
3. Haz clic en **Save currencies**.

## 2. Quién puede aprobar gastos

En **Who may approve** hay un interruptor: **The person who entered an entry cannot approve it**.

- **Off** (predeterminado): cualquiera con derechos de aprobación (Admin, Project Manager) puede aprobar una entrada, incluida la persona que la introdujo.
- **On**: una segunda persona debe aprobar cada gasto, importe recibido e hito. Actívalo si tu donante o auditor espera separación de funciones.

## 3. Fuentes de financiación

**Funding sources** es la lista de quién financia tu trabajo. Los proyectos eligen de ella cuando añaden financiación.

1. En **Add funding source**, escribe el **Name**.
2. Elige cómo cuenta:
   - **Counts in totals**: es financiación propia. Sus importes se suman a **Obligated** y **Received** de un proyecto.
   - **Listed only**: se muestra (por ejemplo la cofinanciación de un socio) pero nunca se suma.
3. Haz clic en **Add funding source**.

Cada fuente existente muestra si **Counts in totals** o es **Listed only** (puedes cambiarlo) y tiene un botón **Retire**, que la oculta de las nuevas elecciones. Las entradas ya registradas contra ella permanecen como están.

## 4. Tipos de cambio

Si los proyectos gastan en más de una moneda, añade tipos para que los totales puedan mostrarse en la moneda de reporte.

1. En **Exchange rates**, haz clic en **Add rate**.
2. Rellena **From** y **To** (códigos de moneda), las **units of the second currency for one of the first** (por ejemplo `1.0850`), la fecha en que **Takes effect on** y una **Source** opcional.
3. Haz clic en **Add rate**.

Reglas que conviene saber:
- Un tipo se aplica desde su día hasta que se introduce uno posterior.
- **Los tipos nunca se editan.** Para cambiar uno, añade un tipo nuevo con una fecha nueva.
- Un pago se convierte con el tipo vigente **el día del pago**, nunca uno posterior. Sin tipo, el total dice **Rate needed** en lugar de adivinar.

## 5. Categorías de presupuesto

DonorDesk ya tiene **staff and volunteers, travel, supplies, equipment, services and other**. En **Budget categories**, añade las tuyas con un **Code** y un **Name**, y luego haz clic en **Add category**.

## Después de la configuración

Los equipos de los proyectos registran el dinero en la pestaña **Finance** de cada proyecto. Consulta [Cómo seguir el dinero en la pestaña Finance](/support/how-to/use-the-finance-tab).
