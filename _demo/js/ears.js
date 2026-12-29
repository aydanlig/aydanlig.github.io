/* =========================================================
   ears.js – fox ears on every page (DE + EN)
   The ears are the ORIGINAL shape with the ORIGINAL moves (css/main.css: @keyframes ears-soft and ears-perk).
   Hover: quick ear twitch. Click/tap: ears squash, hop up stretched, tilt, land.
   Click and drag (or finger): the ear you grab stretches with you like rubber, the other one comes along a little,
   and both spring back when you let go. Stretchiness: PULL below.
   Drag to the left or right: the pair walks along the line after your finger and stays where you let go,
   as long as the page is open. Settings: SLIDE below.
   The divider on top of each band (.section--alt, .section--dark, .site-footer and everything else with the class
   has-ear-line) runs around them as an outline:
   1. the divider is one straight line, 2. the ears lie on top of it with the same outline and cover the piece of line
   between their edges, 3. everything of the ears below the divider is cut off. So the line follows every move.
   Colours: "fox ears, one line" block in css/main.css (--ear = colour of the area). One colour only, nothing inside the ears.
   Without JavaScript the simple CSS ears show instead.
   ========================================================= */
(function () {
	var NS = 'http://www.w3.org/2000/svg', TOP = 130, id = 0;   // TOP = room above the divider for the hop and for pulled ears (px)
	var PULL = { up: 78, down: 15, side: 62, other: .32, stiff: 230, damp: 8.5 };   // how far an ear stretches (px), how much the other one follows, spring
	var SLIDE = { stick: 14, follow: 13, edge: 10 };   // px sideways before the feet let go, how fast they come after you, distance to the end of the line (px)
	var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
	/* 64 wide, divider at y = 22; the ears go on 30 px below it, so no gap opens when they hop */
	/* each shape: left ear, right ear */
	var LIGHT = ['M0 52 L2 30 L4 22 L12 3 Q14 0 16 3 L24 22 L27 30 L30 52', 'M34 52 L37 30 L40 22 L48 3 Q50 0 52 3 L60 22 L62 30 L64 52'];
	var DARK = ['M-8 52 L0 30 L4 22 L12 3 Q14 0 16 3 L24 22 L28 30 L34 52', 'M30 52 L36 30 L40 22 L48 3 Q50 0 52 3 L60 22 L64 30 L72 52'];
	function el(name, attrs, parent) {
		var e = document.createElementNS(NS, name);
		for (var k in attrs) e.setAttribute(k, attrs[k]);
		if (parent) parent.appendChild(e);
		return e;
	}

	document.addEventListener('DOMContentLoaded', function () {
		document.querySelectorAll('.section--alt, .section--dark, .site-footer, .has-ear-line').forEach(function (band) {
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
				return { g: g, mid: i ? 50 : 14, x: 0, y: 0, vx: 0, vy: 0 };   // mid = middle of the ear on the divider; x, y = how far it is pulled
			});
			var hit = document.createElement('span');
			hit.className = 'ear-hit'; hit.setAttribute('aria-hidden', 'true');
			band.appendChild(svg); band.appendChild(hit);
			band.classList.add('has-ear-line');

			var scale = 1, x = 0, goal = 0, min = 0, max = 0, spot = null;   // x = where the pair stands, goal = where it is going, spot = where it was left (0 = far left, 1 = far right)
			function place() {
				var W = band.clientWidth;
				var left = band.matches('.section--alt:nth-of-type(even)');   // every other light band: ears on the left, a bit smaller
				var k = scale = left ? 52 / 64 : 1;
				min = SLIDE.edge; max = Math.max(min, W - 64 * k - SLIDE.edge);
				if (!grab) x = goal = spot === null ? Math.round(left ? W * .07 : W * .91 - 64) : min + spot * (max - min);
				svg.setAttribute('width', W); rect.setAttribute('width', W);
				svg.style.top = -(TOP + band.clientTop) + 'px';
				line.setAttribute('d', 'M0 ' + (TOP + .5) + 'H' + W);
				size.setAttribute('transform', 'scale(' + k + ')');
				move.style.transformOrigin = 32 * k + 'px ' + 22 * k + 'px';   // middle of the pair, on the divider
				hit.style.width = 64 * k + 'px'; hit.style.height = 22 * k + 'px';
				draw();
			}
			hit.addEventListener('mouseenter', function () { if (!grab) band.classList.add('ears-wiggle'); });
			hit.addEventListener('mouseleave', function () { band.classList.remove('ears-wiggle'); });
			/* ---------- pull and slide the ears ---------- */
			// the foot of the ear stays on the divider, only the tip moves (tip = 22 units above it)
			function draw() {
				pos.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + (TOP + .5 - 22 * scale) + ')');
				hit.style.left = x.toFixed(2) + 'px';
				ears.forEach(function (e) {
					var sy = Math.max(.25, 1 - e.y / 22), sx = Math.min(1.15, Math.max(.78, 1 / Math.sqrt(sy)));
					e.g.setAttribute('transform', e.x || e.y ? 'translate(' + e.mid + ' 22) matrix(' + sx + ' 0 ' + (-e.x / 22) + ' ' + sy + ' 0 0) translate(' + -e.mid + ' -22)' : '');
				});
			}
			function rubber(v, max) { return (v < 0 ? -1 : 1) * max * (1 - Math.exp(-Math.abs(v) / max)); }   // gets harder the further you pull
			var grab = null, frame = 0, dragged = false;
			// one picture after the other until everything is at rest: the feet walk to their goal, held ears point to the finger, free ears spring back
			function step(last) {
				frame = requestAnimationFrame(function (now) {
					var dt = Math.min(.032, (now - last) / 1000 || .016), busy = false;
					x += (goal - x) * (calm ? 1 : 1 - Math.exp(-SLIDE.follow * dt));
					if (Math.abs(goal - x) > .3) busy = true; else x = goal;
					ears.forEach(function (e, i) {
						if (grab) {
							var f = (i === grab.ear ? 1 : PULL.other) / scale;
							e.x = rubber(grab.from + grab.dx - x, PULL.side) * f; e.y = rubber(grab.dy, grab.dy < 0 ? PULL.up : PULL.down) * f; e.vx = e.vy = 0;
							return;
						}
						for (var n = 0; n < 2; n++) {   // two small steps per picture, so it stays smooth
							e.vx += (-PULL.stiff * e.x - PULL.damp * e.vx) * dt / 2; e.vy += (-PULL.stiff * e.y - PULL.damp * e.vy) * dt / 2;
							e.x += e.vx * dt / 2; e.y += e.vy * dt / 2;
						}
						if (!calm && (Math.abs(e.x) + Math.abs(e.y) > .15 || Math.abs(e.vx) + Math.abs(e.vy) > 3)) busy = true; else e.x = e.y = e.vx = e.vy = 0;
					});
					draw();
					if (busy) step(now); else frame = 0;
				});
			}
			function wake() { if (!frame) step(performance.now()); }
			hit.addEventListener('pointerdown', function (ev) {
				if (ev.button || grab) return;
				var r = hit.getBoundingClientRect();
				grab = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, dx: 0, dy: 0, from: goal, ear: ev.clientX > r.left + r.width / 2 ? 1 : 0, sliding: false };
				dragged = false;
				try { hit.setPointerCapture(ev.pointerId); } catch (e) { }
			});
			hit.addEventListener('pointermove', function (ev) {
				if (!grab || ev.pointerId !== grab.id) return;
				var dx = ev.clientX - grab.x, dy = ev.clientY - grab.y;
				if (!dragged && Math.abs(dx) + Math.abs(dy) < 5) return;   // a tap with a shaky finger stays a tap
				if (!dragged) { dragged = true; band.classList.remove('ears-wiggle', 'ears-wiggle-hard'); hit.classList.add('is-pulled'); }
				grab.dx = dx; grab.dy = dy;
				if (Math.abs(dx) > SLIDE.stick && Math.abs(dx) > Math.abs(dy)) grab.sliding = true;   // pulled up: they only stretch; pulled sideways: they come along
				if (grab.sliding) goal = Math.max(min, Math.min(max, grab.from + dx));
				wake();
			});
			function letGo(ev) {
				if (!grab || ev.pointerId !== grab.id) return;
				if (grab.sliding && max > min) spot = (goal - min) / (max - min);
				grab = null; hit.classList.remove('is-pulled');
				if (dragged) wake();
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
