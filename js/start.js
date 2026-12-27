/* =========================================================
   start.js – the next events and the client logos on the start page and on /mehr/ (DE + EN)

   1. [data-ev-cols]  the next events in the scoreboard, from js/termine.js: concerts and markets, two lists that roll upwards slowly.
      A click opens the calendar with all dates.
   2. [data-logos]    the client logos, gliding slowly. Every logo is a link. Add a client: copy one <li> in the list.
   The logos are a real scroll row without an end: swipe, trackpad, arrow keys, or drag with the mouse (a drag never opens a link).
   The movement waits while the mouse, a finger or the keyboard is on the row, and ends for good once somebody moves the row.
   It is off for visitors who turned on "reduce motion".
   ========================================================= */
(function () {
	var EN = (document.documentElement.lang || '').indexOf('en') === 0;
	var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
	var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

	/* ---------- the scroll row ----------
	   box > .row-track > .row-set. The set is copied to the left and to the right; as soon as the row rests, it goes back by whole sets
	   to the first one, which looks the same. So there is always more to scroll on both sides.
	   opt.speed: glides, pixels per second. opt.every: moves on by one column (--col) every … ms. opt.fit: number of columns for a width. */
	function row(box, opt) {
		var track = box.firstElementChild, set = track.firstElementChild, count = set.children.length;
		var P = 0, home = 0, col = 0, loop = false;            // width of one set, start position, width of one column
		var hold = {}, stopped = calm, seen = true, pos = 0;   // hold: who is on the row right now
		var glide = 0, throwing = 0, idle = 0, down = null, moved = false, touch = null;
		box.classList.add('is-row');

		function held() { return hold.mouse || hold.focus || hold.touch || document.hidden; }
		function put(x) { box.scrollLeft = x; }
		function wrap(x) { while (loop && x < home) x += P; while (loop && x >= home + P) x -= P; return x; }
		function stop() { stopped = true; cancelAnimationFrame(glide); glide = 0; track.style.transform = ''; }

		/* copies to the left and right, first position */
		function build() {
			var W = box.clientWidth, was = P ? (wrap(box.scrollLeft) - home) / P : 0;
			if (!W) return;
			if (opt.fit) {
				var n = Math.min(count, opt.fit(W));
				col = W / n; box.style.setProperty('--col', col + 'px'); loop = count > n;
			} else loop = true;
			[].slice.call(track.children).forEach(function (c) { if (c !== set) c.remove(); });
			set.style.width = '';
			P = opt.fit ? col * count : Math.ceil(set.getBoundingClientRect().width);
			if (!P) return;
			if (!opt.fit) set.style.width = P + 'px';
			var spare = Math.max(W, 2400), left = loop ? Math.ceil(spare / P) : 0, right = loop ? Math.ceil((spare + W) / P) : 0;
			function copy() {
				var c = set.cloneNode(true); c.setAttribute('aria-hidden', 'true');
				c.querySelectorAll('a').forEach(function (a) { a.tabIndex = -1; });
				return c;
			}
			for (var i = 0; i < left; i++) track.insertBefore(copy(), set);
			for (i = 0; i < right; i++) track.appendChild(copy());
			home = loop ? left * P - (opt.fit ? 0 : parseFloat(getComputedStyle(box).scrollPaddingLeft) || 0) : 0;
			pos = home + (opt.fit ? Math.round(was * count) * col : was * P);
			put(pos); run();
		}
		/* the row rests: back to the first set (not while the keyboard is on one of its links, unless the end is near) */
		function settle() {
			if (!loop || down || hold.touch || throwing) return;
			var x = box.scrollLeft, end = x < 2 || x > box.scrollWidth - box.clientWidth - 2;
			if (!end && box.querySelector(':focus-visible')) return;
			var to = wrap(x); if (Math.abs(to - x) > 1) put(pos = to);
		}
		box.addEventListener('scroll', function () { clearTimeout(idle); idle = setTimeout(settle, 180); }, { passive: true });

		/* ---------- moves by itself ---------- */
		function run() {
			if (stopped || !loop || !opt.speed || glide) return;
			var last = 0;
			pos = box.scrollLeft;
			glide = requestAnimationFrame(function tick(now) {
				glide = 0;
				if (stopped || !seen) return;
				var dt = last ? Math.min(50, now - last) : 0; last = now;
				if (held()) pos = box.scrollLeft;
				else if (Math.abs(box.scrollLeft - Math.floor(pos)) > 2) return stop();   // somebody else moved the row
				else {
					pos = wrap(pos + opt.speed * dt / 1000);
					put(Math.floor(pos)); track.style.transform = 'translateX(' + (Math.floor(pos) - pos) + 'px)';   // whole pixels scroll, the rest shifts: no jitter
				}
				glide = requestAnimationFrame(tick);
			});
		}
		if (opt.every && !calm) setInterval(function () { if (!stopped && loop && seen && !held()) by(1); }, opt.every);
		if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) run(); }).observe(box);
		box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold.mouse = true; });
		box.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hold.mouse = false; });
		box.addEventListener('focusin', function (e) { hold.focus = e.target.matches(':focus-visible'); });
		box.addEventListener('focusout', function () { hold.focus = false; });

		/* one step to the left (-1) or right (1): one date, or a good piece of the logos */
		function by(dir) {
			var x = box.scrollLeft, to = opt.fit ? (Math.round(x / col) + dir) * col : x + dir * 240;
			box.scrollTo({ left: to, behavior: calm ? 'auto' : 'smooth' });
		}

		/* ---------- the visitor moves the row ---------- */
		box.addEventListener('wheel', function (e) { if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) stop(); }, { passive: true });
		box.addEventListener('keydown', function (e) {
			var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
			if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
			e.preventDefault(); stop(); by(dir);
		});
		box.addEventListener('touchstart', function (e) { hold.touch = true; touch = e.touches[0]; }, { passive: true });
		box.addEventListener('touchmove', function (e) {
			var t = e.touches[0], dx = Math.abs(t.clientX - touch.clientX);
			if (dx > 8 && dx > Math.abs(t.clientY - touch.clientY)) stop();
		}, { passive: true });
		['touchend', 'touchcancel'].forEach(function (n) { box.addEventListener(n, function (e) { if (!e.touches.length) { hold.touch = false; clearTimeout(idle); idle = setTimeout(settle, 180); } }); });

		/* mouse: drag, let go, the row rolls on a little */
		function snap(on) { if (opt.fit) box.classList.toggle('is-snap', on); }
		snap(true);
		box.addEventListener('dragstart', function (e) { e.preventDefault(); });
		box.addEventListener('pointerdown', function (e) {
			moved = false;
			if (e.pointerType !== 'mouse' || e.button || !(loop || box.scrollWidth > box.clientWidth + 1)) return;
			cancelAnimationFrame(throwing); throwing = 0;
			down = { x: e.clientX, left: box.scrollLeft, v: 0, at: e.timeStamp, last: e.clientX };
		});
		box.addEventListener('pointermove', function (e) {
			if (!down) return;
			if (!(e.buttons & 1)) return letGo(e);
			var dx = e.clientX - down.x;
			if (!moved) {
				if (Math.abs(dx) < 6) return;   // a click with a shaky hand stays a click
				moved = true; stop(); snap(false); box.classList.add('is-dragging');
				try { box.setPointerCapture(e.pointerId); } catch (er) { }
			}
			var dt = Math.max(1, e.timeStamp - down.at);
			down.v = down.v * .6 + (down.last - e.clientX) / dt * .4; down.at = e.timeStamp; down.last = e.clientX;
			var x = down.left - dx, y = wrap(x);
			down.left += y - x; put(y);
		});
		function letGo(e) {
			if (!down) return;
			var v = e.timeStamp - down.at > 80 ? 0 : down.v; down = null;   // pixels per ms
			if (!moved) return;
			box.classList.remove('is-dragging');
			setTimeout(function () { moved = false; }, 60);   // after the click that belongs to this drag
			var x = box.scrollLeft, last = 0, to = opt.fit ? Math.round((x + v * 260) / col) * col : null;
			if (!loop && to !== null) to = Math.max(0, Math.min(to, box.scrollWidth - box.clientWidth));
			if (calm) v = 0;
			(function roll(now) {
				var dt = last ? Math.min(50, now - last) : 16, done; last = now;
				if (to !== null) { x += (to - x) * (1 - Math.exp(-dt / 90)); done = calm || Math.abs(to - x) < .6; if (done) x = to; }   // dates: stop at a whole date
				else { x += v * dt; v *= Math.exp(-dt / 260); done = Math.abs(v) < .02; }
				var y = wrap(x); if (to !== null) to += y - x; x = y; put(x);
				if (!done) { throwing = requestAnimationFrame(roll); return; }
				throwing = 0; snap(true); settle();
			})(performance.now());
		}
		box.addEventListener('pointerup', letGo);
		box.addEventListener('pointercancel', letGo);
		box.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

		build();
		var W = box.clientWidth, S = P;
		function check() { if (box.clientWidth !== W || !opt.fit && Math.abs(contentWidth() - S) > 1) { build(); W = box.clientWidth; S = P; } }
		function contentWidth() { var w = set.style.width; set.style.width = ''; var r = Math.ceil(set.getBoundingClientRect().width); set.style.width = w; return r; }
		window.addEventListener('resize', check);
		window.addEventListener('load', check);
	}

	/* ---------- 1. the next dates ---------- */
	var SHOWN = 14;   // how many dates per list
	var DAYS = EN ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
	var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	function name(t) {
		var own = EN && t.short_en || t.short; if (own) return own;
		return ((EN && t.title_en) || t.title).replace(/\s*\([^)]*\)/g, '').split(' – ')[0]
			.replace(/^Live[- ]portr(?:ä|ai)ts?\s+(?:beim|auf dem|auf der|im|in der|bei|zum|at the|at)\s+/i, '')
			.replace(/\s+live gezeichnet$/i, '').replace(/^Drawing\s+(.+)\s+live$/i, '$1');
	}
	/* every list is copied once and rolls upwards; as soon as somebody scrolls or tabs into it, it is a plain list that ends where it ends */
	function roll(box) {
		var set = box.firstElementChild, copy = null, pos = 0, last = 0, hold = {}, seen = true, done = calm || set.offsetHeight <= box.clientHeight;
		if (done) return;
		copy = set.cloneNode(true); copy.setAttribute('aria-hidden', 'true'); copy.querySelectorAll('a').forEach(function (a) { a.tabIndex = -1; }); box.appendChild(copy);
		function end() {
			if (done) return; done = true;
			set.style.transform = copy.style.transform = '';
			var y = box.scrollTop % set.offsetHeight; copy.remove(); box.scrollTop = y;
		}
		box.addEventListener('wheel', end, { passive: true }); box.addEventListener('touchmove', end, { passive: true }); box.addEventListener('focusin', end); box.addEventListener('keydown', end);
		box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold.mouse = true; }); box.addEventListener('pointerleave', function () { hold.mouse = false; });
		if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }).observe(box);
		requestAnimationFrame(function step(now) {
			if (done) return;
			var dt = Math.min(60, now - (last || now)); last = now;
			if (seen && !hold.mouse && !document.hidden) {
				pos = (pos + dt * .016) % set.offsetHeight;   // 16 px per second
				var whole = Math.floor(pos); box.scrollTop = whole;
				set.style.transform = copy.style.transform = 'translateY(' + (whole - pos).toFixed(2) + 'px)';
			}
			requestAnimationFrame(step);
		});
	}
	document.querySelectorAll('[data-ev-cols]').forEach(function (cols) {
		var href = cols.querySelector('.ev-more').getAttribute('href');
		var now = new Date(), today = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
		cols.querySelectorAll('[data-kind]').forEach(function (box) {
			var music = box.getAttribute('data-kind') === 'konzert';
			var list = (window.TERMINE || []).filter(function (t) { return t.date >= today && !t.cancelled && !t.pending && (t.kind === 'konzert') === music; })
				.sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, SHOWN);
			if (!list.length) return;   // keeps the link from the page
			box.innerHTML = '<div>' + list.map(function (t) {
				var d = new Date(t.date + 'T12:00:00'), n = name(t), p = ((EN && t.place_en) || t.place || '').split(',')[0], time = (EN && t.time_en) || t.time || '';
				var more = p && n.indexOf(p) < 0 && p.indexOf(n) < 0 ? p : time;
				return '<a class="ev-item" href="' + esc(href) + '"><b>' + DAYS[d.getDay()] + ' ' + d.getDate() + (EN ? ' ' + MONTHS[d.getMonth()] : '.' + (d.getMonth() + 1) + '.') + '</b><span class="ev-txt"><span>' + esc(n) + '</span>' + (more ? ' <i>' + esc(more) + '</i>' : '') + '</span></a>';
			}).join('') + '</div>';
			roll(box);
		});
	});

	/* ---------- 2. client logos ---------- */
	document.querySelectorAll('[data-logos]').forEach(function (box) { row(box, { speed: 30 }); });
})();
