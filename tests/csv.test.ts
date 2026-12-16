import assert from "node:assert";
import { test } from "bun:test";
import { toCsv } from "../src/domain/csv";

test("el CSV neutraliza fórmulas y escapa comillas", () => {
const csv = toCsv([{ id: "A-1", capa: "=1+1", item: 'dice "hola", ok', que: "línea1\nlínea2" } as any]);
assert(csv.startsWith("﻿"));
assert(csv.includes(`"'=1+1"`), "fórmula sin neutralizar");
assert(csv.includes(`"dice ""hola"", ok"`), "comillas sin escapar");
});
