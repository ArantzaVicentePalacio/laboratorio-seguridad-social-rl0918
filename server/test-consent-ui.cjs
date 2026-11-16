// Prueba de interfaz sin cuentas reales ni acceso a red.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const app = fs.readFileSync('public/aula/account.js', 'utf8');
const start = app.indexOf('function bindAccount() {');
const end = app.indexOf('\nfunction privacyView()', start);
assert(start >= 0 && end > start, 'No se encuentra la función de incorporación');
const elements = {};
function el(id) {
  return elements[id] ??= {
    value: '', checked: false, disabled: true, hidden: true,
    style: {display: 'none'}, textContent: '', children: [],
    addEventListener(event, fn) { this[event] = fn; },
    replaceChildren(...items) { this.children = items; },
  };
}
const calls = [];
const owner = {id:'grupo-ficticio', name:'Grupo de prueba', responsible:'Persona no verificada',notice:'No se certifica su condición docente.'};
const context = {
  $: (id) => ['#join-group','#joincode','#group-preview-info','#sharing-confirmation','#sharing-label','#send-group-request','#preview-group','#join-result'].includes(id) ? el(id) : null,
  document: {createElement() {return {textContent:'', children:[],appendChild(child){this.children.push(child);}};}},
  api: async (route, body) => {
    calls.push({route,body});
    if(route.startsWith('group-preview?')) return {...owner};
    if(route === 'join') return {status:'pending'};
    if(route === 'session') return {groups:[]};
    throw Error('Ruta no prevista: '+route);
  },
  cloud: {memberships:[],draw(){}},
  route(){}, notify(){},
};
vm.runInNewContext(app.slice(start,end)+'\nbindAccount();', context);
const code=el('#joincode'), consent=el('#sharing-confirmation'), send=el('#send-group-request');
code.value='CODIGO-FICTICIO';
async function submit() {await el('#join-group').onsubmit({preventDefault(){}});}
(async()=>{
  assert.equal(send.disabled,true,'El formulario comienza bloqueado');
  await submit();
  assert.equal(calls.filter(c=>c.route==='join').length,0,'No permite solicitar sin revisar el grupo');
  await el('#preview-group').onclick();
  assert.equal(consent.checked,false,'No se marca automáticamente el consentimiento');
  assert.equal(send.disabled,true,'La previsualización no implica aceptación');
  assert(el('#group-preview-info').children[0].children[0].textContent.includes(owner.responsible));
  assert.equal(el('#sharing-label').hidden,false,'Debe mostrar la explicación de datos compartidos');
  await submit();
  assert.equal(calls.filter(c=>c.route==='join').length,0,'No permite solicitar sin aceptación');
  consent.checked=true;
  consent.change();
  assert.equal(send.disabled,false,'Solo se habilita con aceptación');
  code.value='OTRO-CODIGO';
  code.input();
  assert.equal(send.disabled,true,'Cambiar el código invalida la aceptación');
  assert.equal(consent.checked,false);
  await submit();
  assert.equal(calls.filter(c=>c.route==='join').length,0);
  code.value='CODIGO-FICTICIO';
  await el('#preview-group').onclick();
  consent.checked=true;
  consent.change();
  await submit();
  const joins=calls.filter(c=>c.route==='join');
  assert.equal(joins.length,1);
  assert.equal(joins[0].body.acceptSharing,true);
  assert.equal(joins[0].body.previewGroupId,owner.id);
  console.log('Consentimiento UI: 8 controles superados; sin usuarios ni servicios externos.');
})().catch(e=>{console.error(e);process.exitCode=1});
