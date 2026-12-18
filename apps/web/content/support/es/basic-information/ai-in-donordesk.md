# La IA en DonorDesk

La IA te ayuda a escribir y organizar más rápido. **Las personas siguen al mando**: verifican los datos, deciden sobre las declaraciones marcadas, editan y aprueban.

## Dónde se usa la IA

| Función | Qué hace |
|---|---|
| **Donor template extraction** | Lee el documento del donante, construye el esquema (primero la tabla de contenidos) y extrae instrucciones, preguntas, tablas y límites. Todo lo que no se encuentra en la fuente se descarta. |
| **AI Reporter** | Redacta cada sección del informe a partir de hallazgos verificados, siguiendo la plantilla. |
| **Section regenerate and Ask AI** | Reescribe una sección o un texto seleccionado (reescribir, acortar, ampliar, adaptar al donante). |
| **Evidence tagging** | Sugiere etiquetas, resúmenes y advertencias de sensibilidad. |
| **Activity narratives** | Sugiere una narrativa pulida a partir de tu resumen. |
| **AI Writing Style** | Aprende las preferencias de redacción a partir de las ediciones de tu equipo (opcional, solo estilo). |

## Cómo se mantiene honesto al redactor de informes

- **La IA no escribe los números.** Las tablas, los gráficos, las comparaciones y el porcentaje de la meta se construyen a partir de datos verificados.
- Cualquier número del texto de la IA que no esté en tus entradas se rechaza antes de que lo veas.
- Cada declaración se compara con las evidencias y los datos de indicadores, y se marca **Matches evidence**, **Needs a decision**, etc.
- Si una sección falla o agota el tiempo, se usa una **versión básica** y se te dice por qué. El resto continúa.
- Las evidencias Sensitive y Highly sensitive se excluyen de la redacción.
- Cada generación registra el modelo y la versión del prompt.

## Proveedores

DonorDesk usa proveedores de IA configurados por la plataforma (se admiten varios). Los espacios de trabajo Growth y Enterprise pueden solicitar usar su propio proveedor de IA; en ese caso no se usan créditos de DonorDesk.

## Créditos

Los borradores de informe con IA correctos usan créditos mensuales (Starter 5, Team 20, Growth 100). Las alternativas de respaldo y la regeneración de secciones no se facturan; hay paquetes de recarga disponibles. Consulta [Planes y límites](/support/account-billing/plans-and-limits).

## Control

- Desactiva la IA en **Settings → General**. El reporte manual siempre funciona.
- Revisa todo lo que escribe la IA antes de aprobar.

Consulta [AI Settings](/support/advanced-features/ai-settings) y [Cómo generar un borrador con IA](/support/how-to/generate-ai-report-draft).
