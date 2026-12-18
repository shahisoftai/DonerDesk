# Cómo añadir campos, usar recordatorios automáticos y cambiar muchas actividades a la vez

Tres herramientas ayudan a un gerente de proyecto a mantener el plan al día sin volver a teclearlo. Son opcionales. Un proyecto que no las usa funciona como antes.

## Añadir tus propios campos a las actividades planificadas

Un proyecto puede añadir hasta 20 campos propios a las actividades planificadas, por ejemplo "District" o "Distribution round".

1. Abre una actividad planificada y expande **Add a field to this project**.
2. Da un nombre al campo (hasta 80 caracteres) y elige su tipo:
   - **Text**: hasta 500 caracteres.
   - **Number**.
   - **Date**.
   - **Choice**: una lista de hasta 30 opciones.
3. Guarda. El campo aparece entonces en todas las actividades planificadas del proyecto.

- Solo un gerente de proyecto puede añadir un campo. DonorDesk rechaza un nombre que ya se usa en el proyecto.
- Un campo que se deja en blanco sigue en blanco. Nunca se muestra como cero.

## Recordatorios automáticos

En **Settings → Team** del proyecto, la tarjeta **Automatic reminders** enumera dos reglas. Cada una tiene una frase, un interruptor y los números que se pueden configurar.

| Regla | Qué hace | Valor predeterminado | Puedes cambiar |
|---|---|---|---|
| Tell the project manager when an activity starts soon with no lead | Envía un aviso al gerente de proyecto cuando una actividad planificada empieza dentro del número de días definido y nadie la dirige | Activada, 3 días antes | De 1 a 14 días |
| Tell the lead when a finished activity still needs files | Envía un aviso al responsable mientras falten los archivos marcados como aún necesarios, durante el número de días definido tras el fin de la actividad | Activada, 14 días después | De 1 a 60 días |

Desactiva una regla con su interruptor. No se envía nada para una regla desactivada.

## Cambiar muchas actividades a la vez

1. Abre **Plan → Work plan** y cambia a la vista **List**.
2. Marca las actividades que se van a cambiar.
3. Elige qué cambiar: mover las fechas, definir el responsable, definir el inicio o cancelar.
4. Revisa la vista previa. Muestra cada actividad que cambiará antes de guardar nada.
5. Confirma.

- Las actividades hechas y canceladas no se mueven.
- Para ver o cambiar una actividad, selecciona su fila. Los detalles se abren en un panel a la derecha, sobre la lista, de modo que no sales de la lista.

## Comprobaciones necesarias antes de publicar

- El formulario de campo personalizado, incluido el mensaje de nombre duplicado.
- Que llegue un aviso por cada regla de recordatorio automático en un proyecto de prueba (y si llega también por correo además de en la aplicación).
- La vista previa del cambio masivo y el deshacer tras un cambio masivo (el servidor admite deshacer; comprueba dónde aparece en pantalla).
- No publiques "deshacer" ni el canal exacto de entrega de los recordatorios hasta haberlos visto.
