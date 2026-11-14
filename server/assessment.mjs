import {cases} from './catalog.mjs';
import {assess} from './validation.mjs';
const catalog=new Map(cases.map(c=>[c.id,c]));
const now=()=>new Date().toISOString();
const txt=(v,max=200)=>typeof v==='string'?v.trim().slice(0,max):'';
export const defaultRubric=[{id:'procedimiento',label:'Elección y secuencia del procedimiento',max:4,description:'Identifica el acto de encuadramiento adecuado y ordena las actuaciones y subsanaciones sin inventar hechos.'},{id:'datos',label:'Identificación y coherencia de los datos',max:2,description:'Distingue titular, NUSS, CCC, fechas y condiciones; detecta contradicciones y utiliza los documentos pertinentes.'},{id:'fundamento',label:'Fundamento jurídico y aplicación al caso',max:3,description:'Cita y aplica los preceptos pertinentes y delimita, cuando proceda, la jurisprudencia relevante.'},{id:'claridad',label:'Claridad y justificación de la solución',max:1,description:'Explica de forma ordenada y comprensible la decisión y sus límites.'}];
export async function assessmentAPI({path,request,url,body,db,user,fail,json,run,first,all,ownGroup,accessScope}){
 const teacherPath=path.startsWith('teacher/');
 const id=txt(body.activityId||url.searchParams.get('activity'),80);
 let activity=null;
 const getActivity=async()=>{const a=await first(db,'SELECT * FROM activities WHERE id=?',id);if(!a)fail(404,'Actividad no disponible.');if(teacherPath)await ownGroup(db,user,a.group_id);else {await accessScope(db,user,a.group_id,false);if(a.status==='draft')fail(404,'Actividad no disponible.');}return a};
 const decode=a=>({...a,rubric:JSON.parse(a.rubric),caseIds:JSON.parse(a.case_ids)});
 const config=b=>{
  const title=txt(b.title,180),instructions=txt(b.instructions,10000);if(!title)fail(400,'Indica el título de la actividad.');
  if(!Array.isArray(b.caseIds))fail(400,'Selecciona los supuestos.');const ids=[...new Set(b.caseIds)];if(!ids.length||ids.length>35||ids.some(id=>!catalog.has(id)))fail(400,'Selecciona entre 1 y 35 supuestos válidos.');
  const maxAttempts=Number(b.maxAttempts);if(!Number.isInteger(maxAttempts)||maxAttempts<1||maxAttempts>5)fail(400,'El número de entregas permitidas debe estar entre 1 y 5.');
  const rubric=b.rubric;if(!Array.isArray(rubric)||rubric.length!==4)fail(400,'La rúbrica debe contener cuatro criterios.');const clean=rubric.map((r,i)=>({id:'c'+(i+1),label:txt(r.label,120),max:Number(r.max),description:txt(r.description,1000)}));if(clean.some(r=>!r.label||!Number.isFinite(r.max)||r.max<=0||r.max>10||Math.abs(r.max*100-Math.round(r.max*100))>.000001)||Math.abs(clean.reduce((s,r)=>s+r.max,0)-10)>.00001)fail(400,'Los cuatro criterios deben tener peso positivo y sumar 10 puntos.');
  let dueAt=null;if(b.dueAt){if(typeof b.dueAt!=='string'||!Number.isFinite(Date.parse(b.dueAt)))fail(400,'Fecha límite no válida.');dueAt=new Date(b.dueAt).toISOString();}
  return {title,instructions,ids,maxAttempts,rubric:clean,dueAt,allowHints:b.allowHints?1:0,allowLate:b.allowLate?1:0};
 };
 const audit=(aid,event,data)=>db.prepare('INSERT INTO assessment_audit(id,activity_id,actor_id,event,data,created_at) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),aid,user.userId,event,JSON.stringify(data),now());
 if(path==='teacher/activities'){
  const g=await ownGroup(db,user,txt(body.groupId||url.searchParams.get('group'),80));
  if(request.method==='GET')return json({activities:(await all(db,'SELECT a.*,(SELECT count(DISTINCT user_id) FROM submissions s WHERE s.activity_id=a.id) AS students_submitted FROM activities a WHERE group_id=? ORDER BY created_at DESC',g.id)).map(decode)});
  if(request.method==='POST'){
   if(g.closed)fail(409,'Reabre el grupo antes de crear actividades.');const c=config(body),aid=crypto.randomUUID(),stamp=now();
   await db.batch([db.prepare('INSERT INTO activities(id,group_id,title,instructions,status,case_ids,case_snapshot,rubric,max_attempts,allow_hints,allow_late,due_at,grades_published,version,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)').bind(aid,g.id,c.title,c.instructions,'draft',JSON.stringify(c.ids),JSON.stringify(c.ids.map(id=>catalog.get(id))),JSON.stringify(c.rubric),c.maxAttempts,c.allowHints,c.allowLate,c.dueAt,stamp),audit(aid,'created',{title:c.title})]);return json({id:aid});
  }
 }
 if(path==='activities'&&request.method==='GET')return json({activities:(await all(db,"SELECT a.*,c.name AS group_name,c.closed AS group_closed,(SELECT count(*) FROM submissions s WHERE s.activity_id=a.id AND s.user_id=?) AS attempts FROM activities a JOIN cohorts c ON c.id=a.group_id JOIN members m ON m.group_id=a.group_id WHERE m.user_id=? AND m.status='approved' AND a.status<>'draft' ORDER BY a.created_at DESC",user.userId,user.userId)).map(a=>{const decoded=decode(a);delete decoded.case_snapshot;return decoded})});
 if(['teacher/activity','teacher/activity-update','teacher/activity-state','teacher/activity-deadline','teacher/grade','teacher/release-grades','teacher/reopen-grading','activity','activity-draft','activity-submit','activity-hint'].includes(path))activity=await getActivity();else return null;
 const a=activity,items=JSON.parse(a.case_snapshot),rubric=JSON.parse(a.rubric);
 if(path==='teacher/activity'&&request.method==='GET'){
  const members=await all(db,"SELECT m.user_id,a.name,a.email FROM members m JOIN accounts a ON a.id=m.user_id WHERE m.group_id=? AND m.status='approved' ORDER BY a.name",a.group_id);
  return json({activity:decode(a),cases:items,members,submissions:await all(db,'SELECT s.*,ac.name,ac.email FROM submissions s JOIN accounts ac ON ac.id=s.user_id WHERE activity_id=? ORDER BY submitted_at DESC',a.id),grades:await all(db,'SELECT * FROM grades WHERE activity_id=?',a.id),audit:await all(db,'SELECT event,created_at FROM assessment_audit WHERE activity_id=? ORDER BY created_at DESC LIMIT 50',a.id)});
 }
 if(path==='teacher/activity-update'&&request.method==='POST'){
  if(a.status!=='draft')fail(409,'La configuración y la rúbrica quedan fijadas al publicar. Puedes modificar la fecha límite por separado.');const c=config(body);
  const changed=await run(db,"UPDATE activities SET title=?,instructions=?,case_ids=?,case_snapshot=?,rubric=?,max_attempts=?,allow_hints=?,allow_late=?,due_at=?,version=version+1 WHERE id=? AND version=? AND status='draft'",c.title,c.instructions,JSON.stringify(c.ids),JSON.stringify(c.ids.map(id=>catalog.get(id))),JSON.stringify(c.rubric),c.maxAttempts,c.allowHints,c.allowLate,c.dueAt,a.id,Number(body.version));if(!changed.meta.changes)fail(409,'La actividad ha cambiado. Vuelve a cargarla.');await audit(a.id,'updated',{title:c.title}).run();return json({ok:true});
 }
 if(path==='teacher/activity-state'&&request.method==='POST'){
  if(!['published','closed'].includes(body.status))fail(400,'Estado no válido.');if(a.grades_published)fail(409,'Retira primero la publicación de resultados si deseas reabrir la actividad.');
  const g=await ownGroup(db,user,a.group_id);if(body.status==='published'&&g.closed)fail(409,'El grupo está cerrado.');if(body.status==='published'&&a.due_at&&a.due_at<now()&&!a.allow_late)fail(400,'Amplía la fecha límite antes de abrir una actividad cuyo plazo ha vencido.');
  await db.batch([db.prepare('UPDATE activities SET status=?,version=version+1 WHERE id=?').bind(body.status,a.id),audit(a.id,body.status,{})]);return json({ok:true});
 }
 if(path==='teacher/activity-deadline'&&request.method==='POST'){
  if(a.grades_published)fail(409,'Retira primero la publicación de resultados.');const due=body.dueAt?new Date(body.dueAt):null;if(due&&!Number.isFinite(due.getTime()))fail(400,'Fecha no válida.');
  await db.batch([db.prepare('UPDATE activities SET due_at=?,version=version+1 WHERE id=?').bind(due?due.toISOString():null,a.id),audit(a.id,'deadline_changed',{before:a.due_at,after:due?due.toISOString():null})]);return json({ok:true});
 }
 if(path==='teacher/grade'&&request.method==='POST'){
  if(a.grades_published)fail(409,'Los resultados están publicados. Vuelve a corrección antes de modificarlos.');const s=await first(db,'SELECT * FROM submissions WHERE id=? AND activity_id=?',txt(body.submissionId,100),a.id);if(!s)fail(404,'Entrega no disponible.');
  const scores={};for(const criterion of rubric){const v=body.scores?.[criterion.id];const n=Number(v);if(v===''||v===null||v===undefined||!Number.isFinite(n)||n<0||n>criterion.max)fail(400,'Completa cada criterio con una puntuación entre 0 y su máximo.');scores[criterion.id]=Math.round(n*100)/100;}
  const total=Math.round(Object.values(scores).reduce((sum,n)=>sum+n,0)*100)/100,feedback=txt(body.feedback,10000),stamp=now();
  const changed=await run(db,'INSERT INTO grades(activity_id,user_id,submission_id,scores,total,feedback,graded_at,teacher_id) SELECT ?,?,?,?,?,?,?,? FROM activities WHERE id=? AND grades_published=0 ON CONFLICT(activity_id,user_id) DO UPDATE SET submission_id=excluded.submission_id,scores=excluded.scores,total=excluded.total,feedback=excluded.feedback,graded_at=excluded.graded_at,teacher_id=excluded.teacher_id',a.id,s.user_id,s.id,JSON.stringify(scores),total,feedback,stamp,user.userId,a.id);if(!changed.meta.changes)fail(409,'Los resultados se han publicado en otra sesión. Recarga la actividad.');await audit(a.id,'grade_saved',{userId:s.user_id,submissionId:s.id,scores,total,feedback}).run();return json({ok:true,total});
 }
 if(path==='teacher/release-grades'&&request.method==='POST'){
  const n=await first(db,'SELECT count(*) AS n FROM grades WHERE activity_id=?',a.id);if(!n.n)fail(400,'No hay calificaciones guardadas para publicar.');
  const pending=await first(db,'SELECT count(DISTINCT s.user_id) AS n FROM submissions s LEFT JOIN grades g ON g.activity_id=s.activity_id AND g.user_id=s.user_id WHERE s.activity_id=? AND g.user_id IS NULL',a.id);if(pending.n)fail(409,'Faltan calificaciones de estudiantes que han entregado. Completa su corrección antes de publicar.');
  const changed=await run(db,"UPDATE activities SET grades_published=1,status='closed',version=version+1 WHERE id=? AND NOT EXISTS(SELECT 1 FROM submissions s LEFT JOIN grades g ON g.activity_id=s.activity_id AND g.user_id=s.user_id WHERE s.activity_id=activities.id AND g.user_id IS NULL)",a.id);if(!changed.meta.changes)fail(409,'Se han recibido nuevas entregas pendientes. Actualiza y termina la corrección.');await audit(a.id,'grades_published',{}).run();return json({ok:true});
 }
 if(path==='teacher/reopen-grading'&&request.method==='POST'){await db.batch([db.prepare('UPDATE activities SET grades_published=0,version=version+1 WHERE id=?').bind(a.id),audit(a.id,'grades_hidden',{})]);return json({ok:true});}
 const publishedGrade=async()=>a.grades_published?await first(db,'SELECT submission_id,scores,total,feedback,graded_at FROM grades WHERE activity_id=? AND user_id=?',a.id,user.userId):null;
 if(path==='activity'&&request.method==='GET'){
  const draft=await first(db,'SELECT data,version,updated_at FROM assignment_drafts WHERE activity_id=? AND user_id=?',a.id,user.userId);
  const submissions=await all(db,'SELECT id,attempt_no,data,submitted_at,is_late,guidance_views FROM submissions WHERE activity_id=? AND user_id=? ORDER BY attempt_no DESC',a.id,user.userId);
  const safe=items.map(c=>({id:c.id,title:c.title,story:c.story,level:c.level,evidence:c.evidence||c.fields.filter(f=>!f.acceptedValues).map(f=>({label:f.label,value:f.value})),original:!c.evidence,fields:c.fields.map(f=>({id:f.id,label:f.label,type:f.type,options:f.options||null}))}));
  const act=decode(a);delete act.case_snapshot;return json({groupClosed:!!(await first(db,'SELECT closed FROM cohorts WHERE id=?',a.group_id)).closed,activity:act,cases:safe,originalActs:cases.filter(c=>c.order===1).map(c=>c.act),draft:draft?{...JSON.parse(draft.data),version:draft.version}:null,submissions,grade:await publishedGrade()});
 }
 if(path==='activity-submit'&&request.method==='POST'){const rid=txt(body.requestId,80);if(/^[a-zA-Z0-9-]{16,80}$/.test(rid)){const prior=await first(db,'SELECT id,attempt_no,submitted_at FROM submissions WHERE activity_id=? AND user_id=? AND request_id=?',a.id,user.userId,rid);if(prior)return json({submission:prior});}}
 const g=await first(db,'SELECT closed FROM cohorts WHERE id=?',a.group_id);if(g.closed||a.status!=='published'||a.grades_published)fail(409,'La actividad no admite nuevas entregas ni cambios de borrador.');if(a.due_at&&now()>a.due_at&&!a.allow_late)fail(409,'Ha finalizado el plazo de entrega.');
 const sanitize=raw=>{const answers={};for(const c of items){const r=raw?.answers?.[c.id]||{};answers[c.id]={act:txt(r.act,150),values:Object.fromEntries(c.fields.map(f=>[f.id,typeof r.values?.[f.id]==='string'?r.values[f.id].slice(0,500):''])),reflection:txt(r.reflection,10000)}}return {answers}};
 if(path==='activity-draft'&&request.method==='POST'){
  const version=Number(body.version)||0;if(!Number.isSafeInteger(version)||version<0)fail(400,'Versión de borrador no válida.');const data=JSON.stringify(sanitize(body.draft));let r;
  if(!version)r=await run(db,'INSERT INTO assignment_drafts(activity_id,user_id,data,version,updated_at) VALUES(?,?,?,1,?) ON CONFLICT(activity_id,user_id) DO NOTHING',a.id,user.userId,data,now());
  else r=await run(db,'UPDATE assignment_drafts SET data=?,version=version+1,updated_at=? WHERE activity_id=? AND user_id=? AND version=?',data,now(),a.id,user.userId,version);
  if(!r.meta.changes)fail(409,'El borrador de la actividad cambió en otro dispositivo. Vuelve a cargarlo antes de continuar.');return json({version:version+1});
 }
 if(path==='activity-hint'&&request.method==='POST'){
  if(!a.allow_hints)fail(403,'La orientación está desactivada en esta actividad.');if(!items.some(c=>c.id===body.caseId))fail(400,'Supuesto ajeno a la actividad.');
  await run(db,'INSERT INTO assignment_guidance(activity_id,user_id,views) VALUES(?,?,1) ON CONFLICT(activity_id,user_id) DO UPDATE SET views=views+1',a.id,user.userId);return json({ok:true});
 }
 if(path==='activity-submit'&&request.method==='POST'){
  const requestId=txt(body.requestId,80);if(!/^[a-zA-Z0-9-]{16,80}$/.test(requestId))fail(400,'Identificador de entrega no válido.');const existing=await first(db,'SELECT id,attempt_no,submitted_at FROM submissions WHERE activity_id=? AND user_id=? AND request_id=?',a.id,user.userId,requestId);if(existing)return json({submission:existing});
  if(body.confirmed!==true)fail(400,'Confirma expresamente que deseas entregar la actividad.');const draft=await first(db,'SELECT * FROM assignment_drafts WHERE activity_id=? AND user_id=?',a.id,user.userId);if(!draft)fail(400,'Guarda primero el borrador de la actividad.');if(draft.version!==Number(body.version))fail(409,'El borrador ha cambiado. Recarga la versión del servidor.');
  const count=await first(db,'SELECT count(*) AS n FROM submissions WHERE activity_id=? AND user_id=?',a.id,user.userId);if(count.n>=a.max_attempts)fail(409,'Has agotado las entregas permitidas.');
  const data=JSON.parse(draft.data),diagnostics=Object.fromEntries(items.map(c=>[c.id,assess(c,data.answers[c.id])])),sid=crypto.randomUUID(),stamp=now(),hint=await first(db,'SELECT views FROM assignment_guidance WHERE activity_id=? AND user_id=?',a.id,user.userId);
  const statements=[db.prepare("INSERT INTO submissions(id,activity_id,user_id,attempt_no,request_id,data,diagnostics,submitted_at,is_late,guidance_views) SELECT ?,?,?,(SELECT count(*)+1 FROM submissions WHERE activity_id=? AND user_id=?),?,?,?,?,?,? FROM assignment_drafts d JOIN activities a ON a.id=d.activity_id JOIN cohorts g ON g.id=a.group_id WHERE d.activity_id=? AND d.user_id=? AND d.version=? AND a.status='published' AND a.grades_published=0 AND g.closed=0 AND (a.due_at IS NULL OR a.allow_late=1 OR a.due_at>=?) AND (SELECT count(*) FROM submissions s WHERE s.activity_id=a.id AND s.user_id=?)<a.max_attempts").bind(sid,a.id,user.userId,a.id,user.userId,requestId,draft.data,JSON.stringify(diagnostics),stamp,a.due_at&&stamp>a.due_at?1:0,hint?.views||0,a.id,user.userId,draft.version,stamp,user.userId),db.prepare('DELETE FROM assignment_drafts WHERE activity_id=? AND user_id=? AND version=? AND EXISTS(SELECT 1 FROM submissions WHERE id=?)').bind(a.id,user.userId,draft.version,sid)];
  const results=await db.batch(statements);if(!results[0].meta.changes)fail(409,'La actividad o el borrador han cambiado; comprueba el estado y el plazo antes de entregar.');return json({submission:{id:sid,attempt_no:count.n+1,submitted_at:stamp}});
 }
 return null;
}
