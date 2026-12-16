// Mete en dist/index.html la página ya dibujada, con la copia de la matriz del repo.
import assert from "node:assert";
import { readFileSync, writeFileSync, rmSync } from "node:fs";

const { render } = await import("../../dist-ssr/prerender.js");
const html = readFileSync("dist/index.html", "utf8");
const empty = '<div id="root"></div>';
assert(html.includes(empty), "no se encontró #root vacío");
const body = render();
assert(body.includes('id="criterios"') && body.includes("MINSA-S1-01"), "la página prerenderizada no trae los criterios");
// Tabla completa para buscadores y clientes sin JavaScript (la página solo dibuja un tipo de proyecto).
const escape = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const columns = ["codigo", "sector", "item", "criterio", "base_normativa", "fuente_verificacion", "automatizable"];
const titles = ["Código", "Sector", "Ítem", "Criterio final", "Base normativa", "Fuente de verificación", "Automatizable"];
const rows = JSON.parse(readFileSync("src/data/criteria.json", "utf8"));
const row = (cells, tag) => `<tr>${cells.map((c) => `<${tag}>${escape(c)}</${tag}>`).join("")}</tr>`;
const table = `<noscript><table border="1"><caption>Todos los criterios técnicos</caption>${row(titles, "th")}${rows
  .map((r) => row(columns.map((c) => r[c]), "td"))
  .join("")}</table></noscript>`;
writeFileSync("dist/index.html", html.replace(empty, () => `<div id="root">${body}</div>\n${table}`));
rmSync("dist-ssr", { recursive: true });
