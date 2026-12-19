# Connecter des clés d'API, des webhooks et des assistants d'IA

Pour les administrateurs. **Settings → API keys and webhooks.**

## Clés d'API

1. Sous **Create a key**, donnez-lui un nom ("What will use it", par exemple Power BI), choisissez ses périmètres (**The list of projects**, **Indicator values, by period**, **Results by place**), puis choisissez **Create key**.
2. Choisissez les projets qu'elle peut voir (tous, ou seulement ceux que vous choisissez), et si elle expire (30, 90, 365 jours ou jamais).
3. Copiez la clé lorsqu'elle est affichée (elle commence par `dd_live_`). Elle n'est plus affichée ensuite. Cliquez sur **Switch off** à côté d'une clé que vous n'utilisez plus.

### Lire des données avec un script

Envoyez la clé comme jeton porteur. Adresses en lecture seule, toutes sous `https://donordesk.online/api/v1` :

| Adresse | Périmètre nécessaire | Renvoie |
|---|---|---|
| `/projects` | The list of projects | Les projets que la clé peut voir |
| `/projects/{id}/indicators` | Indicator values, by period | Périodes de rapport et valeurs d'indicateurs |
| `/projects/{id}/place-results` | Results by place | Résultats par lieu (ajoutez `?format=geojson` ou `format=csv`) |
| `/places` | Results by place | Votre liste de lieux |

Exemple : `curl -H "Authorization: Bearer dd_live_…" https://donordesk.online/api/v1/projects`. Une clé utilisée pour quelque chose que ses périmètres n'autorisent pas obtient *403 This key may not do that*. Chaque clé est limitée à environ 120 requêtes par minute ; au-delà, vous obtenez *429* avec un en-tête *Retry-After*.

Une clé ne lit que ce que ses périmètres et ses projets autorisent. Elle ne peut rien modifier et n'obtient jamais la finance.

## Webhooks

Sous **Webhooks**, choisissez **Add webhook**, donnez une adresse https sur laquelle l'autre système peut recevoir, et choisissez les événements. DonorDesk envoie un identifiant et un statut, jamais le texte d'un rapport. Chaque requête est signée ; vérifiez l'en-tête `x-donordesk-signature` par rapport au secret de signature affiché une seule fois. Une adresse qui échoue sans cesse est désactivée, et la raison est affichée.

## Assistants d'IA (MCP)

Donnez à l'assistant cette adresse : `https://donordesk.online/api/v1/mcp`, et l'une de vos clés comme jeton porteur. Il peut lister les projets, lire les valeurs d'indicateurs et lire les résultats par lieu. Il ne peut pas voir la finance, et ne peut lire que ce que la clé autorise.
