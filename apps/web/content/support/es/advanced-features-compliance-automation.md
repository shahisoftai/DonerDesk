# Automatización del cumplimiento

DonorDesk mantiene al día la lista de cumplimiento automáticamente, para que dedique tiempo a corregir problemas en lugar de buscarlos.

## Qué se automatiza

- **Generación de la lista** – los elementos se derivan de la plantilla del donante (secciones, tablas y anexos requeridos), de los medios de verificación del marco lógico, de las actividades y de la evidencia.
- **Proyección de lagunas de cobertura** – si una sección del informe afirma algo que nada en sus datos respalda, se crea un elemento de la lista. Regenerar es idempotente: los elementos existentes y sus decisiones se conservan y no aparecen duplicados.
- **Comprobaciones del informe** – el editor recalcula la preparación cada vez que cambian los datos: afirmaciones marcadas, secciones sin aprobar, indicadores sin verificar, resúmenes obsoletos y archivos confidenciales por confirmar.
- **Pasada de aseguramiento** – cada guardado vuelve a comprobar las afirmaciones del informe con la evidencia y los datos de indicadores verificados. Se comparan números, fechas, unidades, periodos y entidades, y se comprueba la integridad de la evidencia (huella).
- **Barrera de exportación** – aprobación, envío y exportación comparten una barrera, así que un informe no puede salir con problemas bloqueantes sin resolver salvo que alguien con la autoridad adecuada acepte la limitación y dé un motivo.

- **Elementos de datos que se cierran solos** – los elementos que describen sus datos (actividades enviadas, finanzas verificadas, desgloses introducidos, indicadores verificados, cálculos confirmados) se cierran cuando los datos los satisfacen y no se plantean cuando ya los satisfacen.

## Qué queda en manos de personas

- **Confirmaciones**: «Contenido generado por IA revisado», «Tratamiento de datos sensibles confirmado» y visados. Los datos nunca las cierran, y una vez que usted decide una, un nuevo escaneo no la vuelve a plantear.

- Decidir si una afirmación es aceptable.
- Verificar indicadores y evidencias.
- Aceptar el riesgo (los elementos de gravedad alta requieren autoridad).
- Confirmar que los archivos confidenciales pueden compartirse (Admin u Oficial de subvenciones).

## Consejos

- Use **Buscar elementos que faltan** en el menú ⋯ del editor de informes tras subir evidencias.
- Resuelva pronto los elementos bloqueantes; condicionan la aprobación y la exportación.

Vea [Cómo usar la lista de cumplimiento](/support/how-to/use-compliance-checklist).
