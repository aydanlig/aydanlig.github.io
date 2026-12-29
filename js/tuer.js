/* tuer.js – the door, flat 2D: the street at night, the door is open, you walk in by yourself up to the bouncer behind his ticket booth. Four answers, four reactions:
   list = stamp on your arm → punk page.   ticket = he scans it, looks over his glasses, then the stamp.   "I work here" = he waves you through to Aydan (as a fox), who hands you the clipboard with the invitation.
   "on stage tonight" = fist bump, then the bands' room. Also: the poster in the bands' room shows what you type.
   The scene is drawn as SVG in the page (layers with data-z = distance to you when you stand in front of him). "Reduce motion": no walking, no movement, same answers. */
(function () {
	var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	var szene = $('[data-szene]'), welt = $('[data-welt]'), sagt = $('[data-sagt-er]'), box = $('[data-antworten]'), blende = $('[data-blende]'), fuchs = $('[data-fuchs]'), tafel = $('[data-tafel]'), rede = $('[data-fuchs-rede]'), sf = $('[data-sagt-fuchs]'), nah = $('[data-nah]'), strasse = $('[data-strasse]');
	var FRAGE = sagt.textContent; root.classList.add('spielt');
	function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
	function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
	/* runs fn(0 … 1) over ms milliseconds */
	var WEICH = function (k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }, RAUS = function (k) { return 1 - Math.pow(1 - k, 3); }, REIN = function (k) { return k * k * k; }, FEDER = function (k) { return 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); };
	function lauf(ms, art, fn) { return new Promise(function (r) { var t0 = 0; requestAnimationFrame(function go(t) { t0 = t0 || t; var k = clamp((t - t0) / ms); fn((art || WEICH)(k)); if (k < 1) requestAnimationFrame(go); else r(); }); }); }

	/* ---------- talking: letter by letter, resolves when done ---------- */
	var timer = 0, talking = null;
	function say(el, t) {
		clearInterval(timer); el.setAttribute('aria-label', t); if (calm) { el.textContent = t; return wait(1100); }
		return new Promise(function (r) {
			var i = 0; talking = el; el.innerHTML = '<span></span><span style="visibility:hidden"></span>'; var a = el.firstChild, b = el.lastChild; b.textContent = t;
			timer = setInterval(function () { i++; a.textContent = t.slice(0, i); b.textContent = t.slice(i); if (i >= t.length) { clearInterval(timer); talking = null; r(); } }, 27);
		});
	}

	/* ---------- the puppet: every pose is worked out from a few points, so arms and hands always stay in one piece ----------
	   hx hy hr = head (moves, tilt), look = -1 … 1, br = glasses 0 … 1 (down), bl br = brows, mund = mouth shape, by = body.
	   re rh = right elbow and wrist (his right = left for us), rr = turn of the hand, rs = size (closer = bigger), rf = hand shape. le lh lr ls lf = the other arm. */
	var RUHE = { hx: 0, hy: 0, hr: 0, look: 0, br: 0, b1: 0, b2: 0, mund: 'zu', by: 0, re: [566, 612], rh: [742, 628], rr: 4, rs: 1, rf: 'liegt', le: [1034, 612], lh: [862, 634], lr: 176, ls: 1, lf: 'liegt' };
	var FASS = { stempel: [-60, -4], faust: [0, 6] };   // FASS = where the wrist sits in the drawing of the hand
	function kapsel(a, b, r, q) {   // outline around two circles
		var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .01, w = Math.atan2(dy, dx), k = Math.acos(Math.max(-1, Math.min(1, (r - q) / d)));
		function p(c, R, x) { return (c[0] + R * Math.cos(x)).toFixed(1) + ' ' + (c[1] + R * Math.sin(x)).toFixed(1); }
		return 'M' + p(a, r, w + k) + 'A' + r + ' ' + r + ' 0 ' + (k < Math.PI / 2 ? 1 : 0) + ' 1 ' + p(a, r, w - k) + 'L' + p(b, q, w - k) + 'A' + q + ' ' + q + ' 0 ' + (k > Math.PI / 2 ? 1 : 0) + ' 1 ' + p(b, q, w + k) + 'Z';
	}
	var FUCHS = { hx: 0, hy: 0, hr: 0, look: 0, br: 0, b1: 0, b2: 0, mund: 'zu', by: 0, re: [560, 690], rh: [640, 790], rr: 40, rs: 1, rf: 'pfote', le: [1040, 690], lh: [968, 772], lr: 170, ls: 1, lf: 'haelt', cb: [884, 742, 7, .82] };
	function Kerl(svg, SEITE_, dick) {
		var SEITE = SEITE_ || { r: [622, 508], l: [978, 508] }; dick = dick || 1;
		var el = {}; function E(s) { return el[s] = el[s] || svg.querySelector('[' + s + ']'); } function set(s, a, v) { var e = E(s); if (e && e.getAttribute(a) !== v) e.setAttribute(a, v); }
		function n(x) { return x.toFixed(1); }
		function arm(s, p) {
			var S = [SEITE[s][0], SEITE[s][1] + p.by], e = p[s + 'e'], h = p[s + 'h'], z = p[s + 's'], f = p[s + 'f'], r1 = 51 * dick, r2 = 42 * dick * (.6 + .4 * z), r3 = 31 * dick * z, F = FASS[f] || [0, 0];
			var t = p[s + 'r'] * Math.PI / 180, sx = s === 'l' && f !== 'offen' ? -1 : 1, H = h, dx = H[0] - e[0], dy = H[1] - e[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
			function beide(x) { return kapsel(S, e, r1 + x, r2 + x) + kapsel(e, H, r2 + x, r3 + x); }
			set('data-aw="' + s + '"', 'd', beide(24)); set('data-as="' + s + '"', 'd', beide(5)); set('data-af="' + s + '"', 'd', beide(-4));
			// light along the outer side, folds at the elbow
			var ax = e[0] - S[0], ay = e[1] - S[1], al = Math.hypot(ax, ay) || 1, o = s === 'r' ? 1 : -1, m = [-ay / al * o, ax / al * o], q = [uy, -ux]; if (q[1] > 0) q = [-q[0], -q[1]]; if (m[0] * -o < 0) m = [-m[0], -m[1]];
			set('data-ap="' + s + '"', 'd', 'M' + n(S[0] + m[0] * 33 + ax * .06) + ' ' + n(S[1] + m[1] * 33 + ay * .06) + 'L' + n(e[0] + m[0] * r2 * .62 - ax * .12) + ' ' + n(e[1] + m[1] * r2 * .62 - ay * .12));
			set('data-ac="' + s + '"', 'd', 'M' + n(e[0] + q[0] * 8 + ux * r2 * .55) + ' ' + n(e[1] + q[1] * r2 * .78) + 'L' + n(e[0] + ux * r2 * .32) + ' ' + n(e[1] + q[1] * r2 * .12) + 'M' + n(e[0] + ux * d * .5 + q[0] * r3 * .8) + ' ' + n(e[1] + uy * d * .5 + q[1] * r3 * .8) + 'L' + n(e[0] + ux * d * .45) + ' ' + n(e[1] + uy * d * .45));
			// cuff
			var a = Math.max(0, d - 20 * z), b = d + 6 * z, B = 'M' + n(e[0] + ux * a) + ' ' + n(e[1] + uy * a) + 'L' + n(e[0] + ux * b) + ' ' + n(e[1] + uy * b), i = 6 * z / 1, B2 = 'M' + n(e[0] + ux * (a + i)) + ' ' + n(e[1] + uy * (a + i)) + 'L' + n(e[0] + ux * (b - i)) + ' ' + n(e[1] + uy * (b - i));
			set('data-bk="' + s + '"', 'd', B); set('data-bk="' + s + '"', 'stroke-width', n(2 * r3 + 16)); set('data-bo="' + s + '"', 'd', B2); set('data-bo="' + s + '"', 'stroke-width', n(2 * r3 + 3));
			[].forEach.call(svg.querySelectorAll('[data-hand^="' + s + '-"]'), function (g) { var an = g.getAttribute('data-hand') === s + '-' + f; g.setAttribute('visibility', an ? 'inherit' : 'hidden'); if (an) g.setAttribute('transform', 'translate(' + n(h[0]) + ' ' + n(h[1]) + ') rotate(' + n(sx < 0 ? p[s + 'r'] - 180 : p[s + 'r']) + ') scale(' + (sx * z).toFixed(3) + ' ' + z.toFixed(3) + ') translate(' + -F[0] + ' ' + -F[1] + ')'); });
		}
		return function (p) {
			set('data-rumpf', 'transform', 'translate(0 ' + n(p.by) + ')'); set('data-kopf', 'transform', 'translate(' + n(p.hx + p.look * 7) + ' ' + n(p.hy + p.by) + ') rotate(' + n(p.hr) + ' 800 440)');
			set('data-kopf-weiss', 'transform', E('data-kopf').getAttribute('transform'));
			set('data-gesicht', 'transform', 'translate(' + n(p.look * 9) + ' ' + n(p.br * 4) + ')'); set('data-brille', 'transform', 'translate(0 ' + n(p.br * 33) + ')');
			set('data-augen', 'visibility', p.br > .25 ? 'inherit' : 'hidden'); set('data-braue="r"', 'transform', 'translate(0 ' + n(-p.b1 * 15) + ') rotate(' + n(-p.b1 * 7) + ' 762 246)'); set('data-braue="l"', 'transform', 'translate(0 ' + n(-p.b2 * 15) + ') rotate(' + n(p.b2 * 7) + ' 838 246)');
			[].forEach.call(svg.querySelectorAll('[data-mund]'), function (g) { g.setAttribute('visibility', g.getAttribute('data-mund') === p.mund ? 'inherit' : 'hidden'); });
			if (p.cb) set('data-brett', 'transform', 'translate(' + n(p.cb[0]) + ' ' + n(p.cb[1]) + ') rotate(' + n(p.cb[2]) + ') scale(' + p.cb[3].toFixed(3) + ')');
			[].forEach.call(svg.querySelectorAll('[data-auge]'), function (g) { g.setAttribute('visibility', (g.getAttribute('data-auge') === 'zu') === !!p.blinzelt ? 'inherit' : 'hidden'); });
			arm('l', p); arm('r', p);
		};
	}

	/* a person that can be posed: P = where it is now, zu() moves it on */
	function mix(a, b, k) { return typeof a === 'number' ? a + (b - a) * k : Array.isArray(a) ? a.map(function (x, i) { return x + (b[i] - x) * k; }) : b; }
	function Figur(svg, ruhe, stelle, mund) {
		var me = { P: Object.assign({}, ruhe), ruhe: ruhe, frei: true };
		me.zeig = function (t) { var Q = Object.assign({}, me.P); if (talking === mund) Q.mund = ['halb', 'auf', 'halb', 'zu'][((t || performance.now()) / 125 | 0) % 4]; var s = JSON.stringify(Q); if (s !== me.alt) { me.alt = s; stelle(Q); } };
		me.zu = function (neu, ms, art) { var A = Object.assign({}, me.P), B = Object.assign({}, A, neu); return lauf(ms, art, function (k) { for (var n in B) me.P[n] = mix(A[n], B[n], k); me.zeig(); }); };
		return me;
	}
	var kerlSvg = $('[data-kerl]'), kerl = Figur(kerlSvg, RUHE, Kerl(kerlSvg), sagt), fuchsSvg = $('[data-fuchsbild]'), aydan = Figur(fuchsSvg, FUCHS, Kerl(fuchsSvg, { r: [640, 552], l: [960, 552] }, .92), sf);
	/* your own arm, fist or ticket, from below */
	var G = {}; [].forEach.call(kerlSvg.querySelectorAll('[data-gast]'), function (g) { G[g.getAttribute('data-gast')] = g; });
	function gast(form, a, b, ms, art) { var g = G[form]; g.setAttribute('visibility', 'inherit'); return lauf(ms, art, function (k) { var p = mix(a, b, k); g.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') rotate(' + p[2].toFixed(1) + ') scale(' + p[3].toFixed(3) + ')'); }); }
	function weg_(form) { G[form].setAttribute('visibility', 'hidden'); }
	function K(s) { return kerlSvg.querySelector('[data-' + s + ']'); }
	function knall(x, y, s, ms) { var k = K('knall'); k.setAttribute('visibility', 'inherit'); return lauf(ms, RAUS, function (q) { k.setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + (q * 14).toFixed(1) + ') scale(' + (s * (.55 + .6 * q)).toFixed(3) + ')'); }).then(function () { k.setAttribute('visibility', 'hidden'); }); }
	function stoss(n) { szene.animate({ translate: ['0 0', '0 ' + n + 'px', '0 ' + -n / 2 + 'px', '0 0'] }, { duration: 210, easing: 'ease-out' }); }
	function kamera(z, x, y, w) { (w || welt).style.transform = z === 1 ? '' : 'translate(' + ((1 - z) * x).toFixed(2) + '%,' + ((1 - z) * y).toFixed(2) + '%) scale(' + z + ')'; }

	/* ---------- always: lights pulse, he looks at the mouse, talks, breathes (12 pictures a second, like a drawn film) ---------- */
	var want = 0, nod = 0, dort = false, letzt = 0, lampen = [].map.call(document.querySelectorAll('[data-licht]'), function (e) { return { e: e, i: +e.getAttribute('data-licht'), f: fuchs.contains(e) }; });
	addEventListener('pointermove', function (e) { want = Math.max(-1, Math.min(1, (e.clientX - innerWidth / 2) / Math.min(innerWidth * .4, 620))); }, { passive: true });
	function pulse(t, i) { var x = (t / [1500, 2100, 2700][i] + [0, .37, .7][i]) % 1; return Math.pow(Math.max(0, Math.cos(x * 6.283)), 1.2); }   // soft waves, far below three flashes a second
	function frame(t) {
		requestAnimationFrame(frame); if (document.hidden || t - letzt < 80 || scrollY > innerHeight || root.classList.contains('im-raum') && !dort) return; letzt = t;
		lampen.forEach(function (l) { if (l.f === dort) l.e.style.opacity = (.1 + .42 * pulse(t, l.i)).toFixed(2); });
		var f = dort ? aydan : kerl, q = f.P; if (!f.frei) { f.zeig(t); return; }
		q.look += (want - q.look) * .3; if (Math.abs(want - q.look) < .02) q.look = want; q.by = Math.round(Math.sin(t / 900) * 2) * .9;
		if (dort) { q.blinzelt = t % 4300 < 170; q.hr = Math.sin(t / 1500) * 1.5; var s = fuchsSvg.querySelector('[data-schwanz]'); s.setAttribute('transform', 'rotate(' + (Math.sin(t / 620) * 4).toFixed(1) + ' 940 980)'); }
		else q.hy = nod > t ? 14 : 0;
		f.zeig(t);
	}

	/* ---------- walking in: every layer grows by its own distance, the house front comes past you ---------- */
	var lagen = [].map.call(welt.querySelectorAll('[data-z]'), function (e) { return { e: e, z: +e.getAttribute('data-z') }; }), WEG = 7, HAUS = 6;
	function stand(t) {
		lagen.forEach(function (l) { l.e.style.transform = 'scale(' + (l.z / (l.z + WEG - t)).toFixed(4) + ')'; });
		var s = HAUS / Math.max(.3, HAUS - t); strasse.style.transform = 'scale(' + s.toFixed(4) + ')'; strasse.style.visibility = t > HAUS - .42 ? 'hidden' : 'inherit';
	}
	function hinein() {
		root.classList.add('geht'); stand(0); root.classList.remove('vorher'); sagt.style.visibility = box.style.visibility = 'hidden';
		return new Promise(function (r) {
			var schnell = 1, los = false, x = 0, vor = performance.now(); szene.addEventListener('click', function () { los = true; schnell = 3; }, { once: true });   // in a hurry
			setTimeout(function () { los = true; }, 1150);
			requestAnimationFrame(function go(t) {
				if (los) x += Math.min(50, t - vor) * schnell; vor = t; var k = clamp(x / 4300), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; stand(e * WEG);
				welt.style.translate = '0 ' + (Math.abs(Math.sin(e * 15)) * 7 * (k < 1 ? 1 - Math.abs(2 * k - 1) * .5 : 0)).toFixed(1) + 'px';
				if (k < 1) requestAnimationFrame(go); else { lagen.forEach(function (l) { l.e.style.transform = ''; }); strasse.style.transform = strasse.style.visibility = welt.style.translate = ''; root.classList.remove('geht'); r(); }
			});
		});
	}
	function frag() { sagt.style.visibility = ''; say(sagt, FRAGE); box.style.visibility = ''; box.animate({ opacity: [0, 0, 1], translate: ['0 24px', '0 24px', '0 0'] }, { duration: 900, easing: 'ease-out' }); }

	/* ---------- the four reactions ---------- */
	function rein(url) { blende.animate({ opacity: [0, 1] }, { duration: 420, fill: 'forwards', easing: 'ease-in' }); return wait(420).then(function () { location.href = url; }); }
	/* your arm on the counter, he takes the stamp out of his pocket, winds up, bang → close-up */
	function stempeln(last) {
		var arm = [832, 858, -12, .86], z = nah.querySelector('[data-stempel-nah]'), kl = nah.querySelector('[data-klack]'), druck = nah.querySelector('[data-abdruck]');
		return Promise.all([gast('arm', [900, 1560, 6, .86], arm, 560, RAUS), kerl.zu({ re: [556, 628], rh: [538, 772], rr: 84, look: -.5, hy: 6, hr: -2 }, 380)])
			.then(function () { kerl.P.rf = 'stempel'; kerl.P.rr = 14; return kerl.zu({ re: [566, 640], rh: [634, 588], rr: 0, look: .1, hy: 0, hr: 0 }, 340, RAUS); }).then(function () { return wait(140); })
			.then(function () { return kerl.zu({ re: [576, 610], rh: [716, 500], rr: -8, hy: -8, b1: .7, b2: .7 }, 240); })
			.then(function () { return kerl.zu({ re: [612, 690], rh: [777, 801], rr: 0, rs: 1.05, hy: 16, b1: 0, b2: 0 }, 120, REIN); })
			.then(function () { stoss(12); return Promise.all([knall(846, 902, 1.1, 190), wait(150)]); })
			.then(function () {
				nah.classList.add('an'); nah.animate({ scale: [.86, 1.03, 1] }, { duration: 170, easing: 'ease-out' }); druck.style.visibility = 'hidden'; kl.style.visibility = 'hidden'; z.style.translate = '0 0'; stoss(9); return wait(240);
			}).then(function () { kl.style.visibility = druck.style.visibility = ''; kl.animate({ scale: [.2, 1.18, 1] }, { duration: 260, easing: 'ease-out' }); say(sagt, last); return z.animate({ translate: ['0 0', '-60px -260px', '-420px -1200px'], rotate: ['0deg', '-6deg', '-16deg'] }, { duration: 620, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }).finished; }).then(function () { return wait(Math.max(1100, last.length * 34)); });
	}
	var TUN = {
		liste: function (s, url) { return say(sagt, s[0]).then(function () { return wait(120); }).then(function () { return stempeln(s[1]); }).then(function () { return rein(url); }); },
		/* phone up, beam over the ticket, a cross, a look over his glasses, phone down, stamp */
		ticket: function (s, url) {
			var B = K('strahl'), X = K('kreuz'), bon = [880, 800, 6, .92];
			var tat = Promise.all([gast('bon', [960, 1560, 14, .92], bon, 560, RAUS), kerl.zu({ re: [570, 640], rh: [636, 668], rr: 12, look: -.3, hy: 6 }, 320).then(function () { kerl.P.rf = 'handy'; kerl.P.rr = 62; return kerl.zu({ re: [574, 648], rh: [676, 640], rr: 8, look: .5, hy: 2 }, 360, RAUS); })])
				.then(function () { B.setAttribute('visibility', 'inherit'); return lauf(1100, WEICH, function (k) { var y = 622 + 160 * (k < .5 ? 2 * k : 2 - 2 * k); var a = (y - 622) * -.1; B.setAttribute('d', 'M676 474L' + [[830 + a, y - 6], [954 + a, y + 6], [951 + a, y + 40], [827 + a, y + 28]].map(function (p) { return p[0].toFixed(0) + ' ' + p[1].toFixed(0); }).join('L') + 'Z'); }); })
				.then(function () { B.setAttribute('visibility', 'hidden'); X.setAttribute('visibility', 'inherit'); return lauf(220, FEDER, function (k) { X.setAttribute('transform', 'translate(880 700) scale(' + (k * 2.1).toFixed(2) + ')'); }); });
			return Promise.all([say(sagt, s[0]), tat]).then(function () { return wait(160); })
				.then(function () { kamera(1.5, 58, 24); return kerl.zu({ br: 1, hy: 22, hr: -3, look: .15, b1: .15, b2: 1 }, 420); }).then(function () { return wait(1500); })
				.then(function () { kamera(1, 58, 24); return Promise.all([gast('bon', bon, [960, 1560, 14, .92], 420, REIN).then(function () { weg_('bon'); X.setAttribute('visibility', 'hidden'); }), kerl.zu({ br: 0, hy: 4, hr: 0, b1: 0, b2: 0, re: [570, 640], rh: [636, 672], rr: 50 }, 420)]); })
				.then(function () { kerl.P.rf = 'liegt'; kerl.P.rr = 12; return Promise.all([say(sagt, s[1]), kerl.zu({ re: [566, 612], rh: [700, 640], rr: 4, look: 0, hy: 0 }, 300)]); })
				.then(function () { return stempeln(s[2]); }).then(function () { return rein(url); });
		},
		laden: function (s) {
			var hoch = { le: [1046, 636], lh: [1066, 508], lr: -84, look: .7, hr: 3 }, raus = { le: [1046, 636], lh: [1118, 582], lr: -18, look: 1, hr: 5 };
			kerl.P.lf = 'offen'; kerl.P.lr = -10;
			return Promise.all([say(sagt, s[0]), kerl.zu(hoch, 380, RAUS).then(function () { return kerl.zu(raus, 230); }).then(function () { return kerl.zu(hoch, 260); }).then(function () { return kerl.zu(raus, 230); }).then(function () { return kerl.zu(hoch, 260); }).then(function () { return kerl.zu(raus, 260, RAUS); })]).then(function () { return wait(260); }).then(zumFuchs);
		},
		freund: function (s) {
			return Promise.all([say(sagt, s[0]), gast('faust', [840, 1500, 8, .82], [800, 930, 0, .82], 620, RAUS), kerl.zu({ re: [578, 640], rh: [690, 640], rr: 0, rs: 1.1, look: 0 }, 300).then(function () { kerl.P.rf = 'faust'; return kerl.zu({ re: [572, 630], rh: [716, 640], rs: 1.25, hy: -6 }, 320); })])
				.then(function () { return Promise.all([gast('faust', [800, 930, 0, .82], [800, 806, 0, .82], 130, REIN), kerl.zu({ re: [592, 656], rh: [798, 716], rs: 1.55, hy: 12 }, 130, REIN)]); })
				.then(function () { stoss(13); return Promise.all([knall(800, 786, 1.55, 420), wait(340)]); }).then(function () { return Promise.all([gast('faust', [800, 806, 0, .82], [802, 894, 2, .82], 260, RAUS), kerl.zu({ rh: [788, 690], hy: 2, mund: 'grins', b2: .9 }, 260, RAUS)]); })
				.then(function () { kamera(1.45, 58, 25); kerl.P.mund = 'grins'; return Promise.all([say(sagt, s[1]), gast('faust', [802, 894, 2, .82], [860, 1560, 10, .82], 520, REIN).then(function () { weg_('faust'); }), kerl.zu({ hr: 4, b2: 1, hx: 4 }, 500)]); }).then(function () { return wait(1000); });
		}
	};
	/* comic panel: slides in from the side with a white edge */
	function blatt(da) { var i = tafel.firstElementChild, o = { duration: 560, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' };
		function k(x) { return 'polygon(' + (112 + x) + '% 0, 200% 0, 200% 100%, ' + (100 + x) + '% 100%)'; } function p(d) { var l = [k(d), k(d - 126)]; return da ? l : l.reverse(); }
		tafel.animate({ clipPath: p(0) }, o); return i.animate({ clipPath: p(2.2) }, o).finished; }
	var HOLD = { re: [580, 720], rh: [622, 806], rr: -6, rs: 1.3, rf: 'haelt', le: [1020, 720], lh: [978, 806], lr: 186, ls: 1.3, lf: 'haelt' };
	function zumFuchs() {
		var T = sf.getAttribute('data-sagt').split('|'), hi = { re: [536, 660], rh: [548, 506] }; aydan.P = Object.assign({}, FUCHS); aydan.frei = false; aydan.zeig(); sagt.style.visibility = 'hidden'; dort = true; root.classList.add('beim-fuchs');
		return blatt(true).then(function () {
			rede.hidden = false; rede.querySelector('.nimm').style.visibility = 'hidden'; sf.style.visibility = 'visible'; aydan.P.rf = 'winkt';
			return Promise.all([say(sf, T[0]), aydan.zu(Object.assign({ rr: -96, hr: -4 }, hi), 380, RAUS).then(function () { return aydan.zu({ rr: -72 }, 190); }).then(function () { return aydan.zu({ rr: -116 }, 240); }).then(function () { return aydan.zu({ rr: -72 }, 240); }).then(function () { return aydan.zu({ rr: -96 }, 200); }).then(function () { return aydan.zu({ re: [560, 690], rh: [640, 790], rr: 40, hr: 0 }, 360); }).then(function () { aydan.P.rf = 'pfote'; })]);
		}).then(function () { return wait(700); }).then(function () { aydan.P.rf = 'haelt'; return Promise.all([say(sf, T[1]), aydan.zu({ re: [590, 700], rh: [742, 800], rr: -6, cb: [850, 760, 2, .9], lh: [962, 790], lr: 178 }, 380).then(function () { return aydan.zu(Object.assign({ cb: [800, 790, -2, 1.3], hy: -22 }, HOLD), 460, FEDER); })]); })
			.then(function () { aydan.P.hy = -22; aydan.frei = true; var n = rede.querySelector('.nimm'); n.style.visibility = ''; n.animate({ opacity: [0, 1] }, 260); n.querySelector('button').focus({ preventScroll: true }); });
	}
	function weg() { dort = false; kamera(1, 50, 24, fuchs); root.classList.remove('beim-fuchs'); rede.hidden = true; [tafel, tafel.firstElementChild].forEach(function (e) { e.getAnimations().forEach(function (a) { a.cancel(); }); }); reset(); }
	$('[data-zurueck]').addEventListener('click', function () { rede.hidden = true; blatt(false).then(weg); });
	$('[data-nimm]').addEventListener('click', function () { kamera(1.6, 50, 80, fuchs); root.classList.add('genommen'); setTimeout(function () { history.pushState(null, '', '#laden'); room('laden', true); weg(); }, 380); });

	function room(name, jump) {
		[].forEach.call(document.querySelectorAll('[data-raum]'), function (r) { r.classList.toggle('offen', r.getAttribute('data-raum') === name); }); root.classList.add('im-raum');
		var r = $('.raum.offen'); r.scrollIntoView({ behavior: jump || calm ? 'instant' : 'smooth' }); r.focus({ preventScroll: true });
	}
	box.addEventListener('click', function (e) {
		var a = e.target.closest('[data-antwort]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (box.classList.contains('gewaehlt')) return;
		var k = a.getAttribute('data-antwort'), s = a.getAttribute('data-sagt').split('|'); a.classList.add('du'); box.classList.add('gewaehlt');
		if (calm) { say(sagt, s.join(' ')).then(function () { if (k === 'liste' || k === 'ticket') location.href = a.href; else { history.pushState(null, '', a.getAttribute('href')); room(k); reset(); } }); return; }
		setTimeout(function () { box.classList.add('weg'); }, 700); kerl.frei = false;
		TUN[k](s, a.href).then(function () { if (k === 'freund') { history.pushState(null, '', '#backstage'); room(k); setTimeout(reset, 1200); } });
	});
	function reset() {
		box.classList.remove('gewaehlt', 'weg'); [].forEach.call(box.querySelectorAll('.du'), function (n) { n.classList.remove('du'); }); sagt.style.visibility = ''; sagt.textContent = FRAGE; sagt.removeAttribute('aria-label');
		kamera(1, 50, 24); nah.classList.remove('an'); for (var f in G) weg_(f); kerl.P = Object.assign({}, RUHE); kerl.frei = true; kerl.zeig();
	}
	function byHash(jump) { var n = { '#laden': 'laden', '#backstage': 'freund' }[location.hash]; if (n) room(n, jump); else { root.classList.remove('im-raum', 'genommen'); [].forEach.call(document.querySelectorAll('.raum'), function (r) { r.classList.remove('offen'); }); } }
	addEventListener('popstate', function () { byHash(true); }); addEventListener('hashchange', function () { byHash(true); });
	addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });   // back from the punk page: start again

	kerl.zeig(); aydan.zeig();
	if (location.hash) byHash(true);
	if (!calm) { if (location.hash === '#laden' || location.hash === '#backstage') root.classList.remove('vorher'); else hinein().then(frag); requestAnimationFrame(frame); } else root.classList.remove('vorher');

	/* poke him */
	var S = sagt.getAttribute('data-stups').split('|'), n = 0;
	welt.addEventListener('click', function (e) { var r = kerlSvg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; if (calm || root.classList.contains('geht') || box.classList.contains('gewaehlt') || x < .34 || x > .66) return; nod = performance.now() + 420; say(sagt, S[n++ % S.length]); });

	/* ---------- poster: shows what you type ---------- */
	var plakat = $('[data-plakat-bild]'), form = $('[data-form="freund"]'), std = {};
	if (plakat && form) { [].forEach.call(plakat.querySelectorAll('[data-p]'), function (e) { std[e.getAttribute('data-p')] = e.textContent; }); form.addEventListener('input', put); form.addEventListener('change', put); }
	function put() { [].forEach.call(form.querySelectorAll('[data-plakat]'), function (f) { var k = f.getAttribute('data-plakat'); plakat.querySelector('[data-p="' + k + '"]').textContent = f.value.trim() || std[k]; }); }
	/* for tests and pictures */
	window.TUER = { kerl: kerl, aydan: aydan, stand: stand, lampen: lampen };
})();
