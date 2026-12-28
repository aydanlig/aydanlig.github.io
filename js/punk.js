/* punk.js – the loud page.
   1. next shows as posters and marker writing on the toilet wall, calendar and tapes, all from js/termine.js (the marker bleeds: js/wc.js)   2. everything with class "mv" and the windows can be dragged
   3. a click on an empty spot slaps a sticker on it, "Sprühdose" sprays   4. chaos runs by itself: throws things around, slaps stickers on the wall, sprays small ^^; "Aufräumen" stops it, "Chaos" starts it again
   5. letters cut themselves new, two rows of drawings run by themselves, ink drops behind the mouse   6. "Bewegung anhalten"
   Basement: js/keller.js, posters: js/plakate.js, bug + lock: js/schloss.js, 3D: js/spiel.js */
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
		var R = [-2.2, 1.4, -1.6, 2.1, -1.2, 1.8, -2.6], ART = ['b20', 'x43', 'b42', 'x46', 'x20', 'b43', 'x38', 'b5'];   // crooked, but the same every time. ART = his drawings on the posters
		$('[data-gigs]').innerHTML = gigs.map(function (t, i) {
			var d = new Date(t.date + 'T12:00:00'), place = (EN && t.place_en) || t.place || '', time = (EN && t.time_en) || t.time || '', poster = i % 3 === (i % 6 < 3 ? 0 : 2), n = Math.floor(i / 3), nm = esc(name(t));
			var when = '<time datetime="' + t.date + '"><span>' + DAYS[d.getDay()] + '</span> <b>' + d.getDate() + '.</b> <span>' + MONTHS[d.getMonth()].slice(0, 3) + '</span></time>', where = '<small>' + (t.map ? '<a href="' + esc(t.map) + '" target="_blank" rel="noopener">' + esc(place) + '</a>' : esc(place)) + (time ? ', ' + esc(time) : '') + '</small>';
			return '<li class="gig ' + (poster ? 'zettel z' + n % 4 : 'schmier s' + i % 4) + '" style="--r:' + R[i % 7] + 'deg" id="show-' + t.date + '" tabindex="-1">' + (poster ? '<i class="art" style="background-image:url(/img/punk/' + ART[n % 8] + '.webp)"></i>' + when + '<strong>' + nm + '</strong>' + where + '<em>' + (EN ? 'Drawn live by Aydan' : 'Live gezeichnet von Aydan') + '</em>' : '<div data-mk>' + when + '<strong>' + nm + '</strong></div>' + where) + '</li>';
		}).join('');
		/* the next three months that have a show, the show days circled by hand */
		var by = {}; gigs.forEach(function (t) { (by[t.date.slice(0, 7)] = by[t.date.slice(0, 7)] || {})[+t.date.slice(8)] = t; });
		$('[data-cal]').innerHTML = Object.keys(by).sort().slice(0, 3).map(function (m) {
			var y = +m.slice(0, 4), mo = +m.slice(5) - 1, first = (new Date(y, mo, 1).getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate(), h = '';
			for (var i = 0; i < 7; i++) h += '<i>' + DAYS[(i + 1) % 7].slice(0, 2) + '</i>';
			for (i = 0; i < first; i++) h += '<span></span>';
			for (var d = 1; d <= n; d++) h += by[m][d] ? '<button type="button" data-day="' + by[m][d].date + '" aria-label="' + d + '. ' + MONTHS[mo] + ': ' + esc(name(by[m][d])) + '">' + d + '</button>' : '<span>' + d + '</span>';
			return '<div class="mon" data-mk-kal><h3>' + MONTHS[mo] + ' ' + y + '</h3><div>' + h + '</div></div>';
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

	/* ---------- the drawings on the wall ---------- */
	/* a can of fixative flies over a black and white copy and sprays the colours out. No light, no gloss: only mist */
	var works = all('.werk'), wand = $('[data-wand]'), dose = null, mist = null, mx = null, NEB = [], dran = false;
	function kopie(w, da) {   // da = lay the black and white copy over it
		var c = w.querySelector('.kop'), im = w.querySelector('img'); if (!im.naturalWidth) return false; c.width = Math.min(460, im.naturalWidth); c.height = Math.round(c.width * im.naturalHeight / im.naturalWidth); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
		if (da === 'gleich') { c.style.transition = 'none'; c.classList.add('da'); void c.offsetWidth; c.style.transition = ''; } else c.classList.add('da'); w.kopie = true; return true;
	}
	function nebel() {   // the mist: soft dots that fly from the nozzle to the sheet and fade
		if (!NEB.length) { mx.clearRect(0, 0, mist.width, mist.height); return; }
		mx.clearRect(0, 0, mist.width, mist.height); for (var i = NEB.length - 1; i >= 0; i--) { var n = NEB[i]; n[5] -= .045; if (n[5] <= 0) { NEB.splice(i, 1); continue; } n[0] += n[2]; n[1] += n[3]; n[2] *= .93; n[3] = n[3] * .93 + .05; n[4] *= 1.03; mx.globalAlpha = n[5] * .46; mx.fillStyle = '#EDEAE2'; mx.beginPath(); mx.arc(n[0], n[1], n[4], 0, 7); mx.fill(); } mx.globalAlpha = 1;
	}
	function sprueh(w, ms) {
		return new Promise(function (done) {
			var c = w.querySelector('.kop'), x = c.getContext('2d'), W = c.width, H = c.height, ow = w.offsetWidth, oh = w.offsetHeight, ox = w.offsetLeft, oy = w.offsetTop, t0 = 0, last = 0, B = W * .30, R = 5; dran = true;
			function pfad(k) { var q = k * R, z = Math.min(R - 1, Math.floor(q)), f = q - z; f = f * f * (3 - 2 * f); return [z % 2 ? .96 - .92 * f : .04 + .92 * f, (.06 + .88 * (z + f * .5) / (R - .5))]; }
			dose.classList.add('da'); (function step(t) {
				if (!t0) t0 = last = t; var k = Math.min(1, (t - t0) / ms), k0 = Math.max(0, Math.min(1, (last - t0) / ms)); last = t; x.globalCompositeOperation = 'destination-out';
				for (var i = 0; i <= 7; i++) { var p = pfad(k0 + (k - k0) * i / 7), g = x.createRadialGradient(p[0] * W, p[1] * H, 0, p[0] * W, p[1] * H, B); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(.55, 'rgba(0,0,0,.20)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(p[0] * W - B, p[1] * H - B, B * 2, B * 2); }
				p = pfad(k); var px = ox + p[0] * ow, py = oy + p[1] * oh, dx = px + ow * .34, dy = py - oh * .05 + Math.sin(t / 60) * 1.5; dose.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (-20 + Math.sin(t / 170) * 5) + 'deg)';
				var q = mist.width / mist.clientWidth || 1, nx = (dx + dose.offsetWidth * .42) * q, ny = (dy + dose.offsetWidth * .10) * q; for (i = 0; i < 5; i++) { var s = Math.random(), a = rnd(-.32, .32); NEB.push([nx + (px * q - nx) * s, ny + (py * q - ny) * s, (px * q - nx) * .07 + a * 5, (py * q - ny) * .07 + a * 7, (2 + s * ow * .045) * q, .55 + Math.random() * .45]); } nebel();
				if (k < 1) requestAnimationFrame(step); else { c.classList.remove('da'); w.kopie = false; dran = false; dose.classList.remove('da'); (function rest() { nebel(); if (NEB.length && !dran) requestAnimationFrame(rest); })(); done(); }
			})(performance.now());
		});
	}
	if (!still() && wand && works.length) {
		dose = new Image(); dose.className = 'fixdose'; dose.alt = ''; dose.src = '/img/punk/fix.webp'; dose.setAttribute('aria-hidden', 'true'); mist = document.createElement('canvas'); mist.className = 'nebel'; mist.setAttribute('aria-hidden', 'true'); wand.appendChild(mist); wand.appendChild(dose);
		var gross = function () { mist.width = Math.min(1100, wand.clientWidth || innerWidth); mist.height = Math.round(mist.width * (wand.clientHeight || innerHeight) / (wand.clientWidth || innerWidth)); mx = mist.getContext('2d'); }; gross(); addEventListener('resize', gross);
		var seen = works.filter(function (w) { return w.offsetWidth; }), reihe = seen.slice().sort(function (a, b) { return a.offsetLeft - b.offsetLeft || a.offsetTop - b.offsetTop; });
		Promise.all(seen.map(function (w) { var i = w.querySelector('img'); return (i.decode ? i.decode() : Promise.resolve()).catch(function () {}).then(function () { kopie(w, 'gleich'); }); })).then(function () { setTimeout(function next() { var w = reihe.shift(); if (!w) return; if (still()) { w.querySelector('.kop').classList.remove('da'); next(); return; } sprueh(w, 820).then(next); }, 900); });
		/* later: now and then one drawing goes back to black and white and gets sprayed again */
		setInterval(function () { if (still() || document.hidden || scrollY > innerHeight || dran || reihe.length) return; var w = seen[Math.floor(Math.random() * seen.length)]; if (w.kopie || !kopie(w)) return; setTimeout(function () { if (!dran) sprueh(w, 1500); }, 1500); }, 6500);
	}
	/* a click shows it large (dragging does not) */
	var big = $('[data-gross]'); works.forEach(function (w) {
		var p = null; w.addEventListener('pointerdown', function (e) { p = [e.clientX, e.clientY]; }); w.addEventListener('pointerup', function (e) { if (!p || Math.hypot(e.clientX - p[0], e.clientY - p[1]) > 7 || spraying) return; open(w); });
		w.tabIndex = 0; w.setAttribute('role', 'button'); w.setAttribute('aria-label', w.querySelector('img').alt); w.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(w); } });
	});
	function open(w) { var i = big.querySelector('img'); i.src = w.getAttribute('data-werk'); i.alt = w.querySelector('img').alt; big.querySelector('p').textContent = w.getAttribute('data-band'); big.showModal(); }
	if (big) big.addEventListener('click', function (e) { if (e.target.tagName !== 'IMG') big.close(); });
	/* the first lamp follows the mouse */
	var lamp = $('.licht i'), lx = 0, ly = 0, tx = 0, ty = 0;
	if (lamp && !calm) { addEventListener('pointermove', function (e) { tx = e.clientX - innerWidth / 2; ty = e.clientY - innerHeight / 2; }, { passive: true }); (function follow() { requestAnimationFrame(follow); if (scrollY > innerHeight || Math.abs(tx - lx) + Math.abs(ty - ly) < .5) return; lx += (tx - lx) * .07; ly += (ty - ly) * .07; lamp.style.transform = 'translate(' + lx + 'px,' + ly + 'px)'; })(); }

	/* ---------- filters ---------- */
	(function () {   // film grain: one small tile, made here
		var c = document.createElement('canvas'), x = c.getContext('2d'), n = 180, d = x.createImageData(c.width = n, c.height = n); d = x.createImageData(n, n); for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); $('.korn').style.backgroundImage = 'url(' + c.toDataURL() + ')';
	})();
	var fx = $('[data-fx]'), fb = $('[data-filter]'), names = fb.getAttribute('data-namen').split('|'), f = 0;
	fb.addEventListener('click', function () { f = (f + 1) % names.length; fx.hidden = !f; fx.className = 'fx fx--' + f; fb.textContent = names[f]; fb.setAttribute('aria-pressed', !!f); });
	/* now and then the tape slips: a stripe runs down the picture */
	(function slip() { setTimeout(function () { var v = $('.vhs'); if (!still() && !document.hidden && v.animate) v.animate({ transform: ['translateY(-15vh)', 'translateY(104vh)'], opacity: [.9, .9] }, { duration: rnd(900, 1700), easing: 'linear' }); slip(); }, rnd(7000, 15000)); })();

	all('.win').forEach(function (w) { loose(w, w.querySelector('h2')); });

	/* ---------- 3. mess ---------- */
	var tools = $('[data-tools]'), can = $('[data-spray]'), mess = $('[data-mess]'), glued = [], tiles = {}, level = 0, auto = true, WORT = EN ? ['Chaos', 'Tidy up'] : ['Chaos', 'Aufräumen'];
	var STUCK = ['keller/band-41', 'keller/band-62', 'keller/band-43', 'keller/band-29', 'keller/band-47', 'keller/band-34', 'keller/band-44', 'st-fuchs', 'st-kassette', EN ? 'st-stamp' : 'st-stempel', 'st-tinte'], NEON = ['#FF2D95', '#B8FF1F', '#FF6B1A', '#0B0B0B'];
	tools.hidden = false;
	function slap(x, y, w, by) {   // slap a sticker on it
		var i = document.createElement('img');
		i.className = 'glued' + (by ? ' auto' : ''); i.alt = ''; i.src = '/img/punk/' + STUCK[Math.floor(Math.random() * STUCK.length)] + '.webp';
		i.style.cssText = 'width:' + w + 'px;left:' + x + 'px;top:' + y + 'px;--r:' + rnd(-35, 35) + 'deg'; document.body.appendChild(i); glued.push(i);
		var mine = glued.filter(function (g) { return g.classList.contains('auto'); }); if (mine.length > 9) peel(mine[0]); else if (glued.length > 45) peel(glued[0]);
	}
	function peel(i) { glued.splice(glued.indexOf(i), 1); i.classList.add('weg'); setTimeout(function () { i.remove(); }, still() ? 0 : 600); }
	document.addEventListener('click', function (e) {
		if (spraying || e.button || e.target.closest('a, button, .mv, .win h2, .tools, input, dialog, .keller, .schloss, .spiel') || String(getSelection())) return;
		slap(e.pageX, e.pageY, Math.min(170, innerWidth * .3) * rnd(.6, 1.1)); word();
	});
	/* chaos: level 1 … 3. soft = the automatic one: posters and stickers fly, everything you want to read only tilts a little */
	function throwAll(lvl, soft) {
		var W = innerWidth * .07 * lvl + 20;
		all('.mv, .win, .gig.zettel, .zine, .pk, .big .r, h2 .r, .slip, .scrawl, .shout a').forEach(function (e) {
			var b = soft && e.getBoundingClientRect(); if (soft && (b.bottom < -300 || b.top > innerHeight + 300)) return;
			var letter = e.classList.contains('r'), read = /gig|win|pk|zine|mon|slip|scrawl/.test(e.className) || e.closest('.shout');
			var k = letter ? .4 : read ? .55 : 1, turn = 11 * lvl * (k + .2); if (soft) { k = letter ? .05 : read ? .1 : e.closest('.stage') ? .14 : .62; turn = letter ? 6 : read ? 2.4 : e.closest('.stage') ? 4 : 15; }
			e.style.setProperty('--cx', rnd(-W, W) * k + 'px'); e.style.setProperty('--cy', rnd(-W, W) * k + 'px'); e.style.setProperty('--cr', rnd(-turn, turn) + 'deg');
		});
	}
	function boom() { root.classList.remove('boom'); void root.offsetWidth; root.classList.add('boom'); }
	var era = 0;   // counts up when you tidy, unfinished spray stops then
	function clean() {
		era++; level = 0; all('[style*="--c"]').forEach(function (e) { ['--cx', '--cy', '--cr'].forEach(function (v) { e.style.removeProperty(v); }); });
		all('.mv, .win').forEach(function (e) { if (e.tidy) e.tidy(); });
		glued.slice().forEach(peel); Object.keys(tiles).forEach(function (k) { tiles[k].canvas.remove(); }); tiles = {};
	}
	function word() { mess.textContent = WORT[+(auto || level > 0 || glued.length > 0 || Object.keys(tiles).length > 0)]; }
	mess.addEventListener('click', function () { if (mess.textContent === WORT[1]) { auto = false; clean(); } else { auto = true; throwAll(level = 2); boom(); } word(); });
	/* the clock of the automatic chaos */
	var beat = 0;
	function quiet() { return !auto || still() || document.hidden || spraying || $('dialog[open]') || $('.held') || String(getSelection()); }
	function place() {   // a spot on the wall: near the edges, never on words, not in the parts with their own show
		for (var n = 0; n < 12; n++) {
			var x = Math.random() < .5 ? rnd(.02, .14) : rnd(.86, .98), y = rnd(.14, .9), px = x * innerWidth, py = y * innerHeight, el = document.elementFromPoint(px, py);
			if (all('.bill, .slip, .scrawl, .cal-wall, .gigs, .win, h2.ransom').some(function (b) { b = b.getBoundingClientRect(); return px > b.left - 50 && px < b.right + 50 && py > b.top - 50 && py < b.bottom + 50; })) continue;
			if (el && !el.closest('a, p, h1, h2, h3, li, time, button, .werk, .win, .bill, .mon, .tools, .bar, .pk, .zine, .gig, .keller, .schloss, .spiel, .foot')) return [x * root.clientWidth, y * innerHeight + scrollY];
		}
		return null;
	}
	setInterval(function () {
		if (quiet()) return; var p, n = beat++ % 6;
		if (n === 0 || n === 3) { throwAll(n ? 1.2 : 1, true); if (beat < 3) boom(); }
		else if (n === 5) { if ((p = place())) tag(p[0], p[1], Math.min(120, innerWidth * .16) * rnd(.7, 1.1)); }
		else if ((p = place())) slap(p[0], p[1], Math.min(140, innerWidth * .2) * rnd(.6, 1), true);
	}, 1900);

	/* the spray can: paints on canvas pieces that are only made where somebody sprays */
	var spraying = false, sheet = null, color = 0, hand = null, H = 700;
	function tile(n) {
		if (tiles[n]) return tiles[n];
		var c = document.createElement('canvas'), w = root.clientWidth; c.width = w; c.height = H; c.className = 'paint'; c.style.top = n * H + 'px'; c.style.width = w + 'px'; c.style.height = H + 'px'; document.body.appendChild(c);
		return tiles[n] = c.getContext('2d');
	}
	function dot(x, y, r, c, a) { for (var n = Math.floor((y - r) / H); n <= Math.floor((y + r) / H); n++) { if (n < 0) continue; var t = tile(n); t.globalAlpha = a; t.fillStyle = c; t.beginPath(); t.arc(x, y - n * H, r, 0, 7); t.fill(); } }
	function puff(x, y) { var c = NEON[color % 4]; for (var i = 0; i < 34; i++) { var a = rnd(0, 6.3), d = Math.pow(Math.random(), .7) * 40; dot(x + Math.cos(a) * d, y + Math.sin(a) * d, rnd(.6, 2.4), c, .85); } dot(x, y, 15, c, .3); dot(x, y, 9, c, .5); }
	function tag(x, y, w) {   // the ^^ from the signature, one stroke
		var P = [[-.5, .3], [-.24, -.3], [.02, .16], [.26, -.34], [.52, .34]], n = 0, c = color++, my = era; (function run() {
			if (spraying || my !== era) return; for (var j = 0; j < 3 && n <= 64; j++, n++) { var s = Math.min(3, Math.floor(n / 16)), f = n / 16 - s, u = x + w * (P[s][0] + (P[s + 1][0] - P[s][0]) * f), v = y + w * (P[s][1] + (P[s + 1][1] - P[s][1]) * f), q = NEON[c % 3]; for (var i = 0; i < 9; i++) dot(u + rnd(-w, w) * .1, v + rnd(-w, w) * .1, rnd(.6, 1.8), q, .8); dot(u, v, w * .045, q, .9); }
			if (n <= 64) requestAnimationFrame(run); else { color = c % 3; drip(x + w * .02, y + w * .16, .4); drip(x + w * .52, y + w * .34, .6); color = c + 1; }
		})();
	}
	function drip(x, y, k) { var c = NEON[color % 4], len = rnd(50, 210) * (k || 1), w = rnd(2, 5) * (k ? .7 : 1), d = 0, my = era; (function run() { if (my !== era) return; if (d > len) { dot(x, y + d, w * 1.5, c, 1); return; } for (var i = 0; i < 4; i++) dot(x, y + (d += 1), w, c, 1); if (still()) run(); else requestAnimationFrame(run); })(); }
	function setCan(on) {
		spraying = on; can.setAttribute('aria-pressed', on); root.classList.toggle('spraying', on);
		if (on && !sheet) {
			sheet = document.createElement('div'); sheet.className = 'sheet';
			sheet.addEventListener('pointerdown', function (e) { if (e.button) return; sheet.setPointerCapture(e.pointerId); hand = { x: e.pageX, y: e.pageY }; puff(e.pageX, e.pageY); drip(e.pageX + rnd(-8, 8), e.pageY); word(); });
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

	/* ---------- 5. alive ---------- */
	var letters = all('h2.ransom .r');   // the title stays as it is: readable
	if (!calm) setInterval(function () {
		if (still() || document.hidden) return;
		for (var i = 0; i < 3; i++) { var r = letters[Math.floor(Math.random() * letters.length)]; r.className = 'r r' + Math.floor(Math.random() * 10); r.style.setProperty('--t', rnd(-14, 14) + 'deg'); }
	}, 420);
	all('.wall-run').forEach(function (run) { new IntersectionObserver(function (e, o) { if (e[e.length - 1].isIntersecting) { o.disconnect(); roll(run); } }, { rootMargin: '100% 0px' }).observe(run); });
	function roll(run) {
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
	}
	var when = 0, k = 0;
	if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) document.addEventListener('pointermove', function (e) {
		if (e.timeStamp - when < 45 || still() || spraying) return; when = e.timeStamp;
		var s = document.createElement('i'); s.className = 'star'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.style.background = NEON[k++ % 3]; s.style.setProperty('--g', rnd(4, 13) + 'px'); s.style.setProperty('--dx', rnd(-26, 26) + 'px'); document.body.appendChild(s); s.addEventListener('animationend', function () { s.remove(); });
	}, { passive: true });

	/* ---------- 6. hold still ---------- */
	var btn = $('[data-calm]'), words = EN ? ['Hold still', 'Move again'] : ['Anhalten', 'Weiter'];
	function set(on) { root.classList.toggle('calm', on); btn.setAttribute('aria-pressed', on); btn.textContent = words[+on]; window.dispatchEvent(new Event('ruhe')); try { localStorage.setItem('sfp-calm', on ? '1' : ''); } catch (x) { /* private mode */ } }
	btn.addEventListener('click', function () { set(!root.classList.contains('calm')); });
	try { if (localStorage.getItem('sfp-calm')) set(true); } catch (x) { /* private mode */ }
})();
