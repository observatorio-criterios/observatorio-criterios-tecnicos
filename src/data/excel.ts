import * as XLSX from "xlsx";
import type { Criterion, ServiceDefinition } from "../domain/criteria";
import {
  normStr,
  mapHeaderToField,
  matchServiceKeyFromSheetName,
  buildCriterionFromFields,
  type CriterionFieldKey
} from "./normalize";

/** Lee un libro con una hoja por servicio; devuelve solo las hojas reconocidas. */
export async function readCriteriaWorkbook(file: File) {
  const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const sheets: string[] = [];
  const data: Record<string, Criterion[]> = {};

  for (const sheetName of workbook.SheetNames) {
    const targetKey = matchServiceKeyFromSheetName(sheetName);
    if (!targetKey) continue;
    const raw = XLSX.utils.sheet_to_json<string[]>(workbook.Sheets[sheetName], { header: 1, defval: "" });
    const headerIdx = raw.findIndex((row) => row.some((cell) => normStr(cell) === "id" || normStr(cell) === "codigo"));
    if (headerIdx < 0) continue;
    const headers = raw[headerIdx].map((h) => mapHeaderToField(String(h)));
    const idColIdx = headers.indexOf("id");
    if (idColIdx < 0) continue;

    const rows = raw
      .slice(headerIdx + 1)
      .filter((r) => String(r[idColIdx] || "").trim().length > 0)
      .map((r) => {
        const obj: Partial<Record<CriterionFieldKey, string>> = {};
        headers.forEach((k, i) => {
          if (k && obj[k] === undefined) obj[k] = String(r[i] || "").trim();
        });
        return buildCriterionFromFields(obj);
      });

    if (rows.length > 0) {
      data[targetKey] = rows;
      sheets.push(sheetName);
    }
  }
  return { sheets, data };
}

export function downloadCriteriaWorkbook(services: ServiceDefinition[], criteriaData: Record<string, Criterion[]>) {
  const wb = XLSX.utils.book_new();
  services.forEach((svc) => {
    const rows = criteriaData[svc.key] || [];
    const exportData = rows.map((r) => ({
      ID: r.id,
      Sector: r.sector || "",
      Servicio: r.servicio || "",
      Tipología: r.tipologia || "",
      Capa: r.capa,
      "N°": r.n,
      "Ítem de verificación": r.item,
      "Qué debe contener / cómo verificar": r.que,
      "Norma exacta": r.norma,
      "Fuente de verificación": r.fuente,
      "Enlace a la norma": r.enlace_norma || "",
      Automatizable: r.auto,
      Diferencial: r.dif,
      Estado: r.estado || "",
      "Actualizado el": r.actualizado_el || ""
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    // Excel no admite / \ ? * [ ] : en el nombre de una hoja.
    XLSX.utils.book_append_sheet(wb, ws, svc.label.replace(/[\\/?*[\]:]/g, "-").slice(0, 31));
  });
  XLSX.writeFile(wb, "Observatorio_Criterios_Tecnicos_UP_MEF.xlsx");
}
