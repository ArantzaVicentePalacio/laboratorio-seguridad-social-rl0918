const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const nodes = {};
const node = () => ({
  innerHTML: "",
  textContent: "",
  hidden: false,
  attributes: {},
  setAttribute(k, v) {
    this.attributes[k] = v;
  },
  addEventListener() {},
});
const sandbox = {
  console,
  URL,
  Blob,
  structuredClone,
  crypto,
  localStorage: { getItem: () => null, setItem() {} },
  document: {
    querySelector: (s) => (nodes[s] ??= node()),
    querySelectorAll: () => [],
    getElementById: (s) => (nodes["#" + s] ??= node()),
  },
  location: { hash: "#cuenta" },
  setTimeout,
  clearTimeout,
  fetch: () => {
    throw Error("La prueba de renderizado no debe realizar peticiones.");
  },
};
vm.createContext(sandbox);
const p = "public/aula/",
  app = fs.readFileSync(p + "app.js", "utf8");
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
    "account.js",
    "assessment.js",
    "tutorial.js",
  ]
    .map((f) => fs.readFileSync(p + f, "utf8"))
    .join("\n") + app.slice(0, app.indexOf("window.addEventListener")),
  sandbox,
);

let result = vm.runInContext("tutorialView()", sandbox);
assert(result.includes("Descargar tutorial en PDF"));
assert(result.includes("Entregar actividad"));
vm.runInContext(
  "cloud.user={id:'a'};cloud.active=true;assessmentUI.record={activity:{id:'a1',title:'Actividad <script>',status:'published',grades_published:0,allow_hints:0,allow_late:0,max_attempts:2,rubric:standardRubric},cases:[],submissions:[],grade:null};assessmentUI.id='a1';renderStudentActivity()",
  sandbox,
);
assert(nodes["#app"].innerHTML.includes("novalidate"));
assert(nodes["#app"].innerHTML.includes("Entregar actividad"));
assert(!nodes["#app"].innerHTML.includes("<script>"));
assert(nodes["#app"].innerHTML.includes("&lt;script&gt;"));
assert.equal(
  vm.runInContext(
    "canWriteActivity({...assessmentUI.record,groupClosed:true})",
    sandbox,
  ),
  false,
);
assert.equal(
  vm.runInContext(
    "canWriteActivity({...assessmentUI.record,activity:{...assessmentUI.record.activity,grades_published:1}})",
    sandbox,
  ),
  false,
);
console.log(
  "Interfaz evaluable y tutorial: renderizado, escape de texto, entrega con incidencias y bloqueo por cierre/publicación.",
);
