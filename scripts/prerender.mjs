// Mete en dist/index.html la página ya dibujada, con la copia de la matriz del repo.
import assert from "node:assert";
import { readFileSync, writeFileSync, rmSync } from "node:fs";

const { render } = await import("../dist-ssr/prerender.js");
const html = readFileSync("dist/index.html", "utf8");
const empty = '<div id="root"></div>';
assert(html.includes(empty), "no se encontró #root vacío");
const body = render();
assert(body.includes('id="criterios"') && body.includes("MINSA-S1-01"), "la página prerenderizada no trae los criterios");
writeFileSync("dist/index.html", html.replace(empty, () => `<div id="root">${body}</div>`));
rmSync("dist-ssr", { recursive: true });
