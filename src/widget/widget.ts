// Widget embebible framework-free (RF-10/RNF-06): web component sin React ni
// Tailwind, para que el bundle quepa en el presupuesto de 30 KB. Reutiliza la
// misma capa de datos (fetch + caché + fallback) que la página principal.
import { SERVICES, AUTO_LEVELS, SECTOR_NAMES, AUTO_HELP, SECTOR_INFO, sectorOf, type Criterion, type ContrastSource, type Revision } from "../data/criteriaData";
import { normStr } from "../data/normalize";
import { fetchRemoteCriteria, type DataSource } from "../data/remoteCriteria";
import { isReadablePair } from "./contrast";
import { toCsv } from "./csv";
import { formatBusinessDate, splitItems, NORM_PATTERN } from "../data/format";

// Las fuentes de la página principal se piden al mismo sitio que sirve widget.js.
const SCRIPT_URL = (document.currentScript as HTMLScriptElement | null)?.src;

function loadFonts() {
  if (!SCRIPT_URL || !("fonts" in document)) return;
  for (const [family, file] of [
    ["Public Sans", "public-sans"],
    ["Source Serif 4", "source-serif"]
  ]) {
    const url = new URL(`fonts/${file}.woff2`, SCRIPT_URL);
    new FontFace(family, `url(${url})`, { weight: "100 900" }).load().then(
      (face) => document.fonts.add(face),
      () => {} // sin la fuente se usa la del sistema
    );
  }
}

const DEFAULT_VARS: Record<string, string> = {
  "--w-primary": "#1a2332",
  "--w-serif": "'Source Serif 4', Georgia, serif",
  "--w-text": "#1f2933",
  "--w-muted": "#5b6673",
  "--w-bg": "#ffffff",
  "--w-soft": "#f6f7f9",
  "--w-line": "#d9dde2",
  "--w-font": "'Public Sans', 'Helvetica Neue', Arial, sans-serif",
  "--w-radius": "4px",
  "--w-ok-fg": "#24533d",
  "--w-ok-bg": "#e2ede6",
  "--w-cond-fg": "#7a4f00",
  "--w-cond-bg": "#f5ead2",
  "--w-rec-fg": "#4b5563",
  "--w-rec-bg": "#eceef0",
  "--w-dif-bg": "#fbf4e4",
  "--w-dif-line": "#c98a12"
};

const autoClass = (level: string) => normStr(level).split(" ")[0];
const isExclusive = (r: Criterion) => r.dif.toLowerCase().startsWith("s");

function escapeHtml(s: unknown): string {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string)
  );
}

const highlightNorms = (text: string) => escapeHtml(text).replace(NORM_PATTERN, "<b>$&</b>");
const bullets = (text: string) => `<ul>${splitItems(text).map((t) => `<li>${highlightNorms(t)}</li>`).join("")}</ul>`;

/** Marca las palabras buscadas. Se parte el texto antes de escaparlo para no romper entidades. */
function mark(text: string, query: string): string {
  const words = query.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return escapeHtml(text);
  const pattern = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  return text
    .split(new RegExp(`(${pattern})`, "gi"))
    .map((part, i) => (i % 2 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part)))
    .join("");
}

function safeHref(url: string | undefined): string | null {
  return url && url.startsWith("https://") ? url : null;
}

interface WidgetState {
  data: Record<string, Criterion[]>;
  dataSource: DataSource | "loading";
  visibleServices: typeof SERVICES;
  activeSvc: string;
  search: string;
  auto: Set<string>;
  openThemes: Set<string>;
  updatedAt: string | null;
  contrast: ContrastSource[];
  revision: Revision;
}

class ChecklistExpedientesElement extends HTMLElement {
  private root: ShadowRoot;
  private state: WidgetState;
  private styleEl: HTMLStyleElement;
  private bodyEl: HTMLDivElement;
  private dialogEl: HTMLDialogElement;

  constructor() {
    super();
    this.root = this.attachShadow({ mode: "open" });
    this.state = {
      data: {},
      dataSource: "loading",
      visibleServices: SERVICES,
      activeSvc: SERVICES[0].key,
      search: "",
      auto: new Set<string>(AUTO_LEVELS),
      openThemes: new Set<string>(),
      updatedAt: null,
      contrast: [],
      revision: {}
    };
    this.styleEl = document.createElement("style");
    this.bodyEl = document.createElement("div");
    this.bodyEl.className = "wrap";
    this.dialogEl = document.createElement("dialog");
  }

