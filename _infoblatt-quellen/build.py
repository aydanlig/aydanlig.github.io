# Builds the info-sheet PDFs in /downloads/ (events, portraits and Kleckerkasten, DE + EN).
# This folder starts with "_" so GitHub Pages (Jekyll) does not publish it.
#
#   python build.py            -> writes the HTML next to this file and prints them to ../downloads/*.pdf
#
# Change a price: edit SHEETS below, then run the script again. Keep it in step with
# events.html / en/events.html (Pakete) and commission.html / en/commission.html (Preise, Extras, Versand).
# Kleckerkasten: keep it in step with kleckerkasten/index.html and the Kleckerkasten part of en/events.html
# (comparison table, 79 € / 49 €, pilot 59 € / 29 €). Every sheet gets a QR code to its page (needs: pip install qrcode).
import os
import subprocess
import sys

import qrcode
import qrcode.image.svg

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'downloads')
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'

CSS = """
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 210mm; height: 297mm; }
body { background: #f1e9e4; color: #1a1615; font: 8.7pt/1.42 'Segoe UI', system-ui, sans-serif;
       -webkit-print-color-adjust: exact; print-color-adjust: exact; overflow: hidden; display: flex; flex-direction: column; }
h1, h2, h3, .brand, .name { font-family: Georgia, 'Times New Roman', serif; font-weight: 700; }
.top { flex: none; background: #0f0c0e; height: 46pt; padding: 0 40pt; display: flex; align-items: center; justify-content: space-between; }
.brand { color: #f2eae4; font-size: 15pt; letter-spacing: -.01em; }
.brand span, .name { color: #ff6b35; }
.top .what { color: #a88b98; font-size: 9pt; letter-spacing: .09em; text-transform: uppercase; }
main { flex: 1; min-height: 0; padding: 0 40pt; display: flex; flex-direction: column; }
.hero { display: flex; gap: 22pt; padding-top: 14pt; }
.hero .txt { flex: 1; }
.eyebrow { color: #c2410c; font-weight: 700; font-size: 8pt; letter-spacing: .12em; text-transform: uppercase; margin: 5pt 0 4pt; }
h1 { font-size: 20pt; line-height: 1.16; letter-spacing: -.01em; }
h1 em { font-style: normal; color: #c2410c; }
.lead { color: #6b5560; font-size: 9.6pt; line-height: 1.45; margin-top: 7pt; }
.hero img { width: 141pt; height: 142pt; object-fit: cover; border-radius: 9pt; flex: none; }
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 11pt; margin-top: 10pt; }
.card { background: #f8f5f2; border: 1pt solid #e3d6cf; border-radius: 9pt; padding: 7pt 10pt 8pt; }
.card h3 { font-size: 9.8pt; margin-bottom: 1pt; }
h2 { font-size: 11.5pt; margin: 9pt 0 4pt; }
table { width: 100%; border-collapse: separate; border-spacing: 0; background: #f8f5f2; border-radius: 9pt; overflow: hidden; font-size: 8.2pt; }
th { background: #e9ddd6; font-family: Georgia, serif; font-size: 9.5pt; text-align: left; padding: 4pt 7pt; }
td { padding: 3.6pt 7pt; vertical-align: top; border-top: 1pt solid #ece2dc; line-height: 1.35; }
td:first-child { font-weight: 700; white-space: nowrap; }
td.price { font-weight: 700; white-space: nowrap; }
td.price small { font-weight: 400; font-size: 8pt; }
tr.hl td { background: #fff1e8; }
.note { color: #6b5560; margin-top: 5pt; line-height: 1.38; }
.note b { color: #1a1615; }
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 26pt; margin-top: 2pt; }
.cols h2 { margin-top: 8pt; }
ul.checks { list-style: none; }
ul.checks li { position: relative; padding-left: 14pt; margin-bottom: 2pt; line-height: 1.36; }
ul.checks li::before { content: '\\2713'; position: absolute; left: 0; color: #c2410c; font-weight: 700; }
.exp { border-left: 2.5pt solid #ff6b35; padding-left: 11pt; color: #6b5560; font-size: 9pt; line-height: 1.45; }
.exp b { color: #1a1615; }
/* the four styles: small upright portraits, never cropped (400 x 500 files, 4:5), name and effect or time next to each */
.pics { margin: auto 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 11pt; }
.pics div { display: flex; align-items: center; gap: 8pt; }
.pics img { width: 56pt; height: 70pt; flex: none; border-radius: 5pt; display: block; }
.pics p { font-size: 7.8pt; line-height: 1.3; color: #6b5560; }
.pics b { display: block; font-size: 8.6pt; color: #1a1615; }
footer { flex: none; background: #0f0c0e; color: #f2eae4; padding: 13pt 40pt 10pt; }
footer .row { display: grid; grid-template-columns: 1fr 1fr; gap: 26pt; }
footer h3 { font-size: 12.5pt; line-height: 1.2; }
footer .sub { color: #a88b98; margin-top: 4pt; }
footer .name { font-size: 11pt; }
footer .contact { font-size: 9pt; line-height: 1.55; margin-top: 2pt; }
footer .legal { color: #a88b98; font-size: 7pt; border-top: 1pt solid #2a2226; margin-top: 10pt; padding-top: 7pt; }
footer .row { grid-template-columns: 1fr 1.15fr auto; gap: 20pt; align-items: start; }
footer .contact { font-size: 8.6pt; }
.qr { width: 58pt; text-align: center; }
.qr svg { display: block; width: 58pt; height: 58pt; background: #fff; border-radius: 4pt; padding: 0; }
.qr span { display: block; color: #a88b98; font-size: 6.8pt; line-height: 1.25; margin-top: 3pt; }
/* Kleckerkasten sheet */
.villain { margin-top: 5pt; font-size: 9pt; line-height: 1.45; color: #1a1615; background: #fff1e8; border-radius: 7pt; padding: 5pt 9pt; }
.villain b { color: #c2410c; white-space: nowrap; }
.card .num { color: #c2410c; font-family: Georgia, serif; font-weight: 700; font-size: 9pt; margin-right: 3pt; }
ul.checks.two { display: grid; grid-template-columns: 1fr 1fr; column-gap: 22pt; }
table.cmp td:first-child { width: 17%; }
table.cmp th.hl, table.cmp td.hl { background: #fff1e8; font-weight: 700; }
table.cmp th.hl { background: #ff6b35; color: #0f0c0e; }
table.cmp th { font-size: 8.8pt; }
table.cmp td { font-weight: 400; white-space: normal; }
table.cmp td:first-child { font-weight: 700; }
.deal { margin-top: 11pt; border: 1.5pt solid #ff6b35; border-radius: 10pt; background: #fffaf6; padding: 8pt 12pt 9pt; }
.deal .badge { display: inline-block; background: #0f0c0e; color: #f2eae4; font-size: 7.4pt; font-weight: 700; border-radius: 99pt; padding: 1.5pt 8pt; }
.deal .big { font-family: Georgia, serif; font-weight: 700; font-size: 15pt; line-height: 1.15; margin: 5pt 0 3pt; }
.deal .big small { font-size: 9.5pt; color: #6b5560; font-weight: 400; }
.deal p { line-height: 1.4; }
.deal .pilot { margin-top: 5pt; color: #6b5560; }
.deal .pilot b { color: #1a1615; }
.kk-bottom { margin-top: auto; padding-bottom: 13pt; }
.kk h2 { margin: 6pt 0 3pt; }
.kk .cols { grid-template-columns: 1.12fr 1fr; gap: 18pt; }
"""


