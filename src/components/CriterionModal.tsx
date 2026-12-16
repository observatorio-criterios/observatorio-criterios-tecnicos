import { useEffect, useRef } from "react";
import AutoBadge from "./AutoBadge";
import { useCopy } from "../hooks/useCopy";
import { isDif } from "../data/format";
import type { Criterion } from "../data/criteriaData";
import { ExternalLink, X, Copy, Check } from "lucide-react";

export default function CriterionModal({
  criterion,
  serviceLabel,
  onClose
}: {
  criterion: Criterion;
  serviceLabel: string;
  onClose: () => void;
}) {
  const { copiedId, copyToClipboard } = useCopy();
  const modalRef = useRef<HTMLDivElement>(null);

  // Accesibilidad del modal de detalle: cierre con Escape y foco inicial en el panel.
  useEffect(() => {
    modalRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="criterion-modal-title"
        tabIndex={-1}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono font-bold text-sm bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-800 dark:text-slate-200">
                {criterion.id}
              </span>
              <span className="text-xs text-slate-500">
                {criterion.capa} · Ítem {criterion.n}
              </span>
              {isDif(criterion) && (
                <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-semibold">
                  Diferencial
                </span>
              )}
            </div>
            <h3 id="criterion-modal-title" className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {criterion.item}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-3 text-sm">
          <div>
            <strong className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Criterio</strong>
            <p className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded border border-slate-200 dark:border-slate-700 leading-relaxed text-slate-800 dark:text-slate-200">
              {criterion.que}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded border border-slate-200 dark:border-slate-700">
              <span className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Base normativa</span>
              <p className="font-medium text-slate-800 dark:text-slate-200">{criterion.norma}</p>
              {criterion.enlace_norma?.startsWith("https://") && (
                <a
                  href={criterion.enlace_norma}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Ver norma oficial <ExternalLink size={11} />
                </a>
              )}
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded border border-slate-200 dark:border-slate-700">
              <span className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Fuente de verificación</span>
              <p className="font-medium text-slate-800 dark:text-slate-200">{criterion.fuente}</p>
            </div>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded border border-slate-200 dark:border-slate-700">
            <span className="block text-xs uppercase tracking-wider text-slate-500 mb-1">
              ¿Automatizable por la herramienta?
            </span>
            <AutoBadge level={criterion.auto} />
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
          <span className="text-slate-500">Tipología: {serviceLabel}</span>
          <button
            onClick={() =>
              copyToClipboard(
                `${criterion.id} - ${criterion.item}\n${criterion.que}\nBase normativa: ${criterion.norma}\nFuente de verificación: ${criterion.fuente}`,
                criterion.id
              )
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium cursor-pointer"
          >
            {copiedId === criterion.id ? (
              <>
                <Check size={14} /> Copiado
              </>
            ) : (
              <>
                <Copy size={14} /> Copiar ficha
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
