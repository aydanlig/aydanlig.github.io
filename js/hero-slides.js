/* hero-slides.js – homepage: the big main picture as a slider that moves by itself.
   Add a slide: copy a <div class="jd-slide" style="--c1:…"> in .jd-track (index.html + en/index.html).
   data-credit on a slide = the small line under/over the picture. Look: css/start.css, "photo + offer" (base: css/main.css, "HERO SLIDER"). */
(function () {
	var WAIT = 6000;   // time per picture (research for simple picture slides: 5-7 seconds)
	// moves by itself until someone uses an arrow or key, drags, swipes or scrolls it, then it stays where they are.
	// Waits while the mouse is on it, a finger is down or something in it has the keyboard focus. No pause button on purpose.
	document.querySelectorAll('.jd-slides').forEach(function (box) {
		var track = box.querySelector('.jd-track'), slides = Array.prototype.slice.call(track.children), n = slides.length;
		var credit = box.parentNode.querySelector('.art-credit');
		var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
		var at = 0, timer, settle, seen = true, hover = false, used = false, touch = null, drag = null;
		var dots = box.querySelector('.jd-dots');
		if (n < 2) return;
		// a copy of the first picture at the end, so it always moves on in the same direction
		var copy = slides[0].cloneNode(true);
		copy.setAttribute('aria-hidden', 'true'); copy.inert = true;
		copy.querySelectorAll('img').forEach(function (im) { im.removeAttribute('fetchpriority'); im.alt = ''; });
		track.appendChild(copy);
		box.tabIndex = 0; track.tabIndex = -1;   // Tab reaches the slider itself, arrow keys move it

		if (dots) dots.innerHTML = new Array(n + 1).join('<i></i>');
		function slideTo(i, smooth) { track.scrollTo({ left: i * track.clientWidth, behavior: smooth && !calm ? 'smooth' : 'instant' }); }
		function jump(i) { slideTo(i, false); }
		// the dots follow the picture while it moves: position 1.4 = 60 % dot 1, 40 % dot 2 (the copy at the end counts as the first picture)
		function paint() {
			if (!dots || !track.clientWidth) return;
			var p = track.scrollLeft / track.clientWidth;
			for (var k = 0; k < n; k++) {
				var a = Math.max(0, 1 - Math.min(Math.abs(p - k), Math.abs(p - k - n)));
				dots.children[k].style.opacity = .5 + a * .5;
				dots.children[k].style.transform = 'scale(' + (1 + a * .4) + ')';
			}
		}
		function mark(i) {
			at = i % n;
			var text = slides[at].getAttribute('data-credit');
			if (credit && text) credit.textContent = text;
			if (dots) for (var k = 0; k < n; k++) dots.children[k].className = k === at ? 'is-on' : '';
			paint();
		}
		function go(d) {
			var i = at + d;
			if (i < 0) { jump(n); i = n - 1; }
			mark(i);
			slideTo(i, true);
		}
		// the visitor took over: no more moving by itself
		function take(how) {
			if (!used && window.sfpTrack) window.sfpTrack('slider_use', { how: how });
			used = true; clearTimeout(timer);
		}
		function run(ms) {
			clearTimeout(timer);
			if (!calm && !used) timer = setTimeout(function () {
				if (seen && !hover && !touch && !drag && !document.hidden && !box.querySelector(':focus-visible')) go(1);
				run(WAIT);
			}, ms);
		}
		box.querySelector('.jd-prev').addEventListener('click', function () { take('arrow'); go(-1); });
		box.querySelector('.jd-next').addEventListener('click', function () { take('arrow'); go(1); });
		box.addEventListener('keydown', function (e) {
			var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
			if (!d || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
			e.preventDefault(); take('key'); go(d);
		});
		track.addEventListener('touchstart', function () { touch = { left: track.scrollLeft }; }, { passive: true });
		['touchend', 'touchcancel'].forEach(function (t) {
			track.addEventListener(t, function () {
				if (touch && Math.abs(track.scrollLeft - touch.left) > 10) take('swipe');
				touch = null; run(WAIT);
			}, { passive: true });
		});
		track.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) take('scroll'); }, { passive: true });
		box.addEventListener('pointerenter', function (e) { hover = e.pointerType === 'mouse'; });
		box.addEventListener('pointerleave', function () { hover = false; });

		// drag with the mouse (fingers scroll by themselves)
		track.addEventListener('dragstart', function (e) { e.preventDefault(); });
		track.addEventListener('pointerdown', function (e) {
			if (e.pointerType !== 'mouse' || e.button !== 0) return;
			drag = { x: e.clientX, id: e.pointerId, on: false };
		});
		track.addEventListener('pointermove', function (e) {
			if (!drag || e.pointerId !== drag.id) return;
			var dx = e.clientX - drag.x;
			if (!drag.on) {
				if (Math.abs(dx) < 6) return;
				drag.on = true; take('swipe');
				track.setPointerCapture(drag.id);
				track.classList.add('is-dragging');
				if (at === 0 && dx > 0) jump(n);   // back from the first picture: start at its copy
				drag.from = track.scrollLeft;
			}
			track.scrollLeft = drag.from - dx;
		});
		function drop(e) {
			if (!drag || e.pointerId !== drag.id) return;
			var d = drag, dx = e.clientX - d.x; drag = null;
			if (!d.on) return;
			var i = Math.round(d.from / track.clientWidth);
			if (e.type === 'pointerup' && Math.abs(dx) > Math.min(90, track.clientWidth / 6)) i += dx < 0 ? 1 : -1;
			i = Math.max(0, Math.min(n, i));
			mark(i); slideTo(i, true); settleSoon();
		}
		track.addEventListener('pointerup', drop);
		track.addEventListener('pointercancel', drop);

		// once it stands still: snapping back on (off while dragging), copy -> real first picture, dots
		function settleSoon() {
			clearTimeout(settle);
			settle = setTimeout(function () {
				if (drag) return;
				track.classList.remove('is-dragging');
				var i = Math.round(track.scrollLeft / track.clientWidth);
				if (i % n !== at) take('swipe');   // someone swiped
				if (i >= n) jump(0);
				mark(i);
			}, 140);
		}
		track.addEventListener('scroll', function () { paint(); settleSoon(); }, { passive: true });
		window.addEventListener('resize', function () { jump(at); });
		if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }, { threshold: .15 }).observe(box);
		mark(0);
		// load the next pictures early, but only those that this screen width shows (the others are display: none)
		function ready() { box.querySelectorAll('img[loading="lazy"]').forEach(function (im) { if (im.getClientRects().length) im.loading = 'eager'; }); run(WAIT); }
		if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready);
	});
})();
