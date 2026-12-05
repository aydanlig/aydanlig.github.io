/* =========================================================
   NÄCHSTE TERMINE – the one list of upcoming appearances
   (markets, Christmas markets, bands drawn live …)

   Shown automatically on:
   - the thin bar above the header on every page ("Nächster Termin")
   - /about/#termine and /eventkalender/#termine (+ the English pages)
   Past dates leave the upcoming list by themselves the day after – no need to delete them.

   TO ADD ONE: copy a line { … }, change it, keep the comma at the end.
   date:  "JJJJ-MM-TT" (year-month-day)
   time:  free text, e.g. "ab 17 Uhr" (optional)
   kind:  "markt" | "festival" | "konzert" | "event"
   title / place: what people see (German); title_en / place_en: English (optional)
   map:   Google-Maps link (optional)
   info / info_en: extra line after the place, e.g. "ich zeichne Konzert-Skizzen" (optional)
   links: band pages, e.g. [["Bandcamp", "https://…"], ["Instagram", "https://…"]] (optional) – promote the bands who invite me
   img:   past dates only – drawings from that night, e.g. ["band-41", "band-42"] (files img/musik/NAME.jpg + NAME-klein.jpg)
   pending: true → shows the "Angefragt / Pending" label (applied or asked, not confirmed yet). Delete the line once it's confirmed.
   Done dates move to "Vergangene Events" (folded, under the list on Wo & wann) by themselves.
   ========================================================= */
