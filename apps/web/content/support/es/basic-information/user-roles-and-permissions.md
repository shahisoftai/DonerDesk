# Roles y permisos de usuario

Cada persona de un espacio de trabajo tiene un **rol**. El rol decide qué puede ver y hacer. DonorDesk tiene siete roles.

| Rol | Persona típica | Resumen |
|---|---|---|
| **Admin** | Jefe de programas, responsable de operaciones | Todo, incluidos equipo, facturación, ajustes y registro de auditoría. |
| **Project Manager** | Gerente de programa | Dirige proyectos: logframe, plantillas, evidencias, informes, aprobación y exportación. |
| **M&E Officer** | Monitoreo y evaluación | Logframe, indicadores (introducir y verificar), evidencias, actividades, redacción y edición de informes. |
| **Grants Officer** | Reporte a donantes / subvenciones | Plantillas, subida de evidencias, generación, edición y exportación de informes, anulaciones de confidencialidad. |
| **Field Officer** | Personal de campo | Rellenar los formularios que se les asignan, registrar actividades, tomar fotos y subir evidencias. Solo ve su propio trabajo (ver abajo). |
| **Compliance Officer** | Cumplimiento / riesgos | Verificar evidencias, gestionar la lista de verificación de cumplimiento, ver el registro de auditoría. |
| **Viewer** | Junta, enlace con donantes, auditor | Solo lectura: explorar proyectos y exportar informes. |

## Qué puede hacer cada rol

| Capacidad | Admin | Project Manager | M&E | Grants | Field | Compliance | Viewer |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Gestionar la organización y el equipo | ✓ | | | | | | |
| Crear proyectos | ✓ | | | | | | |
| Editar proyecto | ✓ | ✓ | | | | | |
| Eliminar proyecto | ✓ | | | | | | |
| Ver proyectos | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Gestionar plantillas de donante | ✓ | ✓ | | ✓ | | | |
| Gestionar el logframe | ✓ | ✓ | ✓ | | | | |
| Introducir valores de indicadores | ✓ | ✓ | ✓ | | | | |
| Verificar indicadores | ✓ | ✓ | ✓ | | | | |
| Subir evidencias | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Verificar evidencias | ✓ | ✓ | ✓ | | | ✓ | |
| Eliminar evidencias | ✓ | | | | | | |
| Registrar actividades | ✓ | ✓ | ✓ | | ✓ | | |
| Aprobar actividades | ✓ | ✓ | | | | | |
| Generar informes | ✓ | ✓ | ✓ | ✓ | | | |
| Editar informes | ✓ | ✓ | ✓ | ✓ | | | |
| Decidir sobre declaraciones marcadas | ✓ | ✓ | | | | | |
| Aprobar informes | ✓ | ✓ | | | | | |
| Reabrir un informe aprobado para cambios | ✓ | ✓ | | | | | |
| Exportar informes | ✓ | ✓ | | ✓ | | | ✓ |
| Anular la confidencialidad al exportar | ✓ | | | ✓ | | | |
| Gestionar AI Writing Style | ✓ | ✓ | | | | | |
| Gestionar la lista de verificación de cumplimiento | ✓ | ✓ | ✓ | ✓ | | ✓ | |
| Comentar | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Ver el registro de auditoría | ✓ | ✓ | | | | ✓ | |
| Gestionar la facturación | ✓ | | | | | | |
| Planificar el trabajo (crear y mover actividades planificadas) | ✓ | ✓ | ✓ | | | | |
| Actualizar el trabajo planificado que diriges | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Pedir trabajo a otras personas (asignar tareas) | ✓ | ✓ | ✓ | ✓ | | ✓ | |
| Ver el trabajo del equipo | ✓ | ✓ | ✓ | | | | |
| Plantear un problema o riesgo | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Gestionar problemas y riesgos | ✓ | ✓ | ✓ | ✓ | | ✓ | |
| Aprobar o rechazar entradas financieras | ✓ | ✓ | | | | | |
| Ver el dinero del proyecto (finanzas, presupuesto, financiación, resumen de facturación) | ✓ | ✓ | ✓ | ✓ | | ✓ | ✓ |
| Ver el análisis de los registros de todos (hoja de datos, informe de gestión, cartera, historial del marco, cambios de plan) | ✓ | ✓ | ✓ | ✓ | | ✓ | ✓ |
| Rellenar formularios | ✓ | ✓ | ✓ | | ✓ | | |

## Qué ve un Field Officer

A un Field Officer solo se le muestra lo que el trabajo de campo necesita, en cada pantalla y en los datos que sirve la aplicación:

- **Menú:** Home, Inbox y Projects.
- **Home:** **Given to you** (las instalaciones o lugares que se le asignaron, un toque para abrir el formulario) y **My week**.
- **Un proyecto:** se abre en sus **Forms**; las pestañas son **Plan** (el plan de trabajo, lista y mapa de sus actividades) y **Data** (los formularios). Las fotos entran por **Record → A photo or file**.
- **Un formulario:** la pestaña **Fill in**, solo con las instalaciones que se le asignaron.
- **People reached:** ve y cambia solo a las personas que registró él mismo.
- **Archivos:** abre los archivos ordinarios y los que subió, nunca los archivos **Sensitive** o **Highly sensitive** de otros.
- **Su teléfono:** la descarga sin conexión contiene solo sus propios lugares (sus instalaciones, los lugares del plan del proyecto y las áreas que los contienen), no toda la lista de la organización.
- **El servidor coincide con las pantallas:** todo lo que queda fuera de su trabajo se rechaza ("This is not part of your work."), incluso si alguien prueba la dirección directamente.
- Todo lo demás (finanzas, informes, ajustes, equipo, análisis de resultados, la biblioteca de evidencias, paneles) muestra **Page not found**.

Dos cosas más quedan fuera de la tabla. **Record** muestra solo los tipos de entrada que permite el rol de la persona (un número necesita el derecho a introducir valores de indicadores; una actividad necesita el derecho a registrar actividades). Y un **socio externo** no es un rol: es un Field Officer o Viewer que ve solo los proyectos que eliges y solo una lista corta de pantallas (consulta [Cómo invitar a un socio externo](/support/how-to/invite-an-outside-partner)).

Los planes limitan los puestos: los **Viewers** se cuentan por separado y a bajo coste respecto a los puestos completos (consulta [Planes y límites](/support/account-billing/plans-and-limits)).

## Asignaciones de proyecto

En **Settings → Team** de cada proyecto asignas miembros del espacio de trabajo a ese proyecto con un **project role**. El acceso a los datos de un proyecto sigue estas asignaciones además del rol del espacio de trabajo.

Consulta [Cómo invitar a miembros del equipo](/support/how-to/invite-team-members) y [Cómo cambiar el rol de un miembro](/support/how-to/manage-team-roles-permissions).
