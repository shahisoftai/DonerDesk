# Cómo usar la lista de verificación de cumplimiento

La lista de verificación de cumplimiento enumera lo que falta o es débil antes de que un informe pueda salir: evidencias faltantes, indicadores sin verificar, declaraciones sin respaldo, anexos que faltan, etc. Ábrela desde **Reports → Compliance** en el menú izquierdo (todos los proyectos) o desde la página **Reports → Compliance** del proyecto.

Roles que pueden gestionar los elementos de la lista de verificación: Admin, Project Manager, M&E Officer, Grants Officer y Compliance Officer.

## Leer la página

- **Reporting period** – elige el período en el que trabajas.
- **Report readiness** y su **Readiness explanation** – qué está bajando la puntuación.
- Elementos de la **Checklist** con gravedad (Low, Medium, High, Critical), estado y enlaces a la actividad, el indicador o la evidencia relacionados.
- **Indicators** – estado de verificación de los indicadores del período.
- **Resolved items** – lo que ya está hecho.

## Dos tipos de elemento

| Tipo | Ejemplos | Quién lo cierra |
|---|---|---|
| **Data items** | "No activity updates submitted", "Beneficiary data disaggregated", "Financial figures entered", valores de indicadores pendientes de verificación, cálculos de indicadores por confirmar, déficit de evidencias | **Se cierran cuando se actualiza la lista de verificación** y tus datos los satisfacen. Cuando termines de introducir datos (sobre todo en un informe final), usa **⋯ → Scan for missing items**: elementos como "No activity updates submitted" o "Financial figures entered" pueden seguir abiertos hasta entonces, y el escaneo los cierra con la nota "Closed automatically". |
| **Confirmations** | "AI-generated content reviewed", "Sensitive data handling confirmed", aprobaciones, registros de adquisiciones, requisitos del donante | **Solo una persona.** Los datos nunca los marcan por ti. |

Así, en un informe correcto solo resuelves las confirmaciones. Una confirmación que has decidido permanece decidida: volver a escanear no la hace reaparecer. Solo reaparecería como un elemento *distinto* si algo nuevo necesita tu atención.

## De dónde proceden los elementos

DonorDesk construye la lista de verificación a partir de los requisitos de la plantilla de tu donante, los medios de verificación de tu logframe, las actividades y las evidencias subidas. Se vuelve a comprobar cuando cambian los datos (un escaneo manual es la forma segura), y regenerarla no crea duplicados ni sobrescribe decisiones que ya registraste. En el editor de informes, **⋯ → Scan for missing items** la actualiza a demanda.

## Estados

| Estado | Significado |
|---|---|
| Open | Necesita atención. |
| In progress | Alguien está trabajando en ello (la nota es opcional). |
| Resolved | Corregido, con una **nota obligatoria** que describe cómo. |
| Accepted risk | Continúas a sabiendas. Los elementos de gravedad alta te piden confirmar que tienes la autoridad. |
| Not applicable | No se aplica a este informe. |

## Elementos que se cierran solos

Un elemento que describe el estado de tus datos (existe una actividad, las finanzas están verificadas, se registró un desglose, cada valor de indicador está verificado) se cierra automáticamente la próxima vez que abres la lista de verificación o la preparación del informe, con la nota "Closed automatically: …". Nunca tienes que pulsar **Scan for missing items** para eso; el escaneo sigue sirviendo para encontrar carencias nuevas. Los elementos que necesitan a una persona (aprobación, manejo de datos sensibles, contenido de IA revisado) nunca los cierran los datos.

## Resolver un elemento

1. Abre el elemento y usa **Start work**, **Resolve**, **Accept risk** o **Not applicable**.
2. Escribe la nota (obligatoria) y haz clic en **Confirm**. Es **un solo paso**. Aceptar un riesgo de gravedad alta muestra un recordatorio para confirmar que tienes la autoridad.
3. ¿Te equivocaste? Aparece un mensaje en la parte inferior: **Resolved · Undo**. Haz clic en **Undo** (permanece unos 12 segundos) y el elemento vuelve a estar abierto con su nota borrada.

Tu nota se guarda con el elemento y queda registrada en el registro de auditoría.

Por ejemplo, si el elemento es "missing attendance sheet", sube el archivo, vincúlalo a la actividad y luego resuelve el elemento. Algunos elementos se resuelven solos cuando añades la evidencia que falta.

## Quién dio fe

Un elemento que necesita a una persona (aprobación, datos sensibles, registros de adquisiciones, contenido de IA revisado) registra a la persona que lo decidió. Solo un administrador o un gerente de proyecto puede dar fe de varios a la vez; para cualquier otra persona la acción masiva deja esos elementos y te dice cuántos, y los decides uno por uno. Resolver en bloque tiene ahora un solo paso: elige, añade la nota y pulsa el botón que dice lo que ocurrirá.

## Resolver muchos a la vez

Haz clic en **Bulk actions**, marca los elementos (o **Select all**), elige la acción y añade una nota compartida, y aplica. Haz clic en **Exit bulk** para salir.

## Cómo afecta al informe

Los elementos bloqueantes de la lista de verificación aparecen en **Report checks** del informe y deben despejarse, o aceptarse explícitamente, antes de la aprobación y la exportación.
