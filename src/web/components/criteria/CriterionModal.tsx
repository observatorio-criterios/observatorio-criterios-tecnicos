import { useEffect, useRef } from "react";
import { AUTO_HELP, AUTO_STYLE } from "./AutoBadge";
import { useCopy } from "../../hooks/useCopy";
import { isDif, splitItems, NORM_PATTERN } from "../../../domain/format";
import type { ContrastSource, Criterion, Revision } from "../../../domain/criteria";
import { ExternalLink, X, Copy, Check, ChevronLeft, ChevronRight } from "lucide-react";

const highlight = (text: string) =>
  text.split(NORM_PATTERN).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

const bullets = (text: string) => (
  <ul className="list-disc pl-4 space-y-1.5">
    {splitItems(text).map((item) => (
      <li key={item}>{highlight(item)}</li>
    ))}
  </ul>
);

const heading = "text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5";
const box = "p-4 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60";
const step =
  "inline-flex items-center gap-1 px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 font-semibold cursor-pointer disabled:invisible";

export default function CriterionModal({
  criterion,
  list,
  contrast,
  revision,
  serviceLabel,
  onSelect,
  onClose
}: {
  criterion: Criterion;
  list: Criterion[];
  contrast: ContrastSource[];
  revision?: Revision[string];
  serviceLabel: string;
  onSelect: (c: Criterion) => void;
  onClose: () => void;
}) {
  const { copiedId, copyToClipboard } = useCopy();
  const modalRef = useRef<HTMLDivElement>(null);
  const index = list.findIndex((c) => c.id === criterion.id);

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
        className="bg-white dark:bg-slate-900 rounded-lg max-w-3xl w-full shadow-2xl max-h-[90vh] overflow-y-auto focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-[#1a2332] text-white px-6 py-5 pr-14">
          <div className="text-[11px] font-bold uppercase tracking-wider opacity-75">{criterion.capa}</div>
          <h3 id="criterion-modal-title" className="font-display text-xl font-semibold mt-1.5 mb-2">
            {criterion.item}
          </h3>
          <span className="font-mono text-xs opacity-75">{criterion.id}</span>
          {isDif(criterion) && (
            <span className="ml-2 text-[11px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
              Exclusivo de este tipo de proyecto
            </span>
          )}
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute top-3 right-3 p-1.5 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
          <section>
            <h4 className={heading}>Criterio final</h4>
            <p className="text-base">{highlight(criterion.que)}</p>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <section className={box}>
              <h4 className={heading}>Base normativa</h4>
              {bullets(criterion.norma)}
              {criterion.enlace_norma?.startsWith("https://") && (
                <a
                  href={criterion.enlace_norma}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-2 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Ver norma oficial <ExternalLink size={11} />
                </a>
              )}
            </section>
            <section className={box}>
              <h4 className={heading}>Fuente de verificación</h4>
              {bullets(criterion.fuente)}
            </section>
          </div>

          {contrast.length > 0 && (
            <section className="p-4 rounded border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/40">
              <h4 className={heading}>Contraste externo sugerido</h4>
              <ul className="list-disc pl-4 space-y-1">
                {contrast.map((c) => (
                  <li key={c.fuente}>
                    <strong>{c.fuente}:</strong> {c.permite} <span className="text-slate-500">({c.acceso})</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-slate-500 mt-2">
                Una diferencia genera una alerta para el especialista; no es por sí misma una observación.
              </p>
            </section>
          )}

          {criterion.auto && (
            <p className={`px-4 py-2.5 rounded border ${AUTO_STYLE[criterion.auto]}`}>
              <strong>Revisión: {criterion.auto}.</strong> {AUTO_HELP[criterion.auto]}
            </p>
          )}

          <div className="flex flex-wrap items-end justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <div>
              {revision && (
                <>
                  <div>
                    <strong>Estado de revisión:</strong> {revision.estado}
                  </div>
                  <div>
                    <strong>Origen:</strong> {revision.origen}
                  </div>
                </>
              )}
              <div>
                <strong>Tipo de proyecto:</strong> {serviceLabel}
              </div>
            </div>
            <button
              onClick={() =>
                copyToClipboard(
                  `${criterion.id} - ${criterion.item}\n${criterion.que}\nBase normativa: ${criterion.norma}\nFuente de verificación: ${criterion.fuente}`,
                  criterion.id
                )
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium cursor-pointer"
            >
              {copiedId === criterion.id ? <Check size={14} /> : <Copy size={14} />}
              {copiedId === criterion.id ? "Copiado" : "Copiar ficha"}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
          <button className={step} disabled={index <= 0} onClick={() => onSelect(list[index - 1])}>
            <ChevronLeft size={14} /> Anterior
          </button>
          <span>
            {index + 1} de {list.length}
          </span>
          <button className={step} disabled={index >= list.length - 1} onClick={() => onSelect(list[index + 1])}>
            Siguiente <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
