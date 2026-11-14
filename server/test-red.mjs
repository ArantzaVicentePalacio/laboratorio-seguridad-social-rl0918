import assert from "node:assert/strict";
import { cases } from "./catalog.mjs";
import { assess } from "./validation.mjs";

const list = cases.filter((c) => c.group === "red-it");
assert.equal(cases.length, 385);
assert.equal(list.length, 35);
assert.deepEqual(
  Object.fromEntries(
    ["Inicial", "Intermedio", "Avanzado", "Síntesis"].map((l) => [
      l,
      list.filter((c) => c.level === l).length,
    ]),
  ),
  { Inicial: 10, Intermedio: 10, Avanzado: 10, Síntesis: 5 },
);
assert.equal(new Set(list.map((c) => c.id)).size, 35);

for (const c of list) {
  const draft = {
    act: c.act,
    values: Object.fromEntries(c.fields.map((f) => [f.id, f.value])),
    reflection: c.reflection
      ? "La regla temporal, el canal y los datos económicos determinan la solución propuesta."
      : "",
  };
  assert.deepEqual(
    assess(c, draft),
    [],
    c.id + " debe aceptar la solución preparada",
  );
  const wrong = structuredClone(draft);
  wrong.values.actuacion = c.fields
    .find((f) => f.id === "actuacion")
    .options.find(
      (v) => v !== c.fields.find((f) => f.id === "actuacion").value,
    );
  assert(
    assess(c, wrong).some((e) =>
      e.startsWith("Actuación empresarial que corresponde:"),
    ),
    c.id + " debe explicar una actuación incorrecta",
  );
  assert(c.legal.references.some((r) => r.kind === "Norma"));
  assert(c.legal.references.some((r) => r.kind === "Guía oficial"));
}

const value = (id, field) =>
  list.find((c) => c.id === id).fields.find((f) => f.id === field).value;
assert.equal(
  value("red-02", "plazo"),
  "Inmediato y, como máximo, 3 días hábiles desde la recepción de la baja",
);
assert.equal(
  value("red-03", "actuacion"),
  "No remitir un nuevo parte empresarial",
);
assert.equal(value("red-15", "dato_clave"), "Base reguladora diaria: 80,00 €");
assert.equal(value("red-16", "dato_clave"), "Base reguladora diaria: 102,00 €");
assert.equal(value("red-17", "dato_clave"), "Subsidio diario: 48,00 € (60 %)");
assert.equal(value("red-18", "dato_clave"), "Subsidio diario: 60,00 € (75 %)");
assert.equal(value("red-19", "dato_clave"), "Subsidio diario: 76,50 € (75 %)");
assert.equal(
  value("red-34", "dato_clave"),
  "Adaptar la lectura al diseño FIE 5.0",
);
console.log(
  "RED/SILTRA: 35 supuestos, progresión 10/10/10/5, circuito FIE/FDI, incidencias y cálculos comprobados.",
);