def qr_svg(url):
    img = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, box_size=10, border=4)
    svg = img.to_string(encoding='unicode')
    return svg[svg.find('<svg'):]


def footer(s):
    return f"""<footer><div class="row"><div><h3>{s['cta']}</h3><p class="sub">{s['cta_sub']}</p></div>
  <div><p class="name">Aydan Lig'on</p><p class="contact">aydan@smileyfoxyportraits.com<br>smileyfoxyportraits.com · Instagram: @smileyfoxyportraits</p></div>
  <div class="qr">{qr_svg(s['qr'])}<span>{s['qr_label']}</span></div></div>
  <p class="legal">{s['legal']}</p></footer>"""


def page(s):
    rows = ''.join(
        '<tr%s>%s</tr>' % (' class="hl"' if r.get('hl') else '',
                           ''.join('<td>%s</td>' % c for c in r['cells'][:-1]) + '<td class="price">%s</td>' % r['cells'][-1])
        for r in s['rows'])
    cards = ''.join('<div class="card"><h3>%s</h3>%s</div>' % c for c in s['cards'])
    steps = ''.join('<li>%s</li>' % x for x in s['steps'])
    pics = ''.join('<div><img src="img/stil-%s.jpg" alt=""><p><b>%s</b>%s</p></div>' % p for p in s['pics'])
    return f"""<!DOCTYPE html>
<html lang="{s['lang']}"><head><meta charset="utf-8"><title>{s['title']}</title><style>{CSS}</style></head>
<body>
<header class="top"><div class="brand">SmileyFoxy<span>Portraits</span></div><div class="what">{s['what']}</div></header>
<main>
  <section class="hero"><div class="txt"><p class="eyebrow">{s['eyebrow']}</p><h1>{s['h1']}</h1><p class="lead">{s['lead']}</p></div>
    <img src="img/{s['hero']}" alt=""></section>
  <div class="cards">{cards}</div>
  <h2>{s['table_title']}</h2>
  <table><tr>{''.join('<th>%s</th>' % h for h in s['head'])}</tr>{rows}</table>
  <p class="note">{s['note']}</p>
  <div class="cols"><div><h2>{s['steps_title']}</h2><ul class="checks">{steps}</ul></div>
    <div><h2>{s['exp_title']}</h2><p class="exp">{s['exp']}</p></div></div>
  <div class="pics">{pics}</div>
</main>
{footer(s)}
</body></html>"""


