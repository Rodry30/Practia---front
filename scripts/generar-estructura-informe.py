from pathlib import Path
from docx import Document
from docx.shared import Cm,Pt,RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
ROOT=Path(__file__).resolve().parent;OUT=ROOT.parent/'public/formatos/informe';OUT.mkdir(parents=True,exist_ok=True)
d=Document();s=d.sections[0];s.page_width=Cm(21);s.page_height=Cm(29.7);s.top_margin=Cm(2.2);s.bottom_margin=Cm(2.2);s.left_margin=Cm(2.5);s.right_margin=Cm(2.5)
for name,size in [('Normal',11),('Title',20),('Heading 1',15),('Heading 2',12)]:
 st=d.styles[name];st.font.name='Arial';st.font.size=Pt(size);st.font.color.rgb=RGBColor(0,0,0)
 st.paragraph_format.space_after=Pt(7);st.paragraph_format.line_spacing=1.1
 if name!='Normal':st.paragraph_format.keep_with_next=True
 for border in st.element.xpath('./w:pPr/w:pBdr/w:bottom'):border.set(qn('w:val'),'nil')
d.core_properties.title='Estructura del informe de prácticas preprofesionales';d.core_properties.author='Practia';d.core_properties.subject='Plantilla orientativa editable para estudiantes, pendiente de validación institucional'
def p(value,style=None):return d.add_paragraph(value,style)
def heading(value,level=1):return d.add_heading(value,level)
def table(headers,rows,widths):
 t=d.add_table(rows=1,cols=len(headers));t.style='Table Grid';t.autofit=False
 for c,value in zip(t.rows[0].cells,headers):c.text=value
 repeat=OxmlElement('w:tblHeader');t.rows[0]._tr.get_or_add_trPr().append(repeat)
 for row in rows:
  cells=t.add_row().cells
  for c,value in zip(cells,row):c.text=value
 for row in t.rows:
  row._tr.get_or_add_trPr().append(OxmlElement('w:cantSplit'))
  for c,w in zip(row.cells,widths):
   c.width=Cm(w)
   for para in c.paragraphs:
    para.paragraph_format.space_after=Pt(5);para.paragraph_format.line_spacing=1
    for r in para.runs:r.font.size=Pt(10)
 for col,w in zip(t.columns,widths):col.width=Cm(w)
 for c in t.rows[0].cells:
  shade=OxmlElement('w:shd');shade.set(qn('w:fill'),'EDEDED');c._tc.get_or_add_tcPr().append(shade)
  for r in c.paragraphs[0].runs:r.bold=True
 return t
def page():d.add_page_break()

# 1. Carátula sin datos personales de muestra ni sellos.
cover=p('UNIVERSIDAD NACIONAL TECNOLÓGICA DE LIMA SUR');cover.alignment=WD_ALIGN_PARAGRAPH.CENTER
for r in cover.runs:r.bold=True;r.font.size=Pt(13)
p('Escuela Profesional de [nombre de la Escuela]').alignment=WD_ALIGN_PARAGRAPH.CENTER
title=p('INFORME DE PRÁCTICAS\nPREPROFESIONALES','Title');title.alignment=WD_ALIGN_PARAGRAPH.CENTER;title.paragraph_format.space_before=Pt(48);title.paragraph_format.space_after=Pt(28)
border=OxmlElement('w:pBdr');bottom=OxmlElement('w:bottom');bottom.set(qn('w:val'),'nil');border.append(bottom);title._p.get_or_add_pPr().append(border)
p('[Título descriptivo de las prácticas, proyecto o actividades desarrolladas]').alignment=WD_ALIGN_PARAGRAPH.CENTER
table(['DATOS DEL ESTUDIANTE','COMPLETAR'],[['Nombres y apellidos','[Nombres y apellidos]'],['Código de estudiante','[Código]'],['Empresa o institución','[Nombre de la entidad]'],['Área de prácticas','[Área / unidad]'],['Supervisor de la entidad','[Nombre y cargo]'],['Periodo de prácticas','[Fecha de inicio] a [fecha de término]'],['Horas realizadas','[Total de horas efectivas]']],[6,10])
p('[Lugar], [mes] de [año]').alignment=WD_ALIGN_PARAGRAPH.CENTER

# 2. Orientación e índice explícitamente provisional.
page();heading('Cómo usar esta plantilla')
p('Plantilla orientativa de Practia. Esta estructura no sustituye el reglamento, la rúbrica ni el formato oficial de tu Escuela. Confirma con Secretaría los apartados y requisitos vigentes antes de presentar el informe.')
p('Reemplaza los campos entre corchetes, desarrolla cada apartado con información verificable y adapta las tablas a tus actividades. Elimina estas instrucciones antes de entregar. No incluyas información confidencial de la entidad sin autorización.')
heading('Índice sugerido',2)
for value in ['Introducción','1. Datos generales y contexto de las prácticas','2. Actividades desarrolladas','3. Resultados y aprendizaje','4. Conclusiones y recomendaciones','Referencias','Anexos']:p(value)
p('Al finalizar, puedes generar una tabla de contenido automática desde Referencias en Word usando los títulos de este documento. Actualízala después de editar.')
heading('Introducción',2)
p('[Presenta la entidad, el área de trabajo y el propósito de las prácticas. Resume el periodo, las principales actividades y la organización del informe. Describe solo lo que efectivamente realizaste.]')

