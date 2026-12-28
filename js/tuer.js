/* tuer.js – the door: you walk up to it, the bouncer talks, looks at the mouse and nods. Your answer opens the door (→ punk page) or one of the two rooms below (venues, bands).
   Also: the poster in the bands' room shows what you type. "Reduce motion": no walking, no rain, the text is there at once. */
(function () {
	var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	var szene = $('[data-szene]'), welt = $('[data-welt]'), kerl = $('[data-kerl]'), kopf = $('[data-kopf]'), sagt = $('[data-sagt-er]'), box = $('[data-antworten]'), blende = $('[data-blende]'), geht = $('[data-geht]'), auf = $('[data-auf]');
	var FRAGE = sagt.textContent; root.classList.add('spielt');

	/* ---------- talking ---------- */
	var timer = 0, talking = false;
	function say(t, then) {
		clearInterval(timer); sagt.setAttribute('aria-label', t); if (calm) { sagt.textContent = t; if (then) setTimeout(then, 900); return; }
		var i = 0; talking = true; sagt.innerHTML = '<span></span><span style="visibility:hidden"></span>'; var a = sagt.firstChild, b = sagt.lastChild; b.textContent = t;
		timer = setInterval(function () { i++; a.textContent = t.slice(0, i); b.textContent = t.slice(i); if (i >= t.length) { clearInterval(timer); talking = false; if (then) setTimeout(then, 650); } }, 27);
	}

	/* ---------- head: 5 directions x straight / nodding ---------- */
	var look = 0, want = 0, nod = 0;
	function head(dir, down) { kopf.style.backgroundPosition = dir * 25 + '% ' + (down ? 100 : 0) + '%'; }
	addEventListener('pointermove', function (e) { var r = kopf.getBoundingClientRect(), d = (e.clientX - r.left - r.width / 2) / Math.min(innerWidth * .4, 520); want = Math.max(-2, Math.min(2, d * 2)); }, { passive: true });

	/* ---------- camera: walk up, later through the door ---------- */
	var wide = function () { return innerWidth > innerHeight; }, near = function () { return wide() ? 1.12 : 1.02; };
	function cam(z, bob) { welt.style.transform = 'translateY(' + bob + 'px) scale(' + z + ')'; }
	var t0 = 0, WALK = 2600, gone = 0, zoom = 1, last = 0;
	if (calm) cam(near(), 0);
	var rain = $('[data-regen]'), rx = rain.getContext('2d'), R = [];
	for (var i = 0; i < 90; i++) R.push([Math.random(), Math.random(), .5 + Math.random() * .8]);
	function wet(dt) {
		var w = rain.width = Math.min(1100, welt.clientWidth), h = rain.height = Math.round(w / 1.6); rx.lineWidth = 1;
		R.forEach(function (r) { r[1] += dt * r[2] * 1.5; if (r[1] > 1) { r[1] = -.05; r[0] = Math.random(); } var x = r[0] * w, y = r[1] * h, c = Math.abs(r[0] - .5), lit = Math.max(.10, .5 - c * 2.4); rx.strokeStyle = 'rgba(' + (c < .2 ? '255,214,165' : r[0] > .5 ? '255,150,200' : '170,190,240') + ',' + lit * .62 + ')'; rx.beginPath(); rx.moveTo(x, y); rx.lineTo(x - 1.5, y + 15 * r[2]); rx.stroke(); });
	}
	function frame(t) {
		requestAnimationFrame(frame); if (document.hidden || scrollY > innerHeight) return; if (!t0) t0 = t; var dt = Math.min(.05, (t - last) / 1000); last = t;
		var k = Math.min(1, (t - t0) / WALK), e = 1 - Math.pow(1 - k, 2.6), z = .0 + 1 + (near() - 1) * e * 1.0; if (!wide()) z = .94 + (near() - .94) * e;
		var bob = Math.abs(Math.sin(e * 9)) * 7 * (1 - e) * (k < 1 ? 1 : 0);
		if (gone) { var g = Math.min(1, (t - gone) / 1500); z *= 1 + Math.pow(g, 2.4) * 3.4; bob = Math.abs(Math.sin(g * 9)) * 9 * (1 - g); }
		if (k < 1 || gone || zoom !== z) { cam(zoom = z, bob); }
		look += (want - look) * Math.min(1, dt * 7); nod = talking ? (t / 210 | 0) % 3 === 0 : nod > t; head(Math.round(look) + 2, nod === true);
		kopf.style.transform = 'rotate(' + (Math.sin(t / 1900) * .8 + (talking ? Math.sin(t / 90) * .6 : 0)) + 'deg)';
		wet(dt);
	}
	if (!calm) requestAnimationFrame(frame);

	/* ---------- the way in ---------- */
	function open(url) {
		if (calm) { location.href = url; return; }
		kerl.style.animation = 'none'; kerl.animate({ transform: ['translateX(-50%)', wide() ? 'translateX(' + 34 + '%)' : 'translateX(12%)'], filter: ['brightness(1)', 'brightness(.75)'] }, { duration: 620, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }); want = -2;
		var i = 0; setTimeout(function step() { if (i < 3) { geht.style.visibility = 'visible'; geht.style.backgroundPosition = i * 50 + '% 0'; i++; setTimeout(step, 90); } else { auf.style.opacity = 1; geht.style.visibility = 'hidden'; } }, 380);
		setTimeout(function () { gone = performance.now(); blende.animate({ opacity: [0, 0, 1] }, { duration: 1400, fill: 'forwards' }); }, 860);
		setTimeout(function () { location.href = url; }, 2150);
	}
	function room(name, jump) {
		[].forEach.call(document.querySelectorAll('[data-raum]'), function (r) { r.classList.toggle('offen', r.getAttribute('data-raum') === name); }); root.classList.add('im-raum');
		var r = $('.raum.offen'); r.scrollIntoView({ behavior: jump || calm ? 'auto' : 'smooth' }); r.focus({ preventScroll: true });
	}
	box.addEventListener('click', function (e) {
		var a = e.target.closest('[data-antwort]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (box.classList.contains('gewaehlt')) return;
		var k = a.getAttribute('data-antwort'); a.classList.add('du'); box.classList.add('gewaehlt'); nod = performance.now() + 500;
		say(a.getAttribute('data-sagt'), function () {
			if (k === 'liste' || k === 'ticket') { open(a.href); return; }
			history.pushState(null, '', a.getAttribute('href')); room(k); setTimeout(reset, 1200);
		});
	});
	function reset() { box.classList.remove('gewaehlt'); [].forEach.call(box.querySelectorAll('.du'), function (n) { n.classList.remove('du'); }); sagt.textContent = FRAGE; }
	function byHash(jump) { var n = { '#laden': 'laden', '#backstage': 'freund' }[location.hash]; if (n) room(n, jump); else { root.classList.remove('im-raum'); [].forEach.call(document.querySelectorAll('.raum'), function (r) { r.classList.remove('offen'); }); } }
	addEventListener('popstate', function () { byHash(true); }); addEventListener('hashchange', function () { byHash(true); });
	if (location.hash) byHash(true);
	addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });   // back from the punk page: door closed again
	if (!location.hash && !calm) { sagt.innerHTML = '&nbsp;'; sagt.style.visibility = box.style.visibility = 'hidden'; setTimeout(function () { sagt.style.visibility = ''; say(FRAGE, function () { box.style.visibility = ''; box.animate({ opacity: [0, 1], translate: ['0 24px', '0 0'] }, { duration: 320, easing: 'ease-out' }); }); }, 1500); }

	/* poke him */
	var S = sagt.getAttribute('data-stups').split('|'), n = 0;
	kerl.addEventListener('click', function () { if (box.classList.contains('gewaehlt')) return; nod = performance.now() + 400; if (!calm) kopf.animate({ translate: ['0 0', '0 2%', '0 0'] }, 260); say(S[n++ % S.length]); });

	/* ---------- poster: shows what you type ---------- */
	var P = $('[data-plakat-bild]'), form = $('[data-form="freund"]');
	if (P && form) { var std = {}; [].forEach.call(P.querySelectorAll('[data-p]'), function (e) { std[e.getAttribute('data-p')] = e.textContent; });
		form.addEventListener('input', put); form.addEventListener('change', put); }
	function put() { [].forEach.call(form.querySelectorAll('[data-plakat]'), function (f) { var k = f.getAttribute('data-plakat'); P.querySelector('[data-p="' + k + '"]').textContent = f.value.trim() || std[k]; }); }
})();
