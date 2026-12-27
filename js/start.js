/* =========================================================
   start.js – two moving bits on the start page and on /mehr/ (DE + EN)

   1. [data-ev-line]  one line under the scoreboard: the next dates from js/termine.js.
      It moves DOWN in steps: one date, a pause to read it, then the next one. A click opens the calendar with all dates.
   2. [data-logos]    the client logos roll by themselves. Add a client: copy one <li> in the list.
   Both wait while the mouse or the keyboard is on them, and stand still for visitors who turned on "reduce motion".
   ========================================================= */
(function () {
	var EN = (document.documentElement.lang || '').indexOf('en') === 0;
	var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
	var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

	/* ---------- 1. the line with the next dates ---------- */
	var READ = 3600, SHOWN = 14;   // time to read one date (ms); how many dates before it starts again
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
			return '<b>' + DAYS[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1) + '.</b> ' + esc(n) + (p && p !== n ? ' <i>' + esc(p) + '</i>' : '');
		});
		var at = 0, hold = false, seen = true, cur = document.createElement('span');
		cur.className = 'ev-item'; cur.innerHTML = items[0]; win.textContent = ''; win.appendChild(cur);
		if (calm || items.length < 2) return;
		function step() {
			at = (at + 1) % items.length;
			var next = document.createElement('span'), old = cur;
			next.className = 'ev-item is-above'; next.innerHTML = items[at]; win.appendChild(next);
			void next.offsetWidth;
			next.classList.remove('is-above'); old.classList.add('is-below');
			cur = next;
			setTimeout(function () { old.remove(); }, 700);
		}
		setInterval(function () { if (!hold && seen && !document.hidden) step(); }, READ);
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
})();
