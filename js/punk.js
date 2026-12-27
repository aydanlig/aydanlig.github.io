/* punk.js – the loud page.
   1. next shows as flyers, calendar and tapes, all from js/termine.js   2. everything with class "mv" and the windows can be dragged
   3. a click on an empty spot slaps a sticker on it, "Sprühdose" sprays, "Chaos" throws everything around, "Aufräumen" tidies up
   4. letters cut themselves new, two rows of drawings run by themselves, stars behind the mouse   5. "Bewegung anhalten" */
(function () {
	var root = document.documentElement, EN = root.lang === 'en';
	var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	var DAYS = EN ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
	var MONTHS = EN ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] : ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
	function $(s) { return document.querySelector(s); } function all(s) { return [].slice.call(document.querySelectorAll(s)); }
	function still() { return calm || root.classList.contains('calm'); }
	function rnd(a, b) { return a + Math.random() * (b - a); }
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
	function name(t) {
		var own = EN && t.short_en || t.short; if (own) return own;
		return ((EN && t.title_en) || t.title).replace(/\s*\((?!BURN)[^)]*\)/g, '').split(' – ')[0].replace(/\s+live gezeichnet/i, '').replace(/^Drawing\s+(.+?)\s+live/i, '$1');
	}

	/* ---------- 1. shows ---------- */
	var now = new Date(), today = new Date(now.getTime() - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
	var gigs = (window.TERMINE || []).filter(function (t) { return t.kind === 'konzert' && t.date >= today && !t.cancelled && !t.pending; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
	if (gigs.length) {
		var R = [-2.2, 1.6, -.9, 2.4, -1.7, 1.1, -2.6], X = [0, 3.5, -1.5, 5, 1, -2, 4];   // crooked, but the same every time
		$('[data-gigs]').innerHTML = gigs.map(function (t, i) {
			var d = new Date(t.date + 'T12:00:00'), place = (EN && t.place_en) || t.place || '', time = (EN && t.time_en) || t.time || '';
			return '<li class="gig f' + i % 6 + '" style="--r:' + R[i % 7] + 'deg;--dx:' + X[i % 7] + '%" id="show-' + t.date + '" tabindex="-1"><time datetime="' + t.date + '">' + DAYS[d.getDay()] + '<b>' + d.getDate() + '</b>' + MONTHS[d.getMonth()].slice(0, 3) + '</time><div><strong>' + esc(name(t)) + '</strong><small>' +
				(t.map ? '<a href="' + esc(t.map) + '" target="_blank" rel="noopener">' + esc(place) + '</a>' : esc(place)) + (time ? ', ' + esc(time) : '') + '</small></div></li>';
		}).join('');
		/* the next three months that have a show, the show days circled by hand */
		var by = {}; gigs.forEach(function (t) { (by[t.date.slice(0, 7)] = by[t.date.slice(0, 7)] || {})[+t.date.slice(8)] = t; });
		$('[data-cal]').innerHTML = Object.keys(by).sort().slice(0, 3).map(function (m) {
			var y = +m.slice(0, 4), mo = +m.slice(5) - 1, first = (new Date(y, mo, 1).getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate(), h = '';
			for (var i = 0; i < 7; i++) h += '<i>' + DAYS[(i + 1) % 7].slice(0, 2) + '</i>';
			for (i = 0; i < first; i++) h += '<span></span>';
			for (var d = 1; d <= n; d++) h += by[m][d] ? '<button type="button" data-day="' + by[m][d].date + '" aria-label="' + d + '. ' + MONTHS[mo] + ': ' + esc(name(by[m][d])) + '">' + d + '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M70 12C36 2 6 22 8 52c2 34 48 44 74 28 24-16 18-58-14-68-20-6-40 0-52 10M60 6c30 2 40 26 34 50"/></svg></button>' : '<span>' + d + '</span>';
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

	/* ---------- 2. drag ---------- */
	var top = 10;
	function loose(c, handle) {
		var x = 0, y = 0, g = null, h = handle || c;
		h.addEventListener('pointerdown', function (e) {
			if (e.button || e.target.closest('a')) return;
			g = { x: e.clientX - x, y: e.clientY - y }; h.setPointerCapture(e.pointerId); c.classList.add('held'); c.style.zIndex = Math.min(28, ++top);
		});
		h.addEventListener('pointermove', function (e) { if (!g) return; x = e.clientX - g.x; y = e.clientY - g.y; c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px'); });
		['pointerup', 'pointercancel'].forEach(function (n) { h.addEventListener(n, function () { g = null; c.classList.remove('held'); }); });
		c.tidy = function () { x = y = 0; c.style.removeProperty('--mx'); c.style.removeProperty('--my'); };
	}
	all('.mv').forEach(function (c) { loose(c); });
	all('.win').forEach(function (w) { loose(w, w.querySelector('h2')); });

	/* ---------- 3. mess ---------- */
	var tools = $('[data-tools]'), can = $('[data-spray]'), tidy = $('[data-tidy]'), glued = [], tiles = {}, level = 0;
	var STUCK = ['fuchs', EN ? 'loud' : 'laut', 'tinte', 'auge', 'faust', 'smiley', 'herz', 'blitz', 'euro', EN ? 'stamp' : 'stempel', 'gitarre', 'kassette', 'dose'], NEON = ['#FF2D95', '#B8FF1F', '#FF6B1A', '#0B0B0B'];
	tools.hidden = false;
	document.addEventListener('click', function (e) {   // slap a sticker on it
		if (spraying || e.button || e.target.closest('a, button, .mv, .win h2, .tools, input') || String(getSelection())) return;
		var i = document.createElement('img'), s = Math.min(170, innerWidth * .3) * rnd(.6, 1.1);
		i.className = 'glued'; i.alt = ''; i.src = '/img/punk/st-' + STUCK[Math.floor(Math.random() * STUCK.length)] + '.webp';
		i.style.cssText = 'width:' + s + 'px;left:' + e.pageX + 'px;top:' + e.pageY + 'px;--r:' + rnd(-35, 35) + 'deg'; document.body.appendChild(i); glued.push(i);
		if (glued.length > 40) glued.shift().remove(); tidy.hidden = false;
	});
	$('[data-mess]').addEventListener('click', function () {
		level = Math.min(3, level + 1); var W = innerWidth * .07 * level + 20;
		all('.mv, .win, .gig, .mon, .zine, .bit, .big .r, h2 .r, .slip, .scrawl, .shout a').forEach(function (e) {
			var k = e.classList.contains('r') ? .4 : /gig|win|bit|zine/.test(e.className) ? .55 : 1;
			e.style.setProperty('--cx', rnd(-W, W) * k + 'px'); e.style.setProperty('--cy', rnd(-W, W) * k + 'px'); e.style.setProperty('--cr', rnd(-11, 11) * level * (k + .2) + 'deg');
		});
		root.classList.remove('boom'); void root.offsetWidth; root.classList.add('boom'); tidy.hidden = false;
	});
	tidy.addEventListener('click', function () {
		level = 0; all('[style*="--c"]').forEach(function (e) { ['--cx', '--cy', '--cr'].forEach(function (v) { e.style.removeProperty(v); }); });
		all('.mv, .win').forEach(function (e) { if (e.tidy) e.tidy(); });
		glued.forEach(function (i) { i.remove(); }); glued = []; Object.keys(tiles).forEach(function (k) { tiles[k].canvas.remove(); }); tiles = {}; tidy.hidden = true;
	});

	/* the spray can: paints on canvas pieces that are only made where somebody sprays */
	var spraying = false, sheet = null, color = 0, hand = null, H = 700;
	function tile(n) {
		if (tiles[n]) return tiles[n];
		var c = document.createElement('canvas'), w = root.clientWidth; c.width = w; c.height = H; c.className = 'paint'; c.style.top = n * H + 'px'; c.style.width = w + 'px'; c.style.height = H + 'px'; document.body.appendChild(c);
		return tiles[n] = c.getContext('2d');
	}
	function dot(x, y, r, c, a) { for (var n = Math.floor((y - r) / H); n <= Math.floor((y + r) / H); n++) { if (n < 0) continue; var t = tile(n); t.globalAlpha = a; t.fillStyle = c; t.beginPath(); t.arc(x, y - n * H, r, 0, 7); t.fill(); } }
	function puff(x, y) { var c = NEON[color % 4]; for (var i = 0; i < 34; i++) { var a = rnd(0, 6.3), d = Math.pow(Math.random(), .7) * 40; dot(x + Math.cos(a) * d, y + Math.sin(a) * d, rnd(.6, 2.4), c, .85); } dot(x, y, 15, c, .3); dot(x, y, 9, c, .5); }
	function drip(x, y) { var c = NEON[color % 4], len = rnd(50, 210), w = rnd(2, 5), d = 0; (function run() { if (d > len) { dot(x, y + d, w * 1.5, c, 1); return; } for (var i = 0; i < 4; i++) dot(x, y + (d += 1), w, c, 1); if (still()) run(); else requestAnimationFrame(run); })(); }
	function setCan(on) {
		spraying = on; can.setAttribute('aria-pressed', on); root.classList.toggle('spraying', on);
		if (on && !sheet) {
			sheet = document.createElement('div'); sheet.className = 'sheet';
			sheet.addEventListener('pointerdown', function (e) { if (e.button) return; sheet.setPointerCapture(e.pointerId); hand = { x: e.pageX, y: e.pageY }; puff(e.pageX, e.pageY); drip(e.pageX + rnd(-8, 8), e.pageY); tidy.hidden = false; });
			sheet.addEventListener('pointermove', function (e) {
				if (!hand) return; var dx = e.pageX - hand.x, dy = e.pageY - hand.y, l = Math.hypot(dx, dy), n = Math.ceil(l / 9);
				for (var i = 1; i <= n; i++) puff(hand.x + dx * i / n, hand.y + dy * i / n);
				if (Math.random() < .12) drip(e.pageX, e.pageY); hand = { x: e.pageX, y: e.pageY };
			});
			['pointerup', 'pointercancel'].forEach(function (n) { sheet.addEventListener(n, function () { if (hand) color++; hand = null; }); });
		}
		if (on) document.body.appendChild(sheet); else if (sheet) sheet.remove();
	}
	can.addEventListener('click', function () { setCan(!spraying); });
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && spraying) setCan(false); });

	/* ---------- 4. alive ---------- */
	var letters = all('.ransom .r');
	if (!calm) setInterval(function () {
		if (still() || document.hidden) return;
		for (var i = 0; i < 3; i++) { var r = letters[Math.floor(Math.random() * letters.length)]; r.className = 'r r' + Math.floor(Math.random() * 10); r.style.setProperty('--t', rnd(-14, 14) + 'deg'); }
	}, 420);
	all('.wall-run').forEach(function (run) {
		var row = run.firstElementChild, stop = calm, over = false, pos = 0, back = run.hasAttribute('data-back') ? -1 : 1; if (stop) return;
		var copy = row.cloneNode(true); copy.setAttribute('aria-hidden', 'true'); copy.querySelectorAll('img').forEach(function (i) { i.alt = ''; });
		run.classList.add('runs'); run.appendChild(copy);
		['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (n) { run.addEventListener(n, function (e) { if (n === 'wheel' && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; stop = true; }, { passive: true }); });
		run.addEventListener('pointerenter', function (e) { over = e.pointerType === 'mouse'; }); run.addEventListener('pointerleave', function () { over = false; });
		var last = 0; requestAnimationFrame(function step(t) {
			if (stop) return;
			var w = row.offsetWidth; if (!over && !still()) { pos = (pos + back * Math.min(50, t - (last || t)) * .06 + w) % w; run.scrollLeft = pos; } else pos = run.scrollLeft;
			last = t; requestAnimationFrame(step);
		});
	});
	var when = 0, k = 0;
	if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) document.addEventListener('pointermove', function (e) {
		if (e.timeStamp - when < 45 || still() || spraying) return; when = e.timeStamp;
		var s = document.createElement('i'); s.className = 'star'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.style.background = NEON[k++ % 3]; document.body.appendChild(s); s.addEventListener('animationend', function () { s.remove(); });
	}, { passive: true });

	/* ---------- 5. hold still ---------- */
	var btn = $('[data-calm]'), words = EN ? ['Hold still', 'Move again'] : ['Bewegung anhalten', 'Wieder bewegen'];
	function set(on) { root.classList.toggle('calm', on); btn.setAttribute('aria-pressed', on); btn.textContent = words[+on]; try { localStorage.setItem('sfp-calm', on ? '1' : ''); } catch (x) { /* private mode */ } }
	btn.addEventListener('click', function () { set(!root.classList.contains('calm')); });
	try { if (localStorage.getItem('sfp-calm')) set(true); } catch (x) { /* private mode */ }
})();
