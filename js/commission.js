/* =========================================================
   commission.js – small helpers for the commission form (DE + EN)
   1. data-feel-chips="input-id": clicking a word adds/removes it in the feeling field
   2. a[data-open-style-guide]: opens the style guide box before jumping to it
   3. "?" bubbles stay on screen: shifted sideways, or shown below the "?" when there is no room above
   ========================================================= */
document.addEventListener('DOMContentLoaded', function () {
	document.querySelectorAll('[data-feel-chips]').forEach(function (box) {
		var input = document.getElementById(box.getAttribute('data-feel-chips'));
		if (!input) return;
		function words() { return input.value.split(',').map(function (w) { return w.trim(); }).filter(Boolean); }
		function sync() {
			var list = words().map(function (w) { return w.toLowerCase(); });
			box.querySelectorAll('button').forEach(function (b) {
				b.setAttribute('aria-pressed', list.indexOf(b.textContent.toLowerCase()) > -1 ? 'true' : 'false');
			});
		}
		box.addEventListener('click', function (e) {
			var b = e.target.closest('button');
			if (!b) return;
			var w = b.textContent, list = words();
			var i = list.map(function (x) { return x.toLowerCase(); }).indexOf(w.toLowerCase());
			if (i > -1) list.splice(i, 1); else list.push(w);
			input.value = list.join(', ');
			sync();
		});
		input.addEventListener('input', sync);
		sync();
	});

	// the feeling field shows how the picked style often feels (data-feel on the style inputs), as an example only
	var feel = document.getElementById('o-feel'), blank = feel && feel.placeholder;
	function hintFeel() {
		var s = document.querySelector('[name="Stil"]:checked');
		if (feel) feel.placeholder = s && s.getAttribute('data-feel') || blank;
	}
	document.addEventListener('change', function (e) { if (e.target.name === 'Stil') hintFeel(); });
	document.querySelectorAll('[data-order-style]').forEach(function (a) { a.addEventListener('click', function () { setTimeout(hintFeel, 0); }); });
	hintFeel(); setTimeout(hintFeel, 400);   // an order that was saved earlier fills in a little later

	document.querySelectorAll('a[data-open-style-guide]').forEach(function (a) {
		a.addEventListener('click', function (e) {
			var guide = document.querySelector('.style-guide');
			if (!guide) return;
			e.preventDefault();
			guide.open = true;
			guide.scrollIntoView({ behavior: 'smooth', block: 'start' });
		});
	});

	// 3. bubbles: measure before they show (tap = pointerdown, keyboard = focusin, mouse = mouseover)
	function place(el) {
		el.style.setProperty('--tip-x', '0px');
		el.classList.remove('info--below');
		var r = el.getBoundingClientRect(), vw = document.documentElement.clientWidth, pad = 8, w, h, left;
		var pop = el.querySelector('.info-pop');
		if (pop) {
			var pr = pop.getBoundingClientRect();
			w = pr.width; h = pr.height; left = pr.left;
		} else {
			var cs = getComputedStyle(el, '::after');
			if (cs.content === 'none') return;
			var n = function (v) { return parseFloat(v) || 0; };
			w = n(cs.width); h = n(cs.height);
			if (cs.boxSizing !== 'border-box') {   // * { box-sizing } does not reach ::after
				w += n(cs.paddingLeft) + n(cs.paddingRight) + n(cs.borderLeftWidth) + n(cs.borderRightWidth);
				h += n(cs.paddingTop) + n(cs.paddingBottom) + n(cs.borderTopWidth) + n(cs.borderBottomWidth);
			}
			left = r.left + r.width / 2 - w / 2;   // the text bubble is centred on the "?"
		}
		var dx = 0;
		if (left < pad) dx = pad - left;
		else if (left + w > vw - pad) dx = vw - pad - (left + w);
		el.style.setProperty('--tip-x', Math.round(dx) + 'px');
		var head = document.querySelector('.site-header');
		var top = head ? Math.max(0, head.getBoundingClientRect().bottom) : 0;
		if (r.top - 8 - h < top + 4) el.classList.add('info--below');
	}
	['pointerdown', 'focusin', 'mouseover'].forEach(function (type) {
		document.addEventListener(type, function (e) {
			var el = e.target.closest && e.target.closest('.info');
			if (el) place(el);
		}, { passive: true });
	});
});
