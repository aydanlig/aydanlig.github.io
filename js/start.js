/* =========================================================
   start.js – the next events and the client logos on the start page and on /mehr/ (DE + EN)

   1. [data-ev-cols]  the next events in the scoreboard, from js/termine.js: on the left a list that rolls upwards slowly (a click opens the calendar page),
      on the right one month with arrows. A click on a marked day shows that date in the list. The weekly Mauerpark Saturdays are only in the month.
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
			.replace(/^Live[- ]portr(?:ä|ai)ts?\s+(?:beim|auf dem|auf der|im|in der|bei der|bei|zum|at the|at)\s+/i, '')
			.replace(/\s+live gezeichnet$/i, '').replace(/^Drawing\s+(.+)\s+live$/i, '$1');
	}
	/* an endless list: several copies one after the other, so it can be scrolled up and down without ever reaching an end.
	   speed > 0: it also rolls upwards slowly by itself, waits while somebody scrolls, points at it or tabs through it, then goes on.
	   With a mouse the page keeps scrolling over it, the list only takes the wheel once the mouse was moved onto it. */
	function roll(box, speed) {
		var set = box.firstElementChild, view = box.clientHeight, H = set.offsetHeight;
		if (!H || H <= view + 4) return null;
		var track = document.createElement('div'), n = Math.max(3, Math.ceil(2400 / H) | 1), mid = n >> 1, i, c;
		for (i = 0; i < n; i++) {
			c = i === mid ? set : set.cloneNode(true);
			if (i !== mid) { c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('a').forEach(function (a) { a.tabIndex = -1; }); }
			track.appendChild(c);
		}
		box.appendChild(track);
		var pos = mid * H, mine = pos, touched = 0, used = 0, over = false, seen = false, last = 0, glide = null;
		box.scrollTop = pos;
		function middle() {   // back to the middle copy, nobody sees it because all copies are the same
			H = set.offsetHeight; if (!H) return;
			var y = box.scrollTop, to = mid * H + ((y % H) + H) % H;
			if (Math.abs(to - y) > 1) { mine = to; box.scrollTop = to; if (glide !== null) glide += to - y; }
			pos = box.scrollTop;
		}
		box.addEventListener('scroll', function () {
			if (Math.abs(box.scrollTop - mine) < 2) return;   // moved by the list itself
			used = Date.now(); pos = mine = box.scrollTop;
			if (pos < view || pos > n * H - 2 * view) middle();
			clearTimeout(touched); touched = setTimeout(middle, 220);
		}, { passive: true });
		box.addEventListener('pointerdown', function () { used = Date.now(); glide = null; });
		box.addEventListener('wheel', function () { used = Date.now(); glide = null; }, { passive: true });
		box.addEventListener('pointerenter', function (e) { over = e.pointerType === 'mouse'; }); box.addEventListener('pointerleave', function () { over = false; });
		if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
			var page = 0;
			window.addEventListener('scroll', function () { page = Date.now(); box.style.overflowY = 'hidden'; }, { passive: true });
			box.addEventListener('pointermove', function () { if (Date.now() - page > 200) box.style.overflowY = ''; });
			box.addEventListener('pointerdown', function () { box.style.overflowY = ''; });
		}
		if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }).observe(box); else seen = true;
		if (window.ResizeObserver) new ResizeObserver(function () { view = box.clientHeight; middle(); }).observe(set);
		if (!calm) requestAnimationFrame(function step(now) {
			var dt = Math.min(60, now - (last || now)); last = now;
			if (glide !== null) {
				pos += (glide - pos) * (1 - Math.exp(-dt / 140)); if (Math.abs(glide - pos) < .5) { pos = glide; glide = null; }
				mine = Math.round(pos); box.scrollTop = mine;
			} else if (speed && seen && !over && !document.hidden && Date.now() - used > 1800 && !box.contains(document.activeElement)) {
				pos += dt * speed / 1000; if (pos >= (mid + 1) * H) pos -= H;
				mine = Math.floor(pos); if (box.scrollTop !== mine) box.scrollTop = mine;
				track.style.transform = 'translateY(' + (mine - pos).toFixed(2) + 'px)';
			}
			requestAnimationFrame(step);
		});
		return function (row) {   // brings one row of the middle copy into view
			middle(); used = Date.now() + 6000;
			var to = row.offsetTop - view / 2 + row.offsetHeight / 2, y = box.scrollTop;
			to += Math.round((y - to) / H) * H;   // the copy that is nearest
			to = Math.max(0, Math.min(n * H - view, to));
			if (calm) { mine = to; box.scrollTop = to; } else { pos = y; glide = to; }
			track.querySelectorAll('[data-date="' + row.getAttribute('data-date') + '"]').forEach(function (r) { r.classList.remove('is-hit'); void r.offsetWidth; r.classList.add('is-hit'); });
		};
	}
	function toRow(box, go, date) {
		var row = box && box.querySelector('div:not([aria-hidden]) > [data-date="' + date + '"]'); if (!row) return;
		if (go) return go(row);
		row.classList.remove('is-hit'); void row.offsetWidth; row.classList.add('is-hit');
	}
	/* tiny pictures of a past event: they change one after the other, only the ones on the screen (files: img/mini/NAME.webp, 144 x 144) */
	function mini(n) { return '/img/mini/' + n.split('/').pop().replace(/\.\w+$/, '') + '.webp'; }
	function small(n) { return n.charAt(0) === '/' ? n : '/img/musik/' + n + '-klein.jpg'; }   // no tiny one yet: the usual small picture
	function pictures(box) {
		var turn = 0, seen = false;
		box.addEventListener('error', function (e) { var i = e.target; if (i.tagName === 'IMG' && i.dataset.big) { i.src = i.dataset.big; i.removeAttribute('data-big'); } }, true);
		if (calm || !('IntersectionObserver' in window)) return;
		new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }).observe(box);
		setInterval(function () {
			if (!seen || document.hidden) return;
			var top = box.scrollTop, list = [].filter.call(box.querySelectorAll('[data-pics]'), function (p) { var y = p.parentNode.offsetTop; return y + 44 > top && y < top + box.clientHeight; });
			if (!list.length) return;
			var p = list[turn++ % list.length], all = p.getAttribute('data-pics').split('|'), k = (+p.dataset.at || 0) + 1, name = all[k % all.length];
			if (all.length < 2) return;
			var old = p.lastElementChild, img = new Image(); img.alt = ''; img.width = img.height = 44; img.dataset.big = small(name); img.className = 'is-new'; img.src = mini(name);
			img.onload = function () { p.dataset.at = k; p.appendChild(img); void img.offsetWidth; img.className = ''; setTimeout(function () { if (old.parentNode === p) old.remove(); }, 700); };
			img.onerror = function () { if (img.dataset.big) { var b = img.dataset.big; img.removeAttribute('data-big'); img.src = b; } };
		}, 850);
	}
	var PUNK = '<em class="punk-tag">Punk live</em>';   // concerts, look: css/main.css
	var MON = EN ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] : ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
	function pad(n) { return ('0' + n).slice(-2); }
	function when(iso) { var d = new Date(iso + 'T12:00:00'); return DAYS[d.getDay()] + ' ' + d.getDate() + (EN ? ' ' + MONTHS[d.getMonth()] : '.' + (d.getMonth() + 1) + '.'); }
	function where(t) {   // the place, or the time if the place is already in the name
		var n = name(t), p = ((EN && t.place_en) || t.place || '').split(',')[0];
		return p && n.indexOf(p) < 0 && p.indexOf(n) < 0 ? p : (EN && t.time_en) || t.time || '';
	}
	document.querySelectorAll('[data-ev-cols]').forEach(function (cols) {
		var href = cols.querySelector('.ev-more').getAttribute('href'), box = cols.querySelector('[data-ev-roll]'), cal = cols.querySelector('[data-ev-cal]'), note = cols.querySelector('[data-ev-note]'), gonebox = cols.querySelector('[data-ev-past]'), go = null, back = null;
		var now = new Date(), today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
		var all = (window.TERMINE || []).filter(function (t) { return !t.cancelled && !t.pending; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
		if (!all.length) return;   // keeps the link from the page

		/* the list: everything but the weekly Mauerpark Saturdays, they are in the month */
		var list = all.filter(function (t) { return t.date >= today && !t.mauer; }).slice(0, SHOWN);
		if (list.length) {
			box.innerHTML = '<div>' + list.map(function (t) {
				var more = where(t);
				return '<a class="ev-item" data-date="' + t.date + '" href="' + esc(href) + '"><b>' + when(t.date) + '</b><span class="ev-txt"><span>' + esc(name(t)) + '</span>' + (more ? ' <i>' + esc(more) + '</i>' : '') + (t.punk ? ' ' + PUNK : '') + '</span></a>';
			}).join('') + '</div>';
			go = roll(box, 16);
		}

		/* past events: the newest first, with tiny pictures from that day */
		var gone = all.filter(function (t) { return t.date < today && !t.mauer; }).reverse();
		if (gonebox && gone.length) {
			var pastHref = cols.querySelector('.ev-more--past').getAttribute('href');
			gonebox.innerHTML = '<div>' + gone.map(function (t) {
				var pics = t.img || [], w = where(t);
				return '<a class="ev-item ev-item--past" data-date="' + t.date + '" href="' + esc(pastHref) + '"><span class="ev-pic"' + (pics.length ? ' data-pics="' + esc(pics.join('|')) + '"><img src="' + esc(mini(pics[0])) + '" data-big="' + esc(small(pics[0])) + '" alt="" width="44" height="44" loading="lazy" decoding="async">' : '><i>^^</i>') + '</span>' +
					'<span class="ev-txt"><span>' + esc(name(t)) + '</span> <i>' + when(t.date) + (w ? ', ' + esc(w) : '') + '</i></span>' + (t.punk ? PUNK : '') + '</a>';
			}).join('') + '</div>';
			pictures(gonebox); back = roll(gonebox, 0);
		}

		/* the month: arrows go back to the first date there ever was and on to the last one */
		var by = {}; all.forEach(function (t) { (by[t.date] = by[t.date] || []).push(t); });
		var first = all[0].date.slice(0, 7), end = all[all.length - 1].date.slice(0, 7), next = all.filter(function (t) { return t.date >= today; })[0];
		var m = (next ? next.date : today).slice(0, 7), LEGEND = '<span class="ev-k"><span class="ev-key ev-key--punk"></span><a href="' + (EN ? '/en' : '') + '/punk/#termine">Punk live</a></span><span class="ev-k"><span class="ev-key"></span>Event</span><span class="ev-k"><span class="ev-key ev-key--sat"></span>' + (EN ? 'Mauerpark, Saturdays' : 'Mauerpark, samstags') + '</span>';
		var arrow = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
		cal.innerHTML = '<div class="ec-head"><button type="button" aria-label="' + (EN ? 'Previous month' : 'Vorheriger Monat') + '">' + arrow('M15 5l-7 7 7 7') + '</button><strong aria-live="polite"></strong><button type="button" aria-label="' + (EN ? 'Next month' : 'Nächster Monat') + '">' + arrow('M9 5l7 7-7 7') + '</button></div><div class="ec-grid"></div>';
		var btn = cal.querySelectorAll('button'), grid = cal.lastChild;
		function draw() {
			var y = +m.slice(0, 4), mo = +m.slice(5) - 1, lead = (new Date(y, mo, 1).getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate(), h = '';
			for (var i = 1; i < 8; i++) h += '<i>' + DAYS[i % 7].slice(0, 2) + '</i>';
			for (i = 1; i <= n; i++) {
				var k = m + '-' + pad(i), at = i === 1 ? ' style="grid-column-start:' + (lead + 1) + '"' : '', past = k < today, cls = (past ? 'is-past' : '') + (k === today ? ' is-today' : '');
				h += by[k] ? '<button type="button" class="' + (by[k].every(function (t) { return t.mauer; }) ? 'is-sat ' : by[k].some(function (t) { return t.punk; }) ? 'is-punk ' : 'is-on ') + cls + '" data-day="' + k + '" aria-label="' + esc(say(k)) + '"' + at + '>' + i + '</button>' : '<span class="' + cls + '"' + at + '>' + i + '</span>';
			}
			grid.innerHTML = h; cal.querySelector('strong').textContent = MON[mo] + ' ' + y; note.innerHTML = LEGEND;
			btn[0].disabled = m <= first; btn[1].disabled = m >= end;
		}
		function say(k) { return when(k) + ' ' + by[k].map(function (t) { var w = where(t); return (t.punk ? 'Punk live: ' : '') + name(t) + (w ? ', ' + w : ''); }).join(' / '); }
		function step(d) { var x = new Date(+m.slice(0, 4), +m.slice(5) - 1 + d, 1); m = x.getFullYear() + '-' + pad(x.getMonth() + 1); draw(); }
		btn[0].addEventListener('click', function () { step(-1); }); btn[1].addEventListener('click', function () { step(1); });
		grid.addEventListener('mouseover', function (e) { var b = e.target.closest('[data-day]'); if (b) note.textContent = say(b.getAttribute('data-day')); });
		grid.addEventListener('mouseleave', function () { if (!grid.querySelector('.is-picked')) note.innerHTML = LEGEND; });
		grid.addEventListener('click', function (e) {
			var b = e.target.closest('[data-day]'); if (!b) return;
			var k = b.getAttribute('data-day'), old = grid.querySelector('.is-picked'); if (old) old.classList.remove('is-picked');
			b.classList.add('is-picked'); note.textContent = say(k);
			if (k < today) toRow(gonebox, back, k); else toRow(box, go, k);   // the list shows that date
		});
		draw();
	});

	/* ---------- 2. client logos ---------- */
	document.querySelectorAll('[data-logos]').forEach(function (box) { row(box, { speed: 30 }); });
})();
