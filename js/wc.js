/* wc.js – punk page: the toilet of K19.
   1. the door: while you scroll it opens, you go through, look at the room and step up to the tiles (css/wc.css)
   2. the marker: headings, dates and the calendar are painted on canvas. The ink soaks into the joints, gets a soft rim and runs down.
   data-mk = write the words in it, data-mk-kal = calendar month (lines, rings around the show days). "Reduce motion": no door, finished writing without movement. */
(function () {
	var sec = document.getElementById('shows'); if (!sec) return;
	var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
	function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; } function soft(t) { return t * t * (3 - 2 * t); } function part(p, a, b) { return soft(clamp((p - a) / (b - a))); }

	/* ---------- 1. the door ---------- */
	var gang = sec.querySelector('[data-wc]');
	if (gang && !calm) {
		sec.classList.add('an'); var raum = gang.querySelector('.wc-raum'), nah = gang.querySelector('.wc-nah'), tuer = gang.querySelector('.wc-tuer'), ruf = gang.querySelector('.wc-ruf'), bild = gang.querySelector('.wc-bild'), P = 0, near = false;
		var set = function (p) {
			var auf = part(p, .05, .40), durch = part(p, .20, .58), hin = part(p, .68, .97);
			tuer.style.transform = 'rotateY(' + (3 + auf * 104) + 'deg)'; tuer.style.setProperty('--dunkel', (auf * .62).toFixed(3));   // opens towards the room
			nah.style.transform = 'scale(' + (1 + Math.pow(durch, 1.5) * 4.6).toFixed(4) + ')'; nah.style.opacity = 1 - part(p, .50, .60); nah.style.visibility = p > .605 ? 'hidden' : '';
			raum.style.transform = 'scale(' + ((.60 + .42 * durch) * (1 + hin * hin * 3.1)).toFixed(4) + ')'; raum.style.opacity = 1 - part(p, .86, .97); bild.style.backgroundColor = p > .7 ? '#F9F4EC' : '';
			ruf.style.opacity = 1 - part(p, .10, .2); bild.classList.toggle('kacheln', p > .8);
		};
		var loop = function () { if (!near) return; requestAnimationFrame(loop); var r = gang.getBoundingClientRect(), z = clamp(-r.top / (r.height - innerHeight)); if (Math.abs(z - P) < .0004) return; P += (z - P) * (root.classList.contains('calm') ? 1 : .22); if (Math.abs(z - P) < .0006) P = z; set(P); };
		set(0); new IntersectionObserver(function (e) { var was = near; near = e[e.length - 1].isIntersecting; if (near && !was) requestAnimationFrame(loop); }, { rootMargin: '30% 0px' }).observe(gang);
		window.WC = { at: function (p) { near = false; P = p; set(p); } };   // for tests and films
	}

	/* ---------- 2. the marker ---------- */
	var KACHEL = [72, 69.86], seed = 5; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; } function rr(a, b) { return a + rnd() * (b - a); }
	/* paint(x, w, h) draws the finished strokes, look = {wide, drops} */
	function fleck(host, paint, look) {
		var K = Math.min(1.5, window.devicePixelRatio || 1), pad = 26, low = look.low, W = host.offsetWidth + pad * 2, H = host.offsetHeight + pad + low, col = getComputedStyle(host).getPropertyValue('--tinte').trim() || '#0D0C10';
		var old = host.querySelector('canvas.mk'); if (old) old.remove(); var c = document.createElement('canvas'); c.className = 'mk'; c.width = W * K; c.height = H * K; c.style.cssText = 'left:' + -pad + 'px;top:' + -pad + 'px;width:' + W + 'px;height:' + H + 'px'; c.setAttribute('aria-hidden', 'true');
		function sheet() { var s = document.createElement('canvas'); s.width = c.width; s.height = c.height; return s; }
		var A = sheet(), a = A.getContext('2d', { willReadFrequently: true }); a.scale(K, K); a.translate(pad, pad); a.fillStyle = a.strokeStyle = col; a.lineCap = a.lineJoin = 'round'; paint(a, host.offsetWidth, host.offsetHeight);
		var d = a.getImageData(0, 0, A.width, A.height).data, Aw = A.width, Ah = A.height, ends = [];
		// the felt is not even: a few dry streaks
		a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'destination-out'; for (var i = 0; i < Aw / 26; i++) { a.fillStyle = 'rgba(0,0,0,' + rr(.05, .22) + ')'; var sx = rr(0, Aw), sy = rr(0, Ah - low * K), sl = rr(20, 110) * K; a.save(); a.translate(sx, sy); a.rotate(rr(-.5, .1)); a.fillRect(0, 0, sl, rr(.6, 2.2) * K); a.restore(); }
		// where ink collects: lower edges of the strokes
		for (var x = 3; x < Aw - 3; x += Math.max(2, Math.round(2 * K))) for (var y = Ah - 2; y > 4; y -= 2) { if (d[(y * Aw + x) * 4 + 3] > 200 && d[((y + 2) * Aw + x) * 4 + 3] < 40) { ends.push([x, y]); y -= Math.round(12 * K); } }
		// soft copy = the ink that soaks in (made with a shadow, that works in every browser)
		function weich(r) { var s = sheet(), q = s.getContext('2d'); q.shadowColor = col; q.shadowBlur = r * K; q.shadowOffsetX = Aw * 2; q.drawImage(A, -Aw * 2, 0); q.drawImage(A, -Aw * 2, 0); return s; }
		var nass = weich(look.soak), rand = weich(look.soak * 2.6), drops = [], n = Math.min(look.drops, ends.length); while (drops.length < n && ends.length) { var e = ends.splice(Math.floor(rnd() * ends.length), 1)[0]; if (drops.some(function (q) { return Math.abs(q.x - e[0]) < 13 * K && Math.abs(q.y - e[1]) < 90 * K; })) continue; var long = rnd(); drops.push({ x: e[0], y: e[1] - 3 * K, l: (long < .55 ? rr(12, 46) : long < .88 ? rr(46, 110) : rr(110, low + 20)) * look.run * K, b: rr(1.3, 3.3) * look.wide * K, t0: rr(.1, 1) , v: rr(1.6, 5.5) }); }
		var x_ = c.getContext('2d'), wt = .55 + W / 900, T = null, off = host.getBoundingClientRect(), oy = 0;
		function draw(t) {   // t in seconds
			var k = clamp(t / wt), f = Aw * (k * 1.25), q = clamp((t - .15) / 3.2); x_.globalCompositeOperation = 'source-over'; x_.globalAlpha = 1; x_.clearRect(0, 0, Aw, Ah);
			x_.globalAlpha = .30 * soft(q); x_.drawImage(rand, 0, 0); x_.globalAlpha = .75 * (.35 + .65 * soft(q)); x_.drawImage(nass, 0, 0); x_.globalAlpha = 1; x_.drawImage(A, 0, 0);
			if (k < 1) { x_.globalCompositeOperation = 'destination-in'; var g = x_.createLinearGradient(f - 70 * K, 0, f, 26 * K); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); x_.fillStyle = g; x_.fillRect(0, 0, Aw, Ah); x_.globalCompositeOperation = 'source-over'; }
			x_.fillStyle = col; drops.forEach(function (p) {
				var born = p.x / Aw / 1.25 * wt + p.t0, u = clamp((t - born) / p.v); if (u <= 0) return; u = 1 - Math.pow(1 - u, 2.4); var L = p.l * u, w = p.b, m = Math.max(1, L / 4); x_.beginPath(); x_.moveTo(p.x - w * 1.7, p.y - 2 * K); x_.quadraticCurveTo(p.x - w * .7, p.y + m * .5, p.x - w * .55, p.y + L * .5); x_.lineTo(p.x - w * .62, p.y + L); x_.arc(p.x, p.y + L, w * (.75 + .35 * (1 - u)), Math.PI, 0, true); x_.lineTo(p.x + w * .55, p.y + L * .5); x_.quadraticCurveTo(p.x + w * .7, p.y + m * .5, p.x + w * 1.7, p.y - 2 * K); x_.fill();
				for (var j = Math.ceil((p.y / K + oy) / KACHEL[1]); (j * KACHEL[1] - oy) * K < p.y + L; j++) { var gy = (j * KACHEL[1] - oy) * K, z = clamp((p.y + L - gy) / (24 * K)); x_.globalAlpha = .55 * z; x_.beginPath(); x_.ellipse(p.x, gy, (3 + 9 * z) * w / 2.4, 1.7 * K, 0, 0, 7); x_.fill(); x_.globalAlpha = 1; }   // spreads in the joint
			});
			return t < wt + 7;
		}
		host.insertBefore(c, host.firstChild); host.classList.add('mk-an');
		if (calm || root.classList.contains('calm') || host.gemalt) { draw(60); return; }
		draw(0); new IntersectionObserver(function (e, o) { if (!e[e.length - 1].isIntersecting) return; o.disconnect(); host.gemalt = true; requestAnimationFrame(function step(t) { if (T === null) T = t; if (!c.isConnected) return; if (draw((t - T) / 1000)) requestAnimationFrame(step); }); }, { threshold: .3 }).observe(host);
	}
	function worte(host, basis) {   // every word in its own box, so it can be painted where it stands
		if (!host.querySelector('.w')) (function walk(n) { [].slice.call(n.childNodes).forEach(function (k) { if (k.nodeType === 1) { walk(k); return; } if (k.nodeType !== 3 || !k.data.trim()) return; var f = document.createDocumentFragment(); k.data.split(/(\s+)/).forEach(function (w) { if (!w.trim()) { f.appendChild(document.createTextNode(w)); return; } var s = document.createElement('span'); s.className = 'w'; s.textContent = w; f.appendChild(s); }); n.replaceChild(f, k); }); })(host);
		return [].map.call(host.querySelectorAll('.w'), function (s) { var cs = getComputedStyle(s), x = 0, y = 0, e = s; while (e && e !== (basis || host)) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { t: s.textContent, x: x, y: y, h: s.offsetHeight, f: cs.fontSize + ' ' + cs.fontFamily, s: parseFloat(cs.fontSize) }; });
	}
	function schreib(x, l) { l.forEach(function (w) { x.save(); x.font = w.f; x.textBaseline = 'alphabetic'; var m = x.measureText(w.t), up = m.fontBoundingBoxAscent || w.s * 1.1, dn = m.fontBoundingBoxDescent || w.s * .35; x.translate(w.x, w.y + (w.h - up - dn) / 2 + up); x.rotate(rr(-.012, .012)); x.fillText(w.t, 0, 0); x.lineWidth = w.s * .018; x.strokeText(w.t, 0, 0); x.restore(); }); }
	function strich(x, x1, y1, x2, y2, w) { var n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 34); x.lineWidth = w; x.beginPath(); x.moveTo(x1 + rr(-3, 3), y1 + rr(-2, 2)); for (var i = 1; i <= n; i++) x.quadraticCurveTo(x1 + (x2 - x1) * (i - .5) / n + rr(-1.6, 1.6), y1 + (y2 - y1) * (i - .5) / n + rr(-1.6, 1.6), x1 + (x2 - x1) * i / n + rr(-.9, .9), y1 + (y2 - y1) * i / n + rr(-.9, .9)); x.stroke(); }
	function ring(x, cx, cy, rx, ry, w) { x.lineWidth = w; x.beginPath(); var a0 = rr(-2.4, -1.6), n = 26; for (var i = 0; i <= n; i++) { var a = a0 + i / n * 7.4, q = 1 + .10 * Math.sin(a * 1.7 + cx) + i / n * .10; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q); } x.stroke(); }
	function alles() {
		seed = 5; [].forEach.call(sec.querySelectorAll('[data-mk]'), function (h) { var l = worte(h), big = h.classList.contains('edding'); fleck(h, function (x) { schreib(x, l); }, big ? innerWidth < 700 ? { low: 80, soak: 3, wide: 1.2, run: .6, drops: 14 } : { low: 210, soak: 5, wide: 2, run: 1.6, drops: 26 } : { low: 90, soak: 3, wide: 1.05, run: .8, drops: 11 }); });
		[].forEach.call(sec.querySelectorAll('[data-mk-kal]'), function (m) {
			var g = m.querySelector('div'), k = [].slice.call(g.children), l = worte(m.querySelector('h3'), m); fleck(m, function (x) {
				schreib(x, l); var gy = g.offsetTop, w = g.offsetWidth, h = g.offsetHeight, i, rows = [], top = k[7].offsetTop; k.slice(7).forEach(function (e) { if (rows.indexOf(e.offsetTop) < 0) rows.push(e.offsetTop); }); rows.push(h);
				for (i = 0; i < rows.length; i++) strich(x, -4, gy + rows[i], w + 5, gy + rows[i], 3.4); for (i = 0; i <= 7; i++) strich(x, w * i / 7, gy + top - 5, w * i / 7, gy + h + 5, 3.4);
				k.forEach(function (e) { if (e.tagName === 'BUTTON') ring(x, e.offsetLeft + e.offsetWidth / 2, gy + e.offsetTop + e.offsetHeight / 2, e.offsetWidth * .47, e.offsetHeight * .46, 6); });
			}, { low: 90, soak: 3, wide: 1, run: .8, drops: 12 });
		});
	}
	var w0 = innerWidth, wait = 0; function start() { if (!document.fonts || !document.fonts.load) { alles(); return; } document.fonts.load('40px "Permanent Marker"').then(alles, alles); }
	if (document.readyState === 'complete') start(); else addEventListener('load', start);
	addEventListener('resize', function () { if (innerWidth === w0) return; w0 = innerWidth; clearTimeout(wait); wait = setTimeout(alles, 250); });
})();
