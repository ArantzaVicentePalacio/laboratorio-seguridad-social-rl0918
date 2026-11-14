import assert from 'node:assert/strict';
import {cases} from './catalog.mjs';
import {assess} from './validation.mjs';

const delta=cases.filter(c=>c.group==='delta');
assert.equal(delta.length,35);
assert.deepEqual(Object.fromEntries(['Inicial','Intermedio','Avanzado','Síntesis'].map(l=>[l,delta.filter(c=>c.level===l).length])),{Inicial:10,Intermedio:10,Avanzado:10,'Síntesis':5});
assert.equal(new Set(delta.map(c=>c.id)).size,35);

for(const c of delta){
 const draft={act:c.act,values:Object.fromEntries(c.fields.map(f=>[f.id,f.value])),reflection:c.reflection?'El dato decisivo determina el documento, el responsable y el plazo aplicable.':''};
 assert.deepEqual(assess(c,draft),[],`${c.id}: la solución preparada debe validar`);
 const wrong=structuredClone(draft);
 wrong.values.documento=c.fields[0].options.find(v=>v!==c.fields[0].value);
 assert(assess(c,wrong).some(e=>e.startsWith('Documento ordinario que corresponde:')),`${c.id}: debe detectar documento incorrecto`);
 assert(c.legal.references.some(r=>r.kind==='Norma'));
 assert(c.legal.references.some(r=>r.kind==='Guía oficial'));
}

assert.equal(delta.find(c=>c.id==='delta-03').fields.find(f=>f.id==='urgente').value,'No');
assert.equal(delta.find(c=>c.id==='delta-04').fields.find(f=>f.id==='urgente').value,'Sí');
assert.equal(delta.find(c=>c.id==='delta-06').fields.find(f=>f.id==='documento').value,'RATSB · Relación de accidentes sin baja');
assert.equal(delta.find(c=>c.id==='delta-33').fields.find(f=>f.id==='documento').value,'PAT y RATSB · Según la situación de cada persona');
console.log('Delt@: 35 supuestos, progresión 10/10/10/5, soluciones válidas, incidencias y reglas especiales comprobadas.');
