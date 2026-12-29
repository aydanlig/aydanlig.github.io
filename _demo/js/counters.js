/* =========================================================
   counters.js – the two small counters on the scoreboard, built like a real mechanical counter: number wheels behind a window.
   data-count="portraits"  an estimate: 1,360 on 24 Nov 2026, plus 10 a week since then. That is one portrait in about 17 hours,
                           so the small orange wheels show how far the next one is: the last wheel clicks on every 6 seconds.
   data-count="events"     all past dates in js/termine.js, without the cancelled ones
   The "i" button next to a counter opens the explanation in the page (.lc-how). Look: css/board.css
   ========================================================= */
(function () {
	var BASE = 1360, SINCE = Date.UTC(2026, 10, 24), PER_WEEK = 10, SMALL = 4;   // SMALL: orange wheels = digits after the point
	var box = document.querySelector('.live-counters'); if (!box) return;
	var EN = (document.documentElement.lang || '').indexOf('en') === 0, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	var FINE = Math.pow(10, SMALL);

	function portraits() { return (BASE + (Date.now() - SINCE) * PER_WEEK / 6048e5) * FINE; }   // counted in the smallest wheel
	function events() {
		var n = new Date(), today = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
		return window.TERMINE ? window.TERMINE.filter(function (t) { return t.date < today && !t.cancelled && !t.pending; }).length : null;
	}

	function counter(el, small) {
		var value = 0, wheels = [], said = document.createElement('span'), model = document.createElement('span'), case_ = '', row = '';
		said.className = 'lc-said'; model.className = 'tk'; model.setAttribute('aria-hidden', 'true');
		for (var i = 9; i > 0; i--) case_ += '<i class="tk-l" style="--z:' + i + '"></i>';   // the depth of the case
		model.innerHTML = '<span class="tk-body">' + case_ + '<span class="tk-face"><span class="tk-win"></span></span></span>';
		var win = model.querySelector('.tk-win');
		el.textContent = ''; el.appendChild(said); el.appendChild(model);
		function build(n) {   // n = wheels in all
			for (var k = 0, h = ''; k < n; k++) h += (small && k === n - small ? '<span class="tk-dot"></span>' : '') + '<span class="tk-w' + (k >= n - small ? ' tk-w--s' : '') + '"><span>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9<br>0</span></span>';
			win.innerHTML = h; wheels = [].slice.call(win.querySelectorAll('.tk-w > span')).reverse();
		}
		function put(v) {   // like in a real counter a wheel only moves while the one to its right goes from 9 to 0
			value = v;
			for (var k = 0, below = 0, x = v; k < wheels.length; k++) {
				var turn = k ? Math.max(0, below - 9) : x - Math.floor(x);
				below = Math.floor(x) % 10 + turn; x = Math.floor(x) / 10;
				wheels[k].style.transform = 'translateY(' + (-below / 11 * 100).toFixed(3) + '%)';
			}
		}
		function size(v) { var n = Math.max(String(Math.floor(v)).length, small + (small ? 4 : 2)); if (n !== wheels.length) build(n); }
		function say(v) { said.textContent = Math.floor(v / Math.pow(10, small)).toLocaleString(EN ? 'en' : 'de'); }
		return {
			show: function (v) { size(v); put(v); say(v); },
			roll: function (v, from, ms) {   // rolls on to v
				size(v); say(v); if (calm) return put(v);
				var t0 = performance.now(), job = this.job = {}, me = this;
				requestAnimationFrame(function step(now) {
					if (me.job !== job) return;
					var p = Math.min(1, Math.max(0, now - t0) / ms);
					put(p === 1 ? v : from + (v - from) * (1 - Math.pow(1 - p, 3)));
					if (p < 1) requestAnimationFrame(step);
				});
			},
			value: function () { return value; }
		};
	}

	var P = box.querySelector('[data-count="portraits"]'), E = box.querySelector('[data-count="events"]'), seen = true;
	var a = P && counter(P, SMALL), b = E && counter(E, 0), n = events(); if (n === null && E) n = parseInt(E.textContent, 10) || 0;
	if (a) a.show(Math.floor(portraits())); if (b) b.show(n);

	function start() {
		if (a && !calm) a.roll(Math.floor(portraits()), portraits() - 12 * FINE, 3200);
		if (b && !calm) b.roll(n, 0, 1800);
		var next = Date.now() + 3400;
		setInterval(function () {
			var v = Math.floor(portraits());
			if (!a || !seen || document.hidden || Date.now() < next || v === a.value()) return;
			if (calm) { if (Date.now() - next > 6e4) { next = Date.now(); a.show(v); } return; }
			a.roll(v, Math.max(a.value(), v - 3), 260);   // one click
		}, 250);
	}
	if ('IntersectionObserver' in window) {
		var begun = false;
		new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen && !begun) { begun = true; start(); } }, { threshold: .3 }).observe(box);
	} else start();

	/* it is a thing, so it turns a little towards the mouse */
	if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) box.addEventListener('pointermove', function (e) {
		box.querySelectorAll('.tk').forEach(function (t) {
			var r = t.getBoundingClientRect();
			t.style.setProperty('--ry', Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / 160)).toFixed(3));
			t.style.setProperty('--rx', Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / 120)).toFixed(3));
		});
	});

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
