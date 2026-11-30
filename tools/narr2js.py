"""Build js/narratives.js from the owner's 'Final Game Narratives' directive (verbatim).
Publishes per game: classification, story headline, story paragraphs, taglines, supporting copy,
and the FIRST paragraph of creative direction only (later paragraphs are internal guidance
- IP and artwork instructions - and are never published)."""
import re, json, sys, html
src = open(sys.argv[1], encoding='utf-8').read()
src = src.split('# WEBSITE IMPLEMENTATION REQUIREMENTS')[0]
SLUG = {'SINNERS': 'sinners', 'SNIFFERS': 'sniffers', 'DOOM SCROLL': 'doom-scroll', 'MID-LIFE CRISIS': 'mid-life-crisis', 'WASHED UP': 'washed-up', 'CULT CLASSIC': 'cult-classic'}
esc = lambda t: html.escape(t.strip(), quote=False)
out = {}
for m in re.finditer(r'^## BATCH (\d{3}) — (.+?)\n(.*?)(?=^## BATCH |\Z)', src, re.S | re.M):
    batch, title, body = m.group(1), m.group(2).strip(), m.group(3)
    fields = {}
    for f in re.finditer(r'^\*\*([A-Z][A-Z \-]+?):\*\*[ \t]*(.*?)\n(.*?)(?=^\*\*[A-Z][A-Z \-]+?:\*\*|^---|\Z)', body, re.S | re.M):
        name, inline_v, rest = f.group(1).strip(), f.group(2).strip(), f.group(3)
        paras = [p.strip() for p in re.split(r'\n\s*\n', rest) if p.strip()]
        fields[name] = ([inline_v] if inline_v else []) + [' '.join(l.strip() for l in p.splitlines()) for p in paras]
    tl = fields.get('PRIMARY TAGLINE', []) + fields.get('TAGLINE', []) + fields.get('SECONDARY TAGLINE', [])
    out[SLUG[title]] = {
        'batch': batch, 'title': title,
        'classification': esc(fields['CLASSIFICATION'][0]),
        'headline': esc(fields['STORY HEADLINE'][0]),
        'story': [esc(p) for p in fields['STORY']],
        'taglines': [esc(t) for t in tl],
        'support': [esc(t) for t in fields.get('ADDITIONAL SUPPORTING COPY', [])],
        'direction': esc(fields['CREATIVE DIRECTION'][0]),
    }
open(sys.argv[2], 'w', encoding='utf-8').write('/* GENERATED from the owner directive "Final Game Narratives" by tools/narr2js.py.\n   Verbatim owner copy. Fiction. Creative direction: first paragraph only (rest is internal guidance). */\nwindow.WG_NARR = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
for k, v in out.items(): print(k, v['batch'], v['classification'], '|', v['headline'], '|', len(v['story']), 'paras |', v['taglines'], '|', len(v['support']), '| dir:', v['direction'][:60])
