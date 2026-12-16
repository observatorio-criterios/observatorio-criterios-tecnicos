import { withBase } from "../data/assetPath";
import { SPONSORS } from "../data/logos";
import { ExternalLink } from "lucide-react";

export default function Footer() {
  return (
    <footer id="contacto" className="bg-[#1a2332] text-slate-300 pt-12 pb-8 border-t border-slate-800">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-8">
          <div className="md:col-span-6">
            <img
              src={withBase("/logos/pacifico-egp-up.png")}
              alt="Universidad del Pacífico - Escuela de Gestión Pública"
              className="h-10 w-auto object-contain mb-3 drop-shadow-xs"
            />
            <p className="text-sm text-slate-300/90 leading-relaxed mb-3">
              Responsable del espacio académico y punto de contacto para consultas sobre las mesas de trabajo técnico y
              los criterios sistematizados.
            </p>
            <div className="flex items-center gap-4 text-xs font-medium">
              <a
                href="https://www.up.edu.pe/egp/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 flex items-center gap-1 no-underline"
              >
                up.edu.pe/egp <ExternalLink size={12} />
              </a>
              <span>·</span>
              <span className="text-slate-400">Lima, Perú</span>
            </div>
          </div>

          <div className="md:col-span-6">
            <h4 className="text-white font-bold text-sm mb-3">Instituciones que apoyan esta iniciativa</h4>
            <div className="flex flex-wrap items-center gap-3">
              {SPONSORS.map((sp) => (
                <div
                  key={sp.id}
                  className="bg-white rounded px-3 py-1.5 h-[52px] flex items-center justify-center shadow-xs border border-white/30 overflow-hidden"
                  title={sp.name}
                >
                  <img
                    src={sp.imageSrc || withBase(`/logos/${sp.id}.png`)}
                    alt={sp.name}
                    className="max-h-[38px] max-w-full object-contain mx-auto"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-700/60 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="m-0">
            Criterios técnicos sistematizados a partir de la normativa vigente a octubre de 2026. Ante cualquier
            discrepancia prevalece la norma oficial de la República del Perú.
          </p>
          <p className="m-0 shrink-0">Universidad del Pacífico · EGP © 2026</p>
        </div>
      </div>
    </footer>
  );
}
