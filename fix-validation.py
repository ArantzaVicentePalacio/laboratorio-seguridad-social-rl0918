from pathlib import Path
p=Path('dist/app.js');s=p.read_text()
s=s.replace("filters={level:'',status:'',query:''};", "filters={level:'',status:'',query:''},validationShown=false;")
s=s.replace("state.drafts[current.id]=d;save()}","state.drafts[current.id]=d;save();if(validationShown){errors=assess(current,d);refreshFeedback()}}")
s=s.replace('<div aria-live="polite">${errors.map(e=>`<div class="error">${esc(e)}</div>`).join(\'\')}</div>', '<div id="feedback" aria-live="polite">${feedbackHTML()}</div>')
start=s.index('function assess(');end=s.index('\nfunction record',start)
s=s[:start]+'''function canonical(f,value){
 const v=String(value??'').trim();
 if(f.type==='select'||f.type==='date')return v;
 if(f.type==='email'||f.id==='correo')return v.toLowerCase();
 if(['nif','dni','nuss','ccc'].includes(f.id))return v.toUpperCase().replace(/[\\s\\-/]/g,'');
 if(f.id==='referencia')return v.toUpperCase().replace(/\\s/g,'');
 // Admite SL / S.L. / S. L., pero conserva las palabras del nombre y su forma jurídica.
 return norm(v).replace(/\\bsociedad limitada\\b/g,'sl').replace(/\\bsociedad anonima\\b/g,'sa').replace(/\\bs\\s+l\\b/g,'sl').replace(/\\bs\\s+a\\b/g,'sa');
}
function assess(c,d){const e=[];if(!c.evidence&&d.act!==c.act)e.push('Actuación que corresponde: selecciona «'+c.act+'». '+c.why);for(const f of c.fields){const v=String(d.values[f.id]??'').trim();if(!v)e.push(f.label+': completa este campo.');else if(f.type==='number'?(Number(v.replace(',','.'))!==Number(f.value)):canonical(f,v)!==canonical(f,f.value)){const help=f.type==='select'?(f.feedback||'Revisa la decisión según los hechos del expediente.'):'En este supuesto debe constar «'+f.value+'». Se ha leído «'+v+'».';e.push(f.label+': '+help)}}if(c.reflection&&String(d.reflection||'').trim().length<30)e.push('Justificación: añade al menos 30 caracteres. Se guardará sin evaluar automáticamente su contenido jurídico.');return e}
function feedbackHTML(){return errors.length?'<p><b>Quedan '+errors.length+' campos o decisiones por revisar:</b></p>'+errors.map(e=>'<div class="error">'+esc(e)+'</div>').join(''):validationShown?'<p class="success">Las correcciones están guardadas. Pulsa «Validar y revisar» para continuar.</p>':''}
function refreshFeedback(){if(!$('#feedback'))return;$('#feedback').innerHTML=feedbackHTML();for(const f of current.fields){const el=document.getElementById(f.id);if(el)el.setAttribute('aria-invalid',String(errors.some(e=>e.startsWith(f.label+':'))))}}
''' +s[end:]
s=s.replace('e.preventDefault();capture();errors=assess', 'e.preventDefault();capture();validationShown=true;errors=assess')
s=s.replace("stage=1;errors=[];paintCase()", "stage=1;errors=[];validationShown=false;paintCase()")
# route initializes case state; edit button retains feedback, repeat clears it.
s=s.replace("stage=1;errors=[];paintCase()}else", "stage=1;errors=[];validationShown=false;paintCase()}else")
# Paint the current errors and mark affected fields without changing entered data.
s=s.replace("if(stage===1){$('#practice').addEventListener", "if(stage===1){refreshFeedback();$('#practice').addEventListener")
p.write_text(s)
assert 'id="feedback"' in s
print('Validación por tipo de campo y avisos actualizados al corregir.')
