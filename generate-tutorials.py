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
URL='https://profound-panda-b0aa26.netlify.app/aula/'
# Fuente única editable para la documentación del alumnado y el profesorado.
content = json.loads((ROOT / 'tutorial-content.json').read_text(encoding='utf-8'))
student = content['student']
teacher = content['teacher']
# El contenido del tutorial web y el PDF procede de la misma fuente.
js='const learnerTutorial='+json.dumps(student,ensure_ascii=False)+';\n'
js+='''function tutorialView(){const sections=learnerTutorial.pages.flatMap(p=>p.sections);return `<section class="page-intro"><span class="eyebrow">AYUDA PARA ESTUDIANTES Y PRACTICANTES</span><h1>Tutorial del aula</h1><p>Aprende a entrar, practicar, guardar el progreso y entregar actividades. Puedes volver a esta ayuda en cualquier momento desde el menú.</p><a class="btn secondary" href="tutorial-estudiantes.pdf" download>Descargar tutorial en PDF</a></section><nav class="tutorial-nav" aria-label="Apartados del tutorial">${sections.map((s,i)=>`<button type="button" class="secondary tutorial-jump" data-target="tutorial-section-${i}">${esc(s.title)}</button>`).join('')}</nav><div class="tutorial-steps">${sections.map((s,i)=>`<section class="panel" id="tutorial-section-${i}" style="margin:20px 0"><h2>${esc(s.title)}</h2>${(s.paragraphs||[]).map(t=>`<p>${esc(t)}</p>`).join('')}${s.steps?`<ol>${s.steps.map(t=>`<li style="margin:10px 0">${esc(t)}</li>`).join('')}</ol>`:''}</section>`).join('')}</div>`}function bindTutorial(){for(const b of document.querySelectorAll('.tutorial-jump'))b.onclick=()=>document.getElementById(b.dataset.target).scrollIntoView({behavior:'smooth',block:'start'})}
'''
(ROOT/'public/aula').mkdir(parents=True, exist_ok=True)
(ROOT/'output/pdf').mkdir(parents=True, exist_ok=True)
(ROOT/'public/aula/tutorial.js').write_text(js, encoding='utf-8')
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='DocTitle',fontName='DejaVu-Bold',fontSize=18,leading=21,textColor=black,spaceAfter=8))
styles.add(ParagraphStyle(name='DocSub',fontName='DejaVu',fontSize=10,leading=13,textColor=HexColor('#465b54'),spaceAfter=10))
styles.add(ParagraphStyle(name='SectionT',fontName='DejaVu-Bold',fontSize=10.5,leading=12.5,textColor=black,spaceBefore=8,spaceAfter=4,keepWithNext=True))
styles.add(ParagraphStyle(name='BodyT',fontName='DejaVu',fontSize=8.8,leading=11.4,textColor=HexColor('#24342f'),spaceAfter=4))
styles.add(ParagraphStyle(name='StepT',parent=styles['BodyT'],leftIndent=14,firstLineIndent=-14,spaceAfter=3))
styles.add(ParagraphStyle(name='TableT',parent=styles['BodyT'],fontSize=9.6,leading=12,spaceAfter=0))
styles.add(ParagraphStyle(name='MiniT',fontName='DejaVu',fontSize=7.8,leading=9,textColor=HexColor('#53685c'),spaceAfter=7))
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
  story.append(para('LABORATORIO DE SEGURIDAD SOCIAL  |  RL0918','MiniT'))
  story.append(para(docdata['title'] if pi==0 else page['title'],'DocTitle'))
  if pi==0:
   story.append(para(docdata['subtitle'],'DocSub'))
   story.append(Paragraph('<link href="'+URL+'" color="#12675c">Abrir el laboratorio</link> · Actualizado en noviembre de 2026',styles['MiniT']))
  for section in page['sections']:
   story.append(para(section['title'],'SectionT'))
   for t in section.get('paragraphs',[]):story.append(para(t))
   for i,t in enumerate(section.get('steps',[]),1):story.append(para(str(i)+'.  '+t,'StepT'))
   if section.get('table'):
    data=[[para(c,'TableT') for c in row] for row in section['table']]
    table=Table(data,colWidths=[142*mm,26*mm],hAlign='LEFT');table.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),HexColor('#e8efdf')),('BOX',(0,0),(-1,-1),.5,HexColor('#c6d5c7')),('INNERGRID',(0,0),(-1,-1),.35,HexColor('#d9e3d6')),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7)]));story.append(table)
 target=ROOT/'output/pdf'/filename
 doc=SimpleDocTemplate(str(target),pagesize=A4,leftMargin=19*mm,rightMargin=19*mm,topMargin=13*mm,bottomMargin=22*mm,title=docdata['title'])
 doc.build(story,onFirstPage=footer,onLaterPages=footer)
 return target
make(student,'Tutorial_estudiantes_RL0918.pdf');make(teacher,'Tutorial_docente_RL0918.pdf')
shutil.copy2(ROOT/'output/pdf/Tutorial_estudiantes_RL0918.pdf',ROOT/'public/aula/tutorial-estudiantes.pdf')
print('Tutoriales PDF y ayuda web generados con contenido coincidente.')
