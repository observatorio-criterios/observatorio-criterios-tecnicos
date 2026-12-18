# Guía para probar el Observatorio de Criterios Técnicos

## Qué hay disponible

| Qué | Para qué | Dónde |
|---|---|---|
| Página web | Consultar los 114 criterios por sector y tipo de proyecto | <https://observatorio-criterios.github.io/observatorio-criterios-tecnicos/> |
| Widget | Insertar los criterios en otro sitio | sección **Insertar** de la página |
| API (JSON y CSV) | Que otros sistemas lean los datos | [`API.md`](API.md) |
| Servidor MCP | Preguntar a un asistente de IA sobre los criterios | abajo |
| Panel en Google Sheets | Crear, editar y retirar criterios, con historial | [`../appsscript/README.md`](../appsscript/README.md) |

## Probar el asistente (MCP) en 2 minutos

MCP es la forma estándar de conectar un asistente de IA a una fuente de datos. Una vez conectado,
responde con los criterios del Observatorio en lugar de hacerlo de memoria.

Dirección del servidor:

```
https://observatorio-criterios-mcp.observatorio-criterios-mcp-worker.workers.dev
```

Sirve cualquier asistente que admita MCP remoto (HTTP), sin usuario ni clave.

| Asistente | Cómo se agrega |
|---|---|
| claude.ai | Configuración > Conectores > Agregar conector personalizado > pegar la dirección |
| Claude Code | `claude mcp add --transport http observatorio https://observatorio-criterios-mcp.observatorio-criterios-mcp-worker.workers.dev` |
| ChatGPT | chatgpt.com/plugins > **+** > Add custom MCP server > dirección, *No authentication* (depende del plan) |
| Codex | `codex mcp add observatorio --url https://observatorio-criterios-mcp.observatorio-criterios-mcp-worker.workers.dev` |
| Gemini CLI | `gemini mcp add -s user --transport http observatorio https://observatorio-criterios-mcp.observatorio-criterios-mcp-worker.workers.dev` |
| Antigravity | `agy mcp add observatorio https://observatorio-criterios-mcp.observatorio-criterios-mcp-worker.workers.dev` |
| Cursor | en `~/.cursor/mcp.json`: `{"mcpServers":{"observatorio":{"url":"https://observatorio-criterios-mcp.observatorio-criterios-mcp-worker.workers.dev"}}}` |
| VS Code | en `.vscode/mcp.json`: `{"servers":{"observatorio":{"type":"http","url":"https://observatorio-criterios-mcp.observatorio-criterios-mcp-worker.workers.dev"}}}` |

Si el asistente no admite MCP, puede leer los datos de la [API](API.md).

### Preguntas para probar

- «Con el Observatorio, ¿qué se revisa en la construcción de un establecimiento de salud I-3/I-4?» (28 criterios)
- «¿Cuántos criterios tiene una rehabilitación de vías vecinales y qué dice sobre el CIRA?» (20 criterios; `MTC-N4`)
- «Muéstrame el criterio MINSA-S1-02 con su base normativa.»
- «¿Qué criterios de saneamiento rural se pueden revisar de forma automática?»
- «Compara lo que se revisa en creación y en ampliación de saneamiento rural.» (24 y 24)

### Qué esperar

- El asistente **solo lee**: no puede modificar ningún criterio.
- Conviene pedirle que **cite los códigos** y comprobarlos en la página. El asistente redacta la
  respuesta y puede resumir de más; el texto oficial es el de la página.
- El servidor entrega el ítem, el criterio, la base normativa, la fuente de verificación y si es
  automatizable. No contiene el texto de las normas citadas.

Las cuatro herramientas que usa: `listar_servicios`, `buscar_criterios`, `obtener_checklist` y
`obtener_criterio`.

## Pendiente de activar

- **WebMCP** (asistentes dentro del navegador): implementado; falta registrar el sitio en la prueba
  de Chrome. Ver [`MCP.md`](MCP.md).
- **Publicación inmediata** desde el Sheet: falta configurar el aviso a GitHub. Mientras tanto, la API
  se actualiza cada hora. Ver [`API.md`](API.md).
