// Mesas técnicas del calendario.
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
