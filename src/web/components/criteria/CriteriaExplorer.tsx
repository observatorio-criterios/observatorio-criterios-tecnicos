import React, { useCallback, useMemo, useRef, useState } from "react";
import CriteriaTable from "./CriteriaTable";
import CriteriaCards from "./CriteriaCards";
import CriterionModal from "./CriterionModal";
import { AUTO_STYLE, AUTO_HELP } from "./AutoBadge";
import SectorTabs from "./SectorTabs";
import { useExtra } from "../../hooks/useExtra";
import { SERVICES } from "../../../domain/catalog";
import { AUTO_LEVELS, type Criterion, type ServiceDefinition, type ContrastSource, type Revision } from "../../../domain/criteria";
import { isDif, formatDateTime } from "../../../domain/format";
import type { DataSource } from "../../../data/remoteCriteria";
import type { ServicesSource } from "../../../data/remoteServices";
import {
  Search,
  Filter,
  Layers,
  Table as TableIcon,
  LayoutGrid,
  Upload,
  Download,
  RotateCcw,
  X,
  Info,
  AlertCircle
} from "lucide-react";

export default function CriteriaExplorer({
  services,
  visibleServices,
  activeSvc,
  setActiveSvc,
  criteriaData,
  setCriteriaData,
  dataSource,
  dataFetchedAt,
  servicesSource,
  reload
}: {
  services: ServiceDefinition[];
  visibleServices: ServiceDefinition[];
  activeSvc: string;
  setActiveSvc: (key: string) => void;
  criteriaData: Record<string, Criterion[]>;
  setCriteriaData: (data: Record<string, Criterion[]>) => void;
  dataSource: DataSource | "loading";
  dataFetchedAt: string | null;
  servicesSource: ServicesSource | "loading";
  reload: (onDone?: (source: DataSource) => void) => void;
}) {
  // Criteria explorer state
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedAuto, setSelectedAuto] = useState<Set<string>>(new Set(AUTO_LEVELS));
  const [diffOnly, setDiffOnly] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [uploadNote, setUploadNote] = useState<string | null>(null);
  const [selectedCriterion, setSelectedCriterion] = useState<Criterion | null>(null);
  const contrast = useExtra<ContrastSource[]>("contraste.json", []);
  const revision = useExtra<Revision>("revision.json", {});
  const closeModal = useCallback(() => setSelectedCriterion(null), []);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentService = useMemo<ServiceDefinition>(() => {
    return services.find((s) => s.key === activeSvc) || services[0] || SERVICES[0];
  }, [services, activeSvc]);

  const pairedService = useMemo<ServiceDefinition | undefined>(() => {
    if (!currentService.par) return undefined;
    return services.find((s) => s.key === currentService.par);
  }, [services, currentService]);

  // Filtered criteria
  const currentCriteriaList = useMemo(() => {
    return criteriaData[activeSvc] || [];
  }, [criteriaData, activeSvc]);

  const filteredCriteria = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return currentCriteriaList.filter((r) => {
      if (r.auto && !selectedAuto.has(r.auto)) return false;
      if (diffOnly && !isDif(r)) return false;
      if (q) {
        const textBlob = [r.id, r.capa, r.item, r.que, r.norma, r.fuente].join(" ").toLowerCase();
        const keywords = q.split(/\s+/).filter(Boolean);
        const matchesAll = keywords.every((k) => textBlob.includes(k));
        if (!matchesAll) return false;
      }
      return true;
    });
  }, [currentCriteriaList, selectedAuto, diffOnly, searchQuery]);

  const sectorContrast = useMemo(() => {
    const ids = new Set(
      services
        .filter((s) => s.sector === currentService.sector)
        .flatMap((s) => (criteriaData[s.key] || []).map((c) => c.id))
    );
    return contrast.filter((c) => c.criterios.some((id) => ids.has(id)));
  }, [contrast, services, currentService, criteriaData]);

  const differentialCount = useMemo(() => {
    return filteredCriteria.filter(isDif).length;
  }, [filteredCriteria]);

  const toggleAuto = (level: string) => {
    setSelectedAuto((prev) => {
      const next = new Set(prev);
      if (next.has(level)) {
        next.delete(level);
      } else {
        next.add(level);
      }
      if (next.size === 0) {
        return new Set(AUTO_LEVELS);
      }
      return next;
    });
  };

  // Excel local: solo cambia lo que se ve en esta sesión, no toca el Sheet.
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const { readCriteriaWorkbook } = await import("../../../data/excel");
      const { sheets, data } = await readCriteriaWorkbook(file);
      if (sheets.length === 0) {
        setUploadNote(
          "No se reconoció ninguna hoja compatible. Asegúrate de que las pestañas contengan nombres como 'Construcción EESS', 'Educación', 'Saneamiento', etc. y una columna con encabezado 'ID'."
        );
        return;
      }
      setCriteriaData({ ...criteriaData, ...data });
      setUploadNote(
        `Se cargaron con éxito ${sheets.length} hoja(s): ${sheets.join(", ")}. Los datos están vigentes en tu sesión local.`
      );
    } catch {
      setUploadNote(
        "Error al procesar el archivo. Por favor verifica que sea un archivo Excel (.xlsx, .xls) válido con una hoja por servicio."
      );
    }
  };

  const handleDownloadExcel = async () => {
    try {
      const { downloadCriteriaWorkbook } = await import("../../../data/excel");
      downloadCriteriaWorkbook(services, criteriaData);
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetData = () => {
    setUploadNote("Actualizando criterios desde la fuente en vivo…");
    reload((source) => {
      const message =
        source === "remote"
          ? "Se recargaron los criterios desde la fuente en vivo (Google Sheets)."
          : source === "cache"
            ? "No se pudo contactar la fuente en vivo; se restableció la última copia guardada en caché."
            : "No se pudo leer la fuente en vivo; se muestra la copia de la matriz incluida en el sitio.";
      setUploadNote(message);
      setTimeout(() => setUploadNote(null), 4000);
    });
  };

  return (
    <>
      <section
        id="criterios"
        className="scroll-mt-16 bg-slate-50/50 dark:bg-[#141a23] py-8 lg:py-12 border-t border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 mb-6">
            <Layers className="text-slate-700 dark:text-slate-300" size={24} />
            <div>
              <h2 className="font-display text-2xl sm:text-[28px] font-semibold text-slate-900 dark:text-slate-100">
                Explorador de Criterios Técnicos
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Sistematización de ítems de verificación por sector y tipología de inversión
              </p>
            </div>
          </div>

          <SectorTabs
            services={visibleServices}
            activeSvc={activeSvc}
            setActiveSvc={setActiveSvc}
            criteriaData={criteriaData}
          />

          {sectorContrast.length > 0 && (
            <details className="mb-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded">
              <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                Fuentes de contraste externo de este sector ({sectorContrast.length})
              </summary>
              <div className="px-4 pb-4 text-xs text-slate-600 dark:text-slate-400">
                <p className="mb-3">
                  La herramienta compara con estas fuentes y, si encuentra una diferencia, alerta al especialista; la
                  alerta no es por sí misma una observación del expediente.
                </p>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {sectorContrast.map((c) => (
                    <li key={c.fuente} className="border border-slate-200 dark:border-slate-700 rounded p-3">
                      <strong className="block text-sm text-slate-900 dark:text-slate-100">{c.fuente}</strong>
                      {c.permite}
                      <span className="block mt-1 text-slate-500">
                        {c.tema} · {c.acceso}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          )}

          {/* Academic note for active service */}
          <div className="bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 rounded p-3 text-xs sm:text-sm text-blue-900 dark:text-blue-200 flex items-start gap-2.5 mb-5">
            <Info size={17} className="shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div>
              <strong>{currentService.label}:</strong> criterios sistematizados desde la normativa vigente y la
              experiencia de especialistas, contrastados en mesa técnica, sin atribución a personas ni entidades.
              {pairedService && (
                <span className="ml-1 text-amber-800 dark:text-amber-300 font-medium">
                  Los marcados en ámbar no se piden en "{pairedService.label}".
                </span>
              )}
            </div>
          </div>

          {/* Controls Bar */}
          <div className="bg-white dark:bg-slate-800 p-4 border border-slate-200 dark:border-slate-700 rounded shadow-xs space-y-3 mb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Search Input */}
              <div className="flex-1 min-w-[260px] relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por criterio, norma o palabra clave..."
                  aria-label="Buscar criterios técnicos"
                  className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Automatizable Chips */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs text-slate-500 dark:text-slate-400 mr-1 flex items-center gap-1">
                  <Filter size={13} />
                  Tipo de revisión:
                </span>
                {AUTO_LEVELS.map((level) => (
                  <button
                    key={level}
                    onClick={() => toggleAuto(level)}
                    aria-pressed={selectedAuto.has(level)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer font-medium ${
                      selectedAuto.has(level)
                        ? AUTO_STYLE[level]
                        : "bg-transparent border-slate-200 dark:border-slate-700 text-slate-400 opacity-60"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>

              {/* Only differentials Switch */}
              {pairedService && (
                <label className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={diffOnly}
                    onChange={(e) => setDiffOnly(e.target.checked)}
                    className="w-4 h-4 accent-amber-600 rounded"
                  />
                  <span>Solo los exclusivos de este tipo de proyecto</span>
                </label>
              )}

              {/* View Mode Switch */}
              <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded overflow-hidden">
                <button
                  onClick={() => setViewMode("table")}
                  className={`px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                    viewMode === "table"
                      ? "bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <TableIcon size={14} />
                  Tabla
                </button>
                <button
                  onClick={() => setViewMode("cards")}
                  className={`px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                    viewMode === "cards"
                      ? "bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <LayoutGrid size={14} />
                  Tarjetas
                </button>
              </div>
            </div>

            <dl className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-slate-600 dark:text-slate-400">
              {AUTO_LEVELS.map((level) => (
                <div key={level}>
                  <dt className="inline font-semibold text-slate-800 dark:text-slate-200">{level}: </dt>
                  <dd className="inline">{AUTO_HELP[level]}</dd>
                </div>
              ))}
            </dl>

            {/* Status Counters & Actions */}
            <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-700/60">
              <div>
                Mostrando <strong className="text-slate-800 dark:text-slate-200">{filteredCriteria.length}</strong> de{" "}
                <strong>{currentCriteriaList.length}</strong> criterios técnicos
                {differentialCount > 0 && (
                  <span className="ml-1 text-amber-700 dark:text-amber-400 font-medium">
                    ({differentialCount} exclusivo{differentialCount > 1 ? "s" : ""})
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleDownloadExcel}
                  className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:underline cursor-pointer"
                  title="Exportar todas las fichas a Excel (.xlsx)"
                >
                  <Download size={13} />
                  Descargar fichas en Excel
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:underline cursor-pointer"
                  title="Cargar archivo Excel con criterios modificados"
                >
                  <Upload size={13} />
                  Cargar Excel local
                </button>
                <button
                  onClick={handleResetData}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-600 cursor-pointer"
                  title="Restablecer datos originales"
                >
                  <RotateCcw size={13} />
                  Restablecer
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {/* Data source status: solo se muestra cuando no se logró leer la fuente en vivo */}
          {dataSource === "cache" && (
            <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 px-4 py-2.5 rounded text-xs flex items-center gap-2.5 mb-4">
              <AlertCircle size={15} className="shrink-0" />
              <span>
                Sin conexión con la fuente en vivo. Mostrando la última copia guardada
                {dataFetchedAt ? ` el ${formatDateTime(dataFetchedAt)}` : ""}.
              </span>
            </div>
          )}
          {dataSource === "seed" && (
            <div className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 px-4 py-2.5 rounded text-xs flex items-center gap-2.5 mb-4">
              <Info size={15} className="shrink-0" />
              <span>
                Mostrando la copia de la matriz incluida en el sitio; no se pudo leer la fuente en vivo (Google Sheets).
              </span>
            </div>
          )}

          {/* Aviso visible (no silencioso) si no se pudo confirmar en vivo la lista de tipologías */}
          {servicesSource === "error" && (
            <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 px-4 py-2.5 rounded text-xs flex items-center gap-2.5 mb-4 font-medium">
              <AlertCircle size={15} className="shrink-0" />
              <span>
                No se pudo confirmar en vivo la lista de tipologías desde `catalogos`. Mostrando la lista fija como
                respaldo — puede estar desactualizada si se agregó una tipología nueva recientemente.
              </span>
            </div>
          )}

          {/* Notification Bar */}
          {uploadNote && (
            <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 px-4 py-2.5 rounded text-xs flex items-center justify-between gap-3 mb-4">
              <span>{uploadNote}</span>
              <button onClick={() => setUploadNote(null)} className="text-emerald-700 hover:text-emerald-900">
                <X size={14} />
              </button>
            </div>
          )}

          {/* RESULTS CONTENT */}
          {filteredCriteria.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-700 rounded p-12 text-center text-slate-500 dark:text-slate-400">
              <AlertCircle className="mx-auto mb-3 text-slate-400" size={32} />
              <p className="font-semibold text-base text-slate-700 dark:text-slate-300 mb-1">
                Ningún criterio técnico coincide con los filtros aplicados
              </p>
              <p className="text-xs text-slate-500">
                Prueba borrando términos de búsqueda o activando más niveles de automatización.
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedAuto(new Set(AUTO_LEVELS));
                  setDiffOnly(false);
                }}
                className="mt-4 px-3 py-1.5 text-xs bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded font-medium cursor-pointer"
              >
                Limpiar filtros
              </button>
            </div>
          ) : viewMode === "table" ? (
            <CriteriaTable criteria={filteredCriteria} onSelect={setSelectedCriterion} />
          ) : (
            <CriteriaCards criteria={filteredCriteria} onSelect={setSelectedCriterion} />
          )}
        </div>
      </section>

      {selectedCriterion && (
        <CriterionModal
          list={filteredCriteria}
          onSelect={setSelectedCriterion}
          revision={revision[selectedCriterion.id]}
          contrast={contrast.filter((c) => c.criterios.includes(selectedCriterion.id))}
          criterion={selectedCriterion}
          serviceLabel={currentService.label}
          onClose={closeModal}
        />
      )}
    </>
  );
}
