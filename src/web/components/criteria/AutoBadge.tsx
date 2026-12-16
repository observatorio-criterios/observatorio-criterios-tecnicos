import { AUTO_HELP, type Criterion } from "../../../domain/criteria";

export { AUTO_HELP };

export const AUTO_STYLE = {
  Automática:
    "bg-emerald-100 dark:bg-emerald-950/70 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200",
  Parcial:
    "bg-amber-100 dark:bg-amber-950/70 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200",
  "Solo existencia":
    "bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200"
};

export default function AutoBadge({ level }: { level: Criterion["auto"] }) {
  return level ? (
    <span
      title={AUTO_HELP[level]}
      className={`inline-block px-2 py-0.5 rounded border text-[11px] font-semibold whitespace-nowrap ${AUTO_STYLE[level]}`}
    >
      {level}
    </span>
  ) : null;
}
