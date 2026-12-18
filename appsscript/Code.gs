/**
 * Pide permiso solo sobre este Sheet, no sobre todas las hojas de cálculo de la cuenta.
 * @OnlyCurrentDoc
 */
// Panel de administración de costo cero — sin costo (Google Sheets + Apps
// Script, sin AppSheet). Vive dentro del propio Google Sheet: menú "Checklist".

var SHEET_CRITERIOS = "criterios";
var SHEET_CATALOGOS = "catalogos";
var SHEET_CONFIG = "config";
var SHEET_LOG = "log_cambios";

// Completa aquí los correos de las 2-3 personas administradoras designadas
//. "Checklist > Configurar protecciones y validaciones" les da
// permiso de edición sobre el rango de datos de `criterios`; nadie fuera de
// esta lista (ni siquiera con acceso de Editor al archivo) puede tocarlo.
var ADMIN_EMAILS = [];

// Mismo orden de columnas que data-export/sheets/criterios.csv
var CRITERIOS_HEADERS = [
  "codigo", "sector", "servicio", "tipologia", "componente", "item", "criterio",
  "base_normativa", "fuente_verificacion", "enlace_norma", "automatizable",
  "orden", "estado", "actualizado_el"
];

/**
 * Endpoint JSON de solo lectura (alternativa dinámica al CSV
 * publicado). Se activa desplegándolo como "Aplicación web" (Implementar >
 * Nueva implementación) — ver appsscript/README.md. No existe doPost ni
 * ninguna función de escritura expuesta aquí: este endpoint físicamente no
 * puede modificar datos, pase lo que pase del lado de quien lo llame.
 *
 * ?sheet=criterios (por defecto): filas Vigente de `criterios`.
 * ?sheet=retirados: código y fecha de las filas Retirado.
 * ?sheet=config: versión de los datos y textos de vigencia.
 * ?sheet=catalogos: toda la pestaña `catalogos` tal cual (sin filtro de
 * estado), usada por el sitio para armar las pestañas de tipología solas,
 * sin tocar código, cuando se agrega una fila ahí (lista=servicio).
 */
function doGet(e) {
  var sheetParam = (e && e.parameter && e.parameter.sheet) || "criterios";
  var sheetName = sheetParam === "catalogos" ? SHEET_CATALOGOS : sheetParam === "config" ? SHEET_CONFIG : SHEET_CRITERIOS;
  var estadoBuscado = sheetParam === "retirados" ? "Retirado" : "Vigente";

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  var rows = sheet.getDataRange().getValues();
  var headers = rows[0].map(function (h) { return String(h).trim(); });
  var estadoIdx = headers.indexOf("estado");

  var data = rows.slice(1)
    .filter(function (r) {
      // El filtro Vigente/Retirado solo aplica a `criterios`; `catalogos` no
      // tiene esa columna (estadoIdx = -1) y se devuelve completa.
      if (estadoIdx < 0) return true;
      return String(r[estadoIdx] || "").trim() === estadoBuscado;
    })
    .map(function (r) {
      var obj = {};
      headers.forEach(function (h, i) {
        var value = r[i];
        // Sheets devuelve las celdas de fecha como objeto Date; JSON.stringify
        // las serializaría como ISO completo (2026-10-29T05:00:00.000Z) en vez
        // de "2026-10-29" como hace el CSV publicado — se normaliza acá para
        // que el sitio reciba el mismo formato sin importar la fuente.
        obj[h] = value instanceof Date ? Utilities.formatDate(value, "America/Lima", "yyyy-MM-dd") : value;
      });
      return sheetParam === "retirados"
        ? { codigo: obj.codigo, estado: obj.estado, actualizado_el: obj.actualizado_el }
        : obj;
    });

  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Checklist")
    .addItem("Nuevo criterio", "showNuevoCriterioSidebar")
    .addItem("Editar criterio y ver historial", "showEditarCriterioSidebar")
    .addItem("Retirar criterio…", "promptRetirarCriterio")
    .addSeparator()
    .addItem("Configurar protecciones y validaciones", "configurarProteccionesYValidaciones")
    .addItem("Ver registro de cambios", "irALogCambios")
    .addToUi();
}

function showNuevoCriterioSidebar() {
  abrirPanel_(false, "Nuevo criterio");
}

function showEditarCriterioSidebar() {
  abrirPanel_(true, "Editar criterio");
}

function abrirPanel_(editar, titulo) {
  var plantilla = HtmlService.createTemplateFromFile("Sidebar");
  plantilla.editar = editar;
  SpreadsheetApp.getUi().showSidebar(plantilla.evaluate().setTitle(titulo));
}

