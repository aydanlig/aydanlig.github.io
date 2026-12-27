/* =========================================================
   gifts.js – the gift wheel: the next holidays and gift days on a wheel that turns sideways by itself,
   starting with the nearest one. Turn it with the mouse wheel, by dragging, with a finger or with the arrow keys.
   The button under it always belongs to the day in the middle.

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

	// id = value in the "Anlass" list of the voucher form; dates as celebrated in Germany
	function holidays(y) {
		var e = easter(y);
		return [
			['neujahr', 'Neujahr', 'New Year', new Date(y, 0, 1), 'zu Neujahr'],
			['valentinstag', 'Valentinstag', 'Valentine’s Day', new Date(y, 1, 14), 'zum Valentinstag'],
			['frauentag', 'Frauentag', 'Women’s Day', new Date(y, 2, 8), 'zum Frauentag'],
			['ostern', 'Ostern', 'Easter', e, 'zu Ostern'],
			['muttertag', 'Muttertag', 'Mother’s Day', secondSunday(y, 4), 'zum Muttertag'],
			['vatertag', 'Vatertag', 'Father’s Day (Germany)', plus(e, 39), 'zum Vatertag'],
			['freundschaft', 'Tag der Freundschaft', 'Friendship Day', new Date(y, 6, 30), 'zum Tag der Freundschaft'],
			['nikolaus', 'Nikolaus', 'St Nicholas Day', new Date(y, 11, 6), 'zum Nikolaustag'],
			['weihnachten', 'Weihnachten', 'Christmas', new Date(y, 11, 24), 'zu Weihnachten']
		];
	}
	function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
	function days(d) { return Math.round((d - today()) / 864e5); }
	function next() {
		var t = today(), y = t.getFullYear();
		return holidays(y).concat(holidays(y + 1)).filter(function (h) { return h[3] >= t; })
			.sort(function (a, b) { return a[3] - b[3]; }).slice(0, 9)
			.map(function (h) { return { id: h[0], name: EN ? h[2] : h[1], date: h[3], days: days(h[3]), to: EN ? 'for ' + h[2].replace(' (Germany)', '') : h[4] }; });
	}
	function when(n) {
		if (EN) return n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days';
		return n === 0 ? 'heute' : n === 1 ? 'morgen' : 'in ' + n + ' Tagen';
	}
	function dateText(d) { return d.toLocaleDateString(EN ? 'en-GB' : 'de-DE', { weekday: 'short', day: 'numeric', month: EN ? 'short' : 'long' }); }
	window.GIFTS = { next: next, days: days, when: when };

	function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
	var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
	var REST = 3400, WAIT = 9000, TICKS = 6;   // ms on one day; ms it waits after somebody turned it; small lines between two days

	/* what the button under the wheel offers for the day in the middle (lead times: see the order form in /commission.html) */
	var HOME = EN ? '/en' : '', VOUCHER = EN ? '/en/voucher/' : '/gutschein/';
	function offer(mode, h) {
		var voucher = { text: (EN ? 'Gift voucher ' : 'Gutschein ') + h.to, href: VOUCHER + '?anlass=' + h.id + '#bestellen' };
		var small = { text: EN ? 'Or give a voucher' : 'Oder einen Gutschein verschenken', href: voucher.href };
		if (mode === 'voucher') return { main: voucher, note: EN ? 'As a PDF by email or as a printed card' : 'Als PDF per E-Mail oder als gedruckte Karte' };
		if (mode === 'print') return { main: { text: EN ? 'Order a print ' + h.to : 'Print ' + h.to + ' bestellen', href: '#reservieren' }, second: small,
			note: h.days < 14 ? (EN ? 'You get the shipping date within 48 hours' : 'Das Versanddatum bekommst du innerhalb von 48 Stunden') : (EN ? 'Signed prints from €95' : 'Signierte Drucke ab 95 €') };
		if (h.days < 3) return { main: voucher, note: EN ? 'Too close for a painted portrait, a voucher still works' : 'Für ein gemaltes Porträt zu knapp, ein Gutschein geht noch' };
		return { main: { text: EN ? 'Order a portrait ' + h.to : 'Porträt ' + h.to + ' bestellen', href: HOME + '/commission.html?bis=' + ymd(h.date) + '#bestellen' }, second: small,
			note: h.days < 14 ? (EN ? 'Only with Express now: +€20, finished in 3 days plus shipping' : 'Nur noch mit Express: +20 €, fertig in 3 Tagen plus Versand') : (EN ? 'Enough time: normally finished from 2 weeks' : 'Genug Zeit: normal ab 2 Wochen fertig') };
	}

	/* ---------- the wheel ---------- */
	function strip(box) {
		var mode = box.getAttribute('data-mode') || 'voucher', list = next(), n = list.length;
		var wheel = document.createElement('div'), foot = document.createElement('div');
		wheel.className = 'gw'; wheel.setAttribute('role', 'group');
		wheel.setAttribute('aria-label', EN ? 'Next gift days, arrow keys turn the wheel' : 'Die nächsten Geschenktage, Pfeiltasten drehen das Rad');
		wheel.innerHTML = '<span class="gw-window" aria-hidden="true"></span>' + list.map(function (h) {
			return '<button type="button" class="gw-day"><strong>' + h.name + '</strong><span>' + dateText(h.date) + '</span><em>' + when(h.days) + '</em></button>';
		}).join('') + '<canvas class="gw-ticks" aria-hidden="true"></canvas>';
		foot.className = 'gw-foot';
		foot.innerHTML = '<div><a class="btn btn--fox"></a><a class="gw-second"></a></div><p></p><button type="button" class="gift-pause"></button>';
		box.appendChild(wheel); box.appendChild(foot); box.classList.add('has-wheel');
		var days = [].slice.call(wheel.querySelectorAll('.gw-day')), main = foot.querySelector('.btn'), second = foot.querySelector('.gw-second'), note = foot.querySelector('p'), stop = foot.querySelector('.gift-pause');
		if (mode === 'voucher') second.remove();
		var canvas = wheel.querySelector('canvas'), pen = canvas.getContext('2d');

		var pos = 0, goal = 0, shown = -1, frame = 0, last = 0, W = 0, R = 0, STEP = 0, gap = 0, touched = 0, over = false, seen = true;
		function mod(a) { return ((a % n) + n) % n; }
		function off(i) { var d = mod(i - pos); return d > n / 2 ? d - n : d; }   // how many days away from the middle, -n/2 … n/2
		function size() {
			if (W === wheel.clientWidth) return;
			W = wheel.clientWidth; gap = W < 620 ? Math.min(196, W * .5) : 236;
			STEP = W < 620 ? .5 : .36; R = gap / Math.sin(STEP);
			var dpr = Math.min(2, window.devicePixelRatio || 1);
			foot.style.minHeight = ''; var most = 0;
			list.forEach(function (h, i) { shown = i; tell(); most = Math.max(most, foot.offsetHeight); });
			foot.style.minHeight = most + 'px'; shown = -1;
			canvas.width = W * dpr; canvas.height = 22 * dpr; pen.setTransform(dpr, 0, 0, dpr, 0, 0);
			draw();
		}
		function draw() {
			days.forEach(function (el, i) {
				var d = off(i), a = d * STEP, c = Math.cos(a), hide = Math.abs(a) > 1.45;
				el.style.visibility = hide ? 'hidden' : '';
				if (hide) return;
				el.style.transform = 'translate(-50%, -50%) translate3d(' + (R * Math.sin(a)).toFixed(1) + 'px,0,' + (R * (c - 1)).toFixed(1) + 'px) rotateY(' + (a * 57.3).toFixed(1) + 'deg)';
				el.style.opacity = Math.max(0, c * 1.25 - .25).toFixed(3);
				el.classList.toggle('is-mid', Math.abs(d) < .5);
			});
			// the ridges of the wheel
			var ink = getComputedStyle(wheel).color, from = Math.ceil((pos - 1.5 / STEP) * TICKS), to = Math.floor((pos + 1.5 / STEP) * TICKS);
			pen.clearRect(0, 0, W, 22); pen.fillStyle = ink;
			for (var k = from; k <= to; k++) {
				var b = (k / TICKS - pos) * STEP, big = k % TICKS === 0;
				if (Math.abs(b) > 1.5) continue;
				pen.globalAlpha = Math.cos(b) * (big ? .9 : .4);
				pen.fillRect(W / 2 + R * Math.sin(b) - 1, big ? 0 : 6, Math.max(.6, 2 * Math.cos(b)), big ? 22 : 12);
			}
			var m = mod(Math.round(pos));
			if (m !== shown) { shown = m; tell(); }
		}
		function tell() {
			var o = offer(mode, list[shown]);
			main.textContent = o.main.text; main.href = o.main.href; note.textContent = o.note;
			second.hidden = !o.second; if (o.second) { second.textContent = o.second.text; second.href = o.second.href; }
			if (mode === 'voucher') main.setAttribute('data-gift-day', list[shown].id);   // js/voucher.js picks the occasion in the form
			days.forEach(function (el, i) { el.tabIndex = i === shown ? 0 : -1; });
		}
		function run() {
			if (frame) return; last = performance.now();
			frame = requestAnimationFrame(function step(now) {
				var dt = Math.min(.05, (now - last) / 1000); last = now;
				pos += (goal - pos) * (calm ? 1 : 1 - Math.exp(-dt * 7.5));
				if (Math.abs(goal - pos) < .002 && !grab) { pos = goal = Math.round(goal) === goal ? mod(goal) : goal; frame = 0; draw(); return; }
				draw(); frame = requestAnimationFrame(step);
			});
		}
		function turn(to) { goal = to; run(); }
		function byHand() { touched = Date.now(); }

		/* mouse wheel: only when the mouse was moved onto the wheel on purpose, and after one full turn the page scrolls on as usual */
		var scrolled = 0, armed = false, used = 0, rest;
		window.addEventListener('scroll', function () { scrolled = Date.now(); }, { passive: true });
		wheel.addEventListener('pointermove', function () { if (Date.now() - scrolled > 200) armed = true; });
		wheel.addEventListener('pointerleave', function () { armed = false; used = 0; over = false; });
		wheel.addEventListener('pointerenter', function (e) { over = e.pointerType === 'mouse'; });
		wheel.addEventListener('wheel', function (e) {
			var side = Math.abs(e.deltaX) > Math.abs(e.deltaY), d = side ? e.deltaX : e.deltaY;
			if (e.ctrlKey || (!side && (!armed || used >= n))) return;
			e.preventDefault(); byHand();
			if (e.deltaMode) d *= 34;
			var part = Math.abs(d) >= 60 ? (d > 0 ? 1 : -1) : d / 170;   // one click of a mouse wheel = one day, a trackpad turns it smoothly
			used += Math.abs(part);
			turn((Math.abs(part) === 1 ? Math.round(goal) : goal) + part);
			clearTimeout(rest); rest = setTimeout(function () { turn(Math.round(goal)); }, 160);
		}, { passive: false });

		/* drag, swipe, tap */
		var grab = null, dragged = false;
		wheel.addEventListener('pointerdown', function (e) { if (!e.button) { grab = { id: e.pointerId, x: e.clientX, at: pos, v: 0, px: e.clientX, t: e.timeStamp }; dragged = false; } });
		wheel.addEventListener('pointermove', function (e) {
			if (!grab || e.pointerId !== grab.id) return;
			var dx = e.clientX - grab.x;
			if (!dragged) { if (Math.abs(dx) < 6) return; dragged = true; grab.at = pos + dx / gap; try { wheel.setPointerCapture(e.pointerId); } catch (x) { } wheel.classList.add('is-held'); }
			var dt = Math.max(1, e.timeStamp - grab.t); grab.v = .7 * grab.v + .3 * (e.clientX - grab.px) / dt; grab.px = e.clientX; grab.t = e.timeStamp;
			byHand(); pos = goal = grab.at - dx / gap; draw();
		});
		function letGo(e) {
			if (!grab || e.pointerId !== grab.id) return;
			var v = grab.v; grab = null; wheel.classList.remove('is-held');
			if (dragged) turn(Math.round(goal - Math.max(-3, Math.min(3, v * 190 / gap))));
		}
		wheel.addEventListener('pointerup', letGo); wheel.addEventListener('pointercancel', letGo);
		wheel.addEventListener('dragstart', function (e) { e.preventDefault(); });
		wheel.addEventListener('click', function (e) {
			var el = e.target.closest('.gw-day'); if (!el || dragged) { dragged = false; return; }
			byHand(); turn(Math.round(goal) + Math.round(off(days.indexOf(el))));
		});
		wheel.addEventListener('keydown', function (e) {
			var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return;
			e.preventDefault(); byHand(); var to = Math.round(goal) + k; turn(to); days[mod(to)].tabIndex = 0; days[mod(to)].style.visibility = ''; days[mod(to)].focus({ preventScroll: true });
		});

		/* by itself, one day after the other */
		function label() {
			var paused = box.classList.contains('is-paused');
			stop.setAttribute('aria-label', EN ? (paused ? 'Turn the wheel by itself' : 'Stop the wheel') : (paused ? 'Rad wieder drehen lassen' : 'Rad anhalten'));
			stop.innerHTML = paused ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
		}
		stop.addEventListener('click', function () { box.classList.toggle('is-paused'); label(); }); label();
		if (calm) stop.hidden = true;
		else setInterval(function () {
			if (grab || over || !seen || document.hidden || box.classList.contains('is-paused') || box.contains(document.activeElement) && document.activeElement.matches(':focus-visible') || foot.matches(':hover') || Date.now() - touched < WAIT) return;
			turn(Math.round(goal) + 1);
		}, REST);
		if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }).observe(wheel);
		if (window.ResizeObserver) new ResizeObserver(size).observe(wheel); else window.addEventListener('resize', size);
		size();
		main.addEventListener('click', function (e) {
			if (mode === 'portrait' && fillDate(ymd(list[shown].date), list[shown].days >= 3)) { e.preventDefault(); go('bestellen'); }
			if (mode === 'print') { var m = document.querySelector('#reservieren [name="Nachricht"]'); if (m && !m.value) m.value = 'Geschenk ' + list[shown].to + ' (' + list[shown].date.toLocaleDateString('de-DE') + ')'; }
		});
	}
	function go(id) { var el = document.getElementById(id); if (el) el.scrollIntoView(); }

	/* order form: puts the day into "Bis wann?" (js/forms.js then ticks Express by itself if it is needed, and says so) */
	function fillDate(day, ok) {
		var f = document.getElementById('o-wish-date');
		if (!f || !f._flatpickr || !ok) return false;
		var express = f.form && f.form.querySelector('[name="Express"]'), had = express && express.checked;
		f._flatpickr.setDate(day, true, 'Y-m-d');
		// the date field is in step 3: say at the top of the order what was filled in, and what it costs
		var box = document.querySelector('.gw-date') || document.createElement('p'), d = new Date(day + 'T00:00:00'), h = next().filter(function (x) { return ymd(x.date) === day; })[0];
		var auto = express && express.checked && !had;
		box.className = 'gw-date'; box.setAttribute('role', 'status');
		box.innerHTML = '<span><strong>' + (EN ? 'Finished by ' : 'Fertig bis ') + dateText(d) + (h ? ' (' + h.name + ')' : '') + '.</strong> ' +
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
		if (/^\d{4}-\d\d-\d\d$/.test(day || '') && days(new Date(day + 'T00:00:00')) >= 3) fillDate(day, true);
	});

	function start() { document.querySelectorAll('[data-gift-strip]').forEach(strip); }
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
