/* kopf.js – punk page: the button "Kopfstand" turns the whole page upside down, a second click (or Escape) turns it back.
   Everything except the buttons lies in <div class="welt">. It turns around the middle of the window; css/punk.css (html.kopfueber) keeps that middle in place while you scroll, so scrolling feels normal.
   Older browsers without scroll timelines get the same by script. Loaded before the other scripts, they use OBEN, ORT and HIN. */
(function () {
	var root = document.documentElement, welt = document.querySelector('.welt'), btn = document.querySelector('[data-kopf]'), EN = root.lang === 'en', on = false, busy = false;
	var native = window.CSS && CSS.supports('animation-timeline: scroll()'), words = EN ? ['Upside down', 'Right way up'] : ['Kopfstand', 'Richtig rum'];
	window.WELT = welt || document.body;
	/* top edge of a part inside the window, as if the page stood upright */
	window.OBEN = function (el) { var b = el.getBoundingClientRect(); return on ? innerHeight - b.bottom : b.top; };
	/* place of a click on the page */
	window.ORT = function (e) { return on ? { x: root.clientWidth - e.clientX, y: scrollY + innerHeight - e.clientY } : { x: e.clientX + scrollX, y: e.clientY + scrollY }; };
	window.HIN = function (el, middle, how) { var h = el.getBoundingClientRect().height, y = OBEN(el) + scrollY; scrollTo({ top: middle ? y - (innerHeight - h) / 2 : y, behavior: how || 'auto' }); };
	if (!welt || !btn) return;
	function still() { return root.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches; }
	function middle() { root.style.setProperty('--fh', innerHeight + 'px'); if (on && !native) welt.style.transform = 'translateY(' + (2 * scrollY + innerHeight) + 'px) rotate(180deg)'; }
	function set(v) { on = v; var y = scrollY; root.classList.toggle('kopfueber', v); if (!v) welt.style.transform = ''; middle(); if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: 'instant' }); btn.setAttribute('aria-pressed', v); btn.textContent = words[+v]; }
	function flip() {
		if (busy) return; var to = !on; if (still() || !welt.animate) { set(to); return; }
		busy = true; var c = scrollY + innerHeight / 2, t = function (a) { return 'translateY(' + c + 'px) rotate(' + a + 'deg) translateY(' + -c + 'px)'; }; if (on) set(false); welt.style.transformOrigin = '50% 0'; root.classList.add('dreht-sich');
		var a = welt.animate({ transform: to ? [t(0), t(-9), t(186), t(180)] : [t(180), t(171), t(366), t(360)], offset: [0, .16, .82, 1] }, { duration: 950, easing: 'ease-in-out' });
		a.onfinish = a.oncancel = function () { welt.style.transformOrigin = ''; root.classList.remove('dreht-sich'); if (to) set(true); busy = false; };
	}
	btn.addEventListener('click', flip);
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && on && !document.querySelector('dialog[open]')) flip(); });
	addEventListener('scroll', function () { if (on && !native) middle(); }, { passive: true }); addEventListener('resize', middle);
	/* links to a part of this page while it stands on its head */
	document.addEventListener('click', function (e) { var a = on && e.target.closest('a[href^="#"]'), to = a && document.getElementById(a.getAttribute('href').slice(1)); if (!to) return; e.preventDefault(); HIN(to, false, still() ? 'auto' : 'smooth'); history.replaceState(null, '', a.getAttribute('href')); });
	middle();
})();