function irALogCambios() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_LOG);
  if (sheet) ss.setActiveSheet(sheet);
}

/** Llamado desde Sidebar.html para poblar sector/servicio/tipología/etc. */
function getCatalogos() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_CATALOGOS);
  if (!sheet) return { sectores: [], servicios: [], tipologias: [], automatizables: [] };

  var rows = sheet.getDataRange().getValues();
  var headers = rows[0].map(function (h) { return String(h).trim().toLowerCase(); });
  var listaIdx = headers.indexOf("lista");
  var codigoIdx = headers.indexOf("codigo");
  var etiquetaIdx = headers.indexOf("etiqueta");
  var sectorIdx = headers.indexOf("sector");

  var out = { sectores: [], servicios: [], tipologias: [], automatizables: [] };
  for (var i = 1; i < rows.length; i++) {
    var row = rows[i];
    var lista = String(row[listaIdx] || "").trim().toLowerCase();
    var item = { codigo: row[codigoIdx], etiqueta: row[etiquetaIdx], sector: row[sectorIdx] };
    if (lista === "sector") out.sectores.push(item);
    else if (lista === "servicio") out.servicios.push(item);
    else if (lista === "tipologia") out.tipologias.push(item);
    else if (lista === "automatizable") out.automatizables.push(item);
  }
  return out;
}

/** Siguiente número libre a partir del sufijo más alto ya usado (no del conteo de filas, que se duplica si alguna fue retirada o renumerada). */
function generarCodigo_(servicioKey) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_CRITERIOS);
  var data = sheet.getDataRange().getValues();
  var servicioIdx = CRITERIOS_HEADERS.indexOf("servicio");
  var codigoIdx = CRITERIOS_HEADERS.indexOf("codigo");
  var prefix = servicioKey.toUpperCase() + "-";
  var maxSeq = 0;
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][servicioIdx] || "").trim() !== servicioKey) continue;
    var codigo = String(data[i][codigoIdx] || "");
    if (codigo.indexOf(prefix) === 0) {
      var n = parseInt(codigo.slice(prefix.length), 10);
      if (!isNaN(n) && n > maxSeq) maxSeq = n;
    }
  }
  return prefix + String(maxSeq + 1).padStart(3, "0");
}

/**
 * Llamado desde Sidebar.html al enviar el formulario de "Nuevo criterio".
 * Bloqueada con LockService: dos altas casi simultáneas ya no pueden leer el
 * mismo "siguiente número" antes de que la primera escriba su fila.
 */
function agregarCriterio(fields) {
  validarCampos_(fields);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_CRITERIOS);
    var codigo = generarCodigo_(fields.servicio);
    var hoy = Utilities.formatDate(new Date(), "America/Lima", "yyyy-MM-dd");

    var row = CRITERIOS_HEADERS.map(function (key) {
      if (key === "codigo") return codigo;
      if (key === "estado") return "Vigente";
      if (key === "actualizado_el") return hoy;
      return fields[key] !== undefined ? fields[key] : "";
    });

    sheet.appendRow(row);
    registrarCambio_("Alta", codigo, "Nuevo criterio agregado desde el panel lateral.");
    subirVersion_();
    publicarAhora_();
    return codigo;
  } finally {
    lock.releaseLock();
  }
}

// El código, el sector y el servicio no se editan: el código los identifica. Para cambiarlos, retirar y crear.
var CAMPOS_EDITABLES = [
  "tipologia", "componente", "item", "criterio", "base_normativa",
  "fuente_verificacion", "enlace_norma", "automatizable", "orden"
];

/** Las mismas reglas que exige la publicación: una fila incompleta detendría el sitio. */
function validarCampos_(fields) {
  ["componente", "item", "criterio", "base_normativa", "fuente_verificacion"].forEach(function (campo) {
    if (!String(fields[campo] || "").trim()) throw new Error("Falta completar: " + campo);
  });
  if (["Automática", "Parcial", "Solo existencia"].indexOf(fields.automatizable) < 0) throw new Error("Elige si es automatizable.");
  if (!(Number(fields.orden) >= 1 && Number(fields.orden) % 1 === 0)) throw new Error("El orden debe ser un número entero.");
  if (fields.enlace_norma && String(fields.enlace_norma).indexOf("https://") !== 0) throw new Error("El enlace debe empezar con https://");
}

