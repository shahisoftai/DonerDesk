# Mensajes comunes y qué hacer

DonorDesk explica los problemas en lenguaje sencillo en la propia página. Esta guía enumera los mensajes que con más probabilidad verás.

## Inicio de sesión y acceso

| Mensaje | Qué hacer |
|---|---|
| Invalid credentials | Revisa el correo y la contraseña o usa **Forgot your password?**. |
| Google Sign-In failed. Please try again… | Vuelve a intentarlo o usa correo y contraseña. |
| The sign-in link expired. | Inicia sesión de nuevo. |
| This reset link is invalid or has expired | Solicita un nuevo enlace de restablecimiento (duran 60 minutos). |
| Invitation expired / invalid | Pide a tu administrador una invitación nueva. |
| Role … lacks permission … / You do not have permission… | Pide a un administrador el rol adecuado ([roles](/support/getting-started/user-roles-and-permissions)). |

## Límites del plan

| Mensaje | Qué hacer |
|---|---|
| You are over one or more plan limits. Reading, exporting, and deleting still work… | Libera capacidad o mejora tu plan ([planes](/support/account-billing/plans-and-limits)). |

## Bloqueos de configuración del proyecto

Se muestran en la página **Settings → Setup** del proyecto con un enlace **Fix**.

| Código | Significado |
|---|---|
| WORKSPACE_PENDING | Aún se están creando las carpetas de Google Drive. Reintenta o repara el espacio de trabajo. |
| REPORTING_PROFILE_MISSING | Crea el perfil de reporte. |
| TEMPLATE_HAS_NO_REVIEWED_REQUIRED_SECTIONS | Aprueba la plantilla del donante. |
| NO_REPORTABLE_INDICATORS | Añade al menos un indicador. |
| INDICATOR_CONFIGURATION_INCOMPLETE | Añade línea de base, meta, unidad y frecuencia. |

## Redacción con IA

Consulta la tabla en [Solución de problemas de generación de informes con IA](/support/troubleshooting/ai-report-generation) ("a basic version was used…").

## Controles de declaraciones en los informes

| Motivo mostrado | Significado |
|---|---|
| The number does not match the evidence | Usa el valor de la evidencia o edita. |
| The evidence file changed after it was checked | Verifica el archivo de nuevo. |
| The evidence has not been verified yet | Verifica la evidencia. |
| The evidence is confidential | Confirma que se puede compartir o elimina la declaración. |
| The figure is from a different period | Revisa el período de reporte. |
| The evidence only partly supports this statement | Edita o conserva con una nota. |
| It claims a cause and effect that needs a human check | Revísalo tú mismo. |

## Bloqueos de exportación

Consulta [Solución de problemas de exportación](/support/troubleshooting/export-issues).

## Data Center y gráficos de informes

| Mensaje | Qué hacer |
|---|---|
| *n* of *m* plotted values are not verified yet | El gráfico dibuja valores en borrador. Verifícalos en la cuadrícula del período para quitar la nota ([actualizar valores de indicadores](/support/how-to/update-indicator-values)). |
| Data has changed (on a chart) | Los datos cambiaron después de añadir el gráfico. Pulsa **Update** en el gráfico, en la pestaña **Chart** de la sección. |
| Cannot be redrawn | El indicador del gráfico se retiró o se eliminaron sus valores. Edita el gráfico o elimínalo. |
| This report is approved, so its content, charts included, is locked | Un aprobador lo reabre desde el menú **⋯** ([reabrir un informe](/support/how-to/reopen-an-approved-report)), o añades el gráfico a un informe en borrador. |
| This report has no draft yet | Abre el informe y genéralo primero. |
| No reporting period of this project matches the period in this row | En una hoja de datos importada, las fechas o el nombre del período no coinciden. Usa el archivo de Excel descargado como punto de partida. |
| "…" is not a number | Una celda de valor del archivo importado contiene texto. Usa números simples (1,200 y 45% están bien). |
| This value is verified, so it is left as it is | Las importaciones nunca sobrescriben los valores verificados. Pide primero a un revisor que devuelva el valor para su corrección. |
| The file is missing: Indicator code… | El archivo importado perdió su fila de encabezado. Parte de la hoja de datos descargada. |
| Say why the report is being reopened | Reabrir requiere un motivo de pocas palabras. Se conserva en el registro de auditoría. |
| Only an approved, exported or submitted report can be reopened | El informe ya es un borrador. Simplemente edítalo. |

## Subidas

| Mensaje | Qué hacer |
|---|---|
| Enter a valid Google Drive share link or file ID | Pega el enlace para compartir del archivo o su ID. |
| Failed to parse file (imports) | Usa la plantilla descargada y comprueba el tipo de archivo (XLSX, CSV o TXT). |
| Could not read the spreadsheet | Comparte la hoja de Google con la cuenta de Google conectada. |

Si una página muestra un ID **Reference**, inclúyelo al contactar con [soporte](/support/contact).
| Too many failed sign-in attempts. Try again in N minutes | El inicio de sesión se pausa tras cinco contraseñas incorrectas | Espera, o usa Forgot password |
| The words in this file were not read | No se pudo leer el archivo (escaneo, dañado o no admitido) | Pega el texto, o sube una copia nueva |
| This report's figures are locked | El informe está aprobado, enviado o cerrado | Reabre el informe para corregirlas |