def page_kk(s):
    steps = ''.join('<div class="card"><h3><span class="num">%s</span>%s</h3>%s</div>' % ('0%d' % (i + 1), t, x) for i, (t, x) in enumerate(s['steps3']))
    good = ''.join('<li>%s</li>' % x for x in s['good'])
    head = ''.join('<th%s>%s</th>' % (' class="hl"' if i == len(s['head']) - 1 else '', h) for i, h in enumerate(s['head']))
    rows = ''.join('<tr>%s</tr>' % ''.join('<td%s>%s</td>' % (' class="hl"' if i == len(r) - 1 else '', c) for i, c in enumerate(r)) for r in s['rows'])
    return f"""<!DOCTYPE html>
<html lang="{s['lang']}"><head><meta charset="utf-8"><title>{s['title']}</title><style>{CSS}</style></head>
<body>
<header class="top"><div class="brand">SmileyFoxy<span>Portraits</span></div><div class="what">{s['what']}</div></header>
<main class="kk">
  <section class="hero"><div class="txt"><p class="eyebrow">{s['eyebrow']}</p><h1>{s['h1']}</h1><p class="lead">{s['lead']}</p>
    <p class="villain">{s['villain']}</p></div>
    <img src="img/{s['hero']}" alt=""></section>
  <h2>{s['steps_title']}</h2>
  <div class="cards" style="margin-top:0">{steps}</div>
  <div class="cols"><div><h2>{s['good_title']}</h2><ul class="checks">{good}</ul><p class="exp" style="margin-top:8pt">{s['exp']}</p></div>
    <div class="deal"><span class="badge">{s['deal_badge']}</span><p class="big">{s['deal_big']}</p><p>{s['deal_sub']}</p><p class="pilot">{s['pilot']}</p></div></div>
  <h2>{s['table_title']}</h2>
  <table class="cmp"><tr>{head}</tr>{rows}</table>
  <p class="note">{s['note']}</p>
</main>
{footer(s)}
</body></html>"""


# the four styles at the bottom of a sheet: file (img/stil-NAME.jpg), name, effect or drawing time. Names and times as on events.html
STYLES = {
    'de': ['Fineliner + Highlight', 'Pinseltinte', 'Aquarell', 'Aquarell + Tusche'],
    'en': ['Fineliner + highlight', 'Brush ink', 'Watercolour', 'Watercolour + ink']}


def styles(lang, texts):
    return list(zip(['fineliner', 'tusche', 'aquarell', 'aquarell-tusche'], STYLES[lang], texts))

