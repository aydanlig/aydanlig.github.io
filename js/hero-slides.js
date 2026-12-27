/* hero-slides.js – homepage: the big main picture as a slider that moves by itself.
   Add a picture: copy a <div class="jd-slide jd-slide--photo" data-credit="…"> in .jd-track (index.html + en/index.html).
   data-credit = the small line under/over the picture. Look: css/main.css, "HERO SLIDER". */
(function () {
	var WAIT = 6000;   // time per picture (research for simple picture slides: 5-7 seconds)
	// moves by itself until someone uses an arrow or swipes, then it stays where they are; waits while the mouse is on it
	document.querySelectorAll('.jd-slides').forEach(function (box) {
		var track = box.querySelector('.jd-track'), slides = Array.prototype.slice.call(track.children), n = slides.length;
		var credit = box.parentNode.querySelector('.art-credit');
		var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
		var at = 0, timer, settle, seen = true, hover = false, used = false;
		var dots = box.querySelector('.jd-dots');
		if (n < 2) return;
		// a copy of the first picture at the end, so it always moves on in the same direction
		var copy = slides[0].cloneNode(true);
		copy.setAttribute('aria-hidden', 'true'); copy.inert = true;
		copy.querySelectorAll('img').forEach(function (im) { im.removeAttribute('fetchpriority'); im.alt = ''; });
		track.appendChild(copy);

		if (dots) dots.innerHTML = new Array(n + 1).join('<i></i>');
		function jump(i) { track.scrollTo({ left: i * track.clientWidth, behavior: 'instant' }); }
		function mark(i) {
			at = i % n;
			var text = slides[at].getAttribute('data-credit');
			if (credit && text) credit.textContent = text;
			if (dots) for (var k = 0; k < n; k++) dots.children[k].className = k === at ? 'is-on' : '';
		}
		function go(d) {
			var i = at + d;
			if (i < 0) { jump(n); i = n - 1; }
			mark(i);
			track.scrollTo({ left: i * track.clientWidth, behavior: calm ? 'instant' : 'smooth' });
		}
		function tell(how) { if (!used && window.sfpTrack) window.sfpTrack('slider_use', { how: how }); }
		function run(ms) {
			clearTimeout(timer);
			if (!calm && !used) timer = setTimeout(function () {
				if (seen && !hover && !document.hidden && !box.querySelector('button:focus-visible')) go(1);
				run(WAIT);
			}, ms);
		}
		box.querySelector('.jd-prev').addEventListener('click', function () { tell('arrow'); used = true; clearTimeout(timer); go(-1); });
		box.querySelector('.jd-next').addEventListener('click', function () { tell('arrow'); used = true; clearTimeout(timer); go(1); });
		track.addEventListener('touchstart', function () { run(WAIT); }, { passive: true });
		box.addEventListener('pointerenter', function (e) { hover = e.pointerType === 'mouse'; });
		box.addEventListener('pointerleave', function () { hover = false; });
		track.addEventListener('scroll', function () {
			clearTimeout(settle);
			settle = setTimeout(function () {
				var i = Math.round(track.scrollLeft / track.clientWidth);
				if (i % n !== at) { tell('swipe'); used = true; clearTimeout(timer); }   // someone swiped
				if (i >= n) jump(0);
				mark(i);
			}, 140);
		}, { passive: true });
		window.addEventListener('resize', function () { jump(at); });
		if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }, { threshold: .15 }).observe(box);
		mark(0);
		function ready() { box.querySelectorAll('img[loading="lazy"]').forEach(function (im) { im.loading = 'eager'; }); run(WAIT); }
		if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready);
	});
})();
