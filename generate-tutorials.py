from pathlib import Path
import json,html,shutil
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,PageBreak,Table,TableStyle,KeepTogether
from reportlab.lib.styles import getSampleStyleSheet,ParagraphStyle
from reportlab.lib.colors import HexColor,black
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
pdfmetrics.registerFont(TTFont("DejaVu", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("DejaVu-Bold", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"))
ROOT=Path(__file__).parent
URL='https://aula-encuadramiento-ss-rl0918.daringden5.chatgpt.site'
student={"title":"Tutorial del alumnado y de las personas practicantes","subtitle":"Acceder practicar y entregar actividades en Aula TGSS","pages":[
{"title":"Acceso y práctica libre","sections":[
{"title":"1 Elige cómo quieres practicar","paragraphs":["Sin cuenta puedes resolver los 210 supuestos y guardar el progreso en ese navegador. Con cuenta activa puedes continuar desde ordenador, móvil o tableta. Si perteneces a un grupo docente, su actividad se conserva por separado de tu práctica personal."]},
{"title":"2 Activa tu cuenta si quieres sincronizar","steps":["Abre Mi cuenta y grupos y pulsa Entrar con ChatGPT. Utiliza siempre la misma cuenta en todos tus dispositivos.","Comprueba el correo de acceso y tu nombre mostrado. Pulsa Activar mi espacio personal.","Para continuar en otro dispositivo, abre la misma dirección e inicia sesión con esa cuenta. No necesitas instalar ninguna aplicación."]},
{"title":"3 Incorpórate a tu grupo docente","steps":["En Mi cuenta y grupos introduce el código facilitado por tu docente y pulsa Solicitar incorporación.","Espera a su aceptación. Conocer el código no equivale a estar admitido.","Después de la aceptación, recarga la página o pulsa Actualizar desde el servidor en Mi cuenta. Para registrar práctica formativa del grupo, selecciónalo en la barra superior. La práctica personal anterior no se comparte."]},
{"title":"4 Resuelve una práctica libre","steps":["En Catálogo de expedientes elige una de las seis actividades. Cada una tiene 35 supuestos, ordenados de menor a mayor dificultad.","Usa los filtros de dificultad, estado o búsqueda. Lee los hechos y documentos ficticios del expediente.","Completa la ficha y pulsa Validar y revisar. Corrige los campos o decisiones que señale el aviso.","Consulta Ver orientación si necesitas la norma, el artículo aplicable y la jurisprudencia incorporada. Revisa la ficha, confirma y pulsa Registrar práctica."]},
{"title":"5 Consulta tu progreso","paragraphs":["En Mi progreso puedes revisar resultados, incidencias, respuestas y comentarios docentes del espacio seleccionado. Puedes repetir prácticas y exportar el historial. El historial anterior de este navegador puede importarse una vez a tu cuenta desde Mi cuenta, seleccionando Práctica personal; figurará como importado sin verificación del servidor."]}
]},
{"title":"Actividades evaluables y ayuda","sections":[
{"title":"6 Abre una actividad evaluable","steps":["Entra en Entregas evaluables. Solo aparecerán actividades publicadas para grupos en los que estés aceptado.","Lee las instrucciones, el plazo mostrado en hora de Madrid, las entregas permitidas y si se admite orientación o entrega tardía.","Consulta la rúbrica antes de resolver: explica qué valorará tu docente y cuántos puntos tiene cada criterio."]},
{"title":"7 Prepara y entrega tus respuestas","steps":["Completa cada supuesto y su justificación jurídica. El borrador se sincroniza; también puedes pulsar Guardar borrador.","Si la actividad permite orientación, consúltala mediante su botón. Estas consultas quedan registradas dentro de la actividad.","Revisa todas las respuestas y marca la confirmación final. Pulsa Entregar actividad. No es necesario acertar todos los campos: los errores o apartados pendientes quedan conservados para su valoración.","Comprueba el mensaje de entrega registrada y su justificante. Descarga el justificante y las respuestas si deseas una copia. Guardar un borrador no equivale a entregar."]},
{"title":"8 Revisa tu entrega y tu calificación","paragraphs":["Una entrega enviada no se puede editar. Si quedan entregas permitidas y el plazo sigue abierto, puedes preparar otra; ambas se conservan. La docente decide expresamente qué entrega valora.","La nota, los puntos de la rúbrica y el comentario solo se muestran cuando tu docente publica los resultados. No se publican a otros estudiantes. La consulta posterior de tu práctica personal no cambia la entrega enviada."]},
{"title":"9 Si surge un problema","steps":["Sin conexión o con guardado pendiente, conserva esta pestaña y espera a que se confirme la sincronización antes de entregar o cambiar de dispositivo.","Si aparece un conflicto entre dispositivos, no supongas que el último dato ha sustituido al anterior. En práctica libre puedes cargar la versión del servidor; se descarga antes una copia local. En una actividad evaluable recarga y usa Recuperar copia local solo si deseas restaurar esa copia como nuevo borrador.","Si no aparece tu grupo o actividad, comprueba la cuenta, la aceptación por tu docente y la publicación. Si el grupo, la actividad o el plazo están cerrados, consulta a tu docente."]},
{"title":"10 Usa solo datos ficticios","paragraphs":["No introduzcas tu DNI, NUSS, datos de empresas reales ni documentación personal en los supuestos. Las prácticas no se comunican a TGSS. La aplicación registra ayudas consultadas en el sitio, pero no puede conocer las ayudas externas. Los datos y accesos se explican en Datos y privacidad."]}
]}]}
teacher={"title":"Tutorial docente de Aula TGSS","subtitle":"Gestionar grupos actividades evaluables y corrección con rúbrica","pages":[
{"title":"Preparar el aula y seguir la práctica","sections":[
{"title":"1 Accede con tu cuenta docente","steps":["Abre Aula TGSS y entra en Mi cuenta y grupos con la cuenta ChatGPT asociada a vicente@uji.es.","Activa Mi espacio personal si es la primera entrada. El enlace Panel docente se muestra para esa cuenta autorizada.","Mantén separadas la práctica personal y la actividad de tus grupos. La apertura pública del recurso no da acceso público a datos académicos."]},
{"title":"2 Crea el grupo de la asignatura","steps":["En Panel docente escribe el nombre del grupo y el curso académico, por ejemplo RL0918 2026 2027, y pulsa Crear grupo.","Selecciona el grupo. Comparte su código de incorporación por el Aula Virtual o el canal docente habitual.","Comprueba el nombre y correo de las solicitudes contra tu listado de matrícula antes de Aceptar. El nombre es declarado por el usuario y su cuenta de acceso puede ser distinta del correo universitario."]},
{"title":"3 Sigue la práctica formativa","paragraphs":["El alumnado debe seleccionar su aula en la barra superior para que sus nuevas prácticas formativas se registren en el grupo. El panel no recibe el historial personal ni el importado del navegador.","En Progreso del grupo puedes consultar prácticas completadas, desglose por actividad y nivel, resoluciones sin incidencias previas, errores y consultas de orientación registradas. Los indicadores describen la actividad del sitio y no acreditan por sí solos aprendizaje jurídico ni ausencia de ayudas externas."]},
{"title":"4 Revisa y comenta respuestas","steps":["Selecciona un estudiante en el panel y abre sus intentos para leer la ficha y la justificación escrita.","Escribe un comentario y pulsa Guardar comentario. El estudiante lo verá en el historial del grupo cuando lo actualice.","Exportar CSV permite conservar la actividad del grupo. La práctica libre no se transforma automáticamente en una nota."]},
{"title":"5 Conserva y cierra el grupo","paragraphs":["Cerrar grupo detiene nuevas solicitudes y registros, sin borrar los historiales. Puedes reabrirlo desde el panel. La conservación de datos y la utilización para evaluación oficial deben ajustarse a los criterios que acuerdes con la Universidad."]}
]},
{"title":"Crear y publicar actividades evaluables","sections":[
{"title":"6 Prepara una actividad en borrador","steps":["Selecciona tu grupo en Panel docente y, en Actividades evaluables, pulsa Crear actividad.","Escribe un título e instrucciones claras. Selecciona entre 1 y 35 supuestos; los filtros ayudan a combinar tipos y dificultades.","Configura fecha y hora límite, de 1 a 5 entregas por estudiante, orientación permitida o desactivada y admisión o no de entregas tardías.","La fecha se introduce según la hora de tu dispositivo y se muestra al alumnado en hora de Madrid. Deja el campo vacío si no hay plazo."]},
{"title":"7 Ajusta la rúbrica","paragraphs":["La rúbrica contiene cuatro criterios editables. Cada máximo debe ser positivo y la suma debe ser exactamente 10 puntos. Describe la evidencia que vas a valorar. La propuesta inicial es:"],"table":[["Criterio inicial","Máximo"],["Elección y secuencia del procedimiento","4"],["Identificación y coherencia de los datos","2"],["Fundamento jurídico y aplicación al caso","3"],["Claridad y justificación","1"]]},
{"title":"8 Guarda revisa y publica","steps":["Pulsa Guardar borrador. La actividad aún no aparece al alumnado.","En Gestionar y corregir comprueba instrucciones, supuestos, plazo, ayudas, número de entregas y rúbrica. Puedes volver a Editar borrador.","Pulsa Publicar o reabrir actividad para abrirla. Los supuestos y la rúbrica quedan fijados desde ese momento para conservar criterios y evidencias estables."]},
{"title":"9 Gestiona el plazo y el cierre","paragraphs":["Puedes actualizar la fecha límite por separado y cerrar o reabrir entregas, siempre que el grupo esté abierto. Los cambios de estado y plazo quedan registrados. Si el plazo venció y no se admiten tardías, amplíalo antes de reabrir.","Desactivar orientación afecta a sus botones dentro de la entrega. El banco sigue abierto para autoaprendizaje; esta función no equivale a un examen vigilado ni impide otras consultas."]}
]},
{"title":"Corregir publicar y archivar resultados","sections":[
{"title":"10 Selecciona qué entrega vas a valorar","steps":["En la actividad, consulta Entregas y calificaciones. Distingue Sin entrega, Pendiente de corrección y calificación guardada.","Selecciona al estudiante y la entrega concreta. Si hay varios intentos, elige explícitamente cuál vas a valorar.","Revisa las respuestas y justificaciones conservadas, la fecha, si es tardía y las consultas de orientación registradas. La comprobación automática señala coincidencias o incidencias de campos, pero no asigna la calificación ni evalúa jurídicamente el texto libre."]},
{"title":"11 Aplica la rúbrica y guarda la corrección","steps":["Introduce una puntuación entre 0 y el máximo de cada criterio y añade tu comentario. La aplicación suma los puntos sobre 10.","Pulsa Guardar calificación sin publicar. La nota queda vinculada a la entrega elegida y todavía no es visible para el estudiante.","Completa la corrección de todas las personas que hayan entregado. Quienes no entregaron figuran como Sin entrega; no se les atribuye automáticamente un cero."]},
{"title":"12 Publica los resultados","steps":["Pulsa Publicar resultados y cerrar entregas cuando hayas terminado. La aplicación impide publicar si queda sin calificar alguna persona que haya presentado una entrega.","Cada estudiante podrá consultar solo su nota, desglose de rúbrica y comentario. La publicación cierra nuevas entregas y bloquea cambios directos de calificación.","Para rectificar, pulsa Volver a corrección y ocultar resultados. La actividad permanece cerrada hasta que decidas reabrirla. Guarda las modificaciones y publica de nuevo; el historial conserva los cambios."]},
{"title":"13 Exporta y archiva","paragraphs":["Exportar calificaciones CSV incluye identidad de acceso, número de entregas, intento valorado, fecha, tardanza, puntos por criterio, total, comentario y estado de publicación. Importa el archivo en Excel o en el sistema que utilices; no hay traspaso automático al acta ni al Aula Virtual.","Conserva las exportaciones con acceso restringido. La práctica libre, las entregas evaluables y las notas son registros distintos. Define con la Universidad el tratamiento y la conservación de datos antes de utilizarlos para evaluación oficial."]},
{"title":"14 Resuelve incidencias de acceso o guardado","paragraphs":["Si no aparece Panel docente, comprueba que has entrado con la cuenta autorizada. Si hay guardado pendiente o conflicto entre dispositivos, conserva una copia y carga la versión del servidor antes de continuar. El código de grupo no sustituye tu aceptación de la matrícula."]}
]}]}
(ROOT/'tutorial-content.json').write_text(json.dumps({'student':student,'teacher':teacher},ensure_ascii=False,indent=2))
# El contenido del tutorial web y el PDF procede de la misma fuente.
js='const learnerTutorial='+json.dumps(student,ensure_ascii=False)+';\n'
js+='''function tutorialView(){const sections=learnerTutorial.pages.flatMap(p=>p.sections);return `<section class="page-intro"><span class="eyebrow">AYUDA PARA ESTUDIANTES Y PRACTICANTES</span><h1>Tutorial del aula</h1><p>Aprende a entrar, practicar, guardar el progreso y entregar actividades. Puedes volver a esta ayuda en cualquier momento desde el menú.</p><a class="btn secondary" href="tutorial-estudiantes.pdf" download>Descargar tutorial en PDF</a></section><nav class="tutorial-nav" aria-label="Apartados del tutorial">${sections.map((s,i)=>`<button type="button" class="secondary tutorial-jump" data-target="tutorial-section-${i}">${esc(s.title)}</button>`).join('')}</nav><div class="tutorial-steps">${sections.map((s,i)=>`<section class="panel" id="tutorial-section-${i}" style="margin:20px 0"><h2>${esc(s.title)}</h2>${(s.paragraphs||[]).map(t=>`<p>${esc(t)}</p>`).join('')}${s.steps?`<ol>${s.steps.map(t=>`<li style="margin:10px 0">${esc(t)}</li>`).join('')}</ol>`:''}</section>`).join('')}</div>`}function bindTutorial(){for(const b of document.querySelectorAll('.tutorial-jump'))b.onclick=()=>document.getElementById(b.dataset.target).scrollIntoView({behavior:'smooth',block:'start'})}
'''
(ROOT/'public/aula/tutorial.js').write_text(js)
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='DocTitle',fontName='DejaVu-Bold',fontSize=20,leading=24,textColor=black,spaceAfter=12))
styles.add(ParagraphStyle(name='DocSub',fontName='DejaVu',fontSize=11.4,leading=16,textColor=HexColor('#465b54'),spaceAfter=17))
styles.add(ParagraphStyle(name='SectionT',fontName='DejaVu-Bold',fontSize=12.2,leading=15,textColor=black,spaceBefore=13,spaceAfter=6,keepWithNext=True))
styles.add(ParagraphStyle(name='BodyT',fontName='DejaVu',fontSize=10.2,leading=14,textColor=HexColor('#24342f'),spaceAfter=6))
styles.add(ParagraphStyle(name='StepT',parent=styles['BodyT'],leftIndent=16,firstLineIndent=-16,spaceAfter=5))
styles.add(ParagraphStyle(name='TableT',parent=styles['BodyT'],fontSize=9.6,leading=12,spaceAfter=0))
styles.add(ParagraphStyle(name='MiniT',fontName='DejaVu',fontSize=8.4,leading=11,textColor=HexColor('#53685c'),spaceAfter=7))
def para(text,sty='BodyT'):return Paragraph(html.escape(text),styles[sty])
def footer(canvas,doc):
 canvas.setStrokeColor(HexColor('#d8e3d8'));canvas.line(19*mm,20*mm,A4[0]-19*mm,20*mm)
 canvas.setFillColor(HexColor('#42534b'));canvas.setFont('DejaVu',7.1)
 canvas.drawString(19*mm,16*mm,'Autora y desarrolladora: Profa. Dra. Arántzazu Vicente-Palacio (UJI-Castellón).')
 canvas.drawString(19*mm,12*mm,'© 2026 Universitat Jaume I. Asistencia de IA generativa en programación y diseño visual.')
 canvas.drawRightString(A4[0]-19*mm,12*mm,str(doc.page))
 canvas.setTitle(doc.title);canvas.setAuthor('Arántzazu Vicente-Palacio')
def make(docdata,filename):
 story=[]
 for pi,page in enumerate(docdata['pages']):
  if pi:story.append(PageBreak())
  story.append(para('AULA TGSS  |  DERECHO DE LA SEGURIDAD SOCIAL I  |  RL0918','MiniT'))
  story.append(para(docdata['title'] if pi==0 else page['title'],'DocTitle'))
  if pi==0:
   story.append(para(docdata['subtitle'],'DocSub'))
   story.append(Paragraph('<link href="'+URL+'" color="#12675c">Abrir Aula TGSS</link> · Versión de 13 de noviembre de 2026',styles['MiniT']))
  for section in page['sections']:
   story.append(para(section['title'],'SectionT'))
   for t in section.get('paragraphs',[]):story.append(para(t))
   for i,t in enumerate(section.get('steps',[]),1):story.append(para(str(i)+'.  '+t,'StepT'))
   if section.get('table'):
    data=[[para(c,'TableT') for c in row] for row in section['table']]
    table=Table(data,colWidths=[142*mm,26*mm],hAlign='LEFT');table.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),HexColor('#e8efdf')),('BOX',(0,0),(-1,-1),.5,HexColor('#c6d5c7')),('INNERGRID',(0,0),(-1,-1),.35,HexColor('#d9e3d6')),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7)]));story.append(table)
 target=ROOT/'output/pdf'/filename
 doc=SimpleDocTemplate(str(target),pagesize=A4,leftMargin=19*mm,rightMargin=19*mm,topMargin=15*mm,bottomMargin=25*mm,title=docdata['title'])
 doc.build(story,onFirstPage=footer,onLaterPages=footer)
 return target
make(student,'Tutorial_estudiantes_Aula_TGSS.pdf');make(teacher,'Tutorial_docente_Aula_TGSS.pdf')
shutil.copy2(ROOT/'output/pdf/Tutorial_estudiantes_Aula_TGSS.pdf',ROOT/'public/aula/tutorial-estudiantes.pdf')
print('Tutoriales PDF y ayuda web generados con contenido coincidente.')
