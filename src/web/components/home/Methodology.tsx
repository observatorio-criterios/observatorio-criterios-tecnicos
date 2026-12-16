import { SECTOR_INFO, SECTOR_NAMES } from "../../../domain/catalog";
import { formatBusinessDate } from "../../../domain/format";
import { CheckCircle2, XCircle, FileText, Building2, Info, AlertCircle } from "lucide-react";

export default function Methodology({ dataUpdatedAt }: { dataUpdatedAt: string | null }) {
  return (
    <section id="nota" className="scroll-mt-16">
      <div className="bg-slate-100 dark:bg-slate-800/80 border-y border-slate-200 dark:border-slate-800 py-3.5">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex items-center gap-3">
          <FileText className="text-slate-700 dark:text-slate-300 shrink-0" size={20} />
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Nota metodológica
          </h2>
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          <div className="space-y-3">
            <h3 className="font-display text-lg font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400" />
              Qué es este ejercicio
            </h3>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 pl-6 list-disc">
              <li>
                Una sistematización académica de los criterios que las normas vigentes exigen a un expediente técnico,
                organizada por tipología de inversión.
              </li>
              <li>
                Un espacio de contraste entre la rectoría del sistema, los sectores, gobiernos subnacionales y
                especialistas.
              </li>
              <li>
                Un insumo público para que las autoridades subnacionales conozcan con anticipación qué se revisa en cada
                tipología.
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-lg font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <XCircle size={18} className="text-rose-600 dark:text-rose-400" />
              Qué no es
            </h3>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 pl-6 list-disc">
              <li>No valida, certifica ni recomienda herramientas o servicios privados.</li>
              <li>No evalúa a entidades, proyectos ni funcionarios.</li>
              <li>No reemplaza la norma: ante cualquier diferencia, prevalece la fuente oficial.</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-lg font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Info size={18} className="text-blue-600 dark:text-blue-400" />
              Regla de trabajo de las mesas
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              Lo discutido se sistematiza y difunde de forma agregada. Ninguna opinión o posición se atribuye a una
              persona o entidad en particular. Las entidades se listan como participantes del espacio, no como autoras
              de los criterios.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-lg font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Building2 size={18} className="text-amber-600 dark:text-amber-400" />
              Fuentes normativas
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-6">
              <li>Sistema Nacional de Programación Multianual y Gestión de Inversiones y su Directiva General, MEF.</li>
              <li>Ley N° 32069, Ley General de Contrataciones Públicas, y su Reglamento (DS N° 009-2025-EF).</li>
              <li>
                Normas técnicas sectoriales de MINSA, MINEDU, MVCS y MTC, y el Reglamento Nacional de Edificaciones.
              </li>
            </ul>
          </div>
        </div>

        <h3 className="font-display text-lg font-medium text-slate-900 dark:text-slate-100 mt-8 mb-3">
          Cómo se revisó cada sector
        </h3>
        <dl className="border border-slate-200 dark:border-slate-700 rounded divide-y divide-slate-200 dark:divide-slate-700 text-sm">
          {Object.entries(SECTOR_INFO).map(([sector, info]) => (
            <div key={sector} className="p-3 grid grid-cols-1 sm:grid-cols-4 gap-1">
              <dt className="font-semibold text-slate-900 dark:text-slate-100">{SECTOR_NAMES[sector]}</dt>
              <dd className="sm:col-span-3 text-slate-700 dark:text-slate-300">{info.revision}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 p-4 bg-slate-100 dark:bg-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded flex items-center gap-2">
          <AlertCircle size={16} className="text-amber-600 shrink-0" />
          <span>
            <strong>Vigencia:</strong>{" "}
            {dataUpdatedAt
              ? `criterios actualizados al ${formatBusinessDate(dataUpdatedAt)}.`
              : "criterios revisados a diciembre de 2026."}{" "}
            Verifique actualizaciones normativas antes de aplicarlos a expedientes específicos.
          </span>
        </div>
      </div>
    </section>
  );
}
