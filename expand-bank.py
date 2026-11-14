from pathlib import Path
import json,re
p=Path(__file__).parent
topics=json.loads((p/'bank-topics.json').read_text())
profiles={
'inscripcion':('Inscripción de empresas','Inscripción de empresa','Empresa / cuenta de cotización','Área de empresas · Inscripción y registro'),
'afiliacion':('Afiliación y NUSS','Solicitud de NUSS','Identidad / afiliación personal','Área personal · NUSS y afiliación'),
'alta':('Altas de trabajadores','Alta en Régimen General','Relación laboral / encuadramiento','Área de empresas · Afiliación'),
'baja':('Bajas de trabajadores','Baja por cese laboral','Relación laboral / encuadramiento','Área de empresas · Afiliación'),
'variacion':('Variaciones de datos','Variación de datos','Relación laboral / encuadramiento','Área de empresas y datos personales'),
'domicilio':('Datos personales y domicilio','Actualización de datos personales','Identidad / afiliación personal','Área personal · Datos personales')}
# Las referencias didácticas remiten a las normas y servicios contrastados.
sources={
'inscripcion':[{'label':'RD 84/1996 · arts. 5 y 10–20','url':'https://www.boe.es/buscar/act.php?id=BOE-A-1996-4447#a10'}],
'afiliacion':[{'label':'RD 84/1996 · arts. 6 y 21–28','url':'https://www.boe.es/buscar/act.php?id=BOE-A-1996-4447#a21'},{'label':'IMPORT@SS · Solicitud de NUSS','url':'https://portal.seg-social.gob.es/'}],
'alta':[{'label':'RD 84/1996 · arts. 29–35','url':'https://www.boe.es/buscar/act.php?id=BOE-A-1996-4447#a29'}],
'baja':[{'label':'RD 84/1996 · arts. 29–35','url':'https://www.boe.es/buscar/act.php?id=BOE-A-1996-4447#a29'}],
'variacion':[{'label':'RD 84/1996 · arts. 17, 28 y 32','url':'https://www.boe.es/buscar/act.php?id=BOE-A-1996-4447#a17'}],
'domicilio':[{'label':'IMPORT@SS · Datos personales','url':'https://portal.seg-social.gob.es/wps/portal/importass/importass/Categorias/Datos%20personales'}]}
names=['Aina Soler Prats','Marc Vidal Roca','Nora Ferrer Gil','Laia Ribes Grau','Pau Martí Roig','Irene Serra Puig','Joel Torres Miró']
companies=['Llum Docencia SL','Campus Paper SL','Taller Penyagolosa SL','Aula Digital SL','Serveis Millars SL','Llibres del Grau SL','Espai Aprenentatge SL']
expanded=[]
for group,rows in topics.items():
 label,act,scope,route=profiles[group]
 for j,(title,story,decision,why) in enumerate(rows,2):
  level='Inicial' if j<=10 else 'Intermedio' if j<=20 else 'Avanzado' if j<=30 else 'Síntesis'
  who=companies[(j-2)%7] if group=='inscripcion' else names[(j-2)%7]
  # Identificador interno ficticio: nunca se presenta como NIF, NUSS o CCC verificado.
  ref=group[:3].upper()+'-'+str(j).zfill(2)
  evidence=[{'label':'Referencia interna (no es un identificador TGSS)','value':ref},{'label':'Titular del expediente ficticio','value':who},{'label':'Parte de hechos','value':story}]
  fields=[{'id':'referencia','label':'Referencia del expediente','value':ref,'type':'text'}, {'id':'titular','label':'Titular de esta práctica','value':who,'type':'text'}]
  distractors={
   'inscripcion':['Utilizar el CCC de la gestoría como si fuera de la empresa','Cambiar el NIF para evitar la incidencia','Dar por cumplida la inscripción solo con el alta tributaria'],
   'afiliacion':['Asignar el NUSS de un familiar al interesado','Crear un NUSS diferente para cada empresa','Sustituir el NUSS personal por el CCC empresarial'],
   'alta':['Sustituir el alta por la comunicación del contrato al SEPE','Comunicar con el NUSS de otro candidato para evitar el bloqueo','Utilizar la fecha del primer pago ignorando el inicio acreditado'],
   'baja':['Dar de baja todas las relaciones del titular sin distinguir empresas','Equiparar cualquier baja médica a la extinción del contrato','Utilizar la fecha de pago del finiquito aunque no coincida con el cese'],
   'variacion':['Crear baja y alta aunque no haya cese de la relación','Modificar las relaciones de todas las empresas aunque solo cambie una','Mantener datos incorrectos porque basta con archivar el acuerdo'],
   'domicilio':['Asignar otro NUSS por cada cambio de domicilio','Entrar con las credenciales de otra persona para evitar la identificación','Copiar el contacto de un tercero sin comprobar identidad ni legitimación']
  }[group]
  choices=[decision]+distractors
  choices=choices[j%4:]+choices[:j%4]
  fields.append({'id':'gestion','label':'Gestión que propones tras revisar la incidencia','value':decision,'type':'select','options':choices,'feedback':why})
  # Cálculo de jornada: el expediente proporciona horas; nunca el resultado.
  m=re.search(r'jornada del (\d+) %',decision)
  if m:
   fields.append({'id':'jornada','label':'Porcentaje de jornada resultante (%)','value':m[1],'type':'number','feedback':'Divide las horas pactadas entre la jornada completa comparable y multiplica por 100.'})
  # Fechas que exigen seleccionar entre firma, efecto, pago y prestación.
  date=None
  if 'día 18' in decision or 'día 18 documentado' in decision:date='2026-11-18'
  elif 'día 16' in decision or 'día 16 como' in decision or 'fecha efectiva de inicio' in decision or 'fecha de efectos del día 16' in decision:date='2026-11-16'
  if date:fields.append({'id':'fecha','label':'Fecha que debes reflejar (noviembre de 2026)','value':date,'type':'date','feedback':'Distingue firma, pago, efectos y prestación efectiva según el parte de hechos.'})
  # Desde nivel avanzado, delimitar qué registro debe revisarse es una tarea adicional.
  affected=scope
  if group=='variacion':
   if j in (6,7,33):affected='Identidad / afiliación personal'
   elif j in (8,9,28,29,31):affected='Empresa / cuenta de cotización'
  if group=='domicilio' and j==30:affected='Empresa / cuenta de cotización'
  if group=='domicilio' and j==31:affected='Relación laboral / encuadramiento'
  if j>=21:fields.append({'id':'registro','label':'Ámbito principal que requiere revisión','value':affected,'type':'select','options':['Empresa / cuenta de cotización','Identidad / afiliación personal','Relación laboral / encuadramiento'],'feedback':'Delimita si el problema identifica al empresario, a la persona o a una relación de trabajo concreta.'})
  expanded.append({'id':group+'-'+str(j).zfill(2),'group':group,'order':j,'title':title,'desc':story,'level':level,'time':('10' if j<=10 else '15' if j<=20 else '20' if j<=30 else '25')+' min','route':route,'story':story+' Resuelve únicamente lo que permiten acreditar los hechos. Si falta información, prepara la revisión o subsanación; no inventes datos ni efectos administrativos.','fields':fields,'evidence':evidence,'act':'Revisión de expediente','why':why,'incident':'Selecciona la gestión adecuada y completa la ficha operativa. La propuesta de solución no aparece en los documentos: debes deducirla.','sources':sources[group],'reflection':j>=21})
