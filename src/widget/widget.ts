// Widget embebible framework-free: web component sin React ni
// Tailwind, para que el bundle quepa en el presupuesto de 30 KB. Reutiliza la
// misma capa de datos (fetch + caché + fallback) que la página principal.
import { SERVICES, SECTOR_NAMES, SECTOR_INFO, sectorOf } from "../domain/catalog";
import { AUTO_LEVELS, AUTO_HELP, type Criterion, type ContrastSource, type Revision } from "../domain/criteria";
import { normStr } from "../data/normalize";
import { fetchRemoteCriteria, type DataSource } from "../data/remoteCriteria";
import { WIDGET_CSS } from "./styles";
import { isReadablePair } from "./contrast";
import { registerWebMcpTools } from "../agents/webmcp";
import { toCsv } from "../domain/csv";
import { formatBusinessDate, splitItems, NORM_PATTERN } from "../domain/format";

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
  private unregisterTools = () => {};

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
      // Solo si el sitio anfitrión lo pide: <checklist-expedientes webmcp>.
      if (this.hasAttribute("webmcp")) {
        this.unregisterTools();
        this.unregisterTools = registerWebMcpTools(result.data, this.state.visibleServices);
      }
      this.render();
    });
  }

  disconnectedCallback() {
    this.unregisterTools();
  }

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
      // si no es legible, se conserva el estilo por defecto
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



if (!customElements.get("checklist-expedientes")) {
  customElements.define("checklist-expedientes", ChecklistExpedientesElement);
}