  connectedCallback() {
    this.applyStyleMode();
    loadFonts();
    this.applySectorFilter();
    this.root.append(this.styleEl, this.bodyEl, this.dialogEl);
    // Clic en el fondo o en × cierra; Esc lo resuelve <dialog>.
    this.dialogEl.addEventListener("click", (e) => {
      const target = e.target as HTMLElement;
      const step = target.closest<HTMLElement>("[data-go]");
      if (step) this.openDetail(step.dataset.go as string);
      else if (e.target === this.dialogEl || target.closest("[data-close]")) this.dialogEl.close();
    });
    this.bodyEl.addEventListener("click", (e) => this.handleClick(e));
    this.bodyEl.addEventListener("input", (e) => this.handleInput(e));
    this.render();

    // Complementarios: si no cargan, el detalle simplemente no los muestra.
    const extra = <T>(file: string, save: (data: T) => void) =>
      SCRIPT_URL &&
      fetch(new URL(file, SCRIPT_URL).href)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d && save(d))
        .catch(() => {});
    extra<ContrastSource[]>("contraste.json", (c) => (this.state.contrast = c));
    extra<Revision>("revision.json", (r) => (this.state.revision = r));

    fetchRemoteCriteria().then((result) => {
      this.state.data = result.data;
      this.state.dataSource = result.source;
      this.state.updatedAt = result.updatedAt;
      this.render();
    });
  }

  // shortcut: WebMCP no está disponible en el widget — el build IIFE no separa
  // en chunks, así que importarlo aquí volvía a sumar ~3 KB al bundle base
  // pasando el presupuesto de RNF-06 (<30 KB) para una función que hoy usa
  // casi nadie. Solo está activa en la página principal (src/App.tsx), sin
  // presupuesto de tamaño. Si WebMCP madura y se vuelve prioridad real,
  // reconsiderar con un entry point separado (build en formato "es").

  private applySectorFilter() {
    const sectorAttr = this.getAttribute("data-sector");
    if (!sectorAttr) return;
    const matches = SERVICES.filter((s) => normStr(s.sector).includes(normStr(sectorAttr)));
    if (matches.length > 0) {
      this.state.visibleServices = matches;
      this.state.activeSvc = matches[0].key;
    }
  }

  private applyStyleMode() {
    const mode = (this.getAttribute("data-style") || "default").toLowerCase();
    const vars: Record<string, string> = { ...DEFAULT_VARS };

    if (mode === "heredado") {
      const cs = getComputedStyle(document.body);
      const text = cs.color;
      const bg = cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)" ? cs.backgroundColor : "#ffffff";
      if (isReadablePair(text, bg)) {
        vars["--w-text"] = text;
        vars["--w-bg"] = bg;
        if (cs.fontFamily) vars["--w-font"] = cs.fontFamily;
      }
      // si no es legible, se conserva el estilo por defecto (RF-14)
    }
    if (mode !== "heredado") {
      const text = this.getAttribute("data-color-text");
      const bg = this.getAttribute("data-color-bg");
      const primary = this.getAttribute("data-color-primary");
      const font = this.getAttribute("data-font");
      const radius = this.getAttribute("data-radius");
      if (isReadablePair(text, bg)) {
        vars["--w-text"] = text as string;
        vars["--w-bg"] = bg as string;
      }
      if (primary) vars["--w-primary"] = primary;
      if (font) vars["--w-font"] = font;
      if (radius) vars["--w-radius"] = radius;
    }

    const primary = vars["--w-primary"];
    vars["--w-on-primary"] = isReadablePair("#ffffff", primary) ? "#ffffff" : "#111111";

    const cssVars = Object.entries(vars)
      .map(([k, v]) => `${k}:${v};`)
      .join("");
    this.styleEl.textContent = `:host{${cssVars}}` + WIDGET_CSS;
  }

  private currentList(): Criterion[] {
    const list = this.state.data[this.state.activeSvc] || [];
    const q = this.state.search.toLowerCase().trim();
    return list.filter((r) => {
      if (r.auto && !this.state.auto.has(r.auto)) return false;
      if (q) {
        const blob = [r.id, r.capa, r.item, r.que, r.norma, r.fuente].join(" ").toLowerCase();
        if (!q.split(/\s+/).filter(Boolean).every((k) => blob.includes(k))) return false;
      }
      return true;
    });
  }

  private handleClick(e: Event) {
    const target = e.target as HTMLElement;
    const hit = (sel: string) => target.closest<HTMLElement>(sel);
    const tab = hit("[data-tab]");
    if (tab) {
      this.state.activeSvc = tab.dataset.tab as string;
      this.state.openThemes.clear();
      this.render();
    } else if (hit("[data-chip]")) {
      const level = hit("[data-chip]")!.dataset.chip as string;
      const next = new Set(this.state.auto);
      if (next.has(level)) next.delete(level);
      else next.add(level);
      this.state.auto = next.size > 0 ? next : new Set(AUTO_LEVELS);
      this.render();
    } else if (hit("[data-theme-name]")) {
      const name = hit("[data-theme-name]")!.dataset.themeName as string;
      if (!this.state.openThemes.delete(name)) this.state.openThemes.add(name);
      this.render();
    } else if (hit("[data-row-id]")) {
      this.openDetail(hit("[data-row-id]")!.dataset.rowId as string);
    } else if (hit("[data-export]")) {
      this.exportCsv();
    }
  }

  private handleInput(e: Event) {
    const target = e.target as HTMLInputElement;
    if (target.matches("[data-search]")) {
      this.state.search = target.value;
      this.render();
      const input = this.root.querySelector<HTMLInputElement>("[data-search]");
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    }
  }

  private openDetail(id: string) {
    const list = this.currentList();
    const i = list.findIndex((c) => c.id === id);
    if (i < 0) return;
    const r = list[i];
    const href = safeHref(r.enlace_norma);
    const step = (other: Criterion | undefined, label: string) =>
      other ? `<button class="step" data-go="${escapeHtml(other.id)}">${label}</button>` : "<span></span>";
    const review = this.state.revision[r.id];
    const sources = this.state.contrast.filter((c) => c.criterios.includes(r.id));
    this.dialogEl.setAttribute("aria-label", r.item);
    this.dialogEl.innerHTML = `
      <header class="modal-head">
        <button class="close" data-close aria-label="Cerrar">×</button>
        <div class="kicker">${escapeHtml(r.capa)}</div>
        <h3>${escapeHtml(r.item)}</h3>
        <span class="code">${escapeHtml(r.id)}</span>
        ${isExclusive(r) ? `<span class="only">Exclusivo de este tipo de proyecto</span>` : ""}
      </header>
      <div class="modal-body">
        <section class="lead"><h4>Criterio final</h4><p>${highlightNorms(r.que)}</p></section>
        <div class="cols">
          <section><h4>Base normativa</h4>${bullets(r.norma)}
            ${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">Ver norma oficial ↗</a>` : ""}
          </section>
          <section><h4>Dónde se comprueba</h4>${bullets(r.fuente)}</section>
        </div>
        ${
          sources.length
            ? `<section class="contrast"><h4>Contraste externo sugerido</h4><ul>${sources
                .map((c) => `<li><b>${escapeHtml(c.fuente)}:</b> ${escapeHtml(c.permite)} (${escapeHtml(c.acceso)})</li>`)
                .join("")}</ul></section>`
            : ""
        }
        ${
          r.auto
            ? `<div class="review ${autoClass(r.auto)}"><strong>Revisión: ${escapeHtml(r.auto)}.</strong> ${escapeHtml(AUTO_HELP[r.auto])}</div>`
            : ""
        }
        ${review ? `<p class="history"><b>Estado de revisión:</b> ${escapeHtml(review.estado)}<br><b>Origen:</b> ${escapeHtml(review.origen)}</p>` : ""}
      </div>
      <footer class="modal-foot">
        ${step(list[i - 1], "← Anterior")}<span>${i + 1} de ${list.length}</span>${step(list[i + 1], "Siguiente →")}
      </footer>`;
    if (!this.dialogEl.open) this.dialogEl.showModal();
  }

  /** Exporta lo que se está viendo: tipo de proyecto, búsqueda y filtros aplicados. */
  private exportCsv() {
    const url = URL.createObjectURL(new Blob([toCsv(this.currentList())], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `criterios-${this.state.activeSvc}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private render() {
    const showHeader = this.getAttribute("data-header") !== "hide";
    const { visibleServices, activeSvc, data, dataSource, search, updatedAt } = this.state;
    const list = this.currentList();
    const all = data[activeSvc] || [];
    const current = visibleServices.find((s) => s.key === activeSvc) ?? visibleServices[0];
    const types = visibleServices.filter((s) => sectorOf(s) === sectorOf(current));
    const sectors = [...new Set(visibleServices.map(sectorOf))];
    const button = (key: string, label: string, active: boolean) =>
      `<button data-tab="${escapeHtml(key)}" class="pick${active ? " active" : ""}" aria-pressed="${active}">${label}</button>`;

    const sectorRow = sectors
      .map((sector) => {
        const active = sector === sectorOf(current);
        const key = active ? activeSvc : visibleServices.find((s) => sectorOf(s) === sector)!.key;
        return button(key, `${escapeHtml(SECTOR_NAMES[sector] ?? sector)}<small>${escapeHtml(sector)}</small>`, active);
      })
      .join("");
    const typeRow = types.map((s) => button(s.key, escapeHtml(s.label), s.key === activeSvc)).join("");

    // Las tarjetas resumen el tipo de proyecto y sirven de filtro.
    const stats = AUTO_LEVELS.map((level) => {
      const on = this.state.auto.has(level);
      return `<button data-chip="${level}" class="stat ${autoClass(level)}${on ? " active" : ""}" aria-pressed="${on}">
        <b>${all.filter((r) => r.auto === level).length}</b><span>${level}</span><small>${escapeHtml(AUTO_HELP[level])}</small>
      </button>`;
    }).join("");

    const themes = [...new Set(list.map((r) => r.capa))]
      .map((name, i) => {
        const rows = list.filter((r) => r.capa === name);
        // Se abre el primero por defecto, y todos mientras se busca.
        const open = search ? true : this.state.openThemes.has(name) !== (i === 0);
        return `<section class="theme${open ? " open" : ""}">
          <button class="theme-head" data-theme-name="${escapeHtml(name)}" aria-expanded="${open}">
            <i>${i + 1}</i><span>${escapeHtml(name)}</span><em>${rows.length} ${open ? "▴" : "▾"}</em>
          </button>
          ${
            open
              ? rows
                  .map(
                    (r) => `<button class="row ${autoClass(r.auto)}" data-row-id="${escapeHtml(r.id)}">
                      <span class="main">
                        <strong>${mark(r.item, search)}</strong>
                        <span class="excerpt">${mark(r.que, search)}</span>
                        <span class="meta"><span class="code">${escapeHtml(r.id)}</span>${isExclusive(r) ? `<span class="only">Exclusivo</span>` : ""}</span>
                      </span>
                      <span class="side"><span class="badge ${autoClass(r.auto)}">${escapeHtml(r.auto)}</span><span class="more">Ver detalle →</span></span>
                    </button>`
                  )
                  .join("")
              : ""
          }
        </section>`;
      })
      .join("");

    const statusLine =
      dataSource === "loading"
        ? "Cargando criterios…"
        : dataSource === "cache"
          ? "Sin conexión con la fuente en vivo; mostrando la última copia guardada."
          : dataSource === "seed"
            ? "No se pudieron cargar los criterios. Intente nuevamente más tarde."
            : `Mostrando ${list.length} de ${all.length} criterios.`;

    this.bodyEl.innerHTML = `
      ${
        showHeader
          ? `<header class="top">
              <h2>Observatorio de Criterios Técnicos</h2>
              <p>Universidad del Pacífico · DGPMI–MEF${updatedAt ? ` · Actualizado al ${escapeHtml(formatBusinessDate(updatedAt))}` : ""}</p>
            </header>`
          : ""
      }
      <div class="content">
        <div class="picks sectors">${sectorRow}</div>
        <p class="scope">${escapeHtml(SECTOR_INFO[sectorOf(current)]?.alcance ?? "")}</p>
        ${types.length > 1 ? `<div class="picks types">${typeRow}</div>` : ""}
        <div class="stats">${stats}</div>
        <div class="controls">
          <input data-search class="search" type="search" placeholder="Buscar por palabra o norma…" aria-label="Buscar criterios" value="${escapeHtml(search)}" />
          <button class="export" data-export${list.length ? "" : " disabled"}>⤓ Exportar a Excel (CSV)</button>
        </div>
        <div class="status">${escapeHtml(statusLine)}</div>
        ${themes || `<div class="empty">${all.length ? "Sin resultados para los filtros aplicados." : ""}</div>`}
        <div class="brand">Fuente: Observatorio de Criterios Técnicos · Universidad del Pacífico · DGPMI-MEF</div>
      </div>
    `;
  }
}

