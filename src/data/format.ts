import type { Criterion } from "./criteriaData";

export const isDif = (r: Criterion) => r.dif.toLowerCase().startsWith("s");

export const formatBusinessDate = (isoDate: string) =>
  new Date(`${isoDate}T12:00:00`).toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" });

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("es-PE", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

/** Las fichas separan varias normas o fuentes con ";" (sin cortar dentro de paréntesis). */
export const splitItems = (text: string) =>
  text
    .split(/;(?![^()]*\))/)
    .map((t) => t.trim())
    .filter(Boolean);

/** Normas citadas (Ley, DS, RM, RD, DL, Directiva N°…), para resaltarlas. Con split(), van en las posiciones impares. */
export const NORM_PATTERN = /\b((?:Ley|DS|RM|RD|DL|Directiva|NTS|Norma)(?: General)?(?: N[°.º]+)? ?\d[\w./-]*)/g;
