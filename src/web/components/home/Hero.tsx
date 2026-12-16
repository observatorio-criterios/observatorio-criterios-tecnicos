import { withBase } from "../../assetPath";
import { SPONSORS } from "../../logos";
import { SECTOR_NAMES, sectorOf } from "../../../domain/catalog";
import { type Criterion, type ServiceDefinition } from "../../../domain/criteria";

export default function Hero({
  visibleServices,
  activeSvc,
  setActiveSvc,
  criteriaData
}: {
  visibleServices: ServiceDefinition[];
  activeSvc: string;
  setActiveSvc: (key: string) => void;
  criteriaData: Record<string, Criterion[]>;
}) {
  const sectors = [...new Set(visibleServices.map(sectorOf))];
  const total = new Set(visibleServices.flatMap((svc) => (criteriaData[svc.key] ?? []).map((c) => c.id))).size;
  return (
    <section
      id="inicio"
      className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121821] py-12 lg:py-16"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1a2332] dark:text-blue-300 pb-3 mb-5 border-b border-slate-200 dark:border-slate-800">
              <span>Inversión Pública Subnacional</span>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="font-medium normal-case tracking-normal text-slate-500 dark:text-slate-400">
                Directiva DGPMI – MEF · Ley N.° 32069
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold text-slate-900 dark:text-slate-100 leading-[1.15] tracking-tight mb-5 text-balance">
              Observatorio de Criterios Técnicos para Expedientes Técnicos Subnacionales
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-[65ch] leading-relaxed mb-7">
              Espacio académico de sistematización de la Escuela de Gestión Pública de la Universidad del Pacífico, en
              coordinación con la Dirección General de Programación Multianual de Inversiones (DGPMI) del MEF.
            </p>

            {/* Academic Stamp */}
            <div className="border-l-4 border-[#1a2332] dark:border-blue-400 bg-slate-50 dark:bg-[#18202b] p-5 rounded-r">
              <strong className="font-display italic block text-slate-900 dark:text-slate-100 text-lg font-medium mb-2">
                Carácter académico del ejercicio
              </strong>
              <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed mb-3">
                Este observatorio sistematiza criterios técnicos de la normativa de Inversión Pública, la Ley N° 32069 y
                las normas sectoriales, contrastados en Mesas Técnicas Sectoriales.
              </p>
              <ul className="list-disc list-outside pl-5 text-sm text-slate-700 dark:text-slate-300 space-y-1.5">
                <li>Lo discutido en las mesas se publica sin atribuir opiniones a personas ni entidades.</li>
                <li>
                  Los criterios no son obligatorios por sí mismos. Los que tienen base normativa son exigibles según la
                  norma citada; otros se proponen como recomendaciones a partir de la experiencia técnica de los
                  especialistas.
                </li>
              </ul>
            </div>
          </div>

          {/* Aside: Quick Index of Typologies */}
          <aside className="lg:col-span-4 bg-slate-50/70 dark:bg-[#18202b]/70 border-t-3 border-[#1a2332] dark:border-blue-400 p-5 rounded-b">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
                Explora por sector
              </h3>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{total} criterios</span>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {sectors.map((sector) => (
                <div key={sector} className="py-3">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    {SECTOR_NAMES[sector] ?? sector}{" "}
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">{sector}</span>
                  </p>
                  {visibleServices
                    .filter((svc) => sectorOf(svc) === sector)
                    .map((svc) => (
                      <a
                        key={svc.key}
                        href="#criterios"
                        onClick={() => setActiveSvc(svc.key)}
                        className={`block py-1 text-sm no-underline transition-colors ${
                          activeSvc === svc.key
                            ? "text-blue-700 dark:text-blue-400 font-semibold"
                            : "text-slate-600 dark:text-slate-300 hover:text-blue-600"
                        }`}
                      >
                        {svc.label}
                      </a>
                    ))}
                </div>
              ))}
            </div>
          </aside>
        </div>

        {/* LOGOS / SPONSORS ROW */}
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Instituciones organizadoras y colaboradoras
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* ORGANIZA */}
            <div className="md:col-span-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Organiza
                </h3>
              </div>
              <div className="relative rounded p-2.5 h-[92px] flex items-center justify-center shadow-xs overflow-hidden bg-white border border-slate-200 dark:border-slate-700 dark:ring-1 dark:ring-white/5">
                <div className="w-full h-full flex items-center justify-center p-1">
                  <img
                    src={withBase("/logos/pacifico-egp-up-dark.png")}
                    alt="Universidad del Pacífico"
                    className="max-h-[66px] max-w-full object-contain mx-auto"
                  />
                </div>
              </div>
              <div className="text-[11px] text-slate-400 mt-1.5">
                Coordinación con la Dirección General de Programación Multianual de Inversiones (DGPMI) - MEF.
              </div>
            </div>

            {/* CON EL APOYO DE */}
            <div className="md:col-span-8">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Con el apoyo de
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {SPONSORS.map((sp) => (
                  <div
                    key={sp.id}
                    className="relative group bg-white border border-slate-200 dark:border-slate-700 dark:ring-1 dark:ring-white/5 rounded px-3 py-2 h-[92px] flex items-center justify-center shadow-xs hover:border-slate-400 dark:hover:border-slate-500 transition-colors overflow-hidden"
                    title={sp.name}
                  >
                    <img
                      src={sp.imageSrc || withBase(`/logos/${sp.id}.png`)}
                      alt={sp.name}
                      className="max-h-[62px] max-w-full object-contain mx-auto"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
