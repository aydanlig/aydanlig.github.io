/* =========================================================
   smiley.js – the orange :D that spins faster and faster

   Click or tap it: it starts to spin and the speed keeps growing (it triples every second).
   After about 3 seconds it reaches its top speed and stays there. Click again: it stops.
   If it was already at top speed, it is dizzy: the :D turns into a :S for a moment.
   Why a fairly low top speed: a screen only draws ~60 pictures a second. Above
   ~1800°/s the smiley turns almost a full circle between two pictures, so the
   eye sees it slow down or even spin backwards (the "wagon wheel" effect).
   Visitors who turned on "reduce motion" in their system don't get the spin.

   NO HINT ON PURPOSE (Aydan, 27.12.2026): there used to be a speech bubble with an arrow ("tap me!" / "hover over me!")
   under the smiley. It is orange already, so people see that it can be clicked. To bring the bubble back, use this code
   (its look is still in css/main.css, .smiley-bubble):
      var bubble = document.createElement('span');
      bubble.className = 'smiley-bubble'; bubble.setAttribute('aria-hidden', 'true');
      bubble.textContent = 'tap me!'; wrap.appendChild(bubble);
   ========================================================= */
(function () {
	var START_SPEED = 240;    // degrees per second at the beginning (two thirds of a turn)
	var GROWTH = 3;           // speed triples every second -> exponential
	var MAX_SPEED = 6000;     // top speed (~16 turns a second, ~100° per screen picture) – a motion blur sells the speed
	var DIZZY_AFTER = 3;      // seconds of spinning until it gets dizzy (= top speed reached)
	var DIZZY_FOR = 2600;     // how long the :S stays (ms)

	if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	document.addEventListener('DOMContentLoaded', function () {
		document.querySelectorAll('.spinning-smiley').forEach(function (el) {
			var angle = 0, frame = null, startTime = 0, lastTime = 0, sober;

			var wrap = document.createElement('span');
			wrap.className = 'smiley-wrap';
			el.parentNode.insertBefore(wrap, el);
			wrap.appendChild(el);

			function tick(now) {
				var seconds = (now - startTime) / 1000;
				var speed = Math.min(START_SPEED * Math.pow(GROWTH, seconds), MAX_SPEED);
				angle = (angle + speed * (now - lastTime) / 1000) % 360;
				lastTime = now;
				el.style.transform = 'rotate(' + angle + 'deg)';
				// the faster it spins, the more it blurs (like a real spinning wheel)
				el.style.filter = speed > 1500 ? 'blur(' + Math.min((speed - 1500) / 1500, 2.5).toFixed(2) + 'px)' : '';
				frame = requestAnimationFrame(tick);
			}

			function start() {
				clearTimeout(sober);
				el.classList.remove('is-dizzy');
				wrap.classList.add('is-spinning');
				startTime = lastTime = performance.now();
				frame = requestAnimationFrame(tick);
			}

			function stop() {
				var dizzy = performance.now() - startTime >= DIZZY_AFTER * 1000;
				cancelAnimationFrame(frame);
				frame = null;
				wrap.classList.remove('is-spinning');
				angle = 0;
				el.style.transform = '';
				el.style.filter = '';
				if (dizzy) {
					el.classList.add('is-dizzy');
					sober = setTimeout(function () { el.classList.remove('is-dizzy'); }, DIZZY_FOR);
				}
			}

			// click, not touchstart: the page can still be scrolled with a finger that lands on the smiley
			// the click counts on the wrap, which stands still, so the fast smiley is easy to hit
			wrap.addEventListener('click', function () { if (frame) stop(); else start(); });
		});
	});
})();
