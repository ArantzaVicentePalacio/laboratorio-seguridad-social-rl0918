import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import { cases as serverCases } from "./catalog.mjs";
import { assess as serverAssess } from "./validation.mjs";
const sandbox = {
  console,
  cloud: { active: false, key: () => "" },
  localStorage: { getItem: () => null },
  document: { querySelector: () => ({ textContent: "" }) },
};
vm.createContext(sandbox);
const appSource = fs.readFileSync("public/aula/app.js", "utf8");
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
  ]
    .map((f) => fs.readFileSync("public/aula/" + f, "utf8"))
    .join("\n") +
    appSource.slice(0, appSource.indexOf("window.addEventListener")) +
    ";globalThis.subject={cases,assess};",
  sandbox,
);
const INSS = "INSS",
  A = "Mutua docente A (ficticia)",
  B = "Mutua docente B (ficticia)",
  entities = [INSS, A, B];
for (const [cases, assess] of [
  [serverCases, serverAssess],
  [sandbox.subject.cases, sandbox.subject.assess],
]) {
  const solution = (c) => ({
    act: c.act,
    values: Object.fromEntries(c.fields.map((f) => [f.id, f.value])),
    reflection:
      "Justificación suficiente para comprobar las reglas de cobertura.",
  });
  for (const id of ["inscripcion", "inscripcion-17"]) {
    const c = cases.find((c) => c.id === id);
    for (const cp of entities)
      for (const it of entities) {
        const d = solution(c);
        Object.assign(d.values, { entidad_cp: cp, entidad_it: it });
        assert.equal(
          assess(c, d).length === 0,
          it === INSS || it === cp,
          `${id}: ${cp}/${it}`,
        );
      }
  }
  const reta = cases.find((c) => c.id === "inscripcion-03");
  for (const cp of entities)
    for (const it of entities)
      for (const cese of entities) {
        const d = solution(reta);
        Object.assign(d.values, { reta_cp: cp, reta_it: it, reta_cese: cese });
        assert.equal(
          assess(reta, d).length === 0,
          cp !== INSS && cp === it && cp === cese,
          `RETA: ${cp}/${it}/${cese}`,
        );
      }
  const province = cases.find((c) => c.id === "inscripcion-34");
  for (const c1 of entities)
    for (const c2 of entities)
      for (const v of entities) {
        const d = solution(province);
        Object.assign(d.values, {
          cp_castellon_1: c1,
          cp_castellon_2: c2,
          cp_valencia: v,
        });
        assert.equal(
          assess(province, d).length === 0,
          c1 === c2,
          `Provincia: ${c1}/${c2}/${v}`,
        );
      }
  const variation = cases.find((c) => c.id === "variacion-28");
  for (const e of entities) {
    const d = solution(variation);
    d.values.entidad_it_comun = e;
    assert.equal(assess(variation, d).length === 0, e !== B);
  }
}
console.log(
  "Cobertura: 150 combinaciones contrastadas en cliente y servidor. Opción válida, misma mutua, RETA obligatorio, ámbito provincial y cambio de IT común.",
);
