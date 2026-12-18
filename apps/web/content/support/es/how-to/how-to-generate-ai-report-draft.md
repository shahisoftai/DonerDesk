# Cómo generar un borrador de informe con IA

El **AI Reporter** de DonorDesk redacta la narrativa de un informe para donantes a partir de los datos que ya hay en tu proyecto. Los números, las tablas, los gráficos y las comparaciones se construyen a partir de tus datos de indicadores **verificados**. La IA escribe solo la prosa que los rodea, y cada cifra que usa se comprueba contra esos datos antes de que la veas.

## Antes de generar

Abre el período de reporte (**Projects → tu proyecto → Reports**). La página dice **Ready to write this report** y enumera a partir de qué escribirá la IA:

1. **Indicator values** (**Review data** / **Enter data**) – valores introducidos y verificados, con cuántos están verificados, por ejemplo *24 of 33 verified*. Las cifras sin verificar se marcarán en el informe.
2. **Story answers** (**Answer now**) – respuestas a las preguntas del relato: qué salió bien, desafíos, por qué las metas se superaron o no se alcanzaron, qué cambió o se adaptó y (opcionalmente) una lección o historia. Los informes se leen mejor cuando explicas los desafíos y los cambios.
3. **Evidence** (**Add more**) – archivos subidos y vinculados para el período.

Luego haz clic en **Generate report**. Cuando existe el borrador, lo revisas y lo envías en el editor de informes. El menú ⋯ (**More actions**) tiene **Edit data & story**, **Scan for missing items** y **Export center**. Una barra de cuatro etapas (**Inputs → Story → Draft → Review and export**) con un botón azul de siguiente paso recorre la parte superior; **Write the draft** es su tercera etapa.

También necesitas:
- una **plantilla de donante revisada** fijada al período (consulta [Cómo subir una plantilla de donante](/support/how-to/upload-donor-template)); si no, se usa un esquema estándar y se señala;
- un rol que pueda generar informes (administrador, gerente de proyecto, oficial de M&E u oficial de subvenciones);
- borradores de IA disponibles en tu plan (consulta [Planes y límites](/support/account-billing/plans-and-limits)), salvo que uses tu propio proveedor de IA.

## Generar el primer borrador

1. Ve a **Projects → tu proyecto → Reports** y abre el período de reporte.
2. En el editor de informes haz clic en **Generate report** (el botón principal único de la parte superior derecha). Una tarjeta de lanzamiento enumera lo que se usará.
3. Observa el progreso. Un breve panel animado muestra a la IA trabajando, y las secciones aparecen según terminan. Varias secciones se redactan en paralelo, y el resumen ejecutivo y la conclusión se redactan al final, a partir de las demás secciones.
4. Si sales de la página, la generación continúa; vuelve y reabre el período.

Si una sección tarda demasiado o no supera nuestras comprobaciones de hechos, DonorDesk muestra un motivo en lenguaje sencillo y usa una **versión básica y determinista** de esa sección. El resto del informe sigue adelante, y la versión de respaldo nunca se factura como borrador de IA.

## Qué obtienes

- Un **esquema jerárquico** que refleja la plantilla del donante (secciones y subsecciones numeradas).
- **Tablas, gráficos y comparaciones** construidos a partir de hallazgos verificados: valores del período, metas, porcentaje de la meta y cambio respecto al período anterior.
- **Comprobaciones de declaraciones:** cada declaración factual se compara con las evidencias y los datos de los indicadores.
- **Fuentes** de cada sección: archivos de evidencia, actividades y actualizaciones de indicadores.
- Si **AI Writing Style** está activado, se aplican las preferencias de estilo aprobadas (consulta [AI Writing Style](/support/advanced-features/ai-settings)).

## Regenerar una sección

1. Selecciona la sección en el esquema.
2. Haz clic en el botón **↻ Regenerate** de la sección.
3. Opcionalmente escribe una instrucción ("más breve", "céntrate en los grupos de mujeres").
4. Espera el texto nuevo. Si el redactor falla o agota el tiempo, se conserva tu texto anterior.

Regenerar una sección no consume un crédito de borrador de IA, pero está limitado a un número fijo por informe y hora. Las secciones que ya aprobaste se reabren cuando las regeneras.

## Ask AI sobre una selección

Selecciona texto en el editor y usa el botón **Ask AI** (✦) para reescribir, acortar o cambiar el tono. Siempre eliges si aceptas el resultado.

## Revisar lo que escribió la IA

Trabaja las **declaraciones marcadas** (consulta [Cómo revisar y aprobar informes](/support/how-to/review-and-approve-reports)):

- **Matches evidence** – no se necesita ninguna acción.
- **Needs a decision** – la redacción no coincide con la evidencia. Corrígela, usa el valor de la evidencia, consérvala con una nota o déjala fuera.
- **Kept with a note / Left out** – tu decisión. Las declaraciones dejadas fuera se eliminan de las exportaciones.

La IA no puede inventar números: cualquier cifra que no esté en tus datos de entrada verificados se rechaza antes de que la veas.

## Créditos

| Acción | ¿Consume un crédito de borrador de IA? |
|---|---|
| Borrador completo correcto | Sí, 1 |
| Borrador de respaldo (básico) | No |
| Generación fallida | No (se libera el crédito) |
| Regenerar una sección | No (con límite de frecuencia) |
| Usar tu propio proveedor de IA (Growth/Enterprise, configurado por el equipo de DonorDesk) | No |
| Etiquetado de evidencias con IA | No |

Consulta el uso en **Settings → Plan and billing**.

## Si la generación no funciona

Consulta [Solución de problemas de generación de informes con IA](/support/troubleshooting/ai-report-generation).
