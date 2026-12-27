/* punk.js – the loud page: next shows, calendar, tapes (all from js/termine.js), pictures to drag, running wall, star trail, "hold still". */
(function () {
	var root = document.documentElement, EN = root.lang === 'en';
	var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	var DAYS = EN ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
	var MONTHS = EN ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] : ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
	function $(s) { return document.querySelector(s); } function all(s) { return [].slice.call(document.querySelectorAll(s)); }
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
	function name(t) {
		var own = EN && t.short_en || t.short; if (own) return own;
		return ((EN && t.title_en) || t.title).replace(/\s*\((?!BURN)[^)]*\)/g, '').split(' – ')[0].replace(/\s+live gezeichnet/i, '').replace(/^Drawing\s+(.+?)\s+live/i, '$1');
	}
	var now = new Date(), today = new Date(now.getTime() - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
	var gigs = (window.TERMINE || []).filter(function (t) { return t.kind === 'konzert' && t.date >= today && !t.cancelled && !t.pending; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });

	if (gigs.length) {
		$('[data-gigs]').innerHTML = gigs.map(function (t) {
			var d = new Date(t.date + 'T12:00:00'), place = (EN && t.place_en) || t.place || '', time = (EN && t.time_en) || t.time || '';
			return '<li class="gig" id="show-' + t.date + '" tabindex="-1"><time datetime="' + t.date + '">' + DAYS[d.getDay()] + '<b>' + d.getDate() + '</b>' + MONTHS[d.getMonth()].slice(0, 3) + '</time><div><strong>' + esc(name(t)) + '</strong><small>' +
				(t.map ? '<a href="' + esc(t.map) + '" target="_blank" rel="noopener">' + esc(place) + '</a>' : esc(place)) + (time ? ', ' + esc(time) : '') + '</small></div></li>';
		}).join('');
		/* calendar: the next three months that have a show, the show days circled by hand */
		var by = {}; gigs.forEach(function (t) { (by[t.date.slice(0, 7)] = by[t.date.slice(0, 7)] || {})[+t.date.slice(8)] = t; });
		$('[data-cal]').innerHTML = Object.keys(by).sort().slice(0, 3).map(function (m) {
			var y = +m.slice(0, 4), mo = +m.slice(5) - 1, first = (new Date(y, mo, 1).getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate(), h = '';
			for (var i = 0; i < 7; i++) h += '<i>' + DAYS[(i + 1) % 7].slice(0, 2) + '</i>';
			for (i = 0; i < first; i++) h += '<span></span>';
			for (var d = 1; d <= n; d++) h += by[m][d] ? '<button type="button" data-day="' + by[m][d].date + '" aria-label="' + d + '. ' + MONTHS[mo] + ': ' + esc(name(by[m][d])) + '">' + d + '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M70 12C36 2 6 22 8 52c2 34 48 44 74 28 24-16 18-58-14-68-20-6-40 0-52 10"/></svg></button>' : '<span>' + d + '</span>';
			return '<div class="mon"><h3>' + MONTHS[mo] + ' ' + y + '</h3><div>' + h + '</div></div>';
		}).join('');
		document.addEventListener('click', function (e) {
			var b = e.target.closest('[data-day]'); if (!b) return;
			var g = document.getElementById('show-' + b.getAttribute('data-day'));
			g.scrollIntoView({ block: 'center' }); g.focus({ preventScroll: true }); g.classList.remove('hit'); void g.offsetWidth; g.classList.add('hit');
		});
		var line = gigs.map(function (t) { var d = new Date(t.date + 'T12:00:00'); return '<span><b>' + DAYS[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1) + '.</b> ' + esc(name(t)) + '</span>'; }).join('');
		all('[data-tape]').forEach(function (t) { t.innerHTML = line + line; });
	}

	/* the cut-outs can be dragged around */
	var top = 2;
	all('.cut').forEach(function (c) {
		var x = 0, y = 0, g = null;
		c.addEventListener('pointerdown', function (e) { if (e.button) return; g = { x: e.clientX - x, y: e.clientY - y }; c.setPointerCapture(e.pointerId); c.classList.add('held'); c.style.zIndex = Math.min(5, top); });
		c.addEventListener('pointermove', function (e) { if (!g) return; x = e.clientX - g.x; y = e.clientY - g.y; c.style.animation = 'none'; c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px'); });
		['pointerup', 'pointercancel'].forEach(function (n) { c.addEventListener(n, function () { g = null; c.classList.remove('held'); }); });
	});

	/* the wall runs by itself until somebody scrolls it */
	var run = $('.wall-run'), row = run && run.firstElementChild, stop = calm, over = false, pos = 0;
	if (run && !stop) {
		var copy = row.cloneNode(true); copy.setAttribute('aria-hidden', 'true'); copy.querySelectorAll('img').forEach(function (i) { i.alt = ''; });
		run.style.display = 'flex'; row.style.flex = copy.style.flex = 'none'; run.appendChild(copy);
		['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (n) { run.addEventListener(n, function (e) { if (n === 'wheel' && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; stop = true; }, { passive: true }); });
		run.addEventListener('pointerenter', function (e) { over = e.pointerType === 'mouse'; }); run.addEventListener('pointerleave', function () { over = false; });
		var last = 0; requestAnimationFrame(function step(t) { if (stop) return; if (!over && !root.classList.contains('calm')) { pos = (pos + Math.min(50, t - (last || t)) * .05) % row.offsetWidth; run.scrollLeft = pos; } else pos = run.scrollLeft; last = t; requestAnimationFrame(step); });
	}

	/* little stars behind the mouse */
	var C = ['#FF6B1A', '#B8FF1F', '#FF2D95', '#FFF'], when = 0, k = 0;
	if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) document.addEventListener('pointermove', function (e) {
		if (e.timeStamp - when < 45 || root.classList.contains('calm')) return; when = e.timeStamp;
		var s = document.createElement('i'); s.className = 'star'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.style.background = C[k++ % 4]; document.body.appendChild(s); s.addEventListener('animationend', function () { s.remove(); });
	}, { passive: true });

	var btn = $('[data-calm]'), words = EN ? ['Hold still', 'Move again'] : ['Bewegung anhalten', 'Wieder bewegen'];
	function set(on) { root.classList.toggle('calm', on); btn.setAttribute('aria-pressed', on); btn.textContent = words[+on]; try { localStorage.setItem('sfp-calm', on ? '1' : ''); } catch (x) { /* private mode */ } }
	btn.addEventListener('click', function () { set(!root.classList.contains('calm')); });
	try { if (localStorage.getItem('sfp-calm')) set(true); } catch (x) { /* private mode */ }
})();