const WIDGET_CSS = `
  :host { display: block; font-family: var(--w-font); color: var(--w-text); background: var(--w-bg); line-height: 1.45; text-align: left; }
  * { box-sizing: border-box; }
  button { font: inherit; color: inherit; cursor: pointer; }
  button:focus-visible, input:focus-visible, a:focus-visible { outline: 2px solid #3b82f6; outline-offset: -2px; }
  .wrap { border: 1px solid var(--w-line); border-radius: 8px; overflow: hidden; container-type: inline-size; }
  .top { background: var(--w-primary); color: var(--w-on-primary); padding: 18px 20px; }
  .top h2 { font-family: var(--w-serif); font-size: 21px; font-weight: 600; margin: 0 0 2px; }
  .top p { margin: 0; font-size: 12px; opacity: 0.8; }
  .content { padding: 16px 20px; }
  .picks { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; margin-bottom: 10px; }
  .pick { padding: 9px 12px; font-size: 13px; font-weight: 600; text-align: left; background: var(--w-bg);
    border: 1px solid var(--w-line); border-radius: var(--w-radius); }
  .pick small { display: block; font-size: 11px; font-weight: 400; opacity: 0.7; }
  .pick.active { background: var(--w-primary); border-color: var(--w-primary); color: var(--w-on-primary); }
  .modal-body .history { margin-top: 12px; font-size: 12px; color: var(--w-muted); }
  .scope { margin: 0 0 10px; font-size: 12px; color: var(--w-muted); }
  .contrast { margin-top: 14px; }
  .contrast ul { margin: 0; padding-left: 16px; }
  .types { display: flex; flex-wrap: wrap; }
  .types .pick { border-radius: 999px; padding: 6px 14px; }
  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 4px 0 12px; }
  .stat { display: grid; grid-template-columns: auto 1fr; column-gap: 8px; align-items: center; text-align: left; padding: 10px 12px;
    background: var(--w-bg); border: 1px solid var(--w-line); border-top: 4px solid var(--w-line); border-radius: var(--w-radius); opacity: 0.5; }
  .stat.active { opacity: 1; }
  .stat b { font-family: var(--w-serif); font-size: 26px; font-weight: 700; line-height: 1; }
  .stat span { font-size: 13px; font-weight: 600; }
  .stat small { grid-column: 1 / -1; font-size: 11px; color: var(--w-muted); margin-top: 4px; }
  .stat.active.automatica { border-top-color: #2f855a; }
  .stat.active.parcial { border-top-color: #c98a12; }
  .stat.active.solo { border-top-color: #64748b; }
  .controls { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 6px; }
  .search { flex: 1; min-width: 180px; padding: 9px 12px; font: inherit; font-size: 13px; border: 1px solid var(--w-line);
    border-radius: var(--w-radius); background: var(--w-soft); color: var(--w-text); }
  .export { font-size: 12px; font-weight: 600; padding: 8px 14px; background: var(--w-bg); border: 1px solid var(--w-primary);
    border-radius: var(--w-radius); }
  .export:disabled { opacity: 0.4; cursor: default; }
  .status { font-size: 11px; color: var(--w-muted); margin-bottom: 8px; }
  .theme { border: 1px solid var(--w-line); border-radius: var(--w-radius); margin-bottom: 8px; overflow: hidden; }
  .theme-head { display: flex; width: 100%; align-items: center; gap: 10px; padding: 11px 12px; text-align: left; border: none;
    background: var(--w-soft); font-size: 13px; font-weight: 700; }
  .theme-head i { flex: none; width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; font-style: normal;
    font-size: 11px; background: var(--w-primary); color: var(--w-on-primary); }
  .theme-head span { flex: 1; }
  .theme-head em { font-style: normal; font-weight: 400; color: var(--w-muted); }
  .row { display: flex; width: 100%; gap: 14px; text-align: left; padding: 12px 14px; background: var(--w-bg); border: none;
    border-top: 1px solid var(--w-line); border-left: 4px solid var(--w-line); }
  .row:hover { background: var(--w-soft); }
  .row.automatica { border-left-color: #2f855a; }
  .row.parcial { border-left-color: #c98a12; }
  .row.solo { border-left-color: #64748b; }
  .main { flex: 1; min-width: 0; }
  .main strong { display: block; font-size: 13.5px; font-weight: 600; }
  .excerpt { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 12px;
    color: var(--w-muted); margin-top: 3px; }
  .meta { display: flex; gap: 8px; align-items: center; margin-top: 6px; }
  .side { display: flex; flex-direction: column; align-items: flex-end; justify-content: space-between; gap: 8px; }
  .more { font-size: 11px; font-weight: 600; white-space: nowrap; color: var(--w-muted); }
  .row:hover .more { color: var(--w-text); }
  .code { font-family: ui-monospace, monospace; font-size: 10.5px; opacity: 0.7; }
  .only { font-size: 10px; font-weight: 700; padding: 1px 7px; border-radius: 999px; background: var(--w-dif-bg); color: #7a4f00;
    border: 1px solid var(--w-dif-line); }
  .badge { font-size: 10.5px; padding: 3px 8px; border-radius: 999px; font-weight: 700; white-space: nowrap; }
  .automatica.badge, .review.automatica { background: var(--w-ok-bg); color: var(--w-ok-fg); }
  .parcial.badge, .review.parcial { background: var(--w-cond-bg); color: var(--w-cond-fg); }
  .solo.badge, .review.solo { background: var(--w-rec-bg); color: var(--w-rec-fg); }
  mark { background: #fde68a; color: #1f2933; padding: 0 1px; }
  dialog { width: min(760px, calc(100vw - 24px)); max-height: 88vh; padding: 0; border: none; border-radius: 10px; overflow: auto;
    background: var(--w-bg); color: var(--w-text); box-shadow: 0 24px 60px rgba(0,0,0,0.35); }
  dialog::backdrop { background: rgba(15, 23, 42, 0.6); }
  .modal-head { position: relative; background: var(--w-primary); color: var(--w-on-primary); padding: 20px 56px 16px 24px; }
  .kicker { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.75; }
  .modal-head h3 { font-family: var(--w-serif); font-size: 20px; font-weight: 600; margin: 6px 0 8px; }
  .modal-head .only { margin-left: 8px; }
  .close { position: absolute; top: 12px; right: 14px; width: 30px; height: 30px; font-size: 20px; line-height: 1; border: none;
    border-radius: 50%; background: rgba(127,127,127,0.3); color: inherit; }
  .modal-body { padding: 18px 24px; font-size: 13px; line-height: 1.6; }
  .modal-body h4 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--w-muted); margin: 0 0 6px; }
  .modal-body p { margin: 0; }
  .lead { font-size: 15px; margin-bottom: 16px; }
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .cols section { background: var(--w-soft); border: 1px solid var(--w-line); border-radius: var(--w-radius); padding: 12px 14px; }
  .cols ul { margin: 0; padding-left: 16px; }
  .cols li { margin-bottom: 6px; }
  .modal-body a { display: inline-block; margin-top: 6px; color: inherit; font-weight: 600; }
  .review { margin-top: 14px; padding: 10px 14px; border-radius: var(--w-radius); }
  .modal-foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 12px 24px;
    border-top: 1px solid var(--w-line); font-size: 12px; color: var(--w-muted); }
  .step { font-size: 12px; font-weight: 600; padding: 6px 12px; background: var(--w-bg); color: var(--w-text);
    border: 1px solid var(--w-line); border-radius: var(--w-radius); }
  .empty { text-align: center; color: var(--w-muted); padding: 16px; }
  .brand { margin-top: 8px; font-size: 10px; color: var(--w-muted); border-top: 1px solid var(--w-line); padding-top: 6px; }
  @container (max-width: 560px) {
    .content, .top { padding-left: 12px; padding-right: 12px; }
    .sectors { grid-template-columns: 1fr 1fr; }
    .stat { display: block; padding: 8px; text-align: center; }
    .stat span { display: block; font-size: 11px; margin-top: 2px; }
    .stat small { display: none; }
    .side .more { display: none; }
  }
  @media (max-width: 600px) { .cols { grid-template-columns: 1fr; } }
`;

if (!customElements.get("checklist-expedientes")) {
  customElements.define("checklist-expedientes", ChecklistExpedientesElement);
}
