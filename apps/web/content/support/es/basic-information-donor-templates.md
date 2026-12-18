# Plantillas de donante

Una plantilla de donante describe la estructura y las reglas del informe que espera un donante. DonorDesk la usa para construir el esquema del informe y guiar al redactor de IA.

## Qué contiene una plantilla

- **Secciones** en jerarquía (numeradas, con subsecciones de varios niveles).
- Por sección: las **instrucciones** del donante, las **preguntas obligatorias**, la **evidencia necesaria**, las **tablas requeridas**, el **límite de páginas** y sus propias **instrucciones de autor**.
- **Incluir en el informe** – las secciones que son solo orientación se excluyen del informe.
- **Requisitos del informe** para todo el informe.
- El **archivo original**, conservado como referencia y (opcionalmente) para el formato Word nativo del donante.

## Ciclo de vida

| Estado | Significado |
|---|---|
| Extrayendo | DonorDesk está analizando el documento. |
| Necesita revisión | La extracción terminó. Una persona debe comprobarla. |
| Revisada | Aprobada y utilizable para informes. |
| Falló la extracción | El análisis falló; reintente, pegue el texto o construya las secciones a mano. |

Cada edición se guarda como una versión nueva.

## Cómo se usa

- Un **borrador completo requiere una plantilla Revisada**. Se fija al periodo de informe.
- Una plantilla puede ser la **predeterminada** del proyecto.
- Las plantillas pueden guardarse en una **biblioteca** y copiarse a otros proyectos.
- La orientación de cada sección alimenta al redactor de IA para esa sección.

La extracción se basa en su documento. Los títulos y detalles que no se encuentran en la fuente se descartan.

Vea [Cómo subir una plantilla de donante](/support/how-to/upload-donor-template).
