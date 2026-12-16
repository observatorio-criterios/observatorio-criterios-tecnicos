import assert from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "bun:test";

test("editar un criterio guarda solo lo cambiado, registra el historial y sube la versión", () => {
  const headers = ["codigo", "sector", "servicio", "tipologia", "componente", "item", "criterio", "base_normativa",
    "fuente_verificacion", "enlace_norma", "automatizable", "orden", "estado", "actualizado_el"];
  const row = ["A-1", "MINSA", "eess-c", "Creación", "Bloque", "Ítem", "Texto", "Norma", "Fuente", "", "Parcial", "1", "Vigente", "2026-01-01"];
  const tabs: Record<string, any[][]> = { criterios: [headers, row], config: [["clave", "valor"], ["version", "1.0.0"]], log_cambios: [[]] };
  const sheet = (name: string) => ({
    getDataRange: () => ({ getValues: () => tabs[name] }),
    getRange: (r: number, c: number) => ({ setValue: (v: unknown) => (tabs[name][r - 1][c - 1] = v) }),
    appendRow: (r: unknown[]) => tabs[name].push(r)
  });
  const api = new Function(
    "SpreadsheetApp", "LockService", "Utilities", "Session", "PropertiesService",
    readFileSync("appsscript/Code.gs", "utf8") + "; return { editarCriterio, obtenerCriterio, retirarCriterio_ };"
  )(
    { getActiveSpreadsheet: () => ({ getSheetByName: sheet }) },
    { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    { formatDate: () => "2026-12-16" },
    { getActiveUser: () => ({ getEmail: () => "admin@example.org" }) },
    { getScriptProperties: () => ({ getProperty: () => null }) }
  );
  const fields = Object.fromEntries(headers.map((h, i) => [h, row[i]]));
  assert.throws(() => api.editarCriterio("A-1", fields, ""), /motivo/);
  assert.throws(() => api.editarCriterio("A-1", { ...fields, fuente_verificacion: "" }, "x"), /fuente_verificacion/);
  assert.equal(api.editarCriterio("A-1", fields, "x"), 0);
  assert.equal(api.editarCriterio("A-1", { ...fields, criterio: "Nuevo texto" }, "ajuste"), 1);
  assert.equal(tabs.criterios[1][6], "Nuevo texto");
  assert.equal(tabs.config[1][1], "1.0.1");
  assert.match(api.obtenerCriterio("A-1").historial[0], /"Texto" -> "Nuevo texto". Motivo: ajuste/);
  assert.equal(api.retirarCriterio_("A-1", "duplicado"), true);
  assert.equal(tabs.criterios[1][12], "Retirado");
  assert.match(String(tabs.log_cambios.at(-1)![4]), /Motivo: duplicado/);
});
