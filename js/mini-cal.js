/* =========================================================
   mini-cal.js – small month calendar on the homepage (#termine)
   Starts blurred; a button unfolds it. Days with a date from js/termine.js
   are marked; hovering or clicking a day shows a short snippet.
   Saturdays = Mauerpark (weekly). HTML: <div data-mini-cal></div>
   ========================================================= */
(function () {
	var EN = (document.documentElement.lang || '').indexOf('en') === 0;
	var T = EN ? {
		open: 'Show calendar', close: 'Hide calendar', hint: 'Hover over or tap a marked day',
		days: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
		months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
		sat: 'Mauerpark · 2–10 pm, next to the photo booth · €1 sketches', more: 'All dates & places →', link: '/en/event-calendar/', punk: '/en/punk/#termine', other: 'Event or market', gig: 'concert I draw at'
	} : {
		open: 'Kalender ausklappen', close: 'Kalender einklappen', hint: 'Fahr über einen markierten Tag oder tipp ihn an',
		days: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
		months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
		sat: 'Mauerpark · 14–22 Uhr, neben dem Photoautomaten · 1-€-Skizzen', more: 'Alle Orte & Zeiten →', link: '/eventkalender/', punk: '/punk/#termine', other: 'Event oder Markt', gig: 'Konzert, auf dem ich zeichne'
	};
	function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
	function key(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

	document.addEventListener('DOMContentLoaded', function () {
		var box = document.querySelector('[data-mini-cal]');
		if (!box) return;
		var today = new Date(); today.setHours(0, 0, 0, 0);
		var byDay = {}, sat = {}, last = today;
		(window.TERMINE || []).forEach(function (t) {
			if (t.mauer) { sat[t.date] = 1; return; } // weekly Saturdays (js/termine.js knows the winter break): light tint below, not a full mark
			var d = new Date(t.date + 'T00:00:00');
			(byDay[t.date] = byDay[t.date] || []).push(t);
			if (d > last) last = d;
		});
		// show from this month up to the last date, at most 3 months
		var months = [], m = new Date(today.getFullYear(), today.getMonth(), 1);
		var prev = new Date(today.getFullYear(), today.getMonth() - 1, 1);
		months.push(new Date(prev)); // always show last month too
		while (months.length < 6) { months.push(new Date(m)); m.setMonth(m.getMonth() + 1); }
		if (!months.length) months.push(new Date(today.getFullYear(), today.getMonth(), 1));

		var html = '<div class="mc-inner"><div class="mc-months">';
		months.forEach(function (first) {
			html += '<div class="mc-month"><strong class="mc-title">' + T.months[first.getMonth()] + ' ' + first.getFullYear() + '</strong><div class="mc-grid">';
			T.days.forEach(function (d) { html += '<span class="mc-dow">' + d + '</span>'; });
			var pad = (first.getDay() + 6) % 7;
			for (var i = 0; i < pad; i++) html += '<span></span>';
			var d = new Date(first);
			while (d.getMonth() === first.getMonth()) {
				var k = key(d), cls = 'mc-day', past = d < today;
				if (past) cls += ' is-past';
				if (+d === +today) cls += ' is-today';
				if (byDay[k]) cls += past ? ' is-done' + (byDay[k].some(function (t) { return t.img && t.img.length; }) ? ' has-img' : '') : ' has-event';
				else if (!past && sat[k]) cls += ' is-sat';
				if (byDay[k] && byDay[k].some(function (t) { return t.punk && !t.cancelled; })) cls += ' is-punk';
				var hit = byDay[k] || (!past && sat[k]);
				html += hit ? '<button type="button" class="' + cls + '" data-day="' + k + '">' + d.getDate() + '</button>'
					: '<span class="' + cls + '">' + d.getDate() + '</span>';
				d.setDate(d.getDate() + 1);
			}
			html += '</div></div>';
		});
		html += '</div>' + (months.length > 3 ? '<button type="button" class="mc-expand" aria-expanded="false">' + (EN ? 'More months ▾' : 'Mehr Monate ▾') + '</button>' : '') + '<p class="mc-key"><span class="mc-k mc-k--punk"></span><a href="' + T.punk + '">Punk live</a>: ' + T.gig + ' <span class="mc-k mc-k--on"></span>' + T.other + ' <span class="mc-k mc-k--sat"></span>Mauerpark</p><div class="mc-snip" aria-live="polite">' + T.hint + '</div></div>';
		box.className = 'mini-cal is-short';
		box.innerHTML = html;

		var snip = box.querySelector('.mc-snip');
		function show(k) {
			var d = new Date(k + 'T00:00:00');
			var head = d.toLocaleDateString(EN ? 'en-GB' : 'de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
			var items = (byDay[k] || []).map(function (t) {
				var title = EN && t.title_en ? t.title_en : t.title, place = EN && t.place_en ? t.place_en : t.place;
				var time = EN && t.time_en ? t.time_en : t.time;
				var pics = (t.img || []).slice(0, 4).map(function (n) { return '<img src="/img/musik/' + esc(n) + '-klein.jpg" alt="" loading="lazy">'; }).join('');
				if (d < today && !pics) return '<li><strong>' + esc(title) + '</strong></li>'; // past without drawings: title only
				return '<li>' + (t.punk ? '<em class="punk-tag">Punk live</em> ' : '') + (pics ? '<span class="mc-pics">' + pics + '</span>' : '') + '<strong>' + esc(title) + '</strong>' + (t.pending ? ' <em class="t-pending">' + (EN ? 'pending' : 'angefragt') + '</em>' : '') + '<br>' + esc(place) + (time ? ' · ' + esc(time) : '') +
					(t.map ? ' · <a href="' + esc(t.map) + '" target="_blank" rel="noopener">Map ↗</a>' : '') + '</li>';
			});
			if (!items.length || (sat[k] && d >= today)) items.push('<li>' + esc(T.sat) + '</li>');
			snip.innerHTML = '<span class="mc-snip-date">' + head + '</span><ul>' + items.join('') + '</ul>';
			box.querySelectorAll('.mc-day.is-active').forEach(function (b) { b.classList.remove('is-active'); });
			var b = box.querySelector('[data-day="' + k + '"]'); if (b) b.classList.add('is-active');
		}
		box.querySelectorAll('[data-day]').forEach(function (b) {
			b.addEventListener('mouseenter', function () { stop(); show(b.getAttribute('data-day')); });
			b.addEventListener('focus', function () { stop(); show(b.getAttribute('data-day')); });
			b.addEventListener('click', function () { stop(); var k = b.getAttribute('data-day'); show(k); jump(k); });
		});
		// click a day → scroll to that date in the upcoming list and flash it
		function jump(k) {
			var li = document.querySelector('.termine-list li[data-date="' + k + '"]') || document.querySelector('[id^="termin-' + k + '-"]');
			if (!li) return;
			var fold = li.closest('details'); if (fold) fold.open = true;
			var ul = li.closest('.termine-list');
			if (ul && ul.classList.contains('is-collapsed') && (li.classList.contains('t-extra') || li.classList.contains('t-fade'))) {
				var more = document.querySelector('.termine-more'); if (more) more.click();
			}
			li.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
			li.classList.remove('t-flash'); void li.offsetWidth; li.classList.add('t-flash');
		}
		var ex = box.querySelector('.mc-expand');
		if (ex) ex.addEventListener('click', function () { box.classList.remove('is-short'); ex.remove(); });
		// autoplay: drawings from past dates first, then upcoming dates; stops once the visitor hovers or taps a day
		var seq = Object.keys(byDay).sort().filter(function (k) { var b = box.querySelector('[data-day="' + k + '"]'); return b && !b.closest('.mc-month:nth-child(n+4)'); }), i = 0, timer = null;
		function stop() { clearInterval(timer); timer = null; }
		// phones: no autoplay – the changing snippet height made the page below jump around
		if (seq.length && !matchMedia('(max-width: 720px)').matches) { show(seq[0]); timer = setInterval(function () { i = (i + 1) % seq.length; show(seq[i]); }, 2200); }
	});
})();
