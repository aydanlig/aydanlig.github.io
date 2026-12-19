# Builds the info-sheet PDFs in /downloads/ (events + portraits, DE + EN).
# This folder starts with "_" so GitHub Pages (Jekyll) does not publish it.
#
#   python build.py            -> writes the HTML next to this file and prints them to ../downloads/*.pdf
#
# Change a price: edit SHEETS below, then run the script again. Keep it in step with
# events.html / en/events.html (Pakete) and commission.html / en/commission.html (Preise, Extras, Versand).
# The Kleckerkasten sheets are older PDFs without a source here; their prices (79 € / 49 €, pilot 59 € / 29 €) are still current.
import os
import subprocess
import sys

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
.pics { flex: 1; min-height: 60pt; display: grid; grid-template-columns: repeat(3, 1fr); gap: 11pt; margin: 10pt 0 13pt; }
.pics img { width: 100%; height: 100%; min-height: 0; object-fit: cover; border-radius: 9pt; display: block; }
footer { flex: none; background: #0f0c0e; color: #f2eae4; padding: 13pt 40pt 10pt; }
footer .row { display: grid; grid-template-columns: 1fr 1fr; gap: 26pt; }
footer h3 { font-size: 12.5pt; line-height: 1.2; }
footer .sub { color: #a88b98; margin-top: 4pt; }
footer .name { font-size: 11pt; }
footer .contact { font-size: 9pt; line-height: 1.55; margin-top: 2pt; }
footer .legal { color: #a88b98; font-size: 7pt; border-top: 1pt solid #2a2226; margin-top: 10pt; padding-top: 7pt; }
"""


def page(s):
    rows = ''.join(
        '<tr%s>%s</tr>' % (' class="hl"' if r.get('hl') else '',
                           ''.join('<td>%s</td>' % c for c in r['cells'][:-1]) + '<td class="price">%s</td>' % r['cells'][-1])
        for r in s['rows'])
    cards = ''.join('<div class="card"><h3>%s</h3>%s</div>' % c for c in s['cards'])
    steps = ''.join('<li>%s</li>' % x for x in s['steps'])
    pics = ''.join('<img src="img/%s" alt="">' % p for p in s['pics'])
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
<footer><div class="row"><div><h3>{s['cta']}</h3><p class="sub">{s['cta_sub']}</p></div>
  <div><p class="name">Aydan Lig'on</p><p class="contact">aydan@smileyfoxyportraits.com<br>smileyfoxyportraits.com · Instagram: @smileyfoxyportraits</p></div></div>
  <p class="legal">{s['legal']}</p></footer>
</body></html>"""


EVENTS_PICS = ['events-1.jpg', 'events-2.jpg', 'events-3.jpg']
PORTRAIT_PICS = ['portraits-1.jpg', 'portraits-2.jpg', 'portraits-3.jpg']

SHEETS = {
    'infoblatt-live-portraits-events': dict(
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
        note='<b>Preise</b> – feste Endpreise in Berlin, jede weitere Stunde +114 €, außerhalb Berlins +25 % (mind. 60 € Reisekosten). Gratis: handbeschriftete Verpackung für jedes Porträt; Tisch und Stühle bringe ich mit. <b>Bildrechte:</b> Nutzung mit Namensnennung inklusive, Werbung +150 €, Total Buyout +400 € pauschal. Kombinierbar mit dem Teamworkshop <i>Der Kleckerkasten</i>.',
        steps_title="So einfach geht's",
        steps=['<b>Anfrage:</b> Datum, Ort, Gästezahl – per E-Mail oder über die Website.',
               '<b>Angebot:</b> Antwort am selben Werktag, transparent und unverbindlich.',
               '<b>Event:</b> Ich bringe alles mit, auch Tisch und Stühle, kein Strom nötig.'],
        exp_title='Erfahrung',
        exp='<b>Großveranstaltungen mit über 1.500 Gästen</b>, Firmenfeiern bei <b>cinnamon</b> und <b>GELB Architekten</b>, Live-Porträt-Aktionen für das Berliner Restaurant Spaghetteria und regelmäßig live im Mauerpark – hunderte gezeichnete Gesichter.',
        pics=EVENTS_PICS,
        cta='Schreiben Sie mir – unverbindlich.', cta_sub='Unverbindlich klären wir, ob Live-Porträts zu Ihrem Event passen – und was es kostet.',
        legal='SmileyFoxyPortraits · Aydan Lig\'on · Berlin · Stand Dezember 2026 · Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.'),

    'info-sheet-live-portraits-events': dict(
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
        note='<b>Prices</b> – fixed final prices in Berlin, each extra hour +€114, outside Berlin +25% (min. €60 travel costs). Free: hand-lettered packaging for every portrait; I bring my own table and chairs. <b>Image rights:</b> use with name credit included, advertising +€150, total buyout +€400 flat. Can be combined with the <i>Der Kleckerkasten</i> team workshop.',
        steps_title='How it works',
        steps=['<b>Enquiry:</b> date, place, number of guests – by email or via the website.',
               '<b>Offer:</b> a reply the same working day, transparent and without obligation.',
               '<b>Event:</b> I bring everything, even table and chairs, no power needed.'],
        exp_title='Experience',
        exp='<b>Large events with over 1,500 guests</b>, company parties at <b>cinnamon</b> and <b>GELB Architekten</b>, live portrait events for the Berlin restaurant Spaghetteria and regularly live in Mauerpark – hundreds of faces drawn.',
        pics=EVENTS_PICS,
        cta='Write to me – no obligation.', cta_sub='No obligation: we clarify whether live portraits suit your event – and what it costs.',
        legal='SmileyFoxyPortraits · Aydan Lig\'on · Berlin · As of December 2026 · No VAT is charged under § 19 UStG (small business).'),

    'infoblatt-portraets-privat-und-teams': dict(
        lang='de', title='Infoblatt: Auftrags-Porträts privat & für Teams', what='Auftrags-Porträts · Privat &amp; für Teams · Berlin',
        eyebrow='Als Geschenk, für die Wand oder fürs ganze Team',
        h1='Handgemalte Porträts – <em>persönlich</em> statt von der Stange.',
        lead='Nach Foto oder live vor Ort, in Fineliner, Aquarell oder beidem. Ich zeichne nach Gefühl: Tusche wirkt ernst und klar, Aquarell verspielt und fröhlich, beides zusammen vielschichtig – jedes Porträt ein Unikat.',
        hero='portraits-hero.jpg',
        cards=[('Als Geschenk', 'Zum Geburtstag, Jahrestag oder Abschied: ein Original statt eines Gutscheins. Auf Wunsch gerahmt und als Geschenk verpackt.'),
               ('Für die Wand', 'Vom kleinen A5-Porträt bis zum Großformat A2 für Wohnzimmer oder Büro – mit Goldtinte oder buntem Aquarell-Hintergrund.'),
               ('Für Teams', 'Mitarbeiter-Porträts im einheitlichen Stil: für die Team-Seite, die Bürowand oder als Abschiedsgeschenk. Paketpreis auf Anfrage.')],
        table_title='Preise', head=['Format', 'Stil', 'Preis'],
        rows=[dict(cells=['A5', 'jeder Stil zum gleichen Preis', '35 €']),
              dict(hl=True, cells=['A4', 'Fineliner + Highlight 75 € · Pinseltinte 95 € · Aquarell 110 € · Aquarell + Tusche 135 €', '75–135 €']),
              dict(cells=['A3', 'Fineliner + Highlight 300 € · Pinseltinte 380 € · Aquarell 440 € · Aquarell + Tusche 540 €', '300–540 €']),
              dict(cells=['A2', 'Fineliner + Highlight 675 € · Pinseltinte 855 € · Aquarell 990 € · Aquarell + Tusche 1.215 €', '675–1.215 €']),
              dict(cells=['Mitarbeiter-Porträts', 'mehrere Personen im gleichen Stil, nach Foto oder live im Büro', 'auf Anfrage'])],
        note='<b>Extras:</b> jede weitere Person oder jedes Haustier A5 +10 € · A4 +25 € · A3 +55 € · A2 +120 € · bunter Aquarell-Hintergrund +10 € · Goldtinte oder Blattgold +30 € · Rahmen einfach +14 € / hochwertig +25 € · Museumsglas +29 € · Express in 3 Tagen +20 € · live bei Ihnen vor Ort: Aufpreis nach Absprache. <b>Bildrechte:</b> Nutzung mit Namensnennung (Website, Social Media, intern) inklusive, Werbung +150 €, Total Buyout +400 € pauschal – das Urheberrecht bleibt bei mir.',
        steps_title="So einfach geht's",
        steps=['<b>Foto schicken:</b> über das Formular auf der Website oder per E-Mail.',
               '<b>Angebot &amp; Rechnung:</b> Preis und Zeitplan, bevor etwas bezahlt wird.',
               '<b>Fertig:</b> per Post (7,90 €, mit Rahmen 8,90 €, ab 150 € kostenlos), Abholung in Berlin oder live übergeben.'],
        exp_title='Erfahrung',
        exp='<b>Porträt-Ausstellung im Berliner Restaurant Spaghetteria</b>, Team-Porträts für GELB Architekten, Mitarbeiter-Porträts als Projekt im Kunst-Leistungskurs und <b>hunderte live gezeichnete Gesichter</b> im Mauerpark, am Brandenburger Tor und auf Events mit über 1.500 Gästen.',
        pics=PORTRAIT_PICS,
        cta='Ihr Porträt in 3 Schritten – schreiben Sie mir.', cta_sub='Unverbindlich: Ich melde mich innerhalb von 48 Stunden mit Preis und Zeitplan.',
        legal='SmileyFoxyPortraits · Aydan Lig\'on · Berlin · Stand Dezember 2026 · Endpreise, gemäß § 19 UStG wird keine Umsatzsteuer berechnet.'),

    'info-sheet-portraits-private-and-teams': dict(
        lang='en', title='Info sheet: commissioned portraits, private & for teams', what='Commissioned portraits · Private &amp; for teams · Berlin',
        eyebrow='As a gift, for the wall or for the whole team',
        h1='Hand-painted portraits – <em>personal</em>, not off the shelf.',
        lead='From a photo or live on site, in fineliner, watercolour or both. I draw by feel: ink looks serious and clear, watercolour playful and cheerful, both together layered – every portrait one of a kind.',
        hero='portraits-hero.jpg',
        cards=[('As a gift', 'For a birthday, anniversary or farewell: an original instead of a voucher. Framed and gift-wrapped on request.'),
               ('For the wall', 'From a small A5 portrait to a large A2 for living room or office – with gold ink or a colourful watercolour background.'),
               ('For teams', 'Staff portraits in a consistent style: for the team page, the office wall or as a farewell gift. Package price on request.')],
        table_title='Prices', head=['Size', 'Style', 'Price'],
        rows=[dict(cells=['A5', 'every style at the same price', '€35']),
              dict(hl=True, cells=['A4', 'Fineliner + highlight €75 · Brush ink €95 · Watercolour €110 · Watercolour + ink €135', '€75–135']),
              dict(cells=['A3', 'Fineliner + highlight €300 · Brush ink €380 · Watercolour €440 · Watercolour + ink €540', '€300–540']),
              dict(cells=['A2', 'Fineliner + highlight €675 · Brush ink €855 · Watercolour €990 · Watercolour + ink €1,215', '€675–1,215']),
              dict(cells=['Staff portraits', 'several people in the same style, from photos or live in the office', 'on request'])],
        note='<b>Extras:</b> each extra person or pet A5 +€10 · A4 +€25 · A3 +€55 · A2 +€120 · colourful watercolour background +€10 · gold ink or gold leaf +€30 · frame simple +€14 / premium +€25 · museum glass +€29 · express in 3 days +€20 · live at your place: surcharge by arrangement. <b>Image rights:</b> use with name credit (website, social media, internal) included, advertising +€150, total buyout +€400 flat – copyright stays with me.',
        steps_title='How it works',
        steps=['<b>Send a photo:</b> via the form on the website or by email.',
               '<b>Offer &amp; invoice:</b> price and timeline before anything is paid.',
               '<b>Done:</b> by post (€7.90, framed €8.90, free from €150), pickup in Berlin or handed over live.'],
        exp_title='Experience',
        exp='<b>Portrait exhibition at the Berlin restaurant Spaghetteria</b>, team portraits for GELB Architekten, staff portraits as a project in an advanced art course and <b>hundreds of faces drawn live</b> in Mauerpark, at the Brandenburg Gate and at events with over 1,500 guests.',
        pics=PORTRAIT_PICS,
        cta='Your portrait in 3 steps – write to me.', cta_sub='No obligation: I get back to you within 48 hours with price and timeline.',
        legal='SmileyFoxyPortraits · Aydan Lig\'on · Berlin · As of December 2026 · Final prices, no VAT charged under § 19 UStG.'),
}

if __name__ == '__main__':
    only = sys.argv[1:]
    for name, s in SHEETS.items():
        if only and name not in only:
            continue
        html = os.path.join(HERE, name + '.html')
        with open(html, 'w', encoding='utf-8') as f:
            f.write(page(s))
        pdf = os.path.abspath(os.path.join(OUT, name + '.pdf'))
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--hide-scrollbars',
                        '--print-to-pdf=' + pdf, 'file:///' + html.replace('\\', '/')], check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print('wrote', pdf)
