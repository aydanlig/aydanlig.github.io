/* =========================================================
   gifts.js – gift vouchers: the scrolling holiday strip
   Any page: <div data-gift-strip data-href="/gutschein/">fallback text + link</div>
   The dates work themselves out (Easter, Mother's Day … too), nothing to update by hand.
   Add or remove a holiday: the list in holidays() below. Look: /css/gifts.css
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
			['neujahr', 'Neujahr', 'New Year', new Date(y, 0, 1)],
			['valentinstag', 'Valentinstag', 'Valentine’s Day', new Date(y, 1, 14)],
			['frauentag', 'Frauentag', 'Women’s Day', new Date(y, 2, 8)],
			['ostern', 'Ostern', 'Easter', e],
			['muttertag', 'Muttertag', 'Mother’s Day', secondSunday(y, 4)],
			['vatertag', 'Vatertag', 'Father’s Day (Germany)', plus(e, 39)],
			['freundschaft', 'Tag der Freundschaft', 'Friendship Day', new Date(y, 6, 30)],
			['nikolaus', 'Nikolaus', 'St Nicholas Day', new Date(y, 11, 6)],
			['weihnachten', 'Weihnachten', 'Christmas', new Date(y, 11, 24)]
		];
	}
	function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
	function days(d) { return Math.round((d - today()) / 864e5); }
	function next() {
		var t = today(), y = t.getFullYear();
		return holidays(y).concat(holidays(y + 1)).filter(function (h) { return h[3] >= t; })
			.sort(function (a, b) { return a[3] - b[3]; }).slice(0, 9)
			.map(function (h) { return { id: h[0], name: EN ? h[2] : h[1], date: h[3], days: days(h[3]) }; });
	}
	function when(n) {
		if (EN) return n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days';
		return n === 0 ? 'heute' : n === 1 ? 'morgen' : 'in ' + n + ' Tagen';
	}
	function dateText(d) { return d.toLocaleDateString(EN ? 'en-GB' : 'de-DE', { weekday: 'short', day: 'numeric', month: EN ? 'short' : 'long' }); }
	window.GIFTS = { next: next, days: days, when: when };

	function strip(box) {
		var href = box.getAttribute('data-href'), list = next();
		var items = list.map(function (h, i) {
			return '<li><a href="' + href + '?anlass=' + h.id + '#bestellen" data-gift-day="' + h.id + '"' + (i ? '' : ' class="is-next"') + '><strong>' + h.name + '</strong> <span>' +
				dateText(h.date) + '</span> <em>' + when(h.days) + '</em></a></li>';
		}).join('');
		var roll = document.createElement('div');
		roll.className = 'gift-roll';
		roll.innerHTML = '<div class="gift-track"><ul>' + items + '</ul><ul aria-hidden="true" inert>' + items + '</ul></div>';
		var stop = document.createElement('button');
		stop.type = 'button'; stop.className = 'gift-pause';
		function label() {
			var off = box.classList.contains('is-paused');
			stop.setAttribute('aria-label', EN ? (off ? 'Start scrolling' : 'Pause scrolling') : (off ? 'Laufband starten' : 'Laufband anhalten'));
			stop.innerHTML = off ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
		}
		stop.addEventListener('click', function () { box.classList.toggle('is-paused'); label(); });
		label();
		var row = document.createElement('div');
		row.className = 'gift-row';
		row.appendChild(roll); row.appendChild(stop);
		box.appendChild(row);
	}
	function start() { document.querySelectorAll('[data-gift-strip]').forEach(strip); }
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
