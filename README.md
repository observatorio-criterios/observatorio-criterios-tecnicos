# Observatorio de Criterios Técnicos

Matriz de criterios técnico-normativos para la aprobación de expedientes técnicos de inversión pública
subnacional en el Perú, elaborada por la Escuela de Gestión Pública de la Universidad del Pacífico, en
coordinación con la DGPMI-MEF y con el apoyo de GFP Subnacional e InvierteLab.

**114 criterios validados** en cuatro sectores: Salud (37), Educación (22), Saneamiento rural (27) y
Transportes, vías vecinales (28).

| | |
|---|---|
| Sitio | <https://observatorio-criterios.github.io/observatorio-criterios-tecnicos/> |
| Insertarlo en otra web | sección **Insertar** del sitio |
| API (JSON y CSV) | [`docs/API.md`](docs/API.md) |
| Consultarlo con un asistente de IA | [`docs/MCP.md`](docs/MCP.md) y [`docs/GUIA.md`](docs/GUIA.md) |
| Manual para quien administra los criterios | [PDF](docs/Manual_Checklist_Criterios.pdf) · [texto](docs/MANUAL_SHEET.md) |

## Cómo funciona

Los criterios se editan en **un solo lugar**, un Google Sheet, y todo lo demás los lee de ahí:

```
Google Sheet ──> Página y widget            (leen en vivo)
      │
      └────────> API JSON/CSV ──> Servidor MCP ──> asistentes de IA     (se actualizan cada hora)
```

- **Página y widget:** React, Vite y Tailwind. El widget `<checklist-expedientes>` pesa menos de 30 KB.
- **Panel de administración:** menú **Checklist** dentro del Sheet (Google Apps Script) para crear, editar y
  retirar criterios con motivo e historial. Ver [`appsscript/README.md`](appsscript/README.md).
- **API:** archivos estáticos que se validan antes de publicarse: si una fila del Sheet está incompleta,
  no se publica y queda la última versión buena.
- **Asistentes de IA:** servidor MCP (Cloudflare Workers) y WebMCP.

## Actualizar los criterios

No hace falta tocar código: se hace desde el menú **Checklist** del Google Sheet, como explica el
[manual](docs/Manual_Checklist_Criterios.pdf). El sitio muestra el cambio al recargar; la API y los
asistentes de IA, en menos de una hora.

## Desarrollo

Requiere [Bun](https://bun.sh). Cómo está organizado el código: [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md).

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

Cada `push` a `main` publica en GitHub Pages (`.github/workflows/deploy.yml`), y también se publica cada hora.

## Licencia

Código bajo MIT ([`LICENSE`](LICENSE)). Criterios (`data-export/`, `src/data/criteria.json` y la API)
bajo CC BY 4.0.
