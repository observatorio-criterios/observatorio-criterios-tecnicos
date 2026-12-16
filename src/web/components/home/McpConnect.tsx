import { useState } from "react";
import { Bot, Check, Copy } from "lucide-react";
import { withBase } from "../../assetPath";
import { useCopy } from "../../hooks/useCopy";

const MCP_URL = "https://observatorio-criterios-mcp.observatorio-criterios-mcp-worker.workers.dev";

const json = (value: object) => JSON.stringify(value, null, 2);

const AGENTS = [
  {
    nombre: "Claude",
    paso: "En claude.ai: Configuración, Conectores, Agregar conector personalizado, y pega esta dirección.",
    codigo: MCP_URL
  },
  { nombre: "Claude Code", paso: "En la terminal:", codigo: `claude mcp add --transport http observatorio ${MCP_URL}` },
  {
    nombre: "ChatGPT",
    paso: "En chatgpt.com/plugins: botón +, Add custom MCP server, pega la dirección y elige No authentication. La opción depende de tu plan.",
    codigo: MCP_URL
  },
  { nombre: "Codex", paso: "En la terminal:", codigo: `codex mcp add observatorio --url ${MCP_URL}` },
  {
    nombre: "Gemini CLI",
    paso: "En la terminal:",
    codigo: `gemini mcp add -s user --transport http observatorio ${MCP_URL}`
  },
  { nombre: "Antigravity", paso: "En la terminal:", codigo: `agy mcp add observatorio ${MCP_URL}` },
  {
    nombre: "Cursor",
    paso: "En el archivo ~/.cursor/mcp.json:",
    codigo: json({ mcpServers: { observatorio: { url: MCP_URL } } })
  },
  {
    nombre: "VS Code",
    paso: "En el archivo .vscode/mcp.json:",
    codigo: json({ servers: { observatorio: { type: "http", url: MCP_URL } } })
  },
  {
    nombre: "Otro",
    paso: "Cualquier cliente MCP: servidor remoto HTTP (Streamable HTTP), sin autenticación, con esta dirección.",
    codigo: MCP_URL
  }
];

export default function McpConnect() {
  const { copiedId, copyToClipboard } = useCopy();
  const [agente, setAgente] = useState(AGENTS[0]);

  return (
    <div className="mt-12 pt-10 border-t border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-3 mb-2">
        <Bot className="text-slate-700 dark:text-slate-300" size={22} />
        <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Consultar con un asistente de IA (MCP)
        </h3>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-3xl">
        MCP es un estándar abierto: conecta el asistente que uses y pregúntale por los criterios. Solo puede leerlos y no
        pide usuario ni clave.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-sm text-slate-600 dark:text-slate-300">
        <div className="lg:col-span-4 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {AGENTS.map((a) => (
              <button
                key={a.nombre}
                onClick={() => setAgente(a)}
                aria-pressed={agente === a}
                className={`text-xs px-3 py-1.5 rounded-full border cursor-pointer font-medium ${
                  agente === a
                    ? "bg-slate-200 dark:bg-slate-700 border-slate-400 dark:border-slate-500 text-slate-900 dark:text-white"
                    : "border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"
                }`}
              >
                {a.nombre}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Luego pregunta, por ejemplo: «¿Cuántos criterios tiene una rehabilitación de vías vecinales y qué dice sobre el
            CIRA?». Pide que cite los códigos y compruébalos aquí: el texto oficial es el de esta página.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Si tu asistente no admite MCP, puede leer{" "}
            <a className="underline" href={withBase("api/v2/criterios.json")}>
              los criterios en JSON
            </a>
            .
          </p>
        </div>

        <div className="lg:col-span-8 space-y-3">
          <p>{agente.paso}</p>
          <div className="bg-[#121821] border border-slate-700 rounded overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-700 bg-[#1a2332]">
              <span className="text-[11px] font-mono text-slate-400">{agente.nombre}</span>
              <button
                onClick={() => copyToClipboard(agente.codigo, agente.nombre)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                {copiedId === agente.nombre ? <Check size={13} /> : <Copy size={13} />}
                {copiedId === agente.nombre ? "Copiado" : "Copiar"}
              </button>
            </div>
            <pre className="p-4 text-[12px] text-slate-200 whitespace-pre-wrap break-all">
              <code>{agente.codigo}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
