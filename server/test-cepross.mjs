import assert from "node:assert/strict";
import { cases } from "./catalog.mjs";
import { assess } from "./validation.mjs";

const list = cases.filter((c) => c.group === "cepross");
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
      ? "La entidad responsable, la exposición y la fase del procedimiento justifican la solución."
      : "",
  };
  assert.deepEqual(assess(c, draft), [], `${c.id} debe validar su solución`);
  const wrong = structuredClone(draft);
  const field = c.fields.find((f) => f.id === "sujeto");
  wrong.values.sujeto = field.options.find((v) => v !== field.value);
  assert(
    assess(c, wrong).some((e) => e.startsWith("Sujeto que debe actuar:")),
    `${c.id} debe detectar un sujeto incorrecto`,
  );
  assert(c.legal.references.some((r) => r.kind === "Norma"));
  assert(c.legal.references.some((r) => r.kind === "Guía oficial"));
}

const value = (id, field) =>
  list.find((c) => c.id === id).fields.find((f) => f.id === field).value;
assert.equal(
  value("cepross-01", "sujeto"),
  "Entidad gestora o mutua que cubre las contingencias profesionales",
);
assert.match(value("cepross-03", "plazo"), /10 días hábiles/);
assert.match(value("cepross-04", "plazo"), /5 días hábiles/);
assert.match(value("cepross-06", "plazo"), /3 días hábiles/);
assert.equal(
  value("cepross-24", "canal"),
  "PANOTRATSS · patología no traumática causada o agravada por el trabajo",
);
assert.match(value("cepross-35", "resultado"), /Abrir en diez días/);
console.log(
  "CEPROSS: 35 supuestos, progresión 10/10/10/5, sujetos, plazos, cuadro, incidencias e investigación comprobados.",
);
