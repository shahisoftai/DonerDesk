# Guía del inventario de evidencias

Un inventario de evidencias es un registro estructurado de cada documento de respaldo de los resultados reportados de tu proyecto. Mantener un inventario de evidencias completo y organizado durante todo el proyecto, y no solo en el momento de reportar, es una de las prácticas más eficaces para un reporte creíble.

## Por qué importa un inventario de evidencias

Sin un inventario de evidencias estructurado:

- La redacción de informes se vuelve frenética en la fecha límite
- Las evidencias se duplican o se pierden
- Los auditores no pueden verificar las afirmaciones
- Los oficiales de programa que piden evidencias tienen que esperar
- La calidad de los datos sufre porque las evidencias se recopilan de forma incoherente

Con un inventario bien mantenido:

- Los informes se escriben en horas, no en días
- Cada afirmación está respaldada por un registro de evidencia rastreable
- Las respuestas a auditorías se preparan rápida y confiadamente
- Las visitas de monitoreo transcurren sin problemas porque los datos están organizados
- Las lagunas de evidencia se identifican y se llenan de forma proactiva

## La estructura del inventario de evidencias

Cada registro de evidencia debe capturar los siguientes campos:

### Campos obligatorios

| Campo | Descripción | Ejemplo |
|---|---|---|
| **Evidence ID** | Identificador único de este registro | EV-2026-Q2-001 |
| **Date Collected** | Cuándo se recopilaron los datos | 15 de junio de 2026 |
| **Date Uploaded** | Cuándo se introdujo el registro en DonorDesk | 16 de junio de 2026 |
| **Type** | Categoría de evidencia | Household Survey |
| **Methodology** | Cómo se recopilaron los datos | Cuestionario estructurado, n=312, muestreo aleatorio |
| **Data Source** | Quién o qué proporcionó los datos | Beneficiarios de las aldeas objetivo |
| **Location** | Dónde se recopilaron los datos | Condado de Migori, aldeas A–D |
| **Indicators Supported** | Qué indicadores del logframe respalda esta evidencia | IND-1.2a, IND-2.1 |
| **Collected By** | Nombre y rol de la persona responsable | J. Okoth, M&E Officer |
| **Reviewed By** | Nombre y rol del revisor de calidad | S. Amina, M&E Manager |
| **File Reference** | Enlace de Drive o título de la evidencia en DonorDesk | DD-EV-2026-Q2-001 |
| **Limitations** | Problemas conocidos de calidad de los datos | Tasa de respuesta del 78 %; posible sesgo de recuerdo |

### Campos opcionales (recomendados)

| Campo | Descripción | Ejemplo |
|---|---|---|
| **Consent Status** | Si se obtuvo el consentimiento del participante | Consentimiento escrito obtenido |
| **Disaggregation Available** | Qué niveles de desglose existen | Por sexo, edad, discapacidad |
| **Sensitivity** | Si los datos contienen información sensible | Baja / Media / Alta |
| **Related Evidence** | Registros de evidencia vinculados | EV-2026-Q1-003 (período anterior) |

## Tipos de evidencia y su uso

### Encuestas de hogares

**Ideal para:** Indicadores de nivel de resultado, satisfacción de los beneficiarios, conocimiento, cambio de comportamiento

**Documentación requerida:**
- Cuestionario / instrumento de encuesta
- Metodología de muestreo y justificación del tamaño de la muestra
- Notas de capacitación de los encuestadores
- Datos brutos (o conjunto de datos de análisis)
- Descripción del procedimiento de consentimiento
- Plan de análisis / informe

**Estándares mínimos:**
- Tamaño de la muestra indicado con margen de error
- Tasa de respuesta reportada
- Limitaciones reconocidas

### Registros rutinarios del programa

**Ideal para:** Indicadores de nivel de producto: asistencia, distribución, conteos de prestación de servicios

**Documentación requerida:**
- Registro / libro de actividades (contrafirmado)
- Lista de distribución con firmas de los beneficiarios (o una alternativa cuando la alfabetización sea una limitación)
- Informes generados por el sistema (por ejemplo, exportación de DHIS2)
- Metodología de agregación explicada

**Estándares mínimos:**
- Deben ser contemporáneos (no reconstruidos a posteriori)
- Deben estar firmados o generados por el sistema
- Deben mostrar fecha, lugar e identificadores de los beneficiarios

### Datos de centros de salud (DHIS2)

**Ideal para:** Indicadores de programas de salud, uso de los servicios

**Documentación requerida:**
- Exportación de datos de DHIS2 (firmada / sellada por la autoridad sanitaria cuando sea posible)
- Definición del indicador utilizada
- Período de reporte cubierto
- Cualquier señal de calidad de datos anotada

### Informes de visitas de monitoreo

**Ideal para:** Verificar que las actividades ocurrieron, comprobar puntualmente el alcance a beneficiarios

**Documentación requerida:**
- Informe de la visita con fecha, lugar y nombre del observador
- Metodología utilizada (entrevista, observación, grupo focal)
- Tamaño de la muestra (número de beneficiarios entrevistados)
- Hallazgos clave
- Fotos con pies (si procede)

### Estadísticas oficiales

**Ideal para:** Indicadores de contexto, comparaciones de línea de base y línea final

**Documentación requerida:**
- Cita de la fuente (nombre del conjunto de datos, organización, año)
- Enlace a la fuente (URL o referencia de publicación)
- Nota metodológica de la estadística oficial
- Cómo se usó en el contexto del proyecto

