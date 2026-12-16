import { useMemo, useState } from "react";
import { useCopy } from "../../hooks/useCopy";
import McpConnect from "./McpConnect";
import { Copy, Check, Code2 } from "lucide-react";

export default function EmbedSection() {
  const { copiedId, copyToClipboard } = useCopy();
  // Sección "Insertar": genera los snippets listos para copiar
  const [embedMode, setEmbedMode] = useState<"iframe" | "script">("iframe");
  const [embedSector, setEmbedSector] = useState<string>("");
  const [embedStyle, setEmbedStyle] = useState<"default" | "heredado" | "personalizado">("default");
  const [embedColorPrimary, setEmbedColorPrimary] = useState("#1a2332");
  const [embedColorText, setEmbedColorText] = useState("#1f2933");
  const [embedColorBg, setEmbedColorBg] = useState("#ffffff");
  const [embedFont, setEmbedFont] = useState("");
  const [embedRadius, setEmbedRadius] = useState("4px");

  const siteUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const base = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
    return `${window.location.origin}${base}`;
  }, []);

  const embedSectorQuery = embedSector ? `&sector=${embedSector}` : "";
  const embedSectorAttr = embedSector ? ` data-sector="${embedSector}"` : "";

  const embedStyleAttrs =
    embedStyle === "heredado"
      ? ` data-style="heredado"`
      : embedStyle === "personalizado"
        ? ` data-style="personalizado" data-color-primary="${embedColorPrimary}" data-color-text="${embedColorText}" data-color-bg="${embedColorBg}"${
            embedFont ? ` data-font="${embedFont}"` : ""
          } data-radius="${embedRadius}"`
        : "";

  const iframeSnippet = `<iframe
  id="observatorio-criterios-iframe"
  src="${siteUrl}/?embed=1${embedSectorQuery}"
  title="Observatorio de Criterios Técnicos para Expedientes Técnicos Subnacionales"
  allow="tools"
  style="width:100%;border:0;display:block;min-height:480px;"
></iframe>
<script>
  window.addEventListener("message", function (event) {
    var data = event.data;
    if (!data || data.source !== "observatorio-criterios" || data.type !== "resize") return;
    var iframe = document.getElementById("observatorio-criterios-iframe");
    if (iframe && typeof data.height === "number") iframe.style.height = data.height + "px";
  });
</script>`;

  const scriptSnippet = `<script src="${siteUrl}/widget.js" defer></script>
<checklist-expedientes${embedSectorAttr}${embedStyleAttrs}></checklist-expedientes>`;

  const embedSnippet = embedMode === "iframe" ? iframeSnippet : scriptSnippet;

  return (
    <section
      id="insertar"
      className="scroll-mt-16 py-12 lg:py-16 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#141a23]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-3 mb-2">
          <Code2 className="text-slate-700 dark:text-slate-300" size={22} />
          <h2 className="font-display text-2xl sm:text-[28px] font-semibold text-slate-900 dark:text-slate-100">
            Insertar en tu sitio
          </h2>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 max-w-3xl">
          Para la persona responsable del sitio web de tu institución: copia uno de estos dos bloques de código y pégalo
          donde quieras que aparezca el checklist. No hace falta programar nada más.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-5">
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Modo de inserción
              </span>
              <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded overflow-hidden w-fit">
                <button
                  onClick={() => setEmbedMode("iframe")}
                  className={`px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    embedMode === "iframe"
                      ? "bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  iframe
                </button>
                <button
                  onClick={() => setEmbedMode("script")}
                  className={`px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    embedMode === "script"
                      ? "bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  script
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                {embedMode === "iframe"
                  ? "La opción más simple: funciona en cualquier sitio, incluso si quien lo administra no es programador."
                  : "Se ve más integrado con el diseño del sitio anfitrión, pero requiere poder pegar una etiqueta <script>."}
              </p>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Filtrar a un solo sector (opcional)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {["", "MINSA", "MINEDU", "MVCS", "MTC"].map((s) => (
                  <button
                    key={s || "todos"}
                    onClick={() => setEmbedSector(s)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer font-medium ${
                      embedSector === s
                        ? "bg-slate-200 dark:bg-slate-700 border-slate-400 dark:border-slate-500 text-slate-900 dark:text-white"
                        : "bg-transparent border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {s || "Todos"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Estilo
              </span>
              {embedMode === "iframe" ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed italic">
                  El modo iframe no puede adaptar colores del sitio anfitrión — es una página aparte, con su propio
                  origen, y solo responde al tema claro/oscuro del sistema. Para adaptar colores, elige el modo script.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {(["default", "heredado", "personalizado"] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => setEmbedStyle(s)}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer font-medium ${
                          embedStyle === s
                            ? "bg-slate-200 dark:bg-slate-700 border-slate-400 dark:border-slate-500 text-slate-900 dark:text-white"
                            : "bg-transparent border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {s === "default" ? "Por defecto" : s === "heredado" ? "Heredado" : "Personalizado"}
                      </button>
                    ))}
                  </div>

                  {embedStyle === "heredado" && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Toma la tipografía y el color de texto/fondo del sitio anfitrión automáticamente. Si el contraste
                      no es legible, vuelve solo al estilo por defecto — no hace falta configurar nada más.
                    </p>
                  )}

                  {embedStyle === "personalizado" && (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-3 gap-2">
                        <label className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-col gap-1">
                          Principal
                          <input
                            type="color"
                            value={embedColorPrimary}
                            onChange={(e) => setEmbedColorPrimary(e.target.value)}
                            className="h-8 w-full rounded border border-slate-300 dark:border-slate-600 cursor-pointer bg-transparent"
                          />
                        </label>
                        <label className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-col gap-1">
                          Texto
                          <input
                            type="color"
                            value={embedColorText}
                            onChange={(e) => setEmbedColorText(e.target.value)}
                            className="h-8 w-full rounded border border-slate-300 dark:border-slate-600 cursor-pointer bg-transparent"
                          />
                        </label>
                        <label className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-col gap-1">
                          Fondo
                          <input
                            type="color"
                            value={embedColorBg}
                            onChange={(e) => setEmbedColorBg(e.target.value)}
                            className="h-8 w-full rounded border border-slate-300 dark:border-slate-600 cursor-pointer bg-transparent"
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        value={embedFont}
                        onChange={(e) => setEmbedFont(e.target.value)}
                        placeholder="Tipografía CSS (opcional), ej. Georgia, serif"
                        className="w-full text-xs px-2.5 py-1.5 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400"
                      />
                      <input
                        type="text"
                        value={embedRadius}
                        onChange={(e) => setEmbedRadius(e.target.value)}
                        placeholder="Radio de bordes, ej. 4px"
                        className="w-full text-xs px-2.5 py-1.5 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400"
                      />
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        El par texto/fondo también pasa por el chequeo de contraste — si no es legible, el widget ignora
                        estos colores y usa el estilo por defecto.
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="relative bg-[#121821] border border-slate-700 rounded shadow-xs overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-700 bg-[#1a2332]">
                <span className="text-[11px] font-mono text-slate-400">
                  {embedMode === "iframe" ? "iframe-embed.html" : "widget-embed.html"}
                </span>
                <button
                  onClick={() => copyToClipboard(embedSnippet, "embed-snippet")}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  {copiedId === "embed-snippet" ? (
                    <>
                      <Check size={13} /> Copiado
                    </>
                  ) : (
                    <>
                      <Copy size={13} /> Copiar código
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 text-[12px] leading-relaxed text-slate-200 overflow-x-auto custom-scroll">
                <code>{embedSnippet}</code>
              </pre>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
              {embedMode === "iframe"
                ? "Pega el bloque completo (el iframe y el script de abajo) donde quieras que se vea el checklist. El script hace que el recuadro ajuste su alto solo, sin dejar espacio en blanco ni barras de scroll internas."
                : "Pega la línea del <script> una sola vez en tu sitio (por ejemplo, antes de cerrar </body>), y la etiqueta <checklist-expedientes> donde quieras que aparezca — puedes repetirla varias veces en distintas páginas."}
            </p>
          </div>
        </div>
        <McpConnect />
      </div>
    </section>
  );
}
