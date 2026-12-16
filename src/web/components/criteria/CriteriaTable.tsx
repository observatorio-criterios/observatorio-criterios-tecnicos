import React from "react";
import AutoBadge from "./AutoBadge";
import { isDif } from "../../../domain/format";
import type { Criterion } from "../../../domain/criteria";

export default function CriteriaTable({
  criteria,
  onSelect
}: {
  criteria: Criterion[];
  onSelect: (c: Criterion) => void;
}) {
  return (
    <div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
        Haz clic en un criterio para ver su base normativa y dónde se comprueba.
      </p>
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded shadow-xs overflow-hidden">
        <div className="overflow-x-auto custom-scroll">
          <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
                <th className="py-3 px-3.5 w-28">Código</th>
                <th className="py-3 px-3.5 w-1/4">Qué se verifica</th>
                <th className="py-3 px-3.5">Criterio final</th>
                <th className="py-3 px-3.5 w-36">Tipo de revisión</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
              {(() => {
                let currentCapa = "";
                return criteria.map((r) => {
                  const showCapaHeader = r.capa !== currentCapa;
                  currentCapa = r.capa;
                  const differential = isDif(r);

                  return (
                    <React.Fragment key={r.id}>
                      {showCapaHeader && (
                        <tr className="bg-slate-100/80 dark:bg-slate-900/60 font-semibold text-xs text-slate-700 dark:text-slate-300">
                          <td colSpan={4} className="py-2 px-3.5 border-t border-slate-300 dark:border-slate-700">
                            <span className="uppercase tracking-wider text-[11px] text-slate-500 dark:text-slate-400">
                              Tema:
                            </span>{" "}
                            {r.capa}
                          </td>
                        </tr>
                      )}
                      <tr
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
                        className={`transition-colors cursor-pointer group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-500 ${
                          differential
                            ? "bg-amber-50/70 dark:bg-amber-950/30 hover:bg-amber-100/70 dark:hover:bg-amber-950/50"
                            : "hover:bg-slate-50 dark:hover:bg-slate-700/40"
                        }`}
                      >
                        <td className="py-3 px-3.5 font-mono font-semibold text-slate-800 dark:text-slate-200 text-xs border-l-4 border-transparent group-hover:border-blue-500">
                          <div className="flex items-center gap-1.5">
                            {r.id}
                            {differential && (
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-amber-500"
                                title="Exclusivo de este tipo de proyecto"
                              />
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3.5 font-medium text-slate-900 dark:text-slate-100">{r.item}</td>
                        <td className="py-3 px-3.5 text-slate-700 dark:text-slate-300 text-xs leading-relaxed">
                          {r.que}
                        </td>
                        <td className="py-3 px-3.5">
                          <AutoBadge level={r.auto} />
                        </td>
                      </tr>
                    </React.Fragment>
                  );
                });
              })()}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
