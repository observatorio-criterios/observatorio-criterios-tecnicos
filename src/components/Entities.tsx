import { Building2 } from "lucide-react";

export default function Entities() {
  return (
    <section id="entidades" className="scroll-mt-16 py-12 lg:py-16 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-3 mb-2">
          <Building2 className="text-slate-700 dark:text-slate-300" size={22} />
          <h2 className="font-display text-2xl sm:text-[28px] font-semibold text-slate-900 dark:text-slate-100">
            Entidades Convocadas
          </h2>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 max-w-3xl">
          Se listan como entidades convocadas a las mesas de trabajo técnico. Su inclusión expresa su rol en el
          ecosistema de la inversión pública y no implica respaldo unilateral ni autoría individual de los criterios
          publicados.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Rectoría */}
          <div className="bg-slate-50 dark:bg-slate-800/70 p-5 rounded border border-slate-200 dark:border-slate-700">
            <h3 className="text-xs uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 mb-4 pb-2 border-b border-slate-200 dark:border-slate-700">
              Rectoría del sistema
            </h3>
            <div className="space-y-3">
              <div className="bg-white dark:bg-slate-800 p-3 rounded border border-slate-200 dark:border-slate-700">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 block">MEF · DGPMI</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">Rectoría de Inversión Pública</span>
              </div>
            </div>
          </div>

          {/* Sectores */}
          <div className="bg-slate-50 dark:bg-slate-800/70 p-5 rounded border border-slate-200 dark:border-slate-700">
            <h3 className="text-xs uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 mb-4 pb-2 border-b border-slate-200 dark:border-slate-700">
              Sectores
            </h3>
            <div className="space-y-3">
              <div className="bg-white dark:bg-slate-800 p-2.5 rounded border border-slate-200 dark:border-slate-700">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 block">MINSA / PRONIS</span>
                <span className="text-xs text-slate-500">Sector Salud</span>
              </div>
              <div className="bg-white dark:bg-slate-800 p-2.5 rounded border border-slate-200 dark:border-slate-700">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 block">MINEDU</span>
                <span className="text-xs text-slate-500">Sector Educación</span>
              </div>
              <div className="bg-white dark:bg-slate-800 p-2.5 rounded border border-slate-200 dark:border-slate-700">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 block">MVCS</span>
                <span className="text-xs text-slate-500">Vivienda, Construcción y Saneamiento</span>
              </div>
              <div className="bg-white dark:bg-slate-800 p-2.5 rounded border border-slate-200 dark:border-slate-700">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 block">MTC</span>
                <span className="text-xs text-slate-500">Transportes y Comunicaciones</span>
              </div>
            </div>
          </div>

          {/* Gobiernos Subnacionales */}
          <div className="bg-slate-50 dark:bg-slate-800/70 p-5 rounded border border-slate-200 dark:border-slate-700">
            <h3 className="text-xs uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 mb-4 pb-2 border-b border-slate-200 dark:border-slate-700">
              Gobiernos Subnacionales
            </h3>
            <div className="space-y-3">
              <div className="bg-white dark:bg-slate-800 p-3 rounded border border-slate-200 dark:border-slate-700">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 block">
                  Gobiernos Regionales
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Unidades Formuladoras y Ejecutoras de Obras
                </span>
              </div>
              <div className="bg-white dark:bg-slate-800 p-3 rounded border border-slate-200 dark:border-slate-700">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 block">
                  Municipalidades Provinciales y Distritales
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Gestores técnicos e inspectores de obra
                </span>
              </div>
            </div>
          </div>

          {/* Expertos y Academia */}
          <div className="bg-slate-50 dark:bg-slate-800/70 p-5 rounded border border-slate-200 dark:border-slate-700">
            <h3 className="text-xs uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 mb-4 pb-2 border-b border-slate-200 dark:border-slate-700">
              Expertos y Academia
            </h3>
            <div className="space-y-3">
              <div className="bg-white dark:bg-slate-800 p-3 rounded border border-slate-200 dark:border-slate-700">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 block">
                  Especialistas Sectoriales
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Formulación, costos, metrados y evaluación técnica
                </span>
              </div>
              <div className="bg-white dark:bg-slate-800 p-3 rounded border border-slate-200 dark:border-slate-700">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 block">
                  Escuela de Gestión Pública, UP
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Organización, facilitación y sistematización
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
