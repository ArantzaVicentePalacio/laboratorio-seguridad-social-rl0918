import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { cases } from "./catalog.mjs";
import { assess } from "./validation.mjs";
const list = cases.filter((c) => c.group === "sld");
assert.equal(cases.length, 385);
assert.equal(list.length, 35);
assert.deepEqual(
  ["Inicial", "Intermedio", "Avanzado", "Síntesis"].map(
    (l) => list.filter((c) => c.level === l).length,
  ),
  [10, 10, 10, 5],
);
assert.equal(new Set(cases.map((c) => c.id)).size, 385);
for (const c of list) {
  const draft = {
    act: c.act,
    values: Object.fromEntries(c.fields.map((f) => [f.id, String(f.value)])),
    reflection: c.reflection
      ? "La fase, los datos de cotización y la causa justifican la actuación descrita."
      : "",
  };
  assert.deepEqual(assess(c, draft), [], c.id);
  for (const f of c.fields) {
    const bad = structuredClone(draft);
    bad.values[f.id] =
      f.type === "select"
        ? f.options.find((v) => v !== f.value)
        : f.type === "number"
          ? String(Number(f.value) + 1)
          : "incorrecto";
    assert(
      assess(c, bad).some((e) => e.startsWith(f.label + ":")),
      `${c.id}: detectar ${f.id}`,
    );
  }
  assert(c.legal.references.some((r) => r.kind === "Norma"));
  assert(c.legal.references.some((r) => r.kind === "Guía oficial"));
}
const get = (id, f) =>
  list.find((c) => c.id === id).fields.find((x) => x.id === f).value;
assert.equal(get("sld-11", "base_cc"), 1800 + (2 * 1800) / 12);
assert.equal(get("sld-12", "cuota_empresa"), 3000 * 0.236);
assert.equal(get("sld-20", "mei_empresa"), 2000 * 0.0075);
assert.equal(get("sld-31", "base_cp"), 2100 + 3600 / 12 + 100);
assert.equal(get("sld-07", "limite"), "2026-11-29");
assert.equal(get("sld-08", "ingreso"), "2026-11-30");
for (const [n, code] of [
  [21, "L03"],
  [22, "L13"],
  [23, "L02"],
  [24, "L90"],
  [25, "L91"],
])
  assert(get(`sld-${n}`, "tipo").startsWith(code));
const sandbox = {
  console,
  location: { hash: "#progreso" },
  localStorage: { getItem: () => null },
  document: { querySelector: () => ({}) },
  cloud: { key: () => "", mode: () => ({kind:"local",title:"Solo en este navegador",visibility:"Práctica privada"}) },
};
vm.createContext(sandbox);
const app = fs.readFileSync("public/aula/app.js", "utf8");
vm.runInContext(
  [
    "original-cases.js",
    "bank.js",
    "legal-bank.js",
    "coverage.js",
    "delta-bank.js",
    "red-bank.js",
    "cepross-bank.js",
    "sld-bank.js",
    "desktop.js",
  ]
    .map((f) => fs.readFileSync("public/aula/" + f, "utf8"))
    .join("\n") + app.slice(0, app.indexOf("window.addEventListener")),
  sandbox,
);
assert(
  vm
    .runInContext(
      'inputField(cases.find(c=>c.id==="sld-11").fields.find(f=>f.id==="base_cc"),{values:{base_cc:2100}})',
      sandbox,
    )
    .includes('max="1000000"'),
);
assert(vm.runInContext("gestorView()", sandbox).includes("Consola de gestión"));
assert(
  vm.runInContext('moduleView("sld")', sandbox).includes("35 expedientes"),
);
assert(vm.runInContext("groupCards()", sandbox).includes("SLD / Cotización"));
assert.equal(
  vm.runInContext("KEY", sandbox),
  "aulaTGSS-v1",
  "conservar el historial local anterior",
);
console.log(
  "SLD: 35 casos, soluciones, errores por campo, cálculos, complementarias, navegación, progreso y compatibilidad del historial comprobados.",
);
