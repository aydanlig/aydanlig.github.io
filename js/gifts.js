/* =========================================================
   gifts.js – the gift days: the next holidays on a wheel, the nearest one first.
   Turn it like a slider: mouse wheel, trackpad, dragging, a finger, the arrow keys or a click on a day.
   It moves on slowly by itself until somebody turns it (never with "reduce motion").
   Under every day stands a line icon for the season of its date, on the bold line of a ruler; fine lines run between the days and move along. The button always belongs to the day in the middle.

   Any page: <div data-gift-strip data-mode="portrait">heading + fallback button</div>
     data-mode="portrait"  order a portrait for that day (/commission.html, the date is filled in), voucher as second way
     data-mode="voucher"   gift voucher for that day (/gutschein/, the occasion is filled in)
     data-mode="print"     order a print on the same page (#reservieren), voucher as second way
   The dates work themselves out (Easter, Mother's Day … too), nothing to update by hand.
   Add or remove a day: the list in holidays() below. Look: /css/gifts.css
   Also used by /js/voucher.js: window.GIFTS.next(), .days(), .when()
   ========================================================= */
(function () {
	var EN = (document.documentElement.lang || '').indexOf('en') === 0;

	function easter(y) {   // Easter Sunday (Gauss/Meeus)
		var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
			g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
			l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
		return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1);
	}
	function plus(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
	function secondSunday(y, m) { var first = new Date(y, m, 1); return new Date(y, m, 1 + (7 - first.getDay()) % 7 + 7); }

	function weekday(y, m, day, nth) { var first = new Date(y, m, 1); return new Date(y, m, 1 + (day - first.getDay() + 7) % 7 + 7 * (nth - 1)); }   // e.g. 4th Saturday
	function lastSunday(y, m) { var last = new Date(y, m + 1, 0); return new Date(y, m, last.getDate() - last.getDay()); }

	// Berlin's school enrolment day follows the school holidays, no rule works it out: add a year once berlin.de has the date (a year without a date is left out)
	var SCHOOL = { 2027: '2027-08-21' };

	// id = value in the "Anlass" list of the voucher form; dates as celebrated in Germany and Berlin
	function holidays(y) {
		var e = easter(y), school = SCHOOL[y] ? new Date(SCHOOL[y] + 'T00:00:00') : null;
		return [
			['neujahr', 'Neujahr', 'New Year', new Date(y, 0, 1), 'zu Neujahr'],
			['valentinstag', 'Valentinstag', 'Valentine’s Day', new Date(y, 1, 14), 'zum Valentinstag'],
			['frauentag', 'Frauentag', 'Women’s Day', new Date(y, 2, 8), 'zum Frauentag'],
			['ostern', 'Ostern', 'Easter', e, 'zu Ostern'],
			['maifeiertag', '1. Mai in Berlin', 'May Day in Berlin', new Date(y, 4, 1), 'zum 1. Mai'],
			['muttertag', 'Muttertag', 'Mother’s Day', secondSunday(y, 4), 'zum Muttertag'],
			['vatertag', 'Vatertag', 'Father’s Day (Germany)', plus(e, 39), 'zum Vatertag'],
			['karneval', 'Karneval der Kulturen', 'Carnival of Cultures', plus(e, 49), 'zum Karneval der Kulturen'],   // the parade is on Whit Sunday
			['kindertag', 'Kindertag', 'Children’s Day', new Date(y, 5, 1), 'zum Kindertag'],
			['musik', 'Fête de la Musique', 'Fête de la Musique', new Date(y, 5, 21), 'zur Fête de la Musique'],
			['csd', 'CSD Berlin', 'Berlin Pride', weekday(y, 6, 6, 4), 'zum CSD'],   // 4th Saturday in July
			['freundschaft', 'Tag der Freundschaft', 'Friendship Day', new Date(y, 6, 30), 'zum Tag der Freundschaft'],
			['einschulung', 'Einschulung in Berlin', 'First day of school', school, 'zur Einschulung'],
			['marathon', 'Berlin-Marathon', 'Berlin Marathon', lastSunday(y, 8), 'zum Berlin-Marathon'],
			['einheit', 'Tag der Deutschen Einheit', 'German Unity Day', new Date(y, 9, 3), 'zum Tag der Deutschen Einheit'],
			['grosseltern', 'Großelterntag', 'Grandparents’ Day', secondSunday(y, 9), 'zum Großelterntag'],
			['halloween', 'Halloween', 'Halloween', new Date(y, 9, 31), 'zu Halloween'],
			['nikolaus', 'Nikolaus', 'St Nicholas Day', new Date(y, 11, 6), 'zum Nikolaustag'],
			['weihnachten', 'Weihnachten', 'Christmas', new Date(y, 11, 24), 'zu Weihnachten']
		].filter(function (h) { return h[3]; });
	}
	function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
	function days(d) { return Math.round((d - today()) / 864e5); }
	function next() {
		var t = today(), y = t.getFullYear(), had = {};
		return holidays(y).concat(holidays(y + 1)).filter(function (h) { return h[3] >= t; })
			.sort(function (a, b) { return a[3] - b[3]; })
			.filter(function (h) { return had[h[0]] ? false : (had[h[0]] = true); })   // every day once, its next date
			.map(function (h) { return { id: h[0], name: EN ? h[2] : h[1], date: h[3], days: days(h[3]), to: EN ? 'for ' + h[2].replace(' (Germany)', '') : h[4] }; });
	}
	function when(n) {
		if (EN) return n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days';
		return n === 0 ? 'heute' : n === 1 ? 'morgen' : 'in ' + n + ' Tagen';
	}
	function dateText(d) { return d.toLocaleDateString(EN ? 'en-GB' : 'de-DE', { weekday: 'short', day: 'numeric', month: EN ? 'short' : 'long' }); }
	window.GIFTS = { next: next, days: days, when: when };

	function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

	/* line icons for the seasons, one ink colour (currentColor) */
	function icon(paths) { return '<svg viewBox="0 0 32 32" aria-hidden="true">' + paths + '</svg>'; }
	function around(path, n) { for (var i = 0, s = ''; i < n; i++) s += '<path d="' + path + '" transform="rotate(' + (360 / n * i) + ' 16 16)"/>'; return s; }
	var ICON = {
		winter: icon(around('M16 16V3M12.6 5.4 16 8.8l3.4-3.4', 6)),                                        // snowflake
		spring: icon(around('M14 13.2C9.4 9.4 11 3.4 16 3.4s6.6 6 2 9.8', 5) + '<circle cx="16" cy="16" r="3.2"/>'),   // blossom
		summer: icon('<circle cx="16" cy="16" r="5.8"/>' + around('M16 6.4V2.6', 8)),                       // sun
		autumn: icon('<path d="M8.2 23.8C4.4 14.6 11.6 5.2 27 5c.2 15.4-9.4 22.6-18.8 18.8zM4 28 19.6 12.4M13.4 18.6v-6.2M13.4 18.6h6.2"/>')   // leaf
	};
	var CARD = icon('<rect x="2.6" y="6.8" width="26.8" height="18.4" rx="3"/><path d="M19.8 12.3a4.7 4.7 0 1 0 0 7.4M11.2 14.8h6.4M11.2 17.3h6.4"/>');   // gift voucher: a card with a euro sign
	function season(d) { return ['winter', 'spring', 'summer', 'autumn'][Math.floor((d.getMonth() + 1) % 12 / 3)]; }   // meteorological: December to February is winter

	/* what the button under the wheel offers for the day in the middle (lead times: see the order form in /commission.html) */
	// from the start page every button opens the page at its top, elsewhere it goes straight to the form
	var FORM = document.body.classList.contains('start-page') ? '' : '#bestellen';
	var HOME = EN ? '/en' : '', VOUCHER = EN ? '/en/voucher/' : '/gutschein/';
	function offer(mode, h) {
		var voucher = { text: (EN ? 'Gift voucher ' : 'Gutschein ') + h.to, href: VOUCHER + '?anlass=' + h.id + FORM };
		var small = { text: EN ? 'Or give a voucher' : 'Oder einen Gutschein verschenken', href: voucher.href };
		if (mode === 'voucher') return { main: voucher, note: EN ? 'As a PDF by email or as a printed card' : 'Als PDF per E-Mail oder als gedruckte Karte' };
		if (mode === 'print') return { main: { text: EN ? 'Order a print ' + h.to : 'Print ' + h.to + ' bestellen', href: '#reservieren' }, second: small,
			note: h.days < 14 ? (EN ? 'You get the shipping date within 48 hours' : 'Das Versanddatum bekommst du innerhalb von 48 Stunden') : (EN ? 'Signed prints from €95' : 'Signierte Drucke ab 95 €') };
		if (h.days < 3) return { main: voucher, note: EN ? 'Too close for a painted portrait, a voucher still works' : 'Für ein gemaltes Porträt zu knapp, ein Gutschein geht noch' };
		return { main: { text: EN ? 'Order a portrait ' + h.to : 'Porträt ' + h.to + ' bestellen', href: HOME + '/commission.html?bis=' + ymd(h.date) + FORM }, second: small,
			note: h.days < 14 ? (EN ? 'Only with Express now: +€20, finished in 3 days plus shipping' : 'Nur noch mit Express: +20 €, fertig in 3 Tagen plus Versand') : (EN ? 'Enough time: normally finished from 2 weeks' : 'Genug Zeit: normal ab 2 Wochen fertig') };
	}

	/* ---------- the wheel ---------- */
	var calm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
	var REST = 4200, SIDE = 4, TURNS = 9, LINES = 8;   // ms on one day; most days visible on each side of the middle; days per visit with the mouse wheel before the page scrolls on; steps of the ruler from one day to the next

	/* ---------- "more gift ideas": a list that takes the place of the wheel (only data-mode="portrait") ----------
	   Mostly private occasions, a few for companies. Add one: ['German', 'English', link]. */
	var ORDER = HOME + '/commission.html' + FORM, EVENT = HOME + '/events.html' + (FORM && '#anfrage-event'), TEAM = EN ? '/en/staff-portraits/' : '/mitarbeiter-portraets/', OWN = HOME + '/contact/';
	var PRIVATE = [
		['Geburtstag', 'Birthday', ORDER], ['Geburtstagsfeier live', 'Live at a birthday party', EVENT], ['Hochzeit', 'Wedding', EN ? '/en/wedding/' : '/hochzeit/'], ['Jahrestag', 'Anniversary', ORDER],
		['Zur Geburt', 'New baby', ORDER], ['Oma und Opa', 'Grandma and grandpa', ORDER], ['Das Haustier', 'The family pet', ORDER], ['Neue Wohnung', 'New home', ORDER],
		['Schul- oder Uniabschluss', 'Graduation', ORDER], ['Ruhestand', 'Retirement', ORDER], ['Abschied', 'Farewell', ORDER], ['Einfach Danke sagen', 'Just to say thank you', VOUCHER + '?anlass=danke' + FORM]
	];
	var WORK = [
		['Mitarbeiter-Porträts', 'Staff portraits', TEAM], ['Neujahrsfeier im Team', 'New Year’s party with the team', EVENT], ['Firmenjubiläum', 'Company anniversary', EVENT], ['Deine eigene Idee', 'Your own idea', OWN]
	];
	/* the present that opens before the ideas show: line drawing in the ink colour, no other colours.
	   The bow comes undone, the ribbon drops, the lid flies off, the box falls off the screen and fades while the ideas fade in. */
	var PRESENT = '<svg viewBox="0 0 200 200" aria-hidden="true">' +
		'<g class="p-box"><path class="p-fill" d="M32 88h136v96H32z"/><path class="p-ribbon" d="M90 88h20v96H90z"/></g>' +
		'<g class="p-lid"><path class="p-fill" d="M22 62h156v28H22z"/><path class="p-ribbon" d="M90 62h20v28H90z"/></g>' +
		'<g class="p-bow"><path class="p-tail p-tail--l" d="M97 60C84 72 78 84 66 96l14 2 6 12c10-16 14-32 14-50z"/><path class="p-tail p-tail--r" d="M103 60c13 12 19 24 31 36l-14 2-6 12c-10-16-14-32-14-50z"/>' +
		'<path class="p-loop p-loop--l" d="M100 58C86 20 40 14 40 40c0 22 38 24 60 18z"/><path class="p-loop p-loop--r" d="M100 58c14-38 60-44 60-18 0 22-38 24-60 18z"/><rect class="p-knot" x="90" y="48" width="20" height="20" rx="6"/></g></svg>';
	function unwrap(at, reveal) {
		var p = document.createElement('div'), r = at.getBoundingClientRect(), H = window.innerHeight, size = Math.max(170, Math.min(290, window.innerWidth * .4));
		var y = Math.max(size * .55, Math.min(H - size * .6, r.top + r.height / 2)), fall = H - y + size, out = [];
		p.className = 'gift-present'; p.style.width = p.style.height = size + 'px'; p.style.left = r.left + r.width / 2 - size / 2 + 'px'; p.style.top = y - size / 2 + 'px';
		p.innerHTML = PRESENT; document.body.appendChild(p);
		var unit = 200 / size;   // px on the screen -> units of the drawing
		function go(sel, frames, o) { var a = p.querySelector(sel).animate(frames, Object.assign({ fill: 'both', easing: 'ease-in-out' }, o)); out.push(a); return a; }
		out.push(p.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'ease-out' }));
		go('svg', [{ transform: 'none' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }], { delay: 420, duration: 340 });
		/* the bow comes undone */
		go('.p-loop--l', [{ transform: 'none' }, { transform: 'scale(1.12, .8) rotate(-10deg)', offset: .3 }, { transform: 'scale(.05, .2) rotate(-40deg)' }], { delay: 760, duration: 480 });
		go('.p-loop--r', [{ transform: 'none' }, { transform: 'scale(1.12, .8) rotate(10deg)', offset: .3 }, { transform: 'scale(.05, .2) rotate(40deg)' }], { delay: 820, duration: 480 });
		go('.p-tail--l', [{ transform: 'none' }, { transform: 'scaleY(1.7) rotate(26deg)' }], { delay: 760, duration: 480 });
		go('.p-tail--r', [{ transform: 'none' }, { transform: 'scaleY(1.7) rotate(-26deg)' }], { delay: 820, duration: 480 });
		go('.p-bow', [{ transform: 'none' }, { transform: 'translateY(-14px)', opacity: 1, offset: .15 }, { transform: 'translate(-50px,' + fall * unit + 'px) rotate(-70deg)', opacity: 0 }], { delay: 1240, duration: 720, easing: 'ease-in' });
		p.querySelectorAll('.p-ribbon').forEach(function (e) { out.push(e.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 1240, duration: 200, fill: 'both' })); });
		/* lid off, box down */
		go('.p-lid', [{ transform: 'none' }, { transform: 'translate(20px,-70px) rotate(16deg)', opacity: 1, offset: .35, easing: 'ease-in' }, { transform: 'translate(120px,' + fall * unit + 'px) rotate(150deg)', opacity: 0 }], { delay: 1420, duration: 900, easing: 'ease-out' });
		var end = go('.p-box', [{ transform: 'none' }, { transform: 'translateY(-10px) rotate(-3deg)', opacity: 1, offset: .18 }, { transform: 'translateY(' + fall * unit + 'px) rotate(-24deg)', opacity: 0 }], { delay: 1720, duration: 900, easing: 'ease-in' });
		var open = setTimeout(reveal, 1560);
		end.onfinish = function () { p.remove(); };
		return function () { clearTimeout(open); out.forEach(function (a) { a.cancel(); }); p.remove(); };
	}
	function ideas(box, wheel, foot) {
		function links(l) { return '<ul>' + l.map(function (i) { return '<li><a href="' + i[2] + '">' + i[EN ? 1 : 0] + '</a></li>'; }).join('') + '</ul>'; }
		var list = document.createElement('div'), more = document.createElement('button');
		list.className = 'gi'; list.id = 'gift-ideas'; list.hidden = true;
		list.innerHTML = '<div class="gi-lists"><div><h3>' + (EN ? 'For your people' : 'Für deine Leute') + '</h3>' + links(PRIVATE) + '</div><div class="gi-work"><h3>' + (EN ? 'For your business' : 'Fürs Geschäft') + '</h3>' + links(WORK) + '</div></div>' +
			'<p class="gi-live">' + (EN ? 'I also come to you: at your party, in your restaurant or at the office I draw your guests live.' : 'Ich komme auch zu dir: Auf deiner Feier, in deinem Restaurant oder im Büro zeichne ich deine Gäste live.') +
			' <a href="' + HOME + '/events.html">' + (EN ? 'Live portraits for your event' : 'Live-Porträts für dein Event') + '</a></p>';
		more.type = 'button'; more.className = 'gi-more'; more.setAttribute('aria-controls', 'gift-ideas');
		var stop = null, open = false;
		function swap(on) { stop = on ? stop : null; list.hidden = !on; wheel.hidden = foot.hidden = on; box.classList.toggle('is-ideas', on); box.classList.remove('is-opening'); }
		function show(on, present) {
			if (stop) { stop(); stop = null; }
			open = on; more.setAttribute('aria-expanded', on);
			more.innerHTML = on ? (EN ? 'Back to the gift days' : 'Zurück zu den Geschenktagen') : PRESENT + '<span>' + (EN ? 'More gift ideas' : 'Mehr Geschenkideen') + '</span>';
			if (!present) return swap(on);
			box.classList.add('is-opening');   // the wheel fades, its place stays until the ideas come out
			stop = unwrap(wheel, function () {
				swap(true);
				list.animate([{ transform: 'translateY(30px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: 'ease-out' });
			});
		}
		more.addEventListener('click', function () {
			var on = !open; if (on && (calm.matches || !list.animate)) show(true); else show(on, on);
			if (box.getBoundingClientRect().top < 0) box.scrollIntoView();
		});
		box.appendChild(list); box.appendChild(more); show(false);
	}

	function strip(box) {
		var mode = box.getAttribute('data-mode') || 'voucher', list = next(), n = list.length;
		var wheel = document.createElement('div'), foot = document.createElement('div');
		wheel.className = 'gw'; wheel.setAttribute('role', 'group');
		wheel.setAttribute('aria-label', EN ? 'Next gift days, arrow keys turn the wheel' : 'Die nächsten Geschenktage, Pfeiltasten drehen das Rad');
		var texts = list.map(function (h) { return '<span class="gw-text"><strong>' + h.name + '</strong><span>' + dateText(h.date) + '</span><em>' + when(h.days) + '</em></span>'; });
		// the orange window lies over the days and holds the same texts in dark, so they stay readable while they slide through it
		wheel.innerHTML = list.map(function (h, i) { return '<button type="button" class="gw-day">' + texts[i] + ICON[season(h.date)] + '</button>'; }).join('') +
			'<canvas class="gw-lines" aria-hidden="true"></canvas><span class="gw-window" aria-hidden="true">' + texts.join('') + '</span>';
		// one set of button + note per day, all in the same place: the tallest one sets the height, so nothing jumps while the wheel turns
		foot.className = 'gw-foot';
		foot.innerHTML = list.map(function (h) {
			var o = offer(mode, h);
			return '<div class="gw-offer"><a class="btn btn--fox" data-main href="' + o.main.href + '"' + (mode === 'voucher' ? ' data-gift-day="' + h.id + '"' : '') + '>' + o.main.text + '</a>' +   // data-gift-day: js/voucher.js picks the occasion in the form
				(o.second ? '<a class="gw-second" href="' + o.second.href + '">' + CARD + '<span>' + o.second.text + '</span></a>' : '') + '<p>' + o.note + '</p></div>';
		}).join('');
		box.appendChild(wheel); box.appendChild(foot); box.classList.add('has-wheel');
		if (mode === 'portrait') ideas(box, wheel, foot);
		var days = [].slice.call(wheel.querySelectorAll('.gw-day')), inside = [].slice.call(wheel.querySelector('.gw-window').children), offers = [].slice.call(foot.children);

		var ruler = wheel.querySelector('canvas'), pen = ruler.getContext('2d');
		var pos = 0, goal = 0, shown = -1, frame = 0, last = 0, speed = 0, W = 0, R = 0, STEP = 0, side = 0, grab = null;
		function mod(a) { return ((a % n) + n) % n; }
		function off(i) { var d = mod(i - pos); return d > n / 2 ? d - n : d; }   // how many days away from the middle, -n/2 … n/2

		/* the wheel is as wide as the page: as many days next to each other as fit, the outer ones turn away a little */
		function depth(a) { return 1 / (1 + (1 - Math.cos(a)) / 3); }   // further back = smaller
		function at(a) { return Math.sin(a) * depth(a); }                // place on the wheel, times R
		function size() {
			if (W === wheel.clientWidth || !wheel.clientWidth) return;   // 0 = hidden behind the gift ideas
			W = wheel.clientWidth;
			var w = days[0].offsetWidth, air = W < 620 ? 4 : 14, fits = false;
			function half(a) { return w / 2 * Math.cos(a) * depth(a); }
			for (side = Math.min(SIDE, Math.floor((n - 1) / 2)); side > 0; side--) {
				for (STEP = .14; STEP * side <= 1.12; STEP += .02) {
					R = (W / 2 - air - half(STEP * side)) / at(STEP * side);
					fits = true;
					for (var d = 1; d <= side; d++) if (R * (at(STEP * d) - at(STEP * (d - 1))) < half(STEP * d) + half(STEP * (d - 1)) + air / 2) fits = false;
					if (fits) break;
				}
				if (fits) break;
			}
			if (!fits) { side = 1; STEP = 1.12; R = (W / 2 - air - half(STEP)) / at(STEP); }
			draw();
		}
		function draw() {
			days.forEach(function (el, i) {
				var d = off(i), a = d * STEP, see = Math.min(1, (side + .4 - Math.abs(d)) / .35);
				el.style.visibility = see > 0 ? '' : 'hidden';
				inside[i].style.visibility = Math.abs(d) < 1 ? '' : 'hidden';
				if (see <= 0) return;
				el.style.transform = inside[i].style.transform = 'translateX(-50%) translateX(' + (R * at(a)).toFixed(1) + 'px) perspective(1200px) rotateY(' + (a * 57.3).toFixed(1) + 'deg) scale(' + depth(a).toFixed(3) + ')';
				el.style.opacity = see.toFixed(3);
			});
			lines();
			var m = mod(Math.round(pos));
			if (m !== shown) { shown = m; tell(); }
		}
		function lines() {
			var px = Math.min(2, window.devicePixelRatio || 1), h = ruler.clientHeight, w = Math.round(W * px); if (!h) return;
			if (ruler.width !== w || ruler.height !== Math.round(h * px)) { ruler.width = w; ruler.height = Math.round(h * px); }
			var css = getComputedStyle(wheel), ink = css.color, fox = css.getPropertyValue('--fox').trim() || ink;
			pen.setTransform(px, 0, 0, px, 0, 0); pen.clearRect(0, 0, W, h); pen.lineCap = 'round';
			for (var k = Math.ceil((pos - 1.5 / STEP) * LINES), end = (pos + 1.5 / STEP) * LINES; k <= end; k++) {
				var a = (k / LINES - pos) * STEP, x = W / 2 + R * at(a), day = k % LINES === 0, mid = day && Math.abs(k / LINES - pos) < .5, s = depth(a);
				if (x < 2 || x > W - 2) continue;
				pen.globalAlpha = day ? 1 : .5; pen.strokeStyle = mid ? fox : ink;
				pen.lineWidth = mid ? 7 : day ? 4 * s : 1.6 * s;
				var top = pen.lineWidth / 2 + 1, len = (h - 6) * (day ? 1 : .5) * s;
				pen.beginPath(); pen.moveTo(x, top); pen.lineTo(x, top + len - pen.lineWidth); pen.stroke();
			}
		}
		function tell() {
			var held = foot.contains(document.activeElement);
			offers.forEach(function (el, i) { el.classList.toggle('is-on', i === shown); });
			days.forEach(function (el, i) { el.tabIndex = i === shown ? 0 : -1; if (i === shown) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current'); });
			if (held) offers[shown].querySelector('a').focus({ preventScroll: true });
		}
		function turn(to, pace) {
			goal = to; speed = pace || 8;
			if (frame) return;
			last = performance.now();
			frame = requestAnimationFrame(function step(now) {
				var dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now;
				pos += (goal - pos) * (calm.matches ? 1 : 1 - Math.exp(-dt * speed));
				if (Math.abs(goal - pos) < .002) { pos = goal = Math.round(goal) === goal ? mod(goal) : goal; frame = 0; draw(); return; }
				draw(); frame = requestAnimationFrame(step);
			});
		}

		/* mouse wheel and trackpad: only when the mouse was moved onto the wheel on purpose, and after a few days the page scrolls on as usual */
		var scrolled = 0, armed = false, used = 0, from = null, tick = 0, rest;
		window.addEventListener('scroll', function () { scrolled = Date.now(); }, { passive: true });
		wheel.addEventListener('pointermove', function () { if (Date.now() - scrolled > 200) armed = true; });
		wheel.addEventListener('pointerleave', function () { armed = false; used = 0; });
		wheel.addEventListener('wheel', function (e) {
			var across = Math.abs(e.deltaX) > Math.abs(e.deltaY), d = across ? e.deltaX : e.deltaY;
			if (!d || e.ctrlKey || (!across && (!armed || used >= TURNS))) return;
			e.preventDefault(); byHand();
			if (e.deltaMode) d *= 34;
			var click = Math.abs(d) >= 60 && e.timeStamp - tick > 40; tick = e.timeStamp;   // one click of a mouse wheel = one day, a trackpad turns it smoothly
			var part = click ? (d > 0 ? 1 : -1) : Math.max(-1, Math.min(1, d / 170));
			if (from === null) from = Math.round(goal);
			if (!across) used += Math.abs(part);
			turn((click ? Math.round(goal) : goal) + part);
			clearTimeout(rest); rest = setTimeout(function () {   // comes to rest on a day, at least one further in the direction it was turned
				var moved = goal - from, to = Math.round(goal);
				if (to === from && Math.abs(moved) > .12) to += moved > 0 ? 1 : -1;
				from = null; turn(to);
			}, 160);
		}, { passive: false });

		/* drag, swipe, click on a day */
		var dragged = false;
		wheel.addEventListener('pointerdown', function (e) { if (!e.button && !grab) { grab = { id: e.pointerId, x: e.clientX, at: pos, v: 0, px: e.clientX, t: e.timeStamp }; dragged = false; } });
		wheel.addEventListener('pointermove', function (e) {
			if (!grab || e.pointerId !== grab.id) return;
			var day = R * STEP;   // px for one day in the middle of the wheel
			if (!dragged) {
				if (Math.abs(e.clientX - grab.x) < 6) return;
				dragged = true; grab.at = pos + (e.clientX - grab.x) / day; wheel.classList.add('is-held'); byHand();
				try { wheel.setPointerCapture(e.pointerId); } catch (x) { /* pointer already gone */ }
			}
			grab.v = .7 * grab.v + .3 * (e.clientX - grab.px) / Math.max(1, e.timeStamp - grab.t); grab.px = e.clientX; grab.t = e.timeStamp;
			cancelAnimationFrame(frame); frame = 0;
			pos = goal = grab.at - (e.clientX - grab.x) / day; draw();
		});
		function letGo(e) {
			if (!grab || e.pointerId !== grab.id) return;
			var g = grab; grab = null; wheel.classList.remove('is-held');
			if (!dragged) return;
			var throwBy = e.timeStamp - g.t > 80 ? 0 : Math.max(-3, Math.min(3, g.v * 190 / (R * STEP))), to = Math.round(goal - throwBy), moved = goal - Math.round(g.at);
			if (to === Math.round(g.at) && Math.abs(moved) > .2) to += moved > 0 ? 1 : -1;
			turn(to);
		}
		wheel.addEventListener('pointerup', letGo); wheel.addEventListener('pointercancel', letGo);
		wheel.addEventListener('dragstart', function (e) { e.preventDefault(); });
		wheel.addEventListener('click', function (e) {
			var el = e.target.closest('.gw-day'); if (dragged) { dragged = false; return; }
			if (!el) return;
			byHand(); turn(Math.round(goal) + Math.round(off(days.indexOf(el))));
		});
		wheel.addEventListener('keydown', function (e) {
			var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k || e.altKey || e.ctrlKey || e.metaKey) return;
			e.preventDefault(); byHand();
			var to = Math.round(goal) + k, el = days[mod(to)];
			turn(to); el.style.visibility = ''; el.focus({ preventScroll: true });
		});

		/* by itself, one day after the other; waits while the mouse, the focus or a finger is on it, and stops for good once somebody turned it */
		var over = false, seen = !('IntersectionObserver' in window), since = Date.now(), auto;
		function byHand() { clearInterval(auto); }
		box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') over = true; });
		box.addEventListener('pointerleave', function () { over = false; since = Date.now(); });
		auto = setInterval(function () {
			if (calm.matches || grab || over || !seen || document.hidden || box.contains(document.activeElement)) { since = Date.now(); return; }
			if (Date.now() - since < REST) return;
			since = Date.now(); turn(Math.round(goal) + 1, 3);
		}, 200);
		if (!seen) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }, { threshold: .6 }).observe(wheel);
		if (window.ResizeObserver) new ResizeObserver(size).observe(wheel); else window.addEventListener('resize', size);
		size();

		var filled = '';
		foot.addEventListener('click', function (e) {
			if (!e.target.closest('[data-main]')) return;
			var h = list[shown];
			if (mode === 'portrait' && h.days >= 3 && fillDate(ymd(h.date))) { e.preventDefault(); go('bestellen'); }
			if (mode === 'print') {
				var m = document.querySelector('#reservieren [name="Nachricht"]');
				if (m && (!m.value || m.value === filled)) m.value = filled = 'Geschenk ' + h.to + ' (' + h.date.toLocaleDateString('de-DE') + ')';
			}
		});
	}
	function go(id) { var el = document.getElementById(id); if (el) el.scrollIntoView(); }

	/* order form: puts the day into "Bis wann?" (js/forms.js then ticks Express by itself if it is needed, and says so) */
	function fillDate(day) {
		var f = document.getElementById('o-wish-date');
		if (!f || !f._flatpickr) return false;
		var express = f.form && f.form.querySelector('[name="Express"]'), had = express && express.checked;
		f._flatpickr.setDate(day, true, 'Y-m-d');
		// the date field is in step 3: say at the top of the order what was filled in, and what it costs
		var box = document.querySelector('.gw-date') || document.createElement('p'), d = new Date(day + 'T00:00:00'), h = next().filter(function (x) { return ymd(x.date) === day; })[0];
		var auto = express && express.checked && !had;
		box.className = 'gw-date'; box.setAttribute('role', 'status');
		box.innerHTML = '<span><strong>' + (EN ? 'Finished by ' : 'Fertig bis ') + dateText(d) + (h ? ' (' + h.name.replace(' (Germany)', '') + ')' : '') + '.</strong> ' +
			(express && express.checked ? (EN ? 'This needs Express, +€20 is already in your price.' : 'Das geht mit Express, die +20 € sind schon in deinem Preis.') : (EN ? 'The date is already filled in.' : 'Das Datum ist schon eingetragen.')) + '</span> <button type="button">' + (EN ? 'Remove the date' : 'Datum entfernen') + '</button>';
		box.querySelector('button').addEventListener('click', function () {
			f._flatpickr.clear(); box.remove();
			if (auto && express.checked) { express.checked = false; express.dispatchEvent(new Event('change', { bubbles: true })); }
		});
		if (f.form) f.form.insertBefore(box, f.form.firstElementChild);
		return true;
	}
	window.addEventListener('load', function () {
		var day = new URLSearchParams(location.search).get('bis');
		if (/^\d{4}-\d\d-\d\d$/.test(day || '') && days(new Date(day + 'T00:00:00')) >= 3) fillDate(day);
	});

	function start() { document.querySelectorAll('[data-gift-strip]').forEach(strip); }
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
