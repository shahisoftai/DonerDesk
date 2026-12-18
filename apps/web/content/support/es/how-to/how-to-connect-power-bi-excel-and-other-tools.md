# Cómo conectar Power BI, Excel y otras herramientas

Esta página es para **administradores** y los analistas con los que trabajan. Otras herramientas pueden leer DonorDesk mediante **claves de API**. Una clave solo lee: nunca puede cambiar nada.

## Crear una clave

Ve a **Settings** y luego a **API keys and webhooks**. Nombra la clave según lo que la usará, elige lo que puede leer, elige los proyectos (o todos) y elige cuándo caduca. También puedes elegir **detenerla si no se usa durante** 30, 90 o 180 días; el valor predeterminado es nunca. La clave se muestra una sola vez: cópiala entonces.

Lo que una clave puede leer es una lista de opciones: los proyectos, los valores de indicadores por período, los resultados por lugar, las listas de la organización y **Accepted records of collection forms (figures, choices and dates only)**.

## Power BI y Excel (OData)

1. Elige obtener datos de un **OData feed** y usa la dirección `https://donordesk.online/api/v1/odata`.
2. Cuando se pregunte cómo iniciar sesión, elige **Basic**. Escribe cualquier nombre de usuario y pega la clave como contraseña.
3. Elige las tablas que quieras. Son: Projects, Indicators, IndicatorValues, Lists, ListEntries, ListAnswers, Forms y FormAnswers. Una tabla necesita la opción correspondiente en la clave.

Una cifra faltante queda vacía, nunca es 0. FormAnswers tiene una fila por cada columna respondida de cada registro, así que una pregunta que nadie respondió no tiene fila. El canal admite `$top`, `$skip`, `$count` y `$select`, y el filtrado por `ProjectId`; cualquier otra opción se rechaza por su nombre para que una herramienta nunca crea que se aplicó un filtro cuando no fue así.

## Tableau

Usa el conector **OData** de Tableau con la misma dirección y el inicio de sesión Basic.

## QGIS y ArcGIS

Los resultados por lugar de un indicador pueden leerse como GeoJSON desde `/api/v1/projects/<project id>/place-results` con `format=geojson`, el id del indicador como `indicatorId` y la clave como clave de portador (la clave necesita la opción **Results by place**). GeoJSON se abre en ambas herramientas. Los lugares sin posición se dejan fuera, no se colocan a suposición; un hueco queda vacío, nunca es 0.

## Power Automate y Zapier

Usa **webhooks** en la misma página: elige los eventos, da una dirección https y DonorDesk la llama. Un mensaje lleva solo ids y un estado, nunca texto; el receptor lee los detalles con una clave. Cada mensaje está firmado, y una dirección que sigue fallando se desactiva con el motivo.

## Lo que una clave nunca ve

En los formularios, una clave ve solo lo que puede ver un enlace compartido: cifras, opciones, fechas y períodos. No se sirven el texto libre, las posiciones, los archivos, las firmas, las personas, los números de serie ni ningún formulario que limite quién ve qué registros o preguntas. Un formulario de un proyecto ajeno a los de la clave no existe para ella. Las claves limitadas a proyectos concretos no pueden leer listas.
