# Cómo construir un logframe

El logframe (marco de resultados) es la columna vertebral de tu reporte: metas, resultados, productos y actividades, con indicadores para medirlos. Quién puede editarlo: Admin, Project Manager y M&E Officer.

Abre **Projects → tu proyecto → Plan → Results framework**.

## Opción A: importar desde Excel o CSV (la más rápida)

1. En la página **Results framework** haz clic en **Download template** y rellena la hoja **Logframe** (una fila por elemento con su código, nivel, título y código del padre).
2. Haz clic en **Import logframe**, luego en **Upload Excel/CSV** y elige el archivo (XLSX, CSV o TXT).
3. **Revisa el contenido analizado** que se muestra en pantalla y luego crea los registros.
4. Los elementos se crean con sus vínculos al padre. Las filas cuyo **código ya existe se omiten**, de modo que volver a importar es seguro.
5. Rellena la hoja **Indicators** e impórtala desde la pantalla de importación de indicadores (**Import indicators** en la página Logframe, luego **Upload Excel/CSV**). Por defecto, el código de un indicador debe coincidir con el código de un elemento del logframe de este proyecto. Para poner **varios indicadores bajo un elemento**, rellena la columna opcional **Logframe Code** (la última columna de la plantilla) con el código del elemento; el código propio del indicador puede ser entonces cualquiera, siempre que sea único.

## Opción B: pegar o dictar tu lista de resultados

En la misma pantalla de importación no necesitas un archivo. Escribe, pega o dicta tu lista de resultados en el cuadro: una línea por resultado, empezando por su nivel (**Goal**, **Outcome**, **Output**, **Activity**) o por un código como *1.1.2*, con sangría para mostrar qué va bajo qué:

```
Goal: Improved child health in Kisumu County
  Outcome 1: Fewer children under five with diarrhoea
    Output 1.1: 40 water points rehabilitated
      Activity 1.1.1: Train water committees
```

Edita el texto si hace falta y haz clic en **Create logframe items**. La misma pantalla (archivo, pegar o dictar) se usa para importar indicadores, registros de evidencias y actividades.

## Opción C: reutilizar el logframe de otro proyecto

Cuando el logframe de un proyecto está vacío y tu espacio de trabajo tiene otros proyectos, la página Logframe ofrece **Reuse another project's logframe**. Elige el proyecto y haz clic en **Copy logframe and indicators**. Se copian la jerarquía de resultados y las definiciones de los indicadores (códigos, metas, unidades, frecuencia, cálculo). **No se copian los valores registrados, las evidencias, las actividades, los indicadores retirados ni quién es responsable.** Copiar solo se ofrece sobre un logframe vacío, de modo que nada se duplica. También puedes hacerlo al [crear un proyecto](/support/how-to/create-a-project).

## Opción D: elegir de la biblioteca de sectores

Haz clic en **Choose from the library** en la página Logframe para obtener resultados e indicadores ya preparados para tu sector, cada uno con su definición y cómo se suele recopilar. No se añade nada hasta que pulsas **Add**; cada indicador llega sin línea de base ni meta y comienza como **not yet reviewed**. Consulta [La biblioteca de sectores](/support/getting-started/sector-library).

## Opción E: construir a mano

1. Haz clic para añadir un elemento del logframe. Elige su **nivel** (Goal, Outcome, Output o Activity), dale un **código** y un título, y elige su **padre** con el selector de elementos.
2. Añade elementos hijos bajo cada padre.
3. Añade indicadores (ver abajo).

## Añadir el razonamiento y los supuestos

Selecciona **Edit** en cualquier resultado para corregir su título o descripción, y para escribir **por qué conduce al resultado de arriba** y **qué debe cumplirse** para que lo haga (sus supuestos). Al añadir un resultado, abre **Logic (optional)** para escribirlos enseguida. Ambos son opcionales y se conservan con cada versión del marco. Una importación de Excel o CSV también lee las columnas opcionales **Assumptions** y **Rationale** cuando tu hoja las tiene.

## Léelo como Results Framework o como Logframe

