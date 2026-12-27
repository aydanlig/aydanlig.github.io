/* =========================================================
   ears.js – fox ears on every page (DE + EN)
   The ears are the ORIGINAL shape with the ORIGINAL moves (css/main.css: @keyframes ears-soft and ears-perk).
   Hover: quick ear twitch. Click/tap: ears squash, hop up stretched, tilt, land.
   Click and drag (or finger): the ear you grab stretches with you like rubber, the other one comes along a little,
   and both spring back when you let go. Stretchiness: PULL below.
   The divider on top of each band (.section--alt, .section--dark, .site-footer) runs around them as an outline:
   1. the divider is one straight line, 2. the ears lie on top of it with the same outline and cover the piece of line
   between their edges, 3. everything of the ears below the divider is cut off. So the line follows every move.
   Colours: "fox ears, one line" block in css/main.css. Without JavaScript the simple CSS ears show instead.
   ========================================================= */
(function () {
	var NS = 'http://www.w3.org/2000/svg', TOP = 130, id = 0;   // TOP = room above the divider for the hop and for pulled ears (px)
	var PULL = { up: 78, down: 15, side: 62, other: .32, stiff: 230, damp: 8.5 };   // how far an ear stretches (px), how much the other one follows, spring
	var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
	/* 64 wide, divider at y = 22; the ears go on 30 px below it, so no gap opens when they hop */
	/* each shape: left ear, right ear */
	var LIGHT = ['M0 52 L2 30 L4 22 L12 3 Q14 0 16 3 L24 22 L27 30 L30 52', 'M34 52 L37 30 L40 22 L48 3 Q50 0 52 3 L60 22 L62 30 L64 52'];
	var DARK = ['M-8 52 L0 30 L4 22 L12 3 Q14 0 16 3 L24 22 L28 30 L34 52', 'M30 52 L36 30 L40 22 L48 3 Q50 0 52 3 L60 22 L64 30 L72 52'];
	var INNER = ['M9 22 L13.5 10 Q14 8.5 14.5 10 L19 22 Z', 'M45 22 L49.5 10 Q50 8.5 50.5 10 L55 22 Z'];
	function el(name, attrs, parent) {
		var e = document.createElementNS(NS, name);
		for (var k in attrs) e.setAttribute(k, attrs[k]);
		if (parent) parent.appendChild(e);
		return e;
	}

	document.addEventListener('DOMContentLoaded', function () {
		document.querySelectorAll('.section--alt, .section--dark, .site-footer').forEach(function (band) {
			if (getComputedStyle(band).display === 'none') return;
			var dark = !band.classList.contains('section--alt'), clip = 'ear-clip-' + (++id);
			var svg = el('svg', { 'class': 'ear-line', 'aria-hidden': 'true', height: TOP + 1 });
			var rect = el('rect', { x: 0, y: 0, height: TOP + 1 }, el('clipPath', { id: clip }, svg));
			var line = el('path', { 'class': 'el-line' }, svg);
			var pos = el('g', {}, el('g', { 'clip-path': 'url(#' + clip + ')' }, svg));
			var move = el('g', { 'class': 'el-move' }, pos), size = el('g', {}, move);
			var ears = [0, 1].map(function (i) {
				var g = el('g', {}, size);
				el('path', { 'class': 'el-shape', d: (dark ? DARK : LIGHT)[i] }, g);
				if (dark) el('path', { 'class': 'el-inner', d: INNER[i] }, g);
				return { g: g, mid: i ? 50 : 14, x: 0, y: 0, vx: 0, vy: 0 };   // mid = middle of the ear on the divider; x, y = how far it is pulled
			});
			var hit = document.createElement('span');
			hit.className = 'ear-hit'; hit.setAttribute('aria-hidden', 'true');
			band.appendChild(svg); band.appendChild(hit);
			band.classList.add('has-ear-line');

			var scale = 1;
			function place() {
				var W = band.clientWidth;
				var left = band.matches('.section--alt:nth-of-type(even)');   // every other light band: ears on the left, a bit smaller
				var k = scale = left ? 52 / 64 : 1, x0 = Math.round(left ? W * .07 : W * .91 - 64);
				svg.setAttribute('width', W); rect.setAttribute('width', W);
				svg.style.top = -(TOP + band.clientTop) + 'px';
				line.setAttribute('d', 'M0 ' + (TOP + .5) + 'H' + W);
				pos.setAttribute('transform', 'translate(' + x0 + ' ' + (TOP + .5 - 22 * k) + ')');
				size.setAttribute('transform', 'scale(' + k + ')');
				move.style.transformOrigin = 32 * k + 'px ' + 22 * k + 'px';   // middle of the pair, on the divider
				hit.style.left = x0 + 'px'; hit.style.width = 64 * k + 'px'; hit.style.height = 22 * k + 'px';
			}
			hit.addEventListener('mouseenter', function () { band.classList.add('ears-wiggle'); });
			hit.addEventListener('mouseleave', function () { band.classList.remove('ears-wiggle'); });
			/* ---------- pull the ears ---------- */
			// the foot of the ear stays on the divider, only the tip moves (tip = 22 units above it)
			function draw() {
				ears.forEach(function (e) {
					var sy = Math.max(.25, 1 - e.y / 22), sx = Math.min(1.15, Math.max(.78, 1 / Math.sqrt(sy)));
					e.g.setAttribute('transform', e.x || e.y ? 'translate(' + e.mid + ' 22) matrix(' + sx + ' 0 ' + (-e.x / 22) + ' ' + sy + ' 0 0) translate(' + -e.mid + ' -22)' : '');
				});
			}
			function rubber(v, max) { return (v < 0 ? -1 : 1) * max * (1 - Math.exp(-Math.abs(v) / max)); }   // gets harder the further you pull
			var grab = null, frame = 0, dragged = false;
			function spring(last) {
				frame = requestAnimationFrame(function (now) {
					var dt = Math.min(.032, (now - last) / 1000 || .016), moving = false;
					ears.forEach(function (e) {
						for (var n = 0; n < 2; n++) {   // two small steps per picture, so it stays smooth
							e.vx += (-PULL.stiff * e.x - PULL.damp * e.vx) * dt / 2; e.vy += (-PULL.stiff * e.y - PULL.damp * e.vy) * dt / 2;
							e.x += e.vx * dt / 2; e.y += e.vy * dt / 2;
						}
						if (Math.abs(e.x) + Math.abs(e.y) > .15 || Math.abs(e.vx) + Math.abs(e.vy) > 3) moving = true; else e.x = e.y = e.vx = e.vy = 0;
					});
					draw();
					if (moving) spring(now);
				});
			}
			hit.addEventListener('pointerdown', function (ev) {
				if (ev.button) return;
				var r = hit.getBoundingClientRect();
				grab = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, ear: ev.clientX > r.left + r.width / 2 ? 1 : 0 };
				dragged = false;
				try { hit.setPointerCapture(ev.pointerId); } catch (e) { }
			});
			hit.addEventListener('pointermove', function (ev) {
				if (!grab || ev.pointerId !== grab.id) return;
				var dx = ev.clientX - grab.x, dy = ev.clientY - grab.y;
				if (!dragged && Math.abs(dx) + Math.abs(dy) < 5) return;   // a tap with a shaky finger stays a tap
				if (!dragged) { dragged = true; cancelAnimationFrame(frame); band.classList.remove('ears-wiggle', 'ears-wiggle-hard'); hit.classList.add('is-pulled'); }
				ears.forEach(function (e, i) {
					var f = (i === grab.ear ? 1 : PULL.other) / scale;
					e.x = rubber(dx, PULL.side) * f; e.y = rubber(dy, dy < 0 ? PULL.up : PULL.down) * f; e.vx = e.vy = 0;
				});
				draw();
			});
			function letGo(ev) {
				if (!grab || ev.pointerId !== grab.id) return;
				grab = null; hit.classList.remove('is-pulled');
				if (!dragged) return;
				if (calm) { ears.forEach(function (e) { e.x = e.y = 0; }); draw(); } else spring(performance.now());
			}
			hit.addEventListener('pointerup', letGo);
			hit.addEventListener('pointercancel', letGo);
			hit.addEventListener('dragstart', function (ev) { ev.preventDefault(); });
			hit.addEventListener('click', function () {
				if (dragged) { dragged = false; return; }   // that was a pull, not a tap
				band.classList.remove('ears-wiggle', 'ears-wiggle-hard');
				void band.offsetWidth;   // restart the animation on every click
				band.classList.add('ears-wiggle-hard');
			});
			band.addEventListener('animationend', function (ev) {
				if (ev.animationName === 'ears-perk') band.classList.remove('ears-wiggle-hard');
			});
			place();
			if (window.ResizeObserver) new ResizeObserver(place).observe(band); else window.addEventListener('resize', place);
		});
	});
})();
