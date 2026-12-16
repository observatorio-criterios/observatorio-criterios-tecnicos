import { SECTOR_NAMES, SECTOR_INFO, sectorOf } from "../../../domain/catalog";
import { type Criterion, type ServiceDefinition } from "../../../domain/criteria";

const button = (active: boolean) =>
  `px-4 py-2.5 rounded border text-left cursor-pointer transition-colors ${
    active
      ? "bg-[#1a2332] border-[#1a2332] text-white dark:bg-blue-600 dark:border-blue-600"
      : "bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-500"
  }`;

/** Dos pasos: primero el sector, después el tipo de proyecto (solo si el sector tiene más de uno). */
export default function SectorTabs({
  services,
  activeSvc,
  setActiveSvc,
  criteriaData
}: {
  services: ServiceDefinition[];
  activeSvc: string;
  setActiveSvc: (key: string) => void;
  criteriaData: Record<string, Criterion[]>;
}) {
  const sectors = [...new Set(services.map(sectorOf))];
  const current = services.find((s) => s.key === activeSvc) ?? services[0];
  if (!current) return null;
  const types = services.filter((s) => sectorOf(s) === sectorOf(current));
  // Cada criterio se cuenta una vez aunque aplique a varios tipos de proyecto.
  const unique = (list: ServiceDefinition[]) =>
    new Set(list.flatMap((s) => (criteriaData[s.key] ?? []).map((c) => c.id))).size;
  const total = unique(types);
  const shared = types.reduce((n, s) => n + (criteriaData[s.key]?.length ?? 0), 0) - total;

  return (
    <div className="space-y-4 mb-4">
      <div>
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">1. Elige el sector</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {sectors.map((sector) => {
            const list = services.filter((s) => sectorOf(s) === sector);
            const active = sector === sectorOf(current);
            return (
              <button
                key={sector}
                aria-pressed={active}
                className={button(active)}
                onClick={() => !active && setActiveSvc(list[0].key)}
              >
                <span className="block text-sm font-semibold">{SECTOR_NAMES[sector] ?? sector}</span>
                <span className="block text-xs opacity-75">
                  {sector} · {unique(list)} criterios
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">{SECTOR_INFO[sectorOf(current)]?.alcance}</p>
      </div>

      {types.length > 1 && (
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">2. ¿Qué tipo de proyecto es?</p>
          <div className="flex flex-wrap gap-2">
            {types.map((s) => (
              <button
                key={s.key}
                aria-pressed={s.key === current.key}
                className={button(s.key === current.key)}
                onClick={() => setActiveSvc(s.key)}
              >
                <span className="block text-sm font-semibold">{s.label}</span>
                <span className="block text-xs opacity-75">
                  Se revisa con {criteriaData[s.key]?.length ?? 0} criterios.
                </span>
              </button>
            ))}
          </div>
          {types.length === 2 && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              De los {total} criterios del sector, {shared} sirven para ambos tipos y el resto es exclusivo de uno.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
