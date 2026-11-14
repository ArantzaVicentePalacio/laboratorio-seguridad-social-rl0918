import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {databaseFor} from '../netlify/database.mjs';
const pg=new PGlite();
await pg.exec(fs.readFileSync('netlify/database/migrations/202611140001_initial.sql','utf8'));
await pg.exec(fs.readFileSync('netlify/database/migrations/202611140002_teacher_profiles.sql','utf8'));
const client={async query(sql,args){
  const r=await pg.query(sql,args);
  return {...r,rowCount:r.affectedRows,fields:r.fields?.map(f=>({...f,dataTypeID:f.dataTypeID || f.dataType}))};
}};
const db=databaseFor(client);
db.batch=async statements=>{
  await pg.exec('BEGIN');
  try {const out=[];for(const s of statements)out.push(await s.run());await pg.exec('COMMIT');return out;}
  catch(e){await pg.exec('ROLLBACK');throw e;}
};
// Reutiliza los recorridos completos del servidor con el motor PostgreSQL.
for(const filename of ['server/test-service.mjs','server/test-assessment.mjs']) {
  let source=fs.readFileSync(filename,'utf8');
  const begin=source.indexOf('const sqlite=');
  const end=source.indexOf('const teacher=');
  if(begin<0||end<begin)throw Error('No se localiza la preparación de '+filename);
  source=source.slice(0,begin)+'const db=globalThis.netlifyTestDB;\n'+source.slice(end);
  source=source.replace(/db.batch=async statements=>\{[^\n]+\};?/,'');
  const path='server/.netlify-test-'+filename.split('/').pop();
  globalThis.netlifyTestDB=db;
  fs.writeFileSync(path,source);
  try { await import('../'+path+'?run='+Date.now()); }
  finally {fs.unlinkSync(path);}
  // Cada recorrido trabaja sobre una base vacía.
  await pg.exec('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  await pg.exec(fs.readFileSync('netlify/database/migrations/202611140001_initial.sql','utf8'));
await pg.exec(fs.readFileSync('netlify/database/migrations/202611140002_teacher_profiles.sql','utf8'));
}
await pg.close();
console.log('Adaptación PostgreSQL verificada.');
