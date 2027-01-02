/* =========================================================
   consent.js – Google Analytics (only after consent) + what gets counted.

   1. First visit: a small card asks "Darf ich mitzählen?". The visitor has to choose before clicking anything else,
      but "Ablehnen" and "Erlauben" are equally easy and look the same. That is the law (§ 25 TDDDG, Art. 7 DSGVO;
      VG Hannover 19.03.2025, 10 A 5385/22): consent that is forced or nudged does not count.
      Pages in OPEN below (thank-you, legal pages …) show the card without blocking the page; the pay page never asks.
      The choice is remembered in the browser (localStorage, no cookie).
      Any element with  data-consent-toggle  is an on/off switch (Datenschutz page).

   2. After consent these events go to Google Analytics (never names, e-mail addresses or message texts):
      generate_lead    a form really arrived (thank-you page)      form = event / hochzeit / kleckerkasten / bestellung …
      form_sent        other forms (review, job, consent, venue …): NOT a sale, so it never mixes with generate_lead
      cta_click        click on a button that leads to a form      label, target
      offer_click      an offer on the start page                   offer, place = slider (button under a main picture)
      package_click    "2 Std. anfragen" …                         package
      contact_click    e-mail / phone / Instagram                  method
      newsletter_click newsletter form sent off to Substack
      slider_use       arrow or swipe on the main picture          how
      Other scripts: window.sfpTrack('name', { … })

   3. Click-to-load embeds: a button with  data-embed-src="https://..."
      is replaced by that iframe only when clicked (e.g. the Bandcamp player).
   ========================================================= */
