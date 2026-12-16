// La casilla "exclusivos" depende de que el catálogo en vivo reconozca las parejas.
import assert from "node:assert";
import { fetchRemoteServices } from "../src/data/remoteServices";

const { services, source } = await fetchRemoteServices();
assert.equal(source, "remote");
assert.deepEqual(services.filter((s) => s.par).map((s) => `${s.key}:${s.par}`), [
  "eess-c:eess-m", "eess-m:eess-c", "san-c:san-a", "san-a:san-c", "via-m:via-r", "via-r:via-m"
]);
console.log("parejas OK");
