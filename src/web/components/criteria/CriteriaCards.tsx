import AutoBadge from "./AutoBadge";
import { isDif } from "../../../domain/format";
import type { Criterion } from "../../../domain/criteria";

export default function CriteriaCards({
  criteria,
  onSelect
}: {
  criteria: Criterion[];
  onSelect: (c: Criterion) => void;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {criteria.map((r) => {
        const differential = isDif(r);
        return (
          <article
            key={r.id}
            onClick={() => onSelect(r)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(r);
              }
            }}
            tabIndex={0}
            role="button"
            aria-label={`Ver detalle de ${r.id}: ${r.item}`}
            className={`border rounded p-4 flex flex-col justify-between transition-shadow hover:shadow-md cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
              differential
                ? "bg-amber-50/50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800/60 border-l-4 border-l-amber-500"
                : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            }`}
          >
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {r.id} · Ítem {r.n}
                </span>
                <span className="truncate max-w-[150px] text-right font-medium">{r.capa}</span>
              </div>

              <h4 className="font-semibold text-base text-slate-900 dark:text-slate-100 mb-2 leading-snug">{r.item}</h4>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">{r.que}</p>

              <dl className="text-xs space-y-1 pt-2 border-t border-slate-100 dark:border-slate-700/60">
                <div className="grid grid-cols-3 gap-1">
                  <dt className="text-slate-400">Norma:</dt>
                  <dd className="col-span-2 text-slate-700 dark:text-slate-300 font-medium">{r.norma}</dd>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <dt className="text-slate-400">Fuente:</dt>
                  <dd className="col-span-2 text-slate-700 dark:text-slate-300">{r.fuente}</dd>
                </div>
              </dl>
            </div>

            <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100 dark:border-slate-700/60">
              <AutoBadge level={r.auto} />

              {differential && (
                <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700 rounded px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/80">
                  Exclusivo
                </span>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