Sobre la jerarquía, elige **Results framework** o **Logframe**. Es el mismo conjunto de resultados e indicadores, mostrado de dos maneras:

- **Results framework**: Goal, Outcome y Output con el razonamiento de cada uno y los nombres de los indicadores. Las actividades se omiten.
- **Logframe**: todos los niveles con la línea de base, meta, unidad, medio de verificación, fuente de datos y frecuencia de cada indicador, y los supuestos.

Un valor que nadie ha definido se muestra como un guion, nunca como cero. **Download Word** y **Download PDF** (para quienes pueden exportar) te dan la misma tabla como archivo.

## Usa las palabras de tu donante

En **Settings → Setup → Reporting profile → Results framework wording**, elige los términos de tu donante (por ejemplo USAID, FCDO, European Union, United Nations) o escribe los tuyos. Los niveles, los encabezados de página y los archivos descargados usan entonces esas palabras. Tus resultados e indicadores no cambian; solo las palabras en pantalla.

## Reorganizar la jerarquía

La **Logframe hierarchy** es un árbol. Arrastra un elemento para reordenarlo o suéltalo bajo otro elemento para cambiar su padre. También hay un menú **Move to** (con "top level") para uso con teclado y táctil. El orden que fijes se conserva.

## Añadir un indicador

1. Haz clic en **New indicator** y elige el **elemento del logframe** que mide.
2. Introduce el **nombre del indicador** y su tipo: Number, Percentage, Yes/No, Text, Ratio, Currency o Custom.
3. Define **baseline**, **target**, **unit** y **frequency**. Los cuatro son obligatorios para un indicador cuantitativo antes de que el proyecto esté listo para reportar.
4. Opcionalmente añade **data source** y **means of verification**.
5. Para indicadores de porcentaje y razón se te lleva a **definir el cálculo** (ver abajo).
6. **Record a breakdown**: márcalo para introducir resultados desglosados por sexo, grupo de edad y discapacidad. Se marca por ti cuando la unidad cuenta personas (personas, hogares, niños, participantes…); desmárcalo si no lo necesitas. La cuadrícula de valores muestra entonces un botón **Breakdown**. Para indicadores Number y Currency, cada desglose debe sumar el total del período.

Al guardar, la página confirma dónde fue a parar, por ejemplo *Indicator saved under Output 2.2*. Comprueba esa línea: es la forma más rápida de detectar un padre equivocado.

## Definir cómo se calcula un indicador

Abre un indicador y usa **Calculation**:

- **Reporting basis:** *Reported directly (latest value)*, *Sum of period values* (conteos que se suman), *Average of values*, *Highest value*, *Lowest value* o *Cumulative to date*.
- **Percentage / ratio:** elige los indicadores **numerator** y **denominator**. Mientras esto no se defina, estos indicadores aparecen como "Not calculable" en los informes.
- **Direction of progress:** Higher is better, Lower is better o Neutral (solo descriptivo).

Los nuevos borradores usan el cálculo guardado.

## Corregir un error sin reconstruir

¿Padre equivocado, errata en la meta, falta el desglose, un indicador que ya no se necesita? Abre el indicador y usa **Edit indicator**: edita los campos, **Move indicator** a otro elemento del logframe, o **Remove indicator** (se elimina si no tiene valores, se archiva si los tiene; los archivados pueden restaurarse desde la página Logframe). Consulta [Cómo corregir, mover o eliminar un indicador](/support/how-to/fix-or-remove-an-indicator).

## Página del indicador

Cada página de indicador muestra una **progress card** (porcentaje de la distancia entre la línea de base y la meta, y el desglose del último período), un **history** de actualizaciones y la **verification pipeline**.

## Consejos

- Usa códigos cortos y estables (OUT-1, OC-2). Se usan para las importaciones.
- Fija las líneas de base y las metas antes de introducir valores.
- El proyecto no está listo para reportar hasta que tenga al menos un indicador y todos los cuantitativos estén completos. Consulta [Comprender la preparación del informe](/support/getting-started/report-readiness).
