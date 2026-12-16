import { Bot, Check, Copy } from "lucide-react";
import { useCopy } from "../../hooks/useCopy";

const MCP_URL = "https://observatorio-criterios-mcp.observatorio-criterios-mcp-worker.workers.dev";

const SNIPPETS = [
  { id: "mcp-url", titulo: "Dirección del servidor", texto: MCP_URL },
  { id: "mcp-cli", titulo: "Claude Code", texto: `claude mcp add --transport http observatorio ${MCP_URL}` }
];

export default function McpConnect() {
  const { copiedId, copyToClipboard } = useCopy();

  return (
    <div className="mt-12 pt-10 border-t border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-3 mb-2">
        <Bot className="text-slate-700 dark:text-slate-300" size={22} />
        <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Consultar con un asistente de IA (MCP)
        </h3>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-3xl">
        Conecta tu asistente y pregúntale por los criterios. Solo puede leerlos y no pide usuario ni clave.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-sm text-slate-600 dark:text-slate-300">
        <div className="lg:col-span-4 space-y-4">
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              En claude.ai: Configuración, <strong>Conectores</strong>, Agregar conector personalizado.
            </li>
            <li>Pega la dirección del servidor.</li>
            <li>En un chat nuevo, activa el conector y pregunta.</li>
          </ol>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Por ejemplo: «¿Cuántos criterios tiene una rehabilitación de vías vecinales y qué dice sobre el CIRA?». Pide
            que cite los códigos y compruébalos aquí: el texto oficial es el de esta página.
          </p>
        </div>

        <div className="lg:col-span-8 space-y-3">
          {SNIPPETS.map((s) => (
            <div key={s.id} className="bg-[#121821] border border-slate-700 rounded overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-700 bg-[#1a2332]">
                <span className="text-[11px] font-mono text-slate-400">{s.titulo}</span>
                <button
                  onClick={() => copyToClipboard(s.texto, s.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  {copiedId === s.id ? <Check size={13} /> : <Copy size={13} />}
                  {copiedId === s.id ? "Copiado" : "Copiar"}
                </button>
              </div>
              <pre className="p-4 text-[12px] text-slate-200 whitespace-pre-wrap break-all">
                <code>{s.texto}</code>
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
