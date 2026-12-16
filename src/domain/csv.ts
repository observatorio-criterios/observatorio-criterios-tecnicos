import type { Criterion } from "./criteria";

// El apóstrofo evita que Excel ejecute como fórmula un texto que venga del Sheet.
const cell = (v: unknown) => {
  const s = String(v ?? "");
  return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
};

/** CSV con BOM para que Excel respete las tildes. */
export const csv = (headers: string[], rows: unknown[][]) =>
  "﻿" + [headers, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");

/** El CSV que descarga el widget. */
export const toCsv = (list: Criterion[]) =>
  csv(
    ["Código", "Tema", "Ítem de verificación", "Criterio", "Base normativa", "Fuente de verificación", "Tipo de revisión"],
    list.map((r) => [r.id, r.capa, r.item, r.que, r.norma, r.fuente, r.auto])
  );
