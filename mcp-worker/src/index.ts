// Servidor MCP remoto (Cloudflare Worker): las herramientas de src/agents/tools.ts por HTTP,
// para asistentes de IA y sistemas como expedientecheck.com. Solo lee la API pública (/api/v2):
// no toca el Sheet, no guarda credenciales y no escribe nada. Configuración en docs/MCP.md.
import { TOOLS, runTool, type ToolData } from "../../src/agents/tools";

export interface Env {
  API_BASE: string;
}

const PROTOCOL_VERSION = "2025-06-18";

async function loadJson<T>(base: string, path: string): Promise<T> {
  const res = await fetch(`${base}/${path}`, { cf: { cacheTtl: 300, cacheEverything: true } });
  if (!res.ok) throw new Error(`No se pudo leer ${path} (${res.status})`);
  return res.json();
}

async function loadData(base: string): Promise<ToolData> {
  const [{ criterios }, { servicios }] = await Promise.all([
    loadJson<Pick<ToolData, "criterios">>(base, "criterios.json"),
    loadJson<Pick<ToolData, "servicios">>(base, "servicios.json")
  ]);
  return { criterios, servicios };
}

function jsonRpcResult(id: unknown, result: unknown): Response {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id, result }), {
    headers: { "content-type": "application/json" }
  });
}

function jsonRpcError(id: unknown, code: number, message: string): Response {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id, error: { code, message } }), {
    headers: { "content-type": "application/json" }
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // Un cliente MCP que pide un canal de eventos debe recibir 405: este servidor solo responde POST.
    if (request.method === "GET" && !request.headers.get("accept")?.includes("text/event-stream")) {
      return new Response(
        "Servidor MCP del Observatorio de Criterios Técnicos (solo lectura). Usar POST con JSON-RPC 2.0.",
        { status: 200 }
      );
    }
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

    let body: { id?: unknown; method?: string; params?: Record<string, unknown> };
    try {
      body = await request.json();
    } catch {
      return jsonRpcError(null, -32700, "Parse error");
    }

    const { id, method, params } = body;

    // Notificación (sin id, ej. notifications/initialized): sin cuerpo de respuesta.
    if (id === undefined) return new Response(null, { status: 202 });

    try {
      if (method === "initialize") {
        return jsonRpcResult(id, {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: "observatorio-criterios-tecnicos", version: "2.0.0" },
          instructions:
            "Herramientas de solo lectura sobre la matriz de criterios técnicos para expedientes técnicos subnacionales. Matriz validada de 114 criterios (Salud, Educación, Saneamiento y Transportes)."
        });
      }
      if (method === "ping") return jsonRpcResult(id, {});
      if (method === "tools/list") return jsonRpcResult(id, { tools: TOOLS });

      if (method === "tools/call") {
        const name = String(params?.name || "");
        const tool = TOOLS.find((t) => t.name === name);
        if (!tool) return jsonRpcError(id, -32602, `Herramienta desconocida: ${name}`);
        const args = (params?.arguments as Record<string, unknown>) || {};
        const result = runTool(name, args, await loadData(env.API_BASE));
        return jsonRpcResult(id, { content: [{ type: "text", text: JSON.stringify(result) }] });
      }

      return jsonRpcError(id, -32601, `Método no soportado: ${method}`);
    } catch (err) {
      return jsonRpcError(id, -32000, err instanceof Error ? err.message : "Error interno");
    }
  }
};
