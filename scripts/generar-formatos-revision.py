from pathlib import Path
from docx import Document
from docx.shared import Cm,Pt,RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT,WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
ROOT=Path(__file__).resolve().parent
OUT=ROOT.parent/'public/formatos/revision';OUT.mkdir(parents=True,exist_ok=True)

def text(p,value,bold=False,size=10,align=None):
 if align is not None:p.alignment=align
 p.paragraph_format.space_after=Pt(4)
 p.paragraph_format.line_spacing=1
 r=p.add_run(value);r.bold=bold;r.font.name='Arial';r.font.size=Pt(size);r.font.color.rgb=RGBColor(0,0,0)
 return r
def no_split(row):
 el=OxmlElement('w:cantSplit');row._tr.get_or_add_trPr().append(el)
def cells(table,widths):
 table.alignment=WD_TABLE_ALIGNMENT.CENTER;table.autofit=False
 for row in table.rows:
  no_split(row)
  for c,w in zip(row.cells,widths):
   c.width=Cm(w);c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
   margins=OxmlElement('w:tcMar')
   for key in ['top','bottom','left','right']:
    e=OxmlElement('w:'+key);e.set(qn('w:w'),'55');e.set(qn('w:type'),'dxa');margins.append(e)
   c._tc.get_or_add_tcPr().append(margins)
   for p in c.paragraphs:p.paragraph_format.space_after=Pt(1);p.paragraph_format.line_spacing=1
 for col,w in zip(table.columns,widths):col.width=Cm(w)
def fill(c,value,bold=False,size=9):
 p=c.paragraphs[0];text(p,value,bold,size);p.paragraph_format.space_after=Pt(1)
def grid(table):
 table.style='Table Grid'
 header=table.rows[0]
 repeat=OxmlElement('w:tblHeader');header._tr.get_or_add_trPr().append(repeat)
 for c in header.cells:
  shade=OxmlElement('w:shd');shade.set(qn('w:fill'),'EDEDED');c._tc.get_or_add_tcPr().append(shade)
