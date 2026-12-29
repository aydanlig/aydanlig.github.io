/* loud.js – start page <-> punk page: the page you leave is rolled up like wrapping paper, the other one lies underneath. On the way back it rolls out again.
   Loaded in the <head> of both (no defer). Look of the roll: css/loud.css + css/punk.css. Browsers without page transitions get the same roll over a neon sheet; "reduce motion" gets a normal link. */
(function () {
	var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
	var MS = 1500, EASE = 'cubic-bezier(.5, .04, .3, 1)', TILT = 7;
	function loud(u) { return /^\/(en\/)?punk\/(index\.html)?$/.test(new URL(u, location.href).pathname); }
	/* one plan for the roll and the cut edge of the paper: x = middle of the roll, px */
	function plan(into) {
		var W = innerWidth, H = innerHeight, k = Math.tan(TILT * Math.PI / 180) * H / 2, r = 120, a = W + k + r, b = -k - r, xs = into ? [a, b] : [b, a], sc = into ? [.42, 1.05] : [1.05, .42];
		return {
			cut: xs.map(function (x) { return 'polygon(0 0, ' + (x + k) + 'px 0, ' + (x - k) + 'px 100%, 0 100%)'; }),
			roll: xs.map(function (x, i) { return 'translate(' + (x - 95) + 'px, -28vh) rotate(' + TILT + 'deg) scaleX(' + sc[i] + ')'; }),
			turn: into ? ['0 0, 0 0', '0 0, 1500px 0'] : ['0 0, 1500px 0', '0 0, 0 0'], o: { duration: MS, easing: EASE, fill: 'both' }
		};
	}
	function run(into, paper, pseudo, roll) {
		var p = plan(into), q = function (n) { var o = { duration: MS, easing: EASE, fill: 'both' }; if (n) o.pseudoElement = n; return o; };
		(paper || root).animate({ clipPath: p.cut }, q(pseudo));
		var R = roll || root, n = roll ? '' : '::view-transition-group(rolle)';
		R.animate({ transform: p.roll }, q(n)); return R.animate({ backgroundPosition: p.turn }, q(n));
	}
	function set(e, from, to, here) {
		if (!e.viewTransition) return;
		var t = !from || !to || loud(from) === loud(to) ? '' : loud(to) ? 'punk-in' : 'punk-out';
		if (!t || calm) { e.viewTransition.skipTransition(); return; }
		if (e.viewTransition.types) e.viewTransition.types.add(t);
		if (!here) return;
		if (t === 'punk-in') root.classList.add('pk-in');
		var s = document.createElement('i'); s.className = 'rolle'; root.appendChild(s);
		e.viewTransition.ready.then(function () { run(t === 'punk-in', null, t === 'punk-in' ? '::view-transition-old(root)' : '::view-transition-new(root)'); }).catch(function () { /* skipped */ });
		e.viewTransition.finished.then(function () { s.remove(); });
	}
	window.addEventListener('pageswap', function (e) { set(e, location.href, e.activation && e.activation.entry && e.activation.entry.url); });
	window.addEventListener('pagereveal', function (e) { var a = window.navigation && navigation.activation; set(e, a && a.from && a.from.url, location.href, true); });
	var modern = 'onpagereveal' in window;
	try { if (!modern && !calm && sessionStorage.getItem('punk')) { sessionStorage.removeItem('punk'); if (loud(location.href)) root.classList.add('pk-arrive'); } } catch (x) { /* private mode */ }
	window.addEventListener('pageshow', function () { [].forEach.call(document.querySelectorAll('.rolle-alt'), function (n) { n.remove(); }); });
	document.addEventListener('DOMContentLoaded', function () {
		// back links: really go back, so the start page is where you left it
		var home = document.querySelector('.back'), came = '';
		try { came = new URL(document.referrer).origin === location.origin ? new URL(document.referrer).pathname : ''; } catch (x) { /* opened directly */ }
		if (home && came === home.getAttribute('href') && history.length > 1) [].forEach.call(document.querySelectorAll('.back'), function (a) {
			a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); history.back(); });
		});
		var door = document.querySelector('.loud'); if (!door || modern || calm || !root.animate) return;
		door.addEventListener('click', function (e) {
			if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
			e.preventDefault(); try { sessionStorage.setItem('punk', '1'); } catch (x) { /* private mode */ }
			var d = document.createElement('div'); d.className = 'rolle-alt'; d.innerHTML = '<i></i><b class="rolle-bild"></b>'; document.body.appendChild(d);
			// the neon sheet is what appears right of the roll: same edge, other side
			var p = plan(true); d.firstChild.animate({ clipPath: p.cut.map(function (c) { return c.replace('polygon(0 0, ', 'polygon(100% 0, ').replace('0 100%)', '100% 100%)'); }) }, p.o);
			d.lastChild.animate({ backgroundPosition: p.turn }, p.o); d.lastChild.animate({ transform: p.roll }, p.o).onfinish = function () { location.href = door.href; };
		});
	});
})();
