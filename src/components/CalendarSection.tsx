import { useMemo, useState } from "react";
import { MESAS_DATA } from "../data/criteriaData";
import { Calendar } from "lucide-react";

export default function CalendarSection() {
  // Calendar filter state
  const [calendarFilter, setCalendarFilter] = useState<"all" | "confirmed" | "pending">("all");

  // Filtered calendar mesas
  const filteredMesas = useMemo(() => {
    if (calendarFilter === "confirmed") return MESAS_DATA.filter((m) => m.ok);
    if (calendarFilter === "pending") return MESAS_DATA.filter((m) => !m.ok);
    return MESAS_DATA;
  }, [calendarFilter]);

  return (
    <section
      id="calendario"
      className="scroll-mt-16 bg-slate-50 dark:bg-[#151b24] py-12 lg:py-16 border-t border-slate-200 dark:border-slate-800"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Calendar className="text-slate-700 dark:text-slate-300" size={22} />
            <div>
              <h2 className="font-display text-2xl sm:text-[28px] font-semibold text-slate-900 dark:text-slate-100">
                Calendario de Mesas Técnicas
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Cronograma de sesiones de contraste y validación técnica
              </p>
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1 text-xs border border-slate-300 dark:border-slate-700 rounded p-0.5 bg-white dark:bg-slate-800">
            <button
              onClick={() => setCalendarFilter("all")}
              className={`px-3 py-1 rounded transition-colors ${
                calendarFilter === "all"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              Todas
            </button>
            <button
              onClick={() => setCalendarFilter("confirmed")}
              className={`px-3 py-1 rounded transition-colors ${
                calendarFilter === "confirmed"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              Confirmadas
            </button>
            <button
              onClick={() => setCalendarFilter("pending")}
              className={`px-3 py-1 rounded transition-colors ${
                calendarFilter === "pending"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              Por confirmar
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded divide-y divide-slate-200 dark:divide-slate-700">
          {filteredMesas.map((m) => {
            const dateObj = m.fecha ? new Date(`${m.fecha}T12:00:00`) : null;
            return (
              <div
                key={m.id}
                className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-center hover:bg-slate-50/70 dark:hover:bg-slate-700/30 transition-colors"
              >
                <div className="md:col-span-3">
                  {dateObj ? (
                    <div className="flex items-center gap-3">
                      <div className="text-3xl font-bold font-mono text-slate-900 dark:text-slate-100">
                        {dateObj.getDate().toString().padStart(2, "0")}
                      </div>
                      <div className="text-xs text-slate-500 uppercase leading-tight font-medium">
                        <span className="block font-semibold text-slate-700 dark:text-slate-300">
                          {dateObj.toLocaleDateString("es-PE", { month: "long" })} {dateObj.getFullYear()}
                        </span>
                        <span>{dateObj.toLocaleDateString("es-PE", { weekday: "long" })}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="text-xl font-bold text-slate-400 dark:text-slate-500">TBD</div>
                      <div className="text-xs text-slate-500 uppercase leading-tight">
                        <span>Fecha por</span>
                        <span className="block font-semibold">confirmar</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="md:col-span-7">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{m.sector}</h3>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                        m.ok
                          ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300"
                          : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {m.ok ? "Confirmada" : "En coordinación"}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-2">
                    {m.detalle}
                  </p>
                  {m.lugar && (
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span>📍 {m.lugar}</span>
                      {m.horario && <span>· ⏰ {m.horario}</span>}
                    </div>
                  )}
                </div>

                <div className="md:col-span-2 text-right">
                  <a
                    href="#contacto"
                    className="inline-block text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Consultar detalles →
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
