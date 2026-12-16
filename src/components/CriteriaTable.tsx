import React from "react";
import AutoBadge from "./AutoBadge";
import { isDif } from "../data/format";
import type { Criterion } from "../data/criteriaData";

export default function CriteriaTable({
  criteria,
  onSelect
}: {
  criteria: Criterion[];
  onSelect: (c: Criterion) => void;
}) {
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded shadow-xs overflow-hidden">
      <div className="overflow-x-auto custom-scroll">
        <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[1080px]">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
              <th className="py-3 px-3.5 w-20">ID</th>
              <th className="py-3 px-3 w-12 text-center">N°</th>
              <th className="py-3 px-3.5 min-w-[220px]">Ítem de verificación</th>
              <th className="py-3 px-3.5 min-w-[300px]">Criterio</th>
              <th className="py-3 px-3.5 min-w-[200px]">Base normativa</th>
              <th className="py-3 px-3.5 min-w-[220px]">Fuente de verificación</th>
              <th className="py-3 px-3.5 w-28">¿Automatizable?</th>
              <th className="py-3 px-3.5 w-24">Diferencial</th>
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
                        <td colSpan={8} className="py-2 px-3.5 border-t border-slate-300 dark:border-slate-700">
                          <span className="uppercase tracking-wider text-[11px] text-slate-500 dark:text-slate-400">
                            Bloque / Capa:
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
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" title="Diferencial" />
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center text-slate-500 dark:text-slate-400 text-xs">{r.n}</td>
                      <td className="py-3 px-3.5 font-medium text-slate-900 dark:text-slate-100">{r.item}</td>
                      <td className="py-3 px-3.5 text-slate-700 dark:text-slate-300 text-xs leading-relaxed">
                        {r.que}
                      </td>
                      <td className="py-3 px-3.5 text-slate-700 dark:text-slate-300 text-xs">{r.norma}</td>
                      <td className="py-3 px-3.5 text-slate-600 dark:text-slate-400 text-xs">{r.fuente}</td>
                      <td className="py-3 px-3.5">
                        <AutoBadge level={r.auto} />
                      </td>
                      <td className="py-3 px-3.5">
                        {differential ? (
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-100 dark:bg-amber-900/60 border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200">
                            Diferencial
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs">No</span>
                        )}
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
  );
}
