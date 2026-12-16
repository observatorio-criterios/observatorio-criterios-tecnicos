// Genera la API estática en public/api/. Si una fila del Sheet está incompleta, o el Sheet no
// responde, termina con error y GitHub Pages conserva la versión anterior.
// Correr con `bun` (implementa import.meta.env igual que Vite).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "fs";
import { join } from "path";
import { API_VERSION, CRITERION_SCHEMA, toApiCriterion, type ApiCriterion, type SheetRow } from "../../src/domain/api";
import { SERVICES } from "../../src/domain/catalog";
import { csv } from "../../src/domain/csv";
import { validateRows } from "../../src/domain/validation";
import { toRows } from "../../src/data/remoteCriteria";
import { fetchRemoteServices } from "../../src/data/remoteServices";
import seed from "../../src/data/criteria.json";

const PUBLIC = join(import.meta.dirname, "..", "..", "public");
const OUT = join(PUBLIC, "api");
const URL_SHEET = process.env.VITE_CRITERIOS_CSV_URL?.trim();
const isAppsScript = !!URL_SHEET?.includes("script.google.com/macros/");

const toObjects = (rows: string[][]): SheetRow[] => {
  const headers = (rows[0] ?? []).map((h) => h.trim().toLowerCase());
  return rows.slice(1).map((r) => Object.fromEntries(headers.map((h, i) => [h, String(r[i] ?? "").trim()])));
};

async function readSheet(tab?: string): Promise<SheetRow[]> {
  const url = tab ? `${URL_SHEET}${URL_SHEET!.includes("?") ? "&" : "?"}sheet=${tab}` : URL_SHEET!;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`El Sheet respondió HTTP ${res.status}`);
  return toObjects(toRows(await res.text()));
}

// Sin URL (desarrollo local) se usa la copia de la matriz incluida en el repositorio.
const rows: SheetRow[] = URL_SHEET
  ? await readSheet()
  : seed.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, String(v)])));

let services = SERVICES;
if (isAppsScript) {
  const live = await fetchRemoteServices();
  if (live.source !== "remote") throw new Error("No se pudo leer la pestaña catalogos del Sheet");
  services = live.services;
}

const errors = validateRows(rows, services);
if (errors.length) {
  console.error(`No se publica: ${errors.length} problema(s) en el Sheet.\n- ${errors.join("\n- ")}`);
  process.exit(1);
}

const revision = JSON.parse(readFileSync(join(PUBLIC, "revision.json"), "utf8"));
const sectorOrder = services.map((s) => s.key);
const criterios = rows
  .filter((r) => r.estado === "Vigente")
  .map((r) => toApiCriterion(r, services, revision))
  .sort((a, b) => sectorOrder.indexOf(a.aplica_a[0]) - sectorOrder.indexOf(b.aplica_a[0]) || a.orden - b.orden);

// `config` y `retirados` requieren el Code.gs nuevo; el anterior ignora el parámetro y devuelve criterios.
const config = isAppsScript ? await readSheet("config") : [];
const retired = isAppsScript ? await readSheet("retirados") : rows;
const meta = {
  version: API_VERSION,
  version_datos: config.find((r) => r.clave === "version")?.valor || null,
  estado_dataset: "validado",
  fecha_corte: criterios.map((c) => c.actualizado_el).sort().at(-1) ?? null,
  fecha_generacion: new Date().toISOString(),
  licencia: "CC-BY-4.0"
};

rmSync(OUT, { recursive: true, force: true });
const write = (path: string, content: unknown) => {
  const file = join(OUT, path);
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, typeof content === "string" ? content : JSON.stringify(content, null, 2) + "\n");
};
const list = (items: ApiCriterion[]) => ({ ...meta, total: items.length, criterios: items });
const catalog = { servicios: services.map((s) => ({ codigo: s.key, etiqueta: s.label, sector: s.sector })) };

write("v2/criterios.json", list(criterios));
write("v2/servicios.json", catalog);
for (const s of services) write(`v2/criterios/${s.key}.json`, list(criterios.filter((c) => c.aplica_a.includes(s.key))));
write("v2/retirados.json", {
  ...meta,
  retirados: retired.filter((r) => r.estado === "Retirado").map((r) => ({ codigo: r.codigo, retirado_el: r.actualizado_el }))
});
write("v2/schema.json", CRITERION_SCHEMA);
const columns = Object.keys(CRITERION_SCHEMA.properties) as (keyof ApiCriterion)[];
write(
  "v2/criterios.csv",
  csv(columns, criterios.map((c) => columns.map((k) => (Array.isArray(c[k]) ? (c[k] as string[]).join(" ") : c[k]))))
);

// v1: se mantiene con sus nombres de campo para no romper a quien ya la lea.
write("v1/criterios.json", {
  ...meta,
  version: "1.1.0",
  total: criterios.length,
  criterios: criterios.map((c) => ({
    id: c.codigo,
    capa: c.componente,
    n: String(c.orden),
    item: c.item,
    que: c.criterio,
    norma: c.base_normativa,
    fuente: c.fuente_verificacion,
    auto: c.automatizable,
    dif: c.diferencial ? "Sí" : "No",
    enlace_norma: c.enlace_norma ?? undefined,
    sector: c.sector,
    servicio: c.servicio,
    tipologia: c.tipologia,
    estado: c.estado,
    actualizado_el: c.actualizado_el,
    servicios: c.aplica_a
  }))
});
write("v1/servicios.json", { servicios: services });

console.log(`API generada: ${criterios.length} criterios, ${services.length} servicios.`);
