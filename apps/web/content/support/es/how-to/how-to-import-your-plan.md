# Cómo importar tu plan

Si tu plan ya está en una hoja de cálculo, puedes traerlo en lugar de teclearlo. Abre **Plan → Work plan** y selecciona **Import a sheet**.

## Tráelo

Puedes subir un archivo de Excel o CSV, pegar las filas o dictarlas. Puedes editar el texto antes de crear nada.

## Las columnas

La primera fila nombra las columnas. **Title** y **Start** son obligatorias.

| Columna | Qué poner |
|---|---|
| Logframe Code | El código del producto o de la actividad de tu logframe (opcional) |
| Title | Qué está planificado |
| Start | Una fecha como 2026-03-10 |
| End | Una fecha; déjala vacía para una actividad de un día |
| Lead email | El correo de un miembro activo de este proyecto |
| Location | Dónde |
| Sessions | Un número entero de 1 o más |
| Repeats | No, Weekly o Monthly (las repeticiones se extienden hasta el fin del proyecto) |

La misma columna Repeats funciona cuando lees una hoja de plan de trabajo en el asistente de proyectos: la diapositiva Work plan muestra "Repeats every month until the project ends" y el lanzamiento planifica cada mes.

## Si una fila tiene un problema

No se importa nada. El mensaje nombra cada fila que hay que corregir ("Row 3: end is before the start"), para que corrijas el texto y vuelvas a intentarlo. Una fila que ya está planificada para las mismas fechas se omite, de modo que importar el mismo archivo dos veces no crea duplicados.

## Copiar un plan de otro proyecto

Cuando copias la configuración de otro proyecto en un proyecto vacío, puedes marcar **Also copy the planned activities**. Las fechas se mueven con el inicio del nuevo proyecto; los responsables y el avance no se copian.
