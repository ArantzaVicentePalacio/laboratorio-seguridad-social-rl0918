from pathlib import Path
import json,subprocess
p=Path(__file__).parent
base={'rd':('Real Decreto 84/1996, de 26 de enero · Reglamento de inscripción, afiliación, altas, bajas y variaciones','BOE-A-1996-4447'),'lg':('Real Decreto Legislativo 8/2015, de 30 de octubre · Ley General de la Seguridad Social','BOE-A-2015-11724'),'et':('Real Decreto Legislativo 2/2015, de 23 de octubre · Estatuto de los Trabajadores','BOE-A-2015-11430'),'lp':('Ley 39/2015, de 1 de octubre · Procedimiento Administrativo Común','BOE-A-2015-10565'),'ex':('Ley Orgánica 4/2000, de 11 de enero · Derechos y libertades de los extranjeros','BOE-A-2000-544')}
refs={}
def r(key,family,article,text,anchor=None):
 title,boe=base[family];refs[key]={'label':title,'article':'Artículo '+article,'url':'https://www.boe.es/buscar/act.php?id='+boe+'#'+(anchor or 'a'+article.split('.')[0]),'rule':text,'kind':'Norma'}
r('rd6','rd','6.1.2.º y 3.º','La afiliación es única para los distintos regímenes y se extiende a toda la vida. No se crea otra por cambiar de empresa o provincia.')
r('rd7','rd','7.1 y 4','El alta responde a la actividad y régimen aplicables. Pueden coexistir varias relaciones de pluriempleo o pluriactividad, cada una con su encuadramiento.')
r('rd10','rd','10','La condición de empresario deriva de emplear trabajadores por cuenta ajena; no exige ánimo de lucro ni una forma societaria determinada.')
r('rd11','rd','11.1 y 2','La inscripción requiere identificar al empresario, su domicilio y actividad, con los datos y documentos exigidos. La identificación ha de corresponder al titular real.')
r('rd12','rd','12','La solicitud de inscripción se dirige a la TGSS por el procedimiento establecido. Los defectos deben subsanarse en el expediente, sin inventar los datos que faltan.')
r('rd13','rd','13','La inscripción incorpora la identificación del empresario y la asignación de su código de cuenta de cotización. Deben comprobarse las cuentas necesarias según actividad y distribución territorial.')
r('rd14','rd','14','La protección de contingencias profesionales y, cuando proceda, de la incapacidad temporal debe formalizarse con la entidad y mediante la opción aplicables al empresario.')
r('rd16','rd','16','El Registro de Empresarios recoge a los empleadores y sus datos. Antes de duplicar una inscripción debe comprobarse la que ya consta.')
r('rd17','rd','17.1 y 2','Los cambios empresariales previstos en este precepto se comunican como variaciones. La opción de cobertura tiene reglas y antelación propias; no se presume que todos los cambios sigan un plazo único.')
r('rd18','rd','18.1 y 2','El cese temporal o definitivo empresarial tiene comunicación propia y debe coordinarse, en su caso, con las bajas de los trabajadores.')
r('rd19','rd','19.1 y 2','La sucesión exige anotar la nueva titularidad; el tratamiento difiere según el adquirente esté o no inscrito previamente. No es un simple cambio de denominación.')
r('rd20','rd','20','El incumplimiento de obligaciones empresariales puede originar actuación de oficio. Presentar después no permite sustituir por una fecha ficticia el comienzo real.')
r('rd21','rd','21.1–3','El NUSS identifica al ciudadano. Quien no lo tenga lo solicita antes de su afiliación y alta; en estas solicitudes debe constar el número propio y la identidad del interesado.')
r('rd22','rd','22.1 y 2','El documento identificativo permite acreditar los datos de Seguridad Social de su titular. Consultar o acreditar un NUSS ya existente no equivale a asignar otro.')
r('rd24','rd','24.1 y 2','El empresario solicita la afiliación de quien ingresa a su servicio sin estar afiliado. La solicitud incorpora el NUSS y documentación personal e implica el alta inicial correspondiente.')
r('rd27','rd','27.2','La afiliación debe promoverse antes del comienzo de la prestación en los términos previstos para las altas iniciales.')
r('rd28','rd','28.1 y 2','Los datos de afiliación que cambian deben comunicarse y acreditarse por el cauce establecido. Se corrige el dato personal manteniendo la continuidad de la identidad.')
r('rd29','rd','29.1','La empresa debe comunicar el inicio o cese de la prestación de cada trabajador. Cada movimiento debe referirse a la relación y cuenta afectadas.')
r('rd29it','rd','29.3','La incapacidad temporal no se considera cese para causar baja mientras se mantenga la obligación empresarial de cotizar. La baja médica y la baja por cese laboral son actos distintos.')
r('rd30','rd','30.1–3','Las comunicaciones incluyen datos de empresa, cuenta, identidad, actividad y fecha real del inicio o cese. Un dato formalmente válido de otro expediente no identifica esta relación.')
r('rd30e','rd','30.5','Los movimientos electrónicos deben garantizar autenticidad, integridad, conservación y recepción por TGSS. Un formulario guardado sin presentación no acredita que se haya comunicado.')
r('rd31','rd','31','Deben aportarse los datos y documentos necesarios para acreditar los requisitos de la actuación. Una discordancia que impide saber qué ocurrió debe aclararse antes de darla por resuelta.')
r('rd32a','rd','32.3.1.º','En el régimen general, el alta se solicita antes del comienzo de la prestación, con el límite de anticipación previsto en este precepto. Presentación, firma del contrato e inicio efectivo son hechos distintos.')
r('rd32v','rd','32.3.2.º y 4','Las bajas y variaciones de datos de trabajadores se comunican dentro de los seis días naturales siguientes al cese o al cambio, según la redacción vigente del art. 32.3.2.º tras el RD 643/2026. El apartado 4 remite al art. 28 en lo no previsto. Debe consultarse la redacción vigente y distinguir estos movimientos de las variaciones empresariales o de afiliación.')
r('rd35a','rd','35.1.1.º','El alta previa produce efectos desde el inicio de la actividad. La no incorporación y las altas tardías tienen reglas propias: no debe presumirse que cualquier fecha introducida determine automáticamente sus efectos.')
r('rd35of','rd','35.1.2.º','El alta de oficio y su retroacción dependen de la actuación que la origina, de las cuotas y de las demás circunstancias legalmente previstas. No se identifica sin más con el alta tardía solicitada por la empresa.')
r('rd35b','rd','35.2','El cese y la comunicación de la baja inciden en la obligación de cotizar en los términos de este precepto. Si la comunicación es tardía, hay que revisar sus efectos con prueba del cese real.')
r('rd37','rd','37.1 y 2','Las variaciones producen efectos conforme al momento del cambio y al cumplimiento de la comunicación en tiempo y forma. Las omisiones y los errores previos requieren revisar el periodo afectado.')
r('rd53','rd','53.2','Empresarios y trabajadores tienen derecho a conocer los datos que sobre ellos constan en TGSS, dentro de los límites del acceso y protección de la información.')
r('rd55','rd','55','Las discordancias en los actos de encuadramiento deben corregirse por la vía de revisión o rectificación que proceda. Una rectificación material no permite resolver sin más controversias jurídicas o alterar hechos no acreditados.')
r('lg16','lg','16.1–4','La afiliación es obligatoria y única. La ley distribuye las obligaciones de promover afiliación y comunicar altas, bajas y variaciones, y permite actuaciones del interesado y de oficio ante incumplimientos.')
r('lg17','lg','17.1 y 2','La Administración debe mantener actualizados los datos de afiliación y facilitar información a empresarios y trabajadores sobre los que les afectan.')
r('lg138','lg','138.1 y 3','La inscripción empresarial es previa al inicio de la actividad con personal y debe acompañarse de la opción de protección correspondiente. La ley exige comunicar las variaciones de los datos de inscripción.')
r('lg140','lg','140.1 y 2','El procedimiento y los plazos se desarrollan reglamentariamente. La ley distingue las solicitudes tardías de afiliación o alta de las actuaciones de oficio; no cabe atribuir una retroacción general al alta fuera de plazo.')
r('lg139','lg','139.1','El empresario solicita la afiliación y comunica el ingreso o cese del trabajador para su alta o baja en el Régimen General.')
r('lg144','lg','144.1–4','La obligación de cotizar se vincula al comienzo del trabajo y se mantiene en los supuestos legales, entre ellos determinadas situaciones de suspensión. Cotización, contrato y movimiento de encuadramiento deben distinguirse.')
r('lg147v','lg','147.1','Las vacaciones anuales devengadas y no disfrutadas retribuidas al finalizar la relación tienen liquidación y cotización complementaria propias. No se cambia por ello ficticiamente el día de extinción contractual.')
r('lgenc','lg','136.2.b) y c), y 305.2.b)','En sociedades de capital importan las funciones de dirección y gerencia, la retribución y el control efectivo. Ser socio o administrador no determina por sí solo un encuadramiento único.','a136')
r('et1','et','1.1 y 8.1','La realidad de los servicios retribuidos, por cuenta ajena y bajo organización y dirección ajenas, resulta decisiva. La falta de un contrato firmado no elimina una relación laboral acreditada.','a1')
r('et8','et','8.3','La comunicación del contenido contractual al servicio público de empleo tiene finalidad propia. No sustituye al alta y demás obligaciones ante TGSS.')
r('et12','et','12.1 y 4.e)','El tiempo parcial se compara con la jornada de un trabajador a tiempo completo comparable o la referencia prevista legalmente. La conversión entre jornada completa y parcial exige voluntariedad.')
r('et15','et','15','La modalidad y duración deben corresponder al título contractual y a los hechos. La comunicación de datos no legitima por sí sola una modalidad temporal o una transformación inválidas.')
r('et22','et','22','La clasificación profesional laboral depende del sistema aplicable y las funciones. Su traducción al grupo de cotización exige comprobar además las reglas de cotización correspondientes.')
r('et34','et','34.1 y 2','Duración de jornada y distribución del tiempo de trabajo son conceptos distintos. Redistribuir las mismas horas no equivale necesariamente a variar el porcentaje contractual.')
r('et35','et','35','Las horas extraordinarias y la jornada ordinaria pactada tienen tratamiento distinto. En este supuesto de jornada completa, horas extra ocasionales no equivalen por sí solas a cambiar la jornada contractual.')
r('et38','et','38.1','Las vacaciones son un descanso retribuido; su disfrute durante una relación vigente no equivale a su extinción ni justifica una baja por cese.')
r('et44','et','44.1 y 2','La transmisión de una entidad económica que mantiene su identidad no extingue por sí misma las relaciones laborales: el cesionario se subroga en los derechos y obligaciones. Primero debe comprobarse si concurren sus requisitos.')
r('et45','et','45.1.c)','La incapacidad temporal es causa de suspensión contractual, no de extinción por sí sola. Si existe además una extinción real, ambos hechos deben analizarse separadamente.')
r('et49','et','49.1','La extinción debe responder a una causa y fecha acreditadas. La firma de un documento, su envío o el pago del finiquito no fijan necesariamente la fecha efectiva de cese.')
r('et49d','et','49.1.d)','La dimisión es causa de extinción con el preaviso aplicable. Debe distinguirse la comunicación de voluntad de la fecha en que se hace efectiva.')
r('et49e','et','49.1.e)','La muerte de la persona trabajadora extingue el contrato. La comunicación del cese es distinta de las prestaciones que puedan corresponder a sus familiares.')
r('et56','et','56.1 y 6','La impugnación del despido y la readmisión tienen consecuencias diferentes. La regularización debe atender a la decisión, al tipo de despido y a la readmisión efectivamente acordada, sin deducirla de la mera demanda.')
r('lp5','lp','5.1, 3 y 6','La representación debe acreditarse para formular solicitudes en nombre ajeno. La falta de acreditación admite subsanación en los términos legales; no equivale a prohibir toda actuación representada.')
r('lp9','lp','9 y 10','La identificación y la firma deben efectuarse por sistemas admitidos que acrediten al interesado o su representación. Conocer sus datos no autoriza a utilizar credenciales ajenas.','a9')
r('lp16','lp','16.3','La presentación registral genera un recibo acreditativo. El borrador guardado sin presentación no basta para acreditar que se ha cursado la solicitud.')
r('lp53','lp','53.1.a)','El interesado puede conocer el estado de tramitación y acceder a los documentos de su expediente. Primero se comprueba la solicitud pendiente antes de reiterarla.')
r('lp66','lp','66.1','La solicitud debe identificar al interesado o representante y expresar los hechos y la petición. Los datos contradictorios deben aclararse para que la actuación corresponda a la persona y objeto correctos.')
r('lp68','lp','68.1','Los defectos de la solicitud y documentos preceptivos se atienden mediante subsanación. Debe responderse al requerimiento concreto dentro del procedimiento abierto.')
r('lp109','lp','109.2','La Administración puede rectificar errores materiales, de hecho o aritméticos de sus actos. Esta vía no sustituye los procedimientos de revisión o impugnación cuando hay una controversia jurídica de fondo.')
r('ex36','ex','36.1, 2 y 5','La habilitación para trabajar y la identificación ante Seguridad Social son requisitos distintos. Debe comprobarse el título aplicable y sus excepciones; la falta de autorización no elimina sin más los derechos laborales del extranjero.')
refs['rgpd']={'label':'Reglamento (UE) 2016/679, de 27 de abril · Protección de datos','article':'Artículos 5.1.d) y 16','url':'https://www.boe.es/doue/2016/119/L00001-00088.pdf','rule':'Los datos personales deben ser exactos y actualizarse cuando proceda. El interesado tiene derecho a la rectificación de los inexactos y a completar los incompletos.','kind':'Norma'}
refs['ue']={'label':'Reglamento (CE) 883/2004, de 29 de abril · Coordinación de sistemas de Seguridad Social','article':'Título II, artículos 11–13','url':'https://www.boe.es/buscar/doc.php?id=DOUE-L-2004-81111','rule':'En las situaciones incluidas en su ámbito debe determinarse la legislación aplicable antes de decidir el encuadramiento. Si el supuesto no está cubierto por la coordinación europea, se examina el convenio internacional o la normativa que corresponda.','kind':'Norma'}
for k in ['lp5','lp9','lp16','lp53','lp66','lp68','lp109']:
 refs[k]['qualification']='Aplicación supletoria cuando proceda: disposición adicional primera.2.b) de la Ley 39/2015. Prevalece el procedimiento específico de Seguridad Social.'
