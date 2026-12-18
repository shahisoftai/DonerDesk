# Cómo subir una plantilla de donante

Una **plantilla de donante** le dice a DonorDesk cómo quiere el donante que se estructure el informe. DonorDesk lee el documento del donante, extrae el esquema del informe y las instrucciones, y te permite revisarlos antes de que se escriba nada.

Quién puede gestionar plantillas: administrador, gerente de proyecto y oficial de subvenciones.

## Paso 1: Añadir la plantilla

1. Abre tu proyecto y ve a **Reports → Donor templates**, luego haz clic para crear una plantilla nueva.
2. Elige **cómo quieres añadirla**:
   - **Upload the template file** – Word (.docx), PDF, texto, Markdown, Excel o CSV, de hasta 20 MB. Word conserva mejor los encabezados y las tablas. Los PDF escaneados no se pueden leer; pega el texto en su lugar.
   - **Paste the template text** – útil cuando el donante envió instrucciones en un correo o en un documento escaneado. La extracción trabaja a partir de este texto y puedes corregirlo antes.
   - **Build the sections myself** – empieza vacío y añade secciones en la pantalla siguiente.
3. Da un **nombre** a la plantilla y define el **idioma de la plantilla**.
4. Haz clic en **Extract and review**. El archivo original se conserva con la plantilla.

## Paso 2: Esperar el análisis

Un panel animado muestra el avance ("Reading the document's headings and structure…", "Working out the report's outline…", "Finding required tables, questions and word limits…"). Una plantilla de donante completa suele tardar de uno a tres minutos. Puedes dejar la página abierta; se actualiza sola.

Cómo funciona: DonorDesk primero lee todo el documento para construir la **tabla de contenidos** (hasta cuatro niveles), fundamenta cada título en el texto fuente y luego extrae las orientaciones de cada sección. Todo lo que no encuentra en la fuente se descarta en lugar de inventarse. Si falla el paso de IA, se usa un extractor basado en encabezados, y el resultado se marca para una revisión cuidadosa.

Si el estado pasa a **Extraction failed**, puedes reintentar, pegar el texto o crear las secciones tú mismo.

## Paso 3: Revisar (obligatorio)

La plantilla se marca **Needs review**. Comprueba cada parte:

- **Template sections** – el esquema. Renombra, reordena, anida o elimina secciones. Cada sección puede contener las **instructions** del donante, las **mandatory questions**, las **evidence needed**, las **required tables**, el **page limit** y tus propias **author instructions**. Desactiva **Include in report** en las secciones que son solo orientación.
- **Report requirements** – reglas para todo el informe (idioma, extensión, formato, anexos y similares).
- **Source panel** – compáralo con el texto original.
- **AI brief preview** – muestra lo que se le dirá al AI Reporter para una sección.

Luego haz clic en **Approve template**. El estado pasa a **Reviewed**.

## Paso 4: Usarla

- Los nuevos períodos de reporte usan automáticamente la plantilla adecuada para su tipo: primero una plantilla aprobada escrita exactamente para ese tipo, luego la **plantilla predeterminada** de tu proyecto (defínela o bórrala con **Use this template as the project default**) y luego la estructura integrada. Así, una plantilla aprobada de *Final report* se usa para el informe Final sin ningún paso adicional. Para cambiarla más adelante, consulta [Cómo cambiar la plantilla de un informe](/support/how-to/change-a-reports-template).
- Un borrador completo requiere una plantilla **Reviewed**. Se fija al período de reporte, de modo que las ediciones posteriores no cambian los informes ya escritos.
- **Save to template library** te permite copiar una plantilla a otros proyectos.

## De qué plantilla parte un informe

Cada tipo de informe tiene su propia plantilla predeterminada. En una tarjeta de plantilla, **Make default for Monthly** (o Final, Quarterly...) la define solo para ese tipo, y la etiqueta **Used for** muestra dónde se aplica la plantilla. Subir o aprobar una plantilla nunca cambia ninguna plantilla predeterminada. Editar las instrucciones de una plantilla conserva su aprobación; añadir una sección reabre la revisión.

## Versiones

Cada edición crea una versión nueva. Abre **Version history** para ver y comparar versiones anteriores. Eliminar una plantilla la elimina junto con su historial, pero los períodos de reporte conservan la copia con la que se generaron.

## Salida de Word nativa del donante (opcional)

Si el donante dio una plantilla de Word que debe rellenarse, abre la página de **mapping** de la plantilla, sube el .docx original, asigna regiones del documento a secciones, revisa cada región asignada y aprueba. La aprobación de la asignación puede bloquearse a un período de reporte para que las exportaciones intenten la representación nativa del donante.

## Consejos

- Empieza con el archivo de Word original del donante cuando lo tengas.
- Comprueba las secciones obligatorias y los límites de palabras: guían al AI Reporter.
- Una plantilla debe tener al menos una **sección obligatoria revisada** antes de que el proyecto cuente como listo para reportar.

Consulta también [Comprender las plantillas de donante](/support/getting-started/donor-templates).
