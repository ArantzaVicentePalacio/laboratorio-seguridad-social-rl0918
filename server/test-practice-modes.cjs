const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const nodes = new Map(),
  storage = new Map();
const node = () => ({
  innerHTML: "",
  textContent: "",
  hidden: false,
  disabled: false,
  setAttribute() {},
});
const get = (s) => {
  if (!nodes.has(s)) nodes.set(s, node());
  return nodes.get(s);
};
const sandbox = {
  console,
  crypto,
  Blob,
  URL,
  location: { hash: "#inicio" },
  setTimeout,
  clearTimeout,
  localStorage: {
    getItem: (k) => storage.get(k) || null,
    setItem: (k, v) => storage.set(k, v),
  },
  document: {
    querySelector: get,
    querySelectorAll: () => [],
    getElementById: (id) => get("#" + id),
  },
  fetch: () => {
    throw Error("unexpected network");
  },
};
vm.createContext(sandbox);
const app = fs.readFileSync("public/aula/app.js", "utf8");
vm.runInContext(
  fs.readFileSync("public/aula/account.js", "utf8") +
    app.slice(0, app.indexOf("window.addEventListener")) +
    ';route=()=>{};var assessmentUI={id:"",record:null};',
  sandbox,
);
const run = (code) => vm.runInContext(code, sandbox);
const check = () => nodes.get("#account-strip").innerHTML;
(async () => {
  run("cloud.draw()");
  assert(check().includes("Práctica local"));
  assert(check().includes("Solo en este navegador"));
  assert(check().includes("Cambiar modalidad"));
  run('state={history:[{id:"local",result:"Completado"}],drafts:{}};save()');
  assert(storage.has("aulaTGSS-v1"));
  run('cloud.user={id:"u",name:"Ana",email:"ana@example.com"};cloud.draw()');
  assert(check().includes("Práctica local"));
  run(
    'cloud.active=true;cloud.memberships=[{id:"g1",name:"RL0918 <grupo>",status:"approved"},{id:"g2",name:"Grupo 2",status:"approved"},{id:"p",name:"Pendiente",status:"pending"}];cloud.draw()',
  );
  assert(check().includes("Cuenta personal"));
  assert(check().includes("Progreso privado"));
  assert(!check().includes("RL0918 &lt;grupo&gt;"));
  assert(!check().includes('value="p"'));
  const calls = [];
  sandbox.captureCall = (path, body) => calls.push({ path, body });
  run(
    'state={history:[{id:"personal"}],drafts:{c:{values:{n:"1"}}}};cloud.dirty.add("c");api=async(path,body)=>{captureCall(path,body);return path==="draft"?{version:1}:{history:[{id:"group-one"}],drafts:{}}}',
  );
  await run('cloud.changeScope("g1")');
  assert.equal(
    calls[0].body.scope,
    "",
    "guardar pendiente en el espacio personal antes del cambio",
  );
  assert.equal(run("cloud.scope"), "g1");
  assert.equal(run("state.history[0].id"), "group-one");
  assert(check().includes("Grupo docente"));
  assert(check().includes("Visible para la docente"));
  assert(check().includes("RL0918 &lt;grupo&gt;"));
  assert(storage.has("aulaTGSS-account-u-g1"));
  run('api=async()=>{throw Error("Fallo de red")};cloud.versions={c:7}');
  await assert.rejects(run('cloud.changeScope("g2")'), /Fallo de red/);
  assert.equal(run("cloud.scope"), "g1", "un fallo no debe cambiar el destino");
  assert.equal(run("state.history[0].id"), "group-one");
  assert.equal(run("cloud.versions.c"), 7);
  assert.equal(run("cloud.switching"), false);
  await assert.rejects(
    run('cloud.changeScope("p")'),
    /todavía no está aceptado/,
  );
  run("cloud.inflight=true");
  await assert.rejects(run('cloud.changeScope("")'), /Espere|Espera/);
  run("cloud.inflight=false");
  run('api=async()=>({history:[{id:"personal-return"}],drafts:{}})');
  await run('cloud.changeScope("")');
  assert.equal(run("state.history[0].id"), "personal-return");
  assert(check().includes("Cuenta personal"));
  run('cloud.scope="g1";cloud.memberships[0].closed=true;cloud.draw()');
  assert(check().includes("Solo consulta"));
  assert.equal(run("cloud.readOnly()"), true);
  run(
    'location.hash="#entrega/a1";assessmentUI={id:"a1",record:{activity:{id:"a1",title:"Actividad 1",group_id:"g2"}}};cloud.scope="";cloud.draw()',
  );
  assert(check().includes("Entrega docente"));
  assert(check().includes("Grupo 2"));
  assert(check().includes("Volver a la consola"));
  assert(!check().includes("<select"));
  run('location.hash="#inicio";cloud.blocked=true;cloud.draw()');
  assert(check().includes("Acceso sin verificar"));
  assert(check().includes("Recarga para verificar"));
  const before = storage.size;
  run("save()");
  assert.equal(storage.size, before, "no escribir estado no verificado");
  run(
    'cloud.blocked=false;cloud.active=false;localStorage.setItem=()=>{throw Error("quota")};save()',
  );
  assert(
    nodes.get(".status").textContent.includes("Guardado local no disponible"),
  );
  console.log(
    "Modos: local, personal, grupo, entrega, cierre, errores de guardado, cambios atómicos, bloqueo de cambios concurrentes y conservación del historial comprobados.",
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
