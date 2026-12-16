// Capa opcional WebMCP (Chrome 149+, origin trial — API en document.modelContext,
// no navigator.modelContext como decía el documento de propuesta; verificado
// contra https://developer.chrome.com/docs/ai/webmcp/imperative-api).
// Expone las herramientas de tools.ts sobre los criterios ya cargados.
// Si el navegador no soporta la API, esta función no hace nada — cero
// impacto en quien no la tenga. La API sigue en discusión y puede cambiar;
// por eso queda aislada en este único archivo.
//
// Para que esto se active de verdad en producción falta un paso que no es
// código: registrar el token de origin trial para el dominio publicado en
// https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241
// y pegarlo como <meta http-equiv="origin-trial" content="..."> en src/web (index.html de la raíz). Ver docs/MCP.md.
import type { Criterion, ServiceDefinition } from "../domain/criteria";
import type { ApiCriterion } from "../domain/api";
import { sectorOf } from "../domain/catalog";
import { TOOLS, runTool, type ToolData } from "./tools";

// Orígenes que pueden usar las herramientas cuando el sitio va dentro de un iframe (allow="tools").
const EXPOSED_TO = ["https://expedientecheck.com"];

interface ModelContext {
  registerTool: (tool: object, options?: { signal?: AbortSignal; exposedTo?: string[] }) => Promise<void> | void;
}

declare global {
  interface Document {
    modelContext?: ModelContext;
  }
}

/** Pasa los criterios ya cargados en pantalla al formato de la API. */
function toToolData(data: Record<string, Criterion[]>, services: ServiceDefinition[]): ToolData {
  const byId = new Map<string, ApiCriterion>();
  for (const svc of services) {
    for (const c of data[svc.key] ?? []) {
      const known = byId.get(c.id);
      if (known) known.aplica_a.push(svc.key);
      else
        byId.set(c.id, {
          codigo: c.id,
          sector: c.sector || sectorOf(svc),
          servicio: c.servicio || svc.key,
          aplica_a: [svc.key],
          tipologia: c.tipologia || "",
          componente: c.capa,
          item: c.item,
          criterio: c.que,
          base_normativa: c.norma,
          fuente_verificacion: c.fuente,
          enlace_norma: c.enlace_norma ?? null,
          automatizable: c.auto,
          diferencial: c.dif === "Sí",
          orden: Number(c.n),
          estado: c.estado || "Vigente",
          actualizado_el: c.actualizado_el || "",
          estado_revision: null,
          origen: null
        });
    }
  }
  return {
    criterios: [...byId.values()],
    servicios: services.map((s) => ({ codigo: s.key, etiqueta: s.label, sector: s.sector }))
  };
}

/** Registra las herramientas; devuelve una función para quitarlas. */
export function registerWebMcpTools(data: Record<string, Criterion[]>, services: ServiceDefinition[]): () => void {
  const mc = typeof document === "undefined" ? undefined : document.modelContext;
  if (!mc) return () => {};
  const controller = new AbortController();
  const toolData = toToolData(data, services);
  for (const tool of TOOLS) {
    mc.registerTool(
      {
        ...tool,
        annotations: { readOnlyHint: true },
        execute: (input: Record<string, unknown>) => JSON.stringify(runTool(tool.name, input, toolData))
      },
      { signal: controller.signal, exposedTo: EXPOSED_TO }
    );
  }
  return () => controller.abort();
}