refs['nussGuide']={'label':'TGSS · IMPORT@SS · Solicitar el Número de la Seguridad Social','article':'Requisitos y vías de identificación del servicio','url':'https://portal.seg-social.gob.es/wps/portal/importass/importass/Categorias/Altas%252C%2Bbajas%2By%2Bmodificaciones/Altas%2By%2Bafiliacion%2Bde%2Btrabajadores/Solicitar%2Bel%2Bnumero%2Bde%2Bla%2BSeguridad%2BSocial','rule':'La información oficial del servicio detalla consulta de número previo, vías documentales, solicitudes para menores y requisitos de identificación. Es una guía operativa, no un precepto legal.','kind':'Guía oficial'}
refs['personalGuide']={'label':'TGSS · IMPORT@SS · Datos personales','article':'Datos modificables y acceso','url':'https://portal.seg-social.gob.es/wps/portal/importass/importass/Categorias/Datos%20personales','rule':'El servicio permite consultar y actualizar datos identificativos, domicilio y contactos; contempla cambio de NIE a DNI y vías de representación o documentación. Es una guía operativa, no una norma.','kind':'Guía oficial'}
# La selección por identificador permite auditar los preceptos de cada uno de los 210 supuestos.
def seq(s):return [x.split() for x in s.strip().split('\n')]
maps={}
maps['inscripcion']=seq('''
lg138 rd11 rd13
lg138 rd11
rd10 lg138
rd10 lg138
rd11
rd13
lg138 rd11
rd11 lp66
rd11 lp5
lg138 rd11
rd16 lg17
lp5 rd12
rd11 rd12 lp68
rd11 rd17
rd13
rd11 rd13
lg138 rd14
rd11 rd14
rd10 lg138
lg138
rd11 rd13
rd17
rd17
rd19 et44
rd19 et44
rd18
rd18 rd29
lg138 rd20
lp53 rd16
rd12 lp68
rd14 lg138
rd11 lp66 lp68
rd19 et44 rd17
rd13 rd11
lg138 rd21 rd24 rd29
''')
maps['afiliacion']=seq('''
rd6 rd21 rd24
rd21 rd24
rd21 rd22 lg17
rd21 rd22 nussGuide
rd6 rd21
rd6 rd29
rd21 rd22
rd21
rd21
rd22 lg17
rd28 rgpd
rd21 rd28 personalGuide
rd28 rgpd
rd21 rd13
rd21 lp66 lp68
rd21 lp66
rd21 lp66
rd21 lp9 nussGuide
rd21 rd28
rd21 rgpd
lp53
rd6 rd21 rd55
rd21 rd22
lp5
lp5 nussGuide
lp5 nussGuide
rd6 rd21
rd6 rd7
rd6 rd7
rd21 rd31
rd24 rd27 rd29 rd35a
rd21 rd28
rd6 rd21 rd28 rd55
rd21 rd24 rd29
rd21 lg17 rd22
''')
maps['alta']=seq('''
lg139 rd30 rd32a
rd29 rd32a rd35a
et12 rd30
rd21 rd6 rd30
rd32a rd35a
rd10 rd30
rd32a rd35a
rd7 rd32a
et15 rd30
rd7 rd29
lg138 rd13 rd30
rd21 rd24
rd21 rd30
lg17 rd30 lp53
rd35a rd55
rd35a
rd32a rd35a rd31
et12 rd30
rd32a rd35a
et8 lg139 rd29
rd29 rd35a lg144
et1 lg139 rd29
rd21 rd30 et12
ex36 rd21
rd29 rd30
et44 rd19 rd29
et12 rd30
rd30 rd55 lp109
lgenc rd7
ue rd7
rd30 rd31
lg138 rd21 rd24 rd29
et1 rd29 rd35a
et44 rd19 rd29
rd30 rd55 lp109
''')
maps['baja']=seq('''
lg139 rd29 rd30 et49d
rd29 rd35b et49d
et49 rd29 rd35b
rd29 et49
rd7 rd29
et49d rd30
et49 rd35b
et49 rd30
rd29it et45 lg144
et38 lg144
et34 rd29
et49 rd31
rd21 rd30
rd30
et15 et49 rd29
et49d rd29
rd55 lp109 rd30
rd30e lp16
lg17 lp53
lg139 rd29
et12 rd32v rd37
lg147v et49 rd35b
et45 et49 rd29it
et49e rd29
rd35a
rd55 rd35b
rd35b rd32v
rd18 rd29
et49 et56 rd35b
et56 rd55
et44 rd19 rd29
et49 rd31 rd30
rd7 rd29
et45 et49 lg147v rd35b
rd30 rd55 lp109
''')
maps['variacion']=seq('''
et12 rd32v rd37
et12 rd32v rd37
et12 rd32v rd37
et12 rd32v rd37
rd37
rd28 personalGuide
rd28 personalGuide
rd17
rd17
et12 rd37
et12 rd37
et12 rd37
et12 rd37
et15 rd30 rd37
rd21 rd30
rd30 rd29
lg17 lp53
et12 rd31
et12 rd37
et35 et34
et34 rd37
rd55 lp109
rd32v rd37
rd37 rd31
rd7 rd37
rd29 et49
et44 rd19
rd14 rd17
rd11 rd13
et22 rd30
rd17 rd30
et12 rd37
rd55 rd37 lp109
rd28 et12 rd37
et15 et12 rd37
''')
maps['domicilio']=seq('''
rd28 lg17 personalGuide
rd28 lg17
rd28 lg17 personalGuide
rd28 lg17 personalGuide
rd28 rgpd
rd28 rgpd
rd28 rd6
rd28 rd6
rd28 rgpd
rd28 rgpd
rd28 rd11
rd28 rgpd
rd28 rgpd
lp9 personalGuide
lp9 personalGuide
lp5
lp5 personalGuide
lg17 rd53
lg17 rd53
rd28 rgpd
rd28 rgpd
rd21 rd28 personalGuide
rd21 rgpd
rd28 personalGuide
lp66 lp68
lp5 lp9 rgpd
lp16 lp53
rd28 rd55 lp109
rd21 rd22
rd17 rd28
rd32v rd37 rd28
rd21 rd28
rd28 rgpd
lp5 rd28 rgpd
rd21 rd28 rgpd
''')
assert all(len(rows)==35 for rows in maps.values()),{k:len(v) for k,v in maps.items()}
# Resoluciones contrastadas en publicaciones oficiales; el enlace precisa si es resumen oficial o reproducción.
judgments={
'retractacion':{'label':'Tribunal Supremo, Sala de lo Social · STS de 1 de julio de 2010 · rec. 3289/2009','url':'https://www.poderjudicial.es/stfls/TRIBUNAL%20SUPREMO/ACUERDOS%20y%20ESTUDIOS%20DOCTRINALES/FICHERO/SALA%20CUARTA_1.0.0.pdf','source':'Crónica oficial de la Sala Cuarta, año judicial 2010–2011, apartado «Dimisión del trabajador»','doctrine':'Admite la retractación de la dimisión durante el preaviso cuando no causa perjuicio al empresario.','application':'En este caso la retirada se ha aceptado antes del cese y el trabajo continúa: no debe ejecutarse una baja apoyada en la dimisión dejada sin efecto.','limits':'No es una autorización incondicionada para retractarse después de extinguido el contrato ni cuando se perjudican derechos del empresario o de terceros.'},
'vidaLaboral':{'label':'Tribunal Supremo, Sala Tercera, Sección 4.ª · STS 1244/2020, de 1 de octubre · rec. 4525/2018 · ECLI:ES:TS:2020:3086','url':'https://www.poderjudicial.es/stfls/TRIBUNAL%20SUPREMO/ACUERDOS%20y%20ESTUDIOS%20DOCTRINALES/FICHERO/20240122%20Cuadernos%20de%20casaci%C3%B3n%20-%20Empleo%20y%20Seguridad%20Social.pdf','source':'Cuadernos de casación del Tribunal Supremo · Altas en Seguridad Social · RCA 4525/2018','doctrine':'Cuando una sentencia firme del orden social declara probado un periodo de relación laboral, la vida laboral debe reflejar el alta de ese periodo aunque la empresa no hubiera cotizado.','application':'Lectura complementaria para diferenciar la prestación real, su reconocimiento judicial y la constancia administrativa del alta.','limits':'El supuesto de esta ficha no afirma que ya exista sentencia firme. No debe trasladarse automáticamente esa doctrina a toda alta tardía ni confundirse alta, cuotas y derecho a prestaciones.'},
'oficio':{'label':'Tribunal Supremo, Sala Tercera, Sección 4.ª · STS 385/2026, de 26 de marzo · rec. 6679/2024','url':'https://laadministracionaldia.inap.es/noticia.asp?id=1267099','source':'Texto de la resolución reproducido por el INAP · 6 de julio de 2026','doctrine':'En el caso examinado, el origen de las actuaciones inspectoras en una denuncia de la trabajadora resulta relevante para aplicar el art. 35.1.2.º del RD 84/1996, junto con las reglas de prescripción.','application':'Complementa el estudio de los efectos de regularización cuando intervienen Inspección y TGSS de oficio.','limits':'Esta ficha no declara que exista denuncia, acta de liquidación o sentencia firme. Antes de aplicar esa solución deben acreditarse esos presupuestos; no es la regla de todo alta tardía.'}}
node="const fs=require('fs'),vm=require('vm');const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync('public/aula/original-cases.js','utf8')+fs.readFileSync('public/aula/bank.js','utf8')+';this.output=cases.map(c=>({id:c.id,group:c.group,order:c.order,why:c.why}));',ctx);process.stdout.write(JSON.stringify(ctx.output));"
cases=json.loads(subprocess.check_output(['node','-e',node],cwd=p,text=True))
legal={}
for c in cases:
 ids=maps[c['group']][c['order']-1]
 if (c['group']=='alta' and c['order'] in [21,22,33]) or (c['group']=='afiliacion' and c['order']==31):ids.append('lg140')
 legal[c['id']]={'references':[refs[k] for k in ids],'application':c['why'],'judgments':[],'reviewed':'13/11/2026'}
for case in ['alta-21','alta-22','alta-33','afiliacion-31']:
 legal[case]['judgments'].append(judgments['vidaLaboral'])
for case in ['alta-21','afiliacion-31']:
 legal[case]['judgments'].append(judgments['oficio'])
legal['baja-16']['judgments'].append(judgments['retractacion'])
assert len(legal)==210
(p/'public/aula/legal-bank.js').write_text('const legalFoundations='+json.dumps(legal,ensure_ascii=False)+';\nfor (const c of cases) c.legal=legalFoundations[c.id];\n')
(p/'legal-source-audit.json').write_text(json.dumps({'reviewed':'2026-11-13','case_mapping':{c['id']:maps[c['group']][c['order']-1] for c in cases},'references':refs,'judgments':judgments},ensure_ascii=False,indent=2))
print('Fundamentos jurídicos: 210 fichas, '+str(len(refs))+' referencias normativas y operativas, 3 resoluciones contrastadas en 5 fichas.')