(function () {
	var GA_ID = 'G-XDZB2DQ1KV';
	var KEY = 'sfp-analytics';
	var EN = (document.documentElement.lang || '').indexOf('en') === 0;
	var PRIVATE = location.pathname.indexOf('/our-days') === 0; // private page: never tracked, no banner
	var OPEN = /ImpressumUndDatenschutz|bezahlen|danke|bestellt|einwilligung|consent|konto|account|legal-notice|thankyou|donate|spenden/i; // never block these

	function getChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
	function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) { } }

	function loadAnalytics() {
		if (window.__sfpGaLoaded || PRIVATE) return;
		window.__sfpGaLoaded = true;
		var s = document.createElement('script');
		s.async = true;
		s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
		document.head.appendChild(s);
		window.dataLayer = window.dataLayer || [];
		window.gtag = function () { window.dataLayer.push(arguments); };
		// statistics yes, advertising no
		window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
		window.gtag('js', new Date());
		window.gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
		sendLead();
	}

	/* ---------- events ---------- */
	function track(name, data) { if (window.__sfpGaLoaded && window.gtag) window.gtag('event', name, data || {}); }
	window.sfpTrack = track;
	function words(el) { return (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60); }

	document.addEventListener('click', function (e) {
		var a = e.target.closest && e.target.closest('a, button');
		if (!a) return;
		var href = a.getAttribute('href') || '';
		if (/^mailto:/i.test(href)) return track('contact_click', { method: 'email' });
		if (/^tel:/i.test(href)) return track('contact_click', { method: 'phone' });
		if (/instagram\.com/i.test(href)) return track('contact_click', { method: 'instagram' });
		if (a.classList.contains('st-tile')) return track('offer_click', { offer: words(a.querySelector('strong') || a) });
		if (a.classList.contains('st-order')) return track('offer_click', { offer: words(a.parentNode.querySelector('strong') || a), place: 'slider' });
		if (a.hasAttribute('data-paket')) return track('package_click', { package: a.getAttribute('data-paket') });
		if (/#(anfrage|bestellen|formular|terminanfrage)/.test(href)) track('cta_click', { label: words(a), target: href.replace(/^https?:\/\/[^/]+/, '').split('?')[0] });
	}, true);

	// a form was sent: remember which one, count it on the thank-you page (= it really arrived)
	document.addEventListener('submit', function (e) {
		var f = e.target;
		if (!f || !f.action) return;
		if (/substack\.com/.test(f.action)) return track('newsletter_click');
		if (!/formsubmit\.co/.test(f.action)) return;
		var sub = f.querySelector('[name="_subject"]'), t = sub ? sub.value : '';
		var kind = /WIDERRUF/.test(t) ? '-widerruf' : /Bewertung/.test(t) ? '-bewertung' : /Bewerbung|Partner/.test(t) ? '-bewerbung' : /Einwilligung/.test(t) ? '-einwilligung' : /Kundenkonto/.test(t) ? '-kundenkonto'
			: /Freunde|friends/i.test(t) ? '-freunde' : /Einladung|Invitation/.test(t) ? '-location'   // "-" = not a sale
			: /Hochzeit/i.test(t) ? 'hochzeit' : /Kleckerkasten/i.test(t) ? 'kleckerkasten' : /Gutschein/i.test(t) ? 'gutschein' : /BESTELLUNG/.test(t) ? 'bestellung' : /Live-Portr\S*-Termin/.test(t) ? 'live-termin'
			: /Event/i.test(t) ? 'event' : /Mitarbeiter/i.test(t) ? 'mitarbeiter' : /Umzug/i.test(t) ? 'umzugsdesign' : '-sonstiges';
		try { sessionStorage.setItem('sfp-lead', JSON.stringify({ form: kind, page: location.pathname, language: EN ? 'en' : 'de' })); } catch (err) { }
	});
	function sendLead() {
		if (!/(danke|bestellt)\.html/.test(location.pathname)) return;
		try {
			var d = JSON.parse(sessionStorage.getItem('sfp-lead') || 'null');
			if (!d) return;
			sessionStorage.removeItem('sfp-lead');
			track(d.form.charAt(0) === '-' ? 'form_sent' : 'generate_lead', { form: d.form.replace(/^-/, ''), form_page: d.page, form_language: d.language });
		} catch (e) { }
	}

	function deleteAnalyticsCookies() {
		var domain = location.hostname.replace(/^www\./, '');
		document.cookie.split(';').forEach(function (c) {
			var name = c.split('=')[0].trim();
			if (name.indexOf('_ga') === 0) {
				document.cookie = name + '=; Max-Age=0; path=/';
				document.cookie = name + '=; Max-Age=0; path=/; domain=.' + domain;
			}
		});
	}

	function showBanner() {
		var must = !OPEN.test(location.pathname), asleep = [];
		var css = document.createElement('style');
		css.textContent = '.cookie-screen{position:fixed;inset:0;z-index:9999;display:flex;align-items:flex-end;justify-content:flex-start;padding:20px;background:rgba(15,12,17,.38);font:16px/1.45 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}'
			+ '.cookie-screen.is-free{inset:auto auto 0 0;background:none;pointer-events:none}.cookie-screen.is-free .cookie-banner{pointer-events:auto}'
			+ '.cookie-banner{box-sizing:border-box;width:min(420px,100%);padding:20px;border-radius:16px;background:#fff;color:#1A1615;box-shadow:0 18px 50px rgba(0,0,0,.35)}'
			+ '.cookie-banner:focus{outline:none}.cookie-banner h2{margin:0 0 6px;font:700 1.2rem/1.25 inherit;font-family:inherit;color:#1A1615}.cookie-banner .cb-text{margin:0 0 14px;color:#1A1615}'
			+ '.cookie-banner a{color:#1A1615;text-decoration:underline;text-underline-offset:3px}'
			+ '.cookie-banner .cb-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
			+ '.cookie-banner button{min-height:48px;padding:10px 12px;border:0;border-radius:12px;background:#1A1615;color:#fff;font:inherit;font-weight:700;cursor:pointer}'
			+ '.cookie-banner button:hover{background:#3a3230}.cookie-banner button:focus-visible{outline:3px solid #FF6B35;outline-offset:2px}'
			+ '.cookie-banner .cb-legal{margin:12px 0 0;font-size:.85rem}.cookie-banner .cb-legal a{display:inline-block;padding:4px 0;margin-right:16px}'
			+ '.cookie-banner.is-nudge{animation:cb-nudge .35s}@keyframes cb-nudge{30%{transform:translateY(-8px)}70%{transform:translateY(3px)}}'
			+ 'html.cookie-open #tb{display:none!important}@media(max-width:600px){.cookie-screen{padding:12px}.cookie-screen.is-free{right:0}.cookie-banner{padding:16px}}';
		document.head.appendChild(css);
		var scr = document.createElement('div');
		scr.className = 'cookie-screen' + (must ? '' : ' is-free');
		var b = document.createElement('div');
		b.className = 'cookie-banner';
		b.tabIndex = -1;
		scr.appendChild(b);
		b.setAttribute('role', 'dialog');
		if (must) b.setAttribute('aria-modal', 'true');
		b.setAttribute('aria-labelledby', 'cb-title');
		b.innerHTML = '<h2 id="cb-title">' + (EN ? 'May I count your visit?' : 'Darf ich mitzählen?') + '</h2><p class="cb-text">' + (EN
			? 'Google Analytics shows me which pages and offers people like. It sets cookies for statistics, only with your OK.'
			: 'Google Analytics zeigt mir, welche Seiten und Angebote gut ankommen. Dafür werden Statistik-Cookies gesetzt, nur mit Einwilligung.')
			+ '</p><div class="cb-row"><button type="button" data-cb="no">' + (EN ? 'Decline' : 'Ablehnen') + '</button>'
			+ '<button type="button" data-cb="yes">' + (EN ? 'Allow' : 'Erlauben') + '</button></div>'
			+ '<p class="cb-legal"><a href="/ImpressumUndDatenschutz/Datenschutz.html#m134">' + (EN ? 'Privacy, change any time' : 'Datenschutz, jederzeit änderbar') + '</a><a href="' + (EN ? '/en/legal-notice.html' : '/ImpressumUndDatenschutz/Impressum.html') + '">' + (EN ? 'Legal notice' : 'Impressum') + '</a></p>';
		scr.addEventListener('click', function (e) {
			var v = e.target.getAttribute && e.target.getAttribute('data-cb');
			if (!v) {
				if (e.target === scr) { b.classList.remove('is-nudge'); void b.offsetWidth; b.classList.add('is-nudge'); }   // click next to the card: it hops
				return;
			}
			scr.remove();
			asleep.forEach(function (el) { el.inert = false; });
			document.documentElement.classList.remove('cookie-open');
			setChoice(v);
			if (v === 'yes') loadAnalytics();
		});
		if (must) Array.prototype.forEach.call(document.body.children, function (el) { if (!el.inert) { el.inert = true; asleep.push(el); } });
		document.body.appendChild(scr);
		document.documentElement.classList.add('cookie-open');
		if (must) b.focus({ preventScroll: true });
	}

	if (getChoice() === 'yes') loadAnalytics();

	document.addEventListener('DOMContentLoaded', function () {
		if (!PRIVATE && getChoice() === null && !/bezahlen/.test(location.pathname)) showBanner();   // nobody gets asked while paying at the stand

		document.querySelectorAll('[data-consent-toggle]').forEach(function (el) {
			function render() {
				el.textContent = getChoice() === 'yes'
					? (EN ? 'Statistics cookies: on (click to turn off)' : 'Statistik-Cookies: an (klicken zum Ausschalten)')
					: (EN ? 'Statistics cookies: off (click to allow)' : 'Statistik-Cookies: aus (klicken zum Erlauben)');
			}
			render();
			el.addEventListener('click', function (e) {
				e.preventDefault();
				if (getChoice() === 'yes') { setChoice('no'); deleteAnalyticsCookies(); location.reload(); }
				else { setChoice('yes'); loadAnalytics(); render(); }
			});
		});
	});

	document.addEventListener('DOMContentLoaded', function () {
		// Click-to-load embeds
		document.querySelectorAll('[data-embed-src]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				var frame = document.createElement('iframe');
				frame.src = btn.getAttribute('data-embed-src');
				frame.title = btn.getAttribute('data-embed-title') || '';
				frame.style.cssText = btn.getAttribute('data-embed-style') || 'width:100%;height:42px;border:0';
				btn.replaceWith(frame);
			});
		});
	});
})();
