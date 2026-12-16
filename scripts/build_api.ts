// Genera public/api/v1/{criterios,servicios}.json en cada build, para que
// cualquier consumidor que no ejecute JavaScript (buscadores, agentes,
// scripts, o un tercero como expedientecheck.com) lea los criterios del
// mismo origen, sin depender de las cuotas ni la redirección del endpoint
// de Apps Script. La página y el widget siguen leyendo en vivo tal como
// hoy — esto es un artefacto adicional, no reemplaza esa ruta, así que no
// afecta el tiempo de actualización que ya cumple el SDD (RNF-02).
// Correr con `bun` (no tsx/node): Bun implementa import.meta.env igual que
// Vite, que es lo que usan fetchRemoteCriteria/fetchRemoteServices.
import { mkdirSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { fetchRemoteCriteria } from "../src/data/remoteCriteria";
import { fetchRemoteServices } from "../src/data/remoteServices";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "..", "public", "api", "v1");

const servicesResult = await fetchRemoteServices();
const criteriaResult = await fetchRemoteCriteria(servicesResult.services);

// Un criterio de varias tipologías aparece en cada bucket: se exporta una vez, con todas en `servicios`.
const porId = new Map<string, object & { servicios: string[] }>();
for (const [key, lista] of Object.entries(criteriaResult.data)) {
  for (const c of lista) {
    if (!porId.has(c.id)) porId.set(c.id, { ...c, servicios: [] });
    porId.get(c.id)!.servicios.push(key);
  }
}
const criterios = [...porId.values()];

mkdirSync(OUT_DIR, { recursive: true });

writeFileSync(
  join(OUT_DIR, "criterios.json"),
  JSON.stringify(
    {
      version: "2.0.0",
      estado_dataset: "validado",
      fecha_corte: criteriaResult.updatedAt,
      fecha_generacion: new Date().toISOString(),
      fuente: criteriaResult.source,
      licencia: "CC-BY-4.0",
      total: criterios.length,
      criterios
    },
    null,
    2
  ),
  "utf8"
);

writeFileSync(
  join(OUT_DIR, "servicios.json"),
  JSON.stringify({ servicios: servicesResult.services, fuente: servicesResult.source }, null, 2),
  "utf8"
);

console.log(
  `api/v1 generado: ${criterios.length} criterios (fuente: ${criteriaResult.source}), ` +
    `${servicesResult.services.length} servicios (fuente: ${servicesResult.source}).`
);
