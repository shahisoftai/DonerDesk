# Traer envíos de KoboToolbox o SurveyCTO

Si tu equipo ya recopila en KoboToolbox o SurveyCTO, DonorDesk puede traer esos envíos a un formulario de recopilación. Llegan como registros en espera de revisión, comprobados con las propias preguntas del formulario.

## Conectar

1. Abre el formulario publicado, ve a **KoboToolbox / SurveyCTO** y elige **Connect KoboToolbox or SurveyCTO**. (La opción solo se ofrece cuando el servidor está configurado para ello.)
2. Da un nombre a la conexión, elige la herramienta e introduce la dirección del servidor (debe empezar por https://).
3. Introduce el id del formulario: en KoboToolbox el código al final de la dirección del formulario; en SurveyCTO el id del formulario.
4. Introduce la clave: en KoboToolbox tu token de API de los ajustes de tu cuenta; en SurveyCTO un nombre de usuario y una contraseña escritos `user:password`. La clave se guarda cifrada y no se vuelve a mostrar.
5. Para cada pregunta, escribe el nombre del campo de la encuesta que la responde. Deja una pregunta vacía si nada la responde. Las preguntas marcadas con * deben responderse.
6. Elige **Save the connection**.

## Comprobar y luego traer

- **Check the connection** lee los envíos e informa de cuántos son nuevos, sin guardar nada.
- **Bring in new submissions** guarda los nuevos como registros en espera de revisión. Un envío traído antes no se almacena dos veces.
- Un envío que el formulario rechaza aparece en **Not accepted**, con el motivo. Corrige los nombres de los campos y vuelve a traer; esos envíos se intentan de nuevo.

Las fotos y los archivos no se traen. Un formulario debe estar publicado antes de poder traer envíos.