# 3. Contexto y objetivos.
page();heading('1. Datos generales y contexto de las prácticas')
heading('1.1 Entidad y área de trabajo',2)
p('[Describe la actividad principal de la entidad, el área donde realizaste las prácticas y su función. Incluye únicamente los datos pertinentes para comprender tu trabajo.]')
table(['ASPECTO','DESCRIPCIÓN'],[['Entidad receptora','[Razón social o nombre]'],['Área y ubicación','[Área / sede]'],['Supervisor','[Nombre, cargo y forma de supervisión]'],['Funciones asignadas','[Funciones y responsabilidades del practicante]'],['Periodo y horario','[Fechas, horario y horas realizadas]']],[5,11])
heading('1.2 Situación inicial o necesidad atendida',2)
p('[Explica qué proceso, problema o necesidad motivó las actividades. Sustenta lo identificado con la observación, entrevista o documentación utilizada y distingue hechos de supuestos.]')
heading('1.3 Objetivo general',2)
p('[Expresa el propósito principal de tus prácticas y su relación con la necesidad identificada.]')
heading('1.4 Objetivos específicos',2)
for n in range(1,4):p(f'{n}. [Objetivo específico verificable y relacionado con una actividad.]')

# 4. Trabajo efectivamente realizado.
page();heading('2. Actividades desarrolladas')
heading('2.1 Plan y cronograma de trabajo',2)
table(['PERIODO','ACTIVIDAD','ENTREGABLE O EVIDENCIA'],[['[Semana / fecha]','[Actividad realizada]','[Producto y referencia al anexo]'] for _ in range(4)],[3,7,6])
heading('2.2 Descripción de las actividades principales',2)
p('[Desarrolla cada actividad relevante: propósito, procedimiento seguido, tu participación concreta y entregable producido. Si trabajaste en equipo, diferencia tus aportes de los del resto del equipo.]')
heading('2.3 Métodos, herramientas y conocimientos aplicados',2)
p('[Indica las técnicas y herramientas efectivamente utilizadas. Explica por qué fueron adecuadas para las tareas y cómo aplicaste los conocimientos de tu formación.]')
heading('2.4 Dificultades y acciones de solución',2)
table(['DIFICULTAD','ACCIÓN REALIZADA','RESULTADO'],[['[Dificultad encontrada]','[Acción y participación propia]','[Resultado o limitación pendiente]'] for _ in range(2)],[5,6,5])

# 5. Resultados sin métricas inventadas.
page();heading('3. Resultados y aprendizaje')
heading('3.1 Resultados obtenidos',2)
p('[Relaciona los resultados con los objetivos planteados. Identifica productos entregados, mejoras observadas o tareas concluidas. Usa cifras solo cuando cuentes con registros que las sustenten.]')
table(['OBJETIVO','RESULTADO','EVIDENCIA'],[['[Objetivo específico]','[Resultado alcanzado]','[Registro, entregable o anexo]'] for _ in range(3)],[4,7,5])
heading('3.2 Verificación de los entregables',2)
p('[Describe cómo comprobaste el resultado: revisión del supervisor, pruebas, validación de documentos u otro método pertinente. Indica alcance, resultados y limitaciones de la verificación.]')
heading('3.3 Competencias y aprendizajes',2)
p('[Explica los conocimientos técnicos y las habilidades profesionales desarrollados, vinculándolos con actividades concretas.]')
heading('3.4 Alcance y aspectos pendientes',2)
p('[Distingue lo terminado de lo pendiente. Señala restricciones y acciones que podrían continuar después del periodo de prácticas.]')

# 6. Cierre y evidencias.
page();heading('4. Conclusiones y recomendaciones')
heading('4.1 Conclusiones',2)
p('[Redacta conclusiones que respondan a los objetivos y se apoyen en los resultados descritos. Evita incorporar resultados nuevos en esta sección.]')
heading('4.2 Recomendaciones',2)
p('[Propón acciones concretas y viables para la entidad, el proceso o la continuidad del trabajo. Vincula cada recomendación con un hallazgo o una limitación.]')
heading('Referencias')
p('[Incluye solo las fuentes consultadas y citadas. Aplica el estilo bibliográfico que indique tu Escuela; completa autor, fecha, título y procedencia según corresponda.]')
heading('Anexos')
p('[Incorpora las evidencias permitidas y referencia cada anexo desde el texto. Puedes añadir páginas según su extensión.]')
table(['ANEXO','CONTENIDO','RELACIÓN CON EL INFORME'],[['A','[Cronograma o registro de actividades]','[Apartado o actividad]'],['B','[Capturas, fotografías o entregables autorizados]','[Resultado que sustenta]'],['C','[Resultados de pruebas o revisión del supervisor]','[Verificación relacionada]']],[2,8,6])

footer=s.footer.paragraphs[0];footer.alignment=WD_ALIGN_PARAGRAPH.CENTER
r=footer.add_run('Plantilla orientativa de Practia. Página ');r.font.name='Arial';r.font.size=Pt(8)
field=OxmlElement('w:fldSimple');field.set(qn('w:instr'),'PAGE');footer._p.append(field)
d.save(OUT/'estructura-informe-practicas.docx')
print('Creada plantilla Word orientativa con seis páginas estructuradas.')
