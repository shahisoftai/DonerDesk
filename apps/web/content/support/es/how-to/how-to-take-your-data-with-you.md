# Cómo llevarte tus datos

Si quieres una copia de todo lo que tu organización ha puesto en DonorDesk, un administrador puede descargarla en cualquier momento desde **Settings → General → Take your data with you**.

Hay dos descargas:

- **Download records**: todo excepto los archivos de evidencia propiamente dichos.
- **Download records and evidence files**: todo, incluidos los archivos de evidencia almacenados en DonorDesk. Esta es más grande y tarda más en prepararse.

Los archivos almacenados en Google Drive permanecen en Google Drive. La descarga los enumera para que puedas encontrarlos.

## Qué contiene el ZIP

- Un archivo por tipo de registro (por ejemplo proyectos, valores de indicadores, actividades, informes, el registro de auditoría). Cada línea de un archivo es un registro, en un formato que una hoja de cálculo o un script puede leer.
- Los archivos de evidencia, en carpetas con el nombre de su registro.
- Un archivo llamado `manifest.json` que enumera cuántos registros contiene cada archivo, qué archivos de evidencia se incluyeron y cuáles se omitieron, con el motivo.

## Qué nunca se incluye

Las contraseñas, los hashes de contraseñas y los enlaces de invitación nunca están en la descarga. Los registros internos que solo usa el sistema se dejan fuera, y el manifiesto los nombra.

## Si una descarga no empieza

Solo se puede preparar una descarga a la vez para tu organización. Si ves *"An export is already being prepared,"* espera unos minutos y vuelve a intentarlo.
