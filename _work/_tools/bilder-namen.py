"""Writes the picture names from data/bilder.json into the tiles (.pf-grid) of portfolio.html.
   data/bilder.json: "img/…": {name, context, media: [...], minutes: number or null}
   On the page only the name shows (plus the minute counter); context and medium show in the big view (data-caption).
   All names, contexts and media are in English (Aydan's wish). Names in Title Case, contexts start with a capital, every medium capitalised. An empty name is fine: then only the picture shows.
   Run from the repo root after a change:  python3 _work/_tools/bilder-namen.py"""
import html, json, re
esc = lambda s: html.escape(s, quote=True)
D = json.load(open('data/bilder.json', encoding='utf-8'))
t = open('portfolio.html', encoding='utf-8', newline='').read()
both = lambda L: ' & '.join(x for x in [', '.join(L[:-1]), L[-1]] if x) if L else ''
n, missing = 0, []
def tile(m):
    global n
    p = m.group(2).split('?')[0].lstrip('/'); d = D.get(p)
    if not d: missing.append(p); return m.group(0)
    sub = ' · '.join(x for x in [d['context'], both(d['media'])] if x)
    mins = d['minutes']; full = ' · '.join(x for x in [d['name'], sub, f'Drawn in {mins} minutes' if mins else ''] if x)
    badge = f'<em class="pf-min" title="Drawn in {mins} minutes">{mins} min</em>' if mins else ''
    n += 1
    return (f'<a{m.group(1)}href="{m.group(2)}" data-caption="{esc(full)}"><span class="pf-pic">{m.group(3)}{badge}</span>'
            f'' + (f'<span class="pf-cap" lang="en">{esc(d["name"])}</span>' if d['name'] else '') + '</a>')
def grid(g):
    return re.sub(r'<a((?: class="[^"]*")? )href="(/img/[^"]+)"[^>]*>(?:<span class="pf-pic">)?(<img [^>]*>).*?</a>', tile, g.group(0))
t = re.sub(r'<div class="pf-grid.*?\n\t*</div>', grid, t, flags=re.S)
open('portfolio.html', 'w', encoding='utf-8', newline='').write(t)
print(n, 'tiles written; without a name:', missing)

# list for the hidden editing page /labor/namen/ (same order as the portfolio)
L = []
for sec, x in re.findall(r'<section class="pf-series[^>]*id="([^"]+)"(.*?)</section>', t, re.S):
    for g in re.findall(r'<div class="pf-grid.*?\n\t*</div>', x, re.S):
        for f, s in re.findall(r'<a[^>]*href="(/img/[^"]+)"[^>]*><span class="pf-pic"><img src="([^"]+)"', g):
            f = f.split('?')[0].lstrip('/'); L.append({'f': f, 's': s, 'cat': sec, **D[f]})
open('labor/namen/liste.json', 'w', encoding='utf-8').write('[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False) for x in L) + '\n]\n')
print(len(L), 'in the list for /labor/namen/')
