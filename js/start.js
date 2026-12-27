/* =========================================================
   start.js – the moving bits on the start page and on /mehr/ (DE + EN)

   1. [data-ev-line]  the line in the blue ticker: the next dates from js/termine.js, 1 to 4 next to each other, as many as fit.
      It moves DOWN in steps: a pause to read, then the next dates. A click opens the calendar with all dates.
   2. [data-logos]    the client logos roll by themselves. Add a client: copy one <li> in the list.
   3. [data-shelf]    the row of offer cards: the two arrows slide it. [data-next-date] = the calendar sheet with the next date.
   1 and 2 wait while the mouse or the keyboard is on them, and stand still for visitors who turned on "reduce motion".
   ========================================================= */
(function () {
	var EN = (document.documentElement.lang || '').indexOf('en') === 0;
	var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
	var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

	/* ---------- 1. the line with the next dates ---------- */
	var READ = 3600, SHOWN = 12, ROOM = 360;   // time to read one date (ms); how many dates before it starts again; width one date needs (px)
	var DAYS = EN ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
	function name(t) {
		var own = EN && t.short_en || t.short; if (own) return own;
		return ((EN && t.title_en) || t.title).replace(/\s*\([^)]*\)/g, '').split(' – ')[0]
			.replace(/^Live[- ]portr(?:ä|ai)ts?\s+(?:beim|auf dem|auf der|im|in der|bei|zum|at the|at)\s+/i, '')
			.replace(/\s+live gezeichnet$/i, '').replace(/^Drawing\s+(.+)\s+live$/i, '$1');
	}
	document.querySelectorAll('[data-ev-line]').forEach(function (line) {
		var win = line.querySelector('.ev-win');
		var now = new Date(), today = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
		var list = (window.TERMINE || []).filter(function (t) { return t.date >= today && !t.cancelled && !t.pending; }).slice(0, SHOWN);
		if (!win || !list.length) return;   // keeps the text from the page
		var items = list.map(function (t) {
			var d = new Date(t.date + 'T12:00:00'), n = name(t), p = ((EN && t.place_en) || t.place || '').split(',')[0];
			return '<b>' + DAYS[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1) + '.</b> ' + esc(n) + (p && n.indexOf(p) < 0 ? ' <i>' + esc(p) + '</i>' : '');
		});
		var at = 0, per = 0, cols = [], hold = false, seen = true;
		// no room: leave out the place, then the second band ("A & B" becomes "A u. a.")
		function fit(it) {
			var tight = function () { return it.scrollWidth > it.clientWidth; }, p = it.querySelector('i'), n = it.lastChild;
			if (p && tight()) { n = p.previousSibling; p.remove(); }
			if (n && n.nodeType === 3 && tight() && n.data.indexOf(' & ') > 0) {
				var first = n.data.split(' & ')[0];
				n.data = first + (EN ? ' & more' : ' u. a.');
				if (tight()) n.data = first;
			}
		}
		// as many dates next to each other as fit (1 to 4)
		function build() {
			var n = Math.max(1, Math.min(4, Math.floor(win.clientWidth / ROOM), items.length));
			if (n === per) return;
			at = per ? Math.floor(at * per / n) : 0; per = n; cols = []; win.textContent = '';
			for (var i = 0; i < n; i++) {
				var col = document.createElement('span'); col.className = 'ev-col';
				var it = document.createElement('span'); it.className = 'ev-item'; it.innerHTML = items[(at * n + i) % items.length];
				col.appendChild(it); win.appendChild(col); cols.push(col);
			}
			cols.forEach(function (c) { fit(c.firstChild); });
		}
		build();
		window.addEventListener('resize', build);
		if (calm || items.length <= per) return;
		function drop(col, html) {
			var old = col.lastElementChild, next = document.createElement('span');
			next.className = 'ev-item is-above'; next.innerHTML = html; col.appendChild(next); fit(next);
			void next.offsetWidth;
			next.classList.remove('is-above'); old.classList.add('is-below');
			setTimeout(function () { old.remove(); }, 700);
		}
		function step() {
			at = (at + 1) % Math.floor(items.length / per);
			cols.forEach(function (col, i) { setTimeout(function () { if (cols[i] === col) drop(col, items[at * per + i]); }, i * 140); });   // one after the other, left to right
		}
		(function wait() { setTimeout(function () { if (!hold && seen && !document.hidden) step(); wait(); }, READ + (per - 1) * 900); })();
		line.addEventListener('pointerenter', function (e) { hold = e.pointerType === 'mouse'; });
		line.addEventListener('pointerleave', function () { hold = false; });
		line.addEventListener('focus', function () { hold = line.matches(':focus-visible'); });
		line.addEventListener('blur', function () { hold = false; });
		if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }).observe(line);
	});

	/* ---------- 2. client logos ---------- */
	document.querySelectorAll('[data-logos]').forEach(function (box) {
		var list = box.querySelector('ul'), btn = box.parentNode.querySelector('.lg-pause');
		if (!list || calm) return;
		var SPEED = 38;   // pixels per second
		function build() {
			box.querySelectorAll('ul[aria-hidden]').forEach(function (c) { c.remove(); });
			var w = list.getBoundingClientRect().width; if (!w) return;
			for (var i = 0, n = Math.ceil(box.clientWidth / w) + 1; i < n; i++) {
				var c = list.cloneNode(true); c.setAttribute('aria-hidden', 'true');
				c.querySelectorAll('a').forEach(function (a) { a.tabIndex = -1; });
				box.firstElementChild.appendChild(c);
			}
			box.style.setProperty('--lg-w', w + 'px'); box.style.setProperty('--lg-t', w / SPEED + 's');
			box.classList.add('is-rolling');
		}
		if (document.readyState === 'complete') build(); else window.addEventListener('load', build);
		var W = window.innerWidth;
		window.addEventListener('resize', function () { if (window.innerWidth !== W) { W = window.innerWidth; build(); } });
		if (btn) {
			btn.hidden = false;
			btn.addEventListener('click', function () {
				var stop = box.classList.toggle('is-stopped');
				btn.setAttribute('aria-pressed', stop);
				btn.setAttribute('aria-label', stop ? btn.getAttribute('data-go') : btn.getAttribute('data-stop'));
			});
		}
	});

	/* ---------- 3. offer cards and calendar sheet ---------- */
	document.querySelectorAll('[data-shelf]').forEach(function (row) {
		var box = row.parentNode.querySelector('[data-shelf-arrows]'); if (!box) return;
		var btn = box.querySelectorAll('button');
		function look() {
			var room = row.scrollWidth - row.clientWidth;
			box.hidden = room < 8;
			btn[0].disabled = row.scrollLeft < 8; btn[1].disabled = row.scrollLeft > room - 8;
		}
		btn.forEach(function (b) {
			b.addEventListener('click', function () {
				var card = row.children[1].offsetLeft - row.children[0].offsetLeft, n = Math.max(1, Math.floor(row.clientWidth / card) - 1);
				row.scrollBy({ left: +b.getAttribute('data-to') * card * n, behavior: calm ? 'auto' : 'smooth' });
			});
		});
		row.addEventListener('focusin', function (e) { // keyboard: bring the whole card into view
			if (e.target.matches(':focus-visible')) e.target.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'auto' });
		});
		row.addEventListener('scroll', look, { passive: true });
		window.addEventListener('resize', look); window.addEventListener('load', look); look();
	});
	document.querySelectorAll('[data-next-date]').forEach(function (el) {
		var n = new Date(), today = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
		var t = (window.TERMINE || []).filter(function (t) { return t.date >= today && !t.cancelled && !t.pending; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
		if (!t) return;
		var d = new Date(t.date + 'T12:00:00');
		el.querySelector('small').textContent = d.toLocaleDateString(EN ? 'en-GB' : 'de-DE', { month: 'short' }).replace('.', '');
		el.querySelector('b').textContent = d.getDate();
	});
})();
