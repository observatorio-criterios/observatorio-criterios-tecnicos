// Las 4 herramientas de solo lectura que usan WebMCP (navegador) y el servidor MCP (mcp-worker).
import type { ApiCriterion } from "../domain/api";

export interface ToolData {
  criterios: ApiCriterion[];
  servicios: { codigo: string; etiqueta: string; sector: string }[];
}

const servicio = { type: "string", description: "Código del tipo de proyecto, p. ej. eess-c (ver listar_servicios)" };

export const TOOLS = [
  {
    name: "listar_servicios",
    description: "Lista los tipos de proyecto del Observatorio de Criterios Técnicos, con su código y sector.",
    inputSchema: { type: "object", properties: {} }
  },
  {
    name: "buscar_criterios",
    description: "Busca criterios técnicos por texto (hasta 20), con filtros opcionales.",
    inputSchema: {
      type: "object",
      properties: {
        texto: { type: "string" },
        servicio,
        sector: { type: "string", description: "MINSA, MINEDU, MVCS o MTC" },
        automatizable: { type: "string", enum: ["Automática", "Parcial", "Solo existencia"] }
      },
      required: ["texto"]
    }
  },
  {
    name: "obtener_checklist",
    description: "Todos los criterios que se revisan en un tipo de proyecto, en orden.",
    inputSchema: { type: "object", properties: { servicio }, required: ["servicio"] }
  },
  {
    name: "obtener_criterio",
    description: "Un criterio por su código, p. ej. MINSA-S1-01.",
    inputSchema: { type: "object", properties: { codigo: { type: "string" } }, required: ["codigo"] }
  }
];

// Sin tildes ni mayúsculas: "arqueologico" encuentra "arqueológico".
const fold = (v: unknown) =>
  String(v ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

export function runTool(name: string, args: Record<string, unknown>, { criterios, servicios }: ToolData): unknown {
  if (name === "listar_servicios") return servicios;
  if (name === "obtener_checklist")
    return criterios.filter((c) => c.aplica_a.includes(String(args.servicio))).sort((a, b) => a.orden - b.orden);
  if (name === "obtener_criterio")
    return criterios.find((c) => c.codigo === args.codigo) ?? { error: `No existe el criterio ${args.codigo}` };
  if (name === "buscar_criterios") {
    const palabras = fold(args.texto).split(/\s+/);
    return criterios
      .filter((c) => !args.servicio || c.aplica_a.includes(String(args.servicio)))
      .filter((c) => !args.sector || fold(c.sector) === fold(args.sector))
      .filter((c) => !args.automatizable || c.automatizable === args.automatizable)
      .filter((c) => {
        const todo = fold(`${c.item} ${c.criterio} ${c.base_normativa} ${c.fuente_verificacion}`);
        return palabras.every((p) => todo.includes(p));
      })
      .slice(0, 20);
  }
  throw new Error(`Herramienta desconocida: ${name}`);
}
