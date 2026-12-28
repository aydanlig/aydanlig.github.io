/* loud.js – the ways between start page, door and punk page. Loaded in the <head> of all of them (no defer).
   start page -> door: the picture in the rip grows until you stand in front of the bouncer (type "zur-tuer").   door -> punk page: soft fade ("rein").
   punk page or door -> start page: the start page rolls out like wrapping paper over the page you leave ("punk-out"). Look of the roll: css/loud.css + css/punk.css.
   Browsers without page transitions: normal links with a short fade; "reduce motion": normal links. */
(function () {
	var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
	var MS = 1500, EASE = 'cubic-bezier(.5, .04, .3, 1)', TILT = 7;
	function where(u) { var p = new URL(u, location.href).pathname; return /^\/(en\/)?punk\/(tuer|door)\//.test(p) ? 'tuer' : /^\/(en\/)?punk\//.test(p) ? 'punk' : /^\/(en\/)?(index\.html)?$/.test(p) ? 'start' : ''; }
	function kind(from, to) { var a = where(from), b = where(to); return b === 'start' && (a === 'punk' || a === 'tuer') ? 'punk-out' : a === 'start' && b === 'tuer' ? 'zur-tuer' : a === 'tuer' && b === 'punk' ? 'rein' : ''; }
	/* one plan for the roll and the cut edge of the paper: x = middle of the roll, px */
	function roll() {
		var W = innerWidth, H = innerHeight, k = Math.tan(TILT * Math.PI / 180) * H / 2, r = 120, xs = [-k - r, W + k + r], sc = [1.05, .42], o = function (n) { return { duration: MS, easing: EASE, fill: 'both', pseudoElement: n }; }, R = '::view-transition-group(rolle)';
		root.animate({ clipPath: xs.map(function (x) { return 'polygon(0 0, ' + (x + k) + 'px 0, ' + (x - k) + 'px 100%, 0 100%)'; }) }, o('::view-transition-new(root)'));
		root.animate({ transform: xs.map(function (x, i) { return 'translate(' + (x - 95) + 'px, -28vh) rotate(' + TILT + 'deg) scaleX(' + sc[i] + ')'; }) }, o(R)); root.animate({ backgroundPosition: ['0 0, 1500px 0', '0 0, 0 0'] }, o(R));
	}
	function set(e, from, to, here) {
		if (!e.viewTransition) return; var t = from && to && !calm ? kind(from, to) : '';
		if (!t) { e.viewTransition.skipTransition(); return; }
		if (e.viewTransition.types) e.viewTransition.types.add(t);
		if (t === 'zur-tuer' && !here) { var l = document.querySelector('.loud-in'); if (l) { l.style.viewTransitionName = 'tuer'; e.viewTransition.finished.then(function () { l.style.viewTransitionName = ''; }); } }
		if (t === 'punk-out' && !here && where(from) === 'tuer') { var z = document.querySelector('.szene'); if (z) z.style.viewTransitionName = 'none'; }
		if (!here || t !== 'punk-out') return;
		try { var y = sessionStorage.getItem('start-y'); if (y) scrollTo({ top: +y, behavior: 'instant' }); } catch (x) { /* private mode */ }
		var s = document.createElement('i'); s.className = 'rolle'; root.appendChild(s);
		e.viewTransition.ready.then(roll).catch(function () { /* skipped */ }); e.viewTransition.finished.then(function () { s.remove(); });
	}
	window.addEventListener('pageswap', function (e) { set(e, location.href, e.activation && e.activation.entry && e.activation.entry.url); });
	window.addEventListener('pagereveal', function (e) { var a = window.navigation && navigation.activation; set(e, a && a.from && a.from.url, location.href, true); });
	document.addEventListener('DOMContentLoaded', function () {
		// remember where the start page was, so it is there again when you come back
		var door = document.querySelector('.loud'); if (door) door.addEventListener('click', function () { try { sessionStorage.setItem('start-y', Math.round(scrollY)); } catch (x) { /* private mode */ } });
	});
})();
