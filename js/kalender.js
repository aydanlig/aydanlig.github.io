/* =========================================================
   kalender.js – the calendar on the first screen of /eventkalender/ and /en/event-calendar/
   Left one month with arrows (<div data-ek-cal>), right the next dates (<div data-ek-next>). All from js/termine.js.
   Tap a marked day: the right side shows that day, "Nächste Events" brings the list back. Look: css/navigator.css (.ek)
   ========================================================= */
(function () {
	var EN = (document.documentElement.lang || '').indexOf('en') === 0;
	var T = EN ? {
		dow: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
		prev: 'Previous month', next: 'Next month', title: 'Next events', back: '← Next events', map: 'Map', past: 'done', pics: 'Pictures', punk: 'Punk live', event: 'Event or market', sat: 'Mauerpark'
	} : {
		dow: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], days: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
		prev: 'Vorheriger Monat', next: 'Nächster Monat', title: 'Nächste Events', back: '← Nächste Events', map: 'Karte', past: 'schon vorbei', pics: 'Bilder', punk: 'Punk live', event: 'Event oder Markt', sat: 'Mauerpark'
	};
	var SHOWN = 5;
	function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
	function key(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
	function day(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
	function pick(t, f) { return (EN && t[f + '_en']) || t[f] || ''; }
	function name(t) {   // same short names as on the start page (js/start.js)
		var own = EN && t.short_en || t.short; if (own) return own;
		return pick(t, 'title').replace(/\s*\([^)]*\)/g, '').split(' – ')[0]
			.replace(/^Live[- ]portr(?:ä|ai)ts?\s+(?:beim|auf dem|auf der|im|in der|bei der|bei|zum|at the|at)\s+/i, '')
			.replace(/\s+live gezeichnet$/i, '').replace(/^Drawing\s+(.+)\s+live$/i, '$1');
	}

	document.addEventListener('DOMContentLoaded', function () {
		var cal = document.querySelector('[data-ek-cal]'), side = document.querySelector('[data-ek-next]');
		if (!cal || !side || !window.TERMINE) return;
		var now = new Date(), today = key(now), list = window.TERMINE.filter(function (t) { return !t.cancelled && !t.pending; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
		var by = {}; list.forEach(function (t) { (by[t.date] = by[t.date] || []).push(t); });
		var next = list.filter(function (t) { return t.date >= today; });
		var m = new Date(now.getFullYear(), now.getMonth(), 1), first = day(list[0].date), last = day(list[list.length - 1].date), chosen = null;

		function row(t) {
			var d = day(t.date), place = pick(t, 'place'), time = pick(t, 'time'), done = t.date < today, more = !t.mauer && (t.links || []).filter(function (l) { return l[1].charAt(0) === '/'; })[0];
			return '<li><button type="button" class="ek-date" data-day="' + t.date + '"><b>' + T.days[d.getDay()] + '</b> ' + (EN ? d.getDate() + ' ' + d.toLocaleDateString('en-GB', { month: 'short' }) : d.getDate() + '.' + (d.getMonth() + 1) + '.') + '</button><div><strong>' + esc(name(t)) + '</strong>' +
				(t.punk ? ' <em class="punk-tag">' + T.punk + '</em>' : '') +
				'<small>' + [done ? T.past : esc(time), esc(place), t.map && !done ? '<a href="' + esc(t.map) + '" target="_blank" rel="noopener">' + T.map + '</a>' : '', more ? '<a href="' + esc(more[1]) + '">' + (done && t.img ? T.pics : esc(more[0])) + '</a>' : ''].filter(Boolean).join('\u00a0· ') + '</small></div></li>';
		}
		function showList() {
			chosen = null;
			side.innerHTML = '<h2>' + T.title + '</h2><ol class="ek-list">' + next.slice(0, SHOWN).map(row).join('') + '</ol>';
		}
		function showDay(k) {
			chosen = k;
			var d = day(k);
			side.innerHTML = '<h2>' + d.toLocaleDateString(EN ? 'en-GB' : 'de-DE', { weekday: 'long', day: 'numeric', month: 'long' }) + '</h2><ol class="ek-list">' + by[k].map(row).join('') + '</ol><button type="button" class="ek-back">' + T.back + '</button>';
		}
		function draw() {
			var y = m.getFullYear(), mo = m.getMonth(), d = new Date(m), h = '', pad = (d.getDay() + 6) % 7;
			T.dow.forEach(function (x) { h += '<i>' + x + '</i>'; });
			while (pad--) h += '<span></span>';
			for (; d.getMonth() === mo; d.setDate(d.getDate() + 1)) {
				var k = key(d), E = by[k], c = [];
				if (k < today) c.push('is-past');
				if (k === today) c.push('is-today');
				if (k === chosen) c.push('is-picked');
				if (E) c.push(E.some(function (t) { return t.punk; }) ? 'is-punk' : E.every(function (t) { return t.mauer; }) ? 'is-sat' : 'is-on');
				h += E ? '<button type="button" data-day="' + k + '" class="' + c.join(' ') + '" aria-label="' + esc(d.toLocaleDateString(EN ? 'en-GB' : 'de-DE', { day: 'numeric', month: 'long' }) + ': ' + E.map(name).join(', ')) + '">' + d.getDate() + '</button>' : '<span class="' + c.join(' ') + '">' + d.getDate() + '</span>';
			}
			var arrow = function (dir, label, off) { return '<button type="button" data-go="' + dir + '" aria-label="' + label + '"' + (off ? ' disabled' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (dir < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg></button>'; };
			cal.innerHTML = '<div class="ek-head">' + arrow(-1, T.prev, y === first.getFullYear() && mo === first.getMonth()) + '<strong aria-live="polite">' + m.toLocaleDateString(EN ? 'en-GB' : 'de-DE', { month: 'long', year: 'numeric' }) + '</strong>' + arrow(1, T.next, y === last.getFullYear() && mo === last.getMonth()) + '</div><div class="ek-grid">' + h + '</div>' +
				'<p class="ek-key">' + [['punk', T.punk], ['on', T.event], ['sat', T.sat]].map(function (x) { return '<span><i class="ek-k ek-k--' + x[0] + '"></i>' + x[1] + '</span>'; }).join('') + '</p>';
		}
		cal.addEventListener('click', function (e) {
			var go = e.target.closest('[data-go]'), b = e.target.closest('[data-day]');
			if (go) { m.setMonth(m.getMonth() + +go.getAttribute('data-go')); draw(); var again = cal.querySelector('[data-go="' + go.getAttribute('data-go') + '"]'); if (!again.disabled) again.focus(); }
			if (b) { var k = b.getAttribute('data-day'); if (k === chosen) showList(); else showDay(k); draw(); var f = cal.querySelector('[data-day="' + k + '"]'); if (f) f.focus(); }
		});
		side.addEventListener('click', function (e) {
			var b = e.target.closest('.ek-date');
			if (e.target.closest('.ek-back')) { showList(); draw(); return; }
			if (!b) return;   // a date in the list turns the calendar to its month
			var d = day(b.getAttribute('data-day')); m = new Date(d.getFullYear(), d.getMonth(), 1); chosen = b.getAttribute('data-day'); draw();
		});
		showList(); draw();
	});
})();
