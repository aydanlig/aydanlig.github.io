/* =========================================================
   counters.js – the two numbers on the scoreboard: plain text, nothing else.
   data-count="portraits"  an estimate: 1,360 on 24 Nov 2026, plus 10 a week since then
   data-count="events"     all past dates in js/termine.js, without the cancelled ones
   They count up once when they come into view (not with "reduce motion").
   The "i" button next to a number opens the explanation in the page (.lc-how). Look: css/board.css
   ========================================================= */
(function () {
	var BASE = 1360, SINCE = Date.UTC(2026, 10, 24), PER_WEEK = 10;
	var box = document.querySelector('.live-counters'); if (!box) return;
	var EN = (document.documentElement.lang || '').indexOf('en') === 0, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

	function portraits() { return Math.floor(BASE + (Date.now() - SINCE) * PER_WEEK / 6048e5); }
	function events() {
		var n = new Date(), today = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
		return window.TERMINE ? window.TERMINE.filter(function (t) { return t.date < today && !t.cancelled && !t.pending; }).length : null;
	}
	function text(v) { return v.toLocaleString(EN ? 'en' : 'de'); }

	var P = box.querySelector('[data-count="portraits"]'), E = box.querySelector('[data-count="events"]'), n = events();
	var list = [[P, portraits(), 40]]; if (n !== null) list.push([E, n, n]);
	list = list.filter(function (c) { return c[0]; });
	list.forEach(function (c) { c[0].textContent = text(c[1]); });

	/* counts up the last few, then stays */
	function count(el, to, from) {
		var t0 = performance.now(), wide = el.offsetWidth; el.style.minWidth = wide + 'px';   // the word next to it does not move
		requestAnimationFrame(function step(now) {
			var p = Math.min(1, Math.max(0, now - t0) / 1100);
			el.textContent = text(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
			if (p < 1) requestAnimationFrame(step); else el.style.minWidth = '';
		});
	}
	if (!calm && 'IntersectionObserver' in window) {
		var io = new IntersectionObserver(function (e) {
			if (!e[e.length - 1].isIntersecting) return;
			io.disconnect(); list.forEach(function (c) { count(c[0], c[1], c[1] - c[2]); });
		}, { threshold: .3 });
		io.observe(box);
	}

	/* "i": how the numbers are worked out */
	var how = box.querySelector('.lc-how'), info = box.querySelector('.lc-i');
	if (how && info) {
		var open = function (on) { how.hidden = !on; info.setAttribute('aria-expanded', on); };
		info.hidden = false;
		info.addEventListener('click', function () { open(how.hidden); });
		how.querySelector('button').addEventListener('click', function () { open(false); info.focus(); });
		document.addEventListener('click', function (e) { if (!how.hidden && !how.contains(e.target) && !info.contains(e.target)) open(false); });
		document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !how.hidden) { open(false); info.focus(); } });
	}
})();
