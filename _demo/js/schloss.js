/* schloss.js – punk page: 1. the glitching bug in "About me": it runs around on the whole page, three clicks on it and everything breaks down into the game part
   2. the lock before the game part: two scrolls decrypt the password (data-pass), the punk wall breaks into dark pixels   3. clock in the computer bar */
(function () {
	var root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, EN = root.lang === 'en';
	function still() { return reduce || root.classList.contains('calm'); } function rnd(a, b) { return a + Math.random() * (b - a); } function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
	var NEON = ['#FF2D95', '#B8FF1F', '#FF6B1A'], DARK = '#080A14';

	/* ---------- 1. bug ---------- */
	var bug = document.querySelector('[data-kaefer]'), goal = document.getElementById('kram');
	if (bug && goal) (function () {
		// # = body, two peaks on the head = the ^^
		var MAP = ['..#......#..', '.###....###.', '.#.##..##.#.', '....####....', '#..######..#', '.##.####.##.', '...######...', '####.##.####', '...######...', '.##.####.##.', '#..######..#', '....#..#....'], hits = 0, x = 0, y = 0, trail = 0, busy = false;
		var px = ''; MAP.forEach(function (l, r) { l.split('').forEach(function (c, i) { if (c === '#') px += '<rect x="' + i + '" y="' + r + '" width="1.04" height="1.04"/>'; }); });
		var svg = '<svg viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">' + px + '</svg>'; bug.innerHTML = svg + svg + svg + '<u aria-hidden="true"><i></i><i></i><i></i></u>'; bug.hidden = false;
		var card = document.querySelector('.win--me'); if (card) card.classList.add('kaputt');
		function pos(nx, ny) { x = nx; y = ny; bug.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
		function ghost(gx, gy) { if (still()) return; var g = document.createElement('i'); g.className = 'haenger'; g.style.transform = 'translate(' + gx + 'px,' + gy + 'px)'; g.style.setProperty('--c', NEON[trail++ % 3]); document.body.appendChild(g); setTimeout(function () { g.remove(); }, 1900); }
		function run() {   // to any spot of the window, windows hang on the way
			var w = bug.offsetWidth, ox = x, oy = y, nx, ny, n = 0; do { nx = rnd(8, innerWidth - w - 8); ny = rnd(70, innerHeight - w - 20); } while (Math.hypot(nx - ox, ny - oy) < Math.min(innerWidth, innerHeight) * .45 && ++n < 12);
			pos(nx, ny); var N = hits ? 7 : 4; for (var i = 0; i < N; i++) (function (i) { setTimeout(function () { ghost(ox + (nx - ox) * i / N - 40, oy + (ny - oy) * i / N - 10); }, 60 * i); })(i);
		}
		function glitch() { if (still()) return; root.classList.remove('glitch'); void root.offsetWidth; root.classList.add('glitch'); setTimeout(function () { root.classList.remove('glitch'); }, 460); }
		var timer = 0; function roam() { clearTimeout(timer); timer = setTimeout(function () { if (!busy && hits > 0 && hits < 3 && !document.hidden && !still() && !document.querySelector('dialog[open]')) run(); roam(); }, hits === 2 ? 1300 : 2100); }
		bug.addEventListener('click', function () {
			if (busy) return; hits++; bug.querySelectorAll('u i')[hits - 1].classList.add('an'); bug.setAttribute('aria-label', (EN ? 'Catch the bug, hits: ' : 'Käfer fangen, Treffer: ') + hits + (EN ? ' of 3' : ' von 3'));
			if (hits === 1) { var b = bug.getBoundingClientRect(); bug.classList.add('frei'); bug.style.transition = 'none'; pos(b.left, b.top); document.body.appendChild(bug); void bug.offsetWidth; bug.style.transition = ''; bug.focus({ preventScroll: true }); if (card) card.classList.remove('kaputt'); }
			glitch(); if (hits < 3) { run(); roam(); return; }
			busy = true; crash();
		});
		function crash() {
			clearTimeout(timer); if (still()) { arrive(); return; }
			for (var i = 0; i < 16; i++) (function (i) { setTimeout(function () { ghost(x - 60 + i * 26, y - 40 + i * 20); }, i * 38); })(i);
			blocks(true, function () { arrive(); blocks(false); });
		}
		function arrive() { bug.remove(); goal.scrollIntoView({ behavior: 'auto', block: 'start' }); goal.focus({ preventScroll: true }); }
		function blocks(fill, done) {   // the window breaks into pixels, dark, and comes back
			var c = document.createElement('canvas'), W = c.width = Math.max(14, Math.round(innerWidth / 46)), H = c.height = Math.max(14, Math.round(innerHeight / 46)), g = c.getContext('2d'), order = [], t0 = 0; c.className = 'absturz'; document.body.appendChild(c);
			for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) order.push([i, j, clamp(Math.random() * .62 + (fill ? 1 - j / H : j / H) * .3)]);
			requestAnimationFrame(function step(t) {
				t0 = t0 || t; var p = (t - t0) / (fill ? 900 : 650); g.clearRect(0, 0, W, H);
				order.forEach(function (o) { var on = fill ? p > o[2] : p < o[2]; if (!on) return; g.fillStyle = fill && p < o[2] + .09 ? NEON[(o[0] + o[1]) % 3] : DARK; g.fillRect(o[0], o[1], 1, 1); });
				if (p < 1.1) requestAnimationFrame(step); else { if (done) done(); c.remove(); }
			});
		}
	})();

	/* ---------- 2. lock ---------- */
	var lock = document.querySelector('[data-schloss]');
	if (lock && !reduce) (function () {
		lock.classList.add('an'); var pass = lock.querySelector('[data-pass]'), word = pass.getAttribute('data-pass'), cells = [].slice.call(pass.children), pix = lock.querySelector('[data-pix]'), log = lock.querySelector('[data-log]'), say = log.getAttribute('data-log').split('|'), g = pix.getContext('2d'), CH = 'ABCDEFGHKLMNOPRSTUVXYZ0123456789#%&?!', near = false, W, H, th = [], was = [], next = 0;
		function size() { W = pix.width = Math.max(12, Math.round(lock.clientWidth / 54)); H = pix.height = Math.max(10, Math.round(innerHeight / 54)); th = []; was = []; for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) { th.push(clamp(Math.random() * .7 + (1 - j / H) * .28)); was.push(0); } }
		function frame(t) {
			if (!near) return; requestAnimationFrame(frame);
			var p = clamp(-lock.getBoundingClientRect().top / (innerHeight * 2)) * 2, n = Math.max(0, Math.min(cells.length, Math.floor((p - .1) / .118))), d = clamp((p - .55) / 1.2), roll = !still() && t > next; if (roll) next = t + 110;
			cells.forEach(function (c, i) { var zu = i < n, b = c.firstChild; c.classList.toggle('zu', zu); if (zu) { if (b.textContent !== word[i]) b.textContent = word[i]; } else if (roll || !b.textContent || b.textContent === word[i]) b.textContent = CH[Math.floor(Math.random() * CH.length)]; });
			lock.classList.toggle('offen', n === cells.length); var open = n === cells.length, s = open ? '^^ ' + say[1] : say[0] + ' ' + Math.round(n / cells.length * 100) + ' %'; if (log.textContent !== s) log.textContent = s;
			g.clearRect(0, 0, W, H);
			for (var i = 0; i < th.length; i++) { if (d <= th[i] * .98) { was[i] = 0; continue; } if (!was[i]) was[i] = t; var fresh = t - was[i] < 170 && !still(); g.fillStyle = fresh ? NEON[i % 3] : DARK; g.fillRect(i % W, Math.floor(i / W), 1, 1); }
			if (d >= 1) { g.fillStyle = DARK; g.fillRect(0, 0, W, H); }
		}
		new IntersectionObserver(function (e) { var w = near; near = e[e.length - 1].isIntersecting; if (near && !w) { size(); requestAnimationFrame(frame); } }, { rootMargin: '20% 0px' }).observe(lock); addEventListener('resize', function () { if (near) size(); });
	})();

	/* ---------- 3. clock ---------- */
	var uhr = document.querySelector('[data-uhr]'); if (uhr) { var tick = function () { uhr.textContent = new Date().toTimeString().slice(0, 5); }; tick(); setInterval(tick, 20000); }
})();
