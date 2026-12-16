import type { Criterion } from "./criteriaData";

export const isDif = (r: Criterion) => r.dif.toLowerCase().startsWith("s");

export const formatBusinessDate = (isoDate: string) =>
  new Date(`${isoDate}T12:00:00`).toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" });

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("es-PE", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
