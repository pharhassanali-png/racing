"""Build the EMHJ submission .docx from emhj-submission.md.

Usage: python3 build_emhj_docx.py MANUSCRIPT.md OUT.docx [TITLEPAGE_AUTHORS.md]
Layout per EMHJ guidelines: Times New Roman 12 pt, double spacing, single column;
title page, abstract, main text, references on a new page, each table on its own page.
"""
import re, subprocess, sys, tempfile, os
from docx import Document
from docx.shared import Pt, RGBColor
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

src, out = sys.argv[1], sys.argv[2]
authors = open(sys.argv[3], encoding='utf-8').read().strip() if len(sys.argv) > 3 else ''
md = open(src, encoding='utf-8').read()
PB = '\n\n```{=openxml}\n<w:p><w:r><w:br w:type="page"/></w:r></w:p>\n```\n\n'

def words(t):
    return len(re.sub(r'\*', '', t).split())

def section(name, nxt):
    a = md.index('## ' + name); b = md.index('## ' + nxt)
    return md[a:b]

lines = md.split('\n')
title = lines[0].lstrip('# ').strip()
abstract_en = section('Abstract', 'الملخّص')
abstract_ar = section('الملخّص', 'Background')
body = section('Background', 'Declarations')
decl = section('Declarations', 'References')
refs = section('References', 'Tables')
tables = md[md.index('## Tables'):]

ab_words = words('\n'.join(l for l in abstract_en.split('\n')[1:] if not l.startswith('**Keywords') and l.strip() != '---'))
main_words = words('\n'.join(l for l in body.split('\n') if not l.startswith('## ')))
n_refs = len(re.findall(r'^\d+\. ', refs, flags=re.M))
n_tables = len(re.findall(r'^\*\*Table \d', tables, flags=re.M))

def strip_rules(t):
    return '\n'.join(l for l in t.split('\n') if l.strip() != '---').strip()

head = [l for l in lines[1:8] if l.strip() and l.strip() != '---']
tp = ['# ' + title, ''] + [h + '\n' for h in head]
if authors:
    tp.append(authors + '\n')
tp.append('**Word counts:** abstract %d words; main text %d words (excluding abstract, references and tables); %d references; %d tables.\n' % (ab_words, main_words, n_refs, n_tables))

tbl_parts = re.split(r'(?=^\*\*Table \d)', tables.replace('## Tables', '').strip(), flags=re.M)
tbl_parts = [t.strip() for t in tbl_parts if t.strip()]

doc_md = '\n'.join(tp) + PB + strip_rules(abstract_en) + PB \
    + '::: {dir="rtl" lang="ar"}\n' + strip_rules(abstract_ar) + '\n:::\n' + PB \
    + strip_rules(body) + '\n\n' + strip_rules(decl) + PB + strip_rules(refs) \
    + PB + PB.join(tbl_parts) + '\n'

with tempfile.TemporaryDirectory() as d:
    tmp = os.path.join(d, 'm.md')
    open(tmp, 'w', encoding='utf-8').write(doc_md)
    subprocess.run(['pandoc', tmp, '-f', 'markdown+raw_attribute+fenced_divs', '-o', out], check=True)

doc = Document(out)

def set_fonts(rpr_owner_font, size=None):
    f = rpr_owner_font
    f.name = 'Times New Roman'
    rpr = f.element.rPr if hasattr(f, 'element') else None

for st in doc.styles:
    if st.type in (1, 2):  # paragraph, character
        try:
            st.font.name = 'Times New Roman'
            rpr = st.element.get_or_add_rPr()
            rf = rpr.find(qn('w:rFonts'))
            if rf is None:
                rf = OxmlElement('w:rFonts'); rpr.insert(0, rf)
            for k in ('w:ascii', 'w:hAnsi', 'w:cs', 'w:eastAsia'):
                rf.set(qn(k), 'Times New Roman')
            for k in ('w:asciiTheme', 'w:hAnsiTheme', 'w:cstheme', 'w:eastAsiaTheme'):
                if rf.get(qn(k)) is not None:
                    del rf.attrib[qn(k)]
            st.font.color.rgb = RGBColor(0, 0, 0)
            if st.type == 1:
                if st.name.startswith('Heading') or st.name == 'Title':
                    st.font.size = Pt(14 if st.name in ('Title', 'Heading 1') else 12)
                    st.font.bold = True
                    st.font.italic = False
                else:
                    st.font.size = Pt(12)
                pf = st.paragraph_format
                pf.line_spacing = 2.0
                pf.space_after = Pt(0)
                pf.space_before = Pt(12) if st.name.startswith('Heading') else Pt(0)
        except Exception:
            pass

# size-on-cs for Arabic runs
for st in doc.styles:
    if st.type == 1:
        rpr = st.element.get_or_add_rPr()
        szcs = rpr.find(qn('w:szCs'))
        if szcs is None:
            szcs = OxmlElement('w:szCs'); rpr.append(szcs)
        szcs.set(qn('w:val'), '28' if st.name in ('Title', 'Heading 1') else '24')

def border_table(t):
    tblPr = t._tbl.tblPr
    b = OxmlElement('w:tblBorders')
    for edge in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        e = OxmlElement('w:' + edge)
        e.set(qn('w:val'), 'single'); e.set(qn('w:sz'), '4'); e.set(qn('w:color'), '000000')
        b.append(e)
    old = tblPr.find(qn('w:tblBorders'))
    if old is not None:
        tblPr.remove(old)
    tblPr.append(b)

for t in doc.tables:
    border_table(t)
    for row in t.rows:
        for cell in row.cells:
            for p in cell.paragraphs:
                p.paragraph_format.line_spacing = 1.0
                p.paragraph_format.space_after = Pt(2)
                for r in p.runs:
                    r.font.size = Pt(10)
                    r.font.name = 'Times New Roman'

doc.core_properties.title = title
doc.core_properties.author = ''
doc.save(out)
print('abstract', ab_words, 'main', main_words, 'refs', n_refs, 'tables', n_tables)
