# API de criterios

Archivos estáticos de solo lectura, sin clave ni cuota. Base:
`https://observatorio-criterios.github.io/observatorio-criterios-tecnicos/api/v2/`

| Archivo | Contenido |
|---|---|
| `criterios.json` | Todos los criterios vigentes |
| `criterios/{servicio}.json` | Los de un tipo de proyecto (`eess-c`, `via-r`…) |
| `servicios.json` | Tipos de proyecto |
| `retirados.json` | Códigos retirados y fecha |
| `schema.json` | JSON Schema de cada criterio |
| `criterios.csv` | Lo mismo en CSV (`aplica_a` separado por espacios) |

`aplica_a` lista los tipos de proyecto donde se revisa; `diferencial` es `true` si no aplica a todos
los de su sector; `version_datos` sale de la pestaña `config` del Sheet.

`/api/v1` se mantiene con sus nombres de campo anteriores para no romper a quien ya la lea.
Regla de versiones: agregar un campo no cambia la ruta; quitarlo o renombrarlo abre `/api/v3`.

## Cuándo se actualiza

Con cada `git push`, cada hora, y al instante si se configura el aviso desde el Sheet.

**Si una fila está incompleta, no se publica nada** y queda la versión anterior. El motivo (código y
campo) aparece en GitHub > Actions. La página y el widget sí leen el Sheet en vivo.

## Aviso desde el Sheet (opcional)

1. En GitHub: Settings > Developer settings > Fine-grained tokens. Propietario de recursos: la
   organización `observatorio-criterios`; solo este repositorio, permiso **Contents: Read and write**.
2. En Apps Script: Configuración del proyecto > Propiedades de la secuencia de comandos.
   Agregar `GITHUB_TOKEN` con ese token. No pegarlo en el código.

Se avisa al crear o retirar desde el menú **Checklist**; una edición directa en la celda espera a la hora.