### Informes de socios

**Ideal para:** Indicadores de productos conjuntos, actividades de subreceptores

**Documentación requerida:**
- Informe original del socio (entregado a ti)
- Tus notas de revisión
- Cómo agregaste o validaste los datos

### Estudios de caso y testimonios

**Ideal para:** Resultados cualitativos, historias de impacto humano

**Documentación requerida:**
- Consentimiento escrito de la persona (o del padre/tutor en el caso de niños)
- Fecha y lugar de la entrevista
- Contexto de la historia
- Confirmación de que la historia es representativa (no seleccionada a conveniencia)
- Cómo se relaciona la historia con los productos del programa

### Fotos y vídeo

**Ideal para:** Visibilidad, documentación de la participación, infraestructura

**Documentación requerida:**
- Fecha, hora, lugar
- Descripción del sujeto
- Nombre del fotógrafo
- **Formulario de consentimiento** para cualquier persona identificable
- Pie (contexto; nombres opcionales según el consentimiento)
- Metadatos del archivo intactos (no elimines los datos EXIF antes del almacenamiento)

## Organizar las evidencias en DonorDesk

La biblioteca Evidence de DonorDesk encaja con la estructura del inventario. Para cada evidencia:

1. **Sube el archivo** (o vincúlalo desde tu Google Drive) en cuanto exista, no en el momento de reportar
2. Define el **título, el tipo de evidencia, el período de reporte y la confidencialidad**
3. **Acepta o edita las sugerencias de etiquetas de IA**
4. **Vincula la evidencia** a los indicadores y actividades que respalda
5. **Verifícala** (un revisor la confirma)
6. **Revisa y actualiza** los registros tras cada visita de monitoreo o ejercicio de recopilación de datos

### Convención de nombres de archivos de evidencia

Usa una convención de nombres coherente para todos los archivos subidos:

```
EV-[Year]-[Period]-[SequenceNumber]_[EvidenceType]_[ShortDescription]
```

**Ejemplos:**
- `EV-2026-Q2-001_Survey_HH_Nutrition_Migori.pdf`
- `EV-2026-Q2-002_DistributionLog_WASH_Kits_Kisumu.pdf`
- `EV-2026-Q2-003_Photo_WaterPoint_Rehabilitation_Consent.pdf`
- `EV-2026-Q2-004_DHIS2_Health_Facility_Data_Export.xlsx`

## Evaluación de la calidad de la evidencia

Para cada registro de evidencia, evalúa la calidad antes de usarlo para respaldar un resultado reportado:

### La prueba CRAFT

**C — Credible (creíble):** ¿Es fiable la fuente? ¿Es sólida la metodología?
**R — Relevant (relevante):** ¿Respalda directamente la afirmación del indicador?
**A — Adequate (adecuada):** ¿Es suficiente el tamaño de la muestra? ¿Es representativa la cobertura?
**F — Fresh (actual):** ¿Es lo bastante reciente para respaldar el período de reporte?
**T — Traceable (rastreable):** ¿Puedes rastrearla hasta su fuente?

Si algún elemento falla, anota la limitación en el registro de evidencia y en la narrativa.

## Gestión de lagunas de evidencia

En cada período de reporte, antes de escribir la narrativa:

1. **Ejecuta un informe de lagunas de evidencia** — Enumera cada indicador de la narrativa y confirma que existe evidencia
2. **Identifica las lagunas** — Anota qué indicadores carecen de evidencia de respaldo
3. **Prioriza las lagunas** — Concentra la recopilación de evidencias en las lagunas más significativas
4. **Planifica la recopilación** — Programa actividades de recopilación de datos para llenar las lagunas antes del siguiente período de reporte

## Evidencias para distintos donantes

Los distintos donantes tienen distintos estándares de evidencia:

| Donante | Requisitos de evidencia específicos |
|---|---|
| **UNHCR** | Los datos de monitoreo de protección deben proceder de metodologías aprobadas por UNHCR |
| **DG ECHO** | Los productos deben verificarse mediante monitoreo de campo o informes de socios |
| **USAID** | Se requieren evaluaciones de calidad de datos (DQA) para todos los indicadores personalizados |
| **Global Fund** | El LFA verificará los datos de los SR; la documentación debe estar disponible para auditoría |
| **GCF** | Las reducciones de emisiones requieren documentación metodológica por niveles; la documentación ESS es obligatoria |
| **FCDO** | El VfM requiere datos de rentabilidad; la evidencia debe respaldar las afirmaciones de valor |
| **EU** | La pista de auditoría debe estar completa; se requiere documentación de compras por encima de los umbrales |
| **Gates Foundation** | La evidencia debe respaldar las afirmaciones de escalabilidad; la metodología debe ser replicable |

## Conservación de evidencias

Conserva todos los registros de evidencia durante el período especificado en tu acuerdo de subvención, más **5 años** adicionales (o el plazo de prescripción de tu país de operación, el que sea más largo).

Las evidencias deben almacenarse:
- En un sistema digital seguro y con copia de seguridad (DonorDesk, almacenamiento en la nube aprobado)
- Con controles de acceso (quién puede ver y quién puede editar)
- En un formato que seguirá siendo accesible (evita formatos propietarios que se vuelvan obsoletos)

---

> **Siguiente:** Consulta el [Glosario de redacción de informes](/support/report-writing-skills/glossary) para ver las definiciones de los términos clave usados en este curso.
