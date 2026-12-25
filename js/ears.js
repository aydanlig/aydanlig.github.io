/* =========================================================
   ears.js – fox ears on every page (DE + EN)
   The ears are the ORIGINAL shape with the ORIGINAL moves (css/main.css: @keyframes ears-soft and ears-perk).
   Hover: quick ear twitch. Click/tap: ears squash, hop up stretched, tilt, land.
   The divider on top of each band (.section--alt, .section--dark, .site-footer) runs around them as an outline:
   1. the divider is one straight line, 2. the ears lie on top of it with the same outline and cover the piece of line
   between their edges, 3. everything of the ears below the divider is cut off. So the line follows every move.
   Colours: "fox ears, one line" block in css/main.css. Without JavaScript the simple CSS ears show instead.
   ========================================================= */
(function () {
	var NS = 'http://www.w3.org/2000/svg', TOP = 70, id = 0;   // TOP = room above the divider for the hop (px)
	/* 64 wide, divider at y = 22; the ears go on 30 px below it, so no gap opens when they hop */
	var LIGHT = 'M0 52 L2 30 L4 22 L12 3 Q14 0 16 3 L24 22 L27 30 L30 52 M34 52 L37 30 L40 22 L48 3 Q50 0 52 3 L60 22 L62 30 L64 52';
	var DARK = 'M-8 52 L0 30 L4 22 L12 3 Q14 0 16 3 L24 22 L28 30 L34 52 M30 52 L36 30 L40 22 L48 3 Q50 0 52 3 L60 22 L64 30 L72 52';
	var INNER = 'M9 22 L13.5 10 Q14 8.5 14.5 10 L19 22 Z M45 22 L49.5 10 Q50 8.5 50.5 10 L55 22 Z';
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
			el('path', { 'class': 'el-shape', d: dark ? DARK : LIGHT }, size);
			if (dark) el('path', { 'class': 'el-inner', d: INNER }, size);
			var hit = document.createElement('span');
			hit.className = 'ear-hit'; hit.setAttribute('aria-hidden', 'true');
			band.appendChild(svg); band.appendChild(hit);
			band.classList.add('has-ear-line');

			function place() {
				var W = band.clientWidth;
				var left = band.matches('.section--alt:nth-of-type(even)');   // every other light band: ears on the left, a bit smaller
				var k = left ? 52 / 64 : 1, x0 = Math.round(left ? W * .07 : W * .91 - 64);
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
			hit.addEventListener('click', function () {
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
