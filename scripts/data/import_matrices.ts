// Matrices sectoriales (.xlsx en matrices/, no versionadas) -> src/data/criteria.json.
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
// Solo Estado y Origen: las demás columnas de revisión recogen opiniones de sectores y mesas.
const revision: Record<string, { estado: string; origen: string }> = {};

const rows = MATRICES.flatMap(({ sector, file, col, map }) => {
  const raw = XLSX.utils.sheet_to_json<string[]>(XLSX.read(readFileSync(`matrices/${file}`)).Sheets.Criterios, { header: 1, defval: "" });
  const h = raw.findIndex((r) => r.includes("ID"));
  return raw
    .slice(h + 1)
    .map((r) => Object.fromEntries(raw[h].map((k, i) => [k, String(r[i]).trim()])))
    .filter((o) => o.ID)
    .map((o, i) => {
      const servicio = (map as Record<string, string>)[col ? o[col] : ""];
      // Siempre texto del Excel: título de "Criterio" o del checklist; los que no lo tienen usan "Tema".
      const checklist = o["Checklist inicial"]?.startsWith("—") ? "" : o["Checklist inicial"]?.split(/\.\s/)[0];
      const item = o.Criterio || checklist || o.Tema;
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
      assert(o.Estado && o.Origen, `${row.codigo}: falta Estado u Origen`);
      revision[row.codigo] = { estado: o.Estado, origen: o.Origen };
      for (const [k, v] of Object.entries(row)) assert(k === "enlace_norma" || v, `${row.codigo}: falta ${k}`);
      return row;
    });
});

assert.equal(rows.length, 114, "La matriz consolidada tiene 114 criterios");
assert.equal(new Set(rows.map((r) => r.codigo)).size, rows.length, "códigos repetidos");
writeFileSync("public/revision.json", JSON.stringify(revision, null, 1) + "\n");
writeFileSync("src/data/criteria.json", JSON.stringify(rows, null, 1) + "\n");
console.log(`${rows.length} criterios -> src/data/criteria.json`);

// Fuentes de contraste externo -> public/contraste.json (las leen la página y el widget).
const SECTOR_CODE: Record<string, string> = { Salud: "MINSA", "Educación": "MINEDU", Saneamiento: "MVCS", Transportes: "MTC" };
const consolidated = XLSX.read(readFileSync("matrices/Anexo1_Matriz_consolidada_cuatro_sectores.xlsx"));
const table = XLSX.utils.sheet_to_json<string[]>(consolidated.Sheets.Contraste_externo, { header: 1, defval: "" });
const head = table.findIndex((r) => r.includes("Fuente externa"));
const contraste = table
  .slice(head + 1)
  .filter((r) => String(r[2]).trim())
  .map(([sector, tema, fuente, permite, acceso, refs]) => {
    // "Salud S7-04, S7-05; Educación S3-12" o, con un solo sector en la primera columna, "N7, N10".
    const criterios = String(refs).split(";").flatMap((part) => {
      const code = SECTOR_CODE[Object.keys(SECTOR_CODE).find((n) => part.trim().startsWith(n)) ?? String(sector)];
      return (part.match(/E-N\d+|[ST]\d*-\d+|N\d+/g) ?? []).map((id) => {
        const found = rows.find((c) => c.sector === code && c.codigo.slice(code.length + 1).split(" / ").includes(id));
        assert(found, `contraste "${fuente}": no existe el criterio ${code} ${id}`);
        return found.codigo;
      });
    });
    assert(criterios.length, `contraste "${fuente}": sin criterios`);
    return { tema, fuente, permite, acceso, criterios: [...new Set(criterios)] };
  });
writeFileSync("public/contraste.json", JSON.stringify(contraste, null, 1) + "\n");
console.log(`${contraste.length} fuentes de contraste -> public/contraste.json`);
