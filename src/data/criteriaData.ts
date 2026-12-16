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
    fecha: null,
    ok: false,
    lugar: "Instalaciones de la Universidad del Pacífico, Lima",
    horario: "Por definir"
  },
  {
    id: "mesa-transportes",
    sector: "Mesa Transportes",
    detalle: "Mejoramiento y rehabilitación de vías vecinales. Estudios de tráfico, suelos, geotecnia, obras de arte y mantenimiento.",
    fecha: null,
    ok: false,
    lugar: "Instalaciones de la Universidad del Pacífico, Lima",
    horario: "Por definir"
  }
];
