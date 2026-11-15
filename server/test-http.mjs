import assert from 'node:assert/strict';
import {cases} from './catalog.mjs';
const origin='http://127.0.0.1:4173';const nonce=Date.now();
const u={id:'http-test-student-'+nonce,email:'test-student@example.invalid'},t={id:'http-test-teacher-'+nonce,email:'vicente@uji.es'};
async function call(path,user,body,status=200){const r=await fetch(origin+'/api/'+path,{method:body===undefined?'GET':'POST',headers:{...(user?{'oai-authenticated-user-id':user.id,'oai-authenticated-user-email':user.email}:{}),...(body===undefined?{}:{Origin:origin,'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body)});const text=await r.text();assert.equal(r.status,status,path+' '+text.slice(0,300));try{return JSON.parse(text)}catch{throw Error(path+' no devuelve JSON: '+text.slice(0,500))}}
assert.equal((await call('session',null)).user,null);await call('progress',null,undefined,401);
await call('activate',u,{name:'Estudiante de prueba local'});await call('activate',t,{name:'Docente de prueba local'});
assert.equal((await call('session',t)).teacher,true);
const g=await call('teacher/groups',t,{name:'Prueba local · no es un grupo real'});await call('join',u,{code:g.code,previewGroupId:g.id,acceptSharing:true});await call('teacher/member',t,{groupId:g.id,userId:u.id,status:'approved'});
const c=cases[0],draft={act:c.act,values:Object.fromEntries(c.fields.map(f=>[f.id,f.value]))};
const d=await call('draft',u,{scope:g.id,caseId:c.id,draft,version:0});await call('complete',u,{scope:g.id,caseId:c.id,draft,version:d.version,requestId:crypto.randomUUID()});
assert.equal((await call('progress?scope='+g.id,u)).history.length,1);assert.equal((await call('progress',u)).history.length,0);assert.equal((await call('teacher/progress?group='+g.id,t)).attempts.length,1);
console.log('Integración HTTP con Worker, cabeceras de identidad y D1 local: registro, aceptación, sincronización y panel docente correctos. Datos exclusivamente ficticios.');
