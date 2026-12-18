# Seguridad de los datos

Cómo protege DonorDesk los datos de tu organización. La página pública [Security & trust](/security) tiene el resumen actual.

## Aislamiento de inquilinos

Cada organización es un **tenant** independiente. Cada fila de datos del tenant lleva el ID de tu organización, y **la propia base de datos aplica seguridad a nivel de fila**: una sesión limitada a una organización no puede leer ni cambiar las filas de otra, aunque el código de la aplicación tuviera un error. El rol de base de datos de la aplicación no tiene forma de saltarse esto.

## Control de acceso

- Los **roles** controlan qué puede ver y hacer cada persona (consulta [Roles y permisos de usuario](/support/getting-started/user-roles-and-permissions)).
- Las **asignaciones de proyecto** limitan en qué proyectos trabaja un miembro.
- Las sesiones usan cookies seguras httpOnly que los scripts de la página no pueden leer.
- Las contraseñas se almacenan con hash, nunca en texto plano.
- Inicia sesión con correo y contraseña o con Google. DonorDesk no ofrece actualmente autenticación de dos factores.

## Cifrado

Los datos se cifran en tránsito (TLS). Los datos en reposo se cifran cuando lo admite la infraestructura de almacenamiento.

## Tus archivos

- **Google Drive (vínculo primero):** las evidencias permanecen en tu propio Drive. DonorDesk conserva referencias y acceso, no una copia del archivo.
- **Almacenamiento de DonorDesk (opcional):** almacenamiento de objetos gestionado para las organizaciones que lo eligen.

## Evidencias confidenciales

Los archivos marcados **Sensitive** o **Highly sensitive**:
- se excluyen de la redacción con IA;
- activan un bloqueo de exportación si un informe los cita, hasta que un Admin o Grants Officer lo confirme;
- se marcan en la lista de verificación de cumplimiento.

## La IA y tus datos

Los proveedores de IA reciben solo lo necesario para redactar la sección que pides y están obligados a procesarlo únicamente para ese fin. Los borradores se comprueban frente a tus datos verificados y se registran los prompts y versiones de modelo. Puedes desactivar la IA por completo en **Settings**, y los espacios de trabajo Growth/Enterprise pueden usar su propio proveedor de IA. AI Writing Style aprende solo redacción, nunca hechos ni números.

## Registro de auditoría

Las acciones se registran en un registro de auditoría (Admin, Project Manager y Compliance Officer pueden verlo). Los registros no se pueden editar.

## Residencia de datos

Elige un ajuste de residencia de datos al registrarte o en **Settings** (Platform default, EU, US, Africa, Asia). Restringe dónde pueden escribirse los datos de tu organización. La residencia de datos personalizada forma parte del plan Enterprise; contáctanos si tienes un requisito específico.

## Subencargados del tratamiento

Creem (pagos), Google Drive (almacenamiento opcional), Cloudflare R2 (almacenamiento gestionado opcional) y los proveedores de IA configurados para tu espacio de trabajo. No se usa ningún subencargado para tu contenido salvo que tu configuración lo seleccione. Puedes solicitar una lista completa en legal@donordesk.online.

## Informar de una inquietud

Escribe a privacy@donordesk.online. Para solicitar un Acuerdo de Tratamiento de Datos (Growth/Enterprise), escribe a la misma dirección o usa el [formulario de contacto de ventas](/contact-sales).
