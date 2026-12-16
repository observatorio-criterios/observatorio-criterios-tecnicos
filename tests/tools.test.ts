import assert from "node:assert";
import { test } from "bun:test";
import { registerWebMcpTools } from "../src/agents/webmcp";
import { TOOLS } from "../src/agents/tools";
import { SERVICES } from "../src/domain/catalog";
import { INITIAL_DATA } from "../src/data/remoteCriteria";

test("WebMCP registra las herramientas, responde y se desregistra", () => {
  const registered: { tool: any; options: any }[] = [];
  (globalThis as any).document = {
    modelContext: { registerTool: (tool: any, options: any) => registered.push({ tool, options }) }
  };
  const unregister = registerWebMcpTools(INITIAL_DATA, SERVICES);
  assert.equal(registered.length, TOOLS.length);
  const run = (name: string, input: object) => JSON.parse(registered.find((r) => r.tool.name === name)!.tool.execute(input));
  assert.equal(run("obtener_checklist", { servicio: "eess-c" }).length, INITIAL_DATA["eess-c"].length);
  assert.deepEqual(run("obtener_criterio", { codigo: "MINSA-S1-01" }).aplica_a, ["eess-c", "eess-m"]);
  const sinTildes = run("buscar_criterios", { texto: "arqueologico CIRA", sector: "mtc" });
  assert(sinTildes.some((c: any) => c.codigo === "MTC-N4"));
  assert(registered[0].options.exposedTo.includes("https://expedientecheck.com"));
  unregister();
  assert(registered[0].options.signal.aborted);
  delete (globalThis as any).document;
});
