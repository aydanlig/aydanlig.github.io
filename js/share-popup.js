/* =========================================================
   share-popup.js – small "tell a friend" popup after a booking.
   - Booking pages (commission, events, labor/kurs): when a form that sends to
     formsubmit.co is submitted, a flag is set for this browser tab.
   - Thank-you pages (danke.html, bestellt.html): the popup opens once if that flag
     is set. bestellt.html always counts as a booking (portrait order).
   Shown at most once per tab; "Nicht mehr zeigen" hides it for good (localStorage).
   Share: native share sheet on phones, else WhatsApp / e-mail / copy link.
   ========================================================= */
(function () {
	var KEY = 'sfp-booked', NEVER = 'sfp-share-never', SHOWN = 'sfp-share-shown';
	var EN = (document.documentElement.lang || '').indexOf('en') === 0;
	var SITE = EN ? 'https://smileyfoxyportraits.com/en/' : 'https://smileyfoxyportraits.com/';
	var get = function (s, k) { try { return window[s].getItem(k); } catch (e) { return null; } };
	var set = function (s, k, v) { try { window[s].setItem(k, v); } catch (e) {} };

	// 1) booking pages: remember the submit
	document.querySelectorAll('form[action*="formsubmit.co"]').forEach(function (f) {
		f.addEventListener('submit', function () { set('sessionStorage', KEY, '1'); });
	});

	// 2) thank-you pages: show the popup
	var isThanks = /\/(danke|bestellt)\.html$/.test(location.pathname);
	var isOrder = /bestellt\.html$/.test(location.pathname);
	if (!isThanks || get('localStorage', NEVER) || get('sessionStorage', SHOWN)) return;
	if (!isOrder && !get('sessionStorage', KEY)) return;
	set('sessionStorage', SHOWN, '1');

	var T = EN ? {
		title: 'Know someone who would love this?',
		text: 'If you enjoyed booking, sharing my page helps me more than anything. Thank you!',
		msg: 'Look, SmileyFoxyPortraits from Berlin draws portraits and runs workshops: ',
		share: 'Share', wa: 'Send via WhatsApp', mail: 'Send by e-mail', copy: 'Copy link', copied: 'Link copied!',
		later: 'Not now', never: "Don't show again", subj: 'Portraits by SmileyFoxyPortraits'
	} : {
		title: 'Kennst du jemanden, dem das gefallen würde?',
		text: 'Wenn dir die Buchung Freude gemacht hat: Meine Seite weiterzuerzählen hilft mir am meisten. Danke!',
		msg: 'Schau mal, SmileyFoxyPortraits aus Berlin zeichnet Porträts und gibt Workshops: ',
		share: 'Teilen', wa: 'Per WhatsApp senden', mail: 'Per E-Mail senden', copy: 'Link kopieren', copied: 'Link kopiert!',
		later: 'Später', never: 'Nicht mehr zeigen', subj: 'Porträts von SmileyFoxyPortraits'
	};

	var css = '.sfp-share{position:fixed;inset:auto 16px 16px auto;max-width:360px;z-index:1000;background:var(--paper,#F2EAE4);color:var(--ink,#1A1615);' +
		'border:2px solid var(--ink,#1A1615);border-radius:14px;padding:1.1em 1.2em;box-shadow:0 10px 30px rgba(0,0,0,.25);animation:sfpIn .35s ease}' +
		'@keyframes sfpIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}' +
		'.sfp-share h2{font-size:1.15rem;margin:0 1.6em .4em 0}.sfp-share p{margin:0 0 .8em;font-size:.95rem}' +
		'.sfp-share .btn-row{display:flex;flex-wrap:wrap;gap:.4em}.sfp-share .btn{padding:.45em .9em;font-size:.9rem}' +
		'.sfp-share__x{position:absolute;top:.4em;right:.6em;background:none;border:0;font-size:1.4rem;cursor:pointer;color:inherit}' +
		'.sfp-share__foot{display:flex;justify-content:space-between;margin-top:.7em;font-size:.8rem}' +
		'.sfp-share__foot button{background:none;border:0;padding:0;color:var(--ink-soft,#6B5560);text-decoration:underline;cursor:pointer}' +
		'@media (max-width:480px){.sfp-share{inset:16px 16px auto 16px;max-width:none}}';

	setTimeout(function () {
		var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
		var box = document.createElement('div');
		box.className = 'sfp-share'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', T.title);
		var body = encodeURIComponent(T.msg + SITE);
		box.innerHTML = '<button class="sfp-share__x" type="button" aria-label="' + T.later + '">×</button>' +
			'<h2>' + T.title + '</h2><p>' + T.text + '</p><div class="btn-row">' +
			(navigator.share ? '<button class="btn btn--fox" type="button" data-s="native">' + T.share + '</button>' : '') +
			'<a class="btn ' + (navigator.share || document.querySelector('a[href*="paypal"], a[href*="sumup"]') ? 'btn--ghost' : 'btn--fox') + '" target="_blank" rel="noopener" href="https://wa.me/?text=' + body + '">' + T.wa + '</a>' +
			'<a class="btn btn--ghost" href="mailto:?subject=' + encodeURIComponent(T.subj) + '&body=' + body + '">' + T.mail + '</a>' +
			'<button class="btn btn--ghost" type="button" data-s="copy">' + T.copy + '</button></div>' +
			'<div class="sfp-share__foot"><button type="button" data-s="never">' + T.never + '</button></div>';
		document.body.appendChild(box);
		var close = function () { box.remove(); };
		box.querySelector('.sfp-share__x').onclick = close;
		box.addEventListener('click', function (e) {
			var a = e.target.getAttribute && e.target.getAttribute('data-s');
			if (a === 'native') navigator.share({ title: T.subj, text: T.msg, url: SITE }).catch(function () {});
			if (a === 'copy') {
				var done = function () { e.target.textContent = T.copied; };
				if (navigator.clipboard) navigator.clipboard.writeText(SITE).then(done, done); else done();
			}
			if (a === 'later') close();
			if (a === 'never') { set('localStorage', NEVER, '1'); close(); }
		});
		document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
		try { sessionStorage.removeItem(KEY); } catch (e) {}
	}, isOrder ? 4000 : 1200);
})();
