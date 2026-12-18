# Manual del Google Sheet de criterios

Versión con imágenes: [Manual_Checklist_Criterios.pdf](Manual_Checklist_Criterios.pdf).

Este archivo es la fuente de todos los criterios que muestran la página, el widget, la API y los
asistentes de IA. **Lo que se cambia aquí aparece en el sitio.**

## 1. Cómo se modifica: dos formas

| Forma | Cuándo usarla | Qué deja |
|---|---|---|
| **Menú Checklist** (recomendada) | Siempre que se pueda | Valida los datos, registra quién, cuándo y por qué, y sube la versión de los datos |
| **Escribir directo en la celda** | Cambios menores, o restaurar un criterio retirado | Solo registra que la fila cambió y la fecha |

## 2. Menú Checklist

### Nuevo criterio
Abre un formulario lateral. Se completa:

| Campo | Qué poner |
|---|---|
| Sector | MINSA, MINEDU, MVCS, MTC o Transversal |
| Servicio / tipología | El tipo de proyecto, o **"Todas las del sector"** si aplica a todos los de ese sector |
| Tipo de intervención | Creación, Ampliación, Mejoramiento, Rehabilitación o Ambas |
| Componente / bloque | El tema bajo el que se agrupa el criterio |
| Ítem de verificación | Título corto |
| Qué debe contener / cómo verificar | El criterio completo |
| Base normativa | La norma exacta |
| Fuente de verificación | Dónde se comprueba |
| Enlace a la norma | Opcional. Debe empezar con `https://` |
| ¿Automatizable? | Automática, Parcial o Solo existencia |
| Orden | Número entero desde 1 |

**Obligatorios:** componente, ítem, criterio, base normativa y fuente de verificación. Sin ellos no se
guarda. El código se genera solo (por ejemplo `EESS-C-001`, o `ALL-001` si es para todo el sector) y los
criterios que ya existen conservan su código. Queda registrado como **Alta**.

### Editar criterio y ver historial
1. Escribe el código (por ejemplo `MINSA-S1-01`) y pulsa **Cargar**. Aparecen sus datos y sus últimos 10
   cambios.
2. Cambia lo necesario.
3. Escribe el **motivo del cambio** (obligatorio) y pulsa **Guardar cambios**.

Se puede editar: tipo de intervención, componente, ítem, criterio, base normativa, fuente de verificación,
enlace, automatizable y orden. **No se puede editar** el código, el sector ni el servicio, porque el código
identifica al criterio. Para cambiarlos hay que retirar el criterio y crear uno nuevo.

En `log_cambios` queda, por cada campo modificado, el valor anterior, el nuevo, el motivo, quién y cuándo.

### Retirar criterio…
Pide el **código** y el **motivo** (obligatorio). El criterio **no se borra**: cambia a `Retirado` y deja de
mostrarse en el sitio. Su código no se reutiliza. Queda registrado como **Retiro**.

Para **restaurar** uno retirado, escribe `Vigente` directamente en su celda de la columna `estado`.

### Ver registro de cambios
Lleva a la pestaña `log_cambios`.

## 3. Las pestañas

### `criterios`: una fila por criterio
| Columna | Qué es | Se puede cambiar |
|---|---|---|
| codigo | Identificador | No |
| sector | MINSA, MINEDU, MVCS, MTC o TRANSVERSAL | No |
| servicio | Tipo de proyecto (`eess-c`, `via-r`…) o `ALL` | No |
| tipologia | Creación, Ampliación, Mejoramiento, Rehabilitación o Ambas | Sí |
| componente | Tema | Sí |
| item | Título corto | Sí |
| criterio | Texto completo | Sí |
| base_normativa | Norma | Sí |
| fuente_verificacion | Dónde se comprueba | Sí |
| enlace_norma | Enlace `https://` | Sí |
| automatizable | Automática, Parcial o Solo existencia | Sí |
| orden | Posición (entero) | Sí |
| estado | `Vigente` o `Retirado` | Con el menú, o con la celda para restaurar |
| actualizado_el | Fecha del último cambio, `AAAA-MM-DD` | Se completa sola |

### `catalogos`: las listas del sistema
Define los sectores, los tipos de proyecto y los valores permitidos.
- **Agregar un tipo de proyecto** dentro de un sector existente: una fila nueva con `lista = servicio`, un
  código, una etiqueta y el sector. La pestaña aparece sola en el sitio. Después se cargan criterios con ese
  servicio.
- **Un sector nuevo** necesita ayuda técnica, porque lleva textos propios en el sitio.
- No cambiar los códigos de los tipos de proyecto que ya existen.

### `config`
Solo la fila **`version`** se usa: sube sola con cada alta, retiro o edición. Las demás filas son
informativas y no cambian lo que se ve.

### `log_cambios`
Registro automático. **No se edita.**

## 4. Qué no se debe hacer

- Cambiar los **nombres de las pestañas** o de las **columnas**, ni su orden. Todo deja de funcionar.
- **Borrar filas.** Para quitar un criterio, retirarlo.
- Dejar vacío un campo obligatorio, o escribir un valor distinto de los permitidos en `automatizable` y
  `estado`.
- Cambiar un **código** ya publicado: otros sistemas lo citan.
- Usar fórmulas, celdas combinadas o escribir fechas en otro formato que `AAAA-MM-DD`.

**Si se cometió un error al escribir directo en una celda**, la API no se actualiza (se queda con la última
versión buena) y el motivo aparece en GitHub, en la pestaña Actions. La página sí mostrará la fila tal cual
esté. Corregir la celda y esperar a la siguiente publicación.

## 5. Cuándo se ve el cambio

| Dónde | Cuánto tarda |
|---|---|
| Página y widget | Al recargar (hasta unos 3 minutos de memoria) |
| API (JSON y CSV), asistentes de IA y la tabla para buscadores | Hasta 1 hora |

## 6. Buenas prácticas

- Escribir siempre un **motivo claro** al editar o retirar.
- Compartir el archivo solo con quien deba editarlo: cualquier editor puede cambiar celdas.
- Los textos de los criterios provienen de las matrices validadas; los cambios de redacción deben tener
  autorización de quien las validó.