window.TERMINE = [
	{ date: "2026-10-02", time: "Fr bis So, 3 Tage", time_en: "Fri to Sun, 3 days", kind: "festival", title: "Live-Porträts auf dem Saunasplash-Festival", title_en: "Live portraits at the Saunasplash festival", place: "Saunasplash-Festival, Berlin", info: "50+ Aquarell- und Tusche-Porträts", info_en: "50+ watercolour and ink portraits", links: [["Mehr dazu", "/referenzen/#saunasplash"]] },
	{ date: "2026-10-09", kind: "event", title: "Live-Porträts beim Firmen-BBQ der Beta GmbH", title_en: "Live portraits at the Beta GmbH company BBQ", place: "Beta GmbH, Berlin", info: "Live-Zeichnungen für das Team", info_en: "live drawings for the team" },
	{ date: "2026-11-10", kind: "konzert", title: "¡YUMNUT!WORLDWIDE! live gezeichnet", title_en: "Drawing ¡YUMNUT!WORLDWIDE! live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin", img: ["band-41", "band-42", "band-43", "band-44", "band-45", "band-46"] },
	{ date: "2026-11-11", kind: "konzert", title: "Mad Kittens & Beraudechange live gezeichnet", title_en: "Drawing Mad Kittens & Beraudechange live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin", img: ["band-47", "band-48", "band-49", "band-50", "band-51", "band-52"] },
	{ date: "2026-11-12", kind: "konzert", title: "Pat and the Pissers live gezeichnet", title_en: "Drawing Pat and the Pissers live", place: "K19", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", img: ["band-57", "band-58", "band-59", "band-60", "band-53", "band-54", "band-55", "band-56"] },
	{ date: "2026-11-13", kind: "konzert", title: "Soul Syndicate live gezeichnet", title_en: "Drawing Soul Syndicate live", place: "Junction Bar, Gneisenaustr. 18, Kreuzberg", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Junction+Bar+Gneisenaustra%C3%9Fe+18+Berlin", img: ["band-61", "band-62"] },
	{ date: "2026-11-16", cancelled: true, time: "ab 19 Uhr", time_en: "from 7 pm", kind: "konzert", title: "I Love You Honey Bunny & ILA live gezeichnet", title_en: "Drawing I Love You Honey Bunny & ILA live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", links: [["Bandcamp", "https://iloveyouhoneybunny.bandcamp.com/"], ["Instagram", "https://www.instagram.com/iloveyouhoneybunnyband/"]], map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2026-11-21", cancelled: true, kind: "konzert", title: "Buster Beat live gezeichnet (Mauerpark an dem Tag kürzer)", title_en: "Drawing Buster Beat live (shorter Mauerpark day)", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2026-12-03", time: "ab 20 Uhr", time_en: "from 8 pm", kind: "konzert", title: "DOSIS & Marmor live gezeichnet", title_en: "Drawing DOSIS & Marmor live", place: "Junction Bar, Gneisenaustr. 18, Kreuzberg", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Junction+Bar+Gneisenaustra%C3%9Fe+18+Berlin" },
	{ date: "2026-12-04", time: "ab 20 Uhr", time_en: "from 8 pm", kind: "konzert", title: "Yetzt, Black Pope & Furie live gezeichnet", title_en: "Drawing Yetzt, Black Pope & Furie live", place: "Urban Spree, Revaler Str. 99, Friedrichshain", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", links: [["Instagram", "https://www.instagram.com/weareyetzt/"]], map: "https://maps.google.com/?q=Urban+Spree+Revaler+Stra%C3%9Fe+99+Berlin" },
	{ date: "2026-12-05", time: "10–16 Uhr", time_en: "10 am – 4 pm", kind: "markt", title: "Live-Porträts beim Weihnachts-Kunstmarkt der Buchkantine", title_en: "Live portraits at the Buchkantine Christmas art market", place: "Buchkantine (Terrasse)", links: [["Instagram", "https://www.instagram.com/p/DfpcWVvDcUb/"]] },
	{ date: "2026-12-06", time: "14–19 Uhr", time_en: "2–7 pm", kind: "markt", title: "Live-Porträts beim Winterbasar der Regenbogenfabrik", title_en: "Live portraits at the Regenbogenfabrik winter bazaar", place: "Regenbogenfabrik, Lausitzer Str. 21a, Kreuzberg", map: "https://maps.google.com/?q=Regenbogenfabrik+Lausitzer+Stra%C3%9Fe+21a+Berlin" },
	{ date: "2026-12-08", time: "ab 20 Uhr", time_en: "from 8 pm", kind: "konzert", title: "Antillectual live gezeichnet", title_en: "Drawing Antillectual live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2026-12-09", time: "ab 17 Uhr", time_en: "from 5 pm", kind: "markt", title: "Live-Porträts auf dem Weihnachtsmarkt", title_en: "Live portraits at the Christmas market", place: "Schloss Charlottenburg · Pagodenzelt", place_en: "Charlottenburg Palace · pagoda tent", map: "https://maps.google.com/?q=Weihnachtsmarkt+Schloss+Charlottenburg" },
	{ date: "2026-12-11", time: "ab 20:30 Uhr", time_en: "from 8:30 pm", kind: "konzert", title: "Funkverband live gezeichnet", title_en: "Drawing Funkverband live", place: "Junction Bar, Gneisenaustr. 18, Kreuzberg", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Junction+Bar+Gneisenaustra%C3%9Fe+18+Berlin" },
	{ date: "2026-12-12", time: "12–20 Uhr", time_en: "12–8 pm", kind: "markt", title: "Live-Porträts beim Weihnachtsrodeo Designmarkt", title_en: "Live portraits at the Weihnachtsrodeo design market", place: "Colosseum Berlin, Schönhauser Allee 123 · Saal 9", links: [["Instagram", "https://www.instagram.com/weihnachtsrodeo/"]], map: "https://maps.google.com/?q=Colosseum+Sch%C3%B6nhauser+Allee+123+Berlin" },
	{ date: "2026-12-13", time: "ca. 13–18 Uhr", time_en: "approx. 1–6 pm", kind: "markt", title: "Live-Porträts beim Gütermarkt – Winterweihnachtsedition", title_en: "Live portraits at the Gütermarkt winter Christmas edition", place: "ZK/U, Siemensstr. 27, Moabit", map: "https://maps.google.com/?q=ZK%2FU+Siemensstra%C3%9Fe+27+Berlin" },
	{ date: "2026-12-14", time: "ab 17 Uhr", time_en: "from 5 pm", kind: "markt", title: "Live-Porträts auf dem Weihnachtsmarkt", title_en: "Live portraits at the Christmas market", place: "Schloss Charlottenburg · Pagodenzelt", place_en: "Charlottenburg Palace · pagoda tent", map: "https://maps.google.com/?q=Weihnachtsmarkt+Schloss+Charlottenburg" },
	{ date: "2026-12-20", time: "12–19 Uhr", time_en: "12–7 pm", kind: "markt", title: "Live-Porträts auf dem Advents-Ökomarkt", title_en: "Live portraits at the Advent organic market", place: "Kollwitzplatz, Prenzlauer Berg", map: "https://maps.google.com/?q=%C3%96komarkt+Kollwitzplatz+Berlin" },
	{ date: "2026-12-21", time: "ab 17 Uhr", time_en: "from 5 pm", kind: "markt", title: "Live-Porträts auf dem Weihnachtsmarkt", title_en: "Live portraits at the Christmas market", place: "Schloss Charlottenburg · Pagodenzelt", place_en: "Charlottenburg Palace · pagoda tent", map: "https://maps.google.com/?q=Weihnachtsmarkt+Schloss+Charlottenburg" },
	{ date: "2027-01-25", kind: "konzert", title: "Knitting live gezeichnet", title_en: "Drawing Knitting live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2027-01-27", kind: "konzert", title: "Euroteuro live gezeichnet", title_en: "Drawing Euroteuro live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", links: [["Bandcamp", "https://euroteuro.bandcamp.com/"], ["Instagram", "https://www.instagram.com/euroteuro/"]], map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2027-01-29", kind: "konzert", title: "BE NOISE Live Battle – Bands live gezeichnet (Abend 1)", title_en: "BE NOISE Live Battle – drawing bands live (night 1)", place: "BE NOISE, Berlin", map: "" },
	{ date: "2027-01-30", kind: "konzert", title: "BE NOISE Live Battle – Bands live gezeichnet (Abend 2)", title_en: "BE NOISE Live Battle – drawing bands live (night 2)", place: "BE NOISE, Berlin", map: "" },
	{ date: "2027-03-11", kind: "konzert", title: "Death By Horse live gezeichnet", title_en: "Drawing Death By Horse live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", links: [["Bandcamp", "https://deathbyhorse.bandcamp.com/"]], map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	/* --- added 05.12.2026: past dates from Todoist that were missing --- */
	{ date: "2026-11-02", time: "ab 19 Uhr", time_en: "from 7 pm", kind: "konzert", title: "Robber Robber & studio20 live gezeichnet", title_en: "Drawing Robber Robber & studio20 live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2026-11-22", time: "12–20 Uhr", time_en: "12–8 pm", kind: "markt", title: "Live-Porträts beim Heissa Holzmarkt", title_en: "Live portraits at Heissa Holzmarkt", place: "Holzmarkt 25, Friedrichshain", map: "https://maps.google.com/?q=Holzmarkt+25+Berlin" },
	{ date: "2026-11-23", time: "ab 20 Uhr", time_en: "from 8 pm", kind: "konzert", title: "Black Elephant Band & Gutter Romance live gezeichnet", title_en: "Drawing Black Elephant Band & Gutter Romance live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2026-11-25", time: "ab 17 Uhr", time_en: "from 5 pm", kind: "markt", title: "Live-Porträts auf dem Weihnachtsmarkt", title_en: "Live portraits at the Christmas market", place: "Schloss Charlottenburg · Pagodenzelt", place_en: "Charlottenburg Palace · pagoda tent", map: "https://maps.google.com/?q=Weihnachtsmarkt+Schloss+Charlottenburg" },
	{ date: "2026-11-26", kind: "markt", title: "Live-Porträts auf dem Ökomarkt", title_en: "Live portraits at the organic market", place: "Kollwitzplatz, Prenzlauer Berg", map: "https://maps.google.com/?q=%C3%96komarkt+Kollwitzplatz+Berlin" },
	{ date: "2026-11-26", time: "ab 20 Uhr", time_en: "from 8 pm", kind: "konzert", title: "Rooves live gezeichnet", title_en: "Drawing Rooves live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2026-12-03", kind: "markt", title: "Live-Porträts auf dem Ökomarkt", title_en: "Live portraits at the organic market", place: "Kollwitzplatz, Prenzlauer Berg", map: "https://maps.google.com/?q=%C3%96komarkt+Kollwitzplatz+Berlin" },
	/* --- added 03.12.2026: confirmed dates that were missing --- */
	{ date: "2026-12-04", time: "ab 14 Uhr", time_en: "from 2 pm", kind: "event", title: "Live-Porträts im Café Mokka Milch", title_en: "Live portraits at Café Mokka Milch", place: "Mokka Milch, Karl-Marx-Allee 35, Friedrichshain", map: "https://maps.google.com/?q=Karl-Marx-Allee+35+Berlin" },
	{ date: "2026-12-11", time: "14–18:30 Uhr", time_en: "2–6:30 pm", kind: "event", title: "Live-Porträts beim Weihnachtstag im Musicland", title_en: "Live portraits at Musicland's Christmas day", place: "Musicland Spandau, Klosterstr. 12", map: "https://maps.google.com/?q=Klosterstra%C3%9Fe+12+13581+Berlin" },
	{ date: "2026-12-15", time: "14–17 Uhr", time_en: "2–5 pm", kind: "event", title: "Live-Porträts bei Herrlich Männergeschenke", title_en: "Live portraits at Herrlich Männergeschenke", place: "Herrlich, Bergmannstr. 2, Kreuzberg", map: "https://maps.google.com/?q=Bergmannstra%C3%9Fe+2+10961+Berlin" },
	{ date: "2027-01-02", time: "ab 21 Uhr", time_en: "from 9 pm", kind: "konzert", title: "el PolifoNico live gezeichnet", title_en: "Drawing el PolifoNico live", place: "Junction Bar, Gneisenaustr. 18, Kreuzberg", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches" },
	{ date: "2027-01-09", kind: "konzert", title: "Rat Hole & Not The Ones live gezeichnet", title_en: "Drawing Rat Hole & Not The Ones live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2027-02-17", kind: "konzert", title: "Alien Chicks live gezeichnet", title_en: "Drawing Alien Chicks live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2027-02-22", kind: "konzert", title: "Honig live gezeichnet", title_en: "Drawing Honig live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2026-12-07", time: "ab 19 Uhr", time_en: "from 7 pm", kind: "event", title: "Live-Porträts bei einer Firmen-Weihnachtsfeier", title_en: "Live portraits at a company Christmas party", place: "Privates Event, Berlin-Mitte", place_en: "Private event, Berlin-Mitte" },
	/* --- PENDING (applied / asked, not confirmed yet) --- */
	{ pending: true, date: "2026-12-18", time: "18.–19.12.", time_en: "18–19 Dec", kind: "markt", title: "Live-Porträts beim Heissa Holzmarkt", title_en: "Live portraits at Heissa Holzmarkt", place: "Holzmarkt 25, Friedrichshain", map: "https://maps.google.com/?q=Holzmarkt+25+Berlin" },
	{ pending: true, date: "2026-12-17", time: "17.–18.12.", time_en: "17–18 Dec", kind: "markt", title: "Live-Porträts bei Weihnachten an der Spree", title_en: "Live portraits at Weihnachten an der Spree", place: "Weihnachten an der Spree, Berlin" },
	{ pending: true, date: "2026-12-19", kind: "markt", title: "Live-Porträts beim Berliner Kunstmarkt", title_en: "Live portraits at the Berliner Kunstmarkt", place: "Berliner Kunstmarkt an der Museumsinsel" },
	{ pending: true, date: "2027-03-13", time: "9–14 Uhr", time_en: "9 am – 2 pm", kind: "markt", title: "Live-Porträts zum 4. Geburtstag des Wilhelmsmarkts", title_en: "Live portraits at Wilhelmsmarkt's 4th birthday", place: "Wilhelmsmarkt, Berlin" },
	{ pending: true, date: "2027-03-21", time: "11–18 Uhr", time_en: "11 am – 6 pm", kind: "markt", title: "Kunsthandwerklicher Ostermarkt", title_en: "Easter crafts market", place: "Family & Friends e.V., Berlin", info: "Live-Porträts", info_en: "live portraits" },
	{ pending: true, date: "2027-04-11", time: "11–18 Uhr", time_en: "11 am – 6 pm", kind: "markt", title: "Europäische Tage des Kunsthandwerks", title_en: "European Artistic Crafts Days", place: "Family & Friends e.V., Berlin", info: "Live-Porträts", info_en: "live portraits" },
	{ pending: true, date: "2027-04-30", time: "30.4.–2.5., ab 12 Uhr", time_en: "30 Apr – 2 May, from 12 pm", kind: "markt", title: "KUNST trifft WEIN", title_en: "KUNST trifft WEIN (art meets wine)", place: "Dorfteich Lichtenrade", info: "Live-Porträts", info_en: "live portraits" },
	{ pending: true, date: "2027-05-07", time: "7.–9.5., ab 12 Uhr", time_en: "7–9 May, from 12 pm", kind: "markt", title: "Weinfrühling", title_en: "Weinfrühling wine fair", place: "Ludwig-Beck-Platz", info: "Live-Porträts", info_en: "live portraits" },
	{ pending: true, date: "2027-05-15", time: "15.–17.5., ab 12 Uhr", time_en: "15–17 May, from 12 pm", kind: "markt", title: "WeinPfingsten", title_en: "WeinPfingsten wine fair", place: "Westend", info: "Live-Porträts", info_en: "live portraits" },
	{ pending: true, date: "2027-08-14", kind: "markt", title: "Sommerfest in der Leonhardtstraße", title_en: "Summer fair on Leonhardtstraße", place: "Leonhardtstraße", info: "Live-Porträts", info_en: "live portraits" },
	{ pending: true, date: "2027-09-03", time: "3.–5.9., ab 12 Uhr", time_en: "3–5 Sep, from 12 pm", kind: "markt", title: "Weinbrunnen", title_en: "Weinbrunnen wine fair", place: "Ludwig-Beck-Platz", info: "Live-Porträts", info_en: "live portraits" },
	{ pending: true, date: "2027-09-10", time: "10.–12.9., ab 12 Uhr", time_en: "10–12 Sep, from 12 pm", kind: "festival", title: "40. Wein- und Winzerfest Lichtenrade", title_en: "40th Lichtenrade wine festival", place: "Dorfteich Lichtenrade", info: "Live-Porträts", info_en: "live portraits" },
	{ pending: true, date: "2027-10-03", time: "11–18 Uhr", time_en: "11 am – 6 pm", kind: "markt", title: "Kunst, Handwerk & Design zu Erntedank", title_en: "Art, crafts & design harvest market", place: "Karl-August-Platz", info: "Live-Porträts", info_en: "live portraits" },
	{ pending: true, date: "2027-12-11", time: "11.–12.12., 12–20 Uhr", time_en: "11–12 Dec, 12–8 pm", kind: "markt", title: "WEINachten am Ludwig-Beck-Platz", title_en: "WEINachten Christmas market", place: "Ludwig-Beck-Platz", info: "Live-Porträts", info_en: "live portraits" },
	{ pending: true, date: "2027-12-18", time: "18.–19.12., 12–20 Uhr", time_en: "18–19 Dec, 12–8 pm", kind: "markt", title: "Weihnachten in Westend", title_en: "Christmas in Westend", place: "Westend", info: "Live-Porträts", info_en: "live portraits" },
];

/* MAUERPARK – every Saturday with no other (non-cancelled) date above gets a Mauerpark entry, 12 months ahead. */
(function () {
	var booked = {};
	window.TERMINE.forEach(function (t) { if (!t.cancelled) booked[t.date] = 1; });
	var d = new Date(); d.setHours(12, 0, 0, 0);
	d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7));
	for (var i = 0; i < 53; i++, d.setDate(d.getDate() + 7)) {
		var iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
		if (booked[iso]) continue;
		window.TERMINE.push({ mauer: true, date: iso, time: "14–22 Uhr", time_en: "2–10 pm", kind: "markt", title: "1-€-Schnellskizzen im Mauerpark", title_en: "1-€ quick sketches at Mauerpark", place: "Mauerpark, Prenzlauer Berg", links: [["Zeiten, Orte & Preise", "/eventkalender/#jeden-samstag"]], map: "https://maps.google.com/?q=Mauerpark+Berlin" });
	}
	window.TERMINE.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
})();

/* TODAY BANNER – slim rainbow strip at the top of the page when a date above is today (Berlin time). Never blocks the page; × hides it for this visit. */
(function () {
	var today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
	var hits = window.TERMINE.filter(function (t) { return t.date === today; });
	if (!hits.length) return;
	try { if (sessionStorage.getItem("todayBannerHidden") === today) return; } catch (e) {}
	var en = (document.documentElement.lang || "").indexOf("en") === 0;
	var esc = function (s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
	var items = hits.map(function (t) {
		var time = en ? (t.time_en || t.time) : t.time, place = en ? (t.place_en || t.place) : t.place;
		var where = t.map ? '<a href="' + esc(t.map) + '" target="_blank" rel="noopener">' + esc(place) + "</a>" : esc(place);
		return "<span><strong>" + esc(en ? (t.title_en || t.title) : t.title) + "</strong> · " + (time ? esc(time) + " · " : "") + where + "</span>";
	}).join("");
	var css = "#tb{position:relative;z-index:50;display:flex;align-items:center;justify-content:center;gap:4px 14px;flex-wrap:wrap;padding:8px 44px;color:#fff;font:inherit;font-size:.95rem;line-height:1.35;text-align:center;" +
		"background:linear-gradient(90deg,#ff2d75,#ff9f0a,#e6b800,#30d158,#0a84ff,#bf5af2,#ff2d75);background-size:300% 100%;animation:tbBg 18s linear infinite;text-shadow:0 1px 3px rgba(0,0,0,.45)}" +
		"#tb b{font-weight:800}#tb span{white-space:normal}#tb a{color:#fff;text-decoration:underline;text-underline-offset:2px}" +
		"#tb .x{position:absolute;top:50%;right:8px;transform:translateY(-50%);width:32px;height:32px;border:0;border-radius:50%;background:rgba(0,0,0,.18);color:#fff;font-size:1.2rem;line-height:1;cursor:pointer}" +
		"#tb .x:hover{background:rgba(0,0,0,.32)}@keyframes tbBg{to{background-position:300% 0}}" +
		"@media (prefers-reduced-motion:reduce){#tb{animation:none}}";
	function show() {
		var s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
		var d = document.createElement("div"); d.id = "tb"; d.setAttribute("role", "region"); d.setAttribute("aria-label", en ? "Live today" : "Heute live");
		d.innerHTML = "<b>" + (en ? "🎨 Drawing live today:" : "🎨 Heute zeichne ich live:") + "</b>" + items +
			'<button class="x" aria-label="' + (en ? "Hide" : "Ausblenden") + '">×</button>';
		document.body.insertBefore(d, document.body.firstChild);
		d.querySelector(".x").addEventListener("click", function () {
			d.remove(); try { sessionStorage.setItem("todayBannerHidden", today); } catch (e) {}
		});
	}
	if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
})();
