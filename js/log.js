/* log.js – the success log: a pop-up that opens on the page you are on, so nobody leaves it.
   Every link with data-log opens it. The text is only in about/index.html and en/about/index.html (<dialog id="erfolge">), other pages fetch it from there.
   Closes with the button, Esc or a click next to it. Without JavaScript the link leads to the About page, where css/log.css shows it as a normal block. */
(function () {
	var box = null, OLD = /^#(erfolge|ausstellung|mitarbeiter-portraets)$/;   // old links to the 2023 parts open it too
	function ready(d) {
		box = d;
		d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-log-close]')) d.close(); });
		d.addEventListener('close', function () { if (location.hash === '#erfolge') history.replaceState(null, '', location.pathname + location.search); });
	}
	function show() { if (!box.open) { box.showModal(); box.scrollTop = 0; } }
	function open(href) {
		if (box) return show();
		var here = document.getElementById('erfolge');
		if (here) { ready(here); return show(); }
		fetch(href.split('#')[0]).then(function (r) { return r.text(); }).then(function (t) {
			if (box) return show();
			var d = new DOMParser().parseFromString(t, 'text/html').getElementById('erfolge');
			ready(document.body.appendChild(document.importNode(d, true))); show();
		}).catch(function () { location.href = href; });
	}
	document.addEventListener('click', function (e) {
		var a = e.target.closest('a[data-log]');
		if (!a || e.metaKey || e.ctrlKey || e.shiftKey || !window.HTMLDialogElement) return;
		e.preventDefault(); open(a.getAttribute('href'));
	});
	function hash() { var a = document.querySelector('a[data-log]'); if (a && OLD.test(location.hash) && window.HTMLDialogElement) open(a.getAttribute('href')); }
	document.addEventListener('DOMContentLoaded', hash); window.addEventListener('hashchange', hash);
})();