def make(kind):
 commission=kind=='comision'
 d=Document();sec=d.sections[0];sec.page_width=Cm(21);sec.page_height=Cm(29.7);sec.top_margin=Cm(1.7);sec.bottom_margin=Cm(1.7);sec.left_margin=Cm(2);sec.right_margin=Cm(2)
 sec.header_distance=Cm(.6);sec.footer_distance=Cm(.7)
 style=d.styles['Normal'];style.font.name='Arial';style.font.size=Pt(10);style.paragraph_format.space_after=Pt(4);style.paragraph_format.line_spacing=1
 d.core_properties.title='Formato editable de revisión de prácticas - '+('Comisión' if commission else 'Docente')
 d.core_properties.author='Practia';d.core_properties.subject='Plantilla recreada a partir de referencia fotográfica; campos y criterios editables'
 text(d.add_paragraph(),'UNIVERSIDAD NACIONAL TECNOLÓGICA DE LIMA SUR',True,11,WD_ALIGN_PARAGRAPH.CENTER)
 text(d.add_paragraph(),'Escuela Profesional de Ingeniería de Sistemas',False,10,WD_ALIGN_PARAGRAPH.CENTER)
 text(d.add_paragraph(),'[Lema institucional del año, si corresponde]',False,9,WD_ALIGN_PARAGRAPH.CENTER)
 title=d.add_paragraph();text(title,'INFORME N.° [número]–[año]–[siglas de la unidad]',True,11,WD_ALIGN_PARAGRAPH.CENTER)
 metadata=d.add_table(rows=6,cols=2);cells(metadata,[2.5,14.5])
 data=[('A:', '[Nombre del destinatario]\n[Cargo / unidad]'),('DE:', '[Nombre del presidente o responsable]\nComisión de Prácticas' if commission else '[Nombre del docente calificador]\nDocente calificador'),('ASUNTO:', 'Informe de conformidad de prácticas preprofesionales' if commission else 'Revisión del informe de prácticas preprofesionales'),('REFERENCIA:', '[Expediente / solicitud / documento de referencia]'),('FECHA:', '[Lugar], [día] de [mes] de [año]'),('VERSIÓN:', '[Número de versión del informe académico revisado]')]
 for row,(label,value) in zip(metadata.rows,data):fill(row.cells[0],label,True,9);fill(row.cells[1],value,False,9)
 p=d.add_paragraph();p.paragraph_format.space_before=Pt(6)
 text(p,'Se informa el resultado de la revisión del informe de prácticas preprofesionales identificado a continuación, según los aspectos y observaciones consignados en el cuadro de revisión.',False,10)
 profile=d.add_table(rows=2,cols=4);grid(profile);cells(profile,[4.4,5.5,4.7,2.4])
 for c,v in zip(profile.rows[0].cells,['DOCENTE CALIFICADOR','ESTUDIANTE / EGRESADO','OBSERVACIÓN GENERAL','RESULTADO']):fill(c,v,True,8)
 for c,v in zip(profile.rows[1].cells,['[Nombres y apellidos]','[Nombres y apellidos]\nCódigo: [código]','[Resumen de la revisión]','[Indicar]']):fill(c,v,False,9)
 p=d.add_paragraph();p.paragraph_format.space_after=Pt(5);text(p,'CUADRO DE REVISIÓN',True,10)
 t=d.add_table(rows=11,cols=4);grid(t);cells(t,[1.2,7.8,5.6,2.4])
 for c,v in zip(t.rows[0].cells,['ÍTEM','DESCRIPCIÓN / ASPECTO REVISADO','OBSERVACIÓN','ESTADO']):fill(c,v,True,8)
 for n,row in enumerate(t.rows[1:],1):
  values=[str(n),'Informe de prácticas preprofesionales' if n==1 else '[Aspecto o apartado a revisar]','[Observación o conformidad]','[Indicar]']
  for c,v in zip(row.cells,values):fill(c,v,False,8.5)
  row.height=Cm(.55)
 p=d.add_paragraph();p.paragraph_format.space_before=Pt(6)
 text(p,'RESULTADO DE LA REVISIÓN: [Conforme / Observado / completar según corresponda]',True,9)
 text(d.add_paragraph(),'Conclusión: [Indicar el pronunciamiento del responsable y las acciones requeridas].',False,9)
 text(d.add_paragraph(),'Es cuanto informo para los fines correspondientes.',False,10)
 # One unsplit row keeps each signature's clear space, line, printed name and role together.
 signatures=d.add_table(rows=1,cols=3 if commission else 1);cells(signatures,[5.66]*3 if commission else [17])
 roles=['Presidente de la Comisión','Miembro de la Comisión','Miembro de la Comisión'] if commission else ['Docente calificador']
 for c,role in zip(signatures.rows[0].cells,roles):
  p=c.paragraphs[0];p.paragraph_format.space_before=Pt(45);p.paragraph_format.keep_with_next=True;text(p,'________________________',False,9,WD_ALIGN_PARAGRAPH.CENTER)
  p=c.add_paragraph();p.paragraph_format.keep_with_next=True;text(p,'[Nombres y apellidos]',False,8.5,WD_ALIGN_PARAGRAPH.CENTER)
  p=c.add_paragraph();text(p,role,False,8.5,WD_ALIGN_PARAGRAPH.CENTER)
 footer=sec.footer.paragraphs[0];text(footer,'Plantilla editable de apoyo. Revisar y completar antes de firmar.',False,8,WD_ALIGN_PARAGRAPH.CENTER)
 filename='formato-revision-comision.docx' if commission else 'formato-revision-docente.docx'
 d.save(OUT/filename)
 print(filename)
for kind in ['docente','comision']:make(kind)
