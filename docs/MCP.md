# Asistentes de IA: servidor MCP y WebMCP

Las dos vías ofrecen las mismas herramientas de solo lectura (`src/agents/tools.ts`):
`listar_servicios`, `buscar_criterios`, `obtener_checklist`, `obtener_criterio`.

## Servidor MCP

Publicado en <https://observatorio-criterios-mcp.observatorio-criterios-mcp-worker.workers.dev>.
Sirve para que Claude u otro sistema consulte los criterios. Corre en Cloudflare Workers
(plan gratuito). Lee `/api/v2`, así que **primero hay que publicar el sitio**.

### 1. Probarlo en la computadora

```sh
bun run build && bun run preview --port 5181     # terminal 1: la API local
cd mcp-worker && bun install                     # terminal 2
bun run dev --var API_BASE:http://localhost:5181/api/v2
curl http://localhost:8787 -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

### 2. Publicarlo en una cuenta propia

1. Crear la cuenta en <https://dash.cloudflare.com/sign-up> con un correo **de la institución**
   (no personal), para que no dependa de una persona.
2. En `mcp-worker/`: `bunx wrangler login` (abre el navegador).
3. `bunx wrangler deploy`. La primera vez pide elegir un subdominio y devuelve la dirección:
   `https://observatorio-criterios-mcp.<subdominio>.workers.dev`

No hay base de datos, claves ni variables que configurar (la de `API_BASE` está en `wrangler.toml`).

Alternativa sin instalar nada: en GitHub > Settings > Secrets agregar `CLOUDFLARE_API_TOKEN`
(plantilla *Edit Cloudflare Workers*) y `CLOUDFLARE_ACCOUNT_ID`, y ejecutar el flujo
**Desplegar servidor MCP** en Actions.

### 3. Conectarlo

```sh
claude mcp add --transport http observatorio https://observatorio-criterios-mcp.<subdominio>.workers.dev
```

En claude.ai: Configuración > Conectores > Agregar conector personalizado, con la misma dirección.
Luego preguntar, por ejemplo: «¿qué se revisa en una rehabilitación de vías vecinales?».

El servidor es público y sin autenticación, igual que los datos.

## WebMCP (navegador)

API experimental de Chrome. Si el navegador no la tiene, no pasa nada.

- **Página**: activa sola.
- **Widget**: solo si se pide: `<checklist-expedientes webmcp></checklist-expedientes>`
- **Iframe**: el sitio que inserta debe poner `allow="tools"`. Las herramientas se exponen a
  `https://expedientecheck.com` (lista `EXPOSED_TO` en `src/agents/webmcp.ts`).

Para que funcione en el sitio publicado, sin activar nada en el navegador del visitante, falta
registrar el dominio en el
[origin trial](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241)
y pegar en `index.html`: `<meta http-equiv="origin-trial" content="TOKEN" />`.
