/* =========================================================
   ears.js – fox ears on every page (DE + EN)
   The divider on top of each band (.section--alt, .section--dark, .site-footer) is drawn as ONE line that runs
   up and around two fox ears. The ears are part of the line, so when they move, the line moves with them.
   Hover: quick ear twitch. Click/tap: the head ducks, peeks up out of the line, tilts and settles again.
   Colours: "fox ears, one line" block at the end of css/main.css. Without JavaScript the simple CSS ears show instead.
   ========================================================= */
(function () {
	var NS = 'http://www.w3.org/2000/svg', TOP = 70, BELOW = 4;   // room above the divider / overlap into the band (px)
	var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
	/* Moves as key frames: [time 0–1, lift (whole head, px), h (ear height ×), lean (tips sideways, px), w (ear width ×)] */
	var REST = [0, 0, 1, 0, 1];
	var MOVES = {
		soft: { ms: 900, keys: [REST, [.1, 0, 1.08, -5, 1], [.22, 0, 1, 4, 1], [.34, 0, 1.03, -2.5, 1], [.46, 0, 1, 0, 1], [1, 0, 1, 0, 1]] },
		hop: { ms: 950, keys: [REST, [.14, 0, .7, 0, 1.12], [.38, 11, 1.4, 0, .95], [.52, 11, 1.35, -6, .95], [.66, 9, 1.25, 6, .97], [.84, 0, .85, 0, 1.08], [1, 0, 1, 0, 1]] }
	};
	function at(keys, t) {
		for (var i = 1; i < keys.length - 1 && t > keys[i][0]; i++);
		var a = keys[i - 1], b = keys[i], p = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
		p = p * p * (3 - 2 * p);
		return a.map(function (v, k) { return v + (b[k] - v) * p; });
	}
	function r(n) { return Math.round(n * 100) / 100; }

	document.addEventListener('DOMContentLoaded', function () {
		document.querySelectorAll('.section--alt, .section--dark, .site-footer').forEach(function (band) {
			if (getComputedStyle(band).display === 'none') return;
			var svg = document.createElementNS(NS, 'svg'), fill = document.createElementNS(NS, 'path'), inner = document.createElementNS(NS, 'path'), line = document.createElementNS(NS, 'path');
			svg.setAttribute('class', 'ear-line'); svg.setAttribute('aria-hidden', 'true');
			fill.setAttribute('class', 'el-fill'); inner.setAttribute('class', 'el-inner'); line.setAttribute('class', 'el-line');
			svg.appendChild(fill); svg.appendChild(inner); svg.appendChild(line);
			var hit = document.createElement('span');
			hit.className = 'ear-hit'; hit.setAttribute('aria-hidden', 'true');
			band.appendChild(svg); band.appendChild(hit);
			band.classList.add('has-ear-line');

			var W = 0, x0 = 0, k = 1, frame = 0;   // band width, left edge of the ears, scale
			function draw(m) {
				var y = TOP + .5, by = y - m[1];   // divider line, base of the ears (lifted while the head peeks up)
				var soft = 20 * k;                 // over this distance the divider bends up to the head
				function ear(c, inn) {             // c = middle of the ear, 64-wide drawing
					var half = (inn ? 5 : 10) * k * m[4], h = (inn ? 12 : 20.5) * k * m[2], cx = x0 + c * k, tx = cx + m[3] * k * (inn ? .8 : 1), tip = (inn ? .6 : 2.2) * k;
					if (inn) return 'M' + r(cx - half) + ' ' + r(by + .5) + 'L' + r(tx - tip) + ' ' + r(by - h) + 'Q' + r(tx) + ' ' + r(by - h - 1.5 * k) + ' ' + r(tx + tip) + ' ' + r(by - h) + 'L' + r(cx + half) + ' ' + r(by + .5) + 'Z';
					var a = 2.5 * k, sx = (tx - tip - (cx - half)) / h, ex = (cx + half - (tx + tip)) / h;   // small round corner where line and ear meet
					return 'L' + r(cx - half - a) + ' ' + r(by) + 'Q' + r(cx - half) + ' ' + r(by) + ' ' + r(cx - half + sx * a) + ' ' + r(by - a) +
						'L' + r(tx - tip) + ' ' + r(by - h + 3 * k) + 'Q' + r(tx) + ' ' + r(by - h - 2 * k) + ' ' + r(tx + tip) + ' ' + r(by - h + 3 * k) +
						'L' + r(cx + half - ex * a) + ' ' + r(by - a) + 'Q' + r(cx + half) + ' ' + r(by) + ' ' + r(cx + half + a) + ' ' + r(by);
				}
				var l = x0, e = x0 + 64 * k;
				var d = 'M0 ' + y + 'L' + r(l - soft) + ' ' + y + 'C' + r(l - soft / 2) + ' ' + y + ' ' + r(l - soft / 2) + ' ' + r(by) + ' ' + r(l) + ' ' + r(by) +
					ear(14) + ear(50) +
					'L' + r(e) + ' ' + r(by) + 'C' + r(e + soft / 2) + ' ' + r(by) + ' ' + r(e + soft / 2) + ' ' + y + ' ' + r(e + soft) + ' ' + y + 'L' + W + ' ' + y;
				line.setAttribute('d', d);
				fill.setAttribute('d', d + 'V' + (TOP + BELOW) + 'H0Z');
				inner.setAttribute('d', ear(14, true) + ear(50, true));
			}
			function place() {
				W = band.clientWidth;
				var left = band.matches('.section--alt:nth-of-type(even)');   // every other light band: ears on the left, a bit smaller
				k = left ? 52 / 64 : 1;
				x0 = Math.round(left ? W * .07 : W * .91 - 64);
				svg.setAttribute('width', W); svg.setAttribute('height', TOP + BELOW);
				svg.style.top = -(TOP + band.clientTop) + 'px';
				hit.style.left = x0 + 'px'; hit.style.width = 64 * k + 'px'; hit.style.height = 22 * k + 'px';
				if (!frame) draw(REST);
			}
			function play(name, times) {
				if (calm) return;
				cancelAnimationFrame(frame);
				var mv = MOVES[name], start = null;
				frame = requestAnimationFrame(function step(now) {
					if (start === null) start = now;
					var t = (now - start) / mv.ms;
					if (t >= times) { frame = 0; draw(REST); return; }
					draw(at(mv.keys, t % 1));
					frame = requestAnimationFrame(step);
				});
			}
			hit.addEventListener('mouseenter', function () { play('soft', 2); });
			hit.addEventListener('click', function () { play('hop', 1); });
			place();
			if (window.ResizeObserver) new ResizeObserver(place).observe(band); else window.addEventListener('resize', place);
		});
	});
})();
