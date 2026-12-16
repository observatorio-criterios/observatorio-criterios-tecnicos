// Contrato público de la API (/api/v2). Un cambio incompatible abre /api/v3; ver docs/API.md.
import { AUTO_LEVELS, type Revision, type ServiceDefinition } from "./criteria";
import { sectorOf } from "./catalog";

export const API_VERSION = "2.0.0";

/** Fila tal como está en la pestaña `criterios` del Sheet. */
export type SheetRow = Record<string, string>;

export interface ApiCriterion {
  codigo: string;
  sector: string;
  servicio: string;
  aplica_a: string[];
  tipologia: string;
  componente: string;
  item: string;
  criterio: string;
  base_normativa: string;
  fuente_verificacion: string;
  enlace_norma: string | null;
  automatizable: string;
  diferencial: boolean;
  orden: number;
  estado: string;
  actualizado_el: string;
  estado_revision: string | null;
  origen: string | null;
}

export function toApiCriterion(row: SheetRow, services: ServiceDefinition[], revision: Revision): ApiCriterion {
  const sameSector = services.filter((s) => row.sector === "TRANSVERSAL" || sectorOf(s) === row.sector);
  const aplica_a = row.servicio === "ALL" ? sameSector.map((s) => s.key) : [row.servicio];
  return {
    codigo: row.codigo,
    sector: row.sector,
    servicio: row.servicio,
    aplica_a,
    tipologia: row.tipologia,
    componente: row.componente,
    item: row.item,
    criterio: row.criterio,
    base_normativa: row.base_normativa,
    fuente_verificacion: row.fuente_verificacion,
    enlace_norma: row.enlace_norma || null,
    automatizable: row.automatizable,
    diferencial: aplica_a.length < sameSector.length,
    orden: Number(row.orden),
    estado: row.estado,
    actualizado_el: row.actualizado_el,
    estado_revision: revision[row.codigo]?.estado ?? null,
    origen: revision[row.codigo]?.origen ?? null
  };
}

const string = { type: "string" };
const text = { type: "string", minLength: 1 };
const nullable = { type: ["string", "null"] };
const properties: Record<keyof ApiCriterion, object> = {
  codigo: text,
  sector: text,
  servicio: text,
  aplica_a: { type: "array", items: string, minItems: 1 },
  tipologia: string,
  componente: text,
  item: text,
  criterio: text,
  base_normativa: text,
  fuente_verificacion: text,
  enlace_norma: nullable,
  automatizable: { enum: [...AUTO_LEVELS] },
  diferencial: { type: "boolean" },
  orden: { type: "integer", minimum: 1 },
  estado: { const: "Vigente" },
  actualizado_el: { type: "string", format: "date" },
  estado_revision: nullable,
  origen: nullable
};

export const CRITERION_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  title: "Criterio técnico",
  type: "object",
  required: Object.keys(properties),
  additionalProperties: false,
  properties
};
