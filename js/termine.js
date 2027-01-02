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
   short / short_en: own short name for the thin bar above the header (optional), e.g. "Mauerpark"
   title / place: what people see (German); title_en / place_en: English (optional)
   map:   Google-Maps link (optional)
   info / info_en: extra line after the place, e.g. "ich zeichne Konzert-Skizzen" (optional)
   links: band pages, e.g. [["Bandcamp", "https://…"], ["Instagram", "https://…"]] (optional) – promote the bands who invite me
   img:   past dates only – drawings from that night, e.g. ["band-41", "band-42"] (files img/musik/NAME.jpg + NAME-klein.jpg)
          The scoreboard on the start page shows them tiny: img/mini/NAME.webp, 144 x 144 px (without that file it takes NAME-klein.jpg).
   punk:  every "konzert" gets the pink zigzag label "Punk live" (calendars, lists) and stands in the calendar of the punk page.
          punk: false → a concert without the pink label (optional)
   pending: true → applied or asked, not confirmed yet: NOT shown anywhere on the site. Confirmed? Delete "pending: true, " and the date appears.
   Done dates move by themselves into the "News: vergangene Events" cards on /eventkalender/ + /en/event-calendar/ (cancelled and pending ones are left out).
   Add img: [...] to a done date and its card shows the first drawing on top.
   ========================================================= */
