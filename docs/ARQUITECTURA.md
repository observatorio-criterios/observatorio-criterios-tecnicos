# Arquitectura

Los criterios se editan en un Google Sheet. Todo lo demás solo los lee.

```
Google Sheet ──(Apps Script doGet)──┬──> Página web y widget        (leen en vivo)
                                    └──> scripts/build/build_api.ts (valida y publica)
                                              └──> /api/v2 ──> Servidor MCP ──> asistentes de IA
```

## Carpetas

| Carpeta | Qué contiene | Puede usar |
|---|---|---|
| `src/domain/` | Qué es un criterio, catálogo, reglas de validación, contrato de la API. Sin red ni pantalla. | solo `domain` |
| `src/data/` | Lectura del Sheet, caché, Excel y la copia incluida de la matriz. | `domain` |
| `src/agents/` | Herramientas para asistentes de IA (`tools.ts`) y su registro WebMCP. | `domain` |
| `src/web/` | La página (React): `components/{layout,home,criteria}` y `hooks/`. | `domain`, `data`, `agents` |
| `src/widget/` | El componente `<checklist-expedientes>`, sin React, menor de 30 KB. | `domain`, `data`, `agents` |
| `mcp-worker/` | Servidor MCP (Cloudflare). Se despliega aparte. | `src/agents`, `src/domain` |
| `scripts/build/` | Pasos de publicación: API y prerenderizado. | `domain`, `data` |
| `scripts/data/` | Importar las matrices y generar los CSV del Sheet. | `domain`, `data` |
| `appsscript/` | Panel de administración dentro del Sheet. | |
| `tests/` | `bun run test`. | |
| `public/` | Archivos que se publican tal cual. | |
| `matrices/` | Excel de origen. **No se suben**: traen comentarios internos. | |

## Dónde cambiar cada cosa

| Quiero… | Archivo |
|---|---|
| Cambiar o agregar un criterio | el Google Sheet, no el código |
| Cambiar una regla de validación | `src/domain/validation.ts` |
| Cambiar un campo de la API | `src/domain/api.ts` (ver `docs/API.md`) |
| Agregar una herramienta de IA | `src/agents/tools.ts` (sirve a WebMCP y al servidor MCP) |
| Cambiar fechas de las mesas | `src/domain/events.ts` |
