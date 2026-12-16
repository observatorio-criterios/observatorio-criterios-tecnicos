// Reglas que debe cumplir cada fila del Sheet antes de publicarse: nada se rellena ni se supone.
import type { SheetRow } from "./api";
import { AUTO_LEVELS, type ServiceDefinition } from "./criteria";
import { sectorOf } from "./catalog";

const REQUIRED = [
  "codigo",
  "sector",
  "servicio",
  "componente",
  "item",
  "criterio",
  "base_normativa",
  "fuente_verificacion"
];

/** Devuelve un mensaje por cada problema; lista vacía = publicable. */
export function validateRows(rows: SheetRow[], services: ServiceDefinition[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  if (rows.length === 0) errors.push("la fuente no trae ningún criterio");

  rows.forEach((row, i) => {
    const where = row.codigo || `fila ${i + 2}`;
    const fail = (message: string) => errors.push(`${where}: ${message}`);
    for (const field of REQUIRED) if (!row[field]?.trim()) fail(`falta "${field}"`);
    if (row.codigo && seen.has(row.codigo)) fail("código repetido");
    seen.add(row.codigo);
    if (!(AUTO_LEVELS as readonly string[]).includes(row.automatizable))
      fail(`"automatizable" no válido: "${row.automatizable}"`);
    if (row.estado !== "Vigente" && row.estado !== "Retirado") fail(`"estado" no válido: "${row.estado}"`);
    if (!Number.isInteger(Number(row.orden)) || Number(row.orden) < 1) fail(`"orden" no válido: "${row.orden}"`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.actualizado_el ?? "")) fail(`"actualizado_el" debe ser AAAA-MM-DD`);
    if (row.enlace_norma && !row.enlace_norma.startsWith("https://")) fail(`"enlace_norma" debe empezar con https://`);
    const sector = services.filter((s) => row.sector === "TRANSVERSAL" || sectorOf(s) === row.sector);
    if (row.sector && sector.length === 0) fail(`sector desconocido: "${row.sector}"`);
    else if (row.servicio && row.servicio !== "ALL" && !sector.some((s) => s.key === row.servicio))
      fail(`el servicio "${row.servicio}" no es del sector "${row.sector}"`);
  });
  return errors;
}
