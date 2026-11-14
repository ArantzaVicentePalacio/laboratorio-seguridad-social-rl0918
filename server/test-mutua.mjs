import assert from 'node:assert/strict';
import {cases} from './catalog.mjs';
import {assess} from './validation.mjs';
const list = cases.filter(c => c.group === 'mutua');
assert.equal(list.length,35);
assert.deepEqual(['Inicial','Intermedio','Avanzado','Síntesis'].map(l=>list.filter(c=>c.level===l).length),[10,10,10,5]);
for (const c of list) {
  const draft={act:c.act,values:Object.fromEntries(c.fields.map(f=>[f.id,f.value])),reflection:'La cobertura y los hechos acreditados determinan el destinatario, la documentación y el procedimiento elegido.'};
  assert.deepEqual(assess(c,draft),[],c.id);
  for (const field of c.fields) {
    const wrong=structuredClone(draft);
    wrong.values[field.id]=field.options?.find(v=>v!==field.value) || 'Referencia errónea';
    assert(assess(c,wrong).length,c.id+' '+field.id);
  }
  assert(c.legal.references.every(r=>r.url.startsWith('https://www.boe.es/')));
}
const value=(n,id)=>list[n-1].fields.find(f=>f.id===id).value;
assert.equal(value(6,'destinatario'),'INSS');
assert.equal(value(7,'destinatario'),'Mutua docente A');
assert.equal(value(13,'control'),'10 días hábiles siguientes a la notificación del alta');
assert.equal(value(16,'control'),'Antelación mínima de 4 días hábiles');
assert.equal(value(18,'control'),'10 días hábiles desde la fecha fijada para el reconocimiento');
console.log('Mutua: 35 soluciones, 140 incidencias, niveles y competencias verificados.');
