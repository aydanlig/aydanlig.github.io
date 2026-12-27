/* Dark mode: follow the device setting (add ?dark or ?light to a URL to test) */
(function () {
	var q = location.search, mq = window.matchMedia && matchMedia('(prefers-color-scheme: dark)');
	function apply() {
		var dark = /[?&]dark\b/.test(q) || (!/[?&]light\b/.test(q) && mq && mq.matches);
		document.documentElement.classList.toggle('theme-dark', !!dark);
	}
	apply();
	if (mq && mq.addEventListener) mq.addEventListener('change', apply);
})();


/* =========================================================
   nav.js – header extras on every page
   1. "Mehr ▾" dropdown: opens on hover (computer) and on tap of the arrow (phone)
      "Anfragen ▾" dropdown: opens and closes only by click or tap
   2. Thin bar above the header: fills in the next appearance from js/termine.js
   3. Lists with data-termine: renders the upcoming appearances (about + eventkalender)
   ========================================================= */
(function () {
	var EN = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0;


	/* ---------- 1b. "Anfragen" header button = dropdown: a click only opens the list of enquiry pages ---------- */
	(function () {
		var a = document.querySelector(".site-header .wrap > a.btn--small");
		if (!a) return;
		/* order pages ("Bestellen" / "Order"): no list, the button goes straight to the order form */
		if (/#bestellen$/.test(a.getAttribute("href") || "")) return;
		var P = EN ? "/en" : "";
		var items = EN
			? [["Live portraits for your event", P + "/events.html#anfrage-event"], ["Your wedding", P + "/wedding/#anfrage-hochzeit"], ["Kleckerkasten team workshop", P + "/kleckerkasten/#anfrage-kleckerkasten"], ["Portrait commission", P + "/commission.html"], ["Concert or festival? Invite me", P + "/more/#venues"], ["Personal consultation & contact", P + "/contact/#beratung"]]
			: [["Live-Porträts fürs Event", "/events.html#anfrage-event"], ["Eure Hochzeit", "/hochzeit/#anfrage-hochzeit"], ["Kleckerkasten-Workshop fürs Team", "/kleckerkasten/#anfrage-kleckerkasten"], ["Porträt-Auftrag", "/commission.html"], ["Konzert oder Festival? Lad mich ein", "/portfolio.html#venues"], ["Persönliche Beratung & Kontakt", "/contact/#beratung"]];
		/* phones show only the 3 main offers + consultation (.enq-extra is hidden there; those two are in the "…" menu) */
		/* bookings first; the one contact entry (consultation + other questions) last, under a line (css/main.css) */
		var wrap = document.createElement("div");
		wrap.className = "nav-more enq-more";
		var btn = document.createElement("button");
		btn.type = "button";
		btn.className = a.className + " nav-more-toggle enq-toggle";
		btn.setAttribute("aria-expanded", "false");
		btn.setAttribute("aria-haspopup", "true");
		btn.innerHTML = a.innerHTML + ' <span aria-hidden="true">▾</span>';
		var menu = document.createElement("div");
		menu.className = "nav-more-menu enq-menu";
		items.forEach(function (it) { var l = document.createElement("a"); l.href = it[1]; l.textContent = it[0]; if (/#venues|websites/.test(it[1])) l.className = "enq-extra"; menu.appendChild(l); });
		wrap.appendChild(btn); wrap.appendChild(menu);
		a.parentNode.replaceChild(wrap, a);
	})();

	/* ---------- 1c. Phone menu: round "…" button opens the main menu as a list (Apple style) ---------- */
	(function () {
		var head = document.querySelector(".site-header"), nav = head && head.querySelector(".main-nav");
		if (!nav) return;
		var b = document.createElement("button");
		b.type = "button"; b.className = "nav-burger";
		b.setAttribute("aria-expanded", "false");
		b.setAttribute("aria-label", EN ? "Menu" : "Menü");
		b.innerHTML = "<span></span><span></span><span></span>";
		nav.parentNode.insertBefore(b, nav);
		/* phone: the 3 offers (also under "Anfragen") fold into one "Angebote" row */
		var offers = [].slice.call(nav.querySelectorAll(":scope > a")).filter(function (l) { return !l.classList.contains("nav-when") && !l.classList.contains("nav-when-sub") && !l.classList.contains("nav-ref"); });
		if (offers.length) {
			var g = document.createElement("button");
			g.type = "button"; g.className = "nav-group-toggle";
			g.setAttribute("aria-expanded", "true"); nav.classList.add("offers-open");
			g.innerHTML = (EN ? "Offers" : "Angebote") + ' <span aria-hidden="true">▾</span>';
			nav.insertBefore(g, offers[0]);
			offers.forEach(function (l) { l.classList.add("nav-offer"); });
			/* phone: say what each offer is, in one short line under its name */
			var descs = EN
				? { "live-events": ["Live portraits for events", "Company parties, trade fairs, festivals"], "staff": ["Staff portraits", "Live in your office or from photos"], "wedding": ["Weddings", "A portrait for every guest"], "kleckerkasten": ["Kleckerkasten workshop", "Team building with paint"], "commission": ["Portrait commission", "Drawn from your photo or idea"], "venues": ["Concerts & clubs", "Invite me to your venue"], "websites": ["A website for you", "Simple, fast, handmade"] }
				: { "live-events": ["Live-Porträts fürs Event", "Firmenfeiern, Messen, Festivals"], "staff": ["Mitarbeiter-Porträts", "Live im Büro oder nach Foto"], "wedding": ["Hochzeiten", "Ein Porträt für jeden Gast"], "kleckerkasten": ["Kleckerkasten-Workshop", "Teambuilding mit Farbe"], "commission": ["Porträt-Auftrag", "Nach deinem Foto oder deiner Idee"], "venues": ["Konzerte & Clubs", "Lad mich in deine Location ein"], "websites": ["Website für dich", "Schlicht, schnell, handgemacht"] };
			function nameAndDesc(k) { return '<span class="nav-phone-name">' + descs[k][0] + '</span><small class="nav-desc">' + descs[k][1] + "</small>"; }
			offers.forEach(function (l) {
				var h = l.getAttribute("href"), k = /hochzeit|wedding/.test(h) ? "wedding" : /kleckerkasten/.test(h) ? "kleckerkasten" : /commission/.test(h) ? "commission" : /live-events/.test(h) ? "live-events" : null;
				if (!k) return;
				l.insertAdjacentHTML("beforeend", nameAndDesc(k));
			});
			/* two more offers that the phone's short "Anfragen" list leaves out:
			   staff portraits second (right after the events), concerts & clubs last */
			[["staff", EN ? "/en/staff-portraits/" : "/mitarbeiter-portraets/", offers[0]], ["venues", EN ? "/en/more/#venues" : "/portfolio.html#venues", offers[offers.length - 1]]].forEach(function (it) {
				var x = document.createElement("a");
				x.href = it[1]; x.className = "nav-offer nav-phone-only"; x.innerHTML = nameAndDesc(it[0]);
				it[2].parentNode.insertBefore(x, it[2].nextSibling);
			});
			g.addEventListener("click", function () {
				var on = nav.classList.toggle("offers-open");
				g.setAttribute("aria-expanded", on ? "true" : "false");
			});
		}
		b.addEventListener("click", function () {
			var on = head.classList.toggle("nav-open");
			b.setAttribute("aria-expanded", on ? "true" : "false");
		});
		nav.addEventListener("click", function (e) {
			if (e.target.closest("a")) { head.classList.remove("nav-open"); b.setAttribute("aria-expanded", "false"); }
		});
	})();

	/* ---------- 1. Dropdowns ----------
	   They close at once: press anywhere else, scroll on, pick an entry, press Escape or tab out. */
	var openedAt = 0;
	function closeAll(except) {
		document.querySelectorAll(".nav-more.open").forEach(function (el) {
			if (el === except) return;
			el.classList.remove("open");
			var b = el.querySelector(".nav-more-toggle");
			if (b) b.setAttribute("aria-expanded", "false");
		});
	}
	document.querySelectorAll(".nav-more").forEach(function (wrap) {
		var btn = wrap.querySelector(".nav-more-toggle"), ask = wrap.classList.contains("enq-more");
		if (!btn) return;
		btn.addEventListener("click", function () {
			var open = !wrap.classList.contains("open");
			closeAll(wrap);
			wrap.classList.toggle("open", open);
			btn.setAttribute("aria-expanded", open ? "true" : "false");
			openedAt = window.scrollY;
			/* phone: "Anfragen" and the burger menu never lie on top of each other */
			if (open && ask) closeBurger();
		});
		wrap.addEventListener("click", function (e) { if (e.target.closest(".nav-more-menu a")) closeAll(); });
		wrap.addEventListener("focusout", function (e) { if (e.relatedTarget && !wrap.contains(e.relatedTarget)) closeAll(); });
		/* "Mehr" opens on hover: the other list makes room, and nothing stays open after the mouse has left */
		if (!ask) {
			wrap.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") closeAll(wrap); });
			wrap.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") closeAll(); });
		}
	});
	document.addEventListener("pointerdown", function (e) {
		closeAll(e.target.closest && e.target.closest(".nav-more"));
	}, true);
	window.addEventListener("scroll", function () { if (Math.abs(window.scrollY - openedAt) > 40) closeAll(); }, { passive: true });
	window.addEventListener("pageshow", function (e) { if (e.persisted) closeAll(); }); // back button
	document.addEventListener("keydown", function (e) {
		if (e.key !== "Escape") return;
		var on = document.activeElement && document.activeElement.closest(".nav-more.open");
		closeAll(); closeBurger();
		if (on) on.querySelector(".nav-more-toggle").focus();
	});
	function closeBurger() {
		var head = document.querySelector(".site-header.nav-open");
		if (!head) return;
		head.classList.remove("nav-open");
		var b = head.querySelector(".nav-burger");
		if (b) b.setAttribute("aria-expanded", "false");
	}

	/* ---------- 2 + 3. Upcoming appearances ---------- */
	var list = window.TERMINE || [];
	var now = new Date();
	var today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
	list.forEach(function (t, i) { t._id = "termin-" + t.date + "-" + i; });   // anchor for links straight to one date
	var byDate = function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; };
	var mauerSeen = false; // Mauerpark repeats every Saturday – show only the next one
	var upcoming = list.filter(function (t) { if (t.date < today) return false; if (!t.mauer) return true; if (mauerSeen) return false; return (mauerSeen = true); }).sort(byDate);
	// done dates move to "Vergangene Events" by themselves (newest first)
	var past = list.filter(function (t) { return t.date < today; }).sort(byDate).reverse();

	var DAYS = EN ? ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] : ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
	var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
	var KIND = EN
		? { markt: "Market", festival: "Festival", konzert: "Band live", event: "Event" }
		: { markt: "Markt", festival: "Festival", konzert: "Band live", event: "Event" };

	function parts(t) {
		var p = t.date.split("-");
		var d = new Date(+p[0], +p[1] - 1, +p[2]);
		return {
			day: DAYS[d.getDay()],
			short: EN ? (+p[2]) + " " + MONTHS[+p[1] - 1] : (+p[2]) + "." + (+p[1]) + ".",
			year: +p[0]
		};
	}
	function pick(t, key) { return (EN && t[key + "_en"]) || t[key] || ""; }
	function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

	// Bar above the header
	var next = upcoming[0];
	// Bar above the header: train-station ticker with the next dates (only day + short name, the rest is in the calendar)
	// Own short name for the bar: short / short_en in termine.js. Two long band names become "First band u. a."
	function shortName(t) {
		var own = pick(t, "short");
		if (own) return own;
		var s = pick(t, "title").replace(/\s*\([^)]*\)/g, "").split(" – ")[0]
			.replace(/^Live[- ]portr(?:ä|ai)ts?\s+(?:beim|auf dem|auf der|im|in der|bei|zum|at the|at)\s+/i, "")
			.replace(/\s+live gezeichnet$/i, "").replace(/^Drawing\s+(.+)\s+live$/i, "$1");
		return t.kind === "konzert" && s.length > 26 && s.indexOf(" & ") > 0 ? s.split(" & ")[0] + (EN ? " & more" : " u. a.") : s;
	}
	document.querySelectorAll("[data-next-gig]").forEach(function (el) {
		if (!next) return; // keep the static text
		var sep = '<span class="tk-sep" aria-hidden="true">•</span>';
		var items = upcoming.slice(0, 5).map(function (t) {
			var p = parts(t);
			return '<span class="tk-item"><b>' + esc(p.day + " " + p.short) + "</b> " + esc(shortName(t)) + "</span>" + sep;
		}).join("");
		el.innerHTML = '<strong>Live:</strong><span class="tk"><span class="tk-run"><span class="tk-set">' + items + "</span></span></span>";
		var run = el.querySelector(".tk-run");
		requestAnimationFrame(function () {
			// repeat the dates until they fill the widest bar, then once more for the endless loop
			var n = Math.max(1, Math.ceil(1200 / (run.firstChild.offsetWidth || 1200)));
			run.insertAdjacentHTML("beforeend", new Array(2 * n).join('<span class="tk-set" aria-hidden="true">' + items + "</span>"));
			run.style.animationDuration = run.offsetWidth / 2 / 34 + "s";   // 34 = speed in pixels per second
		});
		var a = el.closest("a");
		if (a) a.setAttribute("href", EN ? "/en/event-calendar/#termine" : "/eventkalender/#termine");
	});
	function row(t) {
		var p = parts(t);
		var time = pick(t, "time");
		var info = pick(t, "info");
		var place = esc(pick(t, "place"));
		if (t.map) place = '<a href="' + esc(t.map) + '" target="_blank" rel="noopener">' + place + " ↗</a>";
		return '<li class="termin termin--' + esc(t.kind || "event") + (t.cancelled ? " is-cancelled" : t.pending ? " is-pending" : "") + '" id="' + t._id + '">' +
			'<span class="termin-date"><span class="termin-day">' + esc(p.day) + "</span> " + esc(p.short) +
			(p.year !== now.getFullYear() ? " " + p.year : "") + "</span>" +
			'<span class="termin-what"><strong>' + esc(pick(t, "title")) + "</strong>" +
			'<span class="termin-where">' + (time ? esc(time) + " · " : "") + place + (info ? " · " + esc(info) : "") + (t.links || []).map(function (l) { return ' · <a href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[0]) + " ↗</a>"; }).join("") + "</span>" +
			(t.date < today && t.img ? '<span class="termin-pics">' + t.img.map(function (n) { return '<a href="' + pic(n) + '" target="_blank" rel="noopener"><img src="' + (n.charAt(0) === "/" ? n : "/img/musik/" + n + "-klein.jpg") + '" alt="' + esc(EN ? "Drawing from this night" : "Zeichnung von diesem Abend") + '" width="64" height="64" loading="lazy" decoding="async"></a>'; }).join("") + "</span>" : "") +
			"</span>" +
			'<span class="termin-kind">' + esc(t.cancelled ? (EN ? "Cancelled" : "Abgesagt") : t.pending ? (EN ? "Pending" : "Angefragt") : (KIND[t.kind] || KIND.event)) + "</span></li>";
	}

	// sort buttons above the list (date / event / type); a second click flips the order
	function sortBar() {
		var h = EN ? ["Sort:", "Date", "Event", "Type"] : ["Sortieren:", "Datum", "Event", "Art"];
		return '<div class="termin-sort" role="group" aria-label="' + h[0] + '"><span>' + h[0] + "</span>" +
			["date", "title", "kind"].map(function (k, i) { return '<button type="button" data-sort="' + k + '" aria-pressed="' + (i ? "false" : "true") + '">' + h[i + 1] + "</button>"; }).join("") + "</div>";
	}
	document.addEventListener("click", function (e) {
		var btn = e.target.closest && e.target.closest(".termin-sort button");
		if (!btn) return;
		var bar = btn.parentNode, list = bar.nextElementSibling, key = btn.getAttribute("data-sort");
		var dir = btn.getAttribute("aria-pressed") === "true" && btn.dataset.dir !== "desc" ? -1 : 1;
		bar.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", "false"); delete b.dataset.dir; });
		btn.setAttribute("aria-pressed", "true"); btn.dataset.dir = dir === 1 ? "asc" : "desc";
		var val = function (li) { var d = li.id.slice(7, 17);
			return key === "date" ? d : key === "kind" ? li.querySelector(".termin-kind").textContent + d : li.querySelector("strong").textContent.toLowerCase(); };
		Array.prototype.slice.call(list.children).sort(function (a, b) { return val(a) < val(b) ? -dir : val(a) > val(b) ? dir : 0; })
			.forEach(function (li) { list.appendChild(li); });
	});

	// NEWS – done dates as cards (newest first): drawing from that night on top, date, title, place, links.
	// Cancelled and pending dates are left out. Cards without drawings get a coloured block with the kind of event in big bold letters (MARKT, KONZERT …).
	var LONG_MONTHS = EN
		? ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
		: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
	/* Pictures (+ optional video) of one evening as a small slider. termine.js: img: ["name", …] (img/musik/name.jpg),
	   optional video: "name" (name.mp4 + name-poster.jpg), pos: ["30%", …] = which part of a wide picture stays visible,
	   imgAlts: ["…", …] = one description per picture. */
	function pic(n) { return n.charAt(0) === "/" ? n : "/img/musik/" + n + ".jpg"; }   // a name from img/musik or a full path
	function slides(t, altText) {
		var imgs = t.img || [], alts = pick(t, "imgAlts") || [], pos = t.pos || [], n = imgs.length + (t.video ? 1 : 0);
		var out = imgs.map(function (name, i) {
			var src = pic(name);
			return '<a class="ns-slide" href="' + src + '"><img ' + (i ? "data-src" : "src") + '="' + src + '" alt="' + (alts[i] ? esc(alts[i]) : altText + (n > 1 ? " (" + (i + 1) + ")" : "")) + '"' +
				(pos[i] ? ' style="object-position:' + esc(pos[i]) + ' 50%"' : "") + (i ? "" : ' loading="lazy"') + ' decoding="async"></a>';
		}).join("");
		if (t.video) out += '<div class="ns-slide ns-slide--video"><video controls playsinline preload="none" src="/img/musik/' + t.video + '.mp4" data-poster="/img/musik/' + t.video + '-poster.jpg" aria-label="Video: ' + esc(pick(t, "title")) + '"></video></div>';
		return '<div class="news-media news-slides" data-lightbox><div class="ns-track">' + out + "</div>" + (n > 1
			? '<button type="button" class="ns-btn ns-prev" hidden aria-label="' + (EN ? "Previous picture" : "Vorheriges Bild") + '"></button><button type="button" class="ns-btn ns-next" aria-label="' + (EN ? "Next picture" : "Nächstes Bild") + '"></button><span class="ns-count"><b>1</b> / ' + n + (t.video ? " · ▶ Video" : "") + "</span>"
			: "") + "</div>";
	}
	/* The first picture stays locked in its crop until someone looks closer (arrow, swipe or tap).
	   Wide pictures fill the frame; tall ones (.is-tall) are shown whole on black. A tap then opens the big view (js/gallery.js). */
	function initSlides(box) {
		var track = box.querySelector(".ns-track"), items = track.children, prev = box.querySelector(".ns-prev"), next = box.querySelector(".ns-next"), num = box.querySelector(".ns-count b"), at = 0;
		box.querySelectorAll("img").forEach(function (im) {
			function fit() { if (im.naturalWidth) im.parentNode.classList.toggle("is-tall", im.naturalWidth / im.naturalHeight < 1.1); }
			im.addEventListener("load", fit); fit();
		});
		function load() {
			box.querySelectorAll("[data-src]").forEach(function (im) { im.src = im.getAttribute("data-src"); im.removeAttribute("data-src"); });
			box.querySelectorAll("[data-poster]").forEach(function (v) { v.poster = v.getAttribute("data-poster"); v.removeAttribute("data-poster"); });
		}
		function look() { load(); box.classList.add("is-open"); }
		["pointerenter", "touchstart", "focusin"].forEach(function (ev) { box.addEventListener(ev, load, { passive: true }); });
		function go(i) {
			look();
			track.scrollTo({ left: i * track.clientWidth, behavior: window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
		}
		if (next) {
			prev.addEventListener("click", function () { go(Math.max(0, at - 1)); });
			next.addEventListener("click", function () { go(Math.min(items.length - 1, at + 1)); });
			track.addEventListener("scroll", function () {
				var i = Math.round(track.scrollLeft / track.clientWidth);
				if (track.scrollLeft > 4) look();
				if (i === at) return;
				at = i; num.textContent = i + 1; prev.hidden = i === 0; next.hidden = i === items.length - 1;
				box.querySelectorAll("video").forEach(function (v) { v.pause(); });
			}, { passive: true });
		}
		track.addEventListener("click", function (e) {
			var a = e.target.closest("a"), first = !box.classList.contains("is-open");
			if (!a) return;
			look();
			if (first && a.classList.contains("is-tall")) { e.preventDefault(); e.stopPropagation(); }   // first tap: show the whole picture
		}, true);
	}
	function newsCard(t) {
		var p = t.date.split("-"), d = +p[2], m = LONG_MONTHS[+p[1] - 1];
		var long = EN ? m + " " + d + ", " + p[0] : d + ". " + m + " " + p[0];
		var kind = KIND[t.kind] || KIND.event, imgs = t.img || [];
		var alt = EN ? "Live drawing – " : "Live-Zeichnung – ";
		var altText = esc(pick(t, "imgAlt") || alt + pick(t, "title"));   // imgAlt: a photo of the place, not one of my drawings
		var media = imgs.length
			? slides(t, altText)
			: '<span class="news-media news-media--empty" aria-hidden="true"><span style="--n:' + Math.max.apply(null, kind.split(" ").map(function (w) { return w.length; })) + '">' + esc(kind).replace(/ /g, "<br>") + "</span></span>";
		var place = esc(pick(t, "place"));
		if (t.map) place = '<a href="' + esc(t.map) + '" target="_blank" rel="noopener">' + place + "</a>";
		var info = pick(t, "info");
		/* credit: [text, link] for a photo that is not mine (e.g. a CC-licensed venue photo from Wikimedia Commons) */
		var cr = (EN && t.credit_en) || t.credit;
		var credit = cr ? '<p class="news-credit"><a href="' + esc(cr[1]) + '" target="_blank" rel="noopener">' + esc(cr[0]) + "</a></p>" : "";
		var links = (t.links || []).map(function (l) {
			var ext = /^https?:/.test(l[1]);
			return '<a href="' + esc(l[1]) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + esc(l[0]) + (ext ? " ↗" : " →") + "</a>";
		}).join("");
		return '<article class="news-card news-card--' + esc(t.kind || "event") + " termin--" + esc(t.kind || "event") + '" id="' + t._id + '">' + media +
			'<div class="news-body"><time class="news-date" datetime="' + t.date + '">' + esc(long) + '</time>' +
			"<h3>" + esc(pick(t, "title")) + "</h3>" +
			'<p class="news-where">' + place + (info ? " · " + esc(info) : "") + "</p>" +
			'<p class="news-foot"><span class="termin-kind">' + esc(kind) + "</span>" + (links ? '<span class="news-links">' + links + "</span>" : "") + "</p>" + credit +
			"</div></article>";
	}
	function newsSection() {
		var done = past.filter(function (t) { return !t.cancelled && !t.pending; });
		if (!done.length) return "";
		return '<section class="news" id="vergangene" aria-labelledby="news-title"><h2 id="news-title">' + (EN ? "News: past events" : "News: vergangene Events") + "</h2>" +
			'<p class="news-lead">' + (EN ? "Where I've been drawing lately – with drawings from the night where I have them." : "Wo ich zuletzt gezeichnet habe – mit Zeichnungen vom Abend, wo ich welche habe.") + "</p>" +
			'<div class="news-grid">' + done.map(newsCard).join("") + "</div></section>";
	}

	// Full lists
	document.querySelectorAll("[data-termine]").forEach(function (box) {
		var limited = box.hasAttribute("data-limit");
		if (!upcoming.length && (limited || !past.length)) return; // keep the fallback text inside the box
		var limit = parseInt(box.getAttribute("data-limit"), 10) || upcoming.length;
		var html = upcoming.length ? sortBar() + '<ol class="termin-rows">' + upcoming.slice(0, limit).map(row).join("") + "</ol>" : "";
		// full list only: past dates underneath – as news cards where the box has data-news (event calendar), folded elsewhere
		if (!limited && past.length && box.hasAttribute("data-news")) {
			html += newsSection();
		} else if (!limited && past.length) {
			html += '<details class="termine-past" id="vergangene"' + (location.hash === "#vergangene" ? " open" : "") + '><summary>' + (EN ? "Previous dates" : "Vergangene Events") + " (" + past.length + ")</summary>" +
				'<ol class="termin-rows">' + past.map(row).join("") + "</ol></details>";
		}
		if (upcoming.length > limit) {
			html += '<p class="hint"><a href="' + (EN ? "/en/event-calendar/#termine" : "/eventkalender/#termine") + '">' +
				(EN ? "All " + upcoming.length + " dates →" : "Alle " + upcoming.length + " Events →") + "</a></p>";
		}
		box.innerHTML = html;
		box.querySelectorAll(".news-slides").forEach(initSlides);
	});
	/* Event calendar: finder at the top (weekday / place / calendar) */
	document.querySelectorAll("[data-finder]").forEach(function (box) {
		var FULL = EN ? ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] : ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
		var bar = box.querySelector(".fd-tabs"), tabs = [].slice.call(bar.children), open = upcoming.filter(function (t) { return !t.cancelled; });
		function select(tab, focus) {
			tabs.forEach(function (b) {
				var on = b === tab;
				b.setAttribute("aria-selected", on ? "true" : "false"); b.tabIndex = on ? 0 : -1;
				document.getElementById(b.getAttribute("aria-controls")).hidden = !on;
			});
			if (focus) tab.focus();
		}
		bar.hidden = false; select(tabs[0]);
		tabs.forEach(function (b, i) {
			b.addEventListener("click", function () { select(b); });
			b.addEventListener("keydown", function (e) {
				var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
				if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
			});
		});
		function venue(t) { return pick(t, "place").split(/,| · /)[0].trim(); }
		function wday(t) { var p = t.date.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]).getDay(); }
		box.querySelectorAll("[data-pick]").forEach(function (el) {
			var byDay = el.getAttribute("data-pick") === "day", keys = [1, 2, 3, 4, 5, 6, 0], of = byDay ? wday : venue;
			if (!byDay) { keys = []; open.forEach(function (t) { if (keys.indexOf(venue(t)) < 0) keys.push(venue(t)); }); }
			var count = function (k) { return open.filter(function (t) { return of(t) === k; }).length; };
			if (!byDay) keys.sort(function (a, b) { return count(b) - count(a); });
			el.innerHTML = '<p class="fd-q">' + esc(el.getAttribute("data-q")) + '</p><div class="fd-chips' + (byDay ? " fd-chips--days" : "") + '">' + keys.map(function (k, i) {
				return '<button type="button" class="fd-chip" aria-pressed="false" data-i="' + i + '"' + (byDay ? ' aria-label="' + FULL[k] + '"' : "") + (count(k) ? "" : " disabled") + ">" + esc(byDay ? DAYS[k] : k) + (byDay ? "" : " <small>" + count(k) + "</small>") + "</button>";
			}).join("") + '</div><div class="fd-hits" aria-live="polite"></div>';
			var hits = el.querySelector(".fd-hits");
			el.addEventListener("click", function (e) {
				var b = e.target.closest(".fd-chip"), more = e.target.closest(".fd-more");
				if (more) { hits.classList.add("is-all"); more.remove(); return; }
				if (!b) return;
				var on = b.getAttribute("aria-pressed") !== "true", k = keys[+b.getAttribute("data-i")];
				el.querySelectorAll(".fd-chip").forEach(function (c) { c.setAttribute("aria-pressed", c === b && on ? "true" : "false"); });
				hits.classList.remove("is-all");
				if (!on) { hits.innerHTML = ""; return; }
				var list = open.filter(function (t) { return of(t) === k; });
				hits.innerHTML = '<ol class="termin-rows">' + list.map(function (t) { return row(t).replace(/ id="[^"]*"/, ""); }).join("") + "</ol>" +
					(list.length > 4 ? '<button type="button" class="fd-more">' + (EN ? "Show all " + list.length : "Alle " + list.length + " anzeigen") + "</button>" : "");
			});
		});
		// links to something inside a closed tab (#kalender …) open that tab first
		function fromHash() {
			var t = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))), p = t && t.closest(".fd-panel");
			if (!p) return;
			select(tabs.filter(function (b) { return b.getAttribute("aria-controls") === p.id; })[0]);
			box.scrollIntoView({ block: "start" });
		}
		window.addEventListener("hashchange", fromHash); fromHash();
	});
	// the list is built after the page loaded, so jump to a #termin-… link by hand
	if (location.hash === "#vergangene") { var vp = document.getElementById("vergangene"); if (vp) vp.scrollIntoView({ block: "start" }); }
	if (/^#termin-/.test(location.hash)) {
		var target = document.getElementById(location.hash.slice(1));
		if (target) { target.classList.add("termin--target"); target.scrollIntoView({ block: "center" }); }
	}
})();

/* Info bubbles ("?"): on phones a tap opens them, a second tap or a tap anywhere else closes them */
(function () {
	var open = null;
	document.addEventListener('pointerdown', function (e) {
		var t = e.target.closest && e.target.closest('.info, .info-tip');
		open = t && t === document.activeElement ? t : null;
	});
	document.addEventListener('click', function (e) {
		var t = e.target.closest && e.target.closest('.info, .info-tip');
		var act = document.activeElement;
		/* "?" inside a <label>: stop the label from toggling its checkbox / focusing its input (which stole focus and closed the bubble) */
		if (t) { e.preventDefault(); if (open === t) t.blur(); else t.focus(); return; }
		if (act && act.matches && act.matches('.info, .info-tip')) act.blur();
	});
})();

/* Pictures fade in softly once loaded instead of popping in (only pictures still loading get hidden) */
(function () {
	if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	function watch(img) {
		if (img.complete) return;
		img.classList.add('img-wait');
		var done = function () { img.classList.remove('img-wait'); };
		img.addEventListener('load', done, { once: true });
		img.addEventListener('error', done, { once: true });
	}
	document.addEventListener('DOMContentLoaded', function () { document.querySelectorAll('main img').forEach(watch); });
})();

/* Wayfinding: the menu shows which page you are on */
(function () {
	document.addEventListener('DOMContentLoaded', function () {
		var here = location.pathname.replace(/index\.html$/, '');
		document.querySelectorAll('.main-nav a[href], .nav-more-menu a[href]').forEach(function (a) {
			var u = new URL(a.getAttribute('href'), location.href);
			if (!u.hash && u.pathname.replace(/index\.html$/, '') === here) a.setAttribute('aria-current', 'page');
		});
	});
})();


/* Expandable sections: a "collapse" button at the bottom when open (the top toggle then steps back),
   folds the section and jumps back to where it started. Sections that already have one ([data-collapse]) are skipped. */
(function () {
	var EN = document.documentElement.lang === 'en';
	document.addEventListener('DOMContentLoaded', function () {
		document.querySelectorAll('details.curious-more, details.examples, details.archive, details.terms, details.schedule, details#bildrechte').forEach(function (d) {
			if (d.querySelector('[data-collapse]')) return;
			var b = document.createElement('button');
			b.type = 'button';
			b.className = 'auto-collapse';
			b.textContent = EN ? 'Collapse ▴' : 'Einklappen ▴';
			b.addEventListener('click', function () {
				d.open = false;
				var s = d.querySelector('summary');
				var top = (s || d).getBoundingClientRect().top + window.pageYOffset - 120;
				if (top < window.pageYOffset) window.scrollTo({ top: top, behavior: 'smooth' });
				if (s) s.focus({ preventScroll: true });
			});
			d.appendChild(b);
			d.classList.add('has-bottom-close');
		});
	});
})();

/* Picture framing on every page: saved crops (js/crop-data.js), then the crop tool (js/crop.js, secret edit mode inside) */
(function () {
	function load(src, done) { var s = document.createElement('script'); s.src = src; s.onload = s.onerror = done || null; document.head.appendChild(s); }
	load('/js/crop-data.js?v=' + Date.now().toString(36).slice(0, -4), function () { load('/js/crop.js'); });
})();

/* Package cards (events page): "2 Std. anfragen" jumps to the form with that package already chosen */
document.addEventListener("click", function (e) {
	var a = e.target.closest && e.target.closest("[data-paket]"), s = a && document.getElementById("ev-package");
	if (!s) return;
	s.value = a.getAttribute("data-paket");
	var more = s.closest("details"); if (more) more.open = true;   // the package field sits in "Weitere Angaben": show it
	s.dispatchEvent(new Event("change", { bubbles: true }));
});

/* Auction in the menu: next sketch without a bid + live countdown to its destruction.
   Phone: last row of "Angebote" in the ⋮ menu. Computer: first row of the "Über mich" dropdown.
   Data: /data/auction.json, loaded when the menu is first opened. */
(function () {
	var nav = document.querySelector(".site-header .main-nav"), head = document.querySelector(".site-header");
	var SHOW = false;   // simple menu: the auction is linked on /mehr/ only. true = show it in the menu again
	if (!nav || !SHOW) return;
	var EN = (document.documentElement.lang || "").indexOf("en") === 0, rows = [], lots = null, timer = 0;
	function add(cls, put) {
		var a = document.createElement("a");
		a.href = EN ? "/en/auction/" : "/labor/auktion.html";
		a.className = "nav-auction " + cls;
		a.innerHTML = '<span class="na-text"><span class="nav-phone-name na-name">' + (EN ? "Art auction" : "Kunst-Auktion") + '</span><small class="nav-desc na-desc">' + (EN ? "Bid on original sketches" : "Original-Skizzen ersteigern") + "</small></span>";
		put(a); rows.push(a);
	}
	var offers = nav.querySelectorAll(":scope > .nav-offer"), last = offers[offers.length - 1], menu = nav.querySelector(".nav-more-menu");
	if (last) add("nav-offer nav-phone-only", function (a) { last.parentNode.insertBefore(a, last.nextSibling); });
	if (menu) add("nav-desktop-only", function (a) { menu.insertBefore(a, menu.firstChild); });
	function two(n) { return (n < 10 ? "0" : "") + n; }
	function next() { return (lots || []).filter(function (l) { return l.active !== false && l.current_bid == null && new Date(l.ends_at) > new Date(); }).sort(function (x, y) { return new Date(x.ends_at) - new Date(y.ends_at); })[0]; }
	var shown = null;
	function tick() {
		var l = next();
		rows.forEach(function (a) {
			var d = a.querySelector(".na-desc"), img = a.querySelector("img");
			if (!l) { if (shown) { d.textContent = EN ? "Bid on original sketches" : "Original-Skizzen ersteigern"; if (img) img.remove(); } return; }
			if (l !== shown) {
				if (img) img.remove();
				img = document.createElement("img"); img.alt = ""; img.width = img.height = 52; img.src = l.image_url.replace(/\.jpg$/, "-klein.jpg");
				a.appendChild(img);
				d.innerHTML = (EN ? "No bid yet – destroyed in" : "Noch kein Gebot – wird vernichtet in") + ' <b class="na-clock"></b>';
			}
			var s = Math.max(0, Math.floor((new Date(l.ends_at) - new Date()) / 1000)), days = Math.floor(s / 86400);
			a.querySelector(".na-clock").textContent = (days ? days + (EN ? " d " : " T ") : "") + two(Math.floor(s % 86400 / 3600)) + ":" + two(Math.floor(s % 3600 / 60)) + ":" + two(s % 60);
		});
		shown = l;
	}
	function start() {
		if (timer) return;
		timer = setInterval(function () { if (lots && !document.hidden) tick(); }, 1000);
		fetch("/data/auction.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (d) { lots = d.lots || []; tick(); }).catch(function () { });
	}
	var b = head.querySelector(".nav-burger");
	if (b) b.addEventListener("click", start);
	if (menu) ["mouseenter", "focusin", "click"].forEach(function (e) { menu.parentNode.addEventListener(e, start); });
})();
