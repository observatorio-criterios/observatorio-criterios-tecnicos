// Matrices sectoriales (.xlsx en la raíz, no versionadas) -> src/data/criteria.json.
// Uso: bun run import:matrices && bun run export:sheet-seed
import { readFileSync, writeFileSync } from "fs";
import assert from "assert";
import * as XLSX from "xlsx";

const FECHA = "2026-12-16";
// Solo se publican criterio, norma y fuente: los comentarios de talleres y reuniones no salen.
const MATRICES = [
  { sector: "MINSA", file: "Salud_Matriz_final_criterios (1).xlsx", col: "Servicio",
    map: { "Ambos servicios": "ALL", "Establecimiento nuevo": "eess-c", Mejoramiento: "eess-m" } },
  { sector: "MINEDU", file: "Educacion_Matriz_final_criterios (1).xlsx", col: "", map: { "": "ie-m" } },
  { sector: "MVCS", file: "Saneamiento_rural_Matriz_final_criterios.xlsx", col: "Servicio",
    map: { Ambas: "ALL", "Creación": "san-c", "Ampliación": "san-a" } },
  { sector: "MTC", file: "Transporte_Matriz_final_criterios.xlsx", col: "Tipología",
    map: { Ambas: "ALL", Mejoramiento: "via-m", "Rehabilitación": "via-r" } }
];
const TIPOLOGIA: Record<string, string> = {
  ALL: "Ambas", "eess-c": "Creación", "eess-m": "Mejoramiento", "ie-m": "Mejoramiento",
  "san-c": "Creación", "san-a": "Ampliación", "via-m": "Mejoramiento", "via-r": "Rehabilitación"
};
// Criterios de Educación que no estaban en el checklist inicial: la matriz no les da título.
const TITULOS: Record<string, string> = {
  "E-N1": "Factibilidades de servicios y obras complementarias",
  "E-N2": "Estudio de mecánica de suelos y topografía",
  "E-N3": "Manual de operación y mantenimiento",
  "E-N4": "Parámetros urbanísticos y edificatorios",
  "E-N5": "Certificado de inexistencia de restos arqueológicos (CIRA)",
  "E-N6": "Presupuesto, costos y cronogramas",
  "E-N7": "Plan de contingencia"
};

const rows = MATRICES.flatMap(({ sector, file, col, map }) => {
  const raw = XLSX.utils.sheet_to_json<string[]>(XLSX.read(readFileSync(file)).Sheets.Criterios, { header: 1, defval: "" });
  const h = raw.findIndex((r) => r.includes("ID"));
  return raw
    .slice(h + 1)
    .map((r) => Object.fromEntries(raw[h].map((k, i) => [k, String(r[i]).trim()])))
    .filter((o) => o.ID)
    .map((o, i) => {
      const servicio = (map as Record<string, string>)[col ? o[col] : ""];
      const item = TITULOS[o.ID] ?? (o.Criterio || o["Checklist inicial"]?.split(/\.\s/)[0]);
      const auto = o["¿Automatizable por la herramienta?"];
      const row = {
        codigo: `${sector}-${o.ID}`,
        sector,
        servicio,
        tipologia: TIPOLOGIA[servicio],
        componente: o.Tema,
        item,
        criterio: o["Criterio final"],
        base_normativa: o["Base normativa"],
        fuente_verificacion: o["Fuente de verificación"],
        enlace_norma: "",
        automatizable: auto.startsWith("Sí") ? "Automática" : auto.startsWith("Solo") ? "Solo existencia" : "Parcial",
        orden: i + 1,
        estado: "Vigente",
        actualizado_el: FECHA
      };
      for (const [k, v] of Object.entries(row)) assert(k === "enlace_norma" || v, `${row.codigo}: falta ${k}`);
      return row;
    });
});

assert.equal(rows.length, 114, "La matriz consolidada tiene 114 criterios");
assert.equal(new Set(rows.map((r) => r.codigo)).size, rows.length, "códigos repetidos");
writeFileSync("src/data/criteria.json", JSON.stringify(rows, null, 1) + "\n");
console.log(`${rows.length} criterios -> src/data/criteria.json`);
