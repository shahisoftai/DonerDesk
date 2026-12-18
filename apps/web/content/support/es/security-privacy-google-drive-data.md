# Cómo se almacenan tus datos con Google Drive

DonorDesk funciona mejor cuando conectas el Google Drive propio de tu organización. Esta página explica exactamente qué permanece en tu Drive y qué conserva DonorDesk.

## Qué permanece en tu Google Drive

- Los archivos de evidencia que subes mediante DonorDesk o vinculas desde Drive.
- El árbol de carpetas del proyecto que DonorDesk crea por ti (plantillas, logframe, evidencias, finanzas, informes enviados).
- Los archivos que exportas a tu Drive.

Google almacena estos archivos conforme a **tu propio acuerdo con Google**. Tú controlas con quién se comparten y cuánto tiempo se conservan. Para estos archivos, Google es tu proveedor de servicios, no un subencargado de DonorDesk.

## Qué conserva DonorDesk en sus propios servidores

DonorDesk está alojado en un centro de datos de Contabo. Incluso con Drive conectado, DonorDesk conserva:

- Referencias a tus archivos de Drive (ID del archivo, nombre, enlace).
- El texto extraído de los archivos, usado para la búsqueda y la redacción con IA.
- Borradores de informes, valores de indicadores, registros de actividades, comentarios y el registro de auditoría.
- Datos de la cuenta y de facturación.

Cuando usas la redacción con IA, fragmentos de este texto se envían al proveedor de IA configurado para tu espacio de trabajo. Consulta [Subencargados](/subprocessors).

## Qué acceso solicita DonorDesk

| Permiso | Por qué |
|---|---|
| Acceso a los archivos que DonorDesk crea o que abres con él (`drive.file`) | Crear carpetas y guardar o leer las evidencias que elijas |
| Leer nombres de archivos y carpetas (`drive.metadata.readonly`) | Listar y vincular los archivos que selecciones |
| Leer hojas de cálculo (`spreadsheets.readonly`) | Importar datos de las Hojas de cálculo de Google que elijas |
| Iniciar sesión con Google (`openid`) | Solo si usas el inicio de sesión con Google |

DonorDesk no solicita acceso a todo tu Drive ni a tu correo.

## Tus responsabilidades

- Eres responsable de la seguridad, los ajustes de uso compartido, la conservación y el costo de tu Drive.
- Si eliminas un archivo en Drive, DonorDesk ya no puede leerlo, pero su registro, el texto extraído y las entradas de auditoría permanecen hasta que los elimines en DonorDesk.
- Si desconectas Drive, dejan de funcionar las funciones que leen tus archivos.

## Desconectar

Elimina DonorDesk en cualquier momento en tu cuenta de Google, en **Security → Third-party access**. Pide a un administrador que elimine los registros de evidencias en DonorDesk, o escribe a privacy@donordesk.online para eliminar tu espacio de trabajo.

Consulta también: [Cómo conectar Google Drive](/support/how-to/connect-google-drive), [Tratamiento de datos](/support/security-privacy/data-handling), [Anexo de tratamiento de datos](/dpa).