/** Fila (número en la hoja) y valores actuales de un criterio vigente. */
function buscarCriterio_(codigo) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_CRITERIOS);
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]).trim() !== codigo) continue;
    var valores = {};
    CRITERIOS_HEADERS.forEach(function (key, c) { valores[key] = String(data[i][c]); });
    if (valores.estado !== "Vigente") throw new Error("El criterio " + codigo + " está retirado.");
    return { sheet: sheet, fila: i + 1, valores: valores };
  }
  throw new Error("No existe el código " + codigo + ".");
}

/** Llamado desde el panel: el criterio y sus últimos 10 cambios. */
function obtenerCriterio(codigo) {
  var criterio = buscarCriterio_(String(codigo).trim());
  var log = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_LOG);
  var historial = (log ? log.getDataRange().getValues() : [])
    .filter(function (r) { return String(r[3]) === criterio.valores.codigo; })
    .slice(-10)
    .reverse()
    .map(function (r) {
      var fecha = r[0] instanceof Date ? Utilities.formatDate(r[0], "America/Lima", "yyyy-MM-dd HH:mm") : String(r[0]);
      return fecha + " · " + r[1] + " · " + r[2] + ": " + r[4];
    });
  return { valores: criterio.valores, historial: historial };
}

/** Guarda solo lo que cambió y registra cada campo con su valor anterior, el nuevo y el motivo. */
function editarCriterio(codigo, fields, motivo) {
  if (!String(motivo || "").trim()) throw new Error("Escribe el motivo del cambio.");
  validarCampos_(fields);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var criterio = buscarCriterio_(codigo);
    var cambios = CAMPOS_EDITABLES.filter(function (campo) {
      return fields[campo] !== undefined && String(fields[campo]).trim() !== criterio.valores[campo].trim();
    });
    cambios.forEach(function (campo) {
      var nuevo = String(fields[campo]).trim();
      criterio.sheet.getRange(criterio.fila, CRITERIOS_HEADERS.indexOf(campo) + 1).setValue(nuevo);
      registrarCambio_("Edición", codigo,
        campo + ': "' + criterio.valores[campo] + '" -> "' + nuevo + '". Motivo: ' + String(motivo).trim());
    });
    if (cambios.length) {
      var hoy = Utilities.formatDate(new Date(), "America/Lima", "yyyy-MM-dd");
      criterio.sheet.getRange(criterio.fila, CRITERIOS_HEADERS.indexOf("actualizado_el") + 1).setValue(hoy);
      subirVersion_(true);
      publicarAhora_();
    }
    return cambios.length;
  } finally {
    lock.releaseLock();
  }
}

function promptRetirarCriterio() {
  var ui = SpreadsheetApp.getUi();
  var resp = ui.prompt("Retirar criterio", "Código del criterio a retirar (ej. EESS-C-007):", ui.ButtonSet.OK_CANCEL);
  if (resp.getSelectedButton() !== ui.Button.OK) return;
  var codigo = resp.getResponseText().trim();
  if (!codigo) return;

  var motivoResp = ui.prompt("Retirar " + codigo, "Motivo del retiro:", ui.ButtonSet.OK_CANCEL);
  if (motivoResp.getSelectedButton() !== ui.Button.OK) return;
  var motivo = motivoResp.getResponseText().trim();
  if (!motivo) {
    ui.alert("No se retiró: el motivo es obligatorio.");
    return;
  }

  var ok = retirarCriterio_(codigo, motivo);
  ui.alert(ok ? "Criterio " + codigo + " marcado como Retirado." : "No se encontró el código " + codigo + ".");
}

/**
 * Nunca se borra una fila; se marca estado=Retirado y la
 * página pública deja de mostrarla, preservando la trazabilidad.
 */
function retirarCriterio_(codigo, motivo) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_CRITERIOS);
  var data = sheet.getDataRange().getValues();
  var codigoIdx = CRITERIOS_HEADERS.indexOf("codigo");
  var estadoIdx = CRITERIOS_HEADERS.indexOf("estado");
  var actualizadoIdx = CRITERIOS_HEADERS.indexOf("actualizado_el");
  var hoy = Utilities.formatDate(new Date(), "America/Lima", "yyyy-MM-dd");

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][codigoIdx] || "").trim() === codigo) {
      sheet.getRange(i + 1, estadoIdx + 1).setValue("Retirado");
      sheet.getRange(i + 1, actualizadoIdx + 1).setValue(hoy);
      registrarCambio_("Retiro", codigo, "Criterio marcado como Retirado. Motivo: " + motivo);
      subirVersion_();
      publicarAhora_();
      return true;
    }
  }
  return false;
}

function registrarCambio_(accion, codigo, detalle) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_LOG);
  if (!sheet) return;
  var usuario = Session.getActiveUser().getEmail() || "desconocido";
  sheet.appendRow([new Date(), usuario, accion, codigo, detalle]);
}

