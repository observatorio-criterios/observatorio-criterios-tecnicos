// Modelo del criterio y sus valores permitidos.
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

/** Estado y origen de cada criterio según su matriz, por código. */
export type Revision = Record<string, { estado: string; origen: string }>;
