// Genera las 4 pestañas de Google Sheets (criterios, catalogos,
// config, log_cambios) a partir de src/data/criteria.json (ver import_matrices.ts).
// Uso: bun run export:sheet-seed  ->  escribe data-export/sheets/*.csv
import { mkdirSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { SERVICES } from "../../src/domain/catalog";
import { AUTO_LEVELS } from "../../src/domain/criteria";
import seedRows from "../../src/data/criteria.json";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "..", "..", "data-export", "sheets");
const FECHA_CORTE = "2026-12-16";

function csvEscape(value: unknown): string {
  const s = String(value ?? "");
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function toCsv(headers: string[], rows: (string | number)[][]): string {
  const lines = [headers.map(csvEscape).join(",")];
  for (const row of rows) lines.push(row.map(csvEscape).join(","));
  return lines.join("\r\n") + "\r\n";
}

// --- criterios.csv: las columnas son las claves de src/data/criteria.json ----
const CRITERIOS_HEADERS = Object.keys(seedRows[0]);
const criteriosRows = seedRows.map((r) => Object.values(r));

// --- catalogos.csv --------------------------------------------------------
const CATALOGOS_HEADERS = ["lista", "codigo", "etiqueta", "sector"] as const;
const catalogosRows: (string | number)[][] = [];

const SECTOR_LABELS: Record<string, string> = {
  MINSA: "MINSA / PRONIS",
  MINEDU: "MINEDU",
  MVCS: "MVCS",
  MTC: "MTC",
  TRANSVERSAL: "Marco Transversal (aplica a todas las tipologías)"
};
for (const [codigo, etiqueta] of Object.entries(SECTOR_LABELS)) {
  catalogosRows.push(["sector", codigo, etiqueta, ""]);
}
for (const svc of SERVICES) {
  catalogosRows.push(["servicio", svc.key, svc.label, svc.sector.split("/")[0].trim()]);
}
for (const t of ["Creación", "Ampliación", "Mejoramiento", "Rehabilitación", "Ambas"]) {
  catalogosRows.push(["tipologia", t, t, ""]);
}
for (const e of ["Vigente", "Retirado"]) {
  catalogosRows.push(["estado", e, e, ""]);
}
for (const a of AUTO_LEVELS) {
  catalogosRows.push(["automatizable", a, a, ""]);
}

// --- config.csv -------------------------------------------------------------
const CONFIG_HEADERS = ["clave", "valor"] as const;
const configRows: (string | number)[][] = [
  ["version", "1.0.0"],
  ["fecha_corte", FECHA_CORTE],
  [
    "texto_vigencia",
    `Criterios revisados a diciembre de 2026. Verifique actualizaciones normativas antes de aplicarlos a expedientes específicos.`
  ],
  ["url_csv_criterios", ""],
  ["url_csv_config", ""]
];

// --- log_cambios.csv (solo encabezado; lo llena Apps Script) ---------------
const LOG_CAMBIOS_HEADERS = ["fecha", "usuario", "accion", "codigo", "detalle"] as const;

// BOM UTF-8: sin esto, el importador de Google Sheets a veces adivina mal la
// codificación y los acentos salen como "InversiÃ³n".
const BOM = "﻿";

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, "criterios.csv"), BOM + toCsv([...CRITERIOS_HEADERS], criteriosRows), "utf8");
writeFileSync(join(OUT_DIR, "catalogos.csv"), BOM + toCsv([...CATALOGOS_HEADERS], catalogosRows), "utf8");
writeFileSync(join(OUT_DIR, "config.csv"), BOM + toCsv([...CONFIG_HEADERS], configRows), "utf8");
writeFileSync(join(OUT_DIR, "log_cambios.csv"), BOM + toCsv([...LOG_CAMBIOS_HEADERS], []), "utf8");

console.log(`Listo. ${criteriosRows.length} criterios, ${catalogosRows.length} filas de catálogo.`);
console.log(`Archivos escritos en ${OUT_DIR}`);
