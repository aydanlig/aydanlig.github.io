/* tuer.js – the door: the street at night, the door is open, you walk in by yourself up to the small desk of the bouncer. Four answers, four reactions:
   list = stamp on your arm → punk page.   ticket = a look over his glasses, then the stamp.   "I work here" = he waves you through to Aydan (as a fox), who hands you the clipboard with the invitation.
   "on stage tonight" = fist bump, then the bands' room. Also: the poster in the bands' room shows what you type.
   FOLGE = the picture sequences: number of pictures and where they sit in the scene (left, top, width, height of 1). "Reduce motion": no walking, one still picture. */
(function () {
	var FOLGE = {"schau": [8, 0.34189, 0.20667, 0.37629, 0.756], "stempel": [22, 0.32187, 0.20533, 0.45806, 0.79467], "blick": [10, 0.34189, 0.20533, 0.39799, 0.75733], "winken": [13, 0.34167, 0.20533, 0.65833, 0.75733], "faust": [16, 0.34189, 0.20533, 0.39799, 0.79467], "fuchs": [13, 0.26083, 0.13733, 0.4875, 0.86267]}, GANG = 30;
	var P = '/img/punk/tuer/', root = document.documentElement, $ = function (s) { return document.querySelector(s); }, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	var szene = $('[data-szene]'), welt = $('[data-welt]'), sagt = $('[data-sagt-er]'), box = $('[data-antworten]'), blende = $('[data-blende]'), fuchs = $('[data-fuchs]'), gang = $('[data-gang]'), rede = $('[data-fuchs-rede]'), sf = $('[data-sagt-fuchs]');
	var FRAGE = sagt.textContent; root.classList.add('spielt');
	function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
	function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }

	/* ---------- talking: letter by letter, resolves when done ---------- */
	var timer = 0, talking = null;
	function say(el, t) {
		clearInterval(timer); el.setAttribute('aria-label', t); if (calm) { el.textContent = t; return wait(1100); }
		return new Promise(function (r) {
			var i = 0; talking = el; el.innerHTML = '<span></span><span style="visibility:hidden"></span>'; var a = el.firstChild, b = el.lastChild; b.textContent = t;
			timer = setInterval(function () { i++; a.textContent = t.slice(0, i); b.textContent = t.slice(i); if (i >= t.length) { clearInterval(timer); talking = null; r(); } }, 27);
		});
	}

	/* ---------- pictures ---------- */
	var B = {};
	function nr(i) { return (i < 10 ? '0' : '') + i; }
	function load(name) { return B[name] = B[name] || Promise.all(Array.apply(null, Array(FOLGE[name][0])).map(function (_, i) { var im = new Image(); im.src = P + name + '-' + nr(i) + '.webp'; return (im.decode ? im.decode() : new Promise(function (r) { im.onload = r; })).then(function () { return im; }, function () { return im; }); })).then(function (l) { B[name].l = l; return l; }); }
	function malen(cv, name, i) { var L = B[name] && B[name].l, f = FOLGE[name]; if (!L || !L[i] || !L[i].naturalWidth) return; var c = cv.getContext('2d'), w = cv.width, h = cv.height; c.clearRect(0, 0, w, h); c.drawImage(L[i], f[1] * w, f[2] * h, f[3] * w, f[4] * h); }
	function mass(cv) { cv.width = 1600; cv.height = 1000; }
	function licht(box_, name) {   // empty room + three lights
		if (box_.firstChild) return Promise.resolve(); return Promise.all(['basis', 'p', 'l', 'b'].map(function (k) { var e = document.createElement('i'), im = new Image(); box_.appendChild(e); im.src = P + name + '-' + k + '.webp'; return (im.decode ? im.decode() : Promise.resolve()).catch(function () {}).then(function () { e.style.backgroundImage = 'url(' + im.src + ')'; }); }));
	}

	/* ---------- the loop: lights pulse, he looks at the mouse, blinks, nods, talks ---------- */
	var kc = $('[data-kerl]'), nah = $('[data-nah]'), fc = $('[data-fuchsbild]'), party = welt.querySelector('.party'), fparty = fuchs.querySelector('.party'), look = 2, want = 2, spielt = null, shown = '', nod = 0, dort = false, zoom = 1, zoomTo = 1, px = 51, py = 56;
	addEventListener('pointermove', function (e) { want = 2 + Math.max(-2, Math.min(2, (innerWidth / 2 - e.clientX) / Math.min(innerWidth * .22, 330))); }, { passive: true });
	function pulse(t, i) { var x = (t / [1850, 2450, 3300][i] + [0, .37, .7][i]) % 1; return .36 + .64 * Math.pow(Math.max(0, Math.cos(x * 6.283)), 1.4); }   // soft waves, far below three flashes a second
	function frame(t) {
		requestAnimationFrame(frame); if (document.hidden || scrollY > innerHeight || root.classList.contains('im-raum') && !dort) return;
		[party, fparty].forEach(function (p, j) { if (p.children.length < 4 || (j === 1) !== dort) return; for (var i = 0; i < 3; i++) p.children[i + 1].style.opacity = pulse(t, i).toFixed(3); });
		look += (want - look) * .12; zoom += (zoomTo - zoom) * .07; var sway = Math.sin(t / 2300) * .12;
		(dort ? fuchs : welt).style.transform = 'translate(' + (sway * 2) + 'px,' + Math.sin(t / 1700) * 1.6 + 'px) scale(' + (zoom * 1.012).toFixed(4) + ')'; (dort ? fuchs : welt).style.transformOrigin = px + '% ' + py + '%';
		if (spielt) return; var name, i;
		if (dort) { name = 'fuchs'; i = talking === sf ? [9, 10, 11, 10][(t / 130 | 0) % 4] : t % 4200 < 130 ? 12 : fuchs.gab ? 8 : 0; if (fuchs.gab && talking !== sf) i = 8; }
		else { name = 'schau'; i = talking === sagt ? [2, 6, 7, 6][(t / 130 | 0) % 4] : nod > t ? 5 : Math.round(look); }
		if (shown !== name + i) { shown = name + i; malen(dort ? fc : kc, name, i); }
	}
	/* plays [picture, milliseconds] one after the other */
	function spiel(cv, name, plan) { return load(name).then(function () { return new Promise(function (r) { spielt = name; var i = 0; (function step() { if (i >= plan.length) { spielt = null; shown = ''; r(); return; } malen(cv, name, plan[i][0]); if (plan[i][2]) plan[i][2](); setTimeout(step, plan[i++][1]); })(); }); }); }
	function von(a, b, ms) { var l = []; for (var i = a; a <= b ? i <= b : i >= b; i += a <= b ? 1 : -1) l.push([i, ms]); return l; }
	function stoss(n) { szene.animate({ transform: ['translateY(0)', 'translateY(' + n + 'px)', 'translateY(' + -n / 2 + 'px)', 'translateY(0)'] }, { duration: 210, easing: 'ease-out' }); }
	function kamera(z, x, y) { zoomTo = z; px = x; py = y; }

	/* ---------- walking in ---------- */
	function hinein() {
		var cv = gang.querySelector('canvas'), cx = cv.getContext('2d'), L = [], ok = 0; cv.width = 1300; cv.height = 813; root.classList.add('geht'); sagt.style.visibility = box.style.visibility = 'hidden';
		for (var i = 0; i < GANG; i++) (function (i) { var im = new Image(); im.onload = function () { L[i] = im; ok++; }; im.onerror = function () { ok++; }; im.src = P + 'g-' + nr(i) + '.webp'; })(i);
		var t0 = 0, asked = performance.now(), MS = 4600, first = Promise.all([licht(party, 'raum'), load('schau')]);
		function pic(i, z, al) { var im = L[i]; if (!im) return; var w = cv.width * z, h = cv.height * z; cx.globalAlpha = al; cx.drawImage(im, (cv.width - w) * .505, (cv.height - h) * .52, w, h); }
		return new Promise(function (r) {
			(function go(t) {
				if (!t0) { if ((ok < GANG && t - asked < 9000) || t - asked < 900) { requestAnimationFrame(go); return; } t0 = t; first.then(function () { root.classList.add('lebt'); }); }
				var k = clamp((t - t0) / MS), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, f = e * (GANG - 1), a = Math.floor(f), q = f - a, bob = Math.abs(Math.sin(e * 15)) * 5 * (1 - Math.abs(2 * k - 1) * .6) * (k < 1 ? 1 : 0);
				pic(a, 1 + q * .055, 1); if (q > .02) pic(Math.min(GANG - 1, a + 1), 1 - (1 - q) * .05, q); cx.globalAlpha = 1; gang.style.transform = 'translateY(' + bob + 'px) scale(1.012)';
				if (k < 1) requestAnimationFrame(go); else first.then(function () { root.classList.add('lebt'); malen(kc, 'schau', 2); gang.animate({ opacity: [1, 0] }, { duration: 420 }).onfinish = function () { root.classList.remove('geht'); r(); }; });
			})(performance.now());
			gang.addEventListener('click', function () { MS = 1400; });   // in a hurry
		});
	}
	function frag() {
		sagt.style.visibility = ''; say(sagt, FRAGE); box.style.visibility = ''; box.animate({ opacity: [0, 0, 1], translate: ['0 24px', '0 24px', '0 0'] }, { duration: 900, easing: 'ease-out' });
		nah.src = nah.getAttribute('data-nah'); load('stempel').then(function () { return load('blick'); }).then(function () { return load('winken'); }).then(function () { return load('faust'); });
	}

	/* ---------- the four reactions ---------- */
	function rein(url) { blende.animate({ opacity: [0, 1] }, { duration: 460, fill: 'forwards', easing: 'ease-in' }); kamera(2.6, 51, 40); return wait(440).then(function () { location.href = url; }); }
	function stempeln(last) {
		return spiel(kc, 'stempel', von(0, 9, 85).concat([[10, 85, function () { kamera(1.16, 47, 74); }], [11, 190, function () { stoss(9); }], [12, 130], [13, 130], [14, 520]], von(15, 20, 90), [[21, 60]])).then(function () {   // up close: the fox on your wrist
			spielt = 'halt'; malen(kc, 'stempel', 21); kamera(2.5, 47.5, 90); nah.style.opacity = 1; return Promise.all([say(sagt, last), wait(1700)]); }).then(function () { return wait(500); });
	}
	var TUN = {
		liste: function (s, url) { return say(sagt, s[0]).then(function () { return wait(200); }).then(function () { return stempeln(s[1]); }).then(function () { return rein(url); }); },
		ticket: function (s, url) {
			return Promise.all([say(sagt, s[0]), spiel(kc, 'blick', von(0, 8, 95).concat([[9, 1500, function () { kamera(1.62, 51.5, 36); }]]))]).then(function () { spielt = 'halt'; return wait(300); }).then(function () { return spiel(kc, 'blick', von(8, 0, 60)); }).then(function () { kamera(1, 51, 56); return say(sagt, s[1]); }).then(function () { return stempeln(s[2]); }).then(function () { return rein(url); });
		},
		laden: function (s) { var L = [licht(fparty, 'fraum'), load('fuchs')]; return Promise.all([say(sagt, s[0]), spiel(kc, 'winken', von(0, 12, 80).concat(von(11, 7, 80), von(8, 12, 80), von(11, 7, 80), von(8, 12, 80), [[12, 260]]))]).then(function () { spielt = 'halt'; return Promise.all(L); }).then(zumFuchs); },
		freund: function (s) { return Promise.all([say(sagt, s[0]), spiel(kc, 'faust', von(0, 6, 80).concat([[7, 90, function () { kamera(1.42, 52, 74); }], [8, 230, function () { stoss(12); }]], von(9, 13, 85), [[14, 160], [15, 700]]))]).then(function () { spielt = 'halt'; malen(kc, 'faust', 15); kamera(1.62, 51.5, 37); return say(sagt, s[1]); }).then(function () { return wait(1100); }).then(function () { spielt = null; }); }
	};
	/* the look swings to the side: there is Aydan with fox ears */
	function schwenk(weg, da, dir) { var o = { duration: 520, easing: 'cubic-bezier(.6,0,.2,1)' }; weg.animate({ translate: ['0 0', -62 * dir + '% 0'], filter: ['blur(0)', 'blur(16px)'] }, o); return da.animate({ translate: [62 * dir + '% 0', '0 0'], filter: ['blur(16px)', 'blur(0)'] }, o).finished; }
	function zumFuchs() {
		var T = sf.getAttribute('data-sagt').split('|'); fuchs.gab = false; sagt.style.visibility = 'hidden'; dort = true; spielt = null; shown = ''; kamera(1, 51, 50); zoom = 1; malen(fc, 'fuchs', 0); root.classList.add('beim-fuchs');
		return schwenk(welt, fuchs, 1).then(function () { rede.hidden = false; rede.querySelector('.nimm').style.visibility = 'hidden'; sf.style.visibility = 'visible'; return Promise.all([spiel(fc, 'fuchs', [[1, 130], [2, 150], [3, 150], [2, 150], [3, 150], [2, 150], [1, 130]]).then(function () { shown = ''; }), say(sf, T[0])]); })
			.then(function () { return wait(900); }).then(function () { return Promise.all([spiel(fc, 'fuchs', von(4, 8, 120)).then(function () { fuchs.gab = true; }), say(sf, T[1])]); })
			.then(function () { var n = rede.querySelector('.nimm'); n.style.visibility = ''; n.animate({ opacity: [0, 1] }, 260); kamera(1.04, 50, 62); n.querySelector('button').focus({ preventScroll: true }); });
	}
	function weg() { dort = false; spielt = null; shown = ''; zoom = 1; kamera(1, 51, 56); root.classList.remove('beim-fuchs'); rede.hidden = true; reset(); }
	$('[data-zurueck]').addEventListener('click', function () { schwenk(fuchs, welt, -1).then(weg); });
	$('[data-nimm]').addEventListener('click', function () { kamera(1.7, 50, 78); blende.animate({ opacity: [0, 0, .0] }, 400); root.classList.add('genommen'); setTimeout(function () { history.pushState(null, '', '#laden'); room('laden', true); weg(); }, 380); });

	function room(name, jump) {
		[].forEach.call(document.querySelectorAll('[data-raum]'), function (r) { r.classList.toggle('offen', r.getAttribute('data-raum') === name); }); root.classList.add('im-raum');
		var r = $('.raum.offen'); r.scrollIntoView({ behavior: jump || calm ? 'instant' : 'smooth' }); r.focus({ preventScroll: true });
	}
	box.addEventListener('click', function (e) {
		var a = e.target.closest('[data-antwort]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (box.classList.contains('gewaehlt')) return;
		var k = a.getAttribute('data-antwort'), s = a.getAttribute('data-sagt').split('|'); a.classList.add('du'); box.classList.add('gewaehlt');
		if (calm) { say(sagt, s.join(' ')).then(function () { if (k === 'liste' || k === 'ticket') location.href = a.href; else { history.pushState(null, '', a.getAttribute('href')); room(k); reset(); } }); return; }
		setTimeout(function () { box.classList.add('weg'); }, 700);
		TUN[k](s, a.href).then(function () { if (k === 'freund') { history.pushState(null, '', '#backstage'); room(k); setTimeout(reset, 1200); } });
	});
	/* pictures of an answer start loading as soon as you point at it */
	box.addEventListener('pointerover', function (e) { var a = e.target.closest('[data-antwort]'); if (a && !calm && root.classList.contains('lebt')) load({ liste: 'stempel', ticket: 'blick', laden: 'winken', freund: 'faust' }[a.getAttribute('data-antwort')]); });
	function reset() { box.classList.remove('gewaehlt', 'weg'); [].forEach.call(box.querySelectorAll('.du'), function (n) { n.classList.remove('du'); }); sagt.style.visibility = ''; sagt.textContent = FRAGE; kamera(1, 51, 56); }
	function byHash(jump) { var n = { '#laden': 'laden', '#backstage': 'freund' }[location.hash]; if (n) room(n, jump); else { root.classList.remove('im-raum', 'genommen'); [].forEach.call(document.querySelectorAll('.raum'), function (r) { r.classList.remove('offen'); }); } }
	addEventListener('popstate', function () { byHash(true); }); addEventListener('hashchange', function () { byHash(true); });
	addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });   // back from the punk page: start again

	mass(kc); mass(fc);
	if (location.hash) byHash(true);
	if (!calm) {
		requestAnimationFrame(frame);
		if (location.hash === '#laden' || location.hash === '#backstage') Promise.all([licht(party, 'raum'), load('schau')]).then(function () { root.classList.add('lebt'); }); else hinein().then(frag);
	}

	/* poke him */
	var S = sagt.getAttribute('data-stups').split('|'), n = 0;
	welt.addEventListener('click', function (e) { var r = welt.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; if (calm || box.classList.contains('gewaehlt') || x < .36 || x > .74) return; nod = performance.now() + 420; say(sagt, S[n++ % S.length]); });

	/* ---------- poster: shows what you type ---------- */
	var plakat = $('[data-plakat-bild]'), form = $('[data-form="freund"]'), std = {};
	if (plakat && form) { [].forEach.call(plakat.querySelectorAll('[data-p]'), function (e) { std[e.getAttribute('data-p')] = e.textContent; }); form.addEventListener('input', put); form.addEventListener('change', put); }
	function put() { [].forEach.call(form.querySelectorAll('[data-plakat]'), function (f) { var k = f.getAttribute('data-plakat'); plakat.querySelector('[data-p="' + k + '"]').textContent = f.value.trim() || std[k]; }); }
	/* for tests and films */
	window.TUER = { spiel: function (n, i) { return load(n).then(function () { spielt = 'halt'; malen(n === 'fuchs' ? fc : kc, n, i); }); }, frei: function () { spielt = null; } };
})();