/**
 * Ejecutar una sola vez (o cuando cambien los catálogos) desde el menú
 * Checklist. Protege el encabezado y agrega listas desplegables en
 * `criterios` a partir de `catalogos`, para quienes editan directo en Sheets.
 */
function configurarProteccionesYValidaciones() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var criterios = ss.getSheetByName(SHEET_CRITERIOS);
  var catalogos = ss.getSheetByName(SHEET_CATALOGOS);
  if (!criterios || !catalogos) {
    SpreadsheetApp.getUi().alert("No se encontraron las pestañas 'criterios' y/o 'catalogos'.");
    return;
  }

  var lastRow = Math.max(criterios.getLastRow(), 500);
  var H = CRITERIOS_HEADERS;

  // 1) Encabezado protegido: todos pueden ver, nadie más que el propietario edita.
  var headerRange = criterios.getRange(1, 1, 1, H.length);
  clearRangeProtections_(criterios, 1, 1);
  var headerProtection = headerRange.protect().setDescription("Encabezado de criterios (no editar)");
  headerProtection.removeEditors(headerProtection.getEditors());

  // 1b) Rango de datos (fila 2 en adelante): solo ADMIN_EMAILS puede editar,
  // nadie más aunque tenga acceso de Editor al archivo.
  clearRangeProtections_(criterios, 2, lastRow - 1);
  var dataProtection = criterios
    .getRange(2, 1, lastRow - 1, H.length)
    .protect()
    .setDescription("Rango de datos de criterios (solo administradores)");
  dataProtection.removeEditors(dataProtection.getEditors());
  if (ADMIN_EMAILS.length > 0) dataProtection.addEditors(ADMIN_EMAILS);

  // 1c) Catálogos, config y el log de cambios no se editan a mano: el script
  // sí puede escribir en ellos (las protecciones de Sheets no bloquean las
  // llamadas de Apps Script, solo la edición manual desde la interfaz).
  [SHEET_CATALOGOS, SHEET_CONFIG, SHEET_LOG].forEach(function (name) {
    var sheet = ss.getSheetByName(name);
    if (!sheet) return;
    var existing = sheet.getProtections(SpreadsheetApp.ProtectionType.SHEET);
    existing.forEach(function (p) { p.remove(); });
    var protection = sheet.protect().setDescription(name + " (editar solo desde el menú Checklist o con cuidado)");
    protection.removeEditors(protection.getEditors());
    if (ADMIN_EMAILS.length > 0) protection.addEditors(ADMIN_EMAILS);
  });

  // 2) Listas desplegables en las columnas controladas, leyendo de `catalogos`.
  var catalogosRange = catalogos.getDataRange();
  var catHeaders = catalogosRange.getValues()[0].map(function (h) { return String(h).trim().toLowerCase(); });
  var listaColIdx = catHeaders.indexOf("lista") + 1;
  var codigoColIdx = catHeaders.indexOf("codigo") + 1;

  function buildValidationFor(listaValor) {
    var values = catalogosRange
      .getValues()
      .slice(1)
      .filter(function (r) { return String(r[listaColIdx - 1] || "").trim().toLowerCase() === listaValor; })
      .map(function (r) { return r[codigoColIdx - 1]; })
      .filter(Boolean);
    // servicio=ALL: el criterio aplica a todas las tipologías de su sector.
    if (listaValor === "servicio") values.push("ALL");
    return SpreadsheetApp.newDataValidation().requireValueInList(values, true).setAllowInvalid(false).build();
  }

  var columnasConLista = {
    sector: "sector",
    servicio: "servicio",
    tipologia: "tipologia",
    automatizable: "automatizable",
    estado: "estado"
  };

  Object.keys(columnasConLista).forEach(function (colKey) {
    var colIdx = H.indexOf(colKey) + 1;
    if (colIdx === 0) return;
    var rule = buildValidationFor(columnasConLista[colKey]);
    criterios.getRange(2, colIdx, lastRow - 1, 1).setDataValidation(rule);
  });

  // 3) Formato condicional: resaltar campos obligatorios vacíos.
  var requiredCols = ["codigo", "componente", "item", "criterio", "base_normativa"];
  var rules = criterios.getConditionalFormatRules().filter(function (r) {
    return r.getRanges().every(function (rg) { return rg.getRow() !== 2; });
  });
  requiredCols.forEach(function (colKey) {
    var colIdx = H.indexOf(colKey) + 1;
    if (colIdx === 0) return;
    var range = criterios.getRange(2, colIdx, lastRow - 1, 1);
    rules.push(
      SpreadsheetApp.newConditionalFormatRule()
        .whenCellEmpty()
        .setBackground("#f8d7da")
        .setRanges([range])
        .build()
    );
  });
  criterios.setConditionalFormatRules(rules);

  SpreadsheetApp.getUi().alert(
    ADMIN_EMAILS.length > 0
      ? "Listo: encabezado y pestañas auxiliares protegidos; " +
          ADMIN_EMAILS.length +
          " administrador(es) pueden editar el rango de datos de criterios."
      : "Listo: encabezado y pestañas auxiliares protegidos. ADVERTENCIA: ADMIN_EMAILS está vacío " +
          "en Code.gs, así que por ahora NADIE (ni siquiera los administradores) puede editar el rango " +
          "de datos salvo el propietario del archivo. Completa ADMIN_EMAILS y vuelve a ejecutar esta función."
  );
}

