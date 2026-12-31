/* =========================================================
   gallery.js – click a thumbnail to see it large (lightbox)

   HTML:  <div data-lightbox> <a href="large.jpg"><img src="small.jpg" alt="…"></a> … </div>
   Series: <div data-set> <a href="1.jpg"><img …></a> <a href="2.jpg" data-alt="…" data-caption="…" hidden></a> </div>
   - ← / → keys, the arrow buttons or swiping on phones go to the previous/next image
   - Esc, the ✕ button or a click on the dark background closes it
   - Zoom: click the picture / 🔍 button / mouse wheel / + − keys on a computer,
     pinch or double-tap on phones; drag to look around while zoomed; one tap closes on phones
   - Without JavaScript the links simply open the large image
   ========================================================= */
(function () {
	'use strict';

	document.addEventListener('DOMContentLoaded', function () {
		// "Collapse" buttons at the bottom of an opened <details> fold it again and jump back to where it started
		document.querySelectorAll('[data-collapse]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				var d = btn.closest('details');
				if (!d) return;
				d.open = false;
				var top = d.getBoundingClientRect().top + window.pageYOffset - 120;
				window.scrollTo({ top: top, behavior: 'smooth' });
			});
		});

		var galleries = document.querySelectorAll('[data-lightbox]');
		// Auto-zoom: every real photo inside <main> opens big too, grouped per section (= one set).
		// Skipped: images in links/buttons/labels, decorative alt="" copies, SVG placeholders,
		// small images, anything in a gallery/carousel already, and [data-nozoom] areas.
		var SKIP = 'a, button, label, summary, [data-lightbox], [data-set], [data-nozoom], .stand-gallery, .stand-carousel, nav, header, footer';
		var autoSets = new Map();
		document.querySelectorAll('main img').forEach(function (im) {
			var src = im.getAttribute('data-full') || im.getAttribute('src') || '';
			if (!im.alt || /\.svg(\?|$)/i.test(src) || im.closest(SKIP)) return;
			var w = +im.getAttribute('width') || im.naturalWidth || 999;
			if (w < 240) return;
			var key = im.closest('section, article') || im.closest('main');
			if (!autoSets.has(key)) autoSets.set(key, []);
			var list = autoSets.get(key), a = list.filter(function (l) { return l.getAttribute('href') === src; })[0];
			if (!a) {   // same picture twice in one section = one slide, both open it
				a = document.createElement('a');
				a.href = src; a.setAttribute('data-alt', im.alt); a._thumb = im; a._imgs = [];
				list.push(a);
			}
			a._imgs.push(im);
			im.classList.add('lb-auto'); im.tabIndex = 0; im.setAttribute('role', 'button');
		});
		if (!galleries.length && !autoSets.size) return;

		var EN = /^\/en\//.test(location.pathname);
		var box = document.createElement('div');
		box.className = 'lightbox';
		box.setAttribute('role', 'dialog');
		box.setAttribute('aria-modal', 'true');
		box.hidden = true;
		box.innerHTML =
			'<button type="button" class="lb-back">← ' + (EN ? 'Back' : 'Zurück') + '</button>' +
			'<button type="button" class="lb-close" aria-label="' + (EN ? 'Close' : 'Schließen') + '"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
			'<button type="button" class="lb-zoom" aria-label="' + (EN ? 'Zoom' : 'Vergrößern') + '"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20M10.5 8v5M8 10.5h5"/></svg></button>' +
			'<button type="button" class="lb-prev arrow-btn" aria-label="' + (EN ? 'Previous image' : 'Vorheriges Bild') + '"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
			'<figure><img alt=""><figcaption></figcaption></figure>' +
			'<button type="button" class="lb-next arrow-btn" aria-label="' + (EN ? 'Next image' : 'Nächstes Bild') + '"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';
		document.body.appendChild(box);

		var img = box.querySelector('img'), cap = box.querySelector('figcaption');
		img.draggable = false;
		var links = [], index = 0, lastFocus = null;

		// picture and text of slide i, written into an <img> and its <figcaption>
		function fill(im, text, i) {
			var a = links[i], on = a.querySelector('.fade-stack img.on'), thumb = on || a._thumb || a.querySelector('img');
			var alt = (on ? on.alt : a.getAttribute('data-alt')) || (thumb ? thumb.alt : '');
			var src = on ? on.getAttribute('src') : a.getAttribute('href');   // fading tile: open the picture that is showing
			if (im.getAttribute('src') !== src) im.src = src;
			im.alt = alt;
			text.textContent = (a.getAttribute('data-caption') || alt) + (links.length > 1 ? '  (' + (i + 1) + ' / ' + links.length + ')' : '');
		}
		function show(i) {
			index = (i + links.length) % links.length;
			fill(img, cap, index);
			box.classList.toggle('lb-single', links.length < 2);
			resetZoom();
		}

		// ---------- zoom (transform on the <img>; the <figure> keeps doing the swipe) ----------
		var Z = { s: 1, x: 0, y: 0, base: null }, MAXZ = 5, DZ = 2.5;
		function baseRect() {
			// size/position of the picture when not zoomed (transform removed for the measurement)
			var t = img.style.transform; img.style.transform = 'none';
			var r = img.getBoundingClientRect(); img.style.transform = t;
			return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height };
		}
		function clampAxis(t, c, size, view) {
			if (size <= view) return 0;   // smaller than the screen: stay centred
			return Math.min(size / 2 - c, Math.max(view - c - size / 2, t));
		}
		function applyZoom(anim) {
			var b = Z.base;
			if (Z.s <= 1.001) { Z.s = 1; Z.x = Z.y = 0; }
			else if (b) { Z.x = clampAxis(Z.x, b.cx, b.w * Z.s, innerWidth); Z.y = clampAxis(Z.y, b.cy, b.h * Z.s, innerHeight); }
			img.style.transition = anim ? 'transform .25s cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
			img.style.transform = Z.s === 1 ? '' : 'translate(' + Z.x + 'px,' + Z.y + 'px) scale(' + Z.s + ')';
			box.classList.toggle('lb-zoomed', Z.s > 1);
		}
		// zoom to scale s, keeping the screen point (px, py) under the same spot of the picture
		function zoomAt(s, px, py, anim) {
			if (Z.s === 1 || !Z.base) Z.base = baseRect();
			var b = Z.base; s = Math.min(MAXZ, Math.max(1, s));
			if (px == null) { px = b.cx; py = b.cy; }
			var ux = (px - b.cx - Z.x) / Z.s, uy = (py - b.cy - Z.y) / Z.s;
			Z.x = px - b.cx - s * ux; Z.y = py - b.cy - s * uy; Z.s = s;
			applyZoom(anim);
		}
		function toggleZoom(px, py) { if (Z.s > 1) { Z.s = 1; applyZoom(true); } else zoomAt(DZ, px, py, true); }
		function resetZoom() { Z.s = 1; Z.base = null; applyZoom(false); }

		// the big picture grows out of the thumbnail you tapped and shrinks back into it on close
		var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
		var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
		var ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
		function fromThumb() {
			var t = links[index] && (links[index]._thumb || links[index].querySelector('img') || links[index]);
			var r = t && t.getBoundingClientRect();
			if (!r || !r.width || r.bottom < 0 || r.top > innerHeight) return 'scale(0.92)';
			return 'translate(' + (r.left + r.width / 2 - innerWidth / 2) + 'px,' + (r.top + r.height / 2 - innerHeight / 2) + 'px) scale(0.25)';
		}
		function open(list, i) {
			links = list; lastFocus = document.activeElement;
			show(i);
			box.hidden = false;
			setPeeks(); place(0, false);   // the neighbours load now, not when the finger is already moving
			document.documentElement.classList.add('lb-open');   // js/fade.js holds its pictures still meanwhile
			document.body.style.overflow = 'hidden';
			box.querySelector('.lb-close').focus();
			// phone back button / back gesture closes the picture instead of leaving the page
			try { history.pushState({ lb: 1 }, ''); } catch (e) {}
			if (calm || !box.animate) return;
			box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
			fig.animate([{ transform: fromThumb(), opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: ease });
		}

		function close(fromHistory) {
			if (landing) landing();
			if (fromHistory !== true && history.state && history.state.lb) { history.back(); return; }
			resetZoom();
			function done() {
				box.hidden = true; fig.style.transform = '';
				document.documentElement.classList.remove('lb-open');
				img.removeAttribute('src');
				document.body.style.overflow = '';
				if (lastFocus) lastFocus.focus();
			}
			if (calm || !box.animate) return done();
			box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = function (ev) { ev.target.cancel(); done(); };
			fig.animate([{ transform: getComputedStyle(fig).transform === 'none' ? 'none' : getComputedStyle(fig).transform }, { transform: fromThumb(), opacity: 0.4 }], { duration: 260, easing: ease, fill: 'forwards' }).onfinish = function (ev) { ev.target.cancel(); };
		}

		// A tile that shows several pictures (a fading stack, or the 4-picture strip) becomes one slide
		// per picture: what slides in while swiping is exactly what you land on, and every picture can be seen.
		function slidesOf(a) {
			var pics = a.querySelectorAll('.fade-stack img, .wide-strip img');
			if (pics.length < 2) return [a];
			return Array.prototype.map.call(pics, function (im) {
				var s = document.createElement('a');
				s.setAttribute('href', im.getAttribute('data-full') || im.getAttribute('src'));
				s.setAttribute('data-alt', im.alt);
				s._thumb = im.closest('.wide-strip') ? im : a;
				s._pic = im;
				return s;
			});
		}
		// the picture of a tile you actually tapped; in the middle of a cross-fade: the one you see more of
		function tapped(a, target) {
			if (a.querySelector('.fade-stack.js')) {
				var best = null, most = -1;
				a.querySelectorAll('.fade-stack img').forEach(function (im) {
					var o = parseFloat(getComputedStyle(im).opacity);
					if (o > most) { most = o; best = im; }
				});
				return best;
			}
			var t = target && target.closest ? target.closest('img') : null;
			return t && a.contains(t) ? t : null;
		}
		// Each [data-set] inside a gallery is its own little carousel (first link visible, the rest hidden);
		// all other links of the gallery are clicked through together
		function bind(list) {
			list.forEach(function (a) {
				a.addEventListener('click', function (e) {
					e.preventDefault();
					var pic = tapped(a, e.target), slides = [], at = 0;
					list.forEach(function (l) {
						if (l.classList.contains('is-empty')) return;   // placeholder tiles whose picture doesn't exist yet
						var own = slidesOf(l);
						if (l === a) own.forEach(function (s, k) { if (k === 0 || s._pic === pic) at = slides.length + k; });
						slides = slides.concat(own);
					});
					open(slides, at);
				});
			});
		}
		galleries.forEach(function (g) {
			var all = Array.prototype.slice.call(g.querySelectorAll('a[href]'));
			bind(all.filter(function (a) { return !a.closest('[data-set]'); }));
			g.querySelectorAll('[data-set]').forEach(function (set) {
				bind(Array.prototype.slice.call(set.querySelectorAll('a[href]')));
			});
		});

		autoSets.forEach(function (list) {
			list.forEach(function (a, i) {
				a._imgs.forEach(function (im) {
					im.addEventListener('click', function (e) { e.preventDefault(); a._thumb = im; open(list, i); });
					im.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); a._thumb = im; open(list, i); } });
				});
			});
		});

		box.querySelector('.lb-close').addEventListener('click', close);
		box.querySelector('.lb-back').addEventListener('click', close);
		window.addEventListener('popstate', function () { if (!box.hidden) close(true); });
		box.querySelector('.lb-prev').addEventListener('click', function () { step(-1); });
		box.querySelector('.lb-next').addEventListener('click', function () { step(1); });
		box.addEventListener('click', function (e) {
			if (e.target !== box || dragged) return;
			if (Z.s > 1) { Z.s = 1; applyZoom(true); } else close();   // zoomed: first tap outside zooms back out
		});
		window.addEventListener('resize', function () { if (!box.hidden && Z.s > 1) resetZoom(); });
		box.querySelector('.lb-zoom').addEventListener('click', function () { toggleZoom(); });
		document.addEventListener('keydown', function (e) {
			if (box.hidden) return;
			if (e.key === 'Escape') close();
			if (e.key === 'ArrowLeft' && Z.s === 1) step(-1);
			if (e.key === 'ArrowRight' && Z.s === 1) step(1);
			if (e.key === '+' || e.key === '=') zoomAt(Z.s * 1.5, null, null, true);
			if (e.key === '-') zoomAt(Z.s / 1.5, null, null, true);
			if (e.key === '0') { Z.s = 1; applyZoom(true); }
		});

		// swipe on phones: the picture follows the finger 1:1; a flick sideways = next/previous,
		// pulling down = close; anything shorter springs back. Direction is locked after ~10 px.
		var startX = null, startY = 0, startT = 0, dir = null, fig = box.querySelector('figure');
		// Samsung-gallery style: neighbours wait just off-screen, follow the finger and slide into place
		// (each is a <figure> with its own text in the same layout, so nothing jumps when it becomes the big picture)
		function peek() {
			var f = document.createElement('figure');
			f.className = 'lb-peek'; f.setAttribute('aria-hidden', 'true');
			f.innerHTML = '<img alt=""><figcaption></figcaption>'; f.firstChild.draggable = false;
			box.appendChild(f); return f;
		}
		var peekP = peek(), peekN = peek();
		var GAP = 16;
		function setPeeks() {
			if (links.length < 2) return;
			fill(peekP.firstChild, peekP.lastChild, (index - 1 + links.length) % links.length);
			fill(peekN.firstChild, peekN.lastChild, (index + 1) % links.length);
		}
		// The neighbour slides in and stays on screen until the big picture behind it is ready; only then they swap places.
		var landing = null;
		function step(d) {
			if (landing) landing();
			if (links.length < 2) return;
			resetZoom();
			if (still) { show(index + d); setPeeks(); return; }
			setPeeks();
			if (!fig.style.transform) { place(0, false); fig.getBoundingClientRect(); }
			place(-d * (innerWidth + GAP), true);
			var over = false, t = setTimeout(function () {
				if (over) return;
				show(index + d); turned = true;
				(img.decode ? img.decode() : Promise.resolve()).catch(function () {}).then(function () { if (!over) landing(); });
			}, 300), turned = false;
			landing = function () { over = true; clearTimeout(t); landing = null; if (!turned) show(index + d); place(0, false); setPeeks(); };
		}
		function place(dx, anim) {
			var w = innerWidth + GAP, t = anim ? 'transform .3s cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
			fig.style.transition = peekP.style.transition = peekN.style.transition = t;
			fig.style.transform = dx ? 'translateX(' + dx + 'px)' : '';
			peekP.style.transform = 'translateX(' + (dx - w) + 'px)';
			peekN.style.transform = 'translateX(' + (dx + w) + 'px)';
		}
		// ----- computer: click the picture = zoom in/out there, wheel = zoom, drag = look around -----
		var dragged = false, lastTouch = 0, mDown = null;
		img.addEventListener('click', function (e) {
			if (Date.now() - lastTouch < 800 || dragged) return;   // phones use double-tap instead
			toggleZoom(e.clientX, e.clientY);
		});
		box.addEventListener('wheel', function (e) {
			if (box.hidden) return;
			e.preventDefault();
			zoomAt(Z.s * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.002)), e.clientX, e.clientY, false);
		}, { passive: false });
		img.addEventListener('mousedown', function (e) {
			if (e.button !== 0 || Z.s === 1) return;
			e.preventDefault();
			mDown = { x: e.clientX, y: e.clientY, tx: Z.x, ty: Z.y }; dragged = false;
			box.classList.add('lb-dragging');
		});
		window.addEventListener('mousemove', function (e) {
			if (!mDown) return;
			var dx = e.clientX - mDown.x, dy = e.clientY - mDown.y;
			if (Math.abs(dx) + Math.abs(dy) > 4) dragged = true;
			Z.x = mDown.tx + dx; Z.y = mDown.ty + dy; applyZoom(false);
		});
		window.addEventListener('mouseup', function () {
			if (!mDown) return;
			mDown = null; box.classList.remove('lb-dragging');
			setTimeout(function () { dragged = false; }, 0);   // let the click that follows see it first
		});

		// ----- phones: pinch = zoom, double-tap = zoom in/out, one finger moves the zoomed picture -----
		var pinch = null, pan = null, tap = { t: 0, x: 0, y: 0 }, moved = false, single = 0;
		function dist(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
		function mid(t) { return { x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 }; }
		function cancelSwipe() {
			startX = null; dir = null; place(0, false); fig.style.transform = '';
			box.style.transition = ''; box.style.opacity = '';
		}
		box.addEventListener('touchstart', function (e) {
			lastTouch = Date.now();
			if (e.target.closest('button')) return;
			moved = e.touches.length > 1;
			if (e.touches.length === 2) {
				cancelSwipe(); pan = null;
				if (Z.s === 1 || !Z.base) Z.base = baseRect();
				var m = mid(e.touches);
				pinch = { d: dist(e.touches) || 1, s: Z.s, ux: (m.x - Z.base.cx - Z.x) / Z.s, uy: (m.y - Z.base.cy - Z.y) / Z.s };
				return;
			}
			if (Z.s > 1 && e.touches.length === 1) {
				pan = { x: e.touches[0].clientX, y: e.touches[0].clientY, tx: Z.x, ty: Z.y };
			}
		}, { passive: true });
		box.addEventListener('touchmove', function (e) {
			if (pinch && e.touches.length >= 2) {
				var m = mid(e.touches), b = Z.base;
				Z.s = Math.min(MAXZ, Math.max(1, pinch.s * dist(e.touches) / pinch.d));
				Z.x = m.x - b.cx - Z.s * pinch.ux; Z.y = m.y - b.cy - Z.s * pinch.uy;
				applyZoom(false);
			} else if (pan && e.touches.length === 1) {
				var dx = e.touches[0].clientX - pan.x, dy = e.touches[0].clientY - pan.y;
				if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
				Z.x = pan.tx + dx; Z.y = pan.ty + dy; applyZoom(false);
			} else if (e.touches.length === 1 && startX !== null) {
				if (Math.abs(e.touches[0].clientX - startX) + Math.abs(e.touches[0].clientY - startY) > 8) moved = true;
			}
		}, { passive: true });
		box.addEventListener('touchend', function (e) {
			if (pinch && e.touches.length < 2) {
				pinch = null;
				if (Z.s < 1.05) { Z.s = 1; applyZoom(true); }
				// the finger still down carries on moving the picture
				if (e.touches.length === 1 && Z.s > 1) pan = { x: e.touches[0].clientX, y: e.touches[0].clientY, tx: Z.x, ty: Z.y };
				return;
			}
			if (e.touches.length) return;
			pan = null;
			if (moved || e.target.closest('button')) return;
			// double-tap: two short taps close together
			var t = e.changedTouches[0], now = Date.now();
			if (now - tap.t < 320 && Math.abs(t.clientX - tap.x) < 40 && Math.abs(t.clientY - tap.y) < 40) {
				clearTimeout(single); tap.t = 0; cancelSwipe(); toggleZoom(t.clientX, t.clientY);
			} else {
				tap = { t: now, x: t.clientX, y: t.clientY };
				// one tap on the picture or its text closes it (zoomed in: goes back to the whole picture).
				// Short wait, because a second tap means zoom. Taps beside the picture are handled by the click above.
				clearTimeout(single);
				if (e.target !== box) single = setTimeout(function () {
					if (box.hidden) return;
					if (Z.s > 1) { Z.s = 1; applyZoom(true); } else close();
				}, 330);
			}
		});
		// iPhone: stop Safari from zooming the whole page behind the picture
		box.addEventListener('gesturestart', function (e) { e.preventDefault(); });

		box.addEventListener('touchstart', function (e) {
			if (e.touches.length > 1 || Z.s > 1 || e.target.closest('button')) { startX = null; return; }
			if (landing) landing();   // next swipe before the last one has settled
			startX = e.touches[0].clientX; startY = e.touches[0].clientY; startT = Date.now(); dir = null;
			setPeeks(); place(0, false);
		}, { passive: true });
		box.addEventListener('touchmove', function (e) {
			if (startX === null) return;
			var dx = e.touches[0].clientX - startX, dy = e.touches[0].clientY - startY;
			if (!dir && Math.max(Math.abs(dx), Math.abs(dy)) > 10) dir = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
			if (dir === 'x') place(links.length < 2 ? dx / 3 : dx, false);
			if (dir === 'y' && dy > 0) { fig.style.transform = 'translateY(' + dy + 'px) scale(' + Math.max(0.85, 1 - dy / 1500) + ')'; box.style.opacity = Math.max(0.4, 1 - dy / 500); }
		}, { passive: true });
		box.addEventListener('touchend', function (e) {
			if (startX === null) return;
			var dx = e.changedTouches[0].clientX - startX, dy = e.changedTouches[0].clientY - startY;
			var v = (dir === 'x' ? Math.abs(dx) : dy) / Math.max(1, Date.now() - startT);   // px per ms
			startX = null;
			box.style.transition = 'opacity .32s ease'; box.style.opacity = '';
			if (dir === 'x' && links.length > 1 && (Math.abs(dx) > 60 || v > 0.5)) {
				step(dx < 0 ? 1 : -1);   // slide the neighbour fully in
				return;
			}
			if (dir === 'y' && (dy > 120 || v > 0.6)) { close(); return; }   // it shrinks from where the finger left it, no jump back up
			place(0, true);   // spring back
		});
	});
})();