SHEETS = {
    'infoblatt-live-portraits-events': dict(
        qr='https://smileyfoxyportraits.com/events.html#anfrage-event', qr_label='Scannen &amp; Event anfragen',
        lang='de', title='Infoblatt: Live-Porträts für Events', what='Live-Porträts für Events · Berlin',
        eyebrow='Für Firmenfeiern, Messen &amp; Jubiläen',
        h1='Das Highlight, über das Ihre Gäste noch <em>Wochen</em> reden.',
        lead='Ich zeichne Ihre Gäste live mit Fineliner und Aquarell: als Schnell-Porträt in ca. 5 Minuten oder ausführlich in ca. 10–25 Minuten (mit Aquarell am längsten). Jeder Gast nimmt ein handgezeichnetes Original mit nach Hause – ein persönliches Andenken statt eines weiteren Give-aways.',
        hero='events-hero.jpg',
        cards=[('Echte Begegnung', 'Statt Fotobox: ein Moment echter Aufmerksamkeit für jeden Gast. Die Zeichenstation wird zum Treffpunkt und Gesprächsstarter.'),
               ('Bleibende Erinnerung', 'Ein Original, das nicht im Handy verschwindet, sondern am Kühlschrank oder auf dem Schreibtisch landet – mit Ihrem Event im Kopf.'),
               ('Gutschein für alle Gäste', 'Jeder Gast erhält eine Karte: 5 € Rabatt auf Porträts oder 25 € auf eine Event-Buchung bzw. den Kleckerkasten-Teamworkshop.')],
        table_title='Pakete', head=['Paket', 'Umfang', 'Ideal für', 'Preis'],
        rows=[dict(cells=['Kompakt · 2 Std.', '2 Stunden Live-Zeichnen · ca. 5–16 Porträts · Gutscheinkarten inklusive · Mindestbuchung', 'Firmenfeier, Sommerfest &amp; Empfang', '287 €']),
              dict(cells=['Kompakt · 4 Std.', '4 Stunden Live-Zeichnen · ca. 20–32 Porträts · Gutscheinkarten inklusive', 'Geburtstage, Partys &amp; Empfänge', '456 €']),
              dict(hl=True, cells=['Event', '6 Stunden · ca. 30–48 Porträts · alles aus Kompakt, plus Sticker für Ihre Gäste', 'Sommerfeste, Weihnachtsfeiern, Firmenfeiern', '648 €']),
              dict(cells=['Messe &amp; Festival', 'ganz- oder mehrtägig · ca. 40–64 Porträts pro Tag · Papier mit Ihrem Logo (Material zum Selbstkostenpreis +20 %)', 'Messestände als Besuchermagnet, Festivals, Konferenzen', '816 € <small>/Tag</small>'])],
        note='<b>Preise</b> – feste Endpreise in Berlin, jede weitere Stunde 114 € (3 Stunden = 401 €), außerhalb Berlins +25 % (mind. 60 € Reisekosten). Gratis: handbeschriftete Verpackung für jedes Porträt; Tisch und Stühle bringe ich mit. <b>Bildrechte:</b> Nutzung mit Namensnennung inklusive, Werbung +150 €, Total Buyout +400 €. Kombinierbar mit dem Teamworkshop <i>Der Kleckerkasten</i>.',
        steps_title="So einfach geht's",
        steps=['<b>Anfrage:</b> Datum, Ort, Gästezahl – per E-Mail oder über die Website.',
               '<b>Angebot:</b> Antwort am selben Werktag, transparent und unverbindlich.',
               '<b>Event:</b> Ich bringe alles mit, auch Tisch und Stühle, kein Strom nötig.'],
        exp_title='Erfahrung',
        exp='<b>Großveranstaltungen mit über 1.500 Gästen</b>, Firmenfeiern bei <b>cinnamon</b> und <b>GELB Architekten</b>, Live-Porträt-Aktionen für das Berliner Restaurant Spaghetteria und regelmäßig live im Mauerpark – hunderte gezeichnete Gesichter.',
        pics=styles('de', ['ca. 3–5 Min.', 'ca. 5–20 Min.', 'ca. 3–25 Min.', 'ca. 10–25 Min.']),
        cta='Schreiben Sie mir – unverbindlich.', cta_sub='Unverbindlich klären wir, ob Live-Porträts zu Ihrem Event passen – und was es kostet.',
        legal='SmileyFoxyPortraits · Aydan Lig\'on · Berlin · Stand Januar 2027 · Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.'),

    'info-sheet-live-portraits-events': dict(
        qr='https://smileyfoxyportraits.com/en/events.html#anfrage-event', qr_label='Scan to enquire',
        lang='en', title='Info sheet: live portraits for events', what='Live portraits for events · Berlin',
        eyebrow='For company parties, trade fairs &amp; anniversaries',
        h1='The highlight your guests will talk about for <em>weeks</em>.',
        lead='I draw your guests live in fineliner and watercolour: as a quick portrait in about 5 minutes or in detail in about 10–25 minutes (watercolour takes longest). Every guest takes home a hand-drawn original – a personal keepsake instead of yet another give-away.',
        hero='events-hero.jpg',
        cards=[('Real connection', 'Instead of a photo booth: a moment of real attention for every guest. The drawing station becomes a meeting point and conversation starter.'),
               ('A lasting memory', 'An original that doesn’t vanish into a phone but ends up on the fridge or the desk – with your event in mind.'),
               ('A voucher for every guest', 'Every guest gets a card: €5 off portraits or €25 off an event booking or the Kleckerkasten team workshop.')],
        table_title='Packages', head=['Package', 'Scope', 'Ideal for', 'Price'],
        rows=[dict(cells=['Compact · 2 h', '2 hours of live drawing · approx. 5–16 portraits · voucher cards included · minimum booking', 'Company parties, summer parties &amp; receptions', '€287']),
              dict(cells=['Compact · 4 h', '4 hours of live drawing · approx. 20–32 portraits · voucher cards included', 'Birthdays, parties &amp; receptions', '€456']),
              dict(hl=True, cells=['Event', '6 hours · approx. 30–48 portraits · everything in Compact, plus stickers for your guests', 'Summer parties, Christmas parties, company celebrations', '€648']),
              dict(cells=['Trade fair &amp; festival', 'full day or several days · approx. 40–64 portraits per day · paper with your logo (material at cost +20%)', 'Trade fair stands as visitor magnets, festivals, conferences', '€816 <small>/day</small>'])],
        note='<b>Prices</b> – fixed final prices in Berlin, each extra hour €114 (3 hours = €401), outside Berlin +25% (min. €60 travel costs). Free: hand-lettered packaging for every portrait; I bring my own table and chairs. <b>Image rights:</b> use with name credit included, advertising +€150, total buyout +€400. Can be combined with the <i>Der Kleckerkasten</i> team workshop.',
        steps_title='How it works',
        steps=['<b>Enquiry:</b> date, place, number of guests – by email or via the website.',
               '<b>Offer:</b> a reply the same working day, transparent and without obligation.',
               '<b>Event:</b> I bring everything, even table and chairs, no power needed.'],
        exp_title='Experience',
        exp='<b>Large events with over 1,500 guests</b>, company parties at <b>cinnamon</b> and <b>GELB Architekten</b>, live portrait events for the Berlin restaurant Spaghetteria and regularly live in Mauerpark – hundreds of faces drawn.',
        pics=styles('en', ['approx. 3–5 min', 'approx. 5–20 min', 'approx. 3–25 min', 'approx. 10–25 min']),
        cta='Write to me – no obligation.', cta_sub='No obligation: we clarify whether live portraits suit your event – and what it costs.',
        legal='SmileyFoxyPortraits · Aydan Lig\'on · Berlin · As of January 2027 · No VAT is charged under § 19 UStG (small business).'),

    'infoblatt-portraets-privat-und-teams': dict(
        qr='https://smileyfoxyportraits.com/commission.html', qr_label='Scannen &amp; Porträt bestellen',
        lang='de', title='Infoblatt: Auftrags-Porträts privat & für Teams', what='Auftrags-Porträts · Privat &amp; für Teams · Berlin',
        eyebrow='Als Geschenk, für die Wand oder fürs ganze Team',
        h1='Handgemalte Porträts – <em>persönlich</em> statt von der Stange.',
        lead='Nach Foto oder live vor Ort, in Fineliner, Aquarell oder beidem. Ich zeichne nach Gefühl: Tusche wirkt ernst und klar, Aquarell verspielt und fröhlich, beides zusammen vielschichtig – jedes Porträt ein Unikat.',
        hero='portraits-hero.jpg',
        cards=[('Als Geschenk', 'Zum Geburtstag, Jahrestag oder Abschied: ein Original statt eines Gutscheins. Auf Wunsch gerahmt und als Geschenk verpackt.'),
               ('Für die Wand', 'Vom kleinen A5-Porträt bis zum Großformat A2 für Wohnzimmer oder Büro – mit Goldtinte oder buntem Aquarell-Hintergrund.'),
               ('Für Teams', 'Mitarbeiter-Porträts im einheitlichen Stil: für die Team-Seite, die Bürowand oder als Abschiedsgeschenk. Paketpreis auf Anfrage.')],
        table_title='Preise', head=['Format', 'Stil', 'Preis'],
        rows=[dict(cells=['A5', 'Fineliner + Highlight 35 € · Pinseltinte 45 € · Aquarell 50 € · Aquarell + Tusche 65 €', '35–65 €']),
              dict(hl=True, cells=['A4', 'Fineliner + Highlight 75 € · Pinseltinte 95 € · Aquarell 110 € · Aquarell + Tusche 135 €', '75–135 €']),
              dict(cells=['A3', 'Fineliner + Highlight 150 € · Pinseltinte 190 € · Aquarell 220 € · Aquarell + Tusche 270 €', '150–270 €']),
              dict(cells=['A2', 'Fineliner + Highlight 300 € · Pinseltinte 380 € · Aquarell 440 € · Aquarell + Tusche 540 €', '300–540 €']),
              dict(cells=['Mitarbeiter-Porträts', 'mehrere Personen im gleichen Stil, nach Foto oder live im Büro', 'auf Anfrage'])],
        note='<b>Extras:</b> jede weitere Person oder jedes Haustier A5 +10 € · A4 +25 € · A3 +55 € · A2 +120 € · bunter Aquarell-Hintergrund +10 € · Goldtinte oder Blattgold +30 € · Rahmen ab +14 €, hochwertig ab +25 €, günstig +15 € (ab A4) · Museumsglas ab +29 € · Grußkarte +10 € · Leinwand oder gerahmter Druck ab +39 € · Express in 3 Tagen +20 € · live bei Ihnen vor Ort: Aufpreis nach Absprache. Ab 4 gleichen Porträts 5 % Mengenrabatt. <b>Bildrechte:</b> Nutzung mit Namensnennung (Website, Social Media, intern) inklusive, Werbung +150 €, Total Buyout +400 € – das Urheberrecht bleibt bei mir.',
        steps_title="So einfach geht's",
        steps=['<b>Foto schicken:</b> über das Formular auf der Website oder per E-Mail.',
               '<b>Angebot &amp; Rechnung:</b> Preis und Zeitplan, bevor etwas bezahlt wird.',
               '<b>Fertig:</b> per Post (ab 9,79 €), Abholung in Berlin oder live übergeben.'],
        exp_title='Erfahrung',
        exp='<b>Porträt-Ausstellung im Berliner Restaurant Spaghetteria</b>, Team-Porträts für GELB Architekten, Mitarbeiter-Porträts als Projekt im Kunst-Leistungskurs und <b>hunderte live gezeichnete Gesichter</b> im Mauerpark, am Brandenburger Tor und auf Events mit über 1.500 Gästen.',
        pics=styles('de', ['ruhig, klar, zart', 'stark, ernst, intensiv', 'verspielt, lebendig', 'vielschichtig']),
        cta='Ihr Porträt in 3 Schritten – schreiben Sie mir.', cta_sub='Unverbindlich: Ich melde mich am selben Werktag mit Preis und Zeitplan.',
        legal='SmileyFoxyPortraits · Aydan Lig\'on · Berlin · Stand Januar 2027 · Endpreise, gemäß § 19 UStG wird keine Umsatzsteuer berechnet.'),

    'info-sheet-portraits-private-and-teams': dict(
        qr='https://smileyfoxyportraits.com/en/commission.html', qr_label='Scan to order a portrait',
        lang='en', title='Info sheet: commissioned portraits, private & for teams', what='Commissioned portraits · Private &amp; for teams · Berlin',
        eyebrow='As a gift, for the wall or for the whole team',
        h1='Hand-painted portraits – <em>personal</em>, not off the shelf.',
        lead='From a photo or live on site, in fineliner, watercolour or both. I draw by feel: ink looks serious and clear, watercolour playful and cheerful, both together layered – every portrait one of a kind.',
        hero='portraits-hero.jpg',
        cards=[('As a gift', 'For a birthday, anniversary or farewell: an original instead of a voucher. Framed and gift-wrapped on request.'),
               ('For the wall', 'From a small A5 portrait to a large A2 for living room or office – with gold ink or a colourful watercolour background.'),
               ('For teams', 'Staff portraits in a consistent style: for the team page, the office wall or as a farewell gift. Package price on request.')],
        table_title='Prices', head=['Size', 'Style', 'Price'],
        rows=[dict(cells=['A5', 'Fineliner + highlight €35 · Brush ink €45 · Watercolour €50 · Watercolour + ink €65', '€35–65']),
              dict(hl=True, cells=['A4', 'Fineliner + highlight €75 · Brush ink €95 · Watercolour €110 · Watercolour + ink €135', '€75–135']),
              dict(cells=['A3', 'Fineliner + highlight €150 · Brush ink €190 · Watercolour €220 · Watercolour + ink €270', '€150–270']),
              dict(cells=['A2', 'Fineliner + highlight €300 · Brush ink €380 · Watercolour €440 · Watercolour + ink €540', '€300–540']),
              dict(cells=['Staff portraits', 'several people in the same style, from photos or live in the office', 'on request'])],
        note='<b>Extras:</b> each extra person or pet A5 +€10 · A4 +€25 · A3 +€55 · A2 +€120 · colourful watercolour background +€10 · gold ink or gold leaf +€30 · frame from +€14, premium from +€25, budget +€15 (from A4) · museum glass from +€29 · greeting card +€10 · canvas or framed print from +€39 · express in 3 days +€20 · live at your place: surcharge by arrangement. 5% volume discount from 4 portraits of the same kind. <b>Image rights:</b> use with name credit (website, social media, internal) included, advertising +€150, total buyout +€400 – copyright stays with me.',
        steps_title='How it works',
        steps=['<b>Send a photo:</b> via the form on the website or by email.',
               '<b>Offer &amp; invoice:</b> price and timeline before anything is paid.',
               '<b>Done:</b> by post (from €9.79), pickup in Berlin or handed over live.'],
        exp_title='Experience',
        exp='<b>Portrait exhibition at the Berlin restaurant Spaghetteria</b>, team portraits for GELB Architekten, staff portraits as a project in an advanced art course and <b>hundreds of faces drawn live</b> in Mauerpark, at the Brandenburg Gate and at events with over 1,500 guests.',
        pics=styles('en', ['calm, clear, tender', 'strong, serious', 'playful, lively', 'layered']),
        cta='Your portrait in 3 steps – write to me.', cta_sub='No obligation: I get back to you the same working day with price and timeline.',
        legal='SmileyFoxyPortraits · Aydan Lig\'on · Berlin · As of January 2027 · Final prices, no VAT charged under § 19 UStG.'),
    'infoblatt-kleckerkasten-teamworkshop': dict(
        kind='kk', qr='https://smileyfoxyportraits.com/kleckerkasten/#anfrage-kleckerkasten', qr_label='Scannen &amp; Workshop anfragen',
        lang='de', title='Infoblatt: Der Kleckerkasten – Teambuilding-Workshop', what='Der Kleckerkasten · Teamworkshop · Berlin',
        eyebrow='Teambuilding für Büros, Kanzleien &amp; Teams',
        h1='Kopf aus, Hände an: einfach mal drauflos <em>klecksen</em>.',
        lead='Der Kleckerkasten ist ein mobiler Kreativ-Workshop, inspiriert von Methoden der Kunsttherapie. Ich bringe Leinwände, Farben und Malutensilien direkt zu Ihnen. Ihr Team malt frei, ohne Leistungsdruck und ohne „richtig“ oder „falsch“ – am Ende steht ein großes, gemeinsames Kunstwerk für Ihre Räume.',
        villain='Statt Kacheln im Video-Call: Im Kleckerkasten bleiben die Laptops zu: ein halber Tag mit Farbe an den Händen, nebeneinander statt in getrennten Fenstern. <b>Weg vom Bildschirm, hin zueinander.</b>',
        hero='kleckerkasten-hero.jpg',
        steps_title='Ablauf',
        steps3=[('Ankommen', 'Kurze Lockerungsübungen mit Farbe, um das „Ich kann nicht malen“ loszulassen.'),
                ('Ausdrücken', 'Jede Person malt intuitiv. Dann wandern die Bilder weiter und werden gemeinsam weitergemalt.'),
                ('Verbinden', 'Alles fließt in eine große Teamleinwand. Kurze Reflexion: Was nehmen wir mit?')],
        good_title='Was es Ihrem Team bringt',
        good=['<b>Teamgeist:</b> Kolleg:innen erleben sich von einer neuen Seite.',
              '<b>Spaß:</b> lachen, klecksen, gemeinsam etwas Verrücktes schaffen.',
              '<b>Stressabbau:</b> Malen entschleunigt spürbar.',
              '<b>Ohne Druck:</b> keine Vorkenntnisse, keine Bewertung, kein Talent nötig.',
              '<b>Bleibendes Ergebnis:</b> eine gemeinsame Leinwand für Ihre Räume.'],
        table_title='Kosten wie ein Team-Workshop – nur dass ich zu Ihnen komme',
        head=['', 'Team-Coaching-Workshop', 'Kunsttherapeutischer Team-Workshop*', 'Der Kleckerkasten'],
        rows=[['Ort', 'Seminarraum oder bei Ihnen', 'Praxis oder Atelier', 'Ich komme zu Ihnen – mit allem Material'],
              ['Preis (½ Tag, ganzes Team)', 'ca. 800–1.800 € zzgl. MwSt.', 'ab ca. 600 € zzgl. MwSt.', '79 € pro Person · ab der 6. Person 49 €'],
              ['Was bleibt?', 'Notizen &amp; Vereinbarungen', 'eigene Bilder', 'ein großes Team-Kunstwerk fürs Büro']],
        note='* bei ausgebildeten Kunsttherapeut:innen, nicht mein Angebot. Typische Berliner Honorare, Stand Oktober 2026, ohne Gewähr.',
        deal_badge='Preis · halber Tag', deal_big='79 € pro Person<br><small>ab der 6. Person 49 €</small>',
        deal_sub='Endpreise für den ganzen Workshop: keine Anreise, keine Raummiete, Material und großformatiges Team-Kunstwerk inklusive. Optional: Live-Porträts Ihrer Mitarbeitenden.',
        pilot='<b>Pilot-Angebot für das erste Team:</b> 59 € pro Person, ab der 6. Person 29 € – im Gegenzug Fotos vom Workshop (mit Einverständnis aller) und, sofern Sie zufrieden sind, eine kurze Bewertung.',
        exp_title='Erfahrung',
        exp='<b>Erfahrung:</b> gebucht für Januar 2027 von <b>Sportsfreund Berlin</b>, Firmenfeiern bei <b>cinnamon</b> und <b>GELB Architekten</b>, Live-Kunst bei Großveranstaltungen mit über 1.500 Gästen.',
        cta='Passt das zu Ihrem Team? Schreiben Sie mir.', cta_sub='Start: ein kurzes, unverbindliches Telefonat (ca. 10 Minuten) – gern rufe ich Sie zurück.',
        legal='Der Kleckerkasten ist ein kreatives Teamangebot, inspiriert von Methoden der Kunsttherapie, und ersetzt keine Therapie. · SmileyFoxyPortraits · Aydan Lig\'on · Berlin · Stand Januar 2027 · Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.'),

    'info-sheet-kleckerkasten-team-workshop': dict(
        kind='kk', qr='https://smileyfoxyportraits.com/en/events.html#anfrage-kleckerkasten', qr_label='Scan to enquire',
        lang='en', title='Info sheet: Der Kleckerkasten – team building workshop', what='Der Kleckerkasten · Team workshop · Berlin',
        eyebrow='Team building for offices, law firms &amp; teams',
        h1='Head off, hands on: just <em>splash</em> away.',
        lead='The Kleckerkasten (German for “splash box”) is a mobile creative workshop inspired by methods of art therapy. I bring canvases, paints and painting supplies straight to you. Your team experiments freely – no pressure to perform, no “right” or “wrong” – and ends up with a large shared artwork for your offices.',
        villain='Instead of tiles in a video call: in the Kleckerkasten the laptops stay shut: half a day with paint on your hands, side by side instead of in separate windows. <b>Off the screen, back to each other.</b>',
        hero='kleckerkasten-hero.jpg',
        steps_title='How it works',
        steps3=[('Arrive', 'Short warm-up exercises with paint to let go of the “I can’t paint”.'),
                ('Express', 'Everyone paints intuitively. Then the pictures move on and get painted further together.'),
                ('Connect', 'Everything flows into one big team canvas. A short reflection: what do we take away?')],
        good_title='What it gives your team',
        good=['<b>Team spirit:</b> colleagues see a new side of each other.',
              '<b>Fun:</b> laughing, splashing, creating something wild together.',
              '<b>Stress relief:</b> painting noticeably slows things down.',
              '<b>No pressure:</b> no experience, no judging, no talent needed.',
              '<b>A lasting result:</b> a shared canvas for your rooms.'],
        table_title='Costs like a team workshop – except that I come to you',
        head=['', 'Team coaching workshop', 'Art-therapy team workshop*', 'The Kleckerkasten'],
        rows=[['Place', 'Seminar room or at your place', 'Practice or studio', 'I come to you – with all materials'],
              ['Price (½ day, whole team)', 'approx. €800–1,800 plus VAT', 'from approx. €600 plus VAT', '€79 per person · from the 6th person €49'],
              ['What remains?', 'notes &amp; agreements', 'your own pictures', 'a large team artwork for the office']],
        note='* run by qualified art therapists, not my offer. Market prices: typical Berlin fees, as of October 2026, without guarantee.',
        deal_badge='Price · half a day', deal_big='€79 per person<br><small>from the 6th person €49</small>',
        deal_sub='Final prices for the whole workshop: no travel, no room hire, materials and a large team artwork included. Optional: live portraits of your staff.',
        pilot='<b>Pilot offer for the first team:</b> €59 per person, €29 from the 6th person – in return for photos of the workshop (with everyone’s consent) and, if you’re happy, a short review.',
        exp_title='Experience',
        exp='<b>Experience:</b> booked for January 2027 by <b>Sportsfreund Berlin</b>, plus company parties at <b>cinnamon</b> and <b>GELB Architekten</b> and live art at large events with over 1,500 guests.',
        cta='Right for your team? Write to me.', cta_sub='To start: a short call of about 10 minutes, no obligation – I’m happy to call you back.',
        legal='Der Kleckerkasten is a creative team offer inspired by methods of art therapy and does not replace therapy. · SmileyFoxyPortraits · Aydan Lig\'on · Berlin · As of January 2027 · No VAT is charged under § 19 UStG (small business).'),
}

if __name__ == '__main__':
    only = sys.argv[1:]
    for name, s in SHEETS.items():
        if only and name not in only:
            continue
        html = os.path.join(HERE, name + '.html')
        with open(html, 'w', encoding='utf-8') as f:
            f.write(page_kk(s) if s.get('kind') == 'kk' else page(s))
        pdf = os.path.abspath(os.path.join(OUT, name + '.pdf'))
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--hide-scrollbars',
                        '--print-to-pdf=' + pdf, 'file:///' + html.replace('\\', '/')], check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print('wrote', pdf)