/** Quita protecciones de rango previas que se solapen con [startRow, startRow+numRows). */
function clearRangeProtections_(sheet, startRow, numRows) {
  var endRow = startRow + numRows - 1;
  sheet.getProtections(SpreadsheetApp.ProtectionType.RANGE).forEach(function (p) {
    var r = p.getRange();
    var rEnd = r.getRow() + r.getNumRows() - 1;
    if (r.getRow() <= endRow && rEnd >= startRow) p.remove();
  });
}

/**
 * Trigger simple (se activa solo, sin configuración): si alguien edita una
 * celda de `criterios` directo, en vez de usar el menú Checklist, estampa
 * actualizado_el y deja rastro en log_cambios — ese flujo antes no quedaba
 * registrado. No se dispara por cambios hechos desde código (appendRow/
 * setValue de agregarCriterio/retirarCriterio_), solo por edición manual.
 * shortcut: en un pegado multi-celda no distingue qué campo cambió por
 * celda, solo registra "fila editada"; si hace falta ese detalle, pasar a
 * un trigger instalable y leer rango completo antes/después.
 */
function onEdit(e) {
  if (!e || !e.range) return;
  var sheet = e.range.getSheet();
  if (sheet.getName() !== SHEET_CRITERIOS) return;

  var startRow = e.range.getRow();
  var numRows = e.range.getNumRows();
  if (startRow < 2) return;

  var codigoIdx = CRITERIOS_HEADERS.indexOf("codigo");
  var actualizadoIdx = CRITERIOS_HEADERS.indexOf("actualizado_el");
  var hoy = Utilities.formatDate(new Date(), "America/Lima", "yyyy-MM-dd");
  var isSingleCell = numRows === 1 && e.range.getNumColumns() === 1;
  var header = isSingleCell ? CRITERIOS_HEADERS[e.range.getColumn() - 1] : null;

  for (var r = startRow; r < startRow + numRows; r++) {
    if (r < 2) continue;
    var codigo = sheet.getRange(r, codigoIdx + 1).getValue();
    if (!codigo) continue;
    sheet.getRange(r, actualizadoIdx + 1).setValue(hoy);
    var detalle = isSingleCell && header
      ? "Campo '" + header + "': \"" + (e.oldValue !== undefined ? e.oldValue : "") + "\" -> \"" + e.value + "\""
      : "Celda(s) editada(s) directamente en la fila " + r + ".";
    registrarCambio_("Edición manual", String(codigo), detalle);
  }
}

/** Altas y retiros suben la versión menor de los datos; las ediciones, el último número (pestaña `config`). */
function subirVersion_(esEdicion) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_CONFIG);
  if (!sheet) return;
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (rows[i][0] !== "version") continue;
    var parts = String(rows[i][1] || "1.0.0").split(".");
    var menor = Number(parts[1] || 0), parche = Number(parts[2] || 0);
    sheet.getRange(i + 1, 2).setValue(parts[0] + "." + (esEdicion ? menor + "." + (parche + 1) : menor + 1 + ".0"));
  }
}

/**
 * Pide a GitHub que publique ya, sin esperar la hora. Necesita la propiedad de script GITHUB_TOKEN
 * (ver docs/API.md); sin ella no hace nada.
 */
function publicarAhora_() {
  var token = PropertiesService.getScriptProperties().getProperty("GITHUB_TOKEN");
  if (!token) return;
  UrlFetchApp.fetch("https://api.github.com/repos/observatorio-criterios/observatorio-criterios-tecnicos/dispatches", {
    method: "post",
    contentType: "application/json",
    headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" },
    payload: JSON.stringify({ event_type: "sheet-actualizado" }),
    muteHttpExceptions: true
  });
}
