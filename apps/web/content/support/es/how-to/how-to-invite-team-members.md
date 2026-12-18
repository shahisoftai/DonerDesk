# Cómo invitar a miembros del equipo

Solo los **administradores** pueden invitar a personas y cambiar roles.

## Invitar desde la página Team

1. Haz clic en **Team** en el menú izquierdo (bajo **ADMIN**).
2. Haz clic en **Invite member**.
3. Introduce el **Email** de la persona y elige un **Role** (consulta [Roles y permisos](/support/getting-started/user-roles-and-permissions)). En **Add them to projects (optional)** marca los proyectos a los que deben unirse de inmediato; cuando acepten, se les añade a esos proyectos.
4. Haz clic en **Send invite**. Para traer a alguien de otra organización, elige **Outside partner**; consulta [Cómo invitar a un socio externo](/support/how-to/invite-an-outside-partner).

Un panel **Invitation created** muestra el enlace de aceptación (`/invite/accept?token=…`). **Por el momento DonorDesk no envía correos de invitación**, así que copia el enlace, antepón la dirección de tu espacio de trabajo y envíaselo tú mismo a la persona (correo, chat, etc.).

## Una dirección de correo, una organización

El inicio de sesión solo necesita un correo y una contraseña, así que una dirección debe pertenecer a **una organización**. Si la misma dirección ya tiene una cuenta en otra organización, iniciar sesión abre esa cuenta, no la que invitaste. Invita a la persona con una dirección distinta, o pídele que use la dirección de la otra organización para ese trabajo.

## Quién aún no se ha unido

Bajo la tabla de miembros, **Invited, not joined yet (n)** enumera a todos los que invitaste y no han aceptado. Cada fila muestra el correo, el rol y cuánto tiempo es válido el enlace (o **Expired**), con un botón **Copy link**, para que puedas enviar el enlace de nuevo sin invitar dos veces. Solo los administradores ven esta lista, porque el enlace permite unirse con ese rol a quien lo tenga.

## Qué hace la persona invitada

1. Abre el enlace (**Join your workspace**).
2. Introduce su nombre y una contraseña (al menos 12 caracteres sin espacios, usando tres de estos tipos: minúscula, mayúscula, número, símbolo).
3. Marca **I have read and accept the Terms of Service and the Privacy Policy** (queda registrado en el registro de auditoría) y hace clic en **Accept invitation**, iniciando sesión.

Se une con el rol que elegiste. Los enlaces caducan; si deja de funcionar, vuelve a invitar a la persona.

## Puestos

Los puestos completos (todos excepto los Viewers) cuentan contra tu plan: Starter 1, Team 5, Growth 15. Los **Viewers** de solo lectura se cuentan aparte (Starter 2, los demás ilimitados). Si estás en el límite debes liberar un puesto o mejorar tu plan. Consulta [Planes y límites](/support/account-billing/plans-and-limits).

## Asignar personas a proyectos

Si no marcaste proyectos al invitarlas, los miembros invitados no aparecen en un proyecto. Abre el proyecto → **Settings → Team** → **Assign member**, elige al miembro y un **project role**. Puedes usar **Remove member** para cerrar la asignación.

## Desactivar o eliminar a alguien

En **Team**, la fila de cada miembro tiene **Change role**, **Deactivate** y **Delete** (no puedes usarlos en tu propia cuenta).

- **Deactivate** impide que la persona inicie sesión. Si tiene la sesión iniciada, su sesión termina en su siguiente clic. Nada de lo que hizo cambia, y conserva su puesto. La fila muestra **SUSPENDED** y el botón pasa a ser **Reactivate**, que le permite volver a iniciar sesión con su contraseña y rol actuales.
- **Delete** es definitivo. La persona sale de todos los proyectos, su nombre y correo se borran de la lista del equipo y el puesto se libera, de modo que la dirección puede invitarse de nuevo. Todo lo que registró (actividades, valores, evidencias) permanece, mostrado como **Removed user**, y el registro de auditoría anota que ocurrió.

Ambas te piden confirmar en un cuadro que dice exactamente qué ocurrirá. La organización siempre conserva al menos un **Admin** activo: no puedes desactivar ni eliminar al último.

Una invitación pendiente que ya no quieres puede retirarse: en **Invited, not joined yet**, haz clic en **Cancel invite** en su fila y confirma. El enlace deja de funcionar de inmediato y el puesto que ocupaba queda libre; puedes volver a invitar a la persona más tarde. (A quien ya se unió se le desactiva o elimina en su lugar, como arriba.)

## También puedes invitar durante la configuración

La lista **Get started** (**Settings → Workspace setup**) tiene un paso **Invite your team** que abre el mismo formulario.
