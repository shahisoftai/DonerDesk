# Conectar claves de API, webhooks y asistentes de IA

Para administradores. **Settings → API keys and webhooks.**

## Claves de API

1. En **Create a key**, ponle un nombre ("What will use it", por ejemplo Power BI), elige sus alcances (**The list of projects**, **Indicator values, by period**, **Results by place**) y luego elige **Create key**.
2. Elige qué proyectos puede ver (todos, o solo los que selecciones) y si caduca (30, 90, 365 días o nunca).
3. Copia la clave cuando se muestre (empieza por `dd_live_`). No se vuelve a mostrar. Haz clic en **Switch off** junto a una clave que ya no uses.

### Leer datos con un script

Envía la clave como token de portador. Direcciones de solo lectura, todas bajo `https://donordesk.online/api/v1`:

| Dirección | Alcance necesario | Devuelve |
|---|---|---|
| `/projects` | The list of projects | Los proyectos que la clave puede ver |
| `/projects/{id}/indicators` | Indicator values, by period | Períodos de reporte y valores de indicadores |
| `/projects/{id}/place-results` | Results by place | Resultados por lugar (añade `?format=geojson` o `format=csv`) |
| `/places` | Results by place | Tu lista de lugares |

Ejemplo: `curl -H "Authorization: Bearer dd_live_…" https://donordesk.online/api/v1/projects`. Una clave usada para algo que sus alcances no permiten recibe *403 This key may not do that*. Cada clave está limitada a unas 120 solicitudes por minuto; por encima recibes *429* con un encabezado *Retry-After*.

Una clave solo lee lo que permiten sus alcances y proyectos. No puede cambiar nada y nunca recibe la parte financiera.

## Webhooks

En **Webhooks**, elige **Add webhook**, indica una dirección https en la que el otro sistema pueda recibir y elige los eventos. DonorDesk envía un id y un estado, nunca texto de informes. Cada solicitud está firmada; comprueba el encabezado `x-donordesk-signature` con el secreto de firma que se muestra una sola vez. Una dirección que sigue fallando se desactiva, y se muestra el motivo.

## Asistentes de IA (MCP)

Da al asistente esta dirección: `https://donordesk.online/api/v1/mcp`, y una de tus claves como token de portador. Puede listar proyectos, leer valores de indicadores y leer resultados por lugar. No puede ver la parte financiera y solo puede leer lo que permite la clave.