# Corregir la delimitación por contenido en las variaciones personales/empresariales.
for c in expanded:
 if c['group']=='variacion':
  if any(x in c['title'] for x in ['teléfono','domicilio','personales']):correct='Identidad / afiliación personal'
  elif any(x in c['title'] for x in ['Nombre de empresa','Domicilio empresarial','cobertura','Actividad distinta','Convenio cambiado']):correct='Empresa / cuenta de cotización'
  else:correct='Relación laboral / encuadramiento'
  for f in c['fields']:
   if f['id']=='registro':f['value']=correct
 if c['group']=='domicilio':
  correct='Empresa / cuenta de cotización' if c['title']=='Cambio empresarial confundido' else 'Relación laboral / encuadramiento' if c['title']=='Variación laboral confundida' else 'Identidad / afiliación personal'
  for f in c['fields']:
   if f['id']=='registro':f['value']=correct
for c in expanded:
 if (c['group']=='variacion' and c['title']=='Varios cambios personales y laborales') or (c['group']=='inscripcion' and c['title']=='Inscripción y primer alta'):
  for f in c['fields']:
   if f['id']=='registro':
    f['value']='Varios ámbitos coordinados'
    f['options'].append('Varios ámbitos coordinados')
(p/'public/aula/bank.js').write_text('const groups='+json.dumps({k:v[0] for k,v in profiles.items()},ensure_ascii=False)+';\nconst expandedCases='+json.dumps(expanded,ensure_ascii=False)+';\nconst caseSources='+json.dumps(sources,ensure_ascii=False)+';\nconst cases=Object.keys(groups).flatMap(group=>{const first=originalCases.find(c=>c.id===group);return [{...first,group,order:1,level:"Inicial",sources:caseSources[group]},...expandedCases.filter(c=>c.group===group)];});\n')
print('Banco de 210 supuestos generado; originales conservados.')
