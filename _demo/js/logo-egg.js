/* =========================================================
   logo-egg.js – hidden extra on the start pages (/ and /en/)
   Tap the logo many times, fast: first it shakes (the warning), and if you keep going the colours of the
   whole page turn round. The same again (or loading the page again) turns them back.
   A normal click still opens the link of the logo – it only waits a moment to see if more taps follow.
   Look: "Easter egg" in css/main.css.
   ========================================================= */
(function () {
	var SHAKE = 4, TURN = 10, PAUSE = 380;   // taps until the logo shakes, taps until the page turns, longest pause between two fast taps (ms)
	var logo = document.querySelector('.site-header .logo'), taps = 0, egg = false, timer = 0;   // egg = this row of taps has already done something
	if (!logo) return;

	function pause() {
		var link = !egg;
		taps = 0; egg = false; logo.classList.remove('is-shaking');
		if (link) location.href = logo.href;
	}
	logo.addEventListener('mousedown', function (e) { if (e.detail > 1) e.preventDefault(); });   // fast clicks do not select the text
	logo.addEventListener('click', function (e) {
		if (!e.detail || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;   // keyboard, new tab …: a plain link
		e.preventDefault();
		clearTimeout(timer);
		taps++;
		var turn = taps >= TURN;
		timer = setTimeout(pause, turn ? 1200 : PAUSE);   // a tap too many right after the turn is not a click on the link
		if (taps < SHAKE) return;
		egg = true;
		if (turn) { taps = 0; document.documentElement.classList.toggle('is-inverted'); }
		logo.style.setProperty('--shake', Math.min(6, taps - SHAKE + 2));
		logo.classList.toggle('is-shaking', !turn);
	});
})();
