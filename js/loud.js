/* loud.js – start page <-> punk page: the rip in the paper grows to the whole page while both fade, and back again.
   Loaded in the <head> of both (no defer). Browsers without page transitions get a simple fade; "reduce motion" gets a normal link. */
(function () {
	var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
	function loud(u) { return /^\/(en\/)?punk\/(index\.html)?$/.test(new URL(u, location.href).pathname); }
	function set(e, from, to) {
		if (!e.viewTransition) return;
		var t = !from || !to || loud(from) === loud(to) ? '' : loud(to) ? 'punk-in' : 'punk-out';
		if (!t || calm) e.viewTransition.skipTransition(); else if (e.viewTransition.types) e.viewTransition.types.add(t);
	}
	window.addEventListener('pageswap', function (e) { set(e, location.href, e.activation && e.activation.entry && e.activation.entry.url); });
	window.addEventListener('pagereveal', function (e) { var a = window.navigation && navigation.activation; set(e, a && a.from && a.from.url, location.href); });
	var modern = 'onpagereveal' in window, root = document.documentElement;
	try { if (!modern && !calm && sessionStorage.getItem('punk')) { sessionStorage.removeItem('punk'); if (loud(location.href)) root.classList.add('pk-arrive'); } } catch (x) { /* private mode */ }
	window.addEventListener('pageshow', function () { root.classList.remove('pk-leave'); });
	document.addEventListener('DOMContentLoaded', function () {
		// back links: really go back, so the start page is where you left it
		var home = document.querySelector('.back'), came = '';
		try { came = new URL(document.referrer).origin === location.origin ? new URL(document.referrer).pathname : ''; } catch (x) { /* opened directly */ }
		if (home && came === home.getAttribute('href') && history.length > 1) [].forEach.call(document.querySelectorAll('.back'), function (a) {
			a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); history.back(); });
		});
		var door = document.querySelector('.loud'); if (!door || modern || calm) return;
		door.addEventListener('click', function (e) {
			if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
			e.preventDefault(); try { sessionStorage.setItem('punk', '1'); } catch (x) { /* private mode */ }
			root.classList.add('pk-leave'); setTimeout(function () { location.href = door.href; }, 400);
		});
	});
})();
