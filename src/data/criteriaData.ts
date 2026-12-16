export const AUTO_LEVELS = ["Automática", "Parcial", "Solo existencia"] as const;
export type AutoLevel = (typeof AUTO_LEVELS)[number];

export interface Criterion {
  id: string;
  capa: string;
  n: number | string;
  item: string;
  que: string;
  norma: string;
  fuente: string;
  auto: AutoLevel | "";
  dif: "Sí" | "No";
  enlace_norma?: string;
  sector?: string;
  servicio?: string;
  tipologia?: string;
  estado?: string;
  actualizado_el?: string;
}

export interface ServiceDefinition {
  key: string;
  label: string;
  sector: string;
  par?: string;
  description?: string;
}

export const SERVICES: ServiceDefinition[] = [
  { key: "eess-c", label: "Construcción de EESS I-3/I-4", sector: "MINSA / PRONIS", par: "eess-m", description: "Establecimientos de Salud nuevos categorías I-3 y I-4 con internamiento y atención especializada." },
  { key: "eess-m", label: "Mejoramiento de EESS I-3/I-4", sector: "MINSA / PRONIS", par: "eess-c", description: "Intervención sobre infraestructura existente, contingencia y evaluación estructural." },
  { key: "ie-m",   label: "Mejoramiento de IE EBR", sector: "MINEDU", description: "Infraestructura educativa de Educación Básica Regular (inicial, primaria y secundaria)." },
  { key: "san-c",  label: "Creación de saneamiento rural", sector: "MVCS", par: "san-a", description: "Sistemas integrales de agua potable y saneamiento rural por primera vez." },
  { key: "san-a",  label: "Ampliación de saneamiento rural", sector: "MVCS", par: "san-c", description: "Ampliación de cobertura y compatibilización con sistemas existentes." },
  { key: "via-m",  label: "Mejoramiento de vías vecinales", sector: "MTC", par: "via-r", description: "Elevación del estándar técnico vial, pavimentación y ampliación geométrica." },
  { key: "via-r",  label: "Rehabilitación de vías vecinales", sector: "MTC", par: "via-m", description: "Recuperación de condiciones y estándar original sin cambio de clasificación." }
];

export interface MesaItem {
  id: string;
  sector: string;
  detalle: string;
  fecha: string | null;
  ok: boolean;
  lugar?: string;
  horario?: string;
}

export const MESAS_DATA: MesaItem[] = [
  {
    id: "mesa-salud",
    sector: "Mesa Salud",
    detalle: "Construcción y mejoramiento de EESS I-3/I-4. Contrastación con equipos de MINSA, PRONIS, Gobiernos Regionales y evaluadores técnicos.",
    fecha: "2026-10-22",
    ok: true,
    lugar: "Instalaciones de la Universidad del Pacífico, Lima",
    horario: "8:00 a 11:30 a.m."
  },
  {
    id: "mesa-educacion",
    sector: "Mesa Educación",
    detalle: "Mejoramiento de IE EBR (inicial, primaria y secundaria). Criterios arquitectónicos, estructurales y pedagógicos.",
    fecha: "2026-10-29",
    ok: true,
    lugar: "Instalaciones de la Universidad del Pacífico, Lima",
    horario: "8:00 a 11:30 a.m."
  },
  {
    id: "mesa-vivienda",
    sector: "Mesa Vivienda y Saneamiento",
    detalle: "Creación y ampliación de saneamiento rural. Opciones tecnológicas, fuentes de agua, sostenibilidad y JASS.",
    fecha: "2026-12-03",
    ok: true
  },
  {
    id: "mesa-transportes",
    sector: "Mesa Transportes",
    detalle: "Mejoramiento y rehabilitación de vías vecinales. Estudios de tráfico, suelos, geotecnia, obras de arte y mantenimiento.",
    fecha: "2026-11-17",
    ok: true
  }
];

export const SECTOR_NAMES: Record<string, string> = {
  MINSA: "Salud",
  MINEDU: "Educación",
  MVCS: "Saneamiento rural",
  MTC: "Transportes"
};
export const sectorOf = (s: { sector: string }) => s.sector.split("/")[0].trim();

// Definiciones tomadas de la hoja "Indicaciones" de las matrices.
export const AUTO_HELP = {
  Automática: "una herramienta informática puede comprobarlo sola.",
  Parcial: "la herramienta extrae y compara los datos; el evaluador confirma.",
  "Solo existencia": "la herramienta solo confirma que el documento está; el especialista evalúa su contenido."
};

export interface ContrastSource {
  tema: string;
  fuente: string;
  permite: string;
  acceso: string;
  criterios: string[];
}

// Alcance y revisión según las matrices (hoja "Resumen" y encabezado de cada sector).
export const SECTOR_INFO: Record<string, { alcance: string; revision: string }> = {
  MINSA: {
    alcance: "Construcción y mejoramiento de EESS I-3 e I-4.",
    revision: "OPMI Salud: matriz devuelta (17/11/2026) y reunión (18/11/2026)"
  },
  MINEDU: {
    alcance: "Mejoramiento de instituciones educativas de EBR.",
    revision: "Reunión con PRONIED (17/11/2026)"
  },
  MVCS: {
    alcance: "Creación y ampliación de servicios de agua potable y saneamiento en el ámbito rural (centros poblados de hasta 2 000 habitantes).",
    revision: "OPMI MVCS: matriz comentada y reunión (15/12/2026)"
  },
  MTC: {
    alcance: "Mejoramiento y rehabilitación de vías vecinales (red vial vecinal, a cargo de los gobiernos locales).",
    revision:
      "Taller con dos mesas (17/11/2026), contraste normativo y reunión con la Gerencia de Monitoreo y Seguimiento de Provías Descentralizado (11/12/2026)"
  }
};

/** Estado y origen de cada criterio según su matriz, por código. */
export type Revision = Record<string, { estado: string; origen: string }>;
