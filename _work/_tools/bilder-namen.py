"""Writes the picture names from data/bilder.json into the tiles (.pf-grid) of portfolio.html (German) and en/portfolio.html (English).
   data/bilder.json: "img/…": {name, name_de, context, media: [...], minutes: number or null}
   On the page only the name shows (plus the minute counter); context and medium show in the big view (data-caption).
   The file holds English; German names stand in name_de, German contexts and media come from the two lists below
   (Aydan's wish, 2 January 2027: German names on the German page). A new context or medium needs a line here, the script stops otherwise.
   English names in Title Case, contexts start with a capital, every medium capitalised. An empty name is fine: then only the picture shows.
   Run from the repo root after a change:  python3 _work/_tools/bilder-namen.py"""
import html, json, re
esc = lambda s: html.escape(s, quote=True)
D = json.load(open('data/bilder.json', encoding='utf-8'))
MED = {'Brush': 'Pinsel', 'Digital': 'Digital', 'Fineliner': 'Fineliner', 'Fountain Pen': 'Füller', 'Golden Ink': 'Goldtinte', 'Ink': 'Tusche', 'Marker': 'Marker',
       'Orange Sharpie': 'Orangefarbener Sharpie', 'Photoshop': 'Photoshop', 'Red Fineliner': 'Roter Fineliner', 'Smear': 'Gewischt', 'Sponge': 'Schwamm',
       'Sponge Smear': 'Schwammwischer', 'Water': 'Wasser', 'Watercolour': 'Aquarell', 'Watercolour Background': 'Aquarell-Hintergrund', 'Wax Crayon': 'Wachskreide'}
CTX = {'Comedian': 'Comedian', 'Comedian · On stage at Die Wühlmäuse, Berlin': 'Comedian · Auf der Bühne der Wühlmäuse, Berlin', 'Company party at cinnamon': 'Firmenfeier bei cinnamon',
       'Cover for my own song': 'Cover für meinen eigenen Song', 'During my practice session with friends': 'Beim Üben mit Freunden',
       'Halloween practice session at Creative Sessions': 'Halloween-Übungsabend bei Creative Sessions', 'Mauerpark at midnight, after his hustle': 'Mauerpark um Mitternacht, nach getaner Arbeit',
       'Mauerpark at night 🌃': 'Mauerpark bei Nacht 🌃', 'My childhood bedroom': 'Mein Kinderzimmer', 'My stand at Mauerpark': 'Mein Stand im Mauerpark',
       'Practice drawing at Creative Sessions': 'Übung bei Creative Sessions', 'Practice drawing from Creative Sessions': 'Übung bei Creative Sessions', 'Practice session at Creative Sessions': 'Übung bei Creative Sessions',
       'Practice drawing at The Castle': 'Übung in The Castle', 'Practice session at The Castle': 'Übung in The Castle', 'S-Bahn, on my way to school': 'S-Bahn, auf dem Weg zur Schule',
       'Saunasplash festival': 'Saunasplash-Festival', 'Team portraits, Spaghetteria': 'Team-Porträts, Spaghetteria', 'The guitarist of Revolte Tanzbein': 'Der Gitarrist von Revolte Tanzbein',
       'Tram': 'Straßenbahn', 'Tram, on the back of my business card, inspired by the journal in Life is Strange': 'Straßenbahn, auf der Rückseite meiner Visitenkarte, inspiriert vom Tagebuch in Life is Strange',
       '€1 sketch': '1-€-Skizze', '€1 sketch, Mauerpark': '1-€-Skizze, Mauerpark', 'Bureau de Change & Mad Kitten, Schokoladen': 'Bureau de Change & Mad Kitten, Schokoladen'}
SAME = {'', 'The Castle', 'Mauerpark', 'Holzmarkt', 'Schokoladen', 'GELB Architekten', 'Café Mokka Milch', 'Revolte Tanzbein'}   # places and names stay
def ctx(s):
    if s in CTX: return CTX[s]
    if s in SAME or re.search(r', (Schokoladen|K19|Junction Bar)$', s): return s
    raise SystemExit('No German text yet for the context: ' + s)
both = lambda L: ' & '.join(x for x in [', '.join(L[:-1]), L[-1]] if x) if L else ''
def page(path, de):
    t = open(path, encoding='utf-8', newline='').read()
    n, missing = [0], []
    def tile(m):
        p = m.group(2).split('?')[0].lstrip('/'); d = D.get(p)
        if not d: missing.append(p); return m.group(0)
        name = d['name_de'] if de else d['name']
        sub = ' · '.join(x for x in [ctx(d['context']) if de else d['context'], both([MED[x] for x in d['media']] if de else d['media'])] if x)
        mins = d['minutes'] if 'minutes' in d else None
        took = (f'Gezeichnet in {mins} Minuten' if de else f'Drawn in {mins} minutes') if mins else ''
        full = ' · '.join(x for x in [name, sub, took] if x)
        badge = f'<em class="pf-min" title="{took}">{mins} {"Min." if de else "min"}</em>' if mins else ''
        n[0] += 1
        return (f'<a{m.group(1)}href="{m.group(2)}" data-caption="{esc(full)}"><span class="pf-pic">{m.group(3)}{badge}</span>'
                + (f'<span class="pf-cap">{esc(name)}</span>' if name else '') + '</a>')
    def grid(g):
        return re.sub(r'<a((?: class="[^"]*")? )href="(/img/[^"]+)"[^>]*>(?:<span class="pf-pic">)?(<img [^>]*>).*?</a>', tile, g.group(0))
    t = re.sub(r'<div class="pf-grid.*?\n\t*</div>', grid, t, flags=re.S)
    open(path, 'w', encoding='utf-8', newline='').write(t)
    print(path, n[0], 'tiles written; without a name:', missing)
    return t
page('en/portfolio.html', False)
t = page('portfolio.html', True)

# list for the hidden editing page /labor/namen/ (same order as the portfolio)
L = []
for sec, x in re.findall(r'<section class="pf-series[^>]*id="([^"]+)"(.*?)</section>', t, re.S):
    for g in re.findall(r'<div class="pf-grid.*?\n\t*</div>', x, re.S):
        for f, s in re.findall(r'<a[^>]*href="(/img/[^"]+)"[^>]*><span class="pf-pic"><img src="([^"]+)"', g):
            f = f.split('?')[0].lstrip('/'); L.append({'f': f, 's': s, 'cat': sec, **D[f]})
open('labor/namen/liste.json', 'w', encoding='utf-8').write('[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False) for x in L) + '\n]\n')
print(len(L), 'in the list for /labor/namen/')
