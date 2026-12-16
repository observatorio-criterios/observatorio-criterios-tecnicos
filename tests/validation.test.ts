import assert from "node:assert";
import { test } from "bun:test";
import seed from "../src/data/criteria.json";
import revision from "../public/revision.json";
import { CRITERION_SCHEMA, toApiCriterion, type SheetRow } from "../src/domain/api";
import { SERVICES } from "../src/domain/catalog";
import { validateRows } from "../src/domain/validation";

const rows = seed.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, String(v)]))) as SheetRow[];

test("la matriz del repositorio es publicable y cumple el esquema", () => {
  assert.deepEqual(validateRows(rows, SERVICES), []);
  const api = toApiCriterion(rows[0], SERVICES, revision);
  assert.deepEqual(Object.keys(api), CRITERION_SCHEMA.required);
  assert.deepEqual(api.aplica_a, ["eess-c", "eess-m"]);
  assert.equal(api.diferencial, false);
});

test("una fila incompleta o repetida detiene la publicación", () => {
  const broken = [{ ...rows[0], base_normativa: "", automatizable: "Si" }, rows[0], { ...rows[1], servicio: "via-m" }];
  const errors = validateRows(broken, SERVICES).join("\n");
  for (const expected of ['falta "base_normativa"', '"automatizable" no válido', "código repetido", "no es del sector"])
    assert(errors.includes(expected), expected);
});
