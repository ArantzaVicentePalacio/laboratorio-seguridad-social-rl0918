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
  ]
    .map((f) => fs.readFileSync(p + f, "utf8"))
    .join("\n") + app.slice(0, app.indexOf("window.addEventListener")),
  sandbox,
);
let result = vm.runInContext("accountView()", sandbox);
assert(result.includes("Entrar con ChatGPT"));
assert(!result.includes('id="join-group"'));
vm.runInContext(
  "cloud.user={id:'a',email:'a@example.invalid',name:'<script>alert(1)</script>'};cloud.active=true;cloud.isTeacher=false;cloud.memberships=[{id:'g',name:'Grupo test',status:'pending'}];",
  sandbox,
);
result = vm.runInContext("accountView()", sandbox);
assert(result.includes('id="join-group"'));
assert(result.includes('id="enable-teacher"'));
assert(result.includes('id="sharing-confirmation"'));
assert(result.includes('no certifica su condición docente'));
assert(!result.includes("<script>"));
assert(result.includes("&lt;script&gt;"));
assert(result.includes("Pendiente de aceptación"));
vm.runInContext("cloud.isTeacher=true;", sandbox);
const teacherResult = vm.runInContext("accountView()", sandbox);
assert(teacherResult.includes("Gestión de grupos disponible"));
assert(teacherResult.includes('href="#docencia"'));
assert(teacherResult.includes("Crear o gestionar mis grupos"));
assert(!teacherResult.includes('id="enable-teacher"'));
vm.runInContext("cloud.isTeacher=false;", sandbox);
vm.runInContext(
  "teacherUI.students=[{user_id:'a',name:'A',email:'a@example.invalid',status:'approved'}];teacherUI.data={attempts:[{id:'event',user_id:'a',case_id:'inscripcion',result:'Completado',answers:'{}',details:'[]',reflection:'Texto de prueba',created_at:'2026-11-13T10:00:00Z',guidance_views:0,name:'A',feedback:''}],guidance:[]};renderTeacherSummary();renderTeacherAttempts();",
  sandbox,
);
assert(nodes["#teacher-summary"].innerHTML.includes("Por actividad y nivel"));
assert(nodes["#teacher-summary"].innerHTML.includes("1 / 350"));
assert(nodes["#teacher-attempts"].innerHTML.includes("Comentario docente"));
assert(
  vm
    .runInContext("csvCell('=HYPERLINK(\"http://test\")')", sandbox)
    .startsWith("\"'"),
);
console.log(
  "Interfaz de cuentas comprobada: acceso anónimo, matrícula pendiente, escape de texto, resumen por actividad/nivel, comentarios y CSV protegido.",
);
