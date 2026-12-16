// La casilla "exclusivos" depende de que el catálogo en vivo reconozca las parejas.
import assert from "node:assert";
import { test } from "bun:test";
import { fetchRemoteServices } from "../src/data/remoteServices";

test("el catálogo en vivo reconoce las tipologías pareja", async () => {
const { services, source } = await fetchRemoteServices();
if (source !== "remote") return; // sin URL del Sheet no hay catálogo en vivo que probar
assert.deepEqual(services.filter((s) => s.par).map((s) => `${s.key}:${s.par}`), [
  "eess-c:eess-m", "eess-m:eess-c", "san-c:san-a", "san-a:san-c", "via-m:via-r", "via-r:via-m"
]);
});
