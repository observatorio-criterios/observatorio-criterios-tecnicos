# Observatorio de Criterios Técnicos

Página pública y widget embebible con la matriz de criterios técnico-normativos
para la aprobación de expedientes técnicos de inversión pública subnacional
(Escuela de Gestión Pública, Universidad del Pacífico, en coordinación con la
DGPMI-MEF). 
Sitio publicado: https://observatorio-criterios.github.io/observatorio-criterios-tecnicos/

## Qué incluye

- **Página** con los criterios por sector y tipo de proyecto (React + Vite + Tailwind).
- **Widget** `<checklist-expedientes>` para insertar en otro sitio (menos de 30 KB).
- **API** JSON y CSV: [`docs/API.md`](docs/API.md).
- **Asistentes de IA** (MCP y WebMCP): [`docs/MCP.md`](docs/MCP.md).
- **Administración** en Google Sheets con Apps Script: [`appsscript/README.md`](appsscript/README.md).

Para probarlo: [`docs/GUIA.md`](docs/GUIA.md).

Cómo está organizado el código: [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md).

## Correr en local

Requiere [Bun](https://bun.sh).

```sh
bun install
cp .env.local.example .env.local   # opcional: URL del Sheet; sin ella se usa la copia incluida
bun run dev
```

| Comando | Hace |
|---|---|
| `bun run lint` / `bun run test` | Revisa tipos y pruebas |
| `bun run build` / `bun run build:widget` | Compila la página y el widget |
| `bun run build:api` | Valida los datos y genera `public/api/` |
| `bun run import:matrices` | Lee los Excel de `matrices/` |
| `bun run export:sheet-seed` | Genera los CSV para el Sheet |

Cada `push` a `main` publica en GitHub Pages (`.github/workflows/deploy.yml`).

## Licencia

Código bajo MIT ([`LICENSE`](LICENSE)). Criterios (`data-export/`, `src/data/criteria.json` y la API)
bajo CC BY 4.0.
