// "Anfragen" dropdown in the header of the events, wedding and Kleckerkasten pages (<details class="ask-menu">).
// Behaves like the one on all other pages (js/nav.js): it closes at once when you press anywhere else,
// scroll on, pick an entry, press Escape or tab out.
document.addEventListener('DOMContentLoaded', function () {
	var menus = [].slice.call(document.querySelectorAll('details.ask-menu')), openedAt = 0;
	if (!menus.length) return;
	function close(except) { menus.forEach(function (m) { if (m.open && m !== except) m.open = false; }); }
	menus.forEach(function (menu) {
		menu.addEventListener('toggle', function () { if (menu.open) openedAt = window.scrollY; });
		menu.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });
		menu.addEventListener('focusout', function (e) { if (e.relatedTarget && !menu.contains(e.relatedTarget)) close(); });
	});
	document.addEventListener('pointerdown', function (e) { close(e.target.closest && e.target.closest('details.ask-menu')); }, true);
	document.querySelectorAll('.nav-more').forEach(function (el) { el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') close(); }); });
	window.addEventListener('scroll', function () { if (Math.abs(window.scrollY - openedAt) > 40) close(); }, { passive: true });
	window.addEventListener('pageshow', function (e) { if (e.persisted) close(); });
	document.addEventListener('keydown', function (e) {
		if (e.key !== 'Escape') return;
		menus.forEach(function (m) { if (m.open) { m.open = false; m.querySelector('summary').focus(); } });
	});
});
