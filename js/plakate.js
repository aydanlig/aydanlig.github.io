/* plakate.js – punk page: what a poster opens. data-pop="…":
   schokoladen = the venue's own programme, loaded only after the click   kalender = Aydan's calendar page   k19 or a date (2026-11-10) = the drawings of that night, from js/termine.js
   Without JavaScript every poster is a normal link. */
(function () {
	var pop = document.querySelector('[data-dialog]'); if (!pop || !pop.showModal) return;
	var EN = document.documentElement.lang === 'en', H = EN ? '/en' : '', title = pop.querySelector('[data-pop-title]'), body = pop.querySelector('[data-pop-body]'), all = window.TERMINE || [];
	var K19 = '2026-11-12', PROG = 'https://www.schokoladen-mitte.de/', DAYS = EN ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
	function name(t) { return ((EN && t.title_en) || t.title).replace(/\s*\((?!BURN)[^)]*\)/g, '').replace(/\s+live gezeichnet/i, '').replace(/^Drawing\s+(.+?)\s+live/i, '$1'); }
	function day(d) { d = new Date(d + 'T12:00:00'); return DAYS[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1) + '.'; }
	function out(u, t) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(t) + '</a>'; }
	var now = new Date(), today = new Date(now.getTime() - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

	function night(d) {
		var t = all.filter(function (x) { return x.date === d && x.kind === 'konzert'; })[0]; if (!t) return false;
		var k = d === K19;
		title.textContent = k ? 'K19, ' + (EN ? 'basement' : 'Keller') : name(t);
		body.innerHTML = '<div class="pop-text"><p>' + (k ? (EN ? 'K19 Café, Kreutzigerstraße 19 in Friedrichshain. On 12 November I drew The Haare and Pat and the Pissers here.' : 'K19 Café, Kreutzigerstraße 19 in Friedrichshain. Am 12. November habe ich hier The Haare und Pat and the Pissers gezeichnet.')
			: esc(day(d) + ' ' + ((EN && t.place_en) || t.place) + '. ') + (EN ? 'All drawn while the band was playing.' : 'Alles gezeichnet, während die Band spielte.')) + '</p><p class="pop-links">' +
			(k ? '<a href="#keller" data-down>' + (EN ? 'Down to the basement' : 'Runter in den Keller') + '</a>' + out('https://www.wasgehtinberlin.de/location.php?id=16140', EN ? 'What is on at K19 (German listing)' : 'Was im K19 läuft (wasgehtinberlin.de)') : (t.links || []).map(function (l) { return out(l[1], l[0]); }).join('')) + '</p></div><div class="pop-pics">' +
			(t.img || []).map(function (n) { return '<a href="/img/musik/' + n + '.jpg" target="_blank" rel="noopener"><img src="/img/musik/' + n + '-klein.jpg" alt="' + (EN ? 'Drawing or photo of the night: ' : 'Zeichnung oder Foto vom Abend: ') + esc(name(t)) + '" width="600" height="600" loading="lazy" decoding="async"></a>'; }).join('') + '</div>';
		return true;
	}
	function schoko() {
		var mine = all.filter(function (t) { return t.kind === 'konzert' && t.date >= today && !t.cancelled && !t.pending && /Schokoladen/.test(t.place); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
		title.textContent = 'Schokoladen';
		body.innerHTML = '<div class="pop-text">' + (mine.length ? '<p>' + (EN ? 'Here I draw next:' : 'Hier zeichne ich als Nächstes:') + '</p><ul>' + mine.slice(0, 8).map(function (t) { return '<li><b>' + day(t.date) + '</b> ' + esc(name(t)) + '</li>'; }).join('') + '</ul>' : '') +
			'<p class="pop-links"><span>' + (EN ? 'Below: the live programme, loaded from schokoladen-mitte.de.' : 'Darunter: das Live-Programm, geladen von schokoladen-mitte.de.') + '</span>' + out(PROG, EN ? 'Open it in a new tab' : 'In neuem Tab öffnen') + '</p></div><iframe src="' + PROG + '" title="' + (EN ? 'Programme of Schokoladen' : 'Programm vom Schokoladen') + '" referrerpolicy="no-referrer"></iframe>';
		return true;
	}
	function kalender(a) {
		title.textContent = EN ? 'My calendar' : 'Mein Kalender'; body.innerHTML = '<iframe title="' + title.textContent + '" style="visibility:hidden"></iframe>';
		var f = body.firstChild; f.addEventListener('load', function () {
			try {   // own page: only the list of dates, links open outside the pop-up
				var d = f.contentDocument, s = d.createElement('style'), b = d.createElement('base'); s.textContent = 'body>*:not(main),main>*:not(#termine){display:none!important}main{padding:0!important}#termine{padding-top:6px!important}'; d.head.appendChild(s); b.target = '_blank'; d.head.appendChild(b); f.contentWindow.scrollTo(0, 0);
			} catch (x) { /* show the whole page */ }
			f.style.visibility = '';
		}); f.src = a.getAttribute('href').split('#')[0]; return true;
	}
	document.addEventListener('click', function (e) {
		var a = e.target.closest('[data-pop]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
		var k = a.getAttribute('data-pop'), ok = k === 'schokoladen' ? schoko() : k === 'kalender' ? kalender(a) : night(k === 'k19' ? K19 : k);
		if (ok) { e.preventDefault(); pop.showModal(); body.scrollTop = 0; }
	});
	pop.addEventListener('click', function (e) { if (e.target === pop || e.target.closest('[data-close], [data-down]')) pop.close(); });
	pop.addEventListener('close', function () { body.innerHTML = ''; });
})();
