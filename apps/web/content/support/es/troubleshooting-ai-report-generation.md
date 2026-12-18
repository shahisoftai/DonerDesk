# Solución de problemas de generación de informes con IA

DonorDesk siempre intenta darte un informe. Si la IA no puede redactar bien una sección, usa una **versión básica (determinista)** de esa sección y te dice por qué. El resto del informe continúa.

## Mensajes que puedes ver y qué hacer

| Mensaje | Significado | Qué hacer |
|---|---|---|
| AI writing is switched off for this workspace, so a basic version was used. | La IA está desactivada. | Un administrador puede activar **AI enabled** en **Settings → General**. |
| AI writing is not set up for your organisation, so a basic version was used. | No hay proveedor de IA configurado para tu espacio de trabajo. | Contacta con support@donordesk.online. |
| Aviso **Written without AI** en una sección **con un motivo** (por ejemplo "figures not in your data: 33.3") | El motivo se guarda con la sección al escribirla, así que puedes leerlo en cualquier momento. El aviso ofrece la acción adecuada: **Try again** ante un tiempo de espera o un error del servicio, **Try again, quote recorded figures only** cuando el texto usó una cifra que no está en tus datos, **Open AI settings** cuando la IA está desactivada o sin configurar. | Pulsa el botón del aviso. Antes de usar una versión básica, el sistema ya reintentó una vez por sí solo (nombrando la cifra que no debe indicar, o con un encargo más breve tras un tiempo de espera); el aviso aparece solo si ese reintento también falló. |
| Aviso **Written without AI** en una sección (sin motivo) | El redactor de IA excedió el tiempo, falló o usó una cifra que no está en tus datos verificados, por lo que se usó una versión básica. | Abre **Try AI again** y añade una instrucción breve como "quote only recorded figures; do not calculate totals or percentages", o redacta la sección a mano. Una sección que falla todos los meses suele ser un fallo de validación sobre una cifra derivada. |
| The AI service took too long for this section… Try again. | El proveedor excedió el tiempo. | Regenera esa sección. |
| The AI service returned no text / text we could not use… | El proveedor devolvió una respuesta vacía o inutilizable. | Regenera la sección. |
| The AI service could not be reached… Try again later. | Problema del proveedor o de la red. | Espera y reintenta. |
| The AI service refused this request because of personal data… | El contenido incluía datos personales que el proveedor rechaza. | Elimina los datos personales del relato o del texto de las evidencias y reintenta. |
| The AI text did not pass our fact checks, so a basic version was used. | El borrador contenía cifras o afirmaciones no respaldadas por tus datos. | Comprueba que los valores de los indicadores estén introducidos y verificados y regenera. |

Las secciones de respaldo no se facturan como borradores de IA.

## Qué hizo la IA en cada sección

Un administrador puede ver las últimas 50 secciones en las que trabajó la IA en **Settings → AI usage**: escritas, escritas tras un reintento o una versión básica (con el motivo), cuántos intentos hicieron falta y cuánto tardó. Nunca necesitas un registro del servidor para saber por qué una sección se escribió sin IA.

## Texto con un id o un nombre de archivo

Un informe nunca nombra un id de evidencia, un id de registro ni un nombre de archivo: el sistema rechaza ese borrador y pide de nuevo al redactor. Si una sección aún contiene uno después de eso, se usa la versión básica y el aviso dice "the text named an internal id or file name".

## Falta "Generate report" o está desactivado

- Necesitas un rol que pueda generar informes: administrador, gerente de proyecto, oficial de M&E u oficial de subvenciones.
- Debe haber una plantilla de donante **Reviewed** fijada al período. Aprueba primero la plantilla.
- Es posible que hayas alcanzado tus borradores de IA del mes. Revisa **Settings → Plan and billing**, compra un paquete adicional (Team/Growth) o espera al reinicio. Aún puedes redactar manualmente.
- Si ya hay una generación en curso, espera a que termine.

## El borrador es genérico o escaso

- Introduce y **verifica los valores de los indicadores** del período.
- Sube evidencias y **vincúlalas** a indicadores y actividades.
- Completa **Story answers**.
- Asegúrate de que las secciones de la plantilla del donante tengan instrucciones y preguntas obligatorias.

## Las cifras difieren de lo que esperaba

Las tablas, los gráficos y las comparaciones proceden de datos **verificados**, no de la IA. Corrige o verifica el valor del indicador y regenera o vuelve a comprobar. Usa **Use the evidence value** en la pestaña Statements para las declaraciones que no coinciden.

## La regeneración de una sección está bloqueada

| Mensaje | Solución |
|---|---|
| Sections can only be regenerated while the report is a draft. | Reabre o usa el borrador actual. |
| This is an older version of the report. | Abre la versión actual. |
| The report is still being written. | Espera a que termine la generación. |
| This section is already being rewritten. | Espera un momento. |
| You can regenerate up to N sections per hour for one report. | Inténtalo más tarde, o edita manualmente. |

## La generación parece atascada

La generación se ejecuta en segundo plano; un informe completo puede tardar varios minutos. Recarga la página del período. Si nada cambia después de unos diez minutos, escribe a support@donordesk.online con el proyecto y el período.

## No aparecen sugerencias de estilo

**AI Writing Style** debe estar habilitado para tu espacio de trabajo y activado en Settings, y solo aprende después de que tu equipo edite secciones redactadas por la IA. Consulta [Ajustes de IA](/support/advanced-features/ai-settings).
