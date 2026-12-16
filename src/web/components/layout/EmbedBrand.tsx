export default function EmbedBrand() {
  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pb-4 pt-2 flex items-center justify-between gap-3 text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800">
      <span>Fuente: Observatorio de Criterios Técnicos · Universidad del Pacífico · DGPMI-MEF</span>
      <a
        href={window.location.pathname}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
      >
        Ver página completa ↗
      </a>
    </div>
  );
}