window.TERMINE = [
	{ date: "2026-10-02", time: "Fr bis So, 3 Tage", time_en: "Fri to Sun, 3 days", kind: "festival", title: "Live-Porträts auf dem Saunasplash-Festival", title_en: "Live portraits at the Saunasplash festival", place: "Saunasplash-Festival, Berlin", info: "50+ Aquarell- und Tusche-Porträts", info_en: "50+ watercolour and ink portraits", links: [["Mehr dazu", "/referenzen/#saunasplash"]], img: ["/img/fotos/event-saunasplash-3x2.jpg", "/img/fotos/stand-saunasplash-portraets-3x2.jpg", "/img/fotos/aydan-am-stand.jpg", "/img/fotos/stand-zelt-3x2.jpg", "/img/fotos/stand-saunasplash-nacht-4x5.jpg"],
		imgAlts: ["Zwei live gemalte Aquarell-Porträts vom Saunasplash-Festival", "Porträts und Beispielbilder auf meinem Stand beim Saunasplash-Festival", "Aydan an seinem Stand auf dem Saunasplash-Festival", "Mein Porträt-Stand nachts beim Saunasplash-Festival", "Der beleuchtete Porträt-Stand bei Nacht auf dem Saunasplash-Festival"],
		imgAlts_en: ["Two watercolour portraits painted live at Saunasplash festival", "Portraits and sample pictures on my stand at Saunasplash festival", "Aydan at his stand at Saunasplash festival", "My portrait stand at night at Saunasplash festival", "The lit-up portrait stand at night at Saunasplash festival"] },
	{ date: "2026-10-09", kind: "event", title: "Live-Porträts beim Firmen-BBQ der Beta GmbH", title_en: "Live portraits at the Beta GmbH company BBQ", place: "Beta GmbH, Berlin", info: "Live-Zeichnungen für das Team", info_en: "live drawings for the team" },
	{ date: "2026-11-10", kind: "konzert", title: "¡YUMNUT!WORLDWIDE! live gezeichnet", title_en: "Drawing ¡YUMNUT!WORLDWIDE! live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin", img: ["band-46", "band-41", "band-42", "band-43", "band-44", "band-45"] },
	{ date: "2026-11-11", kind: "konzert", title: "Mad Kitten & Bureau de Change live gezeichnet", title_en: "Drawing Mad Kitten & Bureau de Change live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin", img: ["band-49", "band-47", "band-48", "band-50", "band-51", "band-52"] },
	{ date: "2026-11-12", kind: "konzert", title: "Pat and the Pissers live gezeichnet", title_en: "Drawing Pat and the Pissers live", place: "K19", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", img: ["band-60", "band-57", "band-58", "band-59", "band-53", "band-54", "band-55", "band-56"] },
	{ date: "2026-11-13", kind: "konzert", title: "Soul Syndicate live gezeichnet", title_en: "Drawing Soul Syndicate live", place: "Junction Bar, Gneisenaustr. 18, Kreuzberg", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Junction+Bar+Gneisenaustra%C3%9Fe+18+Berlin", img: ["band-61", "band-62"] },
	{ date: "2026-11-16", cancelled: true, time: "ab 19 Uhr", time_en: "from 7 pm", kind: "konzert", title: "I Love You Honey Bunny & ILA live gezeichnet", title_en: "Drawing I Love You Honey Bunny & ILA live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", links: [["Bandcamp", "https://iloveyouhoneybunny.bandcamp.com/"], ["Instagram", "https://www.instagram.com/iloveyouhoneybunnyband/"]], map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2026-11-21", cancelled: true, kind: "konzert", title: "Buster Beat live gezeichnet (Mauerpark an dem Tag kürzer)", title_en: "Drawing Buster Beat live (shorter Mauerpark day)", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2026-12-04", time: "ab 20 Uhr", time_en: "from 8 pm", kind: "konzert", title: "Yetzt & Black Pope live gezeichnet", title_en: "Drawing Yetzt & Black Pope live", place: "Urban Spree, Revaler Str. 99, Friedrichshain", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", links: [["Instagram", "https://www.instagram.com/weareyetzt/"]], map: "https://maps.google.com/?q=Urban+Spree+Revaler+Stra%C3%9Fe+99+Berlin", img: ["band-66", "band-63", "band-65", "band-67", "band-68", "band-69", "band-70"] },
	{ date: "2026-12-05", cancelled: true, time: "10–16 Uhr", time_en: "10 am – 4 pm", kind: "markt", title: "Live-Porträts beim Weihnachts-Kunstmarkt der Buchkantine", title_en: "Live portraits at the Buchkantine Christmas art market", place: "Buchkantine (Terrasse)", links: [["Instagram", "https://www.instagram.com/p/DfpcWVvDcUb/"]] },
	{ date: "2026-12-06", cancelled: true, time: "14–19 Uhr", time_en: "2–7 pm", kind: "markt", title: "Live-Porträts beim Winterbasar der Regenbogenfabrik", title_en: "Live portraits at the Regenbogenfabrik winter bazaar", place: "Regenbogenfabrik, Lausitzer Str. 21a, Kreuzberg", map: "https://maps.google.com/?q=Regenbogenfabrik+Lausitzer+Stra%C3%9Fe+21a+Berlin" },
	{ date: "2026-12-08", cancelled: true, time: "ab 20 Uhr", time_en: "from 8 pm", kind: "konzert", title: "Antillectual live gezeichnet", title_en: "Drawing Antillectual live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2026-12-13", cancelled: true, time: "ca. 13–18 Uhr", time_en: "approx. 1–6 pm", kind: "markt", title: "Live-Porträts beim Gütermarkt – Winterweihnachtsedition", title_en: "Live portraits at the Gütermarkt winter Christmas edition", place: "ZK/U, Siemensstr. 27, Moabit", map: "https://maps.google.com/?q=ZK%2FU+Siemensstra%C3%9Fe+27+Berlin" },
	{ date: "2027-01-25", kind: "konzert", title: "Knitting live gezeichnet", title_en: "Drawing Knitting live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2027-01-27", kind: "konzert", title: "Euroteuro live gezeichnet", title_en: "Drawing Euroteuro live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", links: [["Bandcamp", "https://euroteuro.bandcamp.com/"], ["Instagram", "https://www.instagram.com/euroteuro/"]], map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2027-01-29", kind: "konzert", title: "remine live gezeichnet", title_en: "Drawing remine live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2027-01-30", kind: "konzert", title: "BE NOISE Live Battle – Bands live gezeichnet", title_en: "BE NOISE Live Battle – drawing bands live", place: "BE NOISE, Berlin", map: "" },
	{ date: "2027-03-11", kind: "konzert", title: "Death By Horse live gezeichnet", title_en: "Drawing Death By Horse live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", links: [["Bandcamp", "https://deathbyhorse.bandcamp.com/"]], map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	/* --- added 05.12.2026: past dates from Todoist that were missing --- */
	{ date: "2026-11-02", time: "ab 19 Uhr", time_en: "from 7 pm", kind: "konzert", title: "Robber Robber & studio20 live gezeichnet", title_en: "Drawing Robber Robber & studio20 live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin", img: ["band-32", "band-31", "band-29", "band-27", "band-28", "band-30", "band-24", "band-25", "band-26"] },
	{ date: "2026-11-22", time: "12–20 Uhr", time_en: "12–8 pm", kind: "markt", title: "Live-Porträts beim Heissa Holzmarkt", title_en: "Live portraits at Heissa Holzmarkt", place: "Holzmarkt 25, Friedrichshain", map: "https://maps.google.com/?q=Holzmarkt+25+Berlin", img: ["holzmarkt-1", "holzmarkt-2", "holzmarkt-3"] },
	{ date: "2026-12-10", cancelled: true, kind: "konzert", title: "Hey Erection live gezeichnet", title_en: "Drawing Hey Erection live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	/* --- added 03.12.2026: confirmed dates that were missing --- */
	{ date: "2026-12-04", time: "ab 14 Uhr", time_en: "from 2 pm", kind: "event", title: "Live-Porträts im Café Mokka Milch", title_en: "Live portraits at Café Mokka Milch", place: "Mokka Milch, Karl-Marx-Allee 35, Friedrichshain", map: "https://maps.google.com/?q=Karl-Marx-Allee+35+Berlin", links: [["Mehr dazu", "/eventkalender/#regentage"]], img: ["mokka-milch-3", "mokka-milch-4", "mokka-milch-1", "mokka-milch-2", "band-64"] },
	{ date: "2026-12-11", cancelled: true, time: "14–18:30 Uhr", time_en: "2–6:30 pm", kind: "event", title: "Live-Porträts beim Weihnachtstag im Musicland", title_en: "Live portraits at Musicland's Christmas day", place: "Musicland Spandau, Klosterstr. 12", map: "https://maps.google.com/?q=Klosterstra%C3%9Fe+12+13581+Berlin" },
	{ date: "2027-01-09", kind: "konzert", title: "Rat Hole & Not The Ones live gezeichnet", title_en: "Drawing Rat Hole & Not The Ones live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2027-01-16", time: "ab 20 Uhr (Einlass 19 Uhr)", time_en: "from 8 pm (doors 7 pm)", kind: "konzert", title: "Power Müsli of Death & Angelika Express live gezeichnet", title_en: "Drawing Power Müsli of Death & Angelika Express live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", links: [["Bandcamp", "https://pmod.bandcamp.com/"], ["Instagram", "https://www.instagram.com/pmodband/"], ["Tickets", "https://vvk.link/3rvlink"]], map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2027-02-09", time: "ab 20 Uhr", time_en: "from 8 pm", kind: "konzert", title: "Johnny Dynamite live gezeichnet", title_en: "Drawing Johnny Dynamite live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2027-02-15", kind: "konzert", title: "GLUT live gezeichnet (BURN Tour)", title_en: "Drawing GLUT live (BURN Tour)", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2027-02-17", kind: "konzert", title: "Alien Chicks live gezeichnet", title_en: "Drawing Alien Chicks live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2027-02-22", kind: "konzert", title: "Honig live gezeichnet", title_en: "Drawing Honig live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2027-03-01", time: "ab 20 Uhr", time_en: "from 8 pm", kind: "konzert", title: "The Overjoyed live gezeichnet", title_en: "Drawing The Overjoyed live", place: "Schokoladen, Ackerstr. 169", info: "ich zeichne Konzert-Skizzen", info_en: "drawing concert sketches", map: "https://maps.google.com/?q=Schokoladen+Ackerstra%C3%9Fe+169+Berlin" },
	{ date: "2026-12-07", time: "ab 19 Uhr", time_en: "from 7 pm", kind: "event", title: "Live-Porträts bei der Weihnachtsfeier von cinnamon", title_en: "Live portraits at cinnamon's Christmas party", place: "Underground Clubhouse, Berlin-Mitte", info: "Gäste live gezeichnet, vor Ort verlängert", info_en: "guests drawn live, extended on the spot", links: [["Mehr dazu", "/referenzen/#cinnamon"]], img: ["cinnamon-1", "cinnamon-2", "cinnamon-3", "cinnamon-4", "cinnamon-6"] },
	{ date: "2026-12-07", time: "ab 17 Uhr", time_en: "from 5 pm", kind: "event", title: "Ingmar Stadelmann live auf der Bühne gezeichnet", title_en: "Drawing Ingmar Stadelmann live on stage", place: "Die Wühlmäuse, Berlin", info: "vor seiner Show mit Oliver Welke", info_en: "before his show with Oliver Welke", links: [["Mehr dazu", "/events.html#stadelmann"]], img: ["/img/fotos/stadelmann-buehne.jpg", "/img/fotos/stadelmann-portraet.jpg"],
		imgAlts: ["Ich zeichne Ingmar Stadelmann auf der Bühne der Wühlmäuse", "Ingmar Stadelmann mit seinem Porträt in schwarzer und orangeroter Tusche"], imgAlts_en: ["Me drawing Ingmar Stadelmann on the stage of the Wühlmäuse", "Ingmar Stadelmann with his portrait in black and orange-red ink"] },
	{ date: "2026-12-15", time: "ab 13:30 Uhr", time_en: "from 1:30 pm", kind: "event", title: "Team-Porträts bei GELB Architekten", title_en: "Team portraits at GELB Architekten", place: "GELB Architekten, Potsdam", info: "5 Live-Porträts beim Weihnachtsessen im Büro", info_en: "5 live portraits at the office Christmas lunch", links: [["Mehr dazu", "/referenzen/#gelb"]], img: ["/img/fotos/gelb-team-portraets.jpg", "gelb-portraet-1", "gelb-portraet-2", "gelb-portraet-3", "gelb-portraet-4", "gelb-portraet-5"], pos: ["30%"] },
	/* --- added 16.12.2026: Heissa Holzmarkt, last weekend of the winter festival, Fri–Sun 18.–20.12. (confirmed by Gaby 15.12.; Sunday added 17.12. and replaces the Ökomarkt that day) – one line per day so the top bar and today popup work each day --- */
	{ date: "2026-12-18", time: "16–22 Uhr", time_en: "4–10 pm", kind: "markt", title: "Live-Porträts beim Heissa Holzmarkt", title_en: "Live portraits at Heissa Holzmarkt", place: "Holzmarkt 25, Friedrichshain", info: "Winterfestival an der Spree", info_en: "winter festival on the Spree", map: "https://maps.google.com/?q=Holzmarkt+25+Berlin", img: ["heissa-1812-stand", "heissa-1812-gaeste-1", "heissa-1812-gaeste-2", "heissa-1812-tusche-1", "heissa-1812-tusche-2"] },
	{ date: "2026-12-19", time: "12–22 Uhr", time_en: "noon – 10 pm", kind: "markt", title: "Live-Porträts beim Heissa Holzmarkt", title_en: "Live portraits at Heissa Holzmarkt", place: "Holzmarkt 25, Friedrichshain", info: "Winterfestival an der Spree", info_en: "winter festival on the Spree", map: "https://maps.google.com/?q=Holzmarkt+25+Berlin", img: ["heissa-1912-gaeste", "heissa-1912-tusche"], pos: ["23%", "34%"],
		imgAlts: ["Vier Gäste zeigen am Stand ihr gemeinsames Porträt in Tusche", "Das Tusche-Porträt der vier Gäste unter Lichterketten"], imgAlts_en: ["Four guests at the stand holding their group portrait in ink", "The ink portrait of the four guests under string lights"] },
	{ date: "2026-12-20", time: "12–20 Uhr", time_en: "noon – 8 pm", kind: "markt", title: "Live-Porträts beim Heissa Holzmarkt", title_en: "Live portraits at Heissa Holzmarkt", place: "Holzmarkt 25, Friedrichshain", info: "Winterfestival an der Spree", info_en: "winter festival on the Spree", map: "https://maps.google.com/?q=Holzmarkt+25+Berlin", img: ["heissa-2012-rahmen", "heissa-2012-stand"], pos: ["23%", "44%"], video: "heissa-2012-rundgang",
		imgAlts: ["Drei gerahmte Porträts auf meinem Stand beim Heissa Holzmarkt", "Mein Zeichenplatz mit Tusche-Zeichnung, gerahmtem Aquarell und Farbkarte"], imgAlts_en: ["Three framed portraits on my stand at Heissa Holzmarkt", "My drawing spot with an ink drawing, a framed watercolour and the colour chart"] },
	/* 19.12.2026: 05., 06., 08., 10., 11. and 13.12. set to cancelled: true – I did not go or they were cancelled (hidden from the past-event cards) */
	/* --- PENDING (applied / asked, not confirmed yet) --- */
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

/* Not confirmed yet = not shown (Aydan, 27.12.2026) */
window.TERMINE = window.TERMINE.filter(function (t) { return !t.pending; });

/* Punk live = the concerts I draw at, the same ones as in the calendar of the punk page (js/punk.js: kind "konzert") */
window.TERMINE.forEach(function (t) { t.punk = t.kind === "konzert" && t.punk !== false; });

/* MAUERPARK – every Saturday with no other (non-cancelled) date above gets a Mauerpark entry, 12 months ahead.
   MAUER_START: winter break, no Mauerpark Saturdays before this date. */
(function () {
	var MAUER_START = window.MAUER_START = "2027-01-09";
	var booked = {};
	window.TERMINE.forEach(function (t) { if (!t.cancelled) booked[t.date] = 1; });
	var d = new Date(); d.setHours(12, 0, 0, 0);
	d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7));
	for (var i = 0; i < 53; i++, d.setDate(d.getDate() + 7)) {
		var iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
		if (iso < MAUER_START || booked[iso]) continue;
		window.TERMINE.push({ mauer: true, date: iso, time: "14–22 Uhr", time_en: "2–10 pm", kind: "markt", title: "1-€-Schnellskizzen im Mauerpark", short: "Mauerpark", title_en: "1-€ quick sketches at Mauerpark", place: "Mauerpark, Prenzlauer Berg", links: [["Zeiten, Orte & Preise", "/eventkalender/#jeden-samstag"]], map: "https://maps.google.com/?q=Mauerpark+Berlin" });
	}
	window.TERMINE.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
})();

/* MAUERPARK NOTE – "every Saturday" texts (data-mauer-next) get the next real Mauerpark date while Saturdays are paused,
   e.g. "(Winterpause, wieder ab Sa 23.01.)". Gone by itself once the next Mauerpark Saturday is this week. */
(function () {
	function run() {
		var els = document.querySelectorAll("[data-mauer-next]");
		if (!els.length) return;
		var today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
		var next = window.TERMINE.filter(function (t) { return t.mauer && t.date >= today; })[0];
		if (!next) return;
		var d = new Date(next.date + "T12:00:00"), t0 = new Date(today + "T12:00:00");
		if ((d - t0) / 864e5 < 7) return; // this week's Saturday is a normal one
		var en = (document.documentElement.lang || "").indexOf("en") === 0;
		var pad = function (n) { return (n < 10 ? "0" : "") + n; };
		var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
		var day = en ? "Sat " + d.getDate() + " " + months[d.getMonth()] : "Sa " + pad(d.getDate()) + "." + pad(d.getMonth() + 1) + ".";
		var brk = today < (window.MAUER_START || "");
		var txt = en ? (brk ? "winter break, back on " : "next time: ") + day : (brk ? "Winterpause, wieder ab " : "nächstes Mal: ") + day;
		[].forEach.call(els, function (el) {
			var s = document.createElement("span"); s.className = "mauer-next"; s.textContent = " (" + txt + ")";
			if (el.getAttribute("data-mauer-next") === "after") el.parentNode.insertBefore(s, el.nextSibling); else el.appendChild(s);
		});
	}
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();

/* TODAY POPUP – small shiny card in the bottom corner when a date above is today (Berlin time). Never blocks the page; × hides it for this visit. */
(function () {
	var today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
	var hits = window.TERMINE.filter(function (t) { return t.date === today && !t.cancelled && !t.pending; });
	if (!hits.length) return;
	try { if (sessionStorage.getItem("todayBannerHidden") === today) return; } catch (e) {}
	var en = (document.documentElement.lang || "").indexOf("en") === 0;
	var esc = function (s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
	var items = hits.map(function (t) {
		var time = en ? (t.time_en || t.time) : t.time, place = en ? (t.place_en || t.place) : t.place;
		var where = t.map ? '<a href="' + esc(t.map) + '" target="_blank" rel="noopener">' + esc(place) + "</a>" : esc(place);
		return "<span><strong>" + esc(en ? (t.title_en || t.title) : t.title) + "</strong> · " + (time ? esc(time) + " · " : "") + where + "</span>";
	}).join("");
	/* Popup card (bottom corner): small, with a soft shine sweeping across now and then. × hides it for today. */
	var css = "#tb{position:fixed;z-index:10000;right:16px;bottom:16px;left:auto;width:min(340px,calc(100vw - 32px));box-sizing:border-box;padding:14px 44px 14px 16px;border-radius:16px;overflow:hidden;" +
		"background:#1d1a1f;color:#f2eae4;font:inherit;font-size:.9rem;line-height:1.4;border:1px solid rgba(255,159,10,.55);box-shadow:0 10px 30px rgba(0,0,0,.35),0 0 18px rgba(255,107,53,.25);animation:tbIn .5s ease-out both}" +
		"#tb::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.16) 50%,transparent 65%);background-size:250% 100%;background-position:150% 0;animation:tbShine 1.6s ease-out .6s 1 both}" +
		"#tb b{display:block;font-size:1rem;font-weight:800;color:#ffb38a;margin-bottom:4px}" +
		"#tb span{display:block}#tb span+span{margin-top:6px}#tb strong{color:#fff}#tb a{color:#ffb38a;text-decoration:underline;text-underline-offset:2px}" +
		"#tb .x{position:absolute;top:8px;right:8px;width:28px;height:28px;border:0;border-radius:50%;background:rgba(255,255,255,.08);color:#f2eae4;font-size:1.1rem;line-height:1;cursor:pointer;z-index:1}" +
		"#tb .x:hover{background:rgba(255,255,255,.18)}" +
		"@keyframes tbIn{from{opacity:0;transform:translateY(16px)}}@keyframes tbShine{from{background-position:150% 0}to{background-position:-50% 0}}" +
		"@media (prefers-reduced-motion:reduce){#tb,#tb::after{animation:none}}";
	function show() {
		var s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
		var d = document.createElement("div"); d.id = "tb"; d.setAttribute("role", "status"); d.setAttribute("aria-label", en ? "Live today" : "Heute live");
		d.innerHTML = "<b>" + (en ? "Drawing live today" : "Heute zeichne ich live") + "</b>" + items +
			'<button class="x" aria-label="' + (en ? "Hide" : "Ausblenden") + '">×</button>';
		document.body.appendChild(d);
		try { sessionStorage.setItem("todayBannerHidden", today); } catch (e) {}
		d.querySelector(".x").addEventListener("click", function () {
			d.remove(); try { sessionStorage.setItem("todayBannerHidden", today); } catch (e) {}
		});
	}
	if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
})();

/* English pages: the links under a date lead to the English pages */
if (/^en/i.test(document.documentElement.lang)) window.TERMINE.forEach(function (t) {
	(t.links || []).forEach(function (l) {
		l[0] = { "Mehr dazu": "Read more", "Zeiten, Orte & Preise": "Times, places & prices" }[l[0]] || l[0];
		l[1] = l[1].replace(/^\/eventkalender\//, "/en/event-calendar/").replace(/^\/referenzen\//, "/en/referenzen/").replace(/^\/events\.html/, "/en/events.html");
	});
});
