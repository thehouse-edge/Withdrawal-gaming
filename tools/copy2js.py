"""Build js/copy.js from WEBSITE-COPY.md (D19 V1.4.3) so long-form copy is exact.
Only inline markdown is converted: **bold** -> <b>, *italic* -> <em>. Text is HTML-escaped first.
Bracketed italic notes like *(...)* are instructions and are dropped, never published."""
import re, json, sys, html
SRC, OUT = sys.argv[1], sys.argv[2]
md = open(SRC, encoding='utf-8').read()
def sec(n):
    m = re.search(r'^## §%d .*?$(.*?)(?=^## §|\Z)' % n, md, re.S | re.M); return m.group(1)
def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'(?<![\w*])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![\w*])', r'<em>\1</em>', t)
    return t
def paras(block):
    out = []
    for p in re.split(r'\n\s*\n', block.strip()):
        p = p.strip()
        if not p or re.fullmatch(r'\*\(.*\)\*:?', p, re.S) or p.startswith('*(') : continue
        out.append(inline(' '.join(l.strip() for l in p.splitlines())))
    return out
C = {}
# §2 definition
d = [l[2:].strip() for l in sec(2).splitlines() if l.startswith('> ')]
C['definition'] = {'word': d[0].strip('*'), 'pron': d[1], 'senses': [re.sub(r'^\d+\.\s*', '', x) for x in d[2:]]}
# §3 origin
s3 = sec(3)
short = re.search(r'\*\*A departure from normal\.\*\*\n(.*?)\n\n', s3, re.S).group(1)
C['origin'] = {
  'heading': 'A departure from normal.',
  'paras': [inline(l.strip()) for l in short.strip().splitlines()],
  'fact': inline(re.search(r'\*\*Fact block.*?\*\*\n\n(.*?)\n\n', s3, re.S).group(1).strip()),
  'signoff': inline(re.search(r'\*\*Sign-off line:\*\* (.*)', s3).group(1).strip()),
  'storySummary': 'The origin story (fiction)',
  'story': paras(s3.split('summary: "The origin story (fiction)"):)*', 1)[1]),
}
# §4 formula
s4 = sec(4)
lines = [l.rstrip() for l in s4.splitlines()]
start = lines.index('THE FORMULA')
f = {'title': 'THE FORMULA', 'sub': lines[start + 1], 'rows': []}
cur = None
for l in lines[start + 2:]:
    if not l.strip(): continue
    m = re.match(r'\*\*(.+?)\*\*\s*(\(.*\))?', l)
    if m: cur = {'label': m.group(1).strip(), 'plain': bool(m.group(2)), 'items': []}; f['rows'].append(cur); continue
    cur['items'].append(inline(l.strip()))
C['formula'] = f
# §5 manifesto + closing
s5 = sec(5)
C['manifesto'] = inline(re.search(r'\*\*Manifesto.*?\*\*\n\n(.*?)\n\n', s5, re.S).group(1).strip())
C['closing'] = inline(re.search(r'\*\*Closing line of the Studio page:\*\* (.*)', s5).group(1).strip())
# §8 narratives
C['stories'] = {}
for m in re.finditer(r'^### (.+?)\n(.*?)(?=^### |\Z)', sec(8), re.S | re.M):
    C['stories'][m.group(1).strip()] = paras(m.group(2))
# §9 extra cast + signature lines (SINNERS)
s9 = sec(9)
cast_block = re.search(r'### SINNERS: additional cast.*?\n(.*?)\*\*Signature lines', s9, re.S).group(1)
C['sinnersCast'] = [[inline(a), inline(b)] for a, b in re.findall(r'^- \*\*(.+?)\*\*: (.+)$', cast_block, re.M)]
sig = re.search(r'\*\*Signature lines.*?\*\*\n(.*?)\n\n', s9, re.S).group(1)
C['sinnersSignature'] = [[inline(a), inline(b)] for a, b in re.findall(r'^- (.+?): (.+)$', sig, re.M)]
# §15 patient zero
s15 = sec(15)
code = re.search(r'```\n(.*?)```', s15, re.S).group(1).splitlines()
hdr = code[0].split()
pz = {'title': ' '.join(hdr[:-1]), 'tag': hdr[-1], 'rows': []}
for l in code[1:]:
    if l.strip():
        k, v = l.split(':', 1); pz['rows'].append([inline(k.strip()), inline(v.strip())])
after = s15.split('```', 2)[2]
pz['para'] = inline(after.strip().split('\n\n')[0].strip())
pz['remarks'] = [inline(x) for x in re.findall(r'^- (.+)$', after, re.M)]
C['patientZero'] = pz
# §16 glossary
C['glossary'] = [[inline(a), inline(b)] for a, b in re.findall(r'^- \*\*(.+?)\*\* (.+)$', sec(16), re.M)]
# §18 fictional records
C['records'] = {}
for m in re.finditer(r'\*\*(.+?)\*\*\n```\n(.*?)```', sec(18), re.S):
    ls = m.group(2).splitlines(); head = ls[0].split(); rec = {'title': ' '.join(head[:-1]), 'tag': head[-1], 'rows': []}
    for l in ls[1:]:
        if not l.strip(): continue
        if l.startswith(' '): rec['rows'][-1][1] += ' ' + inline(l.strip()); continue
        k, v = l.split(':', 1); rec['rows'].append([inline(k.strip()), inline(v.strip())])
    C['records'][m.group(1).strip()] = rec
# WG-005 is now DOWN BROS. Its earlier story and record are withdrawn; the title is renamed in published text values.
for k in ('stories', 'records'): [C.get(k, {}).pop(t, None) for t in ('DIRTY LAUNDRY', 'MID-LIFE CRISIS')]
def rename(o):
    if isinstance(o, str): return o.replace('DIRTY LAUNDRY', 'DOWN BROS').replace('MID-LIFE CRISIS', 'PIG BUSINESS').replace('DOOM SCROLL', 'BRAINDEAD').replace('CULT CLASSIC', 'FALSE PROFITS')
    if isinstance(o, list): return [rename(x) for x in o]
    if isinstance(o, dict): return {k: rename(v) for k, v in o.items()}
    return o
C = rename(C)
open(OUT, 'w', encoding='utf-8').write('/* GENERATED from WEBSITE-COPY.md (Brand Bible V1.4.3, D19) by tools/copy2js.py.\n   Exact owner-supplied copy. Do not edit by hand: change the source and regenerate. */\nwindow.WG_COPY = ' + json.dumps(C, ensure_ascii=False, indent=1) + ';\n')
print({k: (len(v) if hasattr(v, '__len__') else v) for k, v in C.items()})
